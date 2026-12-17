import json, sys, urllib.parse, os
sys.path.insert(0, os.path.dirname(__file__))
from lib import *

QUERIES = [
    "battletech", "mechwarrior", "btech", "battlemech", "\"custom mech\"",
    "\"technical readout\" fan", "\"inner sphere\" mech", "\"mech design\"",
    "\"house rules\" battletech", "\"classic battletech\"", "\"alpha strike\"",
    "\"a time of war\"", "battleforce", "aerotech", "\"clan invasion\"",
    "\"blk\" battletech", "\"mtf\" battlemech", "heavymetal pro", "megamek",
    "\"battletech\" newsletter", "\"battletech\" zine", "\"battletech\" fanzine",
    "\"rec.games.mecha\"", "\"fasa\" fan", "\"battlespace\" fasa",
    "\"mechwarrior\" rpg adventure", "\"battletech\" scenario campaign",
    "\"battletech\" custom unit", "\"btech\" design",
]
out = {}
for q in QUERIES:
    full = "(" + q + ")"
    url = ("https://archive.org/advancedsearch.php?q=" + urllib.parse.quote(full)
           + "&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=mediatype&fl%5B%5D=creator"
           + "&fl%5B%5D=date&fl%5B%5D=downloads&fl%5B%5D=item_size&rows=200&output=json")
    st, b = get(url)
    try:
        d = json.loads(b)["response"]
        n = d["numFound"]
        docs = d["docs"]
    except Exception:
        n, docs = -1, []
    log_search("archive.org", q, "advancedsearch (metadata+text fields)", n, "http %s, %d rows read" % (st, len(docs)))
    for x in docs:
        out.setdefault(x["identifier"], x)
    print(q, n, len(docs), flush=True)
json.dump(out, open(os.path.join(ROOT, "data", "ia_candidates.json"), "w"), indent=0)
print("unique", len(out), "fetches", FETCHES)
