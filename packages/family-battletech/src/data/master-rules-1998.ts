// BattleTech Master Rules (FASA 1707, 1998), declared as the differences from Master Rules, Revised (plan 1998, task 9).
// The 1998 book is the Level Two rules book: it has no ProtoMechs, no Light engine or stealth armor, and no Maximum Tech
// Level Three. Its page numbers are printed pages, read against the page images; every page of the declaration is a base
// page that deriveRules maps to the 1998 book. Nothing here quotes the book.
import type { EditionDiff } from "./edition-diff";

/** The 42 catalog rows the 1998 Weapons and Equipment Tables do not print: 13 Inner Sphere, 10 Clan, 8 autocannon
 * munitions, 4 Thunder variants, 4 iNarc pods and 3 Arrow IV rounds (audit A §4, audit B differences 6, 12 and 13). */
const MINUS = [
  // Inner Sphere (audit A difference 7; audit B differences 1, 4, 5, 7 and 11).
  "heavy-gauss-rifle-is",
  "ammo-heavy-gauss-rifle-is",
  "rotary-ac-2-is",
  "ammo-rotary-ac-2-is",
  "rotary-ac-5-is",
  "ammo-rotary-ac-5-is",
  "improved-narc-launcher-is",
  "ammo-improved-narc-launcher-is",
  "rocket-launcher-10-is",
  "rocket-launcher-15-is",
  "rocket-launcher-20-is",
  "improved-c3-computer-is",
  "targeting-computer-is",
  // Clan (audit A difference 8; audit B difference 10).
  "atm-3-clan",
  "atm-6-clan",
  "atm-9-clan",
  "atm-12-clan",
  "ammo-atm-3-clan",
  "ammo-atm-6-clan",
  "ammo-atm-9-clan",
  "ammo-atm-12-clan",
  "ammo-er-atm-clan",
  "ammo-he-atm-clan",
  // Autocannon munitions (audit B difference 6).
  "ammo-armor-piercing-is",
  "ammo-armor-piercing-clan",
  "ammo-flechette-is",
  "ammo-flechette-clan",
  "ammo-incendiary-ac-is",
  "ammo-incendiary-ac-clan",
  "ammo-precision-is",
  "ammo-precision-clan",
  // Thunder variants (audit B difference 13).
  "ammo-thunder-augmented-is",
  "ammo-thunder-inferno-is",
  "ammo-thunder-vibrabomb-is",
  "ammo-thunder-active-is",
  // iNarc pods (audit B difference 12).
  "ammo-improved-narc-ecm-is",
  "ammo-improved-narc-explosive-is",
  "ammo-improved-narc-haywire-is",
  "ammo-improved-narc-nemesis-is",
  // Arrow IV rounds (plan Q14; audit C difference 11).
  "ammo-thunder-fascam-artillery-is",
  "ammo-inferno-iv-is",
  "ammo-thunder-vibrabomb-iv-is",
] as const;

