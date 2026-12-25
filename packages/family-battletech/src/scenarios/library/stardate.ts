// Stardate Vol. 3 (1987): three of its BattleTech scenarios, read from the page images: River Crossing (No. 2, pp. 67-68), Flesh and Steel (No. 4, p. 293) and
// Terminus (No. 5, pp. 336-339). Figures and rules in our own words; the maps are recipes of size and ground, never the magazine's art or sheets.
// The fourth, Escape from Neu Yark (No. 3), is an AeroTech battle in the air and in space, which this board cannot hold.
import type { HexCoord } from "../../maps/format";
import type { DesignRef, RosterEntry, Scenario, StartState } from "../types";

const at = (column: number, row: number): HexCoord => ({ column, row });

/** The 'Mechs of Galt's Company, with the models the stories give them or the stock model of the chassis. */
const mech = (chassis: string, model?: string): DesignRef => (model === undefined ? { chassis } : { chassis, model, assumed: true });

type GaltRow = readonly [key: string, chassis: string, name: string, piloting: number, gunnery: number, hex: HexCoord];

const galtsCompany = (rows: readonly GaltRow[]): RosterEntry[] =>
  rows.map(([key, chassis, name, piloting, gunnery, hex]) => ({
    key,
    design: chassis === "Phoenix Hawk" ? mech(chassis, "PXH-1") : mech(chassis),
    pilot: { name, piloting, gunnery },
    placement: { kind: "hex", at: hex, facing: 0 },
  }));

const platoon = (key: string, name: string, hex: HexCoord, move = 1): RosterEntry => ({
  key,
  design: { stock: { name, role: "infantry", tons: 0, move, troopers: 28 } },
  placement: { kind: "hex", at: hex, facing: 3 },
});

const FORTIFICATIONS = [2, 5, 9, 12, 15, 18, 21, 25, 28];

