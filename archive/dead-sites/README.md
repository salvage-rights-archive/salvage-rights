# Dead, locked and inactive BattleTech sites archive

Archive of old BattleTech forums, official sites, resource sites and blogs that are dead, locked, parked or inactive. Everything new lives under `archive/dead-sites/`; no existing repo files were changed.

**Date of work:** 2026-12-16, continued 2026-12-17. **Method:** raw HTML copies and selected PDFs. Wayback copies were fetched as `https://web.archive.org/web/{capture}id_/{original}` for dead, locked or read-only sites. Still-online static sites with no content activity for at least one year were copied directly from the live site on 2026-12-16 and 2026-12-17. Capture timestamps and live fetch times are kept in the manifests and extracted-text headers. Live status was checked with `curl` and HTTP requests. Only BattleTech, MechWarrior, Alpha Strike and related material was kept; Star Trek, Star Wars, D&D and other unrelated pages were skipped. For the 2026-12-17 fan-content pass, two fan PDFs from CBT Italia were saved and every fan work has creator attribution in `data/fan_content.csv`.

This pass continues the dead-site search beyond Geocities and textfiles.com. The existing dig in `docs/archive-org-archaeology-dig.md` already covers Pryde Rock Industries, ci-n.com, Moerdyk, Sampson and DBX Industries; those sites were not repeated here.

## Summary

- **48 sites archived**, with **208 saved items** (206 HTML pages and 2 PDFs) and readable text extracts (104 live HTML copies, 2 live PDFs and 102 Wayback copies).
- **22 other sites checked** but not archived in this pass (active, dead with no capture, parked, repurposed, already covered, or no longer BattleTech).
- **Old link directory and webring pass (2026-12-17):** followed old link lists (HPGnet Retrotech, LosTech Cache HPG Uplink, Old BattleTech links, btbooks.ru links, Irregulars Japan links, chapter and site link pages) and added **30 sites and 81 pages** (50 live static copies and 31 Wayback copies): 15 live static or inactive sites and 15 dead, parked or moved sites.
- **Fan-made scenarios, factions and NPCs pass (2026-12-17):** added **53 HTML pages and 2 PDFs** from 7 already-archived sites, and catalogued **67** fan works and reference pages with creator attribution in `data/fan_content.csv`. Sites: CBT Italia, Battletech Online Sourcebook, Irregulares de Cranston Snord, Rasalhague Libre, Explorer's Column, BattleTech-Mercenaries and the Kerlin MechForce chapters.
- **Live static or inactive sites added (2026-12-17):** ISCS Map Archive (last updated 2003), LosTech Cache (last modified 2011), BattleTech Japanese Version review and Tim's BattleTech Page on OoCities, MekWars (last modified 2021, no longer maintained), TWoBT (copyright 1998-2010), MechForce Germany chapter pages (last modified 2012), BCG3025 (paused), Zabutontei Honpo (last update 2012), Mubo-mono no Chosen (content last changed 2014), Circle moreFUN (last modified 2008), the Russian sites Simonscenturia, Ural BattleTech League and RDL_NEMO, and Gag & Strait Jacket (main page 2008, wiki 2012).
- **Dead, parked or moved sites added (2026-12-17):** Ron and Randy's LEGO MechWarrior Page, BattleTechnology Magazine, BattleMech Designer 9.7, Masterful Creations, Star League Defense Forces Mapping Agency, Imperial Dog, Ore Mekku @651, Explorer's Column, BattleTech Online Sourcebook, and old French, Swiss, Dutch, Spanish, German and Russian sites. Wayback copies were saved.
- **Earlier in this archive:** BattleTech Universe (locked), Lords of the Battlefield (expired), Classic BattleTech old site/forum, Solaris7 old resource site, BattleCorps (offline since 2017), bg.battletech.com, MechWarrior 4, Austin Newberry BattleTech article, four inactive blogs, six earlier static inactive sites and the BattleTech-Mercenaries read-only forum archive.
- No images, media, forum attachments or full thread crawls were downloaded; the saved pages and PDFs are selected representative items.

## Fan-made scenarios, factions and NPCs

67 entries are catalogued in `data/fan_content.csv` with the creator or publisher named on the saved page, the original URL, the capture timestamp and notes on characters, factions or scenarios. Attribution names are as published on the saved pages. This archive records provenance; it does not grant reuse permission.

