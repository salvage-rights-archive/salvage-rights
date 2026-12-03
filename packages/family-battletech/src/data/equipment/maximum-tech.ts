// What Maximum Tech, Revised (FanPro 35013) lists as Level Three under Master Rules, Revised, of the one equipment catalog: each catalog row its Level 3 Weapons and Equipment tables print (printed p. 85 Inner
// Sphere, p. 86 Clan, read against the page images), the ammunition each weapon that table gives an Ammo figure uses, and the improved jump jets of the construction text (p. 81). Every item of the book is
// Level Three unless it says otherwise (p. 6). The rows here are the ones the catalog already holds with the book's own figures (audit A section 2); a row whose figures differ is `editions` overlay work
// and joins the list with it. A row not listed here is not offered at Level Three. Plain data, no book text.

import type { EquipmentGroup } from "../../rules/catalog";

const page = (printed: number, ids: string[]): [id: string, page: number][] => ids.map((id) => [id, printed]);

const BOOK = "Maximum Tech, Revised";
const EDITION = "master-rules-revised";

/** The targeting and tracking systems and the satellite uplink of Maximum Tech, Revised (pp. 58-59), as catalog rows of Master Rules, Revised alone: no current book prints them. Each is a row for both tech bases (the book bars neither).
 * The long-range, short-range, anti-aircraft and Multi-Trac systems take no weight or space (p. 58), the variable-range system and Multi-Trac II half a ton and a slot in the head (p. 59), and the book gives the uplink neither
 * (p. 59), which the rows read as none. The book prints no year, so the availability is a placeholder that a game without dates never reads. */
const SYSTEMS: readonly { stem: string; name: string; page: number; tons?: number; slots?: number }[] = [
  { stem: "long-range-targeting", name: "Long-Range Targeting System", page: 59 },
  { stem: "short-range-targeting", name: "Short-Range Targeting System", page: 59 },
  { stem: "variable-range-targeting", name: "Variable-Range Targeting System", page: 59, tons: 0.5, slots: 1 },
  { stem: "anti-aircraft-targeting", name: "Anti-Aircraft Targeting System", page: 59 },
  { stem: "multi-trac", name: "Multi-Trac Targeting System", page: 59 },
  { stem: "multi-trac-ii", name: "Multi-Trac II Targeting System", page: 59, tons: 0.5, slots: 1 },
  { stem: "enhanced-satellite-uplink", name: "Enhanced Satellite Uplink", page: 59 },
];
export const MAXIMUM_TECH_REVISED_ROWS: EquipmentGroup[] = (["inner-sphere", "clan"] as const).flatMap((techBase) => [
  {
    defaults: { kind: "other", techBase, cite: { book: BOOK, page: 59 }, checked: "page", onlyEditions: [EDITION], units: ["mech"], availability: [{ from: 2100 }] },
    items: SYSTEMS.map(({ stem, name, page, tons, slots }) => ({
      id: `${stem}-${techBase === "clan" ? "clan" : "is"}`,
      name,
      tons: tons ?? 0,
      slots: slots ?? 0,
      ...(slots === undefined ? {} : { locations: ["HD" as const] }),
      cite: { book: BOOK, page },
    })),
  },
  {
    // The hand-held weapon (pp. 79-80): one self-contained item for the arm, weighed from what it holds (formula `hand-held-tons`), no slot of the 'Mech's. Its price is twice that of its contents (p. 87), worked out in rules/cost.ts.
    defaults: { kind: "other", techBase, cite: { book: BOOK, page: 79 }, checked: "page", onlyEditions: [EDITION], units: ["mech"], availability: [{ from: 2100 }], locations: ["LA" as const, "RA" as const], locationsQuad: [] },
    items: [{ id: `hand-held-weapon-${techBase === "clan" ? "clan" : "is"}`, name: "Hand-Held Weapon", tons: "hand-held-tons", slots: 0 }],
  },
  {
    // The utility 'Mech's cargo bay (the Utility Mech Equipment Table, p. 65): a slot for each ton, a utility 'Mech's alone, never with the internal combustion engine. The catalog's cargo rows are a vehicle's under this edition (Master Rules p. 135), so the bay is a row of its own, weighed as the amount chosen.
    defaults: { kind: "other", techBase, cite: { book: BOOK, page: 65 }, checked: "page", onlyEditions: [EDITION], units: ["mech"], availability: [{ from: 2100 }] },
    items: [{ id: `cargo-bay-${techBase === "clan" ? "clan" : "is"}`, name: "Utility 'Mech Cargo", tons: "chosen-tons", slots: "ceil-amount", amount: { unit: "tons", min: 0.5, step: 0.5 } }],
  },
]);

