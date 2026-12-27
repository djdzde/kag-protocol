const assert=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright');
const {open,group,shown,realCopy,errors}=require('../../batch4a/qa.cjs');
const file=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_batch6_P1_offline.html'),base=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_batch6_pill_offline.html');
const settle=p=>p.waitForTimeout(170),text=p=>p.evaluate(()=>$('#o2').value);
const count=p=>p.evaluate(()=>[window.bifPre2Count,STATC().filter(x=>x.startsWith('бифуркаций с двумя БК предилатации:')),STCOUNT().length]);
async function fail(p,e){const id=await e.getAttribute('data-seq');await e.locator('.dxin').click();await p.locator('[data-m=br]').click();await settle(p);return p.locator('.bent[data-seq="'+id+'"]')}
async function add(p,g){const s=g.locator('[data-bf-pick=main]');await s.locator('..').locator('button').click();await settle(p,500);const id=await s.inputValue();assert.ok(id);return p.locator('.ent[data-seq="'+id+'"]')}
function check(t,same,repeat=false){
 const initial=t.slice(0,t.indexOf('его повторное использование невозможно.'));
 assert.match(initial,same?/Двумя (?:баллонными катетерами \(БК\)|БК) 2,5 мм последовательно выполнена предилатация[^.]*давлением 14 атм/:/2,0 мм \(давлением 12 атм\.\) и БК 3,0 мм \(давлением 18 атм\.\) последовательно выполнена предилатация/);
 assert.equal((t.match(/последовательно выполнена предилатация/g)||[]).length,1);
 assert.equal((t.match(/выполнена повторная предилатация/g)||[]).length,repeat?1:0);
}
async function run(b,same,baseline=false){
 const p=await open(b,baseline?base:file);try{
 const g=await group(p,{k:'pm',side:'dv',tech:'prov',first:same?'25':'20',p1:same?'14':'12',second:same?['25','14']:['30','18']});
 await shown(p,g);const old=p.locator('.ent[data-bf-pick-role=main]').first(),failed=await fail(p,old);
 const t=await text(p);assert.equal(await realCopy(p),t);
 if(baseline){assert.equal((await count(p))[0],0);assert.doesNotMatch(t,/последовательно выполнена предилатация/);console.log('BASELINE RED',same,t.slice(t.indexOf('Баллонным'),t.indexOf('его повторное использование невозможно.')+40));return}
 check(t,same);assert.deepEqual(await count(p),[1,['бифуркаций с двумя БК предилатации: 1'],0]);assert.doesNotMatch(t,/имплантирован/);
 await failed.locator('.repeat-toggle').click();await settle(p);const on=await text(p);check(on,same,true);assert.equal(await realCopy(p),on);assert.equal((await count(p))[0],1);
 await failed.locator('.repeat-toggle').click();await settle(p);assert.equal(await text(p),t);
 const next=await add(p,g);await next.locator('.ez').fill('3020');await next.locator('.ez').press('Tab');await settle(p);
 const after=await text(p);check(after,same);assert.deepEqual(await count(p),[1,['бифуркаций с двумя БК предилатации: 1'],1]);assert.equal(await realCopy(p),after);
 const fail2=await fail(p,next);const twice=await text(p);check(twice,same);assert.equal((twice.match(/его повторное использование невозможно\./g)||[]).length,2);assert.equal((await count(p))[0],1);assert.equal(await realCopy(p),twice);
 await p.locator('#undo').click();await settle(p);assert.equal(await text(p),after);assert.equal((await count(p))[0],1);
 console.log('PASS',same?'identical':'different',t.match(/[^.]*последовательно выполнена предилатация[^.]*\./)?.[0]);
 }finally{await p.close()}
}
async function twoRoles(b){
 const p=await open(b,file);try{
 const g=await group(p,{k:'pm',side:'dv',tech:'T',first:'20',p1:'12',second:['30','18']});await shown(p,g);
 await fail(p,p.locator('.ent[data-bf-pick-role=main]').first());await fail(p,p.locator('.ent[data-bf-pick-role=side]').first());
 const t=await text(p);assert.match(t,/2,0 мм \(давлением 12 атм\.\) и БК 3,0 мм \(давлением 18 атм\.\)/);
 assert.equal((t.match(/последовательно выполнена предилатация/g)||[]).length,1);assert.equal((t.match(/его повторное использование невозможно\./g)||[]).length,2);
 assert.equal((await count(p))[0],1);assert.equal((await count(p))[2],0);assert.doesNotMatch(t,/имплантирован/);assert.equal(await realCopy(p),t);
 console.log('PASS both failed roles standalone: original prep once, two failed attempts, count 1');
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 for(const same of [false,true]){await run(b,same,true);await run(b,same)}
 await twoRoles(b);
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