export const RIVER_CROSSING: Scenario = {
  id: "stardate-0302-river-crossing",
  name: "River Crossing",
  source: { book: "Stardate Vol. 3 No. 2", pages: [67, 68], year: 1987, inUniverse: "3020-08-15" },
  baseRules: ["advanced", "citytech"],
  map: {
    name: "River Crossing: the New Lick River at Buck's Crossing, New Hessen",
    columns: 30,
    rows: 17,
    basis: "printed",
    reference: "Two standard BattleTech map sheets side by side, west and east, with a river from edge to edge between the two forces. The page draws them small and names no sheet numbers.",
    paint: [
      { terrain: "depth-1", area: { from: at(1, 6), to: at(30, 10) } },
      { terrain: "building", elevation: 2, hexes: FORTIFICATIONS.map((column) => at(column, 3)) },
    ],
    approximate: true,
    notes:
      "Open ground and a straight, shallow river stand in for the printed sheets, whose art we do not copy; load a map file of two sheets with a river to play on real ground. The nine buildings are the defender's fortifications, on hexes we chose: the page lets the defender put them anywhere north of the river. The west sheet is columns 1 to 15.",
  },
  sides: [
    {
      name: "Davion (Galt's Company)",
      role: "Attacker",
      zone: { kind: "area", from: at(1, 13), to: at(30, 17) },
      deployment: "Sets up second and moves first. The Command and Fire Lances start anywhere south of the river, the Recon Lance anywhere south of it on the east sheet (columns 16 to 30), and nobody nearer than three hexes to the water.",
      roster: galtsCompany([
        ["galt", "Marauder", "John Galt", 3, 3, at(7, 14)],
        ["gorodny", "Warhammer", "Mikhail Gorodny", 4, 4, at(9, 14)],
        ["castillo", "Rifleman", "Miguel Castillo", 4, 4, at(5, 15)],
        ["sorrell", "Shadow Hawk", "Sandusky Sorrell", 6, 4, at(11, 14)],
        ["jacobs", "Crusader", "Bodo Jacobs", 4, 3, at(14, 14)],
        ["janonka", "Archer", "Ludmilla Janonka", 4, 2, at(16, 15)],
        ["collins", "Griffin", "Walter Collins", 6, 3, at(18, 14)],
        ["deever", "Shadow Hawk", "Jack Deever", 4, 3, at(20, 15)],
        ["fleming", "Phoenix Hawk", "David Fleming", 4, 3, at(23, 13)],
        ["tong", "Wasp", "Ken Tong", 4, 2, at(25, 13)],
        ["fielding", "Stinger", "Robyn Fielding", 4, 2, at(27, 13)],
        ["bester", "Locust", "George Bester", 4, 3, at(29, 13)],
      ]),
    },
    {
      name: "Liao (459th Infantry Regiment)",
      role: "Defender",
      zone: { kind: "area", from: at(1, 1), to: at(30, 5) },
      deployment: "Sets up first and moves second: nine fortifications (treated as medium buildings), a Tom Thumb gun in any two of them, twelve platoons anywhere north of the river, inside the fortifications too, and the 'Mech lance anywhere north of the river or hidden in it.",
      roster: [
        ...[at(9, 4), at(21, 4)].map(
          (hex, index): RosterEntry => ({
            key: `tom-thumb-${String(index + 1)}`,
            design: { stock: { name: "Tom Thumb gun", role: "artillery", tons: 20, move: 0 } },
            placement: { kind: "hex", at: hex, facing: 3 },
            note: "The page puts it inside a fortification. The board has no units in buildings, so it starts beside one.",
          }),
        ),
        platoon("srm", "Foot Platoon (SRM)", at(15, 4)),
        platoon("laser-1", "Foot Platoon (Laser)", at(5, 4)),
        platoon("laser-2", "Foot Platoon (Laser)", at(25, 4)),
        platoon("mg-1", "Foot Platoon (Machine Gun)", at(12, 4)),
        platoon("mg-2", "Foot Platoon (Machine Gun)", at(18, 4)),
        ...[2, 7, 11, 14, 17, 23, 28].map((column, index) => platoon(`rifle-${String(index + 1)}`, "Foot Platoon (Rifle)", at(column, 5))),
        ...(
          [
            ["vindicator-1", "Vindicator", 3, 3, at(8, 2)],
            ["vindicator-2", "Vindicator", 6, 3, at(22, 2)],
            ["wasp", "Wasp", 4, 3, at(3, 2)],
            ["stinger", "Stinger", 5, 4, at(27, 2)],
          ] as const
        ).map(([key, chassis, piloting, gunnery, hex]): RosterEntry => ({ key, design: mech(chassis), pilot: { name: "29th Independent 'Mech Lance", piloting, gunnery }, placement: { kind: "hex", at: hex, facing: 3 } })),
      ],
    },
  ],
  rules: [
    { option: "scenario.hidden-setup", params: { side: 1 }, text: "The Liao 'Mechs may start hidden in any river hex." },
    {
      option: "scenario.guns-may-burst",
      params: { damage: 20, dice: "2D6", lastShot: 12, buildingLoss: 30 },
      text: "A Tom Thumb is a gun that fires straight: the range of an Autocannon/2, 20 points a hit, and the usual modifiers for ground and target movement. Before each shot its player rolls 2D6. Less than the number of shots it has already fired, and it blows up: its crew is dead, its fortification loses 30 points of its Construction Factor, and a fortification lost this way counts for the attacker.",
    },
  ],
  victory: [
    {
      label: "Attacker's victory",
      side: 0,
      score: 2,
      all: [{ kind: "flag", flag: "six-fortifications-destroyed" }, { kind: "exited", side: 0, units: ["fleming", "tong", "fielding", "bester"], edge: "north", byTurn: 15, min: 2 }],
      text: "Six fortifications are rubble, and two 'Mechs of the Recon Lance have left by the north edge of the west sheet, within 15 turns.",
    },
    {
      label: "Defender's victory",
      side: 1,
      score: 2,
      all: [{ kind: "flag", flag: "attackers-met-neither-goal" }, { kind: "destroyed", side: 0, min: 3 }],
      text: "The attacker has done neither of the two, and at least three of its 'Mechs are destroyed.",
    },
  ],
  turnLimit: 15,
  notes: [
    "Any other result is a draw. 'Mechs of the other two lances that leave by the north edge do not count.",
    "The board plays no one inside a building and no shot of a Tom Thumb: roll those by hand.",
    "The platoons are on the board with 28 men each and no weapon: add your own from the Infantry Builder to have them fire.",
  ],
};

