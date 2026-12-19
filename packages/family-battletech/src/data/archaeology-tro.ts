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
  /** What we changed in the site's copied text (the story, the TRO headers, the design descriptions), shown above the story. */
  readonly editingNote?: string;
  /** The site's own story, as printed, under headings. */
  readonly story?: readonly { readonly heading: string; readonly paragraphs: readonly string[]; readonly credit: string }[];
  /** The designs the site presents, with their own text. */
  readonly designs?: readonly SampsonDesign[];
}

const SAMPSON_STORY_CREDIT = "By Nic and Chris, from the history page of Sampson Mechanized Industries (samphist.html), as printed, with its spelling corrected (see the editing note).";

/** The spelling we corrected in the copied text, and nothing else (2026-12-19). Names, game terms and British spellings stay as printed. */
const SAMPSON_EDITING_NOTE =
  "We corrected spelling errors in the site's text, and changed nothing else in it: " +
  "acheivement to achievement, aggrivates to aggravates, amd to and, auxilary to auxiliary, circutry to circuitry, condusive to conducive, conections to connections, " +
  "feasable to feasible, lighjt to light, manueverability to maneuverability, manuevers to maneuvers, manufacure to manufacture, millenia to millennia, missle to missile, " +
  "mouned to mounted, neccessary to necessary, origional to original, outmanuever to outmaneuver, particulairly to particularly, peice(s) to piece(s), regulairly to regularly, " +
  "replasing to replacing, slitly to slightly, Smapson and Samson to Sampson, snached to snatched, streched to stretched, strenth to strength, sucessful to successful, " +
  "sucession to succession, unwieldly to unwieldy; the canon names Drillisons to Drillsons and Berzerker to Berserker; it's to its where it means 'of it' (four times); " +
  "and a stray letter t after a history paragraph is gone. The site's own names (the Brigadeirs, Corean-II Delux, Hellripper, Stoneheart) and British spellings (centre, honour, metres) are kept as printed. " +
  "The six reader designs whose pages print no description carry text of our own, and each says so. " +
  "Where a design as printed breaks the construction rules (too much armor for its tons, more parts than its slots hold, too many weapons in a bay), " +
  "we corrected it under the current rules and the edition each design is built in. Each correction is marked \"Corrected (ours)\" in the unit's notes, with the page's own figure.";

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
  "sampson-heavy-flamer-is",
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
    meta: "36 pages · 31 designs built as 38 units, in every edition from 1998 on · 22 catalog rows · archived from Dec 1998",
    postedBy:
      "Nic and Chris, Nic's BattleTech Page (Sampson Mechanized Industries); the Ultra PPC is credited to Greg Loken, the Gunslinger to its designer David Matthew Gottlieb, and the Net Mechs designs to Nathan Galeotti, John Almond and an unnamed reader.",
    postedWhen:
      "Two pages print a date: the Halifax Exploratory Cruiser \"Last Updated: Monday, September 16, 1996\" and the history page \"Last Updated: February 7, 1997\". The others print none. The Wayback Machine first captured the site on 1 December 1998 and last in December 2002; each page's text is the same in all its captures.",
    archivedWhen: "1 December 1998 to December 2002 (each page's first capture is listed with it)",
    checkedOn: "17 December 2026",
    originalUrl: "http://infoweb.magi.com/~chopla/nicholas/NIC2.html",
    archiveUrl: "https://web.archive.org/web/19981203043232/http://infoweb.magi.com/~chopla/nicholas/NIC2.html",
    gathered:
      "The whole site as the Wayback Machine kept it: 36 pages (main page, history and design philosophies, both catalogues, the R+D equipment page, 23 design pages and 4 Net Mechs pages), listed below with their original and archive links. All 28 catalogue links are recovered, the Black Widow BLWD-03 and the Conqueror DropShip included (the catalogue links conquer.htm; the page is at conquer.html). 31 designs: 16 'Mechs, 2 vehicles, 1 DropShip, 1 WarShip, 3 aerospace fighters, the Gunslinger and 7 reader designs; their own text is on this page. New Equipment page: 9 sections / 19 named terms, all 19 cataloged here: 'Mech Grenades (Mini-Grenade, Grenade, Demolition Charge), EMP Cannons (Small, Medium, Large), Ground-Effect Jump Jets, Screamer NARC Pods, Heavy Flamers (Medium Flamer, Sampson's Heavy Flamer and \"Block Clearer\" Ultra-Heavy Flamer), Ultra PPC, Mech Buster Assault Cannon (Light and Heavy models), Spider Drones (Basic and Advanced drones, Bomb/Sensor/Courier modules) and Stealth Cloak. The two Mech Buster models are separate rows; their two ammunition bins and the Screamer pod bin are catalog rows too.",
    excluded:
      "Left out of the site: the MIDI jukebox (film and TV tunes that are not Sampson's), the authors' e-mail addresses, and the personal pages on the same host (a home page, an HTML tutorial, family photos), none of which carry BattleTech material.",
    rights: `${ARCHAEOLOGY_SAMPSON_SHARING} The original site is dead (DNS fails).`,
    itemIds: SAMPSON_ITEMS,
    pages: SAMPSON_PAGES,
    editingNote: SAMPSON_EDITING_NOTE,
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

