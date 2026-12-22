"""Replace only the exact old v4.38 file with the tested journal-only build."""
import hashlib
import os
import sys
import time
from pathlib import Path
from urllib.parse import urlsplit
from mirror import disk, public_file, same, stop, request, FOLDER, ANCHOR

OLD = "8233afa71763a9f0201ee58717bc4fb615584e40dceb6c448e8a49571c2ca9f6"
NEW = "9a54889a67fa33b047bd1f15ae14754cee66760c71c6bc418bd7be0cd3411201"
NAME = "KAG_v4.38.html"
def preflight():
    token = os.environ.get("YANDEX_DISK_TOKEN", "").strip()
    if not token:
        stop("Yandex authorization missing.")
    anchor = (public_file(ANCHOR) or {}).get("sha256", "")
    if len(anchor) != 64 or not same(disk("resources", "Verify folder", token=token, path=FOLDER+"/"+ANCHOR), anchor):
        stop("Unexpected destination.")
    if not same(public_file(NAME), OLD) or not same(disk("resources", "Check existing file", token=token, path=FOLDER+"/"+NAME), OLD):
        stop("Existing file does not match approved prior 4.38; no overwrite.")
    return token
if __name__ == "__main__":
    token = preflight()
    if sys.argv[1] == "preflight":
        print("Existing public and private 4.38 match the expected prior file.")
        sys.exit(0)
    payload = Path(sys.argv[1]).read_bytes()
    if hashlib.sha256(payload).hexdigest() != NEW:
        stop("Unexpected new file.")
    upl = disk("resources/upload", "Request replacement upload", token=token, path=FOLDER+"/"+NAME, overwrite="true")
    href = upl.get("href", "")
    u = urlsplit(href)
    if u.scheme != "https" or u.username or u.password or not (u.hostname or "").endswith((".yandex.net",".yandex.ru",".yandex.com")) or upl.get("method") != "PUT":
        stop("Unexpected upload address.")
    request(href,"Upload exact journal-only replacement",data=payload)
    for _ in range(20):
        if same(public_file(NAME), NEW):
            print("Public 4.38 matches exact new SHA-256.")
            sys.exit(0)
        time.sleep(2)
    stop("Public mirror verification timed out.")