/** The line on the south sheet beyond which the page puts ground 20 levels high: the walls of the canyon, with its mouth in the middle. The south sheet's row 1 is row 18 here. */
const WALLS: readonly (readonly [column: number, row: number])[] = [[1, 15], [2, 15], [3, 16], [4, 16], [5, 17], [11, 17], [12, 16], [13, 16], [14, 15], [15, 15]];

const company = (letter: string, row: number, columns: readonly number[], jump = false): RosterEntry[] =>
  columns.map((column, index) => platoon(`${letter.toLowerCase()}-${String(index + 1)}`, `${letter} Company ${jump ? "Jump" : "Foot"} Platoon (SRM)`, at(column, row), jump ? 3 : 1));

const gun = (key: string, name: string, tons: number, hex: HexCoord): RosterEntry => ({
  key,
  design: { stock: { name, role: "artillery", tons, move: 0 } },
  placement: { kind: "hex", at: hex, facing: 0 },
  note: "Towed, with a crew and one ton of ammunition.",
});

const lancer = (key: string, chassis: string, hex: HexCoord, start?: StartState, note?: string): RosterEntry => ({
  key,
  design: mech(chassis),
  ...(start === undefined ? {} : { start }),
  placement: { kind: "hex", at: hex, facing: 3 },
  ...(note === undefined ? {} : { note }),
});