// Years (ours, marked `yearsInferred`). The site prints none for its equipment. Its history has the colonists reach the Warhammer
// system in May 3054, the system only "four years" settled (so the site's present is 3058), and by 3058 the 'Mech, aerospace and
// DropShip plants running full time. The designs print 3058 (the Arrow II 3059). So every item is in production by 3058, after a
// prototype year read from its own text:
// - Grenades: the idea came from a Black Sunshine (a Sampson 'Mech) throwing an ammunition truck at pirates, so after the 'Mech
//   plants start; simple to make. Prototype 3057, production 3058.
// - EMP cannons, ground-effect jump jets: no history; R+D work of the colony's first years. Prototype 3056, production 3058.
// - Medium, Sampson Heavy and Block Clearer flamers, Screamer NARC pods: asked for by Sampson High Command for its own forces
//   (urban fighting, beacons for Arrow IV). Prototype 3057, production 3058.
// - Mech Buster cannons and their rounds: "field tests" knocked over the 'Mech that fired them before the vehicle mount and recoil
//   spades fixed it, a longer programme. Prototype 3056, production 3058.
// - Ultra PPC: a one-off built as a joke and "only in use with The Wildcards Assault Unit"; the Gunslinger (3058) carries it.
//   Prototype only, 3058, with no production year (the catalog's convention for a "P" date: the first year, nothing later).
// - Spider drones and their modules: "a new development". Prototype only, 3058.
// - Stealth Cloak: "developed for the Arrow II" (introduced 3059) and in "a limited production run of fifty". Prototype 3058,
//   production 3059.
const SAMPSON_DEFAULTS = {
  techBase: "inner-sphere" as const,
  credit: ARCHAEOLOGY_SAMPSON_CREDIT,
  checked: "text" as const,
  yearsInferred: true,
  availability: [{ from: 3058 }],
  cite: ARCHAEOLOGY_SAMPSON_BOOK,
};

const GRENADE_RULES =
  "One ton holds 5 Mini-Grenades, 3 Grenades or 1 Demolition Charge, and each throw uses one. Damage is by distance from the hex where it lands (that hex, one hex away, two hexes away). " +
  "Thrown as a normal weapon attack, always at a hex, but without the -4 to-hit for an immobile target. It needs one fully working arm with its hand actuator, and cannot be thrown once both arms have actuator damage; " +
  "the weapons in the throwing arm cannot fire that turn, and that arm cannot make a physical attack. A miss scatters 1 hex on 1-4 or 2 hexes on 5-6 (1D6); a to-hit roll of 2 drops it in the thrower's own hex. " +
  "Fuses: impact, a standard attack; timer, the thrower secretly records the landing hex and it goes off just after the Movement Phase of the chosen turn, and a unit in the hex then may neither fire nor make a physical attack that turn; " +
  "proximity, set for a tonnage when thrown, like a vibrabomb: each hex a 'Mech of that tonnage or more moves close to it, its owner rolls 1D6 and it goes off on 4-6 (\"close\" is not defined; the page's example rolls from three hexes away). " +
  "Carried inside the 'Mech: a critical hit on the grenades sets them off as if they had landed in the 'Mech's own hex. " +
  "Carried outside, on a front torso or leg location (record which): the first ton is free, more counts as cargo for encumbrance; every hit on that location, armor breached or not, rolls for a critical hit, a critical sets them off as an ammunition explosion, and CASE does not protect against it. " +
  "The page prints no critical slots: one slot a ton is ours.";
