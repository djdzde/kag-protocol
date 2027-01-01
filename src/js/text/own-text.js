// Batch 9A. Case-local semantic insertions: no editor, storage or telemetry.
// GEN and the editable textareas remain independent; only the copy value is composed.
const OwnText=(()=>{
 const fields=["o1","o2","o3","o4","o5","o6"],records=new Map(),catalog=new Map(),copied=new Map();let sequence=0,sourceSeq=0;
 const protocolEnd="protocolEnd",clone=x=>JSON.parse(JSON.stringify(x));
 const valid=id=>fields.includes(id);
 const tokenize=s=>[...s.matchAll(/\d+(?:[.,]\d+)?|[\p{L}\p{M}]+|[^\s]/gu)].map(m=>({v:/^\d/.test(m[0])?"#":m[0].toLocaleLowerCase("ru"),start:m.index,end:m.index+m[0].length}));
 const context=(tokens,i)=>({left:tokens.slice(Math.max(0,i-6),i).map(t=>t.v),right:tokens.slice(i,i+6).map(t=>t.v),start:i===0,end:i===tokens.length});
 const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 function candidates(id,anchor){
  if(!anchor)return [];
  const text=GEN[id]||"",ranges=catalog.get(id)||[],matches=[];
  for(const f of ranges){if(f.key!==anchor.key)continue;
   const ts=tokenize(text.slice(f.from,f.to));
   for(let i=0;i<=ts.length;i++){
    const c=context(ts,i);if(c.start!==anchor.start||c.end!==anchor.end||!same(c.left,anchor.left)||!same(c.right,anchor.right))continue;
    const pos=anchor.bias==="right"?(ts[i]?.start??f.to-f.from):(ts[i-1]?.end??0);
    matches.push(f.from+pos);
   }
  }return matches;
 }
 function anchorAt(id,offset){
  const text=GEN[id]||"";if(offset===protocolEnd)return valid(id)&&text.trim()?{kind:protocolEnd}:null;
  if(!Number.isInteger(offset)||offset<0||offset>text.length||!text)return null;
  let ranges=(catalog.get(id)||[]).filter(f=>f.from<=offset&&offset<=f.to);
  // Whitespace-only gaps never own a note. At a sentence end prefer the
  // preceding semantically annotated fragment; otherwise require uniqueness.
  if(ranges.length>1)ranges=ranges.filter(f=>text.slice(f.from,f.to).trim());
  if(ranges.length>1&&/[.!?]/.test(text[offset-1]||""))ranges=ranges.filter(f=>f.to===offset);
  if(ranges.length!==1)return null;
  const f=ranges[0],local=offset-f.from,ts=tokenize(text.slice(f.from,f.to));
  if(!ts.length||ts.some(t=>t.start<local&&local<t.end))return null;
  const i=ts.filter(t=>t.end<=local).length;
  const left=ts[i-1]?.end??0,right=ts[i]?.start??f.to-f.from;
  if(local<left||local>right)return null;
  const a={key:f.key,...context(ts,i),bias:local-left<=right-local?"left":"right"};
  return candidates(id,a).length===1?a:null;
 }
 function publish(parts,identity){
  for(const id of fields){
   const text=GEN[id]||"",ranges=[],specific=(parts[id]||[]).filter(x=>x.key&&Number.isInteger(x.from)&&Number.isInteger(x.to)&&x.from>=0&&x.to<=text.length&&x.to>x.from).sort((a,b)=>a.from-b.from);
   let pos=0;const aggregate="aggregate:"+id+":"+(typeof identity==="string"?identity:identity[id]);
   for(const f of specific){if(f.from<pos)continue;if(pos<f.from)ranges.push({key:aggregate,from:pos,to:f.from});ranges.push({...f});pos=f.to}
   if(pos<text.length)ranges.push({key:aggregate,from:pos,to:text.length});catalog.set(id,ranges);
  }
 }
 function resolve(record){
  const field=document.getElementById(record.field);
  if(!field||field.value!==GEN[record.field])return {status:"manual",offset:null};
  if(record.anchor?.kind===protocolEnd)return field.value.trim()?{status:"placed",offset:field.value.length}:{status:"unplaced",offset:null};
  const found=candidates(record.field,record.anchor);
  return found.length===1?{status:"placed",offset:found[0]}:{status:found.length?"ambiguous":"unplaced",offset:null};
 }
 function list(id){return [...records.values()].filter(r=>id===undefined||r.field===id).map(r=>({...clone(r),...resolve(r)}))}
 function transaction(fn){snap();const result=fn();warnMark();if(ClinicalExport.guarded())syncClinicalCopy();for(const b of document.querySelectorAll(".btn.cpd[data-c]"))if(copyValue(b.dataset.c)!==b._cv){b.classList.remove("cpd");b.textContent=b.dataset.o||"Копировать"}snap();return result}
 function add(id,offset,text){if(!valid(id)||typeof text!=="string"||!text.trim())return null;return transaction(()=>{const uid="own-"+(++sequence);records.set(uid,{id:uid,field:id,anchor:anchorAt(id,offset),text});return uid})}
 function edit(uid,text){if(!records.has(uid)||typeof text!=="string"||!text.trim())return false;return transaction(()=>{records.get(uid).text=text;return true})}
 function place(uid,offset){const r=records.get(uid);if(!r)return false;const a=anchorAt(r.field,offset);if(!a)return false;return transaction(()=>{r.anchor=a;if(a.kind===protocolEnd){records.delete(uid);records.set(uid,r)}return true})}
 function remove(uid){if(!records.has(uid))return false;return transaction(()=>records.delete(uid))}
 function blocked(id){return list(id).some(x=>x.status!=="placed")}
 // One composition function supplies both plain clipboard and the visual spans.
 function parts(id){
  const field=document.getElementById(id),raw=field?.value||"",items=list(id).filter(x=>x.status==="placed");
  const result=[];let last=0,end="";
  const push=(text,base=null,note=null)=>{if(text){result.push({text,base,note});end=text.at(-1)}};
  for(const r of items.filter(x=>x.anchor.kind!==protocolEnd).sort((a,b)=>a.offset-b.offset)){
   push(raw.slice(last,r.offset),last);
   if(end&&!/\s/.test(end)&&!/^\s/.test(r.text))push(" ");
   push(r.text,null,r.id);
   if(end&&!/\s/.test(end)&&raw[r.offset]&&!/\s/.test(raw[r.offset]))push(" ");
   last=r.offset;
  }
  push(raw.slice(last),last);
  for(const r of items.filter(x=>x.anchor.kind===protocolEnd)){
   // Keep literal note text, adding only the missing paragraph breaks.
   const before=result.at(-1)?.text.match(/\s*$/u)?.[0]||"",after=r.text.match(/^\s*/u)?.[0]||"";
   const breaks=(before+after).match(/\n/g)?.length||0;
   if(end)push("\n".repeat(Math.max(0,2-breaks)));
   push(r.text,null,r.id);
  }
  return result;
 }
 function copyValue(id){return blocked(id)?null:parts(id).map(p=>p.text).join("")}
 // Only actual successful full exports count, and only the currently valid
 // version of an insertion. This stays in memory; no text is sent or stored.
 const version=r=>JSON.stringify([r.anchor,r.text]);
 function copyEvidence(id){return list(id).filter(r=>r.status==="placed").map(r=>[r.id,version(r)])}
 function rememberCopy(id,evidence){copied.set(id,new Map(evidence))}
 function used(){return list().some(r=>{const c=document.getElementById(r.field)?.closest(".card");return r.status==="placed"&&c&&!c.hidden&&getComputedStyle(c).display!=="none"&&copied.get(r.field)?.get(r.id)===version(r)})}
 function nativeConfirmed(id,field,text){
  const request=copyRequests.get(id)||{started:0,confirmed:0};copyRequests.set(id,request);request.confirmed=++request.started;
  const session=window.CNT_CAPTURE_COPY?.(id,false);rememberCopy(id,copyEvidence(id));confirmOutputCopy(id,field,text,GEN[id]);window.CNT_OWN_COPY?.(session);
 }
 const newSource=()=>"source-"+(++sourceSeq);
 const snapshot=()=>({sequence,sourceSeq,records:clone([...records.values()])});
 function restore(state){window.OwnTextUI?.clear();records.clear();sequence=state?.sequence||0;sourceSeq=state?.sourceSeq||0;for(const r of state?.records||[])if(valid(r.field))records.set(r.id,clone(r))}
 function reset(){restore(null);catalog.clear();copied.clear()}
 function fragments(id){return clone(catalog.get(id)||[])}
 // Native full-field copy uses the same successful export baseline as the
 // button. Partial selection remains native, never a false whole-field copy.
 // Do not let a raw Cut bypass note ownership: until a structured editor can
 // select text and its notes together, cut is non-destructively blocked in
 // fields containing notes (placed or unresolved). Ordinary cut is unchanged.
 document.addEventListener("cut",event=>{
  const id=event.target?.id;if(valid(id)&&(list(id).length||quickProvisionalCopyBlocked(id)||PostOcclusion.pending()&&ClinicalExport.reason(id,{native:true})))event.preventDefault();
 });
 document.addEventListener("copy",event=>{
  const field=event.target,id=field?.id;if(!valid(id))return;
  if(quickProvisionalCopyBlocked(id)||PostOcclusion.pending()&&ClinicalExport.reason(id,{native:true})){event.preventDefault();return}
  const items=list(id),composed=copyValue(id);
  if(composed===null){event.preventDefault();return}
  if(field.selectionStart!==0||field.selectionEnd!==field.value.length)return;
  if(!event.clipboardData){if(items.length)event.preventDefault();return}
  try{event.clipboardData.setData("text/plain",composed)}catch(_){if(items.length)event.preventDefault();return}
  event.preventDefault();
  if(!event.isTrusted)return;
  // Invalidate earlier asynchronous button confirmations; the actual native
  // event supplied the complete clipboard value after them.
  nativeConfirmed(id,field,composed);
 });
 return {protocolEnd,publish,add,edit,place,remove,list,blocked,copyValue,parts,snapshot,restore,reset,fragments,newSource,canPlace:(id,at)=>!!anchorAt(id,at),copyEvidence,rememberCopy,used,nativeConfirmed};
})();
