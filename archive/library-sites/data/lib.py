"""Shared helpers: polite fetch, search log, dedupe against the other agents' manifests."""
import csv, os, re, time, json, urllib.request, urllib.error, urllib.parse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ARCH = os.path.abspath(os.path.join(ROOT, ".."))
UA = "Mozilla/5.0 (compatible; salvage-rights-archive-research/1.0)"
FETCHES = 0
LAST = 0.0


def get(url, timeout=60, tries=4, binary=True):
    """One request at a time, 1.5 s apart, backoff on 429/5xx. Uses curl (system cert store). Returns (status, bytes)."""
    import subprocess
    global FETCHES, LAST
    for i in range(tries):
        wait = 1.5 - (time.time() - LAST)
        if wait > 0:
            time.sleep(wait)
        LAST = time.time()
        FETCHES += 1
        p = subprocess.run(["curl", "-s", "-L", "-m", str(timeout), "-A", UA, "-w", "\n%{http_code}", url],
                           capture_output=True)
        out = p.stdout
        i2 = out.rfind(b"\n")
        body, code = out[:i2], out[i2 + 1:]
        try:
            code = int(code)
        except ValueError:
            code = 0
        if code in (429, 503, 502, 504, 0):
            time.sleep(10 * (2 ** i))
            continue
        return code, body
    return 0, b""


def log_search(site, query, kind, count, note=""):
    p = os.path.join(ROOT, "data", "searches.csv")
    new = not os.path.exists(p)
    with open(p, "a", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        if new:
            w.writerow(["site", "query", "kind", "result_count", "note"])
        w.writerow([site, query, kind, count, note])


def norm(u):
    u = u.strip().lower()
    u = re.sub(r"^https?://", "", u)
    u = re.sub(r"^www\.", "", u)
    u = re.sub(r":80(?=/|$)", "", u)
    return u.rstrip("/")


def load_known():
    known = set()
    files = [
        ("geocities/data/combined-index.csv", "source_url"),
        ("geocities/data/manifest_pages.csv", "source_url"),
        ("dead-sites/data/manifest_pages.csv", "source_url"),
        ("dead-sites/data/sites.csv", "url"),
    ]
    for rel, col in files:
        p = os.path.join(ARCH, rel)
        with open(p, newline="", encoding="utf-8", errors="replace") as f:
            for row in csv.DictReader(f):
                v = row.get(col)
                if v:
                    known.add(norm(v))
    return known


def is_known(url, known):
    n = norm(url)
    if n in known:
        return True
    host = n.split("/")[0]
    if "geocities" in host or "textfiles.com" in host or host.endswith("homestead.com"):
        return True  # belongs to the other agent
    return False


MANIFEST_COLS = ["source_url", "capture_timestamp", "bytes", "local_path", "content_kind", "game", "custom_or_possibly_canon", "note"]


def add_manifest(source_url, capture, nbytes, local_path, kind, game, custom, note):
    p = os.path.join(ROOT, "data", "manifest_pages.csv")
    new = not os.path.exists(p)
    with open(p, "a", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        if new:
            w.writerow(MANIFEST_COLS)
        w.writerow([source_url, capture, nbytes, local_path, kind, game, custom, note])


def add_lead(url, site, why, priority="medium"):
    p = os.path.join(ROOT, "data", "leads.csv")
    new = not os.path.exists(p)
    with open(p, "a", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        if new:
            w.writerow(["url", "site", "why", "priority"])
        w.writerow([url, site, why, priority])


def save_bytes(site, name, data):
    d = os.path.join(ROOT, "pages", site)
    os.makedirs(d, exist_ok=True)
    p = os.path.join(d, name)
    with open(p, "wb") as f:
        f.write(data)
    return os.path.relpath(p, ROOT).replace("\\", "/")
