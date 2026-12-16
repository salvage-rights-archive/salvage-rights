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
]


def read_html(path):
    data = open(path, 'rb').read()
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
