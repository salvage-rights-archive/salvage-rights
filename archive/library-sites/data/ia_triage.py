import json, re, os
d = json.load(open(os.path.join(os.path.dirname(__file__), "ia_candidates.json")))
kw = re.compile(r"battle ?tech|mech ?warrior|btech|battle ?mech|mech |aerotech|battleforce|fasa|megamek|heavy ?metal|clan|inner sphere|blk|mtf|alpha strike|time of war|battlespace|mekwars|solaris|comstar|btu|catalyst", re.I)
rows = []
for k, v in d.items():
    mt = v.get("mediatype")
    if mt in ("movies", "audio", "image", "etree") or k.startswith("youtube-"):
        continue
    t = str(v.get("title"))
    if kw.search(t) or kw.search(k):
        rows.append((mt, k, t[:90], str(v.get("creator"))[:30], v.get("date", "")[:10] if v.get("date") else "", v.get("downloads")))
rows.sort()
for r in rows:
    print(" | ".join(map(str, r)))
print(len(rows))
