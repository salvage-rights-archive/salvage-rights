// Archaeology-TRO: fan-made equipment and armor names recovered from dead BattleTech fan sites.
// The rows are catalog rows so they can be mounted in the builders. Most are Fan-made (custom);
// the Ultra PPC, a 50-damage range-75 area weapon built as a practical joke, is Unlimited.
// The site cards keep the provenance: who posted the material, when, the original and archive URLs,
// what was gathered and left out, and the rights position of each site.
import type { EquipmentGroup } from "../rules/catalog";
import { SAMPSON_DESIGNS, SAMPSON_HISTORY, SAMPSON_PAGES, SAMPSON_PHILOSOPHY } from "./archaeology-sampson";
import type { SampsonDesign, SampsonPage } from "./archaeology-sampson";

export const ARCHAEOLOGY_SAMPSON_BOOK = { book: "Archaeology-TRO: Sampson Mechanized Industries", page: 1 };
export const ARCHAEOLOGY_SAMPSON_CREDIT =
  "Nic and Chris, Sampson Mechanized Industries (Nic's BattleTech Page). Archived dead-site fan work, shared by its authors with their readers; reproduced with credit.";
export const ARCHAEOLOGY_ULTRA_PPC_CREDIT =
  "Nic and Chris, with the Ultra PPC credited to Greg Loken (Sampson Mechanized Industries, Nic's BattleTech Page). Archived dead-site fan work, shared by its authors with their readers; reproduced with credit.";

export interface ArchaeologyArmorMapping {
  readonly sourceName: string;
  readonly catalogName: string;
  readonly catalogId: string;
  readonly techBase: string;
  readonly note: string;
}

export interface ArchaeologySite {
  readonly id: string;
  readonly title: string;
  readonly meta: string;
  readonly postedBy: string;
  readonly postedWhen: string;
  readonly archivedWhen: string;
  readonly checkedOn: string;
  readonly originalUrl: string;
  readonly archiveUrl: string;
  readonly gathered: string;
  readonly excluded?: string;
  readonly rights: string;
  readonly itemIds: readonly string[];
  readonly armor?: readonly ArchaeologyArmorMapping[];
  /** Every page of the site we recovered, each with its original address and archive copy. */
  readonly pages?: readonly SampsonPage[];
  /** The site's own story, as printed, under headings. */
  readonly story?: readonly { readonly heading: string; readonly paragraphs: readonly string[]; readonly credit: string }[];
  /** The designs the site presents, with their own text. */
  readonly designs?: readonly SampsonDesign[];
}

const SAMPSON_STORY_CREDIT = "By Nic and Chris, from the history page of Sampson Mechanized Industries (samphist.html), as printed.";

/** The owner's ruling (2026-12-17) on Sampson's pages, and the wording it rests on. */
export const ARCHAEOLOGY_SAMPSON_SHARING =
  "Shared by its authors: the main page offers the designs to its readers (\"We have everything from low-tech vehicles for the warrior on a budget to highly advanced assault battlemechs for those with C-Bills to spare. We only ask that you use these weapons wisely.\"), invites readers to send in designs for the catalogue, and asks only to be told of problems: \"Legal note: this is an unofficial page. If anyone has a problem with our use of anything in this page, E-Mail us and we will fix it.\" The owner rules that sharing is clearly intended. We reproduce the authors' text with credit and link the original and the archive copy of every page; the game rules for their equipment and units are restated in our words. The reader-submitted designs (the Gunslinger and the four Net Mechs pages) were sent to the site for display and are credited to the names the pages print. Unofficial; the page carries FASA's BattleTech trademark notice.";

const SAMPSON_ITEMS = [
  "mini-grenade-is",
  "mech-grenade-is",
  "demolition-charge-is",
  "small-emp-cannon-is",
  "medium-emp-cannon-is",
  "large-emp-cannon-is",
  "ground-effect-jump-jets-is",
  "ammo-screamer-narc-pods-is",
  "medium-flamer-is",
  "block-clearer-ultra-heavy-flamer-is",
  "ultra-ppc-is",
  "mech-buster-light-is",
  "mech-buster-heavy-is",
  "ammo-mech-buster-light-is",
  "ammo-mech-buster-heavy-is",
  "basic-spider-drone-is",
  "advanced-spider-drone-is",
  "spider-drone-bomb-module-is",
  "spider-drone-sensor-module-is",
  "spider-drone-courier-module-is",
  "stealth-cloak-is",
] as const;

