// Batch 9B: derived, non-editable composed view. The original textarea remains
// the only input to manual/structured editing; anchors remain case-local data.
window.OwnTextUI=(()=>{
 const ids=['o1','o3','o6','o2','o4','o5'];let pending=null,drag=null,dialog=null,frame=0,caret=null,lastPointer=null,scrollFrame=0,hint=null,hintSize=null,hintPulse=null;const editing=new Set();
 const title=id=>document.getElementById(id)?.closest('.card')?.querySelector('h2')?.firstChild?.textContent?.trim()||id;
 const field=id=>document.getElementById(id),rawHost=t=>t.parentElement.classList.contains('tw')?t.parentElement:t;
 const visible=t=>{const c=t?.closest('.card');return c&&!c.hidden&&getComputedStyle(c).display!=='none'};
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const action=(icon,label,fn,cls='')=>{const b=el('button','own-icon '+cls,icon);b.type='button';b.title=label;b.setAttribute('aria-label',label);b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fn(e)});return b};
 const getRecord=uid=>OwnText.list().find(r=>r.id===uid);
 const sourceReady=id=>!!field(id)?.value&&field(id).value===GEN[id];
 function snapshotHTML(){const main=document.querySelector('main');if(!main.querySelector('.own-runtime,.own-hidden-source,.own-add[aria-expanded]'))return main.innerHTML;const copy=main.cloneNode(true);copy.querySelectorAll('.own-runtime').forEach(x=>x.remove());copy.querySelectorAll('.own-hidden-source').forEach(x=>x.classList.remove('own-hidden-source'));copy.querySelectorAll('.own-add[aria-expanded]').forEach(x=>x.removeAttribute('aria-expanded'));return copy.innerHTML}
 function clear(){OwnTemplatesUI.close();stopPlacement();editing.clear();dialog?.remove();dialog=null;document.querySelectorAll('.own-runtime').forEach(x=>x.remove());document.querySelectorAll('.own-hidden-source').forEach(x=>x.classList.remove('own-hidden-source'));queue()}
 function queue(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;refresh()})}
 const hintText='Выберите место вставки текста';
 function announce(message){const n=hint?.querySelector('[data-own-message]');if(n&&n.textContent!==message)n.textContent=message}
 function unmountHint(){hintPulse?.cancel();hintPulse=null;hintSize?.disconnect();hintSize=null;hint?.remove();hint=null}
 function syncHintTop(){
  if(!hint?.isConnected)return;
  const out=hint.parentElement,bar=out.querySelector(':scope>.xbar'),r=out.getBoundingClientRect();
  const top=(document.querySelector('main > .topc')?.getBoundingClientRect().bottom||0)+4;
  const scale=r.width/out.offsetWidth||1,inner=/auto|scroll/.test(getComputedStyle(out).overflowY);
  // A zoomed pane may be taller than the viewport and scroll partly behind
  // the top card. Keep the sticky control at the visible start of the pane.
  const y=inner?Math.max(bar?.offsetHeight||0,(top-r.top)/scale):top/scale;
  hint.style.setProperty('--own-placement-top',Math.max(0,y)+'px');
 }
 function renderHint(){
  if(!pending){unmountHint();return}
  if(hint?.isConnected)return;
  unmountHint();const out=document.querySelector('.out'),bar=out?.querySelector(':scope>.xbar');if(!out)return;
  hint=el('div','own-runtime own-placement-hint');hint.title='← →, End и Enter — выбрать место; Esc — отменить';
  const msg=el('span','',hintText);msg.dataset.ownMessage='';msg.setAttribute('role','status');
  hint.append(msg,action('×','Отменить размещение',stopPlacement));if(bar)bar.after(hint);else out.prepend(hint);
  syncHintTop();hintSize=new ResizeObserver(syncHintTop);for(const node of [out,bar,document.querySelector('main > .topc')])if(node)hintSize.observe(node);
 }
 function blockedAction(){
  renderHint();announce('Сначала завершите или отмените текущее размещение.');
  if(hint&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&hintPulse?.playState!=='running')
   hintPulse=hint.animate([{backgroundColor:'var(--acc2)'},{backgroundColor:'var(--card)'}],{duration:480,easing:'ease-out'});
 }
 function stopPlacement(){pending=null;clearDrag();unmountHint();queue()}
 function beginPlace(id,text,uid=null){
  if(pending){blockedAction();return}
  if(!visible(field(id)))return;
  if(!sourceReady(id)){if(!uid)OwnText.add(id,-1,text);queue();return}
  editing.delete(id);pending={id,text,uid,at:null};refresh();const panel=contentFor(id);panel?.focus();panel?.scrollIntoView({block:'nearest'});
 }
 function closeDialog(){const d=dialog;dialog=null;d?.remove()}
 function editor(id,uid=null){
  if(pending){blockedAction();return}
  closeDialog();const rec=uid?getRecord(uid):null;if(uid&&!rec)return;
  const d=el('dialog','own-note-dialog');dialog=d;const head=el('h3','',rec?'Редактировать свой текст':'Добавить свой текст');const caption=el('p','own-dialog-caption',title(id));const input=el('textarea','own-note-input');input.setAttribute('aria-label','Свой текст');input.value=rec?.text||'';input.placeholder='Введите текст';const buttons=el('div','own-dialog-actions');const cancel=el('button','sm','Отмена'),save=el('button','btn',rec?'Сохранить':'Разместить');cancel.type=save.type='button';save.disabled=!input.value.trim();input.addEventListener('input',e=>{e.stopPropagation();save.disabled=!input.value.trim()});input.addEventListener('change',e=>e.stopPropagation());cancel.onclick=closeDialog;save.onclick=()=>{if(!input.value.trim())return;const text=input.value;closeDialog();if(rec){OwnText.edit(uid,text);queue()}else beginPlace(id,text)};d.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});buttons.append(cancel,save);const template=OwnTemplatesUI.savePanel(input,buttons);d.append(head,caption,input,template,buttons);document.body.append(d);d.showModal();input.focus();
 }
 function rawEdit(id,at=null){
  stopPlacement();const t=field(id);if(!t)return;editing.add(id);refresh();fit();t.focus({preventScroll:true});if(at!==null){t.setSelectionRange(at,at);t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))}t.scrollIntoView({block:'nearest'});
 }
 function endEdit(id){if(!editing.delete(id))return;queue()}
 function toolsFor(r){const tools=el('span','own-tools');const move=action('⠿','Переместить свой текст',e=>{if(e.detail===0)beginPlace(r.field,null,r.id)},'own-move');move.dataset.ownDrag=r.id;tools.append(move,action('✎','Редактировать свой текст',()=>editor(r.field,r.id)),action('×','Удалить свой текст',()=>{OwnText.remove(r.id);if(pending?.uid===r.id)stopPlacement();queue()}));return tools}
 function block(r,unplaced=false){const n=el('span','own-block'+(unplaced?' own-unplaced-block':''));n.dataset.ownUid=r.id;n.tabIndex=0;n.setAttribute('aria-label','Свой текст');const text=el('span','own-note-text nrn',r.text);n.append(text,toolsFor(r));return n}
 function unresolved(r,hidden=false){const n=el('div','own-unresolved-item');n.append(block(r,true));const status=el('small','',hidden?'Поле «'+title(r.field)+'» сейчас скрыто. Верните соответствующий режим, чтобы разместить текст.':r.status==='manual'?'Основной текст изменён вручную. Соберите его заново или удалите вставку.':'Место вставки изменилось. Разместите текст заново.');n.append(status);if(!hidden){const b=el('button','sm','Разместить');b.type='button';b.disabled=!sourceReady(r.field);b.onclick=()=>beginPlace(r.field,null,r.id);n.append(b)}return n}
 function numericRanges(id){const t=field(id);if(!t||t.dataset.d||t.value!==GEN[id])return [];const result=[];if(id==='o2'&&window.pciCellTokens?.text===t.value)for(const r of window.pciCellTokens.ranges)result.push([r.from,r.to]);for(const m of t.value.matchAll(/(?:давящую|асептическую) повязку через (\d+) ч/g)){const start=m.index+m[0].length-2-m[1].length;result.push([start,start+m[1].length])}return result}
 function sourceSpan(content,id,text,start){
  const end=start+text.length,nums=numericRanges(id),colors=id==='o2'&&window.SEGS?.o2?.v===field(id).value?window.SEGS.o2.R:[];
  const points=[...new Set([start,end,...nums.flat(),...colors.flatMap(r=>r.slice(0,2))].filter(x=>Number.isInteger(x)&&x>=start&&x<=end))].sort((a,b)=>a-b);
  for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1];const span=el('span','own-source',text.slice(a-start,b-start));span.dataset.ownBase=String(a);const color=colors.find(r=>r[0]<=a&&b<=r[1]);if(color){const c=SEGCOL(color[2]);if(c)span.style.background=c}const num=nums.find(r=>r[0]===a&&r[1]===b);if(num){span.dataset.ownNumeric=String(a);span.tabIndex=0;span.setAttribute('role','button');span.title='Изменить значение';span.addEventListener('keydown',e=>{if(!pending&&['Enter',' '].includes(e.key)){e.preventDefault();rawEdit(id,a)}})}content.append(span)}
 }
 function renderField(id){const t=field(id);if(!t)return;const card=t.closest('.card'),items=OwnText.list(id),placing=pending?.id===id,edit=editing.has(id),host=rawHost(t);let panel=card.querySelector('[data-own-field="'+id+'"]');
  if(!items.length&&!placing){panel?.remove();host.classList.remove('own-hidden-source');return}
  if(!panel){panel=el('div','own-runtime own-panel');panel.dataset.ownField=id;host.before(panel)}else if(panel.nextElementSibling!==host)host.before(panel);
  host.classList.toggle('own-hidden-source',!edit);const key=JSON.stringify([t.value,items,placing,edit]);if(panel._ownKey===key)return;panel._ownKey=key;panel.replaceChildren();
  const bar=el('span','own-source-tools');if(!placing)bar.append(action(edit?'✓':'✎',edit?'Вернуться к объединённому тексту':'Редактировать основной текст',()=>edit?endEdit(id):rawEdit(id)));panel.append(bar);
  if(!edit){const content=el('div','own-content');content.tabIndex=0;content.dataset.ownContent=id;content.setAttribute('role','textbox');content.setAttribute('aria-readonly','true');content.setAttribute('aria-label',title(id)+' — текст с вставками');content.classList.toggle('own-placing',placing);if(id==='o2')content.classList.add('own-pci');for(const part of OwnText.parts(id)){if(part.note){const r=items.find(r=>r.id===part.note);if(r)content.append(block(r))}else if(part.base!==null)sourceSpan(content,id,part.text,part.base);else content.append(document.createTextNode(part.text))}const end=el('span','own-end-target');end.setAttribute('aria-hidden','true');content.append(end);panel.append(content);}
  else{const strip=el('div','own-editor-notes');strip.append(el('small','','Редактируется основной текст. Отдельные вставки сохранены.'));for(const r of items.filter(x=>x.status==='placed'))strip.append(block(r));panel.append(strip)}
  const lost=items.filter(x=>x.status!=='placed');if(lost.length){const tray=el('div','own-unresolved');tray.append(el('strong','','Свой текст без привязки'));for(const r of lost)tray.append(unresolved(r));panel.append(tray)}
  if(placing)panel.querySelector('.own-content')?.focus({preventScroll:true});
 }
 function refresh(){if(pending&&!visible(field(pending.id))){const old=pending;stopPlacement();if(!old.uid&&old.text)OwnText.add(old.id,-1,old.text)}renderHint();for(const id of ids)renderField(id);let hidden=document.querySelector('.own-hidden-notes');const notes=OwnText.list().filter(r=>!visible(field(r.field)));if(!notes.length){hidden?.remove();return}if(!hidden){hidden=el('div','own-runtime own-hidden-notes own-unresolved');{const out=document.querySelector('.out'),bar=out.querySelector(':scope>.xbar');if(bar)bar.after(hidden);else out.prepend(hidden)}}const key=JSON.stringify(notes);if(hidden._ownKey===key)return;hidden._ownKey=key;hidden.replaceChildren(el('strong','','Свой текст из скрытых полей'));for(const r of notes)hidden.append(unresolved(r,true));}
 // The visible caret is an overlay, never inline content: no wrapping change,
 // no fake oval at a different line, no clip/clipboard/history contamination.
 function hideCaret(){if(caret)caret.hidden=true}
 function contentFor(id){return document.querySelector('[data-own-content="'+id+'"]')}
 function point(event,content){const x=event.clientX,y=event.clientY,hit=document.elementFromPoint(x,y);if(!hit?.closest('.own-source')||hit.closest('.own-block,[data-own-numeric],.own-tools')||!content.contains(hit))return null;
  const r=document.caretRangeFromPoint?.(x,y);let n=r?.startContainer,o=r?.startOffset;if(!n&&document.caretPositionFromPoint){const p=document.caretPositionFromPoint(x,y);n=p?.offsetNode;o=p?.offset}if(!n||!content.contains(n))return null;const span=(n.nodeType===3?n.parentElement:n).closest?.('.own-source');if(!span||!content.contains(span)||span.hasAttribute('data-own-numeric'))return null;const at=+span.dataset.ownBase+(n.nodeType===3?o:0),raw=GEN[content.dataset.ownContent]||"";
  if([...raw.matchAll(/\d+(?:[.,]\d+)?/g)].some(t=>t.index<at&&at<t.index+t[0].length))return null;return at;
 }
 const endAnchor=OwnText.protocolEnd;
 const words=s=>[...s.matchAll(/\d+(?:[.,]\d+)?|[\p{L}\p{M}]+|[^\s]/gu)];
 const points=t=>[...new Set(t.flatMap(x=>[x.index,x.index+x[0].length]))];
 // Attached punctuation belongs to the preceding word, never to the insert.
 const safeAt=(id,at)=>{const s=GEN[id]||'';return (at===endAnchor||!at||/\s/u.test(s[at-1])||!/[.!?,:;…%\p{Pe}\p{Pf}]/u.test(s[at]||''))&&OwnText.canPlace(id,at)};
 const box=(r,x=r.left)=>({x,top:r.top,bottom:r.bottom,following:false});
 function anchorRects(content,at){
  if(at===endAnchor){const end=content.querySelector('.own-end-target'),r=end?.getBoundingClientRect();return r?.height?[box(r,r.left+2)]:[]}
  const result=[];for(const span of content.querySelectorAll('.own-source')){const from=+span.dataset.ownBase,n=span.firstChild;if(n?.nodeType!==3||at<from||at>from+n.length)continue;const offset=at-from,r=document.createRange();r.setStart(n,offset);r.collapse(true);let boxes=[...r.getClientRects()].filter(x=>x.height>0);if(!boxes.length){const a=Math.max(0,Math.min(n.length-1,offset));r.setStart(n,a);r.setEnd(n,a+1);boxes=[...r.getClientRects()].filter(x=>x.height>0).map(x=>({left:offset===n.length?x.right:x.left,top:x.top,bottom:x.bottom,height:x.height}))}for(const rect of boxes)result.push({...box(rect),following:offset===0})}return result;
 }
 const midpoint=r=>(r.top+r.bottom)/2;
 function rowBand(content){return (parseFloat(getComputedStyle(content).lineHeight)||20)*(content.getBoundingClientRect().width/content.offsetWidth||1)*.49}
 function nearest(id,at,content,y){
  if(!sourceReady(id)||at===null)return null;
  const tokens=words(GEN[id]),limit=Math.max(3,tokens.find(t=>t.index<=at&&at<=t.index+t[0].length)?.[0].length||0),band=rowBand(content);
  for(const a of points(tokens).filter(a=>Math.abs(a-at)<=limit).sort((a,b)=>Math.abs(a-at)-Math.abs(b-at))){
   if(!safeAt(id,a))continue;
   const near=anchorRects(content,a).filter(r=>Math.abs(midpoint(r)-y)<=band);
   if(near.length)return {at:a,boxes:near};
  }
  return null;
 }
 function rowEnd(content,x,y){
  // Each DOM Range rect is one actual wrapped line fragment, including hard
  // newlines and pre-wrap. Pick the last rendered fragment of the pointed row.
  const range=document.createRange(),band=rowBand(content);let edge=null;
  for(const span of content.querySelectorAll('.own-source,.own-note-text')){
   const n=span.firstChild;if(n?.nodeType!==3||!n.length)continue;
   range.selectNodeContents(n);
   for(const rect of range.getClientRects())if(rect.width>0&&Math.abs(midpoint(rect)-y)<=band&&(!edge||rect.right>=edge.rect.right))
    edge={n,span,rect};
  }
  if(!edge||x<edge.rect.right-.75||!edge.span.matches('.own-source'))return null;
  const {n,rect,span}=edge,id=content.dataset.ownContent;
  function glyph(i){range.setStart(n,i);range.setEnd(n,i+1);return range.getClientRects()[0]}
  // Y is monotonic for this text node. Seek the first character on the next
  // row, then trim only trailing layout whitespace from the edge offset.
  let lo=0,hi=n.length;
  while(lo<hi){const m=(lo+hi)>>1,r=glyph(m);if(!r||midpoint(r)>midpoint(rect)+band)hi=m;else lo=m+1}
  const end=n.data.slice(0,lo).trimEnd().length,at=+span.dataset.ownBase+end,r=end&&glyph(end-1);
  if(!r||Math.abs(midpoint(r)-midpoint(rect))>band||!safeAt(id,at))return null;
  // A collapsed DOM Range at a soft-wrap boundary may be on the next row.
  // Place the caret at the right edge of the glyph that ends this exact row.
  return {at,boxes:[box(r,r.right)]};
 }
 function scrollHost(content){const out=content.closest('.out');return out&&out.scrollHeight>out.clientHeight+2&&/auto|scroll/.test(getComputedStyle(out).overflowY)?out:document.scrollingElement}
 function viewportFor(content){const host=scrollHost(content),r=host===document.scrollingElement?{left:0,right:innerWidth,top:0,bottom:innerHeight}:host.getBoundingClientRect();return {host,left:Math.max(0,r.left),right:Math.min(innerWidth,r.right),top:Math.max(0,r.top),bottom:Math.min(innerHeight,r.bottom)}}
 function showCaret(id,at,pointer=null,ensure=false,placedBoxes=null){const content=contentFor(id);if(!content||at===null){hideCaret();return false}let boxes=placedBoxes||anchorRects(content,at);if(!boxes.length){hideCaret();return false}const choose=()=>boxes.sort((a,b)=>pointer?(Math.abs(a.x-pointer.x)+3*Math.abs((a.top+a.bottom)/2-pointer.y))-(Math.abs(b.x-pointer.x)+3*Math.abs((b.top+b.bottom)/2-pointer.y)):Number(b.following)-Number(a.following))[0];let r=choose(),view=viewportFor(content);
  if(ensure&&(r.top<view.top+8||r.bottom>view.bottom-8)){view.host.scrollTop+=(r.top+r.bottom-view.top-view.bottom)/2;boxes=anchorRects(content,at);if(!boxes.length){hideCaret();return false}r=choose();view=viewportFor(content)}
  if(r.bottom<=view.top||r.top>=view.bottom||r.x<view.left||r.x>view.right){hideCaret();return false}
  if(!caret){caret=el('span','own-insertion-caret');caret.setAttribute('aria-hidden','true');document.body.append(caret)}caret.hidden=false;caret.style.left='0px';caret.style.top='0px';caret.style.width='100px';caret.style.height='100px';const origin=caret.getBoundingClientRect(),scale=origin.width/100||1;const top=Math.max(r.top,view.top),bottom=Math.min(r.bottom,view.bottom);
  caret.style.left=(r.x-origin.left)/scale+'px';caret.style.top=(top-origin.top)/scale+'px';caret.style.width=2/scale+'px';caret.style.height=Math.max(1,bottom-top)/scale+'px';caret.dataset.field=id;caret.dataset.offset=String(at);return true;
 }
 function pointerAnchor(id,event){
  const c=contentFor(id),x=event.clientX,y=event.clientY,hit=document.elementFromPoint(x,y);
  if(!c||!sourceReady(id)||hit?.closest?.('[data-own-content]')!==c||hit.closest('.own-block,[data-own-numeric],.own-tools')){hideCaret();return null}
  const result=hit.closest('.own-end-target')?{at:endAnchor,boxes:anchorRects(c,endAnchor)}:
   rowEnd(c,x,y)||nearest(id,point(event,c),c,y);
  if(!result||!showCaret(id,result.at,{x,y},false,result.boxes)){hideCaret();return null}
  return result.at;
 }
 function moveAt(id,at,uid,text){if(at===null||!safeAt(id,at)){announce('Здесь нет однозначной привязки. Выберите соседнее слово.');return false}if(uid?!OwnText.place(uid,at):!OwnText.add(id,at,text))return false;stopPlacement();refresh();return true}
 function autoscroll(){scrollFrame=0;if(!drag?.started||!lastPointer)return;const c=contentFor(drag.id);if(!c)return;const v=viewportFor(c),{x,y}=lastPointer;if(x<v.left||x>v.right||y<v.top-15||y>v.bottom+15)return;const band=36,speed=y<v.top+band?-Math.min(18,(v.top+band-y)/2):y>v.bottom-band?Math.min(18,(y-v.bottom+band)/2):0;if(!speed)return;const before=v.host.scrollTop;v.host.scrollTop+=speed;if(v.host.scrollTop!==before){pointerAnchor(drag.id,{clientX:x,clientY:y});scrollFrame=requestAnimationFrame(autoscroll)}}
 function followScroll(){syncHintTop();if((drag?.started||pending)&&lastPointer){const id=drag?.started?drag.id:pending.id;const at=pointerAnchor(id,{clientX:lastPointer.x,clientY:lastPointer.y});if(pending&&!drag)pending.at=at}else if(pending?.at!=null)showCaret(pending.id,pending.at)}
 document.addEventListener('scroll',followScroll,true);addEventListener('resize',followScroll);
 document.addEventListener('click',event=>{const add=event.target.closest?.('[data-own-add]');if(add){event.preventDefault();const id=add.dataset.ownAdd;if(pending){blockedAction();return}OwnTemplatesUI.choose(add,()=>editor(id),text=>beginPlace(id,text));return}const content=event.target.closest?.('[data-own-content]');if(!content)return;const id=content.dataset.ownContent;if(pending){event.preventDefault();if(pending.id===id)moveAt(id,pointerAnchor(id,event),pending.uid,pending.text);else blockedAction();return}const num=event.target.closest?.('[data-own-numeric]');if(num&&!getSelection()?.toString())rawEdit(id,+num.dataset.ownNumeric)});
 document.addEventListener('dblclick',e=>{const c=e.target.closest?.('[data-own-content]');if(c&&!pending&&e.target.closest('.own-source'))rawEdit(c.dataset.ownContent,point(e,c))});
 document.addEventListener('focusout',e=>{if(editing.has(e.target.id))setTimeout(()=>{if(document.activeElement!==field(e.target.id))endEdit(e.target.id)},0)});
 // Pointer capture keeps drag reliable on inline, wrapped text and at zoom.
 // No native HTML drag payload (including accidental export to another app).
 function clearDrag(){document.querySelectorAll('.own-drag-target,.own-dragging').forEach(x=>x.classList.remove('own-drag-target','own-dragging'));drag=null;lastPointer=null;if(scrollFrame)cancelAnimationFrame(scrollFrame);scrollFrame=0;hideCaret()}
 document.addEventListener('pointerdown',e=>{const handle=e.target.closest?.('[data-own-drag]'),r=getRecord(handle?.dataset.ownDrag);if(!handle||!r||e.button!==0)return;e.preventDefault();e.stopPropagation();if(pending){blockedAction();return}drag={uid:r.id,id:r.field,x:e.clientX,y:e.clientY,pointer:e.pointerId,started:false};handle.setPointerCapture?.(e.pointerId)});
 document.addEventListener('pointermove',e=>{if(drag&&drag.pointer===e.pointerId){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.started=true;if(!drag.started)return;e.preventDefault();lastPointer={x:e.clientX,y:e.clientY};const c=contentFor(drag.id);c?.classList.add('own-dragging');const safe=pointerAnchor(drag.id,e);c?.classList.toggle('own-drag-target',safe!==null);if(!scrollFrame)scrollFrame=requestAnimationFrame(autoscroll);return}if(pending){lastPointer={x:e.clientX,y:e.clientY};pending.at=pointerAnchor(pending.id,e)}});
 document.addEventListener('pointerup',e=>{if(!drag||drag.pointer!==e.pointerId)return;const d=drag,at=d.started?pointerAnchor(d.id,e):null;clearDrag();if(!d.started){beginPlace(d.id,null,d.uid);return}e.preventDefault();if(at!==null)moveAt(d.id,at,d.uid,null)});document.addEventListener('pointercancel',clearDrag);
 function selectionTouchesOwn(){const s=getSelection();if(!s?.rangeCount||s.isCollapsed)return false;const r=s.getRangeAt(0);return [...document.querySelectorAll('.own-runtime')].some(n=>r.intersectsNode(n))}
 function contentForSelection(){const s=getSelection();if(!s?.rangeCount)return null;const n=s.anchorNode,c=(n?.nodeType===3?n.parentElement:n)?.closest?.('[data-own-content]');if(c&&c.contains(s.focusNode))return c;return null}
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&(pending||drag)){e.preventDefault();e.stopPropagation();stopPlacement()}
 },true);
 document.addEventListener('keydown',e=>{
  if(e.target.matches?.('textarea,input,select')||e.target.closest?.('dialog'))return;
  const c=e.target.closest?.('[data-own-content]')||contentForSelection();if(!c)return;
  const id=c.dataset.ownContent;
  if(pending?.id===id&&['ArrowLeft','ArrowRight','End','Enter'].includes(e.key)){
   e.preventDefault();
   if(e.key==='Enter'){if(pending.at!==null)moveAt(id,pending.at,pending.uid,pending.text);return}
   const stops=[...points(words(GEN[id])).sort((a,b)=>a-b),endAnchor],i=stops.indexOf(pending.at),left=e.key==='ArrowLeft';
   const work=e.key==='End'?[endAnchor]:left?stops.slice(0,i<0?stops.length:i).reverse():stops.slice(i+1);
   const next=work.find(at=>safeAt(id,at));if(next!==undefined){pending.at=next;lastPointer=null;showCaret(id,next,null,true)}return;
  }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='a'){e.preventDefault();const range=document.createRange();range.selectNodeContents(c);const sel=getSelection();sel.removeAllRanges();sel.addRange(range)}
 });
 document.addEventListener('copy',e=>{if(e.target.matches?.('textarea,input'))return;const c=contentForSelection();if(!c){if(selectionTouchesOwn())e.preventDefault();return}const id=c.dataset.ownContent;e.preventDefault();if(quickProvisionalCopyBlocked(id)||OwnText.blocked(id)||PostOcclusion.pending()&&ClinicalExport.reason(id,{native:true})||!e.clipboardData)return;const s=getSelection(),clone=s.getRangeAt(0).cloneContents();clone.querySelectorAll('.own-tools,.own-caret').forEach(x=>x.remove());const text=clone.textContent,full=text===OwnText.copyValue(id);try{e.clipboardData.setData('text/plain',text)}catch(_){return}if(full&&e.isTrusted)OwnText.nativeConfirmed(id,field(id),text)});
 document.addEventListener('cut',e=>{if(e.target.matches?.('textarea,input'))return;if(contentForSelection()||selectionTouchesOwn()||e.target.closest?.('[data-own-content]'))e.preventDefault()});
 function reveal(id){if(!OwnText.list(id).length)return false;refresh();const panel=document.querySelector('[data-own-field="'+id+'"]'),target=visible(field(id))?(panel?.querySelector('.own-unresolved')||panel?.querySelector('.own-content')):document.querySelector('.own-hidden-notes');if(!target)return false;if(TAB!=="out")setTab("out");target.tabIndex=0;target.scrollIntoView({block:"center"});target.focus({preventScroll:true});target.classList.add("wfl");setTimeout(()=>target.classList.remove("wfl"),1600);return true}
 return {queue,clear,snapshotHTML,reveal};
})();
