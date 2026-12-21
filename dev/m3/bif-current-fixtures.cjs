// Test-only adapters from historical wizard steps to the current multi-step UI.
// The saved reference output is deliberately not changed.
function currentWizard(sc){
 if(!/^(253|255) /.test(sc.name))return sc;
 const inv=sc.name.startsWith('255 '),steps=sc.steps.slice(0,5).concat([
  ['c','#bfch [data-bfch-i="'+(inv?1:0)+'"]'],
  ['c','#bfch [data-bfch-t="'+(inv?'cul':'tt')+'"]'],
  ['c','#bfch .wiz-stent-line'],
  ...(inv?[['s','#bfch .wform [name=loc]','1'],['s','#bfch .wform [name=end]','0']]:[]),
  ['s','#bfch .wform [name=size]',inv?'3028':'3018'],['c','#bfch .wform button[type=submit]'],
  ['s','#bfch .wform [name=loc]',inv?'2':'o'],['s','#bfch .wform [name=size]',inv?'2023':'2515'],
  ['c','#bfch .wform button[type=submit]'],['c','#bfch .dil13 .create11']
 ]);
 return {...sc,steps};
}
module.exports={currentWizard};
