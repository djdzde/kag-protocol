(()=>{const box=document.createElement("div");box.id="gotabs";document.body.append(box);
const mk=(id,title,cardSel,chkSel,label,cross)=>{const b=document.createElement("button");b.className="gt";b.id=id;b.tabIndex=-1;b.title=title;box.append(b);let was=false;
const card=()=>document.querySelector(cardSel);
b.addEventListener("animationend",()=>b.classList.remove("bl"));
b.addEventListener("click",()=>{const c=card();if(getComputedStyle(c).display=="none"&&typeof setTab=="function")setTab("in");setTimeout(()=>{c.scrollIntoView({block:"center",behavior:"smooth"});c.classList.remove("hl");void c.offsetWidth;c.classList.add("hl")},0)});
return()=>{const c=card(),st=document.querySelector(chkSel).checked;if(!st)was=false;const disp=c&&getComputedStyle(c).display!="none";if(!st||!c||(!disp&&!cross)){b.classList.remove("on");return}
const r=c.getBoundingClientRect(),below=disp&&r.top>innerHeight-90,above=disp&&r.bottom<110,show=!disp||below||above;b.classList.toggle("on",show);
const tx=label(),h=above?"← "+tx:tx+" →";if(b.innerHTML!=h)b.innerHTML=h;if(show&&!was){b.classList.remove("bl");void b.offsetWidth;b.classList.add("bl")}was=true}};
const ps=[mk("gosyn","перейти к расчёту SYNTAX Score","#synp","#synon",()=>{const v=(document.querySelector("#sysum").textContent||"").replace(/^[\s–-]+/,"");return"SYNTAX"+(v?' <span class="n">· '+v+"</span>":"")},true),
mk("gost","перейти к блоку «Стентирование»: гайд, гепарин, порядок стентов",".card.gs","#stent",()=>{const n=document.querySelectorAll(".srow:not(.hid) .ent:not(.bap)").length;return"Стентирование"+(n?' <span class="n">· стентов: '+n+"</span>":"")},false)];
const place=()=>ps.forEach(f=>f());["scroll","resize"].forEach(e=>addEventListener(e,place,{passive:true}));["click","input","change","keyup"].forEach(e=>document.addEventListener(e,()=>setTimeout(place,0)));place()})()