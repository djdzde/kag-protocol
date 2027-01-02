"""Verify already executed exact RPO-7 native evidence against the 17 RPO-8 etalons.
No test is counted twice; this is a traceability index, not a new browser run.
"""
import json,zipfile,hashlib,pathlib,re,sys
archive=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2]);pin='7ee9dd14c9281e44a30e5df2b68d05254218361f93ae91090881ac777f73c676';p='regressions/runs/'+pin+'/'
assert hashlib.sha256(archive.read_bytes()).hexdigest()=='d471175d90f39d672f476d0666570de98c20cee8a4d31b951c7b9515ebc803a4'
z=zipfile.ZipFile(archive);assert z.testzip() is None;inv=json.loads(z.read('archives/RPO7-final-archive-inventory.json'));assert inv['htmlSHA256']==pin and inv['htmlBytes']==2549626 and inv['directed']==41 and inv['retained']==187
inventory={x['name']:x for x in inv['entries']};records=[]
def entry(file):
 raw=z.read(file);a=inventory[file];assert hashlib.sha256(raw).hexdigest()==a['sha256'] and len(raw)==a['bytes'];return json.loads(raw),a['sha256']
def source(file,name=None):
 d,h=entry(file)
 if name is None:return d,{'path':file,'sha256':h}
 assert d['sha256']==pin and d['bytes']==2549626 and not d.get('failed') and not any(d.get('issues',{}).values()),file
 r=next(x for x in d['passed'] if x['name']==name);return r['detail'],{'path':file,'sha256':h,'case':name}
def expect(n,desc,refs,checks):
 assert all(checks), (n,desc,checks);records.append({'number':n,'requirement':desc,'status':'verified from exact previously executed native evidence','references':refs})
def seq(t,*parts):
 i=-1
 for s in parts:
  j=t.find(s,i+1)
  if j<0:return False
  i=j
 return True
