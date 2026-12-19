// Lionel Industries, LoneWolf's armory on the old Solaris7, and its other half on GeoCities ("Lone Wolf's Battletech Den"). The armory's page links to the
// GeoCities site and the GeoCities site's production page links to the armory, so the two are by the same author. Saved copies: archive/dead-sites/pages/solaris7/s7_lionel_*
// and archive/geocities/pages/other_geocities/linked/sub060 to sub064 and sub173 to sub179.
import type { Solaris7Bay, Solaris7Work } from "./solaris7-bays";

const ARMORY = "http://www.solaris7.com/armory/armoryinfo.asp?ID=178";
const GEOCITIES = "http://www.geocities.com/TimesSquare/Maze/8509/";
const GEOCITIES_FILES = "archive/geocities/pages/other_geocities/linked/";
const copy = (stamp: string, url: string): string => `https://web.archive.org/web/${stamp}/${url}`;
const ARMORY_COPY = copy("20000607035006", ARMORY);
const idOf = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** A row of the armory's list: name, model, tons, and the rating the site's players gave it (1 to 5), where they did. */
type Listed = readonly [name: string, model: string, tons: number, rating?: number];

const MECHS: readonly Listed[] = [
  ["Flinn", "FLN-1", 20, 3],
  ["Yellowjacket", "YLJ-1", 20, 2],
  ["Green Hornet", "GRH-1", 20, 3],
  ["Scouter", "SCT-2A", 25, 4],
  ["Tocscout", "TCT-1", 30, 4],
  ["Blackguard", "BLGD-3", 30, 3],
  ["Gremlin", "GRM-9", 30, 2],
  ["Hollander II", "BZK-F5", 35, 5],
  ["Goblin", "GBL-2", 35, 4],
  ["Brown Spider", "BOS-1A", 35, 4],
  ["Prometheus", "PRM-1H", 40, 3],
  ["Shortbow", "STB-1", 40, 3],
  ["Taipan", "TAI-1", 40, 3],
  ["Hempsted", "HSD-1", 40, 4],
  ["SecurityMech", "SMT-1B", 45, 4],
  ["SkyFalcon", "SKF-1", 45, 2],
  ["Hobgoblin", "HBG-2", 45, 3],
  ["Dragon Claw", "DRC-2L", 50, 4],
  ["Seraph", "TRS-1", 50, 4],
  ["Tocseil", "TCS-1", 50, 3],
  ["Boomslang", "BOM-1", 50, 2],
  ["Ringhals", "RGH-1", 50, 4],
  ["Blitzkrieg", "BTZ-3G", 50, 3],
  ["Killer Bee", "KLB-1", 50, 2],
  ["Badger", "BDG-1", 50, 3],
  ["Nova", "NV-1A", 50, 4],
  ["Storm Crow", "STM-1D", 55, 5],
  ["Sphinx", "SPX-1", 55, 2],
  ["Denko", "DNO-1", 60, 4],
  ["Sniper", "SPE-1A", 60, 4],
  ["Tiger Fang", "TGF-1G", 65, 2],
  ["Thunderer", "TND-70", 65, 3],
  ["Onager", "ONG-3s", 65, 4],
  ["Cannoneer", "CAN-1", 65, 3],
  ["Seraph", "TRS-2", 70, 3],
  ["Templar", "TMP-1R", 70, 3],
  ["Tockris", "TCK-1", 70, 2],
  ["Battleaxe", "BTX-1", 70, 3],
  ["Typhoon", "TYH-A22", 75, 4],
  ["Mamoru", "MAR-A1", 75, 4],
  ["Orc", "OR-2C", 75, 4],
  ["Gargoyle", "GRG-1F", 80, 2],
  ["VertiMech", "VRT-C", 80],
  ["VertiMech", "VRT-D", 80],
  ["VertiMech", "VRT-K", 80],
  ["VertiMech", "VRT-M", 80],
  ["VertiMech", "VRT-S", 80, 3],
  ["Warhawk", "WAH-1K", 85, 3],
  ["Highlander III", "HGN-741", 90, 4],
  ["Lion Crab", "LCR-000", 90, 4],
  ["Lion Crab", "LCR-001", 90, 3],
  ["Seraph", "TSR-3", 90, 4],
];
const PROTOMECHS: readonly Listed[] = [
  ["Scout", "1", 2, 1],
  ["Fire Ant", "1", 3, 4],
  ["Poison Frog", "1", 5],
  ["Little Dragon", "LD-1", 5, 5],
  ["Termite", "1", 7],
  ["Azteca Ant", "AA-1", 8],
];
const VEHICLES: readonly Listed[] = [
  ["Civil Transport", "CIV-24", 5, 5],
  ["Hovercar", "CIV-26", 10, 4],
  ["Freight Truck", "CIV-25", 15, 5],
  ["Fireclaw Flame Tank", "FFT-1", 15, 4],
  ["Combat Bulldozer", "CB-1", 25, 3],
  ["Cargo Skiff", "CIV-28", 30, 5],
  ["Rhino", "RHO-1", 35, 3],
  ["Whirlwind", "WRH-1", 35, 4],
  ["Razorback", "RZB-1", 35, 3],
  ["Predator", "PDT-1", 35, 5],
  ["Light Armor Vehicle", "LAV-B1", 40, 5],
  ["Aegis", "AE-4", 50, 5],
  ["Aegis", "AE-4A", 50, 5],
  ["Aegis", "AE-5", 50, 5],
  ["Demolisher", "DMR-1", 50, 4],
  ["Lionel Pro", "LPr-1", 50, 5],
  ["Hierophant Mortar Carrier", "HMC-1", 70, 5],
  ["Hydra AA Platform", "HAAP-1", 75, 4],
  ["Manticore Missile Carrier", "MMC-1", 75, 5],
];
const FIGHTERS: readonly Listed[] = [
  ["Flying Pirahna", "FLP-1", 20],
  ["Guardian", "GDR-1", 20],
  ["Alpha class Starfury", "StF-A", 35],
  ["Delta class Starfury", "StF-D", 35],
  ["Weller", "WLR-1A", 40],
  ["Marauder Fighter-Bomber", "MFB-1", 50],
];

