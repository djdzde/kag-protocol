module.exports=function auditHelpMenu(rule){
 const issues=[],tol=rule.допуск_px;
 const b=document.querySelector('#kt-help-more'),pop=document.querySelector('#kt-help-menu');
 if(!b||!pop)return issues;
 const rr=e=>e.getBoundingClientRect();
 const r=rr(b),i=rr(b.querySelector('svg'));
 const dx=(i.left+i.right-r.left-r.right)/2,dy=(i.top+i.bottom-r.top-r.bottom)/2;
 if(Math.max(Math.abs(dx),Math.abs(dy))>tol)issues.push('значок управления подсказками не по центру');
 if(document.querySelector('.kt-label [data-kt-dismiss]'))issues.push('в подсказках осталась отдельная кнопка скрытия');
 if(pop.hidden)return issues;
 const p=rr(pop);
 if(p.left<0||p.right>innerWidth+tol||p.top<0||p.bottom>innerHeight+tol)issues.push('меню подсказок выходит за экран');
 for(const opt of pop.querySelectorAll('button:not([hidden])')){
  const row=rr(opt);
  if(row.left<p.left-tol||row.right>p.right+tol||opt.scrollWidth>opt.clientWidth+tol||opt.scrollHeight>opt.clientHeight+tol)issues.push('подпись меню подсказок обрезана');
 }
 return issues;
};