export const FLESH_AND_STEEL: Scenario = {
  id: "stardate-0304-flesh-and-steel",
  name: "Flesh and Steel",
  source: { book: "Stardate Vol. 3 No. 4", pages: [293, 293], year: 1987 },
  baseRules: ["advanced", "citytech"],
  map: {
    name: "Flesh and Steel: the Sorin River valley, New Aberdeen",
    columns: 15,
    rows: 34,
    basis: "printed",
    reference: "Two standard BattleTech map sheets end to end, Map 1 to the north and Map 2 to the south. The page names no sheet numbers.",
    paint: WALLS.map(([column, row]) => ({ terrain: "cliff" as const, elevation: 10, area: { from: at(column, row + 17), to: at(column, 34) } })),
    approximate: true,
    notes:
      "Open ground stands in for the printed sheets, whose art we do not copy; load a map file of the two sheets to play on real ground, and read the water of Map 2 as clear. Map 1 is rows 1 to 17 and Map 2 rows 18 to 34. The cliffs at the south end are the page's level 20 ground, which no unit may enter; our maps stop at level 10. The way out is between them, columns 6 to 10.",
  },
  sides: [
    {
      name: "Davion (4th Crucis Lancers, recon lance)",
      role: "Attacker",
      zone: { kind: "edge", edge: "north", depth: 1 },
      deployment: "Starts off the map. The entry hex of each 'Mech on the north edge is written down before the defender sets up, and told before the first one moves on.",
      roster: [
        lancer("griffin", "Griffin", at(4, 1)),
        lancer("shadow-hawk", "Shadow Hawk", at(7, 1), { damage: [{ location: "LA", armor: 5 }, { location: "LL", armor: 5 }] }),
        lancer("stinger-1", "Stinger", at(10, 1), { damage: [{ location: "RA", armor: 2 }] }, "Its warrior starts with two hits."),
        lancer("stinger-2", "Stinger", at(13, 1)),
      ],
    },
    {
      name: "35th Infantry Battalion",
      role: "Defender",
      zone: { kind: "area", from: at(1, 5), to: at(15, 32) },
      deployment: "First up to 20 burning hexes on Map 1. Then, with the attacker's entry hexes written down, all its units on either map, six mines, eight entrenchments, and four hexes cleared: these block no line of sight and cost the movement of rough ground.",
      roster: [
        { key: "toc", design: { stock: { name: "Wheeled Scout (command post)", role: "vehicle", tons: 5, move: 8 } }, placement: { kind: "hex", at: at(8, 29), facing: 0 } },
        platoon("hq", "Headquarters Foot Platoon (SRM)", at(9, 28)),
        ...company("A", 9, [3, 7, 11]),
        ...company("B", 14, [5, 9, 13]),
        ...company("C", 20, [3, 8, 12]),
        ...company("D", 24, [5, 8, 11], true),
        gun("lrm", "Towed LRM 5", 2, at(6, 26)),
        gun("ac-1", "Towed Autocannon/5", 8, at(8, 26)),
        gun("ac-2", "Towed Autocannon/5", 8, at(10, 26)),
        gun("srm", "Towed SRM 6", 3, at(8, 22)),
      ],
    },
  ],
  rules: [
    { option: "scenario.hidden-setup", params: { side: 1 }, text: "The attacker learns where the infantry stands only after its own 'Mechs are on the map." },
    { option: "scenario.first-initiative", params: { side: 1, rounds: 1 }, text: "The defender has the initiative in the first turn." },
    { option: "scenario.mines", params: { count: 6, damage: 10, heat: 10, turns: 3 }, text: "Six charges on hexes written down at set-up, each set off by the defender at any time. It strikes any unit in its hex as two inferno rounds of 5 points, each rolled to hit; a 'Mech that is hit takes 10 heat a turn for three turns, and further hits make the fire last longer." },
    { option: "scenario.entrenchments", params: { count: 8, modifier: 2 }, text: "Up to eight entrenched hexes: +2 to hit one platoon in the hex. Fire that only passes over the hex is not changed." },
    {
      option: "scenario.close-assault",
      params: { men: 4, points: 1 },
      text: "Infantry that ends a turn in the hex of a 'Mech that moved no more than one hex may assault it. The 'Mech either goes on as usual or makes one physical attack at each platoon first. Every 4 men left pick a target and roll 2D6; a success is 1 point there: leg armor or a leg actuator 4, a leg heat sink 6, arm armor 7, another heat sink 8, an arm actuator 9, head armor 10.",
    },
  ],
  victory: [
    { label: "Attacker's victory", side: 0, score: 2, all: [{ kind: "flag", flag: "attacker-50-points-or-more" }], text: "The attacker has 50 points or more." },
    { label: "Draw", side: 0, score: 0, all: [{ kind: "flag", flag: "attacker-30-to-49-points" }], text: "The attacker has 30 to 49 points." },
    { label: "Defender's victory", side: 1, score: 2, all: [{ kind: "flag", flag: "attacker-29-points-or-fewer" }], text: "The attacker has 29 points or fewer." },
  ],
  turnLimit: null,
  notes: [
    "The attacker's points: 20 for each 'Mech off the south edge by turn 10, and 10 for one after it; 2 for each platoon (28 men), vehicle or gun destroyed; 5 for the command post.",
    "Points off: 20 for each immobile 'Mech; 5 for each Movement Point a 'Mech has lost, up to 20 for each 'Mech; 1 for every 10 points of damage taken.",
    "The page gives no pilots' skills. The hexes the units start on are ours; the page leaves them to the players.",
    "The platoons are on the board with 28 men each, as the page counts them, and no weapon: add your own from the Infantry Builder to have them fire.",
    "The board plays no mines, entrenchments or burning hexes: keep those by hand. The option Infantry against 'Mechs plays the same magazine's fuller rules for close assaults.",
  ],
  slips: ["One of the hexes that bound the canyon is printed as 10416. The row it stands in makes it 0416, and we use that."],
};