/** What a name needs said about it, by model. */
const NAME_NOTES: Readonly<Record<string, string>> = {
  "BZK-F5": "The official Hollander II of this model number weighs 45 tons, so this is another design under its name.",
  "GDR-1": "The list calls it a conventional fighter.",
  "MFB-1": "The list calls it a conventional fighter.",
  "StF-A": "The Starfury comes from the television series Babylon 5.",
  "StF-D": "The Starfury comes from the television series Babylon 5.",
};

const listed = (rows: readonly Listed[], type: string, section: string, file: string): Solaris7Work[] =>
  rows.map(([name, model, tons, rating]) => ({
    id: `lionel-${idOf(`${name} ${model}`)}`,
    title: `${name} ${model}`,
    kinds: [type],
    postedWhen: "by June 2000",
    summary: [
      `From the list of Lionel Industries: the name, the model and the mass, ${String(tons)} tons. The design's own page was not saved.`,
      ...(rating === undefined ? [] : [`The site's players rated it ${String(rating)} of 5.`]),
      ...(NAME_NOTES[model] === undefined ? [] : [NAME_NOTES[model]]),
    ].join(" "),
    contributors: [],
    posts: 0,
    originalUrl: ARMORY,
    waybackUrl: ARMORY_COPY,
    archiveFile: file,
    unit: { chassis: name, model, type, mass: `${String(tons)} t` },
    section,
  }));

/** A 'Mech whose whole write-up is on the GeoCities site: technical readout, record sheet figures, battle value and cost. */
const written = (name: string, model: string, tons: number, file: string, saved: string, stamp: string, dated: string, what: string, sentIn = false): Solaris7Work => ({
  id: `lionel-${idOf(`${name} ${model}`)}`,
  title: `${name} ${model}`,
  kinds: ["BattleMech"],
  postedWhen: dated,
  summary: `${what} The file has the whole design, with its readout text.${sentIn ? " Another player sent it in; the file carries that player's signature." : ""}`,
  contributors: [],
  posts: 0,
  originalUrl: GEOCITIES + file,
  waybackUrl: copy(stamp, GEOCITIES + file),
  archiveFile: GEOCITIES_FILES + saved,
  unit: { chassis: name, model, type: "BattleMech", mass: `${String(tons)} t` },
  section: "BattleMechs with a full write-up (GeoCities)",
});

const ship = (title: string, kind: string, tons: string, page: number, stamp: string, saved: string, what: string): Solaris7Work => ({
  id: `lionel-${idOf(title)}`,
  title,
  kinds: [kind],
  postedWhen: "by June 2000",
  summary: what,
  contributors: [],
  posts: 0,
  originalUrl: `http://www.solaris7.com/ships/shipinfo.asp?ID=${String(page)}`,
  waybackUrl: copy(stamp, `http://www.solaris7.com/ships/shipinfo.asp?ID=${String(page)}`),
  archiveFile: saved,
  unit: { chassis: title, model: "", type: kind, mass: tons },
  section: "Ships",
});

