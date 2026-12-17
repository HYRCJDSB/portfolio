/* The Art of Deconstruction — interactive parts of the project page.
   A specimen · B compose · C type tester · D texture · E layout system · F originals (scroll) · G applications */
(function(){
const {lang,esc}=window.YHI18N;
const t=(zh,en)=>lang()==="en"?en:zh;
const G=window.GLYPHS,YH=window.YH,CAP=YH.CAP;
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const IMG="../../images/moma/";
const $=id=>document.getElementById(id);
const NS="http://www.w3.org/2000/svg";
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

/* fragment directions, measured once per glyph: unit vector from the letter's centre to each fragment's centre */
const meas=document.createElementNS(NS,"svg");
meas.setAttribute("width","0");meas.setAttribute("height","0");meas.setAttribute("aria-hidden","true");
meas.style.cssText="position:absolute;left:-9999px;top:0";
document.body.appendChild(meas);
const VEC={},BB={};
function vecs(ch){
  if(VEC[ch])return VEC[ch];
  const g=G[ch];meas.innerHTML=g.p.map(d=>`<path d="${d}"/>`).join("");
  const bb=[...meas.children].map(p=>p.getBBox());BB[ch]=bb;
  const cx=g.w/2,cy=CAP/2,many=g.p.length>1;
  VEC[ch]=bb.map(b=>{const x=b.x+b.width/2-cx,y=b.y+b.height/2-cy,l=Math.hypot(x,y)||1;return many?[x/l,y/l]:[0,0]});
  return VEC[ch];
}

/* ================= A. specimen ================= */
const LET="ABCDEFGHIJKLMNOPQRSTUVWXYZ",NUM="0123456789",PX=10,PY=8;
let gMode="whole",sel="W";
const gsvg=ch=>{const g=G[ch];return `<svg viewBox="${-PX} ${-PY} ${(g.w+PX*2).toFixed(1)} ${CAP+PY*2}" aria-hidden="true">${g.p.map(d=>`<path d="${d}"/>`).join("")}</svg>`};
const cell=ch=>`<button type="button" class="gl" data-ch="${ch}" aria-pressed="${ch===sel}"><span class="ch" aria-hidden="true">${ch}</span><span class="n" aria-hidden="true">${G[ch].p.length}</span>${gsvg(ch)}</button>`;
$("gLet").innerHTML=[...LET].map(cell).join("");
$("gNum").innerHTML=[...NUM].map(cell).join("");
function cellLabels(){document.querySelectorAll(".gl").forEach(b=>{const ch=b.dataset.ch,n=G[ch].p.length;b.setAttribute("aria-label",t(`${ch}，${n} 块碎片`,`${ch}, ${n} fragment${n>1?"s":""}`))})}
function applyMode(){
  const D=14;
  document.querySelectorAll(".gl").forEach(b=>{
    const v=vecs(b.dataset.ch);
    b.querySelectorAll("path").forEach((p,i)=>{p.style.transform=gMode==="apart"?`translate(${(v[i][0]*D).toFixed(2)}px,${(v[i][1]*D).toFixed(2)}px)`:""});
  });
  drawZoom();
}
function drawZoom(){
  const g=G[sel],v=vecs(sel),bb=BB[sel],D=gMode==="apart"?16:0;
  const side=Math.max(g.w,CAP)+60,ox=(side-g.w)/2,oy=(side-CAP)/2;
  const nums=bb.map((b,i)=>{const x=b.x+b.width/2+v[i][0]*D,y=b.y+b.height/2+v[i][1]*D;return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="7.5" fill="#ff5b14"/><text y="3.4" text-anchor="middle" font-size="9.5" font-weight="700" font-family="Inter,sans-serif" fill="#17151a">${i+1}</text></g>`}).join("");
  $("zoom").innerHTML=`<svg viewBox="${-ox} ${-oy} ${side} ${side}" role="img" aria-label="${esc(sel)}">${g.p.map((d,i)=>`<path d="${d}" style="transform:translate(${(v[i][0]*D).toFixed(2)}px,${(v[i][1]*D).toFixed(2)}px)"/>`).join("")}${nums}</svg>
  <div class="zi"><b>${esc(sel)}</b><span>${t(`${g.p.length} 块碎片<br>宽 ${Math.round(g.w)} 单位 · 字高 ${CAP}`,`${g.p.length} fragment${g.p.length>1?"s":""}<br>${Math.round(g.w)} units wide · cap ${CAP}`)}</span></div>`;
}
$("gMode").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;gMode=b.dataset.m;[...e.currentTarget.children].forEach(x=>x.setAttribute("aria-pressed",x===b));applyMode()});
document.querySelector(".spec").addEventListener("click",e=>{const b=e.target.closest(".gl");if(!b)return;sel=b.dataset.ch;document.querySelectorAll(".gl").forEach(x=>x.setAttribute("aria-pressed",x===b));drawZoom()});
cellLabels();applyMode();

/* ================= B. compose ================= */
const CW=1000,CHh=1250;
const cnv=$("cnv");
cnv.innerHTML=`<svg viewBox="0 0 ${CW} ${CHh}" id="cSvg" role="img"></svg>`;
const csvg=$("cSvg");
let items=[],preset="over",seed=7;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let q=Math.imul(s^s>>>15,1|s);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296}}
const word=()=>{const s=($("cTxt").value||"").toUpperCase().replace(/[^A-Z0-9]/g,"");return s||"GALLIANO"};
const mk=(ch,x,y,s,r=0,bl=0)=>({ch,x,y,s,r,bl,off:G[ch].p.map(()=>[0,0])});
const PRE={
  over(R){ /* two huge letters printed over each other, the word small underneath */
    const L=word(),a=L[Math.floor(R()*L.length)],b=L[(L.indexOf(a)+1+Math.floor(R()*(L.length-1)))%L.length]||a;
    const it=[mk(a,380+R()*80,520+R()*60,7.2+R()*.8,0,1),mk(b,600+R()*80,700+R()*60,6.2+R()*.8,R()<.25?180:0,1)];
    const sm=Math.min(.62,780/YH.layout(L).w),lay=YH.layout(L);
    lay.items.forEach(o=>it.push(mk(o.ch,70+(o.x+o.g.w/2)*sm,1150,sm)));
    it.push(...[..."2027"].map((c,i)=>mk(c,860+i*30,92,.34)));
    return it;
  },
  stairs(R){ /* each letter smaller than the last, stepping down the page */
    const L=word(),n=L.length,first=Math.min(3.9,14/n+1.1),ratio=Math.pow(.24,1/Math.max(1,n-1));
    const sz=[...L].map((c,i)=>first*Math.pow(ratio,i));
    const d=[0];for(let i=1;i<n;i++)d.push(d[i-1]+(sz[i-1]+sz[i])/2);
    const tot=d[n-1]||1,x0=170,y0=190,x1=880,y1=1110;
    return [...L].map((c,i)=>mk(c,x0+(x1-x0)*d[i]/tot+(R()-.5)*20,y0+(y1-y0)*d[i]/tot,sz[i],0,i%3===1?1:0));
  },
  burst(R){ /* one letter blown apart in the middle, the rest orbiting */
    const L=word(),big=mk(L[0],CW/2,CHh/2-30,6.2);
    const v=vecs(big.ch);big.off=v.map(q=>[q[0]*(46+R()*30),q[1]*(46+R()*30)]);
    const it=[big],m=18;
    for(let i=0;i<m;i++){const a=i/m*Math.PI*2+R()*.1,c=L[(i+1)%L.length];it.push(mk(c,CW/2+Math.cos(a)*405,CHh/2-30+Math.sin(a)*455,.48+R()*.32,a*180/Math.PI+90))}
    return it;
  },
  scatter(R){ /* one large, a few medium, many small; quarter turns; some pieces loose */
    const L=word(),it=[];const pick=()=>L[Math.floor(R()*L.length)];
    const spec=[[5.4,1]].concat(Array.from({length:3},()=>[2.1+R()*.9,0]),Array.from({length:10},()=>[.6+R()*.7,0]));
    spec.forEach(([s,bl],i)=>{const c=pick(),m=mk(c,140+R()*720,150+R()*950,s,[0,0,0,90,180,270][Math.floor(R()*6)],bl);
      if(R()<.4){const v=vecs(c);m.off=v.map(q=>R()<.5?[q[0]*(20+R()*40),q[1]*(20+R()*40)]:[0,0])}
      it.push(m)});
    return it;
  },
  grid(R){ /* a 4 × 5 grid; every letter a different size, sitting on the bottom-left of its cell */
    const L=word(),cols=4,rows=5,ml=70,mt=70,cw=(CW-ml*2)/cols,chh=(CHh-mt*2)/rows,sizes=[1,.42,.74,.56,.9,.34,.66];
    const it=[];let k=0;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const ch=L[k%L.length],g=G[ch],f=sizes[(k*3+r)%sizes.length]*(.85+R()*.15),s=Math.min(chh*.92/CAP,cw*.95/g.w)*f;
      it.push(mk(ch,ml+c*cw+g.w*s/2+4,mt+(r+1)*chh-CAP*s/2-4,s,(k%5===3)?180:0));k++;
    }
    return it;
  }
};
function gen(){items=PRE[preset](rng(seed));draw()}
function tf(it){const g=G[it.ch];return `translate(${it.x.toFixed(1)} ${it.y.toFixed(1)}) rotate(${(+it.r).toFixed(1)}) scale(${it.s.toFixed(3)}) translate(${(-g.w/2).toFixed(1)} ${-CAP/2})`}
function draw(){
  csvg.innerHTML=`<rect width="${CW}" height="${CHh}" fill="#000"/>`+items.map((it,i)=>`<g${it.bl?' class="bl"':""} transform="${tf(it)}">${G[it.ch].p.map((d,j)=>`<path d="${d}" fill="#f4f2ee" data-i="${i}" data-j="${j}" style="transform:translate(${it.off[j][0].toFixed(1)}px,${it.off[j][1].toFixed(1)}px)"/>`).join("")}</g>`).join("");
  csvg.setAttribute("aria-label",t("字母组合：","Letter composition: ")+items.map(i=>i.ch).join(""));
}
function setOff(fn){items.forEach((it,i)=>{const v=vecs(it.ch);it.off=v.map((q,j)=>fn(q,j,it))});
  csvg.querySelectorAll("path").forEach(p=>{const it=items[+p.dataset.i],o=it.off[+p.dataset.j];p.style.transform=`translate(${o[0].toFixed(1)}px,${o[1].toFixed(1)}px)`})}
$("cApart").addEventListener("click",()=>{const R=rng(seed+99);setOff(q=>[q[0]*(26+R()*22),q[1]*(26+R()*22)])});
$("cBack").addEventListener("click",()=>setOff(()=>[0,0]));
$("cShuf").addEventListener("click",()=>{seed+=1;gen()});
$("cPre").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;preset=b.dataset.p;[...e.currentTarget.children].forEach(x=>x.setAttribute("aria-pressed",x===b));gen()});
let ct;$("cTxt").addEventListener("input",()=>{clearTimeout(ct);ct=setTimeout(gen,180)});
function toC(e){const p=csvg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(csvg.getScreenCTM().inverse())}
csvg.addEventListener("pointerdown",e=>{
  const p=e.target.closest("path");if(!p)return;
  e.preventDefault();
  const it=items[+p.dataset.i],j=+p.dataset.j,s0=toC(e),o0=[...it.off[j]];
  cnv.classList.add("drag");try{p.setPointerCapture(e.pointerId)}catch(_){}
  p.parentNode.appendChild(p);
  const mv=ev=>{const c=toC(ev),dx=c.x-s0.x,dy=c.y-s0.y,a=-it.r*Math.PI/180;
    it.off[j]=[o0[0]+(dx*Math.cos(a)-dy*Math.sin(a))/it.s,o0[1]+(dx*Math.sin(a)+dy*Math.cos(a))/it.s];
    p.style.transform=`translate(${it.off[j][0].toFixed(1)}px,${it.off[j][1].toFixed(1)}px)`};
  const up=()=>{cnv.classList.remove("drag");p.removeEventListener("pointermove",mv);p.removeEventListener("pointerup",up);p.removeEventListener("pointercancel",up)};
  p.addEventListener("pointermove",mv);p.addEventListener("pointerup",up);p.addEventListener("pointercancel",up);
});
$("cSave").addEventListener("click",()=>{
  const c=csvg.cloneNode(true);c.setAttribute("xmlns",NS);c.setAttribute("width",CW);c.setAttribute("height",CHh);
  c.querySelectorAll("g.bl").forEach(g=>g.setAttribute("style","mix-blend-mode:difference"));
  const img=new Image();
  img.onload=()=>{const cv=document.createElement("canvas");cv.width=CW*2;cv.height=CHh*2;cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
    cv.toBlob(b=>{if(!b)return;const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="deconstruction-composition.png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},"image/png")};
  img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(c));
});
gen();

/* ================= C. type tester ================= */
const tIn=$("tIn"),tSz=$("tSz"),tTr=$("tTr"),tOut=$("tOut");let tMode="optical";
function line(text,o,boxes){
  const L=YH.layout(text,o);
  const body=L.items.map(({x,g})=>`<g transform="translate(${x.toFixed(2)} 0)">${g.p.map(d=>`<path d="${d}"/>`).join("")}${boxes?`<rect class="bx" width="${g.w.toFixed(2)}" height="${CAP}" fill="none" stroke="#ff5b14" stroke-width="1" vector-effect="non-scaling-stroke"/>`:""}</g>`).join("");
  return `<svg viewBox="0 0 ${L.w.toFixed(2)} ${CAP}" fill="currentColor" aria-hidden="true" style="overflow:visible">${body}</svg>`;
}
function renderT(){
  const raw=tIn.value.toUpperCase().replace(/[^A-Z0-9 ]/g,"").replace(/\s+/g," ").trim()||"A";
  const size=+tSz.value,tr=+tTr.value,o={track:tr,mode:tMode};
  $("tSzO").textContent=size+"px";$("tTrO").textContent=(tr>0?"+":"")+tr;
  const cs=getComputedStyle(tOut),avail=Math.max(100,tOut.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)),per=size/CAP;
  const lines=[];let cur="";
  for(const w of raw.split(" ")){const test=cur?cur+" "+w:w;if(!cur||YH.layout(test,o).w*per<=avail)cur=test;else{lines.push(cur);cur=w}}
  if(cur)lines.push(cur);
  const widest=Math.max(...lines.map(l=>YH.layout(l,o).w));
  tOut.style.setProperty("--th",Math.min(size,avail/widest*CAP).toFixed(1)+"px");
  tOut.innerHTML=lines.map(l=>line(l,o,$("tBx").checked)).join("");
  tOut.setAttribute("aria-label",raw);
}
[tIn,tSz,tTr].forEach(el=>el.addEventListener("input",renderT));
$("tBx").addEventListener("change",renderT);
$("tSp").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;tMode=b.dataset.v;[...e.currentTarget.children].forEach(x=>x.setAttribute("aria-pressed",x===b));renderT()});
$("tBg").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;tOut.className="tester "+b.dataset.b;[...e.currentTarget.children].forEach(x=>x.setAttribute("aria-pressed",x===b))});
$("tPre").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;tIn.value=b.textContent;renderT()});
new ResizeObserver(renderT).observe(tOut);
function spNote(){
  const w="WAVY LATTE";
  $("spNote").innerHTML=`<figure><div>${line(w,{mode:"box"},true)}</div><figcaption>${t("原来：每个外框之间空 8 单位。AV、WA 之间像空了一格，LA、AT 又贴得太近。","Before: 8 units between every box. AV and WA look a whole space apart while LA and AT crowd.")}</figcaption></figure>
  <figure><div>${line(w,{mode:"optical"},true)}</div><figcaption>${t("现在：每一对的空白面积相同。外框可以互相重叠，看起来反而一样宽。","Now: the same white area for every pair. The boxes may overlap, yet the gaps finally look equal.")}</figcaption></figure>`;
}
spNote();

/* ================= D. texture ================= */
const tex=$("tex"),xL=$("xL"),xB=$("xB");let xm="radial";
function renderX(){
  const W=tex.clientWidth||400,H=tex.clientHeight||500,n=+xL.value,blur=+xB.value;
  $("xLO").textContent=n;$("xBO").textContent=blur;
  const l1=YH.layout("JOHN"),l2=YH.layout("GALLIANO");
  const s=Math.min((W*.84)/Math.max(l1.w,l2.w),H/(CAP*4.2));
  const wd=(tx,l,y)=>`<g transform="translate(${((W-l.w*s)/2).toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(4)})">${YH.type(tx).replace(/^<svg[^>]*>|<\/svg>$/g,"")}</g>`;
  const y1=H/2-CAP*s*1.12,y2=H/2+CAP*s*.12;
  const front=wd("JOHN",l1,y1)+wd("GALLIANO",l2,y2);
  let back="";
  for(let i=n;i>=1;i--){
    const k=i/Math.max(n,1),op=(.7-.5*k).toFixed(2);
    const tr=xm==="radial"?`translate(${W/2} ${H/2}) scale(${1+i*.16}) translate(${-W/2} ${-H/2})`:`translate(${W/2} ${H/2}) scale(${1+i*.015} ${1+i*.42}) translate(${-W/2} ${-H/2})`;
    back+=`<g transform="${tr}" opacity="${op}">${front}</g>`;
  }
  tex.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><filter id="bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs><g style="color:#cfc9d3" filter="${blur?"url(#bl)":""}">${back}</g><g style="color:#fff8f2">${front}</g></svg>`;
}
[xL,xB].forEach(el=>el.addEventListener("input",renderX));
$("xMode").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;xm=b.dataset.m;[...e.currentTarget.children].forEach(x=>x.setAttribute("aria-pressed",x===b));renderX()});
new ResizeObserver(renderX).observe(tex);

/* ================= E. layout system (all values measured from the final PDF, in pt) ================= */
const LAY={
  banner:{W:1224,H:489.6,f:"o-banner",n:{zh:"中庭横幅",en:"Atrium banner"},sz:"1224 × 489.6 pt · 2.5 : 1",m:[38.5,38.5],
    h:[[36,38.5,1185.5],[88,38.5,1185.5],[197.5,38.5,1185.5],[380.5,38.5,1185.5]],
    b:[["hdr",37,48.5,1189,77,28.5],["title",39.5,216.5,484,265.5,49],["title",34.5,285,1189,367,82],["logo",38,427,148.5,455.5,28.5],["info",1008,428,1187.5,457]],
    s:{zh:["画幅 1224 × 489.6 pt，2.5 : 1","左右边距 38.5 pt（宽度的 3.1%）","4 条细线把高度切成 36 · 52 · 109.5 · 183 · 109","三级字高 28.5 → 49 → 82 pt，每级约 ×1.7","标题距上下细线 19 / 13.5 pt","MoMA 字标高 28.5 pt 在左下；展期右对齐到右边距"],
       en:["Artboard 1224 × 489.6 pt, 2.5 : 1","Side margins 38.5 pt (3.1% of the width)","4 hairlines cut the height into 36 · 52 · 109.5 · 183 · 109","Three cap heights 28.5 → 49 → 82 pt, about ×1.7 per step","Title sits 19 / 13.5 pt from the hairlines","MoMA wordmark 28.5 pt high, bottom left; dates flush right"]}},
  "poster-b":{W:792,H:1224,f:"o-poster-b",n:{zh:"地铁海报",en:"Subway poster"},sz:"792 × 1224 pt · 11 × 17 in",m:[40,39.5],
    h:[[24.5,39.5,752.5],[55,40,752.5],[86,309,755.5],[522.5,42,754],[687,41,754]],
    b:[["hdr",39.5,30,131.5,51,21],["hdr",311,61.5,477.5,82.5,21],["hdr",608.5,93.5,748,114.5,21],["title",46,546,540,595.5,49.5],["title",47.5,614.5,743,664,49.5],["logo",29,1159,180.5,1198,39],["info",575,1161,755.5,1201.5]],
    s:{zh:["画幅 792 × 1224 pt，11 × 17 英寸","左右边距 40 pt（5.1%）","页眉三个词走楼梯：每级下移 31 pt，x = 39.5 / 311 / 608.5","标题带在 42.7%–56.1% 的高度，带高 164.5 pt","两行标题字高 49.5 pt，行距 68.5 pt = 1.38 × 字高","标题到上下细线 23.5 / 23 pt：居中","资讯栏从 x = 575（72.6%）开始"],
       en:["Artboard 792 × 1224 pt, 11 × 17 in","Side margins 40 pt (5.1%)","The header steps like stairs: 31 pt down per word, x = 39.5 / 311 / 608.5","Title band from 42.7% to 56.1% of the height, 164.5 pt tall","Two title lines, cap 49.5 pt, line pitch 68.5 pt = 1.38 × cap","Title 23.5 / 23 pt from the hairlines: centred","Details column starts at x = 575 (72.6%)"]}},
  "poster-a":{W:792,H:1224,f:"o-poster-a",n:{zh:"候车亭海报",en:"Bus-shelter poster"},sz:"792 × 1224 pt · 11 × 17 in",m:[47,38],h:[],
    b:[["title",65,230,595,311.5,81.5],["title",541.5,340,695,418,78],["title",72.5,498.5,629.5,577,78.5],["title",121,605.5,725,691.5,86],["title",219.5,783.5,569.5,862.5,79],["title",84.5,891.5,707.5,970,78.5],["logo",47,1143.5,199,1182.5,39],["info",573.5,1144,754,1184.5]],
    s:{zh:["没有细线：6 行标题自己撑起版面","标题字高 78–86 pt，是海报 B 的 1.6 倍","对齐左右交替：左 · 右 · 左 · 右 · 中 · 中","DECONSTRUCTION 断成 DECONST / RUCTION（7 + 7）","组内行距 107–110 pt ≈ 1.37 × 字高，组与组之间多空 50–70 pt","资讯栏从 x = 573.5 开始，和海报 B 对齐"],
       en:["No hairlines: six title lines hold the page","Cap height 78–86 pt, 1.6 × poster B","Alignment alternates: left · right · left · right · centre · centre","DECONSTRUCTION splits into DECONST / RUCTION (7 + 7)","Pitch inside a group 107–110 pt ≈ 1.37 × cap; 50–70 pt extra between groups","Details column starts at x = 573.5, aligned with poster B"]}},
  flag:{W:408,H:1224,f:"o-flag",n:{zh:"外墙竖幅",en:"Façade banner"},sz:"408 × 1224 pt · 1 : 3",m:[36.5,33.5],h:[],
    b:[["title",28,136.5,217.5,196.5,60],["title",173,227.5,361.5,287.5,60],["title",29,319,146.5,378.5,59.5],["title",35.5,440,372,500,60],["title",53,528,355,588,60],["title",134.5,608.5,372.5,668.5,60],["hdr",35.5,727,373,777,50],["name",115,882.5,300.5,924.5,42],["name",43,940,374.5,982,42],["logo",36.5,1152,146.5,1180.5,28.5],["info",203.5,1151.5,383.5,1180.5]],
    s:{zh:["最窄的画幅：408 × 1224 pt，1 : 3","标题拆成 THE / ART / OF / DECON / STRUC / TION 六行","三级字高：标题 60 → FASHION 50 → 姓名 42 pt","前三行左右交替，后三行越来越靠右","行距放松到 1.5 × 字高，短行才透气","资讯栏从正中间开始（x = 203.5）"],
       en:["The narrowest format: 408 × 1224 pt, 1 : 3","Title in six lines: THE / ART / OF / DECON / STRUC / TION","Three cap heights: title 60 → FASHION 50 → name 42 pt","The first three lines alternate sides, the last three drift right","Line pitch loosens to 1.5 × cap so short lines can breathe","Details start at the exact middle (x = 203.5)"]}},
  totem:{W:438.3,H:1224,f:"o-totem",n:{zh:"大堂导视柱",en:"Lobby totem"},sz:"438 × 1224 pt",m:[38,38.8],h:[[525.5,38,399.5]],
    b:[["info",50.5,121.5,90.5,135],["num",39,147.5,231.5,414.5,267],["info",261.5,377,341.5,414],["title",33.5,561,374,609.5,48.5],["title",34,628.5,129.5,677,48.5],["title",33.5,696,307,744.5,48.5],["title",41.5,763.5,287.5,812,48.5],["title",43,831,236.5,879.5,48.5],["logo",34,1065.5,153,1096.5,31]],
    s:{zh:["画幅 438 × 1224 pt","楼层数字 1 高 267 pt，是标题字高的 5.5 倍","唯一一条细线在 43% 高度，分开导视和展名","标题 5 行，字高 48.5，行距 67.5 = 1.39 × 字高","MoMA 字标下面还留出 127 pt"],
       en:["Artboard 438 × 1224 pt","The floor numeral is 267 pt tall, 5.5 × the title cap height","A single hairline at 43% of the height separates wayfinding from title","Five title lines, cap 48.5, pitch 67.5 = 1.39 × cap","127 pt left below the MoMA wordmark"]}},
  panel:{W:792,H:1185.5,f:"o-panel",n:{zh:"展区墙板",en:"Section panel"},sz:"792 × 1185.5 pt",m:[61,72.5],h:[[265.5,62.5,716],[433,60,713.5]],
    b:[["num",62,72,305,229,157],["title",55.5,311.5,719.5,406,94.5],["body",64.5,480.5,704,683],["logo",60,1072.5,170.5,1100.5,28],["info",603.5,1078.5,718.5,1099.5]],
    s:{zh:["画幅 792 × 1185.5 pt","边距 61 pt（7.7%），比海报宽：这是站着读的板","01 字高 157，COUTURE 94.5：比例 1.66","COUTURE 夹在两条细线之间（上 46 / 下 27 pt）","正文 6 行，行距 36 pt","右下角是展厅编号 Gallery [101]"],
       en:["Artboard 792 × 1185.5 pt","Margins 61 pt (7.7%), wider than the posters: this panel is read standing","01 is 157 pt tall, COUTURE 94.5: a ratio of 1.66","COUTURE between two hairlines (46 above / 27 below)","Six lines of body text on a 36 pt pitch","Gallery number bottom right"]}},
  "ig-1":{W:792,H:990,f:"o-ig-1",n:{zh:"Instagram · 主视觉",en:"Instagram · key visual"},sz:"792 × 990 pt · 4 : 5",m:[39,32],h:[[855.5,48.5,743.5]],
    b:[["title",39,44,737,148,104],["title",540.5,188,735.5,290.5,102.5],["title",42,349.5,730.5,477,127.5],["title",57,508,724.5,649,141],["title",55,677,594,814.5,137.5],["name",51,887,503,923.5,36],["logo",643.5,895.5,760,925.5,30]],
    s:{zh:["画幅 792 × 990 pt，4 : 5","标题越往下越大：104 → 102.5 → 127.5 → 141 → 137.5 pt","每一行都撑满版宽（x 39 → 737）","OF 单独右对齐，像一个停顿","页脚细线在 86.4% 高度，下面是姓名和 MoMA"],
       en:["Artboard 792 × 990 pt, 4 : 5","The title grows downwards: 104 → 102.5 → 127.5 → 141 → 137.5 pt","Every line fills the width (x 39 → 737)","OF alone on the right, like a pause","Footer hairline at 86.4% of the height, name and MoMA below"]}}
};
const ORDER=["banner","poster-b","poster-a","flag","totem","panel","ig-1"];
let cur="banner";
function overlay(k,opts={}){
  const d=LAY[k],fs=opts.fs||Math.max(d.W,d.H)/48,lab=opts.labels!==false;
  let s="";
  if(opts.bg)s+=`<rect width="${d.W}" height="${d.H}" fill="#0d0c0f"/>`;
  const [ml,mr]=d.m;
  s+=`<line class="mg" x1="${ml}" y1="0" x2="${ml}" y2="${d.H}"/><line class="mg" x1="${d.W-mr}" y1="0" x2="${d.W-mr}" y2="${d.H}"/>`;
  if(lab)s+=`<text x="${ml+6}" y="${fs*1.3}" font-size="${fs}" class="mgt">${ml}</text>`;
  d.h.forEach(([y,x0,x1])=>{s+=`<line class="hl" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/>`;if(lab)s+=`<text x="${x1-4}" y="${y-fs*.35}" font-size="${fs}" text-anchor="end">y ${y}</text>`});
  d.b.forEach(([r,x0,y0,x1,y1,cap])=>{s+=`<rect class="bx ${r}" x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}"/>`;if(lab&&cap)s+=`<text x="${x0+4}" y="${y0+(y1-y0)/2+fs*.36}" font-size="${fs}">${cap}</text>`});
  return s;
}
function skel(){
  $("skel").innerHTML=ORDER.map(k=>{const d=LAY[k];return `<button type="button" data-k="${k}" aria-pressed="${k===cur}" style="--ar:${(d.W/d.H).toFixed(3)}"><svg viewBox="0 0 ${d.W} ${d.H}" aria-hidden="true" style="aspect-ratio:${d.W}/${d.H}">${overlay(k,{bg:1,labels:false})}</svg><span>${esc(t(d.n.zh,d.n.en))}</span></button>`}).join("");
}
function insp(){
  const d=LAY[cur],ib=$("ibox");
  ib.style.aspectRatio=`${d.W}/${d.H}`;
  ib.style.width=`min(100%, ${(d.W/d.H*70).toFixed(2)}vh)`;
  ib.innerHTML=`<img src="${IMG+d.f}.jpg" alt="${esc(t(d.n.zh,d.n.en))}"><svg viewBox="0 0 ${d.W} ${d.H}" aria-hidden="true">${overlay(cur,{fs:Math.max(d.W,d.H)/46})}</svg>`;
  ib.querySelectorAll("text").forEach(x=>x.setAttribute("font-size",(Math.max(d.W,d.H)/46).toFixed(1)));
  $("ispec").innerHTML=`<h3>${esc(t(d.n.zh,d.n.en))}</h3><p class="mute" style="margin:0">${esc(d.sz)}</p><ol>${d.s[lang()].map(x=>`<li><span>${esc(x)}</span></li>`).join("")}</ol>`;
}
$("skel").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;cur=b.dataset.k;[...$("skel").children].forEach(x=>x.setAttribute("aria-pressed",x===b));insp()});
$("iLeg").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",on);$("ibox").classList.toggle("no-"+b.dataset.k,!on)});
function charts(){
  /* margins */
  const M=[[t("横幅","Banner"),38.5],[t("海报 B","Poster B"),40],[t("海报 A","Poster A"),47],[t("竖幅","Flag"),36.5],[t("导视柱","Totem"),38],["Instagram",39],[t("墙板","Panel"),61]];
  const W=300,rh=22,x0=78,sc=(W-x0-40)/70;
  $("chMargin").innerHTML=`<svg viewBox="0 0 ${W} ${M.length*rh+16}" role="img" aria-label="${esc(t("各画幅左边距","Left margin by format"))}">${M.map(([n,v],i)=>`<text class="lab" x="0" y="${i*rh+15}">${esc(n)}</text><rect x="${x0}" y="${i*rh+5}" width="${(v*sc).toFixed(1)}" height="13" rx="4" fill="${v>50?"#c7b6ff":"#ff5b14"}"/><text x="${(x0+v*sc+6).toFixed(1)}" y="${i*rh+15}">${v}</text>`).join("")}<line x1="${x0+40*sc}" y1="0" x2="${x0+40*sc}" y2="${M.length*rh+4}" stroke="currentColor" stroke-dasharray="3 3" opacity=".5"/><text x="${x0+40*sc+3}" y="${M.length*rh+14}">40 pt</text></svg>`;
  /* the ×1.7 ladder, drawn with the letter A of the typeface itself */
  const S=[[28.5,t("横幅页眉","banner header")],[48.5,t("横幅·导视柱·海报B","banner · totem · poster B")],[82,t("横幅第二行·海报A","banner line 2 · poster A")],[140,"Instagram (141)"]];
  const A=G.A,hmax=140,sh=118/hmax;let x=4,out="";
  S.forEach(([v,lab],i)=>{const s=v*sh/CAP,w=A.w*s;out+=`<g transform="translate(${x.toFixed(1)} ${(122-v*sh).toFixed(1)}) scale(${s.toFixed(4)})">${A.p.map(d=>`<path d="${d}" fill="currentColor"/>`).join("")}</g><text class="lab" x="${x.toFixed(1)}" y="138">${v}</text><text x="${x.toFixed(1)}" y="152" style="font-size:9.5px">${esc(lab)}</text>`;
    if(i<S.length-1)out+=`<text x="${(x+w+4).toFixed(1)}" y="${(122-v*sh*0.5).toFixed(1)}" style="fill:#ff5b14">×1.7</text>`;x+=w+34});
  $("chScale").innerHTML=`<svg viewBox="0 0 ${x.toFixed(0)} 158" role="img" aria-label="${esc(t("字高阶梯 28.5、48.5、82、140","Cap-height ladder 28.5, 48.5, 82, 140"))}">${out}</svg>`;
}
skel();insp();charts();

