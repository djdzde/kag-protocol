// Проверяет геометрию самого рисунка, отдельно от рамки кнопки.
// Функция сериализуется Playwright и выполняется в странице.
module.exports=function auditTourIcons(rule){
 const out=[];
 for(const wrapper of document.querySelectorAll('[data-kt-label]:not([hidden])')){
  if(!wrapper.getClientRects().length)continue;
  const b=wrapper.querySelector('[data-kt-dismiss]'),label=wrapper.dataset.ktLabel;
  const path=b?.querySelector('svg path');
  if(!path){out.push('крестик '+label+': нет векторной иконки для проверки центра');continue}
  const r=b.getBoundingClientRect(),g=path.getBoundingClientRect();
  const dx=(g.left+g.right-r.left-r.right)/2,dy=(g.top+g.bottom-r.top-r.bottom)/2;
  if(g.width<=0||g.height<=0||Math.max(Math.abs(dx),Math.abs(dy))>rule.допуск_px)
   out.push('крестик '+label+' не по центру (Δx='+dx.toFixed(2)+', Δy='+dy.toFixed(2)+' px)');
  const x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;
  if(x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&document.elementFromPoint(x,y)!==b)
   out.push('крестик '+label+': центр не попадает в кнопку');
 }
 return out;
};
