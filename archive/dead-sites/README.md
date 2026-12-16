# Dead and locked BattleTech sites archive

Archive of old BattleTech forums, official sites, resource sites and blogs that are dead, locked, parked or inactive. Everything new lives under `archive/dead-sites/`; no existing repo files were changed.

**Date of work:** 2026-12-16. **Method:** raw Wayback copies fetched as `https://web.archive.org/web/{capture}id_/{original}` with low concurrency and retries; capture timestamps are kept in the manifests and extracted-text headers. Live status was checked with `curl`. Only BattleTech, MechWarrior, Alpha Strike and related material was kept; Star Trek, Star Wars, D&D and other unrelated pages were skipped.

This pass continues the dead-site search beyond Geocities and textfiles.com. The existing dig in `docs/archive-org-archaeology-dig.md` already covers Pryde Rock Industries, ci-n.com, Moerdyk, Sampson and DBX Industries; those sites were not repeated here.

## Summary

- **12 sites archived**, with **26 saved HTML pages** and readable text extracts.
- **9 other sites checked** but not archived in this pass (still live, parked, already covered, or no Wayback copy found).
- Dead or locked targets include: BattleTech Universe (locked), Lords of the Battlefield (expired), Classic BattleTech old site/forum (old domain dead), Solaris7 old resource site (gone), BattleCorps (offline since 2017), bg.battletech.com (dead), MechWarrior 4 (dead), Austin Newberry BattleTech article (404), and four old blogs that are still online but inactive.
- No images, media, forum attachments or full thread crawls were downloaded in this pass; the saved pages are selected representative pages.

## Archived sites

| Site | URL | Live status | Archive status | Pages | Notes |
|---|---|---|---|---:|---|
| BattleTech Universe forum | https://www.battletechuniverse.org/ | locked (HTTP 401) | archived 2025-10-26 and 2025-11-05 | 5 | 20+ year forum with almost 29,000 posts in its round table; site locked; Wayback copy saved. |
| Lords of the Battlefield | http://lordsofthebattlefield.com/ | parked / expired domain | archived 2001-2021 | 4 | Forum for miniatures, Mech design and tactics; news 2008-2020; domain expired; 2021 forum index and 2016 news board saved. |
| Classic BattleTech official site and forum | http://www.classicbattletech.com/ | old domain dead; now a different live site (curl HTTP 403) | archived 2001-2010 | 3 | Fan site adopted as official in 2001; forum hacked in 2011; old 2001 site, 2008 forum index and 2010 forum archive saved. |
| Solaris7 resource site | http://www.solaris7.com/ | old resource site gone; forum still live | archived 2005-2015 | 4 | Resource site active 1998-2016; old site gone; 2007 snapshot is the fullest; forum still live. |
| BattleCorps official fiction site | http://www.battlecorps.com/ | offline since 2017 | archived 2003-2016 | 3 | Official BattleTech fiction site; offline since 2017; 2003, 2004 and 2016 snapshots saved. |
| BattleTech: The Board Game official site | http://bg.battletech.com/ | dead / no response | archived 2011 | 1 | Old official board game site; replaced by battletech.com; 2011 snapshot saved. |
| MechWarrior 4 official site | http://www.mechwarrior4.com/ | dead / no response | archived 2002 | 1 | Old official MechWarrior 4 site; only a Flash intro page was captured. |
| Austin Newberry BattleTech article | http://austinnewberry.com/gaming-articles/battletech/ | dead (HTTP 404) | archived 2017-01-19 | 1 | Old BattleTech article/blog post; dead; Wayback copy saved. |
| Mechwarrior Klinktastic blog | http://klinktastic.blogspot.com/ | live, inactive (last post 2011) | archived 2026-02-13 | 1 | Old BattleTech blog; still online but quiet since 2011. |
| Plus Ten to AWESOME! blog | http://plustentoawesome.blogspot.com/ | live, inactive (last post 2017) | archived 2026-01-14 | 1 | Old wargaming blog with BattleTech posts; still online but quiet since 2017. |
| Irregulares de Cranston Snord | http://snordirregulars.blogspot.com/ | live, inactive (last post 2011) | archived 2024-12-10 | 1 | Spanish BattleTech blog with scenarios, battle reports and downloads; still online but quiet since 2011. |
| Rasalhague Libre! | http://meditacionesdeuncaballoloco.blogspot.com/ | live, inactive (last post 2010) | archived 2016-09-09 | 1 | Spanish BattleTech campaign blog; still online but quiet since 2010. |

## Checked but not archived in this pass

