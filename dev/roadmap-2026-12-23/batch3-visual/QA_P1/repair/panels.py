from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import numpy as np
root=Path(__file__).parent
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
big=ImageFont.truetype(bold,28);small=ImageFont.truetype(font,19);heading=ImageFont.truetype(bold,20)
def crop_ref(inv):
 f=root.parent/('PM_DV_inverted_bold_culotte.png' if inv else 'PM_DV_normal_bold_culotte.png')
 im=Image.open(f).convert('RGB'); sc=im.width/1560; x,y=436,279
 return im.crop((round(x*sc),round(y*sc),round((x+190*1.7)*sc),round((y+78*1.7)*sc)))
def matched(im):
 im=im.convert('RGB')
 # All compared single-fork SVGs and the reference crop have the same
 # 190x78 viewBox. Determine its actual rendered uniform-fit box rather
 # than relying on anti-aliased pixel colors (small saved cards miss them).
 ratio=min(im.width/190,im.height/78)
 width,height=190*ratio,78*ratio
 left=(im.width-width)/2; top=(im.height-height)/2
 im=im.crop((round(left),round(top),round(left+width),round(top+height)))
 neww=370;newh=round(im.height*neww/im.width)
 return im.resize((neww,newh),Image.Resampling.LANCZOS)
def place(canvas,im,x,y,w,h):
 im=matched(im)
 if im.height>h:
  # More vertical data are retained rather than stretching one dimension.
  print('image height exceeds row',im.size)
 canvas.paste(im,(x+(w-im.width)//2,y+(h-im.height)//2))
for z in ('1','1.2','1.5'):
 for inv in (False,True):
  direction='inv' if inv else 'normal'
  tags=['pm-dv-T-'+direction+'-'+z+'-std','ov-vtk3-T-'+direction+'-'+z+'-std']
  surfaces=['selector','wizard','saved','edit']
  if not all((root/(t+'-'+su+'.png')).exists() for t in tags for su in surfaces):continue
  ref=crop_ref(inv); W,H=1320,940;out=Image.new('RGB',(W,H),'#eaf0f6');d=ImageDraw.Draw(out)
  d.text((24,16),f'TAP · {"Инвертированная" if inv else "Обычная"} · {round(float(z)*100)}%',font=big,fill='#17364d')
  d.text((24,54),'Одинаковая видимая ширина сосудов; только равномерное масштабирование.',font=small,fill='#587086')
  for i,t in enumerate(['Эталон ПМЖВ–ДВ','Реальная ПМЖВ–ДВ','Реальная ОВ–ВТК3']):
   d.text((166+i*380,91),t,font=heading,fill='#17364d')
  for j,su in enumerate(surfaces):
   y=126+j*195
   d.text((20,y+79),{'selector':'Селектор','wizard':'Мастер','saved':'Карточка','edit':'Редактор'}[su],font=heading,fill='#17364d')
   for i,im in enumerate([ref]+[Image.open(root/(t+'-'+su+'.png')) for t in tags]):
    x=158+i*380; d.rounded_rectangle((x,y,x+378,y+185),radius=10,fill='white',outline='#c5d5e4',width=2);place(out,im,x,y,378,185)
  out.save(root/f'matched-{direction}-{z}.png')
for f in ('pm-dv','ov-vtk3'):
 for direction in ('normal','inv'):
  tags=[f+'-T-'+direction+'-1.2-'+v+'-saved.png' for v in ('std','length','thirds')]
  if not all((root/t).exists() for t in tags):continue
  W,H=1190,265;out=Image.new('RGB',(W,H),'#eaf0f6');d=ImageDraw.Draw(out)
  d.text((16,8),f'TAP 120% · {f} · {direction} · визуальный шаблон при иных входах',font=heading,fill='#17364d')
  for i,(tag,title) in enumerate(zip(tags,['Исходные 3,0×28 / С','Размер 3,0×40 / С',('Конец П→С в дочерней ветви' if direction=='inv' else 'Треть С→П / исходный размер')])):
   x=16+i*386;d.text((x+8,40),title,font=small,fill='#17364d');d.rounded_rectangle((x,70,x+378,252),radius=10,fill='white',outline='#c5d5e4',width=2);place(out,Image.open(root/tag),x,70,378,182)
  out.save(root/f'variants-{f}-{direction}.png')
