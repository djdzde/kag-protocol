from pathlib import Path
import hashlib
p=Path('src/js/stent/move.js')
b=p.read_bytes()
assert hashlib.sha256(b).hexdigest()=='b1ca27ecbf20de6808545da4d9e3df5585662db8b36663a3d16e2d1c4ca10a86'
old='P("доступ: "+({r:/локтев/.test(ac[0]||"")?"локтевой":"лучевой",b:"плечевой",f:"бедренный"})[ac[2]]);'.encode()
new='P("доступ: "+({r:/локтев/.test(ac[0]||"")?"локтевой":"лучевой",b:"плечевой",f:"бедренный"})[ac[2]]);\nif(ac[2]==="r"&&/лучевая/.test(ac[0]||""))P("доступ: лучевой ("+(/табакерки/.test(ac[0])?"табакерка":"обычный")+")");'.encode()
assert b.count(old)==1
b=b.replace(old,new)
assert hashlib.sha256(b).hexdigest()=='e2c02492cfe23dbdb48e5d3ca427a4af547cf5fad5317ad08e104af5ebd8feb6'
p.write_bytes(b)