/** Buildings for Cassor Nevil: blocks between streets. Five heavy ones of 3 levels make 15 hexes' worth; the medium ones 23 of 3 levels and 8 of 2 make 85. */
const CITY: HexCoord[] = [3, 4, 7, 8, 11, 12].flatMap((column) => [4, 5, 8, 9, 12, 13].map((row) => at(column, row)));

export const TERMINUS: Scenario = {
  id: "stardate-0305-terminus",
  name: "Terminus",
  source: { book: "Stardate Vol. 3 No. 5", pages: [336, 339], year: 1987, inUniverse: "3021-08-08" },
  baseRules: ["advanced", "citytech"],
  map: {
    name: "Terminus: Cassor Nevil, Teng",
    columns: 15,
    rows: 17,
    basis: "printed",
    reference: "The CityTech map sheet, with its water read as pavement, and 100 hexes' worth of buildings the defender sets out on it.",
    base: "pavement",
    paint: [
      { terrain: "building", elevation: 3, hexes: CITY.slice(0, 28) },
      { terrain: "building", elevation: 2, hexes: CITY.slice(28) },
    ],
    hexNotes: CITY.slice(0, 5).map((hex) => ({ at: hex, note: "A heavy building." })),
    approximate: true,
    notes:
      "All pavement stands in for the CityTech sheet, whose art we do not copy. The buildings are our layout of what the page asks for: 85 hexes' worth of medium buildings and 15 of heavy ones, a level counting as one hex. The defender may lay them out in any other way, with all the heavy ones and at least 35 of the medium on pavement.",
  },
  sides: [
    {
      name: "Davion (Galt's Company)",
      role: "Attacker",
      zone: { kind: "edge", edge: "south", depth: 1 },
      deployment: "Comes on from any hex of the south edge once the defender has set up, and spends its full movement. Turn 1 starts after that.",
      roster: galtsCompany([
        ["galt", "Marauder", "Major John Galt", 3, 3, at(1, 17)],
        ["gorodny", "Warhammer", "Lt. Mikhail Gorodny", 4, 4, at(2, 17)],
        ["castillo", "Rifleman", "Miguel Castillo", 4, 4, at(3, 17)],
        ["sorrell", "Shadow Hawk", "Sandusky Sorrell", 5, 4, at(5, 17)],
        ["jacobs", "Crusader", "Lt. Bodo Jacobs", 3, 3, at(6, 17)],
        ["janonka", "Archer", "Lt. Ludmilla Janonka", 4, 2, at(7, 17)],
        ["collins", "Griffin", "Walter Collins", 5, 3, at(9, 17)],
        ["deever", "Shadow Hawk", "Jack Deever", 4, 3, at(10, 17)],
        ["fleming", "Phoenix Hawk", "Lt. David Fleming", 4, 2, at(12, 17)],
        ["tong", "Wasp", "Ken Tong", 4, 2, at(13, 17)],
        ["fielding", "Stinger", "Robyn Fielding", 4, 2, at(15, 17)],
      ]),
    },
    {
      name: "Liao (4th Tau Ceti Rangers, G Company)",
      role: "Defender",
      zone: { kind: "edge", edge: "north", depth: 1 },
      deployment: "Sets out the buildings, 30 finds and ten traps in secret, at most two finds to a hex or level. Its 'Mechs come on from the north edge if the roll brings them back, and stop in the first hex they enter.",
      roster: ([[2, 2], [3, 2], [3, 2], [3, 2], [3, 2], [3, 2], [3, 3], [3, 3], [4, 3], [4, 3], [4, 3], [4, 4]] as const).map(
        ([piloting, gunnery], index): RosterEntry => ({
          key: `ranger-${String(index + 1)}`,
          design: mech("Vindicator"),
          pilot: { name: `Ranger ${String(index + 1)}`, piloting, gunnery },
          placement: { kind: "hold", reason: "roll", arrival: { edge: "north", roll: "5D6 at the end of each search turn: less than the number of the turn" }, text: "Comes on from the north edge once 5D6, rolled at the end of a search turn, is less than the number of that turn." },
        }),
      ),
    },
  ],
  rules: [
    { option: "scenario.arrival-roll", params: { side: 1, edge: "north", dice: "5D6" }, text: "At the end of each search turn the defender rolls 5D6. Less than the number of the turn brings all twelve Vindicators, and ordinary turns begin." },
    {
      option: "scenario.search-turns",
      params: { minutes: 1, first: 50, second: 75, third: 87, fourth: 93, fifth: 96, sixth: 98, later: 99 },
      text: "Until then a turn is one minute: a 'Mech goes anywhere on the map, or searches one hex or level of a building and does nothing else. The chance of a find is 50% after one minute, then 75, 87, 93, 96, 98 and 99%, starting again when it leaves. One hand -15%, no hands -40%; an Elite warrior +10%, a Veteran +5%, a Green one -25%. Walking into a building asks for a piloting roll by the building alone.",
    },
    {
      option: "scenario.traps",
      params: { count: 10 },
      text: "Ten traps go off when a search of their hex succeeds, and hit without a roll: a vibrabomb at the legs, an Autocannon/10 shell at the front, three inferno missiles, a floor that drops the 'Mech one level, two loud and harmless alarms, and two booby-trapped limbs (a Hermes II arm with a flamer, a Wolverine arm with autocannon ammunition) that go by the magazine's clubbing rules, or count as Autocannon/5 shells. Whatever the 'Mech carries is lost, and ammunition it carries does 30 points to its front in groups of 5.",
    },
  ],
  victory: [
    { label: "Strategic victory (attacker)", side: 0, score: 3, all: [{ kind: "flag", flag: "attacker-twice-the-points" }], text: "The attacker has at least twice the defender's points." },
    { label: "Tactical victory (attacker)", side: 0, score: 1, all: [{ kind: "flag", flag: "attacker-more-points" }], text: "The attacker has more points than the defender, and not twice as many." },
    { label: "Defender's victory", side: 1, score: 2, all: [{ kind: "flag", flag: "attacker-no-more-points" }], text: "The attacker has the same points as the defender, or fewer." },
  ],
  turnLimit: null,
  notes: [
    "The defender's points: 1 for each point of internal structure an attacking 'Mech loses, and 18.5 more for each one destroyed or put out of action. Armor does not count.",
    "The attacker's points are its finds carried off the south edge: a colonel's uniform and money 15; a set of plans for two fusion engines 11; three cases of short-range missiles 5 each; a medium laser 4 and a worn one 3; a jeep 3; a Leenex 60 engine 3; a flamer 2; a field surgery kit 2; three cases of papers and money 2 each.",
    "One point each: a filter mask, a bodysuit and bow, a case of swords and daggers, six cases of small-arms ammunition, a broken LRM 5, a faulty jump jet, two heat sinks, two tons of armor (each ton), and a Nissan 30 engine.",
    "A hand carries three finds; the jeep needs both hands and nothing else. The Marauder, the Warhammer and the Rifleman have no hands. A 'Mech may leave by the south edge, unload, and come back next turn.",
    "For the search, Galt, Gorodny, Castillo, Jacobs, Janonka and Fleming are Elite; Tong, Fielding and Deever Veteran; Collins and Sorrell Regular.",
    "The game ends when the attacker has taken every unit off the south edge, at any time it likes. The page also tells how to place the buildings and the finds by dice and play alone.",
    "The board plays no searches and no traps: roll those by hand, and use the board once the Vindicators are back.",
  ],
};

export const STARDATE_SCENARIOS: readonly Scenario[] = [RIVER_CROSSING, FLESH_AND_STEEL, TERMINUS];
