// точный замер: «чернила» текста внутри рамки элемента; x — только в пределах текстового узла
const {PNG}=require('pngjs');
module.exports=async(p,els)=>{const out=[];for(const e of els){if(!(await e.isVisible()))continue;await e.scrollIntoViewIfNeeded();
 const g=await e.evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);const tn=[...el.querySelectorAll('*')].concat([el]).flatMap(x=>[...x.childNodes]).filter(n=>n.nodeType==3&&n.nodeValue.trim());if(!tn.length)return null;const rg=document.createRange();rg.setStartBefore(tn[0]);rg.setEndAfter(tn[tn.length-1]);const q=rg.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,bt:parseFloat(s.borderTopWidth),bb:parseFloat(s.borderBottomWidth),tx0:q.x-r.x,tx1:q.right-r.x,txt:el.innerText.trim()}});
 if(!g)continue;const im=PNG.sync.read(await p.screenshot({clip:{x:g.x,y:g.y,width:g.w,height:g.h},scale:'device'}));const W=im.width,H=im.height,k=W/g.w;
 const L=(x,y)=>{const i=(y*W+x)*4;return im.data[i]*.3+im.data[i+1]*.59+im.data[i+2]*.11};
 const y0=Math.ceil((g.bt+1)*k),y1=Math.floor(H-(g.bb+1)*k),x0=Math.max(0,Math.floor(g.tx0*k)),x1=Math.min(W,Math.ceil(g.tx1*k));
 const bg=L(Math.max(0,x0-Math.round(2*k)),Math.floor(H/2));let t=H,b=-1,lx=W,rx=-1;
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(Math.abs(L(x,y)-bg)>70){if(y<t)t=y;if(y>b)b=y;if(x<lx)lx=x;if(x>rx)rx=x}
 if(b<0)continue;out.push({txt:g.txt,h:+g.h.toFixed(1),off:+(((t+b+1)/2-H/2)/k).toFixed(2),offx:+(((lx+rx+1)/2-W/2)/k).toFixed(2)})}return out};
