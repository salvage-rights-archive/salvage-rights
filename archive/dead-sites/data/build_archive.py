"""Build readable extracts and manifests for archive/dead-sites.

Run from the repository root:
    python archive/dead-sites/data/build_archive.py

The raw Wayback HTML files live in archive/dead-sites/pages/<site>/.
This script writes extracted text, per-site combined text, and CSV manifests.
"""
import csv
import html
import os
import re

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
     'old resource site gone; forum still live', 'archived 2005-2015',
     'Resource site active 1998-2016; old site gone; 2007 snapshot is the fullest; forum still live.'),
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
     'Spanish BattleTech blog with scenarios, battle reports and downloads; still online but quiet since 2011.'),
    ('rasalhague_libre', 'Rasalhague Libre!', 'http://meditacionesdeuncaballoloco.blogspot.com/',
     'live, inactive (last post 2010)', 'archived 2016-09-09',
     'Spanish BattleTech campaign blog; still online but quiet since 2010.'),
    ('brickage', 'Brick Commander (LEGO BattleTech)', 'http://brickage.com/',
     'live, inactive (last updated 2011)', 'archived 2026-12-16 (live copy)',
     'Old LEGO BattleTech site; static pages copied live; Star Trek and Star Wars sections skipped.'),
    ('cbt_italia', 'CBT Italia', 'http://cbt-italia.50webs.com/',
     'live, old static site (last updated 2008)', 'archived 2026-12-16 (live copy)',
     'Old Italian BattleTech site; static pages copied live.'),
    ('successorstates', 'Successor States fan club', 'http://successorstates.com/',
     'live, static (last modified 2018)', 'archived 2026-12-16 (live copy)',
     'Old fan club one-page site; copied live.'),
    ('battletechmercenaries', 'BattleTech Mercenaries archive', 'https://battletechmercenaries.jcink.net/',
     'live, read-only archive (last posts 2023)', 'archived 2023-03-14 and 2022-09-12 (Wayback copy)',
     'Old forum archive behind a human-verification check; selected Wayback copies saved.'),
    ('ajfroggie', "Froggie's BattleTech Page", 'http://www.ajfroggie.com/battletech/',
     'live, static (last updated 2007/2010)', 'archived 2026-12-16 (live copy)',
     'Old personal BattleTech and AeroTech page; static, no activity for over a year; live copies saved.'),
    ('heavygauss', "Dave Fanjoy's Mech Miniature Gallery", 'https://www.heavygauss.com/',
     'live, static (last update 2024-08-23)', 'archived 2026-12-16 (live copy)',
     'Static BattleTech miniature gallery; last site update 2024-08-23; live copies saved.'),
    ('theinnersphere', 'The Inner Sphere', 'http://theinnersphere.net/',
     'parked / lander', 'no old content capture found',
     'Domain parked; no old content found in this pass.'),
    ('pryderockindustries', 'Pryde Rock Industries', 'http://pryderockindustries.com/',
     'dead (HTTP 404)', 'already covered in docs/archive-org-archaeology-dig.md',
     'Not repeated in this pass.'),
    ('ci_n', 'ci-n.com BattleTech mirror', 'http://ci-n.com/~jcampbel/rpgs/battletech/',
     'live mirror', 'already covered in docs/archive-org-archaeology-dig.md',
     'Not repeated in this pass.'),
    ('iscs', 'ISCS Map Archive', 'https://iscs.teamspam.net/', 'live, static (last updated 2003)', 'archived 2026-12-17 (live copy)', 'Old Inner Sphere Cartography Society map archive; map files dated 2002; static page; live copy saved.'),
    ('lostech_cache', 'LosTech Cache', 'http://www.geocities.ws/jymset/', 'live, static (last modified 2011)', 'archived 2026-12-17 (live copy)', 'Old BattleTech fan page and link list on geocities.ws; static since 2011; main page and HPG Uplink link page skipped for Star Trek mention.'),
    ('telatheon', 'BattleTech (Japanese Version) review', 'https://www.oocities.org/telatheon/BTjapver.htm', 'live, static OoCities copy', 'archived 2026-12-17 (live copy)', 'Review of the 1992 Japanese BattleTech boxed set by David McCulloch; static old page.'),
    ('tarafuse', "Tim's BattleTech Page", 'https://www.oocities.org/tarafuse/battletech.html', 'live, static OoCities copy', 'archived 2026-12-17 (live copy)', 'Old GeoCities BattleTech fan page with a short story; static; live OoCities copies saved.'),
    ('mekwars', 'MekWars', 'https://www.mekwars.org/', 'live, no longer maintained (page last modified 2021)', 'archived 2026-12-17 (live copy)', 'MegaMekNET persistent campaign site; main page last modified 2021; listed as no longer maintained on HPGnet.'),
    ('twobt', 'TWoBT: The World of BattleTech', 'http://twobt.de/', 'live, static legacy site (copyright 1998-2010)', 'archived 2026-12-17 (live copy)', 'Old German BattleTech resource site; no current news; legacy static pages copied live.'),
    ('kerlin_chapters', 'BT-Chapterhomepage Hamburg Husaren / Death Bringer / The Reivers', 'https://kerlin.de/alt/homepage/', 'live, static (last modified 2012)', 'archived 2026-12-17 (live copy)', 'MechForce Germany chapter page for three chapters; static since 2012; live copies saved.'),
    ('bcg3025', 'BCG3025', 'http://www.marimo.or.jp/~fgmaster/bcg/', 'live, static paused site', 'archived 2026-12-17 (live copy)', 'Japanese online BattleTech page; paused; static content; linked from Irregulars Japan link page; live copies saved.'),
    ('zabutontei', 'Zabutontei Honpo (座布団亭本舗)', 'http://www7b.biglobe.ne.jp/~zabutonteihonpo/index.html', 'live, static (last update 2012)', 'archived 2026-12-17 (live copy)', 'Japanese BattleTech short story site; quiet since 2012; live copies saved.'),
    ('oruto', 'Mubo-mono no Chosen (〜無謀者の挑戦〜)', 'http://oruto.s4.xrea.com/', 'live, static content (last content change 2014)', 'archived 2026-12-17 (live copy)', 'Japanese BattleTech fan site with Mech Weapon Factory and BT link pages; content static since 2014.'),
    ('morefun', 'Circle moreFUN (サークルmoreFUN)', 'http://www.eonet.ne.jp/~morefun/top.html', 'live, static (last modified 2008)', 'archived 2026-12-17 (live copy)', 'Japanese tabletop RPG site with BattleTech / MechWarrior RPG section; static since 2008.'),
    ('simonscenturia', 'Naemniki i piraty vselennoy BattleTech (Наемники и пираты вселенной BattleTech)', 'https://simonscenturia.narod.ru/', 'live, static legacy site', 'archived 2026-12-17 (live copy)', 'Russian BattleTech mercenaries and pirates site; content copyright 2002; static legacy pages.'),
    ('ur_battletech', 'Uralskaya liga Battletech (Уральская лига Battletech)', 'https://ur-battletech.narod.ru/', 'live, static legacy site (news ends 2004)', 'archived 2026-12-17 (live copy)', 'Ural BattleTech League site; news ends 2004; static legacy pages.'),
    ('rdl_nemo', 'RDL_NEMO BattleTech card page', 'http://rdlrussia.chat.ru/Karty00.html', 'live, static legacy site', 'archived 2026-12-17 (live copy)', 'Russian BattleTech card game page; list exchange updates from 2000; static legacy pages.'),
    ('gsj', 'Gag & Strait Jacket (GSJ)', 'http://tech.arrow.jp/', 'live, static legacy site', 'archived 2026-12-17 (live copy)', 'Japanese BattleTech circle site; main page last updated 2008; wiki last activity 2012; legacy pages copied live.'),
    ('cyberramp', "Ron and Randy's LEGO MechWarrior Page", 'http://www.cyberramp.net/~robertp/mech/', 'dead (HTTP 404)', 'archived 2001-04-14 and 2001-04-28 (Wayback copy)', '1990s LEGO MechWarrior page; dead; Wayback copies saved.'),
    ('justplain_battletech', 'BattleTechnology Magazine', 'http://www.justplain.com/BattleTechnology/bt.html', 'dead (HTTP 404)', 'archived 2007-12-21 and 2008-12-31 (Wayback copy)', 'Official BattleTechnology magazine site; dead; Wayback copies saved.'),
    ('bmdframe', 'BattleMech Designer 9.7', 'http://www.goldstate.net/~eramey/BMDFrame.HTM', 'dead (HTTP 404)', 'archived 2008 (Wayback copy)', 'Old BattleMech Designer software site by Eric Ramey; dead; Wayback copies saved.'),
    ('masterful_creations', 'Masterful Creations', 'http://www.bs-interactive.com/mc/', 'dead (no response)', 'archived 2007-12-22 and 2008-01-22 (Wayback copy)', 'BattleTech software and collection site; dead; Wayback copies saved.'),
    ('sldf_mapping', 'Star League Defense Forces Mapping Agency', 'http://www.stud.ifi.uio.no/~oysteint/ISMP.html', 'dead (no response)', 'archived 2002-12-09 (Wayback copy)', 'Old Inner Sphere map page by Oystein Tronnes; dead; Wayback copy saved.'),
    ('imperialdog', 'Imperial Dog (帝国の犬)', 'http://www005.upp.so-net.ne.jp/ImperialDog/', 'dead (no response)', 'archived 2004-2007 (Wayback copy)', 'Japanese BattleTech art, rules and lore site; dead; Wayback copies saved.'),
    ('ore_mekku', 'Ore Mekku @651 (オレめっく@651)', 'http://hawkwind.mine.nu/megamek/', 'dead (no response)', 'archived 2006-08-13 (Wayback copy)', 'Japanese MegaMek localisation site; last updates 2006; dead; Wayback copy saved.'),
    ('explorers_column', "Explorer's Column", 'http://outbound-light.seesaa.net/', 'dead (HTTP 404)', 'archived 2016-05-21 and 2016-05-24 (Wayback copy)', 'Japanese BattleTech blog; last posts 2007; dead; Wayback copies saved.'),
    ('classicbattletech_fr', 'Classic BattleTech France', 'http://www.classicbattletech.fr/', 'dead (no response)', 'archived 2007-10-12 and 2007-12-12 (Wayback copy)', 'Old French Classic BattleTech site; dead; Wayback copies saved.'),
    ('borantec', 'BorAnTec Enterprises', 'http://www.borantec.ch/portal/', 'dead (no response)', 'archived 2005-07-27 (Wayback copy)', 'Old Swiss official Classic BattleTech site; dead; Wayback copy saved.'),
    ('battletech_nl', 'Nederlandse Classic Battletech website', 'http://www.battletech.nl/', 'parked domain', 'archived 2007-10-17 and 2007-12-21 (Wayback copy)', 'Old Dutch official Classic BattleTech site; domain parked; Wayback copies saved.'),
    ('classicbattletech_es', 'Classicbattletech.es', 'http://www.classicbattletech.es/', 'dead (HTTP 503)', 'archived 2009-12-18 and 2009-12-19 (Wayback copy)', 'Old Spanish BattleTech resource site; dead; Wayback copies saved.'),
    ('battletech_info', 'BattleTech Deutschland', 'http://www.battletech.info/', 'dead (no response)', 'archived 2008-04-24 and 2008-08-28 (Wayback copy)', 'Old German BattleTech Deutschland site; dead; Wayback copies saved.'),
    ('battletech_ru', 'Official Russian BattleTech Site', 'http://www.battletech.ru/main.php', 'dead (no response)', 'archived 2007-07-17 and 2007-12-23 (Wayback copy)', 'Old official Russian BattleTech site; dead; Wayback copies saved.'),
    ('fnoor_bos', 'BattleTech Online Sourcebook', 'http://members.aol.com/fnoor/bos.html', 'dead (old AOL page gone; HTTP 200 generic page)', 'archived 2007-12-18 (Wayback copy)', 'Old BattleTech Online Sourcebook page; dead; Wayback copy saved.'),
    ('mercenarys_star', "Mercenary's Star", 'http://mercs.web.fc2.com/', 'live, active (news 2026-12-13)', 'not archived in this pass', 'Old Japanese BattleTech site; news updated on 2026-12-13, so it is active.'),
    ('mechforce_germany', 'MechForce Germany', 'https://mechforce.de/', 'live, active (news 2026-12-16)', 'not archived in this pass', 'German BattleTech association; current news from 2026-12-16; active.'),
    ('solaris7_pl', 'Solaris VII Poland', 'https://solaris7.pl/', 'live, active (posts 2025)', 'not archived in this pass', 'Polish BattleTech portal; recent posts from 2025; active.'),
    ('gunheds', 'Gunheds-Siebengebirge', 'http://gunheds-siebengebirge.npage.de/', 'dead (HTTP 404)', 'no Wayback capture found', 'Old German BattleDroids model site; dead; no Wayback capture found in this pass.'),
    ('mechwarrior_org', 'MechWarrior in Russia', 'http://mechwarrior.org/', 'domain repurposed (HTTP 200)', 'not archived in this pass', 'Old Russian MechWarrior site; domain now serves unrelated casino spam; not archived in this pass.'),
    ('dropshipcommand', 'DropshipCommand', 'http://www.dropshipcommand.com/', 'domain repurposed (HTTP 200)', 'not archived in this pass', 'Old BattleTech site; domain now serves a dropshipping blog; not archived in this pass.'),
    ('virtualworld', 'Virtual World Entertainment', 'http://www.virtualworld.com/', 'domain parked for sale (HTTP 200)', 'not archived in this pass', 'Old BattleTech Virtual World site; domain is for sale; not archived in this pass.'),
    ('mwda_de', 'mwda.de', 'http://www.mwda.de/', 'domain repurposed (HTTP 200)', 'not archived in this pass', 'Old German MechWarrior: Dark Age site; domain now serves a price comparison page; not archived in this pass.'),
    ('battletech_de', 'BattleTech.de', 'http://battletech.de/', 'different live site (HTTP 200)', 'not archived in this pass', 'Old official German BattleTech domain now redirects to Ulisses Spiele; not archived in this pass.'),
    ('battletech_at', 'BattleTech.at', 'http://www.battletech.at/', 'under construction (HTTP 200)', 'not archived in this pass', 'Old Austrian BattleTech site address; now an under-construction page; not archived in this pass.'),
    ('battletech_tw_at', 'BattleTech Austria (battletech-tw.at)', 'http://battletech-tw.at/', 'JavaScript-only page (HTTP 200)', 'not archived in this pass', 'Old Austrian site address; page requires JavaScript and has no readable content; not archived in this pass.'),
    ('thudgun', 'Thudgun BattleTech Omnis', 'http://www.thudgun.com/BTech/Omnis.html', 'dead (no response)', 'not archived in this pass', 'Old OmniMech page; dead; not archived in this pass.'),
    ('wolvesau', 'Armageddon Unlimited (wolvesau.net)', 'http://www.wolvesau.net/', 'dead (no response)', 'not archived in this pass', 'Old BattleTech fan site by Paul Emerson; dead; not archived in this pass.'),
    ('mwuniverse', 'MechWarrior Universe (mwuniverse.de)', 'http://www.mwuniverse.de/', 'dead (no response)', 'not archived in this pass', 'Old German MechWarrior site; dead; checked Wayback capture was empty; not archived in this pass.'),
    ('mwrealms', 'MWRealms', 'http://www.mwrealms.com/', 'blocked (HTTP 403 Cloudflare)', 'not archived in this pass', 'MechWarrior community site; live status blocked by Cloudflare; not archived in this pass.'),
    ('mechground', 'Mechground', 'http://www.mechground.com/', 'server error (HTTP 508 resource limit)', 'not archived in this pass', 'Old BattleTech site; live server returns resource limit; not archived in this pass.'),
    ('dakgallery', 'DakGallery', 'http://www.luckshire.com/flealord/dakgallery/DakGalleryHome.htm', 'blocked (HTTP 403 Cloudflare)', 'not archived in this pass', 'Old BattleTech art gallery; live status blocked by Cloudflare; not archived in this pass.'),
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
    ('fnoor_bos', 'fnoor_bos_main_20071218.html', 'http://members.aol.com/fnoor/bos.html', '20071218080606', 'Battletech Online Sourcebook', 'Old BattleTech Online Sourcebook page; dead; Wayback copy.'),
]

