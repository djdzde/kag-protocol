#!/usr/bin/env python3
# Аудит собранных текстов. usage: audit.py out1.json [out2.json ...] > issues.json
import json, re, sys, collections

FILES = [a for a in sys.argv[1:] if a.endswith(".json")] if __name__ == "__main__" else []
res = []
for f in FILES:
    res += json.load(open(f))

NAMES = {'tr': 'ствол', 'pm': 'ПМЖВ', 'dv': 'ДВ', 'ima': 'ПВ', 'ov': 'ОВ', 'vtk': 'ВТК', 'pka': 'ПКА', 'zbv': 'ЗБВ', 'zmzhv': 'ЗМЖВ'}
TXT = {'o1': 'протокол КАГ', 'o3': 'заключение', 'o2': 'протокол операции', 'o4': 'диагноз/операция', 'o5': 'консилиум', 'o6': 'название операции'}
issues = []


def add(rule, sev, sc, tid, quote, note=''):
    issues.append({'rule': rule, 'sev': sev, 'scenario': sc['name'], 'fam': sc.get('fam'), 'text': tid, 'quote': quote[:300], 'note': note})


def ctx(t, m, w=60):
    a = max(0, m.start() - w); b = min(len(t), m.end() + w)
    return t[a:b].replace('\n', '⏎')


LINTS = [
    ('двойной пробел', 'низкая', re.compile(r'(?<=\S)  +(?=\S)')),
    ('пробел перед знаком препинания', 'средняя', re.compile(r'(?<=[А-Яа-яA-Za-z0-9%)»])\s+[,.;:](?!\d)(?=\s|$)')),
    ('нет пробела после знака', 'средняя', re.compile(r'[,;:][А-Яа-яЁёA-Za-z«(]|(?<=[а-яё])\.[А-ЯЁ]')),
    ('повтор знаков препинания', 'средняя', re.compile(r',,|\.\.(?!\.)|;;|::|,\.|;\.|\.,|:,|,:|:\.|\(\s*\)|\(\s|\s\)|«\s|\s»|,\s*;|;\s*,')),
    ('строчная буква после точки', 'средняя', re.compile(r'(?<![А-Яа-яёЁ])(?<!т)(?<!ст)(?<!г)(?<!ул)(?<!тыс)(?<!ЕД)(?<!мм)(?<!см)(?<!мл)(?<!л)(?<!ч)(?<!мин)(?<!атм)(?<!м)(?<!с)(?<!п)(?<!е)(?<!д)(?<!р)(?<!б)\.\s+[а-яё]')),
    ('повтор слова подряд', 'средняя', re.compile(r'\b([А-Яа-яЁёA-Za-z]{3,})\s+\1\b', re.I)),
    ('служебный мусор', 'высокая', re.compile(r'undefined|NaN|\bnull\b|\[object|\{\{|\}\}|%[sd]\b|\$\{|<br|&nbsp;|&amp;|&lt;|&gt;|\bfalse\b|\btrue\b')),
    ('десятичная точка вместо запятой', 'средняя', re.compile(r'(?<![\d.])\d+\.\d+(?![\d.])(?!\))')),
    ('пробел перед запятой в числе', 'средняя', re.compile(r'\d\s+,\d')),
    ('повтор единиц', 'средняя', re.compile(r'\b(мм|атм|тыс\.|ЕД|мл|%)\s+\1\b')),
    ('"х" вместо "×" в размере', 'низкая', re.compile(r'\d,\d\s[xх]\s\d')),
    ('0,0 / нулевой размер', 'высокая', re.compile(r'(?<![\d,])0,0\s*(мм|атм)|(?<![\d,])0\s*(мм|атм)\b|×\s*0\s*мм')),
    ('смесь латиницы и кириллицы в слове', 'средняя', re.compile(r'\b(?=[A-Za-z]*[А-Яа-яЁё])(?=[А-Яа-яЁё]*[A-Za-z])[A-Za-zА-Яа-яЁё]{3,}\b')),
    ('пробел в конце строки', 'низкая', re.compile(r'[ \t]+$', re.M)),
    ('пустое перечисление/висящий союз', 'высокая', re.compile(r'(?:\bи|\bили|\bс|\bв|\bна|\bот|\bдо|\bпо|\bза|\bк)\s*[.,;:]\s|(?:,\s*и\s*\.)|(?:\bи\s*$)', re.M)),
    ('"в в"/"на на" предлог дважды', 'средняя', re.compile(r'\b(в|на|с|от|до|по|за|к|из)\s+\1\b', re.I)),
]

# слова из 3+ букв, которые легитимно могут повторяться
REPEAT_OK = {'мм', 'атм', 'ЛКА', 'ПКА', 'ДВ', 'ОВ', 'ВТК'}


def sentences(t):
    return [s.strip() for s in re.split(r'(?<=[.!?])\s+|\n+', t) if s.strip()]


def plural_stents(n):
    n10, n100 = n % 10, n % 100
    if n100 in range(11, 15): return 'стентов'
    if n10 == 1: return 'стент'
    if n10 in (2, 3, 4): return 'стента'
    return 'стентов'


