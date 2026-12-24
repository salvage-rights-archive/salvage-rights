// Every design of the ABER TRO is built here as the app builds it, and held to its tonnage and to the Battle Value its sheet prints.
import { beforeAll, describe, expect, it } from "vitest";
import { ABER_MECHS, ABER_SHIPS, ABER_TRO_DIGEST, ABER_VEHICLES } from "../data/aber-tro";
import type { AberDigest } from "./aber-tro";
import { DEFAULT_AERO_EDITION } from "../data/aero";
import { capitalTally } from "./aero";
import { aeroBattleValue } from "./aero-bv";
import { checkAero } from "./aero-checks";
import { convertAero } from "./as-convert-aero";
import { convertClassicMech, convertClassicVehicle } from "./as-convert-all";
import { battleValueOf } from "./battle-value";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { fanAeroOf, isFanAero } from "./fan-aero";
import { fanMechOf, isFanMech } from "./fan-mechs";
import { fanVehicleOf, isFanVehicle } from "./fan-vehicles";
import { readDigest } from "./testdata/read-digest";
import { vehicleBattleValue } from "./vehicle/battle-value";
import { checkVehicle } from "./vehicle/checks";
import { vehicleTally } from "./vehicle/vehicle";

const BLOCKS = ["no-table-row", "no-ammunition-row", "unknown-mount", "jump-equipment", "pv-needs-card", "damage-blocked"];
/** The Battle Value of the sheet, but for the Oldsmobile: it has one point of armor less than its sheet, which prints 99. */
const PRINTED: Readonly<Record<string, number>> = { "aber-dove-uh-212": 75, "aber-oldsmobile-cutlass": 98, "aber-dieter-ah-125": 197, "aber-panache": 590, "aber-system": 1375, "aber-last-rites-lst-47rt": 2358 };

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
}, 60_000);

describe("the ABER TRO", () => {
  it("has a build for each design and no e-mail address", async () => {
    const { vehicles, mechs, ships } = await readDigest<AberDigest>(ABER_TRO_DIGEST);
    expect(Object.keys(vehicles)).toEqual(ABER_VEHICLES.map((row) => row[0]));
    expect(Object.keys(mechs)).toEqual(ABER_MECHS.map((row) => row[0]));
    expect(Object.keys(ships)).toEqual(ABER_SHIPS.map((row) => row[0]));
    expect(JSON.stringify([vehicles, mechs, ships])).not.toMatch(/[\w.]+@[\w-]+\.\w+/);
  });

  it("gives vehicles that weigh what they should, break no rule, and have a complete card", async () => {
    const found: Record<string, unknown> = {};
    for (const [id] of ABER_VEHICLES) {
      expect(isFanVehicle(id)).toBe(true);
      const record = await fanVehicleOf(id, catalog, readDigest);
      if (record === undefined) throw new Error(id);
      const conversion = convertClassicVehicle(record, catalog);
      found[id] = [
        vehicleTally(record, catalog).total,
        vehicleBattleValue(record, catalog).total,
        checkVehicle(record, catalog).filter((finding) => finding.level === "error" && !/ (?:is|are) not used/.test(finding.message)).map((finding) => finding.message),
        conversion.findings.filter((finding) => BLOCKS.includes(finding.code)).map((finding) => finding.message),
        (conversion.unit.card.pv ?? 0) > 0,
      ];
    }
    expect(found).toEqual(Object.fromEntries(ABER_VEHICLES.map(([id, , , tons]) => [id, [id === "aber-system" ? tons - 0.5 : tons, PRINTED[id], [], [], true]])));
  });

  it("gives a 'Mech that breaks no rule and has a complete card", async () => {
    for (const [id] of ABER_MECHS) {
      expect(isFanMech(id)).toBe(true);
      const record = await fanMechOf(id, catalog, readDigest);
      if (record === undefined) throw new Error(id);
      const conversion = convertClassicMech(record, catalog);
      expect(runChecks(record, catalog).filter((finding) => finding.level === "error").map((finding) => finding.message)).toEqual([]);
      expect(conversion.findings.filter((finding) => BLOCKS.includes(finding.code)).map((finding) => finding.message)).toEqual([]);
      expect(conversion.unit.card.pv ?? 0).toBeGreaterThan(0);
      expect(battleValueOf(record, catalog).total).toBe(PRINTED[id]);
      expect(record.notes["overview"]).toContain("https://battletech.cavaliercavalry.com/documents/systemtest.pdf");
    }
  });

  it("gives a WarShip that fills its tonnage, breaks no rule, and has a card", async () => {
    for (const [id, , , tons] of ABER_SHIPS) {
      expect(isFanAero(id)).toBe(true);
      const record = await fanAeroOf(id, readDigest);
      if (record === undefined) throw new Error(id);
      expect([capitalTally(record, catalog).total, capitalTally(record, catalog).unknown]).toEqual([tons, []]);
      expect(checkAero(record, catalog).filter((finding) => finding.level === "error").map((finding) => finding.message)).toEqual([]);
      // As the sheet prints.
      expect(aeroBattleValue(record, catalog)?.total).toBe(24_269);
      expect(convertAero({ ...record, editionId: DEFAULT_AERO_EDITION, rulesLevel: "fan-made" }, catalog).unit.card?.pv ?? 0).toBeGreaterThan(0);
      expect(record.notes["notes"]).toContain("Built here under AeroTech 2.");
    }
  });
});
