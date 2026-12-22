from pathlib import Path
import hashlib
p=Path('src/js/kag/read-text.js')
b=p.read_bytes()
assert hashlib.sha256(b).hexdigest()=='6573e083eb15ee58ab980887fcf1d3c2648ce93b4c73ccb8d65c9d387971c53a'
old=b'o.gdm&&!!o.gmp.trim()'
assert b.count(old)==2
b=b.replace(old,b'o.gdm')
assert hashlib.sha256(b).hexdigest()=='6d6affe76e033940eccb3b80fe452c7019e0fc10415dd950f4ceb230def35eb0'
p.write_bytes(b)