CHECKS = [
    ('battletechuniverse.org', 'https://www.battletechuniverse.org/', '401', 'locked', 'Forum locked; Wayback copy saved.'),
    ('lordsofthebattlefield.com', 'http://lordsofthebattlefield.com/', '200', 'parked lander', 'Domain expired; old forum only in Wayback.'),
    ('classicbattletech.com', 'http://www.classicbattletech.com/', '403', 'different live site', 'Old domain now serves a different independent site; old forum only in Wayback.'),
    ('solaris7.com', 'http://solaris7.com/', '200', 'live forum', 'Old resource site gone; forum still live.'),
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
    ('pryderockindustries.com', 'http://pryderockindustries.com/', '404', 'dead', 'Already covered in docs/archive-org-archaeology-dig.md.'),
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
    ('classicbattletech.es', 'http://www.classicbattletech.es/', '503', 'dead', 'Wayback copies saved.'),
    ('battletech.info', 'http://www.battletech.info/', '000', 'no response', 'Wayback copies saved.'),
    ('battletech.ru/main.php', 'http://www.battletech.ru/main.php', '000', 'no response', 'Wayback copies saved.'),
    ('members.aol.com/fnoor/bos.html', 'http://members.aol.com/fnoor/bos.html', '200', 'old page gone (generic AOL page)', 'Wayback copy saved.'),
    ('mercs.web.fc2.com', 'http://mercs.web.fc2.com/', '200', 'live, active', 'News updated 2026-12-13; not archived.'),
    ('mechforce.de', 'https://mechforce.de/', '200', 'live, active', 'News updated 2026-12-16; not archived.'),
    ('solaris7.pl', 'https://solaris7.pl/', '200', 'live, active', 'Recent posts from 2025; not archived.'),
    ('gunheds-siebengebirge.npage.de', 'http://gunheds-siebengebirge.npage.de/', '404', 'dead', 'No Wayback capture found.'),
    ('mechwarrior.org', 'http://mechwarrior.org/', '200', 'domain repurposed', 'Unrelated casino spam; old content not archived in this pass.'),
    ('dropshipcommand.com', 'http://www.dropshipcommand.com/', '200', 'domain repurposed', 'Dropshipping blog; old content not archived in this pass.'),
    ('virtualworld.com', 'http://www.virtualworld.com/', '200', 'domain parked for sale', 'Old content not archived in this pass.'),
    ('mwda.de', 'http://www.mwda.de/', '200', 'domain repurposed', 'Price comparison page; old content not archived in this pass.'),
    ('battletech.de', 'http://battletech.de/', '200', 'different live site', 'Redirects to Ulisses Spiele; old content not archived in this pass.'),
    ('battletech.at', 'http://www.battletech.at/', '200', 'under construction', 'Placeholder page; old content not archived in this pass.'),
    ('battletech-tw.at', 'http://battletech-tw.at/', '200', 'JavaScript-only page', 'No readable content; not archived in this pass.'),
    ('thudgun.com/BTech/Omnis.html', 'http://www.thudgun.com/BTech/Omnis.html', '000', 'no response', 'Old Omnis page; not archived in this pass.'),
    ('wolvesau.net', 'http://www.wolvesau.net/', '000', 'no response', 'Old Armageddon Unlimited site; not archived in this pass.'),
    ('mwuniverse.de', 'http://www.mwuniverse.de/', '000', 'no response', 'Checked Wayback capture was empty; not archived in this pass.'),
    ('mwrealms.com', 'http://www.mwrealms.com/', '403', 'blocked (Cloudflare)', 'Not archived in this pass.'),
    ('mechground.com', 'http://www.mechground.com/', '508', 'server resource limit', 'Not archived in this pass.'),
    ('luckshire.com DakGallery', 'http://www.luckshire.com/flealord/dakgallery/DakGalleryHome.htm', '403', 'blocked (Cloudflare)', 'Not archived in this pass.'),
]