/* ================= F. originals: scroll-driven ================= */
const FL=[
  {f:"o-banner",w:2000,h:800,lay:"banner",n:{zh:"中庭横幅",en:"Atrium banner"},sz:"1224 × 489.6 pt · 2.5 : 1",x:{zh:["4 条细线把画面切成 5 条带","三级字高 28.5 → 49 → 82 pt","DECONSTRUCTION 一行撑满两个边距之间"],en:["4 hairlines cut it into 5 bands","Three cap heights: 28.5 → 49 → 82 pt","DECONSTRUCTION fills the full measure"]}},
  {f:"o-poster-a",w:1165,h:1800,lay:"poster-a",n:{zh:"候车亭海报",en:"Bus-shelter poster"},sz:"792 × 1224 pt · 11 × 17 in",x:{zh:["6 行标题左右交替对齐","DECONSTRUCTION 断成 7 + 7","背景是放射状的字母纹理"],en:["Six title lines alternate left and right","DECONSTRUCTION splits 7 + 7","Behind it, a radial texture made of letters"]}},
  {f:"o-poster-b",w:1165,h:1800,lay:"poster-b",n:{zh:"地铁海报",en:"Subway poster"},sz:"792 × 1224 pt · 11 × 17 in",x:{zh:["页眉三个词像楼梯一样往右下走","标题带在画面 42.7%–56.1% 的高度","背景是拉丝的字母纹理"],en:["The header steps down to the right like stairs","Title band from 42.7% to 56.1% of the height","Behind it, letters streaked into a brushed texture"]}},
  {f:"o-flag",w:600,h:1800,lay:"flag",n:{zh:"外墙竖幅",en:"Façade banner"},sz:"408 × 1224 pt · 1 : 3",x:{zh:["最窄的画幅：标题拆成 6 行","字高三级：60 → 50 → 42 pt","资讯栏从正中间开始"],en:["The narrowest format: the title in six lines","Three cap heights: 60 → 50 → 42 pt","Details start at the exact middle"]}},
  {f:"o-monogram",w:1165,h:1800,n:{zh:"街旗字标",en:"Street-flag monogram"},sz:"792 × 1224 pt",x:{zh:["J 和 G 叠成字标，OHN 和 ALLIANO 贴着弧线","同一个字标做白、黑两面","挂在街灯上，黑白交替"],en:["J and G stacked into a monogram, OHN and ALLIANO following the curves","One monogram, a white and a black side","Hung on street lights, black and white in turn"]}},
  {f:"o-totem",w:645,h:1800,lay:"totem",n:{zh:"大堂导视柱",en:"Lobby totem"},sz:"438 × 1224 pt",x:{zh:["楼层数字 1 高 267 pt，是标题的 5.5 倍","唯一一条细线在 43% 高度","标题行距 67.5 = 1.39 × 字高"],en:["The floor numeral is 267 pt, 5.5 × the title","A single hairline at 43% of the height","Title pitch 67.5 = 1.39 × cap"]}},
  {f:"o-panel",w:1203,h:1800,lay:"panel",n:{zh:"展区墙板",en:"Section panel"},sz:"792 × 1185.5 pt",x:{zh:["01 和 COUTURE 字高比 1.66","COUTURE 被两条细线夹住","正文 6 行，行距 36 pt"],en:["01 to COUTURE: a cap-height ratio of 1.66","COUTURE held between two hairlines","Six lines of text on a 36 pt pitch"]}},
  {f:"o-wall",w:2000,h:1295,n:{zh:"展墙文字",en:"Wall text"},sz:"1224 × 792 pt",x:{zh:["唯一的白底：要读的长文放在这里","左栏是展名和展期，右栏正文从 45% 宽开始","正文行距 20 pt"],en:["The only white artwork: the long text lives here","Title and dates on the left; body text starts at 45% of the width","Body text on a 20 pt pitch"]}},
  {f:"o-ticket",w:2000,h:728,n:{zh:"门票",en:"Ticket"},sz:"1650 × 600 pt",x:{zh:["左边 340 pt 是白色存根，字标竖排","标题两行，字高 85 pt","日期和场馆用大号无衬线字"],en:["The left 340 pt is a white stub with the monogram set vertically","Two title lines, cap 85 pt","Date and venue in large sans serif"]}},
  {f:"o-catalog",w:1391,h:1800,n:{zh:"展览图录",en:"Exhibition catalogue"},sz:"612 × 792 pt · US Letter",x:{zh:["封面只有字标和年份","THE ART OF DECONSTRUCTION 拉开字距排成一行小字","MoMA 居中放在底部"],en:["Only the monogram and the years on the cover","THE ART OF DECONSTRUCTION as one widely spaced small line","MoMA centred at the bottom"]}},
  {f:"o-ig-1",w:1440,h:1800,lay:"ig-1",n:{zh:"Instagram · 主视觉",en:"Instagram · key visual"},sz:"792 × 990 pt · 4 : 5",x:{zh:["标题越往下越大：104 → 141 pt","每一行都撑满版宽","OF 单独右对齐，像一个停顿"],en:["The title grows downwards: 104 → 141 pt","Every line fills the width","OF alone on the right, like a pause"]}},
  {f:"o-ig-2",w:1440,h:1800,n:{zh:"Instagram · 预告",en:"Instagram · teaser"},sz:"792 × 990 pt · 4 : 5",x:{zh:["COMING SOON 两种字号交替：102.5 / 145.5 pt","中间是一张人物照片","字标和 MoMA 压在底部"],en:["COMING SOON alternates two sizes: 102.5 / 145.5 pt","A portrait photograph in the middle","Monogram and MoMA along the bottom"]}},
  {f:"o-ig-3",w:1437,h:1800,n:{zh:"Instagram · 字体",en:"Instagram · typeface"},sz:"792 × 992 pt · 4 : 5",x:{zh:["JOHN 字高 150 pt，GALLIANO 85 pt","背景铺满模糊的字母","三张连起来就是一条预告"],en:["JOHN at 150 pt cap height, GALLIANO at 85 pt","Blurred letters fill the background","Together the three posts form one teaser"]}}
];
const fl=$("fl"),art=$("flArt"),N=FL.length;
fl.style.setProperty("--n",N);
const two=i=>String(i+1).padStart(2,"0");
if(RM){
  fl.classList.add("static");
  fl.querySelector(".fl-stage").innerHTML=`<div class="fl-list" data-lb>${FL.map((o,i)=>`<figure><button class="shot" type="button" data-full="${IMG+o.f}.jpg" data-cap="${esc(o.n.zh)}" data-cap-en="${esc(o.n.en)}"><img src="${IMG+o.f}.jpg" width="${o.w}" height="${o.h}" alt="" loading="lazy"></button><figcaption class="cap">${two(i)} · <span lang="zh-CN">${esc(o.n.zh)}</span><span lang="en">${esc(o.n.en)}</span> · ${esc(o.sz)}</figcaption></figure>`).join("")}</div>`;
}else{
  art.setAttribute("data-lb","");
  art.innerHTML=FL.map((o,i)=>`<div class="fl-item" data-i="${i}"><div class="fl-frame ${o.w>=o.h?"h":"v"}"></div></div>`).join("");
  $("flRail").innerHTML=FL.map((o,i)=>`<button type="button" data-i="${i}">${two(i)}</button>`).join("");
  const items=[...art.children];
  let geo=[],active=-1,P=-1;
  function build(){
    const aw=art.clientWidth,ah=art.clientHeight;
    geo=FL.map((o,i)=>{
      const sc=Math.min(aw/o.w,ah/o.h)*.94,fw=o.w*sc,fh=o.h*sc,hz=o.w>=o.h,K=hz?5:6;
      const fr=items[i].firstChild;fr.style.width=fw+"px";fr.style.height=fh+"px";
      let st="";
      for(let k=0;k<K;k++){
        const a=hz?k*fh/K:k*fw/K,len=(hz?fh:fw)/K+1;
        st+=`<div class="fl-strip" style="${hz?`top:${a}px;height:${len}px;`:`left:${a}px;width:${len}px;`}background-size:${fw}px ${fh}px;background-position:${hz?`0 ${-a}px`:`${-a}px 0`}"></div>`;
      }
      let lines="";
      const L=o.lay&&LAY[o.lay];
      if(L){
        lines+=`<line class="mg" pathLength="1" x1="${L.m[0]}" y1="0" x2="${L.m[0]}" y2="${L.H}"/><line class="mg" pathLength="1" x1="${L.W-L.m[1]}" y1="${L.H}" x2="${L.W-L.m[1]}" y2="0"/>`;
        L.h.forEach(([y,x0,x1])=>lines+=`<line pathLength="1" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/>`);
      }
      fr.innerHTML=st+(L?`<svg viewBox="0 0 ${L.W} ${L.H}" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>`:"")+`<button class="open shot" type="button" data-full="${IMG+o.f}.jpg" data-cap="${esc(o.n.zh)} · ${esc(o.sz)}" data-cap-en="${esc(o.n.en)} · ${esc(o.sz)}" aria-label="${esc(t("放大看：","Enlarge: ")+t(o.n.zh,o.n.en))}"></button>`;
      return {fw,fh,hz,K,strips:[...fr.querySelectorAll(".fl-strip")],lines:[...fr.querySelectorAll("line")],loaded:false};
    });
    P=-1;update(true);
  }
  const ease=x=>1-Math.pow(1-x,3);
  function info(i){
    const o=FL[i];
    $("flNo").innerHTML=`${two(i)}<small>/ ${N}</small>`;
    $("flName").textContent=t(o.n.zh,o.n.en);
    $("flSize").textContent=o.sz;
    $("flFacts").innerHTML=o.x[lang()].map(s=>`<li>${esc(s)}</li>`).join("");
    [...$("flRail").children].forEach((b,j)=>{b.setAttribute("aria-current",j===i);b.setAttribute("aria-label",`${two(j)} ${t(FL[j].n.zh,FL[j].n.en)}`)});
  }
  const stage=fl.querySelector(".fl-stage");
  const topOff=()=>parseFloat(getComputedStyle(stage).top)||64;
  function slice(){return (fl.offsetHeight-(innerHeight-topOff()))/N}
  function update(force){
    const r=fl.getBoundingClientRect(),sl=slice();
    const p=(topOff()-r.top)/sl; /* 0 when the stage starts to stick, N at the end */
    if(!force&&Math.abs(p-P)<.0005)return;P=p;
    $("flBar").style.width=(clamp(p/N)*100).toFixed(1)+"%";
    const i=Math.min(N-1,Math.max(0,Math.floor(p)));
    if(i!==active){active=i;info(i)}
    const lines=$("flLines").checked;
    items.forEach((el,j)=>{
      const u=p-j,g=geo[j];if(!g)return;
      const first=j===0,last=j===N-1;
      const vis=u>(first?-1.6:-.1)&&(last||u<1.04);
      el.classList.toggle("on",vis);
      if(!vis)return;
      if(!g.loaded){g.strips.forEach(s=>s.style.backgroundImage=`url(${IMG+FL[j].f}.jpg)`);g.loaded=true}
      const e=first?clamp((u+1.1)/1.1):clamp((u+.06)/.46);  /* assemble */
      const x=last?0:clamp((u-.78)/.24);                    /* fly apart */
      const L=clamp((u-.25)/.35);                            /* draw lines */
      const span=g.hz?g.fw:g.fh;
      g.strips.forEach((s,k)=>{
        const d=k*.07,ek=ease(clamp((e-d)/(1-.07*(g.K-1)))),xk=clamp((x-k*.04)/(1-.04*(g.K-1)));
        const dir=k%2?1:-1,off=(1-ek)*dir*(span*.75+60)+xk*-dir*(span*.6),rot=(1-ek)*dir*5+xk*dir*-4;
        s.style.transform=g.hz?`translateX(${off.toFixed(1)}px) rotate(${(rot*.4).toFixed(2)}deg)`:`translateY(${off.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;
        s.style.opacity=(Math.min(1,ek*1.6)*(1-xk)).toFixed(3);
      });
      g.lines.forEach((ln,k)=>{ln.style.strokeDasharray="1";ln.style.strokeDashoffset=(lines?1-clamp(L*1.4-k*.08):1).toFixed(3);ln.style.opacity=(1-x).toFixed(2)});
    });
  }
  let raf=0;const req=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;update()})};
  addEventListener("scroll",req,{passive:true});
  new ResizeObserver(()=>build()).observe(art);
  $("flLines").addEventListener("change",()=>update(true));
  $("flRail").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const j=+b.dataset.i;scrollTo({top:fl.getBoundingClientRect().top+scrollY-topOff()+(j+.5)*slice(),behavior:"smooth"})});
  /* the artwork leans a little towards the pointer */
  art.addEventListener("pointermove",e=>{const b=art.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;const fr=items[active]&&items[active].firstChild;if(fr)fr.style.transform=`rotateY(${(x*7).toFixed(2)}deg) rotateX(${(-y*6).toFixed(2)}deg)`});
  art.addEventListener("pointerleave",()=>{items.forEach(el=>el.firstChild.style.transform="")});
  build();
}

/* ================= G. applications ================= */
const APPS=[
  [{zh:"城市里",en:"In the city"},[["04-bus-shelter",{zh:"雨天的候车亭海报",en:"A bus-shelter poster in the rain"},"s4","3/4"],["05-subway",{zh:"53 街地铁站的两张海报",en:"Two posters at the 53rd Street subway"},"s8","3/2"],["07-facade",{zh:"美术馆外墙的三幅竖幅",en:"Three banners on the museum façade"},"s8","16/9"],["06-street-flags",{zh:"街灯上的黑白字标旗",en:"Black and white monogram flags on the street lights"},"s4","8/9"]]],
  [{zh:"美术馆里",en:"In the museum"},[["09-atrium",{zh:"中庭巨幅横幅",en:"The atrium banner"},"s12","16/9"],["10-lobby-totem",{zh:"大堂导视柱",en:"Lobby totem"},"s4","3/4"],["08-section-panel",{zh:"展区墙板，旁边是展品",en:"Section panel beside the garments"},"s8","3/2"],["03-wall-text",{zh:"展墙文字",en:"Wall text"},"s12","2/1"]]],
  [{zh:"印刷品和屏幕上",en:"In print and on screen"},[["01-ticket",{zh:"门票",en:"Ticket"},"s6","3/2"],["02-catalog",{zh:"展览图录",en:"Exhibition catalogue"},"s6","3/2"],["11-instagram-1",{zh:"Instagram：主视觉",en:"Instagram: key visual"},"s4","4/5"],["12-instagram-2",{zh:"Instagram：预告",en:"Instagram: teaser"},"s4","4/5"],["13-instagram-3",{zh:"Instagram：字体",en:"Instagram: typeface"},"s4","4/5"]]]
];
function apps(){
  $("apps-list").innerHTML=APPS.map(([g,list])=>`<h3 class="grp">${esc(t(g.zh,g.en))}</h3><div class="gal">${list.map(([f,c,s,ar])=>`<figure class="fig ${s}" style="margin:0"><button class="shot" type="button" style="--ar:${ar}" data-full="${IMG+f}.jpg" data-cap="${esc(c.zh)}" data-cap-en="${esc(c.en)}"><img src="${IMG+f}-s.jpg" alt="${esc(t(c.zh,c.en))}" loading="lazy"></button><figcaption>${esc(t(c.zh,c.en))}</figcaption></figure>`).join("")}</div>`).join("");
}
apps();

document.addEventListener("langchange",()=>{cellLabels();drawZoom();draw();spNote();skel();insp();charts();apps();if(!RM&&art.children.length){const a=document.querySelector(".fl-rail [aria-current=true]");const i=a?+a.dataset.i:0;$("flName").textContent=t(FL[i].n.zh,FL[i].n.en);$("flFacts").innerHTML=FL[i].x[lang()].map(s=>`<li>${esc(s)}</li>`).join("")}});
})();
