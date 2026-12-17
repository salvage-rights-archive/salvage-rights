import csv, os, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

# 1. manifest rows for derived text of local archives
extra = [
    ("https://archive.org/download/usenet-rec.games/rec.games.mecha.20140831.mbox.gz", "20140831", "extracted/pages/archive.org/_rec.games.mecha.20140831.mbox.gz.bt-only.txt", "other", "classic", "custom", "416 BattleTech/MechWarrior messages pulled from the rec.games.mecha mbox (1319 messages total); readable text; designs/house-rule posts need a second pass"),
    ("https://archive.org/download/override-core-rules-reference-v-5.2/Override%20Core%20Rules%20Reference%20v5.2.pdf", "", "extracted/pages/archive.org/override/override-core-rules-v5.2.txt", "rules", "classic", "custom", "pdftotext of BattleTech: Override core rules v5.2 (Death From Above Wargaming fan rules; MechWarrior: Destiny combat + BT)"),
]
for u, cap, p, k, g, c, n in extra:
    if os.path.exists(os.path.join(ROOT, p)):
        add_manifest(u, cap, os.path.getsize(os.path.join(ROOT, p)), p, k, g, c, n)
d = os.path.join(ROOT, "extracted", "pages", "archive.org", "btech22")
for fn in sorted(os.listdir(d)):
    p = "extracted/pages/archive.org/btech22/" + fn
    canon = "possibly canon (IS3050/CLAN3050 mech files: probably TRO 3050 units)" if fn.endswith(".MEC") else "custom (tool)"
    add_manifest("https://archive.org/download/btech22/btech22.zip#" + fn, "", os.path.getsize(os.path.join(d, fn)), p, "unit" if fn.endswith(".MEC") else "other", "classic", canon, "file inside Mech Designer v2.2 zip (Todd A. Anderson, 1994); MS-DOS/Windows binary format")

