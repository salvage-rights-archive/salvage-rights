// What Maximum Tech, Revised (FanPro 35013) lists as Level Three under Master Rules, Revised that the catalog already holds with the book's own figures (plan 9, task 3). The ids and pages are the audit's
// (maximum-tech-audit-A.md sections 2 and 3, read against the page images: the Inner Sphere table is p. 85, the Clan table p. 86, the improved jump jets p. 81). Rows whose figures differ are not here: task 4.
import { beforeAll, describe, expect, it } from "vitest";
import { partAvailable, equipmentAvailable } from "../../rules/availability";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog, EquipmentRow } from "../../rules/catalog";
import { bipedRecord } from "../../rules/fixtures";
import { levelItems } from "../../rules/levels";
import type { MechRecord } from "../../rules/mech";
import { listedLevel, MASTER_RULES_REVISED } from "../rulesets";

const EDITION = "master-rules-revised";
const MAXIMUM = "Maximum Tech, Revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const under = (techBase: "inner-sphere" | "clan", rulesLevel: MechRecord["rulesLevel"]): MechRecord => bipedRecord({ editionId: EDITION, techBase, year: null, rulesLevel });

/** [id, tons, slots, heat, ammunition shots a ton] as the tables print them; the rows the audit found equal. Heat and shots are undefined where the table prints a dash or none. */
type Figures = readonly [id: string, tons: number, slots: number, heat: number | undefined, shots?: number];
const IS_TABLE: readonly Figures[] = [
  ["x-pulse-laser-large-is", 7, 2, 14], ["x-pulse-laser-medium-is", 2, 1, 6], ["x-pulse-laser-small-is", 1, 1, 3],
  ["light-ac-2-is", 4, 1, 1], ["light-ac-5-is", 5, 2, 1],
  ["long-tom-cannon-is", 20, 15, 20], ["sniper-cannon-is", 15, 10, 10],
  ["thunderbolt-5-is", 3, 1, 3], ["thunderbolt-10-is", 7, 2, 5], ["thunderbolt-15-is", 11, 3, 7], ["thunderbolt-20-is", 15, 5, 8],
  ["angel-ecm-is", 2, 2, undefined], ["bloodhound-active-probe-is", 2, 3, undefined], ["case-ii-is", 1, 1, undefined],
  ["coolant-pod-is", 1, 1, undefined], ["ppc-capacitor-is", 1, 1, undefined], ["vehicular-grenade-launcher-is", 0.5, 1, 1],
];
const CLAN_TABLE: readonly Figures[] = [
  ["er-pulse-laser-large-clan", 6, 3, 13], ["er-pulse-laser-medium-clan", 2, 2, 6], ["er-pulse-laser-small-clan", 1.5, 1, 3],
  ["streak-lrm-5-clan", 2, 1, 2], ["streak-lrm-10-clan", 5, 2, 4], ["streak-lrm-15-clan", 7, 3, 5], ["streak-lrm-20-clan", 10, 5, 6],
  ["artemis-v-clan", 1.5, 2, undefined], ["case-ii-clan", 0.5, 1, undefined], ["coolant-pod-clan", 1, 1, undefined],
  ["vehicular-grenade-launcher-clan", 0.5, 1, 1],
];
/** The ammunition each of those rows has, by weapon id: the shots a ton (Ammo column). */
const AMMO: readonly (readonly [weapon: string, ammo: string, shots: number])[] = [
  ["light-ac-2-is", "ammo-light-ac-2-is", 45], ["light-ac-5-is", "ammo-light-ac-5-is", 20], ["long-tom-cannon-is", "ammo-long-tom-cannon-is", 5],
  ["sniper-cannon-is", "ammo-sniper-cannon-is", 10], ["thunderbolt-5-is", "ammo-thunderbolt-5-is", 12], ["thunderbolt-10-is", "ammo-thunderbolt-10-is", 6],
  ["thunderbolt-15-is", "ammo-thunderbolt-15-is", 4], ["thunderbolt-20-is", "ammo-thunderbolt-20-is", 3],
  ["streak-lrm-5-clan", "ammo-streak-lrm-5-clan", 24], ["streak-lrm-10-clan", "ammo-streak-lrm-10-clan", 12], ["streak-lrm-15-clan", "ammo-streak-lrm-15-clan", 8], ["streak-lrm-20-clan", "ammo-streak-lrm-20-clan", 6],
];
/** Rows listed on a page other than the two tables: the improved jump jets (p. 81). */
const JUMP: readonly string[] = ["improved-jump-jet-is", "improved-jump-jet-clan"];
/** The compact heat sink (p. 85) and the laser heat sink (p. 86) as rows. */
const SINKS: readonly (readonly [id: string, page: number])[] = [["compact-heat-sink-is", 85], ["laser-heat-sink-clan", 86], ["supercharger-is", 85], ["supercharger-clan", 86]];

