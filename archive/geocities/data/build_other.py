"""Add the 47 other Geocities pages and their linked subpages to the archive.

Usage: python build_other.py <workdir>
Reads <workdir>/meta.json, og*.html and extras/ (with meta_subs*.json).
Copies files under pages/other_geocities/, builds extracts, updates manifests,
writes data/other-pages.csv and data/other-pages-linked.csv.
"""
import os, sys, json, re, csv, glob, html, shutil

ROOT = 'C:/repo/salvage-rights/archive/geocities'
W = sys.argv[1]
EXTRA = os.path.join(W, 'extras')
SITE = 'other_geocities'
PDIR = os.path.join(ROOT, 'pages', SITE)
LDIR = os.path.join(PDIR, 'linked')
EDIR = os.path.join(ROOT, 'extracted', 'pages', SITE)
ELDIR = os.path.join(EDIR, 'linked')
for d in (PDIR, LDIR, EDIR, ELDIR):
    os.makedirs(d, exist_ok=True)

meta = json.load(open(os.path.join(W, 'meta.json'), encoding='utf-8'))

SUMM = {
 1: ('Field Manual: Homebrew (entry)', 'Cover splash page for the fan Field Manual: Homebrew site, with WizKids legal notice and cover art credit (Record Sheets: 3060 cover by Kevin McCann). The linked main.html (Table of Contents) was also saved: its sections cover optional/alternate rules, Renegade Tech by Francis Greenaway, Inner Sphere and Clan weapon stats and new technology, construction rules, chemical lasers, engines, armour, and many linked rule pages.', 'Entry page; cover image link; linked main.html Table of Contents saved (linked rule pages listed there not individually fetched).'),
 2: ('FM: Homebrew - Levels of BattleTech', 'Fan rules essay quoting MaxTech p6 and explaining Level One, Level Two and Level Three BattleTech rules, with editorial notes on the 4th Edition box and BMR. Links back to main.html (saved).', 'Rules essay (Level 1/2/3 definitions and notes).'),
 3: ('Land-Air \'Mech Factory (entry + frameset)', 'Land-Air \'Mech Factory entry splash ("ENTER") and the site frameset (header.html, menu.html, lam.html frames). Frames declare new LAM designs, images, rules, forums and links; the frame content pages were not captured by Wayback.', 'LAM fan site entry/frameset; linked LAM content pages not archived.'),
 4: ('Designs of Old (custom BattleMechs)', 'Author\'s intro (playing BattleTech since 1989, first designs Devillin and Warlock) and links to 26 custom BattleMech TRO pages. All 26 unit pages were fetched: full TRO-style stats, weapons, armour, speed, manufacturer (Polytechnic Weapons and Armor Company) and fluff.', '26 custom BattleMech TRO pages (Harbringer HAR-1/1R/2A/1C/4A, Devillin DEV-1N/1V/1C, Shadow Hawk SHD-7G/7S/8S, Warlock WRL-1A/1C, Chameleon TRC-2B, Fencer FNC-1R, CityMaster BLM-2R, etc.).'),
 5: ('BattleTech: An Alternate Future', 'Long alternate-future timeline from 3062 onward with two paths (Inner Sphere and Clan) built from Warden/Crusader Field Manuals and Prince of Havoc; detailed year-by-year events. The linked notes.html turned out to be an unrelated Rifts/Robotech page and was excluded.', 'Alternate-future setting / campaign timeline (17 KB text).'),
 6: ('Sasjhwa\'s BattleTech House Rules', 'Eastside Gaming Guild campaign house rules: Level One/Two rules only (Level Three components as prizes), clan/House/mercenary membership, traditional faction behaviour, lance = 4 Mechs / star = 5, and campaign conduct rules.', 'Campaign house rules.'),
 7: ('BattleTech: Linfield\'s Company', 'Fan mercenary campaign: history of Linfield\'s Company (founded 3048, Artimius Linfield X, ex-Grey Death Legion, leasing a FedCom rock for Star League schematics, raiding Word of Blake/Jade Falcons), roster and unit background. Links battle reports and Technical Readouts; linked battletechNA-001.html had no Wayback capture.', 'Mercenary campaign history/unit page; linked Technical Readout page not archived.'),
 8: ('Linfield\'s Company Battle Record', 'In-character war journal of Captain Shadia Linfield, covering the campaign from 12/17/59 through 3060; player notes say 3059 = 1999 and 3060 = 2000, battles against Nate Garrity\'s Clan Jade Falcon.', 'Campaign battle record / war journal (20 KB).'),
 9: ('BattleTech: The Game of 31st Century Combat', 'Telatheon\'s fan hub for fan-created scenarios for BattleTech, BattleForce 2 and AeroTech 2, a planned MechLab page (new BattleMechs, vehicles, ProtoMechs) and miscellaneous material. Linked BattleScenarios.html and MiscStuff.html saved.', 'Scenario/MechLab hub; linked scenario and misc pages saved.'),
 10: ('Jeff\'s BattleTech Page', 'Personal BattleTech page with an Aaron Allston review quote (Space Gamer #75, July/Aug 1985), the "Resevoir Raid" scenario for the 2nd edition boxed set, and excerpts from George MacDonald\'s "Battledroids Variants" article (Space Gamer July/Aug 1985). Linked scenario1.html and droidvariants.html saved; archived scenario/unit images saved where available.', 'Scenario page + Battledroids Variants article excerpts (linked pages saved); archived scenario/unit images saved.'),
 11: ('Northern California BattleTech Game Group - Campaigns', 'NorCal BattleTech group campaign page: a Chaos March campaign starting May 2002 with faction pages for ComStar, Federated Suns, Lyran Alliance, Draconis Combine, Capellan Confederation, Wolf in Exile and Ghost Bear; last updated 2/28/05. Five faction pages (ComStar, Steiner, Kurita, Liao, Wolf in Exile) and BattleTech.htm saved; the Davion and Ghost Bear pages had no Wayback capture.', 'Campaign hub with 5 faction pages + group home page saved; 2 faction pages not archived.'),
 12: ('Northern California BattleTech Group - Events', 'Events page for the Northern California BattleTech players group: next game Saturday August 17, 2002 at Scenario Hobby and Games in Fremont, CA; link to a March 2, 2002 Gamescape North event report (MonteDiablo.doc, not fetched); last updated 7/30/02.', 'Events/club page.'),
 13: ('Starbase 102: BattleTech Section', 'Keith\'s Starbase 102 BattleTech page: 13 fan-designed Mechs built with Tactical Handbook and Maximum Tech equipment (Claymore, Buffalo, Excelsior, Churla, Czar, Rifleman II, Springheel, Skywalker, Comet, Sorceress, Elf, Leprechaun, Rat), plus a BTlist.html Inner Sphere weapons/equipment table and MechWarrior 2 / Ghost Bear\'s Legacy chatter. All 13 linked unit pages and BTlist saved.', '13 custom Mech pages + BTlist weapons/equipment table saved (stats on unit pages); archived Asteroidmechs.jpg image saved.'),
 14: ('snowridr BattleTech directory', 'Apache directory listing of BattleTech reference files and tables: 3025_Crib_Sheet.pdf, BV2.xls, Base_to_hit_rules.doc, Battle_Values.doc, BattleTech_valueslvl2.pdf, ISHeavies.xls, MMnet BV/mech tables, Random-Tables-3025.pdf, YoungsTOE08-24-03.xls, megamek-elo-ranking.xls, lct-1xa.jpg and two UrbanMech pages (file dates 2003-2008). lct-1xa.jpg had no Wayback capture; reference files not fetched.', 'Directory of reference sheets/tables (18 files linked; lct-1xa.jpg had no Wayback capture; reference files not fetched).'),
 15: ('BattleTech Diplomacy', 'Fan game mixing Diplomacy with BattleTech: players take a House Lord, Clan Khan, mercenary commander or lesser noble and run a realm (finances, pacts, military, counter-intel). Linked rulesofwarfare.html, unitsandpositions.html and downloads.html saved (downloads page points to BattletechDiplomacyRules.txt, not downloaded); the links page was not fetched.', 'Diplomacy/BattleTech variant summary rules, faction/position table and downloads page saved; archived map, WarShip fleet and logo images saved.'),
 16: ('Lone Wolf\'s Battletech Den', 'Home of Lionel Industries on the planet Inside: planet profile, production lines, Mech/component index and R&D page, plus aerospace fighter construction rules and fighter-class opinions. All six linked pages saved: Inside.html, Mechs.html (Lionel BattleMech index, 5-100 tons), techno.html, aerobuild.txt (Chris Halliday email, 7 Jul 1998, Level 2 aerospace construction steps), aeroclass1.txt (fighter roles) and index2.html.', 'Planet/factory pages, Lionel Mech/component index, and custom aerospace construction rules (aerobuild.txt, aeroclass1.txt) saved.'),
 17: ('Titan O\'Connell\'s Battletech Art Galleries', 'Fan art gallery whose author gathered over 100 BattleTech images from Slayer\'s archive; index links 12 gallery pages (gall1-gall12.html). All 12 gallery pages fetched; archived gallery images downloaded where Wayback has them (see Images section).', '12 art-gallery index pages saved; archived gallery images saved under images/other_geocities/art_galleries/.'),
 18: ('BattleTech Lego Mechs (SoHo/Lofts/9639)', 'Derek Schin\'s Lego BattleTech page: minifig-scale Masakari B (Warhawk) built September 1997 and COM-5S Commando (25t Inner Sphere scout) built October 1997, with photo links. Linked masakari.html and commando.html fetched; contact derek_schin@yahoo.com.', 'Custom Lego Mech pages (2 saved); archived model photos saved under images/other_geocities/lego_mechs/.'),
 19: ('Ninyu Kerai\'s Battletech Page', 'Stanley Wilhelm\'s personal BattleTech page (aka Clavell[WD]DCMS in MechWarrior 4, playing since 1983): board game and MicroProse/Microsoft game discussion, design-collection ZIP downloads (db1_1_11.zip, PersMech.zip, Dboard-3025-26-S7.zip, 3050.zip, 3055-3058_Mechs.zip, 3060_All.zip, 3050to3025Tech.zip) and Mech lists/pictures on his ninyukeraihk account. Linked MPBTmec1/2 and 3050mec1/2 list pages saved; clanmec1/2 and PersMechs had no Wayback capture; ZIP links not fetched.', 'MPBT and 3050 Mech list/picture pages saved; 3 linked pages and 7 design ZIPs not archived.'),
 20: ('Lazerus\'s Emporium of Battletech', 'Small BattleTech page with a map of the Inner Sphere after one year of Clan attacks and a history link. Linked map.html saved.', 'Inner Sphere map page and ismap1a.gif map image saved.'),
 21: ('Battletech (battletechuk)', 'Personal fan page with Characters and Picture Gallery links and a note inviting link exchanges; content built with Yahoo! GeoCities page builder and largely lost to frames/redirects.', 'Personal character/gallery index page.'),
 22: ('battletech (Shadowhawk)', 'MechWarrior persona page set in 3054: the author is "Shadowhawk", piloting a Warhammer named LadyDeath in the Armed Forces of the Federated Commonwealth 1st Royal Guard under Archon-Prince Victor Steiner-Davion; "stay tuned for more".', 'MechWarrior persona/story page with unit badge images.'),
 23: ('Ronin Design - Battletech artwork', 'Gallery moved notice: the BattleTech artwork gallery moved to raptorpirates.com/~ronindesign; only redirect links remain on the GeoCities page.', 'Moved gallery redirect page (no local artwork left).'),
 24: ('BattleTech CCG: MechWarrior card images', 'Scans from the BattleTech: MechWarrior CCG expansion, with card pages for "Airstrikes Close to Home", "Contract with Hansen\'s Roughriders" and "OmniMech-Pod Cache" and a BattleTech card index. Linked card pages ais.../contrccl.html, omnipdcl.html, battech.html fetched.', 'CCG card image pages saved; archived card scans and page images saved under images/other_geocities/ccg/.'),
 25: ('Battletech Miniatures', 'Painted BattleTech miniatures photo gallery from a "grand melee" tournament run by Ron Barter just before Christmas 1999 (son Andrew, Ron, Colin Welland, Randy Sparkes; MUN group), with six thumbnail/full photo pairs and an appeal to identify Mechs.', 'Miniature photo gallery page; archived photos and thumbnails saved under images/other_geocities/miniatures/.'),
 26: ('tiny battletech photo gallery', 'Small "tiny" BattleTech miniatures photo gallery: a Crusader hiding behind a building to ambush a Battlemaster, and a Warhammer and Battlemaster preparing to jump; links back to Nightmare Legions dropship and MechWarrior pages (2 linked pages fetched).', 'Miniature photo gallery; photos saved under images/other_geocities/miniatures_tiny/; linked dropship/RPG pages saved.'),
 27: ('Toadsky\'s Intelligence Review - Austria', 'Toadsky\'s Austria page for BattleTech CCG players: second Outpost season in Vienna, Magiccorner shop address (Porzellangasse 11/12A), Thursday play evenings, last updated 4/6/99, contact r_f_wehringer@teleweb.at. Also covers card trading and war campaign.', 'CCG community page (Austria).'),
 28: ('3d Battletech Uniforms Image Gallery', 'Mark "H20rat" Valentine\'s Poser/Detailer 3D render gallery of BattleTech uniforms and famous people (Clan/Inner Sphere uniforms, portraits); says images may be reused with credit. Gallery images listed on page; archived renders downloaded under images/other_geocities/uniforms/.', '3D uniform render gallery; archived images saved under images/other_geocities/uniforms/.'),
 29: ('Ral Partha / FASA BattleTech catalog archive', 'Copied Ral Partha/FASA catalog page listing BattleTech aerospace fighters, ground vehicles and Mechs with prices (Omnimechs Vulture/Loki/Thor/Madcat/Masakari/Daishi/Dragonfly/Black Hawk/Ryoken/Uller and many more) and order-number links.', 'Fan-copied miniature catalog listing (prices/order numbers).'),
 30: ('Iron Raptor\'s Battletech CCG Site', 'Frameset entry for a fan BattleTech CCG site; frame pages TOCFrame.htm and Personal_Web_Page.htm fetched.', 'CCG fan site frameset + pages saved.'),
 31: ('BATTLETECH (league roster)', 'Fantasy league roster in Blood Bowl style: team "Race: Battlemechs(CD\'s)" coached by Nomor, with Catapult, Hunchback, Wolverine, Thor, Madcat, Griffin, Puma, Lusgust, Raven, Cougar, Bushwacker, Battlemaster, Warhammer, Mauler, Awesome and Atlas players with positional stats/skills and Mech portraits.', 'Fan league team roster with pilot/unit stats; archived Mech portrait images saved.'),
 32: ('CGO BattleTech FAQ', 'Online chat-league FAQ for CGO BattleTech, with administrator Bob "D-Tales" Talbot and pages for home, schedule, events, groups, archives, tools and rules; explains how chat gaming works and using house rules.', 'CGO online league FAQ + linked pages saved; archived Mech/unit graphics saved.'),
 33: ('Toadsky\'s Battletech TCG War Campaign', 'Toadsky\'s Standard Rules 1.0 for a BattleTech TCG war campaign: teams of five with a Star/Lance Commander, 150-card same-affiliation decks, 6-card rule, unique cards, 20-card sideboard, one-hour matches and survival rounds.', 'TCG campaign rules.'),
 34: ('Welcome to the BattleTech SimPod', 'BattleTech SimPod site promising new scenarios, designs and programs; updates 02/02/00 (BattlePack: Ronin Wars scenario) and 07/01/00 (more BattleMech designs, dropship WIP). Poorly linked page: update notes describe content whose links are not in the captured HTML.', 'Fan scenario/design site landing page (updates mention BattlePack: Ronin Wars).'),
 35: ('29th Garrison Cluster: Clan Nova Cat', 'Home page of the fan SLDF 29th Garrison Cluster "Hell\'s Gatekeepers" (Clan Nova Cat): The Remembrance verse, unit composition (Command Force, Attack Alpha/Beta/Gamma, Supernova, Recon) and links to History, Downloads, rosters and BattleTech.ppt (most saved).', 'Fan unit roster, history and roster subpages saved; archived unit pictures and insignia saved where available.'),
 36: ('Mechwarrior: Role-Playing In The Battletech Universe', 'Long essay/guide by Reevan McKay (reevan.mckay@sympatico.ca) on how to run a long-term MechWarrior RPG campaign in the BattleTech universe, reviewing published material and offering campaign advice.', 'MechWarrior RPG campaign guide (7 KB).'),
 37: ('Attack First! Venotar\'s World of BattleTech (links)', 'Link collection page: mostly general science fiction and technology links, with a short BattleTech links section (HayesTech BattleTech Store and the Mercenary Information Base); not a content archive.', 'Mixed link page (only 2 BattleTech store/info links).'),
 38: ('Syon - Your one stop shopping guide to BattleTech', 'Fan reference index (originally jade_rogue): audio tracks from MechWarrior 2, Ghost Bear\'s Legacy and MechWarrior 3, BattleTech history pages, cheats, Clan and Inner Sphere crests, editors, maps, patches and planet/region names (Atreus, Chaos March, Luthien, Lyons Thumb, New Avalon, New Colony Region, Periphery, Sian, Solaris VII, St. Ives, Terra, Tharkad). None of the 10 linked /jade_rogue reference pages (history, cheats, crests, editors, maps, patches, sitemap) had a Wayback capture.', 'Reference hub/index page; linked history/crest/map pages not archived.'),
 39: ('Dark Knights: What is BattleTech?', 'Dark Knights fan group introduction to BattleTech and MechWarrior 3rd Edition: 3062 setting, history of the Star League/Successor Wars, game lines and links to BattleMech page, Dark Knights page and house rules. Linked dark_knights.html and rules.html saved; battlemech.html had no Wayback capture.', 'Intro/reference page; linked Dark Knights page and house rules saved; archived Dark Knights images saved.'),
 40: ('Battletech - Lords of the Battlefield', 'Redirect notice: Lords of the Battlefield moved to www.lordsofthebattlefield.com; only the logo and links remain.', 'Redirect page to new domain.'),
 41: ('ISN: Getting into BattleTech: Advanced', 'ISN fan guide "Getting into BattleTech: Advanced" advising new wargamers to start with CityTech, covering vehicles, infantry, air attacks, urban combat and boxed-set contents; links to Rookies.htm (saved).', 'Beginner\'s buying/guide article; archived product cover images saved.'),
 42: ('Battletech (Spanish novel review)', 'Spanish review and summary of Michael A. Stackpole\'s BattleTech novel, with links to the author\'s other Spanish pages. Already translated with original text in translations.md.', 'Translated novel review (Spanish).'),
 43: ('Battletech (German Ghost Bear/Steiner site)', 'German BattleTech page skeleton with ring navigation, legal/FASA trademark notice, last update 03.01.01, owner Anton Reichl and Deutscher Battletech Ring controls; most content missing in the captured page.', 'German site/ring page (minimal content); archived site graphics and Timber Wolf image saved.'),
 44: ('JR\'s Homepage - BattleTech - Mechs - Atlas (German)', 'Jan Reidemeister\'s German BattleTech Mech database entry for the 100-ton Atlas AS7-K (BV 5961, movement 3/5/0, armour 304, weapons), copyright 1998-2001, last modified 2001-02-26. Already translated in translations.md; linked BT index/mech index fetched.', 'Translated German Atlas stat page; archived Atlas picture and Mech index thumbnails saved.'),
 45: ('Homepage der BattleTech-AG des Nice Dice e.V. (German)', 'Apache directory listing of the German BattleTech-AG Nice Dice e.V. club site: BT-AGinhalt.html, BT-AGlogo.htm, BTLinks.html, BTmain.html, Ordnung.html (28 KB), bt-ag-home.html (file dates 1998-2000). All linked club pages fetched.', 'German club site directory + linked pages saved.'),
 46: ('Battletech (German)', 'German-language BattleTech page with Clan crest links and "Mech des Monats" Behemoth: 100t, internal structure 10t, Vlar 300 reactor, 3/5/3 movement, 20 heat sinks, 288 armour, twin Gauss rifles, small pulse lasers, large pulse laser, Gauss ammo; linked Battle_W.htm and index.html saved; phil1.htm had no Wayback capture.', 'German homebrew Mech stat page + 2 linked pages saved; archived Behemoth picture and Clan images saved.'),
 47: ('BattleTech FAQ (Spanish)', 'Spanish translation of the BattleTech Compendium: The Rules of War FAQ by "El Gran Icebot" (icebot2@mailcity.com), with 15 KB of Q&A on Compendium rules and a link to the original FASA FAQ.', 'Translated rules FAQ (Spanish, 15 KB).'),
}

