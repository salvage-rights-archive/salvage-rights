# Library-sites archive: fan-made BattleTech from public archives

First pass, 2026-12-16. Goal: custom (fan-made) BattleTech material that could become playable content, found through the big public archives. Official FASA/Catalyst/Microsoft products, shadow libraries and unrelated hits were skipped. Nothing here duplicates `archive/geocities/` or `archive/dead-sites/` (both read-only for this work).

## Layout

- `pages/<site>/` raw files as fetched (Wayback raw copies via `https://web.archive.org/web/{capture}id_/{url}`; archive.org items under `pages/archive.org/<identifier>/`).
- `extracted/pages/<site>/*.txt` readable text with `SOURCE URL` and `CAPTURE` headers.
- `data/manifest_pages.csv`: source_url, capture_timestamp, bytes, local_path, content_kind (unit / equipment / rules / scenario / rpg / other), game, custom_or_possibly_canon, note.
- `data/leads.csv`: good leads not fetched. `data/searches.csv`: every search with its result count.
- `data/*.py`: the scripts (`lib.py` has the polite fetcher, 1.5 s between requests, backoff on 429/5xx, and the dedupe against the other agent's manifests).

E-mail addresses in these copies were replaced with `e-mail-removed` on 2026-12-19, so the sizes in the manifests are those of the pages as captured. Phone numbers had each digit replaced with `x` on 2026-12-20, which keeps the sizes as well. Run `python archive/strip-addresses.py --apply` and `python archive/strip-phones.py --apply` after any rebuild. Zip and PDF files are kept as they were.

## Method and limits

- Searches: archive.org `advancedsearch` (29 queries, 200 rows each), Zenodo API, Wikimedia Commons API, Arquivo.pt text-search API (24 queries), Wayback CDX prefix probes, plus one check each of the national-library and newspaper sites.
- Dedupe: every Wayback URL was matched (host plus path, with and without www/http/https) against `combined-index.csv`, both `manifest_pages.csv` files, and `sites.csv`; Geocities, textfiles.com and homestead hosts were never fetched. Skipped as already archived: **0** (nothing found overlapped; the 300 members.aol.com and other CDX rows were not in the other lists). 
- About 260 requests in total. archive.org data nodes sometimes serve an expired TLS certificate, so `ia_get.py` retries downloads without certificate checks (public files only; treat them as untrusted data).
- Wayback behaviour: narrow CDX prefix queries worked (3-10 s each, some slow); domain-wide scans (`*.angelfire.com` with a filter) returned 503 "Temporarily Offline". No 429s were seen on raw page fetches. The probe run was stopped by hand after 21 of 46 prepared patterns (slow), so the rest are in leads.
- Not in git: the raw fanon-wiki dump `battletechfanonwikiwiki-20260702.xml.gz` (237 MB, over GitHub's 100 MB limit). Get it again from the archive.org item `miraheze-wiki-battletechfanonwikiwiki-20260702`; the extracted text under `extracted/pages/archive.org/fanon-wiki/` is committed.

## Counts (manifest rows: 500, about 256 MB on disk)

| Site | Rows | What |
|---|---|---|
| battletechfanonwiki.miraheze.org (via archive.org dump of 2026-07-02) | 458 | 7,132 main-namespace pages extracted (105 MB text); 458 sorted by category as unit 332 / other 94 / equipment 25 / rules 6 / scenario 1 |
| archive.org (other items) | 21 | Override rules, Mech Designer v2.2, rec.games.mecha Usenet, two Amiga shareware games, a Civ II scenario |
| olenegorsk.murman.ru (Wayback) | 9 | Russian fan site; mostly translated official rules/novels (possibly canon) |
| battletechlive.wordpress.com (Wayback) | 8 | dev blog of a fan browser game: character/life-path rules, design notes |
| members.aol.com/mechwarriorda (Wayback) | 4 | AOL fan page; scenarios page says "coming soon" (low value) |
| Zenodo, Wikimedia Commons, Wikisource, OSF, loc.gov, Chronicling America | 0 | nothing BattleTech (Zenodo "btech" hits are Indian B.Tech degree uploads; Commons has only logos; loc.gov hits are subject-heading lists) |
| Arquivo.pt | 0 | hits are shops, spam pages and wiki/news; leads only |

National libraries checked once (see `searches.csv`): loc.gov (29 hits, all noise), Chronicling America (no hit found), Gallica and HathiTrust (HTTP 403 to automated clients), Trove/Europeana/DPLA (need API keys), Software Heritage (API 403). None is likely to hold fan material.

## Most promising content

- **Classic BattleTech**: Battletech Fanon Wiki dump. Categories include BattleMechsCustom (153 pages), WarShipsCustom (55), Combat VehiclesCustom (29), DropShipsCustom (27), WeaponsCustom/Fan Weapons/Weapons (about 49), Battle ArmorCustom (13), AeroSpace FightersCustom (10), OmniMechs, House Rules, Fan Source Books (68), Scenario Books. Pages are prose with weapons lists, not stat blocks, so they need conversion; some (for example "Atlas IIC") may be canon. Fan fiction (about 5,000 pages) is extracted but not in the manifest.
- **Classic BattleTech rules**: "BattleTech: Override" core rules v5.2 (Death From Above Wargaming, fan ruleset combining MechWarrior: Destiny combat with BT), full text extracted.
- **RPG**: Battletech Live posts on character creation, life path and character rules (2009, fan web game, original system). The gurps_battletech Yahoo group WARC is a lead (download returned HTTP 401).
- **Other**: rec.games.mecha Usenet mboxes (416 BT messages extracted; design and house-rule posts need mining), Mech Designer v2.2 (1994 mech editor with .MEC files, likely canon 3050 units), Amiga shareware BattleMech (1987) and BattleForce v3.05 (1989), Refusal Wars Civ II scenario (setting only).
- **Alpha Strike, BattleSpace, AeroTech, CCG**: nothing custom found in this pass.

## What remains (details in `leads.csv`)

1. Mine the Fanon Wiki extraction: convert BattleMechsCustom/Weapons pages to unit data; fetch the 1.8 GB image tarball if pictures are wanted.
2. Run the unrun Wayback CDX probes (fortunecity, 50megs, 20m, 150m, btech.net, heavymetalpro, funet, simtel, crockett.org and more) and `battletech.freeservers.com` (3 captures found, not fetched).
3. archive.org full-text search for fan zines and design files (`.mtf`, `.blk`, HMP/HMV), done by hand in the browser; Software Heritage search by hand (API refused automation).
4. Other rec.games.* Usenet groups in the same archive.org item; the Yahoo gurps_battletech group.
5. Retry anything marked FAIL in leads when the Wayback rate limiting eases.
