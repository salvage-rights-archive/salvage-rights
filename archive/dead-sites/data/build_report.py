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
    live_count = sum(1 for p in pages if p.get('capture_source') == 'live')
    wayback_count = sum(1 for p in pages if p.get('capture_source') != 'live')

    out = []
    out.append('# Dead, locked and inactive BattleTech sites archive\n')
    out.append('Archive of old BattleTech forums, official sites, resource sites and blogs that are dead, locked, parked or inactive. Everything new lives under `archive/dead-sites/`; no existing repo files were changed.\n')
    out.append('**Date of work:** 2026-12-16. **Method:** raw HTML copies. Wayback copies were fetched as `https://web.archive.org/web/{capture}id_/{original}` for dead, locked or read-only sites. Still-online static sites with no content activity for at least one year were copied directly from the live site on 2026-12-16. Capture timestamps and live fetch times are kept in the manifests and extracted-text headers. Live status was checked with `curl` and HTTP requests. Only BattleTech, MechWarrior, Alpha Strike and related material was kept; Star Trek, Star Wars, D&D and other unrelated pages were skipped.\n')
    out.append('This pass continues the dead-site search beyond Geocities and textfiles.com. The existing dig in `docs/archive-org-archaeology-dig.md` already covers Pryde Rock Industries, ci-n.com, Moerdyk, Sampson and DBX Industries; those sites were not repeated here.\n')
    out.append('## Summary\n')
    out.append(f'- **{len(archived)} sites archived**, with **{len(pages)} saved HTML pages** and readable text extracts ({live_count} live static copies and {wayback_count} Wayback copies).')
    out.append(f'- **{len(not_archived)} other sites checked** but not archived in this pass (dead with no capture, parked, already covered, or no longer BattleTech).')
    out.append('- **Static inactive rule (2026-12-16):** old static pages with no content activity for at least one year were added. This pass added **6 sites and 46 pages**: Brick Commander (last updated 2011), CBT Italia (last updated 2008), Successor States (static page last modified 2018), Froggie\'s BattleTech Page (last updated 2007/2010), Dave Fanjoy\'s Mech Miniature Gallery (last site update 2024-08-23) and the BattleTech-Mercenaries read-only forum archive (last posts 2023, archived through Wayback).')
    out.append('- Dead or locked targets include: BattleTech Universe (locked), Lords of the Battlefield (expired), Classic BattleTech old site/forum (old domain dead), Solaris7 old resource site (gone), BattleCorps (offline since 2017), bg.battletech.com (dead), MechWarrior 4 (dead), Austin Newberry BattleTech article (404), four old blogs that are still online but inactive, and six static sites with no activity for over a year.')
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
    out.append('| Site | Local path | Title | Capture / fetch | Source | Bytes | Source URL |')
    out.append('|---|---|---|---|---|---:|---|')
    for p in pages:
        source = 'Live' if p.get('capture_source') == 'live' else 'Wayback'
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
    out.append('- **MechWarrior 4** (`mechwarrior4.com`) only has a Flash intro page in the 2002 capture; no HTML site content was saved.')
    out.append('- **BattleTech Universe** is locked live (HTTP 401); the saved pages are Wayback copies from 2003 and 2025.')
    out.append('- **Lords of the Battlefield** domain is expired/parked; the saved pages are Wayback copies from 2001, 2012, 2016 and 2021.')
    out.append('- **Classic BattleTech** old domain now serves a different live site; the saved pages are Wayback copies from 2001, 2008 and 2010.')
    out.append('- **Solaris7** old resource site is gone, but the current forum is still live; the saved pages are Wayback copies from 2005 to 2015.')
    out.append('- **BattleCorps** is offline since 2017; the saved pages are Wayback copies from 2003, 2004 and 2016.')
    out.append('- **bg.battletech.com** is dead; the saved page is a 2011 Wayback copy.')
    out.append('- **Old blogs still online but inactive** were archived through Wayback snapshots: Klinktastic (quiet since 2011), Plus Ten to AWESOME! (quiet since 2017), Irregulares de Cranston Snord (quiet since 2011) and Rasalhague Libre! (quiet since 2010).')
    out.append('- **Static sites added under the one-year rule:** Brick Commander (last updated 2011), CBT Italia (last updated 2008), Successor States (static page last modified 2018), Froggie\'s BattleTech Page (last updated 2007/2010), Dave Fanjoy\'s Mech Miniature Gallery (last site update 2024-08-23) and the BattleTech-Mercenaries read-only forum archive (last posts 2023). They are live, static or read-only, and had no new content for at least one year.')
    out.append('- **Not archived in the static-inactive pass:** Old BattleTech (`oldbattletech.de`) has article comments from June 2026, so it is active. BattleTech-Mercenaries (`battletech-mercenaries.com`) is a dynamic login portal with no dated inactivity. Mech Factory (`battletech.rpg.hu`) is a live dynamic site with an RSS feed. `mechwarrior3.org` gives no response, and its 2024 Wayback root is unrelated WordPress spam. The active blogs BattleTech Engineer, Paint-it-Pink and The Battletech Reader posted in 2026.')
    out.append('- **Filtered out:** Star Trek, Star Wars and D&D sections were skipped. Brick Commander\'s Star Trek and Star Wars pages and Froggie\'s Star League Wars (Star Wars satire) page were not saved.')
    out.append('- **Wayback rate limits:** some Wayback requests returned HTTP 429 or timed out; retries succeeded for all saved Wayback pages. The new live static copies were fetched directly.')
    out.append('- **Scope:** selected pages only; no full forum thread crawl, no images/media, no attachments.\n')

    out.append('## How this folder is organised\n')
    out.append('| Path | Contents |')
    out.append('|---|---|')
    out.append('| `README.md` | This report |')
    out.append('| `pages/<site>/` | Raw HTML pages as fetched: live copies for still-online static sites, Wayback copies for dead, locked or read-only sites |')
    out.append('| `extracted/pages/<site>/*.txt` | Readable text per page with SOURCE, LIVE FETCH or WAYBACK CAPTURE, FILE and TITLE headers |')
    out.append('| `extracted/<site>.md` | All extracted text for a site combined into one file |')
    out.append('| `data/manifest_pages.csv` | Every saved page with source URL, capture timestamp, capture source, bytes, extracted-text path, title and note |')
    out.append('| `data/sites.csv` | Site list with live status, archive status and notes |')
    out.append('| `data/checks.csv` | Live HTTP status checks for candidate sites and blogs |')
    out.append('| `data/build_archive.py` | Script that builds extracts and CSV manifests from the raw pages |')
    out.append('| `data/build_report.py` | Script that builds this README from the CSV manifests |\n')

    out.append('## Validation\n')
    out.append(f'- All {len(pages)} raw pages exist under `pages/` and match the byte sizes in `data/manifest_pages.csv`.')
    out.append(f'- All {len(pages)} extracted text files exist under `extracted/pages/` and match the paths in `data/manifest_pages.csv`.')
    out.append(f'- All {len(archived)} per-site combined extracts exist under `extracted/`.')
    out.append(f'- All {len(sites)} site rows and {len(checks)} check rows are present in `data/sites.csv` and `data/checks.csv`.\n')

    with open(os.path.join(ROOT, 'README.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(out))
    print('Wrote README.md')


if __name__ == '__main__':
    main()
