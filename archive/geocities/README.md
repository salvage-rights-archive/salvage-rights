# Geocities BattleTech archive

Archive of old fan-made BattleTech pages saved through the Wayback Machine, built from Chris's "Old Geocities content" list (9 named sites + the Geocities collection search for BattleTech). Everything new lives under `archive/geocities/`; no existing repo files were changed.

**Date of work:** 2026-12-15. **Method:** raw Wayback copies fetched as `https://web.archive.org/web/{capture}id_/{original}`; capture timestamps are kept in the manifests and in the extracted-text headers. Followed links inside pages and checked the Wayback CDX index for unlinked pages and missing assets. Unit types and canon status checked against the Mordel's Bar & Grill catalogue (mordel.net API, 57,501 records).

## How this folder is organised

| Path | Contents |
|---|---|
| `README.md` | This report: source pages, every recovered item sorted by kind, failures, counts |
| `translations.md` | Non-English pages with original text and English translation side by side |
| `pages/<site>/` | Raw retired pages and files exactly as fetched from the Wayback Machine |
| `extracted/pages/<site>/*.txt` | Readable text per page, with SOURCE URL and WAYBACK CAPTURE header |
| `extracted/<site>.md` | All extracted text for a site combined into one file |
| `images/<site>/` | Downloaded images, animations and audio |
| `images/IMAGE_SOURCES.md` | Where every image came from (local file, source URL, capture timestamp) |
| `data/manifest_pages.csv` | Every saved page/file with source URL, capture timestamp, bytes, extracted-text path |
| `data/manifest_images.csv` | Every image/media file with source URL, capture timestamp, bytes |
| `data/mordel-check.csv` / `.md` | Full Mordel unit-check table, one row per unit |
| `data/mordel-check-referenced.csv` | Canon chassis referenced in rosters/campaigns but not custom designs (21 rows) |
| `data/BTM_Weapon_Chart.csv` | Extracted Evermore/BTM Weapon Chart spreadsheet |
| `data/BTM_Logistic_Manual_V2.3.txt` | Extracted Evermore/BTM Logistic Manual text |
| `data/build_archive.py`, `data/build_units.py`, `data/build_report.py` | Scripts used to build extracts/manifests, Mordel checks and this report |
| `collection-search/raw_search_hits.json` | 309 unique hits harvested from the collection search |
| `collection-search/other-pages.md` | 47 other Geocities BattleTech pages worth keeping, with archive links |

## The source pages: capture dates and what was on them

| # | Source | Requested capture used | Saved pages/files | Images/media saved | What was on it |
|---|---|---|---|---|---|
| 1 | Krystopher Destraa's BattleTech Archives (`geocities.com/bofh_tk/`) | 20090726022328 | 28 | 4 | Front page is only an "under construction" notice. CDX search found the unlinked `/battlemech/` section: 22 custom TRO pages (listed 23; Wolfhunter WFH-1A not archived), 18 Inner Sphere + 4 Clan units with TRO-style stats/fluff and OmniMech alternate configs. 4 generic site graphics. Unrelated Gundam/MS, Star Trek/TSE and ezboard directories were not fetched. |
| 2 | The Great Slayer of Gelatinous Cubes (`geocities.com/tgsofgc/custommechs.html`) | 20090829101018 | 48 | 35 | Hub page. 11 anti-infantry light 'Mech variant detail pages, a 3025 custom-lights catalogue of 42 variants (31 listed only), 3 ProtoMechs (2 with full detail pages), custom mercenary rules (3 pages), CCG rework + box powers + Commander's Edition changes, fan fiction "The Alpha Corps", official WotC CCG card lists (7) and 7 fan decklists, FASA 2001 closure press release. The images saved are personal/homepage game graphics, not BattleTech art. |
| 3 | Koichi Ishitandai and Jason Caesar (`geocities.com/Tokyo/Flats/3025/koichi/index.html`, later `kioshii.net`) | 20090805082258 | 125 | 88 | Kioshi Net / Ishitandai MechWyrks. 25 custom 'Mech detail pages (stats + fluff), 14 FASA-style HTML record sheets + 2 blank templates + readme, OmniMech Bay (Kazan sheets, Karai listed), 74-entry MechWyrks catalogue, 16-page Optional Rules Compendium house-rules compilation, MPBT weapons table, 4th NSDA (Nightstalkers) pages incl. Hall of Warriors, archives, commanders, Kioshi joke bio, product/supply catalogue pages, MechMaker/novel-review forms. Site graphics/buttons/covers plus a few unit pictures and an armour diagram. |
| 4 | LordJim13 links page (`www.geocities.com/lordjim13/btlinks.html`) | 20090810060517 | 8 | 0 | Links page + personal BattleTech pages: reviews of Mechs/weapons/tactics, Inner Sphere House/Clan Mech affiliation list, "Mk 1 OmniMech" project notes for 9 designs (full stat chart/images not archived), and a Wolf's Dragoons / Clan Wolf in Exile character concept ("Beowulf"). |
| 5 | AW0L / AJ "AWOL" Quest painted miniatures (`aw0l.homestead.com`) | 20050210171957 | 1 | 152 | Gallery of painted BattleTech miniatures by AJ "AWOL" Quest (Mechs, Elementals/battle armour, vehicles, custom pieces), contact and links page. 152 `/files/AJ_*.jpg` images are listed as archived; download status is given in the Images section. |
| 6 | Hyperaviator picture gallery (`www.hyperaviator.com/battletechpicsframe.htm`) | 20051226080350 | 20 | 134 | Frame page and BattleTech hub: fan-art gallery (`btpics.html` lists 150 labelled images, 127 archived; art credited to Topgun505 / Blake Cetnar), 9 animated BattleTech GIFs, MechWarrior Advanced Rules v6.0 (Topgun505, 2004), BattleTech Game Mechanics v1.10 (Fenris, 1998), gifs/links/webrings/Odd Terrain PDF links, and archived fan program/data files (Drawing Board, MechEngineer, MechFactory, VehicleFactory3, HeavyMetal Pro MWDA roster). |
| 7 | Esskay Industries 'Mech Warehouse (`geocities.com/crossmanfsc2003/battletech.html`) | 20090807113410 | 18 | 0 | Weight-class pages (18 HTML pages) for 20-75 ton Mechs and a rules page with "Silhouette BattleMechs" house rules (Jump Jets, Limited Power Booster). All custom design downloads (`3025-XXtons.zip`) and `ISW.doc`/`ISWmod.doc` are not archived, so no unit stats/images were recovered. |
| 8 | MERC-NET / Battletech-Mercenaries 3069 (`geocities.com/evermore_campaign/mechwarrior_database.html`) | 20091027102124 | 28 | 7 | Play-by-email mercenary RPG database: unit structure, MRBC listing (4 mercenary units), Crimson Legion roster + 7 NPC biographies, open contract board (10 contracts, 8 OPEN) + `Contracts.txt` (4 full contract briefs), Weapon Chart `.xls` (recovered), Logistic Manual v2.3 `.doc` (recovered), campaign/galaxy pages. Mech Database and Bounty Contracts `.xls` are not archived. Same Geocities account also holds unrelated AD&D 2e "Evermore Campaign Worlds" pages and some Star Trek files, saved separately and noted below. |
| 9 | Greg Hansen TimesSquare/Hangar/7105 (`geocities.com/TimesSquare/Hangar/7105/battletech.html`) | 20090805053047 | 3 | 9 | 1999 3055 campaign page: custom Mech `.zip` downloads (Hunchback Hbk-6tnk, Shadow Hawk Shd-gh, Centurion Cn9-zp, original Dwarf Dwr-kk2, Komodo Kim-2gh, plus MechWorks.zip — all Wayback 410, no stats recovered), Crossfire Commando's story + 2 scenarios + 5 NPCs (`tinatech.html`), 8 pictures and an `Excerpt.wav` audio clip. `embr_*` pages on the same account are unrelated Star Trek RPG pages and were skipped. |
| 10 | Geocities collection search for BattleTech (`web.archive.org/collection-search/geocities/battletech`) | live search (no single capture) | 4 | 0 | Search UI reports ~2,645 matches; 4 result pages were harvestable (309 unique hit records). 47 promising other Geocities BattleTech pages are listed with archive links in `collection-search/other-pages.md`. 4 foreign-language pages/entries were sampled for translation (3 fetched) in `translations.md`. |
| | **Total saved pages/files** | | **283** | **429** | Raw page/file counts include docs, text files and program ZIPs (see appendix). |

### Page-level detail per source

Every saved page/file is listed in Appendix A with its capture timestamp and source URL. The main page groups per site are:

- **bofh_tk:** `pages\bofh_tk\bofh_MT_index.html`, `pages\bofh_tk\bofh_battlemech_index.html`, `pages\bofh_tk\bofh_clan_howling_death.html`, `pages\bofh_tk\bofh_clan_index.html`, `pages\bofh_tk\bofh_clan_jade_falcon.html`, `pages\bofh_tk\bofh_clan_ri-star.htm`, `pages\bofh_tk\bofh_clan_wolverine_iic.htm`, `pages\bofh_tk\bofh_index.html`, `pages\bofh_tk\bofh_is_atlas_as5-d.htm`, `pages\bofh_tk\bofh_is_atlas_ii_as7-o.html`, `pages\bofh_tk\bofh_is_centurion_cn10-d.htm`, `pages\bofh_tk\bofh_is_centurion_cn9-p.htm`, `pages\bofh_tk\bofh_is_conqueror_cnq-1r.htm`, `pages\bofh_tk\bofh_is_conqueror_cnq-3r.htm`, `pages\bofh_tk\bofh_is_dasher_is.html`, `pages\bofh_tk\bofh_is_fire_falcon_is.html`, `pages\bofh_tk\bofh_is_index.html`, `pages\bofh_tk\bofh_is_orion_on1-s.htm`, `pages\bofh_tk\bofh_is_shredder_shr-1dr.htm`, `pages\bofh_tk\bofh_is_spotter_spt-1d.htm`, `pages\bofh_tk\bofh_is_street_sweeper_ss-1d.htm`, `pages\bofh_tk\bofh_is_street_sweeper_ss-1m.htm`, `pages\bofh_tk\bofh_is_suppressor_spr-1.htm`, `pages\bofh_tk\bofh_is_suppressor_spr-1r.htm`, `pages\bofh_tk\bofh_is_thor_is.html`, `pages\bofh_tk\bofh_is_zeus_zeu-9h.htm`, `pages\bofh_tk\bofh_legionnaire_lgn-2d.htm`, `pages\bofh_tk\p1.html`
- **tgsofgc:** `pages\tgsofgc\p2.html`, `pages\tgsofgc\tg_3025customlights.html`, `pages\tgsofgc\tg_30mivgames.html`, `pages\tgsofgc\tg_30mivgamesp2.html`, `pages\tgsofgc\tg_BoT_Comstar.txt`, `pages\tgsofgc\tg_Ce_changes.htm`, `pages\tgsofgc\tg_aimechs.html`, `pages\tgsofgc\tg_arsenal.txt`, `pages\tgsofgc\tg_battleofolympus.html`, `pages\tgsofgc\tg_battletech.html`, `pages\tgsofgc\tg_battletechccg.html`, `pages\tgsofgc\tg_bccgboxpowers.html`, `pages\tgsofgc\tg_bccgmyproject.html`, `pages\tgsofgc\tg_bs_lore1.txt`, `pages\tgsofgc\tg_btfanfic.html`, `pages\tgsofgc\tg_commanders_edition.txt`, `pages\tgsofgc\tg_commandoai.html`, `pages\tgsofgc\tg_counterstrike.txt`, `pages\tgsofgc\tg_crusade.txt`, `pages\tgsofgc\tg_dogs.html`, `pages\tgsofgc\tg_fasapressrelease.html`, `pages\tgsofgc\tg_firestarterai.html`, `pages\tgsofgc\tg_fosterpmech.html`, `pages\tgsofgc\tg_fwlmdef_marik.txt`, `pages\tgsofgc\tg_guerillawar.html`, `pages\tgsofgc\tg_hermes2ai.html`, `pages\tgsofgc\tg_hermesai.html`, `pages\tgsofgc\tg_hiringpersonel.html`, `pages\tgsofgc\tg_hussarai.html`, `pages\tgsofgc\tg_index.html`, `pages\tgsofgc\tg_invforc_wolf.txt`, `pages\tgsofgc\tg_javelinai.html`, `pages\tgsofgc\tg_lhurrah_jag.txt`, `pages\tgsofgc\tg_locustai.html`, `pages\tgsofgc\tg_mechwarrior.txt`, `pages\tgsofgc\tg_mercenaries.txt`, `pages\tgsofgc\tg_mercenaryrules.html`, `pages\tgsofgc\tg_miscom_jag.txt`, `pages\tgsofgc\tg_newprotomechs.html`, `pages\tgsofgc\tg_rom_liao.txt`, `pages\tgsofgc\tg_secwind_kur.txt`, `pages\tgsofgc\tg_spiderai.html`, `pages\tgsofgc\tg_supportpoints.html`, `pages\tgsofgc\tg_unlimited.txt`, `pages\tgsofgc\tg_urbanmechai.html`, `pages\tgsofgc\tg_valkyrieai.html`, `pages\tgsofgc\tg_vaporrpmech.html`, `pages\tgsofgc\tg_waspai.html`
- **kioshii:** `pages\kioshii\k_leveliii.htm`, `pages\kioshii\k_mechbay.htm`, `pages\kioshii\k_mechwyrks.htm`, `pages\kioshii\k_mpbtweapons.htm`, `pages\kioshii\k_nsda.htm`, `pages\kioshii\k_supplies.htm`, `pages\kioshii\k_supply2.htm`, `pages\kioshii\nsda_kioshii`, `pages\kioshii\nsda_kioshii_archives.htm`, `pages\kioshii\nsda_kioshii_comcentre.htm`, `pages\kioshii\nsda_kioshii_enhanced.htm`, `pages\kioshii\nsda_kioshii_enhanced_archives.htm`, `pages\kioshii\nsda_kioshii_enhanced_comcentre.htm`, `pages\kioshii\nsda_kioshii_enhanced_credits.htm`, `pages\kioshii\nsda_kioshii_enhanced_feedback.htm`, `pages\kioshii\nsda_kioshii_enhanced_guestbook.htm`, `pages\kioshii\nsda_kioshii_enhanced_mechbay.htm`, `pages\kioshii\nsda_kioshii_enhanced_warriors.htm`, `pages\kioshii\nsda_kioshii_enhanced_warroom.htm`, `pages\kioshii\nsda_kioshii_great_hall.htm`, `pages\kioshii\nsda_kioshii_index.html`, `pages\kioshii\nsda_kioshii_jasons.htm`, `pages\kioshii\nsda_kioshii_kioshi.htm`, `pages\kioshii\nsda_kioshii_main.htm`, `pages\kioshii\nsda_kioshii_mechbay.htm`, `pages\kioshii\nsda_kioshii_mechmaker.htm`, `pages\kioshii\nsda_kioshii_menu.htm`, `pages\kioshii\nsda_kioshii_warriors.htm`, `pages\kioshii\nsda_kioshii_warroom.htm`, `pages\kioshii\nsda_tokyo_flats_3025`, `pages\kioshii\nsda_tokyo_flats_3025_archives.htm`, `pages\kioshii\nsda_tokyo_flats_3025_comcentre.htm`, `pages\kioshii\nsda_tokyo_flats_3025_enhanced.htm`, `pages\kioshii\nsda_tokyo_flats_3025_enhanced_archives.htm`, `pages\kioshii\nsda_tokyo_flats_3025_enhanced_comcentre.htm`, `pages\kioshii\nsda_tokyo_flats_3025_enhanced_credits.htm`, `pages\kioshii\nsda_tokyo_flats_3025_enhanced_feedback.htm`, `pages\kioshii\nsda_tokyo_flats_3025_enhanced_guestbook.htm`, `pages\kioshii\nsda_tokyo_flats_3025_enhanced_mechbay.htm`, `pages\kioshii\nsda_tokyo_flats_3025_enhanced_warriors.htm`, `pages\kioshii\nsda_tokyo_flats_3025_enhanced_warroom.htm`, `pages\kioshii\nsda_tokyo_flats_3025_great_hall.htm`, `pages\kioshii\nsda_tokyo_flats_3025_index.html`, `pages\kioshii\nsda_tokyo_flats_3025_jasons.htm`, `pages\kioshii\nsda_tokyo_flats_3025_kioshi.htm`, `pages\kioshii\nsda_tokyo_flats_3025_main.htm`, `pages\kioshii\nsda_tokyo_flats_3025_mechbay.htm`, `pages\kioshii\nsda_tokyo_flats_3025_mechmaker.htm`, `pages\kioshii\nsda_tokyo_flats_3025_menu.htm`, `pages\kioshii\nsda_tokyo_flats_3025_warriors.htm`, `pages\kioshii\nsda_tokyo_flats_3025_warroom.htm`, `pages\kioshii\p3.html`, `pages\kioshii\q2_`, `pages\kioshii\q2_actuators.htm`, `pages\kioshii\q2_armour.htm`, `pages\kioshii\q2_critical.htm`, `pages\kioshii\q2_damage.htm`, `pages\kioshii\q2_dropship.html`, `pages\kioshii\q2_endo.htm`, `pages\kioshii\q2_ferro.htm`, `pages\kioshii\q2_hatchet.htm`, `pages\kioshii\q2_heatsink.htm`, `pages\kioshii\q2_house.htm`, `pages\kioshii\q2_level_iii.htm`, `pages\kioshii\q2_mechbay.htm`, `pages\kioshii\q2_mechmaker.htm`, `pages\kioshii\q2_mechs__com-ac.htm`, `pages\kioshii\q2_mechs__cplt-c1.htm`, `pages\kioshii\q2_mechs__doka-1.htm`, `pages\kioshii\q2_mechs__eta-1.htm`, `pages\kioshii\q2_mechs__gumo-m.htm`, `pages\kioshii\q2_mechs__han-q.htm`, `pages\kioshii\q2_mechs__herc-2.htm`, `pages\kioshii\q2_mechs__kowai.htm`, `pages\kioshii\q2_mechs__monolith.htm`, `pages\kioshii\q2_mechs__mzg-1.htm`, `pages\kioshii\q2_mechs__nda-2k.htm`, `pages\kioshii\q2_mechs__nin-kx1.htm`, `pages\kioshii\q2_mechs__sentry1.htm`, `pages\kioshii\q2_mechs__striker2.htm`, `pages\kioshii\q2_mechs__striker3.htm`, `pages\kioshii\q2_mechs__striker4.htm`, `pages\kioshii\q2_mechs__udm-1a.htm`, `pages\kioshii\q2_mechs__udm-2a.htm`, `pages\kioshii\q2_mechs__udm-6a.htm`, `pages\kioshii\q2_mechs__udm-6h.htm`, `pages\kioshii\q2_mechs__udm-6s.htm`, `pages\kioshii\q2_mechs__udm-9a.htm`, `pages\kioshii\q2_mechs__udm-9g.htm`, `pages\kioshii\q2_mechs__udm-9m.htm`, `pages\kioshii\q2_mechs__water_spider.htm`, `pages\kioshii\q2_mechwyrks.htm`, `pages\kioshii\q2_miscrules.htm`, `pages\kioshii\q2_mpbt_weapons.htm`, `pages\kioshii\q2_novelreview.html`, `pages\kioshii\q2_nsda.htm`, `pages\kioshii\q2_omni.html`, `pages\kioshii\q2_other.html`, `pages\kioshii\q2_physical.htm`, `pages\kioshii\q2_protomek.htm`, `pages\kioshii\q2_quads.htm`, `pages\kioshii\q2_rs__derailerrs.html`, `pages\kioshii\q2_rs__kazanars.html`, `pages\kioshii\q2_rs__kazanbrs.html`, `pages\kioshii\q2_rs__kazancrs.html`, `pages\kioshii\q2_rs__kazanprs.html`, `pages\kioshii\q2_rs__kazanrs.html`, `pages\kioshii\q2_rs__kowairs.html`, `pages\kioshii\q2_rs__monolithrs.html`, `pages\kioshii\q2_rs__nda-2krs.html`, `pages\kioshii\q2_rs__nin-kx1rs.html`, `pages\kioshii\q2_rs__record.html`, `pages\kioshii\q2_rs__recordns.html`, `pages\kioshii\q2_rs__rsreadme.htm`, `pages\kioshii\q2_rs__sentry1rs.html`, `pages\kioshii\q2_rs__striker2rs.html`, `pages\kioshii\q2_rs__striker3rs.html`, `pages\kioshii\q2_rs__striker4rs.html`, `pages\kioshii\q2_scenario.htm`, `pages\kioshii\q2_scene2.htm`, `pages\kioshii\q2_supply2.htm`, `pages\kioshii\q2_unknown.htm`, `pages\kioshii\q2_unknown2.htm`, `pages\kioshii\q2_vehimech.html`, `pages\kioshii\q2_weapons.htm`
- **lordjim13:** `pages\lordjim13\lj_battletech.html`, `pages\lordjim13\lj_index.html`, `pages\lordjim13\lj_islist.html`, `pages\lordjim13\lj_mk1omni2.html`, `pages\lordjim13\lj_mk1omnis.html`, `pages\lordjim13\lj_mk1tro.html`, `pages\lordjim13\lj_reviews.html`, `pages\lordjim13\p4.html`
- **aw0l:** `pages\aw0l\p5.html`
- **hyperaviator:** `pages\hyperaviator\hy_Battletech.htm`, `pages\hyperaviator\hy_WKOddTerrain.htm`, `pages\hyperaviator\hy_btgm.htm`, `pages\hyperaviator\hy_btpics.html`, `pages\hyperaviator\hy_frame.htm`, `pages\hyperaviator\hy_frame2.htm`, `pages\hyperaviator\hy_gifs.html`, `pages\hyperaviator\hy_houserules.htm`, `pages\hyperaviator\hy_links.htm`, `pages\hyperaviator\hy_main.htm`, `pages\hyperaviator\hy_main2.htm`, `pages\hyperaviator\hy_mechwarrior.htm`, `pages\hyperaviator\hy_mwda.txt`, `pages\hyperaviator\hy_webrings.htm`, `pages\hyperaviator\hyprog_drawingboard2.ZIP`, `pages\hyperaviator\hyprog_mechengineerfiles.ZIP`, `pages\hyperaviator\hyprog_mechfactoryfiles.ZIP`, `pages\hyperaviator\hyprog_mwda.txt`, `pages\hyperaviator\hyprog_vehiclefactory3.ZIP`, `pages\hyperaviator\p6.html`
- **crossmanfsc2003:** `pages\crossmanfsc2003\p7.html`, `pages\crossmanfsc2003\x_100ton.html`, `pages\crossmanfsc2003\x_20ton.html`, `pages\crossmanfsc2003\x_25ton.html`, `pages\crossmanfsc2003\x_30ton.html`, `pages\crossmanfsc2003\x_35ton.html`, `pages\crossmanfsc2003\x_40ton.html`, `pages\crossmanfsc2003\x_45ton.html`, `pages\crossmanfsc2003\x_50ton.html`, `pages\crossmanfsc2003\x_55ton.html`, `pages\crossmanfsc2003\x_60ton.html`, `pages\crossmanfsc2003\x_65ton.html`, `pages\crossmanfsc2003\x_70ton.html`, `pages\crossmanfsc2003\x_75ton.html`, `pages\crossmanfsc2003\x_heavy.html`, `pages\crossmanfsc2003\x_light.html`, `pages\crossmanfsc2003\x_medium.html`, `pages\crossmanfsc2003\x_rules.html`
- **evermore_campaign:** `pages\evermore_campaign\BTM_Logistic_Manual_V2.3.doc`, `pages\evermore_campaign\BTM_Weapon_Chart.xls`, `pages\evermore_campaign\ev_Contracts.txt`, `pages\evermore_campaign\ev_campaign_worlds.html`, `pages\evermore_campaign\ev_contracts.html`, `pages\evermore_campaign\ev_crimson_legion_andrew_montgomery.html`, `pages\evermore_campaign\ev_crimson_legion_azameth_crimson.html`, `pages\evermore_campaign\ev_crimson_legion_calvin_berry.html`, `pages\evermore_campaign\ev_crimson_legion_corrigan_danroth.html`, `pages\evermore_campaign\ev_crimson_legion_damion_mcklain.html`, `pages\evermore_campaign\ev_crimson_legion_kurt_eisenhorn.html`, `pages\evermore_campaign\ev_crimson_legion_main.html`, `pages\evermore_campaign\ev_crimson_legion_roster.html`, `pages\evermore_campaign\ev_crimson_legion_yosho_akaji.html`, `pages\evermore_campaign\ev_database.html`, `pages\evermore_campaign\ev_karelorganisations.html`, `pages\evermore_campaign\ev_karelpeople.html`, `pages\evermore_campaign\ev_links.html`, `pages\evermore_campaign\ev_main.html`, `pages\evermore_campaign\ev_mechwarrior_history.html`, `pages\evermore_campaign\ev_mechwarrior_join.html`, `pages\evermore_campaign\ev_mechwarrior_links.html`, `pages\evermore_campaign\ev_mechwarrior_mrbc_listing.html`, `pages\evermore_campaign\ev_mechwarriorgalaxystats.html`, `pages\evermore_campaign\ev_mrbc_listing.html`, `pages\evermore_campaign\ev_pos.txt`, `pages\evermore_campaign\ev_unit_structure.html`, `pages\evermore_campaign\p8.html`
- **timesquare_7105:** `pages\timesquare_7105\p9.html`, `pages\timesquare_7105\ts_battletech.html`, `pages\timesquare_7105\ts_tinatech.html`
- **collection-search:** `pages\collection-search\p10.html`, `pages\collection-search\tr_reidemei_atlas.html`, `pages\collection-search\tr_saratin.html`, `pages\collection-search\tr_takedaheito.html`

