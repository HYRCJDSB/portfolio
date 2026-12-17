/* SUPERNOVA process page: light-curve explorer + data card, colour families, runway schematic,
   brightness calibration and the opening timeline. Data: window.SN (sn-data.js). */
(function(){
const {lang,esc}=window.YHI18N;
const t=(zh,en)=>lang()==="en"?en:zh;
const S=window.SN||[];
const $=id=>document.getElementById(id);
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const IMG="../../images/supernova/p/";
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

const TYPES=[
  ["norm",{zh:"普通 Ia",en:"Normal Ia"},{zh:"蓝紫",en:"violet-blue"}],
  ["91T",{zh:"偏亮 Ia · 91T 型",en:"Bright Ia · 91T-like"},{zh:"粉",en:"pink"}],
  ["91bg",{zh:"偏暗 Ia · 91bg 型",en:"Faint Ia · 91bg-like"},{zh:"橙红",en:"red-orange"}],
  ["pec",{zh:"特殊 Ia",en:"Peculiar Ia"},{zh:"金",en:"gold"}],
  ["hyper",{zh:"极超新星 · Ic 型",en:"Hypernova · Ic"},{zh:"青",en:"cyan"}]
];
const TY=Object.fromEntries(TYPES.map(x=>[x[0],x]));
const PACE={slow:{zh:"慢慢熄灭",en:"slow fade"},normal:{zh:"普通节奏",en:"normal pace"},fast:{zh:"快速熄灭",en:"fast fade"}};
const monoIa=s=>esc(s).replace(/\bI([ac])\b/g,'<span class="mono">I$1</span>');

/* ---------- colour, the same rules as the web engine ---------- */
function hsl(h,s,l){h=(((h%360)+360)%360)/360;const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;const f=x=>{x=(x+1)%1;return x<1/6?p+(q-p)*6*x:x<.5?q:x<2/3?p+(q-p)*(2/3-x)*6:p};return [f(h+1/3),f(h),f(h-1/3)]}
function makePal(H){const w=H>180?1:-1;return{
  rise:[hsl(H-22,.95,.6),hsl(H-8,1,.62),hsl(H+8,.95,.6),hsl(H+20,.9,.64),hsl(H-34,.9,.62)],
  peak:[hsl(H,.35,.9),hsl(H,1,.72),hsl(H+16,1,.66),hsl(H-16,1,.68),[1,.97,.9]],
  fall:[hsl(H+w*22,.95,.5),hsl(H+w*38,.95,.48),hsl(H+w*10,.9,.52),hsl(H+w*50,.9,.5),hsl(H,.85,.45)],
  neb:[hsl(H,.85,.58),hsl(H+24,.85,.6),hsl(H-24,.8,.6),hsl(H+40,.7,.62),hsl(H-40,.7,.6)]}}
const smooth=(a,b,x)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q)};
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
function phase(p,k,d){if(d<-2)return p.rise[k];if(d<.5)return mix(p.rise[k],p.peak[k],smooth(-2,.5,d));if(d<6)return mix(p.peak[k],p.fall[k],smooth(.5,6,d));return p.fall[k]}
const css=c=>`rgb(${c.map(v=>Math.round(clamp(v)*255)).join(" ")})`;
const dotCol=sn=>`hsl(${sn.hue} 95% 64%)`;

/* ---------- light-curve helpers ---------- */
S.forEach(sn=>{
  sn.V.sort((a,b)=>a[0]-b[0]);sn.B.sort((a,b)=>a[0]-b[0]);
  sn.mV=Math.min(...sn.V.map(p=>p[1]));sn.mB=sn.B.length?Math.min(...sn.B.map(p=>p[1])):null;
  sn.d0=sn.V[0][0];sn.d1=sn.V[sn.V.length-1][0];
  sn.keep=Math.round(100*Math.pow(10,-.4*sn.v30));
});
function magAt(arr,d){if(d<=arr[0][0])return arr[0][1];for(let i=1;i<arr.length;i++)if(d<=arr[i][0]){const a=arr[i-1],b=arr[i],k=(d-a[0])/(b[0]-a[0]||1);return a[1]+(b[1]-a[1])*k}return arr[arr.length-1][1]}
const bright=(sn,d)=>Math.pow(10,-.4*(magAt(sn.V,d)-sn.mV));
const bOf=(m,peak)=>Math.pow(10,-.4*(m-peak));

let cur=S.find(s=>s.id==="2006gz")||S[0],day=cur?cur.d0:0;

