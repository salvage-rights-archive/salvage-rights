// What BattleTech Master Rules, Revised Edition (FanPro 35000) lists of the one equipment catalog: each catalog row its Weapons and
// Equipment Tables print (printed pp. 121-123, read against the page images), the standard ammunition of each weapon that table gives an
// Ammo Per Ton figure, and the jump jet of the construction text (p. 118). A row not listed here is not offered under the edition. The
// figures are the rows' own; the few the book prints differently are the rows' `editions` overlays. The list ends with the book's special
// munitions (pp. 76-77, 131, 133, 141-146), the single-shot launchers (p. 140) and the rounds no current book prints (the Flare
// LRM, incendiary and Clan precision autocannon, Clan Narc explosive and Clan Swarm-I rounds), whose rows carry `onlyEditions`. Plain data.

import type { EditionChanges, EditionRowChange, EquipmentGroup } from "../../rules/catalog";
import { MAXIMUM_TECH_REVISED_ROW_CHANGES } from "./maximum-tech";

const page = (printed: number, ids: string[]): [id: string, page: number][] => ids.map((id) => [id, printed]);

export const MASTER_RULES_REVISED_LIST: readonly (readonly [id: string, page: number])[] = [
  ...page(118, [
    "jump-jet-is", "jump-jet-clan",
  ]),
  ...page(121, [
    "er-large-laser-is", "er-medium-laser-is", "er-small-laser-is", "flamer-is", "large-laser-is", "medium-laser-is", "small-laser-is", "ppc-is",
    "er-ppc-is", "large-pulse-laser-is", "medium-pulse-laser-is", "small-pulse-laser-is", "ams-is", "ammo-ams-is", "ac-2-is", "ammo-ac-2-is",
    "ac-5-is", "ammo-ac-5-is", "ac-10-is", "ammo-ac-10-is", "ac-20-is", "ammo-ac-20-is", "vehicle-flamer-is", "ammo-vehicle-flamer-is",
    "heavy-gauss-rifle-is", "ammo-heavy-gauss-rifle-is", "gauss-rifle-is", "ammo-gauss-rifle-is", "light-gauss-rifle-is", "ammo-light-gauss-rifle-is",
    "lb-2-x-ac-is", "ammo-lb-2-x-is", "ammo-lb-2-x-cluster-is", "lb-5-x-ac-is", "ammo-lb-5-x-is", "ammo-lb-5-x-cluster-is", "lb-10-x-ac-is",
    "ammo-lb-10-x-is", "ammo-lb-10-x-cluster-is", "lb-20-x-ac-is", "ammo-lb-20-x-is", "ammo-lb-20-x-cluster-is", "machine-gun-is",
    "ammo-machine-gun-is", "ammo-machine-gun-half-is", "rotary-ac-2-is", "ammo-rotary-ac-2-is", "rotary-ac-5-is", "ammo-rotary-ac-5-is",
    "ultra-ac-2-is", "ammo-ultra-ac-2-is", "ultra-ac-5-is", "ammo-ultra-ac-5-is", "ultra-ac-10-is", "ammo-ultra-ac-10-is", "ultra-ac-20-is",
    "ammo-ultra-ac-20-is", "improved-narc-launcher-is", "ammo-improved-narc-launcher-is", "lrm-5-is", "ammo-lrm-5-is", "lrm-10-is", "ammo-lrm-10-is",
    "lrm-15-is", "ammo-lrm-15-is", "lrm-20-is", "ammo-lrm-20-is", "mrm-10-is", "ammo-mrm-10-is", "mrm-20-is", "ammo-mrm-20-is", "mrm-30-is",
    "ammo-mrm-30-is", "mrm-40-is", "ammo-mrm-40-is", "narc-missile-beacon-is", "ammo-narc-missile-beacon-is", "rocket-launcher-10-is",
    "rocket-launcher-15-is", "rocket-launcher-20-is",
  ]),
  ...page(122, [
    "srm-2-is", "ammo-srm-2-is", "srm-4-is", "ammo-srm-4-is", "srm-6-is", "ammo-srm-6-is", "streak-srm-2-is", "ammo-streak-srm-2-is",
    "streak-srm-4-is", "ammo-streak-srm-4-is", "streak-srm-6-is", "ammo-streak-srm-6-is", "arrow-iv-is", "ammo-arrow-iv-is",
    "sniper-artillery-is", "ammo-sniper-artillery-is", "thumper-artillery-is", "ammo-thumper-artillery-is", "a-pods-is",
    "artemis-iv-is", "beagle-active-probe-is", "case-is", "c3-computer-master-is", "c3-computer-slave-is", "guardian-ecm-suite-is", "hatchet-is",
    "improved-c3-computer-is", "double-heat-sink-is", "heat-sink-is", "masc-is", "sword-is", "tag-is", "targeting-computer-is", "tsm-is",
    "er-large-laser-clan", "er-medium-laser-clan", "er-small-laser-clan", "er-micro-laser-clan", "heavy-large-laser-clan", "heavy-medium-laser-clan",
    "heavy-small-laser-clan", "flamer-clan", "er-ppc-clan", "large-pulse-laser-clan", "medium-pulse-laser-clan", "small-pulse-laser-clan",
    "micro-pulse-laser-clan",
  ]),
  ...page(123, [
    "ams-clan", "ammo-ams-clan", "vehicle-flamer-clan", "ammo-vehicle-flamer-clan", "gauss-rifle-clan", "ammo-gauss-rifle-clan", "lb-2-x-ac-clan",
    "ammo-lb-2-x-clan", "ammo-lb-2-x-cluster-clan", "lb-5-x-ac-clan", "ammo-lb-5-x-clan", "ammo-lb-5-x-cluster-clan", "lb-10-x-ac-clan",
    "ammo-lb-10-x-clan", "ammo-lb-10-x-cluster-clan", "lb-20-x-ac-clan", "ammo-lb-20-x-clan", "ammo-lb-20-x-cluster-clan", "heavy-machine-gun-clan",
    "ammo-heavy-machine-gun-clan", "ammo-heavy-machine-gun-half-clan", "machine-gun-clan", "ammo-machine-gun-clan", "ammo-machine-gun-half-clan",
    "light-machine-gun-clan", "ammo-light-machine-gun-clan", "ammo-light-machine-gun-half-clan", "ultra-ac-2-clan", "ammo-ultra-ac-2-clan",
    "ultra-ac-5-clan", "ammo-ultra-ac-5-clan", "ultra-ac-10-clan", "ammo-ultra-ac-10-clan", "ultra-ac-20-clan", "ammo-ultra-ac-20-clan", "atm-3-clan",
    "ammo-atm-3-clan", "atm-6-clan", "ammo-atm-6-clan", "atm-9-clan", "ammo-atm-9-clan", "atm-12-clan", "ammo-atm-12-clan", "ammo-er-atm-clan",
    "ammo-he-atm-clan", "lrm-5-clan", "ammo-lrm-5-clan", "lrm-10-clan", "ammo-lrm-10-clan", "lrm-15-clan", "ammo-lrm-15-clan", "lrm-20-clan",
    "ammo-lrm-20-clan", "narc-missile-beacon-clan", "ammo-narc-missile-beacon-clan", "srm-2-clan", "ammo-srm-2-clan", "srm-4-clan", "ammo-srm-4-clan",
    "srm-6-clan", "ammo-srm-6-clan", "streak-srm-2-clan", "ammo-streak-srm-2-clan", "streak-srm-4-clan", "ammo-streak-srm-4-clan",
    "streak-srm-6-clan", "ammo-streak-srm-6-clan", "arrow-iv-clan", "ammo-arrow-iv-clan", "sniper-artillery-clan",
    "ammo-sniper-artillery-clan", "thumper-artillery-clan", "ammo-thumper-artillery-clan", "active-probe-clan", "light-active-probe-clan",
    "a-pods-clan", "artemis-iv-clan", "case-clan", "double-heat-sink-clan", "heat-sink-clan", "ecm-suite-clan", "masc-clan", "tag-clan",
    "light-tag-clan", "targeting-computer-clan",
  ]),
  // The Equipment chapter's special munitions (pp. 131, 133, 141-146) and the Arrow IV rounds of the Special Case Rules (pp. 76-77), by the page that
  // describes each. The chapter bars no round from a base except where a comment below says so; a round this edition's book does not give an Arrow IV (the cluster,
  // Illumination and Laser-Inhibiting rounds, the Clan Inferno-IV) is not listed. The book does have smoke rounds, for off-board artillery only (p. 76), which no 'Mech carries.
  ...page(76, ["ammo-arrow-iv-homing-is", "ammo-arrow-iv-homing-clan"]),
  // Only the FASCAM and homing rounds are open to Clan units (p. 76); Vibrabomb-IV and Inferno-IV are Inner Sphere.
  ...page(77, ["ammo-thunder-fascam-artillery-is", "ammo-thunder-fascam-artillery-clan", "ammo-inferno-iv-is", "ammo-thunder-vibrabomb-iv-is"]),
  ...page(122, ["long-tom-artillery-is", "ammo-long-tom-artillery-is"]),
  ...page(123, ["long-tom-artillery-clan", "ammo-long-tom-artillery-clan"]),
  ...page(131, ["ammo-artemis-capable-is", "ammo-artemis-capable-clan"]),
  ...page(133, [
    "ammo-armor-piercing-is", "ammo-armor-piercing-clan", "ammo-flechette-is", "ammo-flechette-clan", "ammo-incendiary-ac-is", "ammo-incendiary-ac-clan",
    "ammo-precision-is", "ammo-precision-clan",
  ]),
  // The single-shot (OS) launchers of the SRM, MRM, LRM and Narc missile beacon (p. 140, priced at half normal on p. 151). The page names the launchers without a base, so each base's
  // own launchers have one; it names neither the improved one-shot nor the Streak SRM or iNarc launcher, which are not listed.
  ...page(140, [
    "lrm-5-os-is", "lrm-10-os-is", "lrm-15-os-is", "lrm-20-os-is", "mrm-10-os-is", "mrm-20-os-is", "mrm-30-os-is", "mrm-40-os-is",
    "srm-2-os-is", "srm-4-os-is", "srm-6-os-is", "narc-missile-beacon-os-is",
    "lrm-5-os-clan", "lrm-10-os-clan", "lrm-15-os-clan", "lrm-20-os-clan", "srm-2-os-clan", "srm-4-os-clan", "srm-6-os-clan", "narc-missile-beacon-os-clan",
  ]),
  ...page(141, [
    "ammo-flare-lrm-is", "ammo-flare-lrm-clan", "ammo-fragmentation-is", "ammo-fragmentation-clan", "ammo-incendiary-lrm-is", "ammo-incendiary-lrm-clan",
    "ammo-inferno-is", "ammo-inferno-clan",
  ]),
  // Semi-guided is for Inner Sphere units only (p. 142). The book does not limit Swarm-I (p. 143) to Inner Sphere, so under this edition Clan units have a row of their own (listed below).
  // Thunder-Augmented, -Inferno, -Vibrabomb and -Active (p. 144) are listed as the catalog has them, Inner Sphere.
  ...page(142, ["ammo-semi-guided-is", "ammo-swarm-is", "ammo-swarm-clan"]),
  ...page(143, ["ammo-swarm-i-is", "ammo-swarm-i-clan"]),
  ...page(144, [
    "ammo-thunder-is", "ammo-thunder-clan", "ammo-thunder-augmented-is", "ammo-thunder-inferno-is", "ammo-thunder-vibrabomb-is", "ammo-thunder-active-is",
  ]),
  ...page(145, ["ammo-narc-capable-is", "ammo-narc-capable-clan"]),
  // The Narc explosive pod is the one Narc munition Clan units may use, in a Narc missile beacon (p. 146); the other pods are the iNarc's and Inner Sphere only.
  ...page(146, [
    "ammo-improved-narc-ecm-is", "ammo-improved-narc-explosive-is", "ammo-improved-narc-haywire-is", "ammo-improved-narc-nemesis-is",
    "ammo-narc-explosive-is", "ammo-narc-explosive-clan",
  ]),
];