export const ARCHAEOLOGY_SITES: readonly ArchaeologySite[] = [
  {
    id: "sampson",
    title: "Sampson Mechanized Industries (Nic's BattleTech Page)",
    meta: "36 pages · 31 designs built as 38 units, in every edition from 1998 on · 21 catalog rows · archived from Dec 1998",
    postedBy:
      "Nic and Chris, Nic's BattleTech Page (Sampson Mechanized Industries); the Ultra PPC is credited to Greg Loken, the Gunslinger to its designer David Matthew Gottlieb, and the Net Mechs designs to Nathan Galeotti, John Almond and an unnamed reader.",
    postedWhen:
      "Two pages print a date: the Halifax Exploratory Cruiser \"Last Updated: Monday, September 16, 1996\" and the history page \"Last Updated: February 7, 1997\". The others print none. The Wayback Machine first captured the site on 1 December 1998 and last in December 2002; each page's text is the same in all its captures.",
    archivedWhen: "1 December 1998 to December 2002 (each page's first capture is listed with it)",
    checkedOn: "17 December 2026",
    originalUrl: "http://infoweb.magi.com/~chopla/nicholas/NIC2.html",
    archiveUrl: "https://web.archive.org/web/19981203043232/http://infoweb.magi.com/~chopla/nicholas/NIC2.html",
    gathered:
      "The whole site as the Wayback Machine kept it: 36 pages (main page, history and design philosophies, both catalogues, the R+D equipment page, 23 design pages and 4 Net Mechs pages), listed below with their original and archive links. All 28 catalogue links are recovered, the Black Widow BLWD-03 and the Conqueror DropShip included (the catalogue links conquer.htm; the page is at conquer.html). 31 designs: 16 'Mechs, 2 vehicles, 1 DropShip, 1 WarShip, 3 aerospace fighters, the Gunslinger and 7 reader designs; their own text is on this page. New Equipment page: 9 sections / 19 named terms. 18 retained terms are cataloged here: 'Mech Grenades (Mini-Grenade, Grenade, Demolition Charge), EMP Cannons (Small, Medium, Large), Ground-Effect Jump Jets, Screamer NARC Pods, Heavy Flamers (Medium Flamer and \"Block Clearer\" Ultra-Heavy Flamer), Ultra PPC, Mech Buster Assault Cannon (Light and Heavy models), Spider Drones (Basic and Advanced drones, Bomb/Sensor/Courier modules) and Stealth Cloak. The two Mech Buster models are separate rows; their two ammunition bins and the Screamer pod bin are catalog rows too.",
    excluded:
      "Heavy Flamer is left out: it is an exact existing Mordel match (Equipment id 156 \"Heavy Flamer\"). Only the retained terms are cataloged here. Left out of the site: the MIDI jukebox (film and TV tunes that are not Sampson's), the authors' e-mail addresses, and the personal pages on the same host (a home page, an HTML tutorial, family photos), none of which carry BattleTech material.",
    rights: `${ARCHAEOLOGY_SAMPSON_SHARING} The original site is dead (DNS fails).`,
    itemIds: SAMPSON_ITEMS,
    pages: SAMPSON_PAGES,
    story: [
      { heading: "The History of Sampson", paragraphs: SAMPSON_HISTORY, credit: SAMPSON_STORY_CREDIT },
      { heading: "Sampson Design Philosophies", paragraphs: SAMPSON_PHILOSOPHY, credit: SAMPSON_STORY_CREDIT },
    ],
    designs: SAMPSON_DESIGNS,
  },
  {
    id: "pryderock",
    title: "Pryde Rock Industries / The Human Sphere",
    meta: "2 retained terms · armor-name mappings · page since 12 Nov 2002",
    postedBy: "Pryde Rock Industries (P.R.I.), The Human Sphere.",
    postedWhen:
      "The page footer reads \"Since Tuesday, November 12, 2002\"; the Wayback Machine captured the page on 15 October 2008.",
    archivedWhen: "15 October 2008",
    checkedOn: "15 December 2026",
    originalUrl: "http://www.pryderockindustries.com/humansphere/ddb/technology.php",
    archiveUrl: "https://web.archive.org/web/20081015123300/http://www.pryderockindustries.com/humansphere/ddb/technology.php",
    gathered:
      "Human Sphere Technology page: five technology levels and the faction technology lists. 47 named entries were checked: 43 are already existing canon technology, 2 are not single items (Tactical Handbook weapons, Max Tech weapons), and 2 are retained as new names: Blazer Armor and Glazed Armor. Both are faction-list names only; the page prints no separate stats for them.",
    excluded:
      "The other 45 named entries are existing canon technology or generic references, so they are not new catalog rows.",
    rights:
      "Not granted. Page footer: Copyright 2003 P.R.I., all rights reserved; reproduction without written permission prohibited. The original site is dead (HTTP 404). Archived content is recorded for provenance; names and text remain P.R.I.'s. The two names are mapped to the canon armor types already in the catalog.",
    itemIds: [],
    armor: [
      {
        sourceName: "Blazer Armor",
        catalogName: "Reactive Armor",
        catalogId: "reactive",
        techBase: "Inner Sphere",
        note: "Listed for the Tikonov Free Republic, Draconis Combine, Azami Caliphate, Capellan Confederation and Magistracy of Canopus. No statistics are printed on the Human Sphere page; treated as the Human Sphere name for the catalog's Reactive Armor (Experimental).",
      },
      {
        sourceName: "Glazed Armor",
        catalogName: "Laser-Reflective Armor",
        catalogId: "laser-reflective",
        techBase: "Inner Sphere",
        note: "Listed for the Draconis Combine, Federated Suns, Robinson Republic, St. Ives Compact, Lyran Commonwealth, Tamar Pact and Clan Jade Falcon. No statistics are printed on the Human Sphere page; treated as the Human Sphere name for the catalog's Laser-Reflective Armor (Experimental), also called Reflec Armor.",
      },
    ],
  },
];