| Site | Type | Title | Creator / attribution | Local path | Source | Capture | Notes |
|---|---|---|---|---|---|---|---|
| cbt_italia | Fan scenario | Raid! | Democritus e Lorenz | `pages/cbt_italia/cbt_italia_raid_20261217.pdf` | http://cbt-italia.50webs.com/Raid.pdf | Live 20261217003800 | 3-page Italian pre-built scenario; hosted by Classic BattleTech Italia; byline "by Democritus e Lorenz"; PDF metadata author Lorenzo. |
| cbt_italia | Fan story | Blade Runners 1: 1. Vita da mercenari | Lorenzo (PDF metadata); hosted by Classic BattleTech Italia (Lorenzo Nannetti) | `pages/cbt_italia/cbt_italia_blade_runners_1_20261217.pdf` | http://cbt-italia.50webs.com/Blade%20Runners%201.pdf | Live 20261217003800 | 21-page Italian fan story about the fan mercenary unit Blade Runners and its members; PDF metadata author Lorenzo; no byline in the text. |
| cbt_italia | Fan convention scenario / battle report | Report MiniMod 22-23 April 2006 | Lorenzo Nannetti (Lorenz) | `pages/cbt_italia/cbt_italia_report_20261216.html` | http://cbt-italia.50webs.com/Report.html | Live 20261216211531 | Fan-run event report of a custom 4-faction Outreach scenario with custom objectives and pilots; author meta Lorenzo Nannetti. |
| fnoor_bos | Fan sourcebook hub | Battletech Online Sourcebook | Fnoor | `pages/fnoor_bos/fnoor_bos_main_20071218.html` | http://members.aol.com/fnoor/bos.html | Wayback 20071218080606 | Dead fan sourcebook main page; author meta Fnoor. |
| fnoor_bos | Fan sourcebook index | Battletech Online Sourcebook - Technical Readouts | Fnoor | `pages/fnoor_bos/fnoor_bostr_20071214.html` | http://members.aol.com/fnoor/bostr.html | Wayback 20071214171521 | Fan-compiled TRO index; links to individual BOS/*.txt stat files, not saved in this pass. |
| fnoor_bos | Fan sourcebook index | Battletech Online Sourcebook - Field Manuals | Fnoor; contributor JHarek | `pages/fnoor_bos/fnoor_bosfm_20080302.html` | http://members.aol.com/fnoor/bosfm.html | Wayback 20080302133946 | Fan field manual entries; credits JHarek for typed variant data. |
| fnoor_bos | Fan sourcebook index | Battletech Online Sourcebook - Source Books | Fnoor; contributors Botwarrior and Lethe | `pages/fnoor_bos/fnoor_bossb_20071221.html` | http://members.aol.com/fnoor/bossb.html | Wayback 20071221185841 | Fan sourcebook entries including Cranston Snord's Irregulars hybrid Rifleman; credits Botwarrior and Lethe. |
| fnoor_bos | Fan custom designs index | Battletech Online Sourcebook - Custom Mechs | Fnoor; contributors Bob Ooton, Tempest, Jason Bowen, Wariormek, Peter La Casse, JDzienisze, Jeyar123 and others | `pages/fnoor_bos/fnoor_bosc_20050329.html` | http://members.aol.com/fnoor/bosc.html | Wayback 20050329195455 | Index of fan-created Mechs and vehicles with creator credits; individual BOS/*.txt stat files not saved in this pass. |
| fnoor_bos | Fan sourcebook hub | Mech Hanger | Fnoor | `pages/fnoor_bos/fnoor_mechhang_20060614.html` | http://members.aol.com/fnoor/mechhang.html | Wayback 20060614203833 | Sourcebook hub; says Scenarios (soon to be up), so no scenario pages were published. |
| fnoor_bos | Fan sourcebook data | Clan Mechs | Fnoor | `pages/fnoor_bos/fnoor_clanmech_20071116.html` | http://members.aol.com/fnoor/clanmech.html | Wayback 20071116133949 | Compiled Clan BattleMech listing by name, Clan and tonnage. |
| fnoor_bos | Fan sourcebook data | Warships of the Inner Sphere | Fnoor | `pages/fnoor_bos/fnoor_ships_20060501.html` | http://members.aol.com/fnoor/ships.html | Wayback 20060501181026 | Compiled Inner Sphere warship list and placements. |
| fnoor_bos | Fan sourcebook data | Warships of the Clans | Fnoor | `pages/fnoor_bos/fnoor_shipscc_20050508.html` | http://members.aol.com/fnoor/shipscc.html | Wayback 20050508080312 | Compiled Clan warship list and placements. |
| fnoor_bos | Fan faction | Inner Sphere Coast Guard | Fnoor; idea credited to Samuel Fang and data to John Hall | `pages/fnoor_bos/fnoor_dships_20050310.html` | http://members.aol.com/fnoor/dships.html | Wayback 20050310161717 | Fan-made Inner Sphere Coast Guard faction concept from a rec.games.mecha discussion; linked ship-stat file mule-q.txt not saved in this pass. |
| fnoor_bos | Attribution notice | Legal Stuff | Fnoor | `pages/fnoor_bos/fnoor_legal_20050310.html` | http://members.aol.com/fnoor/legal.html | Wayback 20050310162611 | Copyright and attribution notice: (C) 1997, 1998 by Fnoor; FASA copyright terms for BattleTech material. |
| snordirregulars | Fan scenario | Escenario: El Lamento del Oso | Pompeyo | `pages/snordirregulars/snord_escenario_lamento_oso_20231121.html` | https://snordirregulars.blogspot.com/2011/05/escenario-el-lamento-del-oso-este.html | Wayback 20231121173359 | Spanish fan scenario on the Irregulares de Cranston Snord blog. |
| snordirregulars | Fan campaign scenario / battle report | OPERACIÓN MERLIN III | Pompeyo | `pages/snordirregulars/snord_operacion_merlin_iii_20231123.html` | https://snordirregulars.blogspot.com/2011/04/elite-registrado-lun-ago-31-2009-244-pm.html | Wayback 20231123030545 | Operation Merlin campaign part III. |
| snordirregulars | Fan campaign scenario / battle report | OPERACIÓN MERLIN II | Pompeyo | `pages/snordirregulars/snord_operacion_merlin_ii_20231123.html` | https://snordirregulars.blogspot.com/2011/04/operacion-merlin-ii.html | Wayback 20231123043805 | Operation Merlin campaign part II. |
| snordirregulars | Fan campaign scenario / battle report | OPERACIÓN MERLIN | Pompeyo | `pages/snordirregulars/snord_operacion_merlin_20231123.html` | https://snordirregulars.blogspot.com/2011/04/operacion-merlin.html | Wayback 20231123054454 | Operation Merlin campaign part I. |
| snordirregulars | Fan scenario | A Few Crystals More... | Pompeyo | `pages/snordirregulars/snord_a_few_crystals_more_20231123.html` | https://snordirregulars.blogspot.com/2011/04/buenas-este-escenario-esta-basado-en-el.html | Wayback 20231123233303 | Fan scenario based on the scenario of the same name. |
| snordirregulars | Fan campaign scenario / battle report | JIHAD parte VIII: STONE ON STONE | Pompeyo | `pages/snordirregulars/snord_jihad_viii_stone_on_stone_20231124.html` | https://snordirregulars.blogspot.com/2010/08/jihad-parte-viii-stone-on-stone.html | Wayback 20231124000554 | Jihad campaign part VIII. |
| snordirregulars | Fan campaign scenario / battle report | JIHAD VII: TRUTH & DARK SHADOWS | Pompeyo | `pages/snordirregulars/snord_jihad_vii_truth_dark_shadows_20231124.html` | https://snordirregulars.blogspot.com/2010/03/jihad-vii-truth-dark-shadows.html | Wayback 20231124005449 | Jihad campaign part VII. |
| snordirregulars | Fan scenario / battle report | OPERACIÓN: RATA | Pompeyo | `pages/snordirregulars/snord_operacion_rata_20231124.html` | https://snordirregulars.blogspot.com/2010/02/operacion-rata.html | Wayback 20231124183207 | Spanish fan scenario and battle report. |
| snordirregulars | Fan campaign scenario / battle report | JIHAD VI: THE FIRST STONE OF OUR CHURCH | Pompeyo | `pages/snordirregulars/snord_jihad_vi_first_stone_20231123.html` | https://snordirregulars.blogspot.com/2009/12/jihad-vi-first-stone-of-our-church.html | Wayback 20231123075429 | Jihad campaign part VI. |
| snordirregulars | Fan campaign scenario / battle report | BATALLA FINAL DE COILS AROUND THE NEST | Pompeyo | `pages/snordirregulars/snord_batalla_final_coils_20231123.html` | https://snordirregulars.blogspot.com/2009/12/batalla-final-de-coils-around-nest.html | Wayback 20231123063237 | Final battle report for the Coils Around the Nest campaign. |
| snordirregulars | Fan campaign scenario / battle report | Coils Around the Nest 1 y 2 | Pompeyo | `pages/snordirregulars/snord_coils_around_nest_1_2_20231123.html` | https://snordirregulars.blogspot.com/2009/11/coils-around-nest-1-y-2.html | Wayback 20231123045527 | First two parts of the Coils Around the Nest campaign. |
| snordirregulars | Fan battle report | COMBATE DESIGUAL | Pompeyo | `pages/snordirregulars/snord_combate_desigual_20231123.html` | https://snordirregulars.blogspot.com/2009/09/combate-desigual.html | Wayback 20231123053047 | Battle report testing capital ship rules. |
| snordirregulars | Fan campaign fiction / news | ESTALLA LA GUERRA EN EL CONCORDATO | Pompeyo | `pages/snordirregulars/snord_estalla_guerra_concordato_20231123.html` | https://snordirregulars.blogspot.com/2009/06/estalla-la-guerra-en-el-concordato.html | Wayback 20231123064908 | Campaign fiction/news post. |
| snordirregulars | Fan campaign fiction / news | INCIDENTE ZEUS EN SUMMER | Pompeyo | `pages/snordirregulars/snord_incidente_zeus_summer_20231123.html` | https://snordirregulars.blogspot.com/2009/03/incidente-zeus-en-summer.html | Wayback 20231123064911 | Campaign fiction/news post. |
| snordirregulars | Fan faction / unit overview | LOS IRREGULARES DE CRANSTON SNORD | Pompeyo | `pages/snordirregulars/snord_irregulares_cranston_snord_20231123.html` | https://snordirregulars.blogspot.com/2009/03/los-irregulares-de-cranston-sonrd.html | Wayback 20231123072920 | Overview of the fan unit Irregulares de Cranston Snord. |
| rasalhague_libre | Fan campaign fiction | El Puño de Acero | Crazy Horse | `pages/rasalhague_libre/rasal_el_puno_de_acero_20250120.html` | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/el-puno-de-acero.html | Wayback 20250120065543 | Rasalhague Libre! Spanish fan campaign post; labeled Politiqueo. |
| rasalhague_libre | Fan campaign fiction | Un poco de terapia | Kineas | `pages/rasalhague_libre/rasal_un_poco_de_terapia_20250120.html` | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/un-poco-de-terapia.html | Wayback 20250120065604 | Spanish fan campaign fiction; labels Planting and Thomasson. |
| rasalhague_libre | Fan campaign fiction | El Dragón muerde el polvo | Crazy Horse | `pages/rasalhague_libre/rasal_el_dragon_muerde_el_polvo_20250120.html` | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/el-dragon-muerde-el-polvo.html | Wayback 20250120065400 | Spanish fan campaign fiction; labeled Planting. |
| rasalhague_libre | Fan campaign fiction | El juego en las sombras | Crazy Horse | `pages/rasalhague_libre/rasal_el_juego_en_las_sombras_20250120.html` | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/el-juego-en-las-sombras.html | Wayback 20250120065401 | Spanish fan campaign fiction; labeled Politiqueo. |
| rasalhague_libre | Fan campaign fiction | Prácticas | InsertCoin | `pages/rasalhague_libre/rasal_practicas_20250120.html` | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/practicas.html | Wayback 20250120065340 | Spanish fan campaign fiction; labels October and PJs. |
| rasalhague_libre | Fan campaign fiction | Tiro al pato | Kineas | `pages/rasalhague_libre/rasal_tiro_al_pato_20250120.html` | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/tiro-al-pato.html | Wayback 20250120065425 | Spanish fan campaign fiction; labels PJs and Thomasson. |
| rasalhague_libre | Fan campaign background / fiction | El Movimiento | Crazy Horse | `pages/rasalhague_libre/rasal_el_movimiento_20250120.html` | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/el-movimiento.html | Wayback 20250120065526 | Spanish fan campaign background/fiction; labeled Recuerdo. |
| rasalhague_libre | Fan campaign fiction | ¿Dónde demonios estoy? | Crazy Horse | `pages/rasalhague_libre/rasal_donde_demonios_estoy_20231122.html` | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/donde-demonios-estoy.html | Wayback 20231122030252 | Spanish fan campaign fiction. |
| rasalhague_libre | Fan campaign history / fiction | La Historia hasta ahora | Crazy Horse | `pages/rasalhague_libre/rasal_la_historia_hasta_ahora_20250120.html` | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/la-historia-hasta-ahora.html | Wayback 20250120070433 | Spanish fan campaign history/fiction. |
| rasalhague_libre | Fan campaign fiction | Ecos del Pasado | Crazy Horse | `pages/rasalhague_libre/rasal_ecos_del_pasado_20231122.html` | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/ecos-del-pasado.html | Wayback 20231122025842 | Spanish fan campaign fiction; labeled Recuerdo. |
| explorers_column | Fan event scenario report | オフラインイベント02のシナリオ | ROM | `pages/explorers_column/explorers_event02_scenario_20160523.html` | http://outbound-light.seesaa.net/article/54493598.html | Wayback 20160523131129 | Japanese fan blog post by ROM; uses FASA scenario 10 Bear Trap with the fan mercenary unit The Regal Death and Clan Ghost Bear 96th Battle Trinary. |
| explorers_column | Fan event battle report | イベント02レポートA | ROM | `pages/explorers_column/explorers_event02_report_a_20160523.html` | http://outbound-light.seesaa.net/article/55974448.html | Wayback 20160523131132 | Japanese fan event battle report with named factions and pilots. |
| explorers_column | Fan event battle report | イベント02レポートB | ROM | `pages/explorers_column/explorers_event02_report_b_20160524.html` | http://outbound-light.seesaa.net/article/56188188.html | Wayback 20160524060909 | Japanese fan event battle report continuation. |
| battletechmercenaries | Fan community index (custom units, NPCs and factions) | Battletech-Mercenaries front page | Battletech-Mercenaries community | `pages/battletechmercenaries/btm_main_20230314.html` | https://battletechmercenaries.jcink.net/ | Wayback 20230314190145 | Lists custom unit forums (The 521, Aura Wings, Aurigan Irregulars, Black Talon Phoenixes, Black Wolf Rangers, Dirty Half Dozens, Draugr League, Winter Hunters, Thundersnow Naval Reserve, 7th Armored Legion, Paper Tigers, Lothan Lancers, Shadow Lancers) and NPC threads: The 521 Pc/npc List (DNA), Aura Wings Npcs And Other C... (Arikas), Black Talon Phoenix Npc Lib... (Nobrimovir Spendlove), Paper Tigers N P C Library (Jack Jones), Lothan Lancers - Npcs (samthetrue), Gabriel (Anton Kabrinsky). Individual thread pages have no Wayback capture; live forum returns an empty index shell. |
| battletechmercenaries | Fan community index (custom units and contracts) | Battletech-Mercenaries forum index (May 2022) | Battletech-Mercenaries community | `pages/battletechmercenaries/btm_index_20220509.html` | https://battletechmercenaries.jcink.net/index.php?act=idx | Wayback 20220509035551 | Older forum index showing custom unit forums, contract boards and character creation links. |
| battletechmercenaries | Fan custom contract / scenario | Supplemental Contract - CS-COZ-02-EX Comstar Clan Occupied Zone Minor Raid Extraction on Lothan | Vampire (MechCouncil; forum post) | `pages/battletechmercenaries/btm_topic251_20220912.html` | https://battletechmercenaries.jcink.net/index.php?showtopic=251 | Wayback 20220912213126 | Fan-written contract for Draugr League and Dirty Half Dozens; Lothan planetary writeup, objectives and forces; posted by Vampire. |
| battletechmercenaries | Fan custom contract / scenario | Lc-lc-01-sd-cd Lyran Commonwealth Cadre Duty (Barcelona) | Kingston and forum members | `pages/battletechmercenaries/btm_topic54_20220509.html` | https://battletechmercenaries.jcink.net/index.php?showtopic=54 | Wayback 20220509214038 | Fan contract/scenario thread with Barcelona planetary writeup and Lyran Commonwealth cadre duty; started by Kingston. |
| battletechmercenaries | Fan faction background / recruitment | The Draugr League Takes All! | Cinead Trumbull (with replies from Solomon Finch and others) | `pages/battletechmercenaries/btm_topic57_20220912.html` | https://battletechmercenaries.jcink.net/index.php?showtopic=57 | Wayback 20220912213040 | Custom mercenary collective Draugr League faction background and recruitment thread. |
| battletechmercenaries | Fan faction roster / unit depot | Draugr League unit depot | Draugr League / Battletech-Mercenaries community | `pages/battletechmercenaries/btm_forum23_20220509.html` | https://battletechmercenaries.jcink.net/index.php?showforum=23 | Wayback 20220509035552 | Unit depot page for the custom Draugr League; lists Draugr League Summary thread by Cinead Trumbull. |
| battletechmercenaries | Fan custom designs board | Design Contest: Small Craft | Battletech-Mercenaries community | `pages/battletechmercenaries/btm_forum47_20230311.html` | https://battletechmercenaries.jcink.net/index.php?showforum=47 | Wayback 20230311115747 | Fan small craft design contest board with entries including Small Craft Design Contest, Noracaff Er-sg3, Longhorn Strike Craft and Telson Strike Craft. |
| kerlin_chapters | Fan chapter / faction | Hamburg Husaren (MechForce Germany chapter) | Hamburg Husaren chapter (kerlin.de) | `pages/kerlin_chapters/kerlin_3028_20261217.html` | https://kerlin.de/alt/homepage/3028.html | Live 20261217001709 | Fan-made MechForce Germany mercenary chapter on the 3031 timeline; formed 1999. |
| kerlin_chapters | Fan chapter history | Hamburg Husaren - History | Hamburg Husaren chapter (kerlin.de) | `pages/kerlin_chapters/kerlin_3028his_20261217.html` | https://kerlin.de/alt/homepage/3028his.html | Live 20261217005130 | Fan-written chapter history from 1699 to 3028. |
| kerlin_chapters | Fan battle reports | Hamburg Husaren - Chapterfights | Hamburg Husaren chapter (kerlin.de) | `pages/kerlin_chapters/kerlin_3028fig_20261217.html` | https://kerlin.de/alt/homepage/3028fig.html | Live 20261217005130 | Chapterfight records with dates, opponents, kills, losses and salvage. |
| kerlin_chapters | Fan pilot roster / NPC names | Hamburg Husaren - Bestenliste (ranking) | Hamburg Husaren chapter (kerlin.de) | `pages/kerlin_chapters/kerlin_3028ran_20261217.html` | https://kerlin.de/alt/homepage/3028ran.html | Live 20261217005130 | Member/pilot rankings with callsigns such as Dustin "Binford" Bracker and Markus "Coki" Kerlin. |
| kerlin_chapters | Fan story index | Hamburg Husaren - Geschichten (stories) | Hamburg Husaren chapter members (Coki, Lars Hedke, Dustin Bracker, Norbert "MadMan" Schmetz, Roger und Robert Witte, and others) | `pages/kerlin_chapters/kerlin_3028stor_20261217.html` | https://kerlin.de/alt/homepage/3028stor.html | Live 20261217005130 | Index of fan stories and battle reports, with author credits. |
| kerlin_chapters | Fan chapter / faction | Death Bringer (Gray Death Legion chapter, MechForce Germany) | Death Bringer chapter (kerlin.de) | `pages/kerlin_chapters/kerlin_3058_20261217.html` | https://kerlin.de/alt/homepage/3058.html | Live 20261217001709 | Fan-made MechForce Germany chapter on the Inner Sphere timeline. |
| kerlin_chapters | Fan chapter history | Death Bringer - History | Death Bringer chapter (kerlin.de) | `pages/kerlin_chapters/kerlin_3058his_20261217.html` | https://kerlin.de/alt/homepage/3058his.html | Live 20261217005130 | Fan-compiled Gray Death Legion and master timeline history from 3021 to 3058. |
| kerlin_chapters | Fan battle reports | Death Bringer - Chapterfights | Death Bringer chapter (kerlin.de) | `pages/kerlin_chapters/kerlin_3058fig_20261217.html` | https://kerlin.de/alt/homepage/3058fig.html | Live 20261217005130 | Chapterfight records with dates, opponents and results. |
| kerlin_chapters | Fan pilot roster / NPC names | Death Bringer - Bestenliste 3058er | Death Bringer chapter (kerlin.de) | `pages/kerlin_chapters/kerlin_3058ran_20261217.html` | https://kerlin.de/alt/homepage/3058ran.html | Live 20261217005130 | Member/pilot rankings with callsigns and battle results. |
| kerlin_chapters | Fan story index | Death Bringer - Geschichten (stories) | Death Bringer chapter members | `pages/kerlin_chapters/kerlin_3058stor_20261217.html` | https://kerlin.de/alt/homepage/3058stor.html | Live 20261217005130 | Index of fan stories and battle reports, with author credits. |
| kerlin_chapters | Fan chapter / faction | The Reivers (Clan Wolf 4th Striker Cluster chapter, MechForce Germany) | The Reivers chapter (kerlin.de) | `pages/kerlin_chapters/kerlin_clan_20261217.html` | https://kerlin.de/alt/homepage/clan.html | Live 20261217001709 | Fan-made MechForce Germany Clan chapter, formerly Red Death, on the Clan timeline. |
| kerlin_chapters | Fan chapter history | The Reivers - Geschichte des Red Death | The Reivers chapter (kerlin.de) | `pages/kerlin_chapters/kerlin_clanhis_20261217.html` | https://kerlin.de/alt/homepage/clanhis.html | Live 20261217005130 | Fan-written history of the 4th Striker Cluster Red Death/The Reivers with Clan Wolf timeline. |
| kerlin_chapters | Fan battle reports | The Reivers - Chapterfights | The Reivers chapter (kerlin.de) | `pages/kerlin_chapters/kerlin_clanfig_20261217.html` | https://kerlin.de/alt/homepage/clanfig.html | Live 20261217005130 | Chapterfight records with dates, opponents and results. |
| kerlin_chapters | Fan pilot roster / NPC names | The Reivers - Ranking | The Reivers chapter (kerlin.de) | `pages/kerlin_chapters/kerlin_clanran_20261217.html` | https://kerlin.de/alt/homepage/clanran.html | Live 20261217005130 | Member/pilot rankings with callsigns and battle results. |
| kerlin_chapters | Fan story index | The Reivers - Stories | The Reivers chapter members | `pages/kerlin_chapters/kerlin_clanstor_20261217.html` | https://kerlin.de/alt/homepage/clanstor.html | Live 20261217005130 | Index of fan stories and battle reports, with authors including Andre Füssel, Peter Kalich and Markus Kerlin. |
| tarafuse | Fan story | Untitled Story #1 | Tim Rafuse | `pages/tarafuse/tarafuse_story1_20261217.html` | https://www.oocities.org/tarafuse/Story1.html | Live 20261217001705 | First-person fan story featuring Norvan's Mercenaries and its pilots; page says created and maintained by Tim Rafuse. |
| zabutontei | Fan story | ネプチューン・アドベンチャー (Neptune Adventure) | 座布団亭本舗 (Zabutontei Honpo) | `pages/zabutontei/zabutontei_story_ex12_20261217.html` | http://www7b.biglobe.ne.jp/~zabutonteihonpo/syoko/ex_12.html | Live 20261217001711 | Japanese fan short story in the Kurtz series with characters Kurtz, Rio, Dione and Hanae; site calls it secondary BattleTech fiction. |
| zabutontei | Fan story index | 書庫 - クルツシリーズ (Kurtz series index) | 座布団亭本舗 (Zabutontei Honpo) | `pages/zabutontei/zabutontei_syoko_20261217.html` | http://www7b.biglobe.ne.jp/~zabutonteihonpo/syoko.html | Live 20261217001711 | Index of the fan-fiction Kurtz series and related BattleTech short stories; lists characters and story titles. |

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
| Irregulares de Cranston Snord | http://snordirregulars.blogspot.com/ | live, inactive (last post 2011) | archived 2024-12-10 | 16 | Spanish BattleTech blog with fan scenarios, battle reports and the Irregulares de Cranston Snord; all 15 fan scenario/campaign posts archived; still online but quiet since 2011. |
| Rasalhague Libre! | http://meditacionesdeuncaballoloco.blogspot.com/ | live, inactive (last post 2010) | archived 2016-09-09 | 11 | Spanish fan campaign blog; all 10 fan campaign fiction and character posts archived; still online but quiet since 2010. |
| Brick Commander (LEGO BattleTech) | http://brickage.com/ | live, inactive (last updated 2011) | archived 2026-12-16 (live copy) | 10 | Old LEGO BattleTech site; static pages copied live; Star Trek and Star Wars sections skipped. |
| CBT Italia | http://cbt-italia.50webs.com/ | live, old static site (last updated 2008) | archived 2026-12-16 (live copy) | 10 | Old Italian BattleTech site; static pages copied live, plus fan scenario/story PDFs and event report. |
| Successor States fan club | http://successorstates.com/ | live, static (last modified 2018) | archived 2026-12-16 (live copy) | 1 | Old fan club one-page site; copied live. |
| BattleTech Mercenaries archive | https://battletechmercenaries.jcink.net/ | live, read-only archive (last posts 2023) | archived 2023-03-14 and 2022-09-12 (Wayback copy) | 7 | Old forum archive behind a human-verification check; selected Wayback copies saved, including custom contracts, factions and NPC/character index pages. |
| Froggie's BattleTech Page | http://www.ajfroggie.com/battletech/ | live, static (last updated 2007/2010) | archived 2026-12-16 (live copy) | 9 | Old personal BattleTech and AeroTech page; static, no activity for over a year; live copies saved. |
| Dave Fanjoy's Mech Miniature Gallery | https://www.heavygauss.com/ | live, static (last update 2024-08-23) | archived 2026-12-16 (live copy) | 14 | Static BattleTech miniature gallery; last site update 2024-08-23; live copies saved. |
| ISCS Map Archive | https://iscs.teamspam.net/ | live, static (last updated 2003) | archived 2026-12-17 (live copy) | 1 | Old Inner Sphere Cartography Society map archive; map files dated 2002; static page; live copy saved. |
| LosTech Cache | http://www.geocities.ws/jymset/ | live, static (last modified 2011) | archived 2026-12-17 (live copy) | 4 | Old BattleTech fan page and link list on geocities.ws; static since 2011; main page and HPG Uplink link page skipped for Star Trek mention. |
| BattleTech (Japanese Version) review | https://www.oocities.org/telatheon/BTjapver.htm | live, static OoCities copy | archived 2026-12-17 (live copy) | 1 | Review of the 1992 Japanese BattleTech boxed set by David McCulloch; static old page. |
| Tim's BattleTech Page | https://www.oocities.org/tarafuse/battletech.html | live, static OoCities copy | archived 2026-12-17 (live copy) | 2 | Old GeoCities BattleTech fan page with a short story; static; live OoCities copies saved. |
| MekWars | https://www.mekwars.org/ | live, no longer maintained (page last modified 2021) | archived 2026-12-17 (live copy) | 1 | MegaMekNET persistent campaign site; main page last modified 2021; listed as no longer maintained on HPGnet. |
| TWoBT: The World of BattleTech | http://twobt.de/ | live, static legacy site (copyright 1998-2010) | archived 2026-12-17 (live copy) | 3 | Old German BattleTech resource site; no current news; legacy static pages copied live. |
| BT-Chapterhomepage Hamburg Husaren / Death Bringer / The Reivers | https://kerlin.de/alt/homepage/ | live, static (last modified 2012) | archived 2026-12-17 (live copy) | 19 | MechForce Germany chapter page for three chapters; static since 2012; live chapter, history, ranking and story pages saved. |
| BCG3025 | http://www.marimo.or.jp/~fgmaster/bcg/ | live, static paused site | archived 2026-12-17 (live copy) | 6 | Japanese online BattleTech page; paused; static content; linked from Irregulars Japan link page; live copies saved. |
| Zabutontei Honpo (座布団亭本舗) | http://www7b.biglobe.ne.jp/~zabutonteihonpo/index.html | live, static (last update 2012) | archived 2026-12-17 (live copy) | 4 | Japanese BattleTech short story site; quiet since 2012; live copies saved. |
| Mubo-mono no Chosen (〜無謀者の挑戦〜) | http://oruto.s4.xrea.com/ | live, static content (last content change 2014) | archived 2026-12-17 (live copy) | 4 | Japanese BattleTech fan site with Mech Weapon Factory and BT link pages; content static since 2014. |
| Circle moreFUN (サークルmoreFUN) | http://www.eonet.ne.jp/~morefun/top.html | live, static (last modified 2008) | archived 2026-12-17 (live copy) | 4 | Japanese tabletop RPG site with BattleTech / MechWarrior RPG section; static since 2008. |
| Naemniki i piraty vselennoy BattleTech (Наемники и пираты вселенной BattleTech) | https://simonscenturia.narod.ru/ | live, static legacy site | archived 2026-12-17 (live copy) | 4 | Russian BattleTech mercenaries and pirates site; content copyright 2002; static legacy pages. |
| Uralskaya liga Battletech (Уральская лига Battletech) | https://ur-battletech.narod.ru/ | live, static legacy site (news ends 2004) | archived 2026-12-17 (live copy) | 2 | Ural BattleTech League site; news ends 2004; static legacy pages. |
| RDL_NEMO BattleTech card page | http://rdlrussia.chat.ru/Karty00.html | live, static legacy site | archived 2026-12-17 (live copy) | 3 | Russian BattleTech card game page; list exchange updates from 2000; static legacy pages. |
| Gag & Strait Jacket (GSJ) | http://tech.arrow.jp/ | live, static legacy site | archived 2026-12-17 (live copy) | 4 | Japanese BattleTech circle site; main page last updated 2008; wiki last activity 2012; legacy pages copied live. |
| Ron and Randy's LEGO MechWarrior Page | http://www.cyberramp.net/~robertp/mech/ | dead (HTTP 404) | archived 2001-04-14 and 2001-04-28 (Wayback copy) | 3 | 1990s LEGO MechWarrior page; dead; Wayback copies saved. |
| BattleTechnology Magazine | http://www.justplain.com/BattleTechnology/bt.html | dead (HTTP 404) | archived 2007-12-21 and 2008-12-31 (Wayback copy) | 2 | Official BattleTechnology magazine site; dead; Wayback copies saved. |
| BattleMech Designer 9.7 | http://www.goldstate.net/~eramey/BMDFrame.HTM | dead (HTTP 404) | archived 2008 (Wayback copy) | 3 | Old BattleMech Designer software site by Eric Ramey; dead; Wayback copies saved. |
| Masterful Creations | http://www.bs-interactive.com/mc/ | dead (no response) | archived 2007-12-22 and 2008-01-22 (Wayback copy) | 2 | BattleTech software and collection site; dead; Wayback copies saved. |
| Star League Defense Forces Mapping Agency | http://www.stud.ifi.uio.no/~oysteint/ISMP.html | dead (no response) | archived 2002-12-09 (Wayback copy) | 1 | Old Inner Sphere map page by Oystein Tronnes; dead; Wayback copy saved. |
| Imperial Dog (帝国の犬) | http://www005.upp.so-net.ne.jp/ImperialDog/ | dead (no response) | archived 2004-2007 (Wayback copy) | 4 | Japanese BattleTech art, rules and lore site; dead; Wayback copies saved. |
| Ore Mekku @651 (オレめっく@651) | http://hawkwind.mine.nu/megamek/ | dead (no response) | archived 2006-08-13 (Wayback copy) | 1 | Japanese MegaMek localisation site; last updates 2006; dead; Wayback copy saved. |
| Explorer's Column | http://outbound-light.seesaa.net/ | dead (HTTP 404) | archived 2016-05-21 and 2016-05-24 (Wayback copy) | 5 | Japanese BattleTech blog; last posts 2007; dead; archived Event 02 fan scenario and two battle report posts. |
| Classic BattleTech France | http://www.classicbattletech.fr/ | dead (no response) | archived 2007-10-12 and 2007-12-12 (Wayback copy) | 3 | Old French Classic BattleTech site; dead; Wayback copies saved. |
| BorAnTec Enterprises | http://www.borantec.ch/portal/ | dead (no response) | archived 2005-07-27 (Wayback copy) | 1 | Old Swiss official Classic BattleTech site; dead; Wayback copy saved. |
| Nederlandse Classic Battletech website | http://www.battletech.nl/ | parked domain | archived 2007-10-17 and 2007-12-21 (Wayback copy) | 2 | Old Dutch official Classic BattleTech site; domain parked; Wayback copies saved. |
| Classicbattletech.es | http://www.classicbattletech.es/ | dead (HTTP 503) | archived 2009-12-18 and 2009-12-19 (Wayback copy) | 2 | Old Spanish BattleTech resource site; dead; Wayback copies saved. |
| BattleTech Deutschland | http://www.battletech.info/ | dead (no response) | archived 2008-04-24 and 2008-08-28 (Wayback copy) | 2 | Old German BattleTech Deutschland site; dead; Wayback copies saved. |
| Official Russian BattleTech Site | http://www.battletech.ru/main.php | dead (no response) | archived 2007-07-17 and 2007-12-23 (Wayback copy) | 2 | Old official Russian BattleTech site; dead; Wayback copies saved. |
| BattleTech Online Sourcebook | http://members.aol.com/fnoor/bos.html | dead (old AOL page gone; HTTP 200 generic page) | archived 2007-12-18 (Wayback copy) | 11 | Old BattleTech Online Sourcebook page; dead; Wayback copy saved. |

