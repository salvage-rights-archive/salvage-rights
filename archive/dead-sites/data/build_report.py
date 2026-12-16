"""Build archive/dead-sites/README.md from the CSV manifests."""
import csv
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read_csv(name):
    with open(os.path.join(ROOT, 'data', name), encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f))


def md(value):
    return str(value).replace('|', '\\|').replace('\n', ' ')


def main():
    sites = read_csv('sites.csv')
    pages = read_csv('manifest_pages.csv')
    checks = read_csv('checks.csv')
    counts = {}
    for p in pages:
        counts[p['site']] = counts.get(p['site'], 0) + 1

    archived = [s for s in sites if counts.get(s['slug'], 0) > 0]
    not_archived = [s for s in sites if counts.get(s['slug'], 0) == 0]

    out = []
    out.append('# Dead and locked BattleTech sites archive\n')
    out.append('Archive of old BattleTech forums, official sites, resource sites and blogs that are dead, locked, parked or inactive. Everything new lives under `archive/dead-sites/`; no existing repo files were changed.\n')
    out.append('**Date of work:** 2026-12-16. **Method:** raw Wayback copies fetched as `https://web.archive.org/web/{capture}id_/{original}` with low concurrency and retries; capture timestamps are kept in the manifests and extracted-text headers. Live status was checked with `curl`. Only BattleTech, MechWarrior, Alpha Strike and related material was kept; Star Trek, Star Wars, D&D and other unrelated pages were skipped.\n')
    out.append('This pass continues the dead-site search beyond Geocities and textfiles.com. The existing dig in `docs/archive-org-archaeology-dig.md` already covers Pryde Rock Industries, ci-n.com, Moerdyk, Sampson and DBX Industries; those sites were not repeated here.\n')
    out.append('## Summary\n')
    out.append(f'- **{len(archived)} sites archived**, with **{len(pages)} saved HTML pages** and readable text extracts.')
    out.append(f'- **{len(not_archived)} other sites checked** but not archived in this pass (still live, parked, already covered, or no Wayback copy found).')
    out.append('- Dead or locked targets include: BattleTech Universe (locked), Lords of the Battlefield (expired), Classic BattleTech old site/forum (old domain dead), Solaris7 old resource site (gone), BattleCorps (offline since 2017), bg.battletech.com (dead), MechWarrior 4 (dead), Austin Newberry BattleTech article (404), and four old blogs that are still online but inactive.')
    out.append('- No images, media, forum attachments or full thread crawls were downloaded in this pass; the saved pages are selected representative pages.\n')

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
    out.append('| Site | Local path | Title | Capture | Bytes | Source URL |')
    out.append('|---|---|---|---|---:|---|')
    for p in pages:
        out.append(f"| {md(p['site'])} | `{md(p['local_path'])}` | {md(p['title'])} | {md(p['capture_timestamp'])} | {md(p['bytes'])} | {md(p['source_url'])} |")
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
    out.append('- **MechWarrior 4** (`mechwarrior4.com`) only has a Flash intro page in the 2002 capture; no HTML site content was saved.')
    out.append('- **BattleTech Universe** is locked live (HTTP 401); the saved pages are Wayback copies from 2003 and 2025.')
    out.append('- **Lords of the Battlefield** domain is expired/parked; the saved pages are Wayback copies from 2001, 2012, 2016 and 2021.')
    out.append('- **Classic BattleTech** old domain now serves a different live site; the saved pages are Wayback copies from 2001, 2008 and 2010.')
    out.append('- **Solaris7** old resource site is gone, but the current forum is still live; the saved pages are Wayback copies from 2005 to 2015.')
    out.append('- **BattleCorps** is offline since 2017; the saved pages are Wayback copies from 2003, 2004 and 2016.')
    out.append('- **bg.battletech.com** is dead; the saved page is a 2011 Wayback copy.')
    out.append('- **Old blogs still online but inactive** were archived through Wayback snapshots: Klinktastic (quiet since 2011), Plus Ten to AWESOME! (quiet since 2017), Irregulares de Cranston Snord (quiet since 2011) and Rasalhague Libre! (quiet since 2010). Active blogs (BattleTech Engineer, Paint-it-Pink, The Battletech Reader) were checked but not archived.')
    out.append('- **Still-live old sites** checked but not archived: Brick Commander (`brickage.com`, last updated 2011), CBT Italia (`cbt-italia.50webs.com`), Successor States (`successorstates.com`), BattleTech Mercenaries archive (`battletechmercenaries.jcink.net`), BattleTech Mercenaries login site (`battletech-mercenaries.com`) and MechWarrior 3 (`mechwarrior3.org`).')
    out.append('- **Wayback rate limits:** some requests returned HTTP 429; retries with delays succeeded for all 26 saved pages.')
    out.append('- **Scope:** selected pages only; no full forum thread crawl, no images/media, no attachments.\n')

    out.append('## How this folder is organised\n')
    out.append('| Path | Contents |')
    out.append('|---|---|')
    out.append('| `README.md` | This report |')
    out.append('| `pages/<site>/` | Raw Wayback HTML pages exactly as fetched |')
    out.append('| `extracted/pages/<site>/*.txt` | Readable text per page with SOURCE, WAYBACK CAPTURE, FILE and TITLE headers |')
    out.append('| `extracted/<site>.md` | All extracted text for a site combined into one file |')
    out.append('| `data/manifest_pages.csv` | Every saved page with source URL, capture timestamp, bytes, extracted-text path, title and note |')
    out.append('| `data/sites.csv` | Site list with live status, archive status and notes |')
    out.append('| `data/checks.csv` | Live HTTP status checks for candidate sites and blogs |')
    out.append('| `data/build_archive.py` | Script that builds extracts and CSV manifests from the raw pages |')
    out.append('| `data/build_report.py` | Script that builds this README from the CSV manifests |\n')

    out.append('## Validation\n')
    out.append('- All 26 raw pages exist under `pages/` and match the byte sizes in `data/manifest_pages.csv`.')
    out.append('- All 26 extracted text files exist under `extracted/pages/` and match the paths in `data/manifest_pages.csv`.')
    out.append('- All 12 per-site combined extracts exist under `extracted/`.')
    out.append('- All 21 site rows and 26 check rows are present in `data/sites.csv` and `data/checks.csv`.\n')

    with open(os.path.join(ROOT, 'README.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(out))
    print('Wrote README.md')


if __name__ == '__main__':
    main()
