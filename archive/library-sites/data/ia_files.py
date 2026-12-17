import json, sys, os
d = os.path.join(os.path.dirname(__file__), "meta")
for i in sys.argv[1:]:
    m = json.load(open(os.path.join(d, i + ".json")))
    print(i, [(x["name"], x.get("size")) for x in m.get("files", []) if x.get("source") == "original"][:8])
