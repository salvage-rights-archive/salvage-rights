// The titles of the works behind the counts in archaeology-leads.ts, by site and kind. Only a site's own page loads this file (ui/fan-tro/ArchaeologyLeadPage.tsx),
// so it stays out of the Fan TROs page's code. Each list is as long as the count it stands behind.
import type { LeadKind } from "./archaeology-leads";

export const LEAD_TITLES: Readonly<Record<string, Readonly<Partial<Record<LeadKind, readonly string[]>>>>> = {
"antian":{
"Rules":[
"ＬＡＭ運用ルール (LAM Operation Rules)"
],
"RPG":[
"メックウォーリアＴＲＰＧリプレイ (MechWarrior RPG Replay 1)",
"メックウォリア９９１１１７ (MechWarrior Replay 2)",
"mech991217 (MechWarrior Replay 3)",
"メックウォリアＴＲＰＧリプレイ第６回（最終回） (MechWarrior RPG Replay 6, Final)",
"メックウォリアーＴＲＰＧリプレイ５月１７日 (MechWarrior RPG Replay, 17 May)",
"バトルテック／メックウォリアーＴＲＰＧリプレイ現代編第２回 (Modern-Era Replay 2)",
"BattleTech TRPG replay log 2099-11-10",
"Uragirimono (Antian BattleTech TRPG fan fiction)",
"BattleTech TRPG replay log 2099-11-17",
"BattleTech TRPG replay log 2099-12-17",
"BattleTech TRPG replay log 2000-03-26",
"BattleTech TRPG replay log 2000-05-17",
"BattleTech TRPG replay log 2000-05-28"
]
},
"wolvesau":{
"Rules":[
"Armageddon Unlimited Rank Structure"
],
"Factions":[
"Armageddon Unlimited Brigade by Lance",
"1st Headquarters Battalion TO&E",
"Intake, Assessment and Training Battalion (IAT)",
"Reserve Battalion TO&E",
"Table of Organizations and Equipment - MechWarrior: Tactics",
"Armageddon Unlimited History",
"Wolf Family Mercenary Units Historical Time-Line",
"Real-World Unit History"
]
},
"battlebunker":{
"Campaigns":[
"Campaña en Kathil 3062-3065"
],
"RPG":[
"¡Noticias desde Kathil!",
"¡¡¡¡EXTRA, EXTRA!!!!"
]
},
"geo-battlecalc":{
"Tools":[
"BattleCalc3055"
]
},
"battleint":{
"Units":[
"Record Book Eight: Members Mechs I - BattleInt",
"Record Book Ten: Wolf Dragoon's - BattleInt",
"Record Book Eleven: Gray Death Legion & Kell Hounds - BattleInt",
"Record Book Twelve: UK & US Newsletter Mechs - BattleInt",
"Record Book Fourteen: MechForce Germany Mechs - BattleInt"
]
},
"bmdframe":{
"Tools":[
"BattleMech Designer 9.7"
]
},
"geo-saratin":{
"Factions":[
"Ghost Bear, Blood Spirit and Steiner chapters"
],
"RPG":[
"Ghost Bear role-playing story setting"
],
"Tools":[
"TruebornPageConnectar"
]
},
"btbr_club":{
"Rules":[
"Dados de Clima",
"Infantaria – regras simplificadas",
"Torre fixas, campos minados, edifícios para cenários de Battetech",
"Regras Batalha de Tukayyid",
"Usando dados de movimento",
"Veículos – Regras Simplificadas"
],
"Scenarios":[
"Cenário: O Colecionador",
"Cenário: O Colecionador II – Belerofonte",
"Cenário: O Colecionador III – Atlas II",
"[Cenário Oficial BTBR] Maio – A Guarnição esquecida",
"[Cenário oficial] Junho – Condições Extremas",
"Fuja, Destrua, Conquiste: 10 Missões de Alto Risco para A Game of Armored Combat",
"10 Ideias de Cenários Rápidos para BattleTech e Alpha Strike",
"Missão de abril – A Caveira e a Aranha",
"Missão: Flashpoint Recon",
"Missão: Os Segredos de Helm",
"Missão: Retorno do Dragoon",
"Missão: Urban Uprising"
],
"Campaigns":[
"[Campanha] A conquista de Ankaa",
"Guerra de 3039 – Linha de Conflito – Kesai IV",
"Guia de Campanha: Meio dia em Highwater",
"Guia de Criação de Campanhas",
"Restauração de Arano: Guia de Campanha",
"[Campanha] Batalha de Tukayyid"
],
"Tools":[
"lancas-prontas-da-casa-liao",
"lancas-prontas-da-casa-marik",
"Lanças prontas da Casa Steiner",
"Tilhas Batalha de Tukayyid"
]
},
"battletech_info":{
"Rules":[
"DBTM 2005 rules (German BattleTech Championship, Tech Level 1)"
]
},
"geo-elbola1":{
"Rules":[
"BattleTech Diplomacy"
]
},
"battletechesp":{
"Units":[
"Republic III (experimental Technical Readout)"
],
"Scenarios":[
"The Fall of Terra: Hold the Line (scenario 1)",
"The Fall of Terra: When the Bough Breaks (scenario 2)"
]
},
"fanonwiki":{
"Units":[
"Nydus",
"Odin",
"Stingbat",
"Aardvark",
"Technical Readout: 3063",
"Atlas IIC",
"Project Dark Phoenix",
"Eye APC A-73",
"Eye APC A-73/TRO",
"Triarii",
"Grognard",
"Black Dog",
"Lightrunner",
"Panther II",
"Mule (Custom Mech)",
"Tinman II",
"Red Fox II",
"Avalanche (DropShip)",
"Abomination",
"Nightmare (Custom Mech)",
"Dagger (BattleMech)",
"Brobdingnag",
"Griffin GRF-6N (Custom)",
"Hunchback (Custom)",
"Glass Spider (Custom Quad)",
"Bandeirante",
"Ballista",
"Forte (Custom Mech)",
"Ragnarok",
"Frey",
"Mad Cat Mk III",
"KC-1 Killer Croc",
"Balaam (Custom Mech)",
"Talos (MekTek)",
"Tenchi (MekTek)",
"Wildcat (MekTek)",
"Shadow Heart",
"Assassin II (MekTek)",
"Leviathan (Custom 'Mech)",
"Victory",
"Firestorm (Custom 'Mech)",
"Prophecy",
"Ascendant",
"STN-9O Sentinel",
"Fortis",
"Novasurfer",
"David (Custom Mech)",
"Gauntlet",
"Ban Tang",
"F-62 Mothwing",
"Steyr",
"Nike (Custom Mech)",
"Puck (Custom Mech)",
"Athena (Custom Mech)",
"Tanto",
"Warlock (Custom Mech)",
"Black Cobra (Omni-VTOL)",
"Wilhelm (Custom Mech)",
"Myrmidon (Custom Mech)",
"Remous (Custom Mech)",
"Romulous (Custom Mech)",
"King David (Custom Mech)",
"Dirk",
"Culverin",
"Pontiac",
"Mace (Custom vehicle)",
"Caltrop",
"Possum",
"Anaconda (Combat vehicle)",
"Warthog (Aerospace fighter)",
"Blood Prophet",
"Hellforge",
"Alexis",
"Raptor (Aerospace Fighter)",
"Rivet Joint",
"Uziel-5D",
"Eclipse",
"Abrams",
"Harrier",
"Amateraus (Custom ASF)",
"Bushmaster",
"Great White",
"Spooky",
"Combat Shadow",
"Combat Talon",
"Frost Byte",
"Goryo (Custom Mech)",
"Typhon (Custom 'Mech)",
"Wardog",
"Demolisher II MT (Custom)",
"Hercules (Combat Vehicle)",
"Tarawa",
"Mosquito (Mech)",
"Panzerfaust",
"Gilgamesh",
"Shikoku",
"Pulse Laser Boat",
"Smoke Jumpers",
"Suppon",
"Kuma (Fanon)",
"Kitsune",
"En Ki Du",
"Kure-n",
"Karasu (Artillery LAM)",
"Amatsu Suppon (Zombie C3+Command Turtle)",
"Hejjihoggu",
"Ares (MekTek)",
"Nadin",
"Dog of War",
"War Hound",
"Harlocke",
"Jolly Roger (Custom JS)",
"Kitsune Turbo",
"Kitsune Hyper",
"Onryu",
"Sabretooth",
"Salvour Mobile Repair Yard Station",
"Search Excalibur Mech",
"Shinigami (God Mech)",
"Smilodon",
"Snow Leopard",
"Zeus Omni",
"Savannah Master II",
"Catapult IIC",
"Yurei (Custom 'Mech)",
"Tsar",
"VTlaser Artillery",
"Guandao class",
"Ice Fang class",
"Hades",
"Pendragon class",
"Teiwaz class",
"Lava Fang class",
"Volt",
"Experimental Technical Readout : The Society",
"Delranes Military Equipment - The Clans (3105 Update)",
"Delranes Fighting Ships 3061",
"Omicron 113 (mech)",
"Omicron crab mech Crabzilla",
"Omicron Drex Rex",
"Omicron Alpha Wolf",
"Omicron True Omega explorador",
"Olion (Omicron light mech)",
"Omigran (Omicron medium mech)",
"Thunderer (Omicron Heavy Mech)",
"Death Blitzer (Omicron Assault mech)",
"Omicron Dismember (LAM LIGHT MECH)",
"Omicron Mega Tank",
"Omicron Drop Ship/Battleship",
"Omicron Void Drop ship",
"Omicron Zeta Power armor",
"Omicron S.W.A.T power armor",
"Technical Readout: 2866 - Rise of the Scavengers",
"Touman 3049: Eve of Armageddon",
"Technical Readout: Shadows of War",
"TRO: Built For War",
"Technical Readout: 3150 Lyran Commonwealth Supplemental Revised",
"Technical Readout: Project Zhukov",
"Technical Readout: N & B",
"Technical Readout: N & B II",
"Technical Readout: Lords of the Battlefield",
"Technical Readout: 3028 - Know Thy Enemy",
"Dark Age Warbook",
"Davion III (WarShip)",
"Technical Readout: Davion & Davion (Deceased)",
"Technical Readout: 3071 Faberystwyth Militia",
"FF-1 Firefighter",
"SNM-7 Snowman",
"CO-O1 Frosty",
"Technical Readout: 3031",
"Technical Readout: TRO42.COM",
"Typhon (Destroyer)",
"Technical Readout: Project Nelson",
"NMS Beer Keg of Science! (WarShip)",
"Essex III (Destroyer) FCBC",
"Brandt (Corvette) FCBC",
"Vincent (Destroyer) FCBC",
"Dart (Light Cruiser) FCBC",
"Riga (Frigate) FCBC",
"Vincent Corvette (2774) FCBC",
"Builder Yardship",
"Helepolis HEP-3Hb",
"Texas (Battleship) FCBC",
"Indianapolis (Heavy Cruiser)",
"South Dakota (Battleship)",
"Monsoon (Battleship) FCBC",
"Mercury (Heavy Battleship) ATwT",
"Lion DropShip (Infantry) FCBC",
"Independence Patrol DropShip (Escort Carrier)",
"Independence Patrol DropShip (Pocket Warship)",
"Independence Patrol DropShip (Marine Transport)",
"Lola IV (Destroyer) Katherine-verse AU",
"Ark Royal (Warship)",
"Feral (Battlecruiser) Katherine-verse AU",
"UrbanMC (ATwT)",
"Ganesha (Assault Transport)",
"Shattered Dawn - Technical Readout: 2800",
"Deimos (Battlearmor)",
"Landmark Class Destroyer",
"Sampan III Class Cutter (WarShip)",
"Kentares Class Escort Carrier",
"Chieftain Command DropShip (Katherine-verse AU)",
"Sovereign (Aerospace Carrier) ATwT",
"Ferret Power Armor",
"Ferret Power Armor (Fast Infantry)",
"Ferret Power Armor (Marine)",
"Marsden II Class Cruiser",
"Marine Titan (Assault) DropShip FCBC",
"Titan II Class Dropship",
"The Naval Archive",
"Maelstrom MTR-3C",
"Steamer-Class DropShip",
"Montgomery-class DropShip (Mech/ASF Carrier)",
"Derecho-class DropShip (Assault Ship)",
"Monsoon (Battleship) Katherine-verse AU",
"Necromancer-class DropShip (Battlefield Salvage Ship)",
"DDS Makani ʻIno (Argo-class DropShip)",
"Tramp Royal-class JumpShip",
"Perilous Heavy BattleMech",
"Zonbi Light BattleMech",
"Caballo (Cavalry Attack VTOL)",
"Akuma Assault BattleMech (IDGL)",
"Swordsman Medium Battlemech (IDGL)",
"Stalker Assault Battlemech (BSC)",
"Stinger Light BattleMech (ProtoMech Webcomic)",
"Icarus Medium BattleMech (IDGL)",
"Gargoyle Medium BattleMech (IDGL)",
"Emperor Assault BattleMech (GLDS)",
"Destructor Assault BattleMech",
"Technical Readout: Terran Hegemony (Project LEGION AU)",
"Technical Readout: Project Dark Phoenix",
"Hornet LAM",
"Blizzard Mk10 Exoskeleton",
"Whitworth \"Wetworth\"",
"Redleg",
"Aardvark LAM",
"UrbanMech (FuH)",
"Marauder MAD-3Rn (FuH)",
"Charger CGR-1WC (FuH)",
"Archer ARC-2W-MML (FuH)",
"Goliath II (FuH)",
"Pioneer Class Patrol/Scout Cutter (Primitive JumpShip)",
"Great Tortoise (Dropship)",
"Wasp WSP-2K (FuH)",
"Yamato (Battleship) ATwT",
"Technical Readout: 3027",
"Ajax Assault Transport (Dropship) Katherine-verse AU",
"BattleTech: Wars of Grievance",
"UrbanMech Assault",
"Calderon Class Battleship (BtH)",
"Goliath Class Guardship (DropShip) (BtH)",
"Rattlesnake Tank (BtH)",
"Skyhawk AeroSpace Fighter (BtH)",
"Legionnaire Class Troop Carrier DropShip (BtH)",
"Thunderbolt TDR-5T (BtH)",
"Patton II MBT",
"Paladin Heavy OmniMech (ECotS)",
"Ranger Heavy OmniMech (ECotS)",
"Sunhawk Medium OmniMech (ECotS)",
"Yamato Class Battleship (FedSuns Reborn)",
"Operation Lancaster",
"Argus Heavy OmniMech (TFSR)",
"Technical Readout: 3062 Orion Aerospace LTD",
"Alexandria Class CoreShip",
"Technical Readout: Fan Council 3048",
"Experimental Technical Readout: Ghost and Shadows",
"Technical Readout: 3069 Orion Aerospace LTD",
"Valkyrie Light OmniMech (TFSR)",
"Javelin Light OmniMech (TFSR)",
"Technical Readout: Aries Initiative",
"Technical Readout: Syberia",
"Magistracy Intelligence Report - Technical Readout 3160",
"Victor Assault OmniMech (TFSR)",
"Pike Militia Support Tank (TBG)",
"TRO: 3176 Hegemony Refits",
"Igor",
"Bonaventure Class Corvette (Refits) (Great Captain Robert Tales)",
"Magpie Light BattleMech (RR AU)",
"Eradicator Assault BattleMech (ECotS)",
"Rifleman RFL-3N \"BriarPatch\"",
"Atacama Primitive Light Tank (NIH)",
"Dervish DV-6M \"Devil Cat\"",
"Delranes Military Equipment 3059",
"Poleaxe Medium BattleMech (TtWTWT)",
"Starseeker Heavy ASF (WoW:TFM)",
"M5.1 Class Drone Destroyer (WoWS)",
"M5.2 Class Drone Destroyer (WoWS)",
"T-9 Doberman Battle Armor (Drone)",
"DCU-02 Damage Control Unit Drone (Repair Spider)",
"TRO Imperial Series Vol. 1",
"Arcadia Class Cruiser/Carrier (WoWS)",
"Flower Class Corvette (WoWS)",
"Arsenal Class Combined Arms Transport (WoWS)",
"Arsenal Class Gunship DropShip (WoWS)",
"Arsenal Class Aerospace Carrier Dropship (WoWS)",
"Hazard Class Corvette (WoWS)",
"Technical Readout: 3062 Clan Wolverine",
"Uratha Class Battlecruiser (WoWS)",
"Hyperion (Heavy Cruiser) ATwT",
"Anna Rosse (Battlecruiser) ATwT",
"Regulus Class Frigate (ATwT)",
"Technical Readout: 3024 Tell The World That We Tried",
"Okha Missile Tank",
"Unity Class Frigate (ATwT)",
"Hippogriff Medium BattleMech (OP)",
"OZ Picket Corvette (TBG)",
"Unity City Class Assault Cruiser (TBG)",
"Ptolemaios Class Transport Warship (InaG)",
"Warmaster",
"Technical Readout: Whetsone Industrial",
"Worker Crab",
"Crane Utility LAM",
"UrbanMech IIC Eyrie",
"Dominion Class Combat DropShip",
"Recognition Guide: Opalescent Reflections",
"Swayback Medium OmniMech (OP)",
"Cor-Star Aerospace Fighter (OP)",
"Veritas Assault BattleMech (BotH)",
"Hollander LAM",
"G-Class Cargo Transport (DropShip)",
"Swordsman Medium BattleMech (BotH)",
"Pride Class Destroyer Escort",
"Riverjack",
"Svalinn Class Light Cruiser (WarShip)",
"Frisbee Light BattleMech",
"Technical Readout - Lost Units of the Star League",
"Magistracy Intelligence Report - TRO 3160",
"Bug-Eye III Class Surveillance Ship (RTNING)",
"Kerensky Regimental Command Mech",
"Zanbato Assault BattleMech (BotH)",
"Battleship Yamato (Zhukov AU)",
"BattleAxe Heavy BattleMech (BotH)",
"New Clans - XTRO Periphery",
"Danai Class Battleship/Battle Carrier (RR AU)",
"Mithril Battle Armor (BotH)",
"WildCat Heavy BattleMech (BotH)",
"Technical Readout: Helm",
"Technical Readout: 3059",
"ROM Dossier: SLDF WarShips 2765",
"ROM Dossier: WarShips of the Great Houses 2765",
"Steinerpanzer A7 (Combat Vehicle)",
"Char M35 (Combat Vehicle)",
"Technical Readout: Helm Refits",
"Usfar (Suzame) Scout Car",
"Svperbvs MMMCXVI Tank (Combat Vehicle)"
],
"Equipment":[
"VTlaser",
"Autocannon/15",
"Heavy Autocannon",
"Heavy AC/4",
"Heavy AC/8",
"Heavy AC/15",
"Heavy AC/30",
"LB 15-X AC",
"Ultra AC/15",
"SRM-8",
"SRM-10",
"Streak SRM-8",
"Streak SRM-10",
"Ion Cannon",
"Napalm Bomb",
"PPP (Clan Pulse Partical Projector)",
"Fullerene Endochassis",
"TA-e (Target Acquisition - Enabled) Laser System",
"Omicron Dark matter Cannon",
"Omicron USRPM",
"Omicron MWL (Microwave Laser)",
"Clan Targeting Railgun",
"Landmark Turret System",
"Skip Drive (Nebula Confederation)",
"Advanced Gun System (ATwT)",
"Rotary Rifle Cannon"
],
"Rules":[
"Repairing Equipment",
"Tractor-Trailer Loads",
"Partial Cover",
"House Rules: Weapon Design Quirks (Not Invented Here)",
"House Rule: Machine Gun Ammo Explosion (Not Invented Here)",
"House Rules: Combat Vehicle Design Quirks (Not Invented Here)",
"Flechs Sheets",
"Gator & LOS Trainer (Game Aid)",
"BattleTech: Instant Action",
"Battletech: Delta Horizon",
"Ace Combat: Conversion Rules for MechWarrior Destiny RPG",
"BATTLETECH - Alpha Strike House Rules; Fleet Engagements",
"Force Command Primer"
],
"Scenarios":[
"The Diamond Gambit (Scenario Book)",
"Through the Jaws of Defeat (Scenario Book)",
"The Ghost Bear Spear (Scenario Book)",
"A Fool's Errand (Scenario Book)",
"Craving Their Own Destiny (Scenario Book)",
"T-Minus 80 (Scenario Book)",
"Trail of Blood (Scenario Book)",
"Rubal 3025 (Campaign Book)",
"Simple Scenario Pack (Scenario Book)",
"Victoria Mors Judicium (Scenario Book)",
"Root of All Evil (Scenario Book)"
],
"Campaigns":[
"Alternate, 4th Succession War History",
"Field Manual: Terran Republic 2785",
"Field Manual: Mercenaries: Supplemental 3060: Fury's Fusiliers",
"Shattered Dawn - Project Phoenix",
"Shadow Lords: House Amaris Sourcebook",
"Army Report: Free Worlds League Military, 3025",
"Army Report: Draconis Combine Mustered Soldiery, 3025",
"Army Report: Armed Forces of the Federated Suns, 3025",
"Army Report: Lyran Commonwealth Armed Forces, 3025",
"Army Report: Capellan Confederation Armed Forces, 3025",
"The Kapteyn Universe",
"Field Manual Clans (Kapteyn Universe)",
"Shattered Dawn - Mercenary Guild",
"Field Report: AFFS (Kapteyn Universe)",
"Battletech: The Hexening (Map Book)",
"Katherine-verse AU",
"Alternate Timeline with Thanks (AU)",
"Fate Can Be Cruel",
"Field Manual: The Outer Colonies",
"Big Book of Primitive Jumpships",
"Ngo Megaverse",
"Tall Tales",
"Era Report: 3052 The Aurigan Reach",
"Fleet Admiral's Guide to the Inner Sphere (Katherine-verse)",
"Empires Aflame (Fan Expansion)",
"Field Manual: Terran Supremacy",
"Field Manual: Confederated Suns",
"Field Manual: Rim Federation",
"Dust Devils AU - Summary",
"Project LEGION",
"Free Trader's Guide to the Inner Sphere (Katherine-verse)",
"Special Era Report 3142 - Beyond the Looking Glass",
"Field Manual: Clan Wolverine in Hiding",
"Supplemental Report: Nebula Confederation",
"MechWarrior Second Edition Optional Rules (RPG)",
"The Outer Colonies Region (Source Book)",
"Golden Lion AU Supplemental",
"Reign of the Tetakuni",
"War of 3056 Military Operations, Volume 1",
"Handbook: Smoke Jaguar",
"Revenants of the Star League",
"Field Manual: The Society",
"Concertverse AU",
"State Profile: Republic of Crossroad",
"Stars Aflame: War Fleets of Empires Aflame",
"The Fourth Succession War (Kapteyn Universe)",
"Inner Sphere Supplemental 3032 (Kapteyn Universe)",
"Field Report: HAF (Kapteyn Universe)",
"Field Report: LCAF (Kapteyn Universe)",
"Field Report: Minor Powers (Kapteyn Universe)",
"Field Report: CCAF (Kapteyn Universe)",
"Field Report: Periphery (Kapteyn Universe)",
"Field Report: DCMS (Kapteyn Universe)",
"Field Report: FWLM (Kapteyn Universe)",
"Golden Lion AU",
"Inner Sphere Supplemental 3035 (Kapteyn Universe)",
"Interstellar Expeditions - Strange Tales from Nebula California (Nebula Confederation)",
"Battletech: Outworlds Wastes (Casual Campaigns)",
"Field Report: Loyalist Clans (Kapteyn Universe)",
"Field Report: Crusader Clans (Kapteyn Universe)",
"Lyre Ascendant: Rise of the SteinPakt",
"Field Report: Warden Clans (Kapteyn Universe)",
"War of 3056 Military Operations, Volume 2"
],
"Factions":[
"7th Beta Galaxy Rangers",
"Iron Praetorian",
"Zebra Sharks",
"Branson's Irregulars",
"Drake's Renegades",
"Inner Sphere Honor Guard",
"The Hound Legion",
"13th Roaring Panthers Legion",
"Tyr's Elite",
"Phantom Shadows",
"Dogs of War",
"Cutler's Commandos",
"SHOCKERS",
"Kommando Korps",
"Harbingers of Chaos",
"Clan Jade Falcon - Tau Galaxy",
"Legion",
"Clanwolf",
"Fury's Fusiliers",
"Harlequin Corps",
"Turkowska’s Lifeguard Irregulars",
"Grave's Dancers",
"Dead Man's Hand (Mercenary Command)",
"The Dust Devils",
"Kingdom of Umoja",
"Aurigan Coalition (DDAU)",
"Royce's Rangers",
"Zand's Wolverines",
"Gwydion Company (DDAU)",
"Crowe's Bloody Buccaneers",
"Baal Defense Solutions",
"McFinnigan and Sons",
"Iron Golems",
"New Brunswick Defense Industries"
]
},
"battletechhq":{
"Tools":[
"BattleTech Lance Builder and Force Planner | BattleTech HQ",
"Mech Compare: BattleTech Variants Side by Side | BattleTech HQ",
"Which BattleTech Mech Should I Play? Mech Finder | BattleTech HQ",
"BattleTech Paint Schemes Matched to Real Paints | BattleTech HQ",
"Game Tracker — Alpha Strike & Classic | BattleTech HQ",
"Printable BattleTech Rules Cheat Sheets | BattleTech HQ",
"BattleTech Dice and Hit Location Roller | BattleTech HQ",
"OpFor Command · BattleTech HQ",
"Campaign Tracker — Alpha Strike | BattleTech HQ",
"BattleTech Scenario Generator: Missions and Maps | BattleTech HQ",
"Free BattleTech Tools: Lance Builder and Trackers | BattleTech HQ"
]
},
"battletechfuture":{
"Campaigns":[
"Aurigan Trade Alliance, circa 3151"
]
},
"battletechlive":{
"Rules":[
"Battletech Live: BattleMech design options",
"Battletech Live: multiplayer BattleTech 3025"
],
"Maps":[
"Battletech Live: battlefield maps"
],
"RPG":[
"Battletech Live: character creation",
"Battletech Live: MechWarrior life path",
"Battletech Live: progress of the character rules"
]
},
"whitehole_bme":{
"Tools":[
"Introduction to BME"
]
},
"battletechmercenaries":{
"Units":[
"Design Contest: Small Craft"
],
"Scenarios":[
"Supplemental Contract - CS-COZ-02-EX Comstar Clan Occupied Zone Minor Raid Extraction on Lothan",
"Lc-lc-01-sd-cd Lyran Commonwealth Cadre Duty (Barcelona)"
],
"Factions":[
"The Draugr League Takes All!",
"Draugr League unit depot"
]
},
"fnoor_bos":{
"Units":[
"Battletech Online Sourcebook - Custom Mechs",
"ANT 1",
"ARC 2KM",
"ARMEDCAR",
"AV1 O",
"BEO 12",
"BJ 2",
"BLR 3M",
"BUSHNIM",
"BUSHWACKERIIC",
"COM 2D",
"COM 5TC",
"COM 7DX",
"CRB 27",
"CTS 3A",
"DEV 2TC",
"DIREWOLFS",
"DPT 1X",
"EXT 5TC",
"FAV",
"FLE 17",
"FNHK 9K",
"GORILLA",
"GRF 1KM",
"GRF 3M",
"GRF 3TC",
"HBK 5MC",
"HCT 5TC",
"HER 1S",
"HNT 171",
"HSR200 D",
"HYBRFLMN",
"IMP 3E",
"JR7 D",
"JR7 K",
"JR7 K1",
"JR7 KEWM",
"JVN 10P",
"KGC 000",
"KITFOXS",
"KL 3A",
"LCT 3M",
"LUNGFISH",
"LVL3TANK",
"MAD 5A",
"MAD 5D",
"MCY 98",
"MCY 99",
"MON 66",
"MON 67",
"NDK 1K",
"NOVAS",
"NTK 2Q",
"NXS1 A",
"ON1 M",
"OSR 2D",
"OTT 7K",
"P1",
"PKM 1A",
"PLG 3Z",
"PNT 10KM",
"PXH 3M",
"RFL 5M",
"RIOT 01",
"SPR 5F",
"STN 3L",
"STY 3C",
"THE N",
"THE S",
"TIMBERWOLFS",
"TLN 5W",
"VND 5L",
"WFT 1",
"WHM 7M"
],
"Factions":[
"Inner Sphere Coast Guard"
]
},
"prideanthology":{
"Units":[
"Pride Anthology: Crab CRB-57 Canopus Special Record Sheet"
]
},
"geo-simpod":{
"Scenarios":[
"BattlePack: Ronin Wars"
]
},
"battletech_force_builder":{
"Tools":[
"BattleTech Spreadsheet Force Builder"
]
},
"operation_lancaster":{
"Units":[
"BattleTech: Operation Lancaster Record Sheets"
],
"Campaigns":[
"BattleTech: Operation Lancaster V106"
]
},
"outworlds_wastes":{
"Campaigns":[
"BattleTech: Outworlds Wastes - Narrative League/Campaign Rules"
]
},
"bcg3025":{
"Units":[
"スケルトン SKL-1O",
"メッセンジャー LGT-1WC",
"ライトウイング LGT-1W",
"モスキート MSQ-1S",
"ストライク STL-1K",
"シノビ SNB-2K",
"デスハンド DTH-3K",
"アルゴール(クランヴァージョン) ARG-0L",
"ロウタワー LTW-01",
"ハイメル HAI-11",
"ハラキーリ HKR-8A",
"牛若丸 USA-DA",
"リッジレーサー RR-01",
"レイジレーサー RR-03",
"ツェット(中心領域LAMヴァージョン) MSZ-006",
"スプリガン SPG-1X",
"リッジレーサーフォース RR-T4",
"リッジレーサーレボリューション RR-R02",
"グランデス GRD-9E",
"スナイパー SNP-1A",
"マシンガンジョー MSJ-8M",
"バックギャンブル BAG-AN2",
"ミドルタワー MTW-02",
"マシンガンジョーXLSP MSJ-XLSP",
"カミカゼ KMK-0Z",
"ブローバック LWK-2B",
"リ・キ BLK-22TRD",
"ファイア・タートル FIR-2T",
"EXエディション AWS-9EX",
"キングアーサー KAT-3N",
"ヤトノカミ DRG-4Y",
"ソードマン SWD-1S",
"デスチェイサー DTC-0",
"ガーディアンナイト(初期型) GDK-1A",
"ガーディアンナイトII GDK-6F",
"クルーェルウィンド CRW-1B",
"ブラッドサッカー(B.H) BLD-1S",
"フルタワー FTW-03",
"バラクーダ(星間連盟ヴァージョン) BKD-01A1",
"バラクーダ(再設計ヴァージョン) BKD-01A2",
"チャージャーすぺしゃる CGR-1S1",
"チャージャーキング CGR-KG1",
"アレクサンダーJr ASJ-GM",
"アレクサンダー(クラン) ARC-GFC",
"アレクサンダーII ARC-GF-2",
"アレクサンダー ARC-GF",
"サーバータワー STW-04"
]
},
"geo-bofh_tk":{
"Units":[
"Howling Death",
"Jade Falcon",
"Ri-Star",
"Wolverine IIC",
"Atlas AS5-D",
"Atlas II AS7-O",
"Centurion CN10-D",
"Centurion CN9-P",
"Conqueror CNQ-1R",
"Conqueror CNQ-3R",
"Dasher IS",
"Fire Falcon IS",
"Orion ON1-S",
"Shredder SHR-1DR",
"Spotter SPT-1D",
"Street Sweeper SS-1D",
"Street Sweeper SS-1M",
"Suppressor SPR-1",
"Suppressor SPR-1R",
"Thor IS",
"Zeus ZEU-9H",
"Legionnaire LGN-2D"
]
},
"psbwar":{
"Scenarios":[
"Borsuczy warsztat: Scrap Raiders - Brew Ha-Ha! - scenariusz podczas IV Zlotu Solaris VII",
"Borsuczy warsztat: BattleTech - kampania Terima kashik cz.2",
"Borsuczy warsztat: XXIII i pół ŁPG - Scrap Raiders / New Dallas cz.1 /"
]
},
"kerlin_chapters":{
"Scenarios":[
"Hamburg Husaren - Chapterfights",
"Death Bringer - Chapterfights",
"The Reivers - Chapterfights"
],
"Factions":[
"Hamburg Husaren (MechForce Germany chapter)",
"Hamburg Husaren - History",
"Death Bringer (Gray Death Legion chapter, MechForce Germany)",
"Death Bringer - History",
"The Reivers (Clan Wolf 4th Striker Cluster chapter, MechForce Germany)",
"The Reivers - Geschichte des Red Death"
],
"RPG":[
"Hamburg Husaren - Bestenliste (ranking)",
"Death Bringer - Bestenliste 3058er",
"The Reivers - Ranking"
]
},
"builtforwar":{
"Units":[
"Jagdhund JH-88",
"Juzumaru JZU-99",
"Kossandra KOS-1MC",
"Brass Bull BRS-B11",
"Warlock WAR-10",
"Semiramis SEM-1N",
"Xing Tian BLR-XT1",
"Broadside BRD-A10",
"Broadside BS-1D",
"Ironclad IC-100"
]
},
"campbthist":{
"Rules":[
"Campanha Battletech Histórias: regras"
],
"Campaigns":[
"exodus missao gutara v parte ii",
"1 missao styx",
"tancredi iv 7 missao",
"novo battlemech shadow hawk shd 2k",
"corydon 19 missao",
"1 missao goderich",
"avawatz 4 missao",
"1 missao nova avalon",
"northfield 8 missao",
"1 missao anegasaki",
"1 missao calloway vi",
"missao axton",
"exodus missão new samarkand",
"2 missao styx",
"1 missao terra",
"5 missao tyrfing",
"1 missao cholame",
"arcadia 4 missao"
]
},
"cbt_italia":{
"Scenarios":[
"Raid!",
"Report MiniMod 22-23 April 2006"
]
},
"geo-cgo":{
"Campaigns":[
"CGO BattleTech online league"
],
"Factions":[
"Swords for Gold (mercenary unit)"
]
},
"jadefalcons":{
"Factions":[
"Clan Jade Falcon - Touman"
]
},
"falconhussars":{
"Units":[
"Clan Infantry",
"Inner Sphere Infantry",
"Inner Sphere BattleMechs",
"Inner Sphere Naval Forces",
"Inner Sphere Vehicles"
],
"Equipment":[
"1st Falcon Hussars - Equipment List",
"Autocannon Weapon Data",
"Gauss Rifle Weapon Data",
"Laser Weapon Data",
"LRM Weapon Data",
"PPC Weapon Data",
"Clan Weapons Table",
"Inner Sphere Weapons Table"
],
"Factions":[
"1st Falcon Hussars - Crew",
"Clan Jade Falcon - Touman"
]
},
"jadefalconclan":{
"Factions":[
"Cadet Roster",
"Clan Jade Falcon"
]
},
"clanhall":{
"RPG":[
"Clanhall - Natasha Kerensky"
]
},
"clanwolf_net":{
"RPG":[
"RPG: Tukayyid (2016)",
"RPG: Invasion (2017 Warchest)"
]
},
"comstar_home_blog":{
"Units":[
"battletech restoration record sheets",
"sldf light laser turrets",
"union class dropship 3025",
"dominator",
"davion malitia armor 1",
"davion malitia hover 1",
"davion malitia mechs 1",
"davion militia armor all sheets",
"davion militia infantry all sheets",
"davion militia mechs all sheets",
"goliath c",
"griffin c",
"orion c",
"122nd militia mechanized infantry tro",
"field gun trailer ac10 1",
"mechanized infantry carrier",
"heavy tracked apc mg",
"manei domini level ii 2",
"tau zombie",
"ragnarok rnk 1d 1",
"sampe force",
"tantrum tnt 1a",
"innersphere infantry 3061 total warfare",
"troop transports 3061 standard",
"intel team infantry 3"
],
"Rules":[
"BattleTech Mercenaries 2025 12 29 v2.01"
],
"Scenarios":[
"kentares iv turrets",
"e cat35wwe19 requiem for a blue star 6 4a",
"5th sword of light",
"the invasion of aldebaran",
"spiders web batallion scenario 2 all sheets",
"spiders web battalion scenario 1 all sheets",
"compound 3",
"high noon at high water quick start",
"war of 3039 e28093 comstar 1",
"game 1 sheets",
"game 2 sheets",
"game 3 list a",
"game 3 list b",
"urbiederby",
"turning point booker 3",
"turning point booker forces",
"battletech missions example force",
"turning points betelgeuse v1.1",
"operation eruptio"
],
"Campaigns":[
"A Chaos Campaign Guide to Betrayal of Ideas",
"a chaos campaign guide to tukayyid v 1.2 3"
],
"Factions":[
"bartletts boxers",
"lagrandearmee",
"wolfs dragoons all sheets 1",
"black wolf regiment all sheets",
"hannhs hussars",
"mercenary force",
"1st lyran marines",
"franqueiras fusiliers",
"mercs inc",
"mhq and j37",
"total chaos mercenaries",
"grumium planetary militia"
],
"Maps":[
"booker iii planetary map 2"
],
"Tools":[
"3028 3057 random assignment rarity tables 10.3",
"battletech artillery record sheet",
"flashpoint force building sheet",
"mercenary contract record",
"toe force building sheet 1",
"lance record sheet example",
"lance record sheet",
"the great refusal 1 ver 3",
"alternate munitions",
"battletech master glossary",
"building design sheet",
"force builder",
"btagoac ilclan 7000bv 1",
"mercenary review board contract record",
"1st proserpina hussars toe 1",
"formation crib sheets"
]
},
"conclave_aventura":{
"Units":[
"Mecha personalizado de Battletech AC01",
"Novas unidades para Battletech (BGB)"
],
"Rules":[
"Regras rápidas, mapas e minis (BGB)"
],
"Maps":[
"Mapa Nova York: rua em A4",
"Mapa de treino"
],
"Tools":[
"Cartas de piloto (PT-BR)",
"Marcadores e fichas de cálculo"
]
},
"geo-timesquare7105":{
"Units":[
"Hunchback (custom) Hbk-6tnk",
"Shadow Hawk (custom) Shd-gh",
"Centurion (custom) Cn9-zp",
"Dwarf (original design) Dwr-kk2",
"Komodo (custom) Kim-2gh"
],
"Rules":[
"Custom Mech campaign rules (3055)"
],
"Scenarios":[
"Their first challenge!",
"The Price of Freedom"
],
"RPG":[
"Chris Crossling",
"Sandragon Crossling",
"Griff Lasuns",
"Jungleman Campos",
"Cube"
]
},
"kieran_sheets":{"Tools":["Redrawn record sheets of official 'Mechs (399 sheets)"]},
"geo-darkknights":{
"Rules":[
"Dark Knights PBEM rules"
],
"Campaigns":[
"Dark Knights play-by-e-mail game"
]
},
"aanhet":{
"Units":[
"BL-9-KNT Black-Knight",
"Champion (Open-TRO)",
"CDA-3T Cicade",
"Guillotine (Open-TRO)",
"Interdict (Open-TRO)",
"Jager (Open-TRO)",
"Jupiter (Open-TRO)",
"Rhino (Open-TRO)",
"Kcrab (Open-TRO)",
"Shawk (Open-TRO)",
"THG-11V Thug (Rebuild)",
"Spector (Open-TRO)",
"Odysseus class Patrolboat, mk I - mk XIV"
],
"Rules":[
"Optional rebuilds of canon 'Mechs"
],
"Tools":[
"Fallguy's Distance Plotter"
]
},
"geo-the_devillin":{
"Units":[
"HAR-1 Harbringer-1",
"TRC-2B Chameleon B",
"DEV-1N Devillin",
"DEV-1V Devillin",
"HAR-1R Harbringer-1R",
"HAR-2A Harbringer 2",
"SHD-8S Shadow Hawk",
"WRL-1A Warlock",
"SHD-7G Shadow Hawk",
"SHD-7S Shadow Hawk",
"BLM-2R BlasterMaster II",
"CMS-1C CityMaster (C)",
"DEV-1C Devillin",
"FNC-1R Fencer",
"GNM-1 Gnome",
"HAR-1C Harbringer-1C",
"HAR-4A Harbringer 4A",
"SPR-1T Sprite",
"WRL-1C Warlock",
"WMS-3R WarMaster",
"HAR-XX Harbringer XX",
"MDD-1B Maud'Dib",
"PHN-1X Pheonix",
"PRO-1N Protonite",
"SPT-1S Spitting Spider",
"SPT-2S Spitting Spider"
],
"Campaigns":[
"BattleTech: An Alternate Future"
]
},
"geo-crossmanfsc2003":{
"Rules":[
"Silhouette BattleMechs house rules"
]
},
"explorers_column":{
"Scenarios":[
"オフラインイベント02のシナリオ",
"イベント02レポートA",
"イベント02レポートB"
]
},
"archiveorg-fan":{
"Rules":[
"BattleTech: Override core rules reference v5.2"
],
"Tools":[
"BattleTech Mech Designer v2.2"
]
},
"geo-fmhomebrew":{
"Rules":[
"Field Manual: Homebrew (entry)",
"FM: Homebrew - Levels of BattleTech"
]
},
"flames_of_vengence":{
"Units":[
"AXMAN AXM-2NA",
"Catapult CPLT-K2",
"Centurion CN9-YLW",
"Centurion CN9-YLW2",
"DREADNOUGHT MK I",
"FALCON EYRIE A",
"FALCON EYRIE B",
"FALCON EYRIE C",
"FALCON EYRIE PRIME",
"FULL METAL JACKET MKIII",
"HADES A",
"HADES B",
"HADES C",
"HADES D",
"HADES E",
"HADES F",
"HADES G",
"HADES PRIME",
"HIGHLANDER II-CLAY",
"HIGHLANDER IIC (UK)",
"HYDRA",
"IRON BEAR A",
"IRON BEAR B",
"IRON BEAR C",
"IRON BEAR D",
"IRON BEAR E",
"IRON BEAR PRIME",
"IRONCLAD MKII",
"JAGERMECH IIC V2",
"JAGERMECH IIC",
"KATYUSHA 1A",
"KATYUSHA 1B",
"LYKOPHOS A",
"LYKOPHOS B",
"LYKOPHOS C",
"LYKOPHOS PRIME",
"MACKIE 5S",
"MACKIE M5K-10E",
"RIFLEMAN II A",
"RIFLEMAN II B",
"TEMPLAR CRD-6T",
"TEMPLAR CRG-1G",
"TIMBER WOLF (MAD CAT) KH",
"TIMBER WOLF (MAD CAT) KH-C",
"TREE FROG A",
"TREE FROG B",
"TREE FROG C",
"TREE FROG D",
"TREE FROG PRIME",
"WARHAMMER 6-WDR-C3",
"WARHAMMER 6-WDR",
"WIND COYOTE A (UK)",
"WIND COYOTE B (UK)",
"WIND COYOTE C (UK)",
"WIND COYOTE D (UK)",
"WIND COYOTE E (UK)",
"WIND COYOTE PRIME (UK)",
"WOTAN A",
"WOTAN B",
"WOTAN C",
"WOTAN D",
"WOTAN PRIME",
"WOTAN RAC",
"archer arc-rrucap.hmp",
"rifleman rfl-rrucap.hmp",
"scorpion scp-rrucap.hmp",
"Hydra"
],
"Rules":[
"21st september 2002 tournament rules run by the flames of vengence.doc",
"brit champs 2002.doc",
"tourny rules may 25th 2002.doc"
],
"Scenarios":[
"brian cache",
"demolition",
"the heat of battle",
"trail of greivance"
],
"Factions":[
"clan army lists",
"all mech list"
]
},
"ajfroggie":{
"Units":[
"Froggie's Mech Designs HMP files"
]
},
"geo-hyperaviator":{
"Rules":[
"MechWarrior Advanced Rules v6.0",
"BattleTech Game Mechanics v1.10"
],
"Tools":[
"The Drawing Board",
"MechEngineer",
"MechFactory",
"VehicleFactory 3"
]
},
"anet_spheretech":{
"Units":[
"Inner Sphere TRO - AeroSpace",
"Inner Sphere TRO - Battle Armor",
"Inner Sphere TRO - BattleMechs 2750",
"Inner Sphere TRO - BattleMechs 3025",
"Inner Sphere TRO - BattleMechs 3050",
"Inner Sphere TRO - BattleMechs 3055",
"Inner Sphere TRO - BattleMechs 3058",
"Inner Sphere TRO - BattleMechs 3060",
"Inner Sphere TRO - Atlas",
"Inner Sphere TRO - DropShips",
"Inner Sphere TRO - Lung Wang DropShip",
"Inner Sphere TRO - Invader JumpShip",
"Inner Sphere TRO - JumpShips",
"Inner Sphere TRO - Phoenix Hawk LAM",
"Inner Sphere TRO - Vehicles",
"Inner Sphere TRO - WarShips"
]
},
"snordirregulars":{
"Scenarios":[
"Escenario: El Lamento del Oso",
"OPERACIÓN MERLIN III",
"OPERACIÓN MERLIN II",
"OPERACIÓN MERLIN",
"A Few Crystals More...",
"JIHAD parte VIII: STONE ON STONE",
"JIHAD VII: TRUTH & DARK SHADOWS",
"OPERACIÓN: RATA",
"JIHAD VI: THE FIRST STONE OF OUR CHURCH",
"BATALLA FINAL DE COILS AROUND THE NEST",
"Coils Around the Nest 1 y 2",
"COMBATE DESIGUAL"
],
"Factions":[
"LOS IRREGULARES DE CRANSTON SNORD"
]
},
"irregulars_jp":{
"Units":[
"JNR-7P Junior",
"SB-27 Sabre Aerospace Fighter",
"Avenger-class DropShip",
"Leopard CV-class DropShip",
"Invader-class JumpShip",
"Star Lord-class JumpShip",
"Luxor-class WarShip",
"Fox-class WarShip",
"Bastion-class Space Station",
"Alliance-class Space Station",
"Salvage Mech",
"Shadow Hawk RISC",
"Zeus RISC"
],
"Equipment":[
"BT weapon - BattleMech Equipment List",
"Mech Weapon - BattleTech Equipment Data"
],
"RPG":[
"Ranking - Notable MechWarriors"
]
},
"iscs":{
"Maps":[
"ISCS map: 2575 Era",
"ISCS map: 3030 Era",
"ISCS map: 2750 Era",
"ISCS map: 3025 Era",
"ISCS map: 3040 Era",
"ISCS map: 3052 Era",
"ISCS map: 3062 Clan Homeworlds",
"ISCS map: 3057 Era",
"ISCS map: 3062 Era",
"ISCS map: 3025 Era borders",
"ISCS map: 3030 Era borders",
"ISCS map: 2750 Era borders",
"ISCS map: 3040 Era borders",
"ISCS map: 3052 Era borders",
"ISCS map: 3057 Era borders",
"ISCS map: 3062 Era borders",
"ISCS map: 2575 Era JumpShip paths",
"ISCS map: 2750 Era JumpShip paths",
"ISCS map: 3030 Era JumpShip paths",
"ISCS map: 3040 Era JumpShip paths",
"ISCS map: 3052 Era JumpShip paths",
"ISCS map: 3057 Era JumpShip paths",
"ISCS faction key"
]
},
"jaredblando":{
"Rules":[
"Alpha Strike Fillable Infantry Detachment Unit Card"
]
},
"geo-jrients":{
"Scenarios":[
"Scenario 1: Reservoir Raid"
]
},
"jeremylt":{
"Units":[
"Atlas AS7-C3",
"Atlas AS7-X A.1",
"Atlas AS7-X A.3",
"Atlas AS7-X B.1",
"Atlas AS7-X A.2",
"Atlas AS7-X B.2",
"Cooper CP-1",
"Bo Tat BH-123K",
"Gallinago PA(L)",
"Gun Trailer (Long Tom)",
"Gun Trailer (Long Tom, Simple)",
"Gun Trailer (Sniper)",
"Gun Trailer (Sniper, Simple)",
"Gun Trailer (Thumper)",
"Gun Trailer (Thumper, Simple)",
"Juncus JS-93",
"Irrwicht IRW-1T",
"Lightning Bug LTN-GB16",
"Massacre",
"Riever FB-100A",
"Riever FB-100B",
"Riever FB-100C",
"Riever FB-100D",
"Riever FB-100E",
"Riever YFB-100"
],
"Rules":[
"Skirmishers (full rules)",
"Basic Artillery"
],
"Scenarios":[
"AlphaStrikeEpic-Sevon-Pitcairn",
"AlphaStrikeEpic-Sevon-SLDF",
"AlphaStrikeEpic-Antallos",
"AlphaStrikeEpic-Sevon"
],
"Campaigns":[
"Mercenary's Pride (15 monthly scenarios)"
]
},
"geo-kioshii":{
"Units":[
"COM-AC (Bulldog Holdout / Funshi) COM-AC",
"Catapult CPLT-C1",
"Doka DOKA-1",
"Denzaemon ETA-1",
"Mizu-Gumo 2 GUMO-M",
"Shinobi Han-Kyu HAN-Q",
"Heracles HERC-2",
"Kowai",
"Monolith",
"Mizu-Gumo MZG-1",
"No-Dachi II (Shi-Tenshi) NDA-2K",
"Ninja-to NIN-KX1",
"Sentry I",
"Striker II",
"Striker III",
"Striker IV",
"Urban Defender UDM-1A",
"Hellstorm UDM-2A",
"Six-Shooter (Jigai) UDM-6A",
"Six-Slasher (Kanshi) UDM-6H",
"Six-Slicer (page Name: Six-Shooter) UDM-6S",
"Rainmaker UDM-9A",
"Rainmaker UDM-9G",
"Rainmaker UDM-9M",
"Water Spider",
"Derailer",
"Kazan Prime",
"Kazan (Alt. A)",
"Kazan (Alt. B)",
"Kazan (Alt. C)",
"Kazan (Fixed)",
"Karai Prime",
"Karai (Alt. A)",
"Karai (Alt. B)",
"Karai (Alt. C)",
"Aiguchi",
"Chikujo CHI-1",
"Doku DOKU-1",
"Hana Dryad DOKU-JA",
"Dokuyaku DOKU-Y",
"Hinin ETA-2",
"Genbaku GEN-1",
"Genbatsu GEN-2",
"Genju GEN-3",
"Genki GEN-4",
"Genko GEN-5",
"Genkoohan GEN-6",
"Genmitsu GEN-7",
"Genshi GEN-8",
"Genshuku-na GEN-9",
"Genkotsu GEN-0",
"Shinobi Han-Kyu HAN-Q1",
"Shinobi Han-Kyu HAN-Q3X",
"Shinobi Han-Kyu HAN-QS",
"Hayagake HAYA-1",
"Colossus",
"Daiichi-ni",
"Jeremiad",
"Jericoh",
"Megalith",
"Menhir",
"Monument",
"Obelisk",
"Tatsumaki",
"Geragera warau",
"Kakomi",
"Kamisori",
"Kani KANI-1",
"Kirisute-Gomen KIGO-1",
"Ni-To NITO-1",
"Okuden OKU-1",
"Oni ONI-1",
"Ono ONO-1",
"Rikishi",
"Segaki SEGA-1",
"Tatsujin TATSU",
"Togari-ya TOGA-1",
"Tora TORA-1",
"Fubuki YUKI-6"
],
"Rules":[
"Optional Rules Compendium"
]
},
"geo-lazerus":{
"Maps":[
"Inner Sphere after one year of Clan attacks"
]
},
"geo-lonewolf":{
"Units":[
"YLJ-3 Yellowjacket",
"LNX-1 Lynx",
"RVT-01B Riveter",
"HTR-3F Hunter",
"HTR-4B Hunter",
"R-1R Ranger",
"CFN-2E Coffin"
],
"Rules":[
"Aerospace fighter construction",
"Aerospace fighter classes and uses"
]
},
"geo-lordjim13":{
"Units":[
"Nova (Mk 1)",
"Stormcrow (Mk 1)",
"Mad Dog (Mk 1)",
"Hellbringer (Mk 1)",
"Summoner (Mk 1)",
"Timber Wolf (Mk 1)",
"Gargoyle (Mk 1)",
"Warhawk (Mk 1)",
"Executioner (Mk 1)"
]
},
"lostastronaut":{
"Maps":[
"Deep Space Battle Platform BattleTech Map (4-page PDF)",
"BattleTech - Lost Astronaut Studios",
"Mars: Proctor Crater Dunes BattleTech Map (4-page PDF)",
"Deep Space Battle Platform BattleTech Map (PNG)",
"Mars: Danielson Crater BattleTech Map (4-page PDF)",
"Mars: Danielson Crater BattleTech Map (PNG)",
"Mars: Proctor Crater Dunes BattleTech Map (PNG)"
]
},
"masterful_creations":{
"Tools":[
"Mercenary Administrator TO&E v3"
]
},
"mechforce_germany":{
"Units":[
"Golem",
"Tauros",
"Nightwatch",
"Boomslang"
],
"RPG":[
"MechWarrior Konzept (member character sheets)"
]
},
"mechforceuk":{
"Rules":[
"MechForce UK assault BattleMechs",
"MechForce UK battle page",
"MechForce UK heavy BattleMechs",
"MechForce UK light BattleMechs",
"MechForce UK painting and modelling",
"MechForce UK vehicles",
"MechForce UK weapons"
]
},
"mechwarriorda":{
"Scenarios":[
"MechWarrior DA scenarios"
],
"Campaigns":[
"MechWarrior DA timeline"
]
},
"avatorss":{
"Factions":[
"mercenariess - Russian Mercenary Units"
]
},
"geo-mwrpg":{
"RPG":[
"Guide to a long MechWarrior RPG campaign"
]
},
"geo-evermore":{
"Equipment":[
"BTM Weapon Chart"
],
"Rules":[
"BTM Logistic Manual v2.3"
],
"Scenarios":[
"Contract: Minor Raid"
],
"Campaigns":[
"MERC-NET 3069 campaign"
],
"RPG":[
"Andrew \"Big Dog\" Montgomery",
"Azameth \"Icehawk\" Crimson",
"Calvin \"Reaper\" Berry",
"Corrigan \"Catalyst\" Danroth",
"Damion \"Gray Fox\" McKlain",
"Kurt \"Braveheart\" Eisenhorn",
"Yosho \"Vagrant\" Akaji"
]
},
"mercs_star_jp":{
"Factions":[
"エリダニ軽機隊 - Eridani Light Horse",
"ハンセン荒くれ機兵団 - Hansen's Roughriders",
"グレイデス軍団 - Gray Death Legion",
"ケンタウリ第21槍機兵隊 - 21st Centauri Lancers",
"マッカロン装甲機兵団 - McCarron's Armored Cavalry",
"ウルフ竜機兵団 - Wolf's Dragoons",
"ワコー特戦隊 - Waco Rangers",
"ブルー・スター・イレギュラーズ - Blue Star Irregulars",
"第12ヴェガ特戦隊 - 12th Vegan Rangers",
"ブラックソーン - The Black Thorns",
"夜行兵団 - NIGHT STALKERS"
]
},
"jadefalcon_by":{
"Campaigns":[
"Moscow Clan Jade Falcon - Coventry"
]
},
"geo-edgerunner_sf":{
"Campaigns":[
"Chaos March campaign (2002)"
],
"Factions":[
"29th Garrison Cluster, Clan Nova Cat"
],
"Maps":[
"Custom terrain for Classic BattleTech"
]
},
"oldbattletech":{
"Units":[
"Nightwatch",
"MFUK Mechs",
"MFG-Konstrukteursmeisterschaft",
"RS1 Stories",
"Terra Post Mechs 1",
"Shadow Hawk SHD-2L",
"Hardware zur Konfliktlösung",
"Diesel Locust",
"Turbo Hunchback",
"Annihilator 4 AK20",
"Mad Cat Balu",
"Black Bear",
"Ghost Omnis",
"Mad Cat Ghost 1 + 2",
"Atlas-Pack",
"WoB Mechs",
"Nightstar 1A",
"Easy Upgrades",
"Firestorm",
"Icedragon",
"Hummel",
"Sven Fuhrkens Mechs",
"Gausszilla",
"Christophs Mechs",
"Atlas-7F",
"DR1-Runner",
"Atlas-8K",
"Atlas-8S",
"Deathclaw Omni",
"Assaults",
"Fallbeil",
"Mystique und mehr",
"Christians Mechs",
"Technical Readout 3034",
"Roberts Custom Designs",
"Record Sheets für AeroFighter"
]
},
"ourbattletech":{
"Units":[
"Renegade BattleMech RS",
"Renegade Master RS"
],
"Rules":[
"Renegade Tech 2.0 – Ground Combat (beta)",
"Renegade Tech 2.0 – Inner Sphere Aerospace – converted designs (beta)",
"Renegade Tech 2.0 – Weapons Book, 3025 (Tech Level D) (beta)",
"Renegade Tech 2.0 – Aerospace – Primitive (beta)",
"Renegade Tech 2.0 – Aerospace Combat (beta)",
"Renegade Weapons Templates",
"Renegade Weapons",
"Renegade Supplemental",
"Renegade First Edition Zip"
],
"Scenarios":[
"Hexare Grenadiers: Operation Thunderstrike"
],
"Campaigns":[
"Field Manual: Clans (Kapteyn Universe)",
"Field Report: AFFS (Kapteyn Universe)",
"CISA Year in Review 3023 Revised",
"The Other Option Book 1",
"The Other Option Book 2",
"CISA Year in Review 3024"
],
"Maps":[
"Anton’s Revolt: July 3014",
"Anton’s Revolt: August 3014",
"Anton’s Revolt: October 3014",
"Anton’s Revolt: September 3014",
"Anton’s Revolt: November 3014",
"Anton’s Revolt: January 3015",
"Anton’s Revolt: December 3014",
"Anton’s Revolt: March 3015",
"Anton’s Revolt: February 3015",
"Anton’s Revolt: May 3015",
"Anton’s Revolt: April 3015",
"Inner Sphere Mid-3029",
"DCMS 2nd Offensive",
"Post-Fourth Succession War",
"Andurien Wars 3030",
"Andurien Wars 3031",
"Andurien Wars 3032",
"Andurien Wars 3033",
"Andurien Wars 3034",
"Andurien Wars 3035",
"Andurien Wars 3036",
"Andurien Wars 3037",
"Andurien Wars 3039",
"Andurien Wars 3038",
"Andurien Wars 3040",
"McCarron’s War",
"Kapteyn Map March 3025",
"Riding the Dragon Map",
"Riding the Dragon Map 3023"
]
},
"puntonadir":{
"Units":[
"Recopilatorio de FanMechs Hispanos",
"Hellespont Mechs Works: planos de construccion",
"Skobel MechWorks",
"Manual de unidad personalizada"
],
"Rules":[
"Reglas para armas de los mechs del Kickstarter 2020",
"AeroTech 1: tabla de maniobras acrobáticas a baja cota"
],
"Scenarios":[
"Misiones en solitario",
"La Batalla de Luthien",
"Scouts en el Cañon del Dragón"
],
"Campaigns":[
"Campaña sobre mapa",
"Campaña asalto planetario",
"Sistema de campaña",
"Proyecto Liga Solaris VII"
],
"Factions":[
"Los Archivos de los Comandos de Blake",
"Los Diablos de Desmond",
"Los Coraceros de Sorenson",
"Proyecto de Manual de Unidad Mercenaria"
],
"Maps":[
"Manual del Servicio de Exploradores: cartografia sector F0C0",
"Compilacion de Mapas, volumen 1: parajes desérticos"
],
"RPG":[
"Hoja de personaje de MechWarrior 1ed",
"Herramienta para crear personajes MechWarrior Destiny v0.5",
"Ficha resumen MechWarrior Destiny entre misiones",
"Hitos: BattleTech JdR"
]
},
"rdl_nemo":{
"Rules":[
"Russian BattleTech TCG cards 01",
"Russian BattleTech TCG rulebook"
]
},
"reggnet_darkphoenix":{
"Equipment":[
"Dark Phoenix New Weapons"
],
"Rules":[
"Dark Phoenix Rules Variations"
],
"Factions":[
"Dark Phoenix Headquarters",
"Dark Phoenix History",
"Dark Phoenix Line Roster"
]
},
"mechwarrior_ru":{
"Rules":[
"Russian Death Legion HQ - Joining the Legion"
],
"Factions":[
"Russian Death Legion HQ - Legion Charter",
"Russian Death Legion HQ - Legion History",
"Russian Death Legion HQ - Roster"
]
},
"geo-sasjhwa":{
"Rules":[
"Sasjhwa's BattleTech House Rules"
],
"Campaigns":[
"BattleTech: Linfield's Company",
"Linfield's Company Battle Record"
]
},
"scottsgameroom":{
"Units":[
"Trebuchet TBT-7Mr",
"Trebuchet TBT-7Mr2",
"Blackjack BJ-1 Ol Jackie",
"3059 Medium Class Invitational designs"
]
},
"smallrealities":{
"Maps":[
"Coastal Hills Map 1",
"Beach Head Map 1",
"Beach Head Map 2",
"Coastal Hills Map 2",
"Desert Edge Transition Map",
"Canyon Map 1",
"Canyon Map 2",
"River Valley Map",
"Battletech Maps - Small Realities"
]
},
"solaris7_pl":{
"Scenarios":[
"Fan scenario pack (Solaris VII Poland download)"
]
},
"sldf_mapping":{
"Maps":[
"Inner Sphere map (Star League Defense Forces Mapping Agency)"
]
},
"geo-starbase102":{
"Units":[
"Claymore Claymore",
"Buffalo Buffalo",
"Excelsior Excelsior",
"Churla Churla",
"Czar",
"Rifleman II Rifleman II",
"Springheel Springheel",
"Skywalker Skywalker",
"Comet Comet",
"Sorceress Sorceress",
"Elf Elf",
"Leprechaun Leprechaun",
"Rat Rat"
]
},
"talesperiphery":{
"Rules":[
"Crown Tourney Player Pack 2026-7 v1.2",
"Crown Tourney Mission Pack 2026-7 v1.1",
"Crown Tourney Tournament Organiser Guide",
"Peterborough Crown Tourney Player Pack v1.1",
"Peterborough Crown Tourney Player Pack v1.2",
"Tales From The Periphery linked Google Drive fan file"
],
"Tools":[
"Periphery Assault Results spreadsheet"
]
},
"geo-telatheon":{
"Scenarios":[
"Scenarios for BattleTech, AeroTech 2 and BattleForce 2"
],
"Tools":[
"AeroTech 2 playsheets"
]
},
"battletechmemorial":{
"Rules":[
"Battletech Optional Rules"
],
"Campaigns":[
"Running a BattleTech Mercenary Campaign",
"The 3044 Mercenary Milieu",
"The First Succession War Mini-Campaign",
"The Third Succession War Mercenary Campaign",
"BattleTech Strategic Campaign Unit Construction"
],
"RPG":[
"Using RPG Conversion Characters in BattleTech",
"Character Creation Using GURPS",
"GURPS Combat Rules for BattleTech",
"Feng Shui-Style Add-Ons for BattleTech Role Playing"
]
},
"klargia_battletech":{
"RPG":[
"The Battletech Memorial - Bick",
"The Battletech Memorial - Cyril",
"The Battletech Memorial - J. Elliot Jameson",
"The Battletech Memorial - Kelswa",
"The Battletech Memorial - Yorinaga"
]
},
"battletechreader":{
"Units":[
"Record Sheets: 3063 (Mk33)"
],
"Rules":[
"Alpha Strike Rules Cards: 3063"
],
"Campaigns":[
"Technical Readout: 3063 (Web Quality WQ9)"
]
},
"magpage_company_store":{
"Factions":[
"TCS - BattleTech: Periphery Bandits",
"TCS - BattleTech: Clans",
"TCS - BattleTech: Intro"
]
},
"thedragonstears":{
"Rules":[
"The Dragons Tears - Army Lists",
"Brighton Event Rules",
"The Dragons Tears - Death Metal",
"A wave of nausea swept over Bruce Jackson as he strained to activate his comlink",
"HOUSE IJORI",
"The Dragons Tears - IS Army Lists",
"22nd Dieron Regulars by Matt Gilbert",
"1st Free Worlds Guards by Matt Gilbert",
"400th Assault Cluster by Matt Gilbert",
"Operation Cutthroat",
"OUR UNITS",
"Com Guards by Paul Waite",
"The Dragons Tears - Stories"
]
},
"geo-tgsofgc":{
"Units":[
"Commando COM-2DA",
"Commando COM-2FA",
"Commando COM-2Z",
"Falcon FLC-4N",
"Firefly FFL-4A",
"Firestarter FS9-B",
"Firestarter FS9-H2",
"Hermes HER-1F",
"Hermes HER-1A",
"Hermes II HER-2X",
"Hussar HSR-300-D",
"Hussar HSR-300-X",
"Hussar HSR-300-L",
"Javelin JVN-6N",
"Javelin JVN-13N",
"Jenner JR7-D-L1",
"Jenner JR7-O",
"Locust LCT-1A",
"Locust LCT-1F",
"Mercury MCY-98",
"Mirage/Firestarter FS9-M-2P",
"Mongoose MON-67",
"Mongoose MON-70S",
"Panther PNT-8A",
"Panther PNT-9A",
"Panther PNT-9L",
"Panther PNT-9PZ",
"Spider SDR-5SL",
"Spider SDR-5K-2A",
"Stinger STG-3RZ-S",
"Stinger STG-3S",
"Stinger STG-3T",
"Thorn THE-L-2",
"Thorn THE-S",
"Urbanmech UM-R35-10Z",
"Urbanmech UM-R60L-5",
"Urbanmech UM-R62L-1",
"Valkyrie VLK-QA-2",
"Valkyrie VLK-QZ",
"Wasp WSP-1Z",
"Wasp WSP-1X",
"Wolfhound WLF-1",
"Foster",
"Vapor Raven",
"Scale"
],
"Rules":[
"Custom mercenary rules",
"BattleTech CCG rework"
]
},
"zhukov_au":{
"Units":[
"XTRO Delranes Combat Equipment 3059",
"XTRO Ghosts and Shadows Record Sheets"
],
"Campaigns":[
"The Zhukov AU",
"XTRO Project Zhukov (Expanded)",
"ROM Dossier: WarShips of the Great Houses"
]
},
"geo-toadsky":{
"Rules":[
"Toadsky's Standard Rules 1.0 (TCG war campaign)"
]
},
"twobt":{
"Tools":[
"AeroSquadron"
]
},
"victorypoint":{
"Rules":[
"HexTech Empires rules",
"Instant Action 6.0"
],
"Scenarios":[
"Contract: Devin DropShip Capture vs DropShip Defense",
"Contract: Devin Raid vs Piracy Suppression",
"Contract: DropShip Robbery vs Escort Duty",
"Contract: Titan Hunters",
"Battle report: BearSpear",
"Battle report: FoolsErrand",
"Battle report: JawsDefeat",
"Battle report: carvetheirdestiny"
],
"Campaigns":[
"Chaos March map campaign"
]
},
"waypointzero":{
"Scenarios":[
"Battletech Demo Scenario – UrbieKombat – WaypointZero",
"Battletech Olympics – WaypointZero"
]
},
"wolfsdragoons":{
"Rules":[
"Alpha Strike Core Tournament Rules"
]
},
"btbooks_ru":{
"Units":[
"Верхом на большой пушке",
"Марс, бог войны",
"Техника с солнечного Регулуса",
"Сверхсобака",
"Время для гантраков",
"\"Саладин\", который много кушал...",
"Кастомы корпорации Titanium Era Arsenal",
"Лазерные платформы",
"Разные читерские самолетики",
"Charger 1A1. Полезный.",
"Новая жизнь старого меха.",
"Быстрый разведчик для Лиры. Или: нужен ли нам кузнец? )",
"LHY-2X Leshy",
"Бронепехота от Стрендж Индастриз серийные варианты 3070 год.",
"Бронечеловечки от Стрэндж Индастриз. (обновлено)",
"Имбострой индастриз представляет",
"Земляной крейсер",
"Железный капут",
"Нейро-Арчер",
"Мрачный призрак Внутренней Сферы",
"Пустельга птичка хищная.",
"Полярный лис (внутрисферный)",
"Порхай как бабочка, жаль как пчела!",
"Swordsman",
"Screamer II",
"Screamer",
"Arrow V",
"Lightbringer",
"Кастом - Taskmaster",
"Hailstorm II",
"Amaris Timeline TRO (3067): Gato (Corvette)",
"Amaris Timeline TRO (3038): Piranha Aerospace Fighter",
"AT (3025/3038 -- 3050) Zeus",
"Статьи \"Amaris Timeline TRO\" - путеводитель.",
"Amaris Timeline TRO (3025): Hector II",
"Обновление линейки от Strange Industries!"
],
"Rules":[
"SimpleTech v3 simplified fan rules"
]
},
"btkurgan":{
"Factions":[
"Курганский BattleTech (Kurgan BattleTech)"
]
}
};