/** The rows the book's vehicle rules list besides its tables (which the list above holds, and which a 'Mech and a vehicle share). Cargo space (p. 135) is tonnage a vehicle sets aside while it is built: the book
 * prints no table row for it, so it is a vehicle's alone (`MASTER_RULES_REVISED_ROWS`), and the plain cargo row of each base is the one listed; the insulated and liquid kinds are a later book's. */
export const MASTER_RULES_REVISED_VEHICLE_LIST: readonly (readonly [id: string, page: number])[] = page(135, ["cargo-standard-is", "cargo-standard-clan"]);

const CARGO_SIZE = { unit: "tons", min: 0.1, step: 0.1 };
const ADD_VEHICLE: EditionRowChange = { addUnits: ["vehicle"] };
/** An item that counts as one item of a vehicle's item limit whatever the 'Mech table's slots are (p. 126: each weapon and each piece of special equipment is one item). */
const ONE_ITEM: EditionRowChange = { addUnits: ["vehicle"], by: { vehicle: { slots: 1 } } };

/** What the book's Equipment chapter says of vehicles, against what the catalog rows say (the rows are the 'Mech list as the current books print it, and some are for vehicles in a current book too).
 * The chapter's items "can be used in BattleMechs and vehicles" except where it says otherwise (p. 130), so a listed row a catalog row leaves off the vehicle list is added here unless the chapter gives
 * it to the BattleMech alone, and a row the chapter keeps from vehicles is taken off. Read on the page images: the artillery is "generally mounted only in vehicles" (p. 131); the Artemis IV "is not considered
 * a separate item for purposes of vehicle space limits" (p. 131); the targeting computer is for "Clan and Inner Sphere units" (p. 148); CASE is built into Inner Sphere vehicles and is automatic in Clan units
 * (p. 136); the A-pods are for a BattleMech's legs (p. 131); cargo space is "during construction of any vehicle", and "BattleMechs cannot allocate internal space to cargo" (p. 135). Jump jets, the hatchet, the
 * sword, MASC and triple-strength myomer are the BattleMech's alone (pp. 118, 138, 147, 145, 148), and a vehicle carries no heat sink as an item (p. 126), so those rows are left off the vehicle list
 * (`EditionVehicleRules.mechOnly` names each with its page). A round of ammunition is a vehicle's wherever its launcher is. */
