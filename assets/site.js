/* Shared behaviour for every page (load after works.js, before the page's own script):
   1. language zh / en: <span lang="zh-CN">…</span><span lang="en">…</span> pairs, attribute
      pairs (alt / aria-label / title / placeholder + data-alt-en …) and the hopping-blob switch
   2. the top navigation (built here so every page shares it) and the work search (tags from works.js)
   3. nav / table-of-contents highlight, copy email, image lightbox, inline videos */
(function(){
const D=document,H=D.documentElement,LS="yh-lang";
const RM=matchMedia("(prefers-reduced-motion: reduce)");
const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
/* site root, worked out from this script's own address: …/assets/site.js -> …/ */
const ROOT=(()=>{const s=D.currentScript&&D.currentScript.src;try{return s?new URL("../",s).href:"./"}catch(e){return "./"}})();
const HOME=D.body.dataset.page==="home";

/* ---------------- 1. language ---------------- */
const lang=()=>H.dataset.lang==="en"?"en":"zh";
const L=v=>v&&typeof v==="object"?(v[lang()]??v.zh??v.en??""):(v??"");
const MAP=[["alt","data-alt-en"],["aria-label","data-label-en"],["title","data-title-en"],["placeholder","data-ph-en"]];
function swap(root){
  root=root||D;const en=lang()==="en";
  for(const [a,k] of MAP){
    const kz=k.slice(0,-3)+"-zh";
    root.querySelectorAll("["+k+"]").forEach(el=>{
      if(!el.hasAttribute(kz))el.setAttribute(kz,el.getAttribute(a)||"");
      el.setAttribute(a,en?el.getAttribute(k):el.getAttribute(kz));
    });
  }
}
/* the switch animation: visible text of the new language types itself in */
const POOL={en:"ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#*+/<>",zh:"设计字体图标品牌视觉版式过程拆解毁灭之美黑胶两面圣诞超新星光曲线角色颜色数据海报门票"};
const FINAL=new WeakMap();
function scramble(l){
  if(RM.matches)return;
  const vh=innerHeight,sel=l==="en"?"body [lang=en]":"body [lang|=zh]";
  const els=[...D.querySelectorAll(sel)].filter(el=>!el.children.length&&!el.closest("svg,textarea,input,.noscr")).filter(el=>{
    const t=el.textContent;if(!t.trim()||t.length>80)return false;
    const r=el.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<vh;
  }).slice(0,40);
  const pool=POOL[l];
  els.forEach((el,j)=>{
    if(FINAL.has(el))el.textContent=FINAL.get(el);
    const fin=el.textContent,n=fin.length,dur=360+Math.min(360,n*14),t0=performance.now()+j*12;
    FINAL.set(el,fin);
    const step=now=>{
      if(FINAL.get(el)!==fin)return;
      const p=Math.max(0,Math.min(1,(now-t0)/dur)),k=Math.floor(p*n);
      if(p>=1){el.textContent=fin;FINAL.delete(el);return}
      let s=fin.slice(0,k);
      for(let i=k;i<n;i++){const c=fin[i];s+=/[\s·,.，。：:—–\-()（）]/.test(c)?c:pool[(Math.random()*pool.length)|0]}
      el.textContent=s;requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
function setLang(l,anim){
  l=l==="en"?"en":"zh";
  H.dataset.lang=l;H.lang=l==="en"?"en":"zh-CN";
  try{localStorage.setItem(LS,l)}catch(e){}
  swap(D);
  const t=D.querySelector("title");
  if(t){if(!t.dataset.zh)t.dataset.zh=t.textContent;if(t.dataset.en)D.title=l==="en"?t.dataset.en:t.dataset.zh}
  D.querySelectorAll(".lang").forEach(b=>{
    b.setAttribute("aria-label",l==="en"?"切换到中文 (Switch to Chinese)":"Switch to English (切换到英文)");
    const tip=b.querySelector(".tip");if(tip)tip.textContent=l==="en"?"切换到中文":"Switch to English";
  });
  D.dispatchEvent(new CustomEvent("langchange",{detail:l}));
  if(anim)requestAnimationFrame(()=>scramble(l));
}
window.YHI18N={lang,L,set:setLang,swap,esc,ROOT};

/* ---------------- 2. navigation + search ---------------- */
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
const hdr=D.querySelector("header.top");
if(hdr){
  const r=HOME?"":ROOT;
  hdr.innerHTML=`<nav class="wrap main" aria-label="Main">
  <a class="logo" href="${HOME?"#top":ROOT}" aria-label="Yiran Huang"><span class="blob" aria-hidden="true"></span>Yiran</a>
  <div class="wk"><a class="nl${HOME?"":" on"}" href="${r}#work" data-s="work">Work</a><button class="sb" type="button" aria-keyshortcuts="/" aria-label="搜索作品" data-label-en="Search work" title="搜索作品 /" data-title-en="Search work /">${ICON}</button></div>
  <a class="nl" href="${r}#about" data-s="about">About</a>
  <button class="lang" type="button"><span class="lt" data-l="zh" aria-hidden="true">中</span><span class="lt" data-l="en" aria-hidden="true">EN</span><i class="lb" aria-hidden="true"></i><span class="tip" aria-hidden="true"></span></button>
  <a class="hi" href="${r}#contact"><span lang="zh-CN">联系我</span><span lang="en">Say hi</span></a>
</nav>`;
  const lb=hdr.querySelector(".lang");
  lb.addEventListener("click",()=>{
    lb.classList.remove("pop");void lb.offsetWidth;lb.classList.add("pop");
    setLang(lang()==="en"?"zh":"en",true);
  });
  lb.addEventListener("animationend",()=>lb.classList.remove("pop"));
  hdr.querySelector(".sb").addEventListener("click",()=>openSearch());
}

let dlg=null,inp,chipsEl,cntEl,resEl;const picked=new Set();
function buildSearch(){
  dlg=D.createElement("dialog");dlg.className="srch";
  dlg.setAttribute("aria-label","搜索作品");dlg.setAttribute("data-label-en","Search work");
  dlg.innerHTML=`<div class="sh">${ICON}<input type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-label="搜索作品名、标签或关键词" data-label-en="Search titles, tags or keywords" placeholder="搜索作品名、标签或关键词…" data-ph-en="Search titles, tags or keywords…"><button class="x" type="button" aria-label="关闭" data-label-en="Close">×</button></div>
<div class="bd"><div class="tagrow" role="group" aria-label="标签" data-label-en="Tags"></div><p class="cnt" aria-live="polite"></p><ul class="res"></ul></div>
<div class="foot"><span><kbd>/</kbd> <span lang="zh-CN">随时打开搜索</span><span lang="en">opens search anywhere</span></span><span><kbd>↑</kbd> <kbd>↓</kbd> <span lang="zh-CN">选择</span><span lang="en">move</span></span><span><kbd>Esc</kbd> <span lang="zh-CN">关闭</span><span lang="en">close</span></span></div>`;
  D.body.appendChild(dlg);
  inp=dlg.querySelector("input");chipsEl=dlg.querySelector(".tagrow");cntEl=dlg.querySelector(".cnt");resEl=dlg.querySelector(".res");
  inp.addEventListener("input",render);
  dlg.querySelector(".x").addEventListener("click",()=>dlg.close());
  dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
  chipsEl.addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;const k=b.dataset.k;picked.has(k)?picked.delete(k):picked.add(k);render()});
  dlg.addEventListener("keydown",e=>{
    const items=[...resEl.querySelectorAll("a")];if(!items.length)return;
    const i=items.indexOf(D.activeElement);
    if(e.key==="ArrowDown"){e.preventDefault();items[Math.min(items.length-1,i+1)].focus()}
    else if(e.key==="ArrowUp"){e.preventDefault();i<=0?inp.focus():items[i-1].focus()}
    else if(e.key==="Enter"&&D.activeElement===inp){e.preventDefault();items[0].click()}
  });
  swap(dlg);
}
function hay(w){
  const T=window.TAGS||{};
  return [w.id,w.year,w.short,L(w.title),w.title&&w.title.zh,w.title&&w.title.en,w.blurb&&w.blurb.zh,w.blurb&&w.blurb.en,w.course&&w.course.zh,w.course&&w.course.en,...(w.tags||[]).flatMap(t=>T[t]?[T[t].zh,T[t].en]:[t])].filter(Boolean).join(" \u0001 ").toLowerCase();
}
function mark(text,qs){
  let s=esc(text);
  for(const q of qs){if(!q)continue;const re=new RegExp("("+q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","ig");s=s.replace(re,"<mark>$1</mark>")}
  return s;
}
function render(){
  if(!dlg)return;
  const W=window.WORKS||[],T=window.TAGS||{};
  const counts={};W.forEach(w=>(w.tags||[]).forEach(t=>counts[t]=(counts[t]||0)+1));
  const keys=Object.keys(counts).sort((a,b)=>counts[b]-counts[a]||L(T[a]).localeCompare(L(T[b])));
  chipsEl.innerHTML=keys.map(k=>`<button type="button" class="chip" data-k="${esc(k)}" aria-pressed="${picked.has(k)}">${esc(L(T[k])||k)} <small>${counts[k]}</small></button>`).join("");
  const qs=inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hits=W.filter(w=>[...picked].every(t=>(w.tags||[]).includes(t))&&qs.every(q=>hay(w).includes(q)));
  const en=lang()==="en";
  cntEl.textContent=en?`${hits.length} of ${W.length} works`:`${W.length} 个作品中找到 ${hits.length} 个`;
  resEl.innerHTML=hits.length?hits.map(w=>`<li><a href="${ROOT}work/${encodeURIComponent(w.id)}/"><span class="th"><img src="${ROOT+esc(w.cover)}" alt="" loading="lazy"></span><span><b>${mark(L(w.title),qs)}</b><p>${esc(w.year)} · ${mark(L(w.course),qs)}</p><p>${mark(L(w.blurb),qs)}</p><span class="tg">${(w.tags||[]).map(t=>`<span>${mark(L(T[t])||t,qs)}</span>`).join("")}</span></span><span class="go" aria-hidden="true">→</span></a></li>`).join("")
    :`<li class="none">${en?"Nothing matches yet. Try another word or tag.":"没有找到匹配的作品，换一个词或标签试试。"}</li>`;
}
function openSearch(q){
  if(!dlg)buildSearch();
  if(!window.WORKS&&!D.getElementById("yh-works")){const sc=D.createElement("script");sc.id="yh-works";sc.src=ROOT+"works.js";sc.onload=render;D.head.appendChild(sc)}
  if(typeof q==="string")inp.value=q;
  render();
  dlg.showModal?dlg.showModal():dlg.setAttribute("open","");
  inp.focus();inp.select();
}
window.YHSearch={open:openSearch,tag:k=>{picked.clear();if(k)picked.add(k);openSearch("")}};
D.addEventListener("keydown",e=>{
  const t=e.target,typing=t&&(t.isContentEditable||/^(input|textarea|select)$/i.test(t.tagName));
  if((e.key==="/"&&!typing&&!e.metaKey&&!e.ctrlKey&&!e.altKey)||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k")){
    if(dlg&&dlg.open)return;e.preventDefault();openSearch();
  }
});
D.addEventListener("langchange",()=>{if(dlg)render()});
/* any element with data-tag="key" opens the search filtered by that tag */
D.addEventListener("click",e=>{const a=e.target.closest("[data-tag]");if(!a)return;e.preventDefault();window.YHSearch.tag(a.dataset.tag)});

/* ---------------- 3. small shared behaviours ---------------- */
/* highlight the link whose section is in view */
const links=[...D.querySelectorAll("[data-s]")].filter(l=>D.getElementById(l.dataset.s));
if(links.length&&"IntersectionObserver" in window){
  const secObs=new IntersectionObserver(es=>{
    for(const en of es)if(en.isIntersecting)links.forEach(l=>l.classList.toggle("on",l.dataset.s===en.target.id));
  },{rootMargin:"-35% 0px -60% 0px"});
  new Set(links.map(l=>l.dataset.s)).forEach(id=>{const el=D.getElementById(id);if(el)secObs.observe(el)});
}

/* copy email */
const mail=D.getElementById("mail");
if(mail)mail.addEventListener("click",()=>{
  const t=mail.dataset.mail||mail.textContent,label=mail.textContent;
  const done=m=>{mail.textContent=m;setTimeout(()=>mail.textContent=label,1600)};
  const ok=lang()==="en"?"Copied ✓":"已复制 ✓";
  try{navigator.clipboard.writeText(t).then(()=>done(ok),()=>done(t))}catch(e){done(t)}
});

/* lightbox: any <button class="shot" data-full="…" data-cap="中文" data-cap-en="English">, also ones added later */
let lbx=null,cur=0,list=[];
function capOf(s){return lang()==="en"?(s.dataset.capEn||s.dataset.cap||""):(s.dataset.cap||"")}
function lbShow(i){cur=(i+list.length)%list.length;const s=list[cur];const img=lbx.querySelector("img"),p=lbx.querySelector("p");img.src=s.dataset.full;img.alt=capOf(s);p.textContent=capOf(s)}
D.addEventListener("click",e=>{
  const s=e.target.closest(".shot[data-full]");if(!s)return;
  if(!lbx){
    lbx=D.createElement("dialog");lbx.className="lb";
    lbx.innerHTML='<img alt=""><p></p><button class="x" type="button" aria-label="关闭" data-label-en="Close">×</button><button class="nv pv" type="button" aria-label="上一张" data-label-en="Previous">←</button><button class="nv nx" type="button" aria-label="下一张" data-label-en="Next">→</button>';
    D.body.appendChild(lbx);swap(lbx);
    lbx.querySelector(".x").addEventListener("click",()=>lbx.close());
    lbx.querySelector(".pv").addEventListener("click",()=>lbShow(cur-1));
    lbx.querySelector(".nx").addEventListener("click",()=>lbShow(cur+1));
    lbx.addEventListener("click",ev=>{if(ev.target===lbx)lbx.close()});
    lbx.addEventListener("keydown",ev=>{if(ev.key==="ArrowLeft")lbShow(cur-1);if(ev.key==="ArrowRight")lbShow(cur+1)});
  }
  const grp=s.closest("[data-lb]");
  list=[...(grp||D).querySelectorAll(".shot[data-full]")];
  lbShow(list.indexOf(s));
  lbx.showModal?lbx.showModal():lbx.setAttribute("open","");
});

/* inline videos: <div class="vid"><video muted playsinline loop preload="none" data-src="…" poster="…"></video></div>
   play while on screen, pause when off screen; a button to pause; no autoplay with reduced motion */
const vids=[...D.querySelectorAll(".vid video")];
if(vids.length){
  vids.forEach(v=>{
    const box=v.closest(".vid");
    const b=D.createElement("button");b.type="button";b.className="pp";box.appendChild(b);
    const lab=()=>{const p=!v.paused;b.textContent=p?"❚❚":"▶";b.setAttribute("aria-label",lang()==="en"?(p?"Pause video":"Play video"):(p?"暂停视频":"播放视频"))};
    v.addEventListener("play",lab);v.addEventListener("pause",lab);D.addEventListener("langchange",lab);lab();
    b.addEventListener("click",()=>{if(v.dataset.src&&!v.src)v.src=v.dataset.src;v.dataset.user=v.paused?"play":"pause";v.paused?v.play().catch(()=>{}):v.pause()});
  });
  const io=new IntersectionObserver(es=>es.forEach(en=>{
    const v=en.target;
    if(en.isIntersecting){
      if(v.dataset.src&&!v.src)v.src=v.dataset.src;
      if(!RM.matches&&v.dataset.user!=="pause")v.play().catch(()=>{});
    }else if(!v.paused)v.pause();
  }),{threshold:.35});
  vids.forEach(v=>io.observe(v));
}

/* loupe: <div class="loupe" data-hi="big.webp" data-z="3"><img …></div> — a lens that magnifies under the mouse */
let lastL=null;
D.addEventListener("pointermove",e=>{
  if(e.pointerType!=="mouse")return;
  const el=e.target.closest&&e.target.closest(".loupe[data-hi]");
  if(lastL&&lastL!==el){lastL.classList.remove("on");lastL=null}
  if(!el)return;
  const img=el.querySelector("img");if(!img)return;
  let lens=el.querySelector(".lens");
  if(!lens){lens=D.createElement("span");lens.className="lens";lens.setAttribute("aria-hidden","true");lens.style.backgroundImage=`url("${el.dataset.hi}")`;el.appendChild(lens)}
  const r=img.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  if(x<0||y<0||x>r.width||y>r.height){el.classList.remove("on");return}
  const z=+el.dataset.z||3,Ls=lens.offsetWidth||190,inner=Ls-6;
  lens.style.left=(x-Ls/2+img.offsetLeft)+"px";lens.style.top=(y-Ls/2+img.offsetTop)+"px";
  lens.style.backgroundSize=`${r.width*z}px ${r.height*z}px`;
  lens.style.backgroundPosition=`${-(x*z-inner/2)}px ${-(y*z-inner/2)}px`;
  el.classList.add("on");lastL=el;
});

setLang(lang(),false);
})();