def seq_check(sc, o):
    """порядок этапов в протоколе операции"""
    t = o.get('o2', '')
    if not t: return
    ss = sentences(t)
    kinds = []
    for s in ss:
        k = None
        if re.search(r'Через ранее установленный интродьюсер|Через интродьюсер', s): k = 'access'
        elif re.search(r'\bимплантирован\b', s): k = 'stent'
        elif re.search(r'тромбаспирац|аспирац', s, re.I): k = 'ta'
        elif re.search(r'предилатац', s): k = 'pre'
        elif re.search(r'постдилатац|ПОТ\b|киссинг|«рекроссинг»|дилатация ячейки', s): k = 'post'
        elif re.search(r'контрольной ангиограмме', s): k = 'ctrl'
        elif re.search(r'Процедура завершена', s): k = 'end'
        elif re.search(r'Интродьюсер(?:ы)? удален', s): k = 'sheath'
        elif re.search(r'РЕКОМЕНДОВАНО', s): k = 'rec'
        elif re.search(r'Суммарная гепаринизация', s): k = 'hep'
        kinds.append(k)
    idx = lambda k: [i for i, x in enumerate(kinds) if x == k]
    st = idx('stent'); ctrl = idx('ctrl'); end = idx('end')
    ART = r'(ствол\w* ЛКА|ПМЖВ|ДВ(?:-\d)?|ОВ|ВТК(?:-\d)?|ПКА|ЗБВ(?:-\d)?|ЗМЖВ|ПВ)'
    for ci in ctrl:
        m = re.search(r'бассейне ([^T]*?) TIMI', ss[ci])
        basin = set(re.findall(ART, m.group(1))) if m else set()
        if 'ЛКА' in (m.group(1) if m else ''): basin |= {'ПМЖВ', 'ДВ', 'ОВ', 'ВТК'}
        for si in st:
            if si > ci:
                later = set(re.findall(ART, ss[si].split('имплантирован')[-1]))
                if later & basin:
                    add('Контрольная ангиограмма по бассейну стоит раньше стента в этом же бассейне', 'высокая', sc, 'o2', ss[ci][:140] + ' ⟶ позже: ' + ss[si][:140]); break
    if st and end and end[0] < st[-1]:
        add('«Процедура завершена» раньше последнего стента', 'высокая', sc, 'o2', ss[end[0]])
    if ctrl and end and end[0] < ctrl[0]:
        add('«Процедура завершена» раньше контрольной ангиограммы', 'высокая', sc, 'o2', ss[end[0]])
    # пост-манипуляции после последнего стента, но до контроля
    for need in ('end', 'sheath', 'ctrl'):
        if st and not idx(need):
            add(f'В протоколе операции нет этапа «{need}»', 'высокая', sc, 'o2', t[-200:])
    # ординалы
    ords = ['Первый', 'Второй', 'Третий', 'Четвертый', 'Пятый', 'Шестой', 'Седьмой', 'Восьмой', 'Девятый', 'Десятый']
    found = []
    for s in ss:
        m = re.match(r'(' + '|'.join(ords) + r')\b', s)
        if m and re.search(r'\bимплантирован\b', s): found.append(ords.index(m.group(1)))
    if found and found != list(range(len(found))):
        add('Порядковые числительные стентов идут не подряд', 'высокая', sc, 'o2', ', '.join(ords[i] for i in found))
    n_imp = len(st)
    if n_imp > 1 and len(found) != n_imp:
        # допустимо если нет числительных только когда один стент
        add('У стентов нет порядковых числительных (стентов несколько)', 'средняя', sc, 'o2', f'имплантаций {n_imp}, числительных {len(found)}')
    if n_imp == 1 and found:
        add('Числительное «Первый» при единственном стенте', 'средняя', sc, 'o2', ss[st[0]][:160])


def norm_size(z):
    z = str(z).strip()
    if re.fullmatch(r'\d{4}', z): return f'{z[0]},{z[1]} × {z[2:]}'
    if re.fullmatch(r'\d,\d × \d+', z): return z
    return None


BTL = {'prov': 'провизорн', 'tt': 'T-стентирование', 'rtt': 'обр. T-стентирование', 'T': 'TAP-стентирование', 'rT': 'обр. TAP-стентирование', 'crush': 'crush', 'dk': 'DK-crush', 'cul': 'culotte'}