## Checked but not archived in this pass

| Site | URL | Live status | Archive status | Notes |
|---|---|---|---|---|
| NerdGoblin BattleTech article | http://nerdgoblin.com/battletech-game-armoured-combat/ | dead (HTTP 404) | no Wayback capture found | Old BattleTech article; dead; no Wayback copy found. |
| The BattleTech State blog | http://www.thebattletechstate.com/ | dead (no response) | no Wayback capture found | Old BattleTech blog; dead; no Wayback copy found. |
| The Inner Sphere | http://theinnersphere.net/ | parked / lander | no old content capture found | Domain parked; no old content found in this pass. |
| Pryde Rock Industries | http://pryderockindustries.com/ | dead (HTTP 404) | already covered in docs/archive-org-archaeology-dig.md | Not repeated in this pass. |
| ci-n.com BattleTech mirror | http://ci-n.com/~jcampbel/rpgs/battletech/ | live mirror | already covered in docs/archive-org-archaeology-dig.md | Not repeated in this pass. |
| Mercenary's Star | http://mercs.web.fc2.com/ | live, active (news 2026-12-13) | not archived in this pass | Old Japanese BattleTech site; news updated on 2026-12-13, so it is active. |
| MechForce Germany | https://mechforce.de/ | live, active (news 2026-12-16) | not archived in this pass | German BattleTech association; current news from 2026-12-16; active. |
| Solaris VII Poland | https://solaris7.pl/ | live, active (posts 2025) | not archived in this pass | Polish BattleTech portal; recent posts from 2025; active. |
| Gunheds-Siebengebirge | http://gunheds-siebengebirge.npage.de/ | dead (HTTP 404) | no Wayback capture found | Old German BattleDroids model site; dead; no Wayback capture found in this pass. |
| MechWarrior in Russia | http://mechwarrior.org/ | domain repurposed (HTTP 200) | not archived in this pass | Old Russian MechWarrior site; domain now serves unrelated casino spam; not archived in this pass. |
| DropshipCommand | http://www.dropshipcommand.com/ | domain repurposed (HTTP 200) | not archived in this pass | Old BattleTech site; domain now serves a dropshipping blog; not archived in this pass. |
| Virtual World Entertainment | http://www.virtualworld.com/ | domain parked for sale (HTTP 200) | not archived in this pass | Old BattleTech Virtual World site; domain is for sale; not archived in this pass. |
| mwda.de | http://www.mwda.de/ | domain repurposed (HTTP 200) | not archived in this pass | Old German MechWarrior: Dark Age site; domain now serves a price comparison page; not archived in this pass. |
| BattleTech.de | http://battletech.de/ | different live site (HTTP 200) | not archived in this pass | Old official German BattleTech domain now redirects to Ulisses Spiele; not archived in this pass. |
| BattleTech.at | http://www.battletech.at/ | under construction (HTTP 200) | not archived in this pass | Old Austrian BattleTech site address; now an under-construction page; not archived in this pass. |
| BattleTech Austria (battletech-tw.at) | http://battletech-tw.at/ | JavaScript-only page (HTTP 200) | not archived in this pass | Old Austrian site address; page requires JavaScript and has no readable content; not archived in this pass. |
| Thudgun BattleTech Omnis | http://www.thudgun.com/BTech/Omnis.html | dead (no response) | not archived in this pass | Old OmniMech page; dead; not archived in this pass. |
| Armageddon Unlimited (wolvesau.net) | http://www.wolvesau.net/ | dead (no response) | not archived in this pass | Old BattleTech fan site by Paul Emerson; dead; not archived in this pass. |
| MechWarrior Universe (mwuniverse.de) | http://www.mwuniverse.de/ | dead (no response) | not archived in this pass | Old German MechWarrior site; dead; checked Wayback capture was empty; not archived in this pass. |
| MWRealms | http://www.mwrealms.com/ | blocked (HTTP 403 Cloudflare) | not archived in this pass | MechWarrior community site; live status blocked by Cloudflare; not archived in this pass. |
| Mechground | http://www.mechground.com/ | server error (HTTP 508 resource limit) | not archived in this pass | Old BattleTech site; live server returns resource limit; not archived in this pass. |
| DakGallery | http://www.luckshire.com/flealord/dakgallery/DakGalleryHome.htm | blocked (HTTP 403 Cloudflare) | not archived in this pass | Old BattleTech art gallery; live status blocked by Cloudflare; not archived in this pass. |

