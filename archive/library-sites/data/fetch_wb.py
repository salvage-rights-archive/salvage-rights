"""Fetch Wayback raw copies. usage: fetch_wb.py LISTFILE SITE ENCODING
LISTFILE lines (tab separated): original_url<TAB>capture<TAB>kind<TAB>game<TAB>custom<TAB>note"""
import sys, os, re, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

listfile, site, enc = sys.argv[1], sys.argv[2], sys.argv[3]
known = load_known()


def to_text(raw, enc):
    t = raw.decode(enc, errors="replace")
    t = re.sub(r"(?is)<(script|style).*?</\1>", " ", t)
    t = re.sub(r"(?i)<br\s*/?>|</p>|</tr>|</h\d>|</li>", "\n", t)
    t = re.sub(r"(?s)<[^>]+>", " ", t)
    t = html.unescape(t)
    t = re.sub(r"[ \t\r\f\v]+", " ", t)
    t = re.sub(r"\n\s*\n+", "\n\n", t)
    return t.strip()


n_ok = n_skip = 0
for line in open(listfile, encoding="utf-8"):
    if not line.strip():
        continue
    url, cap, kind, game, custom, note = line.rstrip("\n").split("\t")
    if is_known(url, known):
        n_skip += 1
        print("SKIP known", url)
        continue
    st, body = get("https://web.archive.org/web/%sid_/%s" % (cap, url), timeout=90)
    if st != 200 or not body:
        print("FAIL", st, url, flush=True)
        add_lead(url, "web.archive.org", "fetch failed (HTTP %s) at capture %s; retry later" % (st, cap), "medium")
        continue
    name = re.sub(r"[^A-Za-z0-9._-]+", "_", re.sub(r"^https?://", "", url))[-100:]
    if not re.search(r"\.(html?|txt|php|asp)$", name, re.I):
        name += ".html"
    rel = save_bytes(site, name, body)
    txt = "SOURCE URL: %s\nCAPTURE: %s\n\n%s\n" % (url, cap, to_text(body, enc))
    ed = os.path.join(ROOT, "extracted", "pages", site)
    os.makedirs(ed, exist_ok=True)
    with open(os.path.join(ed, name + ".txt"), "w", encoding="utf-8", newline="") as f:
        f.write(txt)
    add_manifest(url, cap, len(body), rel, kind, game, custom, note)
    n_ok += 1
    print("ok", len(body), url, flush=True)
print("saved", n_ok, "skipped", n_skip)
