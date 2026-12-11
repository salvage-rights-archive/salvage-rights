import { describe, expect, it } from "vitest";
import { loadCatalog } from "../rules/catalog";
import { bipedRecord } from "../rules/fixtures";
import { editRecord } from "../rules/mech";
import { mechOmni, resolveBase, resolveConfiguration, splitRecord } from "../rules/omni";
import { applyEditToDoc } from "../rules/omni-core";
import { isUnitPilot, readUnitPilot } from "../rules/unit-pilot";
import { fromMechFile, fromOmniFile, migrated, toMechFile, toOmniFile } from "./storage";

const pilot = { name: "Ann Lee", gunnery: 3, piloting: 4, from: "from A Time of War" };
const sorted = (x: unknown) => JSON.parse(JSON.stringify(x));

describe("a pilot given to a unit", () => {
  it("is saved and loaded with the 'Mech, and absent from one that has none", () => {
    const read = fromMechFile(sorted(toMechFile({ ...bipedRecord(), pilot })));
    expect(read.ok && read.record.pilot).toEqual(pilot);
    const none = fromMechFile(sorted(toMechFile(bipedRecord())));
    expect(none.ok && "pilot" in none.record).toBe(false);
  });

  it("is left off when it has the wrong shape, without losing the unit", () => {
    for (const bad of [{ gunnery: 9, piloting: 4 }, { gunnery: 3, piloting: 1.5 }, { gunnery: 3 }, "Ann", [], { gunnery: 3, piloting: 4, name: 7 }]) {
      expect(isUnitPilot(bad)).toBe(false);
      expect(migrated({ ...bipedRecord(), pilot: bad } as never)).not.toHaveProperty("pilot");
    }
    expect(readUnitPilot({ gunnery: 0, piloting: 8 })).toEqual({ gunnery: 0, piloting: 8 });
  });

  it("goes with an OmniMech chassis into every configuration, and an edit made with a configuration showing reaches the chassis", async () => {
    const catalog = await loadCatalog();
    let n = 0;
    const chassis = splitRecord({ ...bipedRecord(), unitType: "omnimech", id: "omni-1", pilot }, [], () => `cfg-${String(++n)}`);
    expect(chassis.pilot).toEqual(pilot);
    const first = chassis.configurations[0];
    expect(first && resolveConfiguration(chassis, first.id)?.pilot).toEqual(pilot);
    expect(resolveBase(chassis).pilot).toEqual(pilot);
    const next = applyEditToDoc(mechOmni, chassis, first?.id ?? "", (r) => editRecord(r, (d) => { d.pilot = { gunnery: 2, piloting: 3 }; }), catalog);
    expect((next as typeof chassis).pilot).toEqual({ gunnery: 2, piloting: 3 });
    const cleared = applyEditToDoc(mechOmni, next, first?.id ?? "", (r) => editRecord(r, (d) => { delete d.pilot; }), catalog);
    expect((cleared as typeof chassis).pilot).toBeUndefined();
    const read = fromOmniFile(sorted(toOmniFile(chassis)));
    expect(read.ok && read.chassis.pilot).toEqual(pilot);
  });
});
