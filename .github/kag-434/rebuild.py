import base64
import hashlib
import json
from pathlib import Path
import zlib

folder = Path(".github/kag-434")
html_path = Path("KAG.html")
result = html_path.read_bytes()
for name in ("chunks.b64", "final.b64"):
    spec = json.loads(zlib.decompress(base64.b64decode((folder / name).read_bytes())))
    source = result
    assert hashlib.sha256(source).hexdigest() == spec["old"], "Unexpected base HTML"
    result = b"".join(source[part[0]:part[1]] if isinstance(part, list)
                      else base64.b64decode(part) for part in spec["parts"])
    assert hashlib.sha256(result).hexdigest() == spec["new"], "HTML checksum mismatch"

manifest = json.loads(Path("src/manifest.json").read_text())
offset = 0
for part in manifest["parts"]:
    if isinstance(part, str):
        size = spec["lengths"][part]
        Path("src", part).write_bytes(result[offset:offset + size])
    else:
        literal = part["t"].encode()
        size = len(literal)
        assert result[offset:offset + size] == literal, "Manifest separator mismatch"
    offset += size
assert offset == len(result)
html_path.write_bytes(result)
Path("version.txt").write_text("4.34\n")