## Recovered items, sorted by kind

Counts are also repeated in the closing section. "Claimed type" is the unit type the page itself gives; Mordel type is the type Mordel records.

### 1. Units (BattleMechs, OmniMechs, ProtoMechs)

Recovered **160 fan/custom unit records** (plus 21 canon chassis referenced only in rosters/notes, listed separately at the end of the Mordel section). Of these, **66 have actual stats, record sheets or design/fluff data** and **94 are names/listings only** (their download files were not archived).

| Site | Unit records | With stats/fluff | What they are |
|---|---|---|---|
| bofh_tk | 22 | 22 | 18 Inner Sphere + 4 Clan custom Mechs/OmniMechs; each has a full TRO-style page (Overview, Capabilities, Deployment, Variants, stats, BV, weapons) |
| tgsofgc | 45 | 13 | 42 custom 3025 light 'Mech variants (11 have detail pages with change lists/fluff; 31 listing only) + 3 ProtoMechs (Foster, Vapor Raven with stats/lore; Scale listed only) |
| kioshii | 79 | 31 | 25 'Mech detail/fluff pages including 8 with FASA-style record sheets; Derailer + Kazan Prime/A/B/C/Fixed record sheets (6 more); Karai Prime/A/B/C listed only; 44 catalogue-only names from Ishitandai MechWyrks |
| lordjim13 | 9 | 9 | Mk 1 OmniMech project notes for Nova, Stormcrow, Mad Dog, Hellbringer, Summoner, Timber Wolf, Gargoyle, Warhawk, Executioner (no full chart; Fire Moth/Kit Fox rumoured only) |
| timesquare_7105 | 5 | 0 | 5 campaign custom designs (Hunchback Hbk-6tnk, Shadow Hawk Shd-gh, Centurion Cn9-zp, Dwarf Dwr-kk2, Komodo Kim-2gh) — `.zip` files not archived |

**bofh_tk units (22, all with TRO stats/fluff):** Atlas AS5-D (100t), Atlas II AS7-O (100t OmniMech), Centurion CN10-D (50t), Centurion CN9-P (50t), Conqueror CNQ-1R (100t), Conqueror CNQ-3R (100t), Dasher IS (20t OmniMech), Fire Falcon IS (25t OmniMech), Legionnaire LGN-2D (50t), Orion ON1-S (75t), Shredder SHR-1DR (80t), Spotter SPT-1D (35t), Street Sweeper SS-1D (30t), Street Sweeper SS-1M (30t), Suppressor SPR-1 (55t), Suppressor SPR-1R (55t), Thor IS (70t OmniMech), Zeus ZEU-9H (80t); Clan: Howling Death (95t OmniMech), Jade Falcon (60t OmniMech), Ri-Star (80t), Wolverine IIC (55t). Wolfhunter WFH-1A is listed in the index but its page is not archived.

**tgsofgc detail units (13 with stats/fluff):** anti-infantry lights COM-2Z Commando, FS9-H2 Firestarter, HER-1F Hermes, HER-2X Hermes II, HSR-300-X Hussar, JVN-6N Javelin, LCT-1A Locust, SDR-5K-2A Spider, UM-R35-10Z Urbanmech, VLK-QA-2 Valkyrie, WSP-1Z Wasp; ProtoMechs Foster (8t, Clan Coyote), Vapor Raven (5t, Clan Snow Raven). **Listing-only:** the other 31 custom lights in the 42-variant 3025 catalogue, and Scale (9t ProtoMech, Clan Star Adder). The 42-variant catalogue includes a canon-name match for Falcon FLC-4N and others; see Mordel notes.

**kioshii units (79):** detail/fluff Mechs: Doka DOKA-1 (100t), Denzaemon ETA-1 (100t), Mizu-Gumo 2 GUMO-M (100t), Shinobi Han-Kyu HAN-Q (55t), Heracles HERC-2 (100t), Kowai (90t, + sheet), Monolith (100t, + sheet), Mizu-Gumo MZG-1 (100t), No-Dachi II / Shi-Tenshi NDA-2K (75t, + sheet), Ninja-to NIN-KX1 (85t, + sheet), Sentry I (100t, + sheet), Striker II/III/IV (75t each, + sheets), Urban Defender UDM-1A (100t), Hellstorm UDM-2A (100t), Six-Shooter / Jigai UDM-6A (100t), Six-Slasher / Kanshi UDM-6H (100t), Six-Slicer UDM-6S (100t), Rainmaker UDM-9A/9G/9M (95t each), Water Spider (100t, Clan), COM-AC Bulldog Holdout/Funshi (100t), Catapult CPLT-C1 (65t, canon preferred Mech). Record-sheet-only: Derailer (75t), Kazan Prime/A/B/C/Fixed (Clan OmniMech). Listed only: Karai Prime/A/B/C (Clan OmniMech), and 44 MechWyrks catalogue names: Aiguchi, CHI-1 Chikujo, Doku DOKU-1, Hana Dryad DOKU-JA, Dokuyaku DOKU-Y, Hinin ETA-2, GEN-0 Genkotsu, GEN-1 Genbaku, GEN-2 Genbatsu, GEN-3 Genju, GEN-4 Genki, GEN-5 Genko, GEN-6 Genkoohan, GEN-7 Genmitsu, GEN-8 Genshi, GEN-9 Genshuku-na, HAN-Q1/HAN-Q3X/HAN-QS Shinobi Han-Kyu, HAYA-1 Hayagake, Colossus, Daiichi-ni, Jeremiad, Jericoh, Megalith, Menhir, Monument, Obelisk, Tatsumaki, Geragera warau, Kakomi, Kamisori, KANI-1 Kani, KIGO-1 Kirisute-Gomen, NITO-1 Ni-To, OKU-1 Okuden, ONI-1 Oni, ONO-1 Ono, Rikishi, SEGA-1 Segaki, TATSU Tatsujin, TOGA-1 Togari-ya, TORA-1 Tora, YUKI-6 Fubuki. The full 160-row Mordel table below is the authoritative per-unit list.

**lordjim13 units (9):** Mk 1 OmniMechs (Nova, Stormcrow, Mad Dog, Hellbringer, Summoner, Timber Wolf, Gargoyle, Warhawk, Executioner) — variant notes only, described as restoration/house variants of canon Clan OmniMechs. **timesquare_7105 units (5):** Hunchback Hbk-6tnk, Shadow Hawk Shd-gh, Centurion Cn9-zp, Dwarf Dwr-kk2, Komodo Kim-2gh — campaign custom design files not archived.

### 2. Weapons

- **BattleTech Mercenaries Weapon Chart by Daniel Leth** (from Evermore; raw `pages/evermore_campaign/BTM_Weapon_Chart.xls`, extracted `data/BTM_Weapon_Chart.csv`, capture 20091027101902): Inner Sphere sheet (61 stat rows) and Clan sheet (57 stat rows) = **118 weapon/equipment stat rows** covering energy, ballistic, missile, artillery and equipment. Specialty munitions rules included: AC **Armor Piercing, Flechette, Incendiary, Precision**; missile **Flare LRMs, Fragmentation LRMs/SRMs, Incendiary LRMs, Inferno SRMs, Semi-Guided LRMs, Swarm LRMs, Swarm-I LRMs, Thunder LRMs, Thunder-Augmented, Thunder-Inferno, Thunder-Vibrabomb, Thunder-Active**; artillery **Arrow FASCAM, Inferno-IV, Vibrabomb-IV, Arrow munitions**; plus equipment rows such as Double/Single Heat Sink, TAG, Light TAG and Jump Jet.

- **MPBT weapons table** (`pages/kioshii/q2_mpbt_weapons.htm`, `k_mpbtweapons.htm`; captures are in Appendix A/manifest): **17 weapons** with damage, delay, heat, range, class, tons, ammo — Autocannon/2, /5, /10, /20, Machine Gun, Flamer, Large Laser, Medium Laser, Small Laser, PPC, LRM-5, LRM-10, LRM-15, LRM-20, SRM-2, SRM-4, SRM-6. (A canon-vs-MPBT conversion table "in cooperation with the DCMS 4th NSDA".)

- **Koichi/Jason Optional Rules Compendium — Weapons and Equipment page** (`pages/kioshii/q2_weapons.htm`, capture 20010529110156): Adjacent Ammo, Artemis III, Artemis IV, Carrots (joke rule), Chaingun, Conventional Missiles, Deflector Shields, EMP Cannon, EMP Missiles, FSDS Rounds, Gauss Rifle variants, Grenade Launcher, Hands, IFF, IR Laser, Manrikigusari (chain flail, full stats/rules), Microwave Laser, Mine Dropper, Reinforced Fist, Rockets, Sabot Rounds, Hand-held Shields, Smoke Screens, Split Allocations (AC/20 crit splitting), Swords, Tesla Cannon (Lightning Gun), Tetsubo, Underwater weapon ranges, XRMs. The Dropship page also has an Ultra AC-2/10/20 table (heat, fire factors, range, tons, cost, MPV).

- **Hatchets and melee weapons** (`pages/kioshii/q2_hatchet.htm`, capture 20010526111805): Battle Mace, Ono battleaxe, small hatchets, Naginata, Swords, Tetsubo, Manrikigusari.

- **ProtoMech sample, Shioki** (`pages/kioshii/q2_protomek.htm`): Streak SRM-2 x2 with ammo and SRM-2 with ammo, plus tonnage/armour breakdown.

- **Unit-specific weapon loadouts** for all 66 stat'd units (Bofh TRO armament lines, Koichi Mech weapons, Kazan/Derailer sheets, TG change lists, Foster ATM-3, Vapor Raven ER Small Laser) are in the `Recovered content` column of the unit table and in each raw page.

### 3. Equipment

- **Armour rules and gear** (`pages/kioshii/q2_armour.htm`, capture 20020318155713): Deflector Shields, Double-Armour, External Armour, Ferro-Fibrous (unofficial + damage variants), Hardened / Patchwork Armour clarifications, Electromagnetic Shields, Hand-held Shields, Overbuying armour. **Weapons page equipment:** Chaingun, Conventional Missiles, IFF, IR Laser, Mine Dropper, Rocket, Tesla Cannon, XRMs, Artemis III/IV, Gauss variants, under-water gear rules.

- **Structure, heat and actuators:** `q2_endo.htm` (Endo Steel critical spaces, capture 20010526111157), `q2_critical.htm` (critical spaces), `q2_actuators.htm`, `q2_heatsink.htm` (heat-sink criticals/rules, capture 20020319150726), `q2_ferro.htm` (ferro-fibrous, capture 20010526111719).

- **Dropships / VehiMechs / ProtoMechs / Quads:** `q2_dropship.html` (Dropship construction, vehicle bays, VTOL transport, weapon bays, Ultra ACs, weapons fire), `q2_vehimech.html` (VehiMech construction rules), `q2_protomek.htm` (ProtoMech rules + Shioki sample), `q2_quads.htm` (quad crit spaces, firing arcs, height, "Jackie Chan" maneuver and more).

- **Physical combat gear:** `q2_physical.htm` (carrying, charging infantry swarming, lifting, mule kick, rearing, throwing; captures 2001) and hatchets page above.

- **tgsofgc:** custom ProtoMech equipment/lore — Foster uses an **ATM-3** with 20 shots and a safer motor-signal EI analogue (43 armour); Vapor Raven has an **ER Small Laser** and jump jets (23 armour); CCG rework adds unit abilities/factions (TAG, Artillery, Active Probe, new factions/box powers — `tg_bccgmyproject.html`, `tg_bccgboxpowers.html`); mercenary support-point system (`tg_supportpoints.html`), hiring costs/availability (`tg_hiringpersonel.html`).

- **Hyperaviator archived software/data** (`pages/hyperaviator/`): `hyprog_drawingboard2.ZIP` (contains `tdb2_0_23.zip`, `tdb2_0_10b.zip`), `hyprog_mechengineerfiles.ZIP` (MechEngPrg, patch, IS3060MechFiles), `hyprog_mechfactoryfiles.ZIP` (MechFactory 3050 IS, 2750 IS, 3050 Clan files + bt_mechfactory), `hyprog_vehiclefactory3.ZIP` (VF3 beta/patch + 2750/3025/3026/3058/3067/periphery/explorer corps/lost tech vehicular files), and `hyprog_mwda.txt` (HeavyMetal Pro BattleMech roster sheet, 31 KB, MWDA). Capture dates 20040713–20050227.