/* ---------- chips ---------- */
function chips(){
  $("chips").innerHTML=TYPES.map(([k,n])=>{const list=S.filter(s=>s.t===k);if(!list.length)return "";
    return `<span class="grp">${esc(t(n.zh,n.en))} · ${list.length}</span>`+list.map(s=>`<button type="button" data-id="${s.id}" aria-pressed="${s===cur}" style="color:${dotCol(s)}"><i style="background:${dotCol(s)}"></i><span style="color:var(--sn-ink)">${esc(s.label.replace("SN ",""))}${s.nick?` · ${esc(t(s.nick.zh,s.nick.en))}`:""}</span></button>`).join("")}).join("");
}
$("chips").addEventListener("click",e=>{const b=e.target.closest("button[data-id]");if(!b)return;pick(b.dataset.id)});
function pick(id){const s=S.find(x=>x.id===id);if(!s)return;cur=s;day=Math.max(s.d0,Math.min(s.d1,0));
  document.querySelectorAll("#chips button[data-id]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.id===id));
  drawLC();drawCard();drawHue();drawPal();}

/* ---------- big chart ---------- */
const X0=50,X1=704,Y0=16,Y1=340,D0=-20,D1=125;
const xs=d=>X0+(clamp(d,D0,D1)-D0)/(D1-D0)*(X1-X0);
const ys=b=>Y1-clamp(b,0,1.08)/1.08*(Y1-Y0);
const pathOf=(arr,peak)=>arr.filter(p=>p[0]>=D0&&p[0]<=D1).map((p,i)=>`${i?"L":"M"}${xs(p[0]).toFixed(1)} ${ys(bOf(p[1],peak)).toFixed(1)}`).join("");
function drawLC(){
  if(!cur)return;
  let ax="";
  for(const b of [0,.25,.5,.75,1]){const y=ys(b);ax+=`<line x1="${X0}" x2="${X1}" y1="${y}" y2="${y}"/><text x="${X0-8}" y="${y+4}" text-anchor="end">${Math.round(b*100)}%</text>`}
  for(let d=-20;d<=120;d+=20){const x=xs(d);ax+=`<line x1="${x}" x2="${x}" y1="${Y0}" y2="${Y1}" ${d===0?'style="stroke:#4a4458"':""}/><text x="${x}" y="${Y1+18}" text-anchor="middle">${d>0?"+":""}${d}</text>`}
  ax+=`<text x="${(X0+X1)/2}" y="${Y1+34}" text-anchor="middle">${esc(t("距峰值（天）","days from peak"))}</text>`;
  const others=S.filter(s=>s!==cur).map(s=>`<path d="${pathOf(s.V,s.mV)}"/>`).join("");
  const col=dotCol(cur);
  const sel=`<path class="sel" d="${pathOf(cur.V,cur.mV)}" stroke="${col}" style="color:${col}"/>`;
  const bl=cur.B.length?`<path class="bline" d="${pathOf(cur.B,cur.mB)}" stroke="#FF4FD8"/>`:"";
  const pts=cur.V.filter(p=>p[0]>=D0&&p[0]<=D1).map(p=>`<circle class="pt" cx="${xs(p[0]).toFixed(1)}" cy="${ys(bOf(p[1],cur.mV)).toFixed(1)}" r="3.6" fill="${col}"/>`).join("");
  const x30=xs(30),b30=bright(cur,30);
  const mk=`<g class="mk"><line x1="${xs(day)}" x2="${xs(day)}" y1="${Y0}" y2="${Y1}"/><circle cx="${xs(day)}" cy="${ys(bright(cur,day))}" r="6"/></g>`;
  const note30=cur.d1>=30?`<g><line x1="${x30}" x2="${x30}" y1="${ys(b30)}" y2="${Y1}" stroke="#E3A8FF" stroke-dasharray="2 3"/><text x="${x30+6}" y="${ys(b30)-8}" style="fill:#E3A8FF;font:700 12px 'Space Mono',monospace">30 d → ${cur.keep}%</text></g>`:"";
  $("lcSvg").innerHTML=`<g class="ax">${ax}</g><g class="others">${others}</g>${bl}${sel}${pts}${note30}${mk}`;
  $("lcSvg").setAttribute("aria-label",t(`${cur.label} 的光变曲线：峰值后 30 天还剩 ${cur.keep}% 的亮度`,`Light curve of ${cur.label}: ${cur.keep}% of its light left 30 days after peak`));
}

/* ---------- the data card (as designed for the live site) ---------- */
function drawCard(){
  if(!cur)return;
  const ty=TY[cur.t],b=bright(cur,day),ph=day<-2?t("变亮中","Brightening"):day<=3?t("峰值","At peak"):t("变暗中","Fading");
  const W=300,H=96,mx=d=>8+(d-cur.d0)/(cur.d1-cur.d0||1)*(W-16),my=v=>H-10-v*(H-22);
  const line=cur.V.map((p,i)=>`${i?"L":"M"}${mx(p[0]).toFixed(1)} ${my(bOf(p[1],cur.mV)).toFixed(1)}`).join("");
  const dots=cur.V.map(p=>`<circle cx="${mx(p[0]).toFixed(1)}" cy="${my(bOf(p[1],cur.mV)).toFixed(1)}" r="1.8" fill="#6f6880"/>`).join("");
  const col=dotCol(cur),cx=mx(day),cy=my(b);
  const nm=cur.nick?`<div class="nk">${esc(lang()==="en"?cur.nick.en:cur.nick.zh)}<small>${esc(lang()==="en"?cur.nick.zh:cur.nick.en)}</small></div>`:`<div class="nk">${esc(cur.label)}</div>`;
  $("card").innerHTML=`<div class="nm">${esc(cur.label)}</div>${nm}
  <div class="cl">${monoIa(t(ty[1].zh,ty[1].en))} · ${esc(t(PACE[cur.pace].zh,PACE[cur.pace].en))}</div>
  <p class="tx">${monoIa(lang()==="en"?cur.en:cur.zh)}</p>
  <svg class="mini" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><radialGradient id="gw"><stop offset="0" stop-color="${col}" stop-opacity=".9"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>${dots}<path d="${line}" fill="none" stroke="${col}" stroke-width="1.6"/><circle id="cGl" cx="${cx}" cy="${cy}" r="${(9+12*b).toFixed(1)}" fill="url(#gw)"/><circle id="cDt" cx="${cx}" cy="${cy}" r="3.4" fill="#fff"/></svg>
  <dl><div><dt>${t("阶段","PHASE")}</dt><dd id="cPh">${esc(ph)}</dd></div><div><dt>${t("距峰值","FROM PEAK")}</dt><dd id="cFp"></dd></div><div><dt>${t("亮度","BRIGHTNESS")}</dt><dd id="cBr" style="color:${col}"></dd></div></dl>
  <input type="range" id="cDay" min="${cur.d0}" max="${cur.d1}" step="0.1" value="${day}" aria-label="${esc(t("沿光变曲线移动","Move along the light curve"))}">
  <p class="mute" style="margin:8px 0 0;font-size:12px">${t(`峰值 V ${cur.mV.toFixed(2)} 等 · 30 天后剩 ${cur.keep}% · CfA 观测 ${cur.V.length} 次（V）${cur.B.length?` / ${cur.B.length} 次（B）`:" · 只有 V 波段"} · 峰值日 ${cur.peak}`,`Peak V ${cur.mV.toFixed(2)} mag · ${cur.keep}% left after 30 days · ${cur.V.length} CfA observations (V)${cur.B.length?` / ${cur.B.length} (B)`:" · V band only"} · peak ${cur.peak}`)}</p>`;
  $("cDay").addEventListener("input",e=>{day=+e.target.value;drawLC();cardDay()});
  cardDay();
}
/* while dragging, only the dot and the three numbers change */
function cardDay(){
  const W=300,H=96,mx=d=>8+(d-cur.d0)/(cur.d1-cur.d0||1)*(W-16),my=v=>H-10-v*(H-22),b=bright(cur,day);
  const cx=mx(day).toFixed(1),cy=my(b).toFixed(1);
  $("cGl").setAttribute("cx",cx);$("cGl").setAttribute("cy",cy);$("cGl").setAttribute("r",(9+12*b).toFixed(1));
  $("cDt").setAttribute("cx",cx);$("cDt").setAttribute("cy",cy);
  $("cPh").textContent=day<-2?t("变亮中","Brightening"):day<=3?t("峰值","At peak"):t("变暗中","Fading");
  $("cFp").textContent=`${day>0?"+":day<0?"−":""}${Math.abs(day).toFixed(1)} ${t("天","d")}`;
  $("cBr").textContent=Math.round(b*100)+"%";
}

/* ---------- colour: hue map + palette ---------- */
function drawHue(){
  const W=560,rh=58,top=26,x0=150,x1=540,v0=.95,v1=2.15;
  const vx=v=>x0+(clamp(v,v0,v1)-v0)/(v1-v0)*(x1-x0);
  let s=`<text x="${x0}" y="14">← ${esc(t("熄灭慢","slower fade"))}</text><text x="${x1}" y="14" text-anchor="end">${esc(t("熄灭快","faster fade"))} →</text>`;
  TYPES.forEach(([k,n,c],r)=>{
    const y=top+r*rh+24,list=S.filter(x=>x.t===k);
    s+=`<g class="row"><text class="t" x="0" y="${y-4}">${esc(t(n.zh,n.en))}</text><text x="0" y="${y+12}">${esc(t(c.zh,c.en))}</text><line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="#25212d"/>`;
    list.forEach(sn=>{s+=`<circle data-id="${sn.id}" class="${sn===cur?"on":""}" cx="${vx(sn.v30).toFixed(1)}" cy="${y}" r="${sn===cur?11:8}" fill="${dotCol(sn)}"><title>${esc(sn.label)} · ${sn.hue}° · ${sn.keep}%</title></circle>`});
    s+=`</g>`;
  });
  $("hueMap").innerHTML=`<svg viewBox="0 0 ${W} ${top+TYPES.length*rh+8}" role="img" aria-label="${esc(t("19 颗超新星的色相：按类型分行，按熄灭快慢排开","Hues of the 19 supernovae, one row per type, ordered by how fast they fade"))}">${s}</svg>`;
}
$("hueMap").addEventListener("click",e=>{const c=e.target.closest("circle[data-id]");if(c)pick(c.dataset.id)});
function drawPal(){
  if(!cur)return;
  const p=makePal(cur.hue),rows=[["rise",t("变亮","Rise")],["peak",t("峰值","Peak")],["fall",t("熄灭","Fade")],["neb",t("星云","Nebula")]];
  const stops=[];for(let i=0;i<=40;i++){const d=-15+i*(55/40),c=[0,2,3].map(k=>phase(p,k,d)).reduce((a,b)=>a.map((v,j)=>v+b[j]/3),[0,0,0]);stops.push(`${css(c)} ${(i/40*100).toFixed(1)}%`)}
  let bv="";
  if(cur.B.length>2){
    const pts=cur.V.filter(q=>q[0]>=cur.B[0][0]&&q[0]<=cur.B[cur.B.length-1][0]).map(q=>[q[0],magAt(cur.B,q[0])-q[1]]);
    if(pts.length>2){const mn=Math.min(...pts.map(q=>q[1])),mxv=Math.max(...pts.map(q=>q[1])),W=300,H=70;
      const px=d=>6+(d-pts[0][0])/(pts[pts.length-1][0]-pts[0][0]||1)*(W-12),py=v=>H-8-(v-mn)/((mxv-mn)||1)*(H-20);
      bv=`<p class="mute" style="margin:14px 0 4px;font-size:12px">B − V · ${esc(t("越往上越红：超新星在冷却","higher = redder: the supernova is cooling"))}</p><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto"><path d="${pts.map((q,i)=>`${i?"L":"M"}${px(q[0]).toFixed(1)} ${py(q[1]).toFixed(1)}`).join("")}" fill="none" stroke="#FF8A4F" stroke-width="2"/><text x="${W-4}" y="12" text-anchor="end" style="font:500 10px 'Space Mono',monospace;fill:#8b8596">${mxv.toFixed(2)}</text><text x="${W-4}" y="${H-2}" text-anchor="end" style="font:500 10px 'Space Mono',monospace;fill:#8b8596">${mn.toFixed(2)}</text></svg>`}
  }else bv=`<p class="mute" style="margin:14px 0 0;font-size:12px">${esc(t("只有 V 波段：亮度有变化，颜色不会随冷却变红。","V band only: the brightness changes, but the colour does not redden as it cools."))}</p>`;
  $("pal").innerHTML=`<p style="margin:0 0 10px;font:700 15px 'Space Grotesk',sans-serif">${esc(cur.label)}${cur.nick?` · ${esc(t(cur.nick.zh,cur.nick.en))}`:""} <span class="mono" style="color:#a59fb0;font-weight:400">${cur.hue}°</span></p>
  <div class="pal">${rows.map(([k,n])=>`<div class="r"><span style="background:none;height:auto">${esc(n)}</span>${p[k].map(c=>`<span style="background:${css(c)}"></span>`).join("")}</div>`).join("")}
  <div class="grad" style="background:linear-gradient(90deg,${stops.join(",")})"></div>
  <div class="gl"><span>−15 d</span><span>${esc(t("峰值","peak"))}</span><span>+6 d</span><span>+40 d</span></div></div>${bv}`;
}

/* ---------- runway schematic: real curves, 14 s apart, 40 s each ---------- */
(function runway(){
  const cv=$("rw");if(!cv||!S.length)return;
  const ctx=cv.getContext("2d"),W=cv.width,H=cv.height,L=60,R=W-60,cy=H/2,wid=58;
  let speed=4,tt=34,last=0,run=false,bursts=[];
  const prevDay={};
  function frame(dt){
    tt+=dt*speed;
    ctx.fillStyle="#07060a";ctx.fillRect(0,0,W,H);
    ctx.fillStyle="#141219";ctx.fillRect(L,cy-wid/2,R-L,wid);
    ctx.strokeStyle="#2a2633";ctx.lineWidth=1;ctx.strokeRect(L+.5,cy-wid/2+.5,R-L-1,wid-1);
    const g=ctx.createLinearGradient(L-20,0,L+60,0);g.addColorStop(0,"rgba(241,236,230,.0)");g.addColorStop(.3,"rgba(241,236,230,.5)");g.addColorStop(1,"rgba(241,236,230,0)");
    ctx.fillStyle=g;ctx.fillRect(L-20,cy-wid,80,wid*2);
    ctx.fillStyle="#F1ECE6";ctx.fillRect(L-6,cy-wid,4,wid*2);
    ctx.font="600 15px Space Mono, monospace";ctx.fillStyle="#6f6880";ctx.textAlign="left";
    ctx.fillText(t("门","DOOR"),L-30,cy-wid-12);ctx.textAlign="right";ctx.fillText("32",R,cy+wid/2+26);
    let on=0;
    const first=Math.max(0,Math.floor((tt-42)/14)),lastM=Math.floor(tt/14);
    for(let m=first;m<=lastM;m++){
      const st=m*14,el=tt-st;if(el<0||el>42)continue;
      const sn=S[m%S.length],u=clamp(el/40),d=sn.d0+u*(sn.d1-sn.d0),b=bright(sn,d),fade=el>40?1-(el-40)/2:1;
      const x=L+u*(R-L);on++;
      const col=`hsla(${sn.hue},95%,64%,`;
      for(let k=12;k>=1;k--){ctx.fillStyle=col+(.05*b*fade*(13-k)/12)+")";ctx.beginPath();ctx.arc(x-k*7,cy+Math.sin((tt+k+m)*1.7)*3,2+4*b,0,7);ctx.fill()}
      const r=8+30*Math.sqrt(b),gr=ctx.createRadialGradient(x,cy,0,x,cy,r);
      gr.addColorStop(0,`rgba(255,255,255,${.95*fade})`);gr.addColorStop(.25,col+(.9*fade)+")");gr.addColorStop(1,col+"0)");
      ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,cy,r,0,7);ctx.fill();
      ctx.fillStyle=`rgba(241,236,230,${.75*fade})`;ctx.textAlign="center";ctx.font="600 14px Space Mono, monospace";
      ctx.fillText(sn.label.replace("SN ",""),x,cy-wid/2-16);
      ctx.fillStyle=col+(.9*fade)+")";ctx.fillText(Math.round(b*100)+"%",x,cy+wid/2+26);
      const pd=prevDay[m];if(pd!==undefined&&pd<0&&d>=0)bursts.push({x,age:0,hue:sn.hue,s:sn.t==="91bg"?.7:sn.t==="hyper"?1.25:1});
      prevDay[m]=d;
    }
    bursts=bursts.filter(bu=>bu.age<1.6);
    bursts.forEach(bu=>{bu.age+=dt*speed/4;const k=bu.age/1.6,rad=(20+150*k)*bu.s;ctx.strokeStyle=`hsla(${bu.hue},100%,75%,${1-k})`;ctx.lineWidth=3*(1-k)+.5;ctx.beginPath();ctx.ellipse(bu.x,cy,rad,rad*.55,0,0,7);ctx.stroke();ctx.fillStyle=`rgba(255,255,255,${.6*(1-k)*(1-k)})`;ctx.beginPath();ctx.arc(bu.x,cy,30*(1-k)*bu.s,0,7);ctx.fill()});
    $("rwT").textContent=t(`t = ${Math.floor(tt)} 秒 · 台上 ${on} 位`,`t = ${Math.floor(tt)} s · ${on} on the runway`);
  }
  function loop(now){if(!run)return;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;frame(dt);requestAnimationFrame(loop)}
  frame(0);
  if(!RM&&"IntersectionObserver" in window)new IntersectionObserver(es=>es.forEach(en=>{run=en.isIntersecting&&speed>0;if(run){last=0;requestAnimationFrame(loop)}}),{threshold:.2}).observe(cv);
  $("rwS").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;speed=+b.dataset.v;[...e.currentTarget.children].forEach(x=>x.setAttribute("aria-pressed",x===b));
    if(speed>0&&!run&&!RM){run=true;last=0;requestAnimationFrame(loop)}if(speed===0)run=false;if(RM)frame(.5)});
  document.addEventListener("langchange",()=>{if(!run)frame(0)});
})();

