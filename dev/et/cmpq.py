import json,re,sys
a=json.load(open('good.json'));b=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/et_new.json'))
n=0
for x,y in zip(a['scenarios'],b['scenarios']):
  for k in x['out']:
    if x['out'][k]!=y['out'].get(k):
      n+=1
      if n<=12:
        A=re.split(r'(?<=[.\n])\s*',x['out'][k]);B=re.split(r'(?<=[.\n])\s*',y['out'][k])
        print('==',x['name'],k);[print(' -',s[:300]) for s in A if s not in B];[print(' +',s[:300]) for s in B if s not in A]
print('расхождений:',n)
