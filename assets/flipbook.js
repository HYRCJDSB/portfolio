/* Flipbook — leaf through a printed book on screen (R Book, Graphic Design Fall 2025 …).
   · spreads like the real book: the front cover alone, then 2–3, 4–5 …, the back cover alone
   · drag a page from anywhere on it and the page folds over following the pointer; a click turns it too
   · with a scroll track: the stage stays put (sticky) and scrolling turns the pages
   · light on data: small thumbnails first, full pages only around the open spread
   Usage: YHBook(stageEl, {n, src:i=>url, thumb:i=>url, ratio:w/h, track:el, per:"64svh",
                          caps:[{zh,en}…one per spread], chapters:[{s,zh,en}…], paper:"#fff", label:{zh,en}})
   Page index i is 0-based (page number i+1). Leaf j carries pages 2j (front) and 2j+1 (back).
   Spread k shows page 2k-1 on the left and 2k on the right; 0 = closed (front), N = closed (back). */
(function(){
"use strict";
const D=document,RM=matchMedia("(prefers-reduced-motion: reduce)");
const lang=()=>D.documentElement.dataset.lang==="en"?"en":"zh";
const T=(zh,en)=>lang()==="en"?en:zh;
const L=v=>v&&typeof v==="object"?(lang()==="en"?v.en:v.zh):(v||"");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const inout=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const outc=t=>1-Math.pow(1-t,3);
const smooth=t=>t*t*(3-2*t);
const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));

/* keep the part of a polygon where f(p) >= 0 (one half-plane, Sutherland–Hodgman) */
function clipPoly(poly,f){
  const out=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],fa=f(a),fb=f(b);
    if(fa>=0)out.push(a);
    if((fa>=0)!==(fb>=0)){const t=fa/(fa-fb);out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t})}
  }
  return out;
}

