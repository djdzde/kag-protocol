// Local, explicit reusable phrases. Neither LS/DBL nor case snapshots own this data.
window.OwnTemplates=(()=>{
 const key="kag.ownTemplates.v1",empty=()=>({v:1,items:[]}),normalize=n=>n.trim().replace(/\s+/gu," "),nameKey=n=>normalize(n).toLocaleLowerCase("ru"),dup="Шаблон с таким названием уже существует. Выберите другое название.";
 const error="Не удалось сохранить шаблоны. Проверьте доступ к локальному хранилищу.",corrupt="Каталог шаблонов повреждён. Данные не изменены.";
 const fail=msg=>{throw Error(msg)};
 function verify(value){
  if(!value||value.v!==1||!Array.isArray(value.items))fail(corrupt);
  const names=new Set(),ids=new Set(),items=[];
  for(const item of value.items){
   if(!item||typeof item.id!=="string"||!item.id.trim()||typeof item.name!=="string"||!normalize(item.name)||typeof item.text!=="string"||!item.text.trim())fail(corrupt);
   const name=normalize(item.name),k=nameKey(name);
   if(names.has(k)||ids.has(item.id))fail(corrupt);names.add(k);ids.add(item.id);items.push({id:item.id,name,text:item.text});
  }return {v:1,items};
 }
 function read(){let raw;try{raw=localStorage.getItem(key)}catch(_){fail(error)}if(raw===null)return empty();try{return verify(JSON.parse(raw))}catch(_){fail(corrupt)}}
 function write(value){try{localStorage.setItem(key,JSON.stringify(verify(value)))}catch(_){fail(error)}}
 function uid(items){let id;do{id=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2,12)}while(items.some(x=>x.id===id));return id}
 function save(name,text,id=null){
  name=normalize(name);if(!name||!text.trim())fail("Введите название и текст шаблона.");
  const value=read(),items=value.items,prior=id&&items.find(x=>x.id===id);if(id&&!prior)fail("Шаблон больше не существует.");
  if(items.some(x=>x.id!==id&&nameKey(x.name)===nameKey(name)))fail(dup);
  const item={id:id||uid(items),name,text};
  if(prior)items[items.indexOf(prior)]=item;else items.push(item);write(value);
  // A successful explicit creation is the only event. No names, IDs, text or counts.
  if(!id)window.CNT_TEMPLATE_CREATED?.();
  return item;
 }
 function remove(id){const value=read(),index=value.items.findIndex(x=>x.id===id);if(index<0)fail("Шаблон больше не существует.");value.items.splice(index,1);write(value)}
 function move(id,to){const value=read(),index=value.items.findIndex(x=>x.id===id);if(index<0)fail("Шаблон больше не существует.");to=Math.max(0,Math.min(value.items.length-1,to));if(index===to)return;value.items.splice(to,0,value.items.splice(index,1)[0]);write(value)}
 function planImport(incoming){
  const value=read(),source=verify(incoming),add=[],same=[],conflicts=[];
  for(const item of source.items){const old=value.items.find(x=>nameKey(x.name)===nameKey(item.name));if(old){(old.text===item.text?same:conflicts).push(item.name);continue}add.push(item)}
  return {value,add,same,conflicts};
 }
 function importFile(incoming){
  const plan=planImport(incoming),description="Шаблоны: добавить "+plan.add.length+", совпадают "+plan.same.length+", конфликтуют "+plan.conflicts.length+". Совпадающие и конфликтующие названия будут пропущены; существующие шаблоны не изменятся."+(plan.conflicts.length?"\nКонфликты: "+plan.conflicts.join(", "):"");
  if(!window.confirm(description+"\nПродолжить загрузку настроек?"))return null;
  // Synchronous confirm and write; check for external-tab edits after confirmation.
  const next=planImport(incoming);
  if(JSON.stringify(next)!==JSON.stringify(plan))fail("Каталог изменился. Повторите загрузку.");
  for(const item of plan.add)plan.value.items.push({id:uid(plan.value.items),name:item.name,text:item.text});
  if(plan.add.length)write(plan.value);
  return "шаблоны: +"+plan.add.length+", совпадают "+plan.same.length+", конфликты "+plan.conflicts.length;
 }
 return {read,save,remove,move,importFile,planImport};
})();

