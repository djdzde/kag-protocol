import json,pathlib,hashlib,zipfile
r=pathlib.Path('.').resolve();pin='7ee9dd14c9281e44a30e5df2b68d05254218361f93ae91090881ac777f73c676';base='410e7cba80b4d6af3649c42f785ccdbda1ec481dcfa61b2ca7e1d98c271b0005';sha=lambda p:hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()
def read(f):return json.loads((r/f).read_text())
assert sha(r/'KAG_v4.40_RPO-8_internal.html')==pin and (r/'KAG_v4.40_RPO-8_internal.html').stat().st_size==2549626
legacy=read('legacy116/VERIFIED-LEGACY116.json');assert legacy['legacy116Groups']==116 and legacy['exactCompleteFieldValues']==696 and legacy['baseSHA256']==base and legacy['candidateSHA256']==pin and legacy['allHiddenCountersZero'] and not any(legacy[k] for k in ('unexpectedDeltas','approvedDeltasObserved','js','http','matchedInheritedCounterDebt'))
# Verify raw ordinal coverage and exact six strings independently of summary.
ind=[]
for i,j in [(0,16),(16,40),(40,56),(56,76),(76,86),(86,96),(96,116)]:
 f=r/f'legacy116/shard-{i:02d}-{j:02d}/result.json';d=json.loads(f.read_text());assert d['candidate']['sha256']==pin and d['base']['sha256']==base and len(d['passed'])==j-i and d['issues']=={'js':[],'http':[]} and not d['failed'] and not d['deltas'];
 for x in d['passed']:
  ind.append(x['index']);assert x['old']['six']==x['now']['six'] and len(x['old']['six'])==6
  for k in ('old','now'):
   for c in ('counterBefore','counterAfter'):assert x[k][c]=={'GENFB':0,'ERRN':0,'ERRS':[]}
assert ind==list(range(116))
an=r/'anomaly-matrix';ma=an/'run-baseline';mb=an/'run-candidate';states=fields=0
for n in ('RCA-ZBV','LCx-VTK','LAD-DV'):
 x=(ma/(n+'-matrix.json')).read_bytes();y=(mb/(n+'-matrix.json')).read_bytes();assert x==y,n;d=json.loads(x);assert len(d)==160;states+=len(d);fields+=sum(len(v['six']) for v in d);assert all(v['hidden']=={'GENFB':0,'ERRN':0,'ERRS':[]} for v in d)
files=sorted(mb.glob('*-six.json'));assert len(files)==14
for f in files:
 x=(ma/f.name).read_bytes();y=f.read_bytes();assert x==y;d=json.loads(x);fields+=len(d['six']);assert d['hidden']=={'GENFB':0,'ERRN':0,'ERRS':[]}
assert(states,fields)==(480,2964)
# Actual official source-stage matrices separately from representative full-six comparator.
stages=[]
for name,expectS,expectG in [('bg',55,6),('coverage',87,7),('identity',17,3)]:
 d=read(f'16c-matrix/final/{name}/result.json');assert d['sha256']==pin and d['bytes']==2549626 and len(d['passed'])==expectG and not any(d[k] for k in ('failed','errors','http'));states_=0
 for f in (r/'16c-matrix/final'/name).glob('*.json'):
  if f.name=='result.json':continue
  q=json.loads(f.read_text());states_+=len(q.get('states',[]))
 assert states_==expectS,(name,states_);stages.append({'name':name,'states':states_,'groups':expectG,'resultSHA256':sha(r/f'16c-matrix/final/{name}/result.json')})
rep=r/'16c-matrix/representative';snaps=0
for name in ('bg','coverage','identity'):
 x=(rep/'540'/(name+'.six.jsonl')).read_bytes();y=(rep/'7ee9'/(name+'.six.jsonl')).read_bytes();assert x==y;snaps+=len(x.splitlines())
assert snaps==58
prior=read('RPO8-ETALON-EVIDENCE.json');assert prior['sha256']==pin and prior['etalonCount']==17 and [x['number'] for x in prior['records']]==list(range(1,18));branch=read('RPO8-BRANCHES-RESULT.json');assert branch['sha256']==pin and len(branch['passed'])==13 and branch['issues']=={'js':[],'http':[]} and not branch['failed'];special=read('special/result.json');assert special['sha256']==pin and len(special['passed'])==2 and special['issues']=={'js':[],'http':[]};
vis=read('visual/matrix/result.json');assert vis['sha']==pin and len(vis['passed'])==16 and not vis['failed'] and not any(vis['issues'].values());ids={f'{w}-{z}-{t}' for w in (1366,1920) for z in ('1','1.1','1.25','1.5') for t in ('light','dark')};assert {x['id'] for x in vis['passed']}==ids;assert all(not x['net'] for x in vis['passed']);supp=read('visual/supplemental.json');assert len(supp['passed'])==2 and not supp['failed'] and not any(supp['issues'].values());tr=0
for n in ('tour-light','tour-dark','tour-manual'):
 d=read(f'visual/{n}/result.json');assert d['sha256']==pin and len(d['passed'])==1 and not d['failed'];x=d['passed'][0];assert not x['err'] and not x['http'];tr+=x['checks'] if isinstance(x['checks'],int) else len(x['checks'])
assert tr==107,tr
for n in ('active-rpo-timi','active-rpo-de-explicit-order'):
 t=read(n+'/result.json');assert t['passed'] and t['sha256']==pin and t['issues']=={'js':[],'http':[]} and t['hidden']=={'GENFB':0,'ERRN':0,'ERRS':[]}
old=read('deferred-old-position/result.json');assert old['allSixBeforeIdentical'] and old['allSixAfterIdentical'];di=read('deferred-donor-inverse/result.json');assert di['results'][0]['baseline']['six']==di['results'][0]['candidate']['six'] and di['results'][1]['baseline']['snapshots']==di['results'][1]['candidate']['snapshots'];assert list(x['GENFB'] for x in di['results'][1]['baseline']['milestones'].values())==list(x['GENFB'] for x in di['results'][1]['candidate']['milestones'].values())==[0,0,0,8]
summary={'sha256':pin,'product':'1884f75d45ee083dba2bffaa2d5846952c0a10f7','bytes':2549626,'baseSHA256':base,'mandatory':{'legacy116':{'groups':116,'fields':696,'manifestSHA256':sha(r/'legacy116/VERIFIED-LEGACY116.json')},'anomalyTIMI':{'states':480,'groups':14,'fields':2964,'allRawObjectsByteEqual':True},'16C':{'states':159,'groups':16,'stagePins':stages,'representativeFullSnapshots':58,'representativeFields':348,'representativeJSONLByteEqual':True},'etalonMapping':{'count':17,'fromPriorExactNativeEvidence':True,'notRecounted':True,'manifestSHA256':sha(r/'RPO8-ETALON-EVIDENCE.json')}},'additional':{'branches':13,'special':2,'activeRpoTIMI':1,'activeRpoDE':1,'visualStates':16,'warningHelp':2,'actualTours':3,'tourMeasurements':107,'priorExactDirected41':41,'priorExactRetained187':187,'frozenNoRpo150':150,'grouping24':24,'neutral78':78,'deferredOldPosition':True,'deferredDonorInverse':True},'status':'core exact audit verified; final topology and historical item17 completion pending'}
(r/'RPO8-CORE-VERIFICATION.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n');print('PASS core exact',summary['mandatory'],summary['additional'])
