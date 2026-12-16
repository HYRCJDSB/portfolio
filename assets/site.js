/* Shared behaviour: nav / table-of-contents highlight, copy email, image lightbox. */
{
  /* highlight the link whose section is in view */
  const links=[...document.querySelectorAll("[data-s]")];
  if(links.length&&"IntersectionObserver" in window){
    const secObs=new IntersectionObserver(es=>{
      for(const en of es)if(en.isIntersecting)links.forEach(l=>l.classList.toggle("on",l.dataset.s===en.target.id));
    },{rootMargin:"-35% 0px -60% 0px"});
    new Set(links.map(l=>l.dataset.s)).forEach(id=>{const el=document.getElementById(id);if(el)secObs.observe(el)});
  }

  /* copy email */
  const mail=document.getElementById("mail");
  if(mail)mail.addEventListener("click",()=>{
    const t=mail.dataset.mail||mail.textContent,label=mail.textContent;
    const done=m=>{mail.textContent=m;setTimeout(()=>mail.textContent=label,1600)};
    try{navigator.clipboard.writeText(t).then(()=>done("已复制 ✓"),()=>done(t))}catch(e){done(t)}
  });

  /* lightbox: any <button class="shot" data-full="..." data-cap="..."> */
  const shots=[...document.querySelectorAll(".shot[data-full]")];
  if(shots.length){
    const dlg=document.createElement("dialog");dlg.className="lb";
    dlg.innerHTML='<img alt=""><p></p><button class="x" type="button" aria-label="关闭">×</button><button class="nv pv" type="button" aria-label="上一张">←</button><button class="nv nx" type="button" aria-label="下一张">→</button>';
    document.body.appendChild(dlg);
    const img=dlg.querySelector("img"),cap=dlg.querySelector("p");let cur=0;
    const show=i=>{cur=(i+shots.length)%shots.length;const s=shots[cur];img.src=s.dataset.full;img.alt=s.dataset.cap||"";cap.textContent=s.dataset.cap||"";};
    shots.forEach((s,i)=>s.addEventListener("click",()=>{show(i);dlg.showModal?dlg.showModal():dlg.setAttribute("open","")}));
    dlg.querySelector(".x").addEventListener("click",()=>dlg.close());
    dlg.querySelector(".pv").addEventListener("click",()=>show(cur-1));
    dlg.querySelector(".nx").addEventListener("click",()=>show(cur+1));
    dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
    dlg.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")show(cur-1);if(e.key==="ArrowRight")show(cur+1)});
  }
}
