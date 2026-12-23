// Черновик рекомендаций живёт в том же окне, что и остальные настройки персонализации.
const PZRECS=(()=>{
  const scenarios=[
    ["kr","КАГ · лучевой"],["kf","КАГ · бедренный"],["kb","КАГ · плечевой"],
    ["sr","ЧКВ · лучевой"],["sf","ЧКВ · бедренный"],["sb","ЧКВ · плечевой"],
    ["kmulti","КАГ · несколько доступов"],["multi","ЧКВ · несколько доступов"]
  ];
  const findType=type=>AC.find(a=>a[2]===(type==="a"?"f":type));
  const sampleAccess=type=>({a:findType(type),as:type==="a",sut:false});
  const pane=$("#pzrec");
  let draft, selected, multiple, angio, preview;
  const esc=value=>String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
  const eventId=()=>Object.hasOwn(REC_EVENTS,selected)?selected:"";
  const isStent=()=>selected==="multi"||selected.startsWith("s");
  const isMulti=()=>selected==="multi"||selected==="kmulti";
  const accessTypes=()=>isMulti()?multiple:[selected.endsWith("f")&&angio?"a":selected[1]];
  const accessNames=()=>accessTypes().map((type,i)=>REC_ACCESS[type]+" · "+(i===0?"основной":"дополнительный "+i));

  function context(){
    const stent=isStent(), sample=accessTypes().map(sampleAccess), key=recKey(stent,sample);
    const actual=ACL(stent);
    const matches=recKey(stent,actual)===key;
    return {stent,key,accesses:matches?actual:sample,gp:matches&&stent?gpA():null};
  }

  function current(){
    const id=eventId();
    if(id) return {key:id, rows:recEventRows(id,draft,id==="gp"&&gpA()?$(".gpd",gpA()).value:"")};
    const {stent,key,accesses,gp}=context();
    return {key,rows:recRows(recScenarioRows(stent,accesses,k=>LS._bh?.[k],gp),draft[key])};
  }

  function open(value){
    draft=value;
    selected=on("stent")?"s":"k";
    selected+=AC[$("#acc").value][2];
    const accesses=ACL();
    multiple=accesses.length>1?accesses.map(recAccess):["r","a"];
    if(accesses.length>1) selected=on("stent")?"multi":"kmulti";
    angio=fem_as();
    preview=false;
    draw();
  }

  function options(values,picked){
    return values.map(([value,label])=>`<option value="${value}"${value==picked?" selected":""}>${esc(label)}</option>`).join("");
  }

  function drawNav(){
    const button=([value,label])=>`<button class="sm${selected===value?" on":""}" type="button" data-pr-nav="${value}"${selected===value?' aria-current="true"':""}>${esc(label)}</button>`;
    const events=Object.entries(REC_EVENTS).map(([id,event])=>[id,event.label]);
    $("#pzrecnav").innerHTML=scenarios.map(button).join("")+'<span class="pr-events">События</span>'+events.map(button).join("");
  }

  function drawAccess(){
    const area=$("#pzrecaccess");
    if(isMulti()){
      area.innerHTML=multiple.map((type,i)=>`<div class="pr-access"><label>${i===0?"Основной доступ":"Дополнительный доступ "+i}
        <select data-pr-access="${i}">${options(Object.entries(REC_ACCESS),type)}</select></label>
        ${i>1?`<button class="sm" type="button" data-pr-remove-access="${i}" aria-label="Убрать дополнительный доступ ${i}">×</button>`:""}</div>`).join("")+
        '<button class="sm" type="button" data-pr-action="access">+ Доступ</button>';
    }else if(!eventId()&&selected.endsWith("f")){
      area.innerHTML=`<label>Гемостаз<select data-pr-hemostasis>${options([["0","Без AngioSeal"],["1","AngioSeal"]],angio?1:0)}</select></label>`;
    }else area.textContent="";
  }

  function drawRows(){
    const {rows}=current(), names=isMulti()?accessNames():[];
    $("#pzrecrows").innerHTML=rows.map((row,i)=>{
      const scope=row.custom&&names.length?`<select aria-label="К чему относится строка ${i+1}" data-pr-field="access">${options([[-1,"Вся процедура"],...names.map((n,k)=>[k,n])],row.access)}</select>`:"";
      const label=[row.label,row.k&&LS._bh?.[row.k]!=null?"Срок сохранён из протокола":"",row.suppressed?"Пропускается в текущем протоколе":""].filter(Boolean).join(" · ");
      const body=row.custom?`<div class="pr-custom">${scope}<textarea rows="2" data-pr-field="text" aria-label="Текст строки ${i+1}" placeholder="Введите рекомендацию">${esc(row.text)}</textarea></div>`:
        `<div>${label||row.k?`<small${label?"":" hidden"}>${esc(label)}</small>`:""}${row.k?`${esc(row.action)} через <input class="pr-hour" inputmode="numeric" maxlength="3" data-pr-hour="${i}" value="${esc(row.h)}" aria-label="${esc(row.action)} — часы"> ч`:esc(row.text)}</div>`;
      return `<li class="pr-row${row.on?"":" pr-off"}" data-pr-row="${i}">
        <span class="pr-number">${i+1}</span>
        <input type="checkbox" data-pr-field="on" aria-label="${esc(row.custom?"Включить строку "+(i+1):row.text)}"${row.on?" checked":""}>
        ${body}
        <div class="pr-move">
          <button class="sm" type="button" data-pr-action="up" aria-label="Переместить строку ${i+1} выше"${i===0?" disabled":""}>↑</button>
          <button class="sm" type="button" data-pr-action="down" aria-label="Переместить строку ${i+1} ниже"${i===rows.length-1?" disabled":""}>↓</button>
          ${row.custom?`<button class="sm" type="button" data-pr-action="delete" aria-label="Удалить строку ${i+1}">×</button>`:""}
        </div></li>`;
    }).join("");
  }

  function drawPreview(){
    const box=$("#pzrecpreview");
    box.hidden=!preview;
    $("#pzrecpreviewbtn").setAttribute("aria-expanded",String(preview));
    if(!preview) return;
    const id=eventId();
    let rows;
    if(id) rows=current().rows.filter(row=>row.on&&row.text.trim());
    else{
      const {stent,accesses,gp}=context();
      const top=stent&&$("#evts .evt[data-t=pf]")?recEventRows("pf",draft):[];
      const infusion=gp?recEventRows("gp",draft,$(".gpd",gp).value):[];
      const bottom=on("aksh")?recEventRows("aksh",draft):[];
      rows=[...top.filter(row=>row.on),...infusion.filter(row=>row.on),...recScenarioOutput(current().rows,accesses),...bottom.filter(row=>row.on)];
    }
    box.textContent=recText(rows.filter(row=>row.text.trim()))||"Нет включённых строк для этого протокола.";
  }

  function draw(){
    drawNav();
    const id=eventId();
    $("#pzrectitle").textContent=id?REC_EVENTS[id].label:scenarios.find(([k])=>k===selected)[1];
    const pos=$("#pzrecposition");
    pos.hidden=!id;
    pos.textContent=id?REC_EVENTS[id].position:"";
    $("#pzrechint").hidden=id!=="gp";
    $("#pzrechint").textContent=REC_GP_HINT;
    drawAccess();
    drawRows();
    drawPreview();
  }

  function saveRows(key,rows){
    draft[key]=rows.map(row=>{
      const out={id:row.id,on:row.on};
      if(row.custom) Object.assign(out,{text:row.text,access:row.access});
      return out;
    });
  }

  function updateField(e){
    const field=e.target.dataset.prField, index=e.target.closest("[data-pr-row]")?.dataset.prRow;
    if(!field||index===undefined) return;
    const {key,rows}=current(), row=rows[+index];
    if(!row) return;
    row[field]=field==="on"?e.target.checked:field==="access"?+e.target.value:e.target.value;
    saveRows(key,rows);
    if(field==="on") e.target.closest("li").classList.toggle("pr-off",!row.on);
    drawPreview();
  }

  function commitHour(field){
    const {rows}=current(), row=rows[+field.dataset.prHour], value=field.value.trim();
    if(!row?.k)return;
    if(!/^\d{1,3}$/.test(value)){field.value=row.h;return}
    const h=String(Number(value));
    if(h===row.h&&BH[row.k]===undefined){field.value=h;return}
    storeRecHours(new Map([[row.k,{d:row.d,h}]]));
    for(const input of pane.querySelectorAll("[data-pr-hour]")){
      if(rows[+input.dataset.prHour]?.k===row.k){
        input.value=h;
        const info=input.parentElement.querySelector("small");
        const label=[row.label,LS._bh?.[row.k]!=null?"Срок сохранён из протокола":"",row.suppressed?"Пропускается в текущем протоколе":""].filter(Boolean).join(" · ");
        if(info){info.textContent=label;info.hidden=!label}
      }
    }
    upd(1);
    drawPreview();
  }
  pane.addEventListener("focusin",e=>{if(e.target.matches(".pr-hour"))e.target.select()});
  pane.addEventListener("click",e=>{if(e.target.matches(".pr-hour"))e.target.select()});
  pane.addEventListener("focusout",e=>{if(e.target.matches(".pr-hour"))commitHour(e.target)});
  pane.addEventListener("keydown",e=>{
    if(!e.target.matches(".pr-hour")||!["Enter","Escape"].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    if(e.key==="Escape")e.target.value=current().rows[+e.target.dataset.prHour].h;
    e.target.blur();
  });
  pane.addEventListener("input",e=>{
    if(e.target.matches(".pr-hour")){e.stopPropagation();return}

    if(e.target.dataset.prField==="text"){
      e.stopPropagation();
      updateField(e);
    }
  });
  pane.addEventListener("change",e=>{
    e.stopPropagation();
    if(e.target.hasAttribute("data-pr-access")){
      multiple[+e.target.dataset.prAccess]=e.target.value;
      drawRows();
      drawPreview();
    }else if(e.target.hasAttribute("data-pr-hemostasis")){
      angio=e.target.value==="1";
      drawRows();
      drawPreview();
    }else if(e.target.dataset.prField!=="text") updateField(e);
  });

  pane.addEventListener("click",e=>{
    const button=e.target.closest("button");
    if(!button) return;
    if(button.dataset.prNav){
      selected=button.dataset.prNav;
      draw();
      $(`[data-pr-nav="${selected}"]`,pane).focus();
      return;
    }
    if(button.hasAttribute("data-pr-remove-access")){
      multiple.splice(+button.dataset.prRemoveAccess,1);
      drawAccess();
      drawRows();
      drawPreview();
      $("[data-pr-action=access]",pane).focus();
      return;
    }
    const action=button.dataset.prAction;
    if(action==="preview"){
      preview=!preview;
      drawPreview();
      return;
    }
    if(action==="access"){
      multiple.push("r");
      drawAccess();
      drawRows();
      drawPreview();
      $(`[data-pr-access="${multiple.length-1}"]`,pane).focus();
      return;
    }
    if(!action) return;
    const {key,rows}=current();
    let i=+button.closest("[data-pr-row]")?.dataset.prRow;
    if(action==="new"){
      let next=0;
      while(rows.some(row=>row.id==="u"+next)) next++;
      i=rows.length;
      rows.push({id:"u"+next,on:true,text:"",custom:true,access:-1});
    }else if(action==="delete") rows.splice(i,1);
    else{
      const to=i+(action==="up"?-1:1);
      [rows[i],rows[to]]=[rows[to],rows[i]];
      i=to;
    }
    saveRows(key,rows);
    drawRows();
    drawPreview();
    const row=$(`[data-pr-row="${i}"]`,pane);
    const focus=action==="new"?row?.querySelector("textarea"):row?.querySelector(`[data-pr-action="${action}"]:not(:disabled)`)||row?.querySelector("input");
    (focus||$("[data-pr-action=new]",pane)).focus();
  });

  return {
    open,
    refreshHours(){
      if($("#pzmod").hidden||pane.classList.contains("off")) return;
      drawRows();
      drawPreview();
    },
    reset(){delete draft[current().key];drawRows();drawPreview()}
  };
})();
