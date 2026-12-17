import type { Dispatch } from "@salvage-rights/shared";

/**
 * Dig Dispatches for BattleTech: what was patched and why, what was found and where, what was added. Newest first.
 * The family tile shows the latest ten. Write each one as a short note to the players, not a commit message.
 */
export const BATTLETECH_DISPATCHES: Dispatch[] = [
  {
    date: "2026-12-17",
    kind: "added",
    title: "Twenty more Pleiades Mechworks posts, with record sheets",
    text: "The Pleiades Mechworks collection on the Fan TROs page is caught up: 22 more 'Mechs, from the 25-ton Piranha IIC, an OmniMech with a Prime and an L configuration, to the 100-ton Atlas Killer 2, the BattleLoader vehicle, two Hardsuit battle armor squads, the Assault Smoke Launcher and the SR-1 heat sink, each with its fluff. Every Pleiades design, old and new, now has a Record sheet button.",
  },
  {
    date: "2026-12-17",
    kind: "added",
    title: "The stories behind the Pleiades Mechworks designs",
    text: "Every Pleiades Mechworks design and equipment post on the Fan TROs page now carries its fluff in the author's own words, from the comments under the original r/NormalBattletech posts, with designer's notes, a few of the author's replies and a link to each post.",
  },
  {
    date: "2026-12-17",
    kind: "patched",
    title: "The Archaeology-TRO opens site by site",
    text: "On the Fan TROs page the Archaeology-TRO is now a card of its own with a tile for each recovered site, and every site has its own page. Solaris7 goes one step further: each of its 29 authors has a bay, and each bay opens to that author's works alone.",
  },
  {
    date: "2026-12-17",
    kind: "patched",
    title: "High-speed attacks in Alpha Strike space combat",
    text: "A high-speed attack is at +8 with no range modifier, because the target is normally in the same Peripheral Zone. For the rare target at Extreme range there is now a box to tick, and that modifier is added on top.",
  },
  {
    date: "2026-12-17",
    kind: "added",
    title: "Campaign play is open",
    text: "The Campaign play tile now opens, with a card for Alpha Strike and a card for Aces. The Alpha Strike campaign follows the Companion's expanded repair and salvage rules: start from a saved force, play each scenario on the table with the damage your units still carry, then roll for the crews and the wrecks and spend support points and man-hours on repairs, healing, rearming, salvage, replacements and training. You can also put in the result of a game you played without the app.",
  },
  {
    date: "2026-12-17",
    kind: "added",
    title: "Design quirks and pilot abilities now count in play",
    text: "A design quirk is now saved on its Alpha Strike unit and always shows on it; a switch on the table and in a new Aces game decides whether quirks count. Pilot abilities now do their work: the table offers the ones you spend, and to-hit numbers, Move, damage, heat, terrain and initiative read the rest. Aces games can also turn on Extreme and Horizon range, ejection and earthquakes when you start one.",
  },
  {
    date: "2026-12-17",
    kind: "added",
    title: "Alpha Strike: design quirks and space combat",
    text: "The Battlefield rules page now covers what only the Alpha Strike Companion prints. Design quirks have their costs, their effects and the rolls they ask for; augmented warriors and lance movement are there too. A new Space combat group handles the Capital Radar Map: sector movement and fuel, who controls an engagement, capital attacks, long-range missiles, orbital fire, docking and hyperspace jumps. They are optional rules, so they show from Advanced up.",
  },
  {
    date: "2026-12-17",
    kind: "added",
    title: "Alpha Strike: the rest of the battlefield rules",
    text: "A new Battlefield rules page works out what the to-hit calculator could not: alternate munitions, special armor, terrain costs, bogging down, skidding, buildings, fire and minefields, artillery on and off the table, Battlefield Support, bombs, dogfights, landings, drops, cargo, boarding, drones and more, with every command ability in short words. Answer its questions, roll or press Roll, and read the result with its page. The optional rules show from Advanced up.",
  },
  {
    date: "2026-12-17",
    kind: "patched",
    title: "Weather, darkness and gravity in Alpha Strike and Aces",
    text: "Set the conditions once and the Alpha Strike table, the to-hit calculator and a new Aces game count them in Target Numbers, Move and the End Phase. The table also rolls earthquakes, applies a fall or a mine at once, remembers Taser and magnetic pulse hits, makes Control Rolls for damaged aircraft, and has optional ejection and self-destruct. Reset game now keeps your conditions and optional rules.",
  },
  {
    date: "2026-12-17",
    kind: "patched",
    title: "Redoubt conversion gear fixed; optional REAR trade in Aces",
    text: "The Redoubt was carrying only 10 percent of its mass in conversion gear when the team rule asks for 15. It now carries the full 22.5 tons, paid for by dropping its 5-ton cargo bay and 2.5 tons of armor, and its cards, record sheets and Fan TRO entry match. In Aces, a new optional rule lets a unit with REAR fire it in the same turn as its forward weapons, with its forward damage cut by the REAR value at that range (Alpha Strike Companion p. 19). Turn it on when you start a game; leave it off to play the usual way, one attack or the other.",
  },
  {
    date: "2026-12-17",
    kind: "patched",
    title: "Record sheets: long critical slot names wrap",
    text: "Long names in the critical table, like Steerage Quarters (Transformable), used to run into the next column. They now wrap onto a second line and push the slots below them down. The damage transfer diagram moves aside, to the right first, when its own column fills up. The Alpha Strike table also gets an optional Morale rule: shaken units roll, and routed ones withdraw until they recover their nerve.",
  },
  {
    date: "2026-12-17",
    kind: "added",
    title: "Optional rules: critical rolls and engine explosions",
    text: "Two optional rules can now be turned on. In Aces, Critical Success and Failure makes a natural 12 always hit and a natural 2 always miss. On the Alpha Strike table, Engine Explosions gives a unit that is destroyed with damage to spare a roll to go up in a fireball, and the End Phase notes tell you how much damage it does within 6 inches.",
  },
  {
    date: "2026-12-17",
    kind: "added",
    title: "Alpha Strike table: kill scoring",
    text: "The table now keeps score at the bottom of the page. Pick basic kills (points by unit type) or Point Value kills, enter the enemy units you bring down, and your own losses count for the other side. Units that withdraw give nothing away, and one that destroys itself gives half.",
  },
  {
    date: "2026-12-17",
    kind: "patched",
    title: "Aces: physical attacks, myomers and flak",
    text: "The attack form now stops physical attacks the book forbids: nothing from a unit in the air, Charge and Death from Above only on a target that has moved, and no infantry swarming a VTOL in flight. TSM, Industrial TSM and prototype TSM add their punch, and Industrial TSM pays its +2 to hit. Flak units now hurt aircraft on a near miss.",
  },
  {
    date: "2026-12-17",
    kind: "added",
    title: "Alpha Strike table: flight, water and aerospace damage",
    text: "VTOLs and WiGEs can take off and land, and a forced landing on bad ground crashes them. Units can sit partly or fully under water, with hull breach checks and the risk of sinking. Fighters and DropShips now roll on their own critical hit tables from ASCE p. 187, so fuel, thrusters, crew and docking collars all count.",
  },
  {
    date: "2026-12-17",
    kind: "added",
    title: "Alpha Strike table: Initiative and Hull Down",
    text: "Roll or type both sides' Initiative and the table tells you who moves first and how many at a time when the numbers are uneven. Units can go hull down, and the sheet shows what they fire with while they are.",
  },
  {
    date: "2026-12-17",
    kind: "patched",
    title: "Card specials now work in play",
    text: "Several specials were only reminders. ARM, ARS, TSM, FR, AMS, shields and mimetic armor now do what the book says without anyone having to remember. In Aces, battle armor riding a carrier can take the hit for it, and the End Phase asks about water and deliberate overheating.",
  },
  {
    date: "2026-12-16",
    kind: "added",
    title: "Alpha Strike: Sprint, water cooling and HT heat",
    text: "The AS table now has a Sprinted move (ground Move x1.5, no attack) and a water box that sheds 1 heat in the End Phase. In Aces, a hit from an HT weapon now adds its heat to the target, as ASCE p. 79 says it should.",
  },
  {
    date: "2026-12-16",
    kind: "patched",
    title: "Record sheet dolls for the team classes",
    text: "Armor labels were sitting on rotor blades, tracks and hover skirts. They now stand clear. The Buttress gets its track pods and the Barbican gets a proper tandem-rotor hull, with no tail rotor.",
  },
  {
    date: "2026-12-16",
    kind: "added",
    title: "Autorotation, an optional house rule",
    text: "A VTOL with a dead engine can try to autorotate down into woods, mud or water instead of being lost outright, followed by a crew survival roll. Ditching in water has its own roll, and crews who took Dunker training do better. It is off unless you turn it on, in Classic, Alpha Strike and Aces.",
  },
  {
    date: "2026-12-16",
    kind: "patched",
    title: "VTOL engine failure reads the ground",
    text: "An engine hit used to treat every hex the same. Now the Driving roll at +4 only works over clear, paved, rough or building ground, as TW p. 196 has it. Anywhere else the VTOL is destroyed.",
  },
  {
    date: "2026-12-16",
    kind: "patched",
    title: "Bartizan: a destroyed rotor grounds it in both modes",
    text: "The rotor folds into the WiGE wing, so losing it took the wing too. The sheet allowed a mode change anyway. Now it is locked in its mode until repaired.",
  },
  {
    date: "2026-12-16",
    kind: "found",
    title: "Public archives scanned for fan-made BattleTech",
    text: "A first pass over archive.org, the Wayback Machine, Zenodo, Wikimedia Commons and Arquivo.pt, checked against what was already in the library so nothing comes in twice.",
  },
  {
    date: "2026-12-16",
    kind: "added",
    title: "Fan TRO rewritten as a readout",
    text: "The Salvage Rights entries now read like a technical readout: overview, capabilities, deployment, variants and notable crews, with makers and home worlds for each design.",
  },
  {
    date: "2026-12-16",
    kind: "patched",
    title: "Transformables use one record sheet",
    text: "'Mech-and-vehicle designs had two sheets, which split the damage. They now use one sheet and one set of criticals, as a LAM and a QuadVee do. The Redoubt moved to SI 45 under the LAM rule and lost the free shuttle armor it was never owed.",
  },
  {
    date: "2026-12-16",
    kind: "added",
    title: "Mode change in Aces, on the AS table and on the map board",
    text: "Transformable units can change mode in play in all three, with the rules each game uses.",
  },
  {
    date: "2026-12-16",
    kind: "added",
    title: "Liquid cargo, true TRO costs and water rules",
    text: "Liquid cargo (LCT) has its own bay, so fuel no longer has to ride as general cargo. Prices now match the TRO figures, and water rules depend on how a unit moves.",
  },
  {
    date: "2026-12-16",
    kind: "found",
    title: "Archaeology TRO equipment",
    text: "The fan-made equipment from the Archaeology TRO site was recovered and credited to its source. It is in the weapon table and has its own Fan TRO tab.",
  },
  {
    date: "2026-12-16",
    kind: "found",
    title: "Dead forums, webrings and old fan sites",
    text: "Locked forums, old official pages and blogs, and static fan sites found through old link directories and webrings were saved. That includes 53 pages of scenarios, factions and NPCs and 448 more Geocities images.",
  },
  {
    date: "2026-12-15",
    kind: "found",
    title: "Geocities and textfiles.com",
    text: "47 more Geocities BattleTech pages, with their galleries, maps and unit pictures, and text files from textfiles.com with their authors and dates. The Spanish FAQ and the German club pages are translated, with the original text kept alongside.",
  },
  {
    date: "2026-12-15",
    kind: "added",
    title: "Team transformables: record sheets and AS cards",
    text: "The Gabion, Ravelin, Glacis, Bartizan, Buttress, Redoubt, Moat, Palisade and Barbican have record sheets and Alpha Strike cards, and the older editions that support them offer them too.",
  },
  {
    date: "2026-12-15",
    kind: "patched",
    title: "Artillery counted in Point Value",
    text: "Ground artillery cannons were missing from AS Point Value, so those units came out cheaper than they should. They are counted now.",
  },
  {
    date: "2026-12-14",
    kind: "found",
    title: "Pleiades Mechworks designs",
    text: "All 19 Pleiades Mechworks 'Mech and vehicle designs, posted on r/NormalBattletech, with their equipment rules, are in the Classic builder as Fan-made, credited under CC BY-NC 4.0. Every figure is as printed, and any construction check that fails is noted.",
  },
  {
    date: "2026-12-13",
    kind: "added",
    title: "Jihad war pack",
    text: "A seven-sided Jihad war pack for Succession Wars, with a printable set (the colour key names each side) and a Jihad book for Aces.",
  },
  {
    date: "2026-12-12",
    kind: "added",
    title: "Shared map board",
    text: "Two players can share a Classic map board online. Both accept the forces before setup, a reload finds its seat again, and the host sets how long to wait for a player.",
  },
  {
    date: "2026-12-12",
    kind: "news",
    title: "Welcome to Salvage Rights",
    text: "Greetings, everyone, and welcome to the grand opening of Salvage Rights! All of us on the Salvage Rights Archive Team are excited to finally show you what we have been building, and we hope you enjoy using it. If you run into a problem or have an idea for making it better, please let us know. Our aim is to make this the best tool for all your mecha needs, whichever game you choose to play.",
  },
];
