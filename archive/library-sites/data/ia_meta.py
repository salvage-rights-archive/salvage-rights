import json, sys, os, re
sys.path.insert(0, os.path.dirname(__file__))
from lib import *

ids = sys.argv[1:]
if ids == ["yahoo"]:
    d = json.load(open(os.path.join(ROOT, "data", "ia_candidates.json")))
    ids = [k for k in d if k.startswith("yahoo-groups-")]
os.makedirs(os.path.join(ROOT, "data", "meta"), exist_ok=True)
for i in ids:
    st, b = get("https://archive.org/metadata/" + i)
    open(os.path.join(ROOT, "data", "meta", i + ".json"), "wb").write(b)
    try:
        m = json.loads(b)
    except Exception:
        print(i, "ERR", st); continue
    md = m.get("metadata", {})
    files = m.get("files", [])
    print(i, "|", str(md.get("title"))[:60], "|", str(md.get("subject"))[:80], "|", str(md.get("description"))[:150].replace("\n", " "), "|", len(files), "files", flush=True)