const SAMPSON_DEFAULTS = {
  techBase: "inner-sphere" as const,
  credit: ARCHAEOLOGY_SAMPSON_CREDIT,
  checked: "text" as const,
  yearsInferred: true,
  availability: [{ from: 3025 }],
  cite: ARCHAEOLOGY_SAMPSON_BOOK,
};

const GRENADE_NOTE =
  "Thrown 'Mech grenade. One ton carries 5 Mini-Grenades (10/5 damage at 0/1/2 hexes), 3 Grenades (20/10) or 1 Demolition Charge (40/20/10); each throw uses one. Needs one arm with a working hand actuator; the throwing arm may not fire other weapons or make a physical attack that turn. On a miss the grenade scatters 1 hex on 1-4 or 2 hexes on 5-6; a to-hit roll of 2 drops it at the throwing 'Mech's feet. It targets a hex but gets no -4 bonus for a stationary target. Impact fuse is a standard attack; timer and proximity fuses are options. A critical hit sets the grenades off as an ammunition explosion, and CASE does not protect against the overflow. The source prints no critical slots for grenades; one slot is assumed.";

const EMP_NOTE = (targetHeat: number, turns: number, firingHeat: number, tons: number, slots: number) =>
  `Direct-fire energy weapon. On a hit the target immediately gains ${String(targetHeat)} heat and takes +3 to all to-hit rolls for ${String(turns)} ${turns === 1 ? "turn" : "turns"} (neither the penalty nor the time is cumulative); the firing unit takes ${String(firingHeat)} heat. On a natural 2 to-hit roll the firing 'Mech takes the heat and firing penalty as if hit by its own weapon. The archived table prints ${String(tons)} t and ${String(slots)} critical ${slots === 1 ? "slot" : "slots"}.`;

const MECH_BUSTER_NOTE = (minimum: number, shots: number) =>
  `Vehicle only: wheeled or tracked vehicles over 40 t; may not be mounted on 'Mechs. The source omits critical slots because of that restriction; one vehicle slot is assumed here. The gun's firing struts cost 1 MP to deploy or retract; when deployed the gun fires normally and the vehicle may not move; without deployed struts the gun is +3 to fire and the vehicle takes +3 on its Piloting check. Minimum range ${String(minimum)}; ${String(shots)} shots per ton.`;