- **BTM Logistic Manual v2.3** (`pages/evermore_campaign/BTM_Logistic_Manual_V2.3.doc`, extracted `data/BTM_Logistic_Manual_V2.3.txt`, capture 20091027101907): campaign logistics, ranks, unit rules, DMM/Alice Springs, 5% commission. `BTM_Mech_Database.xls` and `BTM_Bounty_Contracts.xls` are not archived.

### 4. Rules (house rules, custom systems)

| Rule set | Source site | Files | What it covers |
|---|---|---|---|
| Optional Rules Compendium (compiled by Jason Caesar & Koichi Ishitandai) | kioshii | `q2_weapons.htm`, `q2_armour.htm`, `q2_hatchet.htm`, `q2_heatsink.htm`, `q2_endo.htm`, `q2_ferro.htm`, `q2_actuators.htm`, `q2_critical.htm`, `q2_damage.htm`, `q2_dropship.html`, `q2_miscrules.htm`, `q2_physical.htm`, `q2_protomek.htm`, `q2_quads.htm`, `q2_vehimech.html`, `q2_house.htm`, `q2_unknown.htm`, `q2_unknown2.htm` | 16-page house-rules compilation for FASA BattleTech: actuators, armour, crit spaces, damage/repair, dropships, endo steel, ferro-fibrous, hatchets/melee, heat sinks, misc rules (buried Mechs, C3/sensor criticals, engine-offset, twin engines, etc.), physical combat, ProtoMechs, quads, VehiMechs, weapons/equipment, plus misc pages |
| MechWarrior Advanced Rules v6.0 | hyperaviator | `pages/hyperaviator/hy_houserules.htm` | By Topgun505 (8/9/2004): heat for walk/run/fire, captures, charges/rams/DFA, VTOLs, infantry vs energy, firing in/out of base contact, APCs, artillery, SEC and more |
| BattleTech Game Mechanics v1.10 | hyperaviator | `pages/hyperaviator/hy_btgm.htm` | By Fenris@flash.net (1998): web calculator/tables for BattleTech mechanics |
| Custom mercenary rules | tgsofgc | `tg_mercenaryrules.html`, `tg_hiringpersonel.html`, `tg_supportpoints.html` | Hiring personnel/availability/costs, variable tech support points, Mechs for sale, Table Compendium |
| BattleTech CCG rework | tgsofgc | `tg_battletechccg.html`, `tg_bccgmyproject.html`, `tg_bccgboxpowers.html`, `tg_Ce_changes` (html) | Reworked CCG formulas, new unit types, affiliations, box powers, new abilities (TAG, Artillery, Active Probe), and Commander's Edition card functional changes |
| Silhouette BattleMechs house rules | crossmanfsc2003 | `pages/crossmanfsc2003/x_rules.html` | Jump Jets, Limited Power Booster (links to ISW.doc/ISWmod.doc not archived) |
| Custom Mech campaign rules | timesquare_7105 | `pages/timesquare_7105/ts_battletech.html` | Greg Hansen 1999 3055 campaign: players may customise Mechs with MechWarrior characters and Engineering tech; MechWorks `.zip` missing |
| Mk 1 OmniMech project notes | lordjim13 | `pages/lordjim13/lj_mk1omni2.html`, `lj_mk1omnis.html`, `lj_mk1tro.html` | Notes on original Mk 1 OmniMechs vs released 3050 versions; links to stat chart/other sites not archived |
| MERC-NET campaign rules/logistics | evermore_campaign | `pages/evermore_campaign/ev_unit_structure.html`, `BTM_Logistic_Manual_V2.3.doc`, `ev_contracts.html` | Standard mech company structure (50 personnel, Dropship, 12 Mechs, Aerospace wing), logistics manual, contract system |
### 5. Scenarios and campaigns

- **MERC-NET / Battletech-Mercenaries 3069 (Evermore)** — PBEM mercenary campaign. `ev_contracts.html` (capture 20091027102124) lists 10 contracts: Free Worlds League / Anonymous / Guerrilla Warfare / 8 Months / Crimson Legion & Shadow Lancers (assigned); Comstar Explorer Corps / Security Duty / 12 Months / Restless Souls (assigned); Lyran Alliance / LAAF / Garrison Duty / 6 Months / OPEN; Federated Commonwealth / CCAF / Diversionary Raid / 6 Months / OPEN; Draconis Combine / DCMS / Garrison Duty / 10 Months / OPEN; Draconis Combine / DCMS / Riot Duty / 4 Months / OPEN; Federated Commonwealth / Federated Commonwealth / Garrison Duty / 12 Months / OPEN; Free Worlds League / Free Worlds League / Garrison Duty / 6 Months / OPEN; Outworlds Alliance / DCMS / Objective Raid / 4 Months / OPEN; Federated Commonwealth / DCMS / Objective Raid / 6 Months / OPEN. **`ev_Contracts.txt`** has 4 full briefs: (1) Draconis Combine, Minor Raid, 4 months, 1 company, 10,000,000 c-bills, target 'Mech factory at Lands End; (2) Duchy of Small (Chaos March), Supply Raid, 3 months, 5,000,000 c-bills; (3) Gan Singh, Styk Commonality (Chaos March), Garrison Duty, 6 months, 12,000,000 c-bills; (4) Bryant (Chaos March), Security Duty, 4 months, 10,000,000 c-bills; followed by 4 blank contract forms. `ev_mechwarrior_join.html` is the recruitment form; `ev_mechwarrior_history.html` is the 3069 setting history; `ev_mrbc_listing.html` lists 4 merc units.

- **Crossfire Commando's (TimesSquare/Hangar/7105)** — `pages/timesquare_7105/ts_tinatech.html` (capture 20090805053048): unit history from Chris Crossling onward ("Future spce of Crossfire Commando's web-site") plus two scenarios: **"Their first challenge!"** (simulator bet against a rival, last 50,000 C-bills at 200 C-bills/hr per sim pod) and **"The Price of Freedom"** (9-month garrison contract via Griff's old contact).

- **The Alpha Corps (tgsofgc)** — `pages/tgsofgc/tg_btfanfic.html` + `tg_bs_lore1.txt`: fan-fiction mission/story (not a playable scenario): Clan Blood Spirit secret colonist program, six self-sustaining groups sent out 3058–59; 14 Mechs, 20 vehicles, 20 aerospace fighters in the latest group. Drawing Board record-sheet zip (`Drawing Board Files.zip`) is not archived.

- **Other campaign/scenario pages from the collection search** (not fetched; archive links in `collection-search/other-pages.md`): Northern California BattleTech Game Group Campaigns/Events, Jeff's BattleTech scenarios, Telatheon's fan-created scenarios, BattleTech SimPod (BattlePack: Ronin Wars), Linfield's Company campaign/battle record, Battletech Diplomacy, Toadsky's TCG War Campaign, 29th Garrison Cluster (Clan Nova Cat), Lone Wolf's Battletech Den, and more.

### 6. Non-player characters and people

- **Evermore / MERC-NET (Crimson Legion and other mercenary units):** 7 full NPC biographies — Captain Andrew "BIG DOG" Montgomery (Crimson Legion CO), Captain Azameth "ICEHAWK" Crimson (ex-2nd Donegal Guards), Lieutenant Senior Grade Calvin "REAPER" Berry, Sergeant Corrigan "CATALYST" Danroth, Staff Sergeant Damion Fox "GRAY FOX" McKlain (Clan Jade Falcon origin), Private Kurt "BRAVEHEART" Eisenhorn, Private Yosho "VAGRANT" Akaji. Roster also names pilots Joshua Beckett (Lineholder), Dominic Greene (Victor), Jackson Hale (Awesome), Yun Ryoken (Orion), Kenshiro Tanaka (Hitman), Mech Helman (Chimera), with 2 OPEN Mech slots and support/Union Dropship/Master Tech/Aero Wing slots. MRBC listing adds Crater Dogs CO Kyao Xaing / XO Washus Briones, Restless Souls Xavier Steele / Brandi Rodriguez, Shadow Lancers Micah Kerren / Woochyna Myhaylovych. General Dalton Cameron is quoted on the main page.

- **TimesSquare / Crossfire Commandos:** Chris Crossling (founder, died saving his warriors), Sandra "Sandragon" Crossling (daughter, commander), Griffic "Griff" Lasuns (Sergeant XO), George "Jungleman" Campos (Corporal, elite MechWarrior), Rubric "Cube" (Private, MechWarrior).

- **Koichi / DCMS 4th NSDA "Nightstalkers":** Hall of Warriors features 11 joke/character bios — Keisuke Kage (founder, Chu-i), Kioshi Ishitandai, Werewolfe, Reverend Dan, Lucien Drawde, Deadeye, Neko no Nemaki (pilots a Catapult K2), A. Leon, Jason Caesar, Jabba the Mutt, Lani Inverse — plus a long roster of pilot names (Wilk Roberts, Ian Quinn, Mishiranuhito Aijin, etc.). 4th NSDA history names Chu-i Keisuke Kage, Tai-sa Toyoma and the 2nd regiment; unit called "Death’s Angels".

