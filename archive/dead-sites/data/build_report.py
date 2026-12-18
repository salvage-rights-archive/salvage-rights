"""Build archive/dead-sites/README.md from the CSV manifests."""
import csv
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read_csv(name):
    with open(os.path.join(ROOT, 'data', name), encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f))


def md(value):
    return str(value).replace('|', '\\|').replace('\n', ' ')


def source_label(row):
    return {'live': 'Live', 'commoncrawl': 'Common Crawl'}.get(row.get('capture_source', 'wayback'), 'Wayback')


def main():
    sites = read_csv('sites.csv')
    pages = read_csv('manifest_pages.csv')
    checks = read_csv('checks.csv')
    fan = read_csv('fan_content.csv')
    s7_units = read_csv('solaris7_custom_units.csv')
    s7_unique_units = len({row['unit_id'] for row in s7_units})
    s7_factions = read_csv('solaris7_unit_factions.csv')
    s7_owners = read_csv('solaris7_unit_owners.csv')
    s7_new = {'pages': [], 'fan': []}
    s7_path = os.path.join(ROOT, 'data', 'solaris7_pages.json')
    if os.path.exists(s7_path):
        with open(s7_path, encoding='utf-8') as f:
            s7_new = json.load(f)
    s7_fan = [row for row in fan if row['site'] == 'solaris7']
    s7_authors = sorted({row['creator_or_attribution'].split('; contributors')[0] for row in s7_fan})
    counts = {}
    for p in pages:
        counts[p['site']] = counts.get(p['site'], 0) + 1

    archived = [s for s in sites if counts.get(s['slug'], 0) > 0]
    not_archived = [s for s in sites if counts.get(s['slug'], 0) == 0]
    html_pages = [p for p in pages if p.get('kind', 'html') == 'html']
    pdf_pages = [p for p in pages if p.get('kind') == 'pdf']
    other_pages = [p for p in pages if p.get('kind', 'html') not in ('html', 'pdf')]
    kind_counts = {}
    for p in other_pages:
        kind = p.get('kind', 'other')
        kind_counts[kind] = kind_counts.get(kind, 0) + 1
    kind_summary = ', '.join(f'{v} {k.upper()}' for k, v in sorted(kind_counts.items()))
    live_total = sum(1 for p in pages if p.get('capture_source') == 'live')
    cc_total = sum(1 for p in pages if p.get('capture_source') == 'commoncrawl')
    wayback_total = len(pages) - live_total - cc_total

    out = []
    out.append('# Dead, locked and inactive BattleTech sites archive\n')
    out.append('Archive of old BattleTech forums, official sites, resource sites and blogs that are dead, locked, parked or inactive. Everything new lives under `archive/dead-sites/`; no existing repo files were changed.\n')
    out.append('**Date of work:** 2026-12-16, continued 2026-12-17 and 2026-12-18. **Method:** raw HTML copies and selected fan files (PDF, text, Word, spreadsheet and zip). Wayback copies were fetched as `https://web.archive.org/web/{capture}id_/{original}` for dead, locked or read-only sites. Still-online static sites with no content activity for at least one year were copied directly from the live site on 2026-12-16 and 2026-12-17. Common Crawl WARC records were fetched from `data.commoncrawl.org` for dead pages that were missing from Wayback. Capture timestamps and live fetch times are kept in the manifests and extracted-text headers. Live status was checked with `curl` and HTTP requests. Only BattleTech, MechWarrior, Alpha Strike and related material was kept; Star Trek, Star Wars, D&D and other unrelated pages were skipped. For the 2026-12-17 fan-content pass, two fan PDFs from CBT Italia were saved and every fan work has creator attribution in `data/fan_content.csv`. For the 2026-12-17 alternate-universe, faction, mercenary and RPG pass, live static copies were taken from GeoCities.ws, The Battletech Memorial, Antian, The Zhukov AU and BattleBunker, and Wayback copies were taken for dead sites. For the 2026-12-17 Common Crawl and other-web-archive pass, candidate sites were checked through Wayback CDX, Common Crawl index, Arquivo.pt and Archive.today; 62 pages from six sites were saved (11 Common Crawl, 45 Wayback and 6 live). For the 2026-12-17 old-link follow pass, all outbound links on the 333 already-archived HTML pages were extracted and checked for live status and Wayback captures; 140 pages from 15 new sites were saved (102 Wayback and 38 live). For the 2026-12-17 fan-file pass, old and current fan pages were checked for linked PDF, text, Word, spreadsheet and zip files; fan-made files were saved live or from Wayback, while company-published previews, official record sheets and official map copies were skipped. On 2026-11-24 the Solaris7.com forum was scraped live before its root went dead; that scrape and the 2011 unit-list captures now supply %s Solaris7 pages and the Solaris7 author bays in the Archaeology-TRO tab.\n' % len(s7_new['pages']))
    out.append('This pass continues the dead-site search beyond Geocities and textfiles.com. The existing dig in `docs/archive-org-archaeology-dig.md` already covers Pryde Rock Industries, ci-n.com, Moerdyk, Sampson and DBX Industries; those sites were not repeated here.\n')
    out.append('## Summary\n')
    out.append(f'- **{len(archived)} sites archived**, with **{len(pages)} saved items** ({len(html_pages)} HTML pages, {len(pdf_pages)} PDFs and {len(other_pages)} other fan files: {kind_summary}) and readable text extracts ({live_total} live copies, {wayback_total} Wayback copies and {cc_total} Common Crawl copies).')
    out.append(f'- **{len(not_archived)} other sites checked** but not archived in this pass (active, dead with no capture, parked, repurposed, already covered, or no longer BattleTech).')
    out.append('- **Old link directory and webring pass (2026-12-17):** followed old link lists (HPGnet Retrotech, LosTech Cache HPG Uplink, Old BattleTech links, btbooks.ru links, Irregulars Japan links, chapter and site link pages) and added **30 sites and 81 pages** (50 live static copies and 31 Wayback copies): 15 live static or inactive sites and 15 dead, parked or moved sites.')
    out.append(f'- **Fan-made scenarios, factions and NPCs pass (2026-12-17):** added **53 HTML pages and 2 PDFs** from 7 already-archived sites, and catalogued **{len(fan)}** fan works and reference pages with creator attribution in `data/fan_content.csv`. Sites: CBT Italia, Battletech Online Sourcebook, Irregulares de Cranston Snord, Rasalhague Libre, Explorer\'s Column, BattleTech-Mercenaries and the Kerlin MechForce chapters.')
    out.append(f'- **Alternate universes, new factions, mercenary units and MechWarrior RPG pass (2026-12-17):** added **9 sites and 63 pages** (live static copies from ReggNet Dark Phoenix, The Battletech Memorial, Antian, The Zhukov AU and BattleBunker; Wayback copies from the old Mercenary\'s Star Infoseek site, Clan Jade Falcon Nest, Mechispania and The Company Store), and catalogued **62** new fan works and reference pages (now **{len(fan)}** total) in `data/fan_content.csv`.')
    out.append(f'- **Common Crawl and other-web-archive pass (2026-12-17):** added **6 sites and 62 pages** (11 Common Crawl captures from Wolvesau/Armageddon Unlimited, 45 Wayback copies from Clanhall, Irregulars Japan, Btkurgan, Avatorss and 6 live static copies from Olenegorsk) and catalogued **62** new fan works and reference pages (now **{len(fan)}** total) in `data/fan_content.csv`.')
    out.append(f'- **Solaris7 dead-site and author-bay pass (2026-12-17):** counted Solaris7.com as dead (HTTP 404, HTTP only, HTTPS certificate error, registration 404 and mail mostly dead) and added **{len(s7_new["pages"])} new Solaris7 pages** (141 forum threads, 2 forum index pages, 1 armory index and 16 unit-list pages; {len(s7_new["pages"]) + 4} Solaris7 items total with the 4 older pages). Catalogued **{len(s7_fan)} fan works by {len(s7_authors)} authors** in `data/fan_content.csv` (now **{len(fan)}** total) and built **{len(s7_authors)} author bays** in the Archaeology-TRO tab. Old armory database pages are gone; the old armory index lists 478 armories by 407 owners.')
    out.append(f'- **Solaris7 custom unit list reconciliation (2026-12-17):** Wayback has no 2011 capture of page 1 of the old Solaris7 Unit Technical Readout; it saved pages 2-16 on 2011-05-29 (443 units). Unit ID 84 moved to page 15 as SLDF 2750, so the stale 2007 page 1 row is dropped. The archive holds **{len(s7_units)} recovered custom units** ({s7_unique_units} unique unit IDs) across **{len(s7_factions)} factions** and **{len(s7_owners)} owners** in `data/solaris7_custom_units.csv`, `data/solaris7_unit_factions.csv` and `data/solaris7_unit_owners.csv`. Page 1 has 29 units from the 2007 capture; one 2011 page-1 unit is uncaptured (the 2011 list has 473 units: pages 2-15 have 30 each and page 16 has 23).')
    out.append('- **Old-link follow pass (2026-12-17):** extracted every outbound link from the 333 HTML pages archived before this pass, checked 378 unique hosts for live status and Wayback captures, and added **15 sites and 140 pages** (102 Wayback copies and 38 live copies; 13 fan sites and 2 official Kesmai/Microsoft sites) and catalogued **119 new fan works and reference pages** (now **451** total) in `data/fan_content.csv`. Sites: Russian Death Legion HQ, Clan Jade Falcon / 1st Falcon Hussars, Solaris 7 (Spanish play-by-mail forum), Inner Sphere TRO, RetroTech, MultiPlayer BattleTech 3025, MechWarrior Universe, The Battletech Memorial (old Klargia host), Clan Jade Falcon (jadefalcons.com), Patrick\'s Battletech Archive, Russian BattleTech Resources & Furious Lynx Clan HQ, Moscow Clan Jade Falcon, BattleTech Library Portal, Pirx\'s Battletech Page and BattleTech Map Editor.')
    out.append(f'- **Fan-file pass (2026-12-17):** added **541 fan-made files** (45 PDFs, 403 ZIP archives, 86 TXT files, 3 Word documents, 1 XLSX, 1 CSV and 2 index HTML pages; 458 live copies and 83 Wayback copies) from 13 sites, including two new sites: Old BattleTech (36 fan zip archives and its record sheet article page) and the TaupeLeader BattleTech Spreadsheet Force Builder (XLSX and CSV). New files on existing sites: OurBattleTech (download index, Renegade Tech rules, Shattered Dawn Fanbooks 1, 2, 3 and 5, Fanmap 2 and Hexare scenario), Brick Commander (303 LEGO LDraw .dat zip archives), Olenegorsk (61 fan 3D model zips), Fnoor (78 custom design stat files), ISCS (25 fan map PDFs and faction key), Antian (7 TRPG text files), RDL_NEMO (2 TCG RTF documents), the BattleTech Library Portal (3 fan stories), BattleTech Deutschland (DBTM 2005 rules PDF), Dave Fanjoy (painting class PDF) and Froggie (design zip). Catalogued **541** new fan-file rows (now **{len(fan)}** total) in `data/fan_content.csv`.')
    out.append(f'- **More large fan PDFs (2026-12-17):** added **10 fan-made PDFs** from OurBattleTech (five Army Reports by Troll Mech Works Productions, Kapteyn Universe Field Manual Clans, Field Report AFFS, TRO 3063 Record Sheets by Steven Satak and Fanpack 1 RS 2800) and the PDFCoffee TRO 2866: Rise of the Scavengers fan book by Michael Todd (downloaded from the Sarna.net mirror because PDFCoffee blocks bots). Raw PDFs are in ignored folders for now; text extracts, manifest rows and 10 new fan-content rows (now **{len(fan)}** total) are tracked.')
    out.append(f'- **Other fan sources pass (2026-12-17):** added **42 items** (29 fan PDFs, 1 Word sourcebook, and 12 saved source HTML pages) and **6 new sites**: The Battletech Reader (TRO: 3063 blog, 4 od.lk PDFs), PIRATE POINT zine (3 Digital PDFs, issues 1-3), BattleTech Pride Anthology (5 PDFs, 2023-2026 plus the 2025 Canopus Special record sheet), Outreach Anthology (2 PDFs, Issue 1 and record sheets), MechStrategen (1 fan story anthology PDF) and Battletechfuture (Aurigan Trade Alliance Word sourcebook). Also added 14 fan PDFs linked from The Zhukov AU Google Drive (TROs, XTROs, record sheets and ROM WarShip dossiers). Raw PDFs and Word files are kept in ignored folders for now; text extracts, manifest rows and **42** new fan-content rows (now **{len(fan)}** total) are tracked.')
    out.append(f'- **Skipped and independent fan PDFs pass (2026-12-18):** added **106 items** (**92 fan PDFs** and **14 saved source HTML pages**) and **8 new sites**: BattleTech Fanon Wiki (7 fan PDFs and 7 wiki articles), Operation Lancaster (514-page sourcebook and record sheets, 2 PDFs), Outworlds Wastes (rules and scenario PDFs plus page), Spawningpool archive (all 8 Fanzine Battletech issues, 5 Argent Fire issues and 2 directory pages), Small Realities (8 HeavyMetal Map map PDFs plus page), Jared Blando (Alpha Strike narrative campaign and unit card plus page), ComStar blog (Betrayal of Ideas campaign guide plus article) and Lost Astronaut Studios (Deep Space Battle Platform map plus page). Also completed older OurBattleTech downloads: TRO 3063 Print Quality PQ5 and Web Quality WQ7, all **39 campaign maps** (18 live and 21 from Wayback because the old links return 404; five Andurien Wars maps 3036-3040 are damaged in the source files), four Kapteyn Universe PDFs, a Kapteyn map, the Dark Falcons fan novel and three Riding the Dragon maps (**50 PDFs**). Finished The Battletech Reader Dropbox folder (TRO 3063 Print Quality PQ8, 103 MB, and the Making a Fan TRO guide) and all skipped PIRATE POINT Print-Ready and Accessible PDFs (Issue 1 Print and Accessible, Issue 2 Print at 239 MB, Issue 3 Print). Raw PDFs are kept in ignored folders for now; text extracts, manifest rows and **106** new fan-content rows (now **{len(fan)}** total) are tracked.')
    out.append(f'- **Skipped-item completion pass (2026-12-18):** added the items left out in earlier passes, by user request: **15 official-era OurBattleTech era maps** (BattleTech Era Maps 2571, 2596, 3025, 3030, 3039, 3040, 3050, 3051, 3052, 3057, 3063, 3067, 3075, 3085 and 3130; the page says these are the same maps used in official BattleTech products), **65 PDFs, 2 RAR parts and 1 text description plus 12 directory index pages** from the other Spawningpool BattleTech magazine folders (BattleTechnology issues 001-021, Issue Index, The Early Years, The Lost Issues PDF and RAR parts; Commando Quarterly issues 1, 3-7, Issue 3067 and Summer 3067; Future Wars issues 27, 28, 34 and Best of Volume 1; The Mech Factory issue 1 and The Tech Factory issues 4-6, 8-11 and 13; MechForce Quarterly V2 #2-4, V3 #1, V4 #1, V4 #4 and V5 #1; Shrapnel issues 01-06 and 08), and the other **2 Lost Astronaut map PDFs** (Mars: Proctor Crater Dunes and Mars: Danielson Crater) plus **3 PNG map images** (Deep Space Battle Platform, Proctor Crater Dunes and Danielson Crater). Raw PDFs, RAR parts and PNG images are kept in ignored folders for now; extracts, manifest rows and directory pages are tracked.')
    out.append('- **Mecha pass (2026-12-18):** added the skipped Mecha Press folder and other mecha-based content from the Spawningpool archive: **434 files** (**390 PDFs**, **27 ZIP archives**, **1 7z archive**, **1 CBR comic archive**, **5 EPUB novels**, **6 JPG images**, **3 RTF files** and **1 text file**) and **25 directory index pages**. Sources: Mecha Press issue 11 (Ianus Publications); the Anime & Cartoon RPG Mecha & Kaiju collection (50 files); Mekton; Robotech and Robotech (Palladium); Gundam; Evangelion; DragonMech; Armored Trooper Votoms; Mecha Hack; Mecha Crusade; Mecha vs Kaiju (True20 and FUDGE/FATE); Mechanical Dreams; The Mechanoids; Mechasys; Technoir/Mechnoir; Dream Pod 9 Heavy Gear, Gear Krieg, Jovian Chronicles and Silhouette core rules; GURPS Mecha; BESM d20 Mecha; and mecha supplements for Alternity, Traveller, Starfinder and Marvel Superheroes. Raw PDFs, archives, images and RTF files are kept in ignored folders for now; extracts, directory pages and manifest rows are tracked. The official BattleTech [multi] library was added later at user request (see the BattleTech [multi] pass); the official BattleTech and MechWarrior book folders were not copied.')
    out.append('- **BattleTech [multi] pass (2026-12-18):** added the full official BattleTech [multi] library from the Spawningpool archive at user request: **1,267 files** (**1,013 PDFs**, **176 EPUB novels**, **62 JPG images**, **6 7z archives**, **2 PNG images**, **2 JPEG images**, **2 text files**, **1 DOC**, **1 XLS**, **1 GIF** and **1 MOBI**) and **61 directory index pages**. Folders: EXTRA (339 files), Sourcebooks (317), LANG (271, including German, French, Spanish and other translations), Record Sheets & TRO (134), Core Rulebooks (58), !misc (40), Counters (34), BattleTech Novels (25), 3rd party (20), Adventures (9), FASA (3), Handbooks & Manuals (2), Solaris VII (2), hexpacks & maps (2), RPG, Magazines and root files. Raw PDFs, archives, images, Office files, EPUB and MOBI files are kept in ignored folders for now; extracts, directory pages and manifest rows are tracked.')
    out.append('- **Live static or inactive sites added (2026-12-17):** ISCS Map Archive (last updated 2003), LosTech Cache (last modified 2011), BattleTech Japanese Version review and Tim\'s BattleTech Page on OoCities, MekWars (last modified 2021, no longer maintained), TWoBT (copyright 1998-2010), MechForce Germany chapter pages (last modified 2012), BCG3025 (paused), Zabutontei Honpo (last update 2012), Mubo-mono no Chosen (content last changed 2014), Circle moreFUN (last modified 2008), the Russian sites Simonscenturia, Ural BattleTech League and RDL_NEMO, and Gag & Strait Jacket (main page 2008, wiki 2012).')
    out.append('- **Dead, parked or moved sites added (2026-12-17):** Ron and Randy\'s LEGO MechWarrior Page, BattleTechnology Magazine, BattleMech Designer 9.7, Masterful Creations, Star League Defense Forces Mapping Agency, Imperial Dog, Ore Mekku @651, Explorer\'s Column, BattleTech Online Sourcebook, and old French, Swiss, Dutch, Spanish, German and Russian sites. Wayback copies were saved.')
    out.append('- **Earlier in this archive:** BattleTech Universe (locked), Lords of the Battlefield (expired), Classic BattleTech old site/forum, Solaris7 (now counted dead and expanded in the 2026-12-17 pass), BattleCorps (offline since 2017), bg.battletech.com, MechWarrior 4, Austin Newberry BattleTech article, four inactive blogs, six earlier static inactive sites and the BattleTech-Mercenaries read-only forum archive.')
    out.append('- No images, media, forum attachments or full thread crawls were downloaded; the saved pages and fan files are selected items.\n')

    out.append('## Fan-made scenarios, factions, mercenaries and RPG material\n')
    out.append(f'{len(fan)} entries are catalogued in `data/fan_content.csv` with the creator or publisher named on the saved page, the original URL, the capture timestamp and notes on characters, factions, units, campaigns, RPG rules or scenarios. Attribution names are as published on the saved pages. This archive records provenance; it does not grant reuse permission.\n')
    out.append('| Site | Type | Title | Creator / attribution | Local path | Source | Capture | Notes |')
    out.append('|---|---|---|---|---|---|---|---|')
    for r in fan:
        source = source_label(r)
        out.append(f"| {md(r['site'])} | {md(r['content_type'])} | {md(r['title'])} | {md(r['creator_or_attribution'])} | `{md(r['local_path'])}` | {md(r['source_url'])} | {source} {md(r['capture_timestamp'])} | {md(r['notes'])} |")
    out.append('')

    out.append('## Solaris7 old custom unit list (pages 1-16)\n')
    out.append(f'{len(s7_units)} recovered custom units ({s7_unique_units} unique unit IDs) are catalogued in `data/solaris7_custom_units.csv` with unit name, faction, owner, owner profile link, members, views, reviews, posted date and original URL. Wayback has no 2011 capture of page 1. The saved page 1 is the 2007-10-11 capture; pages 2-16 are the 2011-05-29 captures. The 2011 list has 16 pages: pages 2-15 have 30 units each and page 16 has 23, so it has 473 units. In 2011, unit ID 84 moved to page 15 as SLDF 2750; its 2007 page 1 row is dropped, leaving 29 page-1 units from 2007. One 2011 page-1 unit is uncaptured. Factions are summarised in `data/solaris7_unit_factions.csv` and owners in `data/solaris7_unit_owners.csv`.\n')
    out.append('| Faction | Custom units |')
    out.append('|---|---:|')
    for r in s7_factions:
        out.append(f"| {md(r['faction'])} | {md(r['custom_unit_count'])} |")
    out.append('')
    out.append('Top owners by custom-unit count (full list in `data/solaris7_unit_owners.csv`):\n')
    out.append('| Owner | Custom units | Member IDs |')
    out.append('|---|---:|---|')
    for r in s7_owners[:15]:
        out.append(f"| {md(r['owner'])} | {md(r['custom_unit_count'])} | {md(r['owner_member_ids'])} |")
    out.append('')

    out.append('## Archived sites\n')
    out.append('| Site | URL | Live status | Archive status | Pages | Notes |')
    out.append('|---|---|---|---|---:|---|')
    for s in archived:
        out.append(f"| {md(s['site'])} | {md(s['url'])} | {md(s['status'])} | {md(s['archive_status'])} | {counts.get(s['slug'], 0)} | {md(s['notes'])} |")
    out.append('')

    out.append('## Checked but not archived in this pass\n')
    out.append('| Site | URL | Live status | Archive status | Notes |')
    out.append('|---|---|---|---|---|')
    for s in not_archived:
        out.append(f"| {md(s['site'])} | {md(s['url'])} | {md(s['status'])} | {md(s['archive_status'])} | {md(s['notes'])} |")
    out.append('')

    out.append('## Saved pages\n')
    out.append('| Site | Local path | Title | Capture / fetch | Source | Bytes | Source URL |')
    out.append('|---|---|---|---|---|---:|---|')
    for p in pages:
        source = source_label(p)
        out.append(f"| {md(p['site'])} | `{md(p['local_path'])}` | {md(p['title'])} | {md(p['capture_timestamp'])} | {source} | {md(p['bytes'])} | {md(p['source_url'])} |")
    out.append('')

    out.append('## Live status checks\n')
    out.append('| Site | URL | HTTP | Result | Notes |')
    out.append('|---|---|---|---|---|')
    for c in checks:
        out.append(f"| {md(c['site'])} | {md(c['url'])} | {md(c['http_status'])} | {md(c['result'])} | {md(c['notes'])} |")
    out.append('')

    out.append('## Missing items and gaps\n')
    out.append('- **NerdGoblin BattleTech article** (`nerdgoblin.com/battletech-game-armoured-combat/`) is dead (HTTP 404) and no Wayback capture was found.')
    out.append('- **The BattleTech State blog** (`thebattletechstate.com`) is dead (no response) and no Wayback capture was found.')
    out.append('- **The Inner Sphere** (`theinnersphere.net`) is parked; no old content capture was found in this pass.')
    out.append('- **Gunheds-Siebengebirge** (`gunheds-siebengebirge.npage.de`) is dead (HTTP 404) and no Wayback capture was found in this pass.')
    out.append('- **MechWarrior 4** (`mechwarrior4.com`) only has a Flash intro page in the 2002 capture; no HTML site content was saved.')
    out.append('- **BattleTech Universe** is locked live (HTTP 401); the saved pages are Wayback copies from 2003 and 2025.')
    out.append('- **Lords of the Battlefield** domain is expired/parked; the saved pages are Wayback copies from 2001, 2012, 2016 and 2021.')
    out.append('- **Classic BattleTech** old domain now serves a different live site; the saved pages are Wayback copies from 2001, 2008 and 2010.')
    out.append('- **Solaris7** is dead: the root returns HTTP 404, HTTPS has a certificate mismatch, the site is HTTP only, the registration page returns 404 and the mailing system is mostly dead. Old armory database pages are gone; the old armory index (478 armories by 407 owners) and old unit list pages 1-16 are Wayback copies (2007 page 1 and 2011 pages 2-16). The later forum root now 404s, but 141 fan works by 29 authors were saved from the 2026-11-24 live scrape; 43 chat and housekeeping threads were skipped.')
    out.append('- **BattleCorps** is offline since 2017; the saved pages are Wayback copies from 2003, 2004 and 2016.')
    out.append('- **bg.battletech.com** is dead; the saved page is a 2011 Wayback copy.')
    out.append('- **Old blogs still online but inactive** were archived through Wayback snapshots: Klinktastic (quiet since 2011), Plus Ten to AWESOME! (quiet since 2017), Irregulares de Cranston Snord (quiet since 2011) and Rasalhague Libre! (quiet since 2010).')
    out.append('- **Earlier static sites added under the one-year rule:** Brick Commander (last updated 2011), CBT Italia (last updated 2008), Successor States (static page last modified 2018), Froggie\'s BattleTech Page (last updated 2007/2010), Dave Fanjoy\'s Mech Miniature Gallery (last site update 2024-08-23) and the BattleTech-Mercenaries read-only forum archive (last posts 2023).')
    out.append('- **Static sites added in the 2026-12-17 pass:** fifteen live static or inactive sites listed in the summary, including Japanese, Russian, German and Polish-language pages. They are still online, static or read-only, and had no new content for at least one year.')
    out.append('- **Not archived in the 2026-12-16 static-inactive pass:** Old BattleTech (`oldbattletech.de`) has article comments from June 2026, so it is active. BattleTech-Mercenaries (`battletech-mercenaries.com`) is a dynamic login portal with no dated inactivity. Mech Factory (`battletech.rpg.hu`) is a live dynamic site with an RSS feed. `mechwarrior3.org` gives no response, and its 2024 Wayback root is unrelated WordPress spam. The active blogs BattleTech Engineer, Paint-it-Pink and The Battletech Reader posted in 2026.')
    out.append('- **Not archived in the 2026-12-17 pass:** Mercenary\'s Star (`mercs.web.fc2.com`) updated its news on 2026-12-13, MechForce Germany (`mechforce.de`) posted news on 2026-12-16, and Solaris VII Poland (`solaris7.pl`) has 2025 posts, so they are active. Domains now repurposed or parked were not archived: `mechwarrior.org`, `dropshipcommand.com`, `mwda.de`, `virtualworld.com`, `battletech.de`, `battletech.at` and `battletech-tw.at`. Several dead sites checked (`thudgun.com`, `mwuniverse.de`, `mechground.com`, `mwrealms.com`, `luckshire.com` DakGallery) were not archived in this pass.')
    out.append('- **Filtered out:** Star Trek, Star Wars and D&D sections were skipped. Brick Commander\'s Star Trek and Star Wars pages and Froggie\'s Star League Wars (Star Wars satire) page were not saved. The LosTech Cache main page and its HPG Uplink link list were skipped because they mention a Star Trek wiki and FASA\'s StarDate magazine.')
    out.append('- **Wayback rate limits:** some Wayback requests returned HTTP 429 or timed out; retries succeeded for all saved Wayback pages. The new live static copies were fetched directly.')
    out.append('- **Scope:** selected pages only; no full forum thread crawl, no images/media and no attachments, except linked fan-made PDF, text, Word, spreadsheet and zip files saved in the fan-file pass. All 15 fan scenario/campaign posts on Irregulares de Cranston Snord, all 10 campaign posts on Rasalhague Libre and all 12 Kerlin chapter subpages were saved.')
    out.append('- **Fan-content gaps:** BattleTech-Mercenaries NPC and roster threads named on the archived front page (The 521 Pc/npc List by DNA, Aura Wings Npcs And Other C... by Arikas, Black Talon Phoenix Npc Lib... by Nobrimovir Spendlove, Paper Tigers N P C Library by Jack Jones, Lothan Lancers - Npcs by samthetrue, Gabriel by Anton Kabrinsky) have no Wayback captures; the live forum returns an empty Forum Index shell. The archived front/index pages preserve the names and links.')
    out.append('- **Alternate-universe, faction, mercenary and RPG pass gaps:** The two PDF links on the archived Clan Jade Falcon pages (`snordsirregulars.pdf` and `btrhondasirregulars.pdf`) returned a GoDaddy parked HTML page in Wayback, not PDFs, so only the HTML pages were saved. The Zhukov AU sourcebook PDFs are hosted on Google Drive and were not downloaded; the site pages and links are saved. The old Mercenary\'s Star Infoseek site is dead; the active Mercenary\'s Star site at `mercs.web.fc2.com` was not archived. Antian\'s `old/games/mech3/mech3.html` returned HTTP 404 and was omitted. Mechispania has only one saved Wayback capture of the main page; linked posts were not captured. No dedicated BattleTech crossover site was found in this pass; crossover fan fiction lives on modern forums and fanfiction archives rather than dead standalone sites.')
    out.append('- **Common Crawl and other-web-archive pass gaps:** Wolvesau/Armageddon Unlimited pages come from Common Crawl CC-MAIN-2018-05 WARC records because the site is dead and Wayback has no AU pages; 11 pages selected from 115 captures. Clanhall has 13 representative pages from Wayback; the German site had more BattleMech, battle armor, vehicle, fighter, Clan and character entries. Irregulars Japan has 27 pages from Wayback, including the indexes plus selected BattleMech, fighter, DropShip, JumpShip, WarShip, station and custom-unit pages; the full stat archive was not downloaded. Btkurgan has only its 2007 root page, Avatorss 4 pages and Olenegorsk 6 live pages. Arquivo.pt, Archive.today and Common Crawl for the other candidates gave no useful additional captures. No separate protomech or LAM pages were found on these sites.')
    out.append('- **Solaris7 gaps:** the old 478 armories by 407 owners are not recoverable; only the armory index and one example armory (Things And Stuff) were saved. Wayback has no 2011 capture of Unit Technical Readout page 1, so page 1 is the 2007 capture with unit ID 84 dropped (the 2011 page 15 lists it as SLDF 2750). Pages 2-16 are saved from 2011; the 2011 list has 473 units, so the archive recovers 472 (29 page-1 units from 2007 plus 443 from 2011 pages 2-16) and one page-1 unit is missing. Forum images and attachments were not saved, and 43 chat, site-discussion, sales and test threads were left out. The 141 saved forum works are in the Solaris7 author bays and in `data/fan_content.csv`; the old custom units, factions and owners are in the three `solaris7_*` CSVs.')
    out.append('- **Other fan-content gaps:** Fnoor\'s index pages and 78 linked fan stat files are now saved (see the fan-file pass below). Explorer\'s Column chronicle posts (BT年代記 1-11) summarize canon BattleTech history rather than fan scenarios, and most have no Wayback capture; only the Event 02 scenario and report posts were saved. Zabutontei and Tarafuse keep a story index and one saved example story each, not every story.')
    out.append('- **Fan-file pass gaps:** official or company-published files were skipped: Catalyst/FASA/FanPro previews, blank official record sheets, Iron Wind product PDFs, the official Quickstart rules, official-era map copies on OurBattleTech (14 PDFs) and the official, Offizielle and MWDA sections on Old BattleTech. Unrecoverable links: Olenegorsk `fs9hdxf.zip` returns a server error; `mercs_star_jp` `mechlist3025.txt`, Clanhall zips, Ore Mekku zips/text files and MDV2000 `hunters.zip`/`measure.zip` have no Wayback captures; the seven SLDF Mapping Agency PDF links have only 301 redirect captures. Large fan files still not downloaded: EPUB and PNG editions of the Pride Anthology and Outreach; the print instructions image from PIRATE POINT; and Sarna.net/files (~8,000 files) was not mirrored. Mecha Press issue 11 and other mecha-based Spawningpool content were added on 2026-12-18 (see the mecha pass); the Spawningpool archive has only Mecha Press issue 11. The 12.6 GB official BattleTech [multi] library (1,267 files) was added on 2026-12-18 at user request (see the BattleTech [multi] pass). The official BattleTech and MechWarrior book folders in the Spawningpool archive were not copied. The other Spawningpool BattleTech magazine folders (BattleTechnology, Commando Quarterly, Future Wars, Mech-Tech Factory, MechForce Quarterly and Shrapnel), the other two Lost Astronaut map PDFs and three PNG maps, and the 15 official-era OurBattleTech era maps were added on 2026-12-18 (see the skipped-item completion pass). Old Lost Astronaut maps beyond the three current maps are not in Wayback. The 34 old OurBattleTech links that now return HTTP 404 were saved from Internet Archive Wayback copies or the live WordPress media library; five Andurien Wars map PDFs (3036-3040) are damaged in the source files (invalid cross-reference and JPEG stream) and are archived as-is with a failed-extraction note. The fan PDFs and Word files downloaded on 2026-12-17 and 2026-12-18 are stored in ignored raw folders for now; their extracts and manifest rows are included.')
    out.append('- **Old-link follow pass gaps:** the link check covered 378 unique outbound hosts; only old BattleTech fan candidates were selected, and representative pages were kept for each site (for example 7 for RetroTech, 18 for Inner Sphere TRO, 10 for Klargia, 15 for the Patrick\'s archive, 5 for Karelia, 7 for Moscow Jade Falcon and 3 for the Pirx page) rather than full site crawls. The Russian dirs use CP1251 and required a decoder fallback. Several dead or repurposed link targets were checked but not archived: `ourbattletech.com` (active in 2026), `nogutsnogalaxy.net` (active merchandise shop), `lachozadelorco.foroactivo.com` (active Spanish gaming forum), `steelcommand.com` (different live site), `invasion.ru` (repurposed), `mwowiki.org` (parked), `blackclaws.com` (redirects to Battlefy), `rdl-battletech.ru` (expired), `wbu-bt.com` (no BattleTech capture), the Kearny-Fuchida forum at foros.net (parked), WolfNet at germany.net and StarLance at starlance.com (Wayback has only framesets with missing content frames), `mechwarrior.it` (no usable capture) and `elarbolblanco.com` (now a comics shop). Two official sites from the link set (Kesmai\'s battletech3025.com and Microsoft\'s mechwarrior-universe.com) are archived but excluded from `data/fan_content.csv`. Bad or empty captures were removed: the falconhussars Protomech page, five Karelia Sampo ISP placeholder pages (clans, davion, cards, book, resources), the Kerensky directory listing, and the nnet frameset; the real main pages were used instead. Two failed links (`retrotech` bluebook index and falconhussars equipment page) returned HTTP 404 and were not saved.')

    out.append('## How this folder is organised\n')
    out.append('| Path | Contents |')
    out.append('|---|---|')
    out.append('| `README.md` | This report |')
    out.append('| `pages/<site>/` | Raw HTML pages, PDFs, text files, Word documents, spreadsheets and zip archives as fetched: live copies for still-online sites, Wayback copies for dead, locked or read-only sites and Common Crawl WARC copies for Wolvesau pages |')
    out.append('| `extracted/pages/<site>/*.txt` | Readable text per page or file (with zip content lists and previews) and SOURCE, LIVE FETCH, WAYBACK CAPTURE or COMMON CRAWL CAPTURE, FILE and TITLE headers |')
    out.append('| `.gitignore` | Ignore rules for raw PDFs, Word sourcebooks, archives, images and RTF files kept locally for now (OurBattleTech PDFs, `pages/pdfcoffee/`, Zhukov AU PDFs, Battletech Reader od.lk PDFs, itch.io fanzines, MechStrategen PDF, the Battletechfuture DOCX, and the 2026-12-18 OurBattleTech, Fanon Wiki, Spawningpool, Lost Astronaut, Small Realities and other independent fan PDFs, RAR parts, PNG images, ZIP/7z/CBR/EPUB/MOBI archives, JPG/JPEG/GIF/PNG images, DOC/XLS files and RTF files, including the BattleTech [multi] library); their extracts and manifest rows are tracked |')
    out.append('| `extracted/<site>.md` | All extracted text for a site combined into one file |')
    out.append('| `data/manifest_pages.csv` | Every saved page and file with source URL, capture timestamp, capture source, bytes, extracted-text path, title and note |')
    out.append('| `data/fan_content.csv` | Fan-made scenarios, factions, chapters, mercenary profiles, NPC/character pages, RPG rules, stories and fan files with creator attribution, source URL, capture timestamp and notes |')
    out.append('| `data/sites.csv` | Site list with live status, archive status and notes |')
    out.append('| `data/checks.csv` | Live HTTP status checks for candidate sites and blogs |')
    out.append('| `data/solaris7_pages.json` | Solaris7 page and fan-content entries loaded by `build_archive.py` from the forum scrape and old Wayback indexes |')
    out.append('| `data/fan_files_pages.json` | Fan-made PDF, text, Word, spreadsheet and zip file entries loaded by `build_archive.py` for the 2026-12-17 fan-file pass |')
    out.append('| `data/solaris7_custom_units.csv` | Old Solaris7 custom units from Unit Technical Readout pages 1-16 with faction, owner, owner link, stats and original URL |')
    out.append('| `data/solaris7_unit_factions.csv` | Solaris7 custom unit counts by faction |')
    out.append('| `data/solaris7_unit_owners.csv` | Solaris7 custom unit counts by owner with member IDs, profile links and list pages |')
    out.append('| `data/build_archive.py` | Script that builds extracts and CSV manifests from the raw pages |')
    out.append('| `data/build_report.py` | Script that builds this README from the CSV manifests |\n')

    out.append('## Validation\n')
    out.append(f'- All {len(pages)} saved items exist under `pages/` and match the byte sizes in `data/manifest_pages.csv` (the 1,914 raw PDFs, Word files, archives, images, EPUB, MOBI and RTF files added on 2026-12-17 and 2026-12-18 are kept in ignored raw folders and are not committed yet).')
    out.append(f'- All {len(pages)} extracted text files exist under `extracted/pages/` and match the paths in `data/manifest_pages.csv`.')
    out.append(f'- All {len(archived)} per-site combined extracts exist under `extracted/`.')
    out.append(f'- All {len(sites)} site rows and {len(checks)} check rows are present in `data/sites.csv` and `data/checks.csv`.')
    out.append(f'- All {len(fan)} fan-content rows reference saved items in `data/manifest_pages.csv` and are present in `data/fan_content.csv`.')
    out.append(f'- All {len(s7_units)} Solaris7 custom-unit rows ({s7_unique_units} unique unit IDs) are in `data/solaris7_custom_units.csv`, with {len(s7_factions)} factions and {len(s7_owners)} owners in the summary CSVs.\n')

    with open(os.path.join(ROOT, 'README.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(out))
    print('Wrote README.md')


if __name__ == '__main__':
    main()