| Site | URL | Live status | Archive status | Notes |
|---|---|---|---|---|
| NerdGoblin BattleTech article | http://nerdgoblin.com/battletech-game-armoured-combat/ | dead (HTTP 404) | no Wayback capture found | Old BattleTech article; dead; no Wayback copy found. |
| The BattleTech State blog | http://www.thebattletechstate.com/ | dead (no response) | no Wayback capture found | Old BattleTech blog; dead; no Wayback copy found. |
| Brick Commander (LEGO BattleTech) | http://brickage.com/ | live, inactive (last updated 2011) | not archived in this pass | Old LEGO BattleTech site; still online; checked but not downloaded. |
| CBT Italia | http://cbt-italia.50webs.com/ | live, old static site | not archived in this pass | Old Italian BattleTech site; still online; checked but not downloaded. |
| Successor States fan club | http://successorstates.com/ | live | not archived in this pass | Old fan club site; still online; checked but not downloaded. |
| BattleTech Mercenaries archive | http://battletechmercenaries.jcink.net/ | live, read-only archive | not archived in this pass | Old forum archive; still online; checked but not downloaded. |
| The Inner Sphere | http://theinnersphere.net/ | parked / lander | no old content capture found | Domain parked; no old content found in this pass. |
| Pryde Rock Industries | http://pryderockindustries.com/ | dead (HTTP 404) | already covered in docs/archive-org-archaeology-dig.md | Not repeated in this pass. |
| ci-n.com BattleTech mirror | http://ci-n.com/~jcampbel/rpgs/battletech/ | live mirror | already covered in docs/archive-org-archaeology-dig.md | Not repeated in this pass. |

## Saved pages

| Site | Local path | Title | Capture | Bytes | Source URL |
|---|---|---|---|---:|---|
| battletechuniverse | `pages/battletechuniverse/btu_main_20251026.html` | Battletech Universe - HPG uplink | 20251026042811 | 44034 | http://www.battletechuniverse.org/ |
| battletechuniverse | `pages/battletechuniverse/btu_roundtable_20251105.html` | The Battletech Roundtable - Battletech Universe | 20251105174024 | 137462 | https://www.battletechuniverse.org/viewforum.php?sid=ba2b9e707337bf67fc8d7506879c2d30&f=1 |
| battletechuniverse | `pages/battletechuniverse/btu_comstar_20251105.html` | Battletech Universe - COMSTAR HPG UPLINK | 20251105165001 | 23871 | https://www.battletechuniverse.org/viewforum.php?sid=ba2b9e707337bf67fc8d7506879c2d30&f=104 |
| battletechuniverse | `pages/battletechuniverse/btu_newsdesk_20251105.html` | ComStar NewsDesk Discussions - Battletech Universe | 20251105164415 | 126124 | https://www.battletechuniverse.org/viewforum.php?sid=fe800d63aab8ee4c2cf6c383fdbeb035&f=72 |
| battletechuniverse | `pages/battletechuniverse/btu_2003_body.html` | Welcome to BattletechUniverse.org | 20030204141646 | 8199 | http://www.battletechuniverse.org:80/bodyframe.htm |
| lordsofthebattlefield | `pages/lordsofthebattlefield/lotb_index_20210714.html` | Lords of the Battlefield - Index page | 20210714023902 | 33244 | http://www.lordsofthebattlefield.com/forum/index.php |
| lordsofthebattlefield | `pages/lordsofthebattlefield/lotb_news_20160119.html` | Lords of the Battlefield - View forum - News and Announcements | 20160119122746 | 61804 | http://www.lordsofthebattlefield.com/forum/viewforum.php?f=44 |
| lordsofthebattlefield | `pages/lordsofthebattlefield/lotb_lander_20120106.html` | Lords of the Battlefield - Battletech | 20120106025435 | 748 | http://www.lordsofthebattlefield.com/ |
| lordsofthebattlefield | `pages/lordsofthebattlefield/lotb_index_20010201.html` | Lords of the Battlefield - Battletech - Index | 20010201090200 | 28026 | http://www.lordsofthebattlefield.com:80/ |
| classicbattletech | `pages/classicbattletech/cbt_main_20011026.html` | Fantasy Production's Official Classic Battletech Site | 20011026004212 | 8893 | http://www.classicbattletech.com/ |
| classicbattletech | `pages/classicbattletech/cbt_forums_20080311.html` | CLASSICBATTLETECH.COM - Index | 20080311143754 | 73950 | http://www.classicbattletech.com:80/forums/ |
| classicbattletech | `pages/classicbattletech/cbt_forumarchive_20101012.html` | CLASSICBATTLETECH.COM - Index | 20101012180351 | 71309 | http://www.classicbattletech.com:80/forumarchive/ |
| solaris7 | `pages/solaris7/s7_main_20071011.html` | Solaris7 - Classic Battletech Community | 20071011163217 | 37361 | http://solaris7.com/ |
| solaris7 | `pages/solaris7/s7_new_additions_20150419.html` | New Additions | 20150419012903 | 17658 | http://www.solaris7.com:80/NewAdditions.asp |
| solaris7 | `pages/solaris7/s7_projects_20090228.html` | Project List | 20090228192156 | 14340 | http://www.solaris7.com:80/Projects/ProjectList.asp |
| solaris7 | `pages/solaris7/s7_armory_20050128.html` | Solaris7 Things And Stuff Armory | 20050128214253 | 13084 | http://solaris7.com:80/Armory/ArmoryInfo.asp?ID=59 |
| battlecorps | `pages/battlecorps/bc_main_20031020.html` | BattleCorps | 20031020184810 | 12622 | http://www.battlecorps.com/ |
| battlecorps | `pages/battlecorps/bc2_main_20040806.html` | BattleCorps:/ | 20040806025039 | 16949 | http://www.battlecorps.com/BC2/ |
| battlecorps | `pages/battlecorps/bc2_main_20161120.html` | BattleCorps:/ | 20161120183641 | 21546 | http://www.battlecorps.com:80/BC2/ |
| bg_battletech | `pages/bg_battletech/bg_main_20111029.html` | BattleTech: The Board Game | 20111029035901 | 38153 | http://bg.battletech.com/ |
| mechwarrior4 | `pages/mechwarrior4/mw4_intro_20030212.html` | intro | 20030212170141 | 765 | http://mechwarrior4.com:80/ |
| austinnewberry | `pages/austinnewberry/austin_battletech_20170119.html` | Battletech \| Austin Newberry | 20170119205209 | 55501 | https://austinnewberry.com/gaming-articles/battletech/ |
| klinktastic | `pages/klinktastic/klink_main_20260213.html` | Mechwarrior Klinktastic - A Blog about Battletech | 20260213192146 | 48046 | http://klinktastic.blogspot.com/ |
| plustentoawesome | `pages/plustentoawesome/plus10_main_20260114.html` | Plus Ten to AWESOME! | 20260114054509 | 174043 | https://plustentoawesome.blogspot.com/ |
| snordirregulars | `pages/snordirregulars/snord_main_20241210.html` | IRREGULARES DE CRANSTON SNORD | 20241210082047 | 68310 | https://snordirregulars.blogspot.com/ |
| rasalhague_libre | `pages/rasalhague_libre/rasal_main_20160909.html` | Rasalhague Libre! | 20160909080014 | 63088 | http://meditacionesdeuncaballoloco.blogspot.com/ |