export const MASTER_RULES_REVISED_ROWS: Record<string, EditionRowChange> = {
  // Artillery (p. 131) and its rounds.
  "thumper-artillery-is": ONE_ITEM, "thumper-artillery-clan": ONE_ITEM, "sniper-artillery-is": ONE_ITEM, "sniper-artillery-clan": ONE_ITEM,
  "ammo-thumper-artillery-is": ADD_VEHICLE, "ammo-thumper-artillery-clan": ADD_VEHICLE, "ammo-sniper-artillery-is": ADD_VEHICLE, "ammo-sniper-artillery-clan": ADD_VEHICLE,
  "ammo-arrow-iv-is": ADD_VEHICLE, "ammo-arrow-iv-clan": ADD_VEHICLE, "ammo-arrow-iv-homing-is": ADD_VEHICLE, "ammo-arrow-iv-homing-clan": ADD_VEHICLE,
  // Artemis IV (p. 131) and the targeting computer (p. 148).
  // A ProtoMech has all the Clan equipment of pp. 122-123 but what pp. 125-126 name, and p. 125 does not name the Artemis IV, so the Clan one is a ProtoMech's too (its weight and the item it counts as are the 'Mech row's).
  "artemis-iv-is": { addUnits: ["vehicle"], by: { vehicle: { slots: 0 } } }, "artemis-iv-clan": { addUnits: ["vehicle", "protomech"], by: { vehicle: { slots: 0 } } },
  "targeting-computer-is": ONE_ITEM, "targeting-computer-clan": ONE_ITEM,
  // CASE (p. 136): automatic in a Clan unit.
  "case-clan": ADD_VEHICLE,
  // Special munitions of the chapter (pp. 133, 141-146), which go where their launcher does.
  "ammo-armor-piercing-is": ADD_VEHICLE, "ammo-flechette-is": ADD_VEHICLE, "ammo-incendiary-ac-is": ADD_VEHICLE, "ammo-incendiary-ac-clan": ADD_VEHICLE,
  "ammo-precision-is": ADD_VEHICLE, "ammo-precision-clan": ADD_VEHICLE, "ammo-flare-lrm-is": ADD_VEHICLE, "ammo-flare-lrm-clan": ADD_VEHICLE,
  "ammo-improved-narc-ecm-is": ADD_VEHICLE, "ammo-improved-narc-explosive-is": ADD_VEHICLE, "ammo-improved-narc-haywire-is": ADD_VEHICLE, "ammo-improved-narc-nemesis-is": ADD_VEHICLE,
  "ammo-narc-explosive-is": ADD_VEHICLE, "ammo-narc-explosive-clan": ADD_VEHICLE,
  // The A-pods: BattleMech legs only (p. 131), though the Inner Sphere row lists vehicles for a current book.
  "a-pods-is": { removeUnits: ["vehicle"] },
  // Cargo: a vehicle's, not a BattleMech's (p. 135).
  // Any tonnage may be set aside (p. 127 allows any, p. 135 states no lot) and power amplifiers come in tenths (p. 128), so a vehicle reaches its exact tonnage only in steps of a tenth (our reading).
  "cargo-standard-is": { removeUnits: ["mech", "industrialmech"], amount: CARGO_SIZE }, "cargo-standard-clan": { removeUnits: ["mech", "industrialmech"], amount: CARGO_SIZE },
};