/** The ids of those rows, by stem, for the list. */
const SYSTEM_IDS = SYSTEMS.flatMap(({ stem }) => [`${stem}-is`, `${stem}-clan`]);

export const MAXIMUM_TECH_REVISED_LIST: readonly (readonly [id: string, page: number])[] = [
  // The improved jump jets: twice the weight, two slots a point, jump heat halved (p. 81).
  ...page(81, ["improved-jump-jet-is", "improved-jump-jet-clan"]),
  // The targeting and tracking systems and the uplink (p. 59), and the command console, which is Inner Sphere only (p. 59: the Clans do not use it).
  ...page(59, [...SYSTEM_IDS, "cockpit-command-console-is"]),
  // Component armor: half a ton a slot, a ton for the cockpit (p. 62), priced 150,000 a slot (p. 87).
  ...page(62, ["armored-component-is", "armored-component-clan"]),
  // The BattleMech turrets (p. 63) and the utility 'Mech's equipment (p. 65): the combine, lift hoists and chainsaw, and the cargo bay (p. 64).
  ...page(63, ["battlemech-turret-shoulder-is", "battlemech-turret-shoulder-clan", "battlemech-turret-head-is", "battlemech-turret-quad-is", "battlemech-turret-quad-clan"]),
  ...page(65, ["combine-is", "lift-hoist-is", "chainsaw-is", "cargo-bay-is", "cargo-bay-clan"]),
  // The hand-held weapon (p. 79).
  ...page(79, ["hand-held-weapon-is", "hand-held-weapon-clan"]),
  // The Inner Sphere table (p. 85).
  ...page(85, [
    "x-pulse-laser-large-is", "x-pulse-laser-medium-is", "x-pulse-laser-small-is", "vehicular-grenade-launcher-is",
    "light-ac-2-is", "ammo-light-ac-2-is", "light-ac-5-is", "ammo-light-ac-5-is",
    "long-tom-cannon-is", "ammo-long-tom-cannon-is", "sniper-cannon-is", "ammo-sniper-cannon-is",
    "thunderbolt-5-is", "ammo-thunderbolt-5-is", "thunderbolt-10-is", "ammo-thunderbolt-10-is", "thunderbolt-15-is", "ammo-thunderbolt-15-is", "thunderbolt-20-is", "ammo-thunderbolt-20-is",
    "laser-anti-missile-system-is", "heavy-flamer-is", "ammo-heavy-flamer-is", "thumper-cannon-is", "ammo-thumper-cannon-is", "null-signature-system-is",
    "angel-ecm-is", "bloodhound-active-probe-is", "case-ii-is", "compact-heat-sink-is", "coolant-pod-is", "ppc-capacitor-is", "supercharger-is",
  ]),
  // The Clan table (p. 86).
  ...page(86, [
    "er-pulse-laser-large-clan", "er-pulse-laser-medium-clan", "er-pulse-laser-small-clan", "vehicular-grenade-launcher-clan",
    "streak-lrm-5-clan", "ammo-streak-lrm-5-clan", "streak-lrm-10-clan", "ammo-streak-lrm-10-clan", "streak-lrm-15-clan", "ammo-streak-lrm-15-clan", "streak-lrm-20-clan", "ammo-streak-lrm-20-clan",
    "laser-anti-missile-system-clan", "angel-ecm-clan",
    "artemis-v-clan", "case-ii-clan", "coolant-pod-clan", "laser-heat-sink-clan", "supercharger-clan",
  ]),
];

/** Items Maximum Tech lists as Level Three that the catalog already holds from a current book, whose weight and slots this edition takes from the catalog row (the owner's ruling of 2026-12-03: "use what we have
 * now for the weights"). Maximum Tech prints none for them: the jump pack's weight and slots read "*" and "4*" with no rule that gives the figures (pp. 80-81, 85, 86), and the enhanced imaging cockpit's weight
 * and slots are not stated (pp. 60-61). Each is cited to the book the catalog row comes from, so its page is that book's; a test holds each cite equal to the row's own. */
export const MAXIMUM_TECH_REVISED_ON_CATALOG_WEIGHTS: readonly { id: string; book: string; page: number }[] = [
  { id: "jump-pack-is", book: "Tactical Operations: Advanced Units and Equipment", page: 217 },
  { id: "jump-pack-clan", book: "Tactical Operations: Advanced Units and Equipment", page: 217 },
  { id: "enhanced-imaging-interface-clan", book: "Interstellar Operations: Alternate Eras", page: 213 },
];
