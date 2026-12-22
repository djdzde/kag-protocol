"""Exact, hash-pinned source edits for the approved 4.38 wording and hover correction."""
import hashlib
from pathlib import Path
def sha(data):
    return hashlib.sha256(data).hexdigest()
CHANGES = {'src/js/kag/rows.js': {'old': '943e3c7830637e952f4ec904b2fe803c464a33fb58a6655148d668694e2bf8fd', 'new': 'bc072cc464177ba9a9a5e257963dec4854659192e67965f18266d8e568596276', 'replacements': [['Эффект струны', 'Нитевидный шунт', 2]]}, 'src/js/kag/read-text.js': {'old': 'a0245259dc3522d5032e4eb0e693862d6873242bb65547ab0263625a1146495e', 'new': '6573e083eb15ee58ab980887fcf1d3c2648ce93b4c73ccb8d65c9d387971c53a', 'replacements': [[' прослеживается на всём протяжении в виде нитевидного канала (эффект струны)', ' нитевидно сужен на всём протяжении', 1]]}, 'src/js/text/gen.js': {'old': '019a9fb5c2f1572b1e7ff05856456486d09a90cde2fb522a0397e32f3ad48d29', 'new': 'c078cf5d4a0d8fbe4462997089adddf5ac09e5ff4e0c80ced2cac1244569867a', 'replacements': [['if(string)morph.push(name+" прослеживается на всём протяжении в виде нитевидного канала (эффект струны).");', 'if(string)morph.push(cap(gNm(g.k,0,1))+" нитевидно сужен на всём протяжении.");', 1]]}, 'src/js/ui/undo-check.js': {'old': '1e09f8e5666ed12d62d9a6bfbbc329d45b4a5bc58f090f03baafc46e92b6f347', 'new': '1d0c2e304aed42c0275e75db849edab2a4da5c6d8a32d4725572b80e3cc173a0', 'replacements': [['эффект струны и окклюзия шунта отмечены одновременно', 'нитевидное сужение и окклюзия шунта отмечены одновременно', 1]]}, 'src/js/ui/help.js': {'old': 'a5e74e953b5644b8c6c64e4f3e0d8e380cb67a9dd8b092d3953552d87dc29255', 'new': '18763e81e7ad47799a0584419c10e63eab8dec502a667c9455edbe906e757289', 'replacements': [['Отдельно можно отметить эффект струны.', 'Отдельно можно отметить «Нитевидный шунт» — нитевидное сужение на всём протяжении.', 1]]}, 'src/css/main.css': {'old': 'd7eaf12c1bc44404fe817a521d4fa48823866fb9f1c3d2a75b4d171820b52bd8', 'new': '510c2b9b6a02122655268be43c9499082113e842330d899fa5f14ab9694e2a1c', 'replacements': [['.row:has(.fistula-card) .c.fistula-trigger{', '.row:not(:has(.fistula-card)) .c.fistula-trigger:hover{border-color:var(--mut)}.c.fistula-trigger:focus-visible{outline:2px solid var(--acc);outline-offset:2px}.row:has(.fistula-card) .c.fistula-trigger{', 1]]}}
for name, entry in CHANGES.items():
    p = Path(name)
    old = p.read_bytes()
    assert sha(old) == entry["old"], name
    s = old.decode("utf-8")
    for a,b,count in entry["replacements"]:
        assert s.count(a) == count and count > 0, name
        s = s.replace(a,b)
    new = s.encode("utf-8")
    assert sha(new) == entry["new"], name
    p.write_bytes(new)
