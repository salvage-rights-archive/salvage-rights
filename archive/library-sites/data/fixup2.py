import csv, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s = open("other_search.py", encoding="utf-8").read()
s = s.replace('open(os.path.join(ROOT, "data", "other_candidates.json"), "w")', 'open(os.path.join(ROOT, "data", "other_candidates.json"), "w", encoding="utf-8")')
s = s.replace('for q in ["battletech", "mechwarrior"]:', "for q in []:")
open("other_search.py", "w", encoding="utf-8", newline="").write(s)
rows = list(csv.reader(open("searches.csv", encoding="utf-8")))
rows = [r for r in rows if r[0] not in ("zenodo", "commons.wikimedia.org", "arquivo.pt", "osf.io")]
csv.writer(open("searches.csv", "w", newline="", encoding="utf-8"), lineterminator="\n").writerows(rows)
