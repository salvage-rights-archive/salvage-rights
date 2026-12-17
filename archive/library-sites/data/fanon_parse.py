"""Stream the Battletech Fanon Wiki dump, keep the newest revision of each page, write readable .txt files + an index."""
import gzip, os, re, csv, sys, collections
import xml.etree.ElementTree as ET

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SRC = "pages/archive.org/miraheze-wiki-battletechfanonwikiwiki-20260702/battletechfanonwikiwiki-20260702.xml.gz"
OUT = "extracted/pages/archive.org/fanon-wiki"
os.makedirs(OUT, exist_ok=True)
CAPTURE = "20260702"
rows = []
ns_count = collections.Counter()
n = 0
with gzip.open(SRC, "rb") as f:
    ctx = ET.iterparse(f, events=("end",))
    for ev, el in ctx:
        tag = el.tag.rsplit("}", 1)[-1]
        if tag == "page":
            title = el.findtext("{*}title")
            ns = el.findtext("{*}ns")
            last = None
            for rev in el.findall("{*}revision"):
                last = rev
            text = ""
            ts = ""
            if last is not None:
                text = last.findtext("{*}text") or ""
                ts = last.findtext("{*}timestamp") or ""
            ns_count[ns] += 1
            n += 1
            if ns == "0" and text and not text.lstrip().lower().startswith("#redirect"):
                safe = re.sub(r"[^A-Za-z0-9._-]+", "_", title)[:120]
                path = "%s/%s.txt" % (OUT, safe)
                with open(path, "w", encoding="utf-8", newline="") as o:
                    o.write("SOURCE URL: https://battletechfanonwiki.miraheze.org/wiki/%s\nCAPTURE: %s (dump of %s; revision %s)\nTITLE: %s\n\n%s\n" % (
                        title.replace(" ", "_"), CAPTURE, "2026-07-02", ts, title, text))
                cats = ";".join(re.findall(r"\[\[Category:([^\]|]+)", text)[:6])
                rows.append((title, len(text), ts, path, cats))
            el.clear()
        if n and n % 5000 == 0 and ev == "end" and tag == "page":
            print(n, flush=True)
print("pages", n, dict(ns_count))
with open("data/fanon_pages_index.csv", "w", newline="", encoding="utf-8") as o:
    w = csv.writer(o, lineterminator="\n")
    w.writerow(["title", "chars", "revision_timestamp", "path", "categories"])
    w.writerows(rows)
print("main-namespace pages written", len(rows))
