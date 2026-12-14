import base64,lzma,json,hashlib,re
from pathlib import Path
from urllib.request import urlopen
B=Path('.github/kag-test-archive-stage')
H=lambda b:hashlib.sha256(b).hexdigest()
raw=b''.join(x.read_bytes() for x in sorted(B.glob('part*.b64')))
spec=json.loads(lzma.decompress(base64.b64decode(raw,validate=True)))
cache={}
for key,entry in spec['bases'].items():
 v=entry['v']
 assert key=='base:'+v and re.fullmatch(r'4\.\d{2}',v)
 local=Path('bases',v+'.html')
 if local.is_file(): data=local.read_bytes()
 else:
  url=f'https://github.com/djdzde/kag-protocol/releases/download/v{v}/KAG_v{v}.html'
  with urlopen(url,timeout=45) as f:data=f.read(4*1024*1024)
 assert H(data)==entry['sha'],f'Unexpected reference bytes: {key}'
 cache[key]=data
root=Path('test-builds')
assert not root.exists(),'Test archive already exists; stop rather than overwrite'
seen=set()
for e in spec['entries']:
 name=e['path']
 assert re.fullmatch(r'0[1-5]-[a-z-]+/KAG_[^/]+\.html',name) and name not in seen
 seen.add(name)
 src=cache[e['base']]
 b=b''.join(src[x[0]:x[1]] if isinstance(x,list) else base64.b64decode(x,validate=True) for x in e['ops'])
 assert H(b)==e['sha'],f'Unexpected artifact bytes: {name}'
 dest=root/name;dest.parent.mkdir(exist_ok=True,parents=True);dest.write_bytes(b)
 dest.with_suffix('.md').write_text(e['note'],encoding='utf-8')
 cache[name]=b
(root/'README.md').write_text(spec['readme'],encoding='utf-8')
(root/'SHA256SUMS').write_text(''.join(f"{e['sha']}  {e['path']}\n" for e in spec['entries']),encoding='utf-8')
print('Archived and verified',len(seen),'HTML files and individual Markdown notes')