/* ---------- brightness calibration ---------- */
const CAL={100:[100,100],74:[24,69],51:[13,48],25:[5,21]};let calK=74;
function drawCal(){
  const [bf,af]=CAL[calK];
  const bar=(lab,v,col)=>`<div><span>${esc(lab)} <b class="mono">${v}</b></span><span class="b"><i style="width:${v}%;background:${col}"></i></span></div>`;
  $("cal").innerHTML=`<figure><img src="${IMG}cal-b${calK}.jpg" alt="${esc(t(`原来：数据亮度 ${calK}%，画面光量 ${bf}%`,`Before: data ${calK}%, picture ${bf}%`))}"><figcaption>${esc(t("原来","Before"))} · ${esc(t("画面","picture"))} ${bf}%</figcaption></figure>
  <figure><img src="${IMG}cal-a${calK}.jpg" alt="${esc(t(`改后：数据亮度 ${calK}%，画面光量 ${af}%`,`After: data ${calK}%, picture ${af}%`))}"><figcaption>${esc(t("改后","After"))} · ${esc(t("画面","picture"))} ${af}%</figcaption></figure>
  <div class="bars3">${bar(t("目标 = 卡片上的亮度","Target = brightness on the card"),calK,"#F1ECE6")}${bar(t("原来的画面光量","Picture light before"),bf,"#6f6880")}${bar(t("改后的画面光量","Picture light after"),af,"#C85AFF")}</div>`;
}
$("calS").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;calK=+b.dataset.k;[...e.currentTarget.children].forEach(x=>x.setAttribute("aria-pressed",x===b));drawCal()});