# 2. leads
L = [
    ("https://archive.org/download/miraheze-wiki-battletechfanonwikiwiki-20260702/battletechfanonwikiwiki-images-20260702.tar.gz", "archive.org", "1.8 GB image tarball of the Fanon Wiki (mech pictures, maps); skipped for size", "medium"),
    ("https://archive.org/details/miraheze-wiki-battletechfanonwikiwiki-20250603", "archive.org", "older Fanon Wiki dumps (2025-06 to 2026-06); page histories differ, may hold pages later deleted", "low"),
    ("https://battletechfanonwiki.miraheze.org/", "miraheze", "live Fanon Wiki; dump covers 7,132 non-redirect pages, 458 sorted into manifest as unit/equipment/rules; fan fiction pages not in manifest but extracted", "high"),
    ("https://archive.org/details/yahoo-groups-2017-09-04T05-38-15Z-2d73c2", "archive.org", "contains the gurps_battletech Yahoo group (264 KB WARC); download returned HTTP 401 (item or file restricted)", "medium"),
    ("https://archive.org/details/usenet-rec.games", "archive.org", "Giganews rec.games Usenet dump; only rec.games.mecha mboxes fetched; other rec.games.* groups (board, miniatures) may hold BT posts", "medium"),
    ("https://archive.org/download/usenet-rec.games/rec.games.mecha.20140831.mbox.csv.gz", "archive.org", "CSV index of the mecha mbox (75 KB); not fetched", "low"),
    ("https://archive.org/details/battletechnologyspecialeditionthelostissues", "archive.org", "Battletechnology magazine lost issues (108 MB PDF); licensed magazine, probably official not fan; may hold reader-submitted designs", "low"),
    ("https://archive.org/details/mek-hq-0.51.0.tar", "archive.org", "MegaMek/MekHQ 0.51 source tarball; project data may include fan units; not custom content by itself", "low"),
    ("https://archive.org/details/wiki-custom-mech-wars.fandom.com-20261109", "archive.org", "Custom Mech Wars wiki dump (relevance to BattleTech not checked)", "low"),
    ("https://archive.org/details/oas_20210524", "archive.org", "Operation Alpha Strike (Fizzual, 2001-03): game not checked for BattleTech content", "low"),
    ("https://archive.org/search?query=battletech&sin=TXT", "archive.org", "full-text (inside the book text) search is a JS page; API form not used. Needs a manual pass for fan zines and fan-run text dumps", "high"),
    ("https://web.archive.org/web/2004/http://olenegorsk.murman.ru/bt/btech_down.html", "web.archive.org", "Download page lists 3D mech models (dxf) and other files; canon mechs, not custom", "low"),
    ("http://olenegorsk.murman.ru/bt/btech_hangar.html", "web.archive.org", "Russian site: translated official rules (btech_rule_*.html, ~40 pages) and novels; possibly canon translations; hangar page stats unchecked", "low"),
    ("http://members.aol.com/mechwarriorda/Pictures/Games/games.html", "web.archive.org", "AOL page with battle reports (1200 point battle, Castle 2004, Caves); 73 URLs in CDX; only text pages fetched", "low"),
    ("http://battletechlive.wordpress.com/", "web.archive.org", "Battletech Live dev blog: 300 URLs in CDX; only 8 design/character posts fetched", "low"),
    ("https://arquivo.pt/wayback/20110108232638/https://battletechlive.wordpress.com/", "arquivo.pt", "Arquivo.pt copy of the same blog", "low"),
    ("https://devir.es/j_org/torneos/mechwarrior/docs/mw_tournament_rules_11may04.pdf", "arquivo.pt", "MechWarrior (Dark Age) tournament rules PDF; probably official WizKids/Devir", "low"),
    ("https://gamesdomain.telepac.pt/faqdir/mechwarrior2.faq", "arquivo.pt", "MechWarrior 2 FAQ text file; computer game, not tabletop", "low"),
    ("http://blog.firedrake.org/tags/battletech/", "web.archive.org", "personal blog tag page; 2 captures", "low"),
    ("https://www.loc.gov/search/?q=battletech", "loc.gov", "29 hits but all noise (LCSH subject lists); nothing to fetch", "low"),
    ("https://archive.softwareheritage.org/browse/search/?q=battletech", "softwareheritage", "API returned 403 for automated clients; use the browser UI or request a token; likely holds fan tools (mech editors, unit data) on GitHub/GitLab", "high"),
    ("https://gallica.bnf.fr/services/engine/search/sru?operation=searchRetrieve&query=battletech", "gallica.bnf.fr", "automated access returned 403; unlikely to hold fan BT", "low"),
    ("https://catalog.hathitrust.org/Search/Home?lookfor=battletech", "hathitrust", "automated access returned 403; full-text search (babel.hathitrust.org) not tried; unlikely to hold fan material", "low"),
    ("https://www.europeana.eu/en/search?query=battletech", "europeana", "needs API key for automation; not checked", "low"),
    ("https://dp.la/search?q=battletech", "dpla", "needs API key for automation; not checked", "low"),
    ("https://trove.nla.gov.au/search?keyword=battletech", "trove", "JS page, API key needed; not countable", "low"),
    ("https://www.thingiverse.com/ (archive.org thingiverse-* items)", "archive.org", "about 70 thingiverse dump items for BT 3D prints (miniatures, terrain, dropships); not playable rules", "low"),
    ("(unrun CDX prefix probes)", "web.archive.org", "stopped after 28 of 46 probes (Wayback slow/503 on domain-wide scans); not run: btech.fortunecity, fortunecity battletech, 50megs, 20m, 150m, btech.net, battletech.net, mechwarrior.com, btech.org, mechdesign, mechfactory, btmechs, battlemechs, heavymetalpro, sarna custom, funet, mines.edu, crockett.org, btech.mine.nu, btu-fanzine, cdrom.com, simtel, dragoonmerc, mechcentral", "high"),
    ("https://web.archive.org/cdx/search/cdx?url=*.angelfire.com&filter=original:.*battletech.*", "web.archive.org", "domain-wide CDX scan returned 503 Temporarily Offline; retry later or use the Geocities agent's host list", "medium"),
]
for u, s, w, p in L:
    add_lead(u, s, w, p)

# 3. counts
rows = list(csv.DictReader(open(os.path.join(ROOT, "data", "manifest_pages.csv"), encoding="utf-8")))
by = collections.Counter(r["source_url"].split("/")[2] for r in rows)
print(len(rows), by.most_common())
print(collections.Counter(r["content_kind"] for r in rows))
print(sum(int(r["bytes"]) for r in rows))
srch = list(csv.DictReader(open(os.path.join(ROOT, "data", "searches.csv"), encoding="utf-8")))
print("searches", len(srch), collections.Counter(r["site"] for r in srch))