const weapon = (title: string, tons: string, page: number, stamp: string, what: string): Solaris7Work => ({
  id: `lionel-${idOf(title)}`,
  title,
  kinds: ["Equipment", "Rules"],
  postedWhen: "by June 2000",
  summary: what,
  contributors: [],
  posts: 0,
  originalUrl: `http://www.solaris7.com/weapons/weaponinfo.asp?ID=${String(page)}`,
  waybackUrl: copy(stamp, `http://www.solaris7.com/weapons/weaponinfo.asp?ID=${String(page)}`),
  archiveFile: `s7_lionel_weapon_${idOf(title)}.html`,
  unit: { chassis: title, model: "", type: "Weapon", mass: tons },
  section: "Weapons",
});

const MICRO = "A lighter LRM launcher with more missiles to the ton. On an attack roll of 2 the ammunition jams and explodes, and the launcher is lost. Inner Sphere only.";
const BLOSSOM = "A one-shot blister of grenades on a ship's hull, set off by a sensor when a fighter comes within 10. It hits on 4 or more on 2D6, and the number of grenades that hit comes from the missile table";

export const LIONEL_BAY: Solaris7Bay = {
  author: "LoneWolf",
  about:
    "LoneWolf ran the armory Lionel Industries, set on the planet Inside in the Chaos March. Its page on the old Solaris7 lists 96 designs. The pages of its ships and weapons were saved. Of the others on that list only the name, model, mass and players' rating are left. LoneWolf's own site on GeoCities has the full write-ups of seven more 'Mechs, and the two sites link to each other. The armory took over another one, Rare BattleMechs Unlimited, in December 1999, so some of the designs may have come from there.",
  links: [
    { label: "GeoCities site: Lone Wolf's Battletech Den", url: copy("20090805055600", "http://geocities.com/TimesSquare/Maze/8509/index.html") },
    { label: "GeoCities site: production lines", url: copy("19990901005334", `${GEOCITIES}Mechs.html`) },
    { label: "Solaris7: the armory's page", url: ARMORY_COPY },
  ],
  works: [
    written("Yellowjacket", "YLJ-3", 25, "yellowj.txt", "sub173_yellowj.txt", "20000109173831", "13 June 1999", "A fast scout, meant as the Locust's bigger brother: walk 8, two medium lasers, two small lasers and two machine guns. Battle value 527 as printed.", true),
    written("Lynx", "LNX-1", 30, "lynx.txt", "sub174_lynx.txt", "20000109112047", "13 June 1999", "A light 'Mech with an SRM 6 and two medium lasers, all with the same reach, on a 210 engine: walk 7, six tons of armor. Battle value 631 as printed.", true),
    written("Riveter", "RVT-01B", 40, "riveter.txt", "sub175_riveter.txt", "20000109160413", "10 March 1999", "A garrison 'Mech for the Draconis Combine: walk 7 on an XL engine, a large laser, an MRM 20 and three medium lasers. Battle value 947 as printed."),
    written("Hunter", "HTR-3F", 40, "hunter3F.txt", "sub176_hunter3F.txt", "20000109041548", "26 July 1999", "Built to escort assault lances, better at hunting vehicles: a large laser, two medium lasers and three MRM 10s on an XL engine. The text describes two variants, the 3G with an LRM 20 and the 3H with three SRM 6s. Battle value 775 as printed."),
    written("Hunter", "HTR-4B", 50, "hunter4B.txt", "sub177_hunter4B.txt", "20000109090920", "26 July 1999", "The redesign after the 3F disappointed: a PPC, three SRM 4s and a small laser, five jump jets, nine tons of ferro-fibrous armor and a standard engine. Battle value 1,174 as printed."),
    written("Ranger", "R-1R", 60, "ranger.txt", "sub178_ranger.txt", "20000109121737", "13 June 1999", "A faster, lighter cousin of the Warhammer: walk 5, two large lasers, four medium lasers and ten tons of armor. Battle value 1,033 as printed.", true),
    written("Coffin", "CFN-2E", 65, "coffin.txt", "sub179_coffin.txt", "20000109022710", "10 March 1999", "A slow, ammunition-hungry brawler named by its own test pilots: an AC/10, two SRM 6s with CASE, two medium lasers and 13 tons of armor. Battle value 1,188 as printed."),
    ...listed(MECHS, "BattleMech", "BattleMechs on the armory's list", "s7_lionel_armory_20000607.html"),
    ...listed(PROTOMECHS, "ProtoMech", "ProtoMechs", "s7_lionel_protomechs_2000.html"),
    ...listed(VEHICLES, "Vehicle", "Vehicles", "s7_lionel_vehicles_2000.html"),
    ...listed(FIGHTERS, "Aerospace fighter", "Fighters", "s7_lionel_fighters_2000.html"),
    ship("Corianon COR-1", "JumpShip", "100,000 t", 152, "20000622073036", "s7_lionel_ship_corianon.html", "A combat JumpShip of 3051 that guards against fighters and DropShips: one NL/35 in the nose, 8 PPCs and 27 lasers. The page has its armor, its firing arcs and its history; 20 were built."),
    ship("Carivima Bulk Cruiser CRV-1CR", "WarShip", "850,000 t", 175, "20001030070754", "s7_lionel_ship_carivima.html", "The armory's largest WarShip, of 3060: thrust 6/9, 18 DropShip collars, 30 naval lasers, 9 naval PPCs, 6 naval autocannons, 10 missile launchers and 80 large lasers. The page has its armor and its firing arcs."),
    weapon("Pulse Cannon", "8 t", 363, "20001026104115", "A heavy energy weapon: heat 8, damage 12, range 7/16/24, 5 slots. It charges for a turn before it fires, and a 'Mech it hits takes +3 to its Gunnery rolls in the next turn."),
    weapon("Multihead Rocket Launcher", "3 t", 364, "20001026112048", "A rocket that splits into six homing missiles near its target: heat 3, 2 damage a missile, minimum range 4, range 8/12/16, 2 slots, 6 shots. It follows the Streak rules, and anti-missile systems work against the six."),
    weapon("MicroMissile LRM-5", "1.5 t", 568, "20001026114349", `${MICRO} Heat 3, 1 slot, 36 shots.`),
    weapon("MicroMissile LRM-10", "3.5 t", 569, "20001026132152", `${MICRO} Heat 6, 1 slot, 18 shots.`),
    weapon("MicroMissile LRM-15", "5.5 t", 570, "20001026130459", `${MICRO} Heat 7, 2 slots, 12 shots.`),
    weapon("MicroMissile LRM-20", "7.5 t", 571, "20001026140817", `${MICRO} Heat 9, 4 slots, 9 shots.`),
    weapon("Firebolt Missile Launcher", "7 t", 572, "20001026142812", "A launcher for one missile, cut down from the Thunderbolt 10: heat 4, damage 8, minimum range 3, range 5/11/16, 2 slots, 8 shots. It does half damage inside its minimum range and can fire indirectly. Inner Sphere only."),
    weapon("Sniper Rifle", "7 t", 611, "20001120075800", "An armor-piercing gun: heat 5, damage 3, minimum range 2, range 7/14/22, 2 slots, 12 shots. A shell that goes through the armor does 1D6-1 (at least 1) to the structure behind it. Inner Sphere only."),
    weapon("45mm Chain Gun", "1.5 t", 612, "20001026155123", "The machine gun's larger cousin: heat 3, damage 3, range 2/4/5, 1 slot, 120 shots. It fires 1D6 rounds a turn. Inner Sphere only."),
    weapon("Fire Blossom (Small)", "15 t", 613, "20001008174746", `${BLOSSOM} (the 10 column). 10 damage a grenade, against fighters of up to 50 tons. Inner Sphere only.`),
    weapon("Fire Blossom (Large)", "30 t", 614, "20001008165828", `${BLOSSOM} (the 20 column). 20 damage a grenade, against fighters of 55 tons or more. Inner Sphere only.`),
    {
      id: "lionel-classes-of-aerospace-fighters",
      title: "Classes of aerospace fighters",
      kinds: ["Rules", "Aerospace"],
      postedWhen: "",
      summary: "LoneWolf's own view of what each kind of aerospace craft is for (fighter, attack, bomber, reconnaissance and others), with the thrust, armor and fuel each one needs.",
      contributors: [],
      posts: 0,
      originalUrl: `${GEOCITIES}aeroclass1.txt`,
      waybackUrl: copy("20090805055600", `${GEOCITIES}aeroclass1.txt`),
      archiveFile: `${GEOCITIES_FILES}sub064_aeroclass1.txt`,
      section: "Rules and setting (GeoCities)",
    },
    {
      id: "lionel-the-planet-inside",
      title: "The planet Inside",
      kinds: ["Lore"],
      postedWhen: "",
      summary: "The home of Lionel Industries: the first planet of the Perith system, a farming world in the Chaos March, with its climate, people and history. The company began there in 3029 and now rules the whole system.",
      contributors: [],
      posts: 0,
      originalUrl: `${GEOCITIES}Inside.html`,
      waybackUrl: copy("20090805055559", `${GEOCITIES}Inside.html`),
      archiveFile: `${GEOCITIES_FILES}sub060_Inside.html`,
      section: "Rules and setting (GeoCities)",
    },
  ],
};