/** The rounds only this edition prints, moved from the ammunition table with the rows unchanged. The catalog expands them straight after the ammunition, so its order is as it was. */
export const MASTER_RULES_REVISED_ONLY_ROWS: EquipmentGroup[] = [
  // Rounds only BattleTech Master Rules, Revised Edition prints (read against its page images), hidden from every other edition (`onlyEditions`). The book prints no dates:
  // each row takes the span of its nearest row (the incendiary autocannon round the flechette round's, the Clan precision
  // round the Clan armor-piercing round's, the Flare LRM the incendiary LRM's, the Clan Narc explosive pod the Clan Narc beacon's, the Clan Swarm-I round the Inner Sphere Swarm-I round's: its entry, p. 143, names no maker or tech base and no erratum limits it) and is marked inferred. Each has the shape of that
  // nearest row: the Narc pods carry six, and the missile and autocannon rounds carry the launcher's own shots (`feeds`)
  // or, for the autocannon rounds, none of their own, as the rows beside them do: the shots they print on a sheet come from the standard autocannon on the unit, by the row's edition override (`feeds: ["ac"]`, half for armor-piercing and precision, p. 133), which the other editions do not have. Only standard launchers take a Flare round (p. 141), so it feeds the LRM alone.
  {
    defaults: { kind: "ammunition", cite: { book: "BattleTech Master Rules, Revised Edition", page: 133 }, checked: "page", onlyEditions: ["master-rules-revised"], tons: 1, slots: 1, yearsInferred: true },
    items: [
      { id: "ammo-incendiary-ac-is", name: "Incendiary Autocannon Ammo", techBase: "inner-sphere", editions: { "master-rules-revised": { feeds: ["ac"] } }, availability: [{ from: 3055 }] },
      { id: "ammo-incendiary-ac-clan", name: "Incendiary Autocannon Ammo", techBase: "clan", editions: { "master-rules-revised": { feeds: ["ac"] } }, availability: [{ from: 3105 }] },
      { id: "ammo-precision-clan", name: "Precision Autocannon Ammo", techBase: "clan", editions: { "master-rules-revised": { feeds: ["ac"], shotsFactor: 0.5 } }, availability: [{ from: 3105 }] },
      { id: "ammo-flare-lrm-is", name: "Flare LRM Ammo", techBase: "inner-sphere", feeds: ["lrm"], availability: [{ from: 2342 }], cite: { book: "BattleTech Master Rules, Revised Edition", page: 141 } },
      { id: "ammo-flare-lrm-clan", name: "Flare LRM Ammo", techBase: "clan", feeds: ["lrm"], availability: [{ from: 2825 }], cite: { book: "BattleTech Master Rules, Revised Edition", page: 141 } },
      { id: "ammo-swarm-i-clan", name: "Swarm-I LRM Ammo", techBase: "clan", feeds: ["lrm"], availability: [{ from: 3057 }], units: ["mech", "industrialmech", "vehicle"], cite: { book: "BattleTech Master Rules, Revised Edition", page: 143 } },
      { id: "ammo-narc-explosive-clan", name: "Narc Missile Beacon (Explosive) Ammo", aliases: ["Narc Explosive Ammo"], techBase: "clan", shotsPerTon: 6, availability: [{ from: 2828 }], cite: { book: "BattleTech Master Rules, Revised Edition", page: 146 } },
    ],
  },
];

/** The tables of row changes by edition id, for the catalog: Master Rules, Revised, with the Maximum Tech rows it adds. An edition declared against it reads this table through its lineage. */
export const ROW_CHANGES_BY_EDITION: EditionChanges = { "master-rules-revised": { ...MASTER_RULES_REVISED_ROWS, ...MAXIMUM_TECH_REVISED_ROW_CHANGES } };
