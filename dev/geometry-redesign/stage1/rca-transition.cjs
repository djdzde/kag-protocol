/* Applied to the isolated Stage 1 test build only. */
function applyRcaTransition(html,helper){
 const eol=html.includes("\r\n")?"\r\n":"\n";
 const edits=[
  [
    "const BF_CRUSH_TEXT=",
    "@HELPER@\nconst BF_CRUSH_TEXT="
  ],
  [
    "[...sb.options].forEach(o=>{syncUiProp(o,\"hidden\",!vis(o.value));syncUiProp(o,\"textContent\",BNm(o.value))});if(sb.selectedOptions[0]&&sb.selectedOptions[0].hidden){const f=[...sb.options].find(o=>!o.hidden);if(f)sb.value=f.value}}",
    "if(en.closest(\".srow\").dataset.k===\"pka\"){syncRcaTransition(en,x,sb,st);for(const o of sb.options)syncUiProp(o,\"textContent\",BNm(o.value))}else{[...sb.options].forEach(o=>{syncUiProp(o,\"hidden\",!vis(o.value));syncUiProp(o,\"textContent\",BNm(o.value))});if(sb.selectedOptions[0]&&sb.selectedOptions[0].hidden){const f=[...sb.options].find(o=>!o.hidden);if(f)sb.value=f.value}}}"
  ],
  [
    "$$(\".ent\",s).concat($(\".ent\",s)?[]:$$(\".bent\",s).slice(0,1)).forEach((e,i)=>{const v=c=>",
    "$$(\".ent\",s).concat($(\".ent\",s)?[]:$$(\".bent\",s).slice(0,1)).forEach((e,i)=>{if(unresolvedRcaTransition(e))return;const v=c=>"
  ],
  [
    "const locS=e=>{{",
    "const locS=e=>{if(unresolvedRcaTransition(e))return\"Переход требует уточнения\";{"
  ],
  [
    "tg_=e.classList.contains(\"bap\")?\"\":bb_?",
    "tg_=e.classList.contains(\"bap\")||unresolvedRcaTransition(e)?\"\":bb_?"
  ],
  [
    "if(q(\".etx\")&&$(\".exb\",e))ks.add($(\".exb\",e).value)",
    "if(q(\".etx\")&&$(\".exb\",e)&&!unresolvedRcaTransition(e))ks.add($(\".exb\",e).value)"
  ],
  [
    "if(y&&y.checked&&$(\".exb\",e))t.push($(\".exb\",e).value);",
    "if(y&&y.checked&&$(\".exb\",e)&&!unresolvedRcaTransition(e))t.push($(\".exb\",e).value);"
  ],
  [
    "for(const id of [\"o1\",\"o3\",\"o2\"]){\n  const b=$(`[data-c=${id}]`),note=$(`#occ-copy-${id}`);\n  const blocked=!!msg&&!pci&&(id!==\"o2\"||combined);",
    "const pending=unresolvedRcaCards().length>0;\n for(const id of [\"o1\",\"o3\",\"o2\"]){\n  const b=$(`[data-c=${id}]`),note=$(`#occ-copy-${id}`);\n  const routeBlocked=pending&&(id===\"o2\"||id===\"o1\"&&combined);\n  const blocked=routeBlocked||!!msg&&!pci&&(id!==\"o2\"||combined);"
  ],
  [
    "syncUiProp(note,\"textContent\",blocked?msg:\"\");",
    "syncUiProp(note,\"textContent\",routeBlocked?RCA_TRANSITION_NOTICE:blocked?msg:\"\");"
  ],
  [
    "o5r=(o5.match(/ангиографии \\((.*?)\\), коллегиально/)||[])[1]||\"\";",
    "o5r=(o5.match(/ангиографии \\((.*?)\\), коллегиально/)||[])[1]||\"\";\nfor(const e of unresolvedRcaCards())add($(\".etx\",e),RCA_TRANSITION_NOTICE);"
  ]
];
 for(const [old,replacement] of edits){
  const key=old.replace(/\n/g,eol);
  if(html.split(key).length!==2)throw new Error("RCA transition hook is missing or ambiguous: "+old.slice(0,90));
  html=html.replace(key,()=>replacement.replace("@HELPER@",()=>helper.trimEnd()).replace(/\r?\n/g,eol));
 }
 return html;
}
module.exports=applyRcaTransition;
