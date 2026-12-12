(()=>{'use strict';
const q=s=>document.querySelector(s),labels={dual:'Два протокола',one:'Один протокол',pci:'Только ЧКВ'};
const current=()=>q('#nkg').checked?'pci':q('#st2').checked?'one':'dual';
window.KMODEPAINT=()=>{
 const label=q('#km-value');if(!label)return;const k=current();
 if(label.textContent!==labels[k])label.textContent=labels[k];
 for(const b of document.querySelectorAll('[data-kmode]')){
  const on=String(b.dataset.kmode===k);if(b.getAttribute('aria-pressed')!==on)b.setAttribute('aria-pressed',on);
 }
};
function fit(){
 const pop=q('#km-popup'),t=q('#km-toggle');if(!pop||pop.hidden)return;
 pop.style.left='0px';
 const b=t.getBoundingClientRect(),r=pop.getBoundingClientRect(),lim=document.documentElement.clientWidth;
 if(r.right>lim-9)pop.style.left=Math.max(9-r.left,lim-9-r.right)+'px';
 pop.style.setProperty('--km-h',Math.max(50,innerHeight-b.bottom-13)+'px');
}
function close(focus=false){
 const pop=q('#km-popup'),t=q('#km-toggle');if(!pop||pop.hidden)return;
 pop.hidden=true;t.setAttribute('aria-expanded','false');if(focus)t.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const t=e.target.closest?.('#km-toggle'),b=e.target.closest?.('[data-kmode]');
 if(t){const pop=q('#km-popup');if(!pop.hidden){close();return}pop.hidden=false;t.setAttribute('aria-expanded','true');fit();return}
 if(b){
  const k=b.dataset.kmode,active=current();close(true);if(k===active)return;
  const st=q('#st2'),nk=q('#nkg');
  nk.checked=k==='pci';st.checked=k!=='dual';
  (k==='pci'?nk:st).dispatchEvent(new Event('change',{bubbles:true}));
  return;
 }
 if(!e.target.closest?.('#km-popup'))close();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!q('#km-popup')?.hidden)close(true)});
window.addEventListener('resize',fit,{passive:true});
window.KMODEPAINT();
})();