D='qa/astra-p1c-prior33/result.json'
ref,meta=source(D,'empty-BG-panel-disclosure-no-effect-all-six');expect(1,'BG+, truly empty RPO: legacy unchanged',[meta],[len(ref['old'])==6])
var,meta=source(p+'legacy-bg/owner-exact-lad-variations.json');v={x['name']:x['text'] for x in var}
for n,k,s in [(2,'P-C one','На ангиограмме ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участком стеноза до 90%.'),(3,'P-C range','На ангиограмме ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участками стеноза до 75-90%.'),(4,'P-C + D','На ангиограмме ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участком стеноза до 90%, в дистальной трети – до 60%.'),(5,'three independent','На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%, в средней трети – до 75%, в дистальной трети – до 60%.')]:expect(n,k,[{**meta,'state':k,'actualExactSentence':s}],[v[k].count(s)==1,seq(v[k],'получен антеградный кровоток',s,'предилатац','имплантирован')])
ref,meta=source(p+'legacy-bg/TTG4-kept-and-distal-only.json');expect(6,'BG+ thrombus TTG4 retained',[meta],[ref['text'].count('(TTG 4)')==1,'получен антеградный кровоток' in ref['text']])
S=p+'source/result.json';r,m=source(S,'primary-TA-II-exact-and-copy');expect(7,'BG− single TA TIMI II actual auto source',[m],[seq(r['text'],'антеградный кровоток не получен','тромбаспирация','TIMI II. ПМЖВ в средней трети стенозирована до 85%.','имплантирован')])
r,m=source(S,'two-TAs-manual-point-and-stable-reorder');expect(8,'BG− two TA actual selected event remains stable on reorder',[m],[seq(r['text'],'TIMI II','TIMI III. ПМЖВ в средней трети стенозирована до 85%.'),seq(r['reordered'],'TIMI III. ПМЖВ в средней трети стенозирована до 85%.','TIMI II')])
r,m=source(S,'TA-grade-0');expect(9,'BG− TA TIMI 0 no phantom visualization',[m],['(TIMI 0)' in r['text'],'до 85%' not in r['text'],'За зону окклюзии проведён микрокатетер' not in r['text']])
DIL=p+'dilation-core/result.json';r,m=source(DIL,'ordinary-identical-BK1-BK2-after-1');expect(10,'RPO after BK1, split identical real applications',[m],[len(r['old'])==len(r['now'])==6,seq(r['now'][1],'предилатация','На ангиограмме ПМЖВ в дистальной трети стенозирована до 83%.','БК 2,0 мм выполнена предилатация')])
r,m=source(DIL,'ordinary-identical-BK1-BK2-after-2');expect(11,'RPO after BK2, both applications precede finding',[m],[seq(r['now'][1],'Двумя баллонными катетерами','последовательно выполнена предилатация','На ангиограмме ПМЖВ в дистальной трети стенозирована до 83%.')])
r,m=source(DIL,'single-ordinary-balloon-no-picker');t,n=source(p+'dilation-p1/result.json','P1-1-empty-localization-ov-cutting-BAP');expect(12,'Independent BAP actual source exact; no-stent cutting BAP separately verified',[m,n],[seq(r['now'][1],'антеградный кровоток не получен','выполнена баллонная ангиопластика средней трети ПМЖВ','На ангиограмме ПМЖВ в дистальной трети стенозирована до 83%.'),seq(t['explicit'][1],'антеградный кровоток не получен','Режущим баллонным катетером','выполнена баллонная ангиопластика проксимальной трети ОВ','На ангиограмме ОВ в дистальной трети'), 'имплантирован' not in t['explicit'][1]])
r,m=source(S,'micro-after-wire');expect(13,'Micro after wire before BG and next intervention',[m],[seq(r['text'],'проводник','За зону окклюзии проведён микрокатетер','На ангиограмме ПМЖВ в средней трети стенозирована до 85%.','антеградный кровоток не получен','предилатация')])
r,m=source(S,'micro-after-bg');t,n=source(S,'micro-after-zero-TA-linked-distal');expect(14,'Micro after BG− or TA0, no invented flow/TIMI',[m,n],[seq(r['text'],'антеградный кровоток не получен','За зону окклюзии проведён микрокатетер','На ангиограмме ПМЖВ в средней трети стенозирована до 85%.'),seq(t['text'],'(TIMI 0)','За зону окклюзии проведён микрокатетер','до 70-85%'),'TIMI I.' not in t['text'],'TIMI II.' not in t['text']])
M=p+'morphology-27/result.json';r,m=source(M,'old-stent-new-discovery-exact-Astra-4-11');t,n=source(M,'old-stent-known-and-new-disjoint-Astra-4-12');expect(15,'Actual known and newly seen old implant identities separate',[m,n],['На ангиограмме в средней трети ПМЖВ визуализируется установленный ранее стент с рестенозом до 80%.' in r['now'][1],'На ангиограмме в установленном ранее стенте в средней трети ПМЖВ выявлен рестеноз до 75%.' in t['only'][1],'В дистальной трети ПМЖВ визуализируется установленный ранее стент с рестенозом до 80%.' in t['both'][1]])
r,m=source(M,'BG+-diameter-tortuosity-contour-linked-range-and-multiple');t,n=source(M,'BG+-TTG4-aneurysm-ectasia-thrombus-combined-source');expect(16,'Observed tortuosity, mural thrombosis, ectasia and aneurysm only observed thirds',[m,n],['извит' in r['now'][1],'в средней трети эктазирована до 4 мм' in t['now'][1],'В средней трети ПМЖВ визуализируется пристеночный тромбоз' in t['now'][1],'в дистальной трети аневризматически расширена до 6 мм' in t['now'][1]])
r,m=source(D,'empty-BG-negative-source-only-ineligible-panel');hf='qa/astra-p1c-prior33/export-qa.cjs';raw=z.read(hf);ih=inventory[hf];assert hashlib.sha256(raw).hexdigest()==ih['sha256'];line=next(x for x in raw.decode().splitlines() if x.startswith("test('empty-BG-negative-source-only-ineligible-panel'"));expect(17,'No visualization and empty RPO: actual six-field assertion before subsequent changed occlusion site',[m,{'path':hf,'sha256':ih['sha256'],'assertion':'source chosen with no observation, six fields exactly unchanged; later actual D site changed intentionally'}],[len(r['old'])==len(r['after'])==6,"await source(s,'ta');a.deepEqual(await outputs(p),old)" in line, all(v['button']==v['native']=='' for v in r['r'].values())])
assert len(records)==17
out.write_text(json.dumps({'product':'1884f75d45ee083dba2bffaa2d5846952c0a10f7','sha256':pin,'bytes':2549626,'sourceQAArchiveSHA256':hashlib.sha256(archive.read_bytes()).hexdigest(),'sourceQAArchiveLibrary':'libfile_058910522d2c81919fc4cc19c02c203e','acceptedPriorDirected':41,'acceptedPriorRetained':187,'coverageOnlyNotNewTests':True,'etalonCount':17,'records':records},ensure_ascii=False,indent=2)+'\n');print('PASS 17/17 approved RPO-8 etalons mapped to exact native retained archive (not duplicate reruns)')