## Live status checks

| Site | URL | HTTP | Result | Notes |
|---|---|---|---|---|
| battletechuniverse.org | https://www.battletechuniverse.org/ | 401 | locked | Forum locked; Wayback copy saved. |
| lordsofthebattlefield.com | http://lordsofthebattlefield.com/ | 200 | parked lander | Domain expired; old forum only in Wayback. |
| classicbattletech.com | http://www.classicbattletech.com/ | 403 | different live site | Old domain now serves a different independent site; old forum only in Wayback. |
| solaris7.com | http://solaris7.com/ | 200 | live forum | Old resource site gone; forum still live. |
| battlecorps.com | http://www.battlecorps.com/ | 000 | no response | Offline since 2017. |
| bg.battletech.com | http://bg.battletech.com/ | 000 | no response | Old official site dead. |
| mechwarrior4.com | http://www.mechwarrior4.com/ | 000 | no response | Old official game site dead. |
| theinnersphere.net | http://theinnersphere.net/ | 200 | parked lander | No old content found. |
| austinnewberry.com/gaming-articles/battletech/ | http://austinnewberry.com/gaming-articles/battletech/ | 404 | dead | Wayback copy saved. |
| nerdgoblin.com/battletech-game-armoured-combat/ | http://nerdgoblin.com/battletech-game-armoured-combat/ | 404 | dead | No Wayback copy found. |
| thebattletechstate.com | http://www.thebattletechstate.com/ | 000 | no response | No Wayback copy found. |
| klinktastic.blogspot.com | http://klinktastic.blogspot.com/ | 200 | live, inactive | Quiet since 2011. |
| plustentoawesome.blogspot.com | http://plustentoawesome.blogspot.com/ | 200 | live, inactive | Quiet since 2017. |
| snordirregulars.blogspot.com | http://snordirregulars.blogspot.com/ | 200 | live, inactive | Quiet since 2011. |
| meditacionesdeuncaballoloco.blogspot.com | http://meditacionesdeuncaballoloco.blogspot.com/ | 200 | live, inactive | Quiet since 2010. |
| btengineer.blogspot.com | http://btengineer.blogspot.com/ | 200 | live, active | Rare posts; not archived in this pass. |
| panther6actual.blogspot.com | http://panther6actual.blogspot.com/ | 200 | live, active | Active wargaming blog; not archived in this pass. |
| battletechreader.blogspot.com | http://battletechreader.blogspot.com/ | 200 | live, active | Active BattleTech blog; not archived in this pass. |
| brickage.com | http://brickage.com/ | 200 | live, inactive | Last updated 2011; not archived in this pass. |
| cbt-italia.50webs.com | http://cbt-italia.50webs.com/ | 200 | live, old static site | Not archived in this pass. |
| successorstates.com | http://successorstates.com/ | 200 | live | Old fan club; not archived in this pass. |
| battletechmercenaries.jcink.net | http://battletechmercenaries.jcink.net/ | 200 | live, read-only archive | Not archived in this pass. |
| battletech-mercenaries.com | http://battletech-mercenaries.com/ | 200 | live login page | Not archived in this pass. |
| pryderockindustries.com | http://pryderockindustries.com/ | 404 | dead | Already covered in docs/archive-org-archaeology-dig.md. |
| ci-n.com/~jcampbel/rpgs/battletech/ | http://ci-n.com/~jcampbel/rpgs/battletech/ | 200 | live mirror | Already covered in docs/archive-org-archaeology-dig.md. |
| mechwarrior3.org | http://mechwarrior3.org/ | 200 | live WordPress | Not archived in this pass. |

