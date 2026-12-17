"""Narrow Wayback CDX probes (prefix queries only; domain-wide scans return 503). usage: cdx_probe.py [file-with-patterns]"""
import json, sys, os, urllib.parse
sys.path.insert(0, os.path.dirname(__file__))
from lib import *

PATTERNS = [
    "members.aol.com/btech*", "members.aol.com/battletech*", "members.aol.com/mechwarrior*", "members.aol.com/mechs*",
    "members.aol.com/btmech*", "members.aol.com/mechwar*", "members.aol.com/btcustom*", "members.aol.com/bt*",
    "olenegorsk.murman.ru/bt/*", "battletechlive.wordpress.com/*", "blog.firedrake.org/tags/battletech/*",
    "www.angelfire.com/*/btech*", "angelfire.com/ca/btech*", "www.tripod.com/btech*", "btech.tripod.com/*",
    "battletech.tripod.com/*", "mechwarrior.tripod.com/*", "btech.freeservers.com/*", "battletech.freeservers.com/*",
    "btech.fortunecity.com/*", "battletech.fortunecity.com/*", "www.fortunecity.com/*/battletech*",
    "battletech.50megs.com/*", "btech.50megs.com/*", "battletech.20m.com/*", "btech.20m.com/*",
    "btech.150m.com/*", "battletech.150m.com/*", "www.btech.net/*", "www.battletech.net/*",
    "www.mechwarrior.com/*", "www.btech.org/*", "www.mechdesign.com/*", "www.mechfactory.net/*",
    "www.btmechs.com/*", "www.battlemechs.com/*", "www.heavymetalpro.com/*", "www.sarna.net/*custom*",
    "ftp.mines.edu/*battletech*", "ftp.funet.fi/pub/msdos/games/*btech*", "www.crockett.org/*",
    "btech.mine.nu/*", "www.btu-fanzine.com/*", "ftp.cdrom.com/pub/*battletech*",
    "oak.oakland.edu/pub/simtel/msdos/*btech*", "www.dragoonmerc.com/*", "www.mechcentral.com/*",
]
if len(sys.argv) > 1:
    PATTERNS = [l.strip() for l in open(sys.argv[1], encoding="utf-8") if l.strip()]
os.makedirs(os.path.join(ROOT, "data", "cdx"), exist_ok=True)
known = load_known()
for p in PATTERNS:
    url = ("https://web.archive.org/cdx/search/cdx?output=json&fl=original,timestamp,mimetype,statuscode,length"
           "&collapse=urlkey&filter=statuscode:200&limit=300&url=" + urllib.parse.quote(p, safe="*/"))
    st, b = get(url, timeout=90)
    try:
        rows = json.loads(b)[1:] if b.strip() else []
    except Exception:
        rows = None
    if rows is None:
        log_search("web.archive.org", p, "CDX prefix", -1, "http %s, not JSON (rate limit/offline)" % st)
        print(p, "ERR", st, flush=True)
        continue
    fresh = [r for r in rows if not is_known(r[0], known)]
    log_search("web.archive.org", p, "CDX prefix", len(rows), "%d not already archived by other agent" % len(fresh))
    if rows:
        name = urllib.parse.quote(p, safe="").replace("%", "_")[:80]
        json.dump(rows, open(os.path.join(ROOT, "data", "cdx", name + ".json"), "w", encoding="utf-8"))
    print(p, len(rows), len(fresh), (rows[0][0] if rows else ""), flush=True)
