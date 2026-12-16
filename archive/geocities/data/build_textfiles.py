"""Copy the textfiles.com BattleTech text files into the archive and index them.

Usage: python build_textfiles.py <workdir>   (workdir contains tf_raw/)
Writes archive/geocities/textfiles/, data/textfiles.csv, data/textfiles-omega-units.csv,
and textfiles/README.md.
"""
import os, sys, re, csv, shutil

ROOT = 'C:/repo/salvage-rights/archive/geocities'
W = sys.argv[1]
RAW = os.path.join(W, 'tf_raw')
DEST = os.path.join(ROOT, 'textfiles')
os.makedirs(DEST, exist_ok=True)

FILES = [
 dict(file='omegarul.txt', index_url='http://www.textfiles.com/rpg/', category='Custom rules',
      title='BattleTech Omega Rules, Rev. 1.2.2 (Parts 1 and 2)',
      author='Hall L. Moore III (Hall Moore), with Patrick Melody and playtesters; moore@gibbs.oit.unc.edu. Archived via RPGNet / Earth\'s Dreamlands BBS.',
      date='1992 (copyright Hall L. Moore III); file header carries the Earth\'s Dreamlands / RPGNet banner dated Dec 1, 1993; textfiles.com index says "from Hall Moore (1992)"',
      content='Complete replacement/expansion house rules for BattleTech: new autocannon rates of fire, new missile rules (guidance, Streak, IR, semi-active radar, active radar, anti-radiation, laser guided, countermeasures, rocket pods, Arrow V payloads), new infantry rules (squads, Clan battle armour), vehicle construction and combat, miscellaneous rules, and BattleMech design rules. About 77 KB of rules.',
      lm='2000-06-04'),
 dict(file='omegatch.txt', index_url='http://www.textfiles.com/rpg/', category='Units / chassis (custom TRO)',
      title='The Omega Technical Readout v1.2.2',
      author='Hall L. Moore III and Patrick Melody; moore@gibbs.oit.unc.edu. Archived via RPGNet / Earth\'s Dreamlands BBS.',
      date='Copyright 1992 Hall L. Moore III; dateline "Tue Feb 9 10:36:55 1993"; textfiles.com index says February 9, 1993',
      content='Compendium of Omega-rules BattleMech designs (text says about 130 designs, counting OmniMech chassis as separate designs); this extraction finds 145 design blocks with tonnage lines. Includes Inner Sphere redesigns (e.g. ARC-4XL Archer, AS-7XL Atlas, WHM-7EF Warhammer), Clan OmniMech chassis/configurations (Daishi, Vulture, Black Hawk, etc.) and new designs. Fully compatible with Omega Rules 1.2.2, not with standard FASA rules. Design list extracted to data/textfiles-omega-units.csv.',
      lm='2000-06-04'),
 dict(file='batlslau.txt', index_url='http://www.textfiles.com/stories/', category='Custom rules / weapons / equipment',
      title='Collection of Additional Rules for BattleTech, by Matt Murphy',
      author='Matt Murphy (MURRAYMD@UDAVXB.OCA.UDAYTON.EDU), with credited ideas from Jesse Taylor, Clarka, Roleary, Emeu09 and others (credit section at end); archived via RPGNet / Earth\'s Dreamlands BBS',
      date='No date stated in the file. Textfiles.com file timestamp 1999-09-29. The text refers to The BattleTech Compendium and FASA\'s Unbound, so it is a 1990s compilation.',
      content='Large supplement of house rules for BattleTech (101 KB): 2x engine rules, Observer rules, internal structure and armour rules, a weapons list with many new weapons and alternate ammunition types (APDS, bolt thrower, cluster, flechette, HEAP, bangalore, FASCAM, FAE, smoke, swarm, follow-the-leader, radar-guided, radiation-seeking, heat-seeking, laser-guided, tandem-charge, Arrow IV/artillery shells, etc.), and infantry rules. Starts from the assumption that the Clans do not exist.',
      lm='1999-09-29'),
 dict(file='rainda.txt', index_url='http://www.textfiles.com/stories/', category='Fiction / scenario story',
      title='Rain Dance (MechWarrior fan fiction)',
      author='Douglas M. Warren',
      date='No date stated in the file. Textfiles.com file timestamp 1999-10-06.',
      content='Nine-page BattleTech / MechWarrior short story: Hansen\'s Roughriders (Devon in his Enforcer "Bushwacker") fight Clan Ghost Bear on Soverzene. Not a unit or rules file.',
      lm='1999-10-06'),
 dict(file='hellfire.mch', index_url='http://www.textfiles.com/rpg/', category='Units / chassis',
      title='Clan Jade Falcon BattleMech - Hellfire',
      author='Nightblade [71670,3446] (BBS handle; textfiles.com rpg archive)',
      date='No date stated in the file. Textfiles.com file timestamp 2001-01-05.',
      content='Fan BattleMech design sheet for the 95-ton Clan Jade Falcon "Hellfire": Endo Steel II internal structure, 380 XL engine, 4/6 movement, 11 (22) heat sinks, 288 points of ferro-fibrous armour, twin Ultra AC/20, ER Small Laser, SRM-6, LRM-5 and Anti-Missile System, with full hit-location and weapon/ammo listing.',
      lm='2001-01-05'),
 dict(file='cheetah.mch', index_url='http://www.textfiles.com/rpg/', category='Units / chassis',
      title='Clan Ghost Bear "Racemech" - Cheetah Experimental Racemech',
      author='Nightblade [71670,3446] (BBS handle; textfiles.com rpg archive)',
      date='No date stated in the file. Textfiles.com file timestamp 2001-01-07.',
      content='Fan quadruped "Racemech" design sheet for the 10-ton Clan Ghost Bear Cheetah scout: 200 XL engine, walking 20 / running 30 / MASC 40, 10 heat sinks, Recon Equipment; zero armour in the sheet; fluff describes it as a 409.6 kph scout design.',
      lm='2001-01-07'),
 dict(file='battech.sol', index_url='http://www.textfiles.com/adventure/', category='Game walkthrough (related)',
      title='Solution: BattleTech: The Crescent Hawk\'s Revenge',
      author='Author not stated in the file. Ends with "Downloaded from P080 Systems (304) 744-2253". Game published by Infocom / Mediagenic (as stated in the file).',
      date='No date stated in the file. Textfiles.com file timestamp 2001-05-18.',
      content='Strategy/walkthrough for the BattleTech computer game The Crescent Hawk\'s Revenge: scenarios on Lyons, Luthien, etc. Not a unit, chassis or rules file; included because it is BattleTech material found on textfiles.com.',
      lm='2001-05-18'),
 dict(file='BTECHII.DOC', index_url='http://cd.textfiles.com/hackersencyc/PC/SOFTDOX/', category='Game reference / controls (related)',
      title='BattleTech II: The Crescent Hawk\'s Revenge - Game Controls and Command Reference',
      author='Cuthbar Cruelhearted (docs by); contact credits Einsteins Emporium and Digital Underground. Archived on the THC BBS Archive CD-ROM (cd.textfiles.com SOFTDOX).',
      date='No date stated in the file. cd.textfiles.com file timestamp 2003-06-11. Reference for the 1990 Infocom/Mediagenic game.',
      content='Controls and command reference for BattleTech II: The Crescent Hawk\'s Revenge: function keys and lance control, movement and selection commands, Mech selection definitions (LNG/MED/CLS), heat and damage displays, targeting, buildings/terrain, artillery (shelling, rolling barrage), strafing, and satellite map.',
      lm='2003-06-11'),
 dict(file='BTECHWEP.DOC', index_url='http://cd.textfiles.com/hackersencyc/PC/SOFTDOX/', category='Custom rules / weapons / equipment',
      title='BattleTech Weapons (fan weapon and equipment rules)',
      author='Author not stated in the file. Archived on the THC BBS Archive CD-ROM (cd.textfiles.com SOFTDOX); text ends with "Another file downloaded from" banner.',
      date='No date stated in the file. cd.textfiles.com file timestamp 2003-06-11. The rules describe the Anti-Missile System, Arrow IV, Gauss Rifle and other 1990s BattleTech equipment.',
      content='Fan rules for BattleTech weapons and equipment: Anti-Missile System, Arrow IV missile system, ER Large Laser/PPC, Gauss Rifle, KWI Ultra Autocannon 5, LB 10-X Autocannon, one-shot missile packs, pulse laser, Streak SRM-2, Swarm and Thunder LRMs, Artemis IV, Beagle Active Probe, Guardian ECM, MASC, NARC beacon, CASE, double heat sinks, Endo Steel, ferro-fibrous armour and XL engines, plus weapons/equipment tables.',
      lm='2003-06-11'),
 dict(file='LOCUST.TXT', index_url='http://cd.textfiles.com/hackersencyc/PC/SOFTDOX/', category='Units / chassis (canon TRO text)',
      title='BattleTech Technical Readout 3025: LCT-1V Locust',
      author='Author not stated in the file. Transcribed FASA BattleTech Technical Readout 3025 entry, archived on the THC BBS Archive CD-ROM (cd.textfiles.com SOFTDOX).',
      date='No date stated in the file. cd.textfiles.com file timestamp 2003-06-11. The text is the classic Technical Readout 3025 Locust entry.',
      content='Classic TRO 3025 entry for the 20-ton LCT-1V Locust: Overview and Capabilities text, Battle History, Variants, Notable MechWarriors, and full stats (120 engine, walk 8/run 12, 10 heat sinks, 48 armour, medium laser, two machine guns, MG ammo).',
      lm='2003-06-11'),
 dict(file='WASP.TXT', index_url='http://cd.textfiles.com/hackersencyc/PC/SOFTDOX/', category='Units / chassis (canon TRO text)',
      title='BattleTech Technical Readout 3025: WSP-1A Wasp',
      author='Author not stated in the file. Transcribed FASA BattleTech Technical Readout 3025 entry, archived on the THC BBS Archive CD-ROM (cd.textfiles.com SOFTDOX).',
      date='No date stated in the file. cd.textfiles.com file timestamp 2003-06-11. The text is the classic Technical Readout 3025 Wasp entry.',
      content='Classic TRO 3025 entry for the 20-ton WSP-1A Wasp: Overview, Capabilities, Battle History, Variants and full stats (120 GM engine, walk 6/run 9/jump 6, 10 heat sinks, 48 armour, medium laser, SRM 2, SRM ammo, jump jets).',
      lm='2003-06-11'),
]