// UI independent of the case and anchor editor. Only explicit click on a menu
// item hands a copy of the saved string to the existing placement path.
window.OwnTemplatesUI=(()=>{
 const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const button=(text,action,cls="sm")=>{const b=node("button",cls,text);b.type="button";b.onclick=action;return b};
 const stop=e=>e.stopPropagation();
 const privateHint="Сохраняется только на этом компьютере. Не включайте данные пациента. При экспорте настроек шаблоны входят в файл.";
 let menu=null,manager=null,trigger=null;
 function positionMenu(){
  if(!menu)return;if(!trigger?.isConnected){closeMenu();return}
  const a=trigger.getBoundingClientRect();if(a.bottom<0||a.top>innerHeight||a.right<0||a.left>innerWidth){closeMenu();return}
  // Fixed popovers live outside main's application zoom. Account for browser/root zoom as well.
  menu.style.left=menu.style.top="0px";const box=menu.getBoundingClientRect(),scale=box.width/menu.offsetWidth||1,w=box.width,h=box.height;
  const x=Math.max(8,Math.min(innerWidth-w-8,a.left)),y=Math.max(8,Math.min(innerHeight-h-8,a.bottom+5+h<=innerHeight?a.bottom+5:a.top-h-5));
  menu.style.left=(x-box.left)/scale+"px";menu.style.top=(y-box.top)/scale+"px";
 }
 function closeMenu(focus=false){if(!menu)return;menu.remove();menu=null;trigger?.removeAttribute("aria-expanded");if(focus)trigger?.focus({preventScroll:true})}
 function closeManager(){const d=manager;if(!d)return;manager=null;d.remove();trigger?.focus({preventScroll:true})}
 function close(){closeMenu();closeManager()}
 function nameInput(value=""){const n=node("input","own-template-name");n.type="text";n.value=value;n.placeholder="Название шаблона";n.setAttribute("aria-label","Название шаблона");const select=()=>n.select();n.addEventListener("focus",select);n.addEventListener("click",select);n.addEventListener("input",stop);n.addEventListener("change",stop);return n}
 function message(){const n=node("div","own-template-msg");n.setAttribute("role","status");return n}
 function savePanel(input,actions){
  const box=node("div","own-template-save nrn");box.hidden=true;
  const name=nameInput(),status=message(),hint=node("small","own-template-hint",privateHint),create=button("Сохранить шаблон",()=>{
   try{OwnTemplates.save(name.value,input.value);status.classList.remove("bad");status.textContent="Шаблон сохранён.";name.value="";}catch(e){status.classList.add("bad");status.textContent=e.message}
  });
  const row=node("div","own-template-save-row");row.append(name,create);box.append(row,hint,status);
  const toggle=button("Сохранить как шаблон",()=>{box.hidden=!box.hidden;toggle.setAttribute("aria-expanded",String(!box.hidden));if(!box.hidden)name.focus()});
  toggle.classList.add("own-template-toggle");toggle.setAttribute("aria-expanded","false");
  const sync=()=>{toggle.disabled=!input.value.trim();create.disabled=!input.value.trim()||!name.value.trim()};
  input.addEventListener("input",sync);name.addEventListener("input",sync);create.addEventListener("click",sync);sync();
  actions.prepend(toggle);return box;
 }
 function openManager(){
  closeMenu();closeManager();const d=node("dialog","own-note-dialog own-template-manager nrn");manager=d;
  const head=node("h3","","Управление шаблонами"),hint=node("p","own-dialog-caption",privateHint),list=node("div","own-template-list"),status=message(),form=node("div","own-template-edit");form.hidden=true;
  let editId=null,editName=null,editText=null;
  const closeForm=()=>{form.hidden=true;editId=null;form.replaceChildren()};
  function showForm(item=null){editId=item?.id||null;form.hidden=false;form.replaceChildren();editName=nameInput(item?.name||"");editText=node("textarea","own-note-input");editText.placeholder="Введите текст";editText.setAttribute("aria-label","Текст шаблона");editText.value=item?.text||"";editText.addEventListener("input",stop);editText.addEventListener("change",stop);
   const error=message(),buttons=node("div","own-dialog-actions"),cancel=button("Отмена",()=>{closeForm();add.focus()}),save=button("Сохранить шаблон",()=>{try{const item=OwnTemplates.save(editName.value,editText.value,editId);closeForm();draw(item.id);status.textContent="Шаблон сохранён."}catch(e){error.classList.add("bad");error.textContent=e.message}},"btn");
   buttons.append(cancel,save);form.append(node("strong","",item?"Редактировать шаблон":"Новый шаблон"),editName,editText,error,buttons);editName.focus();
  }
  function draw(focusId=null){
   list.replaceChildren();status.textContent="";let items;try{items=OwnTemplates.read().items;add.disabled=false}catch(e){status.classList.add("bad");status.textContent=e.message;add.disabled=true;return}
   if(!items.length)list.append(node("p","own-template-hint","Пока нет шаблонов."));
   const move=(id,to)=>{try{OwnTemplates.move(id,to);draw(id)}catch(e){status.classList.add("bad");status.textContent=e.message}};
   items.forEach((item,index)=>{
    const row=node("div","own-template-row");row.dataset.templateId=item.id;
    const handle=button("⠿",()=>{},"own-icon own-template-handle");handle.title="Переместить шаблон (Alt+↑ / Alt+↓)";handle.setAttribute("aria-label",handle.title);
    handle.onkeydown=e=>{if(e.altKey&&["ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();move(item.id,index+(e.key==="ArrowUp"?-1:1))}};
    handle.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();handle.setPointerCapture?.(e.pointerId);let active=false,to=index;const start=e.clientY;
     handle.onpointermove=ev=>{if(Math.abs(ev.clientY-start)>4)active=true;if(!active)return;const rows=[...list.querySelectorAll(".own-template-row")];to=rows.findIndex(r=>ev.clientY<r.getBoundingClientRect().top+r.getBoundingClientRect().height/2);if(to<0)to=rows.length-1;rows.forEach((r,i)=>r.classList.toggle("own-template-target",i===to))};
     const end=ev=>{handle.onpointermove=handle.onpointerup=handle.onpointercancel=null;list.querySelectorAll(".own-template-target").forEach(r=>r.classList.remove("own-template-target"));if(active&&ev.type==="pointerup")move(item.id,to)};
     handle.onpointerup=end;handle.onpointercancel=end;
    };
    const info=node("div","own-template-info"),name=node("strong","",item.name),preview=node("small","",item.text);name.title=item.name;info.append(name,preview);
    const edit=button("✎",()=>showForm(item),"own-icon");edit.title="Редактировать "+item.name;edit.setAttribute("aria-label",edit.title);
    const del=button("×",()=>{if(!confirm("Удалить шаблон «"+item.name+"»? Вставленный текст не изменится."))return;try{OwnTemplates.remove(item.id);if(editId===item.id)closeForm();draw();add.focus()}catch(e){status.classList.add("bad");status.textContent=e.message}},"own-icon");del.title="Удалить "+item.name;del.setAttribute("aria-label",del.title);
    row.append(handle,info,edit,del);list.append(row);if(item.id===focusId)handle.focus();
   });
  }
  const add=button("+ Новый шаблон",()=>showForm()),done=button("Закрыть",closeManager,"btn"),actions=node("div","own-dialog-actions");actions.append(add,done);d.append(head,hint,list,status,form,actions);d.addEventListener("keydown",e=>e.stopPropagation());d.addEventListener("cancel",e=>{e.preventDefault();if(!form.hidden){closeForm();add.focus()}else closeManager()});document.body.append(d);d.showModal();draw();add.focus();
 }
 function choose(add,openNew,place){
  let items;try{items=OwnTemplates.read().items}catch(_){openNew();return}
  if(!items.length){openNew();return}
  if(menu&&trigger===add){closeMenu(true);return}closeMenu();trigger=add;
  const m=node("div","own-template-menu nrn");menu=m;m.setAttribute("role","menu");add.setAttribute("aria-expanded","true");
  const choice=(name,fn,cls="")=>{const b=button(name,()=>{closeMenu();fn()},"own-template-choice "+cls);b.setAttribute("role","menuitem");b.title=name;return b};
  m.append(choice("+ Новый текст",openNew,"own-template-new"),node("div","own-template-heading","МОИ ШАБЛОНЫ"));
  for(const item of items)m.append(choice(item.name,()=>place(item.text)));
  m.append(choice("Управление шаблонами",openManager,"own-template-manage"));document.body.append(m);
  positionMenu();
  const choices=[...m.querySelectorAll("button")];m.onkeydown=e=>{e.stopPropagation();const i=choices.indexOf(document.activeElement);if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closeMenu(true)}else if(["ArrowDown","ArrowUp","Home","End"].includes(e.key)){e.preventDefault();choices[e.key==="Home"?0:e.key==="End"?choices.length-1:(i+(e.key==="ArrowDown"?1:-1)+choices.length)%choices.length].focus() }else if(e.key==="Tab"){closeMenu(true)}};choices[0].focus({preventScroll:true});
 }
 document.addEventListener("pointerdown",e=>{if(menu&&!menu.contains(e.target)&&!trigger?.contains(e.target))closeMenu()});
 addEventListener("resize",positionMenu);document.addEventListener("scroll",e=>{if(menu&&!menu.contains(e.target))positionMenu()},true);
 return {choose,savePanel,close};
})();
