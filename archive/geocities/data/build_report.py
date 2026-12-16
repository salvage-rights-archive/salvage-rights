"""Generate README.md, images/IMAGE_SOURCES.md and data/mordel-check.md for archive/geocities."""
import os, csv, io, collections

ROOT = 'C:/repo/salvage-rights/archive/geocities'
def read_csv(rel):
    with open(os.path.join(ROOT, rel), encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))

pages = read_csv('data/manifest_pages.csv')
images = read_csv('data/manifest_images.csv')
units = read_csv('data/mordel-check.csv')
refs = read_csv('data/mordel-check-referenced.csv')
def read_opt(rel):
    p = os.path.join(ROOT, rel)
    return read_csv(rel) if os.path.exists(p) else []
other_pages = read_opt('data/other-pages.csv')
other_linked = read_opt('data/other-pages-linked.csv')
other_images = read_opt('data/other-images.csv')
textfiles = read_opt('data/textfiles.csv')
omega_units = read_opt('data/textfiles-omega-units.csv')
pc = collections.Counter(r['site'] for r in pages)
ic = collections.Counter(r['site'] for r in images)
uc = collections.Counter(r['site'] for r in units)
rc = collections.Counter(r['mordel_result'] for r in units)

def md(s):
    return str(s).replace('|', '/').replace('\n', ' ').strip()

# ---------------- combined index (Geocities + textfiles.com) ----------------
other_title_by_url = {r['original_url']: r.get('title', '') for r in other_pages}
linked_preview_by_url = {r['source_url']: r.get('preview', '')[:120] for r in other_linked}
combined_rows = []
for r in pages:
    title = other_title_by_url.get(r['source_url']) or linked_preview_by_url.get(r['source_url']) or r['local_path'].replace('\\', '/').rsplit('/', 1)[-1]
    combined_rows.append({
        'source': 'Geocities', 'collection': r['site'], 'item_type': r['kind'],
        'local_path': r['local_path'].replace('\\', '/'), 'title': title,
        'author_or_source': '', 'original_date': '',
        'source_date_or_capture': r['capture_timestamp'], 'bytes': r['bytes'],
        'source_url': r['source_url'],
    })
for r in images:
    combined_rows.append({
        'source': 'Geocities', 'collection': r['site'], 'item_type': 'image/media',
        'local_path': r['local_path'].replace('\\', '/'),
        'title': r['local_path'].replace('\\', '/').rsplit('/', 1)[-1],
        'author_or_source': '', 'original_date': '',
        'source_date_or_capture': r['capture_timestamp'], 'bytes': r['bytes'],
        'source_url': r['source_url'],
    })
for tf in textfiles:
    combined_rows.append({
        'source': 'textfiles.com', 'collection': 'textfiles', 'item_type': 'text document',
        'local_path': tf['local_path'], 'title': tf['title'],
        'author_or_source': tf['author'], 'original_date': tf['date'],
        'source_date_or_capture': tf['lm'], 'bytes': tf['bytes'],
        'source_url': tf['source_url'],
    })
combined_rows.sort(key=lambda r: (r['source'], r['collection'], r['local_path']))
combined_master = [r for r in combined_rows if r['item_type'] != 'image/media']
ci_fields = ['source', 'collection', 'item_type', 'local_path', 'title', 'author_or_source',
             'original_date', 'source_date_or_capture', 'bytes', 'source_url']
with open(os.path.join(ROOT, 'data', 'combined-index.csv'), 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=ci_fields)
    w.writeheader()
    w.writerows({k: r.get(k, '') for k in ci_fields} for r in combined_rows)

# ---------------- images/IMAGE_SOURCES.md ----------------
im = ['# Image and media sources\n',
      'Every downloaded image, animation and audio clip is listed here with the Wayback capture timestamp and the original URL it came from. The files themselves are in `images/<site>/`. The same data is in `data/manifest_images.csv`.\n',
      '| Site | Local file | Source URL | Capture timestamp | Bytes |',
      '|---|---|---|---|---|']
for r in images:
    im.append(f"| {r['site']} | `{md(r['local_path'])}` | {r['source_url'] or '(original URL not recorded)'} | {r['capture_timestamp'] or '?'} | {r['bytes']} |")