for f in FILES:
    src = os.path.join(RAW, f['file'])
    dst = os.path.join(DEST, f['file'])
    shutil.copyfile(src, dst)
    data = open(src, 'rb').read()
    f['bytes'] = len(data)
    f['lines'] = data.count(b'\n') + 1
    f['source_url'] = f['index_url'].rstrip('/') + '/' + f['file'] if f['file'] != 'battech.sol' else 'http://www.textfiles.com/adventure/battech.sol'
    f['local_path'] = 'textfiles/' + f['file']

fields = ['file', 'local_path', 'title', 'category', 'author', 'date', 'content', 'source_url', 'index_url', 'lm', 'bytes', 'lines']
with open(os.path.join(ROOT, 'data', 'textfiles.csv'), 'w', encoding='utf-8', newline='') as fp:
    w = csv.DictWriter(fp, fieldnames=fields)
    w.writeheader()
    for f in FILES:
        w.writerow({k: f.get(k, '') for k in fields})

# Omega Technical Readout design list
txt = open(os.path.join(RAW, 'omegatch.txt'), encoding='latin-1').read().replace('\r', '')
lines = txt.split('\n')
units = []
BAD = re.compile(r'^(Tonnage|Heat|Engine|Walk|Run|Jump|Gyro|Cockpit|Internal|Armor|Weapon|Type|BattleTech|Item|R/L|Head|CT|LT|RT|LA|RA|LL|RL)\b')
for i, l in enumerate(lines):
    m = re.match(r'^Tonnage\s+(\d+(?:\.\d+)?)', l)
    if not m:
        continue
    tons = m.group(1)
    name = ''
    for j in range(i - 1, max(0, i - 12), -1):
        t = lines[j].strip()
        if not t or t.startswith(('---', 'Internal', 'Armor')) or BAD.match(t):
            continue
        name = t
        break
    units.append({'design': name, 'tonnage': tons, 'source_file': 'textfiles/omegatch.txt', 'line': i + 1})
