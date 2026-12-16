# Archive.org BattleTech archaeology dig

**Date:** 2026-12-15  
**Scope:** dead BattleTech fan sites found through old link directories on archive.org and the live web  
**Status:** first-pass catalogue draft for review. No permission to republish site text has been granted by any source site.

This is a dead-site dig. I followed links from old BattleTech link lists and webrings, checked each candidate domain, kept only sites that are no longer live, recovered their archived pages, and compared every drafted unit with the local mordel.net unit index (57,492 records). One site, `ci-n.com/~jcampbel/rpgs/battletech/`, has a dead bare host but its unchanged 2002 pages remain served at `www.ci-n.com`; its pages were recovered from that live mirror, with Wayback captures covering 176 of 324 unit stat pages (148 are mirror-only), as recorded in section 2 and section 12. A second pass followed more old link lists to additional dead fan sites (Moerdyk, Sampson, DBX Industries and three reference-only sites), recorded in section 13.

## 1. Summary

The generated summary is built by `build-doc.mjs` and written to `docs/archive-org-archaeology-dig.md`; see section 1 of the generated document for current counts.

## 2. Link trail and site checks

The dig started from old BattleTech link directories and followed their outgoing links. The main path was: old link directories / webrings -> Pryde Rock Industries -> P.R.I. links page and Human Sphere -> TRO Legends / CBTList -> RetroTech (BattleTech Bay #216) -> Pirate Jump Point -> webring pages. Several sites credited or linked by these pages were checked and rejected because they still answer, or because the domain is now parked or repurposed.

| Site | Original URL | Check on 2026-12-15 | Archive capture used | Content recovered / disposition |
| --- | --- | --- | --- | --- |
| Pryde Rock Industries / The Human Sphere | `http://www.pryderockindustries.com/` | **Dead content.** HTTP 404 on `www` and bare host; HTTPS handshake fails. Domain resolves (65.73.197.83) but serves nginx 404. Recent Wayback captures are an unrelated server error; earlier captures used. | Own designs: Wayback captures 2008-2011; Human Sphere master list: 2016 capture; tech page: 2008-10-15 | 32 own design pages, Human Sphere 455 design links (389 base designs), HeavyMetal zips, tech and support pages. Permission: footer says Copyright 2003 P.R.I., all rights reserved, reproduction without written permission prohibited. **Not granted.** |
| RetroTech / BattleTech Bay #216 | `http://www.schwag.org/~rocky/btech/` | **Dead.** DNS lookup fails for `schwag.org` and `www.schwag.org`. | Home/listings 2009 capture; DA2CBT pages 2002-2003 captures | 23 MWDA-to-Classic conversion entries (20 archived stat pages recovered; 3 pages missing from checked captures), aero list, vehicle list, BattleForce/card-game misc pages. Footer says copyrighted material used without permission. **Not granted.** |
| TRO: Legends / CBTList | `http://trl.dubrin.net/` and `http://www.wolfhound.ca/cbtlist` | **Dead.** `trl.dubrin.net` / `dubrin.net` DNS lookup fails. `wolfhound.ca/cbtlist` returns HTTP 404. | TRO Legends root 2009-01-09; CBTList mirror 2003-08-11 | TRO Legends index pages: 29 assault BattleMech entries and 105 non-Mech index entries; CBTList notes. Index only; used as leads, not drafted. CBTList states WizKids gave Dave Smith limited permission for that site, not to us. |
| The Pirate Jump Point | `http://rt000pui.eresmas.net/Battletech/Jump-point.html` | **Dead.** DNS resolves to 62.37.237.59, TCP connection times out; `eresmas.net` DNS fails. | Root snapshot 2007-12-17 | Update 2004-01-02. TRO 3025 Revised/Reloaded pages (14 design pages), rules/essay links. No explicit reuse permission found. **Not granted.** |
| ci-n.com / Confederation of Worlds Military Information Network | `http://ci-n.com/~jcampbel/rpgs/battletech/` | **Dead original URL; live legacy mirror.** Bare `ci-n.com` has no A record (DNS lookup fails). The unchanged static 2002 pages are still served at `http://www.ci-n.com/~jcampbel/rpgs/battletech/` (HTTP 200, 68.238.62.83). Pages were recovered from that mirror; Wayback captures exist for 176 of 324 stat pages and match the mirror on sampled pages. | Partial Wayback CDX captures: TRO 3031 166/172 stats, FASA TRO 3025 4/57 stats, FASA TRO 3060 6/95 stats; TRO index 2016-02-15, FOX-1A fluff 2020-01-19 and FASA AS7-D 2016-12-13 byte-identical to mirror; 148 stat pages and House Rules mirror-only | TRO 3031 custom units (172 stat pages, 164 construction pages, 25 fluff/index pages), FASA TRO 3025 (57) and TRO 3060 (95) stat pages, House Rules and sourcebook/intelligence/production pages: 324 unit stat pages total (528 HTML pages). 125 retained as new to Mordel, 182 excluded, 17 type-not-covered. No reuse permission found. **Not granted.** |
| The Hall of Khans / STRANAMECHTY | `http://www.geocities.com/~cgonzal1/stranamechty/Home.htm` | **Dead.** GeoCities closed; original URL redirects to Yahoo (HTTP 200 closure page). | Splash 2009-10-27 | Splash page only; `hall.html` opened by JavaScript was not captured in usable form (2009 capture is the GeoCities closure page). No units recovered. Owner Carlos Gonzalez. |
| Chaos March | `http://www.chaosmarch.com/` | **Original site dead.** Domain now parked and offered for sale; HTTP 200 from parking page. | 2010-03-06 archive is an expired-domain parking page | Credited by RetroTech lists as a 3067 data source. No original pages or units recovered in checked captures. |
| Matt's BattleTrek War Room | `http://www.geocities.com/Area51/Rampart/6967/` | **Dead.** GeoCities closed. | Splash 2001-07-22 | Linked from Hall of Khans webring; splash page only. No units recovered. |
| Marauder's BattleTech Web Site (Jeff Moerdyk) | `http://www.csc.calpoly.edu/~jmoerdyk/Btech/btech.html` | **Dead.** Original URL redirects to `users.csc.calpoly.edu` and returns HTTP 404. | Main page 2001-12-17; Calbrig/Vanguard tech pages 1999-2001; Vanguard Naval Group page 2001-01-11 | 19 design pages (10 Vanguard configurations, 9 Calbrig variants) and 4 naval vessel entries (Arctic Wolf, Victory, Achillies-C, Vandal; Vandal specs missing). 23 unit rows: 4 retained, 15 excluded as Mordel duplicates, 4 type-not-covered. No reuse permission found. **Not granted.** |
| Sampson Mechanized Industries (Nic's BattleTech Page) | `http://infoweb.magi.com/~chopla/nicholas/NIC2.html` | **Dead.** DNS lookup fails for `infoweb.magi.com`. | Main page 2000-02-29; catalog 1999-11-04; equipment page 2000-02-08; design pages 1999-2000 (Star Fire 2000-12-14, Arrow II 2000-04-10) | 28-link design catalog, 26 of 28 design links recovered (22 single-design pages plus 4 NetMechs compilation pages holding 7 designs), 9 equipment sections. 29 unit rows: 19 retained, 6 excluded, 4 type-not-covered; 19 equipment rows: 18 retained, 1 excluded (Heavy Flamer). Two links not recovered: blwd-03 (Black Widow), conquer.htm (Conqueror DropShip). No reuse permission found. **Not granted.** |
| DBX Industries | `http://www.winternet.com/~davion/preview.html` | **Dead.** Preview page returns HTTP 404 on `www.winternet.com`. | Spring 3061 catalog capture 1999-11-27; stat pages captured 1999-2000; Marauder configuration pages captured 2002 | Spring 3061 catalog with 61 entries (56 BattleMechs, 5 vehicle entries) and recovered stat content for all 61 entries (60 original stat/description pages plus five 2002 Marauder configuration pages for the one catalog entry whose marauder.html had no capture). 61 unit rows: 56 retained, 5 excluded (four exact Mordel matches plus LRM Carrier II conservatively excluded as a no-code base-chassis overlap), 0 type-not-covered. No catalog-only rows remain. No reuse permission found. **Not granted.** |
| David Low's BattleTech Page | `http://www.kurasc.kyoto-u.ac.jp/~dlow/btech.html` | **Dead.** DNS lookup fails for `www.kurasc.kyoto-u.ac.jp`. | Root and directory listing 2002-06-08; Complete BattleMech Listing 2002-06-20; 200-ton and flavour pages 2002-02-03 | Reference pages only: Complete BattleMech Listing v2.5.1, 200-ton design notes, flavour page; archived links in section 13.5. No custom unit or equipment stat pages recovered. **Not granted.** |
| The Tech Factory (Gregg Dieckhaus) | `http://webusers.anet-stl.com/~gdieck/tfhome.html` | **Dead.** DNS lookup fails for `webusers.anet-stl.com`. | Home page 2002-12-13; selected fanzine issue pages 1999-2000 | Home page and link list for fanzine issues and BPV pages; reference/lead only, no unit or equipment stat pages parsed; archived links in section 13.5. **Not granted.** |
| The Company Store (Michael Flynn) | `http://www.magpage.com/~flynnmj/TCS.html` | **Dead.** DNS lookup fails for `www.magpage.com`; later 2025 Wayback capture is a parked page. | Functional site capture 1999-01-17 | 1999 home page with History, ISCS, Bookstore and TO&E navigation links; reference-only lead, no unit or equipment stat pages recovered; archived links in section 13.5. Footer says FASA material used without permission. **Not granted.** |


From the old link lists, a second pass followed links to more dead fan sites: Marauder's BattleTech Web Site (Moerdyk), Sampson Mechanized Industries, DBX Industries, David Low's BattleTech Page, The Tech Factory and The Company Store. The first three yielded unit and equipment drafts; the last three are reference-only. Details, tables and gaps are in section 13.

Sites checked and **not excavated** (live or access-restricted; not dead-site targets): `http://www.ajfroggie.com/` (HTTP 200 root; `/btech/` 404), `https://battletech.rpg.hu/` (403), `https://www.heavygauss.com/` (200), `http://cbt-italia.50webs.com/` (200), `https://www.oldbattletech.de/` (200), `https://www.oocities.org/` (200), `https://www.sarna.net/` (200). The `ci-n.com` pages are listed in the dead table above: the bare host fails DNS, but its unchanged mirror at `www.ci-n.com` remains live; pages were excavated in section 12 from that mirror, and 176 of 324 stat pages also have Wayback captures (148 are mirror-only).

## 3. Pryde Rock Industries own designs (31 retained)

Source: archived `pryderockindustries.com/pryderockindustries/` pages (Wayback captures 2008-2011; the table links use a 2011 timestamp and resolve to the nearest snapshot) and the P.R.I. contest page. All are fan-made P.R.I. designs, except the contest winners credited below. One contest winner, **Deputy DPT-Y2**, is already on Mordel and is excluded (section 8.1). Rights: P.R.I. footer prohibits reproduction without written permission; only factual stat summaries and short overview notes are recorded here.

Mordel check: none of the 31 retained P.R.I. names or model codes matches a Mordel BattleMech/Combat Vehicle record. 23 retained entries reuse a chassis name that also appears on Mordel (e.g. Beowulf, Champion, Flashman, Guillotine, King Crab, Thug; Beagle, Chevalier, Cyrano, Pinto, Puma); their PR1 or ISV codes are absent from Mordel (the non-overlapping GN-1 and PN-1 designs also have no exact match), so all are retained as new variants and disclosed as partial chassis overlaps in section 8.3.

| Unit | Type / mass / speed | Tech / rules | Stats | Armament | Source, creator, notes |
| --- | --- | --- | --- | --- | --- |
| **Beowulf BEO-PR1** | BattleMech; 45 t; 64.8 km/h / 129.6 km/h; jump 180 meters | Mixed Tech / 3061; Level 3, Modified design | Chassis: Beowulf 3 Standard (IS); Engine: 270 General Motors XL Fusion (IS); Armor: Wall Type 6 Ferro-Fibrous; Maker: Odin Manufacturing; BV 1,363; Cost 9,180,240 C-Bills | 1 Blankenburg Large Pulse Laser (IS); 2 Farstar-C ER Medium Lasers (C); 1 Beagle Active Probe (IS); 1 TAG (IS) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/beowulf_beo_pr1.html); Pryde Rock Industries / Medron Pryde; The Beowulf came about as a result of the loss of all the Mongoose scouts 'Mechs on Terra against the Word of Blake in 3058. Rather then order new ones, Precenter...; Mordel: no exact/model-code match |
| **Champion CHP-PR1** | BattleMech; 60 t; 54.0 km/h / 86.4 km/h | Mixed Tech / 3061; Level 3, Standard design | Chassis: Bergan PR2 Standard (IS); Engine: 300 Vlar Fusion (IS); Armor: Rock Hard 2 Ferro-Fibrous; Maker: Pryde Rock Industries; BV 1,131; Cost 5,778,400 C-Bills | 1 Lubalin LB 10-X AC (IS); 1 Cruncher-C Streak SRM 6 (C); 2 Farstar-C ER Medium Lasers (C); 2 Martell Small Lasers (IS) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/champion_chp_pr1.html); Pryde Rock Industries / Medron Pryde; Introduced in 2602, the old Champions were much faster then the Guillotine, but lacked her nimble-quick manuevers made possible partly because of her jump jets....; Mordel: no exact/model-code match |
| **Deputy DPT-PR1** | BattleMech; 50 t; 43.2 km/h / 64.8 km/h; jump 120 meters | Inner Sphere / 3050; Level 2, Standard design | Chassis: Rock Walk 3 Endo Steel; Engine: 200 Nissan Fusion; Armor: Rock Hard Mark 1 Standard; Maker: Pryde Rock Industries; BV 1,245; Cost 4,222,000 C-Bills | 2 Donal PPCs; 2 Hovertec Streak SRM 4s | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/deputy_dpt_pr1.html); Pryde Rock Industries / Medron Pryde; Originally built in mid-3063, the Deputy is a 'Mech relegating itself to mostly lower-level technologies. Built on an endosteel frame and using double heatsinks...; Mordel: no exact/model-code match |
| **Flashman FLS-PR1** | BattleMech; 75 t; 54.0 km/h / 86.4 km/h | Mixed Tech / 3061; Level 3, Modified design | Chassis: FLS/HV PR1 Standard (IS); Engine: 375 General Motors XL Fusion (IS); Armor: Rock Hard Mark 1 Standard; Maker: Pryde Rock Industries; BV 1,617; Cost 18,181,625 C-Bills | 3 Selitex Radionic Large Lasers (IS); 5 Farstar-C ER Medium Lasers (C); 1 Buzzsaw Anti-Missile System (IS); 1 Zippo Mark X Flamer (IS) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/flashman_fls_pr1.html); Pryde Rock Industries / Medron Pryde; Shown to observers mere days after the first Viking came off the line in May of 3061, this 'Mech is very similar to all earlier Flashmans. The Eleventh 'Mech of the...; Mordel: no exact/model-code match |
| **Garnison GRN-PR1** | BattleMech; 35 t; 54.0 km/h / 86.4 km/h; jump 150 meters | Inner Sphere / 3063; Level 2, Standard design | Chassis: Rock Walk 2 Endo Steel; Engine: 175 Omni Fusion; Armor: Rock Hard Mark 1 Standard; Maker: Pryde Rock Industries; BV 1,044; Cost 2,875,410 C-Bills | 4 Diverse Optics Type 18 Medium Lasers; 3 Delta Dart LRM 5s | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/garnison_grn_pr1.html); Pryde Rock Industries / Medron Pryde; The Garnison, Norwegian for Garrison, PR-1 is a cheap, light, and fairly mobile weapons platform that can double as a civil works platform on the poorer worlds that...; Mordel: no exact/model-code match |
| **Guillotine GLT-PR1** | BattleMech; 70 t; 43.2 km/h / 64.8 km/h; jump 120 meters | Mixed Tech / 3061; Level 3, Standard design | Chassis: Crucis PR1 Endo Steel (IS); Engine: 280 VOX Fusion (IS); Armor: Rock Hard Mark 1 Standard; Maker: Pryde Rock Industries; BV 1,659; Cost 6,711,884 C-Bills | 4 Farstar-C ER Medium Lasers (C); 1 Sunglow Large Laser (IS); 1 Cruncher-C Streak SRM 6 (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/guillotine_glt_pr1.html); Pryde Rock Industries / Medron Pryde; Commissioned in 2499, the Guillotine saw action in every major Star League conflict. Therefore, when Pryde Rock chose their eighth 'Mech to produce, they chose to use...; Mordel: no exact/model-code match |
| **Highlander HGN-PR1** | BattleMech; 90 t; 32.4 km/h / 54.0 km/h; jump 90 meters | Mixed Tech / 3060; Level 3, Custom design | Chassis: Star League PR1 Standard (IS); Engine: 270 GM Fusion (IS); Armor: Rock Hard 2 Ferro-Fibrous; Maker: Pryde Rock Industries; BV 2,243; Cost 9,350,280 C-Bills | 1 M-7 Gauss Rifle (IS); 1 Cruncher-C Streak SRM 6 (C); 2 Farstar-C ER Medium Lasers (C); 1 Fireswarm-C LRM 20 (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/highlander_hgn_pr1.html); Pryde Rock Industries / Medron Pryde; The Highlander was originally designed to stand alone in defense of a city or other strongpoint or to provide support for a mixed-type attack. Originally introduced...; Mordel: no exact/model-code match |
| **Hussar HSR-PR1** | BattleMech; 30 t; 97.2 km/h / 151.2 km/h | Mixed Tech / 3060; Level 3, Modified design | Chassis: Benztrov PR1 Standard (IS); Engine: 270 General Motors XL Fusion (IS); Armor: Rock Hard 2 Ferro-Fibrous; Maker: Pryde Rock Industries; BV 1,168; Cost 6,983,340 C-Bills | 1 Starslayer-C ER PPC (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/hussar_hsr_pr1.html); Pryde Rock Industries / Medron Pryde; One of the most widely used recon 'Mechs in the Star League, the Hussar was a quick decision for Pryde Rock to redesign. Unfortunately it became the Fifth 'Mech of...; Mordel: no exact/model-code match |
| **King Crab KGC-PR1** | BattleMech; 100 t; 32.4 km/h / 54.0 km/h | Mixed Tech / 3060; Level 3, Modified design | Chassis: Hollis PR1 Standard (IS); Engine: 300 Vlar Fusion (IS); Armor: Rock Hard 2 Ferro-Fibrous; Maker: Pryde Rock Industries; BV 1,804; Cost 11,202,000 C-Bills | 2 Nutcruncher-C Ultra AC/20s (C); 1 Exostar Large Laser (IS); 1 Fireswarm-C LRM 20 (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/king_crab_kgc_pr1.html); Pryde Rock Industries / Medron Pryde; Originally placed General Kerensky's desk in 2741, the plans for this design showed armor nearly as heavy an entire light 'Mech, with the firepower to destroy mediums...; Mordel: no exact/model-code match |
| **Lancelot LNC-PR1** | BattleMech; 60 t; 64.8 km/h / 97.2 km/h | Mixed Tech / 3060; Level 3, Standard design | Chassis: MangoTech PR1 Standard (IS); Engine: 360 Hermes XL Fusion (IS); Armor: Rock Hard Mark 1 Standard; Maker: Pryde Rock Industries; BV 1,500; Cost 13,259,200 C-Bills | 2 Krupp Model 32 Large Lasers (IS); 1 Starslayer-C ER PPC (C); 1 Farstar-C ER Medium Laser (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/lancelot_lnc_pr1.html); Pryde Rock Industries / Medron Pryde; Originally seen in 2581, the Star League was highly impressed with this 'Mech, and it made Krupp Stellar Technologies Inc. into a reputable BattleMech designer....; Mordel: no exact/model-code match |
| **Mercury MCY-PR1** | BattleMech; 20 t; 86.4 km/h / 172.8 km/h | Mixed Tech / 3060; Level 3, Modified design | Chassis: Bergan PR1 Standard (IS); Engine: 160 LTV Fusion (IS); Armor: Rock Hard 2 Ferro-Fibrous; Maker: Pryde Rock Industries; BV 655; Cost 1,890,940 C-Bills | 2 Farstar-C ER Medium Lasers (C); 1 Hessen IX Small Laser (IS) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/mercury_mcy_pr1.html); Pryde Rock Industries / Medron Pryde; Originally hailed as the dawn of a new age in Battletechnology and the successor to the aging Stinger and Wasp, the Mercury was the fastest 'Mech ever made. Displayed...; Mordel: no exact/model-code match |
| **Serra-Pryde SRP-PR3** | BattleMech; 75 t; 43.2 km/h / 86.4 km/h; jump 120 meters | Mixed Tech / 3061; Level 3, Standard design | Chassis: Rock Walk 1 Standard (IS); Engine: 300 Vlar XL Fusion (IS); Armor: Rock Hard Mark 1 Standard; Maker: Pryde Rock Industries; BV 2,254; Cost 21,179,375 C-Bills | 1 Fireswarm-C LRM 20 (C); 1 Diverse Optics Sunbeam ER Small Laser (IS); 1 Starslayer-C ER PPC (C); 1 Norse Guardian ECM (IS); 1 Blankenburg Large Pulse Laser (IS); 1 Farstar-C ER Medium Laser (C); 1 Pinpricker-C Medium Pulse Laser (C); 1 Hessen IX Small Laser (IS) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/serra_pryde_srp_pr3.html); Pryde Rock Industries / Medron Pryde; A devestating 'Mech in the hands of a good pilot, the Serra-Pryde is oddly only the third youngest 'Mech produced by Pryde Rock Industries. Well over a decade ago a...; Mordel: no exact/model-code match |
| **Thug THG-PR1** | BattleMech; 80 t; 43.2 km/h / 64.8 km/h | Mixed Tech / 3060; Level 3, Modified design | Chassis: Earthwerks PR1 Endo Steel (IS); Engine: 320 Pitban Fusion (IS); Armor: Rock Hard Mark 1 Standard; Maker: Pryde Rock Industries; BV 2,164; Cost 9,123,241 C-Bills | 2 Starslayer-C ER PPCs (C); 2 Cruncher-C Streak SRM 6s (C); 1 Pinpricker-C Medium Pulse Laser (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/thug_thg_pr1.html); Pryde Rock Industries / Medron Pryde; After finding an old Castle Brian guarding a massive 'mech factory in 3058, the mercenary unit Terra's Pryde claimed the planet as their own, calling it Pryde Rock....; Mordel: no exact/model-code match |
| **Viking VKG-PR1** | BattleMech; 90 t; 32.4 km/h / 54.0 km/h | Mixed Tech / 3061; Level 3, Modified design | Chassis: GC PR1 Standard (IS); Engine: 270 General Motors Fusion (IS); Armor: Rock Hard Mark 1 Standard; Maker: Pryde Rock Industries; BV 2,212; Cost 11,200,500 C-Bills | 4 Fireswarm-C LRM 20s (C); 5 Farstar-C ER Medium Lasers (C); 4 Sperry Browning Machine Guns (IS) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/mechs/viking_vkg_pr1.html); Pryde Rock Industries / Medron Pryde; The Tenth Dirty Dozen 'Mech to reach prototype stage, this 'Mech is very different from the 'Mech built by Grumium Creations. Unlike the Beowulf, Comstar wanted this...; Mordel: no exact/model-code match |
| **Garrison GN-1** | BattleMech (contest winner); 35 t; 54.0 km/h / 86.4 km/h; jump 150 meters | Inner Sphere / 3067; Level 2, Standard design | Chassis: Endo Steel; Engine: 175 Omni Fusion; Armor: Ferro-Fibrous; Maker: (Unknown); BV 1,062; Cost 2,957,625 C-Bills | 4 Medium Lasers; 3 LRM 5s | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/contests/garrison_gn_1.html); JackMC (contest winner; hosted by P.R.I.); Mordel: no exact/model-code match |
| **Beagle Light Hover Scout PR1** | Combat Vehicle; 15 t; 129.6 km/h / 194.4 [259.2] km/h | Mixed Tech / 3062; Level 3, Modified design | Engine: Nissan 95 Fusion (IS) with Supercharger; Armor: Rock Hard 2 Ferro-Fibrous; Maker: Pryde Rock Industries; BV 483; Cost 1,888,055 C-Bills | 1 Farstar-C ER Medium Laser (C); 1 Beagle Active Probe (IS) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/vehicles/beagle_light_hover_scout_pr1.html); Pryde Rock Industries / Medron Pryde; Released in May of 3062, this is another expensive but interesting design. A fast scout tank, it is a very good campanion to the new Pinto chopper they have designed....; Mordel: no exact/model-code match |
| **Chaparral Light Artillery Tank PR1** | Combat Vehicle; 50 t; 43.2 km/h / 64.8 km/h | Mixed Tech / 3063; Level 3, Standard design | Engine: 200 Nissan Fusion (IS); Armor: Rock Hard 2 Ferro-Fibrous; Maker: Pryde Rock Industries; BV 725; Cost 2,498,500 C-Bills | 2 Farstar-C ER Medium Lasers (C); 1 Cruncher-C Streak SRM 6 (C); 1 AIL Arrow IV System (IS) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/vehicles/chaparral_light_artillery_tank_pr1.html); Pryde Rock Industries / Medron Pryde; The Chaparral is a tracked missile tank introduced in 2611 to serve among mobile units where self-propelled Long Toms and Snipers could not travel. After the loss of...; Mordel: no exact/model-code match |
| **Chevalier Light Tank PR1** | Combat Vehicle; 35 t; 64.8 km/h / 97.2 km/h | Mixed Tech / 3061; Level 3, Modified design | Engine: 190 RT Fusion (IS); Armor: Rock Hard Mark 1 Standard; Maker: Pryde Rock Industries; BV 557; Cost 1,111,942 C-Bills | 1 Blankenburg ER Large Laser (IS); 1 Cruncher-C Streak SRM 6 (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/vehicles/chevalier_light_tank_pr1.html); Pryde Rock Industries / Medron Pryde; Designed to give Comstar a new avenue of obtaining Chevaliers since their loss of Terra, the PRI engineers once again went out of their way with this vehicle. Like...; Mordel: no exact/model-code match |
| **Cyrano Gunship VTOL PR1** | Combat Vehicle; 30 t; 129.6 km/h / 194.4 [259.2] km/h | Mixed Tech / 3062; Level 3, Standard design | Engine: 220 DAV XL Fusion (IS) with Jet Boosters; Armor: Rock Hard 2 Ferro-Fibrous; Maker: Pryde Rock Industries; BV 3,255; Cost 9,930,000 C-Bills | 1 Rockhound Bloodhound Probe (IS); 1 Starslayer-C ER PPC (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/vehicles/cyrano_gunship_vtol_pr1.html); Pryde Rock Industries / Medron Pryde; The heaviest VTOL in the old Star League Defense Forces, the Cyrano was the standard gunship after 2622. It was designed to provide inexpensive support for ground...; Mordel: no exact/model-code match |
| **Gabriel Light Hover Tank PR1** | Combat Vehicle; 5 t; 162.0 km/h / 243.0 [324.0] km/h | Mixed Tech / 3062; Level 3, Modified design | Engine: 35 VOX Fusion (IS) with Jet Boosters; Armor: Rock Hard 3 Ferro-Aluminum; Maker: Pryde Rock Industries; BV 503; Cost 1,055,266 C-Bills | 1 Farstar-C ER Medium Laser (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/vehicles/gabriel_light_hover_tank_pr1.html); Pryde Rock Industries / Medron Pryde; We aren't sure why PRI opted to redesign this unique vehicle. Originally designed by Bowie Industries, an aerospace firm, this vehicle bears more in common with the...; Mordel: no exact/model-code match |
| **Kanga Heavy Hover/Jump Tank PR1** | Combat Vehicle; 50 t; 86.4 km/h / 129.6 km/h; jump 240 meters | Mixed Tech / 3062; Level 3, Custom design | Engine: 165 VOX Fusion (IS); Armor: Rock Hard 2 Ferro-Fibrous; Maker: Pryde Rock Industries; BV 1,522; Cost 4,097,000 C-Bills | 1 Lonworth Type V Autocannon/5 (IS); 1 Fireswarm-C LRM 20 (C); 1 Cruncher-C Streak SRM 6 (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/vehicles/kanga_heavy_hover-jump_tank_pr1.html); Pryde Rock Industries / Medron Pryde; Medron Pryde was intrigued by the Kanga Hover/Jump tank, especially after seeing a lance of well-maintained Comstar Kanga's handily outflank one of his vehicle lances...; Mordel: no exact/model-code match |
| **Lightning Medium Hover Tank PR1** | Combat Vehicle; 35 t; 129.6 km/h / 194.4 [259.2] km/h; jump 120 meters | Mixed Tech / 3062; Level 3, Modified design | Engine: 245 Magna XL Fusion (IS) with Jet Boosters; Armor: Rock Hard 2 Ferro-Aluminum; Maker: Pryde Rock Industries; BV 1,599; Cost 9,174,503 C-Bills | 2 Pinpricker-C Medium Pulse Lasers (C); 1 Cruncher-C Streak SRM 6 (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/vehicles/lightning_medium_hover_tank_pr1.html); Pryde Rock Industries / Medron Pryde; Another oddity from PRI, we are rather confused about this vehicle. Able to fly, barely, it can make up to nearly 260 KPH. The basic structure of it is built around...; Mordel: no exact/model-code match |
| **Nightshade Combat Interference VTOL PR1** | Combat Vehicle; 25 t; 129.6 km/h / 194.4 [259.2] km/h | Mixed Tech / 3062; Level 3, Standard design | Engine: 160 Vlar Fusion (IS) with Jet Boosters; Armor: Rock Hard Standard; Maker: Pryde Rock Industries; BV 1,088; Cost 6,186,889 C-Bills | 1 Farstar-C ER Medium Laser (C); 1 Heimdall Angel ECM Suite (IS); 1 Rockhound Bloodhound Probe (IS) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/vehicles/nightshade_combat_interference_vtol_pr1.html); Pryde Rock Industries / Medron Pryde; One of our agents has recently managed to obtain the following information about this new craft. It is a major refit on the old Nightshade first seen testing in July...; Mordel: no exact/model-code match |
| **Pinto Attack VTOL PR1** | Combat Vehicle; 30 t; 129.6 km/h / 194.4 [259.2] km/h | Mixed Tech / 3061; Level 3, Modified design | Engine: 220 DAV XL Fusion (IS) with Jet Boosters; Armor: Rock Hard 2 Ferro-Fibrous; Maker: Pryde Rock Industries; BV 3,688; Cost 9,404,000 C-Bills | 2 Farstar-C ER Medium Lasers (C); 1 Fireswarm-C LRM 20 (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/vehicles/pinto_attack_vtol_pr1.html); Pryde Rock Industries / Medron Pryde; First unveiled in September 3061, one month after the last of the First Dirty Dozen, the Pinto PR1 hailed the beginning of the Second Dirty Dozen, this one of...; Mordel: no exact/model-code match |
| **Puma Assault Tank PR1** | Combat Vehicle; 95 t; 32.4 km/h / 54.0 km/h | Mixed Tech / 3061; Level 3, Modified design | Engine: 285 Pitban Fusion (IS); Armor: Rock Hard 2 Ferro-Fibrous; Maker: Pryde Rock Industries; BV 1,535; Cost 6,774,397 C-Bills | 2 Fireswarm-C LRM 20s (C); 1 Starslayer-C ER PPC (C); 2 Farstar-C ER Medium Lasers (C); 1 Krieger Small Laser (IS); 1 SkyLight Model 5 Flamer (Vehicle) (IS); 1 Cruncher-C Streak SRM 6 (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/vehicles/puma_assault_tank_pr1.html); Pryde Rock Industries / Medron Pryde; Unveiled on December 23rd of 3061, this is the third vehicle of PRI's Second Dirty Dozen. Reports suggest that the engineers had participated in perhaps a little too...; Mordel: no exact/model-code match |
| **Rhino Assault Tank PR1** | Combat Vehicle; 80 t; 32.4 km/h / 54.0 km/h | Mixed Tech / 3062; Level 3, Standard design | Engine: 240 Pitban Fusion (IS); Armor: Rock Hard 2 Ferro-Fibrous; Maker: Pryde Rock Industries; BV 1,679; Cost 5,778,000 C-Bills | 4 Fireswarm-C LRM 20s (C); 2 Farstar-C ER Medium Lasers (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/vehicles/rhino_assault_tank_pr1.html); Pryde Rock Industries / Medron Pryde; Leopard Armor of Terra designed the Rhino in 2667 to have powerful weapons at long range. Other considerations were plainly secondary, as any Rhino crewman will...; Mordel: no exact/model-code match |
| **Ripper Light VTOL PR1** | Combat Vehicle; 10 t; 129.6 km/h / 194.4 [259.2] km/h | Mixed Tech / 3063; Level 3, Standard design | Engine: 70 Omni XL Fusion (IS) with Jet Boosters; Armor: Rock Hard Mark 1 Standard; Maker: Pryde Rock Industries; BV 1,638; Cost 1,507,289 C-Bills | 2 Farstar-C ER Medium Lasers (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/vehicles/ripper_light_vtol_pr1.html); Pryde Rock Industries / Medron Pryde; The Ripper grew out of the Star League's need for a VTOL aircraft that could carry a squad of men and equipment into a battle and emerge intact. Design specifications...; Mordel: no exact/model-code match |
| **Puyal PN-1** | Combat Vehicle (contest winner); 30 t; 86.4 km/h / 129.6 km/h | Inner Sphere / 3060; Level 2, Standard design | Engine: 100 GTI aerofusion Fusion; Armor: GTI standard aerograde Standard; Maker: GTI aerospace; BV 704; Cost 1,270,000 C-Bills | 1 PPC | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/contests/puyal_pn_1.html); Magic Pack (contest winner; hosted by P.R.I.); Designed as a cheap and easy to maintain troop transport the PN 1 Puyal (or storm in the designer's native tamil) is designed as a inexpensive airborne operations...; Mordel: no exact/model-code match |
| **Snapper ISV** | Combat Vehicle (contest winner); 30 t; 64.8 km/h / 97.2 km/h | Inner Sphere / 3025; Level 1, Custom design | Engine: 180 GM Fusion; Armor: Standard; Maker: (Unknown); BV 340; Cost 783,250 C-Bills | 3 Medium Lasers | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/contests/snapper_isv.html); Grey's Shadow (contest winner; hosted by P.R.I.); The Snapper ISV is a low-slung tracked vehicle designed to carry and support infantry in battle. Its design is advanced, yet simple, in order to give it the lowest...; Mordel: no exact/model-code match |
| **Hellcat III HCT-PR1** | Aerospace Fighter; 50 t; Thrust 7/11 | Mixed Tech / 3063; Level 3, Modified design | Engine: Rawlings 250 XL Fusion; Armor: Rock Hard 3 Ferro-aluminum (IS); Maker: Pryde Rock Industries; BV 2,329; Cost 7,290,042 C-Bills | 1 Starslayer-C ER PPC (C); 1 Rockhound Bloodhound Probe (IS); 8 Farstar-C ER Medium Laser (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/aerospace/hellcat_III_hct_pr1.html); Pryde Rock Industries / Medron Pryde; The Hellcat II was commissioned in 2710 for the Star League Defense Force, it had the position as a heavy scout that could normally outfight anything it couldn't...; Mordel: type not covered (Aerospace Fighter absent from index) |
| **Mako HCT-MA1** | Aerospace Fighter (contest winner); 50 t; Thrust 7/11 | Mixed Tech / 3063; Level 3, Modified design | Engine: Rawlings 250 XL Fusion; Armor: Rock Hard 3 Ferro-aluminum (IS); Maker: Mineria Aero; BV 2,329; Cost 6,927,542 C-Bills | 1 ER PPC (C); 1 Mineria Standard BAP Beagle Active Probe (IS); 8 ER Medium Laser (C) | [archived page](https://web.archive.org/web/20110720002415/http://www.pryderockindustries.com/pryderockindustries/contests/mako_hct_ma1.html); Tenkawa Akito (contest winner; hosted by P.R.I.); Contest-winning refit that precedes production Hellcat III; The Mako is a refit of the old Star League Hellcat II. Starting in 3047 Shadow Guards Aerospace Command noticed an increased amount of jumpship activity near the...; Mordel: type not covered (Aerospace Fighter absent from index) |

## 4. Dropship Irregulars creative designs (8 retained)

Source: P.R.I. Creative Jazz pages, Dropship Irregulars section (2008-05 Wayback captures). These are character/unit designs attached to fan fiction stories; creator names are from the story/design titles. Titles use the archived page Type/Model lines, including Shadow Hawk SHD-WOTD1 LAM and Cheetah CHT-1RS-MS. Rights: P.R.I. copyright notice applies; not granted.

| Unit | Type / mass / speed | Tech / rules | Stats | Armament | Source, creator, notes |
| --- | --- | --- | --- | --- | --- |
| **Zero ZRO-WOTD1 LAM** | Land AirMech; 50 t; 64.8 km/h / 97.2 km/h; jump 6 Standard Jump Jets | Mixed Tech / 3067; Level 3, Standard design | Chassis: Endo Steel (IS); Engine: 300 Vlar XL Fusion (IS); Armor: Standard; BV 3,072; Cost 17,388,000 C-Bills | 2 ER PPCs (C) | [archived story + stats](https://web.archive.org/web/20080516084224/http://www.pryderockindustries.com/downloads/creative/dropship_irregulars/wotd_medron_zero_lam.html); Medron Pryde (Dropship Irregulars creative page); Mordel: no exact/model-code match |
| **Shadow Hawk SHD-WOTD1 LAM** | Land AirMech; 55 t; 54.0 km/h / 86.4 km/h; jump 5 Pitban LFT-50 Standard Jump Jets | Inner Sphere / 3067; Level 3, Standard design | Chassis: Lang T1 Endo Steel; Engine: 275 Core Tek XL Fusion; Armor: Maximillian 43 Standard; BV 1,979; Cost 17,997,799 C-Bills | 1 ER Medium Laser; 1 LRM 5 w/ Artemis IV; 1 Rotary AC/5; 1 Streak SRM 2 | [archived story + stats](https://web.archive.org/web/20080516092025/http://www.pryderockindustries.com/downloads/creative/dropship_irregulars/wotd_fokker_shadow_hawk_lam.html); Fokker (Dropship Irregulars creative page); Mordel: no exact/model-code match; Partial: Mordel has Shadow Hawk LAM SHD-X1/X2 (55 t); SHD-WOTD1 code not on Mordel |
| **Snow Raven LAM** | Land AirMech; 55 t; 64.8 km/h / 97.2 km/h; jump 6 Pitban 6000 Standard Jump Jets | Mixed Tech / 3050; Level 3, Custom design | Chassis: Dort 100 Endo Steel (C); Engine: 330 Allied 250 XL Fusion (C); Armor: Durallex Light Ferro-Fibrous; BV 2,901; Cost 27,535,401 C-Bills | 5 ER Medium Lasers(C); 2 ER Small Lasers(C); 1 Laser AMS(C); 1 Light Active Probe(C) | [archived story + stats](https://web.archive.org/web/20080517024028/http://www.pryderockindustries.com/downloads/creative/dropship_irregulars/wotd_marcus_hunter_snow_raven_lam.html); Marcus Hunter (Dropship Irregulars creative page); The Snow Raven LAM is a unique design Built to order by the Diamond Sharks for Lord Hauptmann Marcus Hunter, formerly of the LAAF. He demanded...; Mordel: no exact/model-code match; Partial: Mordel custom Snow Raven (75 t) shares base name but is not a LAM |
| **Stingray F-94S** | Aerospace Fighter; 60 t; Thrust 7/11 | Mixed Tech / 3025; Level 3, Standard design | Engine: Vox 300 XL Fusion; Armor: I.S. Ferro-aluminum; BV 2,284; Cost 8,852,480 C-Bills | 1 Mydron Tornado Rotary AC/5 (IS); 2 Series 2a ER Medium Laser (C); 2 Series 6W ER Large Laser (C) | [archived story + stats](https://web.archive.org/web/20080516083251/http://www.pryderockindustries.com/downloads/creative/dropship_irregulars/10th_starlost_rednecks_steelfang_stingray.html); Steelfang (Dropship Irregulars creative page); Mordel: type not covered |
| **Cheetah CHT-1RS-MS** | BattleMech; 30 t; 108.0 km/h / 162.0 [216.0] km/h | Mixed Tech / 3058; Level 3, Custom design | Chassis: Endo Steel (IS); Engine: 300 XXL Fusion (IS); Armor: Ferro-Fibrous; BV 974; Cost 18,841,485 C-Bills | 2 Reciprocating Saws*(IS); 1 ER Small Laser (C); 2 ER Medium Lasers (C) | [archived story + stats](https://web.archive.org/web/20080516083914/http://www.pryderockindustries.com/downloads/creative/dropship_irregulars/bom_motown_cheetah_cht_1rs_ms.html); Motown Scrapper (Dropship Irregulars creative page); This unique mech was build for the Scrapper from the planet Motown in the Outland Alliance as his personal ride it carries two of the giant...; Mordel: no exact/model-code match; Partial: Cheetah chassis on Mordel; CHT-1RS-MS code not on Mordel |
| **Defiler Keg Stand** | BattleMech; 100 t; 32.4 km/h / 54.0 km/h; jump 3 Standard Jump Jets | Clan / 3067; Level 3, Custom design | Chassis: Standard; Engine: 300 XL Fusion; Armor: Standard; BV 3,044; Cost 28,712,500 C-Bills | 6 Medium Pulse Lasers; 1 Gauss Rifle; 2 LRM 10s; 1 Beer Hold*; 2 ER Medium Lasers; 1 Mini Fridge* | [archived story + stats](https://web.archive.org/web/20080516100212/http://www.pryderockindustries.com/downloads/creative/dropship_irregulars/bom_bowtie_bob_defiler_keg_stand.html); Bowtie Bob (Dropship Irregulars creative page); Originally designed by Clan Smoke Jaguar, the Defiler was still in prototype stage when Huntress was taken by Inner Sphere forces. Very few of...; Mordel: no exact/model-code match |
| **Archer IIC ARC-00K** | BattleMech; 70 t; 43.2 km/h / 64.8 [86.4] km/h | Mixed Tech / 3067; Level 3, Standard design | Chassis: Type AR1 Standard (C); Engine: 280 Clan Type XL Fusion (C) with Supercharger; Armor: Forged Type HH32 with CASE Standard; BV 2,190; Cost 20,656,899 C-Bills | 4 ER Med Pulse Lasers(C); 2 Type XXVI "Great Bow" LRM 20s(C); 1 Angel ECM Suite(C); 1 Series 1 Mk. 2a ER Small Laser(C) | [archived story + stats](https://web.archive.org/web/20080516091842/http://www.pryderockindustries.com/downloads/creative/dropship_irregulars/204th_major_tom_archer.html); Major Tom (Dropship Irregulars creative page); Mordel: no exact/model-code match; Partial: Archer IIC chassis on Mordel; ARC-00K code not on Mordel |
| **Johnny** | BattleMech; 35 t; 64.8 km/h / 97.2 km/h; jump 6 Luxor Load Lifters Standard Jump Jets | Inner Sphere / 3067; Level 2, Modified design | Chassis: Foundation Ultralight Endo Steel; Engine: 210 Omni Fusion; Armor: Durallex Nova Ferro-Fibrous | 4 Flamers; 2 ER Medium Lasers; 1 ER Small Laser; 1 Beagle Active Probe | [archived story + stats](https://web.archive.org/web/20080516083959/http://www.pryderockindustries.com/downloads/creative/dropship_irregulars/barrel_of_monkeys_greys_shadow_and_heeeeeres_johnny.html); Grey's Shadow (Dropship Irregulars creative page); Mordel: no exact/model-code match |

## 5. RetroTech MWDA-to-Classic conversions (17 retained)

Source: `schwag.org/~rocky/btech/DA2CBT/` (Wayback captures 2002-2009), a fan conversion project by Rocqueforte "Rocky" O'Leary / BattleTech Bay #216. The index lists 23 unit pages plus a New Rules page. In the checked captures, 20 unit pages had recoverable stat text; New Rules was captured as "Under Construction"; Black Hawk (Nova), ForestryMech (Modified) and MiningMech (Modified) were not recovered. Three recovered conversions (Demon Medium Tank, SM1 Tank Destroyer and Hatchetman HCT-6D) match Mordel entries and are excluded (section 8.1). Tundra Wolf TDWF-1A is retained because no TDWF-1A code exists on Mordel, with its base-name overlap with Mordel Tundra Wolf (id 2741, 75 t) recorded as a partial match (section 8.3). Rights: site says copyrighted material used without permission; not granted.

| Unit | Type / mass / speed | Tech | Stats | Armament | Source / notes |
| --- | --- | --- | --- | --- | --- |
| **AgroMech** (AGR-1A AgroMech) | IndustrialMech; 20 t; 32.25kph / 53.75kph | Inner Sphere - Level 3 | Chassis: Farmer-1A; Engine: BUU ICE 60; Armor: Bannson StarSlab; Maker: Bannson MechWorks; Note: Missing Left Hand Actuator. Tiller does 3 points of damage in hand-to-hand combat, and breaks on an attack roll of 2 or 3. It builds up... | Tiller (hand-to-hand); Reinforced Hand (punch) | [archived page](https://web.archive.org/web/20021011214440/http://www.schwag.org/~rocky/btech/DA2CBT/AgroMech.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match; Partial: Mordel IndustrialMech "AgroMech" id 520 (50 t) shares base name; AGR-1A code not on Mordel |
| **AgroMech (Modified)** (AGR-1B AgroMech) | IndustrialMech; 30 t; 21.5kph / 32.25kph | Inner Sphere - Level 3 | Chassis: Farmer-1A; Engine: BUU ICE 60; Armor: Bannson StarSlab; Maker: Bannson MechWorks; Note: Missing Left and Right Hand Actuators. Tiller does 3 points of damage in hand-to-hand combat, and breaks on an attack roll of 2 or 3. It... | Tiller (hand-to-hand); Clan Rotary Autocannon/2 | [archived page](https://web.archive.org/web/20021011215315/http://www.schwag.org/~rocky/btech/DA2CBT/AgroMechMod.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match; Partial: base name AgroMech matches Mordel id 520 (50 t); AGR-1B code not on Mordel |
| **Atlas** (AS7-DA1 Atlas) | BattleMech; 100 t; 32.25 / 53.75 | Mixed (Clan Chassis) - Level 2 | Chassis: Unknown; Engine: Unknown 300; Armor: Unknown with CASE; Maker: Unknown | 1 Clan Gauss Rifle; 2 Clan ER PPCs; 2 Clan Streak SRM 6s | [archived page](https://web.archive.org/web/20021011220239/http://www.schwag.org/~rocky/btech/DA2CBT/Atlas.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match; Partial: Atlas chassis on Mordel; AS7-DA1 code not on Mordel |
| **Catapult** (CPLT-DA1 Catapult) | BattleMech; 65 t; 43 / 64.5; jump 120 meters | Clan - Level 2 | Chassis: Unknown; Engine: Unknown 260 XL; Armor: Unknown with CASE; Maker: Unknown | 2 LRM 20s; 2 Large Pulse Lasers | [archived page](https://web.archive.org/web/20021012031209/http://www.schwag.org/~rocky/btech/DA2CBT/Catapult.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match; Partial: Catapult chassis on Mordel; CPLT-DA1 code not on Mordel |
| **ForestryMech** (FRST-7A ForestryMech) | IndustrialMech; 20 t; 32.25kph / 53.75kph | Inner Sphere - Level 3 | Chassis: Arbor-H7; Engine: EarthWerks ICE 60; Armor: EarthWerks CustomWeave/3; Maker: EarthWerks; Note: Missing Left Hand Actuator. Chainsaw does 1d6+1 points of damage in hand-to-hand combat, and breaks on an attack roll of 2 or 3. It... | Chainsaw (hand-to-hand); Reinforced Hand (punch) | [archived page](https://web.archive.org/web/20030529124229/http://www.schwag.org/~rocky/btech/DA2CBT/ForestryMech.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match; Partial: ForestryMech chassis on Mordel (ED-X3); FRST-7A code not on Mordel |
| **Gnome** (Gnome Battle Armor) | Battle Armor; mass n/s | Not stated on page | Armor: 14 points armor + 1 point for trooper; Note: When rolling to determine the number of missile hits, roll on the standard Battle Armor Missiles Table. If an odd number of missiles are... | Clan ER Small Laser; SRM-2 (2 shots, use Clan Streak SRM range profile) | [archived page](https://web.archive.org/web/20021012021800/http://www.schwag.org/~rocky/btech/DA2CBT/GnomeBA.html); Rocky O'Leary / BattleTech Bay #216; Mordel: type not covered (Battle Armor) |
| **HumHov Transport** (HumHov Transport Vehicle) | Combat Vehicle; 25 t; 96.75kph / 150.5kph | Clan - Level 2 | Engine: Unknown ICE 95; Armor: Unknown (standard); Maker: Unknown | Clan Ultra/2; Clan Machine Gun | [archived page](https://web.archive.org/web/20021012021221/http://www.schwag.org/~rocky/btech/DA2CBT/HumHov.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match |
| **JESII Strategic Missile Carrier** (JESII Strategic Missile Carrier) | Combat Vehicle; 65 t; 32.25kph / 54.75kph | Clan - Level 2 | Engine: Unknown ICE 195; Armor: Unknown (Ferro-Fibrous); Maker: Unknown; Note: Hint: Use iLRMs from Field Manual: Free World's League to simulate indirect fire capabilities of the MW:DA unit. | 4x Clan LRM-20 | [archived page](https://web.archive.org/web/20021012021337/http://www.schwag.org/~rocky/btech/DA2CBT/JESII.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match |
| **Jupiter** (JPT-01A Jupiter) | BattleMech; 100 t; 34kph / 54kph | Clan - Level 2 | Chassis: Olivetti Stage 9; Engine: BUU 300 XL; Armor: Bannson StarSlab with CASE; Maker: Bannson MechWerks; Note: Revised 2002-07-23, based on stats published in PC Gamer Issue 101 | 2 ER PPCs; 4 Ultra AC/5s; 2 LRM 15s | [archived page](https://web.archive.org/web/20021011220435/http://www.schwag.org/~rocky/btech/DA2CBT/Jupiter.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match; Partial: Mordel Jupiter base record id 1968 (100 t); JPT-01A code not on Mordel |
| **Legionaire** (LGN-01A Legionaire) | BattleMech; mass n/s; 53.75kph / 86kph | Clan - Level 3 | Chassis: Unknown; Engine: Unknown 275; Armor: Unknown; Maker: Unknown; Note: Clan Rotary Autocannon/10 has the same range profile as a Clan Ultra Autocannon/10 but follows the same rules as Inner Sphere Rotary... | 1 Rotary Autocannon/10 | [archived page](https://web.archive.org/web/20031110205547/http://www.schwag.org/~rocky/btech/DA2CBT/Legionaire.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match; Partial: Mordel Legionaire base record id 1434 (35 t); LGN-01A code not on Mordel |
| **Mad Cat Mk.III** (Mad Cat Mk III) | BattleMech; 90 t; 43 / 64.5 | Clan - Level 2 | Chassis: Unknown; Engine: Unknown 360 XL; Armor: Unknown with CASE; Maker: Unknown | 2 LRM 20s; 4 Machine Guns; 4 Large Pulse Lasers | [archived page](https://web.archive.org/web/20031110202831/http://www.schwag.org/~rocky/btech/DA2CBT/MadCat.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match; Partial: Mad Cat chassis on Mordel; Mad Cat Mk III name/code not found on Mordel |
| **M1 Marksman Tank** (M1 Marksman Tank) | Combat Vehicle; 80 t; 32.25kph / 53.75kph | Clan - Level 2 | Engine: Unknown Fusion 240; Armor: Unknown (Ferro-Fibrous); Maker: Unknown; Note: The Clan Gauss Rifle has the same range profile as the Inner Sphere Gauss Rifle, weights 15 tons and takes up 10 critical spaces. Each... | Clan Heavy Gauss Rifle; 2x Clan LRM-10; 2x Artemis IV; 2x Clan Streak SRM-4; 6 Clan Machine Guns | [archived page](https://web.archive.org/web/20021012030309/http://www.schwag.org/~rocky/btech/DA2CBT/Marksman.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match |
| **Mobile Tactical Command HQ** (Mobile Tactical Command HQ) | Combat Vehicle; 15 t; 64.50kph / 96.75kph | Clan - Level 2 | Engine: Unknown ICE 90; Armor: Unknown (Ferro-Fibrous); Maker: Unknown | Clan Vehicle Flamer | [archived page](https://web.archive.org/web/20021012031632/http://www.schwag.org/~rocky/btech/DA2CBT/MobileHQ.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match |
| **Purifier** (Purifier Battle Armor) | Battle Armor; mass n/s | Not stated on page | Armor: 6 points armor + 1 point for trooper; Note: The Light Narc unit has the same range profile as a Clan ER Small Laser, and carries 2 rounds. Unlike standard Battle Armor, the... | Clan ER Small Laser, or Clan Light TAG, or Light NARC (2 rounds; see notes) | [archived page](https://web.archive.org/web/20031113233025/http://www.schwag.org/~rocky/btech/DA2CBT/PurifierBA.html); Rocky O'Leary / BattleTech Bay #216; Mordel: type not covered (Battle Armor) |
| **Shandra Advanced Scout** (Shandra Advanced Scout Vehicle) | Combat Vehicle; 15 t; 86kph / 129kph | Clan - Level 2 | Engine: Unknown ICE 100; Armor: Unknown (standard); Maker: Unknown | Clan SRM-4 | [archived page](https://web.archive.org/web/20031113231721/http://www.schwag.org/~rocky/btech/DA2CBT/Shandra.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match |
| **Spider II** (SDR-10DA Spider II) | BattleMech; 30 t; 86 / 129; jump 240 meters | Clan - Level 2 | Chassis: Unknown; Engine: Unknown 240 XL; Armor: Unknown; Maker: Unknown; Note: Renamed to Spider II becuase there is no way that this thing looks anything like a Classic Battletech Spider! | 2 Medium Pulse Lasers | [archived page](https://web.archive.org/web/20040313134032/http://www.schwag.org/~rocky/btech/DA2CBT/SpiderII.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match; Partial: Spider II chassis on Mordel (Black Watch SDR-5Vrb); SDR-10DA code not on Mordel |
| **Tundra Wolf** (TDWF-1A Tundra Wolf) | BattleMech; 80 t; 43 / 64.5 | Clan - Level 2 | Chassis: Unknown; Engine: Unknown 320 XL; Armor: Unknown with CASE; Maker: Unknown; Note: Missing Right and Left Hand Actuators. | 1 Arrow IV Missile System; 2 Streak SRM 4s; 1 LB 10-X AC; 1 LRM 15; 1 ER Medium Laser | [archived page](https://web.archive.org/web/20031115064442/http://www.schwag.org/~rocky/btech/DA2CBT/TundraWolf.html); Rocky O'Leary / BattleTech Bay #216; Mordel: no exact/model-code match; Partial: Mordel Tundra Wolf base record id 2741 (75 t); TDWF-1A (80 t) not on Mordel |

## 6. The Pirate Jump Point / TRO 3025 Revised (1 retained)

Source: `rt000pui.eresmas.net/Battletech/3025Reloaded/` (2007 Wayback captures), a 2004 "TRO 3025 RELOADED / Revised" project by the site owner "Vampire". The pages are level-3 redesign sheets for 3025 light and medium BattleMechs with custom turrets and rules notes, not clean canon reprints. Thirteen of the fourteen model names/models already exist on Mordel and are excluded; only the field-modification variant **LCT-1H** has no Mordel model match. It is retained as a partial chassis overlap with the Locust family (section 8.3). Rights: no express reuse permission found; not granted.

| Unit | Type / mass / speed | Tech / rules | Stats | Armament | Source / notes |
| --- | --- | --- | --- | --- | --- |
| **LCT-1H Locust (Heavy MG variant)** | BattleMech; 20 t; 86.4 kph / 129.6 kph | Inner Sphere / 3025 (Level 1-3 campaign note); Field modification | Chassis: Bergan VII; Engine: 160 LTV; Armor: 1/Starslab; BV/Bill: not stated / not stated | 2 Heavy Machine Guns (replacing standard MGs); 1 ton HMG ammunition (100 shots) | [archived page](https://web.archive.org/web/20040330204111/http://rt000pui.eresmas.net/Battletech/3025Reloaded/Lights/Locust/Locust1H.html); "Vampire" / The Pirate Jump Point; Field refit note: replace standard MGs with 2 Heavy MGs (2×0.75 t), 1 t HMG ammo; reinforce shoulder turrets (+0.05 t each); net +1.55/-1.7 t; 0.15 t free.; Mordel: no exact/model-code match (LCT-1H absent; Locust base chassis exists) |

**Excluded TRO 3025 Revised pages (name/model already on Mordel; no new entries drafted):** LCT-1E Locust, LCT-1M Locust "Mosquito", LCT-1S Locust, LCT-1V Locust, LCT-2V Locust, STG-3R Stinger, WSP-1A Wasp, UM-R60 UrbanMech, OTT-7J Ostscout, FS9-H Firestarter, JR7-D Jenner, PNT-9R Panther, CDA-2A Cicada. Their archived pages are level-3 redesigns with altered stats, but under the no-duplicates rule the model matches were excluded; the Ostscout page is a fixed-torso/sensor-array rules variant, noted under rules and equipment in section 9.

## 7. The Human Sphere (Pryde Rock)

The Human Sphere is a large fan setting (3100 era) hosted by P.R.I. Its archived Defense Database master list (Wayback 2016 capture) has **455 design links** for **389 base designs** across twelve categories, plus HeavyMetal design zips. All 389 base designs are inventoried in the tables below; 9 pages are spotlighted with their recovered stat details. **322 base designs (386 links) are retained**; **67 base designs (69 links) are excluded** (55 exact name/model-code matches and 12 conservative chassis-only matches). 62 retained entries share a base chassis/name with a Mordel record but carry a distinct code absent from Mordel (section 8.3).

- Master list: [archived master_list.php](https://web.archive.org/web/20160331100836/http://www.pryderockindustries.com/humansphere/ddb/master_list.php)
- HeavyMetal zips recovered from Wayback: `hmp_human_sphere.zip` (189 files), `hmv_human_sphere.zip` (251), `hma_human_sphere.zip` (283), `hmba_human_sphere.zip` (57), `hml_human_sphere.zip` (29) = 809 design files. The master list also links two record-sheet PDFs (`rs_terran_reaches.pdf`, `rs_draconis_rifts.pdf`), not parsed in this pass. These binaries were archived but not executed; the HTML master list/pages were used for this catalogue.
- Rights: Human Sphere pages carry the P.R.I. notice and WizKids trademark notice; WizKids granted P.R.I. permission to use names/logos on P.R.I.'s website only, not to this archive. **No reuse permission granted.**

### 7.1 Human Sphere spotlight stat pages (9 examples within the retained 322)

| Unit | Type / mass / speed | Tech / rules | Stats | Armament | Source, creator, notes |
| --- | --- | --- | --- | --- | --- |
| **Vampire** | DropShip; 400 t; thrust 6/9 | Inner Sphere / 2715; Level 3, Standard design | Type: Aerodyne DropShip; Length: 42 meters; Engine: Donovan XX Standard; Armor: *ProtecTech Glaze*; Maker: Federated-Boeing Interstellar; BV 1,827; Cost 154,143,072 C-Bills | 4 Martell Medium Laser; 1 Holly SRM 6; 2 Holly LRM 20; 2 Exostar Large Laser | [archived page](https://web.archive.org/web/20160910054509/http://www.pryderockindustries.com/humansphere/ddb/spacecraft_dropships/vampire_%28human_sphere%29.htm); Human Sphere / Medron Pryde; The uninitiated could easily mistake the Vampire for a heavy aerospace fighter, and performance and weaponry would appear to back up this assumption. In reality,...; Mordel: type not covered |
| **Explorer** | JumpShip; 50000 t | Inner Sphere / 2703; Level 3, Standard design | Type: JumpShip; Length: 205 meters; Engine: Standard; Armor: Standard; Maker: Irian Technologies; BV 1,163; Cost 1,542,038,750 C-Bills | None | [archived page](https://web.archive.org/web/20080105071153/http://www.pryderockindustries.com/humansphere/ddb/spacecraft_jumpships/explorer_%28human_sphere%29.htm); Human Sphere / Medron Pryde; Though many have regarded the Scout-class JumpShip as the smallest in use today, such claims have long overlooked the tiny Explorer-class, a civilian JumpShip that...; Mordel: type not covered |
| **Loki Frigate** | War Frigate; 6300 t; thrust 5/8 | Clan / 3094; Level 3, Custom design | Type: WarShip; Engine: Standard; Armor: *Chameleon Armor*; Maker: Alshain AeroSpace; BV 8,270; Cost 4,175,639,700 C-Bills | 4 ER Large Laser; 6 ER Medium Laser; 3 ER Small Laser; 1 ATM 12; 24 Medium Pulse Laser; 16 Laser AMS; 8 Plasma Rifle (UK); 2 Large Pulse Laser | [archived page](https://web.archive.org/web/20080105071450/http://www.pryderockindustries.com/humansphere/ddb/spacecraft_war_frigates/loki_frigate_%28human_sphere%29.htm); Human Sphere / Medron Pryde; Named after Loki, the trickster god of Norse mythology, the Loki is a different breed of WarShip than most. She is similar to the old Star League Bug-Eye-class recon...; Mordel: type not covered |
| **Fredasa Destroyer** | WarShip; 175000 t; thrust 5/8 | Clan / 3080; Level 3, Standard design | Type: WarShip; Length: 415 meters; Engine: Standard; Armor: Lamellor Ferro-carbide; Maker: Lum Memorial Industriplex, Alshain AeroSpace, Red Tamar Industriplex, Dharma HyperSpace, Butler Alpha; BV 52,775; Cost 6,856,588,000 C-Bills | 8 NL45; 1 NAC/40; 16 ER Large Laser; 16 Plasma Rifle (UK); 2 Rotary AC/5 (UK); 2 Rotary AC/20 (UK); 16 Laser AMS; 4 NAC/10; 6 Streak SRM 6; 4 Streak LRM 20 | [archived page](https://web.archive.org/web/20080105072201/http://www.pryderockindustries.com/humansphere/ddb/spacecraft_warships/fredasa_destroyer_%28human_sphere%29.htm); Human Sphere / Medron Pryde; The Fredasa is one of several small WarShip designs first built by the Clans in the mid 30th century. Now they are mainline capital WarShips in many of the surviving...; Mordel: type not covered |
| **NL-42 "Battle Taxi"** | Small Craft; 200 t; thrust 6/9 | Inner Sphere / 2743; Level 3, Standard design | Type: Spheroid Small Craft; Length: 19 meters; Engine: Volfen Run Standard; Armor: StarSlab 500 Standard; Maker: Blackwell Heavy Industries; BV 1,299; Cost 12,855,100 C-Bills | 2 Cyclops XII ER Large Laser; 4 RAMTech 800P Medium Pulse Laser | [archived page](https://web.archive.org/web/20160910054311/http://www.pryderockindustries.com/humansphere/ddb/spacecraft_small_craft/nl-42_%27battle_taxi%27_%28human_sphere%29.htm); Human Sphere / Medron Pryde; The NL-42 troop transport is the military equivalent of the S-7A bus. Nicknamed the "Battle Taxi," the NL-42 is designed to deliver troops onto the hull of a target...; Mordel: type not covered |
| **BattleSat SDS** | Space Station; 1375 t | Inner Sphere / 3056; Level 3, Standard design | Type: Space Station; Length: 22 meters; Engine: Standard; Armor: Standard; Maker: BBP Industries; BV 1,088; Cost 12,508,525 C-Bills | 1 NL55 | [archived page](https://web.archive.org/web/20160910054042/http://www.pryderockindustries.com/humansphere/ddb/spacecraft_stations/battlesat_sds_%28human_sphere%29.htm); Human Sphere / Medron Pryde; Originally designed by the Draconis Combine to defend Luthien against a Clan naval assault, the BattleSats first proved their worth during the Jihad, crippling Word...; Mordel: type not covered |
| **Warthog** | Battle Armor; PA(L)/Exoskeleton (0-400 kg); 32.4 km/h; jump 90 meters | Inner Sphere / 3068; Level 2, Standard design / CBT Rules | Type: Humanoid; Armor: Standard; Maker: (Unknown); BV 7 (28 for 4); Cost 445,500 C-Bills, Including Trooper Training Costs of 150,000 C-bills | No weapons; modular equipment adaptors, armored gloves standard (overview) | [archived page](https://web.archive.org/web/20160910054652/http://www.pryderockindustries.com/humansphere/ddb/battlearmor/warthog_%28human_sphere%29.htm); Human Sphere / Medron Pryde; During the mid 3060s, Blue Shot Weapons entered the new construction craze of exoskeletons by building the Groundhog combat engineer exoskeleton. A very capable...; Mordel: type not covered |
| **Kestrel IIC Base (OmniVTOL)** | Combat Vehicle; 25 t; 162.0 km/h / 248.4 km/h | Clan / 3065; Level 2-FA, Standard design | Type: V.T.O.L. Omni; Engine: 235 VOX XL Fusion; Armor: ProTech Ferro-Fibrous; Maker: Blackwell Corporation; BV 256; Cost 4,180,382 C-Bills | None | [archived page](https://web.archive.org/web/20081120171340/http://www.pryderockindustries.com/humansphere/ddb/vehicles/kestrel_iic__base_%28human_sphere%29.htm); Human Sphere / Medron Pryde; The Kestrel was the third combat vehicle commissioned from Blackwell by Wolf's Dragoons in 3007. For decades it operated as the Dragoons' primary special forces...; Mordel: no match in index |
| **Raptor RTX2-O Base (OmniMech)** | BattleMech; 25 t; 75.6 km/h / 118.8 km/h | Inner Sphere / 3076; Level 3, Standard design | Type: Biped OmniMech; Engine: 175 Omni Fusion; Armor: Star Slab Glaze Laser Reflec.; Maker: Luthien Armor Works - OmniMech Production Facility; BV 348; Cost 2,154,949 C-Bills | None | [archived page](https://web.archive.org/web/20081120222115/http://www.pryderockindustries.com/humansphere/ddb/battlemechs/raptor_rtx2-omni_%28human_sphere%29.htm); Human Sphere / Medron Pryde; The Raptor was one of the first homegrown Inner Sphere OmniMechs. Many in the Draconis Combine Mustered Soldiery considered the Raptor, classified as a light 'Mech, a...; Mordel: no match in index |

### 7.2 Human Sphere full inventory (389 base designs)

Each row is one archived master-list base design. "Configs" lists additional master-list configuration links for that base. Source file paths are relative to `http://www.pryderockindustries.com/humansphere/ddb/`; archived copies use the per-row Wayback links with 14-digit capture timestamps. Mordel status: **retained** = no same-type exact name/model-code match on Mordel (a base-chassis overlap may still exist and is listed in section 8.3); **type not covered** = Mordel has no records for that type; **excluded** = exact name/model-code match or conservative chassis-only match on Mordel. Excluded rows are not counted as new units.

#### BattleMech (80 base designs; 42 retained, 38 excluded)

| Unit | Tons | Configs | Source file | Mordel check |
| --- | --- | --- | --- | --- |
| **Raptor 2 Omni** | 25 | - | `battlemechs/raptor_rtx2-omni_(human_sphere).htm` | Not on Mordel - retained |
| **Adder (Puma)** | 35 | - | `battlemechs/adder_(puma)_(human_sphere).htm` | Chassis match (Adder (Puma) [BASE] [bm]) - excluded |
| **Kidousei Omni** | 35 | - | `battlemechs/kidousei_ow-2_omni_(human_sphere).htm` | Not on Mordel - retained |
| **Chimera 2 Omni** | 40 | - | `battlemechs/chimera_cma-2_omni_(human_sphere).htm` | Not on Mordel - retained |
| **Strider 2 Omni** | 40 | - | `battlemechs/strider_sr2-omni_(human_sphere).htm` | Not on Mordel - retained |
| **Beowulf Omni** | 45 | - | `battlemechs/beowulf_beo-omni_(human_sphere).htm` | Not on Mordel - retained |
| **Firestarter III Omni** | 45 | - | `battlemechs/firestarter_fs-iii_omni_(human_sphere).htm` | Not on Mordel - retained |
| **Ice Ferret (Fenris)** | 45 | - | `battlemechs/ice_ferret_(fenris)_(human_sphere).htm` | Chassis match (Ice Ferret (Fenris) HH [bm]) - excluded |
| **Blackjack 2 Omni** | 50 | - | `battlemechs/blackjack_bj2-omni_(human_sphere).htm` | Not on Mordel - retained |
| **Blackjack 3 Omni** | 50 | - | `battlemechs/blackjack_bj3-omni_(human_sphere).htm` | Not on Mordel - retained |
| **Argus 5 OmniMech** | 60 | - | `battlemechs/argus_ags-5o_(human_sphere).htm` | Not on Mordel - retained |
| **Argus 6 OmniMech** | 60 | - | `battlemechs/argus_ags-6o_(human_sphere).htm` | Not on Mordel - retained |
| **Black Hawk 2 Omni** | 60 | - | `battlemechs/black_hawk-ku_bhku2-omni_(human_sphere).htm` | Not on Mordel - retained |
| **Avatar 2 Omni** | 70 | - | `battlemechs/avatar_av2_omni_(human_sphere).htm` | Not on Mordel - retained |
| **Timber Wolf (Mad Cat)** | 75 | - | `battlemechs/timber_wolf_(mad_cat)_(human_sphere).htm` | Exact match (Timber wolf (Mad Cat) [bm]) - excluded |
| **Gargoyle (Man O'War)** | 80 | - | `battlemechs/gargoyle_(man_o'_war)_(human_sphere).htm` | Chassis match (Gargoyle (Man O' War) KM [bm]) - excluded |
| **Sunder 1 Omni** | 90 | - | `battlemechs/sunder_sd1_omni_(human_sphere).htm` | Not on Mordel - retained |
| **Sunder 2 Omni** | 90 | - | `battlemechs/sunder_sd2_omni_(human_sphere).htm` | Not on Mordel - retained |
| **Viking Omni** | 90 | - | `battlemechs/viking_vkg-omni_(human_sphere).htm` | Not on Mordel - retained |
| **Fireball ALM-10D** | 20 | - | `battlemechs/fireball_alm-10d_(human_sphere).htm` | Exact match (Fireball ALM-10D [bm]) - excluded |
| **Locust LCT-3S** | 20 | - | `battlemechs/locust_lct-3s_(human_sphere).htm` | Exact match (Locust LCT-3S [bm]) - excluded |
| **Wasp WSP-3S** | 20 | - | `battlemechs/wasp_wsp-3s_(human_sphere).htm` | Exact match (Wasp WSP-3S [bm]) - excluded |
| **Koto KTO-4S** | 25 | - | `battlemechs/koto_kto-4s_(human_sphere).htm` | Not on Mordel - retained |
| **Locust IIC 1** | 25 | - | `battlemechs/locust_iic_1_(human_sphere).htm` | Not on Mordel - retained |
| **Valkyrie VLK-QG** | 30 | - | `battlemechs/valkyrie_vlk-qg_(human_sphere).htm` | Not on Mordel - retained |
| **Jenner JR7-R** | 35 | - | `battlemechs/jenner_jr7-r_(human_sphere).htm` | Exact match ((Production) Jenner JR7-R [bm] (model code JR7-R, id 52018)) - excluded |
| **Panther PNT-13K** | 35 | - | `battlemechs/panther_pnt-13k_(human_sphere).htm` | Exact match (Panther PNT-13K [bm]) - excluded |
| **Panther PNT-13R** | 35 | - | `battlemechs/panther_pnt-13r_(human_sphere).htm` | Not on Mordel - retained |
| **Daimyo DMO-5R** | 40 | - | `battlemechs/daimyo_dmo-5r_(human_sphere).htm` | Not on Mordel - retained |
| **Griffin IIC 1** | 40 | - | `battlemechs/griffin_iic_1_(human_sphere).htm` | Not on Mordel - retained |
| **Sentry SNT-05** | 40 | - | `battlemechs/sentry_snt-05_(human_sphere).htm` | Not on Mordel - retained |
| **Tsunami TS-P3S** | 40 | - | `battlemechs/tsunami_ts-p3s_(human_sphere).htm` | Not on Mordel - retained |
| **Watchman WTC-5R** | 40 | - | `battlemechs/watchman_wtc-5r_(human_sphere).htm` | Not on Mordel - retained |
| **Hellspawn HSN-10G** | 45 | - | `battlemechs/hellspawn_hsn-10g_(human_sphere).htm` | Exact match (Hellspawn HSN-10G [bm]) - excluded |
| **Scimitar HCT-7A** | 45 | - | `battlemechs/scimitar_hct-7a_(human_sphere).htm` | Not on Mordel - retained |
| **Centurion CN9-R** | 50 | - | `battlemechs/centurion_cn9-r_(human_sphere).htm` | Not on Mordel - retained |
| **Crab CRB-27H** | 50 | - | `battlemechs/crab_crb-27h_(human_sphere).htm` | Not on Mordel - retained |
| **Enforcer IV ENF-7N** | 50 | - | `battlemechs/enforcer_iv_enf-7n_(human_sphere).htm` | Not on Mordel - retained |
| **Tessen TSN-C3** | 50 | - | `battlemechs/tessen_tsn-c3_(human_sphere).htm` | Exact match (Tessen TSN-C3 [bm]) - excluded |
| **Uziel UZL-2S** | 50 | - | `battlemechs/uziel_uzl-2s_(human_sphere).htm` | Exact match (Uziel UZL-2S [bm]) - excluded |
| **Cronus CNS-3M** | 55 | - | `battlemechs/cronus_cns-3m_(human_sphere).htm` | Exact match (Cronus CNS-3M [bm]) - excluded |
| **Dervish DV-9D** | 55 | - | `battlemechs/dervish_dv-9d_(human_sphere).htm` | Exact match (Dervish DV-9D [bm]) - excluded |
| **Griffin GRF-7M** | 55 | - | `battlemechs/griffin_grf-7m_(human_sphere).htm` | Exact match (Griffin GRF-7M [bm]) - excluded |
| **Griffin GRF-8R** | 55 | - | `battlemechs/griffin_grf-8r_(human_sphere).htm` | Not on Mordel - retained |
| **Lineholder KW1-LH2F** | 55 | - | `battlemechs/lineholder_kw1-lh2f_(human_sphere).htm` | Not on Mordel - retained |
| **Lynx LNX-9R** | 55 | - | `battlemechs/lynx_lnx-9r_(human_sphere).htm` | Exact match (Lynx LNX-9R [bm]) - excluded |
| **Scorpion SCP-13M** | 55 | - | `battlemechs/scorpion_scp-13m_(human_sphere).htm` | Not on Mordel - retained |
| **Shadow Hawk SHD-5D** | 55 | - | `battlemechs/shadow_hawk_shd-5d_(human_sphere).htm` | Exact match (Shadow Hawk SHD-5D [bm]) - excluded |
| **Wolverine WVR-8D** | 55 | - | `battlemechs/wolverine_wvr-8d_(human_sphere).htm` | Exact match (Wolverine WVR-8D [bm]) - excluded |
| **Wolverine WVR-9R** | 55 | - | `battlemechs/wolverine_wvr-9r_(human_sphere).htm` | Exact match (Wolverine WVR-9R [bm]) - excluded |
| **Grand Dragon DRG-8R** | 60 | - | `battlemechs/grand_dragon_drg-8r_(human_sphere).htm` | Not on Mordel - retained |
| **Cestus CTS-6Z** | 65 | - | `battlemechs/cestus_cts-6z_(human_sphere).htm` | Exact match (Cestus CTS-6Z [bm]) - excluded |
| **Crusader CRD-5K** | 65 | - | `battlemechs/crusader_crd-5k_(human_sphere).htm` | Exact match (Crusader CRD-5K [bm]) - excluded |
| **Crusader CRD-9M** | 65 | - | `battlemechs/crusader_crd-9m_(human_sphere).htm` | Not on Mordel - retained |
| **JagerMech III JM6-K** | 65 | - | `battlemechs/jagermech_iii_jm6-k_(human_sphere).htm` | Not on Mordel - retained |
| **Morpheus MRP-5S** | 65 | - | `battlemechs/morpheus_mrp-5s_(human_sphere).htm` | Not on Mordel - retained |
| **Cataphract CTF-4TFR** | 70 | - | `battlemechs/cataphract_ctf-4tfr_(human_sphere).htm` | Not on Mordel - retained |
| **Daikyu DAI-03** | 70 | - | `battlemechs/daikyu_dai-03_(human_sphere).htm` | Exact match (Daikyu DAI-03 [bm]) - excluded |
| **Gallowglas C** | 70 | - | `battlemechs/gallowglas_c_(human_sphere).htm` | Chassis match (Gallowglas (C) GALC-1GLS [bm]) - excluded |
| **Grasshopper GHR-5H** | 70 | - | `battlemechs/grasshopper_ghr-5h_(human_sphere).htm` | Exact match (Grasshopper GHR-5H [bm]) - excluded |
| **JagerMech IV JM7-N** | 70 | - | `battlemechs/jagermech_iv_jm7-n_(human_sphere).htm` | Not on Mordel - retained |
| **No-Dachi NDA-3K** | 70 | - | `battlemechs/no-dachi_nda-3k_(human_sphere).htm` | Exact match (No-Dachi NDA-3K [bm]) - excluded |
| **Maelstrom MTR-5K** | 75 | - | `battlemechs/maelstrom_mtr-5k_(human_sphere).htm` | Exact match (Maelstrom MTR-5K [bm]) - excluded |
| **Marauder MAD-5D** | 75 | - | `battlemechs/marauder_mad-5d_(human_sphere).htm` | Exact match (Marauder MAD-5D [bm]) - excluded |
| **Marauder MAD-9K** | 75 | - | `battlemechs/marauder_mad-9k_(human_sphere).htm` | Exact match (Marauder MAD-9K [bm]) - excluded |
| **War Dog C** | 75 | - | `battlemechs/war_dog_c_(human_sphere).htm` | Not on Mordel - retained |
| **Hatamoto-Chi HTM-30T** | 80 | - | `battlemechs/hatamoto-chi_htm-30t_(human_sphere).htm` | Exact match (Hatamoto-Chi HTM-30T [bm]) - excluded |
| **Hatamoto-Chi HTM-31R** | 80 | - | `battlemechs/hatamoto-chi_htm-31r_(human_sphere).htm` | Not on Mordel - retained |
| **BattleMaster BLR-K3** | 85 | - | `battlemechs/battlemaster_blr-k3_(human_sphere).htm` | Exact match (BattleMaster BLR-K3 [bm]) - excluded |
| **BattleMaster BLR-K4** | 85 | - | `battlemechs/battlemaster_blr-k4_(human_sphere).htm` | Exact match (BattleMaster BLR-K4 [bm]) - excluded |
| **Black Watch BKW-9H** | 85 | - | `battlemechs/black_watch_bkw-9h_(human_sphere).htm` | Not on Mordel - retained |
| **Akuma AKU-2K** | 90 | - | `battlemechs/akuma_aku-2k_(human_sphere).htm` | Exact match (Akuma AKU-2K [bm]) - excluded |
| **Highlander HGN-738** | 90 | - | `battlemechs/highlander_hgn-738_(human_sphere).htm` | Exact match (Highlander HGN-738 [bm]) - excluded |
| **Cerberus MR-3R** | 95 | - | `battlemechs/cerberus_mr-3r_(human_sphere).htm` | Not on Mordel - retained |
| **Colossus CLS-6S** | 95 | - | `battlemechs/colossus_cls-6s_(human_sphere).htm` | Not on Mordel - retained |
| **Nightstar NSR-9J** | 95 | - | `battlemechs/nightstar_nsr-9j_(human_sphere).htm` | Exact match (Nightstar NSR-9J [bm]) - excluded |
| **Sagittaire SGT-9R** | 95 | - | `battlemechs/sagittaire_sgt-9r_(human_sphere).htm` | Chassis match (Sagittaire SGT-9R Clanslayer [bm]) - excluded |
| **Atlas AS7-R** | 100 | - | `battlemechs/atlas_as7-r_(human_sphere).htm` | Exact match (Atlas AS7-R [bm]) - excluded |
| **Imp C** | 100 | - | `battlemechs/imp_c_(human_sphere).htm` | Exact match (Imp C [bm]) - excluded |
| **Marauder II C** | 100 | - | `battlemechs/marauder_ii_c_(human_sphere).htm` | Exact match (Marauder II C [bm]) - excluded |

#### Combat Vehicle (58 base designs; 45 retained, 13 excluded)

| Unit | Tons | Configs | Source file | Mordel check |
| --- | --- | --- | --- | --- |
| **Kestrel IIC OmniChopper** | 25 | Prime, A, B, C, D | `vehicles/kestrel_iic__base_(human_sphere).htm` | Not on Mordel - retained |
| **Badger IIC OmniTank** | 30 | Prime, A, B, C, D, E, F | `vehicles/badger_iic__base_(human_sphere).htm` | Not on Mordel - retained |
| **Peregrine IIC "Starwolf" OmniVTOL** | 30 | Prime, A, B, C, SW | `vehicles/peregrine_iic__base_(human_sphere).htm` | Not on Mordel - retained |
| **Bandit IIC OmniTank** | 50 | Prime, A, B, C, D, E, F, G | `vehicles/bandit_iic__base_(human_sphere).htm` | Not on Mordel - retained |
| **Schiltron II OmniTank** | 80 | Prime, A, B, C, D | `vehicles/schiltron_ii__base_(human_sphere).htm` | Not on Mordel - retained |
| **Ajax 2 OmniTank** | 90 | Prime, A, B | `vehicles/ajax_2__base_(human_sphere).htm` | Not on Mordel - retained |
| **Limpet Half-Track APC** | 4 | - | `vehicles/limpet_half-track_(human_sphere).htm` | Not on Mordel - retained |
| **Ferret VTOL** | 5 | - | `vehicles/ferret_light_scout_vtol_(human_sphere).htm` | Not on Mordel - retained |
| **Wild Weasel VTOL** | 5 | - | `vehicles/wild_weasel_vtol_(human_sphere).htm` | Not on Mordel - retained |
| **Deuce and a Half** | 7 | - | `vehicles/deuce_and_a_half_(human_sphere).htm` | Not on Mordel - retained |
| **Crow 2 Scout VTOL** | 15 | - | `vehicles/crow_2_scout_vtol_(human_sphere).htm` | Not on Mordel - retained |
| **Marten Scout** | 15 | Troop, Bloodhound | `vehicles/marten_scout_vtol_(human_sphere).htm` | Chassis match (Marten Scout VTOL [Police] [cv]) - excluded |
| **CellCo Ranger UPU-3000** | 17 | - | `vehicles/cellco_ranger_upu-3000_(human_sphere).htm` | Chassis match (CellCo Ranger UPU-3000 Heavy Law Enforcement Vehicle Military [cv]) - excluded |
| **Minion - Tikonov** | 20 | - | `vehicles/minion_tfr_(human_sphere).htm` | Not on Mordel - retained |
| **Chi-ha CCV** | 24 | - | `vehicles/chi-ha_ccv_(human_sphere).htm` | Not on Mordel - retained |
| **Blizzard** | 25 | - | `vehicles/blizzard_tfr_(human_sphere).htm` | Chassis match (Blizzard XL [cv]) - excluded |
| **Scorpion** | 25 | - | `vehicles/scorpion__light_tank_(human_sphere).htm` | Exact match (Scorpion [cv]) - excluded |
| **Lifesaver Coolant Truck 135-K** | 30 | - | `vehicles/coolant_truck_135-k_(human_sphere).htm` | Exact match (Coolant Truck 135-K "Lifesaver" [cv] (id 401)) - excluded |
| **Peacekeeper SWAT Carrier** | 30 | - | `vehicles/peacekeeper_swat_carrier_(human_sphere).htm` | Chassis match (Peacekeeper SWAT Carrier VTOL [cv]) - excluded |
| **Pinto 2 Attack VTOL** | 30 | Transport | `vehicles/pinto_2_attack_vtol_(human_sphere).htm` | Not on Mordel - retained |
| **Chevalier 2** | 35 | AIV | `vehicles/chevalier_2_(human_sphere).htm` | Not on Mordel - retained |
| **Daimyo HQ 59-K** | 35 | - | `vehicles/daimyo_hq_59-k_(human_sphere).htm` | Not on Mordel - retained |
| **Pegasus C3** | 35 | - | `vehicles/pegasus_c3_(human_sphere).htm` | Not on Mordel - retained |
| **Pegasus C3 Master** | 35 | - | `vehicles/pegasus_c3_master_(human_sphere).htm` | Not on Mordel - retained |
| **Saladin C3** | 35 | - | `vehicles/saladin_c3_(human_sphere).htm` | Not on Mordel - retained |
| **Saracen C3** | 35 | - | `vehicles/saracen_c3_(human_sphere).htm` | Not on Mordel - retained |
| **Saxon** | 35 | - | `vehicles/saxon_(human_sphere).htm` | Chassis match (Saxon APC [cv]) - excluded |
| **Scimitar C3 Master** | 35 | - | `vehicles/scimitar_c3_(human_sphere).htm` | Not on Mordel - retained |
| **Striker MML** | 35 | - | `vehicles/striker_mml_tank_(human_sphere).htm` | Not on Mordel - retained |
| **Dillinger** | 40 | - | `vehicles/dillinger_(human_sphere).htm` | Not on Mordel - retained |
| **Silverfin Coastal Cutter** | 40 | - | `vehicles/silverfin_coastal_cutter_(human_sphere).htm` | Not on Mordel - retained |
| **Glaive** | 45 | - | `vehicles/glaive_(human_sphere).htm` | Chassis match (Glaive Medium Tank Downgrade [cv]) - excluded |
| **Drillson MML** | 50 | - | `vehicles/drillson_mml_(human_sphere).htm` | Not on Mordel - retained |
| **Maxim C3** | 50 | - | `vehicles/maxim_c3_(human_sphere).htm` | Not on Mordel - retained |
| **Maxim MML** | 50 | - | `vehicles/maxim_mml_(human_sphere).htm` | Not on Mordel - retained |
| **Musketeer MML** | 50 | - | `vehicles/musketeer_mml_(human_sphere).htm` | Not on Mordel - retained |
| **Vedette** | 50 | - | `vehicles/vedette_medium_tank_(human_sphere).htm` | Exact match (Vedette [cv]) - excluded |
| **Prowler 2** | 55 | - | `vehicles/prowler_2_(human_sphere).htm` | Not on Mordel - retained |
| **Bulldog - Stealth** | 60 | - | `vehicles/bulldog_stealth_(human_sphere).htm` | Not on Mordel - retained |
| **Manticore - Stealth** | 60 | - | `vehicles/manticore_stealth_(human_sphere).htm` | Not on Mordel - retained |
| **Missile Carrier, LRM - Quikscell** | 60 | - | `vehicles/lrm_carrier_qs_(human_sphere).htm` | Not on Mordel - retained |
| **Missile Carrier, MML - Quikscell** | 60 | - | `vehicles/mml_carrier_qs_(human_sphere).htm` | Not on Mordel - retained |
| **Missile Carrier, SRM - Quikscell** | 60 | - | `vehicles/srm_carrier_qs_(human_sphere).htm` | Not on Mordel - retained |
| **Missile Carrier, LRM - Tikonov** | 60 | - | `vehicles/lrm_carrier_tfr_(human_sphere).htm` | Not on Mordel - retained |
| **Missile Carrier, MML - Tikonov** | 60 | - | `vehicles/mml_carrier_tfr_(human_sphere).htm` | Not on Mordel - retained |
| **Missile Carrier, SRM - Tikonov** | 60 | - | `vehicles/srm_carrier_tfr_(human_sphere).htm` | Not on Mordel - retained |
| **Morningstar - Syrtis Federation** | 60 | - | `vehicles/morningstar_sf_(human_sphere).htm` | Not on Mordel - retained |
| **Morningstar - Tikonov** | 60 | - | `vehicles/morningstar_tfr_(human_sphere).htm` | Not on Mordel - retained |
| **Tokugawa III** | 60 | - | `vehicles/tokugawa_iii_(human_sphere).htm` | Not on Mordel - retained |
| **Pilum MML** | 70 | Arrow | `vehicles/pilum_mml_tank_(human_sphere).htm` | Not on Mordel - retained |
| **Brutus** | 75 | - | `vehicles/brutus_tfr_(human_sphere).htm` | Chassis match (Brutus (heavy tank) [cv]) - excluded |
| **Demolisher** | 80 | - | `vehicles/demolisher_(human_sphere).htm` | Exact match (Demolisher [cv]) - excluded |
| **Partisan 3** | 80 | Command, Company Command | `vehicles/partisan_3_(human_sphere).htm` | Not on Mordel - retained |
| **Partisan 3R** | 80 | - | `vehicles/partisan_3r_(human_sphere).htm` | Not on Mordel - retained |
| **Schrek PPC Carrier** | 80 | - | `vehicles/schrek_ppc_carrier_(human_sphere).htm` | Exact match (Schrek PPC Carrier [cv]) - excluded |
| **Challenger XV** | 90 | - | `vehicles/challenger_xv_mbt_(human_sphere).htm` | Not on Mordel - retained |
| **Ontos** | 95 | - | `vehicles/ontos_tfr_(human_sphere).htm` | Exact match (Ontos [cv]) - excluded |
| **Behemoth K2** | 100 | - | `vehicles/behemoth_k2_(human_sphere).htm` | Not on Mordel - retained |

#### ProtoMech (20 base designs; 4 retained, 16 excluded)

| Unit | Tons | Configs | Source file | Mordel check |
| --- | --- | --- | --- | --- |
| **Erinyes** | 2 | - | `protomechs/erinyes_[human_sphere].htm` | Exact match (Erinyes [pm]) - excluded |
| **Harpy** | 2 | - | `protomechs/harpy_[human_sphere].htm` | Exact match (Harpy [pm]) - excluded |
| **Cecerops** | 3 | - | `protomechs/cecerops_[human_sphere].htm` | Exact match (Cecerops [pm]) - excluded |
| **Siren** | 3 | - | `protomechs/siren_[human_sphere].htm` | Exact match (Siren [pm]) - excluded |
| **Orc** | 4 | - | `protomechs/orc_[human_sphere].htm` | Exact match (Orc [pm]) - excluded |
| **Satyr** | 4 | - | `protomechs/satyr_[human_sphere].htm` | Exact match (Satyr [pm]) - excluded |
| **Centaur** | 5 | - | `protomechs/centaur_[human_sphere].htm` | Exact match (Centaur [pm]) - excluded |
| **Deputy** | 5 | - | `protomechs/deputy_[human_sphere].htm` | Not on Mordel - retained |
| **Procyon** | 5 | - | `protomechs/procyon_[human_sphere].htm` | Exact match (Procyon [pm]) - excluded |
| **Chrysaor** | 6 | - | `protomechs/chrysaor_[human_sphere].htm` | Exact match (Chrysaor [pm]) - excluded |
| **Hydra** | 6 | - | `protomechs/hydra_[human_sphere].htm` | Exact match (Hydra [pm]) - excluded |
| **Basilisk** | 7 | - | `protomechs/basilisk_[human_sphere].htm` | Exact match (Basilisk [pm]) - excluded |
| **Matador** | 7 | - | `protomechs/matador_[human_sphere].htm` | Not on Mordel - retained |
| **Roc** | 7 | - | `protomechs/roc_[human_sphere].htm` | Exact match (Roc [pm]) - excluded |
| **Gorgon** | 8 | - | `protomechs/gorgon_[human_sphere].htm` | Exact match (Gorgon [pm]) - excluded |
| **Triton** | 8 | - | `protomechs/triton_[human_sphere].htm` | Exact match (Triton [pm]) - excluded |
| **Voltigeur** | 8 | - | `protomechs/voltigeur_[human_sphere].htm` | Not on Mordel - retained |
| **Delphyne** | 9 | - | `protomechs/delphyne_[human_sphere].htm` | Exact match (Delphyne [pm]) - excluded |
| **Minotaur** | 9 | - | `protomechs/minotaur_[human_sphere].htm` | Exact match (Minotaur [pm]) - excluded |
| **Sheriff** | 9 | - | `protomechs/sheriff_[human_sphere].htm` | Not on Mordel - retained |

#### Battle Armor (51 base designs; 51 retained, 0 excluded)

| Unit | Tons | Configs | Source file | Mordel check |
| --- | --- | --- | --- | --- |
| **Constable I PA(L)** | n/s | - | `battlearmor/constable_i_(human_sphere).htm` | Type not on Mordel - retained |
| **Constable II PA(L)** | n/s | - | `battlearmor/constable_ii_(human_sphere).htm` | Type not on Mordel - retained |
| **Aerie PA(L)** | n/s | - | `battlearmor/aerie_(human_sphere).htm` | Type not on Mordel - retained |
| **Tornado PA(L)** | n/s | - | `battlearmor/tornado_(human_sphere).htm` | Type not on Mordel - retained |
| **Nighthawk XXI PA(L)** | n/s | - | `battlearmor/nighthawk_xxi_(human_sphere).htm` | Type not on Mordel - retained |
| **Warthog** | n/s | - | `battlearmor/warthog_(human_sphere).htm` | Type not on Mordel - retained |
| **Flanquer FLQ-1** | n/s | - | `battlearmor/flanquer_flq-1_(human_sphere).htm` | Type not on Mordel - retained |
| **Flanquer FLQ-2** | n/s | - | `battlearmor/flanquer_flq-2_(human_sphere).htm` | Type not on Mordel - retained |
| **Flanquer FLQ-3** | n/s | - | `battlearmor/flanquer_flq-3_(human_sphere).htm` | Type not on Mordel - retained |
| **Flanquer FLQ-4** | n/s | - | `battlearmor/flanquer_flq-4_(human_sphere).htm` | Type not on Mordel - retained |
| **Constable V** | n/s | - | `battlearmor/constable_v_(human_sphere).htm` | Type not on Mordel - retained |
| **Kobold** | n/s | - | `battlearmor/kobold_(human_sphere).htm` | Type not on Mordel - retained |
| **Achileus** | n/s | - | `battlearmor/achileus_(human_sphere).htm` | Type not on Mordel - retained |
| **Gray Death Light Scout Armor** | n/s | - | `battlearmor/gray_death_light_scout_armor_(human_sphere).htm` | Type not on Mordel - retained |
| **Infiltrator MK. I** | n/s | - | `battlearmor/infiltrator_mk._i_(human_sphere).htm` | Type not on Mordel - retained |
| **Kage** | n/s | - | `battlearmor/kage_(human_sphere).htm` | Type not on Mordel - retained |
| **Sylph** | n/s | - | `battlearmor/sylph_(human_sphere).htm` | Type not on Mordel - retained |
| **Hurricane** | n/s | - | `battlearmor/hurricane_(human_sphere).htm` | Type not on Mordel - retained |
| **Clan BattleArmor** | n/s | - | `battlearmor/clan_battlearmor_[human_sphere].htm` | Type not on Mordel - retained |
| **Trinity - Asterion, Europa, Minos** | n/s | - | `battlearmor/trinity_[human_sphere].htm` | Type not on Mordel - retained |
| **Afreet** | n/s | - | `battlearmor/afreet_[human_sphere].htm` | Type not on Mordel - retained |
| **Rottweiler** | n/s | - | `battlearmor/rottweiler_[human_sphere].htm` | Type not on Mordel - retained |
| **Thraex** | n/s | - | `battlearmor/thraex_[human_sphere].htm` | Type not on Mordel - retained |
| **Ying Long** | n/s | - | `battlearmor/ying_long_[human_sphere].htm` | Type not on Mordel - retained |
| **Cavalier** | n/s | - | `battlearmor/cavalier_[human_sphere].htm` | Type not on Mordel - retained |
| **Elemental** | n/s | - | `battlearmor/elemental_[human_sphere].htm` | Type not on Mordel - retained |
| **Fa Shih** | n/s | - | `battlearmor/fa_shih_[human_sphere].htm` | Type not on Mordel - retained |
| **Genasi** | n/s | - | `battlearmor/genasi_(human_sphere).htm` | Type not on Mordel - retained |
| **Gray Death Standard** | n/s | - | `battlearmor/gray_death_standard_[human_sphere].htm` | Type not on Mordel - retained |
| **Icarus** | n/s | - | `battlearmor/icarus_(human_sphere).htm` | Type not on Mordel - retained |
| **Infiltrator MK. II** | n/s | - | `battlearmor/infiltrator_mk._ii_[human_sphere].htm` | Type not on Mordel - retained |
| **Longinus** | n/s | - | `battlearmor/longinus_[human_sphere].htm` | Type not on Mordel - retained |
| **Purifier** | n/s | - | `battlearmor/purifier_[human_sphere].htm` | Type not on Mordel - retained |
| **Raiden** | n/s | - | `battlearmor/raiden_[human_sphere].htm` | Type not on Mordel - retained |
| **Salamander** | n/s | - | `battlearmor/salamander_[human_sphere].htm` | Type not on Mordel - retained |
| **Space Cowboy** | n/s | - | `battlearmor/space_cowboy_[human_sphere].htm` | Type not on Mordel - retained |
| **Undine** | n/s | - | `battlearmor/undine_[human_sphere].htm` | Type not on Mordel - retained |
| **Void** | n/s | - | `battlearmor/void_[human_sphere].htm` | Type not on Mordel - retained |
| **Sloth** | n/s | - | `battlearmor/sloth_[human_sphere].htm` | Type not on Mordel - retained |
| **Phalanx A** | n/s | - | `battlearmor/phalanx_a_[human_sphere].htm` | Type not on Mordel - retained |
| **Phalanx B** | n/s | - | `battlearmor/phalanx_b_[human_sphere].htm` | Type not on Mordel - retained |
| **Murmillo** | n/s | - | `battlearmor/murmillo_[human_sphere].htm` | Type not on Mordel - retained |
| **Corona** | n/s | - | `battlearmor/corona_[human_sphere].htm` | Type not on Mordel - retained |
| **Gnome** | n/s | - | `battlearmor/gnome_[human_sphere].htm` | Type not on Mordel - retained |
| **Hoplomachus** | n/s | - | `battlearmor/hoplomachus_[human_sphere].htm` | Type not on Mordel - retained |
| **Golem** | n/s | - | `battlearmor/golem_[human_sphere].htm` | Type not on Mordel - retained |
| **Grenadier** | n/s | - | `battlearmor/grenadier_[human_sphere].htm` | Type not on Mordel - retained |
| **Fenrir** | n/s | - | `battlearmor/fenrir_[human_sphere].htm` | Type not on Mordel - retained |
| **Hauberk** | n/s | - | `battlearmor/hauberk_[human_sphere].htm` | Type not on Mordel - retained |
| **Kanazuchi** | n/s | - | `battlearmor/kanazuchi_[human_sphere].htm` | Type not on Mordel - retained |
| **Red Bull** | n/s | - | `battlearmor/red_bull_[human_sphere].htm` | Type not on Mordel - retained |

#### Land AirMech (4 base designs; 4 retained, 0 excluded)

| Unit | Tons | Configs | Source file | Mordel check |
| --- | --- | --- | --- | --- |
| **Serraphim LAM SRP-1** | 35 | - | `land_airmechs/serraphim_lam_srp-1_(human_sphere).htm` | Type not on Mordel - retained |
| **Phoenix Hawk LAM PXH-HK8** | 50 | - | `land_airmechs/phoenix_hawk_lam_pxh-hk8_(human_sphere).htm` | Type not on Mordel - retained |
| **Archangel LAM ARL-1S** | 55 | - | `land_airmechs/archangel_lam_arl-1s_(human_sphere).htm` | Type not on Mordel - retained |
| **Champion LAM CHP-5LAM** | 60 | - | `land_airmechs/champion_chp-5lam_(human_sphere).htm` | Type not on Mordel - retained |

#### Aerospace Fighter (23 base designs; 23 retained, 0 excluded)

| Unit | Tons | Configs | Source file | Mordel check |
| --- | --- | --- | --- | --- |
| **Boomerang Spotter Plane** | 5 | - | `spacecraft_fighters/boomerang_spotter_plane_(human_sphere).htm` | Type not on Mordel - retained |
| **Shuriken Spotter Plane** | 5 | - | `spacecraft_fighters/shuriken_spotter_plane_(human_sphere).htm` | Type not on Mordel - retained |
| **Comet Light Strike Fighter** | 10 | - | `spacecraft_fighters/comet_light_strike_fighter_(human_sphere).htm` | Type not on Mordel - retained |
| **Suzume Light Strike Fighter** | 10 | - | `spacecraft_fighters/suzume_light_strike_fighter_(human_sphere).htm` | Type not on Mordel - retained |
| **Boeing Jump Bomber** | 20 | - | `spacecraft_fighters/boeing_jump_bomber_(human_sphere).htm` | Type not on Mordel - retained |
| **Inseki Heavy Strike Fighter** | 45 | Inseki II | `spacecraft_fighters/inseki_heavy_strike_fighter_(human_sphere).htm` | Type not on Mordel - retained |
| **Dagger DARO-2 Omni Base** | 45 | Primary, A, B | `spacecraft_fighters/dagger_daro-2_base_(human_sphere).htm` | Type not on Mordel - retained |
| **Nephilim NPL-1 Omni Base** | 65 | Primary, A, B, C, D, E | `spacecraft_fighters/nephilim_npl-1o_base_(human_sphere).htm` | Type not on Mordel - retained |
| **Jagatai Omni Base** | 70 | Prime, A, B, C, D | `spacecraft_fighters/jagatai__base_(human_sphere).htm` | Type not on Mordel - retained |
| **Tatsu MIK-2 Omni Base** | 70 | Primary, A, B, C, D, E, F | `spacecraft_fighters/tatsu_mik-2o_base_(human_sphere).htm` | Type not on Mordel - retained |
| **Huscarl HSCL-2 Omni** | 75 | Primary, A, B, C | `spacecraft_fighters/huscarl_hscl-2-base_(human_sphere).htm` | Type not on Mordel - retained |
| **Seydlitz SYD-Z2B** | 20 | - | `spacecraft_fighters/seydlitz_syd-z2b_(human_sphere).htm` | Type not on Mordel - retained |
| **Thrush TR-8D** | 25 | - | `spacecraft_fighters/thrush_tr-8d_(human_sphere).htm` | Type not on Mordel - retained |
| **Lightning LTN-G20** | 50 | - | `spacecraft_fighters/lightning_ltn-g20_(human_sphere).htm` | Type not on Mordel - retained |
| **Samurai SL-31** | 50 | - | `spacecraft_fighters/samurai_sl-31_(human_sphere).htm` | Type not on Mordel - retained |
| **Transit TR-12D** | 50 | - | `spacecraft_fighters/transit_tr-12d_(human_sphere).htm` | Type not on Mordel - retained |
| **Oni ON-2** | 55 | - | `spacecraft_fighters/oni_on-2_(human_sphere).htm` | Type not on Mordel - retained |
| **Hellcat HCT-213** | 60 | - | `spacecraft_fighters/hellcat_hct-213_(human_sphere).htm` | Type not on Mordel - retained |
| **Lucifer II LCF-R16K** | 65 | - | `spacecraft_fighters/lucifer_ii_lcf-r16k_(human_sphere).htm` | Type not on Mordel - retained |
| **Shilone SL-17** | 65 | - | `spacecraft_fighters/shilone_sl-17_(human_sphere).htm` | Type not on Mordel - retained |
| **Slayer SL-15** | 80 | - | `spacecraft_fighters/slayer_sl-15_(human_sphere).htm` | Type not on Mordel - retained |
| **Riever F-700K** | 100 | - | `spacecraft_fighters/riever_f-700k_(human_sphere).htm` | Type not on Mordel - retained |
| **Stuka STU-D8** | 60 | - | `spacecraft_fighters/stuka_stu-d8_(human_sphere).htm` | Type not on Mordel - retained |

#### Small Craft (2 base designs; 2 retained, 0 excluded)

| Unit | Tons | Configs | Source file | Mordel check |
| --- | --- | --- | --- | --- |
| **NL-42 "Battle Taxi"** | 200 | - | `spacecraft_small_craft/nl-42_'battle_taxi'_(human_sphere).htm` | Type not on Mordel - retained |
| **NL-42C "Lupus"** | 200 | - | `spacecraft_small_craft/nl-42c_'lupus'_(human_sphere).htm` | Type not on Mordel - retained |

#### DropShip (47 base designs; 47 retained, 0 excluded)

| Unit | Tons | Configs | Source file | Mordel check |
| --- | --- | --- | --- | --- |
| **Vampire** | 400 | - | `spacecraft_dropships/vampire_(human_sphere).htm` | Type not on Mordel - retained |
| **Avenger D** | 1400 | - | `spacecraft_dropships/avenger-d_(human_sphere).htm` | Type not on Mordel - retained |
| **Avenger L** | 1400 | - | `spacecraft_dropships/avenger-l_(human_sphere).htm` | Type not on Mordel - retained |
| **Avenger S** | 1400 | - | `spacecraft_dropships/avenger-s_(human_sphere).htm` | Type not on Mordel - retained |
| **Claymore** | 1400 | - | `spacecraft_dropships/claymore_(human_sphere).htm` | Type not on Mordel - retained |
| **Talon** | 1500 | - | `spacecraft_dropships/talon_(human_sphere).htm` | Type not on Mordel - retained |
| **Aurora-D** | 1600 | - | `spacecraft_dropships/aurora-d_(human_sphere).htm` | Type not on Mordel - retained |
| **Aurora-D Gunship** | 1600 | - | `spacecraft_dropships/aurora-d_gunship_(human_sphere).htm` | Type not on Mordel - retained |
| **Aurora-S** | 1600 | - | `spacecraft_dropships/aurora-s_(human_sphere).htm` | Type not on Mordel - retained |
| **Aurora-S Gunship** | 1600 | - | `spacecraft_dropships/aurora-s_gunship_(human_sphere).htm` | Type not on Mordel - retained |
| **Leopard-D** | 1720 | - | `spacecraft_dropships/leopard-d_(human_sphere).htm` | Type not on Mordel - retained |
| **Leopard CV-D** | 1720 | - | `spacecraft_dropships/leopard_cv-d_(human_sphere).htm` | Type not on Mordel - retained |
| **Gazelle-D** | 1905 | - | `spacecraft_dropships/gazelle-d_(human_sphere).htm` | Type not on Mordel - retained |
| **Gazelle-M** | 1905 | - | `spacecraft_dropships/gazelle-m_(human_sphere).htm` | Type not on Mordel - retained |
| **Gazelle-F** | 2400 | - | `spacecraft_dropships/gazelle-f_(human_sphere).htm` | Type not on Mordel - retained |
| **Intruder Obsolete** | 3000 | - | `spacecraft_dropships/intruder_obsolete_(human_sphere).htm` | Type not on Mordel - retained |
| **Intruder Upgraded** | 3000 | - | `spacecraft_dropships/intruder_upgraded_(human_sphere).htm` | Type not on Mordel - retained |
| **Buccaneer** | 3500 | - | `spacecraft_dropships/buccaneer_(human_sphere).htm` | Type not on Mordel - retained |
| **Buccaneer A** | 3500 | - | `spacecraft_dropships/buccaneer-a_(human_sphere).htm` | Type not on Mordel - retained |
| **Buccaneer D** | 3500 | - | `spacecraft_dropships/buccaneer-d_(human_sphere).htm` | Type not on Mordel - retained |
| **Buccaneer M** | 3500 | - | `spacecraft_dropships/buccaneer-m_(human_sphere).htm` | Type not on Mordel - retained |
| **Buccaneer S** | 3500 | - | `spacecraft_dropships/buccaneer-s_(human_sphere).htm` | Type not on Mordel - retained |
| **Union-D** | 3500 | - | `spacecraft_dropships/union-d_(human_sphere).htm` | Type not on Mordel - retained |
| **Seeker-F** | 3700 | - | `spacecraft_dropships/seeker-f_(human_sphere).htm` | Type not on Mordel - retained |
| **Nagumo 2** | 4200 | - | `spacecraft_dropships/nagumo_2_(human_sphere).htm` | Type not on Mordel - retained |
| **Condor Obsolete** | 4500 | - | `spacecraft_dropships/condor_obsolete_(human_sphere).htm` | Type not on Mordel - retained |
| **Condor Upgraded** | 4500 | - | `spacecraft_dropships/condor_upgraded_(human_sphere).htm` | Type not on Mordel - retained |
| **Okinawa 3** | 4500 | - | `spacecraft_dropships/okinawa_3_(human_sphere).htm` | Type not on Mordel - retained |
| **Triumph Obsolete** | 5600 | - | `spacecraft_dropships/triumph_obsolete_(human_sphere).htm` | Type not on Mordel - retained |
| **Hirsch Transport** | 8000 | - | `spacecraft_dropships/hirsch_transport_(human_sphere).htm` | Type not on Mordel - retained |
| **Hirsch Assault** | 8000 | - | `spacecraft_dropships/hirsch_assault_(human_sphere).htm` | Type not on Mordel - retained |
| **Hirsch Civilian** | 8000 | - | `spacecraft_dropships/hirsch_civilian_(human_sphere).htm` | Type not on Mordel - retained |
| **Overlord Obsolete** | 9700 | - | `spacecraft_dropships/overlord_obsolete_(human_sphere).htm` | Type not on Mordel - retained |
| **Overlord Upgraded** | 9700 | - | `spacecraft_dropships/overlord_upgraded_(human_sphere).htm` | Type not on Mordel - retained |
| **Overlord-A4** | 9700 | - | `spacecraft_dropships/overlord-a4_(human_sphere).htm` | Type not on Mordel - retained |
| **Vengeance Obsolete** | 10000 | - | `spacecraft_dropships/vengeance_obsolete_(human_sphere).htm` | Type not on Mordel - retained |
| **Vengeance Upgraded** | 11000 | - | `spacecraft_dropships/vengeance_upgraded_(human_sphere).htm` | Type not on Mordel - retained |
| **Overlord-C** | 11550 | - | `spacecraft_dropships/overlord-c_(human_sphere).htm` | Type not on Mordel - retained |
| **Cargoking** | 12500 | - | `spacecraft_dropships/cargoking_(human_sphere).htm` | Type not on Mordel - retained |
| **Cargomaster** | 12500 | - | `spacecraft_dropships/cargomaster_(human_sphere).htm` | Type not on Mordel - retained |
| **Excalibur Obsolete** | 16000 | - | `spacecraft_dropships/excalibur_obsolete_(human_sphere).htm` | Type not on Mordel - retained |
| **Excalibur Upgraded** | 16000 | - | `spacecraft_dropships/excalibur_upgraded_(human_sphere).htm` | Type not on Mordel - retained |
| **Excalibur DSI** | 16000 | - | `spacecraft_dropships/excalibur_dsi_(human_sphere).htm` | Type not on Mordel - retained |
| **Rose 2** | 16000 | - | `spacecraft_dropships/rose_2_(human_sphere).htm` | Type not on Mordel - retained |
| **Doragonhono'o** | 16000 | - | `spacecraft_dropships/doragonhono'o_(human_sphere).htm` | Type not on Mordel - retained |
| **Nekohono'o 2** | 16000 | - | `spacecraft_dropships/nekohono'o_2_(human_sphere).htm` | Type not on Mordel - retained |
| **Conquistador 2** | 17400 | - | `spacecraft_dropships/conquistador_2_(human_sphere).htm` | Type not on Mordel - retained |

#### JumpShip (17 base designs; 17 retained, 0 excluded)

| Unit | Tons | Configs | Source file | Mordel check |
| --- | --- | --- | --- | --- |
| **Explorer** | 50000 | - | `spacecraft_jumpships/explorer_(human_sphere).htm` | Type not on Mordel - retained |
| **Scout** | 90000 | - | `spacecraft_jumpships/scout_(human_sphere).htm` | Type not on Mordel - retained |
| **Quetzalcoatl-Scout** | 90000 | - | `spacecraft_jumpships/quetzalcoatl-scout_(human_sphere).htm` | Type not on Mordel - retained |
| **Scout-C** | 90000 | - | `spacecraft_jumpships/scout-c_(human_sphere).htm` | Type not on Mordel - retained |
| **Hunter** | 95000 | - | `spacecraft_jumpships/hunter_(human_sphere).htm` | Type not on Mordel - retained |
| **Merchant** | 120000 | - | `spacecraft_jumpships/merchant_(human_sphere).htm` | Type not on Mordel - retained |
| **Invader** | 152000 | - | `spacecraft_jumpships/invader_(human_sphere).htm` | Type not on Mordel - retained |
| **Magellan** | 175000 | - | `spacecraft_jumpships/magellan_(human_sphere).htm` | Type not on Mordel - retained |
| **Samantha** | 175000 | - | `spacecraft_jumpships/samantha_(human_sphere).htm` | Type not on Mordel - retained |
| **Pavel Ridzik** | 245000 | - | `spacecraft_jumpships/pavel_ridzik_(human_sphere).htm` | Type not on Mordel - retained |
| **Comitatus** | 250000 | - | `spacecraft_jumpships/comitatus_(human_sphere).htm` | Type not on Mordel - retained |
| **Tramp** | 250000 | - | `spacecraft_jumpships/tramp_(human_sphere).htm` | Type not on Mordel - retained |
| **Star Lord** | 274000 | - | `spacecraft_jumpships/star_lord_(human_sphere).htm` | Type not on Mordel - retained |
| **Tessen Q-Ship** | 274000 | - | `spacecraft_jumpships/tessen_q-ship_(human_sphere).htm` | Type not on Mordel - retained |
| **Odyssey** | 345000 | - | `spacecraft_jumpships/odyssey_(human_sphere).htm` | Type not on Mordel - retained |
| **Monolith** | 380000 | - | `spacecraft_jumpships/monolith_(human_sphere).htm` | Type not on Mordel - retained |
| **Monolith-T** | 380000 | - | `spacecraft_jumpships/monolith-t_(human_sphere).htm` | Type not on Mordel - retained |

#### War Frigate (50 base designs; 50 retained, 0 excluded)

| Unit | Tons | Configs | Source file | Mordel check |
| --- | --- | --- | --- | --- |
| **Titan Scout** | 5500 | - | `spacecraft_war_frigates/titan_scout_(human_sphere).htm` | Type not on Mordel - retained |
| **Loki Frigate** | 6300 | - | `spacecraft_war_frigates/loki_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Lungchuan Frigate** | 10200 | - | `spacecraft_war_frigates/lungchuan_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Neko-te Frigate** | 16000 | - | `spacecraft_war_frigates/neko-te_frigate_(human_sphere.htm` | Type not on Mordel - retained |
| **Arthur Frigate** | 17400 | - | `spacecraft_war_frigates/arthur_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Scorpion Frigate** | 19100 | - | `spacecraft_war_frigates/scorpion_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Riga Escort Frigate** | 25600 | - | `spacecraft_war_frigates/riga_escort_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Magnum MK 7 Frigate** | 27800 | - | `spacecraft_war_frigates/magnum_mk_7_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Yuan Yang Frigate** | 32000 | - | `spacecraft_war_frigates/yuan_yang_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Rogue Wind Frigate** | 34900 | - | `spacecraft_war_frigates/rogue_wind_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Snaphaunce Frigate** | 35100 | - | `spacecraft_war_frigates/snaphaunce_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Osis Frigate** | 38900 | - | `spacecraft_war_frigates/osis_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Jade Lanner Frigate** | 41500 | - | `spacecraft_war_frigates/jade_lanner_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Nelson Frigate** | 43400 | - | `spacecraft_war_frigates/nelson_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Victor Frigate** | 44900 | - | `spacecraft_war_frigates/victor_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Merlin Carrier** | 46300 | - | `spacecraft_war_frigates/merlin_carrier_(human_sphere).htm` | Type not on Mordel - retained |
| **Tai Chi Frigate** | 47100 | - | `spacecraft_war_frigates/tai_chi_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Primus Frigate** | 48300 | - | `spacecraft_war_frigates/primus_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Baldur Frigate** | 49600 | - | `spacecraft_war_frigates/baldur_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Freya Frigate** | 49800 | - | `spacecraft_war_frigates/freya_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Krivak Frigate** | 51400 | - | `spacecraft_war_frigates/krivak_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Terra Frigate** | 52100 | - | `spacecraft_war_frigates/terra_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Ophidian Frigate** | 52400 | - | `spacecraft_war_frigates/ophidian_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Alliance Frigate** | 53400 | - | `spacecraft_war_frigates/alliance_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Shiva Frigate** | 54800 | - | `spacecraft_war_frigates/shiva_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Mandarin Frigate** | 61500 | - | `spacecraft_war_frigates/mandarin_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Naginata Frigate** | 63400 | - | `spacecraft_war_frigates/naginata_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Davion Frigate** | 67300 | - | `spacecraft_war_frigates/davion_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Jade Hawk Frigate** | 67400 | - | `spacecraft_war_frigates/jade_hawk_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Shuang Gou Frigate** | 69700 | - | `spacecraft_war_frigates/shuang_gou_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Ashiko Frigate** | 71200 | - | `spacecraft_war_frigates/ashiko_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Uhlan Frigate** | 75400 | - | `spacecraft_war_frigates/uhlan_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Humphreys Frigate** | 79200 | - | `spacecraft_war_frigates/humphreys_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Athena Frigate** | 83500 | - | `spacecraft_war_frigates/athena_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Eagle II Frigate** | 83500 | - | `spacecraft_war_frigates/eagle_ii_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Hodur Frigate** | 85200 | - | `spacecraft_war_frigates/hodur_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Venus Frigate** | 86400 | - | `spacecraft_war_frigates/venus_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Great Wolf Frigate** | 87500 | - | `spacecraft_war_frigates/great_wolf_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Kan Dao Frigate** | 89700 | - | `spacecraft_war_frigates/kan_dao_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Skadi Frigate** | 92600 | - | `spacecraft_war_frigates/skadi_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Sea Fox Frigate** | 94200 | - | `spacecraft_war_frigates/sea_fox_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Wagon Wheel Frigate** | 94200 | - | `spacecraft_war_frigates/wagon_wheel_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Remington MK 4 Frigate** | 94600 | - | `spacecraft_war_frigates/remington_mk_4_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Destrier Frigate** | 95700 | - | `spacecraft_war_frigates/destrier_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Ono Frigate** | 96900 | - | `spacecraft_war_frigates/ono_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Poseidon Frigate** | 97300 | - | `spacecraft_war_frigates/poseidon_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Liburnia Frigate** | 98200 | - | `spacecraft_war_frigates/liburnia_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Noton Frigate** | 98200 | - | `spacecraft_war_frigates/noton_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Doune Frigate** | 99900 | - | `spacecraft_war_frigates/doune_frigate_(human_sphere).htm` | Type not on Mordel - retained |
| **Speer Frigate** | 99900 | - | `spacecraft_war_frigates/speer_frigate_(human_sphere).htm` | Type not on Mordel - retained |

#### WarShip (34 base designs; 34 retained, 0 excluded)

| Unit | Tons | Configs | Source file | Mordel check |
| --- | --- | --- | --- | --- |
| **Magestrix Destroyer** | 146000 | - | `spacecraft_warships/magestrix_destroyer_(human_sphere).htm` | Type not on Mordel - retained |
| **Fredasa Destroyer** | 175000 | - | `spacecraft_warships/fredasa_destroyer_(human_sphere).htm` | Type not on Mordel - retained |
| **Zechetinu Destroyer** | 180000 | - | `spacecraft_warships/zechetinu_destroyer_(human_sphere).htm` | Type not on Mordel - retained |
| **Inazuma Destroyer** | 198000 | - | `spacecraft_warships/inazuma_destroyer_(human_sphere).htm` | Type not on Mordel - retained |
| **Mouhnr (Lightning) Destroyer** | 198000 | - | `spacecraft_warships/mouhnr_(lightning)_destroyer_(human_sphere).htm` | Type not on Mordel - retained |
| **Fox I Destroyer** | 235000 | - | `spacecraft_warships/fox_i_destroyer_(human_sphere).htm` | Type not on Mordel - retained |
| **Fox II Destroyer** | 235000 | - | `spacecraft_warships/fox_ii_destroyer_(human_sphere).htm` | Type not on Mordel - retained |
| **Fox III Destroyer** | 235000 | - | `spacecraft_warships/fox_iii_destroyer_(human_sphere).htm` | Type not on Mordel - retained |
| **Mars Destroyer** | 240000 | - | `spacecraft_warships/mars_destroyer_(human_sphere).htm` | Type not on Mordel - retained |
| **Carrack Transport** | 300000 | - | `spacecraft_warships/carrack_transport_(human_sphere).htm` | Type not on Mordel - retained |
| **Vincent MK 43 Destroyer - Mars** | 412000 | - | `spacecraft_warships/vincent_mk_43_destroyer_(human_sphere)_mars.htm` | Type not on Mordel - retained |
| **Cranston MK 45 Destroyer** | 412000 | - | `spacecraft_warships/cranston_mk_45_destroyer_(human_sphere).htm` | Type not on Mordel - retained |
| **Vincent MK T5 Destroyer - TCW Vandenberg** | 412000 | - | `spacecraft_warships/vincent_mk_t5_destroyer_(human_sphere)_tcw_vandenberg.htm` | Type not on Mordel - retained |
| **Schild Destroyer** | 415000 | - | `spacecraft_warships/schild_destroyer_(human_sphere).htm` | Type not on Mordel - retained |
| **Winchester WC-3 Cruiser** | 443000 | - | `spacecraft_warships/winchester_wc-3_cruiser_(human_sphere).htm` | Type not on Mordel - retained |
| **Yamato Cruiser** | 450900 | - | `spacecraft_warships/yamato_cruiser_(human_sphere).htm` | Type not on Mordel - retained |
| **Alexander Cruiser** | 451800 | - | `spacecraft_warships/alexander_cruiser_(human_sphere).htm` | Type not on Mordel - retained |
| **Impavido Cruiser** | 485000 | - | `spacecraft_warships/impavido_cruiser_(human_sphere).htm` | Type not on Mordel - retained |
| **Durendal Cruiser** | 511000 | - | `spacecraft_warships/durendal_cruiser_(human_sphere).htm` | Type not on Mordel - retained |
| **Suffren Cruiser - Anastasius Focht** | 540000 | - | `spacecraft_warships/suffren_cruiser_(human_sphere)_anastasius_focht.htm` | Type not on Mordel - retained |
| **Faslane YardShip** | 550000 | - | `spacecraft_warships/faslane_yardship_(human_sphere).htm` | Type not on Mordel - retained |
| **Storbjorn Cruiser/Carrier** | 595000 | - | `spacecraft_warships/storbjorn_cruiser[carrier_(human_sphere).htm` | Type not on Mordel - retained |
| **Dante Cruiser** | 610000 | - | `spacecraft_warships/dante_cruiser_(human_sphere).htm` | Type not on Mordel - retained |
| **Essex Cruiser - Hammerstrike** | 612000 | - | `spacecraft_warships/essex_cruiser_(human_sphere)_hammerstrike.htm` | Type not on Mordel - retained |
| **Kyushu Battleship - Dieron Star** | 625000 | - | `spacecraft_warships/kyushu_battleship_dieron_star_(human_sphere).htm` | Type not on Mordel - retained |
| **Zerstorer Cruiser** | 651000 | - | `spacecraft_warships/zerstorer_cruiser_(human_sphere).htm` | Type not on Mordel - retained |
| **Lola III Cruiser - Darius** | 678000 | - | `spacecraft_warships/lola_iii_cruiser_(human_sphere)_darius.htm` | Type not on Mordel - retained |
| **Aegis Battleship - Manassas** | 745000 | - | `spacecraft_warships/aegis_battleship_(human_sphere)_manassas.htm` | Type not on Mordel - retained |
| **Riga Battleship - Coventry One** | 750000 | - | `spacecraft_warships/riga_battleship_(human_sphere)_coventry_one.htm` | Type not on Mordel - retained |
| **Congress Battleship - Beowulf** | 760000 | - | `spacecraft_warships/congress_battleship_(human_sphere)_beowulf.htm` | Type not on Mordel - retained |
| **Conqueror Battleship/Carrier** | 780000 | - | `spacecraft_warships/conqueror_battleship[carrier_(human_sphere).htm` | Type not on Mordel - retained |
| **Kimagure Battleship - Katherine Steiner** | 780000 | - | `spacecraft_warships/kimagure_battleship_(human_sphere)_katherine_steiner.htm` | Type not on Mordel - retained |
| **Kirishima Battleship - Urizen II** | 790000 | - | `spacecraft_warships/kirishima_battleship_(human_sphere)_urizen_ii.htm` | Type not on Mordel - retained |
| **Black Lion Battleship - Krishna** | 802000 | - | `spacecraft_warships/black_lion_battleship_(human_sphere)_krishna.htm` | Type not on Mordel - retained |

#### Space Station (3 base designs; 3 retained, 0 excluded)

| Unit | Tons | Configs | Source file | Mordel check |
| --- | --- | --- | --- | --- |
| **BattleSat SDS** | 1375 | - | `spacecraft_stations/battlesat_sds_(human_sphere).htm` | Type not on Mordel - retained |
| **Capitol SDS** | 30000 | - | `spacecraft_stations/capitol_sds_(human_sphere).htm` | Type not on Mordel - retained |
| **White Mantle Recharge Station** | 1500000 | - | `spacecraft_stations/white_mantle_recharge_station_(human_sphere).htm` | Type not on Mordel - retained |

**Human Sphere label notes:** The BattleMech master list labels `battlemechs/jagermech_iv_jm7-n_(human_sphere).htm` as "JagerMech IV JM7-D", but the archived page is titled "JagerMech IV JM7-N (Human Sphere)" (70 t, 3083). Mordel has JagerMech JM7-D (id 827) and JM7-NX (id 96266), but no JM7-N; the entry is retained under its actual title **JagerMech IV JM7-N** as a partial JagerMech chassis overlap. The second-pass model-code check added **Lifesaver Coolant Truck 135-K** and **Jenner JR7-R** to the exclusions (section 8.1).

## 8. Excluded Mordel matches and partial overlaps

Everything drafted was compared with the local mordel.net unit index (57,492 records) using one rule set:
- **Type scope:** only the same Mordel type counts: BattleMech (bm), Combat Vehicle (cv), IndustrialMech (im), ProtoMech (pm). Mordel has no Aerospace Fighter, Battle Armor, DropShip, JumpShip, WarShip/War Frigate, Small Craft or Space Station records in this snapshot; those types are type-not-covered, not duplicates. Same-name units of a different type are not treated as duplicates.
- **Excluded as duplicates:** normalized full-name equality (order-insensitive, ignoring punctuation and parenthetical prefixes) or a same-type model code present on Mordel (codes containing letters and digits, matched at the code boundary; e.g. HCT-6D, JR7-R, JM7-D, 135-K). This catches renamed entries such as "(Production) Jenner JR7-R" and "Coolant Truck 135-K "Lifesaver"".
- **Retained as partial chassis/base-name overlaps:** if the archived design shares a chassis/base name with a Mordel record but has a distinct model or configuration code absent from Mordel, it is retained as a new variant and listed in section 8.3. If the archived entry gives only a chassis/base name with no new code and matches a Mordel base chassis, it is excluded conservatively (the 12 Human Sphere chassis matches in section 8.2).
- **Tundra Wolf decision:** archived conversion TDWF-1A (80 t) is retained under the rule because no TDWF-1A code exists on Mordel. Its base-name overlap with Mordel Tundra Wolf (id 2741, 75 t) is recorded, not treated as an exact duplicate.
- **Master-list label correction:** the Human Sphere master list calls `battlemechs/jagermech_iv_jm7-n_(human_sphere).htm` "JagerMech IV JM7-D", but the archived page itself is titled "JagerMech IV JM7-N" (70 t, 3083). It is retained as JM7-N (partial JagerMech chassis overlap); the older JM7-D label would have collided with Mordel id 827.

### 8.1 Detailed source exclusions

| Source | Excluded entry | Reason / Mordel record |
| --- | --- | --- |
| Pryde Rock contest | Deputy DPT-Y2 | Exact Mordel BattleMech match: **Deputy DPT-Y2** (id 95010, designer ZaneOlric). The production DPT-PR1 is retained. |
| RetroTech DA2CBT | Demon Medium Tank | Exact Mordel Combat Vehicle match: **Demon Medium Tank** (id 6507, designer Catalyst Game Labs). |
| RetroTech DA2CBT | SM1 Tank Destroyer | Exact Mordel Combat Vehicle match: **SM1 Tank Destroyer** (id 2337, designer bigdumbear). |
| RetroTech DA2CBT | Hatchetman HCT-6D | Exact Mordel BattleMech match: **Hatchetman HCT-6D** (id 1142, designer Catalyst Game Labs, 45 t, 3062). The archived conversion page itself says "Same as Hatchetman in Record Sheets: Upgrades". |
| Human Sphere | Lifesaver Coolant Truck 135-K | Exact Mordel Combat Vehicle match: **Coolant Truck 135-K "Lifesaver"** (id 401, designer Catalyst Game Labs, 30 t). Archived page is "Coolant Truck 135-K (Human Sphere)"; the master-list display puts "Lifesaver" first. |
| Human Sphere | Jenner JR7-R | Same-type model-code match: **"(Production) Jenner JR7-R"** (id 52018, designer AD, non-canon, 35 t, model JR7-R). Archived page is "Jenner JR7-R (Human Sphere)", 35 t, 3070; excluded conservatively on the shared model code JR7-R. |
| Pirate Jump Point | LCT-1E, LCT-1M, LCT-1S, LCT-1V, LCT-2V, STG-3R, WSP-1A, UM-R60, OTT-7J, FS9-H, JR7-D, PNT-9R, CDA-2A | Model codes exist in Mordel. Strict no-duplicates rule: all 13 are excluded even though the archived pages are level-3 redesigns. LCT-1H is the only model absent from Mordel and is retained. |
| RetroTech aero/vehicle lists and TRO Legends indexes | Reference lists only | These are large reference tables/indexes of mostly official FASA/canon units and extrapolated variants; they were not drafted as new units. TRO Legends index has 29 assault BattleMech and 105 vehicle/VTOL/fighter/DropShip index rows; the separate CBTList page notes its 2003 data was for all published units. Sampled matches confirm entries such as Gausszilla (Mordel BattleMech), Cudgel CDG-1B and Sasquatch SQS-TH-001 are already on Mordel. |

### 8.2 Human Sphere exclusions (67 base designs)

**BattleMech - exact name/model-code matches (33):** Timber Wolf (Mad Cat) (Timber wolf (Mad Cat) [bm]); Fireball ALM-10D (Fireball ALM-10D [bm]); Locust LCT-3S (Locust LCT-3S [bm]); Wasp WSP-3S (Wasp WSP-3S [bm]); Jenner JR7-R ((Production) Jenner JR7-R [bm] (model code JR7-R, id 52018)); Panther PNT-13K (Panther PNT-13K [bm]); Hellspawn HSN-10G (Hellspawn HSN-10G [bm]); Tessen TSN-C3 (Tessen TSN-C3 [bm]); Uziel UZL-2S (Uziel UZL-2S [bm]); Cronus CNS-3M (Cronus CNS-3M [bm]); Dervish DV-9D (Dervish DV-9D [bm]); Griffin GRF-7M (Griffin GRF-7M [bm]); Lynx LNX-9R (Lynx LNX-9R [bm]); Shadow Hawk SHD-5D (Shadow Hawk SHD-5D [bm]); Wolverine WVR-8D (Wolverine WVR-8D [bm]); Wolverine WVR-9R (Wolverine WVR-9R [bm]); Cestus CTS-6Z (Cestus CTS-6Z [bm]); Crusader CRD-5K (Crusader CRD-5K [bm]); Daikyu DAI-03 (Daikyu DAI-03 [bm]); Grasshopper GHR-5H (Grasshopper GHR-5H [bm]); No-Dachi NDA-3K (No-Dachi NDA-3K [bm]); Maelstrom MTR-5K (Maelstrom MTR-5K [bm]); Marauder MAD-5D (Marauder MAD-5D [bm]); Marauder MAD-9K (Marauder MAD-9K [bm]); Hatamoto-Chi HTM-30T (Hatamoto-Chi HTM-30T [bm]); BattleMaster BLR-K3 (BattleMaster BLR-K3 [bm]); BattleMaster BLR-K4 (BattleMaster BLR-K4 [bm]); Akuma AKU-2K (Akuma AKU-2K [bm]); Highlander HGN-738 (Highlander HGN-738 [bm]); Nightstar NSR-9J (Nightstar NSR-9J [bm]); Atlas AS7-R (Atlas AS7-R [bm]); Imp C (Imp C [bm]); Marauder II C (Marauder II C [bm]).

**BattleMech - chassis-level matches excluded conservatively (5):** Adder (Puma) (Adder (Puma) [BASE] [bm]); Ice Ferret (Fenris) (Ice Ferret (Fenris) HH [bm]); Gargoyle (Man O'War) (Gargoyle (Man O' War) KM [bm]); Gallowglas C (Gallowglas (C) GALC-1GLS [bm]); Sagittaire SGT-9R (Sagittaire SGT-9R Clanslayer [bm]).

**Combat Vehicle - exact name/model-code matches (6):** Scorpion (Scorpion [cv]); Lifesaver Coolant Truck 135-K (Coolant Truck 135-K "Lifesaver" [cv] (id 401)); Vedette (Vedette [cv]); Demolisher (Demolisher [cv]); Schrek PPC Carrier (Schrek PPC Carrier [cv]); Ontos (Ontos [cv]).

**Combat Vehicle - chassis-level matches excluded conservatively (7):** Marten Scout (Marten Scout VTOL [Police] [cv]); CellCo Ranger UPU-3000 (CellCo Ranger UPU-3000 Heavy Law Enforcement Vehicle Military [cv]); Blizzard (Blizzard XL [cv]); Peacekeeper SWAT Carrier (Peacekeeper SWAT Carrier VTOL [cv]); Saxon (Saxon APC [cv]); Glaive (Glaive Medium Tank Downgrade [cv]); Brutus (Brutus (heavy tank) [cv]).

**ProtoMech - exact name/model-code matches (16):** Erinyes (Erinyes [pm]); Harpy (Harpy [pm]); Cecerops (Cecerops [pm]); Siren (Siren [pm]); Orc (Orc [pm]); Satyr (Satyr [pm]); Centaur (Centaur [pm]); Procyon (Procyon [pm]); Chrysaor (Chrysaor [pm]); Hydra (Hydra [pm]); Basilisk (Basilisk [pm]); Roc (Roc [pm]); Gorgon (Gorgon [pm]); Triton (Triton [pm]); Delphyne (Delphyne [pm]); Minotaur (Minotaur [pm]).

All other Human Sphere categories (Battle Armor, Land AirMech, Aerospace Fighter, Small Craft, DropShip, JumpShip, War Frigate, WarShip, Space Station) have no Mordel type coverage; none of their 231 base designs is a type-matched Mordel duplicate.

### 8.3 Chassis/base-name overlaps retained as new variants

These 100 retained entries share a chassis or base name with a Mordel record but have a distinct model or configuration code absent from Mordel. They are not duplicates; they are retained and disclosed here.

- **Pryde Rock own designs (23):** Beagle Light Hover Scout PR1; Beowulf BEO-PR1; Champion CHP-PR1; Chaparral Light Artillery Tank PR1; Chevalier Light Tank PR1; Cyrano Gunship VTOL PR1; Deputy DPT-PR1; Flashman FLS-PR1; Gabriel Light Hover Tank PR1; Guillotine GLT-PR1; Highlander HGN-PR1; Hussar HSR-PR1; King Crab KGC-PR1; Lancelot LNC-PR1; Lightning Medium Hover Tank PR1; Mercury MCY-PR1; Pinto Attack VTOL PR1; Puma Assault Tank PR1; Rhino Assault Tank PR1; Ripper Light VTOL PR1; Snapper ISV; Thug THG-PR1; Viking VKG-PR1. Their PR1 or ISV codes are absent from Mordel.
- **Dropship Irregulars creative (4):** Shadow Hawk SHD-WOTD1 LAM (partial Shadow Hawk LAM SHD-X1/X2); Cheetah CHT-1RS-MS (Cheetah chassis); Archer IIC ARC-00K (Archer IIC chassis); Snow Raven LAM (shares base name only with Mordel custom Snow Raven, 75 t, which is not a LAM).
- **RetroTech DA2CBT (10 retained):** AgroMech AGR-1A and AgroMech (Modified) AGR-1B (share Mordel base name AgroMech id 520, 50 t); Atlas AS7-DA1; Catapult CPLT-DA1; ForestryMech FRST-7A; Jupiter JPT-01A; Legionaire LGN-01A; Mad Cat Mk.III; Spider II SDR-10DA; Tundra Wolf TDWF-1A. Each carries a model code absent from Mordel.
- **Pirate Jump Point (1):** LCT-1H Locust (Locust chassis on Mordel; LCT-1H absent).
- **Human Sphere (62):** **BattleMech (40):** Raptor 2 Omni, Chimera 2 Omni, Strider 2 Omni, Beowulf Omni, Firestarter III Omni, Blackjack 2 Omni, Blackjack 3 Omni, Argus 5 OmniMech, Argus 6 OmniMech, Black Hawk 2 Omni, Avatar 2 Omni, Sunder 1 Omni, Sunder 2 Omni, Viking Omni, Koto KTO-4S, Locust IIC 1, Valkyrie VLK-QG, Panther PNT-13R, Daimyo DMO-5R, Griffin IIC 1, Sentry SNT-05, Tsunami TS-P3S, Watchman WTC-5R, Centurion CN9-R, Crab CRB-27H, Enforcer IV ENF-7N, Griffin GRF-8R, Lineholder KW1-LH2F, Scorpion SCP-13M, Grand Dragon DRG-8R, Crusader CRD-9M, JagerMech III JM6-K, Morpheus MRP-5S, Cataphract CTF-4TFR, JagerMech IV JM7-N, War Dog C, Hatamoto-Chi HTM-31R, Black Watch BKW-9H, Cerberus MR-3R, Colossus CLS-6S; **Combat Vehicle (22):** Kestrel IIC OmniChopper, Badger IIC OmniTank, Peregrine IIC "Starwolf" OmniVTOL, Chevalier 2, Daimyo HQ 59-K, Pegasus C3, Pegasus C3 Master, Saladin C3, Saracen C3, Scimitar C3 Master, Striker MML, Maxim C3, Maxim MML, Prowler 2, Bulldog - Stealth, Manticore - Stealth, Tokugawa III, Pilum MML, Partisan 3, Partisan 3R, Challenger XV, Behemoth K2. These retain distinct model/configuration codes absent from Mordel (for example JagerMech IV JM7-N; the master-list label JM7-D was a typo).

## 9. Rules, equipment, weapons and other non-unit material

### 9.1 Human Sphere technology and faction equipment

Archived page: [Human Sphere Technology (2008-10-15 capture)](https://web.archive.org/web/20081015123300/http://www.pryderockindustries.com/humansphere/ddb/technology.php). The captured page defines five general technology levels: Succession Wars Tech, Star League Tech, Recovered Star League Tech (includes LBX, Ultra, ER Lasers, Streak Missiles and the like), Clan Tech, and Full Clan Tech (Clan technology plus post-invasion items, MechForce UK RACS and Plasma cannons, Tactical Handbook weapons and Max Tech weapons). It then lists faction-specific technologies:

| Faction / group | Technology level and unique technologies |
| --- | --- |
| The Inner Sphere (shared) | Multi-Missile Launchers (fire SRMs, LRMs, DFMs of both styles, ELRMs and the full range of standard and advanced SRM/LRM munitions from the basic rules, Tactical Handbook and Max Tech); Rocket Launchers when needed |
| ComStar | Clan Tech, C3i |
| Tikonov Free Republic | Recovered Star League Tech, Blazer Armor, C3, Mace, Bloodhound |
| Allied Mercenary Command | Recovered Star League Tech to Clan Tech, Light Engines, Heavy Ferro-fibrous |
| Draconis Rifts | Heavy, Light and Snub Nose PPC, Heavy-Duty Gyro |
| Draconis Combine | Succession Wars Tech, Blazer Armor, Glazed Armor, Hyper-Velocity Autocannon, MRMs, plus region tech |
| Azami Caliphate | Recovered Star League Tech, Blazer Armor, C3, plus region tech |
| Proserpina Syndicate | Anything, in small numbers (page: "Anything. I mean it. Anything.") |
| Federation Expanse | Targeting Computers, TSM |
| Federated Suns | Succession Wars Tech, Glazed Armor, Hyper-Velocity ACs, THB Ultra ACs, Light ACs, RACs, Extended LRMs, Thunderbolt, Bloodhound, Compact Gyro, plus the above |
| Robinson Republic | Recovered Star League Tech, Glazed Armor, Hyper-Velocity ACs, Mace, plus region tech |
| Syrtis Federation | Recovered Star League Tech, Hyper-Velocity ACs, THB Ultra ACs, plus region tech |
| Filtvelt Coalition | Recovered Star League Tech, plus region tech |
| Ozawa-Addicks Mercantile Alliance | Clan Tech, Improved Jump Jets, Claw, plus region tech |
| Capellan Rump States | Stealth Armor, TSM |
| Capellan Confederation | Succession Wars Tech, Hyper-Velocity Autocannon, THB LBX, Light Machine Guns, Plasma Rifle, Claw, Bloodhound, Blazer Armor, Laser AMS, plus region tech |
| St. Ives Compact | Recovered Star League Tech, Glazed Armor, Thunderbolt, Claw, plus region tech |
| Sarna Supremacy | Recovered Star League Tech, plus region tech |
| Styk Commonality | Recovered Star League Tech, plus region tech |
| Free Worlds League | THB Ultra ACs, Light Gauss Rifle, Heavy, Light and Snub Nose PPC; also Recovered Star League Tech, plus region tech |
| Marik-Stewart Commonwealth | Recovered Star League Tech, Light Ferro-fibrous, Hyper-Velocity Autocannon, THB LBX, Claw, Mace, Bloodhound, Laser AMS, plus region tech |
| Oriente Protectorate | Recovered Star League Tech, plus region tech |
| Duchy of Andurien | Recovered Star League Tech, plus region tech |
| Principality of Regulus | Recovered Star League Tech, Bloodhound, plus region tech |
| Rim Commonality | Recovered Star League Tech, plus region tech |
| Duchy of Tamarind-Abbey | Recovered Star League Tech, Light Ferro-fibrous, plus region tech |
| Zion Protectorate | Succession Wars Tech, Light Ferro-fibrous, plus region tech |
| Lyran Commonwealth | Hardened Armor, Heavy Ferro-fibrous, Heavy Gauss Rifle, Light Engines; also Recovered Star League Tech, Glazed Armor, Extended LRMs, Thunderbolt, Compact Engines, Compact Gyro, plus region tech |
| Tamar Pact | Clan Tech, Glazed Armor, Mace, plus region tech |
| Federation of Skye | Recovered Star League Tech, THB LBX, Extended LRMs, plus region tech |
| Solaris Cooperative | Clan Tech, plus region tech |
| The Clans | Full Clan Tech |
| Clan Jade Falcon | Glazed Armor, Anti-Personnel Gauss, Laser Heat Sinks |
| Hell, Steel & Ice | Hyper-assault Gauss (page spells it "Guass"), ProtoMech Myomer Booster |
| Clan Smoke Jaguar | Light and Heavy Machine Guns |
| Rasalhague Dominion; Clan Sea Fox; Nova Cat Confederation; Clan Snord | No faction-specific technology list on the archived page |
| Wolf Ascendancy | Anti-Battle Armor Pods [B Pods], Improved Jump Jets |
| Outer Sphere & Periphery | Rocket Launchers |
| Raven Alliance | Full Clan Tech |
| Taurian Concordat | Succession Wars Tech, Plasma Rifle, ELRMs, Light Engines, Light and Heavy Machine Guns, Light ACs, Hyper-Velocity ACs, RACs, Thunderbolt, Targeting Computers, TSM, Pulse Lasers, Streak SRMs, DHS, Light PCs, Stealth Armor |
| Magistracy of Canopus | Recovered Star League Tech, Blazer Armor, plus Taurian tech |
| Fronc Federation | Same as Taurians |
| Marian Hegemony | Star League Tech, C3i |
| Rim Collection; Civilizations of the Deep | Succession Wars Tech |
| Pirates of the Deep | Whatever they have access to, usually region-based |

Equipment and weapon terms named in the table include Multi-Missile Launchers, Rocket Launchers, MRMs, Extended LRMs, Thunderbolt missiles, Hyper-Velocity Autocannon/ACs, THB Ultra ACs, THB LBX, Light ACs, RACs, Light Gauss Rifle, Heavy Gauss Rifle, Anti-Personnel Gauss, Hyper-assault Gauss, Light/Heavy Machine Guns, Plasma Rifle, Laser AMS, Heavy/Light/Snub Nose PPC, targeting computers, TSM, C3, C3i, Bloodhound, Light Engines, Compact Engines, Heavy Ferro-fibrous, Light Ferro-fibrous, Hardened Armor, Blazer Armor, Glazed Armor, Stealth Armor, Compact Gyro, Heavy-Duty Gyro, Improved Jump Jets, Claw, Mace, Pulse Lasers, Streak SRMs, DHS, Light PCs, Anti-Battle Armor Pods [B Pods], ProtoMech Myomer Booster, Anti-Personnel Gauss, Laser Heat Sinks, MechForce UK RACS and Plasma cannons, Tactical Handbook weapons and Max Tech weapons.

### 9.2 Pirate Jump Point rules and lostech pages

The archived Jump-point index lists: **Lance Commander Manual** (Level 1 / 3025 rules revisions), **Alternate Damage System** (`Rules_revision/VampDmgSys.html`), **Machineguns examined**, **The Halstead Station Lostech Library** (`Halstead_Station/catalog.html`), and Sci-Fi fonts. The TRO 3025 Revised **Ostscout** page is a rules variant (fixed torso, sensor array acting as Beagle Active Probe, spotting rules adapted from Maximum Tech) rather than a full stat sheet. These are linked leads; their full rules text was not transcribed in this pass. No permission found.

### 9.3 RetroTech reference and misc pages

BattleTech Bay #216 home (last site update 2002-07-16) and archived pages also contain: **BattleTech: Mass Combat**, **Additional Units For BattleForce 1**, **Reinforcements: An Unofficial Expansion**, **1st Somerset Strikers: An Unofficial Expansion**, **BattleTech Trading Card Game** and deck-builder pages, **Canonical List of Errors**, and computer-game walkthroughs. The **Aerocraft List** (187-line table) and **Vehicle List** (367-line table) are archived at the listings paths; they mix official FASA/canon entries with extrapolated variants (notes mark `3025V`/`3026V` etc. as extrapolated). They were kept as reference leads, not drafted as new units.

### 9.4 Human Sphere support units and generic military pages

The archived **Support Units** page lists generic vehicles (2-ton Armored ATV through 200-ton Heavy Land Train, plus MASH, recovery, construction, mining and agricultural robots), exoskeletons (80 kg to 370 kg), IndustrialMechs (FireMech, ExplorerMech, HerderMech, HunterMech, ForestryMech, WreckerMech, ConstructionMech, Crosscut LoggerMech, HaulerMech, AgroMech, MiningMech, YardMech, RoadMech, SalvageMech and variants), Small Craft and Space Stations. The **Generic Military** page lists common APCs, scout vehicles, tanks, VTOLs, artillery, fighters and bombers by tonnage. Most are generic or canon patterns and were not given individual stat blocks or Mordel checks in this pass; their names and tonnages are transcribed in Appendix A. Source: [Support Units](https://web.archive.org/web/20090503140729/http://www.pryderockindustries.com/humansphere/ddb/support.php) and [Generic Military](https://web.archive.org/web/20140910080623/http://www.pryderockindustries.com/humansphere/ddb/generic_military.php).

## 10. Limits and next steps

- This is a draft catalogue of recovered archived material, not a republication licence. Do not copy full site prose, images, PDFs or HeavyMetal files into public releases until the rights holders respond; P.R.I. expressly requires written permission, and the other sites carry no-permission or limited-permission notices.
- Catch: Wayback rate limits and gaps. Three of the 23 RetroTech DA2CBT unit pages could not be recovered in the checked 2002-2009 captures. Human Sphere HeavyMetal zips (767 design files) were recovered and parsed (generated sections 7 and Appendix A). TRO Legends individual unit stat pages were not recovered in this pass; its indexes are leads only. RetroTech aero/vehicle tables, the TRO Legends index and the Appendix A support/generic lists are reference inventories checked against the Mordel index in the generated document.
- Suggested next steps: contact Medron Pryde / P.R.I. about permission, parse the archived HeavyMetal zips for BV/weapon/loadout details of the 322 retained Human Sphere designs, retry Wayback for the three missing DA2CBT pages and the unarchived TRO Legends stat pages, and inspect the remaining live/archived link targets in the P.R.I. links page.

## 11. Archive URLs used

- Pryde Rock home: [2011 capture](https://web.archive.org/web/20110128231415/http://www.pryderockindustries.com/)
- P.R.I. own design indexes: [mechs.php](https://web.archive.org/web/20090718223633/http://www.pryderockindustries.com/pryderockindustries/mechs.php), [vehicles.php](https://web.archive.org/web/20090718223306/http://www.pryderockindustries.com/pryderockindustries/vehicles.php), [aerospace.php](https://web.archive.org/web/20090718223228/http://www.pryderockindustries.com/pryderockindustries/aerospace.php), [contests.php](https://web.archive.org/web/20090718223240/http://www.pryderockindustries.com/pryderockindustries/contests.php)
- P.R.I. links and creative indexes: [links.php 2010](https://web.archive.org/web/20100128105328/http://www.pryderockindustries.com/links.php), [creative.php 2010](https://web.archive.org/web/20100204031333/http://www.pryderockindustries.com/creative.php)
- Human Sphere master list: [2016 capture](https://web.archive.org/web/20160331100836/http://www.pryderockindustries.com/humansphere/ddb/master_list.php)
- BattleTech Bay #216: [home 2009](https://web.archive.org/web/20090108033106/http://www.schwag.org/~rocky/btech/), [RetroTech listings](https://web.archive.org/web/20040117135601/http://www.schwag.org/~rocky/btech/Listings/index.html), [DA2CBT index](https://web.archive.org/web/20040107140857/http://www.schwag.org/~rocky/btech/DA2CBT/index.html), [Misc index](https://web.archive.org/web/20050312143954/http://www.schwag.org/~rocky/btech/Misc/)
- TRO Legends: [root 2009](https://web.archive.org/web/20090109174244/http://trl.dubrin.net/), [assault index](https://web.archive.org/web/20080412171928/http://trl.dubrin.net/trlassault.htm), [non-Mech index](https://web.archive.org/web/20081102080125/http://trl.dubrin.net/trlnm.htm), [CBTList 2003](https://web.archive.org/web/20030811135328/http://www.wolfhound.ca/cbtlist/)
- The Pirate Jump Point: [index 2007](https://web.archive.org/web/20071217170122/http://rt000pui.eresmas.net/Battletech/Jump-point.html)
- Hall of Khans splash: [2009 capture](https://web.archive.org/web/20091027065807/http://www.geocities.com/~cgonzal1/stranamechty/Home.htm); Matt's BattleTrek War Room: [2001 splash](https://web.archive.org/web/20010722035606/http://www.geocities.com/Area51/Rampart/6967/)
- Chaos March: [2010 expired-domain page](https://web.archive.org/web/20100306173551/http://www.chaosmarch.com/)

## Appendix A: recovered reference lists (leads, not new drafts)

These names were recovered from the Human Sphere Support Units and Generic Military pages (URLs in section 9.4 of the generated document). They are generic, canon or common-pattern units tracked in data/extra-inventory.json and checked against the Mordel index in the generated document; see section 9.4 for current counts. Tonnages are source values; parenthetical variants are listed on the archived pages.

- **Support Units — Vehicles:** 2 Armored ATV / Scout ATV; 2 Burro Support Truck; 3 Freedom 900 Hover Jeep; 3 Ground Car / Hover Car; 3 Jet Sled; 3 Hydrofoil; 5 Jeep / Hover Jeep; 5 Skimmer / Fusion Skimmer; 5 Speeder / Fusion Speeder; 7 Heslod Utility Vehicle; 10 Flatbed Truck (Wheeled/Hover); 12 Wakazashi Rescue VTOL; 15 Lexan Oceanic Series II; 15 Small MASH (Wheeled/Hover/VTOL); 15 SOAR VTOL; 20 Heavy Transport (Wheeled/Hover/VTOL); 20 MASH (Wheeled/Hover/VTOL); 25 Mining/Construction Robot; 30 Karnov UR Transport; 30 Lexan Oceanic Series VIII; 40 Air Car; 40 Engineering Vehicle; 40 Small Agricultural Robot; 50 Exploration/Research Vehicle; 50 Large Transport (Wheeled/Hover); 50 Lesseps Dump Truck; 75 Donovan-Miter Magellan Series Five; 80/20 Land Train (Trailer); 100/100 Ground Tug (Trailer); 150 Mobile Tunnel Miner; 160/40 Isesaki Roku Royal Land Train (Trailer); 160 Large Agricultural Robot; 175 Saturn Harvester; 200/50 Heavy Land Train (Trailer).
- **Support Units — Exoskeletons:** 80 kg Light; 150-370 kg Industrial; 230-290 kg Mining; 255 kg Zero-G.
- **Support Units — IndustrialMechs:** 15 FireMech; 20 ExplorerMech; 20 HerderMech; 20 HunterMech; 25 ForestryMech; 25 WreckerMech; 25 WreckerMech W; 30 Carbine Con-7 ConstructionMech; 30 ConstructionMech MOD; 30 ConstructionMech; 30 ConstructionMech D; 30 ConstructionMech G; 30 ED-X4 Crosscut LoggerMech; 30 Light HaulerMech; 35 AgroMech; 35 MiningMech; 35 MiningMech D; 40 YardMech; 45 Medium HaulerMech; 50 Buster Class XXX HaulerMech; 50 RoadMech; 60 Heavy HaulerMech; 70 SalvageMech.
- **Support Units — Small Craft:** 100 KR-61 Long-Range Shuttlecraft; 100 KR-61C Long-Range Shuttlecraft; 100 S-7A Bus; 100 S-7AC Bus; 100 ST-46 Shuttle; 100 ST-46C Shuttle; 100 Mark VII Landing Craft; 150 Mark VII-U Landing Craft; 150 Mark VII-C Landing Craft; 200 K-1 DropShuttle; 200 K-1C DropShuttle.
- **Support Units — Space Stations:** 2,500 Small Factory; 2,500 Small Pressurized Yard; 3,000 Small Unpressurized Yard; 17,000 Medium Factory; 30,000 Large Unpressurized Yard; 42,000 Large Pressurized Yard; 100,000 Alliance; 120,000 Small Habitat; 500,000 Large Habitat; 500,000 Recharge Station; 1,000,000 Olympus Recharge Station.
- **Generic Military — Vehicles:** 4 Infantry Fighting Vehicle; 6 Security Robot; 9 Light Combat VTOL; 10 J-27 Ordnance Transport Tractor / Trailer; 10 Ammunition Carrier (Wheeled/Hover/VTOL); 10 Armored Personnel Carrier (Wheeled/Hover/VTOL); 10 Hover Scout / Fusion Hover Scout; 10 Light Rocket Carrier (Wheeled/Hover/VTOL); 10 Machine Gun Carrier (Wheeled/Hover/VTOL); 15 Command Van (Wheeled/Hover); 15 Medium Rocket Carrier (Wheeled/Hover/VTOL); 20 Heavy Armored Personnel Carrier (Wheeled/Hover/VTOL); 20 Heavy Rocket Carrier (Wheeled/Hover/VTOL); 20 Wheeled Scout; 21 Main Combat VTOL; 25 Light Grazer Tank (Wheeled/Hover); 25 Mobile Headquarters (Wheeled/Hover/VTOL); 30 Assault Armored Personnel Carrier (Wheeled/Hover/VTOL); 30 Coolant Truck (Wheeled/Hover/VTOL); 30 Heavy Combat VTOL; 30 Light Battle Tank (Wheeled/Hover); 35 Sherpa Armored Truck; 40 Light AC Carrier (Wheeled/Hover); 40 Light Laser Carrier (Wheeled/Hover); 40 Light LRM Carrier (Wheeled/Hover); 40 Light MML Carrier (Wheeled/Hover); 40 Light SRM Carrier (Wheeled/Hover); 50 BattleMech Recovery Vehicle; 50 Burro II Military Support Truck; 50 Falcon HoverTank; 50 Main Battle Tank (Wheeled/Hover); 50 Main Grazer Tank (Wheeled/Hover); 55 Mobile Long Tom Artillery / Ammo Carriage / Support Carriage; 60 Medium AC Carrier (Wheeled); 60 Medium Laser Carrier (Wheeled); 60 Medium LRM Carrier (Wheeled); 60 Medium MML Carrier (Wheeled); 60 Medium SRM Carrier (Wheeled); 65 Heavy Battle Tank (Wheeled); 70 Heavy BattleMech Recovery Vehicle; 70 Heavy Grazer Tank (Wheeled); 80 Heavy AC Carrier (Wheeled); 80 Heavy Laser Carrier (Wheeled); 80 Heavy LRM Carrier (Wheeled); 80 Heavy MML Carrier (Wheeled); 80 Heavy SRM Carrier (Wheeled); 90 Mobile Artillery.
- **Generic Military — Exoskeleton / IndustrialMechs:** 180 kg Security Exoskeleton; 20 SecurityMech; 40 Ultra SecurityMech.
- **Generic Military — AeroFighters:** 5 Spotter Plane; 10 Interceptor; 20 Light Fighter; 25 Light Bomber; 30 Medium Fighter; 35 Medium Bomber; 40 Heavy Fighter; 50 Heavy Bomber.
- **Generic Military — Small Craft / JumpShips / Space Stations:** 200 BattleBoat; 200 NL-42 Troop Transport; no JumpShip designs listed; 1,375 BattleSat SDS; 30,000 Capitol SDS; 150,000 Bastion SDS.
- **Not itemised (archive-only reference tables):** RetroTech Aerocraft List (187 text lines) and Vehicle List (367 text lines), and TRO Legends index (29 assault BattleMech rows + 105 non-Mech rows). These are lookup tables/indexes of mostly canon or extrapolated units, not new designs; sampled entries are already on Mordel (section 8.1).

