from PIL import Image,ImageDraw
from pathlib import Path
import math,json,re,sys
p=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/kag-ui-integrated')
records=json.loads((p/'metrics.json').read_text())['records'];out=[]
for r in records:
 if r['kind']=='x':continue
 a=Image.open(p/(r['tag']+'.png')).convert('RGB');w,h=a.size
 fg=tuple(map(int,re.findall(r'\d+',r['foreground'])[:3]))
 if r['kind']=='mo':bg=a.getpixel((round(w*.31),round(h*.31)))
 else:bg=tuple(map(int,re.findall(r'\d+',r['background'])[:3]))
 v=[f-b for f,b in zip(fg,bg)];den=sum(c*c for c in v);assert den,r['tag']
 def alpha(x,y):
  delta=[a.getpixel((x,y))[i]-bg[i] for i in range(3)];t=sum(delta[i]*v[i] for i in range(3))/den
  return t if sum((delta[i]-t*v[i])**2 for i in range(3))<400 else 0
 if r['kind']=='mo':
  points=[(x,y) for y in range(h) for x in range(w) if abs(x+.5-w/2)<w*.33 and abs(y+.5-h/2)<h*.33 and alpha(x,y)>.30]
 else:
  points=[(x,y) for y in range(h) for x in range(w) if ((x+.5-w/2)/(w/2))**2+((y+.5-h/2)/(h/2))**2>.5 and alpha(x,y)>.22]
 assert points,r['tag']
 loX,hiX=min(x for x,y in points),max(x for x,y in points);loY,hiY=min(y for x,y in points),max(y for x,y in points)
 dx,dy=hiX-loX+1,hiY-loY+1
 cx,cy=abs((hiX+loX+1)/2-w/2),abs((hiY+loY+1)/2-h/2)
 if r['kind']=='plus' or r['expanded']=='false':assert abs(dx-dy)<=1,(r['tag'],dx,dy)
 if r['kind']=='mo':assert max(cx,cy)<=1,(r['tag'],cx,cy)
 else:assert abs(dx-dy)<=1,(r['tag'],dx,dy)
 out.append(dict(tag=r['tag'],kind=r['kind'],crop=[w,h],extent=[dx,dy],centerOffset=[cx,cy]))
(p/'pixels.json').write_text(json.dumps(out,indent=2));print('PASS raster',len(out),'max Details center offset',max(max(x['centerOffset']) for x in out if x['kind']=='mo'))
# Compact actual UI crops, nearest-neighbor enlargement only.
tags=list(dict.fromkeys(r['tag'].split('-mo-')[0].split('-wizard-')[0].split('-card-')[0] for r in records))
suffix=['mo-tr-plus','mo-tr-minus','mo-pm-plus','mo-pm-minus','mo-g_pm-plus','mo-g_pm-minus','mo-lm-sep-plus','mo-lm-sep-minus','wizard-pre-plus','wizard-kiss-plus','wizard-pre-x','wizard-kiss-x','card-pre-plus','card-kiss-plus','card-pre-x','card-kiss-x']
im=Image.new('RGB',(1400,55+100*len(tags)),'white');d=ImageDraw.Draw(im)
for j,s in enumerate(suffix):d.text((200+j*73,4),s.replace('wizard-','W ').replace('card-','C ').replace('mo-',''),fill='black')
for i,t in enumerate(tags):
 d.text((0,48+i*100),t,fill='black')
 for j,s in enumerate(suffix):
  f=p/(t+'-'+s+'.png')
  if not f.exists():continue
  a=Image.open(f).convert('RGB');a=a.resize((a.width*2,a.height*2),Image.Resampling.NEAREST); im.paste(a,(200+j*73,25+i*100))
im.save(p/'montage.png')