## Missing items and gaps

- **NerdGoblin BattleTech article** (`nerdgoblin.com/battletech-game-armoured-combat/`) is dead (HTTP 404) and no Wayback capture was found.
- **The BattleTech State blog** (`thebattletechstate.com`) is dead (no response) and no Wayback capture was found.
- **The Inner Sphere** (`theinnersphere.net`) is parked; no old content capture was found in this pass.
- **MechWarrior 4** (`mechwarrior4.com`) only has a Flash intro page in the 2002 capture; no HTML site content was saved.
- **BattleTech Universe** is locked live (HTTP 401); the saved pages are Wayback copies from 2003 and 2025.
- **Lords of the Battlefield** domain is expired/parked; the saved pages are Wayback copies from 2001, 2012, 2016 and 2021.
- **Classic BattleTech** old domain now serves a different live site; the saved pages are Wayback copies from 2001, 2008 and 2010.
- **Solaris7** old resource site is gone, but the current forum is still live; the saved pages are Wayback copies from 2005 to 2015.
- **BattleCorps** is offline since 2017; the saved pages are Wayback copies from 2003, 2004 and 2016.
- **bg.battletech.com** is dead; the saved page is a 2011 Wayback copy.
- **Old blogs still online but inactive** were archived through Wayback snapshots: Klinktastic (quiet since 2011), Plus Ten to AWESOME! (quiet since 2017), Irregulares de Cranston Snord (quiet since 2011) and Rasalhague Libre! (quiet since 2010). Active blogs (BattleTech Engineer, Paint-it-Pink, The Battletech Reader) were checked but not archived.
- **Still-live old sites** checked but not archived: Brick Commander (`brickage.com`, last updated 2011), CBT Italia (`cbt-italia.50webs.com`), Successor States (`successorstates.com`), BattleTech Mercenaries archive (`battletechmercenaries.jcink.net`), BattleTech Mercenaries login site (`battletech-mercenaries.com`) and MechWarrior 3 (`mechwarrior3.org`).
- **Wayback rate limits:** some requests returned HTTP 429; retries with delays succeeded for all 26 saved pages.
- **Scope:** selected pages only; no full forum thread crawl, no images/media, no attachments.

## How this folder is organised

| Path | Contents |
|---|---|
| `README.md` | This report |
| `pages/<site>/` | Raw Wayback HTML pages exactly as fetched |
| `extracted/pages/<site>/*.txt` | Readable text per page with SOURCE, WAYBACK CAPTURE, FILE and TITLE headers |
| `extracted/<site>.md` | All extracted text for a site combined into one file |
| `data/manifest_pages.csv` | Every saved page with source URL, capture timestamp, bytes, extracted-text path, title and note |
| `data/sites.csv` | Site list with live status, archive status and notes |
| `data/checks.csv` | Live HTTP status checks for candidate sites and blogs |
| `data/build_archive.py` | Script that builds extracts and CSV manifests from the raw pages |
| `data/build_report.py` | Script that builds this README from the CSV manifests |

## Validation

- All 26 raw pages exist under `pages/` and match the byte sizes in `data/manifest_pages.csv`.
- All 26 extracted text files exist under `extracted/pages/` and match the paths in `data/manifest_pages.csv`.
- All 12 per-site combined extracts exist under `extracted/`.
- All 21 site rows and 26 check rows are present in `data/sites.csv` and `data/checks.csv`.
