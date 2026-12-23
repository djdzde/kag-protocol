const KAG_ACCESS_REASONS={sp:"Спазм",oc:"Окклюзия",an:"Анатомические особенности"};
const accessVessel=a=>a[1].replace(" в области анатомической «табакерки»","");
const accessAnesthesia=a=>a[2]==="f"?"Sol. Novocaini 0,25% – 10,0 мл":"Sol. Lidocaini 2%";
const accessSizeOK=value=>{
 const number=Number(value.replace(",","."));
 return /^\d+(?:[.,]\d+)?$/.test(value)&&Number.isFinite(number)&&number>0;
};

function kagExtraAccesses(){
 const value=$("#kag-accesses")?.value;
 return value?JSON.parse(value):[];
}
function kagAccesses(){
 const site=+$("#acc").value;
 return [{site,size:$("#sz").value,as:fem_as(),a:AC[site]},...kagExtraAccesses().map(record=>({...record,a:AC[record.site]}))];
}
function kagAccessText(accesses){
 return accesses.slice(1).map((current,i)=>{
  const previous=accessVessel(accesses[i].a);
  const reason=current.reason==="sp"?"выраженным спазмом "+previous
   :current.reason==="oc"?"выявленной окклюзией "+previous:"анатомическими особенностями сосудистого русла";
  return `В связи с ${reason}, под местной анестезией ${accessAnesthesia(current.a)} выполнена пункция ${current.a[1]}, установлен интродьюсер ${current.size}F. `;
 }).join("");
}

const KAG_ACCESS_EDITOR=$("#kag-access-editor");
function kagAccessDefault(){
 const placed=kagAccesses(), last=placed.at(-1), opposite=last.a[0].startsWith("правая")?3:1;
 const order=[opposite,...ACO()];
 return {
  site:order.find(site=>!placed.some(access=>access.site===site))??opposite,
  size:last.size||"6",
  reason:"",
  as:false
 };
}
function placeKagAccessEditor(){
 if(!KAG_ACCESS_EDITOR.matches(":popover-open"))return;
 const anchor=$("#kag-access-toggle").getBoundingClientRect();
 const box=KAG_ACCESS_EDITOR.getBoundingClientRect();
 const inset=8;
 KAG_ACCESS_EDITOR.style.left=Math.max(inset,Math.min(anchor.left,innerWidth-box.width-inset))+"px";
 KAG_ACCESS_EDITOR.style.top=Math.max(inset,Math.min(anchor.bottom+6,innerHeight-box.height-inset))+"px";
}

function renderKagAccessEditor(index=-1){
 const records=kagExtraAccesses(), entry=records[index]||kagAccessDefault();
 KAG_ACCESS_EDITOR.dataset.index=index;
 $(".kag-access-records",KAG_ACCESS_EDITOR).innerHTML=records.map((record,i)=>
  `<div class="kag-access-record"><button type="button" class="sm${i===index?" on":""}" data-kag-access-edit="${i}">${AC[record.site][0]} · ${esc_(record.size)}F</button>
  <button type="button" class="sm" data-kag-access-remove="${i}" aria-label="Удалить доступ ${i+1}">×</button></div>`).join("");
 const form=$("form",KAG_ACCESS_EDITOR);
 form.elements.site.innerHTML=ACO().map(site=>`<option value="${site}">${AC[site][0]}</option>`).join("");
 form.elements.site.value=entry.site;
 form.elements.size.value=entry.size;
 form.elements.size.setCustomValidity("");
 form.elements.reason.value=entry.reason;
 form.elements.angio.checked=entry.as;
 form.elements.angio.closest("label").hidden=AC[entry.site][2]!=="f";
 $("button[type=submit]",form).textContent=index<0?"Добавить":"Сохранить";
 $("[data-kag-access-new]",form).hidden=index<0;
 placeKagAccessEditor();
}

KAG_ACCESS_EDITOR.addEventListener("beforetoggle",e=>{
 $("#kag-access-toggle").setAttribute("aria-expanded",String(e.newState==="open"));
 if(e.newState==="open")renderKagAccessEditor();
});
KAG_ACCESS_EDITOR.addEventListener("toggle",placeKagAccessEditor);
window.addEventListener("resize",placeKagAccessEditor);
window.addEventListener("scroll",placeKagAccessEditor,true);

KAG_ACCESS_EDITOR.addEventListener("click",e=>{
 const button=e.target.closest("button");
 if(!button)return;
 if(button.dataset.kagAccessEdit!==undefined)renderKagAccessEditor(+button.dataset.kagAccessEdit);
 if(button.hasAttribute("data-kag-access-new"))renderKagAccessEditor();
 if(button.dataset.kagAccessRemove!==undefined){
  const records=kagExtraAccesses();
  records.splice(+button.dataset.kagAccessRemove,1);
  $("#kag-accesses").value=JSON.stringify(records);
  upd();
  renderKagAccessEditor();
 }
});
KAG_ACCESS_EDITOR.addEventListener("input",e=>{
 const input=e.target, form=input.form;
 if(input.name==="size")input.setCustomValidity("");
 if(input.name==="site"){
  const femoral=AC[+input.value][2]==="f";
  form.elements.angio.closest("label").hidden=!femoral;
  if(!femoral)form.elements.angio.checked=false;
  placeKagAccessEditor();
 }
});
KAG_ACCESS_EDITOR.addEventListener("submit",e=>{
 e.preventDefault();
 const form=e.target, f=form.elements.size, size=f.value.trim();
 if(!accessSizeOK(size)){
  f.setCustomValidity("Укажите размер интродьюсера в F");
  f.reportValidity();
  return;
 }
 const site=+form.elements.site.value, records=kagExtraAccesses(), index=+KAG_ACCESS_EDITOR.dataset.index;
 const entry={site,size:size.replace(".",","),reason:form.elements.reason.value,as:AC[site][2]==="f"&&form.elements.angio.checked};
 records[index<0?records.length:index]=entry;
 $("#kag-accesses").value=JSON.stringify(records);
 upd();
 KAG_ACCESS_EDITOR.hidePopover();
});
