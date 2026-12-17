import json, re, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open("other_candidates.json", encoding="utf-8"))
for k, v in d.items():
    print(k, len(v))
pat = re.compile(r"battle ?tech|mech ?warrior|btech|battlemech|megamek|fasa|mech", re.I)
for h, v in d["arquivo"].items():
    if pat.search(str(v)) or pat.search(h):
        print("ARQ", h, v)
for k, v in d["commons"].items():
    if pat.search(k):
        print("COM", k)
for k, v in d["zenodo"].items():
    if pat.search(str(v)):
        print("ZEN", k, v)
