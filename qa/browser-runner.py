#!/usr/bin/env python3
"""CI adapter for the existing KAG suites. Never regenerate golden files."""
import os, re, sys, json, subprocess, pathlib, hashlib, shutil
root=pathlib.Path.cwd()
report=pathlib.Path(os.environ["QA_REPORT"]).resolve()
report.mkdir(parents=True,exist_ok=True)
candidate=pathlib.Path(os.environ["KAG"]).resolve()
assert candidate.is_file()
html=candidate.read_bytes()
assert b"connect-src 'none'" in html and b"default-src 'none'" in html, "Refusing a build without offline CSP"
print("Candidate:", candidate, "SHA256:",hashlib.sha256(html).hexdigest(), flush=True)
suite=sys.argv[1]
# Some historic suites use a fixed filename. Copy exact bytes, never change the candidate.
fixed=pathlib.Path("/mnt/user-data/outputs/kag2.html")
assert fixed.read_bytes()==html, "Historic auditor path differs from candidate"
assert all((root/p).is_file() for p in ["dev/st0/ui_good.json","dev/st0/act_good.json","dev/ui/guard_base.json","dev/ui/guard_iss.json","dev/et/good.json","dev/m3/models.json.gz"])
env=dict(os.environ, KAG=str(candidate), NP="2", DUMP=str(report/"ui-audit.json"))
commands={
 "text": ("dev/st0",["node","run.js","check"], 2400),
 "ui": ("dev/ui",["node","guard.js","check"], 2400),
 "grammar": ("dev/gr",["python3","gaud.py","../et/good.json"], 120),
 "model": ("dev/m3",["node","all.js"], 1800),
 "lists": ("dev/et",["node","selclick.js"], 900),
 "stored-model": ("dev/m3",["node","fx.js"], 900),
 "wires": ("dev/m3",["node","wires.js"], 1200),
 "bif": ("dev/m3",["node","bif1.js"], 2700),
 "smoke": (".",["node","qa/browser-smoke.cjs"], 180),
}
cwd,cmd,timeout=commands[suite]
if suite=="text":
    # Capture actual documents, not only the names of mismatches. Edit only ephemeral checkout.
    p=root/"dev/st0/run.js"; source=p.read_text()
    marker="await b.close()})();"
    assert source.count(marker)==1
    extra="fs.writeFileSync(process.env.QA_REPORT+'/actual-texts.json',JSON.stringify({scenarios:RES.map((r,i)=>({name:r.name,out:r.S.t,err:r.err}))},null,2));"
    p.write_text(source.replace(marker,extra+marker))
log=report/(suite+".log")
try:
    with log.open("w") as f:
        proc=subprocess.run(cmd,cwd=root/cwd,env=env,stdout=f,stderr=subprocess.STDOUT,timeout=timeout)
except subprocess.TimeoutExpired:
    print(log.read_text(errors="replace")[-20000:])
    raise
out=log.read_text(errors="replace"); print(out)
bad=[]
if proc.returncode: bad.append("process exit "+str(proc.returncode))
# Legacy scripts sometimes report failures but return 0; enforce their output contracts.
expected={
"text":["тексты не совпали с эталоном","интерфейс не совпал с эталоном","«Отменить» вернуло не то состояние","действие и обратное действие не вернули исходное","сценарии действий не совпали с эталоном","ошибки выполнения шагов","ошибки страницы"],
"ui":["новые/изменённые элементы","новые замечания"],
"model":["ошибки шагов","ошибки модели","модель неповторяема","чтений страницы во время сборки текста","запасной путь (текст по странице)","записей в страницу во время сборки текста","ошибки страницы"],
"stored-model":["тексты не совпали","ошибки страницы"],
"wires":["расхождений","ошибки страницы"],
"bif":["расхождения на эталонах","расхождения после действий","ошибки страницы"],
}
for label in expected.get(suite,[]):
    m=re.findall(r"^— "+re.escape(label)+r":\s*(\d+)",out,re.M)
    if len(m)!=1 or int(m[0])!=0: bad.append(label+": "+str(m))
if suite=="text":
    m=re.search(r"Проверено сценариев: (\d+) \(эталонов текста (\d+), сценариев действий (\d+)\)",out)
    gold=json.loads((root/"dev/et/good.json").read_text())["scenarios"]
    if not m or int(m[2])!=len(gold) or int(m[3])<=0: bad.append("missing/incomplete text/action coverage")
    actual=report/"actual-texts.json"
    if actual.exists():
        p=subprocess.run(["python3",str(root/"dev/gr/gaud.py"),str(actual)],capture_output=True,text=True)
        (report/"actual-grammar.log").write_text(p.stdout+p.stderr)
        print(p.stdout,p.stderr)
        if p.returncode: bad.append("actual text grammar")
    else: bad.append("actual generated texts missing")
if suite=="ui" and not (report/"ui-audit.json").is_file(): bad.append("missing UI audit dump")
if suite=="lists" and ("✗" in out or "✓" not in out or not re.search(r"^ошибки страницы 0\b",out,re.M)): bad.append("list interaction failure or missing coverage")
if suite=="grammar" and not re.search(r"текстов [1-9]\d*, замечаний 0\b",out): bad.append("grammar output missing or errors")
for name,pat in {"model":r"Сценариев [1-9]\d*","stored-model":r"моделей [1-9]\d*","wires":r"сценариев со стентами [1-9]\d*","bif":r"Сценариев [1-9]\d*, с бифуркацией [1-9]\d*, действий [1-9]\d*","smoke":r"SMOKE PASS: 6/6"}.items():
    if suite==name and not re.search(pat,out): bad.append("missing coverage")
for n in ["wires","bif1"]:
    p=pathlib.Path("/tmp")/(n+".json")
    if p.exists(): shutil.copy(p,report/p.name)
print("QA RESULT",suite, "FAIL: "+ "; ".join(bad) if bad else "PASS")
sys.exit(bool(bad))
