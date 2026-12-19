// Every design of the old Solaris7 armories that the lists offer is built here as the app builds it: at its tonnage, within its weight, with every item
// known, and with a complete Alpha Strike card exactly where the list says so.
import { beforeAll, describe, expect, it } from "vitest";
import { SOLARIS7_UNITS } from "../data/solaris7-units";
import { SOLARIS7_UNIT_FILES } from "../data/solaris7-unit-files";
import { convertClassicMech } from "./as-convert-all";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import type { Catalog } from "./catalog";
import { solaris7MechOf, unitFileText } from "./solaris7-units";
import { layout, weights } from "./mech";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const BLOCKS = ["no-table-row", "no-ammunition-row", "unknown-mount", "jump-equipment", "pv-needs-card", "damage-blocked"];

describe("the Solaris7 armories' 'Mechs", () => {
  it("have one unit file each and no e-mail address", () => {
    expect(new Set(SOLARIS7_UNITS.map((row) => row[0])).size).toBe(SOLARIS7_UNITS.length);
    expect(Object.keys(SOLARIS7_UNIT_FILES).sort()).toEqual(SOLARIS7_UNITS.map((row) => row[0]).sort());
    expect(JSON.stringify([SOLARIS7_UNITS, SOLARIS7_UNIT_FILES])).not.toMatch(/[\w.]+@[\w-]+\.\w+/);
  });

  it("unpack to the lines of a unit file", () => {
    expect(unitFileText(["x", "Atlas", "A", 100, "", [], 1], "Head:\n-*2\nSensors")).toBe("chassis:Atlas\nmodel:A\n\nHead:\n-Empty-\n-Empty-\nSensors\n");
  });

  it("build at their tonnage, not over it, with a complete card exactly where the list says", async () => {
    const wrong: unknown[] = [];
    for (const [id, chassis, model, tons, , , card] of SOLARIS7_UNITS) {
      const record = await solaris7MechOf(id, "total-warfare", catalog);
      if (record === undefined) throw new Error(id);
      const conversion = convertClassicMech(record, catalog);
      const complete = (conversion.unit.card.pv ?? 0) > 0 && !conversion.findings.some((finding) => BLOCKS.includes(finding.code));
      const weight = weights(record, catalog.factsOf).total ?? Infinity;
      const { conflicts, unplaced, overflow } = layout(record, catalog.factsOf);
      const misplaced = conflicts.length + unplaced.length + overflow.length;
      const unknown = record.mounts.filter((mount) => mount.equipmentId === undefined).length;
      const ok = record.id === id && record.name.chassis === chassis && record.name.model === model && record.tons === tons && complete === (card === 1) && weight <= tons && weight >= tons - 2 && unknown === 0 && misplaced === 0;
      if (!ok) wrong.push([id, record.name.chassis, record.name.model, record.tons, weight, complete, unknown, misplaced]);
      // The note on a unit must own up to every error the checks will show.
      const errors = runChecks(record, catalog).filter((finding) => finding.level === "error");
      const marks = SOLARIS7_UNIT_FILES[id]?.[0] ?? "";
      const yearless = record.year === null ? 1 : 0;
      expect([id, marks.includes("y"), marks.includes("r")]).toEqual([id, yearless === 1, errors.length > yearless]);
      expect([id, record.rulesLevel, "source" in record]).toEqual([id, "fan-made", false]);
    }
    expect(wrong).toEqual([]);
  }, 120_000);

  it("is nothing for another id", async () => {
    expect(await solaris7MechOf("atlas", "total-warfare", catalog)).toBeUndefined();
  });
});