function YHBook(stage,o){
  const n=o.n,N=n/2,ratio=o.ratio||1,paper=o.paper||"#fbf8f1";
  const track=o.track||null;
  let scrollMode=!!track&&!RM.matches;
  if(track)track.classList.toggle("free",!scrollMode);
  if(o.per&&track)track.style.setProperty("--per",o.per);
  if(track)track.style.setProperty("--leaves",N);

  stage.classList.add("fb");
  stage.innerHTML=`<div class="fb-box"><canvas class="fb-cv" tabindex="0"></canvas><p class="fb-hint" aria-hidden="true"></p></div>
<div class="fb-bar"><button class="fb-b fb-prev" type="button">←</button><div class="fb-txt"><b class="fb-pg"></b><span class="fb-cap"></span></div><button class="fb-b fb-next" type="button">→</button><button class="fb-b fb-zoom" type="button" aria-haspopup="dialog">⤢</button></div>
<div class="fb-rail" role="group"></div><p class="vh fb-live" aria-live="polite"></p>`;
  const box=stage.querySelector(".fb-box"),cv=stage.querySelector(".fb-cv"),ctx=cv.getContext("2d");
  const hint=stage.querySelector(".fb-hint"),pgEl=stage.querySelector(".fb-pg"),capEl=stage.querySelector(".fb-cap");
  const bPrev=stage.querySelector(".fb-prev"),bNext=stage.querySelector(".fb-next"),bZoom=stage.querySelector(".fb-zoom");
  const rail=stage.querySelector(".fb-rail"),live=stage.querySelector(".fb-live");

  /* ---------- images ---------- */
  const full=new Array(n),th=new Array(n);
  const load=url=>{const im=new Image();im.decoding="async";im.onload=()=>{im.ok=1;dirty=1;kick()};im.src=url;return im};
  if(o.thumb)for(let i=0;i<n;i++)th[i]=load(o.thumb(i));
  function want(k){for(let i=Math.max(0,2*k-4);i<=Math.min(n-1,2*k+5);i++)if(!full[i])full[i]=load(o.src(i))}

  /* ---------- geometry ---------- */
  let BW=0,BH=0,W=0,H=0,dpr=1;
  let s=0;            // book state (fractions: a leaf mid-turn)
  let drag=null,anim=null,peek=null,dirty=1,raf=0,shown=-1,touched=false;
  function layout(){
    const r=box.getBoundingClientRect();BW=r.width;
    if(!scrollMode){BH=Math.round(Math.min(BW*.94/(2*ratio)*1.12,innerHeight*.72));box.style.height=BH+"px"}
    else BH=r.height;
    const pw=Math.max(40,Math.min(BW*.95/2,BH*.9*ratio));W=pw;H=pw/ratio;
    dpr=Math.min(2,devicePixelRatio||1);
    cv.width=Math.round(BW*dpr);cv.height=Math.round(BH*dpr);
    dirty=1;kick();
  }
  const shiftOf=v=>-W/2*(1-smooth(clamp(v,0,1)))+W/2*smooth(clamp(v-(N-1),0,1));
  const turned=P=>clamp((W-P.x)/(2*W),0,1);        // 0 = the leaf lies on the right, 1 = on the left
  function arcP(t,fwd){const lift=H*.2*Math.sin(Math.PI*t);return fwd?{x:W-2*W*t,y:H-lift}:{x:-W+2*W*t,y:H-lift}}
  function constrain(P,C){
    // the leaf stays bound at the spine: the corner can be no further from the spine's near end than the page
    // width, and no further from its far end than the page diagonal
    P={x:P.x,y:clamp(P.y,C.y===0?-H*.12:H*.12,C.y===0?H*.88:H*1.12)};
    const near={x:0,y:C.y},far={x:0,y:H-C.y},diag=Math.hypot(W,H);
    let dx=P.x-near.x,dy=P.y-near.y,d=Math.hypot(dx,dy);
    if(d>W){P={x:near.x+dx/d*W,y:near.y+dy/d*W}}
    dx=P.x-far.x;dy=P.y-far.y;d=Math.hypot(dx,dy);
    if(d>diag){P={x:far.x+dx/d*diag,y:far.y+dy/d*diag}}
    return P;
  }

  /* ---------- drawing ---------- */
  function drawPage(i,x){
    if(i<0||i>=n)return;
    const im=full[i]&&full[i].ok?full[i]:(th[i]&&th[i].ok?th[i]:null);
    if(im)ctx.drawImage(im,x,0,W,H);else{ctx.fillStyle=paper;ctx.fillRect(x,0,W,H)}
  }
  const poly=p=>{ctx.beginPath();p.forEach((q,j)=>j?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath()};
  function lin(x0,y0,x1,y1,stops){const g=ctx.createLinearGradient(x0,y0,x1,y1);stops.forEach(([a,c])=>g.addColorStop(a,c));return g}
  function base(left,right,lLeaves,rLeaves){
    // paper edges of the closed leaves under each side, the book's shadow on the desk, the pages, the gutter
    const e=v=>Math.min(6,v?1+v*.55:0);
    ctx.save();
    ctx.shadowColor="rgba(25,18,12,.30)";ctx.shadowBlur=26*dpr;ctx.shadowOffsetY=10*dpr;ctx.fillStyle=paper;
    const x0=left>=0?-W:0,x1=right>=0?W:0;
    if(x1>x0)ctx.fillRect(x0,0,x1-x0,H);
    ctx.restore();
    if(left>=0&&lLeaves>0){const t=e(lLeaves);ctx.fillStyle="rgba(0,0,0,.10)";ctx.fillRect(-W-t,t*.4,t,H);ctx.fillStyle=paper;ctx.fillRect(-W-t+.6,t*.4-.4,t-.6,H-.6)}
    if(right>=0&&rLeaves>0){const t=e(rLeaves);ctx.fillStyle="rgba(0,0,0,.10)";ctx.fillRect(W,t*.4,t,H);ctx.fillStyle=paper;ctx.fillRect(W,t*.4-.4,t-.6,H-.6)}
    if(left>=0)drawPage(left,-W);
    if(right>=0)drawPage(right,0);
    if(left>=0){ctx.fillStyle=lin(-W*.09,0,0,0,[[0,"rgba(0,0,0,0)"],[.8,"rgba(0,0,0,.07)"],[1,"rgba(0,0,0,.2)"]]);ctx.fillRect(-W*.09,0,W*.09,H)}
    if(right>=0){ctx.fillStyle=lin(0,0,W*.07,0,[[0,"rgba(0,0,0,.18)"],[.25,"rgba(0,0,0,.06)"],[1,"rgba(0,0,0,0)"]]);ctx.fillRect(0,0,W*.07,H)}
  }
  function drawTurn(t){
    const {i,fwd,C}=t,P=t.P;
    const face=fwd?2*i:2*i+1,other=fwd?2*i+1:2*i,fx=fwd?0:-W,ox=fwd?-W:0;
    const dx=C.x-P.x,dy=C.y-P.y,len=Math.hypot(dx,dy);
    if(len<.5){drawPage(face,fx);return}
    const nx=dx/len,ny=dy/len,mx=(C.x+P.x)/2,my=(C.y+P.y)/2,md=mx*nx+my*ny;
    const sd=p=>(p.x-mx)*nx+(p.y-my)*ny;
    const R=[{x:fx,y:0},{x:fx+W,y:0},{x:fx+W,y:H},{x:fx,y:H}];
    const keep=clipPoly(R,p=>-sd(p)),lift=clipPoly(R,sd);
    const flap=lift.map(p=>{const d=2*sd(p);return{x:p.x-d*nx,y:p.y-d*ny}});
    const k=Math.min(1,len/(W*.6)),sw=Math.max(10,Math.min(W*.22,len*.35));
    // 1 · what still lies flat; it darkens a little where the page bends up
    if(keep.length>2){
      ctx.save();poly(keep);ctx.clip();drawPage(face,fx);
      ctx.fillStyle=lin(mx,my,mx-nx*sw,my-ny*sw,[[0,`rgba(0,0,0,${.16*k})`],[1,"rgba(0,0,0,0)"]]);ctx.fillRect(fx,0,W,H);
      ctx.restore();
    }
    // 2 · the shadow the lifted page throws on the page underneath
    if(lift.length>2){
      ctx.save();poly(lift);ctx.clip();
      ctx.fillStyle=lin(mx,my,mx+nx*sw*1.2,my+ny*sw*1.2,[[0,`rgba(0,0,0,${.34*k+.06})`],[1,"rgba(0,0,0,0)"]]);ctx.fillRect(-W,-H,2*W,3*H);
      ctx.restore();
    }
    // 3 · the folded flap: the other side of the leaf, turned over along the fold
    if(flap.length>2){
      ctx.save();poly(flap);ctx.shadowColor="rgba(20,14,10,.32)";ctx.shadowBlur=(8+14*k)*dpr;ctx.fillStyle=paper;ctx.fill();ctx.restore();
      ctx.save();poly(flap);ctx.clip();
      ctx.save();ctx.transform(2*nx*nx-1,2*nx*ny,-2*nx*ny,1-2*ny*ny,2*md*nx,2*md*ny);drawPage(other,ox);ctx.restore();
      const fw=Math.max(14,Math.min(W*.5,len*.55));
      ctx.fillStyle=lin(mx,my,mx-nx*fw,my-ny*fw,[[0,`rgba(0,0,0,${.2*k+.04})`],[.2,`rgba(255,255,255,${.14*k})`],[.5,`rgba(0,0,0,${.04*k})`],[1,"rgba(0,0,0,0)"]]);
      ctx.fillRect(-2*W,-H,4*W,3*H);
      ctx.restore();
    }
  }
  function current(){
    // the leaf being turned right now, if any
    if(drag&&drag.live)return drag;
    if(anim)return anim.cur;
    if(peek)return peek;
    const i=Math.floor(s),f=s-i;
    if(f>1e-4&&i<N)return{i,fwd:true,C:{x:W,y:H},P:arcP(f,true)};
    return null;
  }
  function render(){
    raf=0;if(!dirty||!W)return;dirty=0;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
    const t=current();
    let sh;
    if(t&&t.shift!=null)sh=t.shift;
    else if(t)sh=shiftOf(t.i+turned(t.P));
    else sh=shiftOf(s);
    const ox=BW/2+sh,oy=(BH-H)/2;
    ctx.setTransform(dpr,0,0,dpr,dpr*ox,dpr*oy);
    if(t){
      const left=t.i>=1?2*t.i-1:-1,right=2*t.i+2<n?2*t.i+2:-1;
      base(left,right,Math.max(0,t.i-1),Math.max(0,N-t.i-2));
      drawTurn(t);
    }else{
      const k=Math.round(s);
      base(k>=1?2*k-1:-1,k<N?2*k:-1,Math.max(0,k-1),Math.max(0,N-k-1));
    }
    view={ox,oy};
    ui();
  }
  let view={ox:0,oy:0};
  function kick(){if(!raf)raf=requestAnimationFrame(render)}

  /* ---------- words around the book ---------- */
  function pgText(k){
    if(k<=0)return T("封面","Front cover");
    if(k>=N)return T("封底","Back cover");
    return `${T("第 ","pp. ")}${2*k}–${2*k+1}${T(" 页","")}`;
  }
  function ui(force){
    const k=Math.round(s);
    if(k===shown&&!force)return;shown=k;
    pgEl.textContent=`${pgText(k)} · ${k<=0?1:k>=N?n:2*k+1} / ${n}`;
    const c=o.caps&&o.caps[k];capEl.textContent=c?L(c):"";
    cv.setAttribute("aria-label",`${L(o.label)||T("书","Book")}: ${pgText(k)}${c?" — "+L(c):""}`);
    live.textContent=pgText(k)+(c?(lang()==="en"?": ":"：")+L(c):"");
    bPrev.disabled=k<=0;bNext.disabled=k>=N;
    rail.querySelectorAll("button").forEach(b=>{const on=+b.dataset.s===k||(b.dataset.e&&k>=+b.dataset.s&&k<+b.dataset.e);b.classList.toggle("on",!!on);b.setAttribute("aria-current",on?"true":"false")});
    if(o.onstate)o.onstate(k);
  }
  function words(){
    bPrev.setAttribute("aria-label",T("上一页","Previous spread"));bNext.setAttribute("aria-label",T("下一页","Next spread"));
    bZoom.setAttribute("aria-label",T("放大看这一页","Enlarge this spread"));bZoom.title=T("放大","Enlarge");
    rail.setAttribute("aria-label",T("跳到","Jump to"));
    hint.textContent=scrollMode?T("往下滚动翻页 · 也可以直接拖动书页","Scroll to turn the pages · or drag a page"):T("拖动书页，或点左右两边翻页","Drag a page, or tap either side to turn");
    if(o.chapters){
      rail.innerHTML=o.chapters.map((c,j)=>{const e=o.chapters[j+1]?o.chapters[j+1].s:N+1;return `<button type="button" class="fb-ch" data-s="${c.s}" data-e="${e}">${esc(L(c))}</button>`}).join("");
    }else{
      rail.innerHTML=Array.from({length:N+1},(_,k)=>`<button type="button" class="fb-dot" data-s="${k}" aria-label="${esc(pgText(k))}"><i></i></button>`).join("");
    }
    ui(true);
  }

  /* ---------- turning by command ---------- */
  function tween(cfg){
    // cfg: {i, fwd, C, from, to (progress along the arc), dur, end(state), shift0, shift1}
    cancelAnimationFrame(tween.f);
    const t0=performance.now(),y0=scrollY;
    anim={cfg,y0,cur:{i:cfg.i,fwd:cfg.fwd,C:cfg.C,P:cfg.path(cfg.from)}};
    want(cfg.end);
    const step=now=>{
      if(!anim||anim.cfg!==cfg)return;
      const u=cfg.dur?clamp((now-t0)/cfg.dur,0,1):1,e=(cfg.ease||inout)(u);
      anim.cur.P=cfg.path(cfg.from+(cfg.to-cfg.from)*e);
      if(cfg.shift0!=null)anim.cur.shift=cfg.shift0+(cfg.shift1-cfg.shift0)*e;
      dirty=1;kick();
      if(u<1)tween.f=requestAnimationFrame(step);
      else{anim=null;s=cfg.end;dirty=1;kick();sync();if(cfg.done)cfg.done()}
    };
    tween.f=requestAnimationFrame(step);
  }
  const dur=()=>RM.matches?0:720;
  function next(){
    if(drag)return;const k=anim?anim.cfg.end:Math.round(s);if(k>=N)return;
    if(anim){anim=null;s=k}
    tween({i:k,fwd:true,C:{x:W,y:H},path:u=>arcP(u,true),from:0,to:1,dur:dur(),end:k+1});
  }
  function prev(){
    if(drag)return;const k=anim?anim.cfg.end:Math.round(s);if(k<=0)return;
    if(anim){anim=null;s=k}
    tween({i:k-1,fwd:false,C:{x:-W,y:H},path:u=>arcP(u,false),from:0,to:1,dur:dur(),end:k-1});
  }
  function go(k){
    k=clamp(Math.round(k),0,N);
    if(scrollMode){scrollTo({top:restY(k),behavior:RM.matches?"auto":"smooth"});return}
    const r=stage.getBoundingClientRect();if(r.bottom<80||r.top>innerHeight-80)stage.scrollIntoView({block:"center",behavior:RM.matches?"auto":"smooth"});
    if(k===Math.round(s))return;
    if(Math.abs(k-s)===1){k>s?next():prev();return}
    // riffle: run the state through every spread on the way
    const a=s,t0=performance.now(),d=RM.matches?0:Math.min(1400,260+Math.abs(k-a)*110);anim=null;want(k);
    const step=now=>{const u=d?clamp((now-t0)/d,0,1):1;s=a+(k-a)*inout(u);want(Math.round(s));dirty=1;kick();if(u<1)requestAnimationFrame(step);else{s=k;dirty=1;kick()}};
    requestAnimationFrame(step);
  }

  /* ---------- pointer: drag a page, or click a side ---------- */
  const toBook=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left-view.ox,y:e.clientY-r.top-view.oy}};
  cv.addEventListener("pointerdown",e=>{
    if(e.button>0||anim)return;
    const f=s-Math.floor(s);if(f>.02&&f<.98)return;          // mid-turn from scrolling: let it settle first
    const k=Math.round(s),p=toBook(e);
    if(p.y<-8||p.y>H+8)return;
    let i,fwd;
    if(p.x>=0&&p.x<=W+8&&k<N){i=k;fwd=true}
    else if(p.x<0&&p.x>=-W-8&&k>0){i=k-1;fwd=false}
    else return;
    peek=null;
    const C={x:fwd?W:-W,y:p.y<H/2?0:H};
    drag={i,fwd,C,P:{...C},g:p,live:false,id:e.pointerId,k,t:performance.now(),hist:[]};
    try{cv.setPointerCapture(e.pointerId)}catch(_){}
    want(k);
  });
  cv.addEventListener("pointermove",e=>{
    const p=toBook(e);
    if(drag&&e.pointerId===drag.id){
      const dx=p.x-drag.g.x,dy=p.y-drag.g.y;
      if(!drag.live&&Math.hypot(dx,dy)<6)return;
      if(!drag.live){drag.live=true;drag.shift=shiftOf(Math.round(s));cv.classList.add("drag");seen()}
      let P={x:drag.C.x+dx,y:drag.C.y+dy-Math.min(H*.14,Math.abs(dx)*.12)};
      drag.P=constrain(P,drag.C);
      drag.hist.push({x:e.clientX,t:performance.now()});if(drag.hist.length>6)drag.hist.shift();
      dirty=1;kick();return;
    }
    hover(p,e.pointerType);
  });
  function release(e){
    if(!drag||e.pointerId!==drag.id)return;
    const d=drag;drag=null;cv.classList.remove("drag");
    if(!d.live){ // a click: turn towards the side that was clicked
      peek=null;dirty=1;
      if(d.fwd)next();else prev();
      return;
    }
    const h=d.hist,vx=h.length>1?(h[h.length-1].x-h[0].x)/Math.max(1,h[h.length-1].t-h[0].t):0;
    const tr=turned(d.P);
    const complete=d.fwd?(tr>.5||vx<-.45):(tr<.5||vx>.45);
    const target=complete?{x:-d.C.x,y:d.C.y}:{x:d.C.x,y:d.C.y};
    const P0=d.P,dist=Math.hypot(target.x-P0.x,target.y-P0.y);
    const end=complete?(d.fwd?d.k+1:d.k-1):d.k;
    tween({i:d.i,fwd:d.fwd,C:d.C,from:0,to:1,dur:RM.matches?0:clamp(dist/W*260,160,520),ease:outc,end,
      path:u=>({x:P0.x+(target.x-P0.x)*u,y:P0.y+(target.y-P0.y)*u-(complete?H*.08*Math.sin(Math.PI*u):0)}),
      shift0:d.shift,shift1:shiftOf(end)});
  }
  cv.addEventListener("pointerup",release);
  cv.addEventListener("pointercancel",e=>{if(drag&&e.pointerId===drag.id){drag.live?release(e):(drag=null)}});
  /* hovering near an outer corner lifts it a little: an invitation to drag */
  function hover(p,type){
    if(type!=="mouse"||RM.matches||anim||drag)return;
    const f=s-Math.floor(s);if(f>.001){if(peek){peek=null;dirty=1;kick()}return}
    const k=Math.round(s),r=Math.min(80,W*.22);
    let C=null,i,fwd;
    for(const cy of[0,H]){
      if(k<N&&Math.hypot(p.x-W,p.y-cy)<r){C={x:W,y:cy};i=k;fwd=true}
      if(k>0&&Math.hypot(p.x+W,p.y-cy)<r){C={x:-W,y:cy};i=k-1;fwd=false}
    }
    if(!C){if(peek){peek=null;dirty=1;kick()}cv.style.cursor="";return}
    cv.style.cursor="grab";
    const q=Math.min(46,W*.13);
    peek={i,fwd,C,shift:shiftOf(k),P:constrain({x:C.x+(fwd?-q:q),y:C.y+(C.y?-q*.9:q*.9)},C)};
    dirty=1;kick();
  }
  cv.addEventListener("pointerleave",()=>{if(peek){peek=null;dirty=1;kick()}});

  /* ---------- keys and buttons ---------- */
  cv.addEventListener("keydown",e=>{
    if(e.key==="ArrowRight"||e.key==="PageDown"&&!scrollMode){e.preventDefault();next();seen()}
    else if(e.key==="ArrowLeft"||e.key==="PageUp"&&!scrollMode){e.preventDefault();prev();seen()}
    else if(e.key==="Home"){e.preventDefault();go(0)}else if(e.key==="End"){e.preventDefault();go(N)}
  });
  bNext.addEventListener("click",()=>{next();seen()});
  bPrev.addEventListener("click",()=>{prev();seen()});
  rail.addEventListener("click",e=>{const b=e.target.closest("button");if(b){go(+b.dataset.s);seen()}});
  function seen(){if(!touched){touched=true;hint.classList.add("gone")}}

  /* ---------- scrolling turns the pages ---------- */
  // the track: a short hold on each spread, then the turn; the closed covers hold a bit longer
  const HOLD=.42,FLIP=1,H0=.7,H1=.7,TOT=H0+N*FLIP+(N-1)*HOLD+H1;
  function geom(){const st=parseFloat(getComputedStyle(stage).top)||0;const range=Math.max(1,track.offsetHeight-stage.offsetHeight);return{st,range}}
  function progress(){const r=track.getBoundingClientRect(),g=geom();return clamp((g.st-r.top)/g.range,0,1)}
  function sOfU(u){
    let x=u*TOT;
    if(x<H0)return 0;x-=H0;
    for(let j=0;j<N;j++){
      if(x<FLIP)return j+smooth(x/FLIP);x-=FLIP;
      if(j<N-1){if(x<HOLD)return j+1;x-=HOLD}
    }
    return N;
  }
  function uOfS(k){ // where on the track spread k rests
    if(k<=0)return 0;if(k>=N)return 1;
    return (H0+k*FLIP+(k-.5)*HOLD)/TOT;
  }
  function restY(k,u){const r=track.getBoundingClientRect(),g=geom();return r.top+scrollY-g.st+(u!=null?u:uOfS(k))*g.range}
  function sync(){ // after a turn by drag / click / key, move the scroll position to match the new spread
    if(!scrollMode)return;
    const k=Math.round(s),u=progress(),now=sOfU(u);
    if(Math.round(now)===k&&Math.abs(now-k)<1e-3)return;
    syncing=true;scrollTo({top:restY(k),behavior:"instant"});
    requestAnimationFrame(()=>{syncing=false});
  }
  let syncing=false,idle=0;
  function onScroll(){
    if(!scrollMode||syncing)return;
    if(drag&&drag.live)return;
    if(anim){if(Math.abs(scrollY-anim.y0)<6)return;anim=null}
    peek=null;
    const ns=sOfU(progress());
    if(ns!==s){s=ns;want(Math.round(s));dirty=1;kick()}
    clearTimeout(idle);idle=setTimeout(settle,170);
    if(!touched&&s>.3)seen();
  }
  function settle(){
    // let a page that was left half-turned finish its turn (or fall back)
    const i=Math.floor(s),f=s-i;if(f<.02||f>.98)return;
    const r=track.getBoundingClientRect(),g=geom();if(r.top>g.st+2||r.bottom<g.st+stage.offsetHeight-2)return;
    const x0=(H0+i*(FLIP+HOLD))/TOT,x1=(H0+i*(FLIP+HOLD)+FLIP)/TOT;
    scrollTo({top:restY(0,f<.5?x0-.0008:x1+.0008),behavior:"smooth"});
  }

  /* ---------- enlarge the open spread ---------- */
  let dlg=null,dk=0;
  function zoom(){
    if(!dlg){
      dlg=D.createElement("dialog");dlg.className="fb-dlg";
      dlg.innerHTML=`<div class="fb-zs"></div><p class="fb-zc"></p><button class="x" type="button">×</button><button class="nv pv" type="button">←</button><button class="nv nx" type="button">→</button>`;
      D.body.appendChild(dlg);
      dlg.querySelector(".x").addEventListener("click",()=>dlg.close());
      dlg.querySelector(".pv").addEventListener("click",()=>zshow(dk-1));
      dlg.querySelector(".nx").addEventListener("click",()=>zshow(dk+1));
      dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
      dlg.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")zshow(dk-1);if(e.key==="ArrowRight")zshow(dk+1)});
      dlg.addEventListener("close",()=>{if(dk!==Math.round(s))go(dk)});
    }
    dlg.querySelector(".x").setAttribute("aria-label",T("关闭","Close"));
    dlg.querySelector(".pv").setAttribute("aria-label",T("上一页","Previous spread"));
    dlg.querySelector(".nx").setAttribute("aria-label",T("下一页","Next spread"));
    zshow(Math.round(s));dlg.showModal();
  }
  function zshow(k){
    dk=clamp(k,0,N);
    const ps=[dk>=1?2*dk-1:-1,dk<N?2*dk:-1].filter(i=>i>=0);
    dlg.querySelector(".fb-zs").innerHTML=ps.map(i=>`<img src="${esc((o.big||o.src)(i))}" alt="${esc(T("第 "+(i+1)+" 页","Page "+(i+1)))}" style="aspect-ratio:${ratio}">`).join("");
    dlg.querySelector(".fb-zs").classList.toggle("one",ps.length===1);
    const c=o.caps&&o.caps[dk];dlg.querySelector(".fb-zc").textContent=`${pgText(dk)}${c?" · "+L(c):""}`;
    dlg.querySelector(".pv").disabled=dk<=0;dlg.querySelector(".nx").disabled=dk>=N;
  }
  bZoom.addEventListener("click",zoom);

  /* ---------- start ---------- */
  words();
  D.addEventListener("langchange",()=>{words();if(dlg&&dlg.open)zshow(dk)});
  new ResizeObserver(layout).observe(box);
  if(scrollMode){addEventListener("scroll",onScroll,{passive:true});s=sOfU(progress())}
  want(Math.round(s));layout();
  const api={next,prev,go,get state(){return s},N,el:stage,
    setState(v){anim=null;drag=null;peek=null;s=clamp(v,0,N);want(Math.round(s));dirty=1;kick()},hideHint(){seen()}};
  YHBook.all.push(api);
  return api;
}
YHBook.all=[];
window.YHBook=YHBook;
})();