def html_text(s):
    s = re.sub(r'<(script|style|head)[^>]*>.*?</\1>', '', s, flags=re.S | re.I)
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'</t[dh]>', ' | ', s, flags=re.I)
    s = re.sub(r'<br\s*/?>', '\n', s, flags=re.I)
    s = re.sub(r'</(p|div|tr|li|h[1-6]|table|blockquote|pre|dt|dd)>', '\n', s, flags=re.I)
    s = re.sub(r'<(p|div|tr|li|h[1-6]|table|blockquote|pre)[^>]*>', '\n', s, flags=re.I)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s).replace('\xa0', ' ')
    lines = []
    for ln in s.splitlines():
        ln = re.sub(r'[ \t]+', ' ', ln).strip()
        ln = re.sub(r'^(\| *)+', '', ln)
        ln = re.sub(r'( *\|)+ *$', '', ln)
        if ln:
            lines.append(ln)
    return '\n'.join(lines)

new_rows = []
other_pages = []
for i, r in enumerate(meta, 1):
    fn = r['file']
    src = os.path.join(W, fn)
    shutil.copyfile(src, os.path.join(PDIR, fn))
    raw = open(src, encoding='utf-8', errors='replace').read()
    txt = html_text(raw)
    outrel = f'extracted/pages/{SITE}/{fn}.txt'
    hdr = f"SOURCE: {r['original_url']}\nWAYBACK CAPTURE: {r['capture']}\nFILE: pages/{SITE}/{fn}\n\n"
    open(os.path.join(ROOT, outrel), 'w', encoding='utf-8', newline='\n').write(hdr + txt + '\n')
    local = f'pages/{SITE}/{fn}'
    new_rows.append(dict(site=SITE, kind='html', local_path=local, source_url=r['original_url'],
                         capture_timestamp=r['capture'], bytes=os.path.getsize(src), extracted_text=outrel))
    title, summary, keymat = SUMM[i]
    other_pages.append(dict(number=i, local_file=fn, title=title, original_url=r['original_url'],
                            capture=r['capture'], bytes=r['bytes'],
                            description=r['desc'], summary=summary, key_material=keymat,
                            linked_pages_saved=0))