def read_html(path):
    data = open(path, 'rb').read()
    m = re.search(rb'charset=["\']?\s*([a-zA-Z0-9_-]+)', data[:6000], re.I)
    if m:
        enc = m.group(1).decode('ascii', 'ignore').lower()
        enc = {'x-sjis': 'shift_jis', 'sjis': 'shift_jis', 'shift_jis': 'shift_jis',
               'euc-jp': 'euc_jp', 'euc_jp': 'euc_jp',
               'windows-1251': 'cp1251', 'cp1251': 'cp1251'}.get(enc)
        if enc:
            try:
                return data.decode(enc)
            except (UnicodeDecodeError, LookupError):
                pass
    try:
        return data.decode('utf-8')
    except UnicodeDecodeError:
        return data.decode('cp1252', errors='replace')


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


def main():
    os.makedirs(os.path.join(ROOT, 'extracted', 'pages'), exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)

    manifest = []
    by_site = {}
    for entry in PAGES:
        site, filename, source_url, ts, title, note = entry[:6]
        capture_source = entry[6] if len(entry) > 6 else 'wayback'
        raw_path = os.path.join(ROOT, 'pages', site, filename)
        if not os.path.exists(raw_path):
            raise SystemExit('Missing raw page: ' + raw_path)
        raw = read_html(raw_path)
        text = html_text(raw)
        ext_rel = f'extracted/pages/{site}/{filename}.txt'
        ext_path = os.path.join(ROOT, ext_rel)
        os.makedirs(os.path.dirname(ext_path), exist_ok=True)
        source_line = f'LIVE FETCH: {ts} UTC\n' if capture_source == 'live' else f'WAYBACK CAPTURE: {ts}\n'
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
            'kind': 'html',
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
            for filename, title, source_url, ts, text, capture_source in pages:
                f.write(f'## {title}\n\n')
                f.write(f'- Local file: `pages/{site}/{filename}`\n')
                f.write(f'- Source: {source_url}\n')
                if capture_source == 'live':
                    f.write(f'- Live fetch: {ts} UTC\n\n')
                else:
                    f.write(f'- Wayback capture: {ts}\n\n')
                f.write(text + '\n\n')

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

    print(f'Wrote {len(manifest)} pages, {len(by_site)} site extracts, {len(SITES)} site rows, {len(CHECKS)} check rows.')


if __name__ == '__main__':
    main()