const GRENADE_NOTE = (damage: string): string => `Thrown 'Mech grenade: ${damage}. ${GRENADE_RULES}`;

const EMP_NOTE = (targetHeat: number, turns: number, firingHeat: number, tons: number, slots: number) =>
  `Direct-fire energy weapon; it does no damage. On a hit the target at once gains ${String(targetHeat)} heat, and its targeting is scrambled: +3 to all its to-hit rolls for the ${turns === 1 ? "next turn" : `next ${String(turns)} turns`}. ` +
  "Hits add their heat, but the +3 never adds up and does not lengthen: a unit hit by several EMP cannons takes all their heat and a single +3 for the longest of their times. " +
  `The firing unit takes ${String(firingHeat)} heat a shot. On a to-hit roll of 2 the shielding fails and the beam discharges into the firer: it takes the heat and the +3 as if hit by its own weapon, on top of its firing heat. ` +
  `The archived table prints ${String(tons)} t and ${String(slots)} critical ${slots === 1 ? "slot" : "slots"}. ` +
  "The page writes its rules for 'Mechs. Against a unit that keeps no heat scale (a vehicle, infantry) the heat does nothing and only the +3 applies, and a vehicle that fires it handles the firing heat as it does for its other energy weapons (our reading).";

const MECH_BUSTER_NOTE = (minimum: number, shots: number) =>
  `Vehicle only: wheeled or tracked vehicles over 40 t; may not be mounted on 'Mechs. The source omits critical slots because of that restriction; one vehicle slot is assumed here. The gun's firing struts cost 1 MP to deploy or retract; when deployed the gun fires normally and the vehicle may not move; without deployed struts the gun is +3 to fire and the vehicle takes +3 on its Piloting check. Minimum range ${String(minimum)}; ${String(shots)} shots per ton.`;

