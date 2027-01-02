import json,pathlib,hashlib,sys
p=pathlib.Path('.');h=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
sha='c95dda96fa199e21a3fa05425af1f9ead0e876d13bd9b50f105865e969fc5f5e';base='410e7cba80b4d6af3649c42f785ccdbda1ec481dcfa61b2ca7e1d98c271b0005';oracle=p/'baseline-540-116.json';assert h(oracle)=='79a991c07d45258eeef1df2cd24f35b82890cbe9583d9899bd6c8253ea63ec74'; assert h(p/'../KAG_v4.40_repair_after_rpo_OFFLINE_TEST.html')==sha
old=json.loads(oracle.read_text());assert len(old['rows'])==116 and old['baseSHA256']==base
seen=set();fields=0;deltas=[];raw={};bycase=[]
for lo,hi in [(0,30),(30,60),(60,90),(90,116)]:
 n=f'shard-{lo:02}-{hi:02}'; f=p/n/'result.json';d=json.loads(f.read_text()); assert d['lo']==lo and d['hi']==hi and d['candidate']=={'sha256':sha,'bytes':2431648}; assert d['base']=={'sha256':base,'bytes':2427980,'oracleSHA256':h(oracle)};assert d['fixtureNames']==[x['x'] for x in old['rows']];assert len(d['passed'])==hi-lo and not d['failed'] and d['issues']=={'js':[],'http':[]};
 for x in d['passed']:
  i=x['index']; assert lo<=i<hi and i not in seen;seen.add(i);assert x['old']==old['rows'][i]['old'] and x['x']==old['rows'][i]['x']; assert x['old']['vals']==x['now']['vals'] and x['old']['issues']==x['now']['issues']==[]
  for phase in ('counterBefore','counterAfter'):assert x['old'][phase]==x['now'][phase]=={'GENFB':0,'ERRN':0,'ERRS':[]}
  a,b=x['old']['six'],x['now']['six'];assert len(a)==len(b)==6
  for j,(v,w) in enumerate(zip(a,b),1):
   if v.encode('utf-8')==w.encode('utf-8'):fields+=1
   else:deltas.append({'index':i,'x':x['x'],'field':j,'old':v,'now':w})
  bycase.append({'index':i,'case':x['x'],'fields':6})
 assert [z for z in deltas if lo<=z['index']<hi]==d['deltas']
 raw[n]={'sha256':h(f),'bytes':f.stat().st_size,'count':hi-lo}
 assert (p/(n+'.log')).read_text().splitlines()[-1]==f'TOTAL {hi-lo} FAILED 0 DELTAS {len(d["deltas"])} JS 0 HTTP 0'
assert seen==set(range(116)); assert fields+len(deltas)==696
manifest={'baseSHA256':base,'baseBytes':2427980,'candidateSHA256':sha,'candidateBytes':2431648,'baselineOracleSHA256':h(oracle),'groups':len(seen),'exactCompleteFieldValues':fields,'totalCompleteFieldValues':696,'deltas':deltas,'allHiddenCountersZero':True,'js':0,'http':0,'rawSuites':raw,'cases':bycase,'harnessSHA256':h(p/'repair116.cjs')}; (p/'VERIFIED-REPAIR116.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n');print('PASS',len(seen),'groups',fields,'exact fields; differences',len(deltas),'hidden JS/HTTP zero'); assert not deltas
