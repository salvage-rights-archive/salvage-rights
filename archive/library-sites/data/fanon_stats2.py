import csv, collections, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
rows = list(csv.DictReader(open("fanon_pages_index.csv", encoding="utf-8")))
c = collections.Counter()
for r in rows:
    for k in r["categories"].split(";"):
        if k and re.search(r"mech|vehicle|aero|equip|weapon|rule|unit|fighter|ship|armor|scenario|campaign|rpg|tank|omni|custom|source|design|record|alpha|strike|solaris|mercenary|hexes|map", k, re.I) and not re.search(r"Chapters|Works by", k):
            c[k] += 1
for k, v in c.most_common(60):
    print(v, k)
