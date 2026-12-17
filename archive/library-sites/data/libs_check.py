import json, sys, os, urllib.parse, re
sys.path.insert(0, os.path.dirname(__file__))
from lib import *

def q(s): return urllib.parse.quote(s)

checks = [
    ("loc.gov", "battletech", "https://www.loc.gov/search/?q=battletech&fo=json&c=5", lambda d: d["pagination"]["of"]),
    ("loc.gov", "mechwarrior", "https://www.loc.gov/search/?q=mechwarrior&fo=json&c=5", lambda d: d["pagination"]["of"]),
    ("chroniclingamerica.loc.gov", "battletech (1836-1963 newspapers)", "https://www.loc.gov/collections/chronicling-america/?q=battletech&fo=json&c=5", lambda d: d["pagination"]["of"]),
    ("archive.softwareheritage.org", "battletech (origin search)", "https://archive.softwareheritage.org/api/1/origin/search/battletech/?limit=50&with_visit=false", lambda d: len(d)),
    ("archive.softwareheritage.org", "megamek (origin search)", "https://archive.softwareheritage.org/api/1/origin/search/megamek/?limit=50&with_visit=false", lambda d: len(d)),
    ("gallica.bnf.fr", "battletech (SRU)", "https://gallica.bnf.fr/SRU?operation=searchRetrieve&version=1.2&query=" + q('gallica all "battletech"') + "&maximumRecords=1", lambda d: None),
    ("catalog.hathitrust.org", "battletech (catalog)", "https://catalog.hathitrust.org/Search/Home?lookfor=battletech&type=all", lambda d: None),
    ("en.wikisource.org", "battletech", "https://en.wikisource.org/w/api.php?action=query&list=search&format=json&srsearch=battletech", lambda d: d["query"]["searchinfo"]["totalhits"]),
    ("commons.wikimedia.org", "battletech (ns=6, fixed parse)", "https://commons.wikimedia.org/w/api.php?action=query&list=search&format=json&srnamespace=6&srsearch=battletech", lambda d: d["query"]["searchinfo"]["totalhits"]),
    ("commons.wikimedia.org", "btech (ns=6, fixed parse)", "https://commons.wikimedia.org/w/api.php?action=query&list=search&format=json&srnamespace=6&srsearch=btech", lambda d: d["query"]["searchinfo"]["totalhits"]),
    ("api.osf.io", "battletech (title)", "https://api.osf.io/v2/nodes/?filter%5Btitle%5D%5Bicontains%5D=battletech", lambda d: d["links"]["meta"]["total"]),
    ("trove.nla.gov.au", "battletech", "https://trove.nla.gov.au/search?keyword=battletech", lambda d: None),
]
for site, qq, url, f in checks:
    st, b = get(url, timeout=45, tries=2)
    n, note = -1, "http %s" % st
    try:
        n = f(json.loads(b))
    except Exception:
        txt = b.decode("utf-8", "replace")
        m = re.search(r"numberOfRecords>(\d+)<", txt) or re.search(r"([\d,]+)\s+(?:Records|results|Results)", txt)
        if m:
            n = int(m.group(1).replace(",", ""))
        else:
            note += "; page is JS-rendered or needs an API key (not countable)"
    log_search(site, qq, "national library / archive check", n, note)
    print(site, qq, n, note, flush=True)
