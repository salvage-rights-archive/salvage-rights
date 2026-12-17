import json, sys, os, urllib.parse
sys.path.insert(0, os.path.dirname(__file__))
from lib import *

res = {"zenodo": {}, "commons": {}, "arquivo": {}, "osf": {}, "loc": {}}
Q = ["battletech", "mechwarrior", "btech", "battlemech", "custom mech", "inner sphere", "technical readout", "house rules battletech", "megamek"]

for q in Q:
    st, b = get("https://zenodo.org/api/records?size=25&q=" + urllib.parse.quote(q))
    try:
        d = json.loads(b); n = d["hits"]["total"]; hits = d["hits"]["hits"]
    except Exception:
        n, hits = -1, []
    log_search("zenodo", q, "api records", n, "http %s" % st)
    for h in hits:
        res["zenodo"][h["id"]] = (h["metadata"].get("title"), h["metadata"].get("resource_type", {}).get("title"), h["links"].get("self_html"))
    print("zenodo", q, n, flush=True)

for q in Q:
    for ns, label in (("6", "files"), ("0", "pages")):
        st, b = get("https://commons.wikimedia.org/w/api.php?action=query&list=search&format=json&srlimit=50&srnamespace=%s&srsearch=%s" % (ns, urllib.parse.quote(q)))
        try:
            d = json.loads(b); n = d["query"]["searchinfo"]["totalhits"]; hits = d["query"]["search"]
        except Exception:
            n, hits = -1, []
        log_search("commons.wikimedia.org", q, "api search ns=%s (%s)" % (ns, label), n, "http %s" % st)
        for h in hits:
            res["commons"][h["title"]] = h.get("snippet", "")[:100]
        print("commons", q, label, n, flush=True)

for q in Q:
    st, b = get("https://arquivo.pt/textsearch?maxItems=50&q=" + urllib.parse.quote(q))
    try:
        d = json.loads(b); hits = d.get("response_items", []); n = d.get("estimated_nr_results", len(hits))
    except Exception:
        n, hits = -1, []
    log_search("arquivo.pt", q, "textsearch api (full text)", n, "http %s, %d items read" % (st, len(hits)))
    for h in hits:
        res["arquivo"][h.get("linkToArchive", h.get("originalURL"))] = (h.get("title"), h.get("tstamp"), h.get("originalURL"))
    print("arquivo", q, n, len(hits), flush=True)

for q in []:
    st, b = get("https://api.osf.io/v2/nodes/?filter[title][icontains]=" + urllib.parse.quote(q))
    try:
        d = json.loads(b); n = d["links"]["meta"]["total"]; hits = d["data"]
    except Exception:
        n, hits = -1, []
    log_search("osf.io", q, "api nodes title", n, "http %s" % st)
    for h in hits:
        res["osf"][h["id"]] = h["attributes"]["title"]
    print("osf", q, n, flush=True)

json.dump(res, open(os.path.join(ROOT, "data", "other_candidates.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
