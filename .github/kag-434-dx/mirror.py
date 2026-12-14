import hashlib
import json
import os
import re
import time
import sys
OLD = "3e4e62ae71962d440a33bcb50869709259595bc0a5f8a9dd6d9d13017c3993ae"
NEW = "fec599a49b8cc5d4a27c1977446b76b95b52e686ff1bfdbb049b66c906a14991"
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

def verified_locations(filename):
    token = os.environ.get("YANDEX_DISK_TOKEN", "").strip()
    if not token:
        stop("GitHub secret YANDEX_DISK_TOKEN is missing.")
    anchor_digest = (public_file(ANCHOR) or {}).get("sha256", "")
    linked = disk("resources", "Verify shared folder access", token=token,
                  path=FOLDER + "/" + ANCHOR)
    if not re.fullmatch(r"[a-f0-9]{64}", anchor_digest) or not same(linked, anchor_digest):
        stop("Authorized folder does not match the public destination.")
    dest = FOLDER + "/" + filename
    return token, dest

def preflight():
    filename = "KAG_v4.34.html"
    token, dest = verified_locations(filename)
    public = public_file(filename)
    private = disk("resources", "Check existing Yandex file", token=token, path=dest)
    if not same(public, OLD) or not same(private, OLD):
        stop("The current Yandex v4.34 is not the expected old build; no overwrite.")

def main():
    suffix = "tags/v4.34"
    release = obj(RELEASES + suffix, "Read GitHub release")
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
    expected_url = "https://github.com/djdzde/kag-protocol/releases/download/" + tag + "/" + filename
    if not re.fullmatch(r"[a-f0-9]{64}", digest) or asset.get("browser_download_url") != expected_url:
        stop("GitHub asset URL or digest is invalid")

    if tag != "v4.34" or digest != NEW:
        stop("Unexpected release or new asset digest.")
    token, dest = verified_locations(filename)
    existing = public_file(filename)
    present = disk("resources", "Check exact destination", token=token, path=dest)
    if same(existing, NEW) and same(present, NEW):
        print("The approved v4.34 hotfix is already mirrored.")
        return
    if not same(existing, OLD) or not same(present, OLD):
        stop("The existing v4.34 changed after preflight; no overwrite.")
    payload = request(expected_url, "Download the verified hotfix")
    if len(payload) != asset.get("size") or hashlib.sha256(payload).hexdigest() != NEW:
        stop("GitHub artifact bytes do not match the verified hotfix.")
    upload = disk("resources/upload", "Request exact replacement URL", token=token,
                  path=dest, overwrite="true")
    href = upload.get("href", "")
    parts = urlsplit(href)
    if (parts.scheme != "https" or parts.username or parts.password
            or not (parts.hostname or "").endswith((".yandex.net", ".yandex.ru", ".yandex.com"))
            or upload.get("method") != "PUT"):
        stop("Yandex returned an unexpected upload address")
    request(href, "Overwrite the approved v4.34 file only", data=payload)

    for _ in range(12):
        published = public_file(filename)
        if published is not None:
            if same(published, digest):
                print(filename + " verified in the public folder; SHA-256 matches GitHub.")
                return
            if not same(published, OLD):
                stop("Public file contents are unexpected.")
        time.sleep(5)
    stop("Upload not yet verifiable through the public mirror.")

if __name__ == "__main__":
    preflight() if sys.argv[1:] == ["preflight"] else main()
