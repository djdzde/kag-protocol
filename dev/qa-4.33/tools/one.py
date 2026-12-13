import json,subprocess,sys
steps=json.loads(sys.argv[1])
json.dump([{'name':'x','fam':'x','steps':steps}],open('/tmp/one_in.json','w'))
subprocess.run(['node','run2.js','/tmp/one_in.json','/tmp/one_out.json'],capture_output=True)
r=json.load(open('/tmp/one_out.json'))[0]
print(r['err']);
for k in sys.argv[2:]: print('--',k);print(r['out'][k])
print(r['dom']['stents'],r['dom']['bifs'])
