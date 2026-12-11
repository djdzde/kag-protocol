module.exports=function auditModeLabels(rule){
 const pop=document.querySelector('#km-popup');if(!pop||pop.hidden)return [];
 const issues=[],tol=rule.допуск_px,rb=e=>e.getBoundingClientRect(),cy=r=>(r.top+r.bottom)/2;
 const pp=rb(pop);
 if(pp.left<0||pp.right>innerWidth+tol||pp.top<0||pp.bottom>innerHeight+tol)issues.push('меню режима выходит за экран');
 for(const opt of pop.querySelectorAll('.km-option')){
  const label=opt.dataset.kmode,row=rb(opt),copy=rb(opt.querySelector('.km-copy')),t=rb(opt.querySelector('b')),s=rb(opt.querySelector('small')),d=rb(opt.querySelector('.km-docs'));
  if(t.bottom>s.top+tol)issues.push('надписи режима '+label+' накладываются друг на друга');
  if(t.left<row.left-tol||s.right>row.right+tol||d.right>row.right+tol||opt.scrollWidth>opt.clientWidth+tol)
   issues.push('надпись режима '+label+' обрезана или вышла за рамку');
  const overlap=Math.min(copy.bottom,d.bottom)-Math.max(copy.top,d.top);
  if(overlap>tol&&(copy.right>d.left+tol||Math.abs(cy(copy)-cy(d))>tol))issues.push('подпись режима '+label+' и значки не выровнены');
  for(const chip of opt.querySelectorAll('.km-doc')){
   const logo=rb(chip.querySelector('svg')),text=rb(chip.querySelector('span'));
   if(Math.abs(cy(logo)-cy(text))>tol||logo.right>text.left+tol)issues.push('значок и надпись документа '+label+' не выровнены');
  }
 }
 return issues;
};
