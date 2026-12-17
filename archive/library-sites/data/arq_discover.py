import json, sys, os, urllib.parse, re
sys.path.insert(0, os.path.dirname(__file__))
from lib import *

Q = ["battletech custom mech designs", "battletech fan designs mtf", "battletech house rules", "battletech record sheets fan made",
     "mechwarrior rpg fan adventure", "battletech campaign fan scenarios", "battletech newsletter club", "btech homebrew mech",
     "battletech heavymetal pro files", "battletech blk unit files", "battletech aerotech custom fighters", "battletech fan fiction mech designs",
     "classic battletech homebrew rules", "battletech tournament scenario pack", "mechwarrior 3rd edition fan"]
found = {}
for q in Q:
    st, b = get("https://arquivo.pt/textsearch?maxItems=100&q=" + urllib.parse.quote(q))
    try:
        d = json.loads(b); hits = d.get("response_items", []); n = d.get("estimated_nr_results", len(hits))
    except Exception:
        n, hits = -1, []
    log_search("arquivo.pt", q, "textsearch api (full text)", n, "http %s, %d items read" % (st, len(hits)))
    for h in hits:
        u = h.get("originalURL", "")
        found.setdefault(u, (h.get("title"), h.get("tstamp"), h.get("linkToArchive")))
    print(q, n, len(hits), flush=True)
json.dump(found, open(os.path.join(ROOT, "data", "arq_discover.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
pat = re.compile(r"battle ?tech|mech ?warrior|btech|battlemech|megamek|mechwarrior", re.I)
hosts = {}
for u, v in found.items():
    if pat.search(u + str(v[0])):
        hosts.setdefault(u.split("/")[2], []).append(u)
for h, us in sorted(hosts.items()):
    print(h, len(us), us[0])
