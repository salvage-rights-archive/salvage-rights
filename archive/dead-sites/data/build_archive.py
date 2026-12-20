"""Build readable extracts and manifests for archive/dead-sites.

Run from the repository root:
    python archive/dead-sites/data/build_archive.py

The raw Wayback HTML files live in archive/dead-sites/pages/<site>/.
This script writes extracted text, per-site combined text, and CSV manifests.
"""
import csv
import html
import json
import os
import re
import subprocess
import zipfile
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SITES = [
    ('battletechuniverse', 'BattleTech Universe forum', 'https://www.battletechuniverse.org/',
     'locked (HTTP 401)', 'archived 2025-10-26 and 2025-11-05',
     '20+ year forum with almost 29,000 posts in its round table; site locked; Wayback copy saved.'),
    ('lordsofthebattlefield', 'Lords of the Battlefield', 'http://lordsofthebattlefield.com/',
     'parked / expired domain', 'archived 2001-2021',
     'Forum for miniatures, Mech design and tactics; news 2008-2020; domain expired; 2021 forum index and 2016 news board saved.'),
    ('classicbattletech', 'Classic BattleTech official site and forum', 'http://www.classicbattletech.com/',
     'old domain dead; now a different live site (curl HTTP 403)', 'archived 2001-2010',
     'Fan site adopted as official in 2001; forum hacked in 2011; old 2001 site, 2008 forum index and 2010 forum archive saved.'),
    ('solaris7', 'Solaris7 resource site', 'http://www.solaris7.com/',
     'dead (HTTP 404; HTTP only; HTTPS certificate error; registration and mail dead)', 'archived 2005-2015 and 2026-11-24',
     'Resource site active 1998-2016; live armory database gone, but many of its pages survive in the Wayback Machine (Lionel Industries saved 2026-12-18); root now 404 and HTTPS has a certificate mismatch; registration page 404 and mailing system mostly dead. 141 fan works by 29 authors saved from the 2026-11-24 forum scrape, plus two more threads on 2026-12-18; old armory index and unit list pages 1-16 saved (472 recovered custom units: 2007 page 1 plus 2011 pages 2-16; 35 factions, 391 owners). Wayback has no 2011 capture of page 1, so one 2011 page-1 unit is missing.'),
    ('battlecorps', 'BattleCorps official fiction site', 'http://www.battlecorps.com/',
     'offline since 2017', 'archived 2003-2016',
     'Official BattleTech fiction site; offline since 2017; 2003, 2004 and 2016 snapshots saved.'),
    ('bg_battletech', 'BattleTech: The Board Game official site', 'http://bg.battletech.com/',
     'dead / no response', 'archived 2011',
     'Old official board game site; replaced by battletech.com; 2011 snapshot saved.'),
    ('mechwarrior4', 'MechWarrior 4 official site', 'http://www.mechwarrior4.com/',
     'dead / no response', 'archived 2002',
     'Old official MechWarrior 4 site; only a Flash intro page was captured.'),
    ('austinnewberry', 'Austin Newberry BattleTech article', 'http://austinnewberry.com/gaming-articles/battletech/',
     'dead (HTTP 404)', 'archived 2017-01-19',
     'Old BattleTech article/blog post; dead; Wayback copy saved.'),
    ('nerdgoblin', 'NerdGoblin BattleTech article', 'http://nerdgoblin.com/battletech-game-armoured-combat/',
     'dead (HTTP 404)', 'no Wayback capture found',
     'Old BattleTech article; dead; no Wayback copy found.'),
    ('thebattletechstate', 'The BattleTech State blog', 'http://www.thebattletechstate.com/',
     'dead (no response)', 'no Wayback capture found',
     'Old BattleTech blog; dead; no Wayback copy found.'),
    ('klinktastic', 'Mechwarrior Klinktastic blog', 'http://klinktastic.blogspot.com/',
     'live, inactive (last post 2011)', 'archived 2026-02-13',
     'Old BattleTech blog; still online but quiet since 2011.'),
    ('plustentoawesome', 'Plus Ten to AWESOME! blog', 'http://plustentoawesome.blogspot.com/',
     'live, inactive (last post 2017)', 'archived 2026-01-14',
     'Old wargaming blog with BattleTech posts; still online but quiet since 2017.'),
    ('snordirregulars', 'Irregulares de Cranston Snord', 'http://snordirregulars.blogspot.com/',
     'live, inactive (last post 2011)', 'archived 2024-12-10',
     'Spanish BattleTech blog with fan scenarios, battle reports and the Irregulares de Cranston Snord; all 15 fan scenario/campaign posts archived; still online but quiet since 2011.'),
    ('rasalhague_libre', 'Rasalhague Libre!', 'http://meditacionesdeuncaballoloco.blogspot.com/',
     'live, inactive (last post 2010)', 'archived 2016-09-09',
     'Spanish fan campaign blog; all 10 fan campaign fiction and character posts archived; still online but quiet since 2010.'),
    ('brickage', 'Brick Commander (LEGO BattleTech)', 'http://brickage.com/',
     'live, inactive (last updated 2011)', 'archived 2026-12-16 (live copy)',
     'Old LEGO BattleTech site; static pages copied live and 303 fan-made LEGO LDraw .dat zip archives saved; Star Trek and Star Wars sections skipped.'),
    ('cbt_italia', 'CBT Italia', 'http://cbt-italia.50webs.com/',
     'live, old static site (last updated 2008)', 'archived 2026-12-16 (live copy)',
     'Old Italian BattleTech site; static pages copied live, plus fan scenario/story PDFs and event report.'),
    ('successorstates', 'Successor States fan club', 'http://successorstates.com/',
     'live, static (last modified 2018)', 'archived 2026-12-16 (live copy)',
     'Old fan club one-page site; copied live.'),
    ('battletechmercenaries', 'BattleTech Mercenaries archive', 'https://battletechmercenaries.jcink.net/',
     'live, read-only archive (last posts 2023)', 'archived 2023-03-14 and 2022-09-12 (Wayback copy)',
     'Old forum archive behind a human-verification check; selected Wayback copies saved, including custom contracts, factions and NPC/character index pages.'),
    ('ajfroggie', "Froggie's BattleTech Page", 'http://www.ajfroggie.com/battletech/',
     'live, static (last updated 2007/2010)', 'archived 2026-12-16 (live copy)',
     'Old personal BattleTech and AeroTech page; static, no activity for over a year; live copies saved, including the Froggie custom Mech HMP zip archive.'),
    ('heavygauss', "Dave Fanjoy's Mech Miniature Gallery", 'https://www.heavygauss.com/',
     'live, static (last update 2024-08-23)', 'archived 2026-12-16 (live copy)',
     'Static BattleTech miniature gallery; last site update 2024-08-23; live copies saved, including the Dave Fanjoy painting class sheet PDF.'),
    ('theinnersphere', 'The Inner Sphere', 'http://theinnersphere.net/',
     'parked / lander', 'no old content capture found',
     'Domain parked; no old content found in this pass.'),
    ('pryderockindustries', 'Pryde Rock Industries', 'http://pryderockindustries.com/',
     'dead (HTTP 404)', 'already covered in docs/archive-org-archaeology-dig.md',
     'Not repeated in this pass.'),
    ('ci_n', 'ci-n.com BattleTech mirror', 'http://ci-n.com/~jcampbel/rpgs/battletech/',
     'live mirror', 'already covered in docs/archive-org-archaeology-dig.md',
     'Not repeated in this pass.'),
    ('iscs', 'ISCS Map Archive', 'https://iscs.teamspam.net/', 'live, static (last updated 2003)', 'archived 2026-12-17 (live copy)', 'Old Inner Sphere Cartography Society map archive; map files dated 2002; static page; live copy saved, plus 25 fan-made PDF maps and the faction key text file.'),
    ('lostech_cache', 'LosTech Cache', 'http://www.geocities.ws/jymset/', 'live, static (last modified 2011)', 'archived 2026-12-17 (live copy)', 'Old BattleTech fan page and link list on geocities.ws; static since 2011; main page and HPG Uplink link page skipped for Star Trek mention.'),
    ('telatheon', 'BattleTech (Japanese Version) review', 'https://www.oocities.org/telatheon/BTjapver.htm', 'live, static OoCities copy', 'archived 2026-12-17 (live copy)', 'Review of the 1992 Japanese BattleTech boxed set by David McCulloch; static old page.'),
    ('tarafuse', "Tim's BattleTech Page", 'https://www.oocities.org/tarafuse/battletech.html', 'live, static OoCities copy', 'archived 2026-12-17 (live copy)', 'Old GeoCities BattleTech fan page with a short story; static; live OoCities copies saved.'),
    ('mekwars', 'MekWars', 'https://www.mekwars.org/', 'live, no longer maintained (page last modified 2021)', 'archived 2026-12-17 (live copy)', 'MegaMekNET persistent campaign site; main page last modified 2021; listed as no longer maintained on HPGnet.'),
    ('twobt', 'TWoBT: The World of BattleTech', 'http://twobt.de/', 'live, static legacy site (copyright 1998-2010)', 'archived 2026-12-17 (live copy)', 'Old German BattleTech resource site; no current news; legacy static pages copied live.'),
    ('kerlin_chapters', 'BT-Chapterhomepage Hamburg Husaren / Death Bringer / The Reivers', 'https://kerlin.de/alt/homepage/', 'live, static (last modified 2012)', 'archived 2026-12-17 (live copy)',      'MechForce Germany chapter page for three chapters; static since 2012; live chapter, history, ranking and story pages saved.'),
    ('bcg3025', 'BCG3025', 'http://www.marimo.or.jp/~fgmaster/bcg/', 'live, static paused site', 'archived 2026-12-17 (live copy)', 'Japanese online BattleTech page; paused; static content; linked from Irregulars Japan link page; live copies saved.'),
    ('zabutontei', 'Zabutontei Honpo (座布団亭本舗)', 'http://www7b.biglobe.ne.jp/~zabutonteihonpo/index.html', 'live, static (last update 2012)', 'archived 2026-12-17 (live copy)', 'Japanese BattleTech short story site; quiet since 2012; live copies saved.'),
    ('oruto', 'Mubo-mono no Chosen (〜無謀者の挑戦〜)', 'http://oruto.s4.xrea.com/', 'live, static content (last content change 2014)', 'archived 2026-12-17 (live copy)', 'Japanese BattleTech fan site with Mech Weapon Factory and BT link pages; content static since 2014.'),
    ('morefun', 'Circle moreFUN (サークルmoreFUN)', 'http://www.eonet.ne.jp/~morefun/top.html', 'live, static (last modified 2008)', 'archived 2026-12-17 (live copy)', 'Japanese tabletop RPG site with BattleTech / MechWarrior RPG section; static since 2008.'),
    ('simonscenturia', 'Naemniki i piraty vselennoy BattleTech (Наемники и пираты вселенной BattleTech)', 'https://simonscenturia.narod.ru/', 'live, static legacy site', 'archived 2026-12-17 (live copy)', 'Russian BattleTech mercenaries and pirates site; content copyright 2002; static legacy pages.'),
    ('ur_battletech', 'Uralskaya liga Battletech (Уральская лига Battletech)', 'https://ur-battletech.narod.ru/', 'live, static legacy site (news ends 2004)', 'archived 2026-12-17 (live copy)', 'Ural BattleTech League site; news ends 2004; static legacy pages.'),
    ('rdl_nemo', 'RDL_NEMO BattleTech card page', 'http://rdlrussia.chat.ru/Karty00.html', 'live, static legacy site', 'archived 2026-12-17 (live copy)', 'Russian BattleTech card game page; list exchange updates from 2000; static legacy pages; two fan TCG RTF documents (rulebook and cards) saved live.'),
    ('gsj', 'Gag & Strait Jacket (GSJ)', 'http://tech.arrow.jp/', 'live, static legacy site', 'archived 2026-12-17 (live copy)', 'Japanese BattleTech circle site; main page last updated 2008; wiki last activity 2012; legacy pages copied live.'),
    ('cyberramp', "Ron and Randy's LEGO MechWarrior Page", 'http://www.cyberramp.net/~robertp/mech/', 'dead (HTTP 404)', 'archived 2001-04-14 and 2001-04-28 (Wayback copy)', '1990s LEGO MechWarrior page; dead; Wayback copies saved.'),
    ('justplain_battletech', 'BattleTechnology Magazine', 'http://www.justplain.com/BattleTechnology/bt.html', 'dead (HTTP 404)', 'archived 2007-12-21 and 2008-12-31 (Wayback copy)', 'Official BattleTechnology magazine site; dead; Wayback copies saved.'),
    ('bmdframe', 'BattleMech Designer 9.7', 'http://www.goldstate.net/~eramey/BMDFrame.HTM', 'dead (HTTP 404)', 'archived 2008 (Wayback copy)', 'Old BattleMech Designer software site by Eric Ramey; dead; Wayback copies saved.'),
    ('masterful_creations', 'Masterful Creations', 'http://www.bs-interactive.com/mc/', 'dead (no response)', 'archived 2007-12-22 and 2008-01-22 (Wayback copy)', 'BattleTech software and collection site; dead; Wayback copies saved.'),
    ('sldf_mapping', 'Star League Defense Forces Mapping Agency', 'http://www.stud.ifi.uio.no/~oysteint/ISMP.html', 'dead (no response)', 'archived 2002-12-09 (Wayback copy)', 'Old Inner Sphere map page by Oystein Tronnes; dead; Wayback copy saved.'),
    ('imperialdog', 'Imperial Dog (帝国の犬)', 'http://www005.upp.so-net.ne.jp/ImperialDog/', 'dead (no response)', 'archived 2004-2007 (Wayback copy)', 'Japanese BattleTech art, rules and lore site; dead; Wayback copies saved.'),
    ('ore_mekku', 'Ore Mekku @651 (オレめっく@651)', 'http://hawkwind.mine.nu/megamek/', 'dead (no response)', 'archived 2006-08-13 (Wayback copy)', 'Japanese MegaMek localisation site; last updates 2006; dead; Wayback copy saved.'),
    ('explorers_column', "Explorer's Column", 'http://outbound-light.seesaa.net/', 'dead (HTTP 404)', 'archived 2016-05-21 and 2016-05-24 (Wayback copy)',      'Japanese BattleTech blog; last posts 2007; dead; archived Event 02 fan scenario and two battle report posts.'),
    ('classicbattletech_fr', 'Classic BattleTech France', 'http://www.classicbattletech.fr/', 'dead (no response)', 'archived 2007-10-12, 2007-12-12 and 2014 (Wayback copies)', 'Old French Classic BattleTech site; dead; Wayback copies of the home, news and licence pages plus forum rule discussions, articles, galleries and link pages saved.'),
    ('borantec', 'BorAnTec Enterprises', 'http://www.borantec.ch/portal/', 'dead (no response)', 'archived 2005-07-27 (Wayback copy)', 'Old Swiss official Classic BattleTech site; dead; Wayback copy saved.'),
    ('battletech_nl', 'Nederlandse Classic Battletech website', 'http://www.battletech.nl/', 'parked domain', 'archived 2007-10-17 and 2007-12-21 (Wayback copy)', 'Old Dutch official Classic BattleTech site; domain parked; Wayback copies saved.'),
    ('classicbattletech_es', 'Classicbattletech.es', 'http://www.classicbattletech.es/', 'dead (HTTP 503)', 'archived 2009-12-18, 2009-12-19 and 2026-12-18 (Wayback copies)', 'Old Spanish BattleTech resource site and blog; dead; 2009 home and about pages saved, plus 112 individual Wayback blog posts (2009-2014), the September 2012 monthly archive page (contains the full 15 September 2012 iPhone/iPad MechWarrior: Tactical Command post whose own capture is not replayable) and the Spanish fan Quick-Start Rules PDF (hosted on classicbattletech.com); all 113 known blog posts archived.'),
    ('classicbattletech_freeforums', 'ClassicBattletech.es FreeForum (old Spanish forum)', 'http://classicbattletech.freeforums.org/', 'dead (HTTP 403)', 'archived 2009-2017 (Wayback copies)', 'Old Spanish Classic BattleTech community forum hosted on FreeForums (phpBB); live site returns HTTP 403; 105 Wayback pages saved from 2009-2017 captures: forum index, 26 board pages and 78 thread pages (including available later pages of long threads); login-only topics, member profiles, arcade, calendar and other non-forum pages skipped.'),
    ('battletech_info', 'BattleTech Deutschland', 'http://www.battletech.info/', 'dead (no response)', 'archived 2008-04-24 and 2008-08-28 (Wayback copy)', 'Old German BattleTech Deutschland site; dead; Wayback copies saved, plus the fan-made DBTM 2005 German championship rules PDF.'),
    ('battletech_ru', 'Official Russian BattleTech Site', 'http://www.battletech.ru/main.php', 'dead (no response)', 'archived 2007-07-17 and 2007-12-23 (Wayback copy)', 'Old official Russian BattleTech site; dead; Wayback copies saved.'),
    ('fnoor_bos', 'BattleTech Online Sourcebook', 'http://members.aol.com/fnoor/bos.html', 'dead (old AOL page gone; HTTP 200 generic page)', 'archived 2007-12-18; 78 fan stat files from 1998-2000 (Wayback copies)', 'Old BattleTech Online Sourcebook; dead; archived pages plus 78 fan-made custom design/template text files and the Av1-O Mechstat zip saved from Wayback.'),
    ('mercenarys_star', "Mercenary's Star", 'http://mercs.web.fc2.com/', 'live, active (news 2026-12-13)', 'not archived in this pass', 'Old Japanese BattleTech site; news updated on 2026-12-13, so it is active.'),
    ('mechforce_germany', 'MechForce Germany', 'https://mechforce.de/', 'live, active (news 2026-12-16)', 'archived 2026-12-18 (live copies)', 'German BattleTech association; active in 2026; home page, Downloads page, Boomslang article (artikel.php?id=188) and 17 PDFs saved (club magazine Terra Post issues 45-47/2023/2025, MechForce fan Mechs Golem, Tauros, Nightwatch and Boomslang, rulebooks and MechWarrior character sheets). The main MechForceMech_Boomslang.pdf link returns an HTML 404 page at the source; the separate Boomslang Classic and Alpha Strike record sheet PDFs were downloaded.'),
    ('solaris7_pl', 'Solaris VII Poland', 'https://solaris7.pl/', 'live, active (posts 2025)', 'selected downloads archived 2026-12-18 (live copies)', 'Polish BattleTech portal; active; Downloads category page and five Polish fan items saved (AeroTech rules translation, AeroTech 2 tables, BattleTech CCG rules document, a fan scenario pack and the MechWarrior Destiny character sheet); official beta and card-set scans skipped.'),
    ('gunheds', 'Gunheds-Siebengebirge', 'http://gunheds-siebengebirge.npage.de/', 'dead (HTTP 404)', 'no Wayback capture found', 'Old German BattleDroids model site; dead; no Wayback capture found in this pass.'),
    ('mechwarrior_org', 'MechWarrior in Russia', 'http://mechwarrior.org/', 'domain repurposed (HTTP 200)', 'not archived in this pass', 'Old Russian MechWarrior site; domain now serves unrelated casino spam; not archived in this pass.'),
    ('dropshipcommand', 'DropshipCommand', 'http://www.dropshipcommand.com/', 'domain repurposed (HTTP 200)', 'not archived in this pass', 'Old BattleTech site; domain now serves a dropshipping blog; not archived in this pass.'),
    ('virtualworld', 'Virtual World Entertainment', 'http://www.virtualworld.com/', 'domain parked for sale (HTTP 200)', 'not archived in this pass', 'Old BattleTech Virtual World site; domain is for sale; not archived in this pass.'),
    ('mwda_de', 'mwda.de', 'http://www.mwda.de/', 'domain repurposed (HTTP 200)', 'not archived in this pass', 'Old German MechWarrior: Dark Age site; domain now serves a price comparison page; not archived in this pass.'),
    ('battletech_de', 'BattleTech.de', 'http://battletech.de/', 'different live site (HTTP 200)', 'not archived in this pass', 'Old official German BattleTech domain now redirects to Ulisses Spiele; not archived in this pass.'),
    ('battletech_at', 'BattleTech.at', 'http://www.battletech.at/', 'under construction (HTTP 200)', 'not archived in this pass', 'Old Austrian BattleTech site address; now an under-construction page; not archived in this pass.'),
    ('battletech_tw_at', 'BattleTech Austria (battletech-tw.at)', 'http://battletech-tw.at/', 'JavaScript-only page (HTTP 200)', 'not archived in this pass', 'Old Austrian site address; page requires JavaScript and has no readable content; not archived in this pass.'),
    ('thudgun', 'Thudgun BattleTech Omnis', 'http://www.thudgun.com/BTech/Omnis.html', 'dead (no response)', 'not archived in this pass', 'Old OmniMech page; dead; not archived in this pass.'),
    ('wolvesau', 'Armageddon Unlimited (wolvesau.net)', 'http://www.wolvesau.net/', 'dead (no response)', 'archived 2018-01-18 to 2018-01-22 (Common Crawl copy)', 'Old BattleTech fan site by Paul Emerson with the Armageddon Unlimited brigade, battalion TO&Es, timeline, BattleMech threat guide and rank rules; 11 pages saved from Common Crawl CC-MAIN-2018-05.'),
    ('clanhall', 'Clanhall - The Trueborn Information Center', 'http://www.clanhall.de/', 'dead (DNS fail; 2014 parked/for sale)', 'archived 2004-2008 (Wayback copy)', 'German Clan BattleTech reference site with BattleMech, battle armor, combat vehicle, aerospace fighter, Clan, character and glossary databases; Wayback copies saved.'),
    ('irregulars_jp', 'Irregulars (Japanese BattleTech site)', 'http://www003.upp.so-net.ne.jp/Irregulars/', 'dead (DNS fail)', 'archived 2003-2021 (Wayback copy)', 'Japanese BattleTech site with BattleMech and equipment data, timelines, faction strength, rankings, fighter/DropShip/JumpShip/WarShip/station data, custom units and product list; Wayback copies saved.'),
    ('btkurgan', 'Курганский BattleTech (Kurgan BattleTech)', 'http://www.btkurgan.narod.ru/', 'dead (HTTP 404)', 'archived 2007-01-27 and 2022-04-01 (Wayback copies)', 'Abandoned Russian BattleTech site by MechWarrior Vlad with 3067 faction force tables and downloads; Wayback copies of the home page and 9 downloaded force-table, recon and unit files (PDF, XLS, ZIP) saved.'),
    ('avatorss', 'MechWarrior: Mercenaries (avatorss.narod.ru)', 'https://avatorss.narod.ru/', 'dead (HTTP 404)', 'archived 2018-2024 (Wayback copy)', 'Abandoned Russian MechWarrior: Mercenaries site by Чак Е.А. with Clans, mercenary units and Inner Sphere faction pages; Wayback copies saved.'),
    ('olenegorsk', 'BATTLETECH MECHWARRIOR :: ОЛЕНЕГОРСК', 'https://olenegorsk.murman.ru/bt/btech.html', 'live, static (copyright 2000-2003; news ends 2004)', 'archived 2026-12-17 (live copy)', 'Abandoned Russian BattleTech site with history, board-game rules translation, links, news archive and downloads; live static copies saved, plus 61 of 62 fan-made 3D model zip archives (fs9hdxf.zip is missing on the live server).'),
    ('mwuniverse', 'MechWarrior Universe (mwuniverse.de)', 'http://www.mwuniverse.de/', 'dead (no response)', 'not archived in this pass', 'Old German MechWarrior site; dead; checked Wayback capture was empty; not archived in this pass.'),
    ('mwrealms', 'MWRealms', 'http://www.mwrealms.com/', 'blocked (HTTP 403 Cloudflare)', 'not archived in this pass', 'MechWarrior community site; live status blocked by Cloudflare; not archived in this pass.'),
    ('mechground', 'Mechground', 'http://www.mechground.com/', 'server error (HTTP 508 resource limit)', 'not archived in this pass', 'Old BattleTech site; live server returns resource limit; not archived in this pass.'),
    ('dakgallery', 'DakGallery', 'http://www.luckshire.com/flealord/dakgallery/DakGalleryHome.htm', 'blocked (HTTP 403 Cloudflare)', 'not archived in this pass', 'Old BattleTech art gallery; live status blocked by Cloudflare; not archived in this pass.'),
    ('reggnet_darkphoenix', 'ReggNet Dark Phoenix Headquarters', 'https://www.geocities.ws/CollegePark/4288/battletech/battletech.htm', 'live, static GeoCities copy (last modified 2011; content last updated 1998)', 'archived 2026-12-17 (live copy)', 'Fan-made Dark Phoenix faction, unit roster, Arctic Foxes, Clan Night Hawk and Clan Wolfwere, custom weapons and rules variations by The Neon Samurai; GeoCities.ws copy.'),
    ('battletechmemorial', 'The Battletech Memorial', 'http://battletechmemorial.com/', 'live, static (last modified 2012)', 'archived 2026-12-17 and 2026-12-18 (live copies)', 'Peter Shah fan site with MechWarrior/BattleTech RPG campaign rules, GURPS conversion, campaign seeds, mercenary campaign and house rules; 13 main pages saved 2026-12-17 and 14 more pages (news archive 2003-2010, gallery, links and miniature gallery pages) saved 2026-12-18.'),
    ('antian', 'Antian / 図書館同盟 (Library Alliance)', 'http://www.antian.sakura.ne.jp/trpg/trpg_battle.htm', 'live, static (last modified 2004)', 'archived 2026-12-17 (live copy)', 'Japanese BattleTech and MechWarrior RPG site with LAM rules, replay logs, fiction, glossary and Dark Age pages by 安田ひろし; 7 fan TRPG text files (replay logs, fiction and custom unit data) saved live.'),
    ('mercs_star_jp', "Mercenary's Star (old Infoseek site)", 'http://mercs.at.infoseek.co.jp/', 'dead (old Infoseek URL)', 'archived 2003-2005 (Wayback copy)', "Old Japanese Mercenary's Star site with BattleTech/MechWarrior mercenary unit profiles, history and Dark Age pages; now at mercs.web.fc2.com. Wayback copies saved."),
    ('jadefalconclan', 'Clan Jade Falcon Nest', 'http://www.jadefalconclan.com/', 'dead (no response)', 'archived 2000-2003 (Wayback copy)', 'Fan Clan Jade Falcon recruiting site with home, bloodnames, cadets, application and cadet pages; Wayback copies saved.'),
    ('zhukov_au', 'The Zhukov AU', 'https://thezhukovau.wordpress.com/', 'live, WordPress fan project (last post July 2023)', 'archived 2026-12-17 and 2026-12-18 (live pages, Google Drive PDFs and MegaMek files)', 'Fan alternate-universe project by Steven Cross (sharlin648) with Clan Hells Horses, Snow Raven and other Clan sourcebooks, record sheets and XTRO posts; inactive since 2023. Main, blog and XTRO pages and 14 Google Drive PDFs (TROs, XTROs, record sheets and ROM WarShip dossiers) saved on 2026-12-17. On 2026-12-18, 972 more MegaMek files were downloaded from three public Google Drive folders (Ghosts & Shadows, ROM Dossier: Star League and ROM Dossier: Member States): 942 BLK WarShip/unit files, 29 MTF Mech files and 1 zip archive of Wars of Grievance Mech files; one Windows shortcut (.lnk) was skipped. Raw PDFs and the zip are kept in ignored folders for now; MegaMek text files are tracked.'),
    ('mechispania', 'Mechispania', 'http://mechispania.wordpress.com/', 'dead (HTTP 410)', 'archived 2009-12-20 (Wayback copy)', 'Spanish blog for an old MechWarrior player group, with faction combat styles and fan community posts; dead; Wayback copy saved.'),
    ('battlebunker', 'BattleBunker (Mallorca)', 'http://battlebunkermallorca.blogspot.com/', 'live, inactive (last post April 2009)', 'archived 2026-12-17 (live copy)', 'Spanish BattleTech blog with the Kathil 3062-3065 campaign, in-character news and event posts; quiet since 2009.'),
    ('magpage_company_store', "The Company Store / Flynn's Home Page", 'http://www.magpage.com/~flynnmj/', 'dead (no response)', 'archived 1997 (Wayback copies)', "Michael J. Flynn's old BattleTech site with faction background for RPG play, history and intro pages; Wayback copies saved."),

    ('mechwarrior_ru', 'Russian Death Legion HQ (mechwarrior.ru)', 'http://mechwarrior.ru/', 'live, static (last modified 2012; content 2003-2004)', 'archived 2026-12-17 (live copy)', 'Abandoned Russian site of the fan Death Legion: news, Legion history and charter, recruitment, simulators (Vengeance League, MechWarrior 3 and 4), tabletop BattleTech, card BattleTech, roster and links. Webmaster Uncle Dan; copyright 2003; last modified 2012.'),
    ('falconhussars', 'Clan Jade Falcon / 1st Falcon Hussars (falconhussars.narod.ru)', 'https://falconhussars.narod.ru/', 'live, static (last update 2003)', 'archived 2026-12-17 (live copy)', 'Russian fan Clan Jade Falcon and 1st Falcon Hussars site by MechWarrior Vlad (Vladimir) with Clan history, personalities, Touman, unit roster, Clan and Inner Sphere weapons, infantry, vehicles, BattleMechs and naval data; last update 17 September 2003; live static copies saved.'),
    ('solaris7net', 'Solaris 7: Juego de BattleTech por e-mail', 'http://www.solaris7.net/', 'live, abandoned (last forum post January 2014; spam links injected)', 'archived 2026-12-17 (live copy)', 'Old Spanish play-by-mail Solaris 7 league forum; last real posts from 2013-2014; spam keyword links are injected into the forum pages; live copies of the forum index, general and questions boards and the last 2014 Madrid event thread saved.'),
    ('anet_spheretech', 'Inner Sphere TRO (users.anet.com/~cplkagan)', 'http://users.anet.com/~cplkagan/equipment/spheretech/index.html', 'dead (no response)', 'archived 2005-2014 (Wayback copy)', 'Fan-built Inner Sphere Equipment Technical Readout with BattleMech lists for TRO 2750, 3025, 3050, 3055, 3058 and 3060, battle armor, DropShips, JumpShips, WarShips, vehicles and AeroSpace fighters including LAMs; representative unit entries saved; Wayback copies.'),
    ('retrotech', 'RetroTech: BattleTech In The Pre-Clan Era', 'http://www.healey.com.au/~rocky/retro/', 'dead (no response)', 'archived 1998-2001 (Wayback copy)', 'Old pre-Clan BattleTech archive with Project BlueBook catalogue, lost Mechs/aerocraft/vehicles, scenarios from novels and computer games, unit lists and game cheats; Wayback copies saved.'),
    ('battletech3025', 'MultiPlayer BattleTech 3025', 'http://www.battletech3025.com/', 'dead (DNS fail)', 'archived 1999-2000 (Wayback copy)', 'Kesmai Corporation pre-launch site for the persistent online MultiPlayer BattleTech 3025 game (producer Nick Laiacona; web site lead designer Doug Vernon); Classic BattleTech, features, FAQ, Inner Sphere history, faction ranks, timeline, beta registration and credits saved; Wayback copies.'),
    ('mechwarrior_universe', 'MechWarrior Universe (Microsoft ComStar Battlefield Data)', 'http://www.mechwarrior-universe.com/', 'dead (DNS fail)', 'archived 2001-2003 (Wayback copy)', 'Microsoft MechWarrior universe site presenting in-character ComStar Battlefield Data for 3063-3064: history, Houses, Clans, BattleMech profiles, technology, warriors, worlds and MechWarrior 4 development team pages; Wayback copies saved.'),
    ('klargia_battletech', 'The Battletech Memorial (old Klargia host)', 'http://www.klargia.com/~pds/games/btech.html', 'dead (HTTP 404)', 'archived 2002-2008 (Wayback copy)', 'Peter Shah old host of The Battletech Memorial before battletechmemorial.com; links, RPG characters (Jameson, Bick, Cyril, Kelswa, Yorinaga), Thunderstorm custom miniature and Inner Sphere/Clan miniature galleries; Wayback copies saved.'),
    ('jadefalcons', 'Clan Jade Falcon (jadefalcons.com)', 'http://www.jadefalcons.com/', 'dead (DNS fail)', 'archived 2003-2005 (Wayback copy)', 'Fan Clan Jade Falcon recruiting and community site with academy roster, Touman, clan art, application form and Ironhold enclave portal; site designed by Seth, maintained by Talon Drake; Wayback copies saved.'),
    ('kerensky_btech', "Patrick's Battletech Archive", 'http://kerensky.tierranet.com/btech/', 'dead (DNS fail)', 'archived 1998-2006 (Wayback copy)', "Patrick's old BattleTech archive with Battle ROM video clip galleries and history reference pages for the Inner Sphere, Star League, Successor States, Periphery, ComStar, Clans, mercenaries and Chaos March; Wayback copies saved."),
    ('battletech_karelia', 'Russian BattleTech Resources & Furious Lynx Clan HQ', 'http://battletech.karelia.ru/', 'dead (server timeout; domain lapsed to ISP page)', 'archived 2001-2017 (Wayback copy)', 'Russian BattleTech Resources and Furious Lynx Clan HQ site with news, games, art gallery and Russian history translations; design by MEFISTOPHEL (L. D. MEFISTO); Wayback copies saved.'),
    ('jadefalcon_by', 'Moscow Clan Jade Falcon (Russian BattleTech League)', 'http://www.jadefalcon.by.ru/', 'parked domain', 'archived 2003-2011 (Wayback copy)', 'Russian fan Moscow Clan Jade Falcon site with news, clan history, Coventry campaign translation, old news and photo archive; by Krok and Duke; Wayback copies saved.'),
    ('btbooks_nm_ru', 'BattleTech Library Portal (btbooks.nm.ru)', 'http://www.btbooks.nm.ru/', 'dead (DNS fail; site moved)', 'archived 2006-2011 (Wayback copy)', 'Russian fan BattleTech library portal by Михайлов Дмитрий (Click), Tiraspol (2001-2006): book storage index, fan fiction, fan-translated books/sourcebooks and Gray Death Legion pages; Wayback copies saved; three linked fan stories also saved from Wayback.'),
    ('nnet_btech', "Pirx's Battletech Page", 'http://www.nnet.org/~alf/BTech/btech.htm', 'dead (redirects to domain lander)', 'archived 2001-2024 (Wayback copy)', "Pirx's Russian BattleTech page with introduction to the universe, 'BattleTech for Beginners' article and links; Wayback copies saved."),
    ('whitehole_bme', 'BattleTech Map Editor (BME)', 'http://www.whitehole.demon.co.uk/bme/', 'dead (DNS fail)', 'archived 1999-2000 (Wayback copy)', 'Old BattleTech Map Editor freeware utility site for making custom hex maps; frame, intro, menu and footer pages saved; Wayback copies.'),
    ('ourbattletech', 'Our BattleTech (OBT)', 'https://www.ourbattletech.com/', 'live, active (posts 2025-2026)', 'selected fan PDFs, full campaign map series and index archived 2026-12-17/18 (live copies and Wayback copies)',      'BattleTech fan community; fan downloads index page and selected fan-made PDFs (Renegade Tech rules, Shattered Dawn Fanbooks 1, 2, 3 and 5, Fanmap 2, Hexare Grenadiers scenario, Army Reports, Kapteyn Universe books, Field Manual Clans, Field Report AFFS, record sheets and Fanpack 1 RS 2800) archived. 2026-12-18 additions from the fan downloads page: TRO 3063 Print Quality PQ5 and Web Quality WQ7, all 39 campaign maps (18 live and 21 Wayback copies), four Kapteyn Universe PDFs, a Kapteyn map, the Dark Falcons fan novel and three Riding the Dragon maps; 34 old links return 404 and were saved from Wayback or the live media library. Five Andurien Wars map PDFs (3036-3040) have damaged source cross-reference/JPEG streams and are archived as-is. The fifteen official-era era maps (2571, 2596, 3025, 3030, 3039, 3040, 3050, 3051, 3052, 3057, 3063, 3067, 3075, 3085 and 3130) were added on 2026-12-18 at user request. Raw PDFs are kept in ignored folders for now.'),
    ('nogutsnogalaxy', 'No Guts No Galaxy', 'https://nogutsnogalaxy.net/', 'live, active (merch shop 2026)', 'not archived in this pass', 'BattleTech and MechWarrior merchandise shop and community site; active in 2026; old fan content not preserved.'),
    ('lachozadelorco', 'La Choza del Orco', 'https://lachozadelorco.foroactivo.com/', 'live, active forum', 'not archived in this pass', 'Spanish general gaming forum with BattleTech threads linked from BattleBunker; active in 2026.'),
    ('steelcommand', 'Steel Command', 'http://www.steelcommand.com/', 'live, different site (HTTP 200)', 'not archived in this pass', 'Old MechWarrior-related address now serves Cloudflare/other content; no old BattleTech pages found.'),
    ('invasion_ru', 'Invasion.ru', 'https://www.invasion.ru/', 'repurposed (HTTP 200)', 'not archived in this pass', 'Old Russian gaming domain now shows a subscription page; old BattleTech content not available.'),
    ('mwo_wiki_old', 'MWO Wiki (mwowiki.org)', 'http://www.mwowiki.org/', 'parked domain', 'not archived in this pass', 'Old MechWarrior Online wiki domain now a parked Hover page; not archived.'),
    ('blackclaws', 'Black Claws (blackclaws.com)', 'http://www.blackclaws.com/', 'repurposed (redirects to Battlefy)', 'not archived in this pass', 'Old BattleTech team site now redirects to a Battlefy player hub; old pages not archived.'),
    ('rdl_battletech', 'RDL BattleTech (rdl-battletech.ru)', 'http://www.rdl-battletech.ru/', 'expired domain (Webnames notice)', 'not archived in this pass', 'Russian domain registration expired; 2014 Wayback captures show an unrelated computer site, not BattleTech.'),
    ('wbu_bt', 'WBU-BT archive', 'http://www.wbu-bt.com/', 'dead (DNS fail)', 'not archived in this pass', 'Old BattleTech forum address; Wayback captures show a generic search portal, no BattleTech content.'),
    ('kearny_fuchida', 'Kearny-Fuchida forum (foros.net)', 'http://server3.foros.net/viewtopic.php?t=423&mforum=KearnyFuchida', 'parked / for sale', 'not archived in this pass', 'Spanish BattleTech forum link now parked; no usable BattleTech content in captures.'),
    ('wolfnet_germany', 'WolfNet (germany.net)', 'http://www.germany.net/teilnehmer/101/9817/', 'dead (timeout)', 'not archived in this pass', 'German WolfNet fan page from 1999; Wayback has only the frameset with a missing navigation frame; no content saved.'),
    ('starlance_mw3', 'StarLance MechWarrior 3 League', 'http://www.starlance.com/mw3/', 'dead (DNS fail)', 'not archived in this pass', 'MechWarrior 3 league site; Wayback has only a 2001 frameset with no captured content pages.'),
    ('mechwarrior_it', 'MechWarrior.it', 'http://www.mechwarrior.it/', 'dead (no response)', 'not archived in this pass', 'Italian MechWarrior community linked from CBT Italia; 2015 Wayback capture failed to load and live domain is dead.'),
    ('elarbolblanco', 'El Arbol Blanco', 'https://www.elarbolblanco.com/', 'different live site (bookstore)', 'not archived in this pass', 'Old Spanish BattleTech link now a comics/manga shop; old content not available.'),
    ('oldbattletech', 'Old BattleTech (oldbattletech.de)', 'https://oldbattletech.de/artikel.php?id=146', 'live, active', 'selected fan files archived 2026-12-17 and 2026-12-18 (live copies)', 'Active German BattleTech site with record sheets, scenario, fan Mech and fan archive pages; 6 article index pages, 56 scenario ZIPs, 7 fan Mech PDFs and 19 more custom design ZIP/PDF files from the record sheets article saved (record sheets, 20 scenarios, fan Mechs and MechForce material); official and MWDA sections skipped.'),
    ('battletech_force_builder', 'BattleTech Spreadsheet Force Builder (TaupeLeader)', 'https://docs.google.com/spreadsheets/d/11A5dAp2ClIOsHd6oIrqYBD64dUTNFeMSkEFRAYSHVnU/edit?usp=sharing', 'live, shared on BattleTech forums May 2025', 'archived 2026-12-17 (live export)', 'Fan-made Classic BattleTech force builder spreadsheet by TaupeLeader, posted on the official BattleTech forums; exported as XLSX and CSV.'),
    ('pdfcoffee', 'PDFCoffee TRO 2866 fan PDF (Sarna.net mirror)', 'https://pdfcoffee.com/technical-readout-tro-2866-rise-of-the-scavengers-fan-made-pdf-free.html', 'PDFCoffee page blocked by Cloudflare; Sarna mirror file live', 'archived 2026-12-17 (Sarna.net mirror; raw PDF kept locally in ignored folder for now)', 'Fan-made Technical Readout 2866: Rise of the Scavengers by Michael Todd; PDFCoffee blocks bots, so the same PDF was downloaded from the Sarna.net/files fan mirror.'),
    ('battletechreader', 'The Battletech Reader (TRO: 3063 blog)', 'https://battletechreader.blogspot.com/', 'live, active (posts 2026)', 'selected blog pages and linked fan PDFs archived 2026-12-17/18 (live copies)', 'Fan-made TRO: 3063 project blog by Steven Satak; active in 2026; final release and welcome pages, four linked od.lk PDFs (Art of the TRO, Alpha Strike rules cards, Record Sheets Mk33 and TRO 3063 Web Quality WQ9), and TRO 3063 Print Quality PQ8 plus the Making a Fan TRO guide extracted from the linked Dropbox folder saved.'),
    ('piratepoint', 'PIRATE POINT (BattleTech queer punk fanzine)', 'https://piratepoint.itch.io/', 'live, issues 1-3 (2025-2026)', 'archived 2026-12-17/18 (live copies)', 'Fan-made queer punk BattleTech fanzine presented by the Star League Discord; Issue 1 (March 2025) Digital, Print-Ready and Accessible PDFs, Issue 2 (September 2025) Digital and Print-Ready PDFs, Issue 3 (March 2026) Digital and Print-Ready PDFs, and all three issue pages saved; the print instructions image was skipped.'),
    ('prideanthology', 'BattleTech Pride Anthology', 'https://prideanthology.itch.io/', 'live, 2023-2026 editions', 'archived 2026-12-17 (live copies)', 'Fan-made BattleTech Pride fanzine anthologies; PDFs for 2023, 2024, 2025 and 2026 plus the 2025 Crab CRB-57 Canopus Special record sheet and issue pages archived; EPUB and PNG files skipped.'),
    ('outreach_fanzine', 'Outreach Anthology (Star League Discord)', 'https://outreach-fanzine.itch.io/', 'live, Issue 1 (June 2026)', 'archived 2026-12-17 (live copies)', 'Fan-fiction BattleTech anthology by the Star League Discord community; Outreach Issue 01 PDF, Issue 1 Record Sheets PDF and issue page saved; EPUB skipped.'),
    ('mechstrategen', 'MechStrategen - Voices of the Inner Sphere', 'https://mechstrategen.de/en/new-pdf-release-voices-of-the-inner-sphere-70-stories-from-the-world-of-battletech-free-download', 'live, fan PDF released 2026-09-11', 'archived 2026-12-17 (live copy)', 'German BattleTech fan blog by Sören Spieckermann; Voices of the Inner Sphere article and PDF plus the campaigns pages and 11 Alpha Strike campaign and scenario PDFs saved (Broken Sword, Battle for Brixtania and Battle for Damian in German and English, plus Luthien 3052, Wolcott, Andurien, New Avalon and the War of 3039).'),
    ('battletechfuture', 'Battletech Into The Future - Resources', 'https://battletechfuture.com/battletech-resources/', 'live, active (posts December 2026)', 'selected fan document, resources and homebrew pages archived 2026-12-17 and 2026-12-18 (live copies)', 'Active fan site; resources page, Homebrew Rules page, CAZ-series Cazador homebrew Mech page and three Gundamtech pages (rules prototype, GINN and Heavyarms) saved, with the linked fan DOCX files Aurigan Trade Alliance, circa 3151 by Etienne Falardeau and 6 Tech Level construction rules (WIP); rest of site not archived.'),
    ('operation_lancaster', 'BattleTech: Operation Lancaster', 'https://battletechfanon.fandom.com/wiki/Operation_Lancaster', 'live, 514-page fan sourcebook (Dropbox)', 'archived 2026-12-18 (live copies)', 'Fan-made 514-page sourcebook and Technical Readout led by Devin Ramsey, with Donald Butler, Zach Schaffer and others; sourcebook V106 and Record Sheets PDFs downloaded from the author Dropbox links listed on the BattleTech Fanon Wiki. Three more linked Dropbox packs were added on 2026-12-18: OpLancaster MegaMekLab Files RAR, OpLancaster Alpha Strike Cards RAR (99 MB) and OpLancaster Art Collection RAR (455 MB). Raw PDFs and RAR files are kept in ignored folders for now.'),
    ('battletechfanon', 'BattleTech Fanon Wiki (direct fan files)', 'https://battletechfanon.fandom.com/', 'live, fan wiki', 'fan TROs, record sheets, unit files and wiki articles archived 2026-12-18 (live copies)', 'Independent BattleTech fanon wiki. First pass on 2026-12-18 saved seven linked fan PDFs (TRO Fan Council 3048, TRO 3062 Orion Aerospace Book 1 and Addendum, Army Report AFFS 3025, Field Manual: The Society, MechWarrior Second Edition Optional Rules and The Hexening Sector Atlas) and seven wiki articles. Expanded later on 2026-12-18 with the complete Category:Fan Technical Readouts: 52 new wiki pages (47 new fan TRO articles, two record sheet collection pages and three category pages) and 150 new files (82 PDFs, 41 MegaMek MTF/BLK files from the Delranes Military Equipment 3059 folder, 9 ZIP archives, 17 WebP record sheet images and 1 RAR archive), including the Society XTRO, Society record sheets and combined XTRO & record sheet PDFs, fan TROs from Google Drive and Dropbox links, and 52 individual record sheet files (PDF and image pairs) from Category:Individual Record Sheets. Raw binaries are kept in ignored folders for now; MegaMek text files and HTML pages are tracked.'),
    ('kieran_sheets', 'Kieran Vincent Rowley custom record sheets (Google Drive)', 'https://drive.google.com/drive/folders/18chMT5KQApwqgA6UbEZ4ZfwPO2lyJK7C', 'live, public Google Drive folder', 'archived 2026-12-18 (live copies)', "Custom-layout BattleTech Mech record sheets by Kieran Vincent Rowley, linked from Vulture's Wargaming Blog. The public Google Drive folder contains 545 PNG files in 21 folders (A Game of Armored Combat, Beginner Box, Inner Sphere Battle Lance and Command Lance, Mercenaries, Reference Sheets, Alternate ClanBuster Logos and Clan Emblems). 425 unique PNG images (789 MB) were kept; 120 duplicate images that appear in both the root folder and subfolders were dropped. Vulture's blog post and the Drive folder listing page were also saved. Raw PNGs are kept in the ignored folder for now; HTML pages, extracts and manifest rows are tracked."),
    ('outworlds_wastes', 'BattleTech: Outworlds Wastes', 'https://outworlds-wastes.jeremylt.org/', 'live, fan campaign project', 'archived 2026-12-18 (live copies)', 'Fan narrative league and campaign framework by Jeremy L Thompson; full rules library from the project GitHub repository (rules, quickstart, Chaos Campaign rules, scenario packs, faction books, Pride scenarios and more, 67 PDFs) and 36 pages from the outworlds-wastes and outworlds-chaos sites saved.'),
         ('spawningpool', 'Spawningpool archive - BattleTech and mecha files', 'https://files.spawningpool.net/docs/Tabletop%20Gamez/Vault%202.0/', 'live, file archive', 'BattleTech and mecha magazines, RPG books, collections, the BattleTech [multi] library and official BattleTech/MechWarrior book folders archived 2026-12-18 (live copies)', 'File archive hosting old BattleTech and mecha tabletop material. BattleTech magazines: all eight issues of Fanzine Battletech (ed. Jeff), five issues of Argent Fire, BattleTechnology issues 001-021, Issue Index, The Early Years, The Lost Issues PDF and RAR parts, Commando Quarterly, Future Wars, The Mech Factory / The Tech Factory, MechForce Quarterly and Shrapnel, with directory index pages. 2026-12-18 mecha pass: Mecha Press issue 11 (Ianus Publications) and mecha-based content from Vault 2.0 TTRPG-Gamebooks and Collections: the Anime & Cartoon RPG Mecha & Kaiju collection (50 files), Mekton, Robotech and Robotech (Palladium), Gundam, Evangelion, DragonMech, Armored Trooper Votoms, Mecha Hack, Mecha Crusade, Mecha vs Kaiju (True20 and FUDGE/FATE), Mechanical Dreams, The Mechanoids, Mechasys, Technoir/Mechnoir, Heavy Gear, Gear Krieg, Jovian Chronicles, Silhouette core rules, GURPS Mecha, BESM d20 Mecha and several mecha supplements, with 25 directory index pages. 2026-12-18 BattleTech [multi] pass: the full official BattleTech [multi] library (1,267 files, 12.6 GB: 1,013 PDFs, 176 EPUB novels, 62 JPG images, 6 7z archives, 2 PNG images, 2 JPEG images, 2 text files, 1 DOC, 1 XLS, 1 GIF and 1 MOBI) with 61 directory index pages, added at user request. 2026-12-18 continuing dig: the official BattleTech and Mechwarrior book folders (9 files: 7 PDFs and 2 RAR parts, including Total Warfare 7th Printing, MechWarrior Destiny, MechWarrior 3rd Edition, MechWarriors Guide to Solaris VII, MechWarriors Guide to the Clans and BattleTechnology Special Edition - The Lost Issues) with 5 directory index pages; 59 classic BattleTech novel EPUBs and the German audiobook Goldene Regel from the Fiction-and-audiobooks folder; and 2 BattleTech CCG PDFs from the Card-board-and-miniature-games folder, with 11 directory index pages. Raw PDFs, archives, images, Office files, EPUB and MOBI files are kept in ignored folders for now.'),
    ('jaredblando', 'Jared Blando - BattleTech', 'https://jaredblando.com/battletech', 'live, artist page', 'archived 2026-12-18 (live copies)', 'Artist page with free fan BattleTech Alpha Strike downloads; Narrative Campaign v1.4, fillable Infantry Detachment unit card and page saved.'),
    ('comstar_home_blog', 'ComStar blog - Strategos Level 3 fan blog', 'https://comstar.home.blog/', 'live, fan blog', 'archived 2026-12-18 and 2026-12-19 (live copies)', 'ComStar fan blog (Strategos Level 3 / Stuart Marsh); all 177 sitemap pages (129 posts, 37 tracks and 11 pages, including the earlier Betrayal of Ideas article) and 82 new uploaded or linked files saved; 2 duplicate PDFs dropped and one dead Dropbox PDF link skipped.'),
         ('lostastronaut', 'Lost Astronaut Studios - BattleTech maps', 'https://lostastronaut.com/bt/', 'live, page updated; old maps folder 404', 'all linked Creative Commons fan map PDFs and PNG images archived 2026-12-18 (live copies)', 'Lost Astronaut Studios BattleTech page saved with all three linked Creative Commons map PDFs (Deep Space Battle Platform, Mars: Proctor Crater Dunes and Mars: Danielson Crater) and all three PNG map images. The old maps folder returns 404 and no other old maps were found in Wayback. Raw PDFs and PNG images are kept in ignored folders for now.'),
    ('smallrealities', 'Small Realities BattleTech maps', 'https://smallrealities.com/index.php/battletech/23-battletech-maps', 'live, map gallery', 'archived 2026-12-18 (live copies)', 'Gallery of eight free print-and-play BattleTech map PDFs created in HeavyMetal Map by Jim Williamson (coastal hills, beach head, canyon, Desert Edge and River Valley maps); page and all eight PDFs saved.'),
    ('sarna', 'Sarna.net Downloads (BattleTech file archive)', 'https://www.sarna.net/files/', 'live, active', '7,911 of 7,943 listed files and 408 directory index pages archived 2026-12-18 (live copies)', 'Download section of Sarna.net (BattleTechWiki): 7,943 listed files in five main folders (media 5,629 files, programs 1,008, docs 697, data 174, designs 435) covering fan sourcebooks, Technical Readouts, record sheets, guides, newsletters, stories, old magazines, cardstock, audio, video, images, unit designs, data files and old programs. 7,911 files and 408 directory index pages saved on 2026-12-18; 32 listed files return a 404 page at the source and have no Wayback capture (30 MechCommander solo mission and savegame zips, mechman.zip and is_&_clan_refits.zip). Some files have odd content at the source: 16 .mp3 files are WAV audio, 2 .pdf files are MacBinary, 1 .avi is ASF/WMV, 3 images do not match their extension, 4 images are 0 bytes and several files needed the direct file path because the download link failed; they are archived as-is with notes. Raw files are kept in ignored folders for now; extracts, index pages and manifest rows are tracked.'),
    ('pryderock', 'Pryde Rock Industries', 'http://pryderockindustries.com/', 'dead (HTTP 404; Wayback copy)', 'archived 2003-2022 captures (Wayback copies)', 'Classic BattleTech fan software and game aids site by Pryde Rock Industries, including HeavyMetal add-ons, game aids, blank record sheet and force card zips, product scans and The Human Sphere fan universe. Dead; Wayback lists 2,349 items (623 download files and 1,635 HTML pages). Selected subset archived from Wayback on 2026-12-18: 61 download files (HeavyMetal add-ons, skins, map boards and DOS tools, 42 MB) and 604 HTML pages (main site, The Human Sphere, DokuWiki stories and The Gateway).'),
    ('archiveorg', 'Internet Archive BattleTech items', 'https://archive.org/', 'live, active', 'downloaded 2026-12-18 (live copies)', 'Independent and fan-made BattleTech items preserved on the Internet Archive: Technical Readout: Syberia fan sourcebook (2011, first and 2nd print), BattleTech TCG card scans and rule documents (1996-1998 card sets and rulebooks), Computer BattleTech Milestone 8 prototype CD (1998) and Hacker Public Radio episode 2608 (2018). Item pages and files archived 2026-12-18 (25 items).'),
    ('battletech_pl', 'BattleTech.pl (Polish portal)', 'https://battletech.pl/', 'live, active', 'archived 2026-12-18 (live copies)', 'Polish BattleTech portal; home page, Download page and the fan-made Polish Mech Postrach Bielsko-Bialej (Scamboar) package saved (STL, MegaMek MTF, PDF record sheets, zip pack and images).'),
    ('talesperiphery', 'Tales From The Periphery', 'https://www.talesfromtheperiphery.org.uk/', 'live, active', 'archived 2026-12-18 and 2026-12-19 (live copies)', 'UK BattleTech community and podcast site; home, 24 posts, 25 podcast pages, 147 event pages, 52 directory entries, info and product pages saved (shop, cart, checkout and account pages skipped), plus 12 linked fan files including Crown Tourney and Periphery Assault packs, results and 3D models.'),
    ('wolfsdragoons', "Wolf's Dragoons", 'https://wolfsdragoons.com/', 'live, active', 'archived 2026-12-18 (live copies)', "Alpha Strike 350 fan group site; home page, 350 Resources page, Cryodex tournament software, Alpha Strike Core Tournament Rules PDF and a sample force list."),
    ('hpgnet', 'HPGnet BattleTech directory', 'https://www.hpgnet.org/', 'live, active', 'archived 2026-12-18 (live copies)', 'Independent directory of BattleTech pages: maps, map sheets, tools, games, mods, community, reading and retrotech links; 16 directory pages saved.'),
    ('unmech3', 'UnMech3', 'https://unmech3.org/', 'live, active', 'archived 2026-12-18 (live copies)', 'Fan update and preservation project for MechWarrior 3; home page and UnMech3 Stable Windows release zip (60 MB) saved.'),
    ('victorypoint', 'Victory Point Productions', 'https://victorypointproductions.neocities.org/', 'live, fan project site', 'archived 2026-12-18 (live copies)', 'Independent BattleTech fan rules site by Victory Point Productions on Neocities; Instant Action fast-play rules (version 6.0 PDF), Chaos March map campaign, HexTech Empires rules, 4 campaign contract PDFs, 4 Instant Action battle report PDFs and 6 site pages saved.'),
    ('colbosch', 'ColBosch - Mechfall (itch.io)', 'https://colbosch.itch.io/mechfall', 'live, fan fiction', 'archived 2026-12-18 (live copies)', 'BattleTech fan fiction by Big Spooky ColBosch: Mechfall, a three-page PDF about a Ghost Bear MechWarrior; itch.io page and PDF saved.'),
    ('francisco_duarte', 'Francisco Duarte - Blakes War and MechWarrior: Living Legends (itch.io)', 'https://francisco-duarte.itch.io/', 'live, fan LEGO instructions and fan fiction', 'archived 2026-12-18 (live copies)', 'Fan-made BattleTech LEGO building instruction PDFs (Blakes War 01 The Periphery, 02 Capellan Confederation, Battle for Artru, Warfleets 01-04) and the two-volume Mechwarrior: Living Legends fan novel; 9 itch.io pages and 9 PDFs saved.'),

    ('jeremylt', 'Jeremy L Thompson BattleTech sites', 'https://battletech.jeremylt.org/', 'live, fan project sites', 'archived 2026-12-18 (live copies)', "Personal BattleTech sites by Jeremy L Thompson: experimental Atlas and Riever variants, Star League Monthly Mech Design Contest entries, Alpha Strike Epic scenarios, basic artillery rules, Skirmishers skirmish rules and Mercenary's Pride scenarios; 16 pages, 31 PDFs and 25 MegaMek MTF/BLK files saved."),
    ('scottsgameroom', "Scott's Game Room - BattleTech custom units", 'https://scottsgameroom.com/battletech/', 'live, blog', 'archived 2026-12-18 (live copies)', "Custom BattleTech unit posts by Scott Boehmer: Trebuchet TBT-7Mr and TBT-7Mr2, 3059 Medium Class Invitational designs and Blackjack BJ-1 Ol' Jackie; 4 pages and 4 record sheet PDFs saved."),
    ('builtforwar', 'Built for War fan TRO', 'http://builtforwar.blogspot.com/', 'live, inactive (last post 2020)', 'archived 2026-12-18 (live copies)', 'Built for War collaborative fan BattleTech Technical Readout blog; 74 blog and archive pages plus the TRO Preview 2.1 PDF (63.7 MB, from MediaFire) saved.'),
    ('aanhet', "Denebola's Warriors and Open-TRO", 'http://games.aanhet.net/bt/', 'live, static legacy site', 'archived 2026-12-18 (live copies)', "BattleTech, Denebola's Warriors and Open-TRO fan site with custom BattleMech designs, Open Technical Readout status, Kowloon images and Fallguy's Distance Plotter; 35 pages and 2 tool files saved."),
    ('puntonadir', 'Puntonadir Spanish BattleTech forum', 'https://puntonadir.foroactivo.com/', 'live, active forum', 'archived 2026-12-18 (live copies)', 'Spanish BattleTech forum; project board archive: all 77 topics on El Espiritu de la Perditecnia (projects) board including the project catalog, Perditecnia magazine and Solaris CPP release threads, plus 2 catalog PDFs (Dossier PN 3.7 Jinjiro and Perditecnia #4) and the earlier FanMechs Hispanos index thread and two fan Mech boards (3 pages). 31 other catalog PDFs matched files already in JBTIICRework and were dropped.'),
    ('battletech_atwiki_jp', 'BattleTech Japanese Rules Wiki (バトルテック日本語ルール@ ウィキ)', 'https://w.atwiki.jp/battletech/', 'live, unofficial fan wiki', 'archived 2026-12-18 (live copies)', 'Japanese unofficial BattleTech rules and fan wiki; 69 pages saved: rules summaries, custom Mechs and variants, faction and campaign pages, Q&A and scenarios.'),
    ('clanwolf_net', 'ClanWolf Netzwerk (Clan Wolf Germany)', 'https://www.clanwolf.net/', 'live, active fan club', 'archived 2026-12-18 (live copies)', 'German Clan Wolf fan club site; home page, 18 unique viewpages, 5 news pages, document indexes and 3 fan PDFs (RPG Tukayyid 2016, RPG Invasion 2017 Warchest, Con of Blood 2025) saved.'),
    ('hpgstation_de', 'HPG Station - BattleTech Nachrichten', 'https://hpgstation.de/', 'live, active fan news site', 'archived 2026-12-18 (live copies)', 'German BattleTech news and fan site; 24 guide, FAQ, convention report and category pages saved.'),
    ('btbooks_ru', 'Библиотека Battletech (btbooks.ru) and forum workshop', 'http://btbooks.ru/', 'live, active Russian fan library and forum', 'archived 2026-12-18 (live copies)', 'Russian BattleTech online library and forum; library translation page, mech chronology, ProtoMech rules and Elemental articles, 5 translated rulebook and scenario PDF/RAR files, forum index and 37 custom-design threads plus SimpleTech attachments saved.'),
    ('conclave_aventura', 'Conclave da Aventura - BattleTech Brasil', 'https://conclavedaaventura.blogspot.com/', 'live, inactive blog', 'archived 2026-12-18 (live copies)', 'Brazilian Portuguese BattleTech blog; 16 posts and 23 fan record sheets, rules translations, game aids, maps and papercraft files saved (MediaFire downloads).'),
    ('campbthist', 'Campanha Battletech Histórias', 'https://www.campbthist.club/', 'live, active Brazilian fan campaign', 'archived 2026-12-18 (live copies)', 'Brazilian Portuguese BattleTech campaign blog; 11 main pages and 18 campaign and mission posts saved.'),
    ('fevrierdorian', 'fevrierdorian - BattleTech Quick-Start Rules (French)', 'https://fevrierdorian.com/carnet/pages/battletech-quick-start-rules-traduction.html', 'live, fan translation page', 'archived 2026-12-18 (live copy)', 'French fan translation of the BattleTech Quick-Start Rules for French players; page saved and translated back to English.'),
    ('papertech', 'PaperTech - papercraft BattleTech', 'http://papertech.unblog.fr/', 'dead (live site times out)', 'archived 2009-2021 (Wayback copies)', 'French papercraft BattleTech blog; 12 paper model posts (Goliath, Naga, Raptor, Gargoyle, Executioner, Ice Ferret, Naginata, Rampage, Targe, Axeman, Woodsman) and gallery page saved from Wayback captures.'),
    ('cargad_com', 'Cargad - BattleTech reglamento traducido al castellano', 'https://cargad.com/index.php/2022/06/09/battletech-reglamento-traducido-al-castellano/', 'live, Spanish wargaming site', 'archived 2026-12-18 (live copy)', 'Spanish announcement page for the fan translation of the BattleTech rules into Castilian; page saved.'),
    ('bt_rising_hispania', 'Battletech Rising Hispania (Spanish fan translation group)', 'https://elojodelterror.mforos.com/2152576-battletech-rising-hispania/', 'live forum and public Google Drive folder', 'archived 2026-12-18 (live copies)', 'Spanish fan translation group; 12 forum threads including the Alpha Strike introductory rules in Castilian, public Google Drive folder listing and the 33.9 MB fan-translated BattleMech Manual en castellano PDF saved.'),
    ('battletechesp', 'Battletech ESP blog', 'https://battletechesp.blogspot.com/', 'live, inactive (last post February 2018)', 'archived 2026-12-18 (live copies)', 'Spanish BattleTech blog with custom Mech articles, scenarios and a MegaMek tutorial; all 11 posts saved and translated to English.'),
    ('samlib_ru', 'Samizdat (samlib.ru) Russian BattleTech fan fiction', 'https://samlib.ru/s/sejtimbetow_samat_ajdosowich/mohnatyetopori.shtml', 'live, author-hosted fan fiction', 'archived 2026-12-18 (live copy)', 'Russian BattleTech fan novella Mokhnatye Topory (Furry Axes) on Samizdat; page saved.'),    ('battletech_zh_huiji', 'BATTLETECH中文维基 (BattleTech Chinese Wiki)', 'https://battletech.huijiwiki.com/wiki/首页', 'live, fan wiki (Cloudflare blocks scripted access)', 'archived 2018-10-30 (Wayback copy)', 'Chinese BattleTech fan wiki hosted on HuijiWiki; live site returns Cloudflare 403 to scripts; Wayback copy of the main page (22 articles) saved.'),
    ('battletech_zh_gcores', 'GCORES BattleTech/MechWarrior translations by ggggffffffff', 'https://www.gcores.com/', 'live, Chinese game media site', 'archived 2026-12-18 (live copies)', 'Chinese fan translations of BattleTech/MechWarrior rulebook and sourcebook material on GCORES; 32 articles from the MechWarrior 1st/2nd edition portfolios plus 1 MechWarrior series explainer saved.'),
    ('battletech_zh_bilibili', 'Bilibili BattleTech/机甲战士-器械装备 translation collection', 'https://www.bilibili.com/read/readlist/rl502005', 'live, Chinese video/article site', 'archived 2026-12-18 (live copies)', 'Chinese fan translation collection of Sarna.net BattleTechWiki articles on Bilibili; collection page and all 98 articles saved.'),
    ('battletech_ko_naver', 'Naver blogs (Korean BattleTech fan posts)', 'https://blog.naver.com/', 'live, Korean blog platform', 'archived 2026-12-18 (live copies)', 'Korean BattleTech fan blog posts on Naver: BATTLETECH localization patch project, BattleTech/MechWarrior series review and MechWarrior 5 post; 3 posts saved via mobile view.'),
    ('battletech_ko_github', 'angel606k Korean BattleTech localizations (GitHub)', 'https://github.com/angel606k/BattleTech-Korean-Localization', 'live, Korean fan localization projects', 'archived 2026-12-18 (live copies)', 'Korean fan localization project pages and READMEs for BATTLETECH and MechWarrior 5: Clans on GitHub.'),
    ('battletech_ko_dcinside', 'DCInside BattleTech-MechWarrior minor gallery (배틀테크-맥워리어 마이너 갤러리)', 'https://gall.dcinside.com/mgallery/board/lists?id=mwo', 'live, Korean community gallery', 'archived 2026-12-18 (live copies)', 'Korean BattleTech-MechWarrior community on DCInside; gallery main page and a MechWarrior 5: Clans Korean localization patch release post saved.'),
    ('battletech_pt_tribogamer', 'Fórum Tribo Gamer - BATTLETECH translation project', 'https://forum.tribogamer.com/viewtopic.php?t=48817', 'live, Brazilian gaming forum', 'archived 2026-12-18 (live copy)', 'Brazilian Portuguese forum thread for the BATTLETECH Digital Deluxe Content fan translation project; thread page saved.'),
    ('fondationdraco', 'Fondation Draco - BattleTech (French)', 'https://fondationdraco.fr/category/battletech/', 'live, active French fan site', 'archived 2026-12-18 (live copies)', 'French Shadowrun/BattleTech fan site Fondation Draco; BattleTech category page and all 50 BattleTech posts (2009-2025) saved and translated to English.'),
    ('edgepedia_hi', 'Edgepedia - BattleTech articles (Hindi)', 'https://www.edgepedia.org/hi/बैटलटेक', 'live, AI-written encyclopedia', 'archived 2026-12-19 (live copies)', 'Hindi-language Edgepedia encyclopedia articles: BattleTech, BattleTech (video game), MechWarrior 5: Mercenaries, MechWarrior 5: Clans and FASA; Edgepedia (Biostate AI), Edgepedia Community License 1.1 (free to use with credit); archived as the only Hindi BattleTech content found.'),
    ('edgepedia_ar', 'Edgepedia - BattleTech articles (Arabic)', 'https://www.edgepedia.org/ar/باتل-تك', 'live, AI-written encyclopedia', 'archived 2026-12-19 (live copies)',      'Arabic-language Edgepedia encyclopedia articles: BattleTech, BattleTech (video game), MechWarrior 5: Mercenaries, MechWarrior 5: Clans and FASA; Edgepedia (Biostate AI), Edgepedia Community License 1.1 (free to use with credit); archived as the only Arabic BattleTech content found.'),
    ('fochtsnetwork', "Focht's Network - BattleTech events group (Toronto)", 'https://fochtsnetwork.wixsite.com/fochtsnetwork',
     'live, active Canadian fan events group', 'archived 2026-12-19 (live copies)',
     "Toronto, Ontario fan-run BattleTech gaming and events organization; home, network/about and events pages saved."),
    ('battletech_calgary', 'BattleTech Resources Calgary', 'https://battletechresourcescalgary.wordpress.com/',
     'live, static Canadian fan resource page', 'archived 2026-12-19 (live copies)',
     'Calgary, Alberta fan directory for local BattleTech players, stores, clubs, podcast and links; home and about pages saved.'),
    ('tabletoptrooper', 'Table Top Trooper - BattleTech posts (Victoria, BC)', 'https://tabletoptrooper.blogspot.com/',
     'live, active Canadian hobby blog', 'archived 2026-12-19 (live copies)',
     'Victoria, British Columbia hobby blog; all 28 BattleTech-labelled posts (2022-2026) archived, including Alpha Strike, painting and Patchwork Guild games.'),
    ('btbr_club', 'Battletech Brasil (btbr.club)', 'https://btbr.club/',
     'old domain moved to btbr.com.br single-page app; blog preserved in Wayback', 'archived 2026-12-19 (Wayback copies)',
     'Brazilian Portuguese BattleTech community blog, rules and scenario guides and lore; 74 non-campaign pages saved from Wayback captures (2024-2026), translated to English. Campaign subpages skipped because campbthist.club is already archived; 3 thin signup-confirmation and quiz pages skipped.'),
    ('forum_adrenaline', 'Fórum Adrenaline - [TÓPICO OFICIAL] Battletech', 'https://forum.adrenaline.com.br/threads/battletech.632145/',
     'live, Brazilian gaming forum; dormant thread', 'archived 2026-12-19 (live copies)',
     'Brazilian Portuguese forum thread on BATTLETECH and mods; both pages saved and translated to English.'),
    ('cabattletech', 'Comunidad Argentina de Battletech (CABA)', 'https://cabattletech.superforo.net/',
     'live legacy forum, dormant since 2014', 'archived 2026-12-19 (live copies)',
     'Argentine Spanish-language fan forum in Buenos Aires; index, seven BattleTech boards and all 18 topics saved and translated to English.'),
    ('cbtenargentina', 'Battletech Argentina blog', 'https://cbtenargentina.blogspot.com/',
     'live legacy blog, inactive since 2012', 'archived 2026-12-19 (live copies)',
     'Argentine Spanish-language BattleTech news and event blog; home and all 36 BattleTech posts archived (one unrelated Robotech post skipped) and translated to English.'),
    ('btchile', 'Classic Battletech Chile blog', 'https://btchile.blogspot.com/',
     'live legacy blog, inactive since 2012', 'archived 2026-12-19 (live copies)',
     'Chilean Spanish-language BattleTech blog from Quilpué; home and all 5 posts saved and translated to English.'),
    ('mechforceuk', 'MechForce UK (official BattleTech fan club)', 'http://www.mechforceuk.org/',
     'dead (domain offline)', 'archived 2026-12-19 (Wayback copies)',
     'Original MechForce UK site: licensed BattleTech fan club founded in 1987 and folded in 2001; all 30 HTML pages and 5 site images saved from Wayback captures (2000-2001).'),
    ('thedragonstears', 'The Dragons Tears (MechForce UK chapter)', 'http://www.thedragonstears.org/',
     'dead (domain offline)', 'archived 2026-12-19 (Wayback copies)',
     'MechForce UK chapter site for Brighton and Worthing; all 29 HTML pages saved from 2001 Wayback captures.'),
    ('flames_of_vengence', 'Flames of Vengence (MechForce UK chapter, Crawley)', 'http://www.flames-of-vengence.co.uk/',
     'dead (domain offline)', 'archived 2026-12-19 (Wayback copies)',
     'MechForce UK chapter site for Crawley; 461 BattleTech HTML pages and 12 fan files (scenario PDFs, army spreadsheets, tournament Word rules and HeavyMetal Pro designs) saved from 2001-2005 Wayback captures; non-BattleTech sections and 4 Windows EXE updates skipped; gallery images were retried slowly and clean downloads are listed in the manifest.'),
    ('salcrump', "SalCrump's Mech Garage (Jan Van Buynder)", 'http://1freespace.com/game/salcrump/',
     'dead (domain offline)', 'archived 2026-12-19 (Wayback copies)',
     'MechForce UK member Jan Van Buynder miniature gallery and painting pages; 29 HTML pages saved from Wayback captures and clean gallery-image downloads were added after the slower retry.'),
    ('sillywiz', "Sillywiz's Site (Mark Roberts BattleTech page)", 'http://sillywiz.cjb.net/',
     'dead (redirector offline)', 'archived 2026-12-19 (Wayback copies)',
     'Thin personal BattleTech page by Mark Roberts linked from MechForce UK; 1 HTML page saved from Wayback.'),
    ('ukbattletechcommunity', 'UK BattleTech Community Google Site', 'https://sites.google.com/view/ukbattletechcommunity/home',
     'live, active community hub', 'archived 2026-12-19 (live copy)',
     'Current UK BattleTech community hub with links to clubs, podcasts, YouTubers and events; home page saved.'),
    ('troubleatthemill', "Trouble At T'Mill - BattleTech posts", 'https://troubleatthemill.blogspot.com/',
     'live, hobby blog', 'archived 2026-12-19 (live copies)',
     "Hobby blog with 7 BattleTech-labelled posts (2013-2026) including a battle report, setting design and The Miller's Tale episode; all 7 saved."),
    ('hexperts', 'The Hexperts BattleTech Podcast', 'https://rss.com/podcasts/hexperts-battletech-podcast/',
     'live, active podcast', 'archived 2026-12-19 (live copies)',
     'UK BattleTech podcast page on RSS.com and its RSS feed text saved; audio episodes not downloaded.'),
    ('battleint', 'BattleInt fan wiki - MFUK and ComNet pages', 'https://battleint.net/',
     'live, fan wiki', 'archived 2026-12-19 (live copies)',
     'BattleInt fan wiki pages about MechForce UK: MechForce United Kingdom and Comnet articles plus Record Books 8, 10, 11, 12 and 14 (7 pages); found through Exa MCP search.'),
    ('paint_it_pink', 'Paint-it-Pink - MekTek and BattleTech musings', 'https://panther6actual.blogspot.com/',
     'live, hobby blog', 'archived 2026-12-19 (live copies)',
     'Ashley Pollard blog; 4 posts about the British MekTek fanzine (1988) and the Battletech musings label page saved (5 pages); found through Exa MCP search.'),
    ('wargamingerratic', 'The Wargaming Erratic - Bradford BattleTech Battalion', 'https://thewargamingerratic.home.blog/',
     'live, hobby blog', 'archived 2026-12-19 (live copies)',
     'UK hobby blog; Bradford BattleTech Battalion and BattleTech tag pages plus the Fiasco 2021 post saved (3 pages); found through Exa MCP search.'),
    ('maidstone_wargames', 'Maidstone Wargames Society - BattleTech', 'https://brigademodels.co.uk/mws/blog/category/rulesets/battletech/',
     'live, club blog', 'archived 2026-12-19 (live copies)',
     'Kent wargames club blog; BattleTech category page and 3 BattleTech meeting or review posts saved (4 pages); found through Exa MCP search.'),
    ('waypointzero', 'WaypointZero - BattleTech scenarios', 'https://waypointzero.co.uk/',
     'live, hobby blog', 'archived 2026-12-19 (live copies)',
     'Hobby blog on a .co.uk domain; 2 BattleTech scenario pages saved (UrbieKombat and BattleTech Olympics); found through Exa MCP search.'),
    ('arpenteurs', 'Les Arpenteurs de Rêves club forum (Haubourdin, France)', 'https://lesarpenteursdereves.1fr1.net/',
     'live fan club forum, active', 'archived 2026-12-19 (live copies)',
     'French club forum in Haubourdin; home and 4 BattleTech campaign and rules threads saved (5 pages) and translated to English; found through Exa MCP search.'),
    ('ephemere', 'Éphémère association forum (France)', 'https://forum.association-ephemere.org/',
     'live fan association forum, active', 'archived 2026-12-19 (live copies)',
     'French association forum; 6 BattleTech campaign and session threads saved and translated to English; found through Exa MCP search.'),
    ('warmania', 'Warmania French wargaming forum', 'https://warmania.com/forum/showthread.php?tid=225',
     'live fan forum, active', 'archived 2026-12-19 (live copies)',
     'French wargaming forum; pages 1 and 2 of the BattleTech presentation thread saved (2 pages) and translated to English; the thread has 15 pages in total; found through Exa MCP search.'),
    ('mechkrieger', 'Mechkrieger – BattleTech Hub (Germany)', 'https://mechkrieger.de/',
     'live fan site, active', 'archived 2026-12-19 (live copies)',
     'German-language BattleTech fan hub; home, blog, links, events and about pages plus 5 blog posts saved (10 pages) and translated to English; found through Exa MCP search.'),
    ('mechworld', 'Mechworld – German BattleTech League', 'http://battletech.hagelpilot.de/',
     'live legacy fan league site', 'archived 2026-12-19 (live copies)',
     'German BattleTech play-by-mail league site; home, service, downloads, player and user lists, rankings, chapter fights, variant and house lists and rules for 3025 and 3067 saved (13 pages) and translated to English; found through Exa MCP search.'),
    ('strategiespielefreunde', 'Strategiespielefreunde Bad Emstal e.V. forum (Germany)', 'https://www.strategiespielefreunde.de/forum/viewforum.php?f=49',
     'live club forum, active', 'archived 2026-12-19 (live copies)',
     'German club forum; BattleTech and Alpha Strike board plus 9 threads saved (10 pages) and translated to English; found through Exa MCP search.'),
    ('battlepod', 'Battlepod / Der dicke Preuße (Germany)', 'https://battlepod.derdickepreusse.de/',
     'live fan podcast site, active', 'archived 2026-12-19 (live copies)',
     'German BattleTech podcast; podcast home, category pages 1 and 2 and 3 episode posts saved (6 pages) and translated to English; audio not downloaded; found through Exa MCP search.'),
    ('battletech_eu_info', 'BattleTech-EU.info European forum (German-language)', 'http://battletech-eu.info/',
     'live fan forum, active', 'archived 2026-12-19 (live copies)',
     'German-language European BattleTech forum; index and 10 public boards saved (11 pages) and translated to English; found through Exa MCP search.'),
    ('goblins', 'La Tana dei Goblin (Italy)', 'https://www.goblins.net/',
     'live fan community, active', 'archived 2026-12-19 (live copies)',
     'Italian games community; BattleTech return article and game family page saved (2 pages) and translated to English; forum threads returned HTTP 403 and were not archived; found through Exa MCP search.'),
    ('associazioneala', 'Associazione Ludica Apuana – Tana dei Goblin Massa (Italy)', 'https://www.associazioneala.it/battletech/',
     'live fan club, active', 'archived 2026-12-19 (live copies)',
     'Italian club BattleTech page saved (1 page) and translated to English; found through Exa MCP search.'),
    ('cofradiadragon', 'Cofradía del Dragón (Madrid, Spain)', 'https://cofradiadragon.com/',
     'live fan club, active', 'archived 2026-12-19 (live copies)',
     'Madrid gaming club; BattleTech tournament, Solaris VII league manual and two Solaris CPP magazine posts saved (4 pages) and translated to English; found through Exa MCP search.'),
    ('habemusludum', 'HABEMUS LUDUM association forum (Spain)', 'https://habemus-ludum.mforos.com/2122721-battletech/',
     'live fan club forum, active', 'archived 2026-12-19 (live copies)',
     'Spanish club forum; BattleTech subforum and 5 threads saved (6 pages) and translated to English; found through Exa MCP search.'),
    ('barrilungos', 'Barrilungos (Spain)', 'https://barrilungos.com/',
     'live fan blog, active', 'archived 2026-12-19 (live copies)',
     'Spanish gaming blog; BattleTech category page and two Tukayyid campaign posts saved (3 pages) and translated to English; found through Exa MCP search.'),
    ('battletech_eu', 'Battletech Nederland community (Netherlands/Belgium)', 'https://battletech.eu/',
     'live fan community, active', 'archived 2026-12-19 (live copies)',
     'Dutch-language BattleTech community; home and 12 threads saved (13 pages) and translated to English; found through Exa MCP search.'),
    ('amsterdam6shooters', 'Amsterdam 6Shooters Wargame Club (Netherlands)', 'https://amsterdam6shooters.nl/',
     'live fan club, active', 'archived 2026-12-19 (live copy)',
     'Dutch wargames club; BattleTech Alpha Strike event page saved (1 page) and translated to English; found through Exa MCP search.'),
    ('tomsche69', 'An Old Belgian Otaku (Belgium)', 'http://tomsche69.blogspot.com/search/label/battletech',
     'live hobby blog, active', 'archived 2026-12-19 (live copies)',
     'Belgian hobby blog; 5 English-language BattleTech posts saved; the mixed label page was skipped; no translation needed; found through Exa MCP search.'),
    ('battlefieldpilsen', 'BATTLEFIELD PILSEN (Czech Republic)', 'https://battlefieldpilsen.blogspot.com/',
     'live hobby blog, inactive since 2021', 'archived 2026-12-19 (live copies)',
     'Czech 6mm and 15mm sci-fi blog; BattleTech label page and 8 posts saved (9 pages) and translated to English; found through Exa MCP search.'),
    ('powerfist', 'Powerfist.dk (Denmark)', 'https://www.powerfist.dk/forum/',
     'live fan forum, legacy archive', 'archived 2026-12-19 (live copies)',
     'Danish wargames forum; archived BattleTech board and 5 thread pages saved (6 pages) and translated to English; found through Exa MCP search.'),
    ('jedynai', 'Jedyna i Słuszna Wojna o Ciacho (Poland)', 'https://jedyna-i-sluszna.blogspot.com/',
     'live hobby blog, inactive since 2021', 'archived 2026-12-19 (live copies)',
     'Polish BattleTech blog; home page and 6 posts saved (7 pages) and translated to English; found through Exa MCP search.'),
    ('psbwar', 'Borsuczy warsztat (Poland)', 'http://psbwar.blogspot.com/',
     'live hobby blog, active', 'archived 2026-12-19 (live copies)',
     'Polish modelling blog; 3 BattleTech scenario and campaign posts saved and translated to English; the empty BattleTech label page was skipped; found through Exa MCP search.'),
    ('czakiczaki', 'Gloria victis / Czaki (Poland)', 'https://czakiczaki.blogspot.com/',
     'live hobby blog, inactive since 2013', 'archived 2026-12-19 (live copies)',
     'Polish wargaming blog; BattleTech label page and 2 BattleTech posts saved (3 pages) and translated to English; found through Exa MCP search.'),
    ('battletechhq', 'BattleTech HQ (BattleTech Down Under community, Australia)', 'https://battletechhq.com/',
     'live, active (sitemap updated 2026-12-18)', 'archived 2026-12-19 (live copies)',
     'Australian BattleTech community site by David (BattleTech Down Under): guides, tools, lore, Mech pages and unit references; 95 HTML pages saved; found through Exa MCP search.'),
    ('nwa', 'Nunawading Wargames Association (Melbourne, Australia)', 'https://nwa.org.au/',
     'live fan club, active', 'archived 2026-12-19 (live copies)',
     'Melbourne club; Battletech and Alpha Strike blog category, tag pages, 18 posts and the Victorius 24 participation games page saved (22 pages); found through Exa MCP search.'),
    ('mondayknights', 'Monday Knights Wargaming Club (Melbourne, Australia)', 'https://www.mondayknights.org.au/',
     'live fan club, active', 'archived 2026-12-19 (live copies)',
     'Melbourne club; BattleTech and Alpha Strike tag pages, BattleTech and Clan Jade Falcon hobby posts and monthly recaps saved (48 pages); found through Exa MCP search.'),
    ('lxgbrisbane', 'LXG Brisbane (Australia)', 'https://lxgbrisbane.com/',
     'live fan club, last BattleTech post 2019', 'archived 2026-12-19 (live copies)',
     'Brisbane club; BattleTech tag page and 13 BattleTech league and meeting posts saved (14 pages); found through Exa MCP search.'),
    ('groupnorth', 'Group North Wargaming Club (South Australia)', 'https://www.groupnorth.club/',
     'live fan club, active', 'archived 2026-12-19 (live copies)',
     'South Australian club; four club reports and the Open Day page with BattleTech Classic and Alpha Strike activity saved (5 pages); found through Exa MCP search.'),
    ('glancinghit', 'Glancing Hit (Melbourne, Australia)', 'https://glancinghit.substack.com/',
     'live hobby blog, active', 'archived 2026-12-19 (live copy)',
     'Melbourne hobby blog by Word Tweak; BattleTech Defence of the Star League Alpha Strike event post for Werribee saved (1 page); found through Exa MCP search.'),
    ('professorchae', 'Professor Chae (Victoria, Australia)', 'https://professorchae.substack.com/',
     'live hobby blog, active', 'archived 2026-12-19 (live copy)',
     'Victorian hobby blog by Professor Chae; BattleTech Alpha Strike convention report from Victorious, Melbourne saved (1 page); found through Exa MCP search.'),
    ('luckyspacecadet', 'Mech Mercs: For Hire (Australia)', 'https://luckyspacecadet.tumblr.com/',
     'live hobby blog, active', 'archived 2026-12-19 (live copies)',
     'Australian BattleTech hobby blog Mech Mercs: For Hire; home page, battletech tag page and 26 original BattleTech posts saved (28 pages); reblogs and non-BattleTech posts skipped; found through Exa MCP search.'),
    ('warlords', 'Wellington Warlords (New Zealand)', 'https://warlords.org.nz/',
     'live fan club, active', 'archived 2026-12-19 (live copy)',
     'Wellington, New Zealand club; Sci-Fi Games page listing Classic BattleTech and Alpha Strike saved (1 page); found through Exa MCP search.'),
    ('aucklandbattletech', 'Classic Battletech Auckland (New Zealand)', 'https://mharrisondev.github.io/auckland-battletech/',
     'live fan club page, active', 'archived 2026-12-19 (live copy)',
     'Auckland, New Zealand club; Classic BattleTech club page for the AMC Classic Battletech Players at Hobby Master, Penrose; 1 page saved; found through web search.'),
    ('gpforums', 'GP Forums (New Zealand)', 'https://www.gpforums.co.nz/',
     'live forum, Cloudflare blocks automated access', 'archived 2026-12-19 (Wayback copies)',
     'New Zealand general forum; two BattleTech and MechWarrior threads saved from Wayback captures (Battletech Novels and Battlemech game thingie); live site returns HTTP 403 Cloudflare; key April 2023 Tabletop Gaming captures are in the Wayback index but do not play back.'),
    ('singaporebtechers', 'Classic Battletech in Singapore! (Singapore)', 'http://singapore-btechers.blogspot.com/',
     'live fan blog, last post 2007', 'archived 2026-12-19 (live copies)',
     'Singapore BattleTech fan blog by The Wobbly Guy; home page and all 37 posts from 2006-2007 saved (38 pages); found through Exa MCP search.'),
    ('battletechsg', 'A Singaporean Battletech Blog (Singapore)', 'https://battletechsg.wordpress.com/',
     'live fan blog, posts 2011-2013', 'archived 2026-12-19 (live copies)',
     'Singapore BattleTech fan blog with fan fiction, painted models, MercNet 3047 campaign and mercenary pages; home, about and 14 section pages saved (16 pages); found through Exa MCP search.'),
    ('philgamer', 'Life and Times of a Philippine Gamer (Philippines)', 'https://philgamer.wordpress.com/',
     'live personal RPG blog, active', 'archived 2026-12-19 (live copies)',
     'Philippines tabletop RPG blog by pointyman2000; BattleTech - A Time of War category page and two BattleTech posts saved (3 pages); found through Exa MCP search.'),
    ('adeptusmalaysia', 'Adeptus Malaysia (Malaysia)', 'https://adeptusmalaysia.blogspot.com/',
     'live hobby blog, BattleTech posts 2010', 'archived 2026-12-19 (live copies)',
     'Malaysian wargaming blog by deathkorps; Battletech label page and all three labelled BattleTech posts saved (4 pages); found through Exa MCP search.'),
    ('thunderheadstudio', 'Thunderhead Studio Battlescapes (community blog)', 'https://thunderhead-studio.com/blogs/battlescapes',
     'live hobby store blog, community article', 'archived 2026-12-19 (live copy)',
     'Hobby terrain store blog; community article From the Philippines about a small BattleTech community and Alpha Strike event in Cebu saved (1 page); product and store pages skipped; found through Exa MCP search.'),
    ('blackpantslegion', 'The Black Pants Legion - The Legionnaire fan magazine', 'https://theblackpantslegion.com/the-legionnaire/',
     'live fan magazine, active', 'archived 2026-12-20 (live copies)',
     'The Legionnaire fan magazine of The Black Pants Legion; main page, Issue 1 contents and editor column, and two Issue 8 articles saved (5 pages); found through Exa MCP search.'),
    ('sunderedepoch', 'Sundered Epoch - Unofficial BattleTech', 'https://www.sunderedepoch.org/index.php/games/unofficial/battletech',
     'live fan rules site, active', 'archived 2026-12-20 (live copies)',
     'Randal Snyder unofficial BattleTech page with fan Alpha Strike and Destiny rules, cards and scenarios; page and 12 PDFs saved (13 items; raw PDFs kept locally); found through Exa MCP search.'),
    ('btengineer', 'BattleTech Engineer blog', 'http://btengineer.blogspot.com/',
     'live fan tool blog, posts 2011-2021', 'archived 2026-12-20 (live copies)',
     'BattleTech Engineer fan tool and BattleTech Encyclopedia blog; home and 3 posts saved (4 pages); found through Exa MCP search.'),
    ('mech_log', 'Mech Warrior Log - Tales from the Periphery blog', 'http://mech-log.blogspot.com/',
     'live fan fiction blog, inactive', 'archived 2026-12-20 (live copies)',
     'Mech Warrior Log fan fiction blog (Brody.J Mercenary RPG log); home and 3 posts saved (4 pages); found through Exa MCP search.'),
    ('hangarbay', 'Hangar Bay - BattleTech campaign blog', 'https://hangarbay.wordpress.com/',
     'live fan campaign blog, inactive', 'archived 2026-12-20 (live copies)',
     'Hangar Bay BattleTech campaign blog; home, characters, rundown and 2 mission posts saved (5 pages); found through Exa MCP search.'),
    ('tukayyid', 'Tukayyid Campaign blog', 'http://tukayyid.blogspot.com/',
     'live fan campaign blog, inactive', 'archived 2026-12-20 (live copies)',
     'Tukayyid Campaign fan blog; home, Clan Wolf faction page, after action report and hiatus post saved (4 pages); found through Exa MCP search.'),
    ('mikesalphastrike', "Mike's Alpha Strike blog", 'https://mikesalphastrike.blogspot.com/',
     'live hobby blog, posts 2016-2017', 'archived 2026-12-20 (live copies)',
     "Mike's Alpha Strike hobby blog; home and 3 Alpha Strike posts saved (4 pages); found through Exa MCP search."),
    ('inner_sphere_tales', 'Tales From the Inner Sphere blog', 'https://talesfromtheinnersphere.blogspot.com/',
     'live fan campaign blog, inactive', 'archived 2026-12-20 (live copies)',
     'Tales From the Inner Sphere fan campaign blog; home and 3 battle reports saved (4 pages); found through Exa MCP search.'),
    ('arjadesrangers', "Arjade's Rangers fan unit site", 'https://arjadesrangers.weebly.com/',
     'live fan unit site, inactive', 'archived 2026-12-20 (live copies)',
     "Arjade's Rangers BattleTech fan unit site; home, rules and resources, scenario index, all 7 scenarios and the BattleTech battle reports category saved (11 pages); found through Exa MCP search."),
    ('realmechislove', 'Real Mech Is Love - Protomech fan comic', 'https://www.realmechislove.com/protomechfancomic',
     'live fan comic page, active', 'archived 2026-12-20 (live copy)',
     'Protomech fan comic page by Real Mech Is Love (1 page); art commission, shop and social links were not archived; found through Exa MCP search.'),
    ('greggles', "Greggles - Big Kev's Brigade fan comic", 'https://www.greggles.art/big-kevs-brigade',
     'live fan comic and hobby site, active', 'archived 2026-12-20 (live copies)',
     "Greggles Big Kev's Brigade BattleTech fan comic and miniature pages; 4 pages saved; found through Exa MCP search."),
    ('flaming_devil_monkeys', 'Flaming Devil Monkeys fan mercenary unit', 'https://flaming-devil-monkeys.netlify.app/',
     'live static fan site', 'archived 2026-12-20 (live copies)',
     'Flaming Devil Monkeys fan mercenary unit site with fiction, mission history and roster; 7 pages saved; found through Exa MCP search.'),
    ('hakujin', "Marauder's BattleTech Web Site (hakujin.net)", 'http://hakujin.net/Btech/btech.html',
     'live old personal site', 'archived 2026-12-20 (live copies)',
     "Marauder's old BattleTech fan site with Clan Wolf, Project Vanguard, California Brigade, Q&A, maps and links; 10 pages saved; found through Exa MCP search."),
    ('cavalier_cavalry', 'Cavalier Cavalry Productions - BattleTech humor archive', 'https://battletech.cavaliercavalry.com/index.shtml',
     'live old fan site', 'archived 2026-12-20 (live copies)',
     'Cavalier Cavalry Productions BattleTech humor archive; 10 section pages, all 25 Mercenary Review Archive comic pages and 9 fan PDFs (maps, miniature rules, AeroTech 2 guide and 3 TROs) saved (44 items; raw PDFs kept locally); found through Exa MCP search.'),
    ('timeldred', 'Tim Eldred - Battletech: Fallout, 1995', 'https://timeldred.com/battletechfallout1995/',
     'live blog, active', 'archived 2026-12-20 (live copy)',
     'Animator Tim Eldred article on the 1995 fan BattleTech animation Fallout (1 page); found through Exa MCP search.'),
    ('secretsofbattletech', 'Secrets of BattleTech newsletter (Substack)', 'https://secretsofbattletech.substack.com/archive',
     'live fan newsletter, active', 'archived 2026-12-20 (live copies)',
     'Secrets of BattleTech independent BattleTech newsletter; archive page and 3 articles saved (4 pages); found through Exa MCP search.'),
    ('magyarisirregulars', "Magyari's Irregulars - 3145 fan fiction blog", 'https://magyarisirregulars.blogspot.com/',
     'live fan fiction blog, inactive', 'archived 2026-12-20 (live copies)',
     "Magyari's Irregulars 3145 fan fiction blog; home and 3 posts saved (4 pages); found through Exa MCP search."),
    ('firestorm', 'The Mech Bay fan art (Firestorm, Neocities)', 'https://firestorm.neocities.org/',
     'live static fan art site', 'archived 2026-12-20 (live copies)',
     'Firestorm The Mech Bay fan art site on Neocities; home, about and BattleTech fan art pages saved (3 pages); found through Exa MCP search.'),
    ('warhawkppc', "Warhawk's BattleTech drawings (FreeServers)", 'http://warhawkppc.freeservers.com/warhawk.html',
     'live old personal site', 'archived 2026-12-20 (live copies)',
     "Warhawk BattleTech fan drawing pages; 4 drawing pages saved; found through Exa MCP search."),
    ('atlas7d', 'Atlas7D custom design page (FreeServers)', 'http://www.atlas7d.freeservers.com/about.html',
     'live old personal site', 'archived 2026-12-20 (live copies)',
     'Atlas7D custom BattleMech and vehicle designs; home and 13 design pages saved (14 pages); found through Exa MCP search.'),
    ('dragonshobbies', "Dragon's Hobbies BattleTechnical - Customized BattleTech", 'http://www.dragonshobbies.com/battletechnical/',
     'live old fan site', 'archived 2026-12-20 (live copies)',
     "Dragon's Hobbies BattleTechnical custom BattleTech site; 13 section and campaign pages plus the custom Mech index and all 61 linked custom BattleMech pages saved (74 pages); found through Exa MCP search."),
    ('aivincen', "Ted's Haven - BattleTech (FortuneCity)", 'https://aivincen.fortunecity.ws/battletech.html',
     'live old personal site', 'archived 2026-12-20 (live copies)',
     "Ted's Haven old personal BattleTech and MechWarrior pages; 2 pages saved; found through Exa MCP search."),
    ('sorrowclown', 'sorrowclown.de - Commando Quarterly fanzine PDF', 'http://www.sorrowclown.de/Battletech/Magazine/',
     'live private site; directory returns HTTP 403', 'archived 2026-12-20 (direct PDF)',
     'Commando Quarterly 3067 fan magazine PDF hosted on sorrowclown.de (1 PDF; raw PDF kept locally); the directory page returns HTTP 403; found through Exa MCP search.'),
    ('portbelisario', '18º de Port Belisario - Battletech label', 'http://portbelisario.blogspot.com/search/label/Battletech',
     'live Spanish wargaming blog, inactive', 'archived 2026-12-20 (live copies)',
     'Spanish wargaming blog; BattleTech label page and one post with a Confederation of Capella BattleMech saved (2 pages, translated to English); found through Exa MCP search.'),
    ('losplumasrojas', 'Los Plumas Rojas - Battletech label', 'http://losplumasrojas.blogspot.com/search/label/Battletech',
     'live Spanish RPG blog, inactive', 'archived 2026-12-20 (live copies)',
     'Spanish RPG blog; BattleTech label page and one BattleTech summer post saved (2 pages, translated to English); found through Exa MCP search.'),
    ('hastaelultimocartucho', '¡Hasta el último cartucho! - Battletech', 'http://hastaelultimocartucho.blogspot.com/search/label/Battletech',
     'live Spanish wargame blog, inactive', 'archived 2026-12-20 (live copies)',
     'Spanish wargaming blog; BattleTech label page and one campaign post saved (2 pages, translated to English); found through Exa MCP search.'),
    ('chtulhusworkshop', 'chtulhusworkshop - Battletech tag', 'https://chtulhusworkshop.wordpress.com/tag/battletech/',
     'live Spanish hobby blog, inactive', 'archived 2026-12-20 (live copies)',
     'Spanish hobby blog; BattleTech tag page and one Battletech on Bottlecaps building post saved (2 pages, translated to English); found through Exa MCP search.'),
    ('kdbx2', "The Nice Guy's BattleTech Homepage (kdbx2.tripod.com)", 'http://kdbx2.tripod.com/',
     'dead (DNS NXDOMAIN; Tripod host dead)', 'archived 2004-2026 (Wayback copies)',
     "Tripod BattleTech fan site by Yeo Jia Tian (The Nice Guy) of Singapore: custom BattleMech armory, drones, Featured 'Mechs, fan Technical Readout TRO-3070, two fan fiction series and site pages; 174 HTML pages saved from Wayback on 2026-12-20 (10 .002 image files skipped); Tripod DNS fails."),
    ('rabidwolverine7', "Rabid Wolverine's BattleTech page (Tripod)", 'http://rabidwolverine7.tripod.com/Btech.html',
     'dead (DNS NXDOMAIN; Tripod host dead)', 'archived 2001-2019 (Wayback copies)',
     "BattleTech section of Rabid Wolverine's Tripod RPG site: section index, Lancers fan fiction chapters, advanced parts, WVR-7H Wolverine custom 'Mech page and Technical Readout; 7 BattleTech HTML pages saved; other RPG sections skipped; Tripod DNS fails."),
    ('graybandit0', 'LEGO BattleTech - Clan Ice Panther (Tripod)', 'http://graybandit0.tripod.com/',
     'dead (DNS NXDOMAIN; Tripod host dead)', 'archived 2001-2026 (Wayback copies)',
     "Ryan's LEGO BattleTech site with Clan Ice Panther, Ryan's Elite Mech Force, LEGO BattleMech designs, Clan Fleet Ships and Clan Sector 62; 71 HTML pages saved; 2 LEGO Digital Designer .ldr files and duplicate directory URLs skipped; Tripod DNS fails."),
    ('ziprpg', "FANZINE - Micchi's homepage (ZIPrpg, Tripod)", 'http://ziprpg.tripod.com/fanzine.htm',
     'dead (DNS NXDOMAIN; Tripod host dead)', 'archived 2005-2023 (Wayback copies)',
     "Brazilian Portuguese RPG and BattleTech fanzine by Micchi (since 1998); BattleTech RPG section and fanzine home saved (18 pages, translated to English); non-BattleTech RPG, Guerra and other sections skipped; Tripod DNS fails."),
    ('speck2900', "Speck's Website - Lyran Suns Stable and ToC 3025 PBEM (Tripod)", 'http://speck2900.tripod.com/',
     'dead (DNS NXDOMAIN; Tripod host dead)', 'archived 2002-2003 (Wayback copies)',
     "Speck's BattleTech play-by-mail site with Lyran Suns Stable, ToC: 3025 PBEM, events and links; 6 HTML pages saved; the toc3025.html target was not captured; Tripod DNS fails."),
    ('lordkhyron', 'My Mech World!! / Akira / BattleTech CCG Page (Angelfire)', 'http://www.angelfire.com/mi/lordkhyron/',
     'dead (DNS NXDOMAIN; Angelfire host dead)', 'archived 1999 and 2001 (Wayback copies)',
     "Akira's Angelfire home page for BattleTech CCG and mech content; 2 HTML captures saved (1999 and 2001); Angelfire DNS fails."),
    ('dyrewolfes_den', "Dyrewolfe's Battletech Archive (Angelfire)", 'https://www.angelfire.com/fang/dyrewolfes_den/btech.html',
     'dead (DNS NXDOMAIN; Angelfire host dead)', 'archived 2009-2020 (Wayback copies)',
     "Dyrewolfe's Den home page and BattleTech section on Angelfire: archive front page, fan field manual, faction and unit histories, MegaMek and links pages; 45 HTML pages saved; non-BattleTech personal sections skipped; found through Exa MCP search; Angelfire DNS fails."),
    ('aol_lordmagnus', "Lord Magnus's Realm (AOL Hometown)", 'http://members.aol.com/mschwaab/',
     'AOL Hometown pages gone; members.aol.com redirects to AOL portal', 'archived 2000-2003 (Wayback copies)',
     "Lord Magnus's BattleTech CCG and board game site on AOL Hometown: CCG section pages, variant rules, homemade card galleries for 3025, 3050 and 3060 'Mechs, Box Powers, Classic BattleTech and MechWarrior: Dark Age pages; 54 BattleTech HTML pages saved (the only capture of 3025p4.htm is an AOL 404 page); Babylon 5, World of Darkness, Star Wars and Mage Knight pages skipped; found through Exa MCP search."),
    ('aol_mercsguild', "Merc's Guild on AOL and Mechlab", 'http://members.aol.com/mercsguild/',
     'AOL Hometown pages gone; redirect target dragonfire.net is now parked', 'archived 1998-1999 (Wayback copies)',
     "AOL pages of the Merc's Guild BattleTech fan group: two redirect notices to dragonfire.net/~mercsguild/ and the Mechlab fan 'Mech editor page by Flashlight Media Systems; 2 HTML pages saved (a second identical redirect capture was skipped); boards/btech capture is an AOL 404 page; dragonfire.net target is now a parked search page."),
]

PAGES = [
    # site, local filename, source URL, capture timestamp, title, note
    ('battletechuniverse', 'btu_main_20251026.html', 'http://www.battletechuniverse.org/', '20251026042811',
     'Battletech Universe - HPG uplink', 'Forum index; locked live site.'),
    ('battletechuniverse', 'btu_roundtable_20251105.html',
     'https://www.battletechuniverse.org/viewforum.php?sid=ba2b9e707337bf67fc8d7506879c2d30&f=1',
     '20251105174024', 'The Battletech Roundtable - Battletech Universe', 'General discussion board.'),
    ('battletechuniverse', 'btu_comstar_20251105.html',
     'https://www.battletechuniverse.org/viewforum.php?sid=ba2b9e707337bf67fc8d7506879c2d30&f=104',
     '20251105165001', 'Battletech Universe - COMSTAR HPG UPLINK', 'ComStar HPG uplink board.'),
    ('battletechuniverse', 'btu_newsdesk_20251105.html',
     'https://www.battletechuniverse.org/viewforum.php?sid=fe800d63aab8ee4c2cf6c383fdbeb035&f=72',
     '20251105164415', 'ComStar NewsDesk Discussions - Battletech Universe', 'News discussion board.'),
    ('battletechuniverse', 'btu_2003_body.html', 'http://www.battletechuniverse.org:80/bodyframe.htm',
     '20030204141646', 'Welcome to BattletechUniverse.org', 'Early 2003 forum front page body.'),

    ('lordsofthebattlefield', 'lotb_index_20210714.html', 'http://www.lordsofthebattlefield.com/forum/index.php',
     '20210714023902', 'Lords of the Battlefield - Index page', 'Forum index before domain expiry.'),
    ('lordsofthebattlefield', 'lotb_news_20160119.html',
     'http://www.lordsofthebattlefield.com/forum/viewforum.php?f=44',
     '20160119122746', 'Lords of the Battlefield - View forum - News and Announcements', 'News and announcements board.'),
    ('lordsofthebattlefield', 'lotb_lander_20120106.html', 'http://www.lordsofthebattlefield.com/',
     '20120106025435', 'Lords of the Battlefield - Battletech', 'Root page redirecting to the forum.'),
    ('lordsofthebattlefield', 'lotb_index_20010201.html', 'http://www.lordsofthebattlefield.com:80/',
     '20010201090200', 'Lords of the Battlefield - Battletech - Index', 'Early 2001 forum index.'),

    ('classicbattletech', 'cbt_main_20011026.html', 'http://www.classicbattletech.com/',
     '20011026004212', "Fantasy Production's Official Classic Battletech Site", 'Old official site front page.'),
    ('classicbattletech', 'cbt_forums_20080311.html', 'http://www.classicbattletech.com:80/forums/',
     '20080311143754', 'CLASSICBATTLETECH.COM - Index', 'Old official forum index.'),
    ('classicbattletech', 'cbt_forumarchive_20101012.html', 'http://www.classicbattletech.com:80/forumarchive/',
     '20101012180351', 'CLASSICBATTLETECH.COM - Index', 'Old forum archive index.'),

    ('solaris7', 's7_main_20071011.html', 'http://solaris7.com/',
     '20071011163217', 'Solaris7 - Classic Battletech Community', 'Main page; fullest old snapshot.'),
    ('solaris7', 's7_new_additions_20150419.html', 'http://www.solaris7.com:80/NewAdditions.asp',
     '20150419012903', 'New Additions', 'Recent additions page.'),
    ('solaris7', 's7_projects_20090228.html', 'http://www.solaris7.com:80/Projects/ProjectList.asp',
     '20090228192156', 'Project List', 'Project list page.'),
    ('solaris7', 's7_armory_20050128.html', 'http://solaris7.com:80/Armory/ArmoryInfo.asp?ID=59',
     '20050128214253', 'Solaris7 Things And Stuff Armory', 'Example armory page.'),

    ('battlecorps', 'bc_main_20031020.html', 'http://www.battlecorps.com/',
     '20031020184810', 'BattleCorps', 'Early BattleCorps front page.'),
    ('battlecorps', 'bc2_main_20040806.html', 'http://www.battlecorps.com/BC2/',
     '20040806025039', 'BattleCorps:/', 'BattleCorps BC2 front page.'),
    ('battlecorps', 'bc2_main_20161120.html', 'http://www.battlecorps.com:80/BC2/',
     '20161120183641', 'BattleCorps:/', 'Late BattleCorps front page before shutdown.'),

    ('bg_battletech', 'bg_main_20111029.html', 'http://bg.battletech.com/',
     '20111029035901', 'BattleTech: The Board Game', 'Old official board game site front page.'),

    ('mechwarrior4', 'mw4_intro_20030212.html', 'http://mechwarrior4.com:80/',
     '20030212170141', 'intro', 'Flash intro page only; no HTML content.'),

    ('austinnewberry', 'austin_battletech_20170119.html', 'https://austinnewberry.com/gaming-articles/battletech/',
     '20170119205209', 'Battletech | Austin Newberry', 'Dead BattleTech article; Wayback copy.'),

    ('klinktastic', 'klink_main_20260213.html', 'http://klinktastic.blogspot.com/',
     '20260213192146', 'Mechwarrior Klinktastic - A Blog about Battletech', 'Old blog; still online, quiet since 2011.'),
    ('plustentoawesome', 'plus10_main_20260114.html', 'https://plustentoawesome.blogspot.com/',
     '20260114054509', 'Plus Ten to AWESOME!', 'Old blog; still online, quiet since 2017.'),
    ('snordirregulars', 'snord_main_20241210.html', 'https://snordirregulars.blogspot.com/',
     '20241210082047', 'IRREGULARES DE CRANSTON SNORD', 'Spanish blog; still online, quiet since 2011.'),
    ('rasalhague_libre', 'rasal_main_20160909.html', 'http://meditacionesdeuncaballoloco.blogspot.com/',
     '20160909080014', 'Rasalhague Libre!', 'Spanish campaign blog; still online, quiet since 2010.'),

    ('brickage', 'brickage_main_20261216.html', 'http://brickage.com/',
     '20261216211519', 'Brick Commander', 'Frameset front page; live static LEGO BattleTech site, last updated 2011.', 'live'),
    ('brickage', 'brickage_selection_20261216.html', 'http://brickage.com/indexselection.htm',
     '20261216211520', 'index-selection', 'Home selection page with site news and links to BattleTech and Dark Age sections.', 'live'),
    ('brickage', 'brickage_cbt_20261216.html', 'http://brickage.com/BC-CBT.htm',
     '20261216211520', 'Brick Commander', 'Classic BattleTech frameset (menu and main frame).', 'live'),
    ('brickage', 'brickage_menuframe_20261216.html', 'http://brickage.com/menuframe.htm',
     '20261216211521', 'nav_menu', 'Site navigation menu.', 'live'),
    ('brickage', 'brickage_mechmenu_20261216.html', 'http://brickage.com/mechmenu.htm',
     '20261216211522', 'mechmenu', 'BattleMech model menu linking to Inner Sphere and Clan weight-class pages.', 'live'),
    ('brickage', 'brickage_vehicles_20261216.html', 'http://brickage.com/vehicles.htm',
     '20261216211522', 'vehicles', 'Combat vehicle and battle armor LEGO model index.', 'live'),
    ('brickage', 'brickage_aerospace_20261216.html', 'http://brickage.com/aerospace.htm',
     '20261216211523', 'aerospace', 'Aerospace fighter LEGO model index.', 'live'),
    ('brickage', 'brickage_structures_20261216.html', 'http://brickage.com/structures.htm',
     '20261216211524', 'Structures', 'BattleTech-style LEGO buildings and turrets gallery.', 'live'),
    ('brickage', 'brickage_download_20261216.html', 'http://brickage.com/download.htm',
     '20261216211525', 'download', 'LEGO model LDraw DAT download list with terms of use.', 'live'),
    ('brickage', 'brickage_links_20261216.html', 'http://brickage.com/links.htm',
     '20261216211527', 'links', 'BattleTech and LEGO model link directory.', 'live'),

    ('cbt_italia', 'cbt_italia_main_20261216.html', 'http://cbt-italia.50webs.com/',
     '20261216211528', 'Classic Battletech Italia', 'Italian Classic BattleTech site front page; static since 2008.', 'live'),
    ('cbt_italia', 'cbt_italia_oldnews_20261216.html', 'http://cbt-italia.50webs.com/Oldnews.html',
     '20261216211529', 'Vecchie news', 'Old news archive, 2005-2007.', 'live'),
    ('cbt_italia', 'cbt_italia_downloads_20261216.html', 'http://cbt-italia.50webs.com/Downloads.html',
     '20261216211529', 'Downloads', 'Italian record sheets, stories, scenarios and faction logos download page.', 'live'),
    ('cbt_italia', 'cbt_italia_jihad2_20261216.html', 'http://cbt-italia.50webs.com/Jihad2.html',
     '20261216211529', 'La Sfera in fiamme', 'Italian Jihad story article.', 'live'),
    ('cbt_italia', 'cbt_italia_jihad3_20261216.html', 'http://cbt-italia.50webs.com/Jihad3.html',
     '20261216211530', 'Bersaglio: Mercenari', 'Italian Jihad story article on mercenaries.', 'live'),
    ('cbt_italia', 'cbt_italia_battlechat_20261216.html', 'http://cbt-italia.50webs.com/BattleChat.html',
     '20261216211530', 'BattleChat', 'Italian BattleChat page, March 2006.', 'live'),
    ('cbt_italia', 'cbt_italia_newsletter_20261216.html', 'http://cbt-italia.50webs.com/Newsletter.html',
     '20261216211530', 'Newsletter Classic Battletech Italia', 'Newsletter information page.', 'live'),
    ('cbt_italia', 'cbt_italia_report_20261216.html', 'http://cbt-italia.50webs.com/Report.html',
     '20261216211531', 'Report MiniMod', 'Event report for MiniMod, 22-23 April 2006.', 'live'),

    ('successorstates', 'successorstates_main_20261216.html', 'http://successorstates.com/',
     '20261216211531', 'Successor States BattleTech/MechWarrior Fan Club', 'One-page static fan club introduction; last modified 2018.', 'live'),

    ('ajfroggie', 'ajfroggie_main_20261216.html', 'http://www.ajfroggie.com/battletech/',
     '20261216211531', 'Dropshuttle to Tancredi IV (Battletech page)', 'BattleTech section front page; site last updated 2007/2010.', 'live'),
    ('ajfroggie', 'ajfroggie_at2_20261216.html', 'http://www.ajfroggie.com/battletech/at2/',
     '20261216211532', "Froggie's Aerotech 2 Depot", 'AeroTech 2 house rules and unit index.', 'live'),
    ('ajfroggie', 'ajfroggie_at2_optional_20261216.html', 'http://www.ajfroggie.com/battletech/at2/at2-optional.htm',
     '20261216211532', 'Optional Aerotech 2 Rules and Equipment', 'Optional AeroTech 2 rules article.', 'live'),
    ('ajfroggie', 'ajfroggie_at2_escape_20261216.html', 'http://www.ajfroggie.com/battletech/at2/escape-lifeboat.htm',
     '20261216211532', "Froggie's Escape Pods and Lifeboats", 'Escape pod and lifeboat designs.', 'live'),
    ('ajfroggie', 'ajfroggie_btlinks_20261216.html', 'http://www.ajfroggie.com/battletech/btlinks.htm',
     '20261216211533', 'Superhighway On-ramp (Interesting Links)', 'BattleTech link list.', 'live'),
    ('ajfroggie', 'ajfroggie_rgm_20261216.html', 'http://www.ajfroggie.com/battletech/rgm/',
     '20261216211533', 'rec.games.mecha page', 'rec.games.mecha archive index.', 'live'),
    ('ajfroggie', 'ajfroggie_rgm_omnirefit_20261216.html', 'http://www.ajfroggie.com/battletech/rgm/omni-refit-kit.htm',
     '20261216211534', 'Omnimech Refit Kit', 'OmniMech refit kit rules article.', 'live'),
    ('ajfroggie', 'ajfroggie_mechs_20261216.html', 'http://www.ajfroggie.com/battletech/mechs/',
     '20261216211534', "Froggie's Mech Designs", 'Custom BattleMech design index.', 'live'),
    ('ajfroggie', 'ajfroggie_mechs_hbk6x_20261216.html', 'http://www.ajfroggie.com/battletech/mechs/hbk-6x.htm',
     '20261216211534', 'HBK-6X Hunchback', 'Example custom BattleMech design page.', 'live'),

    ('heavygauss', 'heavygauss_main_20261216.html', 'https://www.heavygauss.com/',
     '20261216211535', "Dave Fanjoy's Mech Miniature Gallery", 'Frameset front page; static miniature gallery, last update 2024-08-23.', 'live'),
    ('heavygauss', 'heavygauss_contents_20261216.html', 'https://www.heavygauss.com/Contents.html',
     '20261216211535', 'Contents page', 'Gallery navigation map.', 'live'),
    ('heavygauss', 'heavygauss_home_20261216.html', 'https://www.heavygauss.com/Main.html',
     '20261216211535', 'Dave Fanjoy: Mech Miniature Gallery', 'Gallery home page with news and last update 2024-08-23.', 'live'),
    ('heavygauss', 'heavygauss_light_20261216.html', 'https://www.heavygauss.com/Light.html',
     '20261216211536', 'Dave Fanjoy: Mech Miniature Gallery', "Light 'Mech gallery index.", 'live'),
    ('heavygauss', 'heavygauss_medium_20261216.html', 'https://www.heavygauss.com/Medium.html',
     '20261216211536', 'Dave Fanjoy: Mech Miniature Gallery', "Medium 'Mech gallery index.", 'live'),
    ('heavygauss', 'heavygauss_heavy_20261216.html', 'https://www.heavygauss.com/Heavy.html',
     '20261216211537', 'Dave Fanjoy: Mech Miniature Gallery', "Heavy 'Mech gallery index.", 'live'),
    ('heavygauss', 'heavygauss_assault_20261216.html', 'https://www.heavygauss.com/Assault.html',
     '20261216211537', 'Dave Fanjoy: Mech Miniature Gallery', "Assault 'Mech gallery index.", 'live'),
    ('heavygauss', 'heavygauss_droids_20261216.html', 'https://www.heavygauss.com/Droids.html',
     '20261216211538', 'Dave Fanjoy: Mech Miniature Gallery', 'BattleDroids and early miniature gallery index.', 'live'),
    ('heavygauss', 'heavygauss_other_20261216.html', 'https://www.heavygauss.com/Other.html',
     '20261216211538', 'Dave Fanjoy: Mech Miniature Gallery', 'Vehicles, aerospace, infantry and ProtoMech gallery index.', 'live'),
    ('heavygauss', 'heavygauss_museum_20261216.html', 'https://www.heavygauss.com/Museum.html',
     '20261216211539', 'Dave Fanjoy: Mech Miniature Gallery', 'Museum gallery index.', 'live'),
    ('heavygauss', 'heavygauss_custom_20261216.html', 'https://www.heavygauss.com/Custom.html',
     '20261216211539', 'Dave Fanjoy: Mech Miniature Gallery', 'Custom work page.', 'live'),
    ('heavygauss', 'heavygauss_auction_20261216.html', 'https://www.heavygauss.com/Auction.html',
     '20261216211539', 'Mech Gallery Page', 'For sale or auction page.', 'live'),
    ('heavygauss', 'heavygauss_links_20261216.html', 'https://www.heavygauss.com/Links.html',
     '20261216211540', 'Mech Miniature Gallery Links', 'BattleTech miniature links.', 'live'),
    ('heavygauss', 'heavygauss_howto_20261216.html', 'https://www.heavygauss.com/Howto.html',
     '20261216211540', 'Dave Fanjoy: Mech Miniature Gallery', 'Painting and modelling how-to index.', 'live'),

    ('battletechmercenaries', 'btm_main_20230314.html', 'https://battletechmercenaries.jcink.net/',
     '20230314190145', 'Battletech-Mercenaries', 'Read-only forum archive front page; last posts March 2023; Wayback copy.'),
    ('battletechmercenaries', 'btm_index_20220509.html', 'https://battletechmercenaries.jcink.net/index.php?act=idx',
     '20220509035551', 'Battletech-Mercenaries', 'Forum index; Wayback copy.'),
    ('battletechmercenaries', 'btm_forum47_20230311.html', 'https://battletechmercenaries.jcink.net/index.php?showforum=47',
     '20230311115747', 'Battletech-Mercenaries -> Design Contest: Small Craft', 'Site and game discussion: design contest forum; Wayback copy.'),
    ('battletechmercenaries', 'btm_topic251_20220912.html', 'https://battletechmercenaries.jcink.net/index.php?showtopic=251',
     '20220912213126', 'Battletech-Mercenaries -> Supplemental Contract - Cs-coz-02-ex Comstar Clan Occupied Zone Minor Raid', 'Example contract roleplay topic; Wayback copy.'),
    ('iscs', 'iscs_main_20261217.html', 'https://iscs.teamspam.net/', '20261217001705', 'TCS - Inner Sphere Cartography Society Archive', 'ISCS map archive page; map files dated 2002; static since 2003; live copy.', 'live'),
    ('lostech_cache', 'lostech_cache_castlebrian_20261217.html', 'http://www.geocities.ws/jymset/castlebrian.html', '20261217001705', 'Castle Brian', 'Technical Readout and project index page.', 'live'),
    ('lostech_cache', 'lostech_cache_lg4ever_20261217.html', 'http://www.geocities.ws/jymset/lg4ever.html', '20261217001705', 'Lost and Gone Forever', 'Page about old lost BattleTech sites.', 'live'),
    ('lostech_cache', 'lostech_cache_holotank_20261217.html', 'http://www.geocities.ws/jymset/holotank.html', '20261217001705', 'Holo-Tank', 'BattleMech notes and article index page.', 'live'),
    ('lostech_cache', 'lostech_cache_kooken_20261217.html', 'http://www.geocities.ws/jymset/kooken.html', '20261217001705', "Kooken's Pleasure Pit", 'Catch-all links and entertainment page.', 'live'),
    ('telatheon', 'telatheon_btjapver_20261217.html', 'https://www.oocities.org/telatheon/BTjapver.htm', '20261217001705', 'BattleTech (Japanese Version)', 'Review of the 1992 Japanese BattleTech boxed set; static OoCities copy.', 'live'),
    ('tarafuse', 'tarafuse_battletech_20261217.html', 'https://www.oocities.org/tarafuse/battletech.html', '20261217001705', 'BattleTech', "Tim's BattleTech Page on OoCities; old static pages.", 'live'),
    ('tarafuse', 'tarafuse_story1_20261217.html', 'https://www.oocities.org/tarafuse/Story1.html', '20261217001705', 'Untitled Story #1', 'BattleTech fan fiction story page.', 'live'),
    ('mekwars', 'mekwars_main_20261217.html', 'https://www.mekwars.org/', '20261217001705', 'MekWars - Classic BattleTech', 'Old MegaMekNET persistent campaign site; main page last modified 2021; no longer maintained.', 'live'),
    ('twobt', 'twobt_main_20261217.html', 'http://twobt.de/', '20261217001705', 'TWoBT: The World of BattleTech', 'German BattleTech resource site; copyright 1998-2010; static legacy site.', 'live'),
    ('twobt', 'twobt_news_20261217.html', 'http://twobt.de/392.0.html', '20261217001709', 'TWoBT: News', 'News page; no current news shown; legacy TYPO3 site.', 'live'),
    ('twobt', 'twobt_software_20261217.html', 'http://twobt.de/1011.0.html', '20261217001709', 'TWoBT: TWoBT-Software', 'TWoBT software page (AeroSquadron).', 'live'),
    ('kerlin_chapters', 'kerlin_main_20261217.html', 'https://kerlin.de/alt/homepage/', '20261217001709', 'BT-Chapterhomepage "Hamburg Husaren"-"Death Bringer"-"The Reivers"', 'MechForce Germany chapter page frameset; last modified 2012.', 'live'),
    ('kerlin_chapters', 'kerlin_hallo_20261217.html', 'https://kerlin.de/alt/homepage/hallo.htm', '20261217001709', 'Begrüßungsseite der Hamburger MechForce Chapter Hamburg Husaren; Death Bringer und The Reivers', 'Welcome page for the three chapters.', 'live'),
    ('kerlin_chapters', 'kerlin_3028_20261217.html', 'https://kerlin.de/alt/homepage/3028.html', '20261217001709', '3031 Hamburg Husaren MechForce Germany Chapter', 'Hamburg Husaren mercenary chapter page.', 'live'),
    ('kerlin_chapters', 'kerlin_3058_20261217.html', 'https://kerlin.de/alt/homepage/3058.html', '20261217001709', 'Death Bringer - Chapter der MechForce Germeny e.V.', 'Death Bringer Gray Death Legion chapter page.', 'live'),
    ('kerlin_chapters', 'kerlin_clan_20261217.html', 'https://kerlin.de/alt/homepage/clan.html', '20261217001709', 'The Reivers - Chapter der MechForce Germany e.V.', 'The Reivers Clan Wolf chapter page.', 'live'),
    ('kerlin_chapters', 'kerlin_links_20261217.html', 'https://kerlin.de/alt/homepage/links.html', '20261217001709', 'Homepage der MechForce Chapter Hamburg Husaren; Death Bringer und The Reivers - Links', 'BattleTech link page.', 'live'),
    ('kerlin_chapters', 'kerlin_update_20261217.html', 'https://kerlin.de/alt/homepage/halloupdate.html', '20261217001710', 'Hamburg Husaren; The Reivers und Death Bringer - Hier werden die Updates aufgelistet', 'Update history page.', 'live'),
    ('bcg3025', 'bcg3025_main_20261217.html', 'http://www.marimo.or.jp/~fgmaster/bcg/', '20261217001710', 'BCG3025', 'Japanese online BattleTech page frameset; site paused; static since around 2000s.', 'live'),
    ('bcg3025', 'bcg3025_frame_20261217.html', 'http://www.marimo.or.jp/~fgmaster/bcg/frame.htm', '20261217001710', 'ＢＣＧ３０２５', 'Main navigation menu page.', 'live'),
    ('bcg3025', 'bcg3025_setsumei_20261217.html', 'http://www.marimo.or.jp/~fgmaster/bcg/setsumei.htm', '20261217001710', 'ＢＣＧの説明', 'About BCG3025 and online BattleTech play.', 'live'),
    ('bcg3025', 'bcg3025_list_20261217.html', 'http://www.marimo.or.jp/~fgmaster/bcg/list.htm', '20261217001710', 'データ集', 'BattleTech data tables.', 'live'),
    ('bcg3025', 'bcg3025_tank_20261217.html', 'http://www.marimo.or.jp/~fgmaster/bcg/tank.htm', '20261217001710', 'オフィシャルの戦車など', 'Official vehicle data page.', 'live'),
    ('bcg3025', 'bcg3025_original0_20261217.html', 'http://www.marimo.or.jp/~fgmaster/bcg/original0.htm', '20261217001710', 'オリジナルメック番外編', 'Original BattleMech designs extra page.', 'live'),
    ('zabutontei', 'zabutontei_main_20261217.html', 'http://www7b.biglobe.ne.jp/~zabutonteihonpo/index.html', '20261217001710', '座布団亭本舗', 'Japanese BattleTech short story site; last update 2012-09-30; static.', 'live'),
    ('zabutontei', 'zabutontei_syoko_20261217.html', 'http://www7b.biglobe.ne.jp/~zabutonteihonpo/syoko.html', '20261217001711', '書 庫', 'BattleTech Kurtz series story index.', 'live'),
    ('zabutontei', 'zabutontei_link_20261217.html', 'http://www7b.biglobe.ne.jp/~zabutonteihonpo/link.html', '20261217001711', 'リンク', 'Link page to other Japanese BattleTech sites.', 'live'),
    ('zabutontei', 'zabutontei_story_ex12_20261217.html', 'http://www7b.biglobe.ne.jp/~zabutonteihonpo/syoko/ex_12.html', '20261217001711', 'ネプチューン・アドベンチャー', 'Example BattleTech short story page.', 'live'),
    ('oruto', 'oruto_main_20261217.html', 'http://oruto.s4.xrea.com/', '20261217001711', '〜無謀者の挑戦〜', 'Japanese BattleTech fan site frameset; static content last updated 2008, site page 2014.', 'live'),
    ('oruto', 'oruto_index2_20261217.html', 'http://oruto.s4.xrea.com/index2.html', '20261217001711', '〜無謀者の挑戦〜母屋', 'Main page with rebuild history.', 'live'),
    ('oruto', 'oruto_mech_20261217.html', 'http://oruto.s4.xrea.com/mech/mech.html', '20261217001711', 'メックウェポンファクトリー', 'Mech Weapon Factory equipment page.', 'live'),
    ('oruto', 'oruto_btlink_20261217.html', 'http://oruto.s4.xrea.com/btlink.html', '20261217001711', 'ＢＴＬＩＮＫ', 'BattleTech link page.', 'live'),
    ('morefun', 'morefun_main_20261217.html', 'http://www.eonet.ne.jp/~morefun/top.html', '20261217001711', 'サークルmoreＦＵＮ top', 'Japanese TRPG site with BattleTech content; last modified 2008; static.', 'live'),
    ('morefun', 'morefun_contents_20261217.html', 'http://www.eonet.ne.jp/~morefun/contents.html', '20261217001711', 'こんてんつ', 'Contents page.', 'live'),
    ('morefun', 'morefun_trpg_20261217.html', 'http://www.eonet.ne.jp/~morefun/trpg.html', '20261217001711', 'テーブルトーク', 'Tabletop RPG page with BattleTech / MechWarrior RPG section.', 'live'),
    ('morefun', 'morefun_reference_20261217.html', 'http://www.eonet.ne.jp/~morefun/reference.html', '20261217001712', '参考サイト＆資料', 'Reference sites and materials page.', 'live'),
    ('simonscenturia', 'simons_main_20261217.html', 'https://simonscenturia.narod.ru/', '20261217001712', 'Наемники и пираты вселенной BattleTech', 'Russian BattleTech mercenaries and pirates site; content copyright 2002; static legacy pages.', 'live'),
    ('simonscenturia', 'simons_main_htm_20261217.html', 'https://simonscenturia.narod.ru/main.htm', '20261217001712', 'Наемники и пираты. Добро пожаловать!', 'Welcome / main menu page.', 'live'),
    ('simonscenturia', 'simons_news_20261217.html', 'https://simonscenturia.narod.ru/news.htm', '20261217001712', 'Наемники и пираты. Новости.', 'News page with entries from 2004.', 'live'),
    ('simonscenturia', 'simons_kurgan_20261217.html', 'https://simonscenturia.narod.ru/kurgan_bt.htm', '20261217001712', 'Наемники и пираты. Курганский BattleTech.', 'Kurgan BattleTech groups page.', 'live'),
    ('ur_battletech', 'ur_battletech_main_20261217.html', 'https://ur-battletech.narod.ru/', '20261217001712', 'Уральская лига Battletech', 'Ural BattleTech League site; static legacy page.', 'live'),
    ('ur_battletech', 'ur_battletech_news_20261217.html', 'https://ur-battletech.narod.ru/news.htm', '20261217001713', 'Уральская лига Battletech', 'News page with last entries from 2004.', 'live'),
    ('rdl_nemo', 'rdl_nemo_main_20261217.html', 'http://rdlrussia.chat.ru/Karty00.html', '20261217001713', 'RDL_NEMO', 'Russian BattleTech card game page; list exchange updates from 2000; static.', 'live'),
    ('rdl_nemo', 'rdl_nemo_karty01_20261217.html', 'http://rdlrussia.chat.ru/Karty01.html', '20261217001713', 'RDL_NEMO', 'Russian BattleTech card game rules page.', 'live'),
    ('rdl_nemo', 'rdl_nemo_karty02_20261217.html', 'http://rdlrussia.chat.ru/Karty02.html', '20261217001713', 'RDL_NEMO', 'Russian BattleTech card game glossary page.', 'live'),
    ('gsj', 'gsj_main_20261217.html', 'http://tech.arrow.jp/', '20261217001713', 'Gag & Strait Jacket 準備ページ', 'Japanese BattleTech circle page; main page last updated 2008; static legacy content.', 'live'),
    ('gsj', 'gsj_bcg_20261217.html', 'http://tech.arrow.jp/bcg/index.html', '20261217001713', 'BCG3025保存コンテンツ', 'Preserved BCG3025 fan-submitted BattleMech and vehicle content.', 'live'),
    ('gsj', 'gsj_suzuki_20261217.html', 'http://tech.arrow.jp/suzuki/', '20261217001713', 'M-SUZUKI_blog', 'Circle blog with BattleTech posts; last posts 2006.', 'live'),
    ('gsj', 'gsj_wiki_20261217.html', 'http://tech.arrow.jp/wiki3_6_2/wiki.cgi', '20261217001713', 'FrontPage - GSJ-Wiki', 'GSJ wiki front page; last content activity 2012.', 'live'),
    ('cyberramp', 'cyberramp_main_20010428.html', 'http://www.cyberramp.net/~robertp/mech/', '20010428070115', "Ron and Randy's LEGO MechWarrior Page", '1990s LEGO MechWarrior page; dead; Wayback copy.'),
    ('cyberramp', 'cyberramp_atlas_20010414.html', 'http://www.cyberramp.net/~robertp/mech/atlas.htm', '20010414010850', 'Atlas', 'LEGO Atlas model page.'),
    ('cyberramp', 'cyberramp_timber_20010414.html', 'http://www.cyberramp.net/~robertp/mech/timber.htm', '20010414003545', 'Timber Wolf', 'LEGO Timber Wolf model page.'),
    ('justplain_battletech', 'justplain_battletech_main_20071221.html', 'http://www.justplain.com/BattleTechnology/bt.html', '20071221211826', 'BattleTechnology Magazine', 'Official BattleTechnology magazine site; dead now; Wayback copy.'),
    ('justplain_battletech', 'justplain_battletech_issue01_20081231.html', 'http://www.justplain.com/BattleTechnology/btwords/bt01.html', '20081231090841', 'BattleTechnology', 'BattleTechnology issue 1 contents page.'),
    ('bmdframe', 'bmdframe_main_20080102.html', 'http://www.goldstate.net/~eramey/BMDFrame.HTM', '20080102155441', 'BattleMech Designer 9.7', 'BattleMech Designer 9.7 frameset; dead now; Wayback copy.'),
    ('bmdframe', 'bmdframe_bmd_20080617.html', 'http://www.goldstate.net/~eramey/bmd.HTM', '20080617121841', 'BattleMech Designer 9.7', 'BattleMech Designer main information page.'),
    ('bmdframe', 'bmdframe_top_20080905.html', 'http://www.goldstate.net/~eramey/BMDTop.htm', '20080905104751', 'Download BattleMech Designer', 'BattleMech Designer download page.'),
    ('masterful_creations', 'masterful_main_20071222.html', 'http://www.bs-interactive.com/mc/', '20071222045335', 'Masterful Creations', 'BattleTech software and collection site; dead now; Wayback copy.'),
    ('masterful_creations', 'masterful_toe_20080122.html', 'http://www.bs-interactive.com/mc/toe/toe.html', '20080122150040', 'Masterful Creations - TO&E', 'TO&E campaign management software page.'),
    ('sldf_mapping', 'sldf_main_20021209.html', 'http://www.stud.ifi.uio.no/~oysteint/ISMP.html', '20021209115557', 'Star League Defense Forces Mapping Agency', 'Old BattleTech Inner Sphere map page by Oystein Tronnes; dead URL; Wayback copy.'),
    ('imperialdog', 'imperialdog_main_20070118.html', 'http://www005.upp.so-net.ne.jp/ImperialDog/', '20070118194428', '帝国の犬', 'Japanese BattleTech art, rules and lore site; dead; Wayback copy.'),
    ('imperialdog', 'imperialdog_whats_20051120.html', 'http://www005.upp.so-net.ne.jp/ImperialDog/pages/whats.html', '20051120064537', 'IMPERIAL DOG-BATTLETECH CONTENTS/What`s BATTLETECH?', 'Introduction to BattleTech page.'),
    ('imperialdog', 'imperialdog_rule_20051023.html', 'http://www005.upp.so-net.ne.jp/ImperialDog/pages/rule/rulehead.html', '20051023090602', 'IMPERIAL DOG-BATTLETECH CONTENTS/RULE TOP', 'BattleTech supplement rules translation page.'),
    ('imperialdog', 'imperialdog_bti_20040821.html', 'http://www005.upp.so-net.ne.jp/ImperialDog/pages/bti/btihead.html', '20040821224037', 'IMPERIAL DOG-BATTLETECH CONTENTS/ILLUSTRATION TOP', 'BattleTech illustration page.'),
    ('ore_mekku', 'ore_mekku_main_20060813.html', 'http://hawkwind.mine.nu/megamek/', '20060813183928', 'オレめっく@651', 'Japanese MegaMek localisation site; last updates 2006; dead; Wayback copy.'),
    ('explorers_column', 'explorers_column_main_20160521.html', 'http://outbound-light.seesaa.net/', '20160521015954', "Explorer's Column", 'Japanese BattleTech blog; last posts 2007; dead; Wayback copy.'),
    ('explorers_column', 'explorers_column_200709_20160524.html', 'http://outbound-light.seesaa.net/archives/200709-1.html', '20160524093209', "2007年09月: Explorer's Column", 'September 2007 blog archive page.'),
    ('classicbattletech_fr', 'cbt_fr_main_20071212.html', 'http://www.classicbattletech.fr/', '20071212011212', 'Classic Battletech france - Accueil', 'Old French Classic BattleTech site; domain dead; Wayback copy.'),
    ('classicbattletech_fr', 'cbt_fr_about_20071012.html', 'http://www.classicbattletech.fr/content/view/5/6/', '20071012182124', 'Classic Battletech france - Licenses Battletech.fr', 'BattleTech licence information page.'),
    ('classicbattletech_fr', 'cbt_fr_news_20071012.html', 'http://www.classicbattletech.fr/content/section/1/2/', '20071012182220', 'Classic Battletech france - News', 'News page.'),
    ('borantec', 'borantec_main_20050727.html', 'http://www.borantec.ch/portal/', '20050727012003', 'BorAnTec Enterprises - Die offizielle Schweizer Classic Battletech Seite', 'Old Swiss official Classic BattleTech site; domain dead; Wayback copy.'),
    ('battletech_nl', 'battletech_nl_main_20071221.html', 'http://www.battletech.nl/', '20071221212658', 'Welkom bij de Nederlandse Classic Battletech website.', 'Old Dutch official Classic BattleTech site; domain parked; Wayback copy.'),
    ('battletech_nl', 'battletech_nl_products_20071017.html', 'http://www.battletech.nl/index.php?category=battletech', '20071017235818', 'battletech producten', 'BattleTech products page.'),
    ('classicbattletech_es', 'cbt_es_main_20091218.html', 'http://www.classicbattletech.es/', '20091218044205', 'Classicbattletech.es', 'Old Spanish Classic BattleTech resource site; dead now; Wayback copy.'),
    ('classicbattletech_es', 'cbt_es_about_20091219.html', 'http://www.classicbattletech.es/?page_id=2', '20091219191017', 'Classicbattletech.es » Quienes somos', 'About page.'),
    ('battletech_info', 'bt_info_main_20080828.html', 'http://www.battletech.info/', '20080828060128', 'BattleTech Deutschland :: Die Welt des 31. Jahrhunderts', 'Old German BattleTech Deutschland site; dead now; Wayback copy.'),
    ('battletech_info', 'bt_info_downloads_20080424.html', 'http://www.battletech.info/?tpl=downloads', '20080424105119', 'BattleTech Deutschland :: Downloads zu Battletech', 'Downloads page.'),
    ('battletech_ru', 'bt_ru_main_20071223.html', 'http://www.battletech.ru/main.php', '20071223023946', 'Official Russian BattleTech Site', 'Old official Russian BattleTech site; dead now; Wayback copy.'),
    ('battletech_ru', 'bt_ru_about_20070717.html', 'http://www.battletech.ru/main.php?dir=1074219376386525963&post=no', '20070717061221', 'Official Russian BattleTech Site', 'Site authors / about page.'),
    ('fnoor_bos', 'fnoor_bos_main_20071218.html', 'http://members.aol.com/fnoor/bos.html', '20071218080606', 'Battletech Online Sourcebook',      'Old BattleTech Online Sourcebook; dead; archived sourcebook index pages, fan Inner Sphere Coast Guard faction and attribution notice.'),

    # 2026-12-17 fan-content pass: fan scenarios, factions, NPC/character material and sourcebook pages
    ('cbt_italia', 'cbt_italia_raid_20261217.pdf', 'http://cbt-italia.50webs.com/Raid.pdf',
     '20261217003800', 'Raid!', 'Fan scenario PDF by Democritus e Lorenz; live copy.', 'live'),
    ('cbt_italia', 'cbt_italia_blade_runners_1_20261217.pdf',
     'http://cbt-italia.50webs.com/Blade%20Runners%201.pdf',
     '20261217003800', 'Blade Runners 1 - 1. Vita da mercenari',
     'Fan story PDF; PDF metadata author Lorenzo; hosted by Classic BattleTech Italia; live copy.', 'live'),

    ('fnoor_bos', 'fnoor_bostr_20071214.html', 'http://members.aol.com/fnoor/bostr.html',
     '20071214171521', 'Battletech Online Sourcebook - Technical Readouts', 'Fan TRO index page; links to text stat files.'),
    ('fnoor_bos', 'fnoor_bosfm_20080302.html', 'http://members.aol.com/fnoor/bosfm.html',
     '20080302133946', 'Battletech Online Sourcebook - Field Manuals', 'Fan field manual index page; credits JHarek.'),
    ('fnoor_bos', 'fnoor_bossb_20071221.html', 'http://members.aol.com/fnoor/bossb.html',
     '20071221185841', 'Battletech Online Sourcebook - Source Books', "Fan sourcebook index with Cranston Snord's Irregulars variant; credits Botwarrior and Lethe."),
    ('fnoor_bos', 'fnoor_bosc_20050329.html', 'http://members.aol.com/fnoor/bosc.html',
     '20050329195455', 'Battletech Online Sourcebook - Custom Mechs', 'Fan custom design index with creator credits; individual BOS/*.txt stat files not saved.'),
    ('fnoor_bos', 'fnoor_mechhang_20060614.html', 'http://members.aol.com/fnoor/mechhang.html',
     '20060614203833', 'Mech Hanger', 'Fan sourcebook hub page; mentions planned scenarios as soon to be up.'),
    ('fnoor_bos', 'fnoor_clanmech_20071116.html', 'http://members.aol.com/fnoor/clanmech.html',
     '20071116133949', 'Clan Mechs', 'Fan-compiled Clan BattleMech listing.'),
    ('fnoor_bos', 'fnoor_ships_20060501.html', 'http://members.aol.com/fnoor/ships.html',
     '20060501181026', 'Warships of the Inner Sphere', 'Fan-compiled Inner Sphere warship list.'),
    ('fnoor_bos', 'fnoor_shipscc_20050508.html', 'http://members.aol.com/fnoor/shipscc.html',
     '20050508080312', 'Warships of the Clans', 'Fan-compiled Clan warship list.'),
    ('fnoor_bos', 'fnoor_dships_20050310.html', 'http://members.aol.com/fnoor/dships.html',
     '20050310161717', 'Inner Sphere Coast Guard', 'Fan faction concept page; credits John Hall and Samuel Fang.'),
    ('fnoor_bos', 'fnoor_legal_20050310.html', 'http://members.aol.com/fnoor/legal.html',
     '20050310162611', 'Legal Stuff', 'Fan sourcebook copyright and attribution notice.'),

    ('snordirregulars', 'snord_escenario_lamento_oso_20231121.html',
     'https://snordirregulars.blogspot.com/2011/05/escenario-el-lamento-del-oso-este.html', '20231121173359',
     'Escenario: El Lamento del Oso', 'Fan scenario by Pompeyo; Spanish.'),
    ('snordirregulars', 'snord_operacion_merlin_iii_20231123.html',
     'https://snordirregulars.blogspot.com/2011/04/elite-registrado-lun-ago-31-2009-244-pm.html', '20231123030545',
     'OPERACIÓN MERLIN III', 'Fan campaign scenario and battle report by Pompeyo; Operation Merlin part III.'),
    ('snordirregulars', 'snord_operacion_merlin_ii_20231123.html',
     'https://snordirregulars.blogspot.com/2011/04/operacion-merlin-ii.html', '20231123043805',
     'OPERACIÓN MERLIN II', 'Fan campaign scenario and battle report by Pompeyo; Operation Merlin part II.'),
    ('snordirregulars', 'snord_operacion_merlin_20231123.html',
     'https://snordirregulars.blogspot.com/2011/04/operacion-merlin.html', '20231123054454',
     'OPERACIÓN MERLIN', 'Fan campaign scenario and battle report by Pompeyo; Operation Merlin part I.'),
    ('snordirregulars', 'snord_a_few_crystals_more_20231123.html',
     'https://snordirregulars.blogspot.com/2011/04/buenas-este-escenario-esta-basado-en-el.html', '20231123233303',
     'A Few Crystals More...', 'Fan scenario by Pompeyo based on the scenario of the same name.'),
    ('snordirregulars', 'snord_jihad_viii_stone_on_stone_20231124.html',
     'https://snordirregulars.blogspot.com/2010/08/jihad-parte-viii-stone-on-stone.html', '20231124000554',
     'JIHAD parte VIII: STONE ON STONE', 'Fan campaign scenario and battle report by Pompeyo.'),
    ('snordirregulars', 'snord_jihad_vii_truth_dark_shadows_20231124.html',
     'https://snordirregulars.blogspot.com/2010/03/jihad-vii-truth-dark-shadows.html', '20231124005449',
     'JIHAD VII: TRUTH & DARK SHADOWS', 'Fan campaign scenario and battle report by Pompeyo.'),
    ('snordirregulars', 'snord_operacion_rata_20231124.html',
     'https://snordirregulars.blogspot.com/2010/02/operacion-rata.html', '20231124183207',
     'OPERACIÓN: RATA', 'Fan scenario and battle report by Pompeyo.'),
    ('snordirregulars', 'snord_jihad_vi_first_stone_20231123.html',
     'https://snordirregulars.blogspot.com/2009/12/jihad-vi-first-stone-of-our-church.html', '20231123075429',
     'JIHAD VI: THE FIRST STONE OF OUR CHURCH', 'Fan campaign scenario and battle report by Pompeyo.'),
    ('snordirregulars', 'snord_batalla_final_coils_20231123.html',
     'https://snordirregulars.blogspot.com/2009/12/batalla-final-de-coils-around-nest.html', '20231123063237',
     'BATALLA FINAL DE COILS AROUND THE NEST', 'Fan campaign scenario and battle report by Pompeyo.'),
    ('snordirregulars', 'snord_coils_around_nest_1_2_20231123.html',
     'https://snordirregulars.blogspot.com/2009/11/coils-around-nest-1-y-2.html', '20231123045527',
     'Coils Around the Nest 1 y 2', 'Fan campaign scenario and battle report by Pompeyo.'),
    ('snordirregulars', 'snord_combate_desigual_20231123.html',
     'https://snordirregulars.blogspot.com/2009/09/combate-desigual.html', '20231123053047',
     'COMBATE DESIGUAL', 'Fan battle report by Pompeyo.'),
    ('snordirregulars', 'snord_estalla_guerra_concordato_20231123.html',
     'https://snordirregulars.blogspot.com/2009/06/estalla-la-guerra-en-el-concordato.html', '20231123064908',
     'ESTALLA LA GUERRA EN EL CONCORDATO', 'Fan campaign news/fiction by Pompeyo.'),
    ('snordirregulars', 'snord_incidente_zeus_summer_20231123.html',
     'https://snordirregulars.blogspot.com/2009/03/incidente-zeus-en-summer.html', '20231123064911',
     'INCIDENTE ZEUS EN SUMMER', 'Fan campaign news/fiction by Pompeyo.'),
    ('snordirregulars', 'snord_irregulares_cranston_snord_20231123.html',
     'https://snordirregulars.blogspot.com/2009/03/los-irregulares-de-cranston-sonrd.html', '20231123072920',
     'LOS IRREGULARES DE CRANSTON SNORD', 'Fan faction/unit overview by Pompeyo.'),

    ('rasalhague_libre', 'rasal_el_puno_de_acero_20250120.html',
     'https://meditacionesdeuncaballoloco.blogspot.com/2010/09/el-puno-de-acero.html', '20250120065543',
     'Rasalhague Libre!: El Puño de Acero', 'Fan campaign fiction by Crazy Horse.'),
    ('rasalhague_libre', 'rasal_un_poco_de_terapia_20250120.html',
     'https://meditacionesdeuncaballoloco.blogspot.com/2010/09/un-poco-de-terapia.html', '20250120065604',
     'Rasalhague Libre!: Un poco de terapia', 'Fan campaign fiction by Kineas.'),
    ('rasalhague_libre', 'rasal_el_dragon_muerde_el_polvo_20250120.html',
     'https://meditacionesdeuncaballoloco.blogspot.com/2010/09/el-dragon-muerde-el-polvo.html', '20250120065400',
     'Rasalhague Libre!: El Dragón muerde el polvo', 'Fan campaign fiction by Crazy Horse.'),
    ('rasalhague_libre', 'rasal_el_juego_en_las_sombras_20250120.html',
     'https://meditacionesdeuncaballoloco.blogspot.com/2010/09/el-juego-en-las-sombras.html', '20250120065401',
     'Rasalhague Libre!: El juego en las sombras', 'Fan campaign fiction by Crazy Horse.'),
    ('rasalhague_libre', 'rasal_practicas_20250120.html',
     'https://meditacionesdeuncaballoloco.blogspot.com/2010/09/practicas.html', '20250120065340',
     'Rasalhague Libre!: Prácticas', 'Fan campaign fiction by InsertCoin.'),
    ('rasalhague_libre', 'rasal_tiro_al_pato_20250120.html',
     'https://meditacionesdeuncaballoloco.blogspot.com/2010/09/tiro-al-pato.html', '20250120065425',
     'Rasalhague Libre!: Tiro al pato', 'Fan campaign fiction by Kineas.'),
    ('rasalhague_libre', 'rasal_el_movimiento_20250120.html',
     'https://meditacionesdeuncaballoloco.blogspot.com/2010/09/el-movimiento.html', '20250120065526',
     'Rasalhague Libre!: El Movimiento', 'Fan campaign background/fiction by Crazy Horse.'),
    ('rasalhague_libre', 'rasal_donde_demonios_estoy_20231122.html',
     'https://meditacionesdeuncaballoloco.blogspot.com/2010/09/donde-demonios-estoy.html', '20231122030252',
     'Rasalhague Libre!: ¿Dónde demonios estoy?', 'Fan campaign fiction by Crazy Horse.'),
    ('rasalhague_libre', 'rasal_la_historia_hasta_ahora_20250120.html',
     'https://meditacionesdeuncaballoloco.blogspot.com/2010/09/la-historia-hasta-ahora.html', '20250120070433',
     'Rasalhague Libre!: La Historia hasta ahora', 'Fan campaign history/fiction by Crazy Horse.'),
    ('rasalhague_libre', 'rasal_ecos_del_pasado_20231122.html',
     'https://meditacionesdeuncaballoloco.blogspot.com/2010/09/ecos-del-pasado.html', '20231122025842',
     'Rasalhague Libre!: Ecos del Pasado', 'Fan campaign fiction by Crazy Horse.'),

    ('explorers_column', 'explorers_event02_scenario_20160523.html',
     'http://outbound-light.seesaa.net/article/54493598.html', '20160523131129',
     'オフラインイベント02のシナリオ', 'Fan event scenario post by ROM; uses FASA scenario Bear Trap with fan mercenary unit The Regal Death.'),
    ('explorers_column', 'explorers_event02_report_a_20160523.html',
     'http://outbound-light.seesaa.net/article/55974448.html', '20160523131132',
     'イベント02レポートA', 'Fan event battle report by ROM with named factions and pilots.'),
    ('explorers_column', 'explorers_event02_report_b_20160524.html',
     'http://outbound-light.seesaa.net/article/56188188.html', '20160524060909',
     'イベント02レポートB', 'Fan event battle report continuation by ROM.'),

    ('battletechmercenaries', 'btm_forum23_20220509.html',
     'https://battletechmercenaries.jcink.net/index.php?showforum=23', '20220509035552',
     'Battletech-Mercenaries -> Draugr League', 'Unit depot for the fan mercenary collective Draugr League.'),
    ('battletechmercenaries', 'btm_topic54_20220509.html',
     'https://battletechmercenaries.jcink.net/index.php?showtopic=54', '20220509214038',
     'Battletech-Mercenaries -> Lc-lc-01-sd-cd Lyran Commonwealth Cadre Duty', 'Fan contract/scenario with Barcelona planetary writeup; started by Kingston.'),
    ('battletechmercenaries', 'btm_topic57_20220912.html',
     'https://battletechmercenaries.jcink.net/index.php?showtopic=57', '20220912213040',
     'Battletech-Mercenaries -> The Draugr League Takes All!', 'Fan faction background and recruitment post by Cinead Trumbull.'),

    ('kerlin_chapters', 'kerlin_3028his_20261217.html', 'https://kerlin.de/alt/homepage/3028his.html',
     '20261217005130', 'History der Hamburg Husaren', 'Fan-written chapter history from 1699 to 3028; live copy.', 'live'),
    ('kerlin_chapters', 'kerlin_3028fig_20261217.html', 'https://kerlin.de/alt/homepage/3028fig.html',
     '20261217005130', 'Chapterfights der Hamburg Husaren', 'Fan chapterfight records; live copy.', 'live'),
    ('kerlin_chapters', 'kerlin_3028ran_20261217.html', 'https://kerlin.de/alt/homepage/3028ran.html',
     '20261217005130', 'Ranking der Hamburg Husaren', 'Fan chapter member and pilot rankings; live copy.', 'live'),
    ('kerlin_chapters', 'kerlin_3028stor_20261217.html', 'https://kerlin.de/alt/homepage/3028stor.html',
     '20261217005130', 'Geschichten der Hamburg Husaren', 'Fan chapter story and battle report index with author credits; live copy.', 'live'),
    ('kerlin_chapters', 'kerlin_3058his_20261217.html', 'https://kerlin.de/alt/homepage/3058his.html',
     '20261217005130', 'Death Bringer - History', 'Fan-compiled Gray Death Legion and master timeline history; live copy.', 'live'),
    ('kerlin_chapters', 'kerlin_3058fig_20261217.html', 'https://kerlin.de/alt/homepage/3058fig.html',
     '20261217005130', 'Death Bringer - Chapterfights', 'Fan chapterfight records; live copy.', 'live'),
    ('kerlin_chapters', 'kerlin_3058ran_20261217.html', 'https://kerlin.de/alt/homepage/3058ran.html',
     '20261217005130', 'Death Bringer - Bestenliste 3058er', 'Fan chapter member and pilot rankings; live copy.', 'live'),
    ('kerlin_chapters', 'kerlin_3058stor_20261217.html', 'https://kerlin.de/alt/homepage/3058stor.html',
     '20261217005130', 'Death Bringer - Death Bringer Geschichten', 'Fan chapter story and battle report index with author credits; live copy.', 'live'),
    ('kerlin_chapters', 'kerlin_clanhis_20261217.html', 'https://kerlin.de/alt/homepage/clanhis.html',
     '20261217005130', 'The Reivers - Geschichte des Red Death', 'Fan-written 4th Striker Cluster history and Clan Wolf timeline; live copy.', 'live'),
    ('kerlin_chapters', 'kerlin_clanfig_20261217.html', 'https://kerlin.de/alt/homepage/clanfig.html',
     '20261217005130', 'The Reivers - Chapterfights', 'Fan chapterfight records; live copy.', 'live'),
    ('kerlin_chapters', 'kerlin_clanran_20261217.html', 'https://kerlin.de/alt/homepage/clanran.html',
     '20261217005130', 'The Reivers - Ranking', 'Fan chapter member and pilot rankings; live copy.', 'live'),
    ('kerlin_chapters', 'kerlin_clanstor_20261217.html', 'https://kerlin.de/alt/homepage/clanstor.html',
     '20261217005130', 'The Reivers - Stories', 'Fan chapter story and battle report index with author credits; live copy.', 'live'),
    ('reggnet_darkphoenix', 'reggnet_darkphoenix_main_20261217.html', 'https://www.geocities.ws/CollegePark/4288/battletech/battletech.htm', '20261217163756', 'BattleTech - Dark Phoenix Headquarters', 'Dark Phoenix faction front page; author The Neon Samurai; last updated 23 October 1998; GeoCities.ws copy.', 'live'),
    ('reggnet_darkphoenix', 'reggnet_darkphoenix_history_20261217.html', 'https://www.geocities.ws/CollegePark/4288/battletech/history.htm', '20261217163756', 'Dark Phoenix History', 'Dark Phoenix history, allies, enemies and Clan Night Hawk origins.', 'live'),
    ('reggnet_darkphoenix', 'reggnet_darkphoenix_roster_20261217.html', 'https://www.geocities.ws/CollegePark/4288/battletech/roster.htm', '20261217163756', 'Dark Phoenix Line Roster', 'Dark Phoenix unit organization and roster, including Arctic Foxes and SilverHawks.', 'live'),
    ('reggnet_darkphoenix', 'reggnet_darkphoenix_weapons_20261217.html', 'https://www.geocities.ws/CollegePark/4288/battletech/weapons.htm', '20261217163756', 'Dark Phoenix New Weapons', 'Dark Phoenix custom weapons and armor rules.', 'live'),
    ('reggnet_darkphoenix', 'reggnet_darkphoenix_rules_20261217.html', 'https://www.geocities.ws/CollegePark/4288/battletech/rules.htm', '20261217163756', 'Dark Phoenix Rules Variations', 'Dark Phoenix house rules and rules variations.', 'live'),
    ('battletechmemorial', 'battletechmemorial_main_20261217.html', 'http://battletechmemorial.com/index.html', '20261217163756', 'The Battletech Memorial', 'Peter Shah fan site hub and news; last modified 2012.', 'live'),
    ('battletechmemorial', 'battletechmemorial_campaigns_20261217.html', 'http://battletechmemorial.com/campaigns.html', '20261217163756', 'Battletech Role Playing Campaigns', 'Index of BattleTech RPG campaign rules, GURPS conversion and campaign seeds.', 'live'),
    ('battletechmemorial', 'battletechmemorial_hrules_20261217.html', 'http://battletechmemorial.com/hrules.html', '20261217163756', 'Battletech Optional Rules', 'House rules and optional rules.', 'live'),
    ('battletechmemorial', 'battletechmemorial_news_20261217.html', 'http://battletechmemorial.com/news.html', '20261217163756', 'The Battletech Memorial News Archive', 'News archive for the site.', 'live'),
    ('battletechmemorial', 'battletechmemorial_running_20261217.html', 'http://battletechmemorial.com/campaigns/running.html', '20261217163756', 'Using RPG Conversion Characters in BattleTech', 'Rules for using RPG conversion characters in BattleTech.', 'live'),
    ('battletechmemorial', 'battletechmemorial_gurps_20261217.html', 'http://battletechmemorial.com/campaigns/gurps/gurps.html', '20261217163756', 'Character Creation Using GURPS', 'GURPS character creation for BattleTech RPG campaigns.', 'live'),
    ('battletechmemorial', 'battletechmemorial_gurps_combat_20261217.html', 'http://battletechmemorial.com/campaigns/gurps/combat.html', '20261217163756', 'GURPS Combat Rules for BattleTech', 'GURPS-specific rules for using RPG characters in BattleTech.', 'live'),
    ('battletechmemorial', 'battletechmemorial_merc_20261217.html', 'http://battletechmemorial.com/campaigns/merc.html', '20261217163756', 'Running a BattleTech Mercenary Campaign', 'Guidance for running a BattleTech mercenary campaign.', 'live'),
    ('battletechmemorial', 'battletechmemorial_schticks_20261217.html', 'http://battletechmemorial.com/campaigns/schticks.html', '20261217163756', 'Feng Shui-Style Add-Ons for BattleTech Role Playing', 'Feng Shui-style schticks and add-ons for BattleTech RPG play.', 'live'),
    ('battletechmemorial', 'battletechmemorial_3044_20261217.html', 'http://battletechmemorial.com/campaigns/3044.html', '20261217163756', 'The 3044 Mercenary Milieu', 'Campaign seed for a 3044 mercenary campaign.', 'live'),
    ('battletechmemorial', 'battletechmemorial_fsw_20261217.html', 'http://battletechmemorial.com/campaigns/fsw/fswcampaign.html', '20261217163756', 'The First Succession War Mini-Campaign', 'First Succession War mini-campaign seed.', 'live'),
    ('battletechmemorial', 'battletechmemorial_tsw_20261217.html', 'http://battletechmemorial.com/campaigns/tsw/tswcampaign.html', '20261217163756', 'The Third Succession War Mercenary Campaign', 'Third Succession War mercenary campaign seed.', 'live'),
    ('battletechmemorial', 'battletechmemorial_construction_20261217.html', 'http://battletechmemorial.com/campaigns/construction.html', '20261217163756', 'BattleTech Strategic Campaign Unit Construction', 'Strategic campaign unit construction rules.', 'live'),
    ('antian', 'antian_main_20261217.html', 'http://www.antian.sakura.ne.jp/trpg/trpg_battle.htm', '20261217163756', 'バトルテック (BattleTech)', 'Japanese BattleTech and MechWarrior RPG index by 安田ひろし; last modified 2004.', 'live'),
    ('antian', 'antian_lam_20261217.html', 'http://www.antian.sakura.ne.jp/trpg/rules/LAM.html', '20261217163756', 'ＬＡＭ運用ルール (LAM Operation Rules)', 'Land-Air Mech operation rules.', 'live'),
    ('antian', 'antian_replay1_20261217.html', 'http://www.antian.sakura.ne.jp/trpg/replay_mech01/mech9911.htm', '20261217163756', 'メックウォーリアＴＲＰＧリプレイ (MechWarrior RPG Replay 1)', 'MechWarrior RPG replay, 10 November 1999.', 'live'),
    ('antian', 'antian_replay2_20261217.html', 'http://www.antian.sakura.ne.jp/trpg/replay_mech01/mech991117.htm', '20261217163756', 'メックウォリア９９１１１７ (MechWarrior Replay 2)', 'MechWarrior RPG replay, 17 November 1999.', 'live'),
    ('antian', 'antian_replay3_20261217.html', 'http://www.antian.sakura.ne.jp/trpg/replay_mech01/mech991217.htm', '20261217163756', 'mech991217 (MechWarrior Replay 3)', 'MechWarrior RPG replay, 17 December 1999.', 'live'),
    ('antian', 'antian_replay6_20261217.html', 'http://www.antian.sakura.ne.jp/trpg/replay_mech01/mech000326.htm', '20261217163756', 'メックウォリアＴＲＰＧリプレイ第６回（最終回） (MechWarrior RPG Replay 6, Final)', 'Final part of the 1999-2000 MechWarrior RPG replay, 26 March 2000.', 'live'),
    ('antian', 'antian_replay0517_20261217.html', 'http://www.antian.sakura.ne.jp/trpg/replay_mech01/mech000517.htm', '20261217163756', 'メックウォリアーＴＲＰＧリプレイ５月１７日 (MechWarrior RPG Replay, 17 May)', 'MechWarrior RPG replay, 17 May 2000.', 'live'),
    ('antian', 'antian_replay0528_20261217.html', 'http://www.antian.sakura.ne.jp/trpg/replay_mech01/mech000528.htm', '20261217163756', 'バトルテック／メックウォリアーＴＲＰＧリプレイ現代編第２回 (Modern-Era Replay 2)', 'Modern-era BattleTech/MechWarrior RPG replay, 28 May 2000.', 'live'),
    ('antian', 'antian_story_20261217.html', 'http://www.antian.sakura.ne.jp/trpg/replay_mech01/mech_story01.htm', '20261217163756', '銀狼の笑み (Smile of the Silver Wolf)', 'Setting story for the MechWarrior RPG replay.', 'live'),
    ('antian', 'antian_novel_20261217.html', 'http://www.antian.sakura.ne.jp/trpg/mech/uragirimono.html', '20261217163756', '裏切り者（バトルテック／メックウォリアー小説） (The Traitor)', 'Fan BattleTech/MechWarrior novel.', 'live'),
    ('antian', 'antian_darkage_20261217.html', 'http://www.antian.sakura.ne.jp/trpg/darkage/index.html', '20261217163756', 'ダークエイジ (Dark Age)', 'MechWarrior: Dark Age page.', 'live'),
    ('antian', 'antian_glossary_a_20261217.html', 'http://www.antian.sakura.ne.jp/trpg/yougoshu/yougoshu_a.htm', '20261217163756', 'あ行 (Glossary, A-row)', 'BattleTech/MechWarrior glossary, A-row.', 'live'),
    ('mercs_star_jp', 'mercs_star_jp_main_20030907.html', 'http://mercs.at.infoseek.co.jp/', '20030907181503', "Mercenary's Star", 'Old Japanese BattleTech, MechWarrior RPG and Dark Age site index; dead Infoseek URL; Wayback copy.'),
    ('mercs_star_jp', 'mercs_star_jp_about_20031029.html', 'http://mercs.at.infoseek.co.jp/about.html', '20031029151952', "Mercenary's Star について (About Mercenary's Star)", 'About page; site translates BattleTech and MechWarrior RPG material into Japanese.'),
    ('mercs_star_jp', 'mercs_star_jp_elh_20040722.html', 'http://mercs.at.infoseek.co.jp/elh.html', '20040722162932', 'エリダニ軽機隊 - Eridani Light Horse', 'Mercenary unit profile: Eridani Light Horse.'),
    ('mercs_star_jp', 'mercs_star_jp_hansen_20041225.html', 'http://mercs.at.infoseek.co.jp/hansen.html', '20041225221419', "ハンセン荒くれ機兵団 - Hansen's Roughriders", "Mercenary unit profile: Hansen's Roughriders."),
    ('mercs_star_jp', 'mercs_star_jp_graydeath_20040723.html', 'http://mercs.at.infoseek.co.jp/graydeath.html', '20040723022629', 'グレイデス軍団 - Gray Death Legion', 'Mercenary unit profile: Gray Death Legion.'),
    ('mercs_star_jp', 'mercs_star_jp_21st_20030908.html', 'http://mercs.at.infoseek.co.jp/21st.html', '20030908181132', 'ケンタウリ第21槍機兵隊 - 21st Centauri Lancers', 'Mercenary unit profile: 21st Centauri Lancers.'),
    ('mercs_star_jp', 'mercs_star_jp_bigmac_20031226.html', 'http://mercs.at.infoseek.co.jp/bigmac.html', '20031226052447', "マッカロン装甲機兵団 - McCarron's Armored Cavalry", "Mercenary unit profile: McCarron's Armored Cavalry."),
    ('mercs_star_jp', 'mercs_star_jp_wolfsdragoon_20040730.html', 'http://mercs.at.infoseek.co.jp/wolfsdragoon.html', '20040730124534', "ウルフ竜機兵団 - Wolf's Dragoons", "Mercenary unit profile: Wolf's Dragoons."),
    ('mercs_star_jp', 'mercs_star_jp_waco_20040728.html', 'http://mercs.at.infoseek.co.jp/waco.html', '20040728012905', 'ワコー特戦隊 - Waco Rangers', 'Mercenary unit profile: Waco Rangers.'),
    ('mercs_star_jp', 'mercs_star_jp_bsi_20031029.html', 'http://mercs.at.infoseek.co.jp/bsi.html', '20031029153209', 'ブルー・スター・イレギュラーズ - Blue Star Irregulars', 'Mercenary unit profile: Blue Star Irregulars.'),
    ('mercs_star_jp', 'mercs_star_jp_12thvega_20030908.html', 'http://mercs.at.infoseek.co.jp/12thvega.html', '20030908233912', '第12ヴェガ特戦隊 - 12th Vegan Rangers', 'Mercenary unit profile: 12th Vegan Rangers.'),
    ('mercs_star_jp', 'mercs_star_jp_blackthorns_20040716.html', 'http://mercs.at.infoseek.co.jp/blackthorns.html', '20040716064358', 'ブラックソーン - The Black Thorns', 'Mercenary unit profile: The Black Thorns.'),
    ('mercs_star_jp', 'mercs_star_jp_nightstalkers_20041027.html', 'http://mercs.at.infoseek.co.jp/nightstalkers.html', '20041027093444', '夜行兵団 - NIGHT STALKERS', 'Mercenary unit profile: Night Stalkers.'),
    ('mercs_star_jp', 'mercs_star_jp_mercs_else_20040725.html', 'http://mercs.at.infoseek.co.jp/mercs_else.html', '20040725072401', 'その他 傭兵部隊 (Other Mercenary Units)', "Other mercenary units, including Kell Hounds and Snord's Irregulars."),
    ('jadefalconclan', 'jadefalconclan_main_20000407.html', 'http://www.jadefalconclan.com/', '20000407063328', 'Clan Jade Falcon Nest', 'Fan Clan Jade Falcon site frameset; dead; Wayback copy.'),
    ('jadefalconclan', 'jadefalconclan_home_20030620.html', 'http://www.jadefalconclan.com/800x600/home.htm', '20030620072109', 'Clan Jade Falcon', 'Fan Clan Jade Falcon recruiting home page; site designed by Seth, maintained by Talon Drake.'),
    ('jadefalconclan', 'jadefalconclan_bloodnames_20010308.html', 'http://www.jadefalconclan.com/bloodnames.htm', '20010308054957', 'Jade Falcon Bloodnames', 'Fan bloodname list and Clan Jade Falcon invocation.'),
    ('jadefalconclan', 'jadefalconclan_cadets_20010303.html', 'http://www.jadefalconclan.com/cadets.html', '20010303145414', 'Cadet Roster', 'Fan cadet roster; page created by Cypher, maintained by Phoenyx.'),
    ('jadefalconclan', 'jadefalconclan_apply_20020604.html', 'http://www.jadefalconclan.com/Application/Apply.htm', '20020604130659', 'Application', 'Recruitment application form for the fan Clan Jade Falcon unit.'),
    ('jadefalconclan', 'jadefalconclan_cadet_20030321.html', 'http://www.jadefalconclan.com/cadet.htm', '20030321004037', 'Clan Jade Falcon', 'Cadet and Falconer roster page.'),
    ('zhukov_au', 'zhukov_main_20261217.html', 'https://thezhukovau.wordpress.com/', '20261217163756', 'The Zhukov AU', 'Fan alternate-universe project overview with Clan Hells Horses, Snow Raven and Wars of Grievance sourcebooks; last post July 2023.', 'live'),
    ('zhukov_au', 'zhukov_blog_20261217.html', 'https://thezhukovau.wordpress.com/blog/', '20261217163756', 'Blog - The Zhukov AU', 'Blog index; latest post July 2023.', 'live'),
    ('zhukov_au', 'zhukov_xtro_3059_20261217.html', 'https://thezhukovau.wordpress.com/2023/07/24/xtro-delranes-combat-equipment-3059/', '20261217163756', 'XTRO Delranes Combat Equipment 3059', 'XTRO post with Inner Sphere equipment, FrankenMechs and custom designs; 24 July 2023.', 'live'),
    ('mechispania', 'mechispania_main_20091220.html', 'http://mechispania.wordpress.com/', '20091220095453', 'Mechispania en Wordpress', 'Spanish blog for an old MechWarrior player group; faction combat styles and community posts; dead; Wayback copy.'),
    ('battlebunker', 'battlebunker_main_20261217.html', 'http://battlebunkermallorca.blogspot.com/', '20261217163756', 'BattleBunker', 'Spanish BattleTech blog; last post April 2009; live copy.', 'live'),
    ('battlebunker', 'battlebunker_kathil_campaign_20261217.html', 'http://battlebunkermallorca.blogspot.com/2008/10/campaa-en-kathil-3062-3065.html', '20261217163756', 'BattleBunker: Campaña en Kathil 3062-3065', 'Fan campaign background for Kathil, 3062-3065.', 'live'),
    ('battlebunker', 'battlebunker_kathil_news_20261217.html', 'http://battlebunkermallorca.blogspot.com/2009/04/noticias-desde-kathil.html', '20261217163756', 'BattleBunker: ¡Noticias desde Kathil!', 'In-character news fiction for the Kathil campaign.', 'live'),
    ('battlebunker', 'battlebunker_extra_20261217.html', 'http://battlebunkermallorca.blogspot.com/2009/04/extra-extra.html', '20261217163756', 'BattleBunker: ¡¡¡¡EXTRA, EXTRA!!!!', 'In-character Kathil News extra for the campaign.', 'live'),
    ('magpage_company_store', 'magpage_main_19971025.html', 'http://www.magpage.com/~flynnmj/', '19971025075726', "Flynn's Home Page", "Michael J. Flynn's home page for The Company Store BattleTech site; dead; Wayback copy."),
    ('magpage_company_store', 'magpage_history_19970722.html', 'http://www.magpage.com/~flynnmj/history/', '19970722201603', 'TCS - BattleTech: History', 'BattleTech history and faction background index for RPG play.'),
    ('magpage_company_store', 'magpage_bandits_19970802.html', 'http://www.magpage.com/~flynnmj/history/Bandits.html', '19970802205941', 'TCS - BattleTech: Periphery Bandits', 'Periphery Bandit Kingdoms background.'),
    ('magpage_company_store', 'magpage_clans_19970802.html', 'http://www.magpage.com/~flynnmj/history/Clans.html', '19970802210009', 'TCS - BattleTech: Clans', 'Clan background page.'),
    ('magpage_company_store', 'magpage_intro_19970802.html', 'http://www.magpage.com/~flynnmj/history/BTech.Intro.html', '19970802205708', 'TCS - BattleTech: Intro', 'Introduction to BattleTech background.'),
    ('wolvesau', 'wolvesau_root_20180122.html', 'http://wolvesau.net/', '20180122135406', "This is Paul's Playground - Armageddon Unlimited", "Site root of Paul Emerson's personal and Armageddon Unlimited BattleTech page.", 'commoncrawl'),
    ('wolvesau', 'wolvesau_brigade_20180118.html', 'http://www.wolvesau.net/AU/AU_Brigade.php', '20180118215647', 'Armageddon Unlimited Brigade by Lance', 'Armageddon Unlimited mercenary brigade organization and lance types.', 'commoncrawl'),
    ('wolvesau', 'wolvesau_1batt_20180118.html', 'http://www.wolvesau.net/AU/1Batt.php', '20180118215638', '1st Headquarters Battalion TO&E', '1st HQ Battalion TO&E; Star Lord-class JumpShip and Overlord-class DropShip assignments, MechWarrior roster.', 'commoncrawl'),
    ('wolvesau', 'wolvesau_iat_batt_20180118.html', 'http://www.wolvesau.net/AU/IATBatt.php', '20180118215702', 'Intake, Assessment and Training Battalion (IAT)', 'IAT Battalion command structure and training companies.', 'commoncrawl'),
    ('wolvesau', 'wolvesau_reserves_20180118.html', 'http://www.wolvesau.net/AU/ResBatt.php', '20180118215655', 'Reserve Battalion TO&E', 'Reserve Battalion table of organization and slots.', 'commoncrawl'),
    ('wolvesau', 'wolvesau_tactics_20180118.html', 'http://www.wolvesau.net/AU/Tactics.php', '20180118215523', 'Table of Organizations and Equipment - MechWarrior: Tactics', 'MechWarrior: Tactics and Equal Opportunity Destroyers lance/company organization.', 'commoncrawl'),
    ('wolvesau', 'wolvesau_threat_guide_20180118.html', 'http://www.wolvesau.net/AU/threatmenu.php', '20180118215530', 'BattleMech Threat Guide', 'Index of light, medium, heavy and assault BattleMechs in the MWO Threat Guide.', 'commoncrawl'),
    ('wolvesau', 'wolvesau_history_20180118.html', 'http://www.wolvesau.net/AU/history.php', '20180118215538', 'Armageddon Unlimited History', "History index for Wolf's Cavaliers, Equal Opportunity Destroyers and Armageddon Unlimited.", 'commoncrawl'),
    ('wolvesau', 'wolvesau_timeline_20180118.html', 'http://www.wolvesau.net/AU/timeline.php', '20180118215601', 'Wolf Family Mercenary Units Historical Time-Line', 'Timeline of Wolf family mercenary units and Inner Sphere events from 2407 onward.', 'commoncrawl'),
    ('wolvesau', 'wolvesau_real_history_20180118.html', 'http://www.wolvesau.net/AU/rwhistory.php', '20180118215631', 'Real-World Unit History', "Paul Emerson's real-world history of the Armageddon Unlimited fan unit and BattleTech gaming.", 'commoncrawl'),
    ('wolvesau', 'wolvesau_rank_20180118.html', 'http://www.wolvesau.net/AU/rank.php', '20180118215624', 'Armageddon Unlimited Rank Structure', 'Fan mercenary rank, brevet and advancement rules.', 'commoncrawl'),
    ('clanhall', 'clanhall_main_20050515.html', 'http://www.clanhall.de/main.php?lang=de', '20050515050231', 'Clanhall - The Trueborn Information Center', 'German Clan BattleTech reference site front page with Clan news, links and database menu.', 'wayback'),
    ('clanhall', 'clanhall_mechs_20050315.html', 'http://www.clanhall.de/mechs.php?lang=de&id=&sorts=all', '20050315210241', 'Clanhall - BattleMech Index', 'Index of Clan frontline and second-line BattleMechs.', 'wayback'),
    ('clanhall', 'clanhall_mech_timberwolf_20050224.html', 'http://www.clanhall.de/mechs_show.php?lang=de&id=5&sorts=all', '20050224180017', 'Clanhall - Waldwolf / Katamaran (Timber Wolf / Mad Cat)', 'BattleMech stat page for the 75-ton Waldwolf / Katamaran (Mad Cat).', 'wayback'),
    ('clanhall', 'clanhall_battlearmor_20050925.html', 'http://www.clanhall.de/battlearmors.php?lang=de&id=', '20050925023547', 'Clanhall - Battle Armor Index', 'Index of Clan battle armor: Elemental, Gnome, Salamander, Sylph, Undine.', 'wayback'),
    ('clanhall', 'clanhall_battlearmor_gnome_20050307.html', 'http://www.clanhall.de/battlearmors_show.php?lang=de&id=2', '20050307141637', 'Clanhall - Gnome Battle Armor', 'Battle armor stat page for the Gnome suit.', 'wayback'),
    ('clanhall', 'clanhall_vehicles_20050316.html', 'http://www.clanhall.de/tanks.php?lang=de&id=', '20050316024545', 'Clanhall - Combat Vehicle Index', 'Index of Clan combat vehicles and tanks.', 'wayback'),
    ('clanhall', 'clanhall_vehicle_ares_20050316.html', 'http://www.clanhall.de/tanks_show.php?lang=de&id=7', '20050316054000', 'Clanhall - Ares Medium Tank', 'Combat vehicle stat page for the 40-ton Ares Medium Tank.', 'wayback'),
    ('clanhall', 'clanhall_fighters_20050307.html', 'http://www.clanhall.de/fighter.php?lang=de&id=', '20050307144507', 'Clanhall - Aerospace Fighter Index', 'Index of Clan aerospace fighters.', 'wayback'),
    ('clanhall', 'clanhall_fighter_avar_20080521.html', 'http://www.clanhall.de/fighter_show.php?lang=de&id=1', '20080521034806', 'Clanhall - Avar Aerospace Fighter', 'Aerospace fighter stat page for the Avar.', 'wayback'),
    ('clanhall', 'clanhall_clans_20050307.html', 'http://www.clanhall.de/clans.php?lang=de&id=', '20050307142619', 'Clanhall - Clan Index', 'Index of Crusader, Warden, absorbed, annihilated and abjured Clans.', 'wayback'),
    ('clanhall', 'clanhall_clan_wolf_20041107.html', 'http://www.clanhall.de/clans_show.php?lang=de&id=9', '20041107001039', 'Clanhall - Clan Wolf', 'Clan Wolf faction reference page.', 'wayback'),
    ('clanhall', 'clanhall_characters_20050307.html', 'http://www.clanhall.de/characters.php?lang=de&id=', '20050307142255', 'Clanhall - Character Index', 'Index of Clan characters and notable MechWarriors.', 'wayback'),
    ('clanhall', 'clanhall_character_natasha_20050307.html', 'http://www.clanhall.de/characters_show.php?lang=de&id=7&status=nosearch', '20050307142458', 'Clanhall - Natasha Kerensky', 'Character profile for Natasha Kerensky of Clan Wolf.', 'wayback'),
    ('irregulars_jp', 'irregulars_main_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/', '20210126145930', 'Irregulars - Japanese BattleTech Site', 'Front page of the Japanese Irregulars BattleTech site (since 2000).', 'wayback'),
    ('irregulars_jp', 'irregulars_history_index_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/bt_history.htm', '20210126145932', 'BT_history - BattleTech History Index', 'Index of BattleMech, technology, fighter and faction history pages.', 'wayback'),
    ('irregulars_jp', 'irregulars_rules_index_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/bt_rule.htm', '20210126145932', 'BT_rule - BattleTech Rules Index', 'Index of weapons, equipment, BattleMech, ship and custom unit pages.', 'wayback'),
    ('irregulars_jp', 'irregulars_weapons_list_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/bt_weapon.htm', '20210126145943', 'BT_weapon - BattleMech Equipment List', 'Japanese list of BattleMech weapons and equipment from official and licensed sources.', 'wayback'),
    ('irregulars_jp', 'irregulars_weapons_data_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/mech_weapon.htm', '20210126145943', 'Mech_Weapon - BattleTech Equipment Data', 'Japanese rules and data for BattleMech weapons.', 'wayback'),
    ('irregulars_jp', 'irregulars_mech_timeline_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/mech_timeline.htm', '20210126145946', 'Mech_Timeline - BattleMech Development Chronology', 'BattleMech development chronology from 2350 onward with factions and factories.', 'wayback'),
    ('irregulars_jp', 'irregulars_fighter_timeline_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/fighter_timeline.htm', '20210126145948', 'Fighter_Timeline - Fighter and WarShip Chronology', 'Chronology of aerospace fighters, DropShips, JumpShips and WarShips.', 'wayback'),
    ('irregulars_jp', 'irregulars_faction_power_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/faction_power.htm', '20210126145949', 'Faction_Power - Faction Military Characteristics', 'Faction military characteristics from Combat Operations, covering Successor States, Clans and Periphery.', 'wayback'),
    ('irregulars_jp', 'irregulars_military_power_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/military_power.htm', '20210126145949', 'Military_Power - 3025 and 3050 Strength Data', 'Faction-by-faction regiment and battalion strengths for 3025 and 3050.', 'wayback'),
    ('irregulars_jp', 'irregulars_ranking_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/ranking.htm', '20210126145950', 'Ranking - Notable MechWarriors', 'Notable BattleMech pilots and commanders ranked by gunnery and piloting skill in 3029.', 'wayback'),
    ('irregulars_jp', 'irregulars_product_list_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/product_list.htm', '20210126145933', 'Battletech product list', 'Japanese BattleTech product list with availability notes for FASA, FanPro and Catalyst releases.', 'wayback'),
    ('irregulars_jp', 'irregulars_mech_data_index_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Mech_Data/', '20210126145943', 'Mech_Data - BattleMech Data Index', 'Index of BattleMech stat pages including Dark Age, Solaris VII and early FASA designs.', 'wayback'),
    ('irregulars_jp', 'irregulars_mech_jnr7p_20030419.html', 'http://www003.upp.so-net.ne.jp/Irregulars/jnr-7p.htm', '20030419114607', 'JNR-7P Junior', 'Technical readout and record-sheet data for the 10-ton JNR-7P Junior BattleMech.', 'wayback'),
    ('irregulars_jp', 'irregulars_fighter_data_index_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Fighter_Data/', '20210126145944', 'Fighter_Data - Fighter, DropShip, JumpShip, WarShip and Station Index', 'Index of fighter, DropShip, JumpShip, WarShip and space station stat pages.', 'wayback'),
    ('irregulars_jp', 'irregulars_fighter_sabre_20031128.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Fighter_Data/sb-27.htm', '20031128040134', 'SB-27 Sabre Aerospace Fighter', 'AeroTech data for the 25-ton SB-27 Sabre aerospace fighter.', 'wayback'),
    ('irregulars_jp', 'irregulars_dropship_avenger_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Fighter_Data/avenger_class.htm', '20210126150447', 'Avenger-class DropShip', 'DropShip stats for the Avenger-class assault DropShip.', 'wayback'),
    ('irregulars_jp', 'irregulars_dropship_leopard_cv_20060821.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Fighter_Data/leopard_cv_class.htm', '20060821095827', 'Leopard CV-class DropShip', 'DropShip stats for the Leopard CV-class fighter carrier.', 'wayback'),
    ('irregulars_jp', 'irregulars_jumpship_invader_20040731.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Fighter_Data/invader_class.htm', '20040731054420', 'Invader-class JumpShip', 'JumpShip stats for the 152,000-ton Invader-class JumpShip.', 'wayback'),
    ('irregulars_jp', 'irregulars_jumpship_starlord_20060821.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Fighter_Data/starlord_class.htm', '20060821095634', 'Star Lord-class JumpShip', 'JumpShip stats for the 274,000-ton Star Lord-class JumpShip.', 'wayback'),
    ('irregulars_jp', 'irregulars_warship_luxor_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Fighter_Data/luxor_class.htm', '20210126150453', 'Luxor-class WarShip', 'WarShip stats for the 890,000-ton Luxor-class heavy cruiser.', 'wayback'),
    ('irregulars_jp', 'irregulars_warship_fox_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Fighter_Data/fox_class.htm', '20210126150452', 'Fox-class WarShip', 'WarShip stats for the 240,000-ton Fox-class corvette.', 'wayback'),
    ('irregulars_jp', 'irregulars_station_bastion_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Fighter_Data/bastion_class.htm', '20210126150456', 'Bastion-class Space Station', 'Space station stats for the 150,000-ton Bastion-class system defense station.', 'wayback'),
    ('irregulars_jp', 'irregulars_station_alliance_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Fighter_Data/alliance_class.htm', '20210126150456', 'Alliance-class Space Station', 'Space station stats for the 100,000-ton Alliance-class repair station.', 'wayback'),
    ('irregulars_jp', 'irregulars_custom_units_index_20210126.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Custom_Units/', '20210126145945', 'Custom_Units - Original Units Index', 'Index of original fan-designed units.', 'wayback'),
    ('irregulars_jp', 'irregulars_custom_salvage_mech_20160518.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Custom_Units/salvage_mech.htm', '20160518233139', 'Salvage Mech', 'Fan-designed 50-ton industrial BattleMech for repair and recovery work.', 'wayback'),
    ('irregulars_jp', 'irregulars_custom_shadowhawk_risc_20160518.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Custom_Units/shadowhawk_risc.htm', '20160518200346', 'Shadow Hawk RISC', 'Fan-designed 55-ton Shadow Hawk RISC sniper BattleMech.', 'wayback'),
    ('irregulars_jp', 'irregulars_custom_zeus_risc_20160518.html', 'http://www003.upp.so-net.ne.jp/Irregulars/Custom_Units/zeus_risc.htm', '20160518224016', 'Zeus RISC', 'Fan-designed 80-ton Zeus RISC BattleMech loaded with RISC equipment.', 'wayback'),
    ('btkurgan', 'btkurgan_main_20070127.html', 'http://www.btkurgan.narod.ru/', '20070127131202', 'Курганский BattleTech (Kurgan BattleTech)', 'Abandoned Russian BattleTech site by MechWarrior Vlad with 3067 faction force tables, Excel/PDF downloads and news; 404 now; Wayback copy.', 'wayback'),
    ('avatorss', 'avatorss_main_20240727.html', 'https://avatorss.narod.ru/stran/Mercenaries4.htm', '20240727114016', 'Mercenaries - MechWarrior Mercenaries', 'Abandoned Russian MechWarrior: Mercenaries fan site by Чак Е.А. (2004) with leagues, unit and clan pages; 404 now; Wayback copy.', 'wayback'),
    ('avatorss', 'avatorss_clans_20180617.html', 'http://avatorss.narod.ru/stran/klan.htm', '20180617134028', 'klan - Russian Clans', 'List of Russian Clans in MechWarrior: Mercenaries (Nova Cat, Jade Falcons, Steel Viper, Wolverine, Star Adder, Smoke Jaguar, Wolf).', 'wayback'),
    ('avatorss', 'avatorss_mercenaries_20180617.html', 'http://avatorss.narod.ru/stran/naemniki.htm', '20180617134147', 'mercenariess - Russian Mercenary Units', "List of Russian mercenary units (Black Centurions, BattleTech Russian League, Russian Death Legion, Russian Wolf's Dragoons).", 'wayback'),
    ('avatorss', 'avatorss_inner_sphere_20180617.html', 'http://avatorss.narod.ru/stran/sfera.htm', '20180617134327', 'sfera - Inner Sphere Territories', 'Inner Sphere factions and Russian units in MechWarrior: Mercenaries (Eridani Light Horse, Draconis Combine, Free Worlds League).', 'wayback'),
    ('olenegorsk', 'olenegorsk_main_20261217.html', 'https://olenegorsk.murman.ru/bt/btech.html', '20261217205259', 'BATTLETECH MECHWARRIOR :: ОЛЕНЕГОРСК', 'Abandoned Russian BattleTech site (© 2000-2003, updates end 2004) with history, rules, books, gallery, hangar, links and downloads; live static copy.', 'live'),
    ('olenegorsk', 'olenegorsk_history_20261217.html', 'https://olenegorsk.murman.ru/bt/btech_hist.html', '20261217205259', 'BATTLETECH MECHWARRIOR :: История :: ОЛЕНЕГОРСК', 'Long Russian BattleTech universe history translation.', 'live'),
    ('olenegorsk', 'olenegorsk_rules_20261217.html', 'https://olenegorsk.murman.ru/bt/btech_rule.html', '20261217205259', 'BATTLETECH MECHWARRIOR :: ОЛЕНЕГОРСК :: Правила BattleTech', 'Russian translation of BattleTech board game rules; contents page with weapon and equipment sections.', 'live'),
    ('olenegorsk', 'olenegorsk_links_20261217.html', 'https://olenegorsk.murman.ru/bt/btech_link.html', '20261217205259', 'BATTLETECH MECHWARRIOR :: Ссылки :: ОЛЕНЕГОРСК', 'Russian BattleTech link directory to clans, forums and resource sites.', 'live'),
    ('olenegorsk', 'olenegorsk_news_20261217.html', 'https://olenegorsk.murman.ru/bt/btech_arh.html', '20261217205259', 'BATTLETECH MECHWARRIOR :: ОЛЕНЕГОРСК :: Архив новостей', 'News archive from 2002-2004 showing the site stopped updating.', 'live'),
    ('olenegorsk', 'olenegorsk_downloads_20261217.html', 'https://olenegorsk.murman.ru/bt/btech_down.html', '20261217205259', 'BATTLETECH MECHWARRIOR :: ОЛЕНЕГОРСК :: Download', 'Download page listing 3D BattleMech models and other BattleTech files.', 'live'),

    ('mechwarrior_ru', 'mechwarrior_ru_charter_20261217.html', 'http://mechwarrior.ru/article.php4?action=view&dir=10511952601553350784&post=1051200983481637726', '20261217220441', 'Russian Death Legion HQ - Legion Charter', 'Charter of the Russian Death Legion fan unit.', 'live'),
    ('mechwarrior_ru', 'mechwarrior_ru_history_20261217.html', 'http://mechwarrior.ru/article.php4?action=view&dir=10511952601553350784&post=1051200846114103492', '20261217220441', 'Russian Death Legion HQ - Legion History', 'History of the fan mercenary unit Russian Death Legion.', 'live'),
    ('mechwarrior_ru', 'mechwarrior_ru_info_20261217.html', 'http://mechwarrior.ru/index.php4?dir=10511952601553350784', '20261217220441', 'Russian Death Legion HQ - Information', 'Information section index: Legion history, charter and joining articles.', 'live'),
    ('mechwarrior_ru', 'mechwarrior_ru_join_20261217.html', 'http://mechwarrior.ru/article.php4?action=view&dir=10511952601553350784&post=1051201090571116303', '20261217220441', 'Russian Death Legion HQ - Joining the Legion', 'Recruitment and joining rules for the Russian Death Legion.', 'live'),
    ('mechwarrior_ru', 'mechwarrior_ru_links_20261217.html', 'http://mechwarrior.ru/index.php4?dir=1051212484595199941', '20261217220442', 'Russian Death Legion HQ - Links', 'Links page of the Russian Death Legion HQ.', 'live'),
    ('mechwarrior_ru', 'mechwarrior_ru_main_20261217.html', 'http://mechwarrior.ru/index.php4', '20261217220441', 'Russian Death Legion HQ', 'Main frame page of the Russian Death Legion headquarters site; menu sections for news, information, simulators, tabletop BattleTech, card BattleTech, downloads, links and roster; last modified 2012.', 'live'),
    ('mechwarrior_ru', 'mechwarrior_ru_misc_20261217.html', 'http://mechwarrior.ru/index.php4?dir=1051206351710987029', '20261217220442', 'Russian Death Legion HQ - Miscellany', 'Miscellany section index with humor, stories and identifiers.', 'live'),
    ('mechwarrior_ru', 'mechwarrior_ru_news_20261217.html', 'http://mechwarrior.ru/index.php4?dir=1051194664557944692', '20261217220441', 'Russian Death Legion HQ - News', 'News section index with current news and news archive links.', 'live'),
    ('mechwarrior_ru', 'mechwarrior_ru_roster_20261217.html', 'http://mechwarrior.ru/index.php4?dir=1051456111947215495', '20261217220442', 'Russian Death Legion HQ - Roster', 'Roster/composition page of the Russian Death Legion.', 'live'),
    ('mechwarrior_ru', 'mechwarrior_ru_sims_20261217.html', 'http://mechwarrior.ru/index.php4?dir=1051201321499510848', '20261217220441', 'Russian Death Legion HQ - Simulators', 'Simulators section index: Vengeance League archive, MechWarrior 3, MechWarrior 4 and game FAQ.', 'live'),
    ('mechwarrior_ru', 'mechwarrior_ru_tabletop_20261217.html', 'http://mechwarrior.ru/index.php4?dir=10512049802076152326', '20261217220441', 'Russian Death Legion HQ - Tabletop BattleTech', 'Tabletop BattleTech section index: RDL BattleTech, selective chronology, RDL RPG and force structure.', 'live'),
    ('mechwarrior_ru', 'mechwarrior_ru_tcg_20261217.html', 'http://mechwarrior.ru/index.php4?dir=1051205919946573575', '20261217220442', 'Russian Death Legion HQ - BattleTech CCG', 'BattleTech trading card game section index: introduction, overview and deck articles.', 'live'),
    ('falconhussars', 'falconhussars_hussars_cluster_20261217.html', 'https://falconhussars.narod.ru/Welcome/Hussars/1/Cluster.htm', '20261217220445', '1st Falcon Hussars - Equipment List', 'Equipment list of the 1st Falcon Hussars cluster.', 'live'),
    ('falconhussars', 'falconhussars_hussars_crew_20261217.html', 'https://falconhussars.narod.ru/Welcome/Hussars/1/Crew.htm', '20261217220445', '1st Falcon Hussars - Crew', 'Roster of the fan unit 1st Falcon Hussars.', 'live'),
    ('falconhussars', 'falconhussars_infantry_clan_20261217.html', 'https://falconhussars.narod.ru/Welcome/Infantry/Clan/Clan_Infantry.htm', '20261217220452', 'Clan Infantry', 'Clan infantry data page.', 'live'),
    ('falconhussars', 'falconhussars_infantry_is_20261217.html', 'https://falconhussars.narod.ru/Welcome/Infantry/Sphere/Sphere_Infantry.htm', '20261217220451', 'Inner Sphere Infantry', 'Inner Sphere infantry data page.', 'live'),
    ('falconhussars', 'falconhussars_intro_20261217.html', 'https://falconhussars.narod.ru/Welcome/Right.htm', '20261217220443', 'Clan Jade Falcon - Site Updates', 'Welcome text with site updates from 2002-2003: TRO 3025 revised data, Jade Falcon Touman and personalities.', 'live'),
    ('falconhussars', 'falconhussars_jf_data_20261217.html', 'https://falconhussars.narod.ru/Welcome/Jade_Falcon/JF_Data/JF_Data.htm', '20261217220444', 'Clan Jade Falcon - Falcon Overview', 'Clan Jade Falcon overview and reference data.', 'live'),
    ('falconhussars', 'falconhussars_jf_history_20261217.html', 'https://falconhussars.narod.ru/Welcome/Jade_Falcon/History/History.htm', '20261217220444', 'Clan Jade Falcon - History of the Falcon', 'History of Clan Jade Falcon article.', 'live'),
    ('falconhussars', 'falconhussars_jf_humans_20261217.html', 'https://falconhussars.narod.ru/Welcome/Jade_Falcon/Humans/Humans.htm', '20261217220444', 'Clan Jade Falcon - Personalities', 'Famous Clan Jade Falcon personalities and characters.', 'live'),
    ('falconhussars', 'falconhussars_jf_touman_20261217.html', 'https://falconhussars.narod.ru/Welcome/Jade_Falcon/Touman/Touman.htm', '20261217220444', 'Clan Jade Falcon - Touman', 'Clan Jade Falcon Touman (military organization) page.', 'live'),
    ('falconhussars', 'falconhussars_main_20261217.html', 'https://falconhussars.narod.ru/', '20261217220443', 'Clan Jade Falcon - 1st Falcon Hussars', 'Main page of the Russian Clan Jade Falcon / 1st Falcon Hussars site by MechWarrior Vlad; site last updated 2003.', 'live'),
    ('falconhussars', 'falconhussars_mech_is_20261217.html', 'https://falconhussars.narod.ru/Welcome/Mech/Inner_Sphere/MechIS.htm', '20261217220454', 'Inner Sphere BattleMechs', 'Inner Sphere BattleMech data page.', 'live'),
    ('falconhussars', 'falconhussars_naval_is_20261217.html', 'https://falconhussars.narod.ru/Welcome/Naval/Inner_Sphere/Inner_Sphere_Naval.htm', '20261217220455', 'Inner Sphere Naval Forces', 'Inner Sphere naval (DropShip, JumpShip and WarShip) data page.', 'live'),
    ('falconhussars', 'falconhussars_vehicle_is_20261217.html', 'https://falconhussars.narod.ru/Welcome/Vehicle/Inner_Sphere/IS_Veh.htm', '20261217220453', 'Inner Sphere Vehicles', 'Inner Sphere combat vehicle data page.', 'live'),
    ('falconhussars', 'falconhussars_weapon_ac_20261217.html', 'https://falconhussars.narod.ru/Welcome/Ammunitions/Ballistic/AC.htm', '20261217220449', 'Autocannon Weapon Data', 'Autocannon weapon data page.', 'live'),
    ('falconhussars', 'falconhussars_weapon_gauss_20261217.html', 'https://falconhussars.narod.ru/Welcome/Ammunitions/Ballistic/Gauss.htm', '20261217220450', 'Gauss Rifle Weapon Data', 'Gauss rifle weapon data page.', 'live'),
    ('falconhussars', 'falconhussars_weapon_lasers_20261217.html', 'https://falconhussars.narod.ru/Welcome/Ammunitions/Beam/Lasers.htm', '20261217220448', 'Laser Weapon Data', 'Laser weapon data page.', 'live'),
    ('falconhussars', 'falconhussars_weapon_lrm_20261217.html', 'https://falconhussars.narod.ru/Welcome/Ammunitions/Missile/LRM.htm', '20261217220449', 'LRM Weapon Data', 'Long Range Missile weapon data page.', 'live'),
    ('falconhussars', 'falconhussars_weapon_ppc_20261217.html', 'https://falconhussars.narod.ru/Welcome/Ammunitions/Beam/PPC.htm', '20261217220447', 'PPC Weapon Data', 'Particle Projector Cannon weapon data page.', 'live'),
    ('falconhussars', 'falconhussars_weapons_clan_20261217.html', 'https://falconhussars.narod.ru/Welcome/Ammunitions/Table/C_Weapons.htm', '20261217220446', 'Clan Weapons Table', 'Clan weapons reference table from Technical Readouts.', 'live'),
    ('falconhussars', 'falconhussars_weapons_is_20261217.html', 'https://falconhussars.narod.ru/Welcome/Ammunitions/Table/IS_Weapons.htm', '20261217220446', 'Inner Sphere Weapons Table', 'Inner Sphere weapons reference table from Technical Readouts.', 'live'),
    ('falconhussars', 'falconhussars_welcome_20261217.html', 'https://falconhussars.narod.ru/Welcome/Welcome.htm', '20261217220443', 'Clan Jade Falcon and BattleTech Tech Support', 'Frame page for the Welcome section.', 'live'),
    ('solaris7net', 'solaris7net_forum_dudas_20261217.html', 'http://www.solaris7.net/forosv2/foro.asp?IDF=5', '20261217220459', 'Foro de Dudas de Solaris 7', 'Questions forum thread list for the Solaris 7 play-by-mail league.', 'live'),
    ('solaris7net', 'solaris7net_forum_general_20261217.html', 'http://www.solaris7.net/forosv2/foro.asp?IDF=2', '20261217220458', 'Foro General de Solaris 7', 'General forum thread list with BattleTech events and league posts from 2012-2014.', 'live'),
    ('solaris7net', 'solaris7net_forum_index_20261217.html', 'http://www.solaris7.net/forosv2/index.asp', '20261217220457', 'Foros de Solaris 7 - Index', 'Forum index for the Solaris 7 play-by-mail league.', 'live'),
    ('solaris7net', 'solaris7net_main_20261217.html', 'http://www.solaris7.net/', '20261217220456', 'Solaris 7: Juego de BattleTech por e-mail', 'Main page of the Spanish play-by-mail Solaris 7 league; last real forum activity 2014.', 'live'),
    ('solaris7net', 'solaris7net_thread_madrid_20261217.html', 'http://www.solaris7.net/forosv2/msg_show.asp?IDF=2&IDM=8631', '20261217220500', 'Evento de BattleTech en Madrid: Sabado 25/01/14 Club Dragon', 'Last general forum thread: BattleTech event in Madrid, 25 January 2014, posted by Daniel Boom.', 'live'),
    ('anet_spheretech', 'anet_aerospace_20071203.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/aerospace.html', '20071203102645', 'Inner Sphere TRO - AeroSpace', 'AeroSpace fighter listing and data page.', 'wayback'),
    ('anet_spheretech', 'anet_battlearmor_20080115.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/battlearmor.html', '20080115231223', 'Inner Sphere TRO - Battle Armor', 'Battle armor listing and data page.', 'wayback'),
    ('anet_spheretech', 'anet_bm_2750_20050105.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/bm-2750.html', '20050105014722', 'Inner Sphere TRO - BattleMechs 2750', 'BattleMech listing for TRO 2750.', 'wayback'),
    ('anet_spheretech', 'anet_bm_3025_20050921.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/bm-3025.html', '20050921152555', 'Inner Sphere TRO - BattleMechs 3025', 'BattleMech listing for TRO 3025.', 'wayback'),
    ('anet_spheretech', 'anet_bm_3050_20050419.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/bm-3050.html', '20050419034026', 'Inner Sphere TRO - BattleMechs 3050', 'BattleMech listing for TRO 3050.', 'wayback'),
    ('anet_spheretech', 'anet_bm_3055_20060815.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/bm-3055.html', '20060815003339', 'Inner Sphere TRO - BattleMechs 3055', 'BattleMech listing for TRO 3055.', 'wayback'),
    ('anet_spheretech', 'anet_bm_3058_20050913.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/bm-3058.html', '20050913194942', 'Inner Sphere TRO - BattleMechs 3058', 'BattleMech listing for TRO 3058.', 'wayback'),
    ('anet_spheretech', 'anet_bm_3060_20071202.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/bm-3060.html', '20071202120724', 'Inner Sphere TRO - BattleMechs 3060', 'BattleMech listing for TRO 3060.', 'wayback'),
    ('anet_spheretech', 'anet_bm_atlas_20071202.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/mechs/3025/bm-atlas.html', '20071202120820', 'Inner Sphere TRO - Atlas', 'Sample BattleMech entry: AS7-D Atlas.', 'wayback'),
    ('anet_spheretech', 'anet_dropship_20050315.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/dropship.html', '20050315030203', 'Inner Sphere TRO - DropShips', 'DropShip listing and data page.', 'wayback'),
    ('anet_spheretech', 'anet_ds_lung_wang_20060513.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/dropships/ds-lung_wang.html', '20060513064641', 'Inner Sphere TRO - Lung Wang DropShip', 'Sample DropShip entry: Lung Wang.', 'wayback'),
    ('anet_spheretech', 'anet_index_20060517.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/index.html', '20060517021653', 'Inner Sphere TRO', 'Index of the fan Inner Sphere Equipment Technical Readout.', 'wayback'),
    ('anet_spheretech', 'anet_js_invader_20080226.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/jumpships/js-invdr.html', '20080226100656', 'Inner Sphere TRO - Invader JumpShip', 'Sample JumpShip entry: Invader.', 'wayback'),
    ('anet_spheretech', 'anet_jumpship_20060517.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/jumpship.html', '20060517021638', 'Inner Sphere TRO - JumpShips', 'JumpShip listing and data page.', 'wayback'),
    ('anet_spheretech', 'anet_lam_phawk_20140310.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/aerospace/lam-phawk.html', '20140310123115', 'Inner Sphere TRO - Phoenix Hawk LAM', 'Land-Air Mech (LAM) entry for the Phoenix Hawk.', 'wayback'),
    ('anet_spheretech', 'anet_mech_20050105.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/mech.html', '20050105014235', 'Inner Sphere TRO - BattleMechs', 'BattleMech index by Technical Readout year.', 'wayback'),
    ('anet_spheretech', 'anet_vehicles_20060505.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/vehicles.html', '20060505065359', 'Inner Sphere TRO - Vehicles', 'Combat vehicle listing and data page.', 'wayback'),
    ('anet_spheretech', 'anet_warship_20060517.html', 'http://users.anet.com/~cplkagan/equipment/spheretech/warship.html', '20060517021707', 'Inner Sphere TRO - WarShips', 'WarShip listing and data page.', 'wayback'),
    ('retrotech', 'retrotech_bluebook_showall_19991008.html', 'http://www.healey.com.au/~rocky/retro/bluebook/showall.html', '19991008035655', 'RetroTech - Blue Book (all entries)', 'Blue Book entries page.', 'wayback'),
    ('retrotech', 'retrotech_cip_index_19990504.html', 'http://www.healey.com.au/~rocky/retro/cip/index.html', '19990504155147', 'RetroTech - CIP', 'CIP section index.', 'wayback'),
    ('retrotech', 'retrotech_history_19990427.html', 'http://www.healey.com.au/~rocky/retro/history.html', '19990427131120', 'RetroTech - History', 'RetroTech history page.', 'wayback'),
    ('retrotech', 'retrotech_listings_19990504.html', 'http://www.healey.com.au/~rocky/retro/listings/index.html', '19990504235245', 'RetroTech - Listings', 'Listings section index.', 'wayback'),
    ('retrotech', 'retrotech_lost_19990429.html', 'http://www.healey.com.au/~rocky/retro/lost/index.html', '19990429015137', 'RetroTech - Lost', 'Lost section index.', 'wayback'),
    ('retrotech', 'retrotech_main_19990223.html', 'http://www.healey.com.au/~rocky/retro/', '19990223183859', 'RetroTech: BattleTech In The Pre-Clan Era', 'Main page for the RetroTech pre-Clan BattleTech archive.', 'wayback'),
    ('retrotech', 'retrotech_misc_19990505.html', 'http://www.healey.com.au/~rocky/retro/misc/index.html', '19990505002755', 'RetroTech - Misc', 'Miscellaneous section index.', 'wayback'),
    ('battletech3025', 'b3025_cbt_20001005.html', 'http://www.battletech3025.com/content/cbt.html', '20001005202954', 'MultiPlayer BattleTech 3025 - Classic BattleTech', 'About Classic BattleTech and the online game.', 'wayback'),
    ('battletech3025', 'b3025_community_20001030.html', 'http://www.battletech3025.com/content/community.html', '20001030222534', 'MultiPlayer BattleTech 3025 - Community', 'Community page.', 'wayback'),
    ('battletech3025', 'b3025_data_20001030.html', 'http://www.battletech3025.com/content/data.html', '20001030224450', 'MultiPlayer BattleTech 3025 - Data', 'Game data page.', 'wayback'),
    ('battletech3025', 'b3025_davion_ranks_20001030.html', 'http://www.battletech3025.com/content/davranks.html', '20001030133208', 'MultiPlayer BattleTech 3025 - Davion Ranks', 'House Davion rank structure.', 'wayback'),
    ('battletech3025', 'b3025_faq_20001005.html', 'http://www.battletech3025.com/content/faq.html', '20001005230031', 'MultiPlayer BattleTech 3025 - FAQ', 'Frequently asked questions about MultiPlayer BattleTech 3025.', 'wayback'),
    ('battletech3025', 'b3025_features_20001005.html', 'http://www.battletech3025.com/content/features.html', '20001005225940', 'MultiPlayer BattleTech 3025 - Features', 'Features of the persistent online BattleTech 3025 game.', 'wayback'),
    ('battletech3025', 'b3025_history_20001030.html', 'http://www.battletech3025.com/content/history.html', '20001030142956', 'MultiPlayer BattleTech 3025 - Inner Sphere History', 'Inner Sphere history page from the game site.', 'wayback'),
    ('battletech3025', 'b3025_kurita_ranks_20001030.html', 'http://www.battletech3025.com/content/kuritaranks.html', '20001030145433', 'MultiPlayer BattleTech 3025 - Kurita Ranks', 'House Kurita rank structure.', 'wayback'),
    ('battletech3025', 'b3025_links_20001031.html', 'http://www.battletech3025.com/content/links.html', '20001031000039', 'MultiPlayer BattleTech 3025 - Links', 'Links page.', 'wayback'),
    ('battletech3025', 'b3025_noflash_20001007.html', 'http://www.battletech3025.com/noflash.html', '20001007160358', 'MultiPlayer BattleTech 3025 - NoFlash', 'No-Flash entry page for the MultiPlayer BattleTech 3025 pre-launch site.', 'wayback'),
    ('battletech3025', 'b3025_timeline_20001030.html', 'http://www.battletech3025.com/content/timeline.html', '20001030171813', 'MultiPlayer BattleTech 3025 - Timeline', 'BattleTech timeline page.', 'wayback'),
    ('mechwarrior_universe', 'mwu_affairs_20021012.html', 'http://www.mechwarrior-universe.com/affairs/default.asp', '20021012163333', 'MechWarrior Universe - Affairs', 'Affairs section index.', 'wayback'),
    ('mechwarrior_universe', 'mwu_battlemech_20021209.html', 'http://www.mechwarrior-universe.com/history/battlemech.asp', '20021209191304', 'MechWarrior Universe - BattleMechs', 'BattleMech technology and history page.', 'wayback'),
    ('mechwarrior_universe', 'mwu_dev_team_20021002.html', 'http://www.mechwarrior-universe.com/affairs/dev_team.asp', '20021002020447', 'MechWarrior Universe - Development Team', 'Development team page.', 'wayback'),
    ('mechwarrior_universe', 'mwu_history_20020808.html', 'http://www.mechwarrior-universe.com/history/history.asp', '20020808220940', 'MechWarrior Universe - History Overview', 'BattleTech universe history overview.', 'wayback'),
    ('mechwarrior_universe', 'mwu_history_default_20021209.html', 'http://www.mechwarrior-universe.com/history/default.asp', '20021209191938', 'MechWarrior Universe - History', 'History section index.', 'wayback'),
    ('mechwarrior_universe', 'mwu_home_20010201.html', 'http://www.mechwarrior-universe.com/', '20010201061500', 'MechWarrior.Com HomePage - ComStar Battlefield Data for MechWarriors', "Home page of Microsoft's MechWarrior universe site, ComStar Battlefield Data for 3063.", 'wayback'),
    ('mechwarrior_universe', 'mwu_houses_20021209.html', 'http://www.mechwarrior-universe.com/history/houses.asp', '20021209191313', 'MechWarrior Universe - Houses', 'Great Houses of the Inner Sphere.', 'wayback'),
    ('mechwarrior_universe', 'mwu_technology_20021016.html', 'http://www.mechwarrior-universe.com/history/technology.asp', '20021016082502', 'MechWarrior Universe - Technology', 'Inner Sphere technology page.', 'wayback'),
    ('mechwarrior_universe', 'mwu_warriors_20021016.html', 'http://www.mechwarrior-universe.com/history/warriors.asp', '20021016084145', 'MechWarrior Universe - Warriors', 'Famous MechWarriors page.', 'wayback'),
    ('mechwarrior_universe', 'mwu_worlds_20021002.html', 'http://www.mechwarrior-universe.com/history/worlds.asp', '20021002205646', 'MechWarrior Universe - Worlds', 'Inner Sphere worlds page.', 'wayback'),
    ('klargia_battletech', 'klargia_char_bick_20071009.html', 'http://www.klargia.com/~pds/games/btech/characters/bick.html', '20071009150854', 'The Battletech Memorial - Bick', 'Character page from The Battletech Memorial.', 'wayback'),
    ('klargia_battletech', 'klargia_char_cyril_20050425.html', 'http://www.klargia.com/~pds/games/btech/characters/cyril.html', '20050425045304', 'The Battletech Memorial - Cyril', 'Character page from The Battletech Memorial.', 'wayback'),
    ('klargia_battletech', 'klargia_char_jameson_20050425.html', 'http://www.klargia.com/~pds/games/btech/characters/jameson.html', '20050425045332', 'The Battletech Memorial - J. Elliot Jameson', "Character page for Colonel J. Elliot Jameson of Wolf's Dragoons Zeta Battalion.", 'wayback'),
    ('klargia_battletech', 'klargia_char_kelswa_20031110.html', 'http://www.klargia.com/~pds/games/btech/characters/kelswa.html', '20031110105039', 'The Battletech Memorial - Kelswa', 'Character page from The Battletech Memorial.', 'wayback'),
    ('klargia_battletech', 'klargia_char_yorinaga_20050425.html', 'http://www.klargia.com/~pds/games/btech/characters/yorinaga.html', '20050425044658', 'The Battletech Memorial - Yorinaga', 'Character page for Yorinaga Kurita.', 'wayback'),
    ('klargia_battletech', 'klargia_clanminis_20071009.html', 'http://www.klargia.com/~pds/games/btech/clanminis.html', '20071009150253', 'The Battletech Memorial - Clan miniatures', 'Clan miniature gallery page.', 'wayback'),
    ('klargia_battletech', 'klargia_custom_thunderstorm_20050825.html', 'http://www.klargia.com/~pds/games/btech/custom_minis/thunderstorm.html', '20050825024752', 'The Battletech Memorial - Thunderstorm custom miniature', 'Custom miniature page: Thunderstorm.', 'wayback'),
    ('klargia_battletech', 'klargia_isminis_20050506.html', 'http://www.klargia.com/~pds/games/btech/isminis.html', '20050506041455', 'The Battletech Memorial - Inner Sphere miniatures', 'Inner Sphere miniature gallery page.', 'wayback'),
    ('klargia_battletech', 'klargia_links_20050425.html', 'http://www.klargia.com/~pds/games/btech/links.html', '20050425021727', 'Battletech Links', 'Battletech links page.', 'wayback'),
    ('klargia_battletech', 'klargia_main_20050425.html', 'http://www.klargia.com/~pds/games/btech.html', '20050425021504', 'The Battletech Memorial', 'Main page of the old Klargia host of The Battletech Memorial.', 'wayback'),
    ('jadefalcons', 'jadefalcons_academy_20050824.html', 'http://www.jadefalcons.com/academy.asp', '20050824131514', 'Clan Jade Falcon - Academy', 'Academy page of the fan Clan Jade Falcon site.', 'wayback'),
    ('jadefalcons', 'jadefalcons_apply_20040211.html', 'http://www.jadefalcons.com/applicationpopup.asp', '20040211022525', 'Clan Jade Falcon - Application', 'Recruitment application form.', 'wayback'),
    ('jadefalcons', 'jadefalcons_clanart_20040211.html', 'http://www.jadefalcons.com/clanart1.htm', '20040211022741', 'Clan Jade Falcon - Clan Art', 'Clan art page of the fan Clan Jade Falcon site.', 'wayback'),
    ('jadefalcons', 'jadefalcons_enclave_20050825.html', 'http://www.jadefalcons.com/enclave/', '20050825071801', 'Clan Jade Falcon - Enclave', 'Enclave section of the fan Clan Jade Falcon site.', 'wayback'),
    ('jadefalcons', 'jadefalcons_main_20040402.html', 'http://www.jadefalcons.com/default.htm', '20040402071340', 'Clan Jade Falcon', 'Main page of the fan Clan Jade Falcon recruiting site; site says JadeFalcon is now recruiting.', 'wayback'),
    ('jadefalcons', 'jadefalcons_touman_20050825.html', 'http://www.jadefalcons.com/touman.asp', '20050825162329', 'Clan Jade Falcon - Touman', 'Touman page of the fan Clan Jade Falcon site.', 'wayback'),
    ('kerensky_btech', 'kerensky_archive_main_20060813.html', 'http://www.kerensky.tierranet.com/btech/btech.shtml', '20060813083641', "Patrick's Battletech Archive", "Frame page of Patrick's Battletech Archive with the 1997-2006 navigation and Battle ROM, history and reference sections.", 'wayback'),
    ('kerensky_btech', 'kerensky_battleroms_1_19981202.html', 'http://kerensky.tierranet.com/btech/battleroms/battleroms.html', '19981202160432', "Patrick's Battletech Archive - Battle ROMs Page 1", 'Battle ROM video clips page 1: Mercenary Battle, Battle of Tukayyid, Clan Battle, DropShip takeoff.', 'wayback'),
    ('kerensky_btech', 'kerensky_battleroms_2_19981206.html', 'http://kerensky.tierranet.com/btech/battleroms/battleroms2.html', '19981206082118', "Patrick's Battletech Archive - Battle ROMs Page 2", 'Battle ROM video clips page 2.', 'wayback'),
    ('kerensky_btech', 'kerensky_battleroms_3_19981202.html', 'http://kerensky.tierranet.com/btech/battleroms/battleroms3.html', '19981202003217', "Patrick's Battletech Archive - Battle ROMs Page 3", 'Battle ROM video clips page 3.', 'wayback'),
    ('kerensky_btech', 'kerensky_battleroms_4_19981207.html', 'http://kerensky.tierranet.com/btech/battleroms/battleroms4.html', '19981207062443', "Patrick's Battletech Archive - Battle ROMs Page 4", 'Battle ROM video clips page 4.', 'wayback'),
    ('kerensky_btech', 'kerensky_battleroms_5_19981205.html', 'http://kerensky.tierranet.com/btech/battleroms/battleroms5.html', '19981205042228', "Patrick's Battletech Archive - Battle ROMs Page 5", 'Battle ROM video clips page 5.', 'wayback'),
    ('kerensky_btech', 'kerensky_chaos_march_20060117.html', 'http://kerensky.tierranet.com/btech/chaosmarch/hstcm.html', '20060117083716', "Patrick's Battletech Archive - Chaos March History", 'Chaos March history page.', 'wayback'),
    ('kerensky_btech', 'kerensky_clans_20051023.html', 'http://kerensky.tierranet.com/btech/clans/hstclan.html', '20051023184638', "Patrick's Battletech Archive - Clans History", 'Clans history page.', 'wayback'),
    ('kerensky_btech', 'kerensky_comstar_20050312.html', 'http://kerensky.tierranet.com/btech/comstar/hstcom.html', '20050312072617', "Patrick's Battletech Archive - ComStar History", 'ComStar history page.', 'wayback'),
    ('kerensky_btech', 'kerensky_content_main_20060328.html', 'http://kerensky.tierranet.com/btech/btechmain.shtml', '20060328014119', "Patrick's Battletech Archive - Main Page", "Main content page of Patrick's Battletech Archive; visitor counter says since 2/10/97.", 'wayback'),
    ('kerensky_btech', 'kerensky_inner_sphere_20060312.html', 'http://kerensky.tierranet.com/btech/innersphere/hstis.html', '20060312164901', "Patrick's Battletech Archive - Inner Sphere History", 'Inner Sphere history page.', 'wayback'),
    ('kerensky_btech', 'kerensky_mercenaries_20060103.html', 'http://kerensky.tierranet.com/btech/mercenaries/hstmerc.html', '20060103101628', "Patrick's Battletech Archive - Mercenaries History", 'Mercenaries history page.', 'wayback'),
    ('kerensky_btech', 'kerensky_periphery_20051101.html', 'http://kerensky.tierranet.com/btech/periphery/hstper.html', '20051101022727', "Patrick's Battletech Archive - Periphery History", 'Periphery history page.', 'wayback'),
    ('kerensky_btech', 'kerensky_star_league_20060312.html', 'http://kerensky.tierranet.com/btech/starleague/hstsl.html', '20060312172254', "Patrick's Battletech Archive - Star League History", 'Star League history page.', 'wayback'),
    ('kerensky_btech', 'kerensky_successor_20060328.html', 'http://kerensky.tierranet.com/btech/successor/hstsuc.html', '20060328020740', "Patrick's Battletech Archive - Successor States History", 'Successor States history page.', 'wayback'),
    ('battletech_karelia', 'karelia_clan_origins_20161228.html', 'http://battletech.karelia.ru/history/clans/clan_origins.htm', '20161228160356', 'История BattleTech - Названия Кланов', 'Russian translation of Clan names and origins history.', 'wayback'),
    ('battletech_karelia', 'karelia_draconis_20170123.html', 'http://battletech.karelia.ru/history/draconis.htm', '20170123121127', 'История BattleTech - Синдикат Дракона', 'Russian translation of Draconis Combine history; translated by Anatoly Strukov, edited by Anthony Kain.', 'wayback'),
    ('battletech_karelia', 'karelia_gallery_20020329.html', 'http://battletech.karelia.ru/gallery.htm', '20020329111644', 'Русские BattleTech Ресурсы - Художественная галерея', 'Art gallery page of Russian BattleTech Resources and Furious Lynx Clan, with Japanese BattleTech art and mech pictures.', 'wayback'),
    ('battletech_karelia', 'karelia_games_20020916.html', 'http://battletech.karelia.ru/games.htm', '20020916021659', 'Русские BattleTech Ресурсы - Игры', 'Russian BattleTech Resources games page: tabletop, MechWarrior 1-4 and other BattleTech games.', 'wayback'),
    ('battletech_karelia', 'karelia_main_20010202.html', 'http://battletech.karelia.ru/', '20010202020400', 'Russian BattleTech Resources & Furious Lynx Clan HQ', 'Main page of the Russian BattleTech Resources and Furious Lynx Clan HQ site.', 'wayback'),
    ('jadefalcon_by', 'jadefalcon_by_coventry_20030909.html', 'http://www.jadefalcon.by.ru/koventry.html', '20030909223239', 'Moscow Clan Jade Falcon - Coventry', 'Coventry campaign page.', 'wayback'),
    ('jadefalcon_by', 'jadefalcon_by_foto_20030708.html', 'http://www.jadefalcon.by.ru/Foto.html', '20030909222648', 'Moscow Clan Jade Falcon - Photo', 'Photo page of the Moscow Clan Jade Falcon.', 'wayback'),
    ('jadefalcon_by', 'jadefalcon_by_history_20040119.html', 'http://www.jadefalcon.by.ru/histori.html', '20040119043618', 'Moscow Clan Jade Falcon - History', 'History page of the Moscow Clan Jade Falcon.', 'wayback'),
    ('jadefalcon_by', 'jadefalcon_by_main_20110720.html', 'http://www.jadefalcon.by.ru/', '20110720060105', 'Home Page JF - Moscow Clan Jade Falcon', 'Main page of the Moscow Clan Jade Falcon of the Russian BattleTech League; designed by Krok Jade Falcon.', 'wayback'),
    ('jadefalcon_by', 'jadefalcon_by_news_20030908.html', 'http://www.jadefalcon.by.ru/news1.html', '20030908164838', 'Moscow Clan Jade Falcon - News', 'News page with promotions and site updates (2002).', 'wayback'),
    ('jadefalcon_by', 'jadefalcon_by_oldnews_20040119.html', 'http://www.jadefalcon.by.ru/oldnews.html', '20040119043729', 'Moscow Clan Jade Falcon - Old News', 'Old news archive.', 'wayback'),
    ('jadefalcon_by', 'jadefalcon_by_room_20070909.html', 'http://www.jadefalcon.by.ru/jfroom.html', '20070909171400', 'Moscow Clan Jade Falcon - Room', 'Frame page of the Moscow Clan Jade Falcon site.', 'wayback'),
    ('btbooks_nm_ru', 'btbooks_books_20060521.html', 'http://www.btbooks.nm.ru/books.htm', '20060521133108', 'BattleTech Library - Books', 'BattleTech books listing.', 'wayback'),
    ('btbooks_nm_ru', 'btbooks_engsourcebooks_20060616.html', 'http://www.btbooks.nm.ru/engsourcebooks.htm', '20060616110014', 'BattleTech Library - English Sourcebooks', 'English sourcebooks listing.', 'wayback'),
    ('btbooks_nm_ru', 'btbooks_fanfiction_20060302.html', 'http://www.btbooks.nm.ru/fanfiction.htm', '20060302061020', 'BattleTech Library - Fan Fiction', 'Fan fiction listing.', 'wayback'),
    ('btbooks_nm_ru', 'btbooks_fansper_20060521.html', 'http://www.btbooks.nm.ru/fansper.htm', '20060521133145', 'BattleTech Library - Fan Sourcebooks', 'Fan sourcebooks page.', 'wayback'),
    ('btbooks_nm_ru', 'btbooks_gdl1_20060616.html', 'http://www.btbooks.nm.ru/gdl1.htm', '20060616105834', 'BattleTech Library - Gray Death Legion', 'Gray Death Legion page.', 'wayback'),
    ('btbooks_nm_ru', 'btbooks_main_20060616.html', 'http://www.btbooks.nm.ru/index.htm', '20060616105734', 'BattleTech Library Portal', 'Main page of the Russian BattleTech book library portal.', 'wayback'),
    ('nnet_btech', 'nnet_btech_article_20011014.html', 'http://www.nnet.org/~alf/BTech/btarticl.htm', '20011014060250', 'BattleTech for Beginners', 'Article "BattleTech for Beginners" / 15 years of success.', 'wayback'),
    ('nnet_btech', 'nnet_btech_links_20011014.html', 'http://www.nnet.org/~alf/BTech/btlinks.htm', '20011014062635', "Pirx's Battletech Links", "Pirx's links page for BattleTech sites.", 'wayback'),
    ('nnet_btech', 'nnet_btech_main_20010305.html', 'http://www.nnet.org/~alf/BTech/btech.htm', '20010305120006', "Pirx's Battletech Page", "Main page of Pirx's Russian Battletech page: introduction to the BattleTech universe and game.", 'wayback'),
    ('whitehole_bme', 'whitehole_footer_20000615.html', 'http://www.whitehole.demon.co.uk/bme/footer.htm', '20000615053031', 'BME Footer', 'Footer page of the BME site.', 'wayback'),
    ('whitehole_bme', 'whitehole_index_19991008.html', 'http://www.whitehole.demon.co.uk/bme/index.htm', '19991008024358', 'BME Homepage', 'Frame page of the BattleTech Map Editor (BME) utility site.', 'wayback'),
    ('whitehole_bme', 'whitehole_intro_20000525.html', 'http://www.whitehole.demon.co.uk/bme/intro.htm', '20000525050716', 'Introduction to BME', 'Introduction to the BattleTech Map Editor utility.', 'wayback'),
    ('whitehole_bme', 'whitehole_nav_20000603.html', 'http://www.whitehole.demon.co.uk/bme/nav.htm', '20000603011457', 'BME Banner', 'Navigation menu of the BME site.', 'wayback'),
]

FAN_CONTENT = [
    # site, content type, title, creator / attribution, page filename, notes
    ('cbt_italia', 'Fan scenario', 'Raid!', 'Democritus e Lorenz', 'cbt_italia_raid_20261217.pdf',
     '3-page Italian pre-built scenario; hosted by Classic BattleTech Italia; byline "by Democritus e Lorenz"; PDF metadata author Lorenzo.'),
    ('cbt_italia', 'Fan story', 'Blade Runners 1: 1. Vita da mercenari',
     'Lorenzo (PDF metadata); hosted by Classic BattleTech Italia (Lorenzo Nannetti)', 'cbt_italia_blade_runners_1_20261217.pdf',
     '21-page Italian fan story about the fan mercenary unit Blade Runners and its members; PDF metadata author Lorenzo; no byline in the text.'),
    ('cbt_italia', 'Fan convention scenario / battle report', 'Report MiniMod 22-23 April 2006',
     'Lorenzo Nannetti (Lorenz)', 'cbt_italia_report_20261216.html',
     'Fan-run event report of a custom 4-faction Outreach scenario with custom objectives and pilots; author meta Lorenzo Nannetti.'),

    ('fnoor_bos', 'Fan sourcebook hub', 'Battletech Online Sourcebook', 'Fnoor', 'fnoor_bos_main_20071218.html',
     'Dead fan sourcebook main page; author meta Fnoor.'),
    ('fnoor_bos', 'Fan sourcebook index', 'Battletech Online Sourcebook - Technical Readouts', 'Fnoor',
     'fnoor_bostr_20071214.html', 'Fan-compiled TRO index; links to individual BOS/*.txt stat files, not saved in this pass.'),
    ('fnoor_bos', 'Fan sourcebook index', 'Battletech Online Sourcebook - Field Manuals', 'Fnoor; contributor JHarek',
     'fnoor_bosfm_20080302.html', 'Fan field manual entries; credits JHarek for typed variant data.'),
    ('fnoor_bos', 'Fan sourcebook index', 'Battletech Online Sourcebook - Source Books',
     'Fnoor; contributors Botwarrior and Lethe', 'fnoor_bossb_20071221.html',
     "Fan sourcebook entries including Cranston Snord's Irregulars hybrid Rifleman; credits Botwarrior and Lethe."),
    ('fnoor_bos', 'Fan custom designs index', 'Battletech Online Sourcebook - Custom Mechs',
     'Fnoor; contributors Bob Ooton, Tempest, Jason Bowen, Wariormek, Peter La Casse, JDzienisze, Jeyar123 and others',
     'fnoor_bosc_20050329.html', 'Index of fan-created Mechs and vehicles with creator credits; individual BOS/*.txt stat files not saved in this pass.'),
    ('fnoor_bos', 'Fan sourcebook hub', 'Mech Hanger', 'Fnoor', 'fnoor_mechhang_20060614.html',
     'Sourcebook hub; says Scenarios (soon to be up), so no scenario pages were published.'),
    ('fnoor_bos', 'Fan sourcebook data', 'Clan Mechs', 'Fnoor', 'fnoor_clanmech_20071116.html',
     'Compiled Clan BattleMech listing by name, Clan and tonnage.'),
    ('fnoor_bos', 'Fan sourcebook data', 'Warships of the Inner Sphere', 'Fnoor', 'fnoor_ships_20060501.html',
     'Compiled Inner Sphere warship list and placements.'),
    ('fnoor_bos', 'Fan sourcebook data', 'Warships of the Clans', 'Fnoor', 'fnoor_shipscc_20050508.html',
     'Compiled Clan warship list and placements.'),
    ('fnoor_bos', 'Fan faction', 'Inner Sphere Coast Guard',
     'Fnoor; idea credited to Samuel Fang and data to John Hall', 'fnoor_dships_20050310.html',
     'Fan-made Inner Sphere Coast Guard faction concept from a rec.games.mecha discussion; linked ship-stat file mule-q.txt not saved in this pass.'),
    ('fnoor_bos', 'Attribution notice', 'Legal Stuff', 'Fnoor', 'fnoor_legal_20050310.html',
     'Copyright and attribution notice: (C) 1997, 1998 by Fnoor; FASA copyright terms for BattleTech material.'),

    ('snordirregulars', 'Fan scenario', 'Escenario: El Lamento del Oso', 'Pompeyo',
     'snord_escenario_lamento_oso_20231121.html', 'Spanish fan scenario on the Irregulares de Cranston Snord blog.'),
    ('snordirregulars', 'Fan campaign scenario / battle report', 'OPERACIÓN MERLIN III', 'Pompeyo',
     'snord_operacion_merlin_iii_20231123.html', 'Operation Merlin campaign part III.'),
    ('snordirregulars', 'Fan campaign scenario / battle report', 'OPERACIÓN MERLIN II', 'Pompeyo',
     'snord_operacion_merlin_ii_20231123.html', 'Operation Merlin campaign part II.'),
    ('snordirregulars', 'Fan campaign scenario / battle report', 'OPERACIÓN MERLIN', 'Pompeyo',
     'snord_operacion_merlin_20231123.html', 'Operation Merlin campaign part I.'),
    ('snordirregulars', 'Fan scenario', 'A Few Crystals More...', 'Pompeyo',
     'snord_a_few_crystals_more_20231123.html', 'Fan scenario based on the scenario of the same name.'),
    ('snordirregulars', 'Fan campaign scenario / battle report', 'JIHAD parte VIII: STONE ON STONE', 'Pompeyo',
     'snord_jihad_viii_stone_on_stone_20231124.html', 'Jihad campaign part VIII.'),
    ('snordirregulars', 'Fan campaign scenario / battle report', 'JIHAD VII: TRUTH & DARK SHADOWS', 'Pompeyo',
     'snord_jihad_vii_truth_dark_shadows_20231124.html', 'Jihad campaign part VII.'),
    ('snordirregulars', 'Fan scenario / battle report', 'OPERACIÓN: RATA', 'Pompeyo',
     'snord_operacion_rata_20231124.html', 'Spanish fan scenario and battle report.'),
    ('snordirregulars', 'Fan campaign scenario / battle report', 'JIHAD VI: THE FIRST STONE OF OUR CHURCH', 'Pompeyo',
     'snord_jihad_vi_first_stone_20231123.html', 'Jihad campaign part VI.'),
    ('snordirregulars', 'Fan campaign scenario / battle report', 'BATALLA FINAL DE COILS AROUND THE NEST', 'Pompeyo',
     'snord_batalla_final_coils_20231123.html', 'Final battle report for the Coils Around the Nest campaign.'),
    ('snordirregulars', 'Fan campaign scenario / battle report', 'Coils Around the Nest 1 y 2', 'Pompeyo',
     'snord_coils_around_nest_1_2_20231123.html', 'First two parts of the Coils Around the Nest campaign.'),
    ('snordirregulars', 'Fan battle report', 'COMBATE DESIGUAL', 'Pompeyo',
     'snord_combate_desigual_20231123.html', 'Battle report testing capital ship rules.'),
    ('snordirregulars', 'Fan campaign fiction / news', 'ESTALLA LA GUERRA EN EL CONCORDATO', 'Pompeyo',
     'snord_estalla_guerra_concordato_20231123.html', 'Campaign fiction/news post.'),
    ('snordirregulars', 'Fan campaign fiction / news', 'INCIDENTE ZEUS EN SUMMER', 'Pompeyo',
     'snord_incidente_zeus_summer_20231123.html', 'Campaign fiction/news post.'),
    ('snordirregulars', 'Fan faction / unit overview', 'LOS IRREGULARES DE CRANSTON SNORD', 'Pompeyo',
     'snord_irregulares_cranston_snord_20231123.html', 'Overview of the fan unit Irregulares de Cranston Snord.'),

    ('rasalhague_libre', 'Fan campaign fiction', 'El Puño de Acero', 'Crazy Horse',
     'rasal_el_puno_de_acero_20250120.html', 'Rasalhague Libre! Spanish fan campaign post; labeled Politiqueo.'),
    ('rasalhague_libre', 'Fan campaign fiction', 'Un poco de terapia', 'Kineas',
     'rasal_un_poco_de_terapia_20250120.html', 'Spanish fan campaign fiction; labels Planting and Thomasson.'),
    ('rasalhague_libre', 'Fan campaign fiction', 'El Dragón muerde el polvo', 'Crazy Horse',
     'rasal_el_dragon_muerde_el_polvo_20250120.html', 'Spanish fan campaign fiction; labeled Planting.'),
    ('rasalhague_libre', 'Fan campaign fiction', 'El juego en las sombras', 'Crazy Horse',
     'rasal_el_juego_en_las_sombras_20250120.html', 'Spanish fan campaign fiction; labeled Politiqueo.'),
    ('rasalhague_libre', 'Fan campaign fiction', 'Prácticas', 'InsertCoin',
     'rasal_practicas_20250120.html', 'Spanish fan campaign fiction; labels October and PJs.'),
    ('rasalhague_libre', 'Fan campaign fiction', 'Tiro al pato', 'Kineas',
     'rasal_tiro_al_pato_20250120.html', 'Spanish fan campaign fiction; labels PJs and Thomasson.'),
    ('rasalhague_libre', 'Fan campaign background / fiction', 'El Movimiento', 'Crazy Horse',
     'rasal_el_movimiento_20250120.html', 'Spanish fan campaign background/fiction; labeled Recuerdo.'),
    ('rasalhague_libre', 'Fan campaign fiction', '¿Dónde demonios estoy?', 'Crazy Horse',
     'rasal_donde_demonios_estoy_20231122.html', 'Spanish fan campaign fiction.'),
    ('rasalhague_libre', 'Fan campaign history / fiction', 'La Historia hasta ahora', 'Crazy Horse',
     'rasal_la_historia_hasta_ahora_20250120.html', 'Spanish fan campaign history/fiction.'),
    ('rasalhague_libre', 'Fan campaign fiction', 'Ecos del Pasado', 'Crazy Horse',
     'rasal_ecos_del_pasado_20231122.html', 'Spanish fan campaign fiction; labeled Recuerdo.'),

    ('explorers_column', 'Fan event scenario report', 'オフラインイベント02のシナリオ', 'ROM',
     'explorers_event02_scenario_20160523.html', 'Japanese fan blog post by ROM; uses FASA scenario 10 Bear Trap with the fan mercenary unit The Regal Death and Clan Ghost Bear 96th Battle Trinary.'),
    ('explorers_column', 'Fan event battle report', 'イベント02レポートA', 'ROM',
     'explorers_event02_report_a_20160523.html', 'Japanese fan event battle report with named factions and pilots.'),
    ('explorers_column', 'Fan event battle report', 'イベント02レポートB', 'ROM',
     'explorers_event02_report_b_20160524.html', 'Japanese fan event battle report continuation.'),

    ('battletechmercenaries', 'Fan community index (custom units, NPCs and factions)',
     'Battletech-Mercenaries front page', 'Battletech-Mercenaries community', 'btm_main_20230314.html',
     'Lists custom unit forums (The 521, Aura Wings, Aurigan Irregulars, Black Talon Phoenixes, Black Wolf Rangers, Dirty Half Dozens, Draugr League, Winter Hunters, Thundersnow Naval Reserve, 7th Armored Legion, Paper Tigers, Lothan Lancers, Shadow Lancers) and NPC threads: The 521 Pc/npc List (DNA), Aura Wings Npcs And Other C... (Arikas), Black Talon Phoenix Npc Lib... (Nobrimovir Spendlove), Paper Tigers N P C Library (Jack Jones), Lothan Lancers - Npcs (samthetrue), Gabriel (Anton Kabrinsky). Individual thread pages have no Wayback capture; live forum returns an empty index shell.'),
    ('battletechmercenaries', 'Fan community index (custom units and contracts)',
     'Battletech-Mercenaries forum index (May 2022)', 'Battletech-Mercenaries community', 'btm_index_20220509.html',
     'Older forum index showing custom unit forums, contract boards and character creation links.'),
    ('battletechmercenaries', 'Fan custom contract / scenario',
     'Supplemental Contract - CS-COZ-02-EX Comstar Clan Occupied Zone Minor Raid Extraction on Lothan',
     'Vampire (MechCouncil; forum post)', 'btm_topic251_20220912.html',
     'Fan-written contract for Draugr League and Dirty Half Dozens; Lothan planetary writeup, objectives and forces; posted by Vampire.'),
    ('battletechmercenaries', 'Fan custom contract / scenario',
     'Lc-lc-01-sd-cd Lyran Commonwealth Cadre Duty (Barcelona)', 'Kingston and forum members',
     'btm_topic54_20220509.html', 'Fan contract/scenario thread with Barcelona planetary writeup and Lyran Commonwealth cadre duty; started by Kingston.'),
    ('battletechmercenaries', 'Fan faction background / recruitment', 'The Draugr League Takes All!',
     'Cinead Trumbull (with replies from Solomon Finch and others)', 'btm_topic57_20220912.html',
     'Custom mercenary collective Draugr League faction background and recruitment thread.'),
    ('battletechmercenaries', 'Fan faction roster / unit depot', 'Draugr League unit depot',
     'Draugr League / Battletech-Mercenaries community', 'btm_forum23_20220509.html',
     'Unit depot page for the custom Draugr League; lists Draugr League Summary thread by Cinead Trumbull.'),
    ('battletechmercenaries', 'Fan custom designs board', 'Design Contest: Small Craft',
     'Battletech-Mercenaries community', 'btm_forum47_20230311.html',
     'Fan small craft design contest board with entries including Small Craft Design Contest, Noracaff Er-sg3, Longhorn Strike Craft and Telson Strike Craft.'),

    ('kerlin_chapters', 'Fan chapter / faction', 'Hamburg Husaren (MechForce Germany chapter)',
     'Hamburg Husaren chapter (kerlin.de)', 'kerlin_3028_20261217.html',
     'Fan-made MechForce Germany mercenary chapter on the 3031 timeline; formed 1999.'),
    ('kerlin_chapters', 'Fan chapter history', 'Hamburg Husaren - History', 'Hamburg Husaren chapter (kerlin.de)',
     'kerlin_3028his_20261217.html', 'Fan-written chapter history from 1699 to 3028.'),
    ('kerlin_chapters', 'Fan battle reports', 'Hamburg Husaren - Chapterfights', 'Hamburg Husaren chapter (kerlin.de)',
     'kerlin_3028fig_20261217.html', 'Chapterfight records with dates, opponents, kills, losses and salvage.'),
    ('kerlin_chapters', 'Fan pilot roster / NPC names', 'Hamburg Husaren - Bestenliste (ranking)',
     'Hamburg Husaren chapter (kerlin.de)', 'kerlin_3028ran_20261217.html',
     'Member/pilot rankings with callsigns such as Dustin "Binford" Bracker and Markus "Coki" Kerlin.'),
    ('kerlin_chapters', 'Fan story index', 'Hamburg Husaren - Geschichten (stories)',
     'Hamburg Husaren chapter members (Coki, Lars Hedke, Dustin Bracker, Norbert "MadMan" Schmetz, Roger und Robert Witte, and others)',
     'kerlin_3028stor_20261217.html', 'Index of fan stories and battle reports, with author credits.'),
    ('kerlin_chapters', 'Fan chapter / faction', 'Death Bringer (Gray Death Legion chapter, MechForce Germany)',
     'Death Bringer chapter (kerlin.de)', 'kerlin_3058_20261217.html',
     'Fan-made MechForce Germany chapter on the Inner Sphere timeline.'),
    ('kerlin_chapters', 'Fan chapter history', 'Death Bringer - History', 'Death Bringer chapter (kerlin.de)',
     'kerlin_3058his_20261217.html', 'Fan-compiled Gray Death Legion and master timeline history from 3021 to 3058.'),
    ('kerlin_chapters', 'Fan battle reports', 'Death Bringer - Chapterfights', 'Death Bringer chapter (kerlin.de)',
     'kerlin_3058fig_20261217.html', 'Chapterfight records with dates, opponents and results.'),
    ('kerlin_chapters', 'Fan pilot roster / NPC names', 'Death Bringer - Bestenliste 3058er',
     'Death Bringer chapter (kerlin.de)', 'kerlin_3058ran_20261217.html',
     'Member/pilot rankings with callsigns and battle results.'),
    ('kerlin_chapters', 'Fan story index', 'Death Bringer - Geschichten (stories)',
     'Death Bringer chapter members', 'kerlin_3058stor_20261217.html',
     'Index of fan stories and battle reports, with author credits.'),
    ('kerlin_chapters', 'Fan chapter / faction',
     'The Reivers (Clan Wolf 4th Striker Cluster chapter, MechForce Germany)',
     'The Reivers chapter (kerlin.de)', 'kerlin_clan_20261217.html',
     'Fan-made MechForce Germany Clan chapter, formerly Red Death, on the Clan timeline.'),
    ('kerlin_chapters', 'Fan chapter history', 'The Reivers - Geschichte des Red Death', 'The Reivers chapter (kerlin.de)',
     'kerlin_clanhis_20261217.html', 'Fan-written history of the 4th Striker Cluster Red Death/The Reivers with Clan Wolf timeline.'),
    ('kerlin_chapters', 'Fan battle reports', 'The Reivers - Chapterfights', 'The Reivers chapter (kerlin.de)',
     'kerlin_clanfig_20261217.html', 'Chapterfight records with dates, opponents and results.'),
    ('kerlin_chapters', 'Fan pilot roster / NPC names', 'The Reivers - Ranking', 'The Reivers chapter (kerlin.de)',
     'kerlin_clanran_20261217.html', 'Member/pilot rankings with callsigns and battle results.'),
    ('kerlin_chapters', 'Fan story index', 'The Reivers - Stories', 'The Reivers chapter members',
     'kerlin_clanstor_20261217.html', 'Index of fan stories and battle reports, with authors including Andre Füssel, Peter Kalich and Markus Kerlin.'),

    ('tarafuse', 'Fan story', 'Untitled Story #1', 'Tim Rafuse', 'tarafuse_story1_20261217.html',
     "First-person fan story featuring Norvan's Mercenaries and its pilots; page says created and maintained by Tim Rafuse."),
    ('zabutontei', 'Fan story', 'ネプチューン・アドベンチャー (Neptune Adventure)',
     '座布団亭本舗 (Zabutontei Honpo)', 'zabutontei_story_ex12_20261217.html',
     'Japanese fan short story in the Kurtz series with characters Kurtz, Rio, Dione and Hanae; site calls it secondary BattleTech fiction.'),
    ('zabutontei', 'Fan story index', '書庫 - クルツシリーズ (Kurtz series index)',
     '座布団亭本舗 (Zabutontei Honpo)', 'zabutontei_syoko_20261217.html',
     'Index of the fan-fiction Kurtz series and related BattleTech short stories; lists characters and story titles.'),
    ('reggnet_darkphoenix', 'Fan faction', 'Dark Phoenix Headquarters', 'The Neon Samurai (ReggNet)', 'reggnet_darkphoenix_main_20261217.html', 'Fan-made Dark Phoenix faction front page with links to history, roster, weapons and rules; last updated 23 October 1998.'),
    ('reggnet_darkphoenix', 'Fan faction history', 'Dark Phoenix History', 'The Neon Samurai (ReggNet)', 'reggnet_darkphoenix_history_20261217.html', 'History, allies, enemies and Clan Night Hawk origins of the fan Dark Phoenix faction.'),
    ('reggnet_darkphoenix', 'Fan unit roster', 'Dark Phoenix Line Roster', 'The Neon Samurai (ReggNet)', 'reggnet_darkphoenix_roster_20261217.html', 'Dark Phoenix unit organization and roster, including Arctic Foxes and SilverHawks.'),
    ('reggnet_darkphoenix', 'Fan equipment rules', 'Dark Phoenix New Weapons', 'The Neon Samurai (ReggNet)', 'reggnet_darkphoenix_weapons_20261217.html', 'Custom Dark Phoenix weapons and armor rules.'),
    ('reggnet_darkphoenix', 'Fan house rules', 'Dark Phoenix Rules Variations', 'The Neon Samurai (ReggNet)', 'reggnet_darkphoenix_rules_20261217.html', 'Dark Phoenix house rules and rules variations.'),
    ('battletechmemorial', 'Fan RPG site hub', 'The Battletech Memorial', 'Peter Shah', 'battletechmemorial_main_20261217.html', 'Hub for Peter Shah BattleTech RPG campaign material, house rules and miniatures gallery; last modified 2012.'),
    ('battletechmemorial', 'Fan RPG campaign guide index', 'Battletech Role Playing Campaigns', 'Peter Shah', 'battletechmemorial_campaigns_20261217.html', 'Index of BattleTech RPG campaign rules, GURPS conversion and campaign seeds.'),
    ('battletechmemorial', 'Fan house rules', 'Battletech Optional Rules', 'Peter Shah', 'battletechmemorial_hrules_20261217.html', 'House rules and optional rules for BattleTech.'),
    ('battletechmemorial', 'Fan RPG rules', 'Using RPG Conversion Characters in BattleTech', 'Peter Shah', 'battletechmemorial_running_20261217.html', 'Rules for using RPG conversion characters in BattleTech.'),
    ('battletechmemorial', 'Fan RPG character creation', 'Character Creation Using GURPS', 'Peter Shah', 'battletechmemorial_gurps_20261217.html', 'GURPS character creation for BattleTech RPG campaigns.'),
    ('battletechmemorial', 'Fan RPG combat rules', 'GURPS Combat Rules for BattleTech', 'Peter Shah', 'battletechmemorial_gurps_combat_20261217.html', 'GURPS-specific rules for using RPG characters in BattleTech.'),
    ('battletechmemorial', 'Fan mercenary campaign guide', 'Running a BattleTech Mercenary Campaign', 'Peter Shah', 'battletechmemorial_merc_20261217.html', 'Guidance for running a BattleTech mercenary campaign.'),
    ('battletechmemorial', 'Fan RPG add-ons', 'Feng Shui-Style Add-Ons for BattleTech Role Playing', 'Peter Shah', 'battletechmemorial_schticks_20261217.html', 'Feng Shui-style schticks and add-ons for BattleTech RPG play.'),
    ('battletechmemorial', 'Fan campaign seed', 'The 3044 Mercenary Milieu', 'Peter Shah', 'battletechmemorial_3044_20261217.html', 'Campaign seed for a 3044 mercenary campaign.'),
    ('battletechmemorial', 'Fan campaign seed', 'The First Succession War Mini-Campaign', 'Peter Shah', 'battletechmemorial_fsw_20261217.html', 'First Succession War mini-campaign seed.'),
    ('battletechmemorial', 'Fan campaign seed', 'The Third Succession War Mercenary Campaign', 'Peter Shah', 'battletechmemorial_tsw_20261217.html', 'Third Succession War mercenary campaign seed.'),
    ('battletechmemorial', 'Fan campaign rules', 'BattleTech Strategic Campaign Unit Construction', 'Peter Shah', 'battletechmemorial_construction_20261217.html', 'Strategic campaign unit construction rules.'),
    ('antian', 'Fan RPG site index', 'バトルテック (BattleTech)', '安田ひろし', 'antian_main_20261217.html', 'Japanese BattleTech and MechWarrior RPG index with LAM rules, replays, fiction, glossary and Dark Age pages.'),
    ('antian', 'Fan rules', 'ＬＡＭ運用ルール (LAM Operation Rules)', '安田ひろし', 'antian_lam_20261217.html', 'Land-Air Mech operation rules.'),
    ('antian', 'Fan RPG replay', 'メックウォーリアＴＲＰＧリプレイ (MechWarrior RPG Replay 1)', '安田ひろし', 'antian_replay1_20261217.html', 'MechWarrior RPG replay, 10 November 1999.'),
    ('antian', 'Fan RPG replay', 'メックウォリア９９１１１７ (MechWarrior Replay 2)', '安田ひろし', 'antian_replay2_20261217.html', 'MechWarrior RPG replay, 17 November 1999.'),
    ('antian', 'Fan RPG replay', 'mech991217 (MechWarrior Replay 3)', '安田ひろし', 'antian_replay3_20261217.html', 'MechWarrior RPG replay, 17 December 1999.'),
    ('antian', 'Fan RPG replay', 'メックウォリアＴＲＰＧリプレイ第６回（最終回） (MechWarrior RPG Replay 6, Final)', '安田ひろし', 'antian_replay6_20261217.html', 'Final part of the 1999-2000 MechWarrior RPG replay, 26 March 2000.'),
    ('antian', 'Fan RPG replay', 'メックウォリアーＴＲＰＧリプレイ５月１７日 (MechWarrior RPG Replay, 17 May)', '安田ひろし', 'antian_replay0517_20261217.html', 'MechWarrior RPG replay, 17 May 2000.'),
    ('antian', 'Fan RPG replay', 'バトルテック／メックウォリアーＴＲＰＧリプレイ現代編第２回 (Modern-Era Replay 2)', '安田ひろし', 'antian_replay0528_20261217.html', 'Modern-era BattleTech/MechWarrior RPG replay, 28 May 2000.'),
    ('antian', 'Fan story', '銀狼の笑み (Smile of the Silver Wolf)', '安田ひろし', 'antian_story_20261217.html', 'Setting story for the MechWarrior RPG replay.'),
    ('antian', 'Fan novel', '裏切り者（バトルテック／メックウォリアー小説） (The Traitor)', '安田ひろし', 'antian_novel_20261217.html', 'Fan BattleTech/MechWarrior novel.'),
    ('antian', 'Fan reference page', 'ダークエイジ (Dark Age)', '安田ひろし', 'antian_darkage_20261217.html', 'MechWarrior: Dark Age page.'),
    ('antian', 'Fan glossary', 'あ行 (Glossary, A-row)', '安田ひろし', 'antian_glossary_a_20261217.html', 'BattleTech/MechWarrior glossary, A-row.'),
    ('mercs_star_jp', 'Fan reference index', "Mercenary's Star", "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_main_20030907.html', 'Old Japanese BattleTech, MechWarrior RPG and Dark Age site index; dead Infoseek URL.'),
    ('mercs_star_jp', 'Fan site about page', "Mercenary's Star について (About Mercenary's Star)", "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_about_20031029.html', 'About page; site translates BattleTech and MechWarrior RPG material into Japanese.'),
    ('mercs_star_jp', 'Mercenary unit profile', 'エリダニ軽機隊 - Eridani Light Horse', "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_elh_20040722.html', 'Mercenary unit profile: Eridani Light Horse.'),
    ('mercs_star_jp', 'Mercenary unit profile', "ハンセン荒くれ機兵団 - Hansen's Roughriders", "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_hansen_20041225.html', "Mercenary unit profile: Hansen's Roughriders."),
    ('mercs_star_jp', 'Mercenary unit profile', 'グレイデス軍団 - Gray Death Legion', "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_graydeath_20040723.html', 'Mercenary unit profile: Gray Death Legion.'),
    ('mercs_star_jp', 'Mercenary unit profile', 'ケンタウリ第21槍機兵隊 - 21st Centauri Lancers', "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_21st_20030908.html', 'Mercenary unit profile: 21st Centauri Lancers.'),
    ('mercs_star_jp', 'Mercenary unit profile', "マッカロン装甲機兵団 - McCarron's Armored Cavalry", "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_bigmac_20031226.html', "Mercenary unit profile: McCarron's Armored Cavalry."),
    ('mercs_star_jp', 'Mercenary unit profile', "ウルフ竜機兵団 - Wolf's Dragoons", "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_wolfsdragoon_20040730.html', "Mercenary unit profile: Wolf's Dragoons."),
    ('mercs_star_jp', 'Mercenary unit profile', 'ワコー特戦隊 - Waco Rangers', "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_waco_20040728.html', 'Mercenary unit profile: Waco Rangers.'),
    ('mercs_star_jp', 'Mercenary unit profile', 'ブルー・スター・イレギュラーズ - Blue Star Irregulars', "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_bsi_20031029.html', 'Mercenary unit profile: Blue Star Irregulars.'),
    ('mercs_star_jp', 'Mercenary unit profile', '第12ヴェガ特戦隊 - 12th Vegan Rangers', "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_12thvega_20030908.html', 'Mercenary unit profile: 12th Vegan Rangers.'),
    ('mercs_star_jp', 'Mercenary unit profile', 'ブラックソーン - The Black Thorns', "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_blackthorns_20040716.html', 'Mercenary unit profile: The Black Thorns.'),
    ('mercs_star_jp', 'Mercenary unit profile', '夜行兵団 - NIGHT STALKERS', "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_nightstalkers_20041027.html', 'Mercenary unit profile: Night Stalkers.'),
    ('mercs_star_jp', 'Mercenary unit index', 'その他 傭兵部隊 (Other Mercenary Units)', "Mercenary's Star (Japanese fan site)", 'mercs_star_jp_mercs_else_20040725.html', "Other mercenary units, including Kell Hounds and Snord's Irregulars."),
    ('jadefalconclan', 'Fan Clan site', 'Clan Jade Falcon Nest', 'Clan Jade Falcon Nest', 'jadefalconclan_main_20000407.html', 'Fan Clan Jade Falcon site frameset; dead; Wayback copy.'),
    ('jadefalconclan', 'Fan Clan recruiting page', 'Clan Jade Falcon', 'Seth (design); Talon Drake (maintainer)', 'jadefalconclan_home_20030620.html', 'Fan Clan Jade Falcon recruiting home page with links to application, history, art and links.'),
    ('jadefalconclan', 'Fan Clan reference', 'Jade Falcon Bloodnames', 'Clan Jade Falcon Nest', 'jadefalconclan_bloodnames_20010308.html', 'Fan bloodname list and Clan Jade Falcon invocation.'),
    ('jadefalconclan', 'Fan unit roster', 'Cadet Roster', 'Cypher (creator); Phoenyx (maintainer)', 'jadefalconclan_cadets_20010303.html', 'Fan cadet roster with callsigns and contact addresses.'),
    ('jadefalconclan', 'Fan recruitment form', 'Application', 'Clan Jade Falcon Nest', 'jadefalconclan_apply_20020604.html', 'Recruitment application form for the fan Clan Jade Falcon unit.'),
    ('jadefalconclan', 'Fan unit roster', 'Clan Jade Falcon', 'Clan Jade Falcon Nest', 'jadefalconclan_cadet_20030321.html', 'Cadet and Falconer roster page.'),
    ('zhukov_au', 'Fan alternate universe project', 'The Zhukov AU', 'sharlin648 (Steve) and contributors', 'zhukov_main_20261217.html', 'Fan alternate-universe project overview with Clan Hells Horses, Snow Raven and Wars of Grievance sourcebooks; last post July 2023.'),
    ('zhukov_au', 'Fan blog index', 'Blog - The Zhukov AU', 'sharlin648 (Steve)', 'zhukov_blog_20261217.html', 'Blog index; latest post July 2023.'),
    ('zhukov_au', 'Fan XTRO', 'XTRO Delranes Combat Equipment 3059', 'sharlin648 (Steve); contributors Daniel Treybig, Willis Teal, Matt Plog and Nicolas Hauser', 'zhukov_xtro_3059_20261217.html', 'XTRO post with Inner Sphere equipment, FrankenMechs and custom designs; 24 July 2023.'),
    ('mechispania', 'Fan community blog', 'Mechispania en Wordpress', 'macenteno', 'mechispania_main_20091220.html', 'Spanish blog for an old MechWarrior player group; faction combat styles and community posts; dead; Wayback copy.'),
    ('battlebunker', 'Fan blog', 'BattleBunker', 'Utsu', 'battlebunker_main_20261217.html', 'Spanish BattleTech blog; last post April 2009; live copy.'),
    ('battlebunker', 'Fan campaign background', 'Campaña en Kathil 3062-3065', 'Utsu', 'battlebunker_kathil_campaign_20261217.html', 'Fan campaign background for Kathil, 3062-3065.'),
    ('battlebunker', 'Fan in-character news', '¡Noticias desde Kathil!', 'Utsu', 'battlebunker_kathil_news_20261217.html', 'In-character news fiction for the Kathil campaign.'),
    ('battlebunker', 'Fan in-character news', '¡¡¡¡EXTRA, EXTRA!!!!', 'Utsu', 'battlebunker_extra_20261217.html', 'In-character Kathil News extra for the campaign.'),
    ('magpage_company_store', 'Fan site hub', "Flynn's Home Page", 'Michael J. Flynn', 'magpage_main_19971025.html', "Michael J. Flynn's home page for The Company Store BattleTech site; dead; Wayback copy."),
    ('magpage_company_store', 'Fan reference index', 'TCS - BattleTech: History', 'Michael J. Flynn', 'magpage_history_19970722.html', 'BattleTech history and faction background index for RPG play.'),
    ('magpage_company_store', 'Fan faction background', 'TCS - BattleTech: Periphery Bandits', 'Michael J. Flynn', 'magpage_bandits_19970802.html', 'Periphery Bandit Kingdoms background.'),
    ('magpage_company_store', 'Fan faction background', 'TCS - BattleTech: Clans', 'Michael J. Flynn', 'magpage_clans_19970802.html', 'Clan background page.'),
    ('magpage_company_store', 'Fan faction background', 'TCS - BattleTech: Intro', 'Michael J. Flynn', 'magpage_intro_19970802.html', 'Introduction to BattleTech background.'),
    ('wolvesau', 'Fan site hub', "This is Paul's Playground - Armageddon Unlimited", 'Paul Emerson', 'wolvesau_root_20180122.html', "Site root of Paul Emerson's personal and Armageddon Unlimited BattleTech page."),
    ('wolvesau', 'Fan mercenary unit organization', 'Armageddon Unlimited Brigade by Lance', 'Paul Emerson', 'wolvesau_brigade_20180118.html', 'Armageddon Unlimited mercenary brigade organization and lance types.'),
    ('wolvesau', 'Fan mercenary unit organization', '1st Headquarters Battalion TO&E', 'Paul Emerson', 'wolvesau_1batt_20180118.html', '1st HQ Battalion TO&E; Star Lord-class JumpShip and Overlord-class DropShip assignments, MechWarrior roster.'),
    ('wolvesau', 'Fan mercenary unit organization', 'Intake, Assessment and Training Battalion (IAT)', 'Paul Emerson', 'wolvesau_iat_batt_20180118.html', 'IAT Battalion command structure and training companies.'),
    ('wolvesau', 'Fan mercenary unit organization', 'Reserve Battalion TO&E', 'Paul Emerson', 'wolvesau_reserves_20180118.html', 'Reserve Battalion table of organization and slots.'),
    ('wolvesau', 'Fan mercenary unit organization', 'Table of Organizations and Equipment - MechWarrior: Tactics', 'Paul Emerson', 'wolvesau_tactics_20180118.html', 'MechWarrior: Tactics and Equal Opportunity Destroyers lance/company organization.'),
    ('wolvesau', 'Fan BattleMech reference', 'BattleMech Threat Guide', 'Paul Emerson', 'wolvesau_threat_guide_20180118.html', 'Index of light, medium, heavy and assault BattleMechs in the MWO Threat Guide.'),
    ('wolvesau', 'Fan faction background', 'Armageddon Unlimited History', 'Paul Emerson', 'wolvesau_history_20180118.html', "History index for Wolf's Cavaliers, Equal Opportunity Destroyers and Armageddon Unlimited."),
    ('wolvesau', 'Fan faction timeline', 'Wolf Family Mercenary Units Historical Time-Line', 'Paul Emerson', 'wolvesau_timeline_20180118.html', 'Timeline of Wolf family mercenary units and Inner Sphere events from 2407 onward.'),
    ('wolvesau', 'Fan faction background', 'Real-World Unit History', 'Paul Emerson', 'wolvesau_real_history_20180118.html', "Paul Emerson's real-world history of the Armageddon Unlimited fan unit and BattleTech gaming."),
    ('wolvesau', 'Fan rules', 'Armageddon Unlimited Rank Structure', 'Paul Emerson', 'wolvesau_rank_20180118.html', 'Fan mercenary rank, brevet and advancement rules.'),
    ('clanhall', 'Fan Clan site hub', 'Clanhall - The Trueborn Information Center', 'Sascha Scherhak, Yorck Wolf Gleitzmann, Bermd Kraemer and Alex Boehnisch (Clanhall)', 'clanhall_main_20050515.html', 'German Clan BattleTech reference site front page with Clan news, links and database menu.'),
    ('clanhall', 'Fan reference index', 'Clanhall - BattleMech Index', 'Sascha Scherhak, Yorck Wolf Gleitzmann, Bermd Kraemer and Alex Boehnisch (Clanhall)', 'clanhall_mechs_20050315.html', 'Index of Clan frontline and second-line BattleMechs.'),
    ('clanhall', 'Fan BattleMech reference', 'Clanhall - Waldwolf / Katamaran (Timber Wolf / Mad Cat)', 'Sascha Scherhak, Yorck Wolf Gleitzmann, Bermd Kraemer and Alex Boehnisch (Clanhall)', 'clanhall_mech_timberwolf_20050224.html', 'BattleMech stat page for the 75-ton Waldwolf / Katamaran (Mad Cat).'),
    ('clanhall', 'Fan reference page', 'Clanhall - Battle Armor Index', 'Sascha Scherhak, Yorck Wolf Gleitzmann, Bermd Kraemer and Alex Boehnisch (Clanhall)', 'clanhall_battlearmor_20050925.html', 'Index of Clan battle armor: Elemental, Gnome, Salamander, Sylph, Undine.'),
    ('clanhall', 'Fan battle armor reference', 'Clanhall - Gnome Battle Armor', 'Sascha Scherhak, Yorck Wolf Gleitzmann, Bermd Kraemer and Alex Boehnisch (Clanhall)', 'clanhall_battlearmor_gnome_20050307.html', 'Battle armor stat page for the Gnome suit.'),
    ('clanhall', 'Fan reference page', 'Clanhall - Combat Vehicle Index', 'Sascha Scherhak, Yorck Wolf Gleitzmann, Bermd Kraemer and Alex Boehnisch (Clanhall)', 'clanhall_vehicles_20050316.html', 'Index of Clan combat vehicles and tanks.'),
    ('clanhall', 'Fan combat vehicle reference', 'Clanhall - Ares Medium Tank', 'Sascha Scherhak, Yorck Wolf Gleitzmann, Bermd Kraemer and Alex Boehnisch (Clanhall)', 'clanhall_vehicle_ares_20050316.html', 'Combat vehicle stat page for the 40-ton Ares Medium Tank.'),
    ('clanhall', 'Fan reference page', 'Clanhall - Aerospace Fighter Index', 'Sascha Scherhak, Yorck Wolf Gleitzmann, Bermd Kraemer and Alex Boehnisch (Clanhall)', 'clanhall_fighters_20050307.html', 'Index of Clan aerospace fighters.'),
    ('clanhall', 'Fan aerospace fighter reference', 'Clanhall - Avar Aerospace Fighter', 'Sascha Scherhak, Yorck Wolf Gleitzmann, Bermd Kraemer and Alex Boehnisch (Clanhall)', 'clanhall_fighter_avar_20080521.html', 'Aerospace fighter stat page for the Avar.'),
    ('clanhall', 'Fan reference page', 'Clanhall - Clan Index', 'Sascha Scherhak, Yorck Wolf Gleitzmann, Bermd Kraemer and Alex Boehnisch (Clanhall)', 'clanhall_clans_20050307.html', 'Index of Crusader, Warden, absorbed, annihilated and abjured Clans.'),
    ('clanhall', 'Fan Clan faction reference', 'Clanhall - Clan Wolf', 'Sascha Scherhak, Yorck Wolf Gleitzmann, Bermd Kraemer and Alex Boehnisch (Clanhall)', 'clanhall_clan_wolf_20041107.html', 'Clan Wolf faction reference page.'),
    ('clanhall', 'Fan reference page', 'Clanhall - Character Index', 'Sascha Scherhak, Yorck Wolf Gleitzmann, Bermd Kraemer and Alex Boehnisch (Clanhall)', 'clanhall_characters_20050307.html', 'Index of Clan characters and notable MechWarriors.'),
    ('clanhall', 'Fan character profile', 'Clanhall - Natasha Kerensky', 'Sascha Scherhak, Yorck Wolf Gleitzmann, Bermd Kraemer and Alex Boehnisch (Clanhall)', 'clanhall_character_natasha_20050307.html', 'Character profile for Natasha Kerensky of Clan Wolf.'),
    ('irregulars_jp', 'Fan site hub', 'Irregulars - Japanese BattleTech Site', 'Irregulars (Japan)', 'irregulars_main_20210126.html', 'Front page of the Japanese Irregulars BattleTech site (since 2000).'),
    ('irregulars_jp', 'Fan reference index', 'BT_history - BattleTech History Index', 'Irregulars (Japan)', 'irregulars_history_index_20210126.html', 'Index of BattleMech, technology, fighter and faction history pages.'),
    ('irregulars_jp', 'Fan reference index', 'BT_rule - BattleTech Rules Index', 'Irregulars (Japan)', 'irregulars_rules_index_20210126.html', 'Index of weapons, equipment, BattleMech, ship and custom unit pages.'),
    ('irregulars_jp', 'Fan equipment reference', 'BT_weapon - BattleMech Equipment List', 'Irregulars (Japan)', 'irregulars_weapons_list_20210126.html', 'Japanese list of BattleMech weapons and equipment from official and licensed sources.'),
    ('irregulars_jp', 'Fan equipment reference', 'Mech_Weapon - BattleTech Equipment Data', 'Irregulars (Japan)', 'irregulars_weapons_data_20210126.html', 'Japanese rules and data for BattleMech weapons.'),
    ('irregulars_jp', 'Fan timeline', 'Mech_Timeline - BattleMech Development Chronology', 'Irregulars (Japan)', 'irregulars_mech_timeline_20210126.html', 'BattleMech development chronology from 2350 onward with factions and factories.'),
    ('irregulars_jp', 'Fan timeline', 'Fighter_Timeline - Fighter and WarShip Chronology', 'Irregulars (Japan)', 'irregulars_fighter_timeline_20210126.html', 'Chronology of aerospace fighters, DropShips, JumpShips and WarShips.'),
    ('irregulars_jp', 'Fan faction reference', 'Faction_Power - Faction Military Characteristics', 'Irregulars (Japan)', 'irregulars_faction_power_20210126.html', 'Faction military characteristics from Combat Operations, covering Successor States, Clans and Periphery.'),
    ('irregulars_jp', 'Fan faction reference', 'Military_Power - 3025 and 3050 Strength Data', 'Irregulars (Japan)', 'irregulars_military_power_20210126.html', 'Faction-by-faction regiment and battalion strengths for 3025 and 3050.'),
    ('irregulars_jp', 'Fan character ranking', 'Ranking - Notable MechWarriors', 'Irregulars (Japan)', 'irregulars_ranking_20210126.html', 'Notable BattleMech pilots and commanders ranked by gunnery and piloting skill in 3029.'),
    ('irregulars_jp', 'Fan product list', 'Battletech product list', 'Irregulars (Japan)', 'irregulars_product_list_20210126.html', 'Japanese BattleTech product list with availability notes for FASA, FanPro and Catalyst releases.'),
    ('irregulars_jp', 'Fan reference index', 'Mech_Data - BattleMech Data Index', 'Irregulars (Japan)', 'irregulars_mech_data_index_20210126.html', 'Index of BattleMech stat pages including Dark Age, Solaris VII and early FASA designs.'),
    ('irregulars_jp', 'Fan BattleMech data', 'JNR-7P Junior', 'Irregulars (Japan)', 'irregulars_mech_jnr7p_20030419.html', 'Technical readout and record-sheet data for the 10-ton JNR-7P Junior BattleMech.'),
    ('irregulars_jp', 'Fan reference index', 'Fighter_Data - Fighter, DropShip, JumpShip, WarShip and Station Index', 'Irregulars (Japan)', 'irregulars_fighter_data_index_20210126.html', 'Index of fighter, DropShip, JumpShip, WarShip and space station stat pages.'),
    ('irregulars_jp', 'Fan fighter data', 'SB-27 Sabre Aerospace Fighter', 'Irregulars (Japan)', 'irregulars_fighter_sabre_20031128.html', 'AeroTech data for the 25-ton SB-27 Sabre aerospace fighter.'),
    ('irregulars_jp', 'Fan DropShip data', 'Avenger-class DropShip', 'Irregulars (Japan)', 'irregulars_dropship_avenger_20210126.html', 'DropShip stats for the Avenger-class assault DropShip.'),
    ('irregulars_jp', 'Fan DropShip data', 'Leopard CV-class DropShip', 'Irregulars (Japan)', 'irregulars_dropship_leopard_cv_20060821.html', 'DropShip stats for the Leopard CV-class fighter carrier.'),
    ('irregulars_jp', 'Fan JumpShip data', 'Invader-class JumpShip', 'Irregulars (Japan)', 'irregulars_jumpship_invader_20040731.html', 'JumpShip stats for the 152,000-ton Invader-class JumpShip.'),
    ('irregulars_jp', 'Fan JumpShip data', 'Star Lord-class JumpShip', 'Irregulars (Japan)', 'irregulars_jumpship_starlord_20060821.html', 'JumpShip stats for the 274,000-ton Star Lord-class JumpShip.'),
    ('irregulars_jp', 'Fan WarShip data', 'Luxor-class WarShip', 'Irregulars (Japan)', 'irregulars_warship_luxor_20210126.html', 'WarShip stats for the 890,000-ton Luxor-class heavy cruiser.'),
    ('irregulars_jp', 'Fan WarShip data', 'Fox-class WarShip', 'Irregulars (Japan)', 'irregulars_warship_fox_20210126.html', 'WarShip stats for the 240,000-ton Fox-class corvette.'),
    ('irregulars_jp', 'Fan space station data', 'Bastion-class Space Station', 'Irregulars (Japan)', 'irregulars_station_bastion_20210126.html', 'Space station stats for the 150,000-ton Bastion-class system defense station.'),
    ('irregulars_jp', 'Fan space station data', 'Alliance-class Space Station', 'Irregulars (Japan)', 'irregulars_station_alliance_20210126.html', 'Space station stats for the 100,000-ton Alliance-class repair station.'),
    ('irregulars_jp', 'Fan reference index', 'Custom_Units - Original Units Index', 'Irregulars (Japan)', 'irregulars_custom_units_index_20210126.html', 'Index of original fan-designed units.'),
    ('irregulars_jp', 'Fan custom unit', 'Salvage Mech', 'Irregulars (Japan)', 'irregulars_custom_salvage_mech_20160518.html', 'Fan-designed 50-ton industrial BattleMech for repair and recovery work.'),
    ('irregulars_jp', 'Fan custom unit', 'Shadow Hawk RISC', 'Irregulars (Japan)', 'irregulars_custom_shadowhawk_risc_20160518.html', 'Fan-designed 55-ton Shadow Hawk RISC sniper BattleMech.'),
    ('irregulars_jp', 'Fan custom unit', 'Zeus RISC', 'Irregulars (Japan)', 'irregulars_custom_zeus_risc_20160518.html', 'Fan-designed 80-ton Zeus RISC BattleMech loaded with RISC equipment.'),
    ('btkurgan', 'Fan faction force table', 'Курганский BattleTech (Kurgan BattleTech)', 'MechWarrior Vlad', 'btkurgan_main_20070127.html', 'Abandoned Russian BattleTech site by MechWarrior Vlad with 3067 faction force tables, Excel/PDF downloads and news; 404 now; Wayback copy.'),
    ('avatorss', 'Fan mercenary site hub', 'Mercenaries - MechWarrior Mercenaries', 'Чак Е.А.', 'avatorss_main_20240727.html', 'Abandoned Russian MechWarrior: Mercenaries fan site by Чак Е.А. (2004) with leagues, unit and clan pages; 404 now; Wayback copy.'),
    ('avatorss', 'Fan Clan reference', 'klan - Russian Clans', 'Чак Е.А.', 'avatorss_clans_20180617.html', 'List of Russian Clans in MechWarrior: Mercenaries (Nova Cat, Jade Falcons, Steel Viper, Wolverine, Star Adder, Smoke Jaguar, Wolf).'),
    ('avatorss', 'Fan mercenary unit list', 'mercenariess - Russian Mercenary Units', 'Чак Е.А.', 'avatorss_mercenaries_20180617.html', "List of Russian mercenary units (Black Centurions, BattleTech Russian League, Russian Death Legion, Russian Wolf's Dragoons)."),
    ('avatorss', 'Fan faction reference', 'sfera - Inner Sphere Territories', 'Чак Е.А.', 'avatorss_inner_sphere_20180617.html', 'Inner Sphere factions and Russian units in MechWarrior: Mercenaries (Eridani Light Horse, Draconis Combine, Free Worlds League).'),
    ('olenegorsk', 'Fan site hub', 'BATTLETECH MECHWARRIOR :: ОЛЕНЕГОРСК', 'Зубо Дмитрий (Anubis)', 'olenegorsk_main_20261217.html', 'Abandoned Russian BattleTech site (© 2000-2003, updates end 2004) with history, rules, books, gallery, hangar, links and downloads; live static copy.'),
    ('olenegorsk', 'Fan history translation', 'BATTLETECH MECHWARRIOR :: История :: ОЛЕНЕГОРСК', 'Зубо Дмитрий (Anubis)', 'olenegorsk_history_20261217.html', 'Long Russian BattleTech universe history translation.'),
    ('olenegorsk', 'Fan rules translation', 'BATTLETECH MECHWARRIOR :: ОЛЕНЕГОРСК :: Правила BattleTech', 'Андрей "AshTree" Кувшин (translation); Зубо Дмитрий (Anubis) (site)', 'olenegorsk_rules_20261217.html', 'Russian translation of BattleTech board game rules; contents page with weapon and equipment sections.'),
    ('olenegorsk', 'Fan link directory', 'BATTLETECH MECHWARRIOR :: Ссылки :: ОЛЕНЕГОРСК', 'Зубо Дмитрий (Anubis)', 'olenegorsk_links_20261217.html', 'Russian BattleTech link directory to clans, forums and resource sites.'),
    ('olenegorsk', 'Fan site archive', 'BATTLETECH MECHWARRIOR :: ОЛЕНЕГОРСК :: Архив новостей', 'Зубо Дмитрий (Anubis)', 'olenegorsk_news_20261217.html', 'News archive from 2002-2004 showing the site stopped updating.'),
    ('olenegorsk', 'Fan downloads index', 'BATTLETECH MECHWARRIOR :: ОЛЕНЕГОРСК :: Download', 'Зубо Дмитрий (Anubis)', 'olenegorsk_downloads_20261217.html', 'Download page listing 3D BattleMech models and other BattleTech files.'),
    ('mechwarrior_ru', 'Fan unit charter', 'Russian Death Legion HQ - Legion Charter', 'Uncle Dan (Russian Death Legion)', 'mechwarrior_ru_charter_20261217.html', 'Charter of the Russian Death Legion fan unit.'),
    ('mechwarrior_ru', 'Fan faction history', 'Russian Death Legion HQ - Legion History', 'Uncle Dan (Russian Death Legion)', 'mechwarrior_ru_history_20261217.html', 'History of the fan mercenary unit Russian Death Legion.'),
    ('mechwarrior_ru', 'Fan unit information index', 'Russian Death Legion HQ - Information', 'Uncle Dan (Russian Death Legion)', 'mechwarrior_ru_info_20261217.html', 'Information section index: Legion history, charter and joining articles.'),
    ('mechwarrior_ru', 'Fan recruitment rules', 'Russian Death Legion HQ - Joining the Legion', 'Uncle Dan (Russian Death Legion)', 'mechwarrior_ru_join_20261217.html', 'Recruitment and joining rules for the Russian Death Legion.'),
    ('mechwarrior_ru', 'Fan link directory', 'Russian Death Legion HQ - Links', 'Uncle Dan (Russian Death Legion)', 'mechwarrior_ru_links_20261217.html', 'Links page of the Russian Death Legion HQ.'),
    ('mechwarrior_ru', 'Fan unit site hub', 'Russian Death Legion HQ', 'Uncle Dan (Russian Death Legion)', 'mechwarrior_ru_main_20261217.html', 'Main frame page of the Russian Death Legion headquarters site; menu sections for news, information, simulators, tabletop BattleTech, card BattleTech, downloads, links and roster; last modified 2012.'),
    ('mechwarrior_ru', 'Fan humor and stories index', 'Russian Death Legion HQ - Miscellany', 'Uncle Dan (Russian Death Legion)', 'mechwarrior_ru_misc_20261217.html', 'Miscellany section index with humor, stories and identifiers.'),
    ('mechwarrior_ru', 'Fan unit news index', 'Russian Death Legion HQ - News', 'Uncle Dan (Russian Death Legion)', 'mechwarrior_ru_news_20261217.html', 'News section index with current news and news archive links.'),
    ('mechwarrior_ru', 'Fan unit roster', 'Russian Death Legion HQ - Roster', 'Uncle Dan (Russian Death Legion)', 'mechwarrior_ru_roster_20261217.html', 'Roster/composition page of the Russian Death Legion.'),
    ('mechwarrior_ru', 'Fan game reference index', 'Russian Death Legion HQ - Simulators', 'Uncle Dan (Russian Death Legion)', 'mechwarrior_ru_sims_20261217.html', 'Simulators section index: Vengeance League archive, MechWarrior 3, MechWarrior 4 and game FAQ.'),
    ('mechwarrior_ru', 'Fan tabletop index', 'Russian Death Legion HQ - Tabletop BattleTech', 'Uncle Dan (Russian Death Legion)', 'mechwarrior_ru_tabletop_20261217.html', 'Tabletop BattleTech section index: RDL BattleTech, selective chronology, RDL RPG and force structure.'),
    ('mechwarrior_ru', 'Fan card game index', 'Russian Death Legion HQ - BattleTech CCG', 'Uncle Dan (Russian Death Legion)', 'mechwarrior_ru_tcg_20261217.html', 'BattleTech trading card game section index: introduction, overview and deck articles.'),
    ('falconhussars', 'Fan unit equipment list', '1st Falcon Hussars - Equipment List', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_hussars_cluster_20261217.html', 'Equipment list of the 1st Falcon Hussars cluster.'),
    ('falconhussars', 'Fan unit roster', '1st Falcon Hussars - Crew', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_hussars_crew_20261217.html', 'Roster of the fan unit 1st Falcon Hussars.'),
    ('falconhussars', 'Fan infantry data', 'Clan Infantry', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_infantry_clan_20261217.html', 'Clan infantry data page.'),
    ('falconhussars', 'Fan infantry data', 'Inner Sphere Infantry', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_infantry_is_20261217.html', 'Inner Sphere infantry data page.'),
    ('falconhussars', 'Fan site updates', 'Clan Jade Falcon - Site Updates', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_intro_20261217.html', 'Welcome text with site updates from 2002-2003: TRO 3025 revised data, Jade Falcon Touman and personalities.'),
    ('falconhussars', 'Fan Clan reference', 'Clan Jade Falcon - Falcon Overview', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_jf_data_20261217.html', 'Clan Jade Falcon overview and reference data.'),
    ('falconhussars', 'Fan Clan history', 'Clan Jade Falcon - History of the Falcon', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_jf_history_20261217.html', 'History of Clan Jade Falcon article.'),
    ('falconhussars', 'Fan Clan personalities', 'Clan Jade Falcon - Personalities', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_jf_humans_20261217.html', 'Famous Clan Jade Falcon personalities and characters.'),
    ('falconhussars', 'Fan Clan Touman', 'Clan Jade Falcon - Touman', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_jf_touman_20261217.html', 'Clan Jade Falcon Touman (military organization) page.'),
    ('falconhussars', 'Fan Clan site hub', 'Clan Jade Falcon - 1st Falcon Hussars', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_main_20261217.html', 'Main page of the Russian Clan Jade Falcon / 1st Falcon Hussars site by MechWarrior Vlad; site last updated 2003.'),
    ('falconhussars', 'Fan BattleMech data', 'Inner Sphere BattleMechs', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_mech_is_20261217.html', 'Inner Sphere BattleMech data page.'),
    ('falconhussars', 'Fan naval data', 'Inner Sphere Naval Forces', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_naval_is_20261217.html', 'Inner Sphere naval (DropShip, JumpShip and WarShip) data page.'),
    ('falconhussars', 'Fan vehicle data', 'Inner Sphere Vehicles', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_vehicle_is_20261217.html', 'Inner Sphere combat vehicle data page.'),
    ('falconhussars', 'Fan weapon / equipment data', 'Autocannon Weapon Data', 'MechWarrior Vlad (1st Falcon Hussars); translations by Anthony Kain', 'falconhussars_weapon_ac_20261217.html', 'Autocannon weapon data page.'),
    ('falconhussars', 'Fan weapon / equipment data', 'Gauss Rifle Weapon Data', 'MechWarrior Vlad (1st Falcon Hussars); translations by Anthony Kain', 'falconhussars_weapon_gauss_20261217.html', 'Gauss rifle weapon data page.'),
    ('falconhussars', 'Fan weapon / equipment data', 'Laser Weapon Data', 'MechWarrior Vlad (1st Falcon Hussars); translations by Anthony Kain', 'falconhussars_weapon_lasers_20261217.html', 'Laser weapon data page.'),
    ('falconhussars', 'Fan weapon / equipment data', 'LRM Weapon Data', 'MechWarrior Vlad (1st Falcon Hussars); translations by Anthony Kain', 'falconhussars_weapon_lrm_20261217.html', 'Long Range Missile weapon data page.'),
    ('falconhussars', 'Fan weapon / equipment data', 'PPC Weapon Data', 'MechWarrior Vlad (1st Falcon Hussars); translations by Anthony Kain', 'falconhussars_weapon_ppc_20261217.html', 'Particle Projector Cannon weapon data page.'),
    ('falconhussars', 'Fan weapon / equipment data', 'Clan Weapons Table', 'MechWarrior Vlad (1st Falcon Hussars); translations by Anthony Kain', 'falconhussars_weapons_clan_20261217.html', 'Clan weapons reference table from Technical Readouts.'),
    ('falconhussars', 'Fan weapon / equipment data', 'Inner Sphere Weapons Table', 'MechWarrior Vlad (1st Falcon Hussars); translations by Anthony Kain', 'falconhussars_weapons_is_20261217.html', 'Inner Sphere weapons reference table from Technical Readouts.'),
    ('falconhussars', 'Fan Clan frame page', 'Clan Jade Falcon and BattleTech Tech Support', 'MechWarrior Vlad (1st Falcon Hussars)', 'falconhussars_welcome_20261217.html', 'Frame page for the Welcome section.'),
    ('solaris7net', 'Fan forum', 'Foro de Dudas de Solaris 7', 'Solaris 7 forum community (Daniel Boom and others)', 'solaris7net_forum_dudas_20261217.html', 'Questions forum thread list for the Solaris 7 play-by-mail league.'),
    ('solaris7net', 'Fan forum', 'Foro General de Solaris 7', 'Solaris 7 forum community (Daniel Boom and others)', 'solaris7net_forum_general_20261217.html', 'General forum thread list with BattleTech events and league posts from 2012-2014.'),
    ('solaris7net', 'Fan forum index', 'Foros de Solaris 7 - Index', 'Solaris 7 forum community (Daniel Boom and others)', 'solaris7net_forum_index_20261217.html', 'Forum index for the Solaris 7 play-by-mail league.'),
    ('solaris7net', 'Fan play-by-mail game hub', 'Solaris 7: Juego de BattleTech por e-mail', 'Solaris 7 forum community (Daniel Boom and others)', 'solaris7net_main_20261217.html', 'Main page of the Spanish play-by-mail Solaris 7 league; last real forum activity 2014.'),
    ('solaris7net', 'Fan event thread', 'Evento de BattleTech en Madrid: Sabado 25/01/14 Club Dragon', 'Daniel Boom (Solaris 7 forum)', 'solaris7net_thread_madrid_20261217.html', 'Last general forum thread: BattleTech event in Madrid, 25 January 2014, posted by Daniel Boom.'),
    ('anet_spheretech', 'Fan TRO AeroSpace listing', 'Inner Sphere TRO - AeroSpace', 'cplkagan (Inner Sphere TRO)', 'anet_aerospace_20071203.html', 'AeroSpace fighter listing and data page.'),
    ('anet_spheretech', 'Fan TRO battle armor', 'Inner Sphere TRO - Battle Armor', 'cplkagan (Inner Sphere TRO)', 'anet_battlearmor_20080115.html', 'Battle armor listing and data page.'),
    ('anet_spheretech', 'Fan TRO BattleMech listing', 'Inner Sphere TRO - BattleMechs 2750', 'cplkagan (Inner Sphere TRO)', 'anet_bm_2750_20050105.html', 'BattleMech listing for TRO 2750.'),
    ('anet_spheretech', 'Fan TRO BattleMech listing', 'Inner Sphere TRO - BattleMechs 3025', 'cplkagan (Inner Sphere TRO)', 'anet_bm_3025_20050921.html', 'BattleMech listing for TRO 3025.'),
    ('anet_spheretech', 'Fan TRO BattleMech listing', 'Inner Sphere TRO - BattleMechs 3050', 'cplkagan (Inner Sphere TRO)', 'anet_bm_3050_20050419.html', 'BattleMech listing for TRO 3050.'),
    ('anet_spheretech', 'Fan TRO BattleMech listing', 'Inner Sphere TRO - BattleMechs 3055', 'cplkagan (Inner Sphere TRO)', 'anet_bm_3055_20060815.html', 'BattleMech listing for TRO 3055.'),
    ('anet_spheretech', 'Fan TRO BattleMech listing', 'Inner Sphere TRO - BattleMechs 3058', 'cplkagan (Inner Sphere TRO)', 'anet_bm_3058_20050913.html', 'BattleMech listing for TRO 3058.'),
    ('anet_spheretech', 'Fan TRO BattleMech listing', 'Inner Sphere TRO - BattleMechs 3060', 'cplkagan (Inner Sphere TRO)', 'anet_bm_3060_20071202.html', 'BattleMech listing for TRO 3060.'),
    ('anet_spheretech', 'Fan TRO BattleMech entry', 'Inner Sphere TRO - Atlas', 'cplkagan (Inner Sphere TRO)', 'anet_bm_atlas_20071202.html', 'Sample BattleMech entry: AS7-D Atlas.'),
    ('anet_spheretech', 'Fan TRO DropShip listing', 'Inner Sphere TRO - DropShips', 'cplkagan (Inner Sphere TRO)', 'anet_dropship_20050315.html', 'DropShip listing and data page.'),
    ('anet_spheretech', 'Fan TRO DropShip entry', 'Inner Sphere TRO - Lung Wang DropShip', 'cplkagan (Inner Sphere TRO)', 'anet_ds_lung_wang_20060513.html', 'Sample DropShip entry: Lung Wang.'),
    ('anet_spheretech', 'Fan TRO index', 'Inner Sphere TRO', 'cplkagan (Inner Sphere TRO)', 'anet_index_20060517.html', 'Index of the fan Inner Sphere Equipment Technical Readout.'),
    ('anet_spheretech', 'Fan TRO JumpShip entry', 'Inner Sphere TRO - Invader JumpShip', 'cplkagan (Inner Sphere TRO)', 'anet_js_invader_20080226.html', 'Sample JumpShip entry: Invader.'),
    ('anet_spheretech', 'Fan TRO JumpShip listing', 'Inner Sphere TRO - JumpShips', 'cplkagan (Inner Sphere TRO)', 'anet_jumpship_20060517.html', 'JumpShip listing and data page.'),
    ('anet_spheretech', 'Fan TRO LAM entry', 'Inner Sphere TRO - Phoenix Hawk LAM', 'cplkagan (Inner Sphere TRO)', 'anet_lam_phawk_20140310.html', 'Land-Air Mech (LAM) entry for the Phoenix Hawk.'),
    ('anet_spheretech', 'Fan TRO index', 'Inner Sphere TRO - BattleMechs', 'cplkagan (Inner Sphere TRO)', 'anet_mech_20050105.html', 'BattleMech index by Technical Readout year.'),
    ('anet_spheretech', 'Fan TRO vehicle listing', 'Inner Sphere TRO - Vehicles', 'cplkagan (Inner Sphere TRO)', 'anet_vehicles_20060505.html', 'Combat vehicle listing and data page.'),
    ('anet_spheretech', 'Fan TRO WarShip listing', 'Inner Sphere TRO - WarShips', 'cplkagan (Inner Sphere TRO)', 'anet_warship_20060517.html', 'WarShip listing and data page.'),
    ('retrotech', 'Fan publication price guide', 'RetroTech - Blue Book (all entries)', 'Rocky (RetroTech)', 'retrotech_bluebook_showall_19991008.html', 'Blue Book entries page.'),
    ('retrotech', 'Fan scenario index', 'RetroTech - CIP', 'Rocky (RetroTech)', 'retrotech_cip_index_19990504.html', 'CIP section index.'),
    ('retrotech', 'Fan site history', 'RetroTech - History', 'Rocky (RetroTech)', 'retrotech_history_19990427.html', 'RetroTech history page.'),
    ('retrotech', 'Fan unit list index', 'RetroTech - Listings', 'Rocky (RetroTech)', 'retrotech_listings_19990504.html', 'Listings section index.'),
    ('retrotech', 'Fan lost units article', 'RetroTech - Lost', 'Rocky (RetroTech)', 'retrotech_lost_19990429.html', 'Lost section index.'),
    ('retrotech', 'Fan pre-Clan archive hub', 'RetroTech: BattleTech In The Pre-Clan Era', 'Rocky (RetroTech)', 'retrotech_main_19990223.html', 'Main page for the RetroTech pre-Clan BattleTech archive.'),
    ('retrotech', 'Fan misc index', 'RetroTech - Misc', 'Rocky (RetroTech)', 'retrotech_misc_19990505.html', 'Miscellaneous section index.'),
    ('klargia_battletech', 'Fan RPG character', 'The Battletech Memorial - Bick', 'Peter Shah', 'klargia_char_bick_20071009.html', 'Character page from The Battletech Memorial.'),
    ('klargia_battletech', 'Fan RPG character', 'The Battletech Memorial - Cyril', 'Peter Shah', 'klargia_char_cyril_20050425.html', 'Character page from The Battletech Memorial.'),
    ('klargia_battletech', 'Fan RPG character', 'The Battletech Memorial - J. Elliot Jameson', 'Peter Shah', 'klargia_char_jameson_20050425.html', "Character page for Colonel J. Elliot Jameson of Wolf's Dragoons Zeta Battalion."),
    ('klargia_battletech', 'Fan RPG character', 'The Battletech Memorial - Kelswa', 'Peter Shah', 'klargia_char_kelswa_20031110.html', 'Character page from The Battletech Memorial.'),
    ('klargia_battletech', 'Fan RPG character', 'The Battletech Memorial - Yorinaga', 'Peter Shah', 'klargia_char_yorinaga_20050425.html', 'Character page for Yorinaga Kurita.'),
    ('klargia_battletech', 'Fan miniature gallery', 'The Battletech Memorial - Clan miniatures', 'Peter Shah', 'klargia_clanminis_20071009.html', 'Clan miniature gallery page.'),
    ('klargia_battletech', 'Fan miniature gallery', 'The Battletech Memorial - Thunderstorm custom miniature', 'Peter Shah', 'klargia_custom_thunderstorm_20050825.html', 'Custom miniature page: Thunderstorm.'),
    ('klargia_battletech', 'Fan miniature gallery', 'The Battletech Memorial - Inner Sphere miniatures', 'Peter Shah', 'klargia_isminis_20050506.html', 'Inner Sphere miniature gallery page.'),
    ('klargia_battletech', 'Fan link directory', 'Battletech Links', 'Peter Shah', 'klargia_links_20050425.html', 'Battletech links page.'),
    ('klargia_battletech', 'Fan site hub (old host)', 'The Battletech Memorial', 'Peter Shah', 'klargia_main_20050425.html', 'Main page of the old Klargia host of The Battletech Memorial.'),
    ('jadefalcons', 'Fan Clan academy roster', 'Clan Jade Falcon - Academy', 'Clan Jade Falcon fan group', 'jadefalcons_academy_20050824.html', 'Academy page of the fan Clan Jade Falcon site.'),
    ('jadefalcons', 'Fan recruitment form', 'Clan Jade Falcon - Application', 'Clan Jade Falcon fan group', 'jadefalcons_apply_20040211.html', 'Recruitment application form.'),
    ('jadefalcons', 'Fan Clan art gallery', 'Clan Jade Falcon - Clan Art', 'Khan Talon Drake and Clan Jade Falcon members', 'jadefalcons_clanart_20040211.html', 'Clan art page of the fan Clan Jade Falcon site.'),
    ('jadefalcons', 'Fan Clan portal', 'Clan Jade Falcon - Enclave', 'Clan Jade Falcon fan group', 'jadefalcons_enclave_20050825.html', 'Enclave section of the fan Clan Jade Falcon site.'),
    ('jadefalcons', 'Fan Clan recruiting hub', 'Clan Jade Falcon', 'Seth (design); Talon Drake (maintainer)', 'jadefalcons_main_20040402.html', 'Main page of the fan Clan Jade Falcon recruiting site; site says JadeFalcon is now recruiting.'),
    ('jadefalcons', 'Fan Clan Touman', 'Clan Jade Falcon - Touman', 'Talon Drake, Seth Mattlov and others', 'jadefalcons_touman_20050825.html', 'Touman page of the fan Clan Jade Falcon site.'),
    ('kerensky_btech', 'Fan archive hub', "Patrick's Battletech Archive", "Patrick (Patrick's Battletech Archive)", 'kerensky_archive_main_20060813.html', "Frame page of Patrick's Battletech Archive with the 1997-2006 navigation and Battle ROM, history and reference sections."),
    ('kerensky_btech', 'Fan BattleROM gallery', "Patrick's Battletech Archive - Battle ROMs Page 1", "Patrick (Patrick's Battletech Archive)", 'kerensky_battleroms_1_19981202.html', 'Battle ROM video clips page 1: Mercenary Battle, Battle of Tukayyid, Clan Battle, DropShip takeoff.'),
    ('kerensky_btech', 'Fan BattleROM gallery', "Patrick's Battletech Archive - Battle ROMs Page 2", "Patrick (Patrick's Battletech Archive)", 'kerensky_battleroms_2_19981206.html', 'Battle ROM video clips page 2.'),
    ('kerensky_btech', 'Fan BattleROM gallery', "Patrick's Battletech Archive - Battle ROMs Page 3", "Patrick (Patrick's Battletech Archive)", 'kerensky_battleroms_3_19981202.html', 'Battle ROM video clips page 3.'),
    ('kerensky_btech', 'Fan BattleROM gallery', "Patrick's Battletech Archive - Battle ROMs Page 4", "Patrick (Patrick's Battletech Archive)", 'kerensky_battleroms_4_19981207.html', 'Battle ROM video clips page 4.'),
    ('kerensky_btech', 'Fan BattleROM gallery', "Patrick's Battletech Archive - Battle ROMs Page 5", "Patrick (Patrick's Battletech Archive)", 'kerensky_battleroms_5_19981205.html', 'Battle ROM video clips page 5.'),
    ('kerensky_btech', 'Fan history reference', "Patrick's Battletech Archive - Chaos March History", "Patrick (Patrick's Battletech Archive)", 'kerensky_chaos_march_20060117.html', 'Chaos March history page.'),
    ('kerensky_btech', 'Fan history reference', "Patrick's Battletech Archive - Clans History", "Patrick (Patrick's Battletech Archive)", 'kerensky_clans_20051023.html', 'Clans history page.'),
    ('kerensky_btech', 'Fan history reference', "Patrick's Battletech Archive - ComStar History", "Patrick (Patrick's Battletech Archive)", 'kerensky_comstar_20050312.html', 'ComStar history page.'),
    ('kerensky_btech', 'Fan archive hub', "Patrick's Battletech Archive - Main Page", "Patrick (Patrick's Battletech Archive)", 'kerensky_content_main_20060328.html', "Main content page of Patrick's Battletech Archive; visitor counter says since 2/10/97."),
    ('kerensky_btech', 'Fan history reference', "Patrick's Battletech Archive - Inner Sphere History", "Patrick (Patrick's Battletech Archive)", 'kerensky_inner_sphere_20060312.html', 'Inner Sphere history page.'),
    ('kerensky_btech', 'Fan history reference', "Patrick's Battletech Archive - Mercenaries History", "Patrick (Patrick's Battletech Archive)", 'kerensky_mercenaries_20060103.html', 'Mercenaries history page.'),
    ('kerensky_btech', 'Fan history reference', "Patrick's Battletech Archive - Periphery History", "Patrick (Patrick's Battletech Archive)", 'kerensky_periphery_20051101.html', 'Periphery history page.'),
    ('kerensky_btech', 'Fan history reference', "Patrick's Battletech Archive - Star League History", "Patrick (Patrick's Battletech Archive)", 'kerensky_star_league_20060312.html', 'Star League history page.'),
    ('kerensky_btech', 'Fan history reference', "Patrick's Battletech Archive - Successor States History", "Patrick (Patrick's Battletech Archive)", 'kerensky_successor_20060328.html', 'Successor States history page.'),
    ('battletech_karelia', 'Fan history translation', 'История BattleTech - Названия Кланов', 'L. D. MEFISTO (Furious Lynx Clan HQ)', 'karelia_clan_origins_20161228.html', 'Russian translation of Clan names and origins history.'),
    ('battletech_karelia', 'Fan history translation', 'История BattleTech - Синдикат Дракона', 'Anatoly Strukov (translation); Anthony Kain (editing); L. D. MEFISTO / Furious Lynx Clan', 'karelia_draconis_20170123.html', 'Russian translation of Draconis Combine history; translated by Anatoly Strukov, edited by Anthony Kain.'),
    ('battletech_karelia', 'Fan art gallery', 'Русские BattleTech Ресурсы - Художественная галерея', 'L. D. MEFISTO (Furious Lynx Clan HQ)', 'karelia_gallery_20020329.html', 'Art gallery page of Russian BattleTech Resources and Furious Lynx Clan, with Japanese BattleTech art and mech pictures.'),
    ('battletech_karelia', 'Fan game reference', 'Русские BattleTech Ресурсы - Игры', 'L. D. MEFISTO (Furious Lynx Clan HQ)', 'karelia_games_20020916.html', 'Russian BattleTech Resources games page: tabletop, MechWarrior 1-4 and other BattleTech games.'),
    ('battletech_karelia', 'Fan site hub', 'Russian BattleTech Resources & Furious Lynx Clan HQ', 'L. D. MEFISTO (Furious Lynx Clan HQ)', 'karelia_main_20010202.html', 'Main page of the Russian BattleTech Resources and Furious Lynx Clan HQ site.'),
    ('jadefalcon_by', 'Fan campaign page', 'Moscow Clan Jade Falcon - Coventry', 'Krok & Duke (Moscow Clan Jade Falcon)', 'jadefalcon_by_coventry_20030909.html', 'Coventry campaign page.'),
    ('jadefalcon_by', 'Fan photo archive', 'Moscow Clan Jade Falcon - Photo', 'Krok (Moscow Clan Jade Falcon)', 'jadefalcon_by_foto_20030708.html', 'Photo page of the Moscow Clan Jade Falcon.'),
    ('jadefalcon_by', 'Fan Clan history', 'Moscow Clan Jade Falcon - History', 'Krok (Moscow Clan Jade Falcon)', 'jadefalcon_by_history_20040119.html', 'History page of the Moscow Clan Jade Falcon.'),
    ('jadefalcon_by', 'Fan Clan site hub', 'Home Page JF - Moscow Clan Jade Falcon', 'Krok (Moscow Clan Jade Falcon)', 'jadefalcon_by_main_20110720.html', 'Main page of the Moscow Clan Jade Falcon of the Russian BattleTech League; designed by Krok Jade Falcon.'),
    ('jadefalcon_by', 'Fan Clan news', 'Moscow Clan Jade Falcon - News', 'Star Colonel Alamar and Duke (Moscow Clan Jade Falcon)', 'jadefalcon_by_news_20030908.html', 'News page with promotions and site updates (2002).'),
    ('jadefalcon_by', 'Fan news archive', 'Moscow Clan Jade Falcon - Old News', 'Star Colonel Alamar and Duke (Moscow Clan Jade Falcon)', 'jadefalcon_by_oldnews_20040119.html', 'Old news archive.'),
    ('jadefalcon_by', 'Fan Clan frame page', 'Moscow Clan Jade Falcon - Room', 'Krok (Moscow Clan Jade Falcon)', 'jadefalcon_by_room_20070909.html', 'Frame page of the Moscow Clan Jade Falcon site.'),
    ('btbooks_nm_ru', 'Fan book index', 'BattleTech Library - Books', 'Михайлов Дмитрий (Click)', 'btbooks_books_20060521.html', 'BattleTech books listing.'),
    ('btbooks_nm_ru', 'Fan sourcebook index', 'BattleTech Library - English Sourcebooks', 'Михайлов Дмитрий (Click)', 'btbooks_engsourcebooks_20060616.html', 'English sourcebooks listing.'),
    ('btbooks_nm_ru', 'Fan fiction index', 'BattleTech Library - Fan Fiction', 'Михайлов Дмитрий (Click)', 'btbooks_fanfiction_20060302.html', 'Fan fiction listing.'),
    ('btbooks_nm_ru', 'Fan sourcebook index', 'BattleTech Library - Fan Sourcebooks', 'Михайлов Дмитрий (Click)', 'btbooks_fansper_20060521.html', 'Fan sourcebooks page.'),
    ('btbooks_nm_ru', 'Fan book index', 'BattleTech Library - Gray Death Legion', 'Михайлов Дмитрий (Click)', 'btbooks_gdl1_20060616.html', 'Gray Death Legion page.'),
    ('btbooks_nm_ru', 'Fan library hub', 'BattleTech Library Portal', 'Михайлов Дмитрий (Click)', 'btbooks_main_20060616.html', 'Main page of the Russian BattleTech book library portal.'),
    ('nnet_btech', 'Fan article', 'BattleTech for Beginners', 'Pirx', 'nnet_btech_article_20011014.html', 'Article "BattleTech for Beginners" / 15 years of success.'),
    ('nnet_btech', 'Fan link directory', "Pirx's Battletech Links", 'Pirx', 'nnet_btech_links_20011014.html', "Pirx's links page for BattleTech sites."),
    ('nnet_btech', 'Fan site hub', "Pirx's Battletech Page", 'Pirx', 'nnet_btech_main_20010305.html', "Main page of Pirx's Russian Battletech page: introduction to the BattleTech universe and game."),
    ('whitehole_bme', 'Fan utility footer', 'BME Footer', 'BME author (whitehole.demon.co.uk)', 'whitehole_footer_20000615.html', 'Footer page of the BME site.'),
    ('whitehole_bme', 'Fan utility hub', 'BME Homepage', 'BME author (whitehole.demon.co.uk)', 'whitehole_index_19991008.html', 'Frame page of the BattleTech Map Editor (BME) utility site.'),
    ('whitehole_bme', 'Fan software page', 'Introduction to BME', 'BME author (whitehole.demon.co.uk)', 'whitehole_intro_20000525.html', 'Introduction to the BattleTech Map Editor utility.'),
    ('whitehole_bme', 'Fan utility menu', 'BME Banner', 'BME author (whitehole.demon.co.uk)', 'whitehole_nav_20000603.html', 'Navigation menu of the BME site.'),
]

_SOLARIS7_PAGES_PATH = os.path.join(ROOT, 'data', 'solaris7_pages.json')
if os.path.exists(_SOLARIS7_PAGES_PATH):
    with open(_SOLARIS7_PAGES_PATH, encoding='utf-8') as _s7_file:
        _s7_data = json.load(_s7_file)
    PAGES.extend(_s7_data['pages'])
    FAN_CONTENT.extend(_s7_data['fan'])

# The old Solaris7 armories, harvested from the Wayback Machine (2026-12-19)
_S7_ARMORY_PAGES_PATH = os.path.join(ROOT, 'data', 'solaris7_armory_pages.json')
if os.path.exists(_S7_ARMORY_PAGES_PATH):
    with open(_S7_ARMORY_PAGES_PATH, encoding='utf-8') as _s7a_file:
        _s7a_data = json.load(_s7a_file)
    PAGES.extend(_s7a_data['pages'])
    FAN_CONTENT.extend(_s7a_data['fan'])

_FAN_FILES_PAGES_PATH = os.path.join(ROOT, 'data', 'fan_files_pages.json')
if os.path.exists(_FAN_FILES_PAGES_PATH):
    with open(_FAN_FILES_PAGES_PATH, encoding='utf-8') as _ff_file:
        _ff_data = json.load(_ff_file)
    PAGES.extend(tuple(row) for row in _ff_data['pages'])
    FAN_CONTENT.extend(tuple(row) for row in _ff_data['fan'])

_UK_PAGES_PATH = os.path.join(ROOT, 'data', 'uk_pages.json')
if os.path.exists(_UK_PAGES_PATH):
    with open(_UK_PAGES_PATH, encoding='utf-8') as _uk_file:
        _uk_data = json.load(_uk_file)
    PAGES.extend(tuple(row) for row in _uk_data['pages'])
    FAN_CONTENT.extend(tuple(row) for row in _uk_data['fan'])

_EU_PAGES_PATH = os.path.join(ROOT, 'data', 'eu_pages.json')
if os.path.exists(_EU_PAGES_PATH):
    with open(_EU_PAGES_PATH, encoding='utf-8') as _eu_file:
        _eu_data = json.load(_eu_file)
    PAGES.extend(tuple(row) for row in _eu_data['pages'])
    FAN_CONTENT.extend(tuple(row) for row in _eu_data['fan'])

_ANZ_PAGES_PATH = os.path.join(ROOT, 'data', 'anz_pages.json')
if os.path.exists(_ANZ_PAGES_PATH):
    with open(_ANZ_PAGES_PATH, encoding='utf-8') as _anz_file:
        _anz_data = json.load(_anz_file)
    PAGES.extend(tuple(row) for row in _anz_data['pages'])
    FAN_CONTENT.extend(tuple(row) for row in _anz_data['fan'])

_PH_SEA_PAGES_PATH = os.path.join(ROOT, 'data', 'ph_sea_pages.json')
if os.path.exists(_PH_SEA_PAGES_PATH):
    with open(_PH_SEA_PAGES_PATH, encoding='utf-8') as _phsea_file:
        _phsea_data = json.load(_phsea_file)
    PAGES.extend(tuple(row) for row in _phsea_data['pages'])
    FAN_CONTENT.extend(tuple(row) for row in _phsea_data['fan'])

_FANZINE_PAGES_PATH = os.path.join(ROOT, 'data', 'fanzine_pages.json')
if os.path.exists(_FANZINE_PAGES_PATH):
    with open(_FANZINE_PAGES_PATH, encoding='utf-8') as _fanzine_file:
        _fanzine_data = json.load(_fanzine_file)
    PAGES.extend(tuple(row) for row in _fanzine_data['pages'])
    FAN_CONTENT.extend(tuple(row) for row in _fanzine_data['fan'])

_OLDHOSTS_PAGES_PATH = os.path.join(ROOT, 'data', 'oldhosts_pages.json')
if os.path.exists(_OLDHOSTS_PAGES_PATH):
    with open(_OLDHOSTS_PAGES_PATH, encoding='utf-8') as _oldhosts_file:
        _oldhosts_data = json.load(_oldhosts_file)
    PAGES.extend(tuple(row) for row in _oldhosts_data['pages'])
    FAN_CONTENT.extend(tuple(row) for row in _oldhosts_data['fan'])

_flames_images = sum(1 for _p in PAGES if _p[0] == 'flames_of_vengence' and str(_p[1]).lower().endswith(('.jpg', '.gif')))
_salcrump_images = sum(1 for _p in PAGES if _p[0] == 'salcrump' and str(_p[1]).lower().endswith(('.jpg', '.gif')))

CHECKS = [
    ('battletechuniverse.org', 'https://www.battletechuniverse.org/', '401', 'locked', 'Forum locked; Wayback copy saved.'),
    ('lordsofthebattlefield.com', 'http://lordsofthebattlefield.com/', '200', 'parked lander', 'Domain expired; old forum only in Wayback.'),
    ('classicbattletech.com', 'http://www.classicbattletech.com/', '403', 'different live site', 'Old domain now serves a different independent site; old forum only in Wayback.'),
    ('solaris7.com', 'http://solaris7.com/', '404', 'dead (HTTP 404; http only)', 'Old resource site and modern forum root now return HTTP 404; HTTPS has a certificate name mismatch; site is HTTP only.'),
    ('solaris7.com/members/register/', 'http://solaris7.com/members/register/', '404', 'dead (registration closed)', 'Registration page returns HTTP 404; mailing system mostly dead; new accounts cannot be made.'),
    ('https://solaris7.com/', 'https://solaris7.com/', '000', 'TLS certificate error', 'HTTPS fails with a certificate name mismatch; site is HTTP only.'),
    ('battlecorps.com', 'http://www.battlecorps.com/', '000', 'no response', 'Offline since 2017.'),
    ('bg.battletech.com', 'http://bg.battletech.com/', '000', 'no response', 'Old official site dead.'),
    ('mechwarrior4.com', 'http://www.mechwarrior4.com/', '000', 'no response', 'Old official game site dead.'),
    ('theinnersphere.net', 'http://theinnersphere.net/', '200', 'parked lander', 'No old content found.'),
    ('austinnewberry.com/gaming-articles/battletech/', 'http://austinnewberry.com/gaming-articles/battletech/', '404', 'dead', 'Wayback copy saved.'),
    ('nerdgoblin.com/battletech-game-armoured-combat/', 'http://nerdgoblin.com/battletech-game-armoured-combat/', '404', 'dead', 'No Wayback copy found.'),
    ('thebattletechstate.com', 'http://www.thebattletechstate.com/', '000', 'no response', 'No Wayback copy found.'),
    ('klinktastic.blogspot.com', 'http://klinktastic.blogspot.com/', '200', 'live, inactive', 'Quiet since 2011.'),
    ('plustentoawesome.blogspot.com', 'http://plustentoawesome.blogspot.com/', '200', 'live, inactive', 'Quiet since 2017.'),
    ('snordirregulars.blogspot.com', 'http://snordirregulars.blogspot.com/', '200', 'live, inactive', 'Quiet since 2011.'),
    ('meditacionesdeuncaballoloco.blogspot.com', 'http://meditacionesdeuncaballoloco.blogspot.com/', '200', 'live, inactive', 'Quiet since 2010.'),
    ('btengineer.blogspot.com', 'http://btengineer.blogspot.com/', '200', 'live, active', 'Rare posts; not archived in this pass.'),
    ('panther6actual.blogspot.com', 'http://panther6actual.blogspot.com/', '200', 'live, active', 'Active wargaming blog; not archived in this pass.'),
    ('battletechreader.blogspot.com', 'http://battletechreader.blogspot.com/', '200', 'live, active', 'Active BattleTech blog; not archived in this pass.'),
    ('brickage.com', 'http://brickage.com/', '200', 'live, inactive', 'Static; last updated 2011; archived 2026-12-16.'),
    ('cbt-italia.50webs.com', 'http://cbt-italia.50webs.com/', '200', 'live, static', 'Static since 2008; archived 2026-12-16.'),
    ('successorstates.com', 'http://successorstates.com/', '200', 'live, static', 'Static page last modified 2018; archived 2026-12-16.'),
    ('battletechmercenaries.jcink.net', 'https://battletechmercenaries.jcink.net/', '429', 'live, read-only archive', 'Read-only old forum behind human verification; last posts 2023; archived via Wayback.'),
    ('battletech-mercenaries.com', 'http://battletech-mercenaries.com/', '200', 'live portal', 'Dynamic login/portal; no dated inactivity found; not archived in static-inactive pass.'),
    ('pryderockindustries.com', 'http://pryderockindustries.com/', '404', 'dead', 'Wayback copy saved 2026-12-18: selected subset of 61 download files and 604 HTML pages of 2,349 items (Wayback slow and rate-limited).'),
    ('ci-n.com/~jcampbel/rpgs/battletech/', 'http://ci-n.com/~jcampbel/rpgs/battletech/', '200', 'live mirror', 'Already covered in docs/archive-org-archaeology-dig.md.'),
    ('mechwarrior3.org', 'http://mechwarrior3.org/', '000', 'no response / unrelated spam', 'No response on 2026-12-16; 2024 Wayback root is unrelated WordPress spam; not archived as BattleTech.'),
    ('ajfroggie.com/battletech/', 'http://www.ajfroggie.com/battletech/', '200', 'live, static', 'Last updated 2007/2010; archived 2026-12-16.'),
    ('www.heavygauss.com', 'https://www.heavygauss.com/', '200', 'live, static', 'Last site update 2024-08-23; archived 2026-12-16.'),
    ('oldbattletech.de', 'https://www.oldbattletech.de/', '200', 'live, active', 'Article comments from June 2026; not static-inactive; not archived.'),
    ('battletech.rpg.hu', 'https://battletech.rpg.hu/', '200', 'live, dynamic', 'Live Mech Factory site with RSS; not static-inactive; not archived.'),
    ('iscs.teamspam.net', 'https://iscs.teamspam.net/', '200', 'live, static', 'Last updated 2003; archived 2026-12-17.'),
    ('geocities.ws/jymset', 'http://www.geocities.ws/jymset/', '200', 'live, static', 'Last modified 2011; archived 2026-12-17 (main and link pages skipped for Star Trek mention).'),
    ('oocities.org/telatheon/BTjapver.htm', 'https://www.oocities.org/telatheon/BTjapver.htm', '200', 'live, static OoCities copy', 'Archived 2026-12-17.'),
    ('oocities.org/tarafuse/battletech.html', 'https://www.oocities.org/tarafuse/battletech.html', '200', 'live, static OoCities copy', 'Archived 2026-12-17.'),
    ('mekwars.org', 'https://www.mekwars.org/', '200', 'live, no longer maintained', 'Main page last modified 2021; archived 2026-12-17.'),
    ('twobt.de', 'http://twobt.de/', '200', 'live, static legacy site', 'Copyright 1998-2010; archived 2026-12-17.'),
    ('kerlin.de/alt/homepage/', 'https://kerlin.de/alt/homepage/', '200', 'live, static', 'Last modified 2012; archived 2026-12-17.'),
    ('marimo.or.jp/~fgmaster/bcg/', 'http://www.marimo.or.jp/~fgmaster/bcg/', '200', 'live, static paused site', 'Archived 2026-12-17.'),
    ('zabutonteihonpo (biglobe)', 'http://www7b.biglobe.ne.jp/~zabutonteihonpo/index.html', '200', 'live, static', 'Last update 2012-09-30; archived 2026-12-17.'),
    ('oruto.s4.xrea.com', 'http://oruto.s4.xrea.com/', '200', 'live, static content', 'Last content change 2014; archived 2026-12-17.'),
    ('eon.ne.jp/~morefun', 'http://www.eonet.ne.jp/~morefun/top.html', '200', 'live, static', 'Last modified 2008; archived 2026-12-17.'),
    ('simonscenturia.narod.ru', 'https://simonscenturia.narod.ru/', '200', 'live, static legacy site', 'Copyright 2002; archived 2026-12-17.'),
    ('ur-battletech.narod.ru', 'https://ur-battletech.narod.ru/', '200', 'live, static legacy site', 'News ends 2004; archived 2026-12-17.'),
    ('rdlrussia.chat.ru/Karty00.html', 'http://rdlrussia.chat.ru/Karty00.html', '200', 'live, static legacy site', 'Updates from 2000; archived 2026-12-17.'),
    ('tech.arrow.jp', 'http://tech.arrow.jp/', '200', 'live, static legacy site', 'Main page last updated 2008, wiki 2012; archived 2026-12-17.'),
    ('cyberramp.net/~robertp/mech/', 'http://www.cyberramp.net/~robertp/mech/', '404', 'dead', 'Wayback copies saved.'),
    ('justplain.com/BattleTechnology/bt.html', 'http://www.justplain.com/BattleTechnology/bt.html', '404', 'dead', 'Wayback copies saved.'),
    ('goldstate.net/~eramey/BMDFrame.HTM', 'http://www.goldstate.net/~eramey/BMDFrame.HTM', '404', 'dead', 'Wayback copies saved.'),
    ('bs-interactive.com/mc/', 'http://www.bs-interactive.com/mc/', '000', 'no response', 'Wayback copies saved.'),
    ('stud.ifi.uio.no/~oysteint/ISMP.html', 'http://www.stud.ifi.uio.no/~oysteint/ISMP.html', '000', 'no response', 'Wayback copy saved.'),
    ('so-net.ne.jp ImperialDog', 'http://www005.upp.so-net.ne.jp/ImperialDog/', '000', 'no response', 'Wayback copies saved.'),
    ('hawkwind.mine.nu/megamek/', 'http://hawkwind.mine.nu/megamek/', '000', 'no response', 'Wayback copy saved.'),
    ('outbound-light.seesaa.net', 'http://outbound-light.seesaa.net/', '404', 'dead', 'Wayback copies saved.'),
    ('classicbattletech.fr', 'http://www.classicbattletech.fr/', '000', 'no response', 'Wayback copies saved.'),
    ('borantec.ch/portal/', 'http://www.borantec.ch/portal/', '000', 'no response', 'Wayback copy saved.'),
    ('battletech.nl', 'http://www.battletech.nl/', '200', 'parked domain', 'Wayback copies saved.'),
    ('classicbattletech.es', 'http://www.classicbattletech.es/', '503', 'dead', 'Wayback copies saved; 112 individual blog post pages, the September 2012 monthly archive page (for the 113th post) and the Spanish Quick-Start Rules PDF archived 2026-12-18.'),
    ('battletech.info', 'http://www.battletech.info/', '000', 'no response', 'Wayback copies saved.'),
    ('battletech.ru/main.php', 'http://www.battletech.ru/main.php', '000', 'no response', 'Wayback copies saved.'),
    ('members.aol.com/fnoor/bos.html', 'http://members.aol.com/fnoor/bos.html', '200', 'old page gone (generic AOL page)', 'Wayback copy saved.'),
    ('mercs.web.fc2.com', 'http://mercs.web.fc2.com/', '200', 'live, active', 'News updated 2026-12-13; not archived.'),
    ('mechforce.de', 'https://mechforce.de/', '200', 'live, active', 'News updated 2026-12-16; Downloads page, Boomslang article and 17 PDFs archived 2026-12-18 (MechForceMech_Boomslang.pdf returns an HTML 404 page at the source; the Boomslang Classic and Alpha Strike record sheets are saved).'),
    ('solaris7.pl', 'https://solaris7.pl/', '200', 'live, active', 'Recent posts from 2025; Polish Downloads category page and five fan files archived 2026-12-18.'),
    ('gunheds-siebengebirge.npage.de', 'http://gunheds-siebengebirge.npage.de/', '404', 'dead', 'No Wayback capture found.'),
    ('mechwarrior.org', 'http://mechwarrior.org/', '200', 'domain repurposed', 'Unrelated casino spam; old content not archived in this pass.'),
    ('dropshipcommand.com', 'http://www.dropshipcommand.com/', '200', 'domain repurposed', 'Dropshipping blog; old content not archived in this pass.'),
    ('virtualworld.com', 'http://www.virtualworld.com/', '200', 'domain parked for sale', 'Old content not archived in this pass.'),
    ('mwda.de', 'http://www.mwda.de/', '200', 'domain repurposed', 'Price comparison page; old content not archived in this pass.'),
    ('battletech.de', 'http://battletech.de/', '200', 'different live site', 'Redirects to Ulisses Spiele; old content not archived in this pass.'),
    ('battletech.at', 'http://www.battletech.at/', '200', 'under construction', 'Placeholder page; old content not archived in this pass.'),
    ('battletech-tw.at', 'http://battletech-tw.at/', '200', 'JavaScript-only page', 'No readable content; not archived in this pass.'),
    ('thudgun.com/BTech/Omnis.html', 'http://www.thudgun.com/BTech/Omnis.html', '000', 'no response', 'Old Omnis page; not archived in this pass.'),
    ('wolvesau.net', 'http://www.wolvesau.net/', '000', 'dead (no response)', 'Old Armageddon Unlimited site; 11 pages archived from Common Crawl CC-MAIN-2018-05.'),
    ('mwuniverse.de', 'http://www.mwuniverse.de/', '000', 'no response', 'Checked Wayback capture was empty; not archived in this pass.'),
    ('mwrealms.com', 'http://www.mwrealms.com/', '403', 'blocked (Cloudflare)', 'Not archived in this pass.'),
    ('mechground.com', 'http://www.mechground.com/', '508', 'server resource limit', 'Not archived in this pass.'),
    ('luckshire.com DakGallery', 'http://www.luckshire.com/flealord/dakgallery/DakGalleryHome.htm', '403', 'blocked (Cloudflare)', 'Not archived in this pass.'),
    ('geocities.ws/CollegePark/4288/battletech/', 'https://www.geocities.ws/CollegePark/4288/battletech/battletech.htm', '200', 'live, static GeoCities copy', 'Last modified 2011; content last updated 1998; archived 2026-12-17.'),
    ('battletechmemorial.com', 'http://battletechmemorial.com/', '200', 'live, static', 'Last modified 2012; 13 main pages archived 2026-12-17 and 14 more pages (news archive, gallery, links, miniatures) archived 2026-12-18.'),
    ('antian.sakura.ne.jp/trpg/trpg_battle.htm', 'http://www.antian.sakura.ne.jp/trpg/trpg_battle.htm', '200', 'live, static', 'Last modified 2004; archived 2026-12-17.'),
    ('mercs.at.infoseek.co.jp', 'http://mercs.at.infoseek.co.jp/', '000', 'dead (old URL)', 'Wayback copies saved; current site mercs.web.fc2.com is active.'),
    ('jadefalconclan.com', 'http://www.jadefalconclan.com/', '000', 'dead', 'Wayback copies saved.'),
    ('thezhukovau.wordpress.com', 'https://thezhukovau.wordpress.com/', '200', 'live, inactive', 'Last post July 2023; pages, 14 Google Drive fan PDFs and 972 more MegaMek files from three public Google Drive folders archived 2026-12-17 and 2026-12-18.'),
    ('mechispania.wordpress.com', 'http://mechispania.wordpress.com/', '410', 'dead', 'Wayback copy saved.'),
    ('battlebunkermallorca.blogspot.com', 'http://battlebunkermallorca.blogspot.com/', '200', 'live, inactive', 'Last post April 2009; archived 2026-12-17.'),
    ('magpage.com/~flynnmj/', 'http://www.magpage.com/~flynnmj/', '000', 'dead', 'Wayback copies saved.'),
    ('battletechfuture.com', 'https://battletechfuture.com/', '200', 'live, active', 'Posts in December 2026; resources page, homebrew rules page, CAZ-series Cazador page, three Gundamtech pages and two linked DOCX files archived 2026-12-17/18.'),
    ('battletechreader.blogspot.com', 'https://battletechreader.blogspot.com/', '200', 'live, active', 'Fan TRO 3063 blog; two posts, four linked od.lk PDFs and two PDFs from the linked Dropbox folder archived 2026-12-17/18.'),
    ('piratepoint.itch.io', 'https://piratepoint.itch.io/', '200', 'live, issues 1-3', 'Free fan fanzines; all seven Digital, Print-Ready and Accessible PDFs plus three issue pages archived 2026-12-17/18.'),
    ('prideanthology.itch.io', 'https://prideanthology.itch.io/', '200', 'live, 2023-2026', 'Free fan anthologies; four PDFs, one record sheet PDF and four issue pages archived 2026-12-17.'),
    ('outreach-fanzine.itch.io', 'https://outreach-fanzine.itch.io/', '200', 'live, Issue 1', 'Free fan anthology; Issue 01 PDF, record sheets PDF and issue page archived 2026-12-17.'),
    ('mechstrategen.de', 'https://mechstrategen.de/en/new-pdf-release-voices-of-the-inner-sphere-70-stories-from-the-world-of-battletech-free-download', '200', 'live, PDF release 2026-09-11', 'Fan story anthology PDF and article archived 2026-12-17; campaigns pages and 11 Alpha Strike campaign PDFs archived 2026-12-18.'),
    ('od.lk TRO 3063 files', 'https://od.lk/d/158106770_NCyWM/RS%20TRO3063%20Mk33.pdf', '200', 'live, file host', 'Four TRO 3063 companion PDFs downloaded 2026-12-17; PQ8 and Making a Fan TRO saved from the linked Dropbox folder on 2026-12-18.'),
    ('ourbattletech.com', 'https://www.ourbattletech.com/', '200', 'live, active', 'Fan alternate-universe and article site; not archived.'),
    ('classicbattletech.freeforums.org', 'http://classicbattletech.freeforums.org/', '403', 'blocked', 'Live site returns HTTP 403; 105 Wayback pages (index, 26 boards and 78 thread pages, 2009-2017) archived 2026-12-18.'),
    ('battletech-newsletter.de', 'http://www.battletech-newsletter.de/', '403', 'blocked by ESET Security', 'Not archived in this pass.'),
    ('solaris7.net/battlenet/', 'http://www.solaris7.net/battlenet/', '500', 'server error', 'Not archived in this pass.'),
    ('www2.ocn.ne.jp/~sibkin/', 'http://www2.ocn.ne.jp/~sibkin/', '000', 'dead', 'Japanese Clan site; not archived in this pass.'),
    ('www61.tcup.com/6127/', 'http://www61.tcup.com/6127/studiokrapp.html', '000', 'dead', 'Japanese BBS page; not archived in this pass.'),
    ('www.kineasblogstop.com', 'http://www.kineasblogstop.com/', '000', 'dead', 'No Wayback capture found.'),
    ('elarbolblanco.com', 'https://www.elarbolblanco.com/', '200', 'different live site', 'Now a bookstore; old BattleTech content not archived.'),
    ('clanhall.de', 'http://www.clanhall.de/', '000', 'dead (DNS fail; 2014 parked/for sale)', 'Wayback copies saved.'),
    ('so-net.ne.jp Irregulars', 'http://www003.upp.so-net.ne.jp/Irregulars/', '000', 'dead (DNS fail)', 'Wayback copies saved.'),
    ('btkurgan.narod.ru', 'http://www.btkurgan.narod.ru/', '404', 'dead (HTTP 404)', 'Wayback copy saved.'),
    ('avatorss.narod.ru', 'https://avatorss.narod.ru/', '404', 'dead (HTTP 404)', 'Wayback copies saved.'),
    ('olenegorsk.murman.ru/bt/btech.html', 'https://olenegorsk.murman.ru/bt/btech.html', '200', 'live, static legacy site', 'Copyright 2000-2003, updates end 2004; archived 2026-12-17.'),
    ('mechwarrior.ru', 'http://mechwarrior.ru/', '200', 'live, static', 'Last modified 2012; content 2003-2004; archived 2026-12-17.'),
    ('falconhussars.narod.ru', 'https://falconhussars.narod.ru/', '200', 'live, static', 'Last update 2003; archived 2026-12-17.'),
    ('solaris7.net', 'http://www.solaris7.net/', '200', 'live, abandoned', 'Last real forum post January 2014; spam links injected; archived 2026-12-17.'),
    ('users.anet.com/~cplkagan/equipment/spheretech/', 'http://users.anet.com/~cplkagan/equipment/spheretech/index.html', '000', 'dead (no response)', 'Wayback copies saved.'),
    ('healey.com.au/~rocky/retro/', 'http://www.healey.com.au/~rocky/retro/', '000', 'dead (no response)', 'Wayback copies saved.'),
    ('battletech3025.com', 'http://www.battletech3025.com/', '000', 'dead (DNS fail)', 'Wayback copies saved.'),
    ('mechwarrior-universe.com', 'http://www.mechwarrior-universe.com/', '000', 'dead (DNS fail)', 'Wayback copies saved.'),
    ('klargia.com/~pds/games/btech.html', 'http://www.klargia.com/~pds/games/btech.html', '404', 'dead (HTTP 404)', 'Wayback copies saved.'),
    ('jadefalcons.com', 'http://www.jadefalcons.com/', '000', 'dead (DNS fail)', 'Wayback copies saved.'),
    ('kerensky.tierranet.com/btech/', 'http://kerensky.tierranet.com/btech/', '000', 'dead (DNS fail)', 'Wayback copies saved.'),
    ('battletech.karelia.ru', 'http://battletech.karelia.ru/', '000', 'dead (timeout)', 'Wayback copies saved.'),
    ('jadefalcon.by.ru', 'http://www.jadefalcon.by.ru/', '200', 'parked domain', 'Wayback copies saved.'),
    ('btbooks.nm.ru', 'http://www.btbooks.nm.ru/', '000', 'dead (DNS fail)', 'Wayback copies saved.'),
    ('nnet.org/~alf/BTech/btech.htm', 'http://www.nnet.org/~alf/BTech/btech.htm', '200', 'dead (redirect to lander)', 'Wayback copies saved.'),
    ('whitehole.demon.co.uk/bme/', 'http://www.whitehole.demon.co.uk/bme/', '000', 'dead (DNS fail)', 'Wayback copies saved.'),
    ('ourbattletech.com', 'https://www.ourbattletech.com/', '200', 'live, active', 'Posts in 2025-2026; not archived.'),
    ('nogutsnogalaxy.net', 'https://nogutsnogalaxy.net/', '200', 'live, active', 'Merchandise shop; active in 2026; not archived.'),
    ('lachozadelorco.foroactivo.com', 'https://lachozadelorco.foroactivo.com/', '200', 'live, active forum', 'Active in 2026; not archived.'),
    ('steelcommand.com', 'http://www.steelcommand.com/', '200', 'different live site', 'Cloudflare page, not old BattleTech site; not archived.'),
    ('invasion.ru', 'https://www.invasion.ru/', '200', 'repurposed', 'Subscription page; not archived.'),
    ('mwowiki.org', 'http://www.mwowiki.org/', '200', 'parked domain', 'Hover parked page; not archived.'),
    ('blackclaws.com', 'http://www.blackclaws.com/', '200', 'repurposed', 'Redirects to Battlefy; not archived.'),
    ('rdl-battletech.ru', 'http://www.rdl-battletech.ru/', '000', 'expired domain', 'Registration expired; 2014 captures are an unrelated computer site.'),
    ('wbu-bt.com', 'http://www.wbu-bt.com/', '000', 'dead (DNS fail)', 'No BattleTech content in captures; not archived.'),
    ('server3.foros.net KearnyFuchida', 'http://server3.foros.net/viewtopic.php?t=423&mforum=KearnyFuchida', '200', 'parked / for sale', 'No usable BattleTech content; not archived.'),
    ('germany.net/teilnehmer/101/9817/', 'http://www.germany.net/teilnehmer/101/9817/', '000', 'dead (timeout)', 'Wayback has only a frameset with missing navigation frame; not archived.'),
    ('starlance.com/mw3/', 'http://www.starlance.com/mw3/', '000', 'dead (DNS fail)', 'Wayback has only a 2001 frameset; not archived.'),
    ('mechwarrior.it', 'http://www.mechwarrior.it/', '000', 'dead (no response)', 'No usable capture; not archived.'),
    ('elarbolblanco.com', 'https://www.elarbolblanco.com/', '200', 'different live site', 'Now a comics/manga shop; old content not available.'),
    ('oldbattletech.de/artikel.php?id=146', 'https://oldbattletech.de/artikel.php?id=146', '200', 'live, active', 'Record sheets article archived 2026-12-17; scenario and fan Mech pages plus 20 scenario zips, 7 PDFs and 19 more custom design ZIP/PDF files archived 2026-12-18.'),
         ('ourbattletech.com/battletech-fan-downloads/', 'https://www.ourbattletech.com/battletech-fan-downloads/', '200', 'live, active', 'Fan download index archived 2026-12-17; earlier selected fan PDFs saved; 2026-12-18 additions: TRO 3063 Print Quality PQ5 and Web Quality WQ7, all 39 campaign maps (18 live, 21 Wayback; 3036-3040 damaged at source), four Kapteyn Universe PDFs, a Kapteyn map, the Dark Falcons novel and three Riding the Dragon maps; all 15 official-era era maps (2571-3130) added on 2026-12-18.'),
    ('battletechfanon.fandom.com', 'https://battletechfanon.fandom.com/', '200', 'live, fan wiki', 'Expanded 2026-12-18: 52 new wiki pages (fan TRO pages, category pages and record sheet collection pages), 150 new files (fan TRO PDFs, Society XTRO and record sheets, Delranes 3059 MegaMek files, 52 individual record sheets and archives); early seven PDFs and seven pages also saved.'),
    ('operation_lancaster Dropbox files', 'https://battletechfanon.fandom.com/wiki/Operation_Lancaster', '200', 'live, fan sourcebook', 'Sourcebook V106 (121 MB), Record Sheets (59 MB) and three more RAR packs (MegaMekLab files, Alpha Strike cards and Art Collection, 529 MB) archived 2026-12-18.'),
    ('drive.google.com Kieran record sheets', 'https://drive.google.com/drive/folders/18chMT5KQApwqgA6UbEZ4ZfwPO2lyJK7C', '200', 'live, public Google Drive folder', '545 custom-layout record sheet PNGs in 21 folders; 425 unique images and two pages archived 2026-12-18.'),
    ('vultureswargamingblog.blogspot.com', 'http://vultureswargamingblog.blogspot.com/2023/05/battletech-modified-layout-mech-record.html', '200', 'live, blog post', 'Vulture blog post linking the Kieran Vincent Rowley custom record sheet Google Drive folder; archived 2026-12-18.'),
    ('outworlds-wastes.jeremylt.org', 'https://outworlds-wastes.jeremylt.org/', '200', 'live, fan campaign site', 'Full rules library (60+ PDFs) and pages from the main and Chaos Campaign sites archived 2026-12-18.'),
         ('files.spawningpool.net', 'https://files.spawningpool.net/docs/Tabletop%20Gamez/Vault%202.0/', '200', 'live, file archive', 'BattleTech magazines (Fanzine Battletech, Argent Fire, BattleTechnology, Commando Quarterly, Future Wars, Mech-Tech Factory, MechForce Quarterly, Shrapnel), mecha content (Mecha Press issue 11, Mecha & Kaiju collection, Mekton, Robotech, Gundam, Evangelion, DragonMech, Heavy Gear, Gear Krieg, Jovian Chronicles and more) and the full official BattleTech [multi] library (1,267 files, 12.6 GB) with directory pages archived 2026-12-18.'),
    ('jaredblando.com', 'https://jaredblando.com/battletech', '200', 'live, fan downloads', 'Alpha Strike Narrative Campaign v1.4, infantry unit card and page archived 2026-12-18.'),
    ('comstar.home.blog', 'https://comstar.home.blog/2021/07/10/a-chaos-campaign-guide-to-betrayal-of-ideas', '200', 'live, fan blog', 'Betrayal of Ideas campaign guide PDF and article archived 2026-12-18.'),
         ('lostastronaut.com', 'https://lostastronaut.com/bt/', '200', 'live, page updated; maps folder 404', 'Three map PDFs (Deep Space Battle Platform, Proctor Crater Dunes, Danielson Crater), three PNG map images and the /bt/ page archived 2026-12-18.'),
    ('smallrealities.com', 'https://smallrealities.com/index.php/battletech/23-battletech-maps', '200', 'live, map gallery', 'Eight map PDFs and gallery page archived 2026-12-18.'),
    ('pdfcoffee.com TRO 2866', 'https://pdfcoffee.com/technical-readout-tro-2866-rise-of-the-scavengers-fan-made-pdf-free.html', '403', 'blocked by Cloudflare', 'Downloaded the same fan PDF from the Sarna.net mirror.'),
    ('sarna.net TRO 2866 mirror', 'https://www.sarna.net/files/download/docs/fan/technical-readout-2866.pdf', '200', 'live, fan file mirror', 'Downloaded 2026-12-17 (50.6 MB) for the TRO 2866 fan PDF; raw PDF kept locally in an ignored folder for now.'),
    ('www.sarna.net Downloads', 'https://www.sarna.net/files/', '200', 'live, active', 'Sarna.net Downloads file archive with 7,943 files (16.1 GB) in 408 directories archived 2026-12-18.'),
    ('docs.google.com TaupeLeader force builder', 'https://docs.google.com/spreadsheets/d/11A5dAp2ClIOsHd6oIrqYBD64dUTNFeMSkEFRAYSHVnU/edit?usp=sharing', '200', 'live, fan spreadsheet', 'Fan-made XLSX and CSV force builder exported 2026-12-17.'),
    ('archive.org BattleTech items', 'https://archive.org/', '200', 'live, active', 'TRO: Syberia, BattleTech TCG scans, Computer BattleTech Milestone 8 and HPR episode 2608 archived 2026-12-18.'),
    ('battletech.pl', 'https://battletech.pl/', '200', 'live, active', 'Download page and Postrach Bielsko-Bialej Mech package archived 2026-12-18.'),
    ('talesfromtheperiphery.org.uk', 'https://www.talesfromtheperiphery.org.uk/', '200', 'live, active', 'Periphery Assault Player and Scenario Packs 2026 v1.3 archived 2026-12-18.'),
    ('wolfsdragoons.com', 'https://wolfsdragoons.com/', '200', 'live, active', '350 Resources page and files archived 2026-12-18.'),
    ('hpgnet.org', 'https://www.hpgnet.org/', '200', 'live, active', 'Independent BattleTech directory; 16 pages archived 2026-12-18.'),
    ('unmech3.org', 'https://unmech3.org/', '200', 'live, active', 'Home page and stable Windows release archived 2026-12-18.'),
    ('victorypointproductions.neocities.org', 'https://victorypointproductions.neocities.org/', '200', 'live, fan project site', 'Instant Action, Chaos March, HexTech Empires, contract and battle report PDFs archived 2026-12-18.'),
    ('colbosch.itch.io', 'https://colbosch.itch.io/mechfall', '200', 'live, fan fiction', 'Mechfall fan fiction page and PDF archived 2026-12-18.'),
    ('francisco-duarte.itch.io', 'https://francisco-duarte.itch.io/', '200', 'live, fan LEGO instructions and fan fiction', 'Blakes War LEGO instruction PDFs and the two-volume Mechwarrior: Living Legends novel archived 2026-12-18.'),

    ('battletech.jeremylt.org', 'https://battletech.jeremylt.org/', '200', 'live, fan project sites', "Custom Atlas and Riever variants, Star League contest Mechs, Alpha Strike Epic, basic artillery, Skirmishers and Mercenary's Pride; 16 pages, 31 PDFs and 25 MegaMek files archived 2026-12-18."),
    ('scottsgameroom.com', 'https://scottsgameroom.com/battletech/', '200', 'live, blog', "Custom Trebuchet, 3059 Medium Class Invitational and Blackjack Ol' Jackie designs; 4 pages and 4 record sheet PDFs archived 2026-12-18."),
    ('builtforwar.blogspot.com', 'http://builtforwar.blogspot.com/', '200', 'live, inactive', 'Built for War fan TRO blog; 74 pages and TRO Preview 2.1 PDF archived 2026-12-18.'),
    ('games.aanhet.net/bt', 'http://games.aanhet.net/bt/', '200', 'live, static legacy site', "Denebola's Warriors custom Mechs and Open-TRO; 35 pages and distance plotter files archived 2026-12-18."),
    ('puntonadir.foroactivo.com', 'https://puntonadir.foroactivo.com/', '200', 'live, active forum', 'Spanish BattleTech forum; fanmechs index thread, two fan Mech boards and all 77 project-board topics plus catalog PDFs archived 2026-12-18.'),
    ('battletechesp.blogspot.com', 'https://battletechesp.blogspot.com/', '200', 'live, inactive', 'All 11 Spanish blog posts archived 2026-12-18.'),
    ('mordel.net custom designs', 'https://mordel.net/tro.php?a=v&fltr=ff.000.Source~Equals~Custom%20Mordel.Net%20Units', '200', 'live, database; login/API key needed', 'Custom Mordel.Net Units database found; unit list and downloads need a free account/API key, so not archived in this pass.'),
    ('jasonschmetzer.com custom support vehicles', 'https://jasonschmetzer.com/battletech-custom-combat-support-vehicles/', 'connection reset', 'blocked / connection reset', 'Custom combat support vehicles article and support_units_a.zip found; server closes the connection and no Wayback capture exists, so not archived.'),
    ('vultureswargamingblog.blogspot.com custom record sheets', 'http://vultureswargamingblog.blogspot.com/2023/05/battletech-modified-layout-mech-record.html', '200', 'live, blog; Google Drive folder', 'Blog post on Kieran Vincent Rowley custom record sheet layouts; linked Google Drive folder not archived in this pass.'),
    ('w.atwiki.jp/battletech', 'https://w.atwiki.jp/battletech/', '200', 'live, unofficial fan wiki', 'Japanese BattleTech rules wiki; 69 pages archived 2026-12-18.'),
    ('clanwolf.net', 'https://www.clanwolf.net/', '200', 'live, active fan club', 'German Clan Wolf fan club; home, viewpages, news, document indexes and 3 PDFs archived 2026-12-18.'),
    ('hpgstation.de', 'https://hpgstation.de/', '200', 'live, active fan news site', 'German BattleTech guides, FAQ, convention reports and category pages archived 2026-12-18.'),
    ('btbooks.ru', 'http://btbooks.ru/', '200', 'live, active Russian fan library and forum', 'Library translation page, articles, rulebook/scenario files and forum workshop threads archived 2026-12-18.'),
    ('conclavedaaventura.blogspot.com', 'https://conclavedaaventura.blogspot.com/', '200', 'live, inactive blog', 'Brazilian Portuguese posts and fan files archived 2026-12-18.'),
    ('campbthist.club', 'https://www.campbthist.club/', '200', 'live, active Brazilian fan campaign', 'Campaign pages and mission posts archived 2026-12-18.'),
    ('fevrierdorian.com', 'https://fevrierdorian.com/carnet/pages/battletech-quick-start-rules-traduction.html', '200', 'live, fan translation page', 'French Quick-Start Rules translation page archived 2026-12-18.'),
    ('papertech.unblog.fr', 'http://papertech.unblog.fr/', 'timeout', 'dead, live site times out', 'Wayback papercraft BattleTech posts archived 2026-12-18.'),
    ('cargad.com', 'https://cargad.com/index.php/2022/06/09/battletech-reglamento-traducido-al-castellano/', '200', 'live, Spanish wargaming site', 'Spanish BattleTech rules translation announcement archived 2026-12-18.'),
    ('elojodelterror.mforos.com Battletech Rising Hispania', 'https://elojodelterror.mforos.com/2152576-battletech-rising-hispania/', '200', 'live forum and public Google Drive folder', 'Spanish fan translation thread, Google Drive folder listing and BattleMech Manual PDF archived 2026-12-18.'),
    ('samlib.ru/s/sejtimbetow_samat_ajdosowich', 'https://samlib.ru/s/sejtimbetow_samat_ajdosowich/mohnatyetopori.shtml', '200', 'live, author-hosted fan fiction', 'Russian fan novella Mokhnatye Topory archived 2026-12-18.'),    ('battletech.huijiwiki.com', 'https://battletech.huijiwiki.com/wiki/首页', '403', 'blocked by Cloudflare', 'Live wiki returns Cloudflare challenge to scripts; 2018 Wayback main page copy archived 2026-12-18.'),
    ('www.gcores.com', 'https://www.gcores.com/', '200', 'live, Chinese game media site', 'GCORES BattleTech/MechWarrior translation articles by ggggffffffff (33 articles) archived 2026-12-18.'),
    ('www.bilibili.com', 'https://www.bilibili.com/read/readlist/rl502005', '200', 'live, Chinese video/article site', 'Bilibili BattleTech/机甲战士-器械装备 translation collection (collection page and 98 articles) archived 2026-12-18.'),
    ('blog.naver.com', 'https://blog.naver.com/', '200', 'live, Korean blog platform', 'Korean BattleTech fan blog posts (3) archived 2026-12-18 via mobile view.'),
    ('github.com/angel606k', 'https://github.com/angel606k/BattleTech-Korean-Localization', '200', 'live, Korean fan localization repos', 'BattleTech and MechWarrior 5: Clans Korean localization repositories archived 2026-12-18.'),
    ('gall.dcinside.com/mgallery?id=mwo', 'https://gall.dcinside.com/mgallery/board/lists?id=mwo', '200', 'live, Korean community gallery', 'BattleTech-MechWarrior minor gallery and localization release post archived 2026-12-18.'),
    ('forum.tribogamer.com', 'https://forum.tribogamer.com/viewtopic.php?t=48817', '200', 'live, Brazilian gaming forum', 'Brazilian Portuguese BATTLETECH translation project thread archived 2026-12-18.'),
    ('fondationdraco.fr', 'https://fondationdraco.fr/category/battletech/', '200', 'live, active French fan site', 'BattleTech category page and all 50 posts archived 2026-12-18.'),
    ('zhuanlan.zhihu.com', 'https://zhuanlan.zhihu.com/p/339824927', '403', 'blocked', 'Chinese Zhihu BattleTech article returned HTTP 403 to scripts; not archived.'),
    ('tieba.baidu.com', 'https://tieba.baidu.com/', '403', 'blocked (security check)', 'Baidu Tieba BattleTech forum returns security check to scripts; not archived.'),
    ('facebook.com/groups/449983991492289', 'https://www.facebook.com/groups/449983991492289', 'login', 'login wall', 'Thai Battletech Thailand Facebook group; only found Thai BattleTech community, requires Facebook login, so not archived.'),
    ('hmong.in.th/wiki/BattleTech', 'https://hmong.in.th/wiki/BattleTech', '200', 'Wikipedia mirror', 'Thai-language Wikipedia mirror article, not fan content; not archived.'),
    ('Indonesian BattleTech sources', 'https://www.google.com/', 'none', 'no fan site found', 'Searches found no Indonesian BattleTech fan site, blog or community page in this pass.'),
    ('www.edgepedia.org', 'https://www.edgepedia.org/battletech', '200', 'live, AI-written encyclopedia', 'Hindi and Arabic Edgepedia BattleTech/MechWarrior/FASA articles (5 each) archived 2026-12-19 with credit under the Edgepedia Community License 1.1.'),
    ('hi.wikipedia.org / ar.wikipedia.org BattleTech', 'https://en.wikipedia.org/wiki/BattleTech', '200', 'no Hindi or Arabic article', 'The English BattleTech article lists 12 language editions; none are Hindi, Arabic or other Indian languages.'),
    ('amazon.in Hindi BattleTech listings', 'https://www.amazon.in/', '200', 'live, commercial product listings', 'Hindi auto-translated pages for official Catalyst Game Labs BattleTech products found; not archived as commercial listings.'),
    ('Indian-language BattleTech search', 'https://www.bing.com/', 'none', 'no other Indian-language content found', 'Searches in Hindi, Bengali, Tamil, Telugu, Marathi, Urdu, Punjabi, Gujarati, Kannada, Malayalam, Odia and Assamese found only Edgepedia Hindi articles and Amazon.in product listings; no fan sites, wikis or Hindi videos.'),
    ('Arabic BattleTech search', 'https://www.bing.com/', 'none', 'no Arabic fan content found', 'Searches found Edgepedia Arabic articles only; no Arabic fan sites, forums, blogs or videos, and Arabic Wikipedia has no BattleTech article.'),
    ('btbr.com.br', 'https://btbr.com.br/', '200', 'live, single-page JavaScript app', 'Battletech Brasil moved from btbr.club to btbr.com.br; the current app returns only a JavaScript shell to scripts, so the old btbr.club WordPress pages were saved from Wayback captures (2024-2026).'),
    ('btbr.club', 'https://btbr.club/', 'SSL error / parked redirect', 'old domain moved', 'btbr.club redirects to ww38.btbr.club with an SSL error; archived pages are Wayback copies.'),
    ('ludopedia.com.br BattleTech topic', 'https://ludopedia.com.br/topico/94028/battletech-guia-completo-para-iniciantes', '403', 'blocked by Cloudflare', 'Brazilian BattleTech beginner guide thread (95 messages); live site returns a Cloudflare challenge, no Wayback capture found, so not archived.'),
    ('lostechlatam.miraheze.org', 'https://lostechlatam.miraheze.org/wiki/Main_Page', '403', 'blocked by Cloudflare, dormant wiki', 'Latin America-wide Spanish BattleTech fan wiki (not country-specific); live site returns a Cloudflare challenge and no Wayback capture found, so not archived.'),
    ('podcasters.spotify.com BungleTech', 'https://podcasters.spotify.com/pod/show/bungletech', '200', 'live, podcast page (redirects to Spotify web player)', 'Calgary, Alberta fan podcast BungleTech (about 50 episodes); audio/streaming page, not archived.'),
    ('meetup.com Toronto Lakeshore Battletech Meetup', 'https://www.meetup.com/queens-quay-battletech-meetup/', '200', 'live, Meetup group page', 'Toronto fan meetup listing (39 members); platform listing, not archived.'),
    ('facebook.com Canadian BattleTech groups', 'https://www.facebook.com/groups/battletechvancouver/', 'login', 'login wall', 'Canadian groups (Battletech Vancouver, Southern Ontario Battletech Society, Toronto Downtown Batchall) exist but Facebook returns a login or error page to scripts; not archived.'),
    ('African-language BattleTech search', 'https://www.google.com/', 'none', 'no African-language fan content found', 'Searches in Swahili, Amharic, Hausa, Yoruba, Igbo, Zulu, Xhosa, Afrikaans, Somali, Shona, Chichewa, Kinyarwanda, Oromo, Tigrinya, Wolof, Setswana, Sesotho and Malagasy, with African country names, found no African-language BattleTech, MechWarrior or Alpha Strike fan sites, wikis, blogs, forums or channels; only English-language posts on global platforms by South African fans and retail listings.'),
    ('r/battletech South Africa thread', 'https://www.reddit.com/r/battletech/comments/10mineg/battletech_and_south_africa/', '200', 'global Reddit thread, English', 'South African fan thread; global platform post only, not a standalone site; not archived.'),
    ('Mexico, Central America and Caribbean BattleTech search', 'https://www.google.com/', 'none', 'no fan site found', 'Searches in Spanish and English for Mexico, Guatemala, Costa Rica, Panama, Cuba, Dominican Republic and Puerto Rico found no BattleTech or MechWarrior fan site; Spanish-language BattleTech sites found are Spain-based (Punto Nadir, Battletech Rising Hispania and others).'),
    ('Andean countries BattleTech search', 'https://www.google.com/', 'none', 'no fan site found', 'Searches for Colombia, Venezuela, Ecuador, Peru, Bolivia, Guyana and Suriname found no BattleTech or MechWarrior fan site, blog, forum or channel; only stores and clubs without BattleTech content.'),
    ('Uruguay, Paraguay and French Guiana BattleTech search', 'https://www.google.com/', 'none', 'no fan site found', 'Searches found only retail listings, no BattleTech or MechWarrior fan site, blog, forum or channel.'),
    ('Quebec French-language BattleTech search', 'https://www.google.com/', 'none', 'no French-Canadian fan site found', 'Searches for Quebec and Montreal French-language BattleTech clubs, forums and sites found none; French-language BattleTech sites found are France-based (Fondation Draco and fevrierdorian.com).'),
    ('mechforceuk.org', 'http://www.mechforceuk.org/', '000', 'dead (original MFUK site)', 'Domain offline; all 30 HTML pages and 5 images recovered from 2000-2001 Wayback captures.'),
    ('archive.today mechforceuk.org', 'https://archive.ph/newest/http://www.mechforceuk.org/', '200', 'no results', 'Checked in the sidebar browser; archive.today has no captures of mechforceuk.org.'),
    ('mechforce.co.uk', 'http://www.mechforce.co.uk/', '000', 'no response / unrelated', 'No response on HTTP or HTTPS; not the MechForce UK club site.'),
    ('mechforceuk.com', 'http://www.mechforceuk.com/', '000', 'no response', 'No response on HTTP or HTTPS.'),
    ('mechforceuk.net', 'http://www.mechforceuk.net/', '000', 'no response', 'No response on HTTP or HTTPS.'),
    ('mfuk.co.uk', 'http://www.mfuk.co.uk/', '000', 'no response', 'Connection timed out.'),
    ('mfuk.org.uk', 'https://mfuk.org.uk/', '200', 'unrelated live site', 'Live site is the Moawin Foundation UK, not a BattleTech or MechForce UK site.'),
    ('mechforce.org', 'http://www.mechforce.org/', '000', 'no response', 'No response on HTTP.'),
    ('mechforce.net', 'http://www.mechforce.net/', '404', 'dead', 'HTTP 404.'),
    ('ralparthaeurope.co.uk', 'http://www.ralparthaeurope.co.uk/', '200', 'live commercial site', 'Ral Partha Europe commercial miniatures shop; not a fan archive and not archived.'),
    ('UK Web Archive mechforceuk.org', 'https://www.webarchive.org.uk/archive/2001/http:/www.mechforceuk.org/', '200', 'replay shell only', 'UK Web Archive replay returns a generic loading frame; no MFUK captures were found.'),
    ('Flames of Vengence non-BattleTech sections', 'http://www.flames-of-vengence.co.uk/', 'Wayback', 'skipped unrelated sections', 'White Dwarf, Warhammer, D&D, Silent Death, Full Thrust, BFG, Dirties II, Dragon Warriors, Lone Wolf, Stargrunt II and Fighting Fantasy sections, 4 Windows EXE updates and non-BattleTech product reviews were skipped.'),
    ('Flames of Vengence and SalCrump images', 'Wayback', 'Wayback', 'partial download after slower retry', f'After the slower single-worker retry with 7-second spacing and backoff, {_flames_images} of 651 Flames of Vengence gallery images and {_salcrump_images} of 134 SalCrump gallery images downloaded cleanly and were added (plus the 5 MFUK site images); {651 - _flames_images} Flames and {134 - _salcrump_images} SalCrump images still failed with HTTP 429/503 rate limits and were not downloaded. The HTML pages, MFUKMechs design pages and fan files are saved.'),
    ('OneDrive and Google Drive links on ComStar blog', 'https://1drv.ms/', '200', 'external links not archived', '24 OneDrive links, 1 Google Drive folder and 1 dead Dropbox PDF link on ComStar blog posts were not downloaded; the post pages are saved. One other Dropbox PDF was recovered through dl.dropboxusercontent.com.'),
    ('UK YouTube, Facebook and Discord', 'https://www.youtube.com/', 'none', 'external platforms not archived', 'UK YouTube channels, Facebook group and Discord servers linked from UK community pages were not archived; only public web pages and fan files were saved.'),
    ('MechForce UK ComNet and sourcebooks', 'C:/repo/JBTIICRework/magazines/ComNet', 'local', 'already held elsewhere', 'ComNet issues 1-17 and 25-47 plus Clan Force and Inbound scans are already in JBTIICRework; issues 18-24 are missing.'),
    ('Exa MCP web_search_exa UK leads', 'https://mcp.exa.ai/mcp', '200', 'server and tool worked; leads filtered', 'Tested with the trial API key; 4 UK searches returned held sites (Sarna, Tales From The Periphery, ComStar, HPGnet), local duplicates (MekTek scans in JBTIICRework, MFUK PDFs in the Sarna archive) and new leads. The exclusion text in objective was only partly effective, so every result was checked against manifest_pages.csv and local libraries before adding pages.'),
    ('Exa MCP web_search_advanced_exa excludeDomains', 'https://mcp.exa.ai/mcp?tools=web_search_advanced_exa', '200', 'excludeDomains and GB location applied', 'Advanced search excluded 39 held, commercial and official domains and set userLocation to GB; 15 results returned, mostly generic personal blogs with no confirmed UK location, a Castos duplicate of Tales From The Periphery and US podcasts; no further unique UK source was added.'),
    ('Exa leads already held', 'C:/repo/JBTIICRework/magazines/Mektek', 'local', 'already held; not duplicated', 'MekTek issues 1-4 are already in JBTIICRework/magazines/Mektek; MFUK magazine PDFs are already in the Sarna manifest; ComNet issues 1-17 and 25-47 are already in JBTIICRework. None were copied again.'),
    ('Exa commercial and official leads', 'https://www.battletech.com/forums/', '200', 'stores, event listings and official forum threads skipped', 'Dice & A Slice, The Mug and Meeple, GR: Meme Team, AllEvents, official BattleTech forum UK threads and Castbox/podcast listing pages were checked and skipped as commercial, event listing, official forum or platform pages.'),
    ('Exa other leads checked', 'https://www.oldbattletech.de/artikel.php?id=166', '200', 'not added', 'Old BattleTech Fanzeitschriften article (German overview; Old BattleTech is already archived), Vulture\'s Wargaming Blog TftP post, Terminus Omega, The Responsible One, Hrothgar\'s Shed and other generic personal blogs were checked; only the new UK pages listed in SITES were added.'),
    ('Exa MCP European country searches', 'https://mcp.exa.ai/mcp', '200', '15 countries searched; leads filtered', 'Used web_search_advanced_exa with excludeDomains and country userLocation for France, Germany, Italy, Spain, the Netherlands, Sweden, the Czech Republic, Portugal, Austria, Switzerland, Belgium, Denmark, Norway and Finland; Poland advanced search returned 0, so basic web_search_exa was used and raw SSE results were decoded. Results were checked live and filtered against manifest_pages.csv and local libraries; 21 live fan sites and 126 pages added.'),
    ('Goblins.net forum threads', 'https://www.goblins.net/', '403', 'blocked; article and family page saved', 'Goblins.net forum threads returned HTTP 403; the accessible BattleTech article and game family page were saved.'),
    ('mechfan.mastertopforum.eu', 'http://mechfan.mastertopforum.eu/', '403', 'Cloudflare blocked', 'French forum returned HTTP 403 Cloudflare challenge; not archived.'),
    ('Tapatalk classicbattletech group', 'https://www.tapatalk.com/groups/classicbattletech/', '403', 'blocked', 'Tapatalk group returned HTTP 403; not archived.'),
    ('okoun.cz BattleTech board', 'https://www.okoun.cz/boards/battletech', '403', 'blocked', 'Czech board returned HTTP 403; not archived.'),
    ('zatrolene-hry.cz', 'https://www.zatrolene-hry.cz/', '403', 'blocked', 'Czech games site returned HTTP 403; not archived.'),
    ('gry-planszowe.pl thread 13768', 'https://www.gry-planszowe.pl/viewtopic.php?t=13768', '403', 'Cloudflare blocked', 'Polish forum thread returned Cloudflare challenge; not archived.'),
    ('Tabletop tournament and event listings', 'https://www.tabletopturniere.de/', '200', 'event listing threads skipped', 'Single event or listing threads on tabletopturniere.de, tablettoptournaments.net, longshanks.org, labsk and darkstone were checked but skipped as event listings.'),
    ('black-book-editions.fr forum', 'https://www.black-book-editions.fr/', '200', 'commercial publisher forum skipped', 'French BattleTech publisher forum checked and skipped as commercial/official.'),
    ('seekgo.de, datrollskingdom.de and dreid.nl', 'https://seekgo.de/', '200', 'Wikipedia copy, shop or thin pages skipped', 'seekgo.de is a Wikipedia copy; datrollskingdom.de and dreid.nl are shop or thin pages; none archived.'),
    ('battletechhq.com', 'https://battletechhq.com/', '200', 'archived in Australia/New Zealand pass', 'Australian BattleTech Down Under community site; all 95 sitemap content pages saved on 2026-12-19.'),
    ('European label and empty pages', 'http://psbwar.blogspot.com/search/label/Battletech', '200', 'skipped', 'Mixed An Old Belgian Otaku label page (includes unrelated posts) and empty Borsuczy warsztat Battletech label page were skipped; only BattleTech posts and label pages with BattleTech posts were kept.'),
    ('Exa MCP Australia and New Zealand searches', 'https://mcp.exa.ai/mcp', '200', 'AU and NZ searched; leads filtered', 'Used web_search_advanced_exa with excludeDomains and userLocation AU and NZ across general, city, domain and legacy queries. Results were checked live and filtered against manifest_pages.csv and local libraries; 9 live fan sites and 215 pages added. Old Australian sites wolvesau.net and healey.com.au RetroTech were already archived.'),
    ('GP Forums New Zealand threads', 'https://www.gpforums.co.nz/who-plays-what-t272045.html', '403', 'Cloudflare blocked live; Wayback captures partly playable', 'Live site returned HTTP 403 Cloudflare. Wayback CDX lists 2023-04-29/30 captures of Who Plays what? (pages 1-3), NZ Clubs, Ironwind Metals, NZ Tournaments and Board dead?, but playback returns HTTP 404/503; two replayable threads (Battletech Novels and Battlemech game thingie) were saved.'),
    ('GP Forums blocked threads archive retry', 'https://www.gpforums.co.nz/who-plays-what-t272045.html', '403', 'archive.today no results; Common Crawl rate-limited', 'Checked on 2026-12-19 for Who Plays what? (pages 1-3), NZ Clubs and Ironwind Metals. Wayback availability API listed 2023-04-29/30 snapshots but replay returned HTTP 404 or HTTP 503. Archive.today in the sidebar browser returned no results for all five exact URLs (who-plays-what-t272045.html, its -s25 and -s50 pages, nz-clubs-t272591.html and ironwind-metals-t341210.html); a prefix search asked for a CAPTCHA. Common Crawl 2023-2026 index retry: collections CC-MAIN-2026-51 through 2026-04 mostly returned no captures, with some HTTP 504 replies; then the index service rate-limited this connection (HTTP 503 and connection timeouts), so CC-MAIN-2025-51 and older timed-out collections could not be rechecked. Arquivo.pt returned 0 results and Memento returned 404 or timed out. No raw HTML was saved.'),
    ('Exa MCP Philippines and Southeast Asia searches', 'https://mcp.exa.ai/mcp', '200', 'PH and SEA searched; leads filtered', 'Used web_search_advanced_exa with userLocation PH, MY, ID, TH and VN and neutral regional queries. Results were checked live and filtered against manifest_pages.csv; 5 live fan sites and 62 pages added: Classic Battletech in Singapore! (38 pages), A Singaporean Battletech Blog (16), Life and Times of a Philippine Gamer (3), Adeptus Malaysia (4) and Thunderhead Studio Battlescapes community article From the Philippines (1). Thailand returned 0 results; no standalone Indonesia, Thailand or Vietnam fan site was found.'),
    ('Philippines and Southeast Asia leads skipped', 'https://www.battletech.com/forums/index.php/topic,82099.0.html', '200', 'official forum, events, stores, social and non-BattleTech blogs skipped', 'Official BattleTech forum threads (Battletech in Manila, Iron Riders Cup Cebu, Battletech Singapore and Malaysia Gladius Games), the MWO South East Asia thread, Longshanks/AllEvents/StayHappening/HappeningNext event pages, hobby stores (J\'s Hobby Shop, Green Gate Hobbies, GGs Hobby, Hobby Factory, Nerd Haven Games, The Hidden Lair, Bel Air Games and others), Facebook/Discord/Steam pages and the Thunderhead Studio store pages were skipped. milocopy.weebly.com is an original game inspired by BattleTech, LANCER and Strike! RPG; Barangay Samurai and WMH Philippines are Warmachine blogs with no BattleTech pages. None were archived.'),
    ('Victoria Wargames Calendar (vicwarcal.com)', 'https://vicwarcal.com/', '429', 'unavailable / rate-limited', 'Exa search found Victorian wargaming club and event pages on vicwarcal.com; live site returned HTTP 429 and a website unavailable page; not archived.'),
    ('Nunawading past event pages', 'https://nwa.org.au/event/battletech-operation-demon-star/', '404', 'event pages now 404', 'Two NWA BattleTech event URLs returned HTTP 404; the same events are recorded in the saved NWA blog wrap-up posts.'),
    ('New Zealand and Australian clubs without BattleTech pages', 'https://www.nswc.org.nz/', '200', 'no BattleTech pages; commercial and social pages skipped', 'North Shore Wargames Club, Kiwidave gaming wiki and Kiwi Alliance of Gamers had no BattleTech pages; Hobby Master, Iron Knight Gaming, Card Merchant, SmartfoxNZ, The Hall of Heroes, Alpha Gaming, Tactics WA and alphastrike.com.au were commercial and skipped; Longshanks and Huddle event listings, Facebook, Reddit, Discord and YouTube were not archived.'),
    ('Classic Battletech Auckland', 'https://mharrisondev.github.io/auckland-battletech/', '200', 'archived in New Zealand follow-up', 'Live single-page Classic BattleTech club page for the AMC Classic Battletech Players at Hobby Master, Penrose, Auckland; saved 2026-12-19.'),
    ('New Zealand club follow-up checks', 'https://www.christchurchwargaming.co.nz/', '200', 'no new BattleTech pages; commercial and social pages skipped', 'Christchurch Wargaming Club, North Shore Wargames Club, Auckland City Guard blog, Hamilton Immortals (live 404; old site had no BattleTech content) and the old chchwargaming.org.nz forum had no BattleTech pages; Hobby Master Randall Bills event page was commercial; Battletech NZ, BattleTech Downunder and AMC Facebook groups, Discords and YouTube channels were not archived; The Valhalla Club podcast is based in Colorado; no other New Zealand BattleTech club or forum page was found.'),
    ('Exa MCP fanzine and fan content searches', 'https://mcp.exa.ai/mcp', '200', '24 searches run; leads filtered', 'Used the hosted Exa MCP endpoint on 2026-12-20 with the keyless web_search_exa tool (the keyless endpoint offered only web_search_exa and web_fetch_exa, not web_search_advanced_exa or key fields). 24 natural-language searches in three batches covered BattleTech fanzines and fan magazines, fan TROs, fan fiction, fan rules, custom designs, old webring and Geocities pages, fan art, fan comics, play-by-mail, regional blogs and fan newsletters. Every result was filtered against manifest_pages.csv and local libraries; 27 new live fan sites and 235 items were added.'),
    ('Exa fanzine leads already held', 'https://www.sarna.net/files/media/magazines/', '200', 'already archived or held; not duplicated', 'Exa returned Sarna.net magazines, Old BattleTech Fanzeitschriften downloads, BattleInt ComNet and MFUK pages and OurBattleTech fanbooks already in this archive, MekTek issues in JBTIICRework and official Shrapnel and BattleTechnology pages; none were copied again.'),
    ('Old webring and old-host sites retry (2026-12-20)', 'http://kdbx2.tripod.com/', '000', 'DNS dead; Wayback copies saved', 'Tripod and Angelfire DNS still fails (NXDOMAIN for kdbx2.tripod.com, www.angelfire.com, rabidwolverine7.tripod.com, graybandit0.tripod.com, speck2900.tripod.com, ziprpg.tripod.com, mechheadpodcast.tripod.com and www.tripod.com). Wayback was back online: Wayback copies saved for kdbx2.tripod.com (174 pages), graybandit0.tripod.com (71), rabidwolverine7.tripod.com (7), ziprpg.tripod.com (18), speck2900.tripod.com (6), angelfire.com/mi/lordkhyron (2) and angelfire.com/fang/dyrewolfes_den (45). mechheadpodcast.tripod.com has no Wayback captures; fluency.paintedtarget.org was not retried in this old-host pass.'),
    ('AOL member pages not recoverable (2026-12-20)', 'http://members.aol.com/OvKhan/', '000', 'AOL redirects to portal; only 404 captures', 'members.aol.com and hometown.aol.com old pages now redirect to https://www.aol.com/. Wayback captures for members.aol.com/OvKhan/, /Slicer962/ and /mercsguild/boards/btech/ are AOL Hometown page-not-found pages; members.aol.com/Weenydude/BATTLETECH.html has no captures; members.aol.com/mschwaab/ (54 pages) and mercsguild/fms/mechlab/ (Mechlab) were saved; the only 3025p4.htm capture is an AOL 404 page.'),
    ('FortuneCity old sites retry (2026-12-20)', 'http://cyberhawk1.fortunecity.ws/', '200', 'moving-in placeholder; no Wayback capture', 'cyberhawk1.fortunecity.ws loads only a moving-in placeholder; Wayback has no captures for cyberhawk1.fortunecity.ws or cyberhawk1.fortunecity.com. aivincen.fortunecity.ws was already archived in the Exa pass; other FortuneCity .ws leads from Exa had no Wayback captures and were not archived.'),
    ('Exa fanzine and fan leads skipped', 'https://battletechfanonwiki.miraheze.org/wiki/Category:Fan_Technical_Readouts', '403', 'blocked, commercial, platform or non-BattleTech leads skipped', 'The Miraheze BattleTech Fanon Wiki and Lostech Wiki returned HTTP 403 bot protection; battletech.rpg.hu is a JavaScript-only Mech Factory application; Banzaidyne APAGear II is a general mecha RPG fanzine with no BattleTech content; pdfcoffee and the already-archived Battletech Fanon Wiki were skipped; Dropbox, MediaFire, Google Drive, OneDrive and od.lk links, itch.io, Scribd, Yumpu, DeviantArt, private Discord invites and the Whately Academy and TV Tropes pages were not archived. Commercial shops, official forum threads and social media were skipped; the sorrowclown.de directory returns HTTP 403 but its Commando Quarterly PDF downloaded directly.'),
]


def decode_html_bytes(data, enc):
    """Decode raw HTML. Old Japanese pages such as bcg3025 declare Shift_JIS
    but contain CP932 extension bytes; try CP932 when strict Shift_JIS fails."""
    candidates = ('shift_jis', 'cp932') if enc == 'shift_jis' else (enc,)
    for candidate in candidates:
        try:
            return data.decode(candidate)
        except (UnicodeDecodeError, LookupError):
            continue
    return None


def read_html(path):
    data = open(path, 'rb').read()
    m = re.search(rb'charset=["\']?\s*([a-zA-Z0-9_-]+)', data[:6000], re.I)
    if m:
        enc = m.group(1).decode('ascii', 'ignore').lower()
        enc = {'x-sjis': 'shift_jis', 'sjis': 'shift_jis', 'shift_jis': 'shift_jis',
               'windows-31j': 'cp932', 'ms932': 'cp932', 'cp932': 'cp932',
               'euc-jp': 'euc_jp', 'euc_jp': 'euc_jp',
               'windows-1251': 'cp1251', 'cp1251': 'cp1251'}.get(enc)
        if enc:
            decoded = decode_html_bytes(data, enc)
            if decoded is not None:
                return decoded
    try:
        return data.decode('utf-8')
    except UnicodeDecodeError:
        fallbacks = ('cp1251', 'cp1252') if os.path.basename(os.path.dirname(path)) in ('btkurgan', 'battletech_karelia', 'jadefalcon_by', 'samlib_ru') else ('cp1252', 'cp1251')
        for candidate in fallbacks:
            try:
                return data.decode(candidate)
            except UnicodeDecodeError:
                continue
        return data.decode(fallbacks[0], errors='replace')


def html_text(s):
    s = re.sub(r'<(script|style|head|noscript)[^>]*>.*?</\1>', ' ', s, flags=re.S | re.I)
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'</t[dh]>', ' | ', s, flags=re.I)
    s = re.sub(r'<br\s*/?>', '\n', s, flags=re.I)
    s = re.sub(r'</(p|div|tr|li|h[1-6]|table|blockquote|pre|dt|dd|title)>', '\n', s, flags=re.I)
    s = re.sub(r'<(p|div|tr|li|h[1-6]|table|blockquote|pre|dt|dd|title)[^>]*>', '\n', s, flags=re.I)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s)
    lines = []
    for line in s.splitlines():
        line = re.sub(r'[ \t\r\f\v]+', ' ', line).strip()
        if line:
            lines.append(line)
    return '\n'.join(lines)


def strip_html_fragment(fragment):
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', fragment)).split())


def build_solaris7_unit_csvs():
    """Parse the saved Solaris7 Unit Technical Readout pages into archive CSVs."""
    entries = []
    for entry in PAGES:
        if entry[0] == 'solaris7' and 'TRO/Unit/UnitList.asp' in entry[2]:
            m = re.search(r'[?&]page=(\d+)', entry[2])
            page_no = int(m.group(1)) if m else 1
            entries.append((page_no, entry))
    entries.sort(key=lambda item: item[0])

    rows = []
    for page_no, entry in entries:
        site, filename, source_url, ts, title, note = entry[:6]
        raw_path = os.path.join(ROOT, 'pages', site, filename)
        raw = read_html(raw_path)
        for tr in re.findall(r'<tr[^>]*class=["\'](?:MainRow|AltRow)["\'][^>]*>(.*?)</tr>', raw, re.S | re.I):
            cells_html = re.findall(r'<td[^>]*>(.*?)</td>', tr, re.S | re.I)
            if len(cells_html) != 7:
                continue
            unit_match = re.search(r'UnitInfo\.asp\?ID=(\d+)', tr, re.I)
            if not unit_match:
                continue
            owner_match = re.search(r'MemberProfile\.asp\?ID=(\d+)', tr, re.I)
            cells = [strip_html_fragment(cell) for cell in cells_html]
            unit_id = unit_match.group(1)
            owner_id = owner_match.group(1) if owner_match else ''
            rows.append({
                'list_page': str(page_no),
                'unit_id': unit_id,
                'unit_name': cells[0],
                'faction': cells[1],
                'owner': cells[2],
                'owner_member_id': owner_id,
                'members': cells[3],
                'views': cells[4],
                'reviews': cells[5],
                'posted': cells[6],
                'unit_url': f'http://www.solaris7.com/TRO/Unit/UnitInfo.asp?ID={unit_id}',
                'owner_url': f'http://www.solaris7.com/Members/MemberProfile.asp?ID={owner_id}' if owner_id else '',
                'archive_page': f'pages/{site}/{filename}',
                'capture_timestamp': ts,
            })

    # The 2011 list is the target. Where a unit appears in both the 2007 page 1
    # capture and the 2011 pages, keep the 2011 row: unit ID 84 moved from page 1
    # (Unaffiliated) to page 15 (SLDF 2750).
    newest = {}
    for row in rows:
        current = newest.get(row['unit_id'])
        if current is None or row['capture_timestamp'] > current['capture_timestamp']:
            newest[row['unit_id']] = row
    rows = [row for row in rows if newest[row['unit_id']] is row]

    with open(os.path.join(ROOT, 'data', 'solaris7_custom_units.csv'), 'w', encoding='utf-8', newline='') as f:
        fieldnames = ['list_page', 'unit_id', 'unit_name', 'faction', 'owner', 'owner_member_id',
                      'members', 'views', 'reviews', 'posted', 'unit_url', 'owner_url',
                      'archive_page', 'capture_timestamp']
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows)

    factions = defaultdict(int)
    owners = defaultdict(lambda: {'ids': set(), 'count': 0, 'pages': set()})
    for row in rows:
        factions[row['faction']] += 1
        owner = owners[row['owner']]
        if row['owner_member_id']:
            owner['ids'].add(row['owner_member_id'])
        owner['count'] += 1
        owner['pages'].add(int(row['list_page']))

    faction_rows = [
        {'faction': name, 'custom_unit_count': count}
        for name, count in sorted(factions.items(), key=lambda item: (-item[1], item[0].lower()))
    ]
    with open(os.path.join(ROOT, 'data', 'solaris7_unit_factions.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['faction', 'custom_unit_count'])
        w.writeheader()
        w.writerows(faction_rows)

    owner_rows = []
    for name, info in sorted(owners.items(), key=lambda item: (-item[1]['count'], item[0].lower())):
        ids = sorted(info['ids'], key=int)
        owner_rows.append({
            'owner': name,
            'owner_member_ids': '; '.join(ids),
            'owner_urls': '; '.join(f'http://www.solaris7.com/Members/MemberProfile.asp?ID={owner_id}' for owner_id in ids),
            'custom_unit_count': info['count'],
            'list_pages': ', '.join(str(page) for page in sorted(info['pages'])),
        })
    with open(os.path.join(ROOT, 'data', 'solaris7_unit_owners.csv'), 'w', encoding='utf-8', newline='') as f:
        fieldnames = ['owner', 'owner_member_ids', 'owner_urls', 'custom_unit_count', 'list_pages']
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(owner_rows)

    return len(rows), len(faction_rows), len(owner_rows)


def extract_pdf_text(path):
    try:
        proc = subprocess.run(['pdftotext', '-layout', path, '-'], capture_output=True)
    except FileNotFoundError:
        raise SystemExit('pdftotext is required to extract PDF text: ' + path)
    if proc.returncode != 0:
        err = proc.stderr.decode('utf-8', 'replace')
        first = next((line.strip() for line in err.splitlines() if line.strip()), 'unknown error')
        return f'PDF text extraction failed (pdftotext exit {proc.returncode}): {first}\nThe archived PDF is damaged or has an invalid cross-reference table.'
    text = proc.stdout.decode('utf-8', 'replace').replace('\f', '\n\n').strip()
    letters = sum(1 for c in text if c.isalpha())
    if len(text) < 50 or letters / max(1, len(text)) < 0.35:
        # Fonts without a text map can make pdftotext emit punctuation only.
        # Try PyMuPDF and keep its text when it has more real letters.
        try:
            import pymupdf
            doc = pymupdf.open(path)
            alt = '\n\n'.join(page.get_text() for page in doc).strip()
            doc.close()
        except Exception:
            alt = ''
        alt_letters = sum(1 for c in alt if c.isalpha())
        if alt_letters > letters * 1.2:
            return alt
    return text


def extract_plain_text(path):
    site = os.path.basename(os.path.dirname(path))
    data = open(path, 'rb').read()
    prefs = {
        'antian': ('cp932', 'utf-8-sig', 'cp1252'),
        'fnoor_bos': ('utf-8', 'cp1252'),
        'btbooks_nm_ru': ('utf-8-sig', 'cp1251', 'cp1252'),
        'battletech_force_builder': ('utf-8-sig', 'utf-8', 'cp1252'),
    }.get(site, ('utf-8-sig', 'utf-8', 'cp1252', 'cp1251'))
    for enc in prefs:
        try:
            return data.decode(enc)
        except UnicodeDecodeError:
            continue
    return data.decode(prefs[0], errors='replace')


def rtf_to_text(raw):
    """Small RTF to text converter for the RDL_NEMO fan documents."""
    m = re.search(r'\\ansicpg(\d+)', raw)
    cp = 'cp' + m.group(1) if m else 'cp1252'
    cur = []
    stack = [False]
    i = 0
    n = len(raw)
    skip_words = {'fonttbl', 'colortbl', 'stylesheet', 'info', 'pict', 'object',
                  'header', 'footer', 'listtable', 'listoverridetable', 'rsidtbl',
                  'generator', 'themedata', 'latentstyles'}
    while i < n:
        c = raw[i]
        if c == '{':
            stack.append(stack[-1]); i += 1; continue
        if c == '}':
            if len(stack) > 1:
                stack.pop()
            i += 1; continue
        if c == '\\':
            i += 1
            if i >= n:
                break
            d = raw[i]
            if d == '*':
                stack[-1] = True; i += 1; continue
            if d in '\\{}':
                if not stack[-1]:
                    cur.append(d)
                i += 1; continue
            if d == "'":
                hx = raw[i + 1:i + 3]
                if len(hx) == 2 and all(ch in '0123456789abcdefABCDEF' for ch in hx):
                    if not stack[-1]:
                        try:
                            cur.append(bytes([int(hx, 16)]).decode(cp, 'replace'))
                        except LookupError:
                            cur.append(bytes([int(hx, 16)]).decode('cp1252', 'replace'))
                i += 3; continue
            if d in '~-_':
                if not stack[-1] and d == '~':
                    cur.append(' ')
                i += 1; continue
            m = re.match(r'([a-zA-Z]+)(-?\d+)? ?', raw[i:])
            if not m:
                i += 1; continue
            word, arg = m.group(1), m.group(2)
            i += m.end()
            if word in skip_words:
                stack[-1] = True; continue
            if stack[-1]:
                continue
            if word in ('par', 'line', 'row'):
                cur.append('\n')
            elif word == 'tab':
                cur.append('\t')
            elif word == 'cell':
                cur.append(' | ')
            elif word == 'u' and arg:
                code = int(arg)
                if code < 0:
                    code += 65536
                cur.append(chr(code))
            elif word in ('emdash', 'endash'):
                cur.append('-')
            elif word == 'bullet':
                cur.append('* ')
            continue
        if c in '\r\n':
            i += 1; continue
        if not stack[-1]:
            cur.append(c)
        i += 1
    text = ''.join(cur)
    text = re.sub(r'[ \t]+\n', '\n', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    return text.strip()


def extract_docx_text(path):
    try:
        with zipfile.ZipFile(path) as zf:
            xml = zf.read('word/document.xml').decode('utf-8', 'replace')
    except Exception as exc:
        return f'DOCX text extraction failed: {exc}'
    xml = re.sub(r'</w:p>', '\n', xml)
    xml = re.sub(r'<w:tab[^>]*/>', '\t', xml)
    xml = re.sub(r'<w:br[^>]*/>', '\n', xml)
    text = html.unescape(re.sub(r'<[^>]+>', '', xml))
    lines = [re.sub(r'[ \t]+', ' ', line).strip() for line in text.splitlines()]
    out = []
    blank = False
    for line in lines:
        if line:
            out.append(line)
            blank = False
        elif not blank:
            out.append('')
            blank = True
    return '\n'.join(out).strip()


def extract_doc_text(path):
    data = open(path, 'rb').read()
    if data.lstrip()[:5] == b'{\\rtf':
        m = re.search(rb'\\ansicpg(\d+)', data[:3000])
        cp = 'cp' + m.group(1).decode('ascii') if m else 'cp1252'
        if cp not in ('cp1251', 'cp1252'):
            cp = 'cp1252'
        return rtf_to_text(data.decode(cp, 'replace'))
    site = os.path.basename(os.path.dirname(path))
    anti_args = ['antiword', '-m', 'cp1251.txt', path] if site == 'btbooks_nm_ru' else ['antiword', path]
    try:
        proc = subprocess.run(anti_args, capture_output=True)
        if proc.returncode == 0 and proc.stdout.strip():
            for enc in (('cp1251',) if site == 'btbooks_nm_ru' else ('utf-8', 'cp1252')):
                try:
                    return proc.stdout.decode(enc)
                except UnicodeDecodeError:
                    continue
            return proc.stdout.decode('cp1251', 'replace')
    except FileNotFoundError:
        pass
    lines = re.findall(rb'[\x20-\x7e]{4,}', data)
    return '\n'.join(line.decode('ascii', 'ignore') for line in lines)


def extract_xls_text(path):
    try:
        import xlrd
        wb = xlrd.open_workbook(path, on_demand=True)
        lines = []
        for name in wb.sheet_names():
            ws = wb.sheet_by_name(name)
            lines.append(f'[Sheet: {name}] rows={ws.nrows} cols={ws.ncols}')
            for r in range(min(ws.nrows, 2000)):
                vals = [str(ws.cell_value(r, c)).strip() for c in range(min(ws.ncols, 80))]
                if any(vals):
                    lines.append(' | '.join(vals))
                if sum(len(x) for x in lines) > 60000:
                    break
        return '\n'.join(lines)
    except Exception as exc:
        data = open(path, 'rb').read()
        lines = re.findall(rb'[\x20-\x7e]{4,}', data)
        return f'XLS text extraction failed: {exc}\n' + '\n'.join(line.decode('ascii', 'ignore') for line in lines[:2000])


def extract_xlsx_text(path):
    try:
        import openpyxl
        wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
        lines = [f'[Workbook sheets: {", ".join(wb.sheetnames)}]']
        total = 0
        for name in wb.sheetnames:
            ws = wb[name]
            lines.append(f'\n[Sheet: {name}]')
            for idx, row in enumerate(ws.iter_rows(values_only=True)):
                vals = ['' if v is None else str(v).strip() for v in row]
                if any(vals):
                    line = ' | '.join(vals)
                    lines.append(line)
                    total += len(line)
                if idx >= 500 or total > 80000:
                    break
            if total > 80000:
                lines.append('[further sheets omitted to keep extract short]')
                break
        return '\n'.join(lines)
    except Exception as exc:
        return f'XLSX text extraction failed: {exc}'


def extract_zip_text(path):
    with zipfile.ZipFile(path) as zf:
        infos = zf.infolist()
        lines = [f'ZIP archive with {len(infos)} entries:']
        for info in infos[:400]:
            lines.append(f'  {info.filename} ({info.file_size} bytes)')
        text_exts = ('.txt', '.dat', '.ldr', '.mpd', '.csv', '.mek', '.mech', '.html', '.htm', '.url')
        budget = 8000
        previews = 0
        for info in infos:
            if previews >= 3 or budget <= 0:
                break
            low = info.filename.lower()
            if any(low.endswith(ext) for ext in text_exts) and 0 < info.file_size <= 40000:
                data = zf.read(info)
                text = None
                for enc in ('utf-8-sig', 'cp1252', 'cp932', 'cp1251'):
                    try:
                        text = data.decode(enc)
                        break
                    except UnicodeDecodeError:
                        continue
                if text is None:
                    text = data.decode('utf-8', errors='replace')
                text = text[:budget]
                lines.append(f'\n--- Preview: {info.filename} ---\n{text}')
                budget -= len(text)
                previews += 1
        return '\n'.join(lines)


BINARY_PAGE_KINDS = {
    '.mp3': ('mp3', 'MP3 audio file'),
    '.wma': ('wma', 'WMA audio file'),
    '.wav': ('wav', 'WAV audio file'),
    '.avi': ('avi', 'AVI video file'),
    '.mpg': ('mpg', 'MPEG video file'),
    '.mpeg': ('mpg', 'MPEG video file'),
    '.wmv': ('wmv', 'WMV video file'),
    '.mov': ('mov', 'QuickTime video file'),
    '.rm': ('rm', 'RealMedia file'),
    '.asf': ('asf', 'ASF media file'),
    '.exe': ('exe', 'Windows program'),
    '.gz': ('gz', 'Gzip archive'),
    '.tar': ('tar', 'TAR archive'),
    '.tgz': ('gz', 'Gzip compressed TAR archive'),
    '.sav': ('sav', 'Saved game file'),
    '.lha': ('lha', 'LHA archive'),
    '.lzh': ('lha', 'LZH archive'),
    '.wsz': ('wsz', 'WindowBlinds skin archive'),
    '.tga': ('tga', 'TGA image'),
    '.pcx': ('pcx', 'PCX image'),
    '.bmp': ('bmp', 'BMP image'),
    '.tif': ('tif', 'TIFF image'),
    '.tiff': ('tif', 'TIFF image'),
    '.psd': ('psd', 'Photoshop image'),
    '.eps': ('eps', 'Encapsulated PostScript file'),
    '.bin': ('bin', 'Binary data file'),
    '.zim': ('zim', 'ZIM archive'),
    '.tsk': ('tsk', 'TSK data file'),
    '.jar': ('jar', 'Java archive'),
    '.hqx': ('hqx', 'Macintosh BinHex archive'),
    '.flmod': ('flmod', 'FLMOD data file'),
    '.otf': ('font', 'OpenType font'),
    '.ttf': ('font', 'TrueType font'),
    '.dmg': ('dmg', 'Mac disk image'),
    '.cue': ('cue', 'CD image cue sheet'),
    '.stl': ('stl', 'STL 3D model'),
    '.mtf': ('mtf', 'MegaMek Mech file'),
    '.blk': ('blk', 'MegaMek vehicle file'),
    '.mwo': ('mwo', 'MechWarrior Online data file'),
    '.mwx': ('mwx', 'MechWarrior data file'),
    '.hmp': ('hmp', 'HeavyMetal Pro mech design file'),
}


def page_kind(filename):
    low = filename.lower()
    if low.endswith(('.html', '.htm', '.shtml', '.php', '.asp')):
        return 'html'
    for ext, kind in (('.pdf', 'pdf'), ('.txt', 'txt'), ('.readme', 'txt'), ('.cfg', 'txt'), ('.csv', 'csv'),
                      ('.doc', 'doc'), ('.docx', 'docx'), ('.xls', 'xls'), ('.xlsx', 'xlsx'),
                      ('.zip', 'zip'), ('.png', 'png'), ('.rar', 'rar'), ('.7z', '7z'), ('.rtf', 'rtf'),
                      ('.cbr', 'cbr'), ('.epub', 'epub'), ('.jpg', 'jpg'), ('.jpeg', 'jpg'), ('.gif', 'gif'),
                      ('.mobi', 'mobi'), ('.webp', 'webp')):
        if low.endswith(ext):
            return kind
    for ext, (kind, label) in BINARY_PAGE_KINDS.items():
        if low.endswith(ext):
            return kind
    return 'other'


def extract_page(raw_path, filename):
    low_name = filename.lower()
    if low_name.endswith(('.html', '.htm', '.shtml', '.php', '.asp')):
        return html_text(read_html(raw_path))
    if low_name.endswith('.pdf'):
        return extract_pdf_text(raw_path)
    if low_name.endswith(('.txt', '.readme', '.cfg', '.csv', '.mtf', '.blk')):
        return extract_plain_text(raw_path)
    if low_name.endswith('.doc'):
        return extract_doc_text(raw_path)
    if low_name.endswith('.docx'):
        return extract_docx_text(raw_path)
    if low_name.endswith('.xls'):
        return extract_xls_text(raw_path)
    if low_name.endswith('.xlsx'):
        return extract_xlsx_text(raw_path)
    if low_name.endswith('.zip'):
        return extract_zip_text(raw_path)
    if low_name.endswith('.png'):
        return f'PNG map image ({os.path.getsize(raw_path)} bytes).'
    if low_name.endswith('.rar'):
        return f'RAR archive part ({os.path.getsize(raw_path)} bytes).'
    if low_name.endswith('.7z'):
        return f'7Z archive ({os.path.getsize(raw_path)} bytes).'
    if low_name.endswith('.rtf'):
        data = open(raw_path, 'rb').read()
        m = re.search(rb'\\ansicpg(\d+)', data[:3000])
        cp = 'cp' + m.group(1).decode('ascii') if m else 'cp1252'
        if cp not in ('cp1251', 'cp1252'):
            cp = 'cp1252'
        return rtf_to_text(data.decode(cp, 'replace'))
    if low_name.endswith('.cbr'):
        return f'Comic book RAR archive ({os.path.getsize(raw_path)} bytes).'
    if low_name.endswith('.epub'):
        return f'EPUB e-book ({os.path.getsize(raw_path)} bytes).'
    if low_name.endswith(('.jpg', '.jpeg')):
        return f'JPEG image ({os.path.getsize(raw_path)} bytes).'
    if low_name.endswith('.gif'):
        return f'GIF image ({os.path.getsize(raw_path)} bytes).'
    if low_name.endswith('.webp'):
        return f'WebP image ({os.path.getsize(raw_path)} bytes).'
    if low_name.endswith('.mobi'):
        return f'MOBI e-book ({os.path.getsize(raw_path)} bytes).'
    for ext, (kind, label) in BINARY_PAGE_KINDS.items():
        if low_name.endswith(ext):
            return f'{label} ({os.path.getsize(raw_path)} bytes).'
    return ''


def main():
    os.makedirs(os.path.join(ROOT, 'extracted', 'pages'), exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)

    page_meta = {}
    for entry in PAGES:
        page_meta[(entry[0], entry[1])] = entry

    manifest = []
    by_site = {}
    for entry in PAGES:
        site, filename, source_url, ts, title, note = entry[:6]
        capture_source = entry[6] if len(entry) > 6 else 'wayback'
        raw_path = os.path.join(ROOT, 'pages', site, filename)
        if not os.path.exists(raw_path):
            raise SystemExit('Missing raw page: ' + raw_path)
        kind = page_kind(filename)
        ext_rel = f'extracted/pages/{site}/{filename}.txt'
        ext_path = os.path.join(ROOT, ext_rel)
        os.makedirs(os.path.dirname(ext_path), exist_ok=True)
        text = None
        if os.path.exists(ext_path) and os.path.getsize(ext_path) > 0 and os.path.getmtime(ext_path) >= os.path.getmtime(raw_path) - 2:
            cached = open(ext_path, encoding='utf-8', errors='replace').read()
            pieces = cached.split('\n', 4)
            if len(pieces) == 5:
                text = pieces[4]
                if text.startswith('\n'):
                    text = text[1:]
                if text.endswith('\n'):
                    text = text[:-1]
        if text is None:
            text = extract_page(raw_path, filename)
        if capture_source == 'live':
            source_line = f'LIVE FETCH: {ts} UTC\n'
        elif capture_source == 'commoncrawl':
            source_line = f'COMMON CRAWL CAPTURE: {ts}\n'
        else:
            source_line = f'WAYBACK CAPTURE: {ts}\n'
        header = (
            f'SOURCE: {source_url}\n'
            + source_line +
            f'FILE: pages/{site}/{filename}\n'
            f'TITLE: {title}\n\n'
        )
        with open(ext_path, 'w', encoding='utf-8', newline='\n') as f:
            f.write(header + text + '\n')
        by_site.setdefault(site, []).append((filename, title, source_url, ts, text, capture_source))
        manifest.append({
            'site': site,
            'kind': kind,
            'local_path': f'pages/{site}/{filename}',
            'source_url': source_url,
            'capture_timestamp': ts,
            'capture_source': capture_source,
            'bytes': os.path.getsize(raw_path),
            'extracted_text': ext_rel,
            'title': title,
            'note': note,
        })

    for site, pages in by_site.items():
        site_title = next(s[1] for s in SITES if s[0] == site)
        md_path = os.path.join(ROOT, 'extracted', site + '.md')
        with open(md_path, 'w', encoding='utf-8', newline='\n') as f:
            f.write(f'# {site_title} ({site})\n\n')
            budget = 20 * 1024 * 1024
            truncated = False
            for filename, title, source_url, ts, text, capture_source in pages:
                parts = [f'## {title}\n\n', f'- Local file: `pages/{site}/{filename}`\n', f'- Source: {source_url}\n']
                if capture_source == 'live':
                    parts.append(f'- Live fetch: {ts} UTC\n\n')
                elif capture_source == 'commoncrawl':
                    parts.append(f'- Common Crawl capture: {ts}\n\n')
                else:
                    parts.append(f'- Wayback capture: {ts}\n\n')
                parts.append(text + '\n\n')
                chunk = ''.join(parts)
                chunk_bytes = len(chunk.encode('utf-8'))
                if chunk_bytes > budget:
                    truncated = True
                    break
                f.write(chunk)
                budget -= chunk_bytes
            if truncated:
                f.write('... combined extract truncated at 20 MB; see the per-page extracts under extracted/pages/ for the full text.\n')

    with open(os.path.join(ROOT, 'data', 'manifest_pages.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['site', 'kind', 'local_path', 'source_url', 'capture_timestamp',
                                          'capture_source', 'bytes', 'extracted_text', 'title', 'note'])
        w.writeheader()
        w.writerows(manifest)

    with open(os.path.join(ROOT, 'data', 'sites.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f)
        w.writerow(['site', 'slug', 'url', 'status', 'archive_status', 'notes'])
        for row in SITES:
            w.writerow([row[1], row[0], row[2], row[3], row[4], row[5]])

    with open(os.path.join(ROOT, 'data', 'checks.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f)
        w.writerow(['site', 'url', 'http_status', 'result', 'notes'])
        for row in CHECKS:
            w.writerow(row)

    fan_rows = []
    for site, content_type, title, creator, filename, notes in FAN_CONTENT:
        entry = page_meta.get((site, filename))
        if entry is None:
            raise SystemExit(f'FAN_CONTENT references unknown page: {site}/{filename}')
        source_url, ts = entry[2], entry[3]
        capture_source = entry[6] if len(entry) > 6 else 'wayback'
        fan_rows.append({
            'site': site,
            'content_type': content_type,
            'title': title,
            'creator_or_attribution': creator,
            'local_path': f'pages/{site}/{filename}',
            'source_url': source_url,
            'capture_timestamp': ts,
            'capture_source': capture_source,
            'notes': notes,
        })
    with open(os.path.join(ROOT, 'data', 'fan_content.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['site', 'content_type', 'title', 'creator_or_attribution', 'local_path',
                                          'source_url', 'capture_timestamp', 'capture_source', 'notes'])
        w.writeheader()
        w.writerows(fan_rows)

    s7_units, s7_factions, s7_owners = build_solaris7_unit_csvs()

    print(f'Wrote {len(manifest)} pages, {len(by_site)} site extracts, {len(SITES)} site rows, {len(CHECKS)} check rows, {len(fan_rows)} fan-content rows.')
    print(f'Wrote {s7_units} Solaris7 custom units across {s7_factions} factions and {s7_owners} owners.')


if __name__ == '__main__':
    main()