with open(os.path.join(ROOT, 'data', 'textfiles-omega-units.csv'), 'w', encoding='utf-8', newline='') as fp:
    w = csv.DictWriter(fp, fieldnames=['design', 'tonnage', 'source_file', 'line'])
    w.writeheader()
    w.writerows(units)
print('text files', len(FILES), 'omega unit blocks', len(units), 'unique names', len(set(u['design'] for u in units)))

r = ['# textfiles.com BattleTech text files\n',
     'Old ASCII/text files found by crawling the textfiles.com index pages (directory listing, 1,566 index pages checked; categories include rpg, stories, adventure, games, sf, fun, uploads and subdirectories) and matching BattleTech / BattleMech / MechWarrior / AeroTech / BattleForce / CityTech / FASA / Mech terms. The continued crawl also checked the cd.textfiles.com archive indexes and found four BattleTech documents in the THC BBS Archive CD-ROM (`hackersencyc/PC/SOFTDOX`). All matching files are saved here in their original form. The same data is in `data/textfiles.csv`, and the combined report with the Geocities material is `../README.md`.\n',
     'Original date = date stated in the file where present; textfiles.com file timestamp (`lm`) is the server Last-Modified date of the file on textfiles.com, not the date of writing.\n',
     f'| Local file | Title | Category | Author / source | Original date | Bytes | Lines | source URL |',
     '|---|---|---|---|---|---|---|---|']
for f in FILES:
    r.append(f"| `{f['local_path']}` | {f['title']} | {f['category']} | {f['author']} | {f['date']} | {f['bytes']} | {f['lines']} | {f['source_url']} |")
r.append('\n## What each file contains\n')
for f in FILES:
    r.append(f"- **`{f['local_path']}`** — {f['content']}\n")
r.append(f"\n## Omega Technical Readout designs\n\n`data/textfiles-omega-units.csv` lists {len(units)} design blocks parsed from `textfiles/omegatch.txt` (design name, tonnage, line number). The text itself says there are about 130 designs counting OmniMech chassis as distinct designs.\n")
open(os.path.join(DEST, 'README.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(r) + '\n')