def cross(sc, o):
    steps = sc['steps']; dom = sc.get('dom') or {}
    o1, o2, o3, o4, o5, o6 = (o.get(k, '') for k in ('o1', 'o2', 'o3', 'o4', 'o5', 'o6'))
    stents = dom.get('stents', [])
    cards = [x for x in stents if not x['bap']]
    n_cards = len(cards)
    n_pd = sum(1 for x in steps if x[0] == 'pd')
    n_imp = len(re.findall(r'\bимплантирован\b', o2))
    if dom and n_pd and n_cards < n_pd and not any(x[0] in ('bap', 'brk') for x in steps):
        add('Нажатие «+ стент» не создало карточку стента', 'средняя', sc, 'ui', f'нажато {n_pd}, карточек {n_cards}', 'проверить, есть ли сообщение пользователю')
    if dom and o2 and n_imp != n_cards:
        add('Число имплантаций в протоколе ≠ числу карточек стентов на странице', 'высокая', sc, 'o2', f'карточек {n_cards}, в тексте {n_imp}')
    m = re.search(r'\((\d+) (стент(?:а|ов)?)\)', o6)
    if m:
        n = int(m.group(1))
        if m.group(2) != plural_stents(n): add('Неверное склонение «стент» в названии операции', 'высокая', sc, 'o6', m.group(0))
        if n != n_imp: add('Число стентов в названии операции ≠ числу имплантаций в протоколе', 'высокая', sc, 'o6', f'{m.group(0)} / имплантаций {n_imp}')
    # размеры по карточкам
    for x in cards:
        z = norm_size(x['size'])
        if z:
            if z not in o2: add('Размер стента из карточки отсутствует в протоколе операции', 'высокая', sc, 'o2', f"{x['k']}: {z}")
            if z not in o4: add('Размер стента из карточки отсутствует в «диагноз/операция» (o4)', 'средняя', sc, 'o4', f"{x['k']}: {z}")
    blanks_expected = sum(1 for x in cards if not norm_size(x['size']))
    if blanks_expected and '___' not in o2:
        add('Размер стента не введён, но в протоколе нет заметного пропуска «___»', 'высокая', sc, 'o2', f'карточек без размера: {blanks_expected}')
    # давления
    for imp in re.finditer(r'[^.]*\bимплантирован\b[^.]*\.', o2):
        if not re.search(r'давлением', imp.group(0)):
            add('У стента не указано давление имплантации', 'низкая', sc, 'o2', imp.group(0)[:200])
    # проценты стенозов
    for x in steps:
        if x[0] == 'v' and x[1] in NAMES and x[3]:
            pct = x[3] + '%'
            if pct not in o1: add('Введённый процент стеноза отсутствует в протоколе КАГ', 'средняя', sc, 'o1', f'{x[1]} сегмент {x[2]}: {pct}', 'возможна легитимная причина: окклюзия/скрытая ветвь')
    # техники бифуркации — по состоянию страницы
    for bf in dom.get('bifs', []):
        t = bf['bt']; lab = BTL.get(t)
        if not lab or t == 'prov' or bf.get('prv'): continue
        low = (o2 + o4 + o6).lower()
        if lab.lower() not in low:
            add('Выбранная техника бифуркации не названа в тексте', 'высокая', sc, 'o2', f"{bf['src']}: {bf['bm']} / боковая {bf['bs2']} — техника {t} ({lab})")


def audit_one(sc):
        o = sc.get('out') or {}
        if sc.get('err'):
            add('Краш/ошибка выполнения', 'критическая' if 'КРАШ' in str(sc['err']) or 'ПАДЕНИЕ' in str(sc['err']) else 'служебная', sc, 'page', str(sc['err'])[:250]); return
        if sc.get('hidden'):
            add('Скрытая ошибка страницы (ERRS)', 'высокая', sc, 'page', '; '.join(sc.get('hiddenMsgs') or [])[:250])
        if sc.get('pageErr'):
            add('Необработанная ошибка в консоли', 'высокая', sc, 'page', '; '.join(sc['pageErr'])[:250])
        for tid in ('o1', 'o3', 'o2', 'o4', 'o5', 'o6'):
            t = o.get(tid, '')
            if not t.strip():
                if tid in ('o1', 'o3') or (any(s[0] == 'on' and s[1] == 'stent' for s in sc['steps']) and any(s[0] == 'pd' for s in sc['steps'])):
                    add('Пустой текст', 'высокая', sc, tid, '(пусто)')
                continue
            for rule, sev, rx in LINTS:
                for m in rx.finditer(t):
                    if rule == 'повтор слова подряд' and m.group(1) in REPEAT_OK: continue
                    if rule == 'смесь латиницы и кириллицы в слове' and re.fullmatch(r'(?:[Тт]ИМ|TIMI|NC|R-olimus)', m.group(0)): continue
                    add(rule, sev, sc, tid, ctx(t, m))
            if t.count('«') != t.count('»'): add('Непарные кавычки «»', 'средняя', sc, tid, t[:120])
            if t.count('(') != t.count(')'): add('Непарные скобки', 'средняя', sc, tid, ctx(t, re.search(r'[()]', t)))
            ss = sentences(t)
            c = collections.Counter(ss)
            for s, n in c.items():
                if n > 1 and len(s) > 25: add('Предложение повторяется дословно', 'средняя', sc, tid, s[:200], f'{n} раза')
            blanks = t.count('___')
            if blanks: add('Незаполненное место «___» в тексте', 'информация', sc, tid, ctx(t, re.search(r'___', t)))
        if o.get('o2'): seq_check(sc, o)
        cross(sc, o)


if __name__=='__main__':
    for sc in res: audit_one(sc)
    json.dump(issues, sys.stdout, ensure_ascii=False)