## Saved pages

| Site | Local path | Title | Capture / fetch | Source | Bytes | Source URL |
|---|---|---|---|---|---:|---|
| battletechuniverse | `pages/battletechuniverse/btu_main_20251026.html` | Battletech Universe - HPG uplink | 20251026042811 | Wayback | 44034 | http://www.battletechuniverse.org/ |
| battletechuniverse | `pages/battletechuniverse/btu_roundtable_20251105.html` | The Battletech Roundtable - Battletech Universe | 20251105174024 | Wayback | 137462 | https://www.battletechuniverse.org/viewforum.php?sid=ba2b9e707337bf67fc8d7506879c2d30&f=1 |
| battletechuniverse | `pages/battletechuniverse/btu_comstar_20251105.html` | Battletech Universe - COMSTAR HPG UPLINK | 20251105165001 | Wayback | 23871 | https://www.battletechuniverse.org/viewforum.php?sid=ba2b9e707337bf67fc8d7506879c2d30&f=104 |
| battletechuniverse | `pages/battletechuniverse/btu_newsdesk_20251105.html` | ComStar NewsDesk Discussions - Battletech Universe | 20251105164415 | Wayback | 126124 | https://www.battletechuniverse.org/viewforum.php?sid=fe800d63aab8ee4c2cf6c383fdbeb035&f=72 |
| battletechuniverse | `pages/battletechuniverse/btu_2003_body.html` | Welcome to BattletechUniverse.org | 20030204141646 | Wayback | 8199 | http://www.battletechuniverse.org:80/bodyframe.htm |
| lordsofthebattlefield | `pages/lordsofthebattlefield/lotb_index_20210714.html` | Lords of the Battlefield - Index page | 20210714023902 | Wayback | 33244 | http://www.lordsofthebattlefield.com/forum/index.php |
| lordsofthebattlefield | `pages/lordsofthebattlefield/lotb_news_20160119.html` | Lords of the Battlefield - View forum - News and Announcements | 20160119122746 | Wayback | 61804 | http://www.lordsofthebattlefield.com/forum/viewforum.php?f=44 |
| lordsofthebattlefield | `pages/lordsofthebattlefield/lotb_lander_20120106.html` | Lords of the Battlefield - Battletech | 20120106025435 | Wayback | 748 | http://www.lordsofthebattlefield.com/ |
| lordsofthebattlefield | `pages/lordsofthebattlefield/lotb_index_20010201.html` | Lords of the Battlefield - Battletech - Index | 20010201090200 | Wayback | 28026 | http://www.lordsofthebattlefield.com:80/ |
| classicbattletech | `pages/classicbattletech/cbt_main_20011026.html` | Fantasy Production's Official Classic Battletech Site | 20011026004212 | Wayback | 8893 | http://www.classicbattletech.com/ |
| classicbattletech | `pages/classicbattletech/cbt_forums_20080311.html` | CLASSICBATTLETECH.COM - Index | 20080311143754 | Wayback | 73950 | http://www.classicbattletech.com:80/forums/ |
| classicbattletech | `pages/classicbattletech/cbt_forumarchive_20101012.html` | CLASSICBATTLETECH.COM - Index | 20101012180351 | Wayback | 71309 | http://www.classicbattletech.com:80/forumarchive/ |
| solaris7 | `pages/solaris7/s7_main_20071011.html` | Solaris7 - Classic Battletech Community | 20071011163217 | Wayback | 37361 | http://solaris7.com/ |
| solaris7 | `pages/solaris7/s7_new_additions_20150419.html` | New Additions | 20150419012903 | Wayback | 17658 | http://www.solaris7.com:80/NewAdditions.asp |
| solaris7 | `pages/solaris7/s7_projects_20090228.html` | Project List | 20090228192156 | Wayback | 14340 | http://www.solaris7.com:80/Projects/ProjectList.asp |
| solaris7 | `pages/solaris7/s7_armory_20050128.html` | Solaris7 Things And Stuff Armory | 20050128214253 | Wayback | 13084 | http://solaris7.com:80/Armory/ArmoryInfo.asp?ID=59 |
| battlecorps | `pages/battlecorps/bc_main_20031020.html` | BattleCorps | 20031020184810 | Wayback | 12622 | http://www.battlecorps.com/ |
| battlecorps | `pages/battlecorps/bc2_main_20040806.html` | BattleCorps:/ | 20040806025039 | Wayback | 16949 | http://www.battlecorps.com/BC2/ |
| battlecorps | `pages/battlecorps/bc2_main_20161120.html` | BattleCorps:/ | 20161120183641 | Wayback | 21546 | http://www.battlecorps.com:80/BC2/ |
| bg_battletech | `pages/bg_battletech/bg_main_20111029.html` | BattleTech: The Board Game | 20111029035901 | Wayback | 38153 | http://bg.battletech.com/ |
| mechwarrior4 | `pages/mechwarrior4/mw4_intro_20030212.html` | intro | 20030212170141 | Wayback | 765 | http://mechwarrior4.com:80/ |
| austinnewberry | `pages/austinnewberry/austin_battletech_20170119.html` | Battletech \| Austin Newberry | 20170119205209 | Wayback | 55501 | https://austinnewberry.com/gaming-articles/battletech/ |
| klinktastic | `pages/klinktastic/klink_main_20260213.html` | Mechwarrior Klinktastic - A Blog about Battletech | 20260213192146 | Wayback | 48046 | http://klinktastic.blogspot.com/ |
| plustentoawesome | `pages/plustentoawesome/plus10_main_20260114.html` | Plus Ten to AWESOME! | 20260114054509 | Wayback | 174043 | https://plustentoawesome.blogspot.com/ |
| snordirregulars | `pages/snordirregulars/snord_main_20241210.html` | IRREGULARES DE CRANSTON SNORD | 20241210082047 | Wayback | 68310 | https://snordirregulars.blogspot.com/ |
| rasalhague_libre | `pages/rasalhague_libre/rasal_main_20160909.html` | Rasalhague Libre! | 20160909080014 | Wayback | 63088 | http://meditacionesdeuncaballoloco.blogspot.com/ |
| brickage | `pages/brickage/brickage_main_20261216.html` | Brick Commander | 20261216211519 | Live | 989 | http://brickage.com/ |
| brickage | `pages/brickage/brickage_selection_20261216.html` | index-selection | 20261216211520 | Live | 5275 | http://brickage.com/indexselection.htm |
| brickage | `pages/brickage/brickage_cbt_20261216.html` | Brick Commander | 20261216211520 | Live | 1503 | http://brickage.com/BC-CBT.htm |
| brickage | `pages/brickage/brickage_menuframe_20261216.html` | nav_menu | 20261216211521 | Live | 4377 | http://brickage.com/menuframe.htm |
| brickage | `pages/brickage/brickage_mechmenu_20261216.html` | mechmenu | 20261216211522 | Live | 5054 | http://brickage.com/mechmenu.htm |
| brickage | `pages/brickage/brickage_vehicles_20261216.html` | vehicles | 20261216211522 | Live | 37366 | http://brickage.com/vehicles.htm |
| brickage | `pages/brickage/brickage_aerospace_20261216.html` | aerospace | 20261216211523 | Live | 9783 | http://brickage.com/aerospace.htm |
| brickage | `pages/brickage/brickage_structures_20261216.html` | Structures | 20261216211524 | Live | 55297 | http://brickage.com/structures.htm |
| brickage | `pages/brickage/brickage_download_20261216.html` | download | 20261216211525 | Live | 186287 | http://brickage.com/download.htm |
| brickage | `pages/brickage/brickage_links_20261216.html` | links | 20261216211527 | Live | 28486 | http://brickage.com/links.htm |
| cbt_italia | `pages/cbt_italia/cbt_italia_main_20261216.html` | Classic Battletech Italia | 20261216211528 | Live | 12682 | http://cbt-italia.50webs.com/ |
| cbt_italia | `pages/cbt_italia/cbt_italia_oldnews_20261216.html` | Vecchie news | 20261216211529 | Live | 25258 | http://cbt-italia.50webs.com/Oldnews.html |
| cbt_italia | `pages/cbt_italia/cbt_italia_downloads_20261216.html` | Downloads | 20261216211529 | Live | 12293 | http://cbt-italia.50webs.com/Downloads.html |
| cbt_italia | `pages/cbt_italia/cbt_italia_jihad2_20261216.html` | La Sfera in fiamme | 20261216211529 | Live | 26597 | http://cbt-italia.50webs.com/Jihad2.html |
| cbt_italia | `pages/cbt_italia/cbt_italia_jihad3_20261216.html` | Bersaglio: Mercenari | 20261216211530 | Live | 12687 | http://cbt-italia.50webs.com/Jihad3.html |
| cbt_italia | `pages/cbt_italia/cbt_italia_battlechat_20261216.html` | BattleChat | 20261216211530 | Live | 29382 | http://cbt-italia.50webs.com/BattleChat.html |
| cbt_italia | `pages/cbt_italia/cbt_italia_newsletter_20261216.html` | Newsletter Classic Battletech Italia | 20261216211530 | Live | 3449 | http://cbt-italia.50webs.com/Newsletter.html |
| cbt_italia | `pages/cbt_italia/cbt_italia_report_20261216.html` | Report MiniMod | 20261216211531 | Live | 15570 | http://cbt-italia.50webs.com/Report.html |
| successorstates | `pages/successorstates/successorstates_main_20261216.html` | Successor States BattleTech/MechWarrior Fan Club | 20261216211531 | Live | 4046 | http://successorstates.com/ |
| ajfroggie | `pages/ajfroggie/ajfroggie_main_20261216.html` | Dropshuttle to Tancredi IV (Battletech page) | 20261216211531 | Live | 4657 | http://www.ajfroggie.com/battletech/ |
| ajfroggie | `pages/ajfroggie/ajfroggie_at2_20261216.html` | Froggie's Aerotech 2 Depot | 20261216211532 | Live | 5836 | http://www.ajfroggie.com/battletech/at2/ |
| ajfroggie | `pages/ajfroggie/ajfroggie_at2_optional_20261216.html` | Optional Aerotech 2 Rules and Equipment | 20261216211532 | Live | 18119 | http://www.ajfroggie.com/battletech/at2/at2-optional.htm |
| ajfroggie | `pages/ajfroggie/ajfroggie_at2_escape_20261216.html` | Froggie's Escape Pods and Lifeboats | 20261216211532 | Live | 8951 | http://www.ajfroggie.com/battletech/at2/escape-lifeboat.htm |
| ajfroggie | `pages/ajfroggie/ajfroggie_btlinks_20261216.html` | Superhighway On-ramp (Interesting Links) | 20261216211533 | Live | 4866 | http://www.ajfroggie.com/battletech/btlinks.htm |
| ajfroggie | `pages/ajfroggie/ajfroggie_rgm_20261216.html` | rec.games.mecha page | 20261216211533 | Live | 4747 | http://www.ajfroggie.com/battletech/rgm/ |
| ajfroggie | `pages/ajfroggie/ajfroggie_rgm_omnirefit_20261216.html` | Omnimech Refit Kit | 20261216211534 | Live | 13474 | http://www.ajfroggie.com/battletech/rgm/omni-refit-kit.htm |
| ajfroggie | `pages/ajfroggie/ajfroggie_mechs_20261216.html` | Froggie's Mech Designs | 20261216211534 | Live | 5289 | http://www.ajfroggie.com/battletech/mechs/ |
| ajfroggie | `pages/ajfroggie/ajfroggie_mechs_hbk6x_20261216.html` | HBK-6X Hunchback | 20261216211534 | Live | 11649 | http://www.ajfroggie.com/battletech/mechs/hbk-6x.htm |
| heavygauss | `pages/heavygauss/heavygauss_main_20261216.html` | Dave Fanjoy's Mech Miniature Gallery | 20261216211535 | Live | 417 | https://www.heavygauss.com/ |
| heavygauss | `pages/heavygauss/heavygauss_contents_20261216.html` | Contents page | 20261216211535 | Live | 1386 | https://www.heavygauss.com/Contents.html |
| heavygauss | `pages/heavygauss/heavygauss_home_20261216.html` | Dave Fanjoy: Mech Miniature Gallery | 20261216211535 | Live | 14209 | https://www.heavygauss.com/Main.html |
| heavygauss | `pages/heavygauss/heavygauss_light_20261216.html` | Dave Fanjoy: Mech Miniature Gallery | 20261216211536 | Live | 4958 | https://www.heavygauss.com/Light.html |
| heavygauss | `pages/heavygauss/heavygauss_medium_20261216.html` | Dave Fanjoy: Mech Miniature Gallery | 20261216211536 | Live | 5436 | https://www.heavygauss.com/Medium.html |
| heavygauss | `pages/heavygauss/heavygauss_heavy_20261216.html` | Dave Fanjoy: Mech Miniature Gallery | 20261216211537 | Live | 4690 | https://www.heavygauss.com/Heavy.html |
| heavygauss | `pages/heavygauss/heavygauss_assault_20261216.html` | Dave Fanjoy: Mech Miniature Gallery | 20261216211537 | Live | 5648 | https://www.heavygauss.com/Assault.html |
| heavygauss | `pages/heavygauss/heavygauss_droids_20261216.html` | Dave Fanjoy: Mech Miniature Gallery | 20261216211538 | Live | 3991 | https://www.heavygauss.com/Droids.html |
| heavygauss | `pages/heavygauss/heavygauss_other_20261216.html` | Dave Fanjoy: Mech Miniature Gallery | 20261216211538 | Live | 6606 | https://www.heavygauss.com/Other.html |
| heavygauss | `pages/heavygauss/heavygauss_museum_20261216.html` | Dave Fanjoy: Mech Miniature Gallery | 20261216211539 | Live | 3245 | https://www.heavygauss.com/Museum.html |
| heavygauss | `pages/heavygauss/heavygauss_custom_20261216.html` | Dave Fanjoy: Mech Miniature Gallery | 20261216211539 | Live | 3468 | https://www.heavygauss.com/Custom.html |
| heavygauss | `pages/heavygauss/heavygauss_auction_20261216.html` | Mech Gallery Page | 20261216211539 | Live | 1789 | https://www.heavygauss.com/Auction.html |
| heavygauss | `pages/heavygauss/heavygauss_links_20261216.html` | Mech Miniature Gallery Links | 20261216211540 | Live | 2477 | https://www.heavygauss.com/Links.html |
| heavygauss | `pages/heavygauss/heavygauss_howto_20261216.html` | Dave Fanjoy: Mech Miniature Gallery | 20261216211540 | Live | 1707 | https://www.heavygauss.com/Howto.html |
| battletechmercenaries | `pages/battletechmercenaries/btm_main_20230314.html` | Battletech-Mercenaries | 20230314190145 | Wayback | 83045 | https://battletechmercenaries.jcink.net/ |
| battletechmercenaries | `pages/battletechmercenaries/btm_index_20220509.html` | Battletech-Mercenaries | 20220509035551 | Wayback | 83414 | https://battletechmercenaries.jcink.net/index.php?act=idx |
| battletechmercenaries | `pages/battletechmercenaries/btm_forum47_20230311.html` | Battletech-Mercenaries -> Design Contest: Small Craft | 20230311115747 | Wayback | 38798 | https://battletechmercenaries.jcink.net/index.php?showforum=47 |
| battletechmercenaries | `pages/battletechmercenaries/btm_topic251_20220912.html` | Battletech-Mercenaries -> Supplemental Contract - Cs-coz-02-ex Comstar Clan Occupied Zone Minor Raid | 20220912213126 | Wayback | 50468 | https://battletechmercenaries.jcink.net/index.php?showtopic=251 |
| iscs | `pages/iscs/iscs_main_20261217.html` | TCS - Inner Sphere Cartography Society Archive | 20261217001705 | Live | 14218 | https://iscs.teamspam.net/ |
| lostech_cache | `pages/lostech_cache/lostech_cache_castlebrian_20261217.html` | Castle Brian | 20261217001705 | Live | 11939 | http://www.geocities.ws/jymset/castlebrian.html |
| lostech_cache | `pages/lostech_cache/lostech_cache_lg4ever_20261217.html` | Lost and Gone Forever | 20261217001705 | Live | 7022 | http://www.geocities.ws/jymset/lg4ever.html |
| lostech_cache | `pages/lostech_cache/lostech_cache_holotank_20261217.html` | Holo-Tank | 20261217001705 | Live | 10641 | http://www.geocities.ws/jymset/holotank.html |
| lostech_cache | `pages/lostech_cache/lostech_cache_kooken_20261217.html` | Kooken's Pleasure Pit | 20261217001705 | Live | 4628 | http://www.geocities.ws/jymset/kooken.html |
| telatheon | `pages/telatheon/telatheon_btjapver_20261217.html` | BattleTech (Japanese Version) | 20261217001705 | Live | 13157 | https://www.oocities.org/telatheon/BTjapver.htm |
| tarafuse | `pages/tarafuse/tarafuse_battletech_20261217.html` | BattleTech | 20261217001705 | Live | 9016 | https://www.oocities.org/tarafuse/battletech.html |
| tarafuse | `pages/tarafuse/tarafuse_story1_20261217.html` | Untitled Story #1 | 20261217001705 | Live | 21995 | https://www.oocities.org/tarafuse/Story1.html |
| mekwars | `pages/mekwars/mekwars_main_20261217.html` | MekWars - Classic BattleTech | 20261217001705 | Live | 14775 | https://www.mekwars.org/ |
| twobt | `pages/twobt/twobt_main_20261217.html` | TWoBT: The World of BattleTech | 20261217001705 | Live | 11526 | http://twobt.de/ |
| twobt | `pages/twobt/twobt_news_20261217.html` | TWoBT: News | 20261217001709 | Live | 7629 | http://twobt.de/392.0.html |
| twobt | `pages/twobt/twobt_software_20261217.html` | TWoBT: TWoBT-Software | 20261217001709 | Live | 8160 | http://twobt.de/1011.0.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_main_20261217.html` | BT-Chapterhomepage "Hamburg Husaren"-"Death Bringer"-"The Reivers" | 20261217001709 | Live | 1350 | https://kerlin.de/alt/homepage/ |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_hallo_20261217.html` | Begrüßungsseite der Hamburger MechForce Chapter Hamburg Husaren; Death Bringer und The Reivers | 20261217001709 | Live | 2461 | https://kerlin.de/alt/homepage/hallo.htm |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_3028_20261217.html` | 3031 Hamburg Husaren MechForce Germany Chapter | 20261217001709 | Live | 1964 | https://kerlin.de/alt/homepage/3028.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_3058_20261217.html` | Death Bringer - Chapter der MechForce Germeny e.V. | 20261217001709 | Live | 1739 | https://kerlin.de/alt/homepage/3058.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_clan_20261217.html` | The Reivers - Chapter der MechForce Germany e.V. | 20261217001709 | Live | 1975 | https://kerlin.de/alt/homepage/clan.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_links_20261217.html` | Homepage der MechForce Chapter Hamburg Husaren; Death Bringer und The Reivers - Links | 20261217001709 | Live | 3832 | https://kerlin.de/alt/homepage/links.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_update_20261217.html` | Hamburg Husaren; The Reivers und Death Bringer - Hier werden die Updates aufgelistet | 20261217001710 | Live | 5921 | https://kerlin.de/alt/homepage/halloupdate.html |
| bcg3025 | `pages/bcg3025/bcg3025_main_20261217.html` | BCG3025 | 20261217001710 | Live | 403 | http://www.marimo.or.jp/~fgmaster/bcg/ |
| bcg3025 | `pages/bcg3025/bcg3025_frame_20261217.html` | ＢＣＧ３０２５ | 20261217001710 | Live | 2333 | http://www.marimo.or.jp/~fgmaster/bcg/frame.htm |
| bcg3025 | `pages/bcg3025/bcg3025_setsumei_20261217.html` | ＢＣＧの説明 | 20261217001710 | Live | 1598 | http://www.marimo.or.jp/~fgmaster/bcg/setsumei.htm |
| bcg3025 | `pages/bcg3025/bcg3025_list_20261217.html` | データ集 | 20261217001710 | Live | 30558 | http://www.marimo.or.jp/~fgmaster/bcg/list.htm |
| bcg3025 | `pages/bcg3025/bcg3025_tank_20261217.html` | オフィシャルの戦車など | 20261217001710 | Live | 8911 | http://www.marimo.or.jp/~fgmaster/bcg/tank.htm |
| bcg3025 | `pages/bcg3025/bcg3025_original0_20261217.html` | オリジナルメック番外編 | 20261217001710 | Live | 99241 | http://www.marimo.or.jp/~fgmaster/bcg/original0.htm |
| zabutontei | `pages/zabutontei/zabutontei_main_20261217.html` | 座布団亭本舗 | 20261217001710 | Live | 3707 | http://www7b.biglobe.ne.jp/~zabutonteihonpo/index.html |
| zabutontei | `pages/zabutontei/zabutontei_syoko_20261217.html` | 書 庫 | 20261217001711 | Live | 13182 | http://www7b.biglobe.ne.jp/~zabutonteihonpo/syoko.html |
| zabutontei | `pages/zabutontei/zabutontei_link_20261217.html` | リンク | 20261217001711 | Live | 2192 | http://www7b.biglobe.ne.jp/~zabutonteihonpo/link.html |
| zabutontei | `pages/zabutontei/zabutontei_story_ex12_20261217.html` | ネプチューン・アドベンチャー | 20261217001711 | Live | 60759 | http://www7b.biglobe.ne.jp/~zabutonteihonpo/syoko/ex_12.html |
| oruto | `pages/oruto/oruto_main_20261217.html` | 〜無謀者の挑戦〜 | 20261217001711 | Live | 925 | http://oruto.s4.xrea.com/ |
| oruto | `pages/oruto/oruto_index2_20261217.html` | 〜無謀者の挑戦〜母屋 | 20261217001711 | Live | 5349 | http://oruto.s4.xrea.com/index2.html |
| oruto | `pages/oruto/oruto_mech_20261217.html` | メックウェポンファクトリー | 20261217001711 | Live | 2798 | http://oruto.s4.xrea.com/mech/mech.html |
| oruto | `pages/oruto/oruto_btlink_20261217.html` | ＢＴＬＩＮＫ | 20261217001711 | Live | 2759 | http://oruto.s4.xrea.com/btlink.html |
| morefun | `pages/morefun/morefun_main_20261217.html` | サークルmoreＦＵＮ top | 20261217001711 | Live | 1195 | http://www.eonet.ne.jp/~morefun/top.html |
| morefun | `pages/morefun/morefun_contents_20261217.html` | こんてんつ | 20261217001711 | Live | 1315 | http://www.eonet.ne.jp/~morefun/contents.html |
| morefun | `pages/morefun/morefun_trpg_20261217.html` | テーブルトーク | 20261217001711 | Live | 687 | http://www.eonet.ne.jp/~morefun/trpg.html |
| morefun | `pages/morefun/morefun_reference_20261217.html` | 参考サイト＆資料 | 20261217001712 | Live | 2660 | http://www.eonet.ne.jp/~morefun/reference.html |
| simonscenturia | `pages/simonscenturia/simons_main_20261217.html` | Наемники и пираты вселенной BattleTech | 20261217001712 | Live | 6603 | https://simonscenturia.narod.ru/ |
| simonscenturia | `pages/simonscenturia/simons_main_htm_20261217.html` | Наемники и пираты. Добро пожаловать! | 20261217001712 | Live | 8018 | https://simonscenturia.narod.ru/main.htm |
| simonscenturia | `pages/simonscenturia/simons_news_20261217.html` | Наемники и пираты. Новости. | 20261217001712 | Live | 17503 | https://simonscenturia.narod.ru/news.htm |
| simonscenturia | `pages/simonscenturia/simons_kurgan_20261217.html` | Наемники и пираты. Курганский BattleTech. | 20261217001712 | Live | 6299 | https://simonscenturia.narod.ru/kurgan_bt.htm |
| ur_battletech | `pages/ur_battletech/ur_battletech_main_20261217.html` | Уральская лига Battletech | 20261217001712 | Live | 5941 | https://ur-battletech.narod.ru/ |
| ur_battletech | `pages/ur_battletech/ur_battletech_news_20261217.html` | Уральская лига Battletech | 20261217001713 | Live | 22935 | https://ur-battletech.narod.ru/news.htm |
| rdl_nemo | `pages/rdl_nemo/rdl_nemo_main_20261217.html` | RDL_NEMO | 20261217001713 | Live | 2643 | http://rdlrussia.chat.ru/Karty00.html |
| rdl_nemo | `pages/rdl_nemo/rdl_nemo_karty01_20261217.html` | RDL_NEMO | 20261217001713 | Live | 3234 | http://rdlrussia.chat.ru/Karty01.html |
| rdl_nemo | `pages/rdl_nemo/rdl_nemo_karty02_20261217.html` | RDL_NEMO | 20261217001713 | Live | 6705 | http://rdlrussia.chat.ru/Karty02.html |
| gsj | `pages/gsj/gsj_main_20261217.html` | Gag & Strait Jacket 準備ページ | 20261217001713 | Live | 6792 | http://tech.arrow.jp/ |
| gsj | `pages/gsj/gsj_bcg_20261217.html` | BCG3025保存コンテンツ | 20261217001713 | Live | 2222 | http://tech.arrow.jp/bcg/index.html |
| gsj | `pages/gsj/gsj_suzuki_20261217.html` | M-SUZUKI_blog | 20261217001713 | Live | 17356 | http://tech.arrow.jp/suzuki/ |
| gsj | `pages/gsj/gsj_wiki_20261217.html` | FrontPage - GSJ-Wiki | 20261217001713 | Live | 9013 | http://tech.arrow.jp/wiki3_6_2/wiki.cgi |
| cyberramp | `pages/cyberramp/cyberramp_main_20010428.html` | Ron and Randy's LEGO MechWarrior Page | 20010428070115 | Wayback | 9050 | http://www.cyberramp.net/~robertp/mech/ |
| cyberramp | `pages/cyberramp/cyberramp_atlas_20010414.html` | Atlas | 20010414010850 | Wayback | 2404 | http://www.cyberramp.net/~robertp/mech/atlas.htm |
| cyberramp | `pages/cyberramp/cyberramp_timber_20010414.html` | Timber Wolf | 20010414003545 | Wayback | 2824 | http://www.cyberramp.net/~robertp/mech/timber.htm |
| justplain_battletech | `pages/justplain_battletech/justplain_battletech_main_20071221.html` | BattleTechnology Magazine | 20071221211826 | Wayback | 7073 | http://www.justplain.com/BattleTechnology/bt.html |
| justplain_battletech | `pages/justplain_battletech/justplain_battletech_issue01_20081231.html` | BattleTechnology | 20081231090841 | Wayback | 1750 | http://www.justplain.com/BattleTechnology/btwords/bt01.html |
| bmdframe | `pages/bmdframe/bmdframe_main_20080102.html` | BattleMech Designer 9.7 | 20080102155441 | Wayback | 213 | http://www.goldstate.net/~eramey/BMDFrame.HTM |
| bmdframe | `pages/bmdframe/bmdframe_bmd_20080617.html` | BattleMech Designer 9.7 | 20080617121841 | Wayback | 14940 | http://www.goldstate.net/~eramey/bmd.HTM |
| bmdframe | `pages/bmdframe/bmdframe_top_20080905.html` | Download BattleMech Designer | 20080905104751 | Wayback | 584 | http://www.goldstate.net/~eramey/BMDTop.htm |
| masterful_creations | `pages/masterful_creations/masterful_main_20071222.html` | Masterful Creations | 20071222045335 | Wayback | 2272 | http://www.bs-interactive.com/mc/ |
| masterful_creations | `pages/masterful_creations/masterful_toe_20080122.html` | Masterful Creations - TO&E | 20080122150040 | Wayback | 3343 | http://www.bs-interactive.com/mc/toe/toe.html |
| sldf_mapping | `pages/sldf_mapping/sldf_main_20021209.html` | Star League Defense Forces Mapping Agency | 20021209115557 | Wayback | 7306 | http://www.stud.ifi.uio.no/~oysteint/ISMP.html |
| imperialdog | `pages/imperialdog/imperialdog_main_20070118.html` | 帝国の犬 | 20070118194428 | Wayback | 22742 | http://www005.upp.so-net.ne.jp/ImperialDog/ |
| imperialdog | `pages/imperialdog/imperialdog_whats_20051120.html` | IMPERIAL DOG-BATTLETECH CONTENTS/What`s BATTLETECH? | 20051120064537 | Wayback | 25180 | http://www005.upp.so-net.ne.jp/ImperialDog/pages/whats.html |
| imperialdog | `pages/imperialdog/imperialdog_rule_20051023.html` | IMPERIAL DOG-BATTLETECH CONTENTS/RULE TOP | 20051023090602 | Wayback | 41772 | http://www005.upp.so-net.ne.jp/ImperialDog/pages/rule/rulehead.html |
| imperialdog | `pages/imperialdog/imperialdog_bti_20040821.html` | IMPERIAL DOG-BATTLETECH CONTENTS/ILLUSTRATION TOP | 20040821224037 | Wayback | 13312 | http://www005.upp.so-net.ne.jp/ImperialDog/pages/bti/btihead.html |
| ore_mekku | `pages/ore_mekku/ore_mekku_main_20060813.html` | オレめっく@651 | 20060813183928 | Wayback | 4366 | http://hawkwind.mine.nu/megamek/ |
| explorers_column | `pages/explorers_column/explorers_column_main_20160521.html` | Explorer's Column | 20160521015954 | Wayback | 29974 | http://outbound-light.seesaa.net/ |
| explorers_column | `pages/explorers_column/explorers_column_200709_20160524.html` | 2007年09月: Explorer's Column | 20160524093209 | Wayback | 29074 | http://outbound-light.seesaa.net/archives/200709-1.html |
| classicbattletech_fr | `pages/classicbattletech_fr/cbt_fr_main_20071212.html` | Classic Battletech france - Accueil | 20071212011212 | Wayback | 13694 | http://www.classicbattletech.fr/ |
| classicbattletech_fr | `pages/classicbattletech_fr/cbt_fr_about_20071012.html` | Classic Battletech france - Licenses Battletech.fr | 20071012182124 | Wayback | 12710 | http://www.classicbattletech.fr/content/view/5/6/ |
| classicbattletech_fr | `pages/classicbattletech_fr/cbt_fr_news_20071012.html` | Classic Battletech france - News | 20071012182220 | Wayback | 9805 | http://www.classicbattletech.fr/content/section/1/2/ |
| borantec | `pages/borantec/borantec_main_20050727.html` | BorAnTec Enterprises - Die offizielle Schweizer Classic Battletech Seite | 20050727012003 | Wayback | 42536 | http://www.borantec.ch/portal/ |
| battletech_nl | `pages/battletech_nl/battletech_nl_main_20071221.html` | Welkom bij de Nederlandse Classic Battletech website. | 20071221212658 | Wayback | 8582 | http://www.battletech.nl/ |
| battletech_nl | `pages/battletech_nl/battletech_nl_products_20071017.html` | battletech producten | 20071017235818 | Wayback | 7094 | http://www.battletech.nl/index.php?category=battletech |
| classicbattletech_es | `pages/classicbattletech_es/cbt_es_main_20091218.html` | Classicbattletech.es | 20091218044205 | Wayback | 42870 | http://www.classicbattletech.es/ |
| classicbattletech_es | `pages/classicbattletech_es/cbt_es_about_20091219.html` | Classicbattletech.es » Quienes somos | 20091219191017 | Wayback | 23376 | http://www.classicbattletech.es/?page_id=2 |
| battletech_info | `pages/battletech_info/bt_info_main_20080828.html` | BattleTech Deutschland :: Die Welt des 31. Jahrhunderts | 20080828060128 | Wayback | 12686 | http://www.battletech.info/ |
| battletech_info | `pages/battletech_info/bt_info_downloads_20080424.html` | BattleTech Deutschland :: Downloads zu Battletech | 20080424105119 | Wayback | 25664 | http://www.battletech.info/?tpl=downloads |
| battletech_ru | `pages/battletech_ru/bt_ru_main_20071223.html` | Official Russian BattleTech Site | 20071223023946 | Wayback | 10602 | http://www.battletech.ru/main.php |
| battletech_ru | `pages/battletech_ru/bt_ru_about_20070717.html` | Official Russian BattleTech Site | 20070717061221 | Wayback | 13516 | http://www.battletech.ru/main.php?dir=1074219376386525963&post=no |
| fnoor_bos | `pages/fnoor_bos/fnoor_bos_main_20071218.html` | Battletech Online Sourcebook | 20071218080606 | Wayback | 6135 | http://members.aol.com/fnoor/bos.html |
| cbt_italia | `pages/cbt_italia/cbt_italia_raid_20261217.pdf` | Raid! | 20261217003800 | Live | 33684 | http://cbt-italia.50webs.com/Raid.pdf |
| cbt_italia | `pages/cbt_italia/cbt_italia_blade_runners_1_20261217.pdf` | Blade Runners 1 - 1. Vita da mercenari | 20261217003800 | Live | 173706 | http://cbt-italia.50webs.com/Blade%20Runners%201.pdf |
| fnoor_bos | `pages/fnoor_bos/fnoor_bostr_20071214.html` | Battletech Online Sourcebook - Technical Readouts | 20071214171521 | Wayback | 20485 | http://members.aol.com/fnoor/bostr.html |
| fnoor_bos | `pages/fnoor_bos/fnoor_bosfm_20080302.html` | Battletech Online Sourcebook - Field Manuals | 20080302133946 | Wayback | 6626 | http://members.aol.com/fnoor/bosfm.html |
| fnoor_bos | `pages/fnoor_bos/fnoor_bossb_20071221.html` | Battletech Online Sourcebook - Source Books | 20071221185841 | Wayback | 7399 | http://members.aol.com/fnoor/bossb.html |
| fnoor_bos | `pages/fnoor_bos/fnoor_bosc_20050329.html` | Battletech Online Sourcebook - Custom Mechs | 20050329195455 | Wayback | 12909 | http://members.aol.com/fnoor/bosc.html |
| fnoor_bos | `pages/fnoor_bos/fnoor_mechhang_20060614.html` | Mech Hanger | 20060614203833 | Wayback | 2802 | http://members.aol.com/fnoor/mechhang.html |
| fnoor_bos | `pages/fnoor_bos/fnoor_clanmech_20071116.html` | Clan Mechs | 20071116133949 | Wayback | 42230 | http://members.aol.com/fnoor/clanmech.html |
| fnoor_bos | `pages/fnoor_bos/fnoor_ships_20060501.html` | Warships of the Inner Sphere | 20060501181026 | Wayback | 20120 | http://members.aol.com/fnoor/ships.html |
| fnoor_bos | `pages/fnoor_bos/fnoor_shipscc_20050508.html` | Warships of the Clans | 20050508080312 | Wayback | 52228 | http://members.aol.com/fnoor/shipscc.html |
| fnoor_bos | `pages/fnoor_bos/fnoor_dships_20050310.html` | Inner Sphere Coast Guard | 20050310161717 | Wayback | 7435 | http://members.aol.com/fnoor/dships.html |
| fnoor_bos | `pages/fnoor_bos/fnoor_legal_20050310.html` | Legal Stuff | 20050310162611 | Wayback | 1560 | http://members.aol.com/fnoor/legal.html |
| snordirregulars | `pages/snordirregulars/snord_escenario_lamento_oso_20231121.html` | Escenario: El Lamento del Oso | 20231121173359 | Wayback | 60859 | https://snordirregulars.blogspot.com/2011/05/escenario-el-lamento-del-oso-este.html |
| snordirregulars | `pages/snordirregulars/snord_operacion_merlin_iii_20231123.html` | OPERACIÓN MERLIN III | 20231123030545 | Wayback | 46463 | https://snordirregulars.blogspot.com/2011/04/elite-registrado-lun-ago-31-2009-244-pm.html |
| snordirregulars | `pages/snordirregulars/snord_operacion_merlin_ii_20231123.html` | OPERACIÓN MERLIN II | 20231123043805 | Wayback | 49335 | https://snordirregulars.blogspot.com/2011/04/operacion-merlin-ii.html |
| snordirregulars | `pages/snordirregulars/snord_operacion_merlin_20231123.html` | OPERACIÓN MERLIN | 20231123054454 | Wayback | 43498 | https://snordirregulars.blogspot.com/2011/04/operacion-merlin.html |
| snordirregulars | `pages/snordirregulars/snord_a_few_crystals_more_20231123.html` | A Few Crystals More... | 20231123233303 | Wayback | 50275 | https://snordirregulars.blogspot.com/2011/04/buenas-este-escenario-esta-basado-en-el.html |
| snordirregulars | `pages/snordirregulars/snord_jihad_viii_stone_on_stone_20231124.html` | JIHAD parte VIII: STONE ON STONE | 20231124000554 | Wayback | 31671 | https://snordirregulars.blogspot.com/2010/08/jihad-parte-viii-stone-on-stone.html |
| snordirregulars | `pages/snordirregulars/snord_jihad_vii_truth_dark_shadows_20231124.html` | JIHAD VII: TRUTH & DARK SHADOWS | 20231124005449 | Wayback | 33220 | https://snordirregulars.blogspot.com/2010/03/jihad-vii-truth-dark-shadows.html |
| snordirregulars | `pages/snordirregulars/snord_operacion_rata_20231124.html` | OPERACIÓN: RATA | 20231124183207 | Wayback | 33270 | https://snordirregulars.blogspot.com/2010/02/operacion-rata.html |
| snordirregulars | `pages/snordirregulars/snord_jihad_vi_first_stone_20231123.html` | JIHAD VI: THE FIRST STONE OF OUR CHURCH | 20231123075429 | Wayback | 57803 | https://snordirregulars.blogspot.com/2009/12/jihad-vi-first-stone-of-our-church.html |
| snordirregulars | `pages/snordirregulars/snord_batalla_final_coils_20231123.html` | BATALLA FINAL DE COILS AROUND THE NEST | 20231123063237 | Wayback | 45959 | https://snordirregulars.blogspot.com/2009/12/batalla-final-de-coils-around-nest.html |
| snordirregulars | `pages/snordirregulars/snord_coils_around_nest_1_2_20231123.html` | Coils Around the Nest 1 y 2 | 20231123045527 | Wayback | 37202 | https://snordirregulars.blogspot.com/2009/11/coils-around-nest-1-y-2.html |
| snordirregulars | `pages/snordirregulars/snord_combate_desigual_20231123.html` | COMBATE DESIGUAL | 20231123053047 | Wayback | 37362 | https://snordirregulars.blogspot.com/2009/09/combate-desigual.html |
| snordirregulars | `pages/snordirregulars/snord_estalla_guerra_concordato_20231123.html` | ESTALLA LA GUERRA EN EL CONCORDATO | 20231123064908 | Wayback | 52092 | https://snordirregulars.blogspot.com/2009/06/estalla-la-guerra-en-el-concordato.html |
| snordirregulars | `pages/snordirregulars/snord_incidente_zeus_summer_20231123.html` | INCIDENTE ZEUS EN SUMMER | 20231123064911 | Wayback | 37029 | https://snordirregulars.blogspot.com/2009/03/incidente-zeus-en-summer.html |
| snordirregulars | `pages/snordirregulars/snord_irregulares_cranston_snord_20231123.html` | LOS IRREGULARES DE CRANSTON SNORD | 20231123072920 | Wayback | 44094 | https://snordirregulars.blogspot.com/2009/03/los-irregulares-de-cranston-sonrd.html |
| rasalhague_libre | `pages/rasalhague_libre/rasal_el_puno_de_acero_20250120.html` | Rasalhague Libre!: El Puño de Acero | 20250120065543 | Wayback | 31831 | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/el-puno-de-acero.html |
| rasalhague_libre | `pages/rasalhague_libre/rasal_un_poco_de_terapia_20250120.html` | Rasalhague Libre!: Un poco de terapia | 20250120065604 | Wayback | 32870 | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/un-poco-de-terapia.html |
| rasalhague_libre | `pages/rasalhague_libre/rasal_el_dragon_muerde_el_polvo_20250120.html` | Rasalhague Libre!: El Dragón muerde el polvo | 20250120065400 | Wayback | 31630 | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/el-dragon-muerde-el-polvo.html |
| rasalhague_libre | `pages/rasalhague_libre/rasal_el_juego_en_las_sombras_20250120.html` | Rasalhague Libre!: El juego en las sombras | 20250120065401 | Wayback | 32399 | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/el-juego-en-las-sombras.html |
| rasalhague_libre | `pages/rasalhague_libre/rasal_practicas_20250120.html` | Rasalhague Libre!: Prácticas | 20250120065340 | Wayback | 29385 | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/practicas.html |
| rasalhague_libre | `pages/rasalhague_libre/rasal_tiro_al_pato_20250120.html` | Rasalhague Libre!: Tiro al pato | 20250120065425 | Wayback | 33432 | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/tiro-al-pato.html |
| rasalhague_libre | `pages/rasalhague_libre/rasal_el_movimiento_20250120.html` | Rasalhague Libre!: El Movimiento | 20250120065526 | Wayback | 29821 | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/el-movimiento.html |
| rasalhague_libre | `pages/rasalhague_libre/rasal_donde_demonios_estoy_20231122.html` | Rasalhague Libre!: ¿Dónde demonios estoy? | 20231122030252 | Wayback | 27436 | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/donde-demonios-estoy.html |
| rasalhague_libre | `pages/rasalhague_libre/rasal_la_historia_hasta_ahora_20250120.html` | Rasalhague Libre!: La Historia hasta ahora | 20250120070433 | Wayback | 48682 | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/la-historia-hasta-ahora.html |
| rasalhague_libre | `pages/rasalhague_libre/rasal_ecos_del_pasado_20231122.html` | Rasalhague Libre!: Ecos del Pasado | 20231122025842 | Wayback | 29095 | https://meditacionesdeuncaballoloco.blogspot.com/2010/09/ecos-del-pasado.html |
| explorers_column | `pages/explorers_column/explorers_event02_scenario_20160523.html` | オフラインイベント02のシナリオ | 20160523131129 | Wayback | 25709 | http://outbound-light.seesaa.net/article/54493598.html |
| explorers_column | `pages/explorers_column/explorers_event02_report_a_20160523.html` | イベント02レポートA | 20160523131132 | Wayback | 33153 | http://outbound-light.seesaa.net/article/55974448.html |
| explorers_column | `pages/explorers_column/explorers_event02_report_b_20160524.html` | イベント02レポートB | 20160524060909 | Wayback | 43336 | http://outbound-light.seesaa.net/article/56188188.html |
| battletechmercenaries | `pages/battletechmercenaries/btm_forum23_20220509.html` | Battletech-Mercenaries -> Draugr League | 20220509035552 | Wayback | 69019 | https://battletechmercenaries.jcink.net/index.php?showforum=23 |
| battletechmercenaries | `pages/battletechmercenaries/btm_topic54_20220509.html` | Battletech-Mercenaries -> Lc-lc-01-sd-cd Lyran Commonwealth Cadre Duty | 20220509214038 | Wayback | 80586 | https://battletechmercenaries.jcink.net/index.php?showtopic=54 |
| battletechmercenaries | `pages/battletechmercenaries/btm_topic57_20220912.html` | Battletech-Mercenaries -> The Draugr League Takes All! | 20220912213040 | Wayback | 44478 | https://battletechmercenaries.jcink.net/index.php?showtopic=57 |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_3028his_20261217.html` | History der Hamburg Husaren | 20261217005130 | Live | 1306 | https://kerlin.de/alt/homepage/3028his.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_3028fig_20261217.html` | Chapterfights der Hamburg Husaren | 20261217005130 | Live | 6389 | https://kerlin.de/alt/homepage/3028fig.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_3028ran_20261217.html` | Ranking der Hamburg Husaren | 20261217005130 | Live | 11778 | https://kerlin.de/alt/homepage/3028ran.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_3028stor_20261217.html` | Geschichten der Hamburg Husaren | 20261217005130 | Live | 4729 | https://kerlin.de/alt/homepage/3028stor.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_3058his_20261217.html` | Death Bringer - History | 20261217005130 | Live | 17710 | https://kerlin.de/alt/homepage/3058his.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_3058fig_20261217.html` | Death Bringer - Chapterfights | 20261217005130 | Live | 3482 | https://kerlin.de/alt/homepage/3058fig.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_3058ran_20261217.html` | Death Bringer - Bestenliste 3058er | 20261217005130 | Live | 4102 | https://kerlin.de/alt/homepage/3058ran.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_3058stor_20261217.html` | Death Bringer - Death Bringer Geschichten | 20261217005130 | Live | 2517 | https://kerlin.de/alt/homepage/3058stor.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_clanhis_20261217.html` | The Reivers - Geschichte des Red Death | 20261217005130 | Live | 32816 | https://kerlin.de/alt/homepage/clanhis.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_clanfig_20261217.html` | The Reivers - Chapterfights | 20261217005130 | Live | 4433 | https://kerlin.de/alt/homepage/clanfig.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_clanran_20261217.html` | The Reivers - Ranking | 20261217005130 | Live | 8456 | https://kerlin.de/alt/homepage/clanran.html |
| kerlin_chapters | `pages/kerlin_chapters/kerlin_clanstor_20261217.html` | The Reivers - Stories | 20261217005130 | Live | 2972 | https://kerlin.de/alt/homepage/clanstor.html |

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
| brickage.com | http://brickage.com/ | 200 | live, inactive | Static; last updated 2011; archived 2026-12-16. |
| cbt-italia.50webs.com | http://cbt-italia.50webs.com/ | 200 | live, static | Static since 2008; archived 2026-12-16. |
| successorstates.com | http://successorstates.com/ | 200 | live, static | Static page last modified 2018; archived 2026-12-16. |
| battletechmercenaries.jcink.net | https://battletechmercenaries.jcink.net/ | 429 | live, read-only archive | Read-only old forum behind human verification; last posts 2023; archived via Wayback. |
| battletech-mercenaries.com | http://battletech-mercenaries.com/ | 200 | live portal | Dynamic login/portal; no dated inactivity found; not archived in static-inactive pass. |
| pryderockindustries.com | http://pryderockindustries.com/ | 404 | dead | Already covered in docs/archive-org-archaeology-dig.md. |
| ci-n.com/~jcampbel/rpgs/battletech/ | http://ci-n.com/~jcampbel/rpgs/battletech/ | 200 | live mirror | Already covered in docs/archive-org-archaeology-dig.md. |
| mechwarrior3.org | http://mechwarrior3.org/ | 000 | no response / unrelated spam | No response on 2026-12-16; 2024 Wayback root is unrelated WordPress spam; not archived as BattleTech. |
| ajfroggie.com/battletech/ | http://www.ajfroggie.com/battletech/ | 200 | live, static | Last updated 2007/2010; archived 2026-12-16. |
| www.heavygauss.com | https://www.heavygauss.com/ | 200 | live, static | Last site update 2024-08-23; archived 2026-12-16. |
| oldbattletech.de | https://www.oldbattletech.de/ | 200 | live, active | Article comments from June 2026; not static-inactive; not archived. |
| battletech.rpg.hu | https://battletech.rpg.hu/ | 200 | live, dynamic | Live Mech Factory site with RSS; not static-inactive; not archived. |
| iscs.teamspam.net | https://iscs.teamspam.net/ | 200 | live, static | Last updated 2003; archived 2026-12-17. |
| geocities.ws/jymset | http://www.geocities.ws/jymset/ | 200 | live, static | Last modified 2011; archived 2026-12-17 (main and link pages skipped for Star Trek mention). |
| oocities.org/telatheon/BTjapver.htm | https://www.oocities.org/telatheon/BTjapver.htm | 200 | live, static OoCities copy | Archived 2026-12-17. |
| oocities.org/tarafuse/battletech.html | https://www.oocities.org/tarafuse/battletech.html | 200 | live, static OoCities copy | Archived 2026-12-17. |
| mekwars.org | https://www.mekwars.org/ | 200 | live, no longer maintained | Main page last modified 2021; archived 2026-12-17. |
| twobt.de | http://twobt.de/ | 200 | live, static legacy site | Copyright 1998-2010; archived 2026-12-17. |
| kerlin.de/alt/homepage/ | https://kerlin.de/alt/homepage/ | 200 | live, static | Last modified 2012; archived 2026-12-17. |
| marimo.or.jp/~fgmaster/bcg/ | http://www.marimo.or.jp/~fgmaster/bcg/ | 200 | live, static paused site | Archived 2026-12-17. |
| zabutonteihonpo (biglobe) | http://www7b.biglobe.ne.jp/~zabutonteihonpo/index.html | 200 | live, static | Last update 2012-09-30; archived 2026-12-17. |
| oruto.s4.xrea.com | http://oruto.s4.xrea.com/ | 200 | live, static content | Last content change 2014; archived 2026-12-17. |
| eon.ne.jp/~morefun | http://www.eonet.ne.jp/~morefun/top.html | 200 | live, static | Last modified 2008; archived 2026-12-17. |
| simonscenturia.narod.ru | https://simonscenturia.narod.ru/ | 200 | live, static legacy site | Copyright 2002; archived 2026-12-17. |
| ur-battletech.narod.ru | https://ur-battletech.narod.ru/ | 200 | live, static legacy site | News ends 2004; archived 2026-12-17. |
| rdlrussia.chat.ru/Karty00.html | http://rdlrussia.chat.ru/Karty00.html | 200 | live, static legacy site | Updates from 2000; archived 2026-12-17. |
| tech.arrow.jp | http://tech.arrow.jp/ | 200 | live, static legacy site | Main page last updated 2008, wiki 2012; archived 2026-12-17. |
| cyberramp.net/~robertp/mech/ | http://www.cyberramp.net/~robertp/mech/ | 404 | dead | Wayback copies saved. |
| justplain.com/BattleTechnology/bt.html | http://www.justplain.com/BattleTechnology/bt.html | 404 | dead | Wayback copies saved. |
| goldstate.net/~eramey/BMDFrame.HTM | http://www.goldstate.net/~eramey/BMDFrame.HTM | 404 | dead | Wayback copies saved. |
| bs-interactive.com/mc/ | http://www.bs-interactive.com/mc/ | 000 | no response | Wayback copies saved. |
| stud.ifi.uio.no/~oysteint/ISMP.html | http://www.stud.ifi.uio.no/~oysteint/ISMP.html | 000 | no response | Wayback copy saved. |
| so-net.ne.jp ImperialDog | http://www005.upp.so-net.ne.jp/ImperialDog/ | 000 | no response | Wayback copies saved. |
| hawkwind.mine.nu/megamek/ | http://hawkwind.mine.nu/megamek/ | 000 | no response | Wayback copy saved. |
| outbound-light.seesaa.net | http://outbound-light.seesaa.net/ | 404 | dead | Wayback copies saved. |
| classicbattletech.fr | http://www.classicbattletech.fr/ | 000 | no response | Wayback copies saved. |
| borantec.ch/portal/ | http://www.borantec.ch/portal/ | 000 | no response | Wayback copy saved. |
| battletech.nl | http://www.battletech.nl/ | 200 | parked domain | Wayback copies saved. |
| classicbattletech.es | http://www.classicbattletech.es/ | 503 | dead | Wayback copies saved. |
| battletech.info | http://www.battletech.info/ | 000 | no response | Wayback copies saved. |
| battletech.ru/main.php | http://www.battletech.ru/main.php | 000 | no response | Wayback copies saved. |
| members.aol.com/fnoor/bos.html | http://members.aol.com/fnoor/bos.html | 200 | old page gone (generic AOL page) | Wayback copy saved. |
| mercs.web.fc2.com | http://mercs.web.fc2.com/ | 200 | live, active | News updated 2026-12-13; not archived. |
| mechforce.de | https://mechforce.de/ | 200 | live, active | News updated 2026-12-16; not archived. |
| solaris7.pl | https://solaris7.pl/ | 200 | live, active | Recent posts from 2025; not archived. |
| gunheds-siebengebirge.npage.de | http://gunheds-siebengebirge.npage.de/ | 404 | dead | No Wayback capture found. |
| mechwarrior.org | http://mechwarrior.org/ | 200 | domain repurposed | Unrelated casino spam; old content not archived in this pass. |
| dropshipcommand.com | http://www.dropshipcommand.com/ | 200 | domain repurposed | Dropshipping blog; old content not archived in this pass. |
| virtualworld.com | http://www.virtualworld.com/ | 200 | domain parked for sale | Old content not archived in this pass. |
| mwda.de | http://www.mwda.de/ | 200 | domain repurposed | Price comparison page; old content not archived in this pass. |
| battletech.de | http://battletech.de/ | 200 | different live site | Redirects to Ulisses Spiele; old content not archived in this pass. |
| battletech.at | http://www.battletech.at/ | 200 | under construction | Placeholder page; old content not archived in this pass. |
| battletech-tw.at | http://battletech-tw.at/ | 200 | JavaScript-only page | No readable content; not archived in this pass. |
| thudgun.com/BTech/Omnis.html | http://www.thudgun.com/BTech/Omnis.html | 000 | no response | Old Omnis page; not archived in this pass. |
| wolvesau.net | http://www.wolvesau.net/ | 000 | no response | Old Armageddon Unlimited site; not archived in this pass. |
| mwuniverse.de | http://www.mwuniverse.de/ | 000 | no response | Checked Wayback capture was empty; not archived in this pass. |
| mwrealms.com | http://www.mwrealms.com/ | 403 | blocked (Cloudflare) | Not archived in this pass. |
| mechground.com | http://www.mechground.com/ | 508 | server resource limit | Not archived in this pass. |
| luckshire.com DakGallery | http://www.luckshire.com/flealord/dakgallery/DakGalleryHome.htm | 403 | blocked (Cloudflare) | Not archived in this pass. |