export const ARCHAEOLOGY_EQUIPMENT: EquipmentGroup[] = [
  {
    defaults: {
      ...SAMPSON_DEFAULTS,
      kind: "weapon",
      rulesLevel: "fan-made",
      units: ["mech", "industrialmech"],
      type: "DB",
      heat: 0,
    },
    items: [
      {
        id: "mini-grenade-is",
        name: "Mini-Grenade",
        aliases: ["Mini Grenade"],
        tons: 1,
        slots: 1,
        damage: "10/5",
        range: [0, 2, 4, 6],
        printedNote: GRENADE_NOTE,
      },
      {
        id: "mech-grenade-is",
        name: "Mech Grenade",
        aliases: ["'Mech Grenade", "Mech Grenades"],
        tons: 1,
        slots: 1,
        damage: "20/10",
        range: [0, 2, 4, 6],
        printedNote: `Source name: Grenade (in the 'Mech Grenades section). ${GRENADE_NOTE}`,
      },
      {
        id: "demolition-charge-is",
        name: "Demolition Charge",
        aliases: ["'Mech Demolition Charge"],
        tons: 1,
        slots: 1,
        damage: "40/20/10",
        range: [0, 1, 2, 3],
        printedNote: GRENADE_NOTE,
      },
    ],
  },
  {
    defaults: {
      ...SAMPSON_DEFAULTS,
      kind: "weapon",
      rulesLevel: "fan-made",
      units: ["mech", "industrialmech", "vehicle"],
      type: "DE",
      directFire: true,
    },
    items: [
      {
        id: "small-emp-cannon-is",
        name: "Small EMP Cannon",
        aliases: ["Small EMP"],
        tons: 2,
        slots: 1,
        heat: 4,
        damage: "Heat 5",
        range: [0, 3, 6, 9],
        printedNote: EMP_NOTE(5, 1, 4, 2, 1),
      },
      {
        id: "medium-emp-cannon-is",
        name: "Medium EMP Cannon",
        aliases: ["Medium EMP"],
        tons: 6,
        slots: 3,
        heat: 6,
        damage: "Heat 8",
        range: [0, 5, 10, 15],
        printedNote: EMP_NOTE(8, 1, 6, 6, 3),
      },
      {
        id: "large-emp-cannon-is",
        name: "Large EMP Cannon",
        aliases: ["Large EMP"],
        tons: 8,
        slots: 5,
        heat: 8,
        damage: "Heat 12",
        range: [0, 7, 14, 21],
        printedNote: EMP_NOTE(12, 2, 8, 8, 5),
      },
    ],
  },
  {
    defaults: {
      ...SAMPSON_DEFAULTS,
      kind: "other",
      rulesLevel: "fan-made",
      units: ["mech", "industrialmech"],
      slots: 0,
    },
    items: [
      {
        id: "ground-effect-jump-jets-is",
        name: "Ground-Effect Jump Jets",
        aliases: ["GEJJ", "Ground Effect Jump Jets"],
        tons: 0,
        printedNote:
          "Fan-made modification of standard jump jets, not a separate mount: the 'Mech needs at least one jump jet in each leg and at least one in a torso, and may weigh no more than 75 t. It slides on the ground effect at triple its normal jump MP, is treated as a hovercraft for terrain restrictions and MP costs, pays for turns and elevation changes as usual, and may climb only one elevation level at a time. It gains 1 heat per MP used and is treated as having jumped the number of hexes moved for targeting. Modified jump jets cost double in C-bills and CV.",
      },
    ],
  },
  {
    defaults: {
      ...SAMPSON_DEFAULTS,
      kind: "ammunition",
      rulesLevel: "fan-made",
      units: ["mech", "industrialmech", "vehicle"],
      tons: 1,
      slots: 1,
    },
    items: [
      {
        id: "ammo-screamer-narc-pods-is",
        name: "Screamer NARC Pods",
        aliases: ["Screamer NARC Pod", "Screamer Pods"],
        shotsPerTon: 6,
        printedNote:
          "Alternative NARC pod, used in place of standard NARC ammunition (6 pods per ton). Acts as a normal NARC pod for NARC-sensitive missiles. The beacon answers only a coded pulse from a friendly unit, lasts up to two months, transmits precise GPS location and always counts as a TAG lock for Arrow IV homing missiles. It costs triple the standard NARC pod price in CV and C-bills. Fragile: when the hit location is hit again, roll 2d6 secretly; the beacon is destroyed on 11+. Casual inspection notices it only after 3d6 days of active use; repair or maintenance finds it automatically.",
      },
    ],
  },
  {
    defaults: {
      ...SAMPSON_DEFAULTS,
      kind: "weapon",
      rulesLevel: "fan-made",
      units: ["mech", "industrialmech", "vehicle"],
      type: "AI, DE, H",
      directFire: true,
    },
    items: [
      {
        id: "medium-flamer-is",
        name: "Medium Flamer",
        aliases: ["Medium Heavy Flamer"],
        tons: 3,
        slots: 2,
        heat: 7,
        damage: "6",
        range: [0, 2, 4, 6],
        printedNote:
          "Used as a standard flamer. The target takes 6 damage and 4 heat; the flamer may set a flammable target hex on fire (test as a standard small flamer). Does 1.5 times damage to unarmored infantry.",
      },
      {
        id: "block-clearer-ultra-heavy-flamer-is",
        name: "\"Block Clearer\" Ultra-Heavy Flamer",
        aliases: ["Block Clearer", "Ultra-Heavy Flamer", "Ultra Heavy Flamer"],
        tons: 11,
        slots: 6,
        heat: 24,
        damage: "20/5",
        range: [0, 3, 6, 9],
        type: "AI, DE, H, AE",
        printedNote:
          "Used as a standard flamer. The target takes 20 damage and 13 heat; all other units in the 1-hex area take 5 points of artillery damage and 6 heat. The target and the area-effect hexes may be set on fire (test as a standard small flamer). Does 1.5 times damage to unarmored infantry.",
      },
    ],
  },
  {
    defaults: {
      ...SAMPSON_DEFAULTS,
      kind: "weapon",
      rulesLevel: "unlimited",
      credit: ARCHAEOLOGY_ULTRA_PPC_CREDIT,
      units: ["mech", "industrialmech", "vehicle"],
      type: "DE",
      directFire: true,
    },
    items: [
      {
        id: "ultra-ppc-is",
        name: "Ultra PPC",
        aliases: ["Ultra-PPC"],
        tons: 12,
        slots: 12,
        heat: 25,
        damage: "50/20",
        range: [0, 10, 30, 75],
        printedNote:
          "Built by Sampson engineers as a practical joke on a commander who complained about Sampson PPC damage; credited to Nic's friend Greg Loken. It does 50 damage to the target and 20 damage in a 1-hex radius about it, with 25 heat, ranges 10/30/75 and a 3-turn recharge between shots. Only The Wildcards Assault Unit uses it. Rated Unlimited: a 50-damage, range-75 area weapon built as a joke, far beyond fan-made order of battle gear.",
      },
    ],
  },
  {
    defaults: {
      ...SAMPSON_DEFAULTS,
      kind: "weapon",
      rulesLevel: "fan-made",
      units: ["vehicle"],
      type: "DB",
      directFire: true,
      slots: 1,
    },
    items: [
      {
        id: "mech-buster-light-is",
        name: "Light Mech Buster Assault Cannon",
        aliases: ["Light Mech Buster", "Mech Buster Assault Cannon (Light)"],
        tons: 9,
        heat: 8,
        damage: "15",
        range: [1, 2, 6, 18],
        printedNote: MECH_BUSTER_NOTE(1, 5),
      },
      {
        id: "mech-buster-heavy-is",
        name: "Heavy Mech Buster Assault Cannon",
        aliases: ["Heavy Mech Buster", "Mech Buster Assault Cannon (Heavy)"],
        tons: 15,
        heat: 15,
        damage: "30",
        range: [2, 3, 8, 22],
        printedNote: MECH_BUSTER_NOTE(2, 3),
      },
    ],
  },
  {
    defaults: {
      ...SAMPSON_DEFAULTS,
      kind: "ammunition",
      rulesLevel: "fan-made",
      units: ["vehicle"],
      tons: 1,
      slots: 1,
    },
    items: [
      {
        id: "ammo-mech-buster-light-is",
        name: "Light Mech Buster Ammo",
        aliases: ["Light Mech Buster Assault Cannon Ammo"],
        shotsPerTon: 5,
        printedNote: "5 shots per ton for the Light Mech Buster Assault Cannon.",
      },
      {
        id: "ammo-mech-buster-heavy-is",
        name: "Heavy Mech Buster Ammo",
        aliases: ["Heavy Mech Buster Assault Cannon Ammo"],
        shotsPerTon: 3,
        printedNote: "3 shots per ton for the Heavy Mech Buster Assault Cannon.",
      },
    ],
  },
  {
    defaults: {
      ...SAMPSON_DEFAULTS,
      kind: "other",
      rulesLevel: "fan-made",
      units: ["mech", "industrialmech", "vehicle"],
    },
    items: [
      {
        id: "basic-spider-drone-is",
        name: "Basic Spider Drone",
        aliases: ["Basic Drone", "Spider Drone (Basic)"],
        tons: 2,
        slots: 1,
        damage: "8",
        printedNote:
          "2 t, 1 slot; MP 2, 8 damage; cost 50 CV. Small, camouflaged and stealthed: may hide like unarmored infantry and use the optional move-while-hidden rule; spotted at half infantry range in double-blind games; always +3 to be hit. May carry a Bomb, Sensor or Courier module. Cannot enter water, heavy woods, rough, rubble or building hexes. Must be programmed: any friendly unit with line of sight to it may send a new order (go to hex X, follow a unit, wait, or explode after X turns for a bomb) in place of firing; orders are written down and it stays put when done.",
      },
      {
        id: "advanced-spider-drone-is",
        name: "Advanced Spider Drone",
        aliases: ["Advanced Drone", "Spider Drone (Advanced)"],
        tons: 2,
        slots: 1,
        damage: "16",
        printedNote:
          "2 t, 1 slot; MP 5, 16 damage; cost 400 CV. Uses the same stealth and basing rules as the Basic Spider Drone (+3 to be hit, may hide like unarmored infantry, spotted at half infantry range, cannot enter water) but may pass through any other terrain and is moved as a regular unit. With a sensor package it may act as a C3 slave or TAG spotter.",
      },
      {
        id: "spider-drone-bomb-module-is",
        name: "Spider Drone Bomb Module",
        aliases: ["Spider Drone Bomb", "Spider Bomb Drone"],
        tons: 0,
        slots: 0,
        damage: "60/40/20",
        printedNote:
          "Drone module; cost 50 CV; adds no mass or slots. The bomb drone moves as infantry and may climb one elevation level at a time. On entering a unit's hex it detonates: 60 artillery damage to that unit, 40 artillery damage to any other units in the hex, and 20 artillery damage to units in surrounding hexes. If destroyed by weapons fire it detonates on a roll of 6+.",
      },
      {
        id: "spider-drone-sensor-module-is",
        name: "Spider Drone Sensor Module",
        aliases: ["Spider Drone Sensor"],
        tons: 0,
        slots: 0,
        printedNote:
          "Drone module; cost 70 CV; adds no mass or slots. Roving sensor and camera: the drone acts as a spotter in double-blind games, treated as having vehicle sensors. An Advanced Spider Drone with a sensor package may also act as a C3 slave or TAG spotter.",
      },
      {
        id: "spider-drone-courier-module-is",
        name: "Spider Drone Courier Module",
        aliases: ["Spider Drone Courier"],
        tons: 0,
        slots: 0,
        printedNote: "Drone module; cost 20 CV; adds no mass or slots. Carries about one cubic metre of cargo, messages or small supplies.",
      },
    ],
  },
  {
    defaults: {
      ...SAMPSON_DEFAULTS,
      kind: "other",
      rulesLevel: "fan-made",
      units: ["aero"],
      tons: 1.5,
      slots: 2,
    },
    items: [
      {
        id: "stealth-cloak-is",
        name: "Stealth Cloak",
        aliases: ["Stealth Cloaking System"],
        printedNote:
          "Aerospace fighter only; 1.5 t, 2 critical slots, CV 320; installing it doubles the fighter's cost. While cloaked, no weapons fire may be directed at the craft on the space map and fire at the craft on the low-altitude map is at +4. The cloaked craft cannot fire and may use at most 2 thrust points per turn; the cloak does not work if the fighter's heat is over 10. Engaging the cloak takes a full turn, during which the craft obeys the movement limits and gets no benefit but may fire; decloaking is instantaneous. Even while uncloaked it acts as an Angel ECM suite. It includes a heat-expansion fuel system: the fighter may make insystem transit at up to 1 g and burns 1 ton of fuel per burn-day; above 1 g it must switch to the raw fusion drive. Not useful on ground units.",
      },
    ],
  },
];