export const MASTER_RULES_1998: EditionDiff = {
  edition: "master-rules-1998",
  base: "master-rules-revised",
  name: "Master Rules (1998)",
  book: "BattleTech Master Rules",
  printing: "FASA 1707",
  errata: "FASA printings, 1 October 2000",
  pages: {
    map: {
      // The play pages and the construction chapter (audit A §1; audit C §1).
      6: 6,
      33: 32,
      46: 46,
      47: 47,
      48: 48,
      16: 15,
      17: 16,
      61: 59,
      62: 60,
      63: 61,
      // The infantry and battle armor chapter (read for this task, index 63-72): Revised's pp.61-62 are the 1998 book's pp.59-60 (the Infantry Units Table
      // and the range and damage tables), Revised p.63 its tables of p.61, and Revised's suit entries pp.64-71 the 1998 book's pp.62-66. The entries whose
      // 1998 page the map cannot give (it shares one page for several Revised pages) are the unit overlays below.
      64: 62,
      65: 63,
      66: 63,
      67: 63,
      68: 63,
      69: 64,
      70: 65,
      71: 66,
      // The anti-'Mech rules: the leg and swarm tables on p.67, the Swarm Hit Location Table on p.68 (read for this task).
      72: 67,
      73: 68,
      // The Infiltrator's four-shot limit: the Revised book's Rules Changes (p.161) drop it, and the 1998 book's own chapter of changes (pp.146-148) is a
      // different chapter about another book, which says nothing of it. The note citing that page has no page here, so it goes with it.
      161: "absent",
      76: 71,
      77: 71,
      82: 75,
      115: 109,
      116: 110,
      117: 111,
      118: 112,
      119: 113,
      120: 114,
      121: 115,
      122: 116,
      123: 117,
      126: 118,
      127: 118,
      128: 119,
      129: 120,
      130: 122,
      131: 123,
      132: 124,
      133: 124,
      134: 124,
      135: 126,
      136: 126,
      137: 127,
      138: 128,
      139: 129,
      140: 129,
      141: 130,
      142: 131,
      143: 132,
      144: 132,
      145: 132,
      146: 133,
      147: 134,
      148: 134,
      149: 136,
      150: 137,
      151: 138,
      152: 139,
      153: 140,
      154: 141,
      155: 142,
      156: 143,
      157: 143,
      158: 144,
      159: 145,
      160: 146,
      // The play rules read for this task: damage transfer p. 35, physical weapons pp. 40-41, and the VTOL combat rule the vehicle Battle Value's jumping bonus rests on
      // (Revised p. 59, the 1998 p. 57: "Use the target movement modifier for jumping to resolve attacks against VTOLs that expend MP in a turn").
      35: 35,
      40: 40,
      41: 41,
      59: 57,
    },
    byKey: {
      // The rows whose 1998 table page is not the page the map gives their Revised page (audit A §4; audit B page map).
      "srm-2-is": 115,
      "srm-4-is": 115,
      "srm-6-is": 115,
      "ammo-srm-2-is": 115,
      "ammo-srm-4-is": 115,
      "ammo-srm-6-is": 115,
      "streak-srm-2-is": 115,
      "streak-srm-4-is": 115,
      "streak-srm-6-is": 115,
      "ammo-streak-srm-2-is": 115,
      "ammo-streak-srm-4-is": 115,
      "ammo-streak-srm-6-is": 115,
      "ams-clan": 116,
      "ammo-ams-clan": 116,
      "vehicle-flamer-clan": 116,
      "ammo-vehicle-flamer-clan": 116,
      "gauss-rifle-clan": 116,
      "ammo-gauss-rifle-clan": 116,
      "lb-2-x-ac-clan": 116,
      "lb-5-x-ac-clan": 116,
      "lb-10-x-ac-clan": 116,
      "ammo-lb-2-x-clan": 116,
      "ammo-lb-2-x-cluster-clan": 116,
      "ammo-lb-5-x-clan": 116,
      "ammo-lb-5-x-cluster-clan": 116,
      "ammo-lb-10-x-clan": 116,
      "ammo-lb-10-x-cluster-clan": 116,
      "ammo-inferno-is": 131,
      "ammo-inferno-clan": 131,
      "cargo-standard-is": 125,
      "cargo-standard-clan": 125,
      "ammo-narc-capable-is": 133,
      "ammo-narc-capable-clan": 133,
      // The suits whose entry starts on another page than the map gives their Revised page (read for this task): the Achileus on p.65, the Kanazuchi on
      // p.64 and the Infiltrator on p.66. The map's own is an entry's first page, and an entry spanning two pages is cited at its first one.
      "suit:achileus": 65,
      "suit:kanazuchi": 64,
      "suit:infiltrator-stealth": 66,
      // The data pages the BV1 system cites (plan Task 9 step 1; audit B; audit C §5).
      "bv1.MOVEMENT_HEAT": 47,
      "bv1.INERT_AMMO": 128,
      "bv1.HEAT_MULTIPLIER.rotary": "absent",
      "bv1.STEALTH": "absent",
      "play:stealth-armor": "absent",
      "bv1.PHYSICAL.rows.sword.damagePage": 133,
      "bv1.PHYSICAL.sword": 133,
    },
    byPath: {
      // The book has no stealth armor, so its slots, armor and MASC checks do not apply (audit A difference 2; audit B difference 9).
      "checkPages.slots-stealth": "absent",
      "checkPages.stealth": "absent",
      // The autocannon rounds and the iNarc pods are not in the book (audit B differences 6 and 12), so their ammunition fills go.
      "munitionFills.0": "absent",
      "munitionFills.2": "absent",
      // The sword is on p. 133 (audit B page map).
      "bladePages.sword": 133,
      // The OmniMech rules: p. 120 has the pods, pod space, actuators and OmniVehicle turrets; p. 121 heat sinks, jump jets,
      // electronics and the equipment pods may not hold (read for this task, index 128-129).
      "checkPages.omni-overweight": 120,
      "checkPages.omni-pod-space": 120,
      "checkPages.omni-arm-actuators": 120,
      "checkPages.omni-heat-sink-slots": 121,
      "checkPages.placement-jump-omni": 121,
      "checkPages.omni-pod-forbidden": 121,
      "typePages.omnimech": 120,
      "omni.page": 120,
      // The vehicle construction chapter's second page (1998 p. 119) prints "The total weight ... may not exceed or fall short of this amount" and the engine and armor
      // steps; its third (p. 120) prints the heat sinks, the turrets and the Omni rules (read for this task, index 127-129). Revised's heat sink and turret rules sit on
      // p. 128 beside the engine's, and its "may not exceed or fall short" on p. 127 with the Vehicle Table, so those rules map to a page of their own here.
      "vehicle.checkPages.weight": 119,
      "vehicle.checkPages.heat": 120,
      "vehicle.checkPages.turret": 120,
      "vehicle.checkPages.type-vtol-turret": 120,
      "vehicle.heatSinkField.page": 120,
      // The nine suits the Revised book adds have no price row in the 1998 book's Infantry Costs Table (p.137), so they have none here either.
      "cost.units.suits.sylph": "absent",
      "cost.units.suits.undine": "absent",
      "cost.units.suits.cavalier": "absent",
      "cost.units.suits.fa-shih": "absent",
      "cost.units.suits.fenrir": "absent",
      "cost.units.suits.gray-death-standard": "absent",
      "cost.units.suits.infiltrator-mk-ii": "absent",
      "cost.units.suits.raiden": "absent",
      "cost.units.suits.purifier": "absent",
    },
  },
  equipment: { minus: [...MINUS] },
  // The 1998 book prints 11 battle armor entries where Revised prints 20: the Sylph, Undine, Cavalier, Fa Shih, Fenrir, Gray Death Standard, Infiltrator Mk. II,
  // Raiden and Purifier are the later book's, and its text names the Raiden and the Gray Death Legion's standard suit as examples of the one standard suit it
  // prints (audit-gaps Q13). An entry whose part the list drops goes with it (data/edition-diff.ts).
  parts: {
    minus: [
      "engine:light",
      "armor:stealth",
      "protomech:standard",
      "protomech:biped",
      "suit:sylph",
      "suit:undine",
      "suit:cavalier",
      "suit:fa-shih",
      "suit:fenrir",
      "suit:gray-death-standard",
      "suit:infiltrator-mk-ii",
      "suit:raiden",
      "suit:purifier",
    ],
  },
  unitTypes: { minus: ["protomech"] },
  // The entries the 1998 book prints on another page than the map gives them, and the one note it words differently (read for this task, pp.59-68).
  unitOverlays: {
    // pp.65-66: the suit and its armor rules, where Revised prints them on p.67.
    achileus: {
      pages: [65, 66],
      notes: [{ text: "Stealth armor adds 4 to the to-hit number at medium range and 7 at long range, 1 at short range; Beagle and Clan probes cannot find it. No SRM launcher.", page: 66 }],
    },
    // p.64, with its armor rules on p.65.
    kanazuchi: { pages: [64, 65] },
    // p.66, and the three notes of its entry there: the fourth, about the four-shot limit, is the Revised book's and has no page in this one.
    "infiltrator-stealth": {
      pages: [66],
      notes: [
        { text: "2 MP, no jump. Stealth armor adds 3 to the to-hit number at medium range and 6 at long range; Beagle and Clan probes cannot find it.", page: 66 },
        { text: "The auto grenade launcher plays as a machine gun that does 1 point a hit; against unarmored infantry each hit does 1D6.", page: 66 },
        { text: "No leg or swarm attack and no riding an OmniMech.", page: 66 },
      ],
    },
    // p.63 names the Draconis Combine's Raiden and the Gray Death Legion's standard-issue power armor, where Revised's p.67 names the Raiden and the
    // Cavalier (reading 9: both are played as this one standard suit, and the book prices and values one "Standard" row).
    "standard-is": {
      notes: [
        { text: "One anti-'Mech weapon a trooper and no heavy SRM launcher. The Draconis Combine's Raiden and the Gray Death Legion's standard-issue power armor are named as examples.", page: 63 },
      ],
    },
  },
  ruleset: { levels: ["standard", "licensed-noncanon", "fan-made", "unlimited"] },
  rules: {
    // The Inner Sphere table has no targeting computer row; the text says the computer is Clan only (audit A difference 9,
    // audit B difference 1). This is a base page (Revised p. 148), which deriveRules maps to 1998 p. 134.
    unlistedWhy: { "targeting-computer": { why: "Clan units only", page: 148 } },
    // The book prints no price for the cargo rows or the Clan FASCAM round (audit C 4.4).
    cost: { unpriced: ["cargo-standard-is", "cargo-standard-clan", "ammo-thunder-fascam-artillery-clan"] },
    // A vehicle's engines (p. 119): internal combustion, or the standard, Inner Sphere XL or Clan XL fusion engine; the XL engine weighs half the shielded weight. The
    // Light engine is not in the book at all (audit C difference 1; `parts.minus` takes the part), and the book gives a vehicle no Maximum Tech engines.
    vehicle: { engines: ["ice", "standard", "xl", "xl-clan"] },
  },
  // The 1998 book has no Maximum Tech Level Three, no ProtoMechs and no Maximum Tech platoons or special equipment for its infantry and battle armor. Its construction
  // chapter has no Level Three vehicle material and no heavy Gauss rifle rule; the Level Three material never comes.
  drop: ["levelThree", "protomech", "cost.levelThree", "cost.tables.protomech", "vehicle.levelThree", "vehicle.heavyGauss", "vehicle.engineShare.light", "units.levelThree"],
  // The Inner Sphere BV1 table has no targeting-computer row and its note A does not pair a C3 master (audit C differences 24
  // and 26): the C3 master is not a TAG stand-in under 1998.
  bv1: { tagMinus: ["c3-computer-master-is"] },
};