## Missing items and gaps

- **NerdGoblin BattleTech article** (`nerdgoblin.com/battletech-game-armoured-combat/`) is dead (HTTP 404) and no Wayback capture was found.
- **The BattleTech State blog** (`thebattletechstate.com`) is dead (no response) and no Wayback capture was found.
- **The Inner Sphere** (`theinnersphere.net`) is parked; no old content capture was found in this pass.
- **Gunheds-Siebengebirge** (`gunheds-siebengebirge.npage.de`) is dead (HTTP 404) and no Wayback capture was found in this pass.
- **MechWarrior 4** (`mechwarrior4.com`) only has a Flash intro page in the 2002 capture; no HTML site content was saved.
- **BattleTech Universe** is locked live (HTTP 401); the saved pages are Wayback copies from 2003 and 2025.
- **Lords of the Battlefield** domain is expired/parked; the saved pages are Wayback copies from 2001, 2012, 2016 and 2021.
- **Classic BattleTech** old domain now serves a different live site; the saved pages are Wayback copies from 2001, 2008 and 2010.
- **Solaris7** old resource site is gone, but the current forum is still live; the saved pages are Wayback copies from 2005 to 2015.
- **BattleCorps** is offline since 2017; the saved pages are Wayback copies from 2003, 2004 and 2016.
- **bg.battletech.com** is dead; the saved page is a 2011 Wayback copy.
- **Old blogs still online but inactive** were archived through Wayback snapshots: Klinktastic (quiet since 2011), Plus Ten to AWESOME! (quiet since 2017), Irregulares de Cranston Snord (quiet since 2011) and Rasalhague Libre! (quiet since 2010).
- **Earlier static sites added under the one-year rule:** Brick Commander (last updated 2011), CBT Italia (last updated 2008), Successor States (static page last modified 2018), Froggie's BattleTech Page (last updated 2007/2010), Dave Fanjoy's Mech Miniature Gallery (last site update 2024-08-23) and the BattleTech-Mercenaries read-only forum archive (last posts 2023).
- **Static sites added in the 2026-12-17 pass:** fifteen live static or inactive sites listed in the summary, including Japanese, Russian, German and Polish-language pages. They are still online, static or read-only, and had no new content for at least one year.
- **Not archived in the 2026-12-16 static-inactive pass:** Old BattleTech (`oldbattletech.de`) has article comments from June 2026, so it is active. BattleTech-Mercenaries (`battletech-mercenaries.com`) is a dynamic login portal with no dated inactivity. Mech Factory (`battletech.rpg.hu`) is a live dynamic site with an RSS feed. `mechwarrior3.org` gives no response, and its 2024 Wayback root is unrelated WordPress spam. The active blogs BattleTech Engineer, Paint-it-Pink and The Battletech Reader posted in 2026.
- **Not archived in the 2026-12-17 pass:** Mercenary's Star (`mercs.web.fc2.com`) updated its news on 2026-12-13, MechForce Germany (`mechforce.de`) posted news on 2026-12-16, and Solaris VII Poland (`solaris7.pl`) has 2025 posts, so they are active. Domains now repurposed or parked were not archived: `mechwarrior.org`, `dropshipcommand.com`, `mwda.de`, `virtualworld.com`, `battletech.de`, `battletech.at` and `battletech-tw.at`. Several dead sites checked (`thudgun.com`, `wolvesau.net`, `mwuniverse.de`, `mechground.com`, `mwrealms.com`, `luckshire.com` DakGallery) were not archived in this pass.
- **Filtered out:** Star Trek, Star Wars and D&D sections were skipped. Brick Commander's Star Trek and Star Wars pages and Froggie's Star League Wars (Star Wars satire) page were not saved. The LosTech Cache main page and its HPG Uplink link list were skipped because they mention a Star Trek wiki and FASA's StarDate magazine.
- **Wayback rate limits:** some Wayback requests returned HTTP 429 or timed out; retries succeeded for all saved Wayback pages. The new live static copies were fetched directly.
- **Scope:** selected pages only; no full forum thread crawl, no images/media and no attachments, except the two linked CBT Italia fan PDFs. All 15 fan scenario/campaign posts on Irregulares de Cranston Snord, all 10 campaign posts on Rasalhague Libre and all 12 Kerlin chapter subpages were saved.
- **Fan-content gaps:** BattleTech-Mercenaries NPC and roster threads named on the archived front page (The 521 Pc/npc List by DNA, Aura Wings Npcs And Other C... by Arikas, Black Talon Phoenix Npc Lib... by Nobrimovir Spendlove, Paper Tigers N P C Library by Jack Jones, Lothan Lancers - Npcs by samthetrue, Gabriel by Anton Kabrinsky) have no Wayback captures; the live forum returns an empty Forum Index shell. The archived front/index pages preserve the names and links.
- **Other fan-content gaps:** Fnoor's individual BOS/*.txt custom design stat files and Coast Guard ship stat file mule-q.txt were not saved; the index pages are saved. Explorer's Column chronicle posts (BT年代記 1-11) summarize canon BattleTech history rather than fan scenarios, and most have no Wayback capture; only the Event 02 scenario and report posts were saved. Zabutontei and Tarafuse keep a story index and one saved example story each, not every story.
## How this folder is organised