const listed = (id: string) => listedLevel("equipment", id, MASTER_RULES_REVISED);
const row = (id: string): EquipmentRow => catalog.byId(id) as EquipmentRow;

describe("the Inner Sphere and Clan tables' rows the catalog holds with the book's figures", () => {
  it("are on the Maximum Tech list at Level Three, on the table's page", () => {
    for (const [id] of IS_TABLE) expect([id, listed(id)]).toEqual([id, { level: "experimental", book: MAXIMUM, page: 85 }]);
    for (const [id] of CLAN_TABLE) expect([id, listed(id)]).toEqual([id, { level: "experimental", book: MAXIMUM, page: 86 }]);
    for (const [weapon, ammo] of AMMO) expect([ammo, listed(ammo)?.page]).toEqual([ammo, listed(weapon)?.page]);
    for (const [id, page] of SINKS) expect([id, listed(id)]).toEqual([id, { level: "experimental", book: MAXIMUM, page }]);
    for (const id of JUMP) expect([id, listed(id)]).toEqual([id, { level: "experimental", book: MAXIMUM, page: 81 }]);
  });
  it("are offered at Level Three and not at Level Two, to a unit of their own tech base", () => {
    const ids = [...IS_TABLE, ...CLAN_TABLE].map(([id]) => id).concat(AMMO.map(([, ammo]) => ammo), JUMP, SINKS.map(([id]) => id));
    for (const id of ids) {
      const base = row(id).techBase;
      expect([id, equipmentAvailable(row(id), under(base, "experimental"), catalog)]).toEqual([id, true]);
      expect([id, equipmentAvailable(row(id), under(base, "standard"), catalog)]).toEqual([id, false]);
    }
  });
  it("are at Level Three, not above, in a unit's level items, cited to the Maximum Tech page", () => {
    const record = { ...under("inner-sphere", "experimental"), mounts: [{ id: "m", equipmentId: "x-pulse-laser-large-is", name: "X", techBase: "inner-sphere" as const, location: "RT" as const, slot: 0 }] };
    const item = levelItems(record, catalog).find((i) => i.what === "equipment");
    expect([item?.level, item?.cite]).toEqual(["experimental", { book: MAXIMUM, page: 85 }]);
  });
  it("carry the tons, slots and heat the tables print", () => {
    for (const [id, tons, slots, heat] of [...IS_TABLE, ...CLAN_TABLE]) {
      const seen = catalog.rowFor(id, EDITION) as EquipmentRow;
      expect([id, seen.tons, seen.slots, seen.heat]).toEqual([id, tons, slots, heat ?? seen.heat]);
    }
  });
  it("carry the ammunition the Ammo column prints", () => {
    for (const [, ammo, shots] of AMMO) expect([ammo, (catalog.rowFor(ammo, EDITION) as EquipmentRow).shotsPerTon]).toEqual([ammo, shots]);
  });
  it("hold the X-pulse large at 7 t, 2 slots, heat 14, damage 9, and the Streak LRM 20 at 10 t, 5 slots, 6 shots a ton (pp. 85, 86)", () => {
    const xp = catalog.rowFor("x-pulse-laser-large-is", EDITION) as EquipmentRow;
    expect([xp.tons, xp.slots, xp.heat, xp.damage]).toEqual([7, 2, 14, "9"]);
    const streak = catalog.rowFor("streak-lrm-20-clan", EDITION) as EquipmentRow;
    expect([streak.tons, streak.slots, (catalog.rowFor("ammo-streak-lrm-20-clan", EDITION) as EquipmentRow).shotsPerTon]).toEqual([10, 5, 6]);
  });
});

