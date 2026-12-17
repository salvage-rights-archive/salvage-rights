import json, sys, os, re
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cdx")
f = [x for x in os.listdir(d) if x.startswith(sys.argv[1])][0]
rows = json.load(open(os.path.join(d, f), encoding="utf-8"))
mt = sys.argv[2] if len(sys.argv) > 2 else "text/html"
for r in rows:
    if mt in r[2]:
        print(r[0], r[1], r[4])
