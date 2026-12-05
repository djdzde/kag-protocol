# Этап 1: разбор kag2.html на модули (src/) + manifest.json; build.js собирает обратно.
import re,json,os,sys,shutil
SRC=sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/outputs/kag2.html'
OUT=sys.argv[2] if len(sys.argv)>2 else 'src'
s=open(SRC,encoding='utf-8').read()
if os.path.exists(OUT):shutil.rmtree(OUT)
parts=[];pos=0
def put(name,text):
    p=os.path.join(OUT,name);os.makedirs(os.path.dirname(p),exist_ok=True)
    open(p,'w',encoding='utf-8',newline='').write(text);parts.append(name)
def cut_lines(body,plan):
    L=body.split('\n');cuts=[a for a,_ in plan]+[len(L)]
    assert cuts[0]==0 and cuts==sorted(cuts),cuts
    for i,(a,name) in enumerate(plan):
        b=cuts[i+1];chunk='\n'.join(L[a:b])+('\n' if b<len(L) else '')
        put(name,chunk)
# разметка пронумерованных кусков
seq=[0]
GN={1:'html/head.html',4:'html/main.html',8:'html/version-panel.html'}
def glue(text):
    seq[0]+=1
    if len(text)<64:parts.append({'t':text});return
    put(GN.get(seq[0],f'html/part{seq[0]:02d}.html'),text)
# блоки
SCRIPTS={0:'js/core/errors.js',1:'js/core/compat.js',3:'js/ui/tabs.js',4:'js/ui/tips.js',5:'js/kag/artery-order.js',7:'js/stent/dissection.js',8:'js/core/counter.js',9:'js/core/etalons.js'}
MAIN=[(0,'js/core/data.js'),(35,'js/kag/rows.js'),(68,'js/stent/add-format.js'),(104,'js/kag/read-text.js'),(170,'js/stent/list.js'),(178,'js/text/recs.js'),(192,'js/kag/syntax.js'),(218,'js/text/gen.js'),(457,'js/text/consilium.js'),(488,'js/stent/ribbon.js'),(518,'js/events/events.js'),(580,'js/stent/move.js'),(612,'js/ui/sync.js'),(638,'js/bif/bif.js'),(687,'js/ui/undo-check.js'),(800,'js/kag/quick.js'),(829,'js/ui/upd.js'),(856,'js/ui/handlers.js')]
HELP=[(0,'js/ui/help.js'),(60,'js/core/changelog-update.js')]
# стили
m=re.search(r'<style>',s);e=s.find('</style>',m.end())
glue(s[pos:m.end()]);put('css/main.css',s[m.end():e]);pos=e
bi=0
for m in re.finditer(r'<script([^>]*)>',s):
    if m.start()<pos:continue
    e=s.find('</script>',m.end());body=s[m.end():e]
    glue(s[pos:m.end()])
    if 'chlog' in m.group(1):put('changelog.txt',body)
    else:
        if bi==2:cut_lines(body,MAIN)
        elif bi==6:cut_lines(body,HELP)
        else:put(SCRIPTS[bi],body)
        bi+=1
    pos=e
glue(s[pos:])
json.dump({'note':'Порядок частей = порядок в KAG.html. Сборка: node build.js','parts':parts},open(os.path.join(OUT,'manifest.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(len(parts),'частей')
