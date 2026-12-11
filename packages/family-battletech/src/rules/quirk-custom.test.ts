import { beforeAll, describe, expect, it } from "vitest";
import type { CustomQuirk } from "../data/quirks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { unitCost } from "./cost";
import { bipedRecord } from "./fixtures";
import { toMtf } from "./megamek/mtf-write";
import type { MechRecord, Mount } from "./mech";
import { standardCompliance } from "./official";
import { mechOmni, newOmniChassis, resolveBase, resolveConfiguration } from "./omni";
import { applyEditToDoc } from "./omni-core";
import { mechQuirkSubject, quirkTotals } from "./quirk-checks";
import { isCustomQuirks, pruneCustomQuirks, quirkOf } from "./quirks";
import { withDefaults } from "./vehicle/vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const lucky: CustomQuirk = { id: "custom_1", name: "Lucky Charm", kind: "positive", scope: "unit", points: 2, effect: "Reroll one die a game." };
const sticky: CustomQuirk = { id: "custom_2", name: "Sticky Trigger", kind: "negative", scope: "weapon", effect: "Fires late." };
const mech = (changes: Partial<MechRecord> = {}): MechRecord => ({ ...bipedRecord(), mounts: [], quirks: [{ id: lucky.id }], customQuirks: [lucky], ...changes });
const found = (record: MechRecord) => runChecks(record, catalog).filter((f) => f.check === "quirks");
const laser: Mount = { id: "w", equipmentId: "medium-laser-is", name: "Medium Laser", techBase: "inner-sphere", location: "RA", slot: null, quirks: [sticky.id] };

describe("custom quirks", () => {
  it("looks up, warns of, and counts a custom quirk", () => {
    {
      // is looked up in the unit's own definitions
      expect(quirkOf(lucky.id, "unit", [lucky])?.name).toBe("Lucky Charm");
      expect(quirkOf(lucky.id, "weapon", [lucky])).toBeUndefined();
      expect(quirkOf(lucky.id, "unit", undefined)).toBeUndefined();
      expect(quirkOf("easy_maintain", "unit", [lucky])?.name).toBe("Easy to Maintain");
    }
    {
      // warns below Fan-made and keeps the unit from being verified
      const record = mech();
      expect(found(record).map((f) => f.message)).toContain("Lucky Charm is a custom quirk, which is Fan-made level; this unit is built at Standard level.");
      expect(standardCompliance(record, catalog).verified).toBe(false);
    }
    {
      // says nothing of its level at Fan-made or Unlimited
      for (const rulesLevel of ["fan-made", "unlimited"] as const) expect(found(mech({ rulesLevel })).filter((f) => f.level !== "note")).toEqual([]);
    }
    {
      // counts its points, 0 where it names none
      expect(quirkTotals(mechQuirkSubject(mech({ mounts: [laser], customQuirks: [lucky, sticky] }), catalog))).toEqual({ positive: 2, negative: 0 });
      expect(quirkTotals(mechQuirkSubject(mech({ mounts: [laser], customQuirks: [lucky, { ...sticky, points: 3 }] }), catalog))).toEqual({ positive: 2, negative: 3 });
    }
  });

  it("keeps a custom quirk out of a MegaMek file and the cost", () => {
    {
      // is left out of a MegaMek file, with a warning by name
      const made = toMtf(mech({ mounts: [laser], customQuirks: [lucky, sticky] }), catalog);
      expect(made.text).not.toContain("custom_");
      expect(made.warnings).toContain("Lucky Charm has no MegaMek code, so it is not in the file.");
      expect(made.warnings).toContain("Sticky Trigger has no MegaMek code, so it is not in the file.");
    }
    {
      // does not change the cost
      const plain = unitCost(mech({ quirks: [], customQuirks: [] }), catalog).total;
      expect(unitCost(mech(), catalog).total).toBe(plain);
    }
  });

  it("limits, reads back and releases a custom quirk", () => {
    {
      // takes a definition within its limits only
      expect(isCustomQuirks(undefined)).toBe(true);
      expect(isCustomQuirks([lucky, sticky])).toBe(true);
      expect(isCustomQuirks([{ ...lucky, name: "n".repeat(61) }])).toBe(false);
      expect(isCustomQuirks([{ ...lucky, name: "" }])).toBe(false);
      expect(isCustomQuirks([{ ...lucky, effect: 5 }])).toBe(false);
      expect(isCustomQuirks([{ ...lucky, effect: "e".repeat(301) }])).toBe(false);
      expect(isCustomQuirks([{ ...lucky, points: 11 }])).toBe(false);
      expect(isCustomQuirks([{ ...lucky, points: 1.5 }])).toBe(false);
      expect(isCustomQuirks([{ ...lucky, id: "lucky" }])).toBe(false);
    }
    {
      // is read back with a saved vehicle
      const read = withDefaults({ schema: 1, id: "v", motive: "tracked", quirks: [{ id: lucky.id }], customQuirks: [lucky] }, "v");
      expect(read?.customQuirks).toEqual([lucky]);
    }
    {
      // loses its definition with its last use
      expect(pruneCustomQuirks(mech({ quirks: [] })).customQuirks).toBeUndefined();
      expect(pruneCustomQuirks(mech({ mounts: [laser], customQuirks: [lucky, sticky] })).customQuirks).toEqual([lucky, sticky]);
    }
    {
      // is on every configuration of an OmniMech, and stays while any of them uses it
      let n = 0;
      let chassis = newOmniChassis({ chassis: "Test", model: "", tons: 50, walk: 5, techBase: "inner-sphere", configuration: "biped", year: 3070 }, "total-warfare", "c", () => `id-${String(n++)}`);
      const first = chassis.configurations[0]!.id;
      chassis = { ...chassis, configurations: [...chassis.configurations, { ...structuredClone(chassis.configurations[0]!), id: "second", code: "A" }] };
      const next = applyEditToDoc(mechOmni, chassis, first, (r) => ({ ...r, mounts: [...r.mounts, { ...laser, location: null, pod: true as const }], customQuirks: [sticky] }), catalog);
      if (!("base" in next)) throw new Error("not a chassis");
      expect(next.customQuirks).toEqual([sticky]);
      expect(resolveBase(next).customQuirks).toEqual([sticky]);
      expect(resolveConfiguration(next, "second")?.customQuirks).toEqual([sticky]);
      const other = applyEditToDoc(mechOmni, next, "second", (r) => ({ ...r, quirks: [{ id: lucky.id }], customQuirks: [...(r.customQuirks ?? []), lucky] }), catalog);
      const cleared = applyEditToDoc(mechOmni, other, "second", (r) => ({ ...r, quirks: [] }), catalog);
      expect("base" in cleared && cleared.customQuirks).toEqual([sticky]);
    }
  });

});
