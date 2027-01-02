import json,pathlib,sys,difflib,hashlib,collections
if len(sys.argv)!=4: raise SystemExit('usage: verify-repair-matrix.py baseline_dir candidate_dir html')
base,candidate,html=map(pathlib.Path,sys.argv[1:]);sha=hashlib.sha256(html.read_bytes()).hexdigest()
normal={
'Sтвол': 'Ствол ЛКА: стенотического поражения не выявлено.',
'pm':'Передняя межжелудочковая ветвь (ПМЖВ): стенотического поражения не выявлено.',
'dv':'Диагональная ветвь (ДВ): стенотического поражения не выявлено.',
'ov':'Огибающая ветвь (ОВ): стенотического поражения не выявлено.',
'vtk':'Ветвь тупого края (ВТК): стенотического поражения не выявлено.',
'pka':'ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ (ПКА): стенотического поражения не выявлено.',
'zbv':'Заднебоковая ветвь (ЗБВ): стенотического поражения не выявлено.',
'zmzhv':'Задняя межжелудочковая ветвь (ЗМЖВ): стенотического поражения не выявлено.'}
normal['tr']=normal.pop('Sтвол')
headings=['ЛЕВАЯ КОРОНАРНАЯ АРТЕРИЯ (ЛКА):','ЛЕВАЯ КОРОНАРНАЯ СИСТЕМА:']
expected_targets={'RCA-ZBV':{'pka','zbv'},'LCx-VTK':{'ov','vtk'},'LAD-DV':{'pm','dv'}}
records=[]
def compare(a,b,name,required=None):
 assert a.keys()==b.keys(),name
 assert {k:v for k,v in a.items() if k!='six'}=={k:v for k,v in b.items() if k!='six'},(name,'guard/model/event/control/hidden')
 assert len(a['six'])==len(b['six'])==6
 assert a['six'][1:]==b['six'][1:],(name,'non-KAG clinical field changed')
 old,new=a['six'][0],b['six'][0]
 d=list(difflib.ndiff(old.splitlines(),new.splitlines()));adds=[x[2:] for x in d if x.startswith('+ ')];rem=[x[2:] for x in d if x.startswith('- ')]
 assert not any(rem),(name,'old nonblank line changed or removed',rem)
 assert all(not x or x in normal.values() or x in headings for x in adds),(name,'unexpected inserted line',adds)
 assert all(new.count(line)==1 for line in normal.values() if line in adds),(name,'duplicate normal line')
 if required is not None:assert set(x for x in adds if x in normal.values())=={normal[k] for k in required},(name,'missing/extra normal vessels',adds,required)
 return {'name':name,'added':adds,'removed':rem,'full_old_KAG':old,'full_new_KAG':new,'other_five_exact':True,'actual_guard_event_control_exact':True}
for pair,targets in expected_targets.items():
 p=pair+'-matrix.json';a=json.load(open(base/p));b=json.load(open(candidate/p));assert len(a)==len(b)==160
 for i,(l,r) in enumerate(zip(a,b)):records.append(compare(l,r,f'{pair}:{i+1}',set(normal)-targets))
extra=[]
for p in sorted(base.glob('*-six.json')):
 q=candidate/p.name;assert q.exists(),q;extra.append(compare(json.load(open(p)),json.load(open(q)),p.name))
assert len(records)==480 and len(extra)==14
assert 'Total 14 verified scenario groups; 0 JS errors, 0 HTTP' in (candidate/'run.log').read_text()
report={'sha256':sha,'bytes':html.stat().st_size,'baseline_sha256':'410e7cba80b4d6af3649c42f785ccdbda1ec481dcfa61b2ca7e1d98c271b0005','matrix':480,'groups':14,'all_480_control_and_guard_exact':True,'complete_fields_exact':sum(5+(x['full_old_KAG']==x['full_new_KAG']) for x in records+extra),'complete_fields_changed_only_approved_normal_lines':sum(x['full_old_KAG']!=x['full_new_KAG'] for x in records+extra),'matrix_deltas':records,'group_deltas':extra}
(candidate/'exact-delta-manifest.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print({k:v for k,v in report.items() if k not in ('matrix_deltas','group_deltas')})