# linked subpages
linked_meta = {}
for mf in sorted(glob.glob(os.path.join(EXTRA, 'meta_subs*.json'))):
    try:
        data = json.load(open(mf, encoding='utf-8'))
    except Exception:
        continue
    for u in data:
        k = u.get('file')
        prev = linked_meta.get(k)
        if prev is None:
            linked_meta[k] = u
        else:
            # prefer entry with a capture timestamp and successful bytes
            score = lambda x: (bool(x.get('capture')), int(x.get('bytes', 0) or 0) > 0, int(x.get('bytes', 0) or 0))
            if score(u) > score(prev):
                linked_meta[k] = u

EXCLUDE = {'sub029_notes.html'}
linked_rows = []
for fn in sorted(os.listdir(EXTRA)):
    if not fn.startswith('sub'):
        continue
    if fn == 'meta_subs.json' or fn in EXCLUDE:
        continue
    u = linked_meta.get(fn, {})
    src = os.path.join(EXTRA, fn)
    dest = os.path.join(LDIR, fn)
    shutil.copyfile(src, dest)
    ext = fn.rsplit('.', 1)[-1].lower() if '.' in fn else 'html'
    kind = 'html' if ext in ('html', 'htm') else ('text' if ext == 'txt' else ext)
    outrel = ''
    preview = ''
    if kind in ('html', 'text'):
        raw = open(src, encoding='utf-8', errors='replace').read()
        txt = raw if kind == 'text' else html_text(raw)
        outrel = f'extracted/pages/{SITE}/linked/{fn}.txt'
        hdr = f"SOURCE: {u.get('url', '')}\nWAYBACK CAPTURE: {u.get('capture', '')}\nFILE: pages/{SITE}/linked/{fn}\n\n"
        open(os.path.join(ROOT, outrel), 'w', encoding='utf-8', newline='\n').write(hdr + txt + '\n')
        preview = re.sub(r'\s+', ' ', txt).strip()[:300]
        if not preview:
            imgs = re.findall(r'(?:href|src)\s*=\s*["\']?([^"\'\s>]+\.(?:gif|jpe?g|png|bmp))', raw, re.I)
            if imgs:
                preview = 'Image gallery links (' + str(len(imgs)) + '): ' + ', '.join(imgs[:12])
    local = f'pages/{SITE}/linked/{fn}'
    new_rows.append(dict(site=SITE, kind=kind, local_path=local, source_url=u.get('url', u.get('fetched_url', '')),
                         capture_timestamp=u.get('capture', ''), bytes=os.path.getsize(src), extracted_text=outrel))
    sp = int(u.get('source_page', 0) or 0)
    linked_rows.append(dict(source_page=sp, file=fn, local_path=local, source_url=u.get('url', ''),
                            capture=u.get('capture', ''), bytes=os.path.getsize(src), extracted_text=outrel, preview=preview))
    for p in other_pages:
        if p['number'] == sp:
            p['linked_pages_saved'] += 1

