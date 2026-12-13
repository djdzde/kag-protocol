import json,subprocess,sys,importlib.util,os
spec=importlib.util.spec_from_file_location('audit','audit.py');A=importlib.util.module_from_spec(spec);spec.loader.exec_module(A)
def run(cands):
    json.dump([{'name':f'c{i}','fam':'x','steps':s} for i,s in enumerate(cands)],open('/tmp/dd_in.json','w'))
    subprocess.run(['node','run2.js','/tmp/dd_in.json','/tmp/dd_out.json'],capture_output=True)
    return json.load(open('/tmp/dd_out.json'))
def hit(r,rule):
    A.issues.clear(); A.audit_one(r); return any(i['rule'].startswith(rule) for i in A.issues)
def minimize(steps,rule):
    cur=steps
    while True:
        cands=[cur[:i]+cur[i+1:] for i in range(len(cur))]
        rs=run(cands); ok=[c for c,r in zip(cands,rs) if r.get('out') and hit(r,rule)]
        if not ok: return cur
        cur=ok[0]
if __name__=='__main__':
    scen={s['name']:s for s in json.load(open('scenarios2.json'))}
    name,rule=sys.argv[1],sys.argv[2]
    s=[v for n,v in scen.items() if n.startswith(name)][0]
    m=minimize(s['steps'],rule); print(json.dumps(m,ensure_ascii=False))