describe("the chassis parts Maximum Tech lists as Level Three", () => {
  // [kind, key, tech base of the unit, page]: engines (pp. 57-58), the torso-mounted cockpit (p. 61), reinforced and composite structure (p. 62), the armors of the Combined Armor Table (p. 75), the heat sinks (p. 80).
  const PARTS: readonly (readonly [kind: "engine" | "cockpit" | "structure" | "armor" | "heatSink", key: string, base: "inner-sphere" | "clan", page: number])[] = [
    ["engine", "compact", "inner-sphere", 58], ["engine", "xxl", "inner-sphere", 58], ["engine", "xxl-clan", "clan", 58],
    ["cockpit", "torso-mounted", "inner-sphere", 61],
    ["structure", "reinforced", "inner-sphere", 62], ["structure", "composite", "inner-sphere", 62],
    ["armor", "hardened", "inner-sphere", 75], ["armor", "light-ferro-fibrous", "inner-sphere", 75], ["armor", "heavy-ferro-fibrous", "inner-sphere", 75],
    ["armor", "laser-reflective", "inner-sphere", 75], ["armor", "laser-reflective-clan", "clan", 75], ["armor", "reactive", "inner-sphere", 75], ["armor", "reactive-clan", "clan", 75],
    ["heatSink", "compact", "inner-sphere", 80], ["heatSink", "laser", "clan", 80],
  ];
  it("are on the Maximum Tech list at Level Three, with the page that gives each", () => {
    for (const [kind, key, , page] of PARTS) expect([`${kind}:${key}`, listedLevel("part", `${kind}:${key}`, MASTER_RULES_REVISED)]).toEqual([`${kind}:${key}`, { level: "experimental", book: MAXIMUM, page }]);
  });
  it("are offered at Level Three and not at Level Two", () => {
    for (const [kind, key, base] of PARTS) {
      expect([kind, key, partAvailable(kind, key, under(base, "experimental"))]).toEqual([kind, key, true]);
      expect([kind, key, partAvailable(kind, key, under(base, "standard"))]).toEqual([kind, key, false]);
    }
  });
  it("list Mixed technology at Level Three (p. 57), so a unit may choose it from there and not before", () => {
    expect(listedLevel("part", "techBase:mixed", MASTER_RULES_REVISED)).toEqual({ level: "experimental", book: MAXIMUM, page: 57 });
  });
});

describe("the jump pack and the enhanced imaging cockpit, which Maximum Tech lists without a weight", () => {
  // Owner, 2026-12-03: "use what we have now for the weights". The book prints "*" and "4*" for the pack (pp. 85, 86) and no weight or slots for the EI cockpit (pp. 60-61), so the catalog rows give them.
  const ON_WEIGHTS = ["jump-pack-is", "jump-pack-clan", "enhanced-imaging-interface-clan"];
  it("are Level Three items, cited to the book their catalog row comes from, with that row's own page", () => {
    for (const id of ON_WEIGHTS) {
      const found = listed(id);
      expect([id, found?.level, found?.book, found?.page]).toEqual([id, "experimental", row(id).cite.book, row(id).cite.page]);
    }
  });
  it("are offered at Level Three and not at Level Two, with the weight and slots of the catalog row", () => {
    for (const id of ON_WEIGHTS) {
      const base = row(id).techBase;
      expect([id, equipmentAvailable(row(id), under(base, "experimental"), catalog)]).toEqual([id, true]);
      expect([id, equipmentAvailable(row(id), under(base, "standard"), catalog)]).toEqual([id, false]);
      const seen = catalog.rowFor(id, EDITION) as EquipmentRow;
      expect([id, seen.tons, seen.slots]).toEqual([id, row(id).tons, row(id).slots]);
    }
  });
});
