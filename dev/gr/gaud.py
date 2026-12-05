# Грамматический аудитор: проверяет тексты всех эталонов (они же — текущие тексты генератора,
# раз проверка текстов прошла без расхождений) на ошибки согласования, числа и названий.
import json,re,sys
SRC=sys.argv[1] if len(sys.argv)>1 else '../et/good.json'
ANV={'pm':[("ПМЖВ","передняя межжелудочковая ветвь"),("ПМЖА","передняя межжелудочковая артерия"),("ПНА","передняя нисходящая артерия")],
'dv':[("ДВ","диагональная ветвь"),("ДА","диагональная артерия")],
'ima':[("ИМА","интермедиарная артерия"),("ИМВ","интермедиарная ветвь"),("ИВ","интермедиарная ветвь"),("ИА","интермедиарная артерия")],
'ov':[("ОВ","огибающая ветвь"),("ОА","огибающая артерия"),("ОКА","огибающая коронарная артерия")],
'vtk':[("ВТК","ветвь тупого края"),("АТК","артерия тупого края")],
'zm':[("ЗМЖВ","задняя межжелудочковая ветвь"),("ЗМЖА","задняя межжелудочковая артерия"),("ЗНА","задняя нисходящая артерия")],
'zb':[("ЗБВ","заднебоковая ветвь"),("ЗБА","заднебоковая артерия")]}
AB={a:(f,full) for f,L in ANV.items() for a,full in L}
ABRE='|'.join(sorted(AB,key=len,reverse=True))
def stem(w):return w[:4]
def num_ok(n,w):
    forms={'стент':('стент','стента','стентов'),'балл':('балл','балла','баллов')}
    for k,(f1,f2,f5) in forms.items():
        if w in (f1,f2,f5):
            a=n%100;b=a%10;need=f5 if 11<=a<=14 else f1 if b==1 else f2 if 2<=b<=4 else f5
            return w==need,need
    return True,w
out=[];d=json.load(open(SRC,encoding='utf-8'))
def add(sc,k,msg,ctx):out.append(f"{sc} [{k}] {msg}: «…{ctx.strip()}…»")
for s in d['scenarios']:
    nm=s['name']
    for k,v in s['out'].items():
        if not isinstance(v,str) or not v:continue
        # 1. род: строки описания артерий
        for line in v.split('\n'):
            m=re.match(r'^(Ствол ЛКА|[А-ЯЁ][а-яё -]+?(?: ОВ| ОА| ОКА)?(?:-\d)? \((?:'+ABRE+r')(?:-\d)?(?: [А-ЯЁ]+)?\)|ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ \(ПКА\)):(.*)',line)
            if not m:continue
            masc=m.group(1)=='Ствол ЛКА';body=m.group(2)
            # разбор по предложениям/частям «ДВ-1 – …»; шунты и сегменты стентов не трогаем
            for part in re.split(r'(?<=[.;])\s+',body):
                if re.search(r'стент|шунт|сегмент (?:стент|шунт)',part):continue
                for w in re.finditer(r'\b(стенозирован|окклюзирован|извит|сужен|изменен|расширен|эктазирован)(а?)\b',part):
                    if masc and w.group(2):add(nm,k,'ствол ЛКА — мужской род',part[:120])
                    if not masc and not w.group(2):add(nm,k,'артерия — женский род',line[:60]+' … '+part[:100])
        # 2. число
        for m in re.finditer(r'(?<![\d,.])(\d+)\s+(стент(?:а|ов)?|балл(?:а|ов)?)\b',v):
            ok,need=num_ok(int(m.group(1)),m.group(2))
            if not ok:add(nm,k,f'число: нужно «{m.group(1)} {need}»',v[max(0,m.start()-30):m.end()+10])
        # 3. расшифровка соответствует сокращению
        for m in re.finditer(r'([а-яё]+(?: [а-яё]+){0,3}?) \(('+ABRE+r')(?:-\d)?\)',v,re.I):
            a=m.group(2);f,full=AB[a];head=full.split()
            words=m.group(1).lower().split()
            noun='ветв' if 'ветвь' in full else 'артери'
            tail=' '.join(words)
            if 'межжелуд' in full and 'межжелуд' not in tail or 'нисход' in full and 'нисход' not in tail or (noun not in tail and not any(x in tail for x in ['первой','второй','третьей'])):
                if any(x in tail for x in ['ветв','артери','межжелуд','нисход','огибающ','диагонал','заднебок','интермед']):
                    add(nm,k,f'расшифровка не соответствует «{a}»',v[max(0,m.start()-10):m.end()])
        # 4. в одном тексте — разные варианты одного семейства
        seen={}
        for m in re.finditer(r'(?<![А-ЯЁа-яё])('+ABRE+r')(?![А-ЯЁа-яё])',v):
            f=AB[m.group(1)][0];seen.setdefault(f,set()).add(m.group(1))
        for f,S in seen.items():
            if len(S)>1:add(nm,k,'смешаны названия '+'/'.join(sorted(S)),'')
        # 5. орфография окончаний и пунктуация
        for m in re.finditer(r'[а-яё]*[жшчщ]ой\b',v):
            if m.group(0) not in ('чужой','большой','небольшой'):add(nm,k,'после ж/ш/ч/щ пишется -ей',m.group(0))
        for m in re.finditer(r' {2,}| ,| \.(?!\d)|\.\.(?!\.)|,,',v):
            add(nm,k,'пробел/пунктуация',v[max(0,m.start()-30):m.end()+20].replace('\n','⏎'))
print(f"Грамматический аудитор: текстов {sum(len(s['out']) for s in d['scenarios'])}, замечаний {len(out)}")
for x in out[:60]:print(' ·',x)
sys.exit(1 if out else 0)
