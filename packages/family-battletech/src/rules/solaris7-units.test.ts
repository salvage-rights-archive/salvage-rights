// Every design of the old Solaris7 armories that the lists offer is built here as the app builds it: at its tonnage, within its weight or at what the house rule keeps, with every item
// known, and with a complete Alpha Strike card exactly where the list says so.
import { beforeAll, describe, expect, it } from "vitest";
import { SOLARIS7_UNITS } from "../data/solaris7-units";
import type { Solaris7OmniFile } from "../data/solaris7-fighter-files";
import type { Solaris7UnitFile } from "../data/solaris7-unit-files";
import { convertClassicMech } from "./as-convert-all";
import { battleValueOf } from "./battle-value";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import type { Catalog } from "./catalog";
import { solaris7OmniRow } from "./solaris7-omnis";
import { loadSheets } from "./solaris7-sheets";
import { solaris7MechOf, unitFileText } from "./solaris7-units";
import { layout, weights } from "./mech";
import { readDigest } from "./testdata/read-digest";

let catalog: Catalog;
const SOLARIS7_UNIT_FILES: Record<string, Solaris7UnitFile> = {};
const OMNIS: Record<string, Solaris7OmniFile> = {};
beforeAll(async () => {
  catalog = await loadCatalog();
  for (const row of SOLARIS7_UNITS) {
    const sheets = await loadSheets(row, readDigest);
    Object.assign(SOLARIS7_UNIT_FILES, sheets.mechs);
    Object.assign(OMNIS, sheets.omnis);
  }
}, 60_000);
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

  it("build at their tonnage, over it only where the house rule keeps that, with a complete card exactly where the list says", async () => {
    const wrong: unknown[] = [];
    for (const [id, chassis, model, tons, , , card] of SOLARIS7_UNITS) {
      const record = await solaris7MechOf(id, catalog, readDigest);
      if (record === undefined) throw new Error(id);
      const conversion = convertClassicMech(record, catalog);
      const complete = (conversion.unit.card.pv ?? 0) > 0 && !conversion.findings.some((finding) => BLOCKS.includes(finding.code));
      const weight = weights(record, catalog.factsOf).total ?? Infinity;
      const { conflicts, unplaced, overflow } = layout(record, catalog.factsOf);
      const misplaced = conflicts.length + unplaced.length + overflow.length;
      const unknown = record.mounts.filter((mount) => mount.equipmentId === undefined).length;
      // A layout of an OmniMech comes out of its chassis, with the marks it has there.
      const omni = solaris7OmniRow(id)?.[0];
      const file = SOLARIS7_UNIT_FILES[id];
      const [marks, unused] = (omni === undefined ? file : OMNIS[omni]?.layouts[id]) ?? ["", 0];
      const { over = 0, kept = [] } = omni === undefined ? (file?.[9] ?? {}) : { over: record.asDesigned?.overTons, kept: record.asDesigned?.kept };
      const atWeight = over > 0 ? Math.abs(weight - tons - over) < 0.011 : weight <= tons && weight >= tons - unused - 0.011;
      const ok = record.id === (omni === undefined ? id : `${omni}:${id}`) && record.editionId === (omni === undefined ? file?.[7] : OMNIS[omni]?.doc.editionId) && record.name.chassis === chassis && record.name.model === model && record.tons === tons && complete === (card === 1) && atWeight && unknown === 0 && (misplaced === 0 || kept.length > 0);
      if (!ok) wrong.push([id, record.name.chassis, record.name.model, record.tons, weight, over, unused, complete, unknown, misplaced]);
      // The note on a unit must own up to every error the checks will show.
      const errors = runChecks(record, catalog).filter((finding) => finding.level === "error" && !finding.message.startsWith("This 'Mech needs a year"));
      expect([id, marks.includes("y"), marks.includes("r")]).toEqual([id, record.year === null, errors.length > 0]);
      expect([id, record.rulesLevel, "source" in record]).toEqual([id, "fan-made", false]);
    }
    expect(wrong).toEqual([]);
  }, 120_000);

  it("come to the Battle Value their pages print, under the book each was built for", async () => {
    const printed: readonly (readonly [string, number])[] = [
      // Master Rules, Revised, 2003 to 2008.
      ["solaris7-448", 3131], ["solaris7-4461", 1412], ["solaris7-8674", 1059], ["solaris7-8997", 1749],
      // The current rules, 2007 to 2014.
      ["solaris7-8618", 1030], ["solaris7-18920", 1482],
    ];
    const ours = await Promise.all(printed.map(async ([id]) => {
      const record = await solaris7MechOf(id, catalog, readDigest);
      return [id, record === undefined ? 0 : battleValueOf(record, catalog).total];
    }));
    expect(ours).toEqual(printed);
  });

  it("say when they were posted and by which rules they are built", async () => {
    expect((await solaris7MechOf("solaris7-16353", catalog, readDigest))?.notes["overview"]).toMatch(/Posted on \d+ \w+ 20\d\d, and built here under the current rules\./);
    // A book that does not say when, and a page nobody archived.
    const bear = (await solaris7MechOf("solaris7-bay-nb-blodig-bjorn-a", catalog, readDigest))?.notes["overview"];
    expect(bear).toContain("Built here under the current rules.");
    expect(bear).toMatch(/Source: https:\/\/battletechfanon\./);
    // Its page prints its heat sinks as "10 [20]": with ten double ones it fits the book of its own day.
    const venom = await solaris7MechOf("solaris7-8096", catalog, readDigest);
    expect(venom?.notes["overview"]).toMatch(/Posted on 22 March 2007, and built here under Master Rules, Revised\./);
    expect(venom?.chassis.heatSinks).toEqual({ type: "double", count: 10 });
  });

  it("is nothing for another id", async () => {
    expect(await solaris7MechOf("atlas", catalog, readDigest)).toBeUndefined();
  });
});
