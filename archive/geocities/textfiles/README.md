# textfiles.com BattleTech text files

Old ASCII/text files found by crawling the textfiles.com index pages (directory listing, 1,566 index pages checked; categories include rpg, stories, adventure, games, sf, fun, uploads and subdirectories) and matching BattleTech / BattleMech / MechWarrior / AeroTech / BattleForce / CityTech / FASA / Mech terms. 7 matching files were found and all are saved here in their original form. The same data is in `data/textfiles.csv`.

Original date = date stated in the file where present; textfiles.com file timestamp (`lm`) is the server Last-Modified date of the file on textfiles.com, not the date of writing.

| Local file | Title | Category | Author / source | Original date | Bytes | Lines | source URL |
|---|---|---|---|---|---|---|---|
| `textfiles/omegarul.txt` | BattleTech Omega Rules, Rev. 1.2.2 (Parts 1 and 2) | Custom rules | Hall L. Moore III (Hall Moore), with Patrick Melody and playtesters; moore@gibbs.oit.unc.edu. Archived via RPGNet / Earth's Dreamlands BBS. | 1992 (copyright Hall L. Moore III); file header carries the Earth's Dreamlands / RPGNet banner dated Dec 1, 1993; textfiles.com index says "from Hall Moore (1992)" | 76717 | 1500 | http://www.textfiles.com/rpg/omegarul.txt |
| `textfiles/omegatch.txt` | The Omega Technical Readout v1.2.2 | Units / chassis (custom TRO) | Hall L. Moore III and Patrick Melody; moore@gibbs.oit.unc.edu. Archived via RPGNet / Earth's Dreamlands BBS. | Copyright 1992 Hall L. Moore III; dateline "Tue Feb 9 10:36:55 1993"; textfiles.com index says February 9, 1993 | 217953 | 5593 | http://www.textfiles.com/rpg/omegatch.txt |
| `textfiles/batlslau.txt` | Collection of Additional Rules for BattleTech, by Matt Murphy | Custom rules / weapons / equipment | Matt Murphy (MURRAYMD@UDAVXB.OCA.UDAYTON.EDU), with credited ideas from Jesse Taylor, Clarka, Roleary, Emeu09 and others (credit section at end); archived via RPGNet / Earth's Dreamlands BBS | No date stated in the file. Textfiles.com file timestamp 1999-09-29. The text refers to The BattleTech Compendium and FASA's Unbound, so it is a 1990s compilation. | 101404 | 1960 | http://www.textfiles.com/stories/batlslau.txt |
| `textfiles/rainda.txt` | Rain Dance (MechWarrior fan fiction) | Fiction / scenario story | Douglas M. Warren | No date stated in the file. Textfiles.com file timestamp 1999-10-06. | 16946 | 249 | http://www.textfiles.com/stories/rainda.txt |
| `textfiles/hellfire.mch` | Clan Jade Falcon BattleMech - Hellfire | Units / chassis | Nightblade [71670,3446] (BBS handle; textfiles.com rpg archive) | No date stated in the file. Textfiles.com file timestamp 2001-01-05. | 2311 | 52 | http://www.textfiles.com/rpg/hellfire.mch |
| `textfiles/cheetah.mch` | Clan Ghost Bear "Racemech" - Cheetah Experimental Racemech | Units / chassis | Nightblade [71670,3446] (BBS handle; textfiles.com rpg archive) | No date stated in the file. Textfiles.com file timestamp 2001-01-07. | 1800 | 41 | http://www.textfiles.com/rpg/cheetah.mch |
| `textfiles/battech.sol` | Solution: BattleTech: The Crescent Hawk's Revenge | Game walkthrough (related) | Author not stated in the file. Ends with "Downloaded from P080 Systems (304) 744-2253". Game published by Infocom / Mediagenic (as stated in the file). | No date stated in the file. Textfiles.com file timestamp 2001-05-18. | 12774 | 246 | http://www.textfiles.com/adventure/battech.sol |

## What each file contains

- **`textfiles/omegarul.txt`** — Complete replacement/expansion house rules for BattleTech: new autocannon rates of fire, new missile rules (guidance, Streak, IR, semi-active radar, active radar, anti-radiation, laser guided, countermeasures, rocket pods, Arrow V payloads), new infantry rules (squads, Clan battle armour), vehicle construction and combat, miscellaneous rules, and BattleMech design rules. About 77 KB of rules.

- **`textfiles/omegatch.txt`** — Compendium of Omega-rules BattleMech designs (text says about 130 designs, counting OmniMech chassis as separate designs); this extraction finds 145 design blocks with tonnage lines. Includes Inner Sphere redesigns (e.g. ARC-4XL Archer, AS-7XL Atlas, WHM-7EF Warhammer), Clan OmniMech chassis/configurations (Daishi, Vulture, Black Hawk, etc.) and new designs. Fully compatible with Omega Rules 1.2.2, not with standard FASA rules. Design list extracted to data/textfiles-omega-units.csv.

- **`textfiles/batlslau.txt`** — Large supplement of house rules for BattleTech (101 KB): 2x engine rules, Observer rules, internal structure and armour rules, a weapons list with many new weapons and alternate ammunition types (APDS, bolt thrower, cluster, flechette, HEAP, bangalore, FASCAM, FAE, smoke, swarm, follow-the-leader, radar-guided, radiation-seeking, heat-seeking, laser-guided, tandem-charge, Arrow IV/artillery shells, etc.), and infantry rules. Starts from the assumption that the Clans do not exist.

- **`textfiles/rainda.txt`** — Nine-page BattleTech / MechWarrior short story: Hansen's Roughriders (Devon in his Enforcer "Bushwacker") fight Clan Ghost Bear on Soverzene. Not a unit or rules file.

- **`textfiles/hellfire.mch`** — Fan BattleMech design sheet for the 95-ton Clan Jade Falcon "Hellfire": Endo Steel II internal structure, 380 XL engine, 4/6 movement, 11 (22) heat sinks, 288 points of ferro-fibrous armour, twin Ultra AC/20, ER Small Laser, SRM-6, LRM-5 and Anti-Missile System, with full hit-location and weapon/ammo listing.

- **`textfiles/cheetah.mch`** — Fan quadruped "Racemech" design sheet for the 10-ton Clan Ghost Bear Cheetah scout: 200 XL engine, walking 20 / running 30 / MASC 40, 10 heat sinks, Recon Equipment; zero armour in the sheet; fluff describes it as a 409.6 kph scout design.

- **`textfiles/battech.sol`** — Strategy/walkthrough for the BattleTech computer game The Crescent Hawk's Revenge: scenarios on Lyons, Luthien, etc. Not a unit, chassis or rules file; included because it is BattleTech material found on textfiles.com.


## Omega Technical Readout designs

`data/textfiles-omega-units.csv` lists 145 design blocks parsed from `textfiles/omegatch.txt` (design name, tonnage, line number). The text itself says there are about 130 designs counting OmniMech chassis as distinct designs.

