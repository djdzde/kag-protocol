const assert=require('node:assert/strict'),fs=require('fs');
async function badges(p,tag,out){
 const result=await p.evaluate(()=>{
  const svgs=[...document.querySelectorAll('.mini11 svg,.wmap svg'),...[...document.querySelectorAll('.stent-mini')].map(e=>e.shadowRoot?.querySelector('svg')).filter(Boolean)];
  const dist=(x,y,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-t*dx,y-a.y-t*dy)};
  return svgs.map(svg=>{
   const circles=[...svg.querySelectorAll('.sm-number circle')],paths=[...svg.querySelectorAll('g[data-devices] path[stroke-width="10.2"],.sm-context-contour,.sm-shared-contour,.sm-overlap,[data-tech-mark]')],texts=[...svg.querySelectorAll(':scope>text')];
   const mesh=paths.flatMap(e=>e.getAttribute('d').split(/(?=M)/).filter(Boolean).flatMap(d=>{const part=document.createElementNS('http://www.w3.org/2000/svg','path');part.setAttribute('d',d);const len=part.getTotalLength(),ps=[];for(let i=0;i<Math.ceil(len/.6);i++)ps.push({a:part.getPointAtLength(i*.6),b:part.getPointAtLength(Math.min(len,(i+1)*.6)),r:(Number(e.getAttribute('stroke-width'))||1)/2});return ps}));
   const boxes=texts.map(e=>e.getBBox());let minMesh=999,minLabel=999,minCircle=999,issues=[];
   for(const [i,c] of circles.entries()){const x=c.cx.baseVal.value,y=c.cy.baseVal.value,r=c.r.baseVal.value+.325,num=c.parentElement.dataset.number;
    if(c.parentElement.hasAttribute('data-placement-conflict'))issues.push('fallback '+num);
    const m=Math.min(999,...mesh.map(v=>dist(x,y,v.a,v.b)-v.r-r)),l=Math.min(999,...boxes.map(v=>Math.hypot(Math.max(v.x-x,0,x-v.x-v.width),Math.max(v.y-y,0,y-v.y-v.height))-r));
    minMesh=Math.min(minMesh,m);minLabel=Math.min(minLabel,l);if(m<-.1)issues.push('mesh '+num+' '+m);if(l<-.1)issues.push('label '+num+' '+l);
    for(const d of circles.slice(i+1)){const v=Math.hypot(x-d.cx.baseVal.value,y-d.cy.baseVal.value)-r-d.r.baseVal.value-.325;minCircle=Math.min(minCircle,v);if(v<-.1)issues.push('number overlap '+num)}
   }
   return {type:svg.dataset.technique,count:circles.length,minMesh,minLabel,minCircle,issues};
  });
 });
 fs.appendFileSync(out+'/badges.jsonl',JSON.stringify({tag,result})+'\n');assert.deepEqual(result.flatMap(x=>x.issues),[],tag+' actual badge collisions: '+JSON.stringify(result));return result;
}

module.exports={badges};