open(os.path.join(ROOT, 'images', 'IMAGE_SOURCES.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(im) + '\n')

# ---------------- data/mordel-check.md ----------------
SITE_LABEL = {
    'bofh_tk': 'Krystopher Destraa / bofh_tk',
    'tgsofgc': 'The Great Slayer of Gelatinous Cubes / tgsofgc',
    'kioshii': 'Koichi Ishitandai & Jason Caesar / Kioshii Net',
    'lordjim13': 'LordJim13',
    'timesquare_7105': 'TimesSquare/Hangar/7105 (Greg Hansen)',
}
ORDER = ['bofh_tk', 'tgsofgc', 'kioshii', 'lordjim13', 'timesquare_7105']

def unit_table():
    out = ['| Unit | Model | Claimed type | Tons | Recovered content | Mordel result | Mordel match | Type check and notes |',
           '|---|---|---|---|---|---|---|---|']
    for site in ORDER:
        sub = sorted([r for r in units if r['site'] == site], key=lambda r: (r['unit'].lower(), r['model'].lower()))
        out.append(f'\n**{SITE_LABEL[site]} — {len(sub)} unit records**\n')
        out.extend(['| Unit | Model | Claimed type | Tons | Recovered content | Mordel result | Mordel match | Type check and notes |',
                    '|---|---|---|---|---|---|---|---|'])
        for r in sub:
            match = '—'
            if r['mordel_match']:
                match = f"{r['mordel_match']} ({r['mordel_unit_type']}, {'canon' if r['mordel_canon'] == 'yes' else 'non-canon'})"
            tnotes = md(r['type_check'])
            if r['notes']:
                tnotes += ' — ' + md(r['notes'])
            if len(tnotes) > 320:
                tnotes = tnotes[:317] + '...'
            rec = md(r['stats_recovered'])
            if len(rec) > 180:
                rec = rec[:177] + '...'
            out.append(f"| {md(r['unit'])} | {md(r['model']) or '—'} | {md(r['claimed_type'])} | {md(r['tons']) or '—'} | {rec} | {md(r['mordel_result'])} | {md(match)} | {tnotes} |")
    return '\n'.join(out)

check_md = ['# Mordel check — full table\n',
            'Units checked against the Mordel\'s Bar & Grill catalogue (mordel.net API, 57,501 records pulled 2026-12-15). Matching is by normalised exact unit name + model (or name only where the page gives no model; those are flagged "name match only"). The same data with full notes is in `data/mordel-check.csv`.\n',
            '| Result | Units |', '|---|---|',
            f"| Not on Mordel | {rc.get('Not on Mordel', 0)} |",
            f"| On Mordel — canon | {rc.get('On Mordel - canon', 0)} |",
            f"| On Mordel — non-canon | {rc.get('On Mordel - non-canon', 0)} |",
            f"| On Mordel (name match only) — non-canon / identity unconfirmed | {rc.get('On Mordel (name match only) - non-canon (identity unconfirmed)', 0)} |",
            f"| On Mordel (name match only) — canon | {rc.get('On Mordel (name match only) - canon', 0)} |",
            f"| **Total** | **{len(units)}** |\n",
            unit_table() + '\n']
open(os.path.join(ROOT, 'data', 'mordel-check.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(check_md))

# ---------------- README.md ----------------
def site_pages(site):
    return [r for r in pages if r['site'] == site]

def plink(site, fn):
    return f'`pages/{site}/{fn}`'

readme = []
A = readme.append

A('# Geocities and textfiles.com BattleTech archive\n')
A('Archive of old fan-made BattleTech pages saved through the Wayback Machine, built from the owner\'s "Old Geocities content" list (9 named sites + the Geocities collection search for BattleTech). Everything new lives under `archive/geocities/`; no existing repo files were changed.\n')
A('**Date of work:** 2026-12-15. **Method:** raw Wayback copies fetched as `https://web.archive.org/web/{capture}id_/{original}`; capture timestamps are kept in the manifests and in the extracted-text headers. Followed links inside pages and checked the Wayback CDX index for unlinked pages and missing assets. Unit types and canon status checked against the Mordel\'s Bar & Grill catalogue (mordel.net API, 57,501 records).\n')
A('This report was extended in a second pass on the same day: the **47 other Geocities BattleTech pages** listed in `collection-search/other-pages.md` were fetched (with key linked subpages), and old BattleTech text files were sought on **textfiles.com**. A follow-up pass downloaded the archived gallery, miniature, model and CCG images plus the remaining page graphics, unit pictures, maps and covers from those pages, and translated the Spanish Compendium FAQ and German BattleTech-AG club pages. Only BattleTech / MechWarrior / related material was kept; Star Trek, Star Wars, D&D and other unrelated pages were skipped.\n')
A(f'**Combined continuation pass (2026-12-16):** the two searches were continued together from the saved state. This pass added **{len(other_pages) - 47} more Geocities main pages** and **{len(other_linked) - 115} linked pages** from the remaining collection-search hits (German Mech database, glossary, card galleries, miniatures, history pages and more), plus **{len(textfiles) - 7} textfiles.com documents** found in the cd.textfiles.com archive indexes. The report now uses one combined master list, one combined source summary and one machine-readable index (`data/combined-index.csv`) with a Source column showing Geocities or textfiles.com.\n')
A('**Image retry pass (2026-12-16):** the unsaved continuation image links were retried in small batches with pauses and retries. The queue held **606 Geocities-host links** (the old 584-item queue plus 22 linked-page image links not saved before); **448 new images were saved** and **158 links with no Wayback image capture were removed from the queue**. Five non-Geocities assets (counters, ads and a webring logo) were skipped. No links were left failed.\n')

A('## How this folder is organised\n')
A('| Path | Contents |')
A('|---|---|')
A('| `README.md` | This report: source pages, every recovered item sorted by kind, failures, counts |')
A('| `translations.md` | Non-English pages with original text and English translation side by side |')
A('| `pages/<site>/` | Raw retired pages and files exactly as fetched from the Wayback Machine |')
A('| `extracted/pages/<site>/*.txt` | Readable text per page, with SOURCE URL and WAYBACK CAPTURE header |')
A('| `extracted/<site>.md` | All extracted text for a site combined into one file |')
A('| `images/<site>/` | Downloaded images, animations and audio |')
A('| `images/IMAGE_SOURCES.md` | Where every image came from (local file, source URL, capture timestamp) |')
A('| `data/manifest_pages.csv` | Every saved page/file with source URL, capture timestamp, bytes, extracted-text path |')
A('| `data/manifest_images.csv` | Every image/media file with source URL, capture timestamp, bytes |')
A('| `data/mordel-check.csv` / `.md` | Full Mordel unit-check table, one row per unit |')
A('| `data/mordel-check-referenced.csv` | Canon chassis referenced in rosters/campaigns but not custom designs (21 rows) |')
A('| `data/BTM_Weapon_Chart.csv` | Extracted Evermore/BTM Weapon Chart spreadsheet |')
A('| `data/BTM_Logistic_Manual_V2.3.txt` | Extracted Evermore/BTM Logistic Manual text |')
A('| `data/build_archive.py`, `data/build_units.py`, `data/build_report.py` | Scripts used to build extracts/manifests, Mordel checks and this report |')
A('| `collection-search/raw_search_hits.json` | 309 unique hits harvested from the collection search |')
A('| `collection-search/other-pages.md` | 47 hand-picked other Geocities BattleTech pages with archive links (continued in `data/other-pages.csv`) |')
A(f'| `pages/other_geocities/` | Raw copies of {len(other_pages)} main Geocities pages (`og01`-`og{max(int(r["number"]) for r in other_pages):02d}`) and {len(other_linked)} fetched linked subpages (`linked/`) |')
A(f'| `extracted/pages/other_geocities/`, `extracted/other_geocities.md` | Extracted text for the {len(other_pages)} main pages and {len(other_linked)} linked subpages |')
A('| `data/other-pages.csv`, `data/other-pages-linked.csv` | Index of the other Geocities pages (what was on each) and linked subpages saved |')
A('| `data/other-images.csv` | Every saved image link (galleries, miniatures, models, CCG, page graphics, unit pictures and maps) with status, local path, source URL and capture timestamp |')
A('| `data/combined-index.csv` | Combined machine-readable index of every saved page/file, image/media file and text document; `source` column shows Geocities or textfiles.com |')
A('| `textfiles/` | BattleTech text files from textfiles.com and cd.textfiles.com, original filenames, plus `textfiles/README.md` |')
A('| `data/textfiles.csv`, `data/textfiles-omega-units.csv` | textfiles.com index (author/source, original date, server date, source URL) and 145 Omega Technical Readout design blocks |')
A('| `data/fetch_other_geocities.py`, `fetch_subpages.py`, `build_other.py`, `fetch_other_images.py`, `search_textfiles.py`, `build_textfiles.py` | Scripts for the Geocities-page, image and textfiles.com additions |')

A('\n## Combined summary by source\n')
A('| Source | Saved pages / files or documents | Images / media | Notes |')
A('|---|---|---|---|')
A(f'| Geocities | {len(pages)} | {len(images)} | Wayback Machine pages/files and media from the named sites, the 47 listed pages and the collection-search continuation pass |')
A(f'| textfiles.com | {len(textfiles)} | 0 | Old ASCII/DOC files from the textfiles.com crawl and the cd.textfiles.com archive indexes |')
A(f'| **Total** | **{len(pages) + len(textfiles)}** | **{len(images)}** | One combined master list below; images are listed in `images/IMAGE_SOURCES.md` and `data/combined-index.csv` |')
A('\n## Combined master list: saved pages, files and text documents from both sources\n')
A('| Source | Collection / site | Local path | Title / item | Author / source | Original date | Capture / date | Bytes | Source URL |')
A('|---|---|---|---|---|---|---|---|---|')
for r in combined_master:
    od = md(r['original_date'])
    if len(od) > 120:
        od = od[:117] + '...'
    au = md(r['author_or_source'])
    if len(au) > 120:
        au = au[:117] + '...'
    A(f"| {r['source']} | {md(r['collection'])} | `{md(r['local_path'])}` | {md(r['title'])} | {au or '—'} | {od or '—'} | {r['source_date_or_capture'] or '—'} | {r['bytes']} | {r['source_url']} |")
A(f"\nTotal: **{len(combined_master)}** saved items in this master list (Geocities {sum(1 for r in combined_master if r['source'] == 'Geocities')} + textfiles.com {sum(1 for r in combined_master if r['source'] == 'textfiles.com')}). The machine-readable index `data/combined-index.csv` also includes {sum(1 for r in combined_rows if r['item_type'] == 'image/media')} image/media rows.\n")

A('\n## The source pages: capture dates and what was on them\n')
A('| # | Source | Requested capture used | Saved pages/files | Images/media saved | What was on it |')
A('|---|---|---|---|---|---|')
site_rows = [
 ('1','Krystopher Destraa\'s BattleTech Archives (`geocities.com/bofh_tk/`)','20090726022328','bofh_tk','Front page is only an "under construction" notice. CDX search found the unlinked `/battlemech/` section: 22 custom TRO pages (listed 23; Wolfhunter WFH-1A not archived), 18 Inner Sphere + 4 Clan units with TRO-style stats/fluff and OmniMech alternate configs. 4 generic site graphics. Unrelated Gundam/MS, Star Trek/TSE and ezboard directories were not fetched.'),
 ('2','The Great Slayer of Gelatinous Cubes (`geocities.com/tgsofgc/custommechs.html`)','20090829101018','tgsofgc','Hub page. 11 anti-infantry light \'Mech variant detail pages, a 3025 custom-lights catalogue of 42 variants (31 listed only), 3 ProtoMechs (2 with full detail pages), custom mercenary rules (3 pages), CCG rework + box powers + Commander\'s Edition changes, fan fiction "The Alpha Corps", official WotC CCG card lists (7) and 7 fan decklists, FASA 2001 closure press release. The images saved are personal/homepage game graphics, not BattleTech art.'),
 ('3','Koichi Ishitandai and Jason Caesar (`geocities.com/Tokyo/Flats/3025/koichi/index.html`, later `kioshii.net`)','20090805082258','kioshii','Kioshi Net / Ishitandai MechWyrks. 25 custom \'Mech detail pages (stats + fluff), 14 FASA-style HTML record sheets + 2 blank templates + readme, OmniMech Bay (Kazan sheets, Karai listed), 74-entry MechWyrks catalogue, 16-page Optional Rules Compendium house-rules compilation, MPBT weapons table, 4th NSDA (Nightstalkers) pages incl. Hall of Warriors, archives, commanders, Kioshi joke bio, product/supply catalogue pages, MechMaker/novel-review forms. Site graphics/buttons/covers plus a few unit pictures and an armour diagram.'),
 ('4','LordJim13 links page (`www.geocities.com/lordjim13/btlinks.html`)','20090810060517','lordjim13','Links page + personal BattleTech pages: reviews of Mechs/weapons/tactics, Inner Sphere House/Clan Mech affiliation list, "Mk 1 OmniMech" project notes for 9 designs (full stat chart/images not archived), and a Wolf\'s Dragoons / Clan Wolf in Exile character concept ("Beowulf").'),
 ('5','AW0L / AJ "AWOL" Quest painted miniatures (`aw0l.homestead.com`)','20050210171957','aw0l','Gallery of painted BattleTech miniatures by AJ "AWOL" Quest (Mechs, Elementals/battle armour, vehicles, custom pieces), contact and links page. 152 `/files/AJ_*.jpg` images are listed as archived; download status is given in the Images section.'),
 ('6','Hyperaviator picture gallery (`www.hyperaviator.com/battletechpicsframe.htm`)','20051226080350','hyperaviator','Frame page and BattleTech hub: fan-art gallery (`btpics.html` lists 150 labelled images, 127 archived; art credited to Topgun505 / Blake Cetnar), 9 animated BattleTech GIFs, MechWarrior Advanced Rules v6.0 (Topgun505, 2004), BattleTech Game Mechanics v1.10 (Fenris, 1998), gifs/links/webrings/Odd Terrain PDF links, and archived fan program/data files (Drawing Board, MechEngineer, MechFactory, VehicleFactory3, HeavyMetal Pro MWDA roster).'),
 ('7','Esskay Industries \'Mech Warehouse (`geocities.com/crossmanfsc2003/battletech.html`)','20090807113410','crossmanfsc2003','Weight-class pages (18 HTML pages) for 20-75 ton Mechs and a rules page with "Silhouette BattleMechs" house rules (Jump Jets, Limited Power Booster). All custom design downloads (`3025-XXtons.zip`) and `ISW.doc`/`ISWmod.doc` are not archived, so no unit stats/images were recovered.'),
 ('8','MERC-NET / Battletech-Mercenaries 3069 (`geocities.com/evermore_campaign/mechwarrior_database.html`)','20091027102124','evermore_campaign','Play-by-email mercenary RPG database: unit structure, MRBC listing (4 mercenary units), Crimson Legion roster + 7 NPC biographies, open contract board (10 contracts, 8 OPEN) + `Contracts.txt` (4 full contract briefs), Weapon Chart `.xls` (recovered), Logistic Manual v2.3 `.doc` (recovered), campaign/galaxy pages. Mech Database and Bounty Contracts `.xls` are not archived. Same Geocities account also holds unrelated AD&D 2e "Evermore Campaign Worlds" pages and some Star Trek files, saved separately and noted below.'),
 ('9','Greg Hansen TimesSquare/Hangar/7105 (`geocities.com/TimesSquare/Hangar/7105/battletech.html`)','20090805053047','timesquare_7105','1999 3055 campaign page: custom Mech `.zip` downloads (Hunchback Hbk-6tnk, Shadow Hawk Shd-gh, Centurion Cn9-zp, original Dwarf Dwr-kk2, Komodo Kim-2gh, plus MechWorks.zip — all Wayback 410, no stats recovered), Crossfire Commando\'s story + 2 scenarios + 5 NPCs (`tinatech.html`), 8 pictures and an `Excerpt.wav` audio clip. `embr_*` pages on the same account are unrelated Star Trek RPG pages and were skipped.'),
 ('10','Geocities collection search for BattleTech (`web.archive.org/collection-search/geocities/battletech`)','live search (no single capture)','collection-search','Search UI reports ~2,645 matches; 4 result pages were harvestable (309 unique hit records). 47 promising other Geocities BattleTech pages were listed in `collection-search/other-pages.md` and all 47 were fetched in the second pass (row 11). 6 foreign-language entries are translated in `translations.md` (Spanish novel review, German legal/webring page, German Atlas and Behemoth pages, Spanish Compendium FAQ, and German BattleTech-AG club pages).'),
 ('11','Other Geocities pages from the collection search (47 listed pages + continuation pass)','first capture reported by the search (per page, recorded in CSV)','other_geocities','All 47 listed pages were fetched in the second pass, and the 2026-12-16 continuation pass added 95 more main pages and 39 linked pages from the remaining collection-search hits (German Mech database and glossary, CCG card galleries, miniatures galleries, BattleTech history pages, CGO league pages, unit/image pages and more). Contents include custom BattleMech TRO pages (Designs of Old, Starbase 102), campaign/battle records (Linfield\'s Company, NorCal Chaos March 2002, 29th Garrison Cluster), scenarios (Jeff\'s BattleTech, Telatheon), house/campaign rules (Sasjhwa, FM: Homebrew Levels, Lone Wolf aerospace rules, Battletech Diplomacy, Toadsky TCG campaign, CGO FAQ, Dark Knights), fan art/miniature/CCG galleries (Titan O\'Connell, Battletech Miniatures, tiny gallery, 3D uniforms, CCG card scans, Lego Mechs), reference/FAQ pages (Spanish Compendium FAQ, German Atlas/Behemoth stats, league roster) and link/redirect pages. Key linked subpages were also fetched where available; see the dedicated section below.'),
]
for num, src, cap, site, desc in site_rows:
    A(f"| {num} | {src} | {cap} | {pc.get(site,0)} | {ic.get(site,0)} | {desc} |")
A(f"| | **Total saved pages/files** | | **{len(pages)}** | **{len(images)}** | Raw page/file counts include docs, text files and program ZIPs (see appendix). |")

A('\n### Page-level detail per source\n')
A('Every saved page/file is listed in Appendix A with its capture timestamp and source URL. The main page groups per site are:\n')
def pagelist(site, note=''):
    fs = sorted(p['local_path'].split('/')[-1] for p in site_pages(site))
    return note + ', '.join(f'`{f}`' for f in fs)
A('- **bofh_tk:** ' + pagelist('bofh_tk'))
A('- **tgsofgc:** ' + pagelist('tgsofgc'))
A('- **kioshii:** ' + pagelist('kioshii'))
A('- **lordjim13:** ' + pagelist('lordjim13'))
A('- **aw0l:** ' + pagelist('aw0l'))
A('- **hyperaviator:** ' + pagelist('hyperaviator'))
A('- **crossmanfsc2003:** ' + pagelist('crossmanfsc2003'))
A('- **evermore_campaign:** ' + pagelist('evermore_campaign'))
A('- **timesquare_7105:** ' + pagelist('timesquare_7105'))
A('- **collection-search:** ' + pagelist('collection-search'))
A(f"- **other_geocities ({len(other_pages)} main pages + {len(other_linked)} linked subpages):** main files `og01`-`og{max(int(r['number']) for r in other_pages):02d}` in `pages/other_geocities/` (indexed in `data/other-pages.csv`); linked subpages `subNNN_*` in `pages/other_geocities/linked/` (indexed in `data/other-pages-linked.csv`).")

# ============ RECOVERED ITEMS BY KIND ============
A('\n## Recovered items, sorted by kind\n')
A('Counts are also repeated in the closing section. "Claimed type" is the unit type the page itself gives; Mordel type is the type Mordel records.\n')

# ---- 1 Units ----
A('### 1. Units (BattleMechs, OmniMechs, ProtoMechs)\n')
A(f'Recovered **{len(units)} fan/custom unit records** (plus {len(refs)} canon chassis referenced only in rosters/notes, listed separately at the end of the Mordel section). Of these, **66 have actual stats, record sheets or design/fluff data** and **94 are names/listings only** (their download files were not archived).\n')
A('| Site | Unit records | With stats/fluff | What they are |')
A('|---|---|---|---|')
A(f"| bofh_tk | {uc['bofh_tk']} | 22 | 18 Inner Sphere + 4 Clan custom Mechs/OmniMechs; each has a full TRO-style page (Overview, Capabilities, Deployment, Variants, stats, BV, weapons) |")
A(f"| tgsofgc | {uc['tgsofgc']} | 13 | 42 custom 3025 light \'Mech variants (11 have detail pages with change lists/fluff; 31 listing only) + 3 ProtoMechs (Foster, Vapor Raven with stats/lore; Scale listed only) |")
A(f"| kioshii | {uc['kioshii']} | 31 | 25 \'Mech detail/fluff pages including 8 with FASA-style record sheets; Derailer + Kazan Prime/A/B/C/Fixed record sheets (6 more); Karai Prime/A/B/C listed only; 44 catalogue-only names from Ishitandai MechWyrks |")
A(f"| lordjim13 | {uc['lordjim13']} | 9 | Mk 1 OmniMech project notes for Nova, Stormcrow, Mad Dog, Hellbringer, Summoner, Timber Wolf, Gargoyle, Warhawk, Executioner (no full chart; Fire Moth/Kit Fox rumoured only) |")
A(f"| timesquare_7105 | {uc['timesquare_7105']} | 0 | 5 campaign custom designs (Hunchback Hbk-6tnk, Shadow Hawk Shd-gh, Centurion Cn9-zp, Dwarf Dwr-kk2, Komodo Kim-2gh) — `.zip` files not archived |")

A('\n**bofh_tk units (22, all with TRO stats/fluff):** Atlas AS5-D (100t), Atlas II AS7-O (100t OmniMech), Centurion CN10-D (50t), Centurion CN9-P (50t), Conqueror CNQ-1R (100t), Conqueror CNQ-3R (100t), Dasher IS (20t OmniMech), Fire Falcon IS (25t OmniMech), Legionnaire LGN-2D (50t), Orion ON1-S (75t), Shredder SHR-1DR (80t), Spotter SPT-1D (35t), Street Sweeper SS-1D (30t), Street Sweeper SS-1M (30t), Suppressor SPR-1 (55t), Suppressor SPR-1R (55t), Thor IS (70t OmniMech), Zeus ZEU-9H (80t); Clan: Howling Death (95t OmniMech), Jade Falcon (60t OmniMech), Ri-Star (80t), Wolverine IIC (55t). Wolfhunter WFH-1A is listed in the index but its page is not archived.\n')

A('**tgsofgc detail units (13 with stats/fluff):** anti-infantry lights COM-2Z Commando, FS9-H2 Firestarter, HER-1F Hermes, HER-2X Hermes II, HSR-300-X Hussar, JVN-6N Javelin, LCT-1A Locust, SDR-5K-2A Spider, UM-R35-10Z Urbanmech, VLK-QA-2 Valkyrie, WSP-1Z Wasp; ProtoMechs Foster (8t, Clan Coyote), Vapor Raven (5t, Clan Snow Raven). **Listing-only:** the other 31 custom lights in the 42-variant 3025 catalogue, and Scale (9t ProtoMech, Clan Star Adder). The 42-variant catalogue includes a canon-name match for Falcon FLC-4N and others; see Mordel notes.\n')

A('**kioshii units (79):** detail/fluff Mechs: Doka DOKA-1 (100t), Denzaemon ETA-1 (100t), Mizu-Gumo 2 GUMO-M (100t), Shinobi Han-Kyu HAN-Q (55t), Heracles HERC-2 (100t), Kowai (90t, + sheet), Monolith (100t, + sheet), Mizu-Gumo MZG-1 (100t), No-Dachi II / Shi-Tenshi NDA-2K (75t, + sheet), Ninja-to NIN-KX1 (85t, + sheet), Sentry I (100t, + sheet), Striker II/III/IV (75t each, + sheets), Urban Defender UDM-1A (100t), Hellstorm UDM-2A (100t), Six-Shooter / Jigai UDM-6A (100t), Six-Slasher / Kanshi UDM-6H (100t), Six-Slicer UDM-6S (100t), Rainmaker UDM-9A/9G/9M (95t each), Water Spider (100t, Clan), COM-AC Bulldog Holdout/Funshi (100t), Catapult CPLT-C1 (65t, canon preferred Mech). Record-sheet-only: Derailer (75t), Kazan Prime/A/B/C/Fixed (Clan OmniMech). Listed only: Karai Prime/A/B/C (Clan OmniMech), and 44 MechWyrks catalogue names: Aiguchi, CHI-1 Chikujo, Doku DOKU-1, Hana Dryad DOKU-JA, Dokuyaku DOKU-Y, Hinin ETA-2, GEN-0 Genkotsu, GEN-1 Genbaku, GEN-2 Genbatsu, GEN-3 Genju, GEN-4 Genki, GEN-5 Genko, GEN-6 Genkoohan, GEN-7 Genmitsu, GEN-8 Genshi, GEN-9 Genshuku-na, HAN-Q1/HAN-Q3X/HAN-QS Shinobi Han-Kyu, HAYA-1 Hayagake, Colossus, Daiichi-ni, Jeremiad, Jericoh, Megalith, Menhir, Monument, Obelisk, Tatsumaki, Geragera warau, Kakomi, Kamisori, KANI-1 Kani, KIGO-1 Kirisute-Gomen, NITO-1 Ni-To, OKU-1 Okuden, ONI-1 Oni, ONO-1 Ono, Rikishi, SEGA-1 Segaki, TATSU Tatsujin, TOGA-1 Togari-ya, TORA-1 Tora, YUKI-6 Fubuki. The full 160-row Mordel table below is the authoritative per-unit list.\n')

A('**lordjim13 units (9):** Mk 1 OmniMechs (Nova, Stormcrow, Mad Dog, Hellbringer, Summoner, Timber Wolf, Gargoyle, Warhawk, Executioner) — variant notes only, described as restoration/house variants of canon Clan OmniMechs. **timesquare_7105 units (5):** Hunchback Hbk-6tnk, Shadow Hawk Shd-gh, Centurion Cn9-zp, Dwarf Dwr-kk2, Komodo Kim-2gh — campaign custom design files not archived.\n')
A('**Additional units on the other Geocities pages (not included in the 160-row Mordel table):** the second-pass and continuation pages add full TRO/stat pages for fan units too: **Designs of Old** has 26 custom BattleMech TRO pages (Harbringer HAR-1, HAR-1R, HAR-2A, HAR-1C, HAR-4A; Devillin DEV-1N, DEV-1V, DEV-1C; Shadow Hawk SHD-7G, SHD-7S, SHD-8S; Warlock WRL-1A, WRL-1C; Chameleon TRC-2B; Fencer FNC-1R; Gnome GNM-1; Sprite SPR-1T; BlasterMaster II BLM-2R; CityMaster CMS-1C; Maud\'Dib MDD-1B; Pheonix PHN-1X; Protonite PRO-1N; Spitting Spider SPT-1S, SPT-2S; WarMaster WMS-3R; Harbringer XX HAR-XX). **Starbase 102** has 13 custom Mech pages (Claymore, Buffalo, Excelsior, Churla, Czar, Rifleman II, Springheel, Skywalker, Comet, Sorceress, Elf, Leprechaun, Rat) plus a BTlist index (Inner Sphere weapons and equipment table). **Linfield\'s Company** has a linked Technical Readout page, **Lone Wolf\'s Den** has Mech/factory pages, and the German pages give canon stat sheets for the **Behemoth** (100t) and **Atlas AS7-K** (translated). **Ninyu Kerai** lists Mech collections on his other Geocities account. All claimed types are BattleMech unless the page says otherwise. These late additions were not run through a second Mordel match.\n')

A(f'\n**textfiles.com units and chassis (Source: textfiles.com):** the {len(textfiles)} text documents include classic Technical Readout 3025 entries for the **Wasp WSP-1A** (`textfiles/WASP.TXT`) and **Locust LCT-1V** (`textfiles/LOCUST.TXT`) with full stats, fluff and variants (author not stated; cd.textfiles.com server date 2003-06-11); the **Omega Technical Readout** (`textfiles/omegatch.txt`, {len(omega_units)} design blocks, about 130 designs per the text, Hall L. Moore III and Patrick Melody, 1992-1993); and two fan BattleMech design sheets by Nightblade (`textfiles/hellfire.mch`, `textfiles/cheetah.mch`, server dates 2001-01-05 and 2001-01-07).\n')

# ---- 2 Weapons ----
A('### 2. Weapons\n')
A('- **BattleTech Mercenaries Weapon Chart by Daniel Leth** (from Evermore; raw `pages/evermore_campaign/BTM_Weapon_Chart.xls`, extracted `data/BTM_Weapon_Chart.csv`, capture 20091027101902): Inner Sphere sheet (61 stat rows) and Clan sheet (57 stat rows) = **118 weapon/equipment stat rows** covering energy, ballistic, missile, artillery and equipment. Specialty munitions rules included: AC **Armor Piercing, Flechette, Incendiary, Precision**; missile **Flare LRMs, Fragmentation LRMs/SRMs, Incendiary LRMs, Inferno SRMs, Semi-Guided LRMs, Swarm LRMs, Swarm-I LRMs, Thunder LRMs, Thunder-Augmented, Thunder-Inferno, Thunder-Vibrabomb, Thunder-Active**; artillery **Arrow FASCAM, Inferno-IV, Vibrabomb-IV, Arrow munitions**; plus equipment rows such as Double/Single Heat Sink, TAG, Light TAG and Jump Jet.\n')
A('- **MPBT weapons table** (`pages/kioshii/q2_mpbt_weapons.htm`, `k_mpbtweapons.htm`; captures are in Appendix A/manifest): **17 weapons** with damage, delay, heat, range, class, tons, ammo — Autocannon/2, /5, /10, /20, Machine Gun, Flamer, Large Laser, Medium Laser, Small Laser, PPC, LRM-5, LRM-10, LRM-15, LRM-20, SRM-2, SRM-4, SRM-6. (A canon-vs-MPBT conversion table "in cooperation with the DCMS 4th NSDA".)\n')
A('- **Koichi/Jason Optional Rules Compendium — Weapons and Equipment page** (`pages/kioshii/q2_weapons.htm`, capture 20010529110156): Adjacent Ammo, Artemis III, Artemis IV, Carrots (joke rule), Chaingun, Conventional Missiles, Deflector Shields, EMP Cannon, EMP Missiles, FSDS Rounds, Gauss Rifle variants, Grenade Launcher, Hands, IFF, IR Laser, Manrikigusari (chain flail, full stats/rules), Microwave Laser, Mine Dropper, Reinforced Fist, Rockets, Sabot Rounds, Hand-held Shields, Smoke Screens, Split Allocations (AC/20 crit splitting), Swords, Tesla Cannon (Lightning Gun), Tetsubo, Underwater weapon ranges, XRMs. The Dropship page also has an Ultra AC-2/10/20 table (heat, fire factors, range, tons, cost, MPV).\n')
A('- **Hatchets and melee weapons** (`pages/kioshii/q2_hatchet.htm`, capture 20010526111805): Battle Mace, Ono battleaxe, small hatchets, Naginata, Swords, Tetsubo, Manrikigusari.\n')
A('- **ProtoMech sample, Shioki** (`pages/kioshii/q2_protomek.htm`): Streak SRM-2 x2 with ammo and SRM-2 with ammo, plus tonnage/armour breakdown.\n')
A('- **Unit-specific weapon loadouts** for all 66 stat\'d units (Bofh TRO armament lines, Koichi Mech weapons, Kazan/Derailer sheets, TG change lists, Foster ATM-3, Vapor Raven ER Small Laser) are in the `Recovered content` column of the unit table and in each raw page.\n')
A('\n- **Second-pass pages (47 other Geocities pages):** unit pages from Designs of Old and Starbase 102 give full armament lines for 39 custom Mechs (e.g. Ultra AC/20, ATM-6/12, Heavy Lasers, Light Gauss Rifle, Sniper Cannon, MRM launchers, XXL/XL engines, C3/TAG/Beagle/NARC electronics), and the Starbase 102 `BTlist.html` page is an Inner Sphere weapons/equipment table (energy, ballistic, missile, equipment; sourced from BattleTech Compendium, Tactical Handbook, Maximum Tech and Unbound); the German Behemoth page lists twin Gauss rifles, large/small pulse lasers and Gauss ammo; the Atlas AS7-K page lists Gauss rifle, LRM-20, ER large/medium lasers and AMS. See the 47-pages section and unit pages.\n')

A('\n**textfiles.com weapons and equipment rules (Source: textfiles.com):** `textfiles/BTECHWEP.DOC` (new in this pass; author not stated; cd.textfiles.com server date 2003-06-11) gives fan rules and tables for the Anti-Missile System, Arrow IV, ER Large Laser/PPC, Gauss Rifle, KWI Ultra Autocannon 5, LB 10-X Autocannon, one-shot missile packs, pulse laser, Streak SRM-2, Swarm and Thunder LRMs, Artemis IV, Beagle Active Probe, Guardian ECM, MASC, NARC beacon, CASE, double heat sinks, Endo Steel, ferro-fibrous armour and XL engines. The Omega Rules (`textfiles/omegarul.txt`) and Matt Murphy\'s Additional Rules (`textfiles/batlslau.txt`) add many more weapons and alternate ammunition types.\n')

# ---- 3 Equipment ----
A('### 3. Equipment\n')
A('- **Armour rules and gear** (`pages/kioshii/q2_armour.htm`, capture 20020318155713): Deflector Shields, Double-Armour, External Armour, Ferro-Fibrous (unofficial + damage variants), Hardened / Patchwork Armour clarifications, Electromagnetic Shields, Hand-held Shields, Overbuying armour. **Weapons page equipment:** Chaingun, Conventional Missiles, IFF, IR Laser, Mine Dropper, Rocket, Tesla Cannon, XRMs, Artemis III/IV, Gauss variants, under-water gear rules.\n')
A('- **Structure, heat and actuators:** `q2_endo.htm` (Endo Steel critical spaces, capture 20010526111157), `q2_critical.htm` (critical spaces), `q2_actuators.htm`, `q2_heatsink.htm` (heat-sink criticals/rules, capture 20020319150726), `q2_ferro.htm` (ferro-fibrous, capture 20010526111719).\n')
A('- **Dropships / VehiMechs / ProtoMechs / Quads:** `q2_dropship.html` (Dropship construction, vehicle bays, VTOL transport, weapon bays, Ultra ACs, weapons fire), `q2_vehimech.html` (VehiMech construction rules), `q2_protomek.htm` (ProtoMech rules + Shioki sample), `q2_quads.htm` (quad crit spaces, firing arcs, height, "Jackie Chan" maneuver and more).\n')
A('- **Physical combat gear:** `q2_physical.htm` (carrying, charging infantry swarming, lifting, mule kick, rearing, throwing; captures 2001) and hatchets page above.\n')
A('- **tgsofgc:** custom ProtoMech equipment/lore — Foster uses an **ATM-3** with 20 shots and a safer motor-signal EI analogue (43 armour); Vapor Raven has an **ER Small Laser** and jump jets (23 armour); CCG rework adds unit abilities/factions (TAG, Artillery, Active Probe, new factions/box powers — `tg_bccgmyproject.html`, `tg_bccgboxpowers.html`); mercenary support-point system (`tg_supportpoints.html`), hiring costs/availability (`tg_hiringpersonel.html`).\n')
A('- **Hyperaviator archived software/data** (`pages/hyperaviator/`): `hyprog_drawingboard2.ZIP` (contains `tdb2_0_23.zip`, `tdb2_0_10b.zip`), `hyprog_mechengineerfiles.ZIP` (MechEngPrg, patch, IS3060MechFiles), `hyprog_mechfactoryfiles.ZIP` (MechFactory 3050 IS, 2750 IS, 3050 Clan files + bt_mechfactory), `hyprog_vehiclefactory3.ZIP` (VF3 beta/patch + 2750/3025/3026/3058/3067/periphery/explorer corps/lost tech vehicular files), and `hyprog_mwda.txt` (HeavyMetal Pro BattleMech roster sheet, 31 KB, MWDA). Capture dates 20040713–20050227.\n')
A('- **BTM Logistic Manual v2.3** (`pages/evermore_campaign/BTM_Logistic_Manual_V2.3.doc`, extracted `data/BTM_Logistic_Manual_V2.3.txt`, capture 20091027101907): campaign logistics, ranks, unit rules, DMM/Alice Springs, 5% commission. `BTM_Mech_Database.xls` and `BTM_Bounty_Contracts.xls` are not archived.\n')

# ---- 4 Rules ----
A('### 4. Rules (house rules, custom systems)\n')
A('| Rule set | Source site | Files | What it covers |')
A('|---|---|---|---|')
A('| Optional Rules Compendium (compiled by Jason Caesar & Koichi Ishitandai) | kioshii | `q2_weapons.htm`, `q2_armour.htm`, `q2_hatchet.htm`, `q2_heatsink.htm`, `q2_endo.htm`, `q2_ferro.htm`, `q2_actuators.htm`, `q2_critical.htm`, `q2_damage.htm`, `q2_dropship.html`, `q2_miscrules.htm`, `q2_physical.htm`, `q2_protomek.htm`, `q2_quads.htm`, `q2_vehimech.html`, `q2_house.htm`, `q2_unknown.htm`, `q2_unknown2.htm` | 16-page house-rules compilation for FASA BattleTech: actuators, armour, crit spaces, damage/repair, dropships, endo steel, ferro-fibrous, hatchets/melee, heat sinks, misc rules (buried Mechs, C3/sensor criticals, engine-offset, twin engines, etc.), physical combat, ProtoMechs, quads, VehiMechs, weapons/equipment, plus misc pages |')
A('| MechWarrior Advanced Rules v6.0 | hyperaviator | `pages/hyperaviator/hy_houserules.htm` | By Topgun505 (8/9/2004): heat for walk/run/fire, captures, charges/rams/DFA, VTOLs, infantry vs energy, firing in/out of base contact, APCs, artillery, SEC and more |')
A('| BattleTech Game Mechanics v1.10 | hyperaviator | `pages/hyperaviator/hy_btgm.htm` | By Fenris@flash.net (1998): web calculator/tables for BattleTech mechanics |')
A('| Custom mercenary rules | tgsofgc | `tg_mercenaryrules.html`, `tg_hiringpersonel.html`, `tg_supportpoints.html` | Hiring personnel/availability/costs, variable tech support points, Mechs for sale, Table Compendium |')
A('| BattleTech CCG rework | tgsofgc | `tg_battletechccg.html`, `tg_bccgmyproject.html`, `tg_bccgboxpowers.html`, `tg_Ce_changes` (html) | Reworked CCG formulas, new unit types, affiliations, box powers, new abilities (TAG, Artillery, Active Probe), and Commander\'s Edition card functional changes |')
A('| Silhouette BattleMechs house rules | crossmanfsc2003 | `pages/crossmanfsc2003/x_rules.html` | Jump Jets, Limited Power Booster (links to ISW.doc/ISWmod.doc not archived) |')
A('| BattleTech Omega Rules, Rev. 1.2.2 | textfiles.com | `textfiles/omegarul.txt` | Hall L. Moore III with Patrick Melody (1992): replacement/expansion rules for autocannon rates of fire, missiles, infantry, vehicles and BattleMech design |')
A('| Collection of Additional Rules for BattleTech | textfiles.com | `textfiles/batlslau.txt` | Matt Murphy (1990s): 2x engines, Observer rules, structure/armour, new weapons and alternate ammunition, infantry rules |')
A('| BattleTech Weapons (fan weapon/equipment rules) | textfiles.com | `textfiles/BTECHWEP.DOC` | New in this pass: fan rules for Anti-Missile System, Arrow IV, Gauss Rifle, Ultra/LB autocannons, Streak/Swarm/Thunder missiles, Artemis IV, Beagle, ECM, MASC, NARC, CASE, double heat sinks, Endo Steel, ferro-fibrous armour and XL engines |')
A('| Custom Mech campaign rules | timesquare_7105 | `pages/timesquare_7105/ts_battletech.html` | Greg Hansen 1999 3055 campaign: players may customise Mechs with MechWarrior characters and Engineering tech; MechWorks `.zip` missing |')
A('| Mk 1 OmniMech project notes | lordjim13 | `pages/lordjim13/lj_mk1omni2.html`, `lj_mk1omnis.html`, `lj_mk1tro.html` | Notes on original Mk 1 OmniMechs vs released 3050 versions; links to stat chart/other sites not archived |')
A('| MERC-NET campaign rules/logistics | evermore_campaign | `pages/evermore_campaign/ev_unit_structure.html`, `BTM_Logistic_Manual_V2.3.doc`, `ev_contracts.html` | Standard mech company structure (50 personnel, Dropship, 12 Mechs, Aerospace wing), logistics manual, contract system |')
A('\n- **Second-pass pages (47 other Geocities pages):** Lone Wolf\'s Den adds **aerospace fighter construction rules** (`aerobuild.txt`, `aeroclass1.txt`), production lines/R&D and factory pages; FM: Homebrew Levels essay (Level 1/2/3 definitions); Sasjhwa\'s Eastside Gaming Guild campaign house rules; Dark Knights house rules (`rules.html`); CGO BattleTech online league FAQ; Toadsky\'s TCG War Campaign rules; Battletech Diplomacy rules/unit pages; 29th Garrison Cluster rules/downloads pages; the 26 Designs of Old pages and 13 Starbase 102 pages list custom equipment (XXL engines, Heavy Lasers, ATM launchers, C3/TAG/Beagle, Sniper Cannon, etc.); the Spanish FAQ translates the BattleTech Compendium FAQ (15 KB); German BattleTech-AG club pages (Ordnung etc.) saved.\n')

# ---- 5 Scenarios & campaigns ----
A('### 5. Scenarios and campaigns\n')
A('- **MERC-NET / Battletech-Mercenaries 3069 (Evermore)** — PBEM mercenary campaign. `ev_contracts.html` (capture 20091027102124) lists 10 contracts: Free Worlds League / Anonymous / Guerrilla Warfare / 8 Months / Crimson Legion & Shadow Lancers (assigned); Comstar Explorer Corps / Security Duty / 12 Months / Restless Souls (assigned); Lyran Alliance / LAAF / Garrison Duty / 6 Months / OPEN; Federated Commonwealth / CCAF / Diversionary Raid / 6 Months / OPEN; Draconis Combine / DCMS / Garrison Duty / 10 Months / OPEN; Draconis Combine / DCMS / Riot Duty / 4 Months / OPEN; Federated Commonwealth / Federated Commonwealth / Garrison Duty / 12 Months / OPEN; Free Worlds League / Free Worlds League / Garrison Duty / 6 Months / OPEN; Outworlds Alliance / DCMS / Objective Raid / 4 Months / OPEN; Federated Commonwealth / DCMS / Objective Raid / 6 Months / OPEN. **`ev_Contracts.txt`** has 4 full briefs: (1) Draconis Combine, Minor Raid, 4 months, 1 company, 10,000,000 c-bills, target \'Mech factory at Lands End; (2) Duchy of Small (Chaos March), Supply Raid, 3 months, 5,000,000 c-bills; (3) Gan Singh, Styk Commonality (Chaos March), Garrison Duty, 6 months, 12,000,000 c-bills; (4) Bryant (Chaos March), Security Duty, 4 months, 10,000,000 c-bills; followed by 4 blank contract forms. `ev_mechwarrior_join.html` is the recruitment form; `ev_mechwarrior_history.html` is the 3069 setting history; `ev_mrbc_listing.html` lists 4 merc units.\n')
A('- **Crossfire Commando\'s (TimesSquare/Hangar/7105)** — `pages/timesquare_7105/ts_tinatech.html` (capture 20090805053048): unit history from Chris Crossling onward ("Future spce of Crossfire Commando\'s web-site") plus two scenarios: **"Their first challenge!"** (simulator bet against a rival, last 50,000 C-bills at 200 C-bills/hr per sim pod) and **"The Price of Freedom"** (9-month garrison contract via Griff\'s old contact).\n')
A('- **The Alpha Corps (tgsofgc)** — `pages/tgsofgc/tg_btfanfic.html` + `tg_bs_lore1.txt`: fan-fiction mission/story (not a playable scenario): Clan Blood Spirit secret colonist program, six self-sustaining groups sent out 3058–59; 14 Mechs, 20 vehicles, 20 aerospace fighters in the latest group. Drawing Board record-sheet zip (`Drawing Board Files.zip`) is not archived.\n')
A('- **Campaign and scenario material on the 47 other Geocities pages (fetched in the second pass):** **Jeff\'s BattleTech Page** — "Resevoir Raid" scenario for the 2nd edition boxed set plus excerpts from George MacDonald\'s "Battledroids Variants" (Space Gamer #75, July/Aug 1985), with linked scenario1.html and droidvariants.html; **Telatheon\'s BattleTech** — fan scenarios for BattleTech, AeroTech 2/BattleSpace and BattleForce 2, including The Sword & the Dragon, Trashcan Rumble, Hide and Seek, The Jaguar in Hiding, The Iron Fist, Counterattack, Cleanse pt. 1/2 and AT2 Scenario Types (linked scenario pages); **Linfield\'s Company** — campaign history, in-character battle record 3059-3060 (3059 = 1999, 3060 = 2000) and Technical Readout page; **Northern California BattleTech Group** — Chaos March campaign starting May 2002 with faction pages for ComStar, Federated Suns, Lyran Alliance, Draconis Combine, Capellan Confederation, Wolf in Exile and Ghost Bear; **29th Garrison Cluster (Clan Nova Cat)** — fan unit composition (Command, Attack Alpha/Beta/Gamma, Supernova, Recon), history and downloads; **Battletech Diplomacy** — Diplomacy/BattleTech hybrid rules and position pages; **Toadsky\'s TCG War Campaign** — Toadsky\'s Standard Rules 1.0; **BattleTech SimPod** — update notes mention BattlePack: Ronin Wars (links missing in capture); **Sasjhwa\'s campaign house rules** and **FM: Homebrew Levels** essay.\n')

# ---- 6 NPCs ----
A('### 6. Non-player characters and people\n')
A('- **Evermore / MERC-NET (Crimson Legion and other mercenary units):** 7 full NPC biographies — Captain Andrew "BIG DOG" Montgomery (Crimson Legion CO), Captain Azameth "ICEHAWK" Crimson (ex-2nd Donegal Guards), Lieutenant Senior Grade Calvin "REAPER" Berry, Sergeant Corrigan "CATALYST" Danroth, Staff Sergeant Damion Fox "GRAY FOX" McKlain (Clan Jade Falcon origin), Private Kurt "BRAVEHEART" Eisenhorn, Private Yosho "VAGRANT" Akaji. Roster also names pilots Joshua Beckett (Lineholder), Dominic Greene (Victor), Jackson Hale (Awesome), Yun Ryoken (Orion), Kenshiro Tanaka (Hitman), Mech Helman (Chimera), with 2 OPEN Mech slots and support/Union Dropship/Master Tech/Aero Wing slots. MRBC listing adds Crater Dogs CO Kyao Xaing / XO Washus Briones, Restless Souls Xavier Steele / Brandi Rodriguez, Shadow Lancers Micah Kerren / Woochyna Myhaylovych. General Dalton Cameron is quoted on the main page.\n')
A('- **TimesSquare / Crossfire Commandos:** Chris Crossling (founder, died saving his warriors), Sandra "Sandragon" Crossling (daughter, commander), Griffic "Griff" Lasuns (Sergeant XO), George "Jungleman" Campos (Corporal, elite MechWarrior), Rubric "Cube" (Private, MechWarrior).\n')
A('- **Koichi / DCMS 4th NSDA "Nightstalkers":** Hall of Warriors features 11 joke/character bios — Keisuke Kage (founder, Chu-i), Kioshi Ishitandai, Werewolfe, Reverend Dan, Lucien Drawde, Deadeye, Neko no Nemaki (pilots a Catapult K2), A. Leon, Jason Caesar, Jabba the Mutt, Lani Inverse — plus a long roster of pilot names (Wilk Roberts, Ian Quinn, Mishiranuhito Aijin, etc.). 4th NSDA history names Chu-i Keisuke Kage, Tai-sa Toyoma and the 2nd regiment; unit called "Death’s Angels".\n')
A('- **LordJim13:** "Beowulf" character concept (Wolf\'s Dragoons / Clan Wolf in Exile, Warhammer 6K etc.) on `lj_battletech.html`.\n')
A('- **Other people:** AJ "AWOL" Quest (miniature painter, AW0L), Topgun505 and Blake Cetnar (Hyperaviator art/house rules), Daniel Leth (BTM Weapon Chart), Jason Caesar & Koichi Ishitandai (Kioshi Net, rules compilation, product master list).\n')
A('\n- **Second-pass pages (47 other Geocities pages):** Stanley Wilhelm (Ninyu Kerai), Keith (Starbase 102), the Designs of Old author (Polytechnic Weapons and Armor Company), Derek Schin (Lego Mechs), Mark "H20rat" Valentine (3D uniforms), Titan O\'Connell (art galleries), Robert (29th Garrison Cluster), Reevan McKay (MechWarrior RPG guide), "Nightblade" etc. (see textfiles section), Bob "D-Tales" Talbot (CGO league), Toadsky / r_f_wehringer (Vienna CCG), Sasjhwa and Artimius Linfield / Shadia Linfield (Linfield\'s Company), Jeff Rients (Jeff\'s BattleTech Page), Terren Bruce "Tel Hazen", "Turkina", "Icehellion", Steven Rockwell "Cadet2002" (scenario authors), Jan Reidemeister (German Atlas page) and Anton Reichl (German ring page).\n')

# ---- 7 Images ----
A('### 7. Images, animations and audio\n')
A(f'**{len(images)} media files are saved** in `images/<site>/`. Every file\'s original URL and capture timestamp is in **`images/IMAGE_SOURCES.md`** and `data/manifest_images.csv`. Summary by site:\n')
A('| Site | Saved media files | What was recovered |')
A('|---|---|---|')
img_desc = {
 'aw0l': 'Photos of AJ "AWOL" Quest\'s painted BattleTech miniatures: Mechs (Clan and Inner Sphere), Elementals/battle armour, vehicles (LRM Carrier, Regulator, Warrior VTOL, etc.), custom pieces, plus page banners/buttons like `BTech.jpg`, `wanted.jpg`, `links.jpg`.',
 'hyperaviator': 'Fan artwork from `btpics.html` (Topgun505 / Blake Cetnar gallery: Mechs in hangars, drop launches, battles, landscapes — e.g. `MadcatHangar.jpg`, `madcat_pond.jpg`, `ThorFires.jpg`, `VultureMissiles.jpg`, `ArticStrike.jpg`), 9 animated BattleTech GIFs (`atlas.gif`, `awesome-anim.gif`, `MadCat_smoke.gif`, `Masakari.gif`, `Raven.gif`, `stiletto.gif`, `Vulture.gif`, `WarHammer.gif`, `zeus.gif`), plus `mariklogo.jpg` and misc. 2 of 127 gallery images failed (see gaps).',
 'kioshii': 'Mostly site graphics: navigation buttons, book-cover thumbnails, unit icons and badges (`mechwyrks.gif`, `ishitandai.gif`, `armourdiagram.gif`, `gumo-m.gif`, `monolith.gif`, `catapult.gif`, `acplt-c1.gif`, etc.). These are not record-sheet pictures; the record sheets are HTML pages.',
 'tgsofgc': 'Homepage/personal images only (game wallpapers and buttons: Railroad Tycoon, Mega Man, Zelda, Quake, SimCity, banner2.jpg, etc.). No BattleTech art files were saved from this site — its unit record sheets were in non-archived ZIPs.',
 'evermore_campaign': 'Banner, ComStar emblem, `cameron.jpg` portrait, `Mech.jpg`, `mechpic3.jpg`, `mechbanner.jpg`, `PLATEOX2.jpg`, `dynamicsims1.gif`.',
 'timesquare_7105': '8 BattleMech pictures (`wolfhound.jpg`, `PhoenixHawk.jpg`, `Wolftrap.jpg`, `Clint2.jpg`, `MadCat_smoke.gif`, `vulture.jpg`, `r53.gif`, `bg22.gif`) plus `Excerpt.wav` audio clip.',
 'bofh_tk': '4 generic site graphics only (`grid.jpg`, `alertred.gif`, `flash.gif`, `under.construction.gif`); no unit art found.',
 'lordjim13': 'No images saved (chart JPEG linked on Mk 1 page not archived).',
 'crossmanfsc2003': 'No images found/pages contained none.',
 'collection-search': 'None (search hit metadata only).',
}
for site in ['bofh_tk','tgsofgc','kioshii','lordjim13','aw0l','hyperaviator','crossmanfsc2003','evermore_campaign','timesquare_7105','collection-search']:
    A(f"| {site} | {ic.get(site,0)} | {img_desc[site]} |")
A(f"| other_geocities | {ic.get('other_geocities',0)} | Galleries, miniatures, models, CCG cards, page graphics, unit pictures and maps from the other Geocities pages; {sum(1 for r in other_images if r.get('status') in ('ok','cached'))} of {len(other_images)} saved image links (details below). |")
# ---- 7 Images (continued) ----
image_cat_labels = [
 ('art_galleries', 'Titan O\'Connell art galleries'),
 ('miniatures', 'Battletech Miniatures gallery'),
 ('miniatures_tiny', 'tiny BattleTech photo gallery'),
 ('uniforms', '3D Battletech Uniforms gallery'),
 ('ccg', 'BattleTech CCG card-image pages'),
 ('lego_mechs', 'Lego BattleMech model photos'),
 ('content_pictures', 'Unit pictures, maps, covers and content art'),
 ('page_graphics', 'Page graphics (backgrounds, logos, buttons, icons, borders)'),
]
oi_ok = [r for r in other_images if r.get('status') in ('ok', 'cached')]
oi_fail = [r for r in other_images if r.get('status') == 'failed']
cat_bits = []
for cat, label in image_cat_labels:
    saved = sum(1 for r in oi_ok if r.get('category') == cat)
    checked = sum(1 for r in other_images if r.get('category') == cat)
    cat_bits.append(f'{label}: {saved}/{checked}')
key_examples = []
for key_url, key_label in [
 ('http://de.geocities.com/reidemei/bt/mechs/atlas.jpg', 'German Atlas picture'),
 ('http://geocities.com/Area51/2941/BEHEMOTH.JPG', 'Behemoth picture'),
 ('http://geocities.com/neo_god_nataku/ismap1a.gif', 'Inner Sphere map'),
 ('http://www.geocities.com/elbola1/Centermap.jpg', 'Diplomacy center map'),
 ('http://geocities.com/Area51/Shadowlands/1956/union.jpg', 'Union dropship picture'),
 ('http://geocities.com/the_devillin/timbermech.jpg', 'Timber Wolf art (recovered by CDX recheck)'),
 ('http://www.geocities.com/lgpaladin2/wolverine.jpg', 'Wolverine roster portrait (recovered by CDX recheck)'),
]:
    krow = next((x for x in oi_ok if x.get('source_url') == key_url), None)
    if krow:
        key_examples.append(f"{key_label} (`{krow['local_path']}`)")
key_text = (' Key examples saved: ' + '; '.join(key_examples) + '.') if key_examples else ''
A(f'\n**Images from the other Geocities pages:** **{len(oi_ok)} image files were saved** under `images/other_geocities/` from the deferred galleries and from the remaining page graphics, unit pictures, maps and cover art (`{max(0, len(oi_ok) - 428)}` added by the 2026-12-16 continuation and image retry passes on top of 428 from the second pass). All **{len(other_images)} image links** in the manifest are saved. A CDX recheck recovered 2 earlier captures (the Timber Wolf art and the Wolverine roster portrait); 186 earlier links and 158 links from the continuation retry pass with no Wayback capture were removed from the manifest. Saved by group: ' + '; '.join(cat_bits) + '.' + key_text + ' Original URLs, capture timestamps and bytes are in `images/IMAGE_SOURCES.md`, `data/manifest_images.csv` and `data/other-images.csv`.\n')

# ---- 8 Other ----
A('### 8. Other recovered material\n')
A('- **textfiles.com documents (Source: textfiles.com):** `textfiles/BTECHII.DOC` (new; docs by Cuthbar Cruelhearted; cd.textfiles.com server date 2003-06-11) is a controls/command reference for BattleTech II: The Crescent Hawk\'s Revenge; `textfiles/rainda.txt` is a MechWarrior fan-fiction story by Douglas M. Warren; `textfiles/battech.sol` is a walkthrough for The Crescent Hawk\'s Revenge. Authors, source URLs, original dates and server dates are in the combined master list and `data/textfiles.csv`.\n')
A('- **tgsofgc fan fiction:** "The Alpha Corps" mission text (`pages/tgsofgc/tg_bs_lore1.txt`) + intro page (`tg_btfanfic.html`).\n- **tgsofgc CCG data:** official WotC card lists hosted as text — Arsenal, Commander\'s Edition, Counterstrike, Crusade, MechWarrior, Mercenaries, Unlimited (7 `.txt` files); 7 fan decklists with deck concepts — BoT_Comstar, fwlmdef_marik, invforc_wolf, lhurrah_jag, miscom_jag, rom_liao, secwind_kur.\n- **tgsofgc FASA press release:** `tg_fasapressrelease.html` — FASA Corp. closure announcement dated 25 January 2001.\n- **tgsofgc non-BT pages saved:** index, 30mivgames (and p2), dogs, guerillawar, battleofolympus — noted as personal/other-game pages, not BattleTech.\n- **kioshii catalogues/reference:** Ishitandai MechWyrks catalogue (`k_mechwyrks.htm`, `q2_mechwyrks.htm`), BattleTech product master list compiled by Jason Caesar (`q2_level_iii.htm`, `k_leveliii.htm`), supply/shopping pages (`k_supplies.htm`, `k_supply2.htm`, `q2_supply2.htm`), 4th NSDA pages (archives with Inner Sphere + 4th Nightstalkers history and TO&E links "BattleMech Regiment"/"Armoured Strike Cavalry", main hall, warroom, mechbay, comcentre, warriors, Kioshi joke biography), MechMaker and novel-review forms, NSDA enhanced pages (all "Enhanced Imaging" error stubs).\n- **lordjim13:** links page (`btlinks.html` — official CBT, Mechwarrior3D, Lego Mech, Sarna pictures, Hyperaviator, Kerensky Cluster, AWOL, Lords of the Battlefield, Archer\'s Miniatures, MegaMek, Chaos March, battletech-movie.com and more), reviews (`reviews.html` — Timber Wolf, Linebacker, Pouncer, Gargoyle, Warhammer, Marauder, Archer, Rifleman etc.), Mech affiliation list by House/Clan (`islist.html`).\n- **hyperaviator:** hub (`hy_Battletech.htm`), picture list (`hy_btpics.htm`), GIF list (`hy_gifs.htm`), links (`hy_links.htm`), webrings (`hy_webrings.htm`), Warhammer/Odd Terrain page (`hy_WKOddTerrain.htm`, PDF link not archived), MechWarrior page, frames; program/data ZIPs and MWDA HeavyMetal roster listed under Equipment.\n- **aw0l:** contact/links (`p5.html`), gallery index; painted-miniature photos under Images.\n- **timesquare_7105:** audio `images/timesquare_7105/Excerpt.wav`; `ts_tinatech.html` story/NPCs/scenarios.\n- **evermore_campaign:** Weapon Chart and Logistic Manual; `ev_database.html`, `ev_unit_structure.html`, `ev_links.html`, `ev_mechwarrior_mrbc_listing.html`, `ev_mrbc_listing.html`, `ev_mechwarrior_history.html`, `ev_mechwarrior_join.html`, `ev_crimson_legion_main.html` + roster; `ev_mechwarriorgalaxystats.html` (Bahamut Galaxy "Clan Wars" cluster stats, a hybrid fan setting), `ev_campaign_worlds.html`, `ev_karelpeople.html`, `ev_karelorganisations.html` (AD&D 2e Evermore fantasy worlds — unrelated to BattleTech), `ev_pos.txt` (Star Trek positions — unrelated).\n- **crossmanfsc2003:** 18 pages (index/light/medium/heavy/20–75 ton pages and rules) that describe the "Esskay Industries \'Mech Warehouse"; the downloadable custom design ZIPs and Word docs are not archived.\n- **Collection search:** 309 unique hits saved in `collection-search/raw_search_hits.json`; 47 selected pages with archive links in `collection-search/other-pages.md`; foreign pages and translations are in `translations.md`.\n')

# ---- Mordel section ----
# ---- 47 other pages + textfiles.com ----
A(f'\n## Geocities pages from the collection search ({len(other_pages)} main pages + {len(other_linked)} linked subpages)\n')
A(f'All 47 pages listed in `collection-search/other-pages.md` were fetched in the second pass, and the 2026-12-16 continuation pass added {len(other_pages) - 47} more main pages and {len(other_linked) - 115} linked pages from the remaining collection-search hits. Only BattleTech / MechWarrior material was kept. BattleTech-related linked subpages were also fetched where Wayback had them, and unrelated pages (for example the Rifts/Robotech `notes.html` linked from the Alternate Future page) were excluded. Raw files are in `pages/other_geocities/` (`og01`-`og{max(int(r["number"]) for r in other_pages):02d}` for main pages, `linked/subNNN_*` for linked subpages); extracted text is in `extracted/pages/other_geocities/` and combined in `extracted/other_geocities.md`. The index is `data/other-pages.csv`; linked subpages are listed in `data/other-pages-linked.csv` and Appendix E.\n')
A('| # | Title | Original URL (archive link) | Capture | Bytes | Linked subpages saved | What was on it | Key material recovered |')
A('|---|---|---|---|---|---|---|---|')
_lc = collections.Counter(str(r['source_page']) for r in other_linked)
for r in other_pages:
    cap = r['capture']
    url = r['original_url']
    link = f'[{url}](https://web.archive.org/web/{cap}/{url})'
    A(f"| {r['number']} | {md(r['title'])} | {link} | {cap} | {r['bytes']} | {_lc.get(str(r['number']), 0)} | {md(r['summary'])} | {md(r['key_material'])} |")
A(f'\nTotal: **{len(other_pages)} main pages + {len(other_linked)} linked subpages** saved from this group.\n')
A(f'\n**textfiles.com documents:** {len(textfiles)} old text files are saved in `textfiles/` under their original filenames. The original crawl checked 1,566 textfiles.com index pages; the continuation pass checked the cd.textfiles.com archive indexes and added four documents from the THC BBS Archive CD-ROM (`hackersencyc/PC/SOFTDOX`). Author/source, original date, server date and source URL are in the combined master list above and in `data/textfiles.csv`; long descriptions are in `textfiles/README.md`. The Omega Technical Readout was parsed into **{len(omega_units)} design blocks** in `data/textfiles-omega-units.csv` (the text says about 130 designs counting OmniMech chassis separately).\n')

# ---- Mordel section ----
A('\n## Units checked against Mordel\'s Bar & Grill\n')
A('Matching method: exact normalised match of `unit name + model` against all 57,501 Mordel catalogue records (BattleMech 50,964; Combat Vehicle 5,534; IndustrialMech 586; ProtoMech 417), pulled through the Mordel API on 2026-12-15. Where the page gives no model code only a name match is possible; those rows are explicitly marked "name match only / identity unconfirmed". The required unit type is compared with the type Mordel records. Full notes per row are in `data/mordel-check.csv`; the complete 160-row table is in Appendix C below and in `data/mordel-check.md`.\n')
A('| Mordel result | Units |')
A('|---|---|')
A(f"| Not on Mordel (page-claimed type recorded in CSV/table) | {rc.get('Not on Mordel', 0)} |")
A(f"| On Mordel — canon | {rc.get('On Mordel - canon', 0)} |")
A(f"| On Mordel — non-canon | {rc.get('On Mordel - non-canon', 0)} |")
A(f"| On Mordel (name match only) — non-canon, identity unconfirmed | {rc.get('On Mordel (name match only) - non-canon (identity unconfirmed)', 0)} |")
A(f"| On Mordel (name match only) — canon | {rc.get('On Mordel (name match only) - canon', 0)} |")
A(f"| **Total custom/fan unit records checked** | **{len(units)}** |\n")
A('**Matches on Mordel (26 records; 12 canon, 9 non-canon exact, 5 name-only):**\n')
A('- **Canon exact matches (12):** Centurion CN10-D (bofh_tk; Mordel 55t/3121 vs page 50t), Legionnaire LGN-2D (bofh_tk; canon 50t), Catapult CPLT-C1 (kioshii; 65t canon; also a non-canon CPLT-C1 record exists), Falcon FLC-4N, Firefly FFL-4A, Firestarter FS9-B, Hermes HER-1A, Hussar HSR-300-D, Mercury MCY-98, Mongoose MON-67, Thorn THE-S, Wolfhound WLF-1 (tgsofgc listing-only entries; model codes match canon units, though the page lists them in a 3025 custom-lights catalogue).\n- **Non-canon exact matches (9):** Orion ON1-S (bofh_tk), Suppressor SPR-1 (bofh_tk, **TYPE MISMATCH**, see below), Suppressor SPR-1R (bofh_tk, matches Mordel "Suppressor SPR-1-R", BattleMech), Hermes II HER-2X, Javelin JVN-13N, Locust LCT-1F, Spider SDR-5SL, Valkyrie VLK-QA-2, Wasp WSP-1X (last six from tgsofgc).\n- **Name-match-only (5):** canon Colossus (kioshii catalogue only, no model/stats); non-canon/identity unconfirmed Ri-Star and Wolverine IIC (bofh_tk), Monolith and Megalith (kioshii catalogue only).\n- **All other 134 records: "Not on Mordel"** — mostly Bofh custom variants, Koichi/Kioshii designs (Doka, Denzaemon, Mizu-Gumo, Shinobi Han-Kyu, Heracles, Kowai, Sentry I, Striker II–IV, UDM series, Water Spider, Kazan, Karai, Derailer, etc.), TG custom lights and ProtoMechs, LordJim Mk 1 Omnis and all 5 TimesSquare campaign customs. Their claimed type is in the table (almost all BattleMech / OmniMech; ProtoMech for the three TG ProtoMechs).\n')
A('**Type check result:** 159 of 160 records have a matching or non-conflicting claimed type (BattleMech/OmniMech/ProtoMech). **One type mismatch:** `bofh_tk` **Suppressor SPR-1** — page claims a 55-ton **BattleMech**, Mordel\'s non-canon record "Suppressor SPR-1" is a **20-ton Combat Vehicle**. (The page\'s SPR-1R does match a non-canon BattleMech record "Suppressor SPR-1-R", though tonnage differs: 25t on Mordel vs 55t on page.) Model-code collisions and tonnage/year differences for the other matches are noted per row in `data/mordel-check.csv`.\n')
A('**Referenced canon chassis (not custom designs) — 21 rows in `data/mordel-check-referenced.csv`:** all 21 are on Mordel as canon (Crimson Legion roster: Marauder, Lineholder, Victor, Enfield, Penetrator, Awesome, Orion, Fafnir, Hitman, Raptor, Stiletto, Chimera; Mk 1 base chassis: Nova, Stormcrow, Mad Dog, Hellbringer, Summoner, Timber Wolf, Gargoyle, Warhawk, Executioner).\n')

# ---- Gaps ----
A("\n## Failures, blocked items and gaps\n")
A("""- **Wayback rate limiting (HTTP 429/503)** slowed downloads heavily. Some queued images failed after 5 retries; the exact failed filenames are in the fetch logs kept outside the repo (the manifests contain successful downloads only). Known failures at the time of writing: 2 Hyperaviator gallery images (`sunset.jpg`, `thor_attack.jpg`) and 5 Koichi images (`bttm.gif`, `new.gif`, `campaign.gif`, `no.gif`, `utility.gif`); further failures may be visible from the per-site saved count vs queue totals (bofh 4, tg 35, koichi 93, evermore 7, greg 8, hyper 127 + 9 animations, aw0l 152, timesquare 1 wav).
- **Not archived by Wayback at all (blocked):**
  - Evermore: `BTM_Mech_Database.xls`, `BTM_Bounty_Contracts.xls`.
  - bofh_tk: Wolfhunter WFH-1A page listed in `MT_index` (Wayback 410); 22 of 23 TRO pages recovered.
  - crossmanfsc2003: all `3025-20tons.zip` ... `3025-75tons.zip` custom design archives, `ISW.doc`, `ISWmod.doc`.
  - tgsofgc: `3025CustomLights.zip`, `AntiInfantryMechs.zip`, TRO/design ZIPs, `Drawing Board Files.zip` for the Alpha Corps mission.
  - timesquare_7105: `Hbk-6tnk.zip`, `Shd-gh.zip`, `Cn9-zp.zip`, `Dwr-kk2.zip`, `Kim-2gh.zip`, `Mechworks.zip` (all Wayback 410).
  - kioshii: Karai OmniMech record sheets, `.MEP`/`NSDAmech.ZIP` files mentioned on pages, full stats chart for Mk 1 OmniMechs linked by LordJim13; NSDA "Enhanced" pages are error stubs only.
  - hyperaviator: 23 of the 150 gallery images have no Wayback capture; `WK Odd Terrain.pdf` link not fetched/archived check not done.
  - other_geocities image links: a CDX recheck recovered 2 earlier captures; 186 earlier links and 158 links from the continuation retry pass with no Wayback capture were removed from `data/other-images.csv`.
- **Collection search coverage is still only a sample:** the search UI reports ~2,645 matches; 4 result pages yielded 309 unique records. All 47 pages hand-listed in `collection-search/other-pages.md` were fetched (47/47), and the 2026-12-16 continuation pass fetched 95 more main pages and 39 linked pages from the remaining 229 unique unmatched hits. Many other hits from the ~2,645 were not reviewed; the remaining unmatched records include fan-fiction, book reviews, link lists, game cheat pages and spam pages that were left aside. Foreign-language material has 6 translated entries: the 3 earlier translated pages, the German Behemoth page, the Spanish Compendium FAQ and the German BattleTech-AG club pages; all are translated in `translations.md`, and 3 other foreign hits remain listed with links.
- **Second-pass and continuation gaps:** the 47 listed entry pages were all fetched, and 154 linked BattleTech subpages were saved (115 first pass + 39 continuation). Three discovered glossary subpages (`Area51/Chamber/8255/10.html`, `19.html`, `20.html`) returned HTTP 404 and were not saved. 18 selected linked subpages from the first pass had no Wayback capture and are missing: Linfield's TRO `battletechNA-001.html`; NorCal's `Davion.htm` and `GhostBear.htm`; Ninyu Kerai's `clanmec1.html`, `clanmec2.html`, `PersMechs.html`; 10 `jade_rogue` reference pages (history 1-3, cheats, clan/is crests, editors, maps, patches, sitemap); `fedcom_regular/battlemech.html`; and German `phil1.htm`. The LAM Factory frameset content (`header.html`, `menu.html`, `lam.html`) was not captured; the Alternate Future `notes.html` was a Rifts/Robotech page and was excluded; Snowridr's reference files (PDF/XLS/DOC), Battletech Diplomacy's `BattletechDiplomacyRules.txt`, Ninyu Kerai's design ZIPs and Ral Partha product pages were left as links. The images from these pages (galleries, miniatures, models, CCG cards, page graphics, unit pictures, maps and covers) were fetched where Wayback had them; see the Images section and `data/other-images.csv` for saved files.
- **Continuation image retry pass (2026-12-16):** the unsaved continuation image queue was retried in small batches with pauses and retries. The queue held 606 Geocities-host links (584 from the old queue plus 22 linked-page image links not saved before): **448 images were saved** and **158 links had no Wayback image capture and were removed from the queue**. Five non-Geocities assets (counters, ads and a webring logo) were skipped. No links were left failed. The saved images cover miniatures (`SoHo/Coffeehouse/3552/battletech/`), book covers/gallery art (`reidemei`), unit pictures and page graphics.
- **textfiles.com limits:** the original crawl checked 1,566 textfiles.com index pages and found 7 files; the continuation pass checked the cd.textfiles.com archive indexes and found 4 more documents in the THC BBS Archive CD-ROM (`hackersencyc/PC/SOFTDOX`). This is not a full-text search of every textfiles.com or cd.textfiles.com file, and 3 of the 11 saved files are a fan-fiction story or game reference/walkthrough rather than rules/units.
- **Unrelated material on the same accounts:** AD&D 2e Evermore Campaign Worlds pages, Star Trek/USS Cerberus/embr pages, e-zines, personal game pages and the Rifts/Robotech notes page were left aside or excluded; they are not BattleTech fan material.
- **Notes on interpretation:** "Not on Mordel" means no exact name+model record was found in the Mordel catalogue on 2026-12-15, not that the design is undocumented elsewhere. The TG 3025CustomLights listing only gives name/model, so stats (and therefore design validity) could not be checked. Three Koichi catalogue-only names are marked name-match-only.
""")

# ---- Counts ----
A('\n## Counts at the end\n')
A(f'- **Saved pages/files:** {len(pages)} total — ' + ', '.join(f'{k} {v}' for k, v in sorted(pc.items())) + '.\n')
A(f'- **Saved media files:** {len(images)} total — ' + ', '.join(f'{k} {v}' for k, v in sorted(ic.items())) + ' (includes the 9 Hyperaviator animated GIFs and the TimesSquare WAV clip; 5 program/data files are counted under pages/files, not media).\n')
A(f'- **Units recovered:** {len(units)} fan/custom unit records — bofh_tk {uc["bofh_tk"]}, tgsofgc {uc["tgsofgc"]}, kioshii {uc["kioshii"]}, lordjim13 {uc["lordjim13"]}, timesquare_7105 {uc["timesquare_7105"]}; 66 with stats/sheets/fluff data, 94 names or notes only; plus {len(refs)} canon chassis referenced only.\n')
A(f'- **Mordel results:** Not on Mordel {rc.get("Not on Mordel",0)}; On Mordel canon {rc.get("On Mordel - canon",0)}; On Mordel non-canon {rc.get("On Mordel - non-canon",0)}; name-match-only non-canon/unconfirmed {rc.get("On Mordel (name match only) - non-canon (identity unconfirmed)",0)}; name-match-only canon {rc.get("On Mordel (name match only) - canon",0)}. Type mismatch: 1 (Suppressor SPR-1).\n')
A('- **Weapons:** 118 stat rows in the BTM Weapon Chart (IS 61, Clan 57) + specialty munitions rules (AC 4 types, LRM/SRM 13 types, artillery 4 types), 17 MPBT weapons, ~30 weapon/equipment entries in the Koichi Optional Rules Compendium (plus melee weapons list and Ultra AC table).\n')
A('- **Equipment:** ~15 armour/equipment rule entries, Endo/Ferro/heat-sink/actuator/crit-space rules, dropship/VehiMech/ProtoMech/quad equipment rules, BTM Logistic Manual, 4 fan program/data ZIPs + MWDA roster text, TG mercenary/CCG equipment systems.\n')
A('- **Rules documents/pages:** 18 Koichi Optional Rules files (16 compendium pages + 2 unknown/misc), 2 Hyperaviator rule documents, 4 TG mercenary/CCG pages, 1 Crossman house-rules page, 1 TimesSquare campaign rules page, Evermore unit structure/logistics, LordJim Mk 1 notes.\n')
A('- **Scenarios/campaigns:** 1 full PBEM campaign setting (Evermore MERC-NET 3069) with a 10-contract board (8 OPEN) + 4 detailed contract briefs + 4 blank forms, 2 TimesSquare scenarios + unit history, 1 TG fan-fiction mission story; plus ~9 campaign/scenario links in other-pages.md.\n')
A('- **NPCs:** ~37 named characters with bios/descriptions (7 Evermore full bios, 13 other Evermore/MRBC named staff and pilots, 5 Crossfire Commando\'s, 11 NSDA Hall of Warriors featured, 1 LordJim "Beowulf") plus dozens of NSDA roster names and the 4th NSDA command staff; AJ Quest, Topgun505, Blake Cetnar, Daniel Leth, Jason Caesar, Koichi Ishitandai as creators.\n')
A(f'- **Other Geocities BattleTech pages:** {len(other_pages)} main pages from the collection search (47 listed + {len(other_pages) - 47} continuation) plus **{len(other_linked)} linked BattleTech subpages** saved (total {len(other_pages) + len(other_linked)} files under `pages/other_geocities/`).\n')
A(f'- **Additional custom units on the other pages:** 26 TRO pages in Designs of Old, 13 custom Mech pages in Starbase 102 (plus BTlist), Lone Wolf\'s Den Lionel Mech index (names/components only), plus canon stat pages for the Behemoth and Atlas AS7-K; the continuation pass added German Mech database entries (reidemei) and brother_bs unit pages. Linfield\'s Company TRO page was not archived. These are separate from the 160-row Mordel table.\n')
A(f'- **textfiles.com files:** {len(textfiles)} old text files saved in `textfiles/` — 3 custom rules documents (Omega Rules 1.2.2 by Hall Moore, Additional Rules by Matt Murphy, BattleTech Weapons fan rules), 1 custom Technical Readout (Omega TRO, {len(omega_units)} design blocks, about 130 designs per the text), 2 canon TRO 3025 entries (Wasp WSP-1A, Locust LCT-1V), 2 fan BattleMech design sheets by Nightblade (Hellfire, Cheetah), 1 MechWarrior fan-fiction story by Douglas M. Warren (Rain Dance), and 2 game reference/walkthrough files (BattleTech II controls by Cuthbar Cruelhearted, Crescent Hawk\'s Revenge walkthrough). Author/source and original date are listed for each in the combined master list and `data/textfiles.csv`.\n')
A('- **Translations:** 6 entries (11 source pages) with original + English text in translations.md: Spanish novel review, German legal/webring page, German Atlas entry, German Behemoth page, the full Spanish BattleTech Compendium FAQ, and the German BattleTech-AG Nice Dice e.V. club pages (6 pages); 3 other foreign hits are listed with links.\n')
A('- **Failures/blocked:** list above — 2 Hyper and 5 Koichi image failures observed, known Wayback-410/missing downloads for bofh/crossman/tg/timesquare/Koichi, 2 Evermore XLS files not archived, 23 Hyper gallery images not in CDX, 18 linked subpages among the 47 other pages with no Wayback capture, 3 glossary subpages returning HTTP 404 (`Area51/Chamber/8255/10.html`, `19.html`, `20.html`), and only a sample of the ~2,645 collection-search hits reviewed.\n')
A(f'- **Other Geocities image links:** all {len(other_images)} entries in `data/other-images.csv` are saved. A CDX recheck recovered 2 earlier captures; 186 earlier links and 158 links from the continuation retry pass with no capture were removed from the manifest; the continuation and image retry passes added {max(0, len(other_images) - 428)} images from the new pages.\n')

# ---- Appendices ----
A('\n## Appendix A: combined master list and machine-readable index\n')
A('Every saved page/file and text document from both sources is listed in the combined master list above. The same data plus every image/media file is in `data/combined-index.csv` (columns: source, collection, item_type, local_path, title, author_or_source, original_date, source_date_or_capture, bytes, source_url).\n')

A('\n## Appendix B: how to trace the data\n')
A('- Translation sources keep original text beside English in `translations.md`.\n- Image sources: `images/IMAGE_SOURCES.md` (one row per saved file, with original URL and capture).\n- Page and text sources: the combined master list above, `data/combined-index.csv`, `data/manifest_pages.csv` and `data/textfiles.csv`.\n- Raw pages and extracted text keep capture headers so every fact can be traced back to a Wayback URL.\n')

A('\n## Appendix C: complete Mordel check table (all 160 unit records)\n')
A('Matching notes: "On Mordel (name match only)" rows have no model/stats on the source page, so identity with the Mordel record is unconfirmed. Rows marked **TYPE MISMATCH** are the type conflicts. Full notes, Mordel IDs and URLs are in `data/mordel-check.csv`.\n')
A(unit_table())

A('\n## Appendix D: referenced canon chassis (roster/base-chassis references, not custom designs)\n')
A('| Site | Where | Unit | Page tons | Mordel result | Examples |')
A('|---|---|---|---|---|---|')
for r in refs:
    A(f"| {r['site']} | {md(r['where'])} | {md(r['unit'])} | {r['page_tons'] or '—'} | {r['mordel_result']} | {md(r['mordel_examples'])} |")

A(f'\n## Appendix E: linked BattleTech subpages saved for the other Geocities pages ({len(other_linked)})\n')
A('These are the linked content pages fetched from the collection-search pages (source page number = # in the other-pages table). Full text is in `extracted/pages/other_geocities/linked/`; metadata is `data/other-pages-linked.csv`.\n')
A('| From page | Local file | Source URL | Capture | Bytes | Preview (start of extracted text) |')
A('|---|---|---|---|---|---|')
for r in other_linked:
    pv = md(r.get('preview', ''))
    if len(pv) > 170:
        pv = pv[:167] + '...'
    A(f"| {r['source_page']} | `{md(r['local_path'])}` | {r['source_url']} | {r['capture'] or '?'} | {r['bytes']} | {pv} |")

open(os.path.join(ROOT, 'README.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(readme) + '\n')
print('wrote README', len(readme), 'lines; units', len(units), 'pages', len(pages), 'images', len(images))
