import json, glob, os, sys, collections, re
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cdx")
for f in sorted(glob.glob(d + "/*.json")):
    rows = json.load(open(f, encoding="utf-8"))
    hosts = collections.Counter("/".join(r[0].split("/")[2:4]) for r in rows)
    print(os.path.basename(f), len(rows), hosts.most_common(8))
