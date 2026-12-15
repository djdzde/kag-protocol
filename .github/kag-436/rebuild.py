import base64
import hashlib
import json
from pathlib import Path
import zlib

folder = Path(".github/kag-436")
html_path = Path("KAG.html")
result = html_path.read_bytes()
for name in ("final.b64",):
    spec = json.loads(zlib.decompress(base64.b64decode((folder / name).read_bytes())))
    source = result
    assert hashlib.sha256(source).hexdigest() == spec["old"], "Unexpected base HTML"
    result = b"".join(source[part[0]:part[1]] if isinstance(part, list)
                      else base64.b64decode(part) for part in spec["parts"])
    assert hashlib.sha256(result).hexdigest() == spec["new"], "HTML checksum mismatch"

manifest_bytes = base64.b64decode(spec["manifest"])
manifest = json.loads(manifest_bytes)
Path("src/manifest.json").write_bytes(manifest_bytes)
offset = 0
for part in manifest["parts"]:
    if isinstance(part, str):
        size = spec["lengths"][part]
        target = Path("src", part)
        value = result[offset:offset + size]
        if part == "changelog.txt":
            assert target.read_bytes() == value, "Journal bytes differ"
        elif not target.exists() or target.read_bytes() != value:
            target.write_bytes(value)
    else:
        literal = part["t"].encode()
        size = len(literal)
        assert result[offset:offset + size] == literal, "Manifest separator mismatch"
    offset += size
assert offset == len(result)
html_path.write_bytes(result)
Path("version.txt").write_text("4.36\n")