| Path | Contents |
|---|---|
| `README.md` | This report |
| `pages/<site>/` | Raw HTML pages and two CBT Italia PDFs as fetched: live copies for still-online static sites, Wayback copies for dead, locked or read-only sites |
| `extracted/pages/<site>/*.txt` | Readable text per page or PDF with SOURCE, LIVE FETCH or WAYBACK CAPTURE, FILE and TITLE headers |
| `extracted/<site>.md` | All extracted text for a site combined into one file |
| `data/manifest_pages.csv` | Every saved page and PDF with source URL, capture timestamp, capture source, bytes, extracted-text path, title and note |
| `data/fan_content.csv` | Fan-made scenarios, factions, chapters, NPC/character pages and stories with creator attribution, source URL, capture timestamp and notes |
| `data/sites.csv` | Site list with live status, archive status and notes |
| `data/checks.csv` | Live HTTP status checks for candidate sites and blogs |
| `data/build_archive.py` | Script that builds extracts and CSV manifests from the raw pages |
| `data/build_report.py` | Script that builds this README from the CSV manifests |

## Validation

- All 208 saved items exist under `pages/` and match the byte sizes in `data/manifest_pages.csv`.
- All 208 extracted text files exist under `extracted/pages/` and match the paths in `data/manifest_pages.csv`.
- All 48 per-site combined extracts exist under `extracted/`.
- All 70 site rows and 77 check rows are present in `data/sites.csv` and `data/checks.csv`.
- All 67 fan-content rows reference saved items in `data/manifest_pages.csv` and are present in `data/fan_content.csv`.
