import { describe, expect, it } from "vitest";
import type { PilotSpa } from "../data/co-spas";
import { loadCatalog } from "../rules/catalog";
import { bipedRecord } from "../rules/fixtures";
import { editRecord } from "../rules/mech";
import { resolveBase, resolveConfiguration, splitRecord } from "../rules/omni";
import { applyEditToDoc } from "../rules/omni-core";
import { mechOmni } from "../rules/omni";
import { fromMechFile, fromOmniFile, migrated, toMechFile, toOmniFile } from "./storage";

const spas: PilotSpa[] = [{ id: "weapon-specialist", choice: "Medium laser" }, { id: "lucky", points: 2 }];
const sorted = (x: unknown) => JSON.parse(JSON.stringify(x));

describe("a pilot's special pilot abilities in the unit file", () => {
  it("are saved and loaded with the 'Mech", () => {
    const record = { ...bipedRecord(), pilotSpas: spas };
    const read = fromMechFile(sorted(toMechFile(record)));
    expect(read.ok && read.record.pilotSpas).toEqual(spas);
  });

  it("are absent from a unit that has none", () => {
    const read = fromMechFile(sorted(toMechFile(bipedRecord())));
    expect(read.ok && "pilotSpas" in read.record).toBe(false);
  });

  it("keep an id this version does not know, and leave off an entry with the wrong shape without losing the unit", () => {
    const stored = { ...bipedRecord(), pilotSpas: [{ id: "from-a-later-version" }, { id: 7 }, "dodge", { id: "dodge", points: "x" }, { id: "hopper" }] };
    const read = fromMechFile(sorted(toMechFile(stored as never)));
    expect(read.ok && read.record.pilotSpas).toEqual([{ id: "from-a-later-version" }, { id: "hopper" }]);
    expect(migrated({ ...bipedRecord(), pilotSpas: "nonsense" } as never)).not.toHaveProperty("pilotSpas");
  });

  it("go with an OmniMech chassis, into every configuration, and an edit made on a configuration reaches the chassis", async () => {
    const catalog = await loadCatalog();
    let n = 0;
    const chassis = splitRecord({ ...bipedRecord(), unitType: "omnimech", id: "omni-1", pilotSpas: spas }, [], () => `cfg-${String(++n)}`);
    expect(chassis.pilotSpas).toEqual(spas);
    const first = chassis.configurations[0];
    expect(first && resolveConfiguration(chassis, first.id)?.pilotSpas).toEqual(spas);
    expect(resolveBase(chassis).pilotSpas).toEqual(spas);
    // Chosen with a configuration showing, kept on the chassis; cleared the same way.
    const next = applyEditToDoc(mechOmni, chassis, first?.id ?? "", (r) => editRecord(r, (d) => { d.pilotSpas = [{ id: "dodge" }]; }), catalog);
    expect((next as typeof chassis).pilotSpas).toEqual([{ id: "dodge" }]);
    const cleared = applyEditToDoc(mechOmni, next, first?.id ?? "", (r) => editRecord(r, (d) => { delete d.pilotSpas; }), catalog);
    expect((cleared as typeof chassis).pilotSpas).toBeUndefined();
    // And the chassis file keeps them.
    const read = fromOmniFile(sorted(toOmniFile(chassis)));
    expect(read.ok && read.chassis.pilotSpas).toEqual(spas);
  });
});
