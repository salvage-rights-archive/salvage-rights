// Every design of BCG3025 is built here as the app builds it, and held to its tonnage, to the rules and to a complete card.
import { beforeAll, describe, expect, it } from "vitest";
import { BCG3025_DIGEST, BCG3025_MECHS, BCG3025_VEHICLES } from "../data/bcg3025";
import type { Bcg3025Row } from "../data/bcg3025";
import { convertClassicMech, convertClassicVehicle } from "./as-convert-all";
import type { Bcg3025Digest } from "./bcg3025";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { fanMechOf, isFanMech } from "./fan-mechs";
import { fanVehicleOf, isFanVehicle } from "./fan-vehicles";
import { weights } from "./mech";
import { readDigest } from "./testdata/read-digest";
import { checkVehicle } from "./vehicle/checks";
import { vehicleTally } from "./vehicle/vehicle";

const BLOCKS = ["no-table-row", "no-ammunition-row", "unknown-mount", "jump-equipment", "pv-needs-card", "damage-blocked"];
const PAGE = "http://www.marimo.or.jp/~fgmaster/bcg/original";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
}, 60_000);

/** What is wrong with a card: nothing, or, for a row that says it has none, that it is whole after all. */
const cardFaults = ([, , , , , , , options]: Bcg3025Row, { findings, unit }: ReturnType<typeof convertClassicMech>): string[] => {
  const faults = findings.filter((finding) => BLOCKS.includes(finding.code)).map((finding) => finding.message);
  const whole = faults.length === 0 && (unit.card.pv ?? 0) > 0;
  return options?.noCard === true ? (whole ? ["its card is whole"] : []) : whole ? [] : [...faults, `PV ${String(unit.card.pv)}`];
};

describe("the designs of BCG3025", () => {
  it("have a build each, a name each and no e-mail address", async () => {
    const { mechs, vehicles } = await readDigest<Bcg3025Digest>(BCG3025_DIGEST);
    expect(Object.keys(mechs)).toEqual(BCG3025_MECHS.map((row) => row[0]));
    expect(Object.keys(vehicles)).toEqual(BCG3025_VEHICLES.map((row) => row[0]));
    expect([BCG3025_MECHS.length, BCG3025_VEHICLES.length]).toEqual([278, 40]);
    const names = [...BCG3025_MECHS, ...BCG3025_VEHICLES].map(([, chassis, model]) => `${chassis} ${model}`);
    expect(new Set(names).size).toBe(names.length);
    expect(JSON.stringify([mechs, vehicles, BCG3025_MECHS, BCG3025_VEHICLES])).not.toMatch(/[\w.]+@[\w-]+\.\w+/);
  });

  it("are 'Mechs that weigh what they should, break no rule, have a card and name their page", async () => {
    const wrong: unknown[] = [];
    for (const row of BCG3025_MECHS) {
      const [id, , , tons, page, by, printed, options] = row;
      const record = isFanMech(id) ? await fanMechOf(id, catalog, readDigest) : undefined;
      if (record === undefined) throw new Error(id);
      const total = weights(record, catalog.factsOf).total;
      const errors = runChecks(record, catalog).filter((finding) => finding.level === "error").map((finding) => finding.message);
      const faults = cardFaults(row, convertClassicMech(record, catalog));
      const note = record.notes["overview"] ?? "";
      if (total !== tons - (options?.unused ?? 0) || errors.length > 0 || faults.length > 0 || ![`${PAGE}${page}.htm`, by, printed].every((text) => note.includes(text))) wrong.push([id, total, errors, faults]);
    }
    expect(wrong).toEqual([]);
  });

  it("are vehicles that break no rule, are no more than a ton light, and have a card", async () => {
    const wrong: unknown[] = [];
    for (const row of BCG3025_VEHICLES) {
      const [id, , , tons] = row;
      const record = isFanVehicle(id) ? await fanVehicleOf(id, catalog, readDigest) : undefined;
      if (record === undefined) throw new Error(id);
      const { total } = vehicleTally(record, catalog);
      const errors = checkVehicle(record, catalog).filter((finding) => finding.level === "error" && !/ (?:is|are) not used/.test(finding.message)).map((finding) => finding.message);
      const faults = cardFaults(row, convertClassicVehicle(record, catalog));
      if (total > tons || total <= tons - 1 || errors.length > 0 || faults.length > 0) wrong.push([id, total, errors, faults]);
    }
    expect(wrong).toEqual([]);
  });
});