- **LordJim13:** "Beowulf" character concept (Wolf's Dragoons / Clan Wolf in Exile, Warhammer 6K etc.) on `lj_battletech.html`.

- **Other people:** AJ "AWOL" Quest (miniature painter, AW0L), Topgun505 and Blake Cetnar (Hyperaviator art/house rules), Daniel Leth (BTM Weapon Chart), Jason Caesar & Koichi Ishitandai (Kioshi Net, rules compilation, product master list).

### 7. Images, animations and audio

**429 media files are saved** in `images/<site>/`. Every file's original URL and capture timestamp is in **`images/IMAGE_SOURCES.md`** and `data/manifest_images.csv`. Summary by site:

| Site | Saved media files | What was recovered |
|---|---|---|
| bofh_tk | 4 | 4 generic site graphics only (`grid.jpg`, `alertred.gif`, `flash.gif`, `under.construction.gif`); no unit art found. |
| tgsofgc | 35 | Homepage/personal images only (game wallpapers and buttons: Railroad Tycoon, Mega Man, Zelda, Quake, SimCity, banner2.jpg, etc.). No BattleTech art files were saved from this site — its unit record sheets were in non-archived ZIPs. |
| kioshii | 88 | Mostly site graphics: navigation buttons, book-cover thumbnails, unit icons and badges (`mechwyrks.gif`, `ishitandai.gif`, `armourdiagram.gif`, `gumo-m.gif`, `monolith.gif`, `catapult.gif`, `acplt-c1.gif`, etc.). These are not record-sheet pictures; the record sheets are HTML pages. |
| lordjim13 | 0 | No images saved (chart JPEG linked on Mk 1 page not archived). |
| aw0l | 152 | Photos of AJ "AWOL" Quest's painted BattleTech miniatures: Mechs (Clan and Inner Sphere), Elementals/battle armour, vehicles (LRM Carrier, Regulator, Warrior VTOL, etc.), custom pieces, plus page banners/buttons like `BTech.jpg`, `wanted.jpg`, `links.jpg`. |
| hyperaviator | 134 | Fan artwork from `btpics.html` (Topgun505 / Blake Cetnar gallery: Mechs in hangars, drop launches, battles, landscapes — e.g. `MadcatHangar.jpg`, `madcat_pond.jpg`, `ThorFires.jpg`, `VultureMissiles.jpg`, `ArticStrike.jpg`), 9 animated BattleTech GIFs (`atlas.gif`, `awesome-anim.gif`, `MadCat_smoke.gif`, `Masakari.gif`, `Raven.gif`, `stiletto.gif`, `Vulture.gif`, `WarHammer.gif`, `zeus.gif`), plus `mariklogo.jpg` and misc. 2 of 127 gallery images failed (see gaps). |
| crossmanfsc2003 | 0 | No images found/pages contained none. |
| evermore_campaign | 7 | Banner, ComStar emblem, `cameron.jpg` portrait, `Mech.jpg`, `mechpic3.jpg`, `mechbanner.jpg`, `PLATEOX2.jpg`, `dynamicsims1.gif`. |
| timesquare_7105 | 9 | 8 BattleMech pictures (`wolfhound.jpg`, `PhoenixHawk.jpg`, `Wolftrap.jpg`, `Clint2.jpg`, `MadCat_smoke.gif`, `vulture.jpg`, `r53.gif`, `bg22.gif`) plus `Excerpt.wav` audio clip. |
| collection-search | 0 | None (search hit metadata only). |
### 8. Other recovered material

- **tgsofgc fan fiction:** "The Alpha Corps" mission text (`pages/tgsofgc/tg_bs_lore1.txt`) + intro page (`tg_btfanfic.html`).
- **tgsofgc CCG data:** official WotC card lists hosted as text — Arsenal, Commander's Edition, Counterstrike, Crusade, MechWarrior, Mercenaries, Unlimited (7 `.txt` files); 7 fan decklists with deck concepts — BoT_Comstar, fwlmdef_marik, invforc_wolf, lhurrah_jag, miscom_jag, rom_liao, secwind_kur.
- **tgsofgc FASA press release:** `tg_fasapressrelease.html` — FASA Corp. closure announcement dated 25 January 2001.
- **tgsofgc non-BT pages saved:** index, 30mivgames (and p2), dogs, guerillawar, battleofolympus — noted as personal/other-game pages, not BattleTech.
- **kioshii catalogues/reference:** Ishitandai MechWyrks catalogue (`k_mechwyrks.htm`, `q2_mechwyrks.htm`), BattleTech product master list compiled by Jason Caesar (`q2_level_iii.htm`, `k_leveliii.htm`), supply/shopping pages (`k_supplies.htm`, `k_supply2.htm`, `q2_supply2.htm`), 4th NSDA pages (archives with Inner Sphere + 4th Nightstalkers history and TO&E links "BattleMech Regiment"/"Armoured Strike Cavalry", main hall, warroom, mechbay, comcentre, warriors, Kioshi joke biography), MechMaker and novel-review forms, NSDA enhanced pages (all "Enhanced Imaging" error stubs).
- **lordjim13:** links page (`btlinks.html` — official CBT, Mechwarrior3D, Lego Mech, Sarna pictures, Hyperaviator, Kerensky Cluster, AWOL, Lords of the Battlefield, Archer's Miniatures, MegaMek, Chaos March, battletech-movie.com and more), reviews (`reviews.html` — Timber Wolf, Linebacker, Pouncer, Gargoyle, Warhammer, Marauder, Archer, Rifleman etc.), Mech affiliation list by House/Clan (`islist.html`).
- **hyperaviator:** hub (`hy_Battletech.htm`), picture list (`hy_btpics.htm`), GIF list (`hy_gifs.htm`), links (`hy_links.htm`), webrings (`hy_webrings.htm`), Warhammer/Odd Terrain page (`hy_WKOddTerrain.htm`, PDF link not archived), MechWarrior page, frames; program/data ZIPs and MWDA HeavyMetal roster listed under Equipment.
- **aw0l:** contact/links (`p5.html`), gallery index; painted-miniature photos under Images.
- **timesquare_7105:** audio `images/timesquare_7105/Excerpt.wav`; `ts_tinatech.html` story/NPCs/scenarios.
- **evermore_campaign:** Weapon Chart and Logistic Manual; `ev_database.html`, `ev_unit_structure.html`, `ev_links.html`, `ev_mechwarrior_mrbc_listing.html`, `ev_mrbc_listing.html`, `ev_mechwarrior_history.html`, `ev_mechwarrior_join.html`, `ev_crimson_legion_main.html` + roster; `ev_mechwarriorgalaxystats.html` (Bahamut Galaxy "Clan Wars" cluster stats, a hybrid fan setting), `ev_campaign_worlds.html`, `ev_karelpeople.html`, `ev_karelorganisations.html` (AD&D 2e Evermore fantasy worlds — unrelated to BattleTech), `ev_pos.txt` (Star Trek positions — unrelated).
- **crossmanfsc2003:** 18 pages (index/light/medium/heavy/20–75 ton pages and rules) that describe the "Esskay Industries 'Mech Warehouse"; the downloadable custom design ZIPs and Word docs are not archived.
- **Collection search:** 309 unique hits saved in `collection-search/raw_search_hits.json`; 47 selected pages with archive links in `collection-search/other-pages.md`; foreign pages/translations in `translations.md` and `translations.md` lists the unfetched German/Spanish hits.


## Units checked against Mordel's Bar & Grill

Matching method: exact normalised match of `unit name + model` against all 57,501 Mordel catalogue records (BattleMech 50,964; Combat Vehicle 5,534; IndustrialMech 586; ProtoMech 417), pulled through the Mordel API on 2026-12-15. Where the page gives no model code only a name match is possible; those rows are explicitly marked "name match only / identity unconfirmed". The required unit type is compared with the type Mordel records. Full notes per row are in `data/mordel-check.csv`; the complete 160-row table is in Appendix C below and in `data/mordel-check.md`.

| Mordel result | Units |
|---|---|
| Not on Mordel (page-claimed type recorded in CSV/table) | 134 |
| On Mordel — canon | 12 |
| On Mordel — non-canon | 9 |
| On Mordel (name match only) — non-canon, identity unconfirmed | 4 |
| On Mordel (name match only) — canon | 1 |
| **Total custom/fan unit records checked** | **160** |

**Matches on Mordel (26 records; 12 canon, 9 non-canon exact, 5 name-only):**

- **Canon exact matches (12):** Centurion CN10-D (bofh_tk; Mordel 55t/3121 vs page 50t), Legionnaire LGN-2D (bofh_tk; canon 50t), Catapult CPLT-C1 (kioshii; 65t canon; also a non-canon CPLT-C1 record exists), Falcon FLC-4N, Firefly FFL-4A, Firestarter FS9-B, Hermes HER-1A, Hussar HSR-300-D, Mercury MCY-98, Mongoose MON-67, Thorn THE-S, Wolfhound WLF-1 (tgsofgc listing-only entries; model codes match canon units, though the page lists them in a 3025 custom-lights catalogue).
- **Non-canon exact matches (9):** Orion ON1-S (bofh_tk), Suppressor SPR-1 (bofh_tk, **TYPE MISMATCH**, see below), Suppressor SPR-1R (bofh_tk, matches Mordel "Suppressor SPR-1-R", BattleMech), Hermes II HER-2X, Javelin JVN-13N, Locust LCT-1F, Spider SDR-5SL, Valkyrie VLK-QA-2, Wasp WSP-1X (last six from tgsofgc).
- **Name-match-only (5):** canon Colossus (kioshii catalogue only, no model/stats); non-canon/identity unconfirmed Ri-Star and Wolverine IIC (bofh_tk), Monolith and Megalith (kioshii catalogue only).
- **All other 134 records: "Not on Mordel"** — mostly Bofh custom variants, Koichi/Kioshii designs (Doka, Denzaemon, Mizu-Gumo, Shinobi Han-Kyu, Heracles, Kowai, Sentry I, Striker II–IV, UDM series, Water Spider, Kazan, Karai, Derailer, etc.), TG custom lights and ProtoMechs, LordJim Mk 1 Omnis and all 5 TimesSquare campaign customs. Their claimed type is in the table (almost all BattleMech / OmniMech; ProtoMech for the three TG ProtoMechs).

**Type check result:** 159 of 160 records have a matching or non-conflicting claimed type (BattleMech/OmniMech/ProtoMech). **One type mismatch:** `bofh_tk` **Suppressor SPR-1** — page claims a 55-ton **BattleMech**, Mordel's non-canon record "Suppressor SPR-1" is a **20-ton Combat Vehicle**. (The page's SPR-1R does match a non-canon BattleMech record "Suppressor SPR-1-R", though tonnage differs: 25t on Mordel vs 55t on page.) Model-code collisions and tonnage/year differences for the other matches are noted per row in `data/mordel-check.csv`.

**Referenced canon chassis (not custom designs) — 21 rows in `data/mordel-check-referenced.csv`:** all 21 are on Mordel as canon (Crimson Legion roster: Marauder, Lineholder, Victor, Enfield, Penetrator, Awesome, Orion, Fafnir, Hitman, Raptor, Stiletto, Chimera; Mk 1 base chassis: Nova, Stormcrow, Mad Dog, Hellbringer, Summoner, Timber Wolf, Gargoyle, Warhawk, Executioner).


## Failures, blocked items and gaps

- **Wayback rate limiting (HTTP 429/503)** slowed downloads heavily. Some queued images failed after 5 retries; the exact failed filenames are in the fetch logs kept outside the repo (the manifests contain successful downloads only). Known failures at the time of writing: 2 Hyperaviator gallery images (`sunset.jpg`, `thor_attack.jpg`) and 5 Koichi images (`bttm.gif`, `new.gif`, `campaign.gif`, `no.gif`, `utility.gif`); further failures may be visible from the per-site saved count vs queue totals (bofh 4, tg 35, koichi 93, evermore 7, greg 8, hyper 127 + 9 animations, aw0l 152, timesquare 1 wav).
- **Not archived by Wayback at all (blocked):**
  - Evermore: `BTM_Mech_Database.xls`, `BTM_Bounty_Contracts.xls`.
  - bofh_tk: Wolfhunter WFH-1A page listed in `MT_index` (Wayback 410); 22 of 23 TRO pages recovered.
  - crossmanfsc2003: all `3025-20tons.zip` ... `3025-75tons.zip` custom design archives, `ISW.doc`, `ISWmod.doc`.
  - tgsofgc: `3025CustomLights.zip`, `AntiInfantryMechs.zip`, TRO/design ZIPs, `Drawing Board Files.zip` for the Alpha Corps mission.
  - timesquare_7105: `Hbk-6tnk.zip`, `Shd-gh.zip`, `Cn9-zp.zip`, `Dwr-kk2.zip`, `Kim-2gh.zip`, `Mechworks.zip` (all Wayback 410).
  - kioshii: Karai OmniMech record sheets, `.MEP`/`NSDAmech.ZIP` files mentioned on pages, full stats chart for Mk 1 OmniMechs linked by LordJim13; NSDA "Enhanced" pages are error stubs only.
  - hyperaviator: 23 of the 150 gallery images have no Wayback capture; `WK Odd Terrain.pdf` link not fetched/archived check not done.
- **Not everything on the collection search was fetched:** the search UI reports ~2,645 matches; 4 pages yielded 309 unique records. 47 other pages are listed with archive links (not downloaded/checked), and only 3 foreign hits were fetched for translation. `geocities.com/Area51/2941/Battle.htm` returned 429 when tried.
- **Unrelated material on the same accounts:** AD&D 2e Evermore Campaign Worlds pages, Star Trek/USS Cerberus/embr pages, e-zines and personal game pages were left aside or saved only as raw context; they are not BattleTech fan material.
- **Notes on interpretation:** "Not on Mordel" means no exact name+model record was found in the Mordel catalogue on 2026-12-15, not that the design is undocumented elsewhere. The TG 3025CustomLights listing only gives name/model, so stats (and therefore design validity) could not be checked. Three Koichi catalogue-only names are marked name-match-only.


## Counts at the end

- **Saved pages/files:** 283 total — aw0l 1, bofh_tk 28, collection-search 4, crossmanfsc2003 18, evermore_campaign 28, hyperaviator 20, kioshii 125, lordjim13 8, tgsofgc 48, timesquare_7105 3.

- **Saved media files:** 429 total — aw0l 152, bofh_tk 4, evermore_campaign 7, hyperaviator 134, kioshii 88, tgsofgc 35, timesquare_7105 9 (includes the 9 Hyperaviator animated GIFs and the TimesSquare WAV clip; 5 program/data files are counted under pages/files, not media).

- **Units recovered:** 160 fan/custom unit records — bofh_tk 22, tgsofgc 45, kioshii 79, lordjim13 9, timesquare_7105 5; 66 with stats/sheets/fluff data, 94 names or notes only; plus 21 canon chassis referenced only.

- **Mordel results:** Not on Mordel 134; On Mordel canon 12; On Mordel non-canon 9; name-match-only non-canon/unconfirmed 4; name-match-only canon 1. Type mismatch: 1 (Suppressor SPR-1).

- **Weapons:** 118 stat rows in the BTM Weapon Chart (IS 61, Clan 57) + specialty munitions rules (AC 4 types, LRM/SRM 13 types, artillery 4 types), 17 MPBT weapons, ~30 weapon/equipment entries in the Koichi Optional Rules Compendium (plus melee weapons list and Ultra AC table).

- **Equipment:** ~15 armour/equipment rule entries, Endo/Ferro/heat-sink/actuator/crit-space rules, dropship/VehiMech/ProtoMech/quad equipment rules, BTM Logistic Manual, 4 fan program/data ZIPs + MWDA roster text, TG mercenary/CCG equipment systems.

- **Rules documents/pages:** 18 Koichi Optional Rules files (16 compendium pages + 2 unknown/misc), 2 Hyperaviator rule documents, 4 TG mercenary/CCG pages, 1 Crossman house-rules page, 1 TimesSquare campaign rules page, Evermore unit structure/logistics, LordJim Mk 1 notes.

- **Scenarios/campaigns:** 1 full PBEM campaign setting (Evermore MERC-NET 3069) with a 10-contract board (8 OPEN) + 4 detailed contract briefs + 4 blank forms, 2 TimesSquare scenarios + unit history, 1 TG fan-fiction mission story; plus ~9 campaign/scenario links in other-pages.md.

- **NPCs:** ~37 named characters with bios/descriptions (7 Evermore full bios, 13 other Evermore/MRBC named staff and pilots, 5 Crossfire Commando's, 11 NSDA Hall of Warriors featured, 1 LordJim "Beowulf") plus dozens of NSDA roster names and the 4th NSDA command staff; AJ Quest, Topgun505, Blake Cetnar, Daniel Leth, Jason Caesar, Koichi Ishitandai as creators.

- **Other good Geocities BattleTech pages listed:** 47 (collection-search/other-pages.md).

- **Translations:** 3 full pages with original + English text in translations.md (Spanish review, German legal/webring page, German Atlas entry); 5 more foreign hits listed with links.

- **Failures/blocked:** list above — 2 Hyper and 5 Koichi image failures observed, known Wayback-410/missing downloads for bofh/crossman/tg/timesquare/Koichi, 2 Evermore XLS files not archived, 23 Hyper gallery images not in CDX, and only a sample of the ~2,645 collection-search hits reviewed.


## Appendix A: every saved page/file (manifest)

| Site | Local path | Source URL | Capture | Bytes |
|---|---|---|---|---|
| aw0l | `pages\aw0l\p5.html` | http://aw0l.homestead.com/ | 20050210171957 | 162622 |
| bofh_tk | `pages\bofh_tk\bofh_MT_index.html` | http://geocities.com/bofh_tk/battlemech/MT/ | 20091027145129 | 646 |
| bofh_tk | `pages\bofh_tk\bofh_battlemech_index.html` | http://www.geocities.com:80/bofh_tk/battlemech/ | 20050508235345 | 854 |
| bofh_tk | `pages\bofh_tk\bofh_clan_howling_death.html` | http://geocities.com/bofh_tk/battlemech/clan/howling_death.html | 20091027145134 | 28039 |
| bofh_tk | `pages\bofh_tk\bofh_clan_index.html` | http://www.geocities.com:80/bofh_tk/battlemech/clan/ | 20050509000244 | 1009 |
| bofh_tk | `pages\bofh_tk\bofh_clan_jade_falcon.html` | http://geocities.com/bofh_tk/battlemech/clan/jade_falcon.html | 20091027145133 | 34760 |
| bofh_tk | `pages\bofh_tk\bofh_clan_ri-star.htm` | http://www.geocities.com:80/bofh_tk/battlemech/clan/ri-star.htm | 20050509041637 | 9081 |
| bofh_tk | `pages\bofh_tk\bofh_clan_wolverine_iic.htm` | http://geocities.com/bofh_tk/battlemech/clan/wolverine_iic.htm | 20091027145136 | 9792 |
| bofh_tk | `pages\bofh_tk\bofh_index.html` | http://geocities.com/bofh_tk/ | 20090726022328 | 2413 |
| bofh_tk | `pages\bofh_tk\bofh_is_atlas_as5-d.htm` | http://geocities.com/bofh_tk/battlemech/is/atlas_as5-d.htm | 20091027145140 | 13473 |
| bofh_tk | `pages\bofh_tk\bofh_is_atlas_ii_as7-o.html` | http://geocities.com/bofh_tk/battlemech/is/atlas_ii_as7-o.html | 20091027145142 | 15993 |
| bofh_tk | `pages\bofh_tk\bofh_is_centurion_cn10-d.htm` | http://geocities.com/bofh_tk/battlemech/is/centurion_cn10-d.htm | 20091027145137 | 7709 |
| bofh_tk | `pages\bofh_tk\bofh_is_centurion_cn9-p.htm` | http://geocities.com/bofh_tk/battlemech/is/centurion_cn9-p.htm | 20091027145137 | 7144 |
| bofh_tk | `pages\bofh_tk\bofh_is_conqueror_cnq-1r.htm` | http://geocities.com/bofh_tk/battlemech/is/conqueror_cnq-1r.htm | 20091027145144 | 9042 |
| bofh_tk | `pages\bofh_tk\bofh_is_conqueror_cnq-3r.htm` | http://geocities.com/bofh_tk/battlemech/is/conqueror_cnq-3r.htm | 20091027145143 | 8832 |
| bofh_tk | `pages\bofh_tk\bofh_is_dasher_is.html` | http://www.geocities.com:80/bofh_tk/battlemech/is/dasher_is.html | 20050530075348 | 19376 |
| bofh_tk | `pages\bofh_tk\bofh_is_fire_falcon_is.html` | http://geocities.com/bofh_tk/battlemech/is/fire_falcon_is.html | 20091027145141 | 23251 |
| bofh_tk | `pages\bofh_tk\bofh_is_index.html` | http://www.geocities.com:80/bofh_tk/battlemech/is/ | 20050509001157 | 2642 |
| bofh_tk | `pages\bofh_tk\bofh_is_orion_on1-s.htm` | http://geocities.com/bofh_tk/battlemech/is/orion_on1-s.htm | 20091027145142 | 7447 |
| bofh_tk | `pages\bofh_tk\bofh_is_shredder_shr-1dr.htm` | http://geocities.com/bofh_tk/battlemech/is/shredder_shr-1dr.htm | 20091027145148 | 9984 |
| bofh_tk | `pages\bofh_tk\bofh_is_spotter_spt-1d.htm` | http://geocities.com/bofh_tk/battlemech/is/spotter_spt-1d.htm | 20091027145143 | 10419 |
| bofh_tk | `pages\bofh_tk\bofh_is_street_sweeper_ss-1d.htm` | http://geocities.com/bofh_tk/battlemech/is/street_sweeper_ss-1d.htm | 20091027145149 | 7197 |
| bofh_tk | `pages\bofh_tk\bofh_is_street_sweeper_ss-1m.htm` | http://geocities.com/bofh_tk/battlemech/is/street_sweeper_ss-1m.htm | 20091027145150 | 7282 |
| bofh_tk | `pages\bofh_tk\bofh_is_suppressor_spr-1.htm` | http://geocities.com/bofh_tk/battlemech/is/suppressor_spr-1.htm | 20091027145138 | 10851 |
| bofh_tk | `pages\bofh_tk\bofh_is_suppressor_spr-1r.htm` | http://geocities.com/bofh_tk/battlemech/is/suppressor_spr-1r.htm | 20091027145138 | 10210 |
| bofh_tk | `pages\bofh_tk\bofh_is_thor_is.html` | http://geocities.com/bofh_tk/battlemech/is/thor_is.html | 20091027145139 | 23067 |
| bofh_tk | `pages\bofh_tk\bofh_is_zeus_zeu-9h.htm` | http://geocities.com/bofh_tk/battlemech/is/zeus_zeu-9h.htm | 20091027145148 | 7579 |
| bofh_tk | `pages\bofh_tk\bofh_legionnaire_lgn-2d.htm` | http://geocities.com/bofh_tk/battlemech/legionnaire_lgn-2d.htm | 20091027145129 | 8001 |
| bofh_tk | `pages\bofh_tk\p1.html` | http://geocities.com/bofh_tk/ | 20090726022328 | 2413 |
| collection-search | `pages\collection-search\p10.html` | https://web.archive.org/collection-search/geocities/battletech | n/a (live search) | 155050 |
| collection-search | `pages\collection-search\tr_reidemei_atlas.html` | http://de.geocities.com/reidemei/bt/mechs/atlas.html | 20091027030746 | 9957 |
| collection-search | `pages\collection-search\tr_saratin.html` | http://geocities.com/saratin.rm/battletech.htm | 20090902023259 | 4399 |
| collection-search | `pages\collection-search\tr_takedaheito.html` | http://geocities.com/takedaheito/battletech.htm | 20090904033730 | 10187 |
| crossmanfsc2003 | `pages\crossmanfsc2003\p7.html` | http://geocities.com/crossmanfsc2003/battletech.html | 20090807113410 | 6778 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_100ton.html` | http://www.geocities.com/crossmanfsc2003/100ton.html | 20090807113410 | 4649 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_20ton.html` | http://www.geocities.com/crossmanfsc2003/20ton.html | 20090807113410 | 4932 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_25ton.html` | http://www.geocities.com/crossmanfsc2003/25ton.html | 20090807113410 | 4932 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_30ton.html` | http://www.geocities.com/crossmanfsc2003/30ton.html | 20090807113410 | 4932 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_35ton.html` | http://www.geocities.com/crossmanfsc2003/35ton.html | 20090807113410 | 4932 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_40ton.html` | http://www.geocities.com/crossmanfsc2003/40ton.html | 20090807113410 | 4932 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_45ton.html` | http://www.geocities.com/crossmanfsc2003/45ton.html | 20090807113410 | 4932 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_50ton.html` | http://www.geocities.com/crossmanfsc2003/50ton.html | 20090807113410 | 4932 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_55ton.html` | http://www.geocities.com/crossmanfsc2003/55ton.html | 20090807113410 | 4932 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_60ton.html` | http://www.geocities.com/crossmanfsc2003/60ton.html | 20090807113410 | 4932 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_65ton.html` | http://www.geocities.com/crossmanfsc2003/65ton.html | 20090807113410 | 4932 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_70ton.html` | http://www.geocities.com/crossmanfsc2003/70ton.html | 20090807113410 | 4932 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_75ton.html` | http://www.geocities.com/crossmanfsc2003/75ton.html | 20090807113410 | 4932 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_heavy.html` | http://geocities.com/crossmanfsc2003/heavy.html | 20090807113410 | 4912 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_light.html` | http://geocities.com/crossmanfsc2003/light.html | 20090807113410 | 4762 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_medium.html` | http://geocities.com/crossmanfsc2003/medium.html | 20090807113410 | 4914 |
| crossmanfsc2003 | `pages\crossmanfsc2003\x_rules.html` | http://geocities.com/crossmanfsc2003/rules.html | 20090807113410 | 7645 |
| evermore_campaign | `pages\evermore_campaign\BTM_Logistic_Manual_V2.3.doc` | http://www.geocities.com/evermore_campaign/BTM_Logistic_Manual_V2.3.doc | 20091027102124 | 95744 |
| evermore_campaign | `pages\evermore_campaign\BTM_Weapon_Chart.xls` | http://www.geocities.com/evermore_campaign/BTM_Weapon_Chart.xls | 20091027102124 | 44544 |
| evermore_campaign | `pages\evermore_campaign\ev_Contracts.txt` | http://geocities.com/evermore_campaign/Contracts.txt | 20091027102124 | 6756 |
| evermore_campaign | `pages\evermore_campaign\ev_campaign_worlds.html` | http://geocities.com/evermore_campaign/campaign_worlds.html | 20091027102124 | 12098 |
| evermore_campaign | `pages\evermore_campaign\ev_contracts.html` | http://www.geocities.com/evermore_campaign/mechwarrior_contracts.html | 20091027102124 | 33043 |
| evermore_campaign | `pages\evermore_campaign\ev_crimson_legion_andrew_montgomery.html` | http://geocities.com/evermore_campaign/crimson_legion_andrew_montgomery.html | 20091027102124 | 21436 |
| evermore_campaign | `pages\evermore_campaign\ev_crimson_legion_azameth_crimson.html` | http://geocities.com/evermore_campaign/crimson_legion_azameth_crimson.html | 20091027102124 | 22277 |
| evermore_campaign | `pages\evermore_campaign\ev_crimson_legion_calvin_berry.html` | http://geocities.com/evermore_campaign/crimson_legion_calvin_berry.html | 20091027102124 | 22005 |
| evermore_campaign | `pages\evermore_campaign\ev_crimson_legion_corrigan_danroth.html` | http://geocities.com/evermore_campaign/crimson_legion_corrigan_danroth.html | 20091027102124 | 23831 |
| evermore_campaign | `pages\evermore_campaign\ev_crimson_legion_damion_mcklain.html` | http://geocities.com/evermore_campaign/crimson_legion_damion_mcklain.html | 20091027102124 | 24119 |
| evermore_campaign | `pages\evermore_campaign\ev_crimson_legion_kurt_eisenhorn.html` | http://geocities.com/evermore_campaign/crimson_legion_kurt_eisenhorn.html | 20091027102124 | 24942 |
| evermore_campaign | `pages\evermore_campaign\ev_crimson_legion_main.html` | http://geocities.com/evermore_campaign/crimson_legion_main.html | 20091027102124 | 13493 |
| evermore_campaign | `pages\evermore_campaign\ev_crimson_legion_roster.html` | http://geocities.com/evermore_campaign/crimson_legion_roster.html | 20091027102124 | 35120 |
| evermore_campaign | `pages\evermore_campaign\ev_crimson_legion_yosho_akaji.html` | http://geocities.com/evermore_campaign/crimson_legion_yosho_akaji.html | 20091027102124 | 22489 |
| evermore_campaign | `pages\evermore_campaign\ev_database.html` | http://www.geocities.com/evermore_campaign/mechwarrior_database.html | 20091027102124 | 16974 |
| evermore_campaign | `pages\evermore_campaign\ev_karelorganisations.html` | http://geocities.com/evermore_campaign/karelorganisations.html | 20091027102124 | 19482 |
| evermore_campaign | `pages\evermore_campaign\ev_karelpeople.html` | http://geocities.com/evermore_campaign/karelpeople.html | 20091027102124 | 96843 |
| evermore_campaign | `pages\evermore_campaign\ev_links.html` | http://www.geocities.com/evermore_campaign/mechwarrior_links.html | 20091027102124 | 17733 |
| evermore_campaign | `pages\evermore_campaign\ev_main.html` | http://www.geocities.com/evermore_campaign/mechwarrior_main.html | 20091027102124 | 20219 |
| evermore_campaign | `pages\evermore_campaign\ev_mechwarrior_history.html` | http://geocities.com/evermore_campaign/mechwarrior_history.html | 20091027102124 | 10570 |
| evermore_campaign | `pages\evermore_campaign\ev_mechwarrior_join.html` | http://geocities.com/evermore_campaign/mechwarrior_join.html | 20091027102124 | 5543 |
| evermore_campaign | `pages\evermore_campaign\ev_mechwarrior_links.html` | http://geocities.com/evermore_campaign/mechwarrior_links.html | 20091027102124 | 17733 |
| evermore_campaign | `pages\evermore_campaign\ev_mechwarrior_mrbc_listing.html` | http://geocities.com/evermore_campaign/mechwarrior_mrbc_listing.html | 20091027102124 | 32613 |
| evermore_campaign | `pages\evermore_campaign\ev_mechwarriorgalaxystats.html` | http://geocities.com/evermore_campaign/mechwarriorgalaxystats.html | 20091027102124 | 60833 |
| evermore_campaign | `pages\evermore_campaign\ev_mrbc_listing.html` | http://www.geocities.com/evermore_campaign/mechwarrior_mrbc_listing.html | 20091027102124 | 32613 |
| evermore_campaign | `pages\evermore_campaign\ev_pos.txt` | http://geocities.com/evermore_campaign/pos.txt | 20091027102124 | 20323 |
| evermore_campaign | `pages\evermore_campaign\ev_unit_structure.html` | http://www.geocities.com/evermore_campaign/mechwarrior_database_standard_unit_structure.html | 20091027102051 | 40158 |
| evermore_campaign | `pages\evermore_campaign\p8.html` | http://geocities.com/evermore_campaign/mechwarrior_database.html | 20091027102124 | 16974 |
| hyperaviator | `pages\hyperaviator\hy_Battletech.htm` | http://www.hyperaviator.com/Battletech.htm | 20010126004700 | 3913 |
| hyperaviator | `pages\hyperaviator\hy_WKOddTerrain.htm` | http://www.hyperaviator.com/Battletech/WKOddTerrain.htm | 20071120154151 | 1308 |
| hyperaviator | `pages\hyperaviator\hy_btgm.htm` | http://www.hyperaviator.com/Battletech/program/btgm.htm | 20050102235647 | 16959 |
| hyperaviator | `pages\hyperaviator\hy_btpics.html` | http://www.hyperaviator.com/btpics.html | 20051226080350 | 16975 |
| hyperaviator | `pages\hyperaviator\hy_frame.htm` | http://www.hyperaviator.com/battletechpicsframe.htm | 20051226080350 | 559 |
| hyperaviator | `pages\hyperaviator\hy_frame2.htm` | http://www.hyperaviator.com/battletechgifframe.htm | 20010408203256 | 542 |
| hyperaviator | `pages\hyperaviator\hy_gifs.html` | http://www.hyperaviator.com/battletechgifs.html | 20010424053355 | 1568 |
| hyperaviator | `pages\hyperaviator\hy_houserules.htm` | http://www.hyperaviator.com/houserules.htm | 20041022011242 | 16525 |
| hyperaviator | `pages\hyperaviator\hy_links.htm` | http://www.hyperaviator.com/battletechlinks.htm | 20010423162043 | 2474 |
| hyperaviator | `pages\hyperaviator\hy_main.htm` | http://www.hyperaviator.com/battletechpicsmain.htm | 20051226080350 | 1412 |
| hyperaviator | `pages\hyperaviator\hy_main2.htm` | http://www.hyperaviator.com/battletechgifmain.htm | 20010424053244 | 279 |
| hyperaviator | `pages\hyperaviator\hy_mechwarrior.htm` | http://www.hyperaviator.com/mechwarrior.htm | 20021013070055 | 720 |
| hyperaviator | `pages\hyperaviator\hy_mwda.txt` | http://www.hyperaviator.com/Battletech/program/mwda.txt | 20040713084733 | 31100 |
| hyperaviator | `pages\hyperaviator\hy_webrings.htm` | http://www.hyperaviator.com/battletechwebrings.htm | 20010804223544 | 4854 |
| hyperaviator | `pages\hyperaviator\hyprog_drawingboard2.ZIP` | http://hyperaviator.com:80/Battletech/program/drawingboard2.ZIP | 20050227033813 | 4120305 |
| hyperaviator | `pages\hyperaviator\hyprog_mechengineerfiles.ZIP` | http://www.hyperaviator.com:80/Battletech/program/MechEngineerFiles.ZIP | 20050102235112 | 2801086 |
| hyperaviator | `pages\hyperaviator\hyprog_mechfactoryfiles.ZIP` | http://www.hyperaviator.com:80/Battletech/program/MechFactoryFiles.ZIP | 20050102235116 | 2206490 |
| hyperaviator | `pages\hyperaviator\hyprog_mwda.txt` | http://www.hyperaviator.com:80/Battletech/program/mwda.txt | 20040713084733 | 31100 |
| hyperaviator | `pages\hyperaviator\hyprog_vehiclefactory3.ZIP` | http://www.hyperaviator.com:80/Battletech/program/vehiclefactory3.ZIP | 20050103192948 | 4338574 |
| hyperaviator | `pages\hyperaviator\p6.html` | http://www.hyperaviator.com/battletechpicsframe.htm | 20051226080350 | 559 |
| kioshii | `pages\kioshii\k_leveliii.htm` | http://geocities.com/kioshii/koichi/Level_III.htm | 20090809182845 | 108955 |
| kioshii | `pages\kioshii\k_mechbay.htm` | http://geocities.com/kioshii/Enhanced_MechBay.htm | 20090809182844 | 18620 |
| kioshii | `pages\kioshii\k_mechwyrks.htm` | http://www.geocities.com:80/kioshii/koichi/MechWyrks.htm | 20080228071428 | 23669 |
| kioshii | `pages\kioshii\k_mpbtweapons.htm` | http://geocities.com/kioshii/koichi/MPBT_Weapons.htm | 20090809182850 | 7234 |
| kioshii | `pages\kioshii\k_nsda.htm` | http://geocities.com/kioshii/koichi/NSDA.htm | 20090809182851 | 11450 |
| kioshii | `pages\kioshii\k_supplies.htm` | http://geocities.com/kioshii/koichi/supplies.htm | 20090809182913 | 53842 |
| kioshii | `pages\kioshii\k_supply2.htm` | http://geocities.com/kioshii/koichi/Supply2.htm | 20090809182856 | 40963 |
| kioshii | `pages\kioshii\nsda_kioshii` | http://geocities.com/kioshii/ | 20090728050956 | 7864 |
| kioshii | `pages\kioshii\nsda_kioshii_archives.htm` | http://geocities.com/kioshii/Archives.htm | 20090809182843 | 15375 |
| kioshii | `pages\kioshii\nsda_kioshii_comcentre.htm` | http://geocities.com/kioshii/ComCentre.htm | 20090809182844 | 17901 |
| kioshii | `pages\kioshii\nsda_kioshii_enhanced.htm` | http://geocities.com/kioshii/Enhanced.htm | 20090809182844 | 646 |
| kioshii | `pages\kioshii\nsda_kioshii_enhanced_archives.htm` | http://geocities.com/kioshii/Enhanced_Archives.htm | 20090809182844 | 1399 |
| kioshii | `pages\kioshii\nsda_kioshii_enhanced_comcentre.htm` | http://geocities.com/kioshii/Enhanced_ComCentre.htm | 20090809182844 | 1413 |
| kioshii | `pages\kioshii\nsda_kioshii_enhanced_credits.htm` | http://geocities.com/kioshii/Enhanced_Credits.htm | 20090809182844 | 1415 |
| kioshii | `pages\kioshii\nsda_kioshii_enhanced_feedback.htm` | http://geocities.com/kioshii/Enhanced_Feedback.htm | 20090809182844 | 1273 |
| kioshii | `pages\kioshii\nsda_kioshii_enhanced_guestbook.htm` | http://geocities.com/kioshii/Enhanced_Guestbook.htm | 20090809182844 | 1401 |
| kioshii | `pages\kioshii\nsda_kioshii_enhanced_mechbay.htm` | http://geocities.com/kioshii/Enhanced_MechBay.htm | 20090809182844 | 1398 |
| kioshii | `pages\kioshii\nsda_kioshii_enhanced_warriors.htm` | http://geocities.com/kioshii/Enhanced_Warriors.htm | 20090809182844 | 1407 |
| kioshii | `pages\kioshii\nsda_kioshii_enhanced_warroom.htm` | http://geocities.com/kioshii/Enhanced_WarRoom.htm | 20090809182844 | 1398 |
| kioshii | `pages\kioshii\nsda_kioshii_great_hall.htm` | http://geocities.com/kioshii/Great_Hall.htm | 20090809182844 | 8872 |
| kioshii | `pages\kioshii\nsda_kioshii_index.html` | http://geocities.com/kioshii/index.html | 20090809182844 | 7864 |
| kioshii | `pages\kioshii\nsda_kioshii_jasons.htm` | http://geocities.com/kioshii/jasons.htm | 20090809182844 | 13317 |
| kioshii | `pages\kioshii\nsda_kioshii_kioshi.htm` | http://geocities.com/kioshii/Kioshi.htm | 20090809182844 | 9211 |
| kioshii | `pages\kioshii\nsda_kioshii_main.htm` | http://www.geocities.com:80/kioshii/Main.htm | 20010807101955 | 10905 |
| kioshii | `pages\kioshii\nsda_kioshii_mechbay.htm` | http://geocities.com/kioshii/MechBay.htm | 20090809182844 | 7075 |
| kioshii | `pages\kioshii\nsda_kioshii_mechmaker.htm` | http://geocities.com/kioshii/Mechmaker.htm | 20090809182844 | 11774 |
| kioshii | `pages\kioshii\nsda_kioshii_menu.htm` | http://geocities.com/kioshii/Menu.htm | 20090809182844 | 4871 |
| kioshii | `pages\kioshii\nsda_kioshii_warriors.htm` | http://geocities.com/kioshii/Warriors.htm | 20090809182844 | 12980 |
| kioshii | `pages\kioshii\nsda_kioshii_warroom.htm` | http://geocities.com/kioshii/WarRoom.htm | 20090809182844 | 11921 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025` | http://www.geocities.com:80/tokyo/flats/3025/ | 20010515221412 | 9651 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_archives.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Archives.htm | 19990128134713 | 15375 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_comcentre.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/ComCentre.htm | 19990128163104 | 16726 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_enhanced.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Enhanced.htm | 19990128174223 | 1427 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_enhanced_archives.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Enhanced_Archives.htm | 19990128185754 | 2182 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_enhanced_comcentre.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Enhanced_ComCentre.htm | 20000412074903 | 1667 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_enhanced_credits.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Enhanced_Credits.htm | 20000412101519 | 1669 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_enhanced_feedback.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Enhanced_Feedback.htm | 20000412123840 | 1528 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_enhanced_guestbook.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Enhanced_Guestbook.htm | 20000412150111 | 1655 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_enhanced_mechbay.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Enhanced_MechBay.htm | 20000412172357 | 1652 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_enhanced_warriors.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Enhanced_Warriors.htm | 20000412213537 | 1924 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_enhanced_warroom.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Enhanced_WarRoom.htm | 20000412194659 | 1652 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_great_hall.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Great_Hall.htm | 20000202073749 | 9052 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_index.html` | http://www.geocities.com:80/Tokyo/Flats/3025/index.html | 20000525184247 | 9761 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_jasons.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/jasons.htm | 20000606015227 | 12786 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_kioshi.htm` | http://www.geocities.com:80/tokyo/flats/3025/Kioshi.htm | 20010604183821 | 8770 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_main.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Main.htm | 20000127075938 | 10617 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_mechbay.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/MechBay.htm | 19990128223331 | 7294 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_mechmaker.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Mechmaker.htm | 20001014062546 | 11362 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_menu.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Menu.htm | 20000605003856 | 4545 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_warriors.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/Warriors.htm | 20000118140108 | 12264 |
| kioshii | `pages\kioshii\nsda_tokyo_flats_3025_warroom.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/WarRoom.htm | 19990128234121 | 10376 |
| kioshii | `pages\kioshii\p3.html` | http://geocities.com/Tokyo/Flats/3025/koichi/index.html | 20090805082258 | 6162 |
| kioshii | `pages\kioshii\q2_` | http://geocities.com/Tokyo/Flats/3025/koichi/ | 20090821200400 | 6162 |
| kioshii | `pages\kioshii\q2_actuators.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/actuators.htm | 20010427203434 | 8667 |
| kioshii | `pages\kioshii\q2_armour.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/armour.htm | 20020318155713 | 10264 |
| kioshii | `pages\kioshii\q2_critical.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/critical.htm | 20020318160248 | 8271 |
| kioshii | `pages\kioshii\q2_damage.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/damage.htm | 20010427225233 | 13640 |
| kioshii | `pages\kioshii\q2_dropship.html` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/dropship.html | 20010427225859 | 33259 |
| kioshii | `pages\kioshii\q2_endo.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/endo.htm | 20010526111157 | 10130 |
| kioshii | `pages\kioshii\q2_ferro.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/ferro.htm | 20010526111719 | 9092 |
| kioshii | `pages\kioshii\q2_hatchet.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/hatchet.htm | 20010526111805 | 11897 |
| kioshii | `pages\kioshii\q2_heatsink.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/heatsink.htm | 20020319150726 | 8809 |
| kioshii | `pages\kioshii\q2_house.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/house.htm | 20010405200629 | 10015 |
| kioshii | `pages\kioshii\q2_level_iii.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/Level_III.htm | 20010427020541 | 108955 |
| kioshii | `pages\kioshii\q2_mechbay.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/MechBay.htm | 20010405194112 | 18621 |
| kioshii | `pages\kioshii\q2_mechmaker.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/Mechmaker.htm | 20010415184111 | 12537 |
| kioshii | `pages\kioshii\q2_mechs__com-ac.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/com-ac.htm | 20010415185602 | 21435 |
| kioshii | `pages\kioshii\q2_mechs__cplt-c1.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/cplt-c1.htm | 20000128011018 | 17974 |
| kioshii | `pages\kioshii\q2_mechs__doka-1.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/doka-1.htm | 20010415190438 | 18451 |
| kioshii | `pages\kioshii\q2_mechs__eta-1.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/eta-1.htm | 20010415192841 | 19312 |
| kioshii | `pages\kioshii\q2_mechs__gumo-m.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/gumo-m.htm | 20010415192514 | 20144 |
| kioshii | `pages\kioshii\q2_mechs__han-q.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/han-q.htm | 20000128221014 | 27077 |
| kioshii | `pages\kioshii\q2_mechs__herc-2.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/herc-2.htm | 20000129010144 | 18300 |
| kioshii | `pages\kioshii\q2_mechs__kowai.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/kowai.htm | 20010415195358 | 20719 |
| kioshii | `pages\kioshii\q2_mechs__monolith.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/monolith.htm | 20010415194539 | 19272 |
| kioshii | `pages\kioshii\q2_mechs__mzg-1.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/mzg-1.htm | 20010415205035 | 17117 |
| kioshii | `pages\kioshii\q2_mechs__nda-2k.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/nda-2k.htm | 20000129035226 | 20429 |
| kioshii | `pages\kioshii\q2_mechs__nin-kx1.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/nin-kx1.htm | 20000129064208 | 22384 |
| kioshii | `pages\kioshii\q2_mechs__sentry1.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/sentry1.htm | 20000129093200 | 22070 |
| kioshii | `pages\kioshii\q2_mechs__striker2.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/striker2.htm | 20000129122126 | 18626 |
| kioshii | `pages\kioshii\q2_mechs__striker3.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/striker3.htm | 20000129150844 | 18776 |
| kioshii | `pages\kioshii\q2_mechs__striker4.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/striker4.htm | 20000129175706 | 18833 |
| kioshii | `pages\kioshii\q2_mechs__udm-1a.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/udm-1a.htm | 20010415205310 | 21355 |
| kioshii | `pages\kioshii\q2_mechs__udm-2a.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/udm-2a.htm | 20010415205615 | 18838 |
| kioshii | `pages\kioshii\q2_mechs__udm-6a.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/udm-6a.htm | 20010415212620 | 19982 |
| kioshii | `pages\kioshii\q2_mechs__udm-6h.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/udm-6h.htm | 20010415212311 | 19746 |
| kioshii | `pages\kioshii\q2_mechs__udm-6s.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/udm-6s.htm | 20010415213333 | 18878 |
| kioshii | `pages\kioshii\q2_mechs__udm-9a.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/udm-9a.htm | 20000129204547 | 19018 |
| kioshii | `pages\kioshii\q2_mechs__udm-9g.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/udm-9g.htm | 20000708025207 | 20451 |
| kioshii | `pages\kioshii\q2_mechs__udm-9m.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/udm-9m.htm | 20010415214155 | 19786 |
| kioshii | `pages\kioshii\q2_mechs__water_spider.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/mechs/water_spider.htm | 20030521030758 | 16617 |
| kioshii | `pages\kioshii\q2_mechwyrks.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/MechWyrks.htm | 20000420065739 | 19912 |
| kioshii | `pages\kioshii\q2_miscrules.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/miscrules.htm | 20020319183143 | 21606 |
| kioshii | `pages\kioshii\q2_mpbt_weapons.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/MPBT_Weapons.htm | 20010427020901 | 7234 |
| kioshii | `pages\kioshii\q2_novelreview.html` | http://www.geocities.com:80/tokyo/flats/3025/koichi/novelreview.html | 20010528110334 | 6721 |
| kioshii | `pages\kioshii\q2_nsda.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/NSDA.htm | 20010415184632 | 11042 |
| kioshii | `pages\kioshii\q2_omni.html` | http://geocities.com/Tokyo/Flats/3025/koichi/omni.html | 20090805082304 | 7946 |
| kioshii | `pages\kioshii\q2_other.html` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/other.html | 20010411190129 | 12886 |
| kioshii | `pages\kioshii\q2_physical.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/physical.htm | 20030629051713 | 10682 |
| kioshii | `pages\kioshii\q2_protomek.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/ProtoMek.htm | 20010427202847 | 9659 |
| kioshii | `pages\kioshii\q2_quads.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/quads.htm | 20030521185821 | 13774 |
| kioshii | `pages\kioshii\q2_rs__derailerrs.html` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/rs/derailerrs.html | 20010426191223 | 61847 |
| kioshii | `pages\kioshii\q2_rs__kazanars.html` | http://geocities.com/Tokyo/Flats/3025/koichi/rs/kazanars.html | 20090805082305 | 62132 |
| kioshii | `pages\kioshii\q2_rs__kazanbrs.html` | http://geocities.com/Tokyo/Flats/3025/koichi/rs/kazanbrs.html | 20090805082305 | 61900 |
| kioshii | `pages\kioshii\q2_rs__kazancrs.html` | http://geocities.com/Tokyo/Flats/3025/koichi/rs/kazancrs.html | 20090805082305 | 62162 |
| kioshii | `pages\kioshii\q2_rs__kazanprs.html` | http://geocities.com/Tokyo/Flats/3025/koichi/rs/kazanprs.html | 20090805082305 | 61983 |
| kioshii | `pages\kioshii\q2_rs__kazanrs.html` | http://geocities.com/Tokyo/Flats/3025/koichi/rs/kazanrs.html | 20090805082306 | 61104 |
| kioshii | `pages\kioshii\q2_rs__kowairs.html` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/rs/kowairs.html | 20010426225608 | 61580 |
| kioshii | `pages\kioshii\q2_rs__monolithrs.html` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/rs/monolithrs.html | 20010426230347 | 62282 |
| kioshii | `pages\kioshii\q2_rs__nda-2krs.html` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/rs/NDA-2Krs.html | 20010427105635 | 60813 |
| kioshii | `pages\kioshii\q2_rs__nin-kx1rs.html` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/rs/NIN-KX1rs.html | 20010427110212 | 60658 |
| kioshii | `pages\kioshii\q2_rs__record.html` | http://geocities.com/Tokyo/Flats/3025/koichi/rs/record.html | 20090805082306 | 60084 |
| kioshii | `pages\kioshii\q2_rs__recordns.html` | http://geocities.com/Tokyo/Flats/3025/koichi/rs/recordns.html | 20090805082306 | 58826 |
| kioshii | `pages\kioshii\q2_rs__rsreadme.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/rs/rsreadme.htm | 20000607150557 | 10585 |
| kioshii | `pages\kioshii\q2_rs__sentry1rs.html` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/rs/Sentry1rs.html | 20030708071708 | 60520 |
| kioshii | `pages\kioshii\q2_rs__striker2rs.html` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/rs/Striker2rs.html | 20010427134743 | 60290 |
| kioshii | `pages\kioshii\q2_rs__striker3rs.html` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/rs/Striker3rs.html | 20010427134147 | 60640 |
| kioshii | `pages\kioshii\q2_rs__striker4rs.html` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/rs/Striker4rs.html | 20010427132130 | 60429 |
| kioshii | `pages\kioshii\q2_scenario.htm` | http://www.geocities.com:80/tokyo/flats/3025/koichi/scenario.htm | 20010502160523 | 21987 |
| kioshii | `pages\kioshii\q2_scene2.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/scene2.htm | 20010412184807 | 14824 |
| kioshii | `pages\kioshii\q2_supply2.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/supply2.htm | 20010330200202 | 40963 |
| kioshii | `pages\kioshii\q2_unknown.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/unknown.htm | 20010411101410 | 10969 |
| kioshii | `pages\kioshii\q2_unknown2.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/unknown2.htm | 20010412185516 | 7868 |
| kioshii | `pages\kioshii\q2_vehimech.html` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/vehimech.html | 20020321011144 | 38094 |
| kioshii | `pages\kioshii\q2_weapons.htm` | http://www.geocities.com:80/Tokyo/Flats/3025/koichi/weapons.htm | 20010529110156 | 22882 |
| lordjim13 | `pages\lordjim13\lj_battletech.html` | http://geocities.com/lordjim13/battletech.html | 20090810060517 | 9321 |
| lordjim13 | `pages\lordjim13\lj_index.html` | http://www.geocities.com/lordjim13/index.html | 20090810060517 | 5815 |
| lordjim13 | `pages\lordjim13\lj_islist.html` | http://www.geocities.com/lordjim13/islist.html | 20090810060517 | 12239 |
| lordjim13 | `pages\lordjim13\lj_mk1omni2.html` | http://www.geocities.com/lordjim13/mk1omni2.html | 20090810060517 | 11544 |
| lordjim13 | `pages\lordjim13\lj_mk1omnis.html` | http://www.geocities.com/lordjim13/mk1omnis.html | 20090810060517 | 9934 |
| lordjim13 | `pages\lordjim13\lj_mk1tro.html` | http://www.geocities.com/lordjim13/mk1tro.html | 20090810060517 | 12546 |
| lordjim13 | `pages\lordjim13\lj_reviews.html` | http://www.geocities.com/lordjim13/reviews.html | 20090810060517 | 9967 |
| lordjim13 | `pages\lordjim13\p4.html` | http://www.geocities.com/lordjim13/btlinks.html | 20090810060517 | 6995 |
| tgsofgc | `pages\tgsofgc\p2.html` | http://geocities.com/tgsofgc/custommechs.html | 20090829101018 | 5224 |
| tgsofgc | `pages\tgsofgc\tg_3025customlights.html` | http://geocities.com/tgsofgc/3025customlights.html | 20090829113324 | 16882 |
| tgsofgc | `pages\tgsofgc\tg_30mivgames.html` | http://geocities.com/tgsofgc/30mivgames.html | 20090830064831 | 21440 |
| tgsofgc | `pages\tgsofgc\tg_30mivgamesp2.html` | http://geocities.com/tgsofgc/30mivgamesp2.html | 20090830064831 | 21924 |
| tgsofgc | `pages\tgsofgc\tg_BoT_Comstar.txt` | http://geocities.com/tgsofgc/BoT_Comstar.txt | 20090829112732 | 2606 |
| tgsofgc | `pages\tgsofgc\tg_Ce_changes.htm` | http://geocities.com/tgsofgc/Ce_changes.htm | 20090829112743 | 4762 |
| tgsofgc | `pages\tgsofgc\tg_aimechs.html` | http://geocities.com/tgsofgc/aimechs.html | 20090829113443 | 8114 |
| tgsofgc | `pages\tgsofgc\tg_arsenal.txt` | http://geocities.com/tgsofgc/arsenal.txt | 20090829214107 | 51407 |
| tgsofgc | `pages\tgsofgc\tg_battleofolympus.html` | http://geocities.com/tgsofgc/battleofolympus.html | 20090829113515 | 4550 |
| tgsofgc | `pages\tgsofgc\tg_battletech.html` | http://geocities.com/tgsofgc/battletech.html | 20090829101017 | 25909 |
| tgsofgc | `pages\tgsofgc\tg_battletechccg.html` | http://geocities.com/tgsofgc/battletechccg.html | 20090829113516 | 14361 |
| tgsofgc | `pages\tgsofgc\tg_bccgboxpowers.html` | http://geocities.com/tgsofgc/bccgboxpowers.html | 20090830064831 | 17772 |
| tgsofgc | `pages\tgsofgc\tg_bccgmyproject.html` | http://geocities.com/tgsofgc/bccgmyproject.html | 20090830212101 | 9469 |
| tgsofgc | `pages\tgsofgc\tg_bs_lore1.txt` | http://geocities.com/tgsofgc/bs_lore1.txt | 20090829112733 | 12830 |
| tgsofgc | `pages\tgsofgc\tg_btfanfic.html` | http://geocities.com/tgsofgc/btfanfic.html | 20090829113324 | 4945 |
| tgsofgc | `pages\tgsofgc\tg_commanders_edition.txt` | http://geocities.com/tgsofgc/commanders_edition.txt | 20090829113516 | 128985 |
| tgsofgc | `pages\tgsofgc\tg_commandoai.html` | http://geocities.com/tgsofgc/commandoai.html | 20090830212101 | 6099 |
| tgsofgc | `pages\tgsofgc\tg_counterstrike.txt` | http://geocities.com/tgsofgc/counterstrike.txt | 20090829101018 | 31795 |
| tgsofgc | `pages\tgsofgc\tg_crusade.txt` | http://geocities.com/tgsofgc/crusade.txt | 20090829113324 | 57296 |
| tgsofgc | `pages\tgsofgc\tg_dogs.html` | http://geocities.com/tgsofgc/dogs.html | 20090829101018 | 8537 |
| tgsofgc | `pages\tgsofgc\tg_fasapressrelease.html` | http://geocities.com/tgsofgc/fasapressrelease.html | 20090829112744 | 3636 |
| tgsofgc | `pages\tgsofgc\tg_firestarterai.html` | http://geocities.com/tgsofgc/firestarterai.html | 20090829214107 | 5529 |
| tgsofgc | `pages\tgsofgc\tg_fosterpmech.html` | http://geocities.com/tgsofgc/fosterpmech.html | 20090829112733 | 6377 |
| tgsofgc | `pages\tgsofgc\tg_fwlmdef_marik.txt` | http://geocities.com/tgsofgc/fwlmdef_marik.txt | 20090829112733 | 2125 |
| tgsofgc | `pages\tgsofgc\tg_guerillawar.html` | http://geocities.com/tgsofgc/guerillawar.html | 20090829214107 | 5911 |
| tgsofgc | `pages\tgsofgc\tg_hermes2ai.html` | http://geocities.com/tgsofgc/hermes2ai.html | 20090829214107 | 5472 |
| tgsofgc | `pages\tgsofgc\tg_hermesai.html` | http://geocities.com/tgsofgc/hermesai.html | 20090829112733 | 4857 |
| tgsofgc | `pages\tgsofgc\tg_hiringpersonel.html` | http://geocities.com/tgsofgc/hiringpersonel.html | 20090829214107 | 10396 |
| tgsofgc | `pages\tgsofgc\tg_hussarai.html` | http://geocities.com/tgsofgc/hussarai.html | 20090830064831 | 5848 |
| tgsofgc | `pages\tgsofgc\tg_index.html` | http://geocities.com/tgsofgc/index.html | 20090830212101 | 13952 |
| tgsofgc | `pages\tgsofgc\tg_invforc_wolf.txt` | http://geocities.com/tgsofgc/invforc_wolf.txt | 20090829113444 | 2501 |
| tgsofgc | `pages\tgsofgc\tg_javelinai.html` | http://geocities.com/tgsofgc/javelinai.html | 20090829113516 | 5525 |
| tgsofgc | `pages\tgsofgc\tg_lhurrah_jag.txt` | http://geocities.com/tgsofgc/lhurrah_jag.txt | 20090829113516 | 2743 |
| tgsofgc | `pages\tgsofgc\tg_locustai.html` | http://geocities.com/tgsofgc/locustai.html | 20090829214108 | 5392 |
| tgsofgc | `pages\tgsofgc\tg_mechwarrior.txt` | http://geocities.com/tgsofgc/mechwarrior.txt | 20090829113325 | 51428 |
| tgsofgc | `pages\tgsofgc\tg_mercenaries.txt` | http://geocities.com/tgsofgc/mercenaries.txt | 20090829112744 | 44593 |
| tgsofgc | `pages\tgsofgc\tg_mercenaryrules.html` | http://geocities.com/tgsofgc/mercenaryrules.html | 20090830064832 | 6214 |
| tgsofgc | `pages\tgsofgc\tg_miscom_jag.txt` | http://geocities.com/tgsofgc/miscom_jag.txt | 20090830064832 | 2574 |
| tgsofgc | `pages\tgsofgc\tg_newprotomechs.html` | http://geocities.com/tgsofgc/newprotomechs.html | 20090829082732 | 7245 |
| tgsofgc | `pages\tgsofgc\tg_rom_liao.txt` | http://geocities.com/tgsofgc/rom_liao.txt | 20090829113516 | 2693 |
| tgsofgc | `pages\tgsofgc\tg_secwind_kur.txt` | http://geocities.com/tgsofgc/secwind_kur.txt | 20090829101019 | 2370 |
| tgsofgc | `pages\tgsofgc\tg_spiderai.html` | http://geocities.com/tgsofgc/spiderai.html | 20090829113444 | 5519 |
| tgsofgc | `pages\tgsofgc\tg_supportpoints.html` | http://geocities.com/tgsofgc/supportpoints.html | 20090829214108 | 6658 |
| tgsofgc | `pages\tgsofgc\tg_unlimited.txt` | http://geocities.com/tgsofgc/unlimited.txt | 20090829112744 | 90441 |
| tgsofgc | `pages\tgsofgc\tg_urbanmechai.html` | http://geocities.com/tgsofgc/urbanmechai.html | 20090829113325 | 5911 |
| tgsofgc | `pages\tgsofgc\tg_valkyrieai.html` | http://geocities.com/tgsofgc/valkyrieai.html | 20090829112744 | 5693 |
| tgsofgc | `pages\tgsofgc\tg_vaporrpmech.html` | http://geocities.com/tgsofgc/vaporrpmech.html | 20090829214108 | 5402 |
| tgsofgc | `pages\tgsofgc\tg_waspai.html` | http://geocities.com/tgsofgc/waspai.html | 20090830064832 | 5244 |
| timesquare_7105 | `pages\timesquare_7105\p9.html` | http://geocities.com/TimesSquare/Hangar/7105/battletech.html | 20090805053047 | 3259 |
| timesquare_7105 | `pages\timesquare_7105\ts_battletech.html` | http://geocities.com/TimesSquare/Hangar/7105/battletech.html | 20090805053047 | 3259 |
| timesquare_7105 | `pages\timesquare_7105\ts_tinatech.html` | http://geocities.com/TimesSquare/Hangar/7105/btech/tinatech.html | 20090805053048 | 4249 |

## Appendix B: how to trace the data

- Translation sources keep original text beside English in `translations.md`.
- Image sources: `images/IMAGE_SOURCES.md` (one row per saved file, with original URL and capture).
- Page sources: Appendix A above and `data/manifest_pages.csv`.
- Raw pages and extracted text keep capture headers so every fact can be traced back to a Wayback URL.


## Appendix C: complete Mordel check table (all 160 unit records)

Matching notes: "On Mordel (name match only)" rows have no model/stats on the source page, so identity with the Mordel record is unconfirmed. Rows marked **TYPE MISMATCH** are the type conflicts. Full notes, Mordel IDs and URLs are in `data/mordel-check.csv`.

| Unit | Model | Claimed type | Tons | Recovered content | Mordel result | Mordel match | Type check and notes |
|---|---|---|---|---|---|---|---|

**Krystopher Destraa / bofh_tk — 22 unit records**

| Unit | Model | Claimed type | Tons | Recovered content | Mordel result | Mordel match | Type check and notes |
|---|---|---|---|---|---|---|---|
| Atlas | AS5-D | BattleMech | 100 | 100 tons; Inner Sphere / 3058; Biped BattleMech; armament: 4 Defiance B3M Medium Lasers 2 Defiance B-1A Small Lasers 1 Poland Main Model A Gauss Rifle 1 CherrySeed Guardian ECM ... | Not on Mordel | — | No Mordel record; page claims BattleMech — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Base chassis 'Atlas' is on Mordel: Atlas AS7-D (BattleMech, canon) |
| Atlas II | AS7-O | BattleMech (OmniMech) | 100 | 100 tons; Inner Sphere / 3067; Biped OmniMech; armament: None; BV 1,123 | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — Base OmniMech configuration; Alt configs on page. TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Model code used on Mordel by: Atlas IV AS7-O [BattleMech, non-canon] Base chassis 'Atlas II' is on Mordel: Atlas II AS7-D-H (BattleMech, canon) |
| Centurion | CN10-D | BattleMech | 50 | 50 tons; Inner Sphere / 3050; Biped BattleMech; armament: 1 Johnston High Speed ER PPC 4 Photech 806c Medium Lasers 1 Luxor 3R LRM 10; BV 1,315 | On Mordel - canon | Centurion CN10-D (BattleMech, canon) | Type OK (BattleMech) — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Mordel tons 55 vs page 50 Mordel year 3121 vs page tech/era Inner Sphere / 3050 |
| Centurion | CN9-P | BattleMech | 50 | 50 tons; Inner Sphere / 3025; Biped BattleMech; armament: 1 Johnston Parti-Cannon PPC 4 Photech 806c Medium Lasers 1 Luxor 3R LRM 10; BV 830 | Not on Mordel | — | No Mordel record; page claims BattleMech — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Base chassis 'Centurion' is on Mordel: Centurion CN9-A (BattleMech, canon) |
| Conqueror | CNQ-1R | BattleMech | 100 | 100 tons; Inner Sphere / 3025; Biped BattleMech; armament: 2 Donal PPCs 5 Defiance B3M Medium Lasers 2 TharHes Maxi SRM 6s 1 Defiance B-1A Small Laser; BV 1,563 | Not on Mordel | — | No Mordel record; page claims BattleMech — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Base chassis 'Conqueror' is on Mordel: Conqueror CNQ-IS1 (BattleMech, non-canon) |
| Conqueror | CNQ-3R | BattleMech | 100 | 100 tons; Inner Sphere / 3050; Biped BattleMech; armament: 2 Defiance 1001 ER PPCs 5 Defiance P5M Medium Pulse Lasers 6 Coventry T4H Streak SRM 2s 1 Defiance B3M Medium Laser 1 ... | Not on Mordel | — | No Mordel record; page claims BattleMech — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Base chassis 'Conqueror' is on Mordel: Conqueror CNQ-IS1 (BattleMech, non-canon) |
| Dasher IS | — | BattleMech (OmniMech) | 20 | 20 tons; Inner Sphere / 3060; Biped OmniMech; armament: None; BV 186 | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — Base OmniMech configuration; Alt configs on page. TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. |
| Fire Falcon IS | — | BattleMech (OmniMech) | 25 | 25 tons; Inner Sphere / 3062; Biped OmniMech; armament: None; BV 304 | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — Base OmniMech configuration; Alt configs on page. TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. |
| Howling Death | — | BattleMech (OmniMech) | 95 | 95 tons; Clan / 3060; Biped OmniMech; armament: None; BV 924 | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — Base OmniMech configuration; Alt configs on page. TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. |
| Jade Falcon | — | BattleMech (OmniMech) | 60 | 60 tons; Clan / 3062; Biped OmniMech; armament: None; BV 647 | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — Base OmniMech configuration; Alt configs on page. TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. |
| Legionnaire | LGN-2D | BattleMech | 50 | 50 tons; Inner Sphere / 3132; Biped BattleMech; armament: 1 Mydron Model RC Rotary AC/5; BV 1,184 | On Mordel - canon | Legionnaire LGN-2D (BattleMech, canon) | Type OK (BattleMech) — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Mordel year 3073 vs page tech/era Inner Sphere / 3132 |
| Orion | ON1-S | BattleMech | 75 | 75 tons; Inner Sphere / 3067; Biped BattleMech; armament: 2 Diverse Optics ER Medium Lasers 1 Zeus LRM 15 1 Defiance Hammerfist Heavy Gauss Rifle 1 Irian Weapons Works Class 4 S... | On Mordel - non-canon | Orion ON1-S (BattleMech, non-canon) | Type OK (BattleMech) — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Mordel year 3049 vs page tech/era Inner Sphere / 3067 |
| Ri-Star | — | BattleMech | 80 | 80 tons; Clan / 3065; Biped BattleMech; armament: 3 Series 22a Heavy Medium Lasers 3 Type 9 Ultra AC/10s; BV 1,859 | On Mordel (name match only) - non-canon (identity unconfirmed) | Ristar (BattleMech, non-canon) | Type OK (BattleMech); also: RIstar (IS) [BattleMech, non-canon] — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Name-only match: Koichi catalogue has no model/stats, so identity with this record is not confirmed. Mordel tons 85 vs page 80 Mordel year 2895 vs page tech/era Clan / 3065 |
| Shredder | SHR-1DR | BattleMech | 80 | 80 tons; Inner Sphere / 3058; Biped BattleMech; armament: 2 Imperator Code Red LB 10-X ACs 3 Harmon Starclass Medium Lasers 1 Delta Dart LRM 5; BV 1,462 | Not on Mordel | — | No Mordel record; page claims BattleMech — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Base chassis 'Shredder' is on Mordel: Phoenix Hawk (Shredder) PXH-3Mq (BattleMech, non-canon) |
| Spotter | SPT-1D | BattleMech | 35 | 35 tons; Inner Sphere / 3058; Biped BattleMech; armament: 2 Argra 3L Medium Lasers 1 Diplan Beagle Active Probe 1 Victory Nickel Alloy ER Large Laser; BV 959 | Not on Mordel | — | No Mordel record; page claims BattleMech — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Base chassis 'Spotter' is on Mordel: Quenn (Spotter) DII-QUN-O BC-B (BattleMech, non-canon) |
| Street Sweeper | SS-1D | BattleMech | 30 | 30 tons; Inner Sphere / 3132; Biped BattleMech; armament: 1 Mydron Model C Light AC/5 1 Zippo Vehicular Flamer (Vehicle) 4 20mm Gatling Gun Machine Guns; BV 322 | Not on Mordel | — | No Mordel record; page claims BattleMech — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. |
| Street Sweeper | SS-1M | BattleMech | 30 | 30 tons; Inner Sphere / 3132; Biped BattleMech; armament: 2 Zippo Vehicular Flamer (Vehicle)s 4 20mm Gatling Gun Machine Guns 1 SureShot Mk VI SRM 6; BV 277 | Not on Mordel | — | No Mordel record; page claims BattleMech — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. |
| Suppressor | SPR-1 | BattleMech | 55 | 55 tons; Inner Sphere / 3058; Biped BattleMech; armament: 1 Lord's Light PPC 2 Sperry Browning Machine Guns 4 Diverse Optics Type 18 Medium Lasers 1 Beagle Active Probe 1 Holly ... | On Mordel - non-canon | Suppressor SPR-1 (Combat Vehicle, non-canon) | TYPE MISMATCH: Mordel lists Combat Vehicle; page claims BattleMech — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Mordel tons 20 vs page 55 Mordel year 3049 vs page tech/era Inner Sphere / 3058 |
| Suppressor | SPR-1R | BattleMech | 55 | 55 tons; Inner Sphere / 3058; Biped BattleMech; armament: 1 Lord's Light PPC 6 Diverse Optics Type 18 Medium Lasers 1 Guardian ECM; BV 1,483 | On Mordel - non-canon | Suppressor SPR-1-R (BattleMech, non-canon) | Type OK (BattleMech) — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Mordel tons 25 vs page 55 Mordel year 2862 vs page tech/era Inner Sphere / 3058 |
| Thor IS | — | BattleMech (OmniMech) | 70 | 70 tons; Inner Sphere / 3062; Biped OmniMech; armament: None; BV 674 | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — Base OmniMech configuration; Alt configs on page. TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. |
| Wolverine IIC | — | BattleMech | 55 | 55 tons; Clan / 3055; Biped BattleMech; armament: 1 ER Large Laser 2 ER Medium Lasers 1 ER Small Laser 2 SRM 6s; BV 1,920 | On Mordel (name match only) - non-canon (identity unconfirmed) | Wolverine II C WVR-7H (BattleMech, non-canon) | Type OK (BattleMech); also: Hellhound (Wolverine IIC) WLV-J-1 [BattleMech, non-canon]; Wolverine IIC (XD) WVR-2C [BattleMech, non-canon]; Honey Badger (Wolverine IIC) [BattleMech, non-canon] (+2 more) — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Name-only match: Koichi catalogue has no mode... |
| Zeus | ZEU-9H | BattleMech | 80 | 80 tons; Inner Sphere / 3067; Biped BattleMech; armament: 1 Coventry Star Fire LRM 15 1 Defiance Disintegrator LB 10-X AC 1 Defiance 1001 ER PPC 1 Defiance B3M Medium Laser 1 Ra... | Not on Mordel | — | No Mordel record; page claims BattleMech — TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page. Base chassis 'Zeus' is on Mordel: Zeus ZEU-6S (BattleMech, canon) |

**The Great Slayer of Gelatinous Cubes / tgsofgc — 45 unit records**

| Unit | Model | Claimed type | Tons | Recovered content | Mordel result | Mordel match | Type check and notes |
|---|---|---|---|---|---|---|---|
| Commando | COM-2DA | BattleMech | 25 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Commando' is on Mordel: Commando COM-2D (BattleMech, canon) |
| Commando | COM-2FA | BattleMech | 25 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Commando' is on Mordel: Commando COM-2D (BattleMech, canon) |
| Commando | COM-2Z | BattleMech | 25 | Anti-infantry variant of Commando; Replaces SRM-6 with second medium laser, +1 heat sink and 3 small-calibre autocannon infantry rifles in left arm. | Not on Mordel | — | No Mordel record; page claims BattleMech — Detail page with fluff and change list recovered; Drawing Board .zip not archived Base chassis 'Commando' is on Mordel: Commando COM-2D (BattleMech, canon) |
| Falcon | FLC-4N | BattleMech | 30 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | On Mordel - canon | Falcon FLC-4N (BattleMech, canon) | Type OK (BattleMech) — Listing only; 3025CustomLights.zip not archived Mordel year 2582 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Firefly | FFL-4A | BattleMech | 30 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | On Mordel - canon | Firefly FFL-4A (BattleMech, canon) | Type OK (BattleMech) — Listing only; 3025CustomLights.zip not archived Mordel year 2801 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Firestarter | FS9-B | BattleMech | 35 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | On Mordel - canon | Firestarter FS9-B (BattleMech, canon) | Type OK (BattleMech) — Listing only; 3025CustomLights.zip not archived Mordel year 3070 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Firestarter | FS9-H2 | BattleMech | 35 | Anti-infantry variant of Firestarter; Removes both medium lasers; adds flamers in right and left arms. | Not on Mordel | — | No Mordel record; page claims BattleMech — Detail page with fluff and change list recovered; Drawing Board .zip not archived Base chassis 'Firestarter' is on Mordel: Firestarter FS9-H (BattleMech, canon) |
| Foster | — | ProtoMech | 8 | Walk 4, Run 6, Jump 4; ATM-3 main gun, 1 ton ammo (20 shots); 43 armour; safer motor-signal EI analogue | Not on Mordel | — | No Mordel record; page claims ProtoMech — Detail page with lore and stats; BV not given |
| Hermes | HER-1A | BattleMech | 30 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | On Mordel - canon | Hermes HER-1A (BattleMech, canon) | Type OK (BattleMech) — Listing only; 3025CustomLights.zip not archived Mordel year 2856 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Hermes | HER-1F | BattleMech | 30 | Anti-infantry variant of Hermes; Replaces HER-1A left-arm medium laser with a flamer. | Not on Mordel | — | No Mordel record; page claims BattleMech — Detail page with fluff and change list recovered; Drawing Board .zip not archived Base chassis 'Hermes' is on Mordel: Hermes HER-1A (BattleMech, canon) |
| Hermes II | HER-2X | BattleMech | 40 | Anti-infantry variant of Hermes II; Medium laser and 3 machine guns (RA) -> PPC (RT); AC/5 and ammo removed; MG ammo added. | On Mordel - non-canon | Hermes II HER-2X (BattleMech, non-canon) | Type OK (BattleMech) — Detail page with fluff and change list recovered; Drawing Board .zip not archived Mordel year 3049 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Hussar | HSR-300-D | BattleMech | 30 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | On Mordel - canon | Hussar HSR-300-D (BattleMech, canon) | Type OK (BattleMech) — Listing only; 3025CustomLights.zip not archived Mordel year 3035 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Hussar | HSR-300-L | BattleMech | 30 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Hussar' is on Mordel: Hussar HSR-300-D (BattleMech, canon) |
| Hussar | HSR-300-X | BattleMech | 30 | Anti-infantry variant of Hussar; Hussar anti-infantry refit (changes on detail page). | Not on Mordel | — | No Mordel record; page claims BattleMech — Detail page with fluff and change list recovered; Drawing Board .zip not archived Base chassis 'Hussar' is on Mordel: Hussar HSR-300-D (BattleMech, canon) |
| Javelin | JVN-13N | BattleMech | 30 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | On Mordel - non-canon | Javelin JVN-13N (BattleMech, non-canon) | Type OK (BattleMech) — Listing only; 3025CustomLights.zip not archived Mordel year 3250 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Javelin | JVN-6N | BattleMech | 30 | Anti-infantry variant of Javelin; Downgrades both SRM-6 launchers to SRM-4 with more ammunition. | Not on Mordel | — | No Mordel record; page claims BattleMech — Detail page with fluff and change list recovered; Drawing Board .zip not archived Base chassis 'Javelin' is on Mordel: Javelin JVN-10F "Fire Javelin" (BattleMech, canon) |
| Jenner | JR7-D-L1 | BattleMech | 35 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Jenner' is on Mordel: Jenner JR7-D (BattleMech, canon) |
| Jenner | JR7-O | BattleMech | 35 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Model code used on Mordel by: Jenner (Oxide) JR7-O [BattleMech, non-canon] Base chassis 'Jenner' is on Mordel: Jenner JR7-D (BattleMech, canon) |
| Locust | LCT-1A | BattleMech | 20 | Anti-infantry variant of Locust; Locust anti-infantry variant used in the first three Succession Wars. | Not on Mordel | — | No Mordel record; page claims BattleMech — Detail page with fluff and change list recovered; Drawing Board .zip not archived Base chassis 'Locust' is on Mordel: Locust LCT-1E (BattleMech, canon) |
| Locust | LCT-1F | BattleMech | 20 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | On Mordel - non-canon | Locust LCT-1F (BattleMech, non-canon) | Type OK (BattleMech); also: Locust LCT-1F [BattleMech, non-canon]; Locust LCT-1F [BattleMech, non-canon] — Listing only; 3025CustomLights.zip not archived Mordel year 2600 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Mercury | MCY-98 | BattleMech | 20 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | On Mordel - canon | Mercury MCY-98 (BattleMech, canon) | Type OK (BattleMech) — Listing only; 3025CustomLights.zip not archived Mordel year 2810 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Mirage/Firestarter | FS9-M-2P | BattleMech | 35 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Firestarter' is on Mordel: Firestarter FS9-H (BattleMech, canon) |
| Mongoose | MON-67 | BattleMech | 25 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | On Mordel - canon | Mongoose MON-67 (BattleMech, canon) | Type OK (BattleMech) — Listing only; 3025CustomLights.zip not archived Mordel year 2830 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Mongoose | MON-70S | BattleMech | 25 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Mongoose' is on Mordel: Mongoose MON-67 (BattleMech, canon) |
| Panther | PNT-8A | BattleMech | 35 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Panther' is on Mordel: Panther PNT-9R (BattleMech, canon) |
| Panther | PNT-9A | BattleMech | 35 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Model code used on Mordel by: AxePanther PNT-9A [BattleMech, non-canon] Base chassis 'Panther' is on Mordel: Panther PNT-9R (BattleMech, canon) |
| Panther | PNT-9L | BattleMech | 35 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Panther' is on Mordel: Panther PNT-9R (BattleMech, canon) |
| Panther | PNT-9PZ | BattleMech | 35 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Panther' is on Mordel: Panther PNT-9R (BattleMech, canon) |
| Scale | — | ProtoMech | 9 | Listed as "Scale - 9 tons (Clan Star Adder)" only | Not on Mordel | — | No Mordel record; page claims ProtoMech — Listed only; detail page not archived |
| Spider | SDR-5K-2A | BattleMech | 30 | Anti-infantry variant of Spider; Kurita anti-infantry Spider variant. | Not on Mordel | — | No Mordel record; page claims BattleMech — Detail page with fluff and change list recovered; Drawing Board .zip not archived Base chassis 'Spider' is on Mordel: Spider SDR-5D (BattleMech, canon) |
| Spider | SDR-5SL | BattleMech | 30 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | On Mordel - non-canon | Spider SDR-5SL (BattleMech, non-canon) | Type OK (BattleMech) — Listing only; 3025CustomLights.zip not archived Mordel year 3049 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Stinger | STG-3RZ-S | BattleMech | 20 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Stinger' is on Mordel: Stinger STG-3G (BattleMech, canon) |
| Stinger | STG-3S | BattleMech | 20 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Stinger' is on Mordel: Stinger STG-3G (BattleMech, canon) |
| Stinger | STG-3T | BattleMech | 20 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Stinger' is on Mordel: Stinger STG-3G (BattleMech, canon) |
| Thorn | THE-L-2 | BattleMech | 20 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Thorn' is on Mordel: Thorn THE-S (BattleMech, canon) |
| Thorn | THE-S | BattleMech | 20 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | On Mordel - canon | Thorn THE-S (BattleMech, canon) | Type OK (BattleMech) — Listing only; 3025CustomLights.zip not archived Mordel year 3035 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Urbanmech | UM-R35-10Z | BattleMech | 30 | Anti-infantry variant of Urbanmech; Capellan anti-infantry Urbanmech refit. | Not on Mordel | — | No Mordel record; page claims BattleMech — Detail page with fluff and change list recovered; Drawing Board .zip not archived Base chassis 'Urbanmech' is on Mordel: UrbanMech UM-R60 (BattleMech, canon) |
| Urbanmech | UM-R60L-5 | BattleMech | 30 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Urbanmech' is on Mordel: UrbanMech UM-R60 (BattleMech, canon) |
| Urbanmech | UM-R62L-1 | BattleMech | 30 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Urbanmech' is on Mordel: UrbanMech UM-R60 (BattleMech, canon) |
| Valkyrie | VLK-QA-2 | BattleMech | 30 | Anti-infantry variant of Valkyrie; LRM-10 -> 2 LRM-5, 2 machine guns in right arm, extra LRM-5 and MG ammo. | On Mordel - non-canon | Valkyrie VLK-QA2 (BattleMech, non-canon) | Type OK (BattleMech) — Detail page with fluff and change list recovered; Drawing Board .zip not archived Mordel year 3067 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Valkyrie | VLK-QZ | BattleMech | 30 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | Not on Mordel | — | No Mordel record; page claims BattleMech — Listing only; 3025CustomLights.zip not archived Base chassis 'Valkyrie' is on Mordel: Valkyrie VLK-QA (BattleMech, canon) |
| Vapor Raven | — | ProtoMech | 5 | Walk 7, Run 11, Jump 7; ER Small Laser (arm mounted); 23 armour; max jump for a light battle armour unit | Not on Mordel | — | No Mordel record; page claims ProtoMech — Detail page with lore and stats; BV not given |
| Wasp | WSP-1X | BattleMech | 20 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | On Mordel - non-canon | Wasp WSP-1X (BattleMech, non-canon) | Type OK (BattleMech) — Listing only; 3025CustomLights.zip not archived Mordel year 3150 vs page tech/era Inner Sphere, 3025 level 1 (per page) |
| Wasp | WSP-1Z | BattleMech | 20 | Anti-infantry variant of Wasp; SRM-2 and ammo removed; two machine guns in left torso, MG ammo in head. | Not on Mordel | — | No Mordel record; page claims BattleMech — Detail page with fluff and change list recovered; Drawing Board .zip not archived Base chassis 'Wasp' is on Mordel: Wasp WSP-1A (BattleMech, canon) |
| Wolfhound | WLF-1 | BattleMech | 35 | Variant listed in 3025 Custom Lights catalogue; stats file not archived | On Mordel - canon | Wolfhound WLF-1 (BattleMech, canon) | Type OK (BattleMech) — Listing only; 3025CustomLights.zip not archived Mordel year 3028 vs page tech/era Inner Sphere, 3025 level 1 (per page) |

**Koichi Ishitandai & Jason Caesar / Kioshii Net — 79 unit records**

| Unit | Model | Claimed type | Tons | Recovered content | Mordel result | Mordel match | Type check and notes |
|---|---|---|---|---|---|---|---|
| Aiguchi | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Catapult | CPLT-C1 | BattleMech | 65 | Heavy BattleMech; 10t armour; Magna 260; 2 LRM-15, 4 ML; fire support | On Mordel - canon | Catapult CPLT-C1 (BattleMech, canon) | Type OK (BattleMech); also: Catapult CPLT-C1 [BattleMech, non-canon] — Preferred Mech of the 4th NSDA; no record sheet archived |
| Chikujo | CHI-1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Colossus | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | On Mordel (name match only) - canon | Colossus CLS-4S (BattleMech, canon) | Type OK (BattleMech); also: Colossus CL-P3 [BattleMech, canon]; Colossus CLS-5S [BattleMech, canon]; Colossus ((WorkTroll's Mech)) CLS-J2 [BattleMech, non-canon] (+3 more) — Listed in Ishitandai MechWyrks catalogue Name-only match: Koichi catalogue has no model/stats, so identity with this record is not confirmed. M... |
| COM-AC (Bulldog Holdout / Funshi) | COM-AC | BattleMech | 100 | Assault BattleMech; 14.5t armour; Nissan 200 engine; ambush role | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; no record sheet archived |
| Daiichi-ni | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Denzaemon | ETA-1 | BattleMech | 100 | Assault BattleMech; 16.5t (264) armour; 300 XL; 2 Gauss, 2 Light Gauss | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; no record sheet archived |
| Derailer | — | BattleMech | 75 | Record sheet: Gauss rifle in each arm (CASE); BV 2535 (from MechWyrks catalogue) | Not on Mordel | — | No Mordel record; page claims BattleMech — Record sheet only; detail/fluff page not archived |
| Doka | DOKA-1 | BattleMech | 100 | Assault BattleMech; 19t (304) armour; Kagoshima 300; incendiary role | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; BV 1314; no record sheet archived |
| Doku | DOKU-1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Dokuyaku | DOKU-Y | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Fubuki | YUKI-6 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Genbaku | GEN-1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Genbatsu | GEN-2 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Genju | GEN-3 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Genki | GEN-4 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Genko | GEN-5 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Genkoohan | GEN-6 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Genkotsu | GEN-0 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Genmitsu | GEN-7 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Genshi | GEN-8 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Genshuku-na | GEN-9 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Geragera warau | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Hana Dryad | DOKU-JA | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Hayagake | HAYA-1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Hellstorm | UDM-2A | BattleMech | 100 | Assault BattleMech; 19.5t (307) armour; Nissan 200 | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; BV 1276; no record sheet archived Base chassis 'Hellstorm' is on Mordel: Stalker (Hellstorm) STK-9F (BattleMech, non-canon) |
| Heracles | HERC-2 | BattleMech | 100 | Assault BattleMech; 17t armour; Vlar 300; spearhead/fire support | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; no record sheet archived Base chassis 'Heracles' is on Mordel: Heracles HRC-X-10 (BattleMech, non-canon) |
| Hinin | ETA-2 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Jeremiad | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Jericoh | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Kakomi | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Kamisori | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Kani | KANI-1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Karai (Alt. A) | — | OmniMech | — | Mentioned on OmniMech page; no archived record sheet | Not on Mordel | — | No Mordel record; page claims OmniMech — Listed only |
| Karai (Alt. B) | — | OmniMech | — | Mentioned on OmniMech page; no archived record sheet | Not on Mordel | — | No Mordel record; page claims OmniMech — Listed only |
| Karai (Alt. C) | — | OmniMech | — | Mentioned on OmniMech page; no archived record sheet | Not on Mordel | — | No Mordel record; page claims OmniMech — Listed only |
| Karai Prime | — | OmniMech | — | Mentioned on OmniMech page; BV 1878-1911 range; record sheet link not archived | Not on Mordel | — | No Mordel record; page claims OmniMech — Listed only; no stats page/record sheet captured |
| Kazan (Alt. A) | — | OmniMech | — | FASA-style record sheet; BV 1891 | Not on Mordel | — | No Mordel record; page claims OmniMech — OmniMech configuration; record sheet archived |
| Kazan (Alt. B) | — | OmniMech | — | FASA-style record sheet; BV 1789 | Not on Mordel | — | No Mordel record; page claims OmniMech — OmniMech configuration; record sheet archived |
| Kazan (Alt. C) | — | OmniMech | — | FASA-style record sheet; BV 1847 | Not on Mordel | — | No Mordel record; page claims OmniMech — OmniMech configuration; record sheet archived |
| Kazan (Fixed) | — | OmniMech | — | FASA-style record sheet (corrected version) | Not on Mordel | — | No Mordel record; page claims OmniMech — OmniMech configuration; record sheet archived |
| Kazan Prime | — | OmniMech | — | FASA-style record sheet (endo steel, ER small laser etc.); BV 1849 (from OmniMech page) | Not on Mordel | — | No Mordel record; page claims OmniMech — OmniMech configuration; detail page absent; record sheet archived |
| Kirisute-Gomen | KIGO-1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Kowai | — | BattleMech | 90 | Assault BattleMech; 17t (272) armour; Hermes 360XL; MRM-40; 43.2 kph, jump 90m | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; BV 1661; FASA-style record sheet |
| Megalith | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | On Mordel (name match only) - non-canon (identity unconfirmed) | Megalith MGL [BASE] (BattleMech, non-canon) | Type OK (BattleMech) — Listed in Ishitandai MechWyrks catalogue Name-only match: Koichi catalogue has no model/stats, so identity with this record is not confirmed. Mordel year 3150 vs page tech/era Ishitandai MechWyrks catalogue |
| Menhir | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Mizu-Gumo | MZG-1 | BattleMech | 100 | Assault BattleMech; 20t (320) armour; LTV 400 XL; 26 heat sinks; quad defence | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; BV 1654; no record sheet archived |
| Mizu-Gumo 2 | GUMO-M | BattleMech | 100 | Assault BattleMech; 20t (320) armour; LTV 400 XL; ambush/defence | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; BV 1844; no record sheet archived |
| Monolith | — | BattleMech | 100 | Assault BattleMech; 19.5t (312) armour; 400XL; 2 ERPPC, 2 ERLL, 2 ERML, 3 MPL; 20 DHS | On Mordel (name match only) - non-canon (identity unconfirmed) | Monolith MONO-Z2 (BattleMech, non-canon) | Type OK (BattleMech); also: Monolith [BattleMech, non-canon]; Monolith MN-L-1 [BattleMech, non-canon] — Mech page + fluff; FASA-style record sheet Name-only match: Koichi catalogue has no model/stats, so identity with this record is not confirmed. Mordel year 3060 vs page tech/era Level 2 |
| Monument | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Ni-To | NITO-1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Ninja-to | NIN-KX1 | BattleMech | 85 | Heavy (Assault) BattleMech; 16t (256) armour; Strand 255 XL; 3/5/3; command; Gauss ammo | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; FASA-style record sheet Base chassis 'Ninja-to' is on Mordel: Ninja-To NJT-2 (BattleMech, canon) |
| No-Dachi II (Shi-Tenshi) | NDA-2K | BattleMech | 75 | Heavy BattleMech; 14.5t (231) armour; 375 XL; 54 kph, jump 150m; systematic elimination | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; FASA-style record sheet Model code used on Mordel by: No-Dachi NDA-2K [BattleMech, canon] Base chassis 'No-Dachi II' is on Mordel: NO-DACHI II NDA-K2 (BattleMech, non-canon) |
| Obelisk | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Okuden | OKU-1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Oni | ONI-1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue Base chassis 'Oni' is on Mordel: Kintaro (Oni) KTO-18H (BattleMech, non-canon) |
| Ono | ONO-1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue Base chassis 'Ono' is on Mordel: Ono ON-3F (BattleMech, non-canon) |
| Rainmaker | UDM-9A | BattleMech | 95 | Assault BattleMech; 14t (224) armour; DAV 190; 2/3; fire support/sniper | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; no record sheet archived Base chassis 'Rainmaker' is on Mordel: Strix (Rainmaker) STX-Prime (BattleMech, non-canon) |
| Rainmaker | UDM-9G | BattleMech | 95 | Assault BattleMech; 14.5t (224) armour; IMW 190; endo steel; 10 (20) heat sinks | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; no record sheet archived Base chassis 'Rainmaker' is on Mordel: Strix (Rainmaker) STX-Prime (BattleMech, non-canon) |
| Rainmaker | UDM-9M | BattleMech | 95 | Assault BattleMech; 14t (224) armour; DAV 190; 2/3; fire support/sniper | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; no record sheet archived Base chassis 'Rainmaker' is on Mordel: Strix (Rainmaker) STX-Prime (BattleMech, non-canon) |
| Rikishi | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Segaki | SEGA-1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Sentry I | — | BattleMech | 100 | Assault BattleMech; 19.5t (307) armour; 400 XL; 4/6/4; defensive prototype | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; FASA-style record sheet |
| Shinobi Han-Kyu | HAN-Q | BattleMech | 55 | Medium BattleMech; 6t ferro-fibrous (108); 385 XL; 76 kph; mobile artillery/recon | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; BV 714; no record sheet archived |
| Shinobi Han-Kyu | HAN-Q1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Shinobi Han-Kyu | HAN-Q3X | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Shinobi Han-Kyu | HAN-QS | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Six-Shooter (Jigai) | UDM-6A | BattleMech | 100 | Assault BattleMech; 16.5t (264) armour; Vlar 300; 28 heat sinks; urban assault | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; BV 1395; no record sheet archived Base chassis 'Six-Shooter' is on Mordel: Desperado (Six Shooter) DSP-66 (BattleMech, non-canon) |
| Six-Slasher (Kanshi) | UDM-6H | BattleMech | 100 | Assault BattleMech; 16.5t (264) armour; Vlar 300; 20 heat sinks; swords/urban assault | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; no record sheet archived |
| Six-Slicer (page Name: Six-Shooter) | UDM-6S | BattleMech | 100 | Assault BattleMech; 16.5t (264) armour; Vlar 300; 4 SRM-6, 6 MG, dual swords | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; no record sheet archived |
| Striker II | — | BattleMech | 75 | Heavy BattleMech; 14.5t (231) armour; 375 XL; 5/8/5; 2 ER PPC, 5 ML, TSM | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; FASA-style record sheet |
| Striker III | — | BattleMech | 75 | Heavy BattleMech; 14.5t (231) armour; 375 XL; prototype | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; FASA-style record sheet |
| Striker IV | — | BattleMech | 75 | Heavy BattleMech; 14.5t (231) armour; 375 XL; prototype | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; FASA-style record sheet |
| Tatsujin | TATSU | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Tatsumaki | — | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Togari-ya | TOGA-1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue |
| Tora | TORA-1 | BattleMech | — | Catalogue entry only (name/model; no detail page or record sheet captured) | Not on Mordel | — | No Mordel record; page claims BattleMech — Listed in Ishitandai MechWyrks catalogue Base chassis 'Tora' is on Mordel: Wolf Trap (Tora) WFT-1 (BattleMech, canon) |
| Urban Defender | UDM-1A | BattleMech | 100 | Assault BattleMech; 19.5t (307) armour; Nissan 200; urban assault | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; BV 1443; no record sheet archived |
| Water Spider | — | BattleMech | 100 | Assault BattleMech; 20t (320) armour; 400 XL; 22 (44) heat sinks; ambush/defence | Not on Mordel | — | No Mordel record; page claims BattleMech — Mech page + fluff; BV 2574; no record sheet archived |

**LordJim13 — 9 unit records**

| Unit | Model | Claimed type | Tons | Recovered content | Mordel result | Mordel match | Type check and notes |
|---|---|---|---|---|---|---|---|
| Executioner (Mk 1) | — | BattleMech (OmniMech) | — | Mk 1 original OmniMech variant notes only (differences from released 3050 Mk 2); full chart/design sheets not archived | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — House variant / restoration project; base chassis is a canon Clan OmniMech Base chassis 'Executioner' is on Mordel: Gladiator (Executioner) [BASE] (BattleMech, canon) |
| Gargoyle (Mk 1) | — | BattleMech (OmniMech) | — | Mk 1 original OmniMech variant notes only (differences from released 3050 Mk 2); full chart/design sheets not archived | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — House variant / restoration project; base chassis is a canon Clan OmniMech Base chassis 'Gargoyle' is on Mordel: Man O' War (Gargoyle) [BASE] (BattleMech, canon) |
| Hellbringer (Mk 1) | — | BattleMech (OmniMech) | — | Mk 1 original OmniMech variant notes only (differences from released 3050 Mk 2); full chart/design sheets not archived | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — House variant / restoration project; base chassis is a canon Clan OmniMech Base chassis 'Hellbringer' is on Mordel: Loki (Hellbringer) [BASE] (BattleMech, canon) |
| Mad Dog (Mk 1) | — | BattleMech (OmniMech) | — | Mk 1 original OmniMech variant notes only (differences from released 3050 Mk 2); full chart/design sheets not archived | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — House variant / restoration project; base chassis is a canon Clan OmniMech Base chassis 'Mad Dog' is on Mordel: Vulture (Mad Dog) [BASE] (BattleMech, canon) |
| Nova (Mk 1) | — | BattleMech (OmniMech) | — | Mk 1 original OmniMech variant notes only (differences from released 3050 Mk 2); full chart/design sheets not archived | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — House variant / restoration project; base chassis is a canon Clan OmniMech Base chassis 'Nova' is on Mordel: Black Hawk (Nova) [BASE] (BattleMech, canon) |
| Stormcrow (Mk 1) | — | BattleMech (OmniMech) | — | Mk 1 original OmniMech variant notes only (differences from released 3050 Mk 2); full chart/design sheets not archived | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — House variant / restoration project; base chassis is a canon Clan OmniMech Base chassis 'Stormcrow' is on Mordel: Ryoken (Stormcrow) [BASE] (BattleMech, canon) |
| Summoner (Mk 1) | — | BattleMech (OmniMech) | — | Mk 1 original OmniMech variant notes only (differences from released 3050 Mk 2); full chart/design sheets not archived | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — House variant / restoration project; base chassis is a canon Clan OmniMech Base chassis 'Summoner' is on Mordel: Thor (Summoner) [BASE] (BattleMech, canon) |
| Timber Wolf (Mk 1) | — | BattleMech (OmniMech) | — | Mk 1 original OmniMech variant notes only (differences from released 3050 Mk 2); full chart/design sheets not archived | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — House variant / restoration project; base chassis is a canon Clan OmniMech Base chassis 'Timber Wolf' is on Mordel: Mad Cat (Timber Wolf) [BASE] (BattleMech, canon) |
| Warhawk (Mk 1) | — | BattleMech (OmniMech) | — | Mk 1 original OmniMech variant notes only (differences from released 3050 Mk 2); full chart/design sheets not archived | Not on Mordel | — | No Mordel record; page claims BattleMech (OmniMech) — House variant / restoration project; base chassis is a canon Clan OmniMech Base chassis 'Warhawk' is on Mordel: Masakari (Warhawk) [BASE] (BattleMech, canon) |

**TimesSquare/Hangar/7105 (Greg Hansen) — 5 unit records**

| Unit | Model | Claimed type | Tons | Recovered content | Mordel result | Mordel match | Type check and notes |
|---|---|---|---|---|---|---|---|
| Centurion (custom) | Cn9-zp | BattleMech | — | Name shown as downloadable MechWorks archive only; no stats recovered | Not on Mordel | — | No Mordel record; page claims BattleMech — Greg Hansen campaign custom; Cn9-zp.zip not archived (Wayback 410) Base chassis 'Centurion' is on Mordel: Centurion CN9-A (BattleMech, canon) |
| Dwarf (original design) | Dwr-kk2 | BattleMech | — | Name shown as downloadable MechWorks archive only; no stats recovered | Not on Mordel | — | No Mordel record; page claims BattleMech — Original design; Dwr-kk2.zip not archived (Wayback 410) Base chassis 'Dwarf' is on Mordel: grumpy (dwarf) (BattleMech, non-canon) |
| Hunchback (custom) | Hbk-6tnk | BattleMech | — | Name shown as downloadable MechWorks archive only; no stats recovered | Not on Mordel | — | No Mordel record; page claims BattleMech — Greg Hansen campaign custom; MechWorks .zip (Hbk-6tnk.zip) not archived (Wayback 410) Base chassis 'Hunchback' is on Mordel: Hunchback HBK-4G (BattleMech, canon) |
| Komodo (custom) | Kim-2gh | BattleMech | — | Name shown as downloadable MechWorks archive only; no stats recovered | Not on Mordel | — | No Mordel record; page claims BattleMech — Greg Hansen campaign custom; Kim-2gh.zip not archived (Wayback 410) Base chassis 'Komodo' is on Mordel: Komodo KIM-2 (BattleMech, canon) |
| Shadow Hawk (custom) | Shd-gh | BattleMech | — | Name shown as downloadable MechWorks archive only; no stats recovered | Not on Mordel | — | No Mordel record; page claims BattleMech — Greg Hansen campaign custom; Shd-gh.zip not archived (Wayback 410) Base chassis 'Shadow Hawk' is on Mordel: Shadow Hawk SHD-2D (BattleMech, canon) |

## Appendix D: referenced canon chassis (roster/base-chassis references, not custom designs)

| Site | Where | Unit | Page tons | Mordel result | Examples |
|---|---|---|---|---|---|
| evermore_campaign | Crimson Legion roster Command Lance | Marauder | 75 | On Mordel - canon | Marauder MAD-3D [BattleMech]; Marauder MAD-3L [BattleMech]; Marauder MAD-3M [BattleMech] |
| evermore_campaign | Crimson Legion roster Command Lance | Lineholder | 55 | On Mordel - canon | Lineholder KW1-LH2 [BattleMech]; Lineholder KW1-LH3 [BattleMech]; Lineholder KW1-LH8 "Linebreaker" [BattleMech] |
| evermore_campaign | Crimson Legion roster Command Lance | Victor | 80 | On Mordel - canon | Victor VTR-9A [BattleMech]; Victor VTR-9A1 [BattleMech]; Victor VTR-9B [BattleMech] |
| evermore_campaign | Crimson Legion roster Command Lance | Enfield | 50 | On Mordel - canon | Enfield END-6Q [BattleMech]; Enfield END-6J [BattleMech]; Enfield END-6S [BattleMech] |
| evermore_campaign | Crimson Legion roster Strike Lance | Penetrator | 75 | On Mordel - canon | Penetrator PTR-4D [BattleMech]; Penetrator PTR-4F [BattleMech]; Penetrator PTR-6M [BattleMech] |
| evermore_campaign | Crimson Legion roster Strike Lance | Awesome | 80 | On Mordel - canon | Awesome AWS-8Q [BattleMech]; Awesome AWS-8R [BattleMech]; Awesome AWS-8T [BattleMech] |
| evermore_campaign | Crimson Legion roster Strike Lance | Orion | 75 | On Mordel - canon | Orion ON1-K [BattleMech]; Orion ON1-V [BattleMech]; Orion ON1-VA [BattleMech] |
| evermore_campaign | Crimson Legion roster Strike Lance | Fafnir | 100 | On Mordel - canon | Fafnir FNR-5 [BattleMech]; Fafnir FNR-5B [BattleMech]; Fafnir FNR-4A (Peter) [BattleMech] |
| evermore_campaign | Crimson Legion roster Scout Lance | Hitman | 30 | On Mordel - canon | Hitman HM-1 [BattleMech]; Hitman HM-2 [BattleMech]; Hitman HM-1r [BattleMech] |
| evermore_campaign | Crimson Legion roster Scout Lance | Raptor | 25 | On Mordel - canon | Raptor RTX1 [BASE] [BattleMech]; Raptor RTX1-O [BattleMech]; Raptor RTX1-OA [BattleMech] |
| evermore_campaign | Crimson Legion roster Scout Lance | Stiletto | 35 | On Mordel - canon | Stiletto STO-4A [BattleMech]; Stiletto STO-4B [BattleMech]; Stiletto STO-6S [BattleMech] |
| evermore_campaign | Crimson Legion roster Scout Lance | Chimera | 40 | On Mordel - canon | Chimera CMA-C [BattleMech]; Chimera CMA-1S [BattleMech]; Chimera CMA-2K [BattleMech] |
| lordjim13 | Mk 1 OmniMech base chassis | Nova | — | On Mordel - canon | Black Hawk (Nova) [BASE] [BattleMech]; Black Hawk (Nova) PRIME [BattleMech]; Black Hawk (Nova) A [BattleMech] |
| lordjim13 | Mk 1 OmniMech base chassis | Stormcrow | — | On Mordel - canon | Ryoken (Stormcrow) [BASE] [BattleMech]; Ryoken (Stormcrow) PRIME [BattleMech]; Ryoken (Stormcrow) A [BattleMech] |
| lordjim13 | Mk 1 OmniMech base chassis | Mad Dog | — | On Mordel - canon | Vulture (Mad Dog) [BASE] [BattleMech]; Vulture (Mad Dog) PRIME [BattleMech]; Vulture (Mad Dog) A [BattleMech] |
| lordjim13 | Mk 1 OmniMech base chassis | Hellbringer | — | On Mordel - canon | Loki (Hellbringer) [BASE] [BattleMech]; Loki (Hellbringer) PRIME [BattleMech]; Loki (Hellbringer) A [BattleMech] |
| lordjim13 | Mk 1 OmniMech base chassis | Summoner | — | On Mordel - canon | Thor (Summoner) [BASE] [BattleMech]; Thor (Summoner) PRIME [BattleMech]; Thor (Summoner) A [BattleMech] |
| lordjim13 | Mk 1 OmniMech base chassis | Timber Wolf | — | On Mordel - canon | Mad Cat (Timber Wolf) [BASE] [BattleMech]; Mad Cat (Timber Wolf) PRIME [BattleMech]; Mad Cat (Timber Wolf) A [BattleMech] |
| lordjim13 | Mk 1 OmniMech base chassis | Gargoyle | — | On Mordel - canon | Man O' War (Gargoyle) [BASE] [BattleMech]; Man O' War (Gargoyle) PRIME [BattleMech]; Man O' War (Gargoyle) A [BattleMech] |
| lordjim13 | Mk 1 OmniMech base chassis | Warhawk | — | On Mordel - canon | Masakari (Warhawk) [BASE] [BattleMech]; Masakari (Warhawk) PRIME [BattleMech]; Masakari (Warhawk) A [BattleMech] |
| lordjim13 | Mk 1 OmniMech base chassis | Executioner | — | On Mordel - canon | Gladiator (Executioner) [BASE] [BattleMech]; Gladiator (Executioner) PRIME [BattleMech]; Gladiator (Executioner) A [BattleMech] |
