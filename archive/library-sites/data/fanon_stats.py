import csv, collections, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
rows = list(csv.DictReader(open("fanon_pages_index.csv", encoding="utf-8")))
c = collections.Counter()
for r in rows:
    for k in r["categories"].split(";"):
        if k:
            c[k] += 1
print(len(rows), sum(int(r["chars"]) for r in rows))
for k, v in c.most_common(40):
    print(v, k)
big = sorted(rows, key=lambda r: -int(r["chars"]))[:15]
for r in big:
    print(r["chars"], r["title"], "|", r["categories"])