# write other-pages.csv
with open(os.path.join(ROOT, 'data', 'other-pages.csv'), 'w', encoding='utf-8', newline='') as f:
    fields = ['number', 'local_file', 'title', 'original_url', 'capture', 'bytes', 'description',
              'summary', 'key_material', 'linked_pages_saved']
    w = csv.DictWriter(f, fieldnames=fields)
    w.writeheader()
    w.writerows(other_pages)
with open(os.path.join(ROOT, 'data', 'other-pages-linked.csv'), 'w', encoding='utf-8', newline='') as f:
    fields = ['source_page', 'file', 'local_path', 'source_url', 'capture', 'bytes', 'extracted_text', 'preview']
    w = csv.DictWriter(f, fieldnames=fields)
    w.writeheader()
    w.writerows(linked_rows)

# update manifest_pages.csv
mpath = os.path.join(ROOT, 'data', 'manifest_pages.csv')
with open(mpath, encoding='utf-8-sig', newline='') as f:
    old = [r for r in csv.DictReader(f) if r['site'] != SITE]
fields = ['site', 'kind', 'local_path', 'source_url', 'capture_timestamp', 'bytes', 'extracted_text']
allrows = old + new_rows
allrows.sort(key=lambda x: (x['site'], x['local_path']))
with open(mpath, 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=fields)
    w.writeheader()
    w.writerows(allrows)

# combined extract
parts = []
for p in other_pages:
    fn = p['local_file']
    ex = os.path.join(EDIR, fn + '.txt')
    if os.path.exists(ex):
        parts.append(f"\n\n# PAGE {p['number']}: {p['title']}\n# FILE: pages/{SITE}/{fn}\n\n" + open(ex, encoding='utf-8').read())
for l in linked_rows:
    if l['extracted_text']:
        ex = os.path.join(ROOT, l['extracted_text'])
        parts.append(f"\n\n# LINKED PAGE: {l['file']} (from page {l['source_page']}, {l['source_url']})\n\n" + open(ex, encoding='utf-8').read())
open(os.path.join(ROOT, 'extracted', SITE + '.md'), 'w', encoding='utf-8', newline='\n').write(
    '# Other Geocities BattleTech pages (47 from collection search) and linked subpages\n' + ''.join(parts))

print('main pages', len(other_pages), 'linked saved', len(linked_rows), 'manifest rows added', len(new_rows))
from collections import Counter
print('linked by source page', Counter(l['source_page'] for l in linked_rows))
