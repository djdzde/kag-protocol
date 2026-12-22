import hashlib
import json
import os
import re
import time
import sys
from pathlib import Path
NEW = os.environ["EXPECTED_NEW"]
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener, urlopen

DISK = "https://cloud-api.yandex.net/v1/disk/"
PUBLIC = "https://disk.yandex.ru/d/Hyz8fHXI3cCvpQ"
FOLDER = "disk:/Генератор протоколов"
ANCHOR = "KAG v4.30.html"
RELEASES = "https://api.github.com/repos/djdzde/kag-protocol/releases/"
LIMIT = 8 * 1024 * 1024

def stop(message):
    raise SystemExit(message)

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

private_open = build_opener(NoRedirect()).open

def request(url, label, *, token=None, data=None, missing_ok=False):
    headers = {"User-Agent": "KAG-release-mirror"}
    if token:
        headers["Authorization"] = "OAuth " + token
    if data is not None:
        headers["Content-Type"] = "application/octet-stream"
    req = Request(url, data=data, headers=headers,
                  method="PUT" if data is not None else "GET")
    try:
        with (private_open if token else urlopen)(req, timeout=25) as resp:
            payload = resp.read(LIMIT + 1)
    except HTTPError as exc:
        if missing_ok and exc.code == 404:
            return None
        stop(f"{label}: HTTP {exc.code}")
    except (OSError, URLError):
        stop(f"{label}: connection failed")
    if len(payload) > LIMIT:
        stop(f"{label}: response exceeded size limit")
    return payload

def obj(url, label, **kw):
    raw = request(url, label, **kw)
    if raw is None:
        return None
    try:
        value = json.loads(raw)
    except (ValueError, UnicodeError):
        stop(f"{label}: invalid response")
    if not isinstance(value, dict):
        stop(f"{label}: unexpected response")
    return value

def disk(endpoint, label, *, token=None, missing_ok=False, **query):
    return obj(DISK + endpoint + "?" + urlencode(query), label,
               token=token, missing_ok=missing_ok)

def public_file(name):
    return disk("public/resources", "Read public folder",
                missing_ok=True, public_key=PUBLIC, path="/" + name)

def same(item, digest):
    return (isinstance(item, dict) and item.get("type") == "file"
            and item.get("sha256") == digest)

def preflight():
    name = "KAG_v4.38.html"
    token = os.environ.get("YANDEX_DISK_TOKEN", "").strip()
    if not token:
        stop("GitHub secret YANDEX_DISK_TOKEN is missing.")
    anchored = (public_file(ANCHOR) or {}).get("sha256", "")
    linked = disk("resources", "Verify shared folder access", token=token,
                  path=FOLDER + "/" + ANCHOR)
    if not re.fullmatch(r"[a-f0-9]{64}", anchored) or not same(linked, anchored):
        stop("Authorized folder does not match public destination.")
    if public_file(name) is not None or disk("resources", "Check target", token=token,
                                             missing_ok=True, path=FOLDER + "/" + name) is not None:
        stop("A 4.38 filename already exists; no overwrite.")

def main():
    suffix = "tags/v4.38"
    release = (json.loads(Path(os.environ["RELEASE_JSON"]).read_text())
               if os.environ.get("RELEASE_JSON") else obj(RELEASES + suffix, "Read GitHub release"))
    tag = release.get("tag_name", "")
    if release.get("draft") or release.get("prerelease") or not re.fullmatch(r"v\d+\.\d+", tag):
        stop("GitHub release is not a stable KAG version")
    filename = "KAG_" + tag + ".html"
    assets = [a for a in release.get("assets", [])
              if a.get("name") == filename and a.get("state") == "uploaded"]
    if len(assets) != 1:
        stop("Expected exactly one stable HTML asset")
    asset = assets[0]
    digest = (asset.get("digest") or "").removeprefix("sha256:")
    if tag != "v4.38" or digest != NEW:
        stop("Unexpected release or digest; no upload.")
    expected_url = "https://github.com/djdzde/kag-protocol/releases/download/" + tag + "/" + filename
    if not re.fullmatch(r"[a-f0-9]{64}", digest) or asset.get("browser_download_url") != expected_url:
        stop("GitHub asset URL or digest is invalid")

    existing = public_file(filename)
    if existing is not None:
        if same(existing, digest):
            print(filename + " already matches GitHub on the public mirror.")
            return
        stop("A public file already uses this name with different content; no overwrite.")

    token = os.environ.get("YANDEX_DISK_TOKEN", "").strip()
    if not token:
        stop("GitHub secret YANDEX_DISK_TOKEN is missing.")
    anchor = public_file(ANCHOR)
    anchor_digest = (anchor or {}).get("sha256", "")
    if not re.fullmatch(r"[a-f0-9]{64}", anchor_digest):
        stop("Cannot identify the public destination using the reference HTML.")
    linked = disk("resources", "Verify shared folder access", token=token,
                  path=FOLDER + "/" + ANCHOR)
    if not same(linked, anchor_digest):
        stop("Authorized folder does not match the public destination; no upload.")

    payload = (Path(os.environ["RELEASE_HTML"]).read_bytes()
               if os.environ.get("RELEASE_HTML") else request(expected_url, "Download stable GitHub HTML"))
    if len(payload) != asset.get("size") or hashlib.sha256(payload).hexdigest() != digest:
        stop("Downloaded HTML does not match GitHub's release digest.")
    dest = FOLDER + "/" + filename
    present = disk("resources", "Check target filename", token=token,
                   missing_ok=True, path=dest)
    if present is not None:
        if not same(present, digest):
            stop("The target file already exists with different content; no overwrite.")
    else:
        upload = disk("resources/upload", "Request upload URL", token=token,
                      path=dest, overwrite="false")
        href = upload.get("href", "")
        parts = urlsplit(href)
        if (parts.scheme != "https" or parts.username or parts.password
            or not (parts.hostname or "").endswith((".yandex.net", ".yandex.ru", ".yandex.com"))
            or upload.get("method") != "PUT"):
            stop("Yandex returned an unexpected upload address")
        request(href, "Upload GitHub HTML", data=payload)

    for _ in range(12):
        published = public_file(filename)
        if published is not None:
            if same(published, digest):
                print(filename + " verified in the public folder; SHA-256 matches GitHub.")
                return
            stop("Public file exists but its contents do not match GitHub.")
        time.sleep(5)
    stop("Upload not yet verifiable through the public mirror.")

if __name__ == "__main__":
    preflight() if sys.argv[1:] == ["preflight"] else main()