/* ---------- opening timeline ---------- */
const OP=[[.9,"标题停在全黑会场的上空，梯台只亮一圈虚线边灯","The title hangs over the dark venue; only a dashed edge light outlines the runway"],
  [2.1,"标题上移、字距拉开后淡出，一道光沿梯台冲向门","The title rises, letter-spaces out and fades; a pulse of light races down the runway to the door"],
  [3.3,"镜头俯冲下去，场灯熄灭，远处的门白热打开","The camera dives, the house lights go out, the far door opens white-hot"],
  [4.4,"贴着梯台滑到门前，第一位模特出现在门里","Gliding along the runway to the door, the first model appears inside"],
  [5.5,"模特跨出门口，门开始冷却成它的颜色","The model steps out and the door cools into its colour"],
  [7.0,"开场结束，无缝接上侧面跟拍，品牌和导航出现","The opening ends, cutting seamlessly to the side camera; brand and navigation appear"]];
const opV=$("opV");
function drawTL(){
  $("tl").innerHTML=OP.map(([s,zh,en],i)=>`<button type="button" data-s="${s}" aria-pressed="false"><b>${s.toFixed(1)} s</b><span>${esc(t(zh,en))}</span></button>`).join("");
}
$("tl").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!opV)return;opV.currentTime=+b.dataset.s;opV.play().catch(()=>{})});
if(opV)opV.addEventListener("timeupdate",()=>{
  const c=opV.currentTime;$("opBar").style.width=(c/Math.max(1,opV.duration||15)*100).toFixed(1)+"%";
  let k=-1;OP.forEach(([s],i)=>{if(c>=s-.05)k=i});
  [...$("tl").children].forEach((b,i)=>b.setAttribute("aria-pressed",i===k));
});

/* ---------- start ---------- */
function all(){chips();drawLC();drawCard();drawHue();drawPal();drawCal();drawTL()}
all();
document.addEventListener("langchange",all);
})();