export const ARCHAEOLOGY_EQUIPMENT: EquipmentGroup[] = [
  {
    defaults: {
      ...SAMPSON_DEFAULTS,
      kind: "weapon",
      rulesLevel: "fan-made",
      units: ["mech", "industrialmech"],
      type: "DB, AE",
      heat: 0,
    },
    items: [
      {
        id: "mini-grenade-is",
        availability: [{ from: 3058 }],
        prototypeYear: 3057,
        name: "Mini-Grenade",
        aliases: ["Mini Grenade"],
        tons: 1,
        slots: 1,
        damage: "10/5",
        range: [0, 2, 4, 6],
        printedNote: GRENADE_NOTE("10 damage in the hex where it lands, 5 one hex away"),
      },
      {
        id: "mech-grenade-is",
        availability: [{ from: 3058 }],
        prototypeYear: 3057,
        name: "Mech Grenade",
        aliases: ["'Mech Grenade", "Mech Grenades"],
        tons: 1,
        slots: 1,
        damage: "20/10",
        range: [0, 2, 4, 6],
        printedNote: `Source name: Grenade (in the 'Mech Grenades section). ${GRENADE_NOTE("20 damage in the hex where it lands, 10 one hex away")}`,
      },
      {
        id: "demolition-charge-is",
        availability: [{ from: 3058 }],
        prototypeYear: 3057,
        name: "Demolition Charge",
        aliases: ["'Mech Demolition Charge"],
        tons: 1,
        slots: 1,
        damage: "40/20/10",
        range: [0, 1, 2, 3],
        printedNote: GRENADE_NOTE("40 damage in the hex where it lands, 20 one hex away, 10 two hexes away"),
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
        availability: [{ from: 3058 }],
        prototypeYear: 3056,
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
        availability: [{ from: 3058 }],
        prototypeYear: 3056,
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
        availability: [{ from: 3058 }],
        prototypeYear: 3056,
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
        availability: [{ from: 3058 }],
        prototypeYear: 3056,
        name: "Ground-Effect Jump Jets",
        aliases: ["GEJJ", "Ground Effect Jump Jets"],
        tons: 0,
        printedNote:
          "A way of fitting standard jump jets, not a mount of its own: the 'Mech needs at least one jump jet in each leg and at least one in a torso, and may weigh no more than 75 tons. Jets so modified cost double in C-bills and in CV. Sliding on the ground effect, the 'Mech moves up to triple its normal Jumping MP. It is treated as a hovercraft for terrain restrictions and MP costs (it cannot enter terrain a hovercraft cannot), still pays for every facing change and change of elevation, and may climb only one level at a time. It gains 1 heat for each MP used, as for a jump. For to-hit it counts as having jumped the hexes it moved: +3 to its own fire, and the attacker's modifier for those hexes plus 1 for jumping. It may cross water as a hovercraft does, but a 'Mech that ends its move over water of depth 1 or more sinks to the bottom (the page's example).",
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
        availability: [{ from: 3058 }],
        prototypeYear: 3057,
        name: "Screamer NARC Pods",
        aliases: ["Screamer NARC Pod", "Screamer Pods"],
        shotsPerTon: 6,
        printedNote:
          "Ammunition for a NARC Missile Beacon launcher, fired in place of standard NARC pods (6 pods a ton). It acts as a normal NARC pod for NARC-sensitive missiles. The pod transmits only when a friendly unit pulses it with its code: in a double-blind game the side that owns the beacon always knows where the beaconed unit is, and the beaconed unit always counts as having a TAG lock on it, so Arrow IV homing missiles can always home on it. It is fragile: note the location the pod hits; each later hit on that location destroys it on 11+ on 2D6, rolled in secret. Its battery lasts up to two months, depending on how often it is pulsed. Casual inspection notices it only after 3D6 days, and only while the unit is in active use (a unit not in fairly constant use is unlikely to find it before the battery dies); repair or maintenance finds it at once. It costs three times a standard NARC pod, in C-bills and in CV.",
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
        availability: [{ from: 3058 }],
        prototypeYear: 3057,
        name: "Medium Flamer",
        aliases: ["Medium Heavy Flamer"],
        tons: 3,
        slots: 2,
        heat: 7,
        damage: "6",
        range: [0, 2, 4, 6],
        printedNote:
          "Fired as a standard weapon, 7 heat to the firer. The target takes 6 damage and gains 4 heat (the table prints a damage and a heat-to-target column; both apply on a hit: our reading). It may set a flammable target hex on fire: test as for a standard (small) flamer. Does 1.5 times damage to unarmored infantry.",
      },
      {
        // The site's Heavy Flamer shares only its name with the canon one (1.5 t, 1 slot, 4 damage): it is the middle of Sampson's
        // three flamers, so it is its own row, named for its maker to keep the two apart in the picker.
        id: "sampson-heavy-flamer-is",
        availability: [{ from: 3058 }],
        prototypeYear: 3057,
        name: "Sampson Heavy Flamer",
        aliases: ["Heavy Flamer (Sampson)"],
        tons: 9,
        slots: 4,
        heat: 16,
        damage: "10",
        range: [0, 4, 8, 12],
        printedNote:
          "Sampson's own Heavy Flamer, not the canon Heavy Flamer (the page prints it as \"Heavy Flamer\"; the name here keeps the two apart). Fired as a standard weapon, 16 heat to the firer. The target takes 10 damage and gains 7 heat (both columns apply on a hit: our reading). It may set a flammable target hex on fire: test as for a standard (small) flamer. Does 1.5 times damage to unarmored infantry.",
      },
      {
        id: "block-clearer-ultra-heavy-flamer-is",
        availability: [{ from: 3058 }],
        prototypeYear: 3057,
        name: "\"Block Clearer\" Ultra-Heavy Flamer",
        aliases: ["Block Clearer", "Ultra-Heavy Flamer", "Ultra Heavy Flamer"],
        tons: 11,
        slots: 6,
        heat: 24,
        damage: "20/5",
        range: [0, 3, 6, 9],
        type: "AI, DE, H, AE",
        printedNote:
          "Fired as a standard weapon, 24 heat to the firer, with a one-hex area effect. The target takes 20 damage and gains 13 heat; every other unit in the area (the hexes around the target) takes 5 points of artillery damage and gains 6 heat (both columns apply on a hit: our reading). The target hex and the area hexes may be set on fire: test each as for a standard (small) flamer. Does 1.5 times damage to unarmored infantry.",
      },
    ],
  },
  {
    defaults: {
      ...SAMPSON_DEFAULTS,
      kind: "weapon",
      rulesLevel: "unlimited",
      credit: ARCHAEOLOGY_ULTRA_PPC_CREDIT,
      // The Arrow II heavy assault carries two in its nose, so fighters take it as well.
      units: ["mech", "industrialmech", "vehicle", "aero"],
      type: "DE",
      directFire: true,
    },
    items: [
      {
        id: "ultra-ppc-is",
        availability: [{ from: 3058 }],
        name: "Ultra PPC",
        aliases: ["Ultra-PPC"],
        tons: 12,
        slots: 12,
        heat: 25,
        damage: "50/20",
        range: [0, 10, 30, 75],
        printedNote:
          "Direct-fire energy weapon: 50 damage to the target and 20 to everything within one hex of it, 25 heat, range 10/30/75 with no minimum. After a shot it must recharge for three turns (our reading of \"recharge time is three turns\": it fires again no sooner than the fourth turn after the shot). The page sets no limit on whom the 20 points strike: friend and foe alike, the firer too if it stands within the radius (our reading). The page's story: built by Sampson engineers as a practical joke on a commander who complained of the feeble damage of Sampson PPCs (a PPC with two complete particle accelerators, on a modified Hetzer chassis); credited to Nic's friend Greg Loken; only The Wildcards Assault Unit uses it. Rated Unlimited: a 50-damage, range-75 area weapon built as a joke, far beyond Fan-made order-of-battle gear.",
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
        availability: [{ from: 3058 }],
        prototypeYear: 3056,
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
        availability: [{ from: 3058 }],
        prototypeYear: 3056,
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
        availability: [{ from: 3058 }],
        prototypeYear: 3056,
        name: "Light Mech Buster Ammo",
        aliases: ["Light Mech Buster Assault Cannon Ammo"],
        shotsPerTon: 5,
        printedNote: "5 shots per ton for the Light Mech Buster Assault Cannon.",
      },
      {
        id: "ammo-mech-buster-heavy-is",
        availability: [{ from: 3058 }],
        prototypeYear: 3056,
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
        availability: [{ from: 3058 }],
        name: "Basic Spider Drone",
        aliases: ["Basic Drone", "Spider Drone (Basic)"],
        tons: 2,
        slots: 1,
        printedNote:
          "A small four-legged robot drone, carried as equipment: 2 t, 1 slot; MP 2; Damage 8; 50 CV. Always +3 to be hit. It may hide like unarmored infantry and use the optional move-while-hidden rule; in a double-blind game it is spotted at half the range of infantry. It pays MP as infantry does and may climb only one level at a time (the page says this of the bomb drone; our reading is that it holds for every drone). It cannot enter water. The basic drone cannot enter heavy woods, rough, rubble or building hexes either. It moves only by orders: in place of firing, any friendly unit with line of sight to it may give it a new order, written down: go to a hex, follow a unit, wait, or (with a bomb module) explode after a number of turns. When it has done its order it stays in its hex until ordered again. It may carry one module: bomb, sensor or courier. The page does not say how a unit puts a drone out or takes it back: our reading is that the carrier sets it down in its own hex, or picks it up from there, in the End Phase of a turn in which the carrier did not move. The page's \"Damage\" column (8 for the basic drone, 16 for the advanced) is not explained: our reading is the damage that destroys the drone, not damage it deals; it makes no attack of its own except with a bomb module. ",
      },
      {
        id: "advanced-spider-drone-is",
        availability: [{ from: 3058 }],
        name: "Advanced Spider Drone",
        aliases: ["Advanced Drone", "Spider Drone (Advanced)"],
        tons: 2,
        slots: 1,
        printedNote:
          "A small four-legged robot drone with a much better computer brain, carried as equipment: 2 t, 1 slot; MP 5; Damage 16; 400 CV. Always +3 to be hit. It may hide like unarmored infantry and use the optional move-while-hidden rule; in a double-blind game it is spotted at half the range of infantry. It pays MP as infantry does and may climb only one level at a time (the page says this of the bomb drone; our reading is that it holds for every drone). It cannot enter water. Unlike the basic drone it may enter any other terrain, and it needs no orders: it is moved as a regular unit. With a sensor module it may also act as a C3 slave or a TAG spotter. It may carry one module: bomb, sensor or courier. The page does not say how a unit puts a drone out or takes it back: our reading is that the carrier sets it down in its own hex, or picks it up from there, in the End Phase of a turn in which the carrier did not move. The page's \"Damage\" column (8 for the basic drone, 16 for the advanced) is not explained: our reading is the damage that destroys the drone, not damage it deals; it makes no attack of its own except with a bomb module. ",
      },
      {
        id: "spider-drone-bomb-module-is",
        availability: [{ from: 3058 }],
        name: "Spider Drone Bomb Module",
        aliases: ["Spider Drone Bomb", "Spider Bomb Drone"],
        tons: 0,
        slots: 0,
        damage: "60/40/20",
        printedNote:
          "Drone module: 50 CV; adds no mass or slots. A bomb drone ordered to follow a unit tries to blow itself up on it: when it enters that unit's hex it explodes, doing 60 points of artillery damage to that unit, 40 to every other unit in the hex and 20 to every unit in the surrounding hexes. It may also be ordered to explode after a number of turns. Destroyed by weapons fire, it explodes on 6+ (2D6: our reading; the page names no dice).",
      },
      {
        id: "spider-drone-sensor-module-is",
        availability: [{ from: 3058 }],
        name: "Spider Drone Sensor Module",
        aliases: ["Spider Drone Sensor"],
        tons: 0,
        slots: 0,
        printedNote:
          "Drone module: 70 CV; adds no mass or slots. A compact sensor array and a communications computer: in a double-blind game the drone acts as a spotter, with a vehicle's sensors. An advanced drone with it may also act as a C3 slave or a TAG spotter.",
      },
      {
        id: "spider-drone-courier-module-is",
        availability: [{ from: 3058 }],
        name: "Spider Drone Courier Module",
        aliases: ["Spider Drone Courier"],
        tons: 0,
        slots: 0,
        printedNote: "Drone module: 20 CV; adds no mass or slots. Carries about a cubic metre of cargo: of little use in battle, but such a drone can carry messages or small supplies a long way with little chance of being intercepted.",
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
        availability: [{ from: 3059 }],
        prototypeYear: 3058,
        name: "Stealth Cloak",
        aliases: ["Stealth Cloaking System"],
        printedNote:
          "Aerospace fighter only: 1.5 t, 2 critical slots, 320 CV; installing it doubles the fighter's cost. While the cloak is on, no weapon may fire at the craft on the space map, and fire at it on the low-altitude map is at +4. In a refereed game a cloaked craft may be hidden: its position, heading and speed go to the referee in secret at the end of each turn. A cloaked craft cannot fire and may use at most 2 thrust points a turn, and the cloak does not work while the fighter's heat is over 10. Engaging it takes a full turn, in which the craft keeps the cloak's movement limit and gets none of its benefit but may fire; dropping it is instant. The craft is not invisible to the eye: the cloak baffles radar and other long-range detection. Even with the cloak off it acts as an Angel ECM suite. It includes a heat-expansion fuel system: the fighter may make in-system transits like a DropShip at up to 1 G, burning 1 ton of fuel a burn-day; above 1 G it must switch to its raw fusion drive. It is of little use on ground units.",
      },
    ],
  },
];
