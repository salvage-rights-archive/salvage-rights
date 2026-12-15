import { describe, expect, it } from "vitest";
import { CURRENT_EDITIONS } from "../data/editions";
import { TEAM_SAMPLES, offersTeamSamples, teamSampleListFor } from "../data/team-samples";
import { sampleUnits } from "./aces-samples";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import { checkAero } from "./aero-checks";
import { checkVehicle } from "./vehicle/checks";
import { TEAM_SAMPLE_CARDS } from "./team-sample-cards";
import { teamSampleCardOf, teamSampleRecordOf } from "./team-samples";
import type { MechRecord } from "./mech";
import type { VehicleRecord } from "./vehicle/vehicle";
import type { AeroRecord } from "./aero";

const catalog = await loadCatalog();

describe("the Salvage Rights Archive Team's samples", () => {
  it("builds a Classic record for every mode in both current editions, at Fan-made level, with its Conversion Gear", () => {
    expect(TEAM_SAMPLES).toHaveLength(15);
    for (const editionId of CURRENT_EDITIONS) {
      for (const spec of TEAM_SAMPLES) {
        const record = teamSampleRecordOf(spec.id, editionId, catalog);
        expect(record.id).toBe(spec.id);
        expect(record.name).toEqual({ chassis: spec.chassis, model: spec.model });
        expect(record.rulesLevel).toBe("fan-made");
        expect(record.year).toBe(spec.year);
        expect(record.official?.status).not.toBe("official");
        if (spec.family === "aero") {
          expect((record as AeroRecord).editionId).toBe("tw-tm-so");
          expect((record as AeroRecord).unitType).toBe("small-craft");
        }
        if (spec.family === "mech") expect((record as MechRecord).tons).toBe(spec.tons);
        if (spec.family === "vehicle") expect((record as VehicleRecord).tons).toBe(spec.tons);
        const gear = record.mounts.find((mount) => mount.equipmentId === "conversion-gear-is");
        expect(gear, spec.id).toBeTruthy();
        expect(gear?.amount).toBeGreaterThanOrEqual(5);
      }
    }
  });

  it("offers all samples only in the current editions, and the older books offer the samples they support", () => {
    expect(offersTeamSamples("total-warfare")).toBe(true);
    expect(offersTeamSamples("bcr-tm")).toBe(true);
    expect(offersTeamSamples("master-rules-revised")).toBe(false);
    expect(offersTeamSamples("fourth-edition")).toBe(false);
    expect(teamSampleListFor("total-warfare")).toHaveLength(14);
    expect(teamSampleListFor("bcr-tm").map((row) => row.id)).toContain("team-gabion-gbn-2s");
    expect(teamSampleListFor("bcr-tm").map((row) => row.id)).toContain("team-buttress-bts-1-mech");
    expect(teamSampleListFor("total-warfare").map((row) => row.id)).not.toContain("team-redoubt-rdt-1-shuttle");
    for (const editionId of ["master-rules-revised", "master-rules-1998", "rules-of-warfare", "compendium-1990"]) {
      expect(teamSampleListFor(editionId).map((row) => row.id), editionId).toEqual([
        "team-gabion-gbn-2s",
        "team-ravelin-rvl-1-vtol",
        "team-ravelin-rvl-1-mech",
        "team-moat-dvb-1-hydrofoil",
        "team-moat-dvb-1-submarine",
      ]);
      expect(teamSampleRecordOf("team-gabion-gbn-2s", editionId, catalog).editionId).toBe(editionId);
    }
    expect(teamSampleListFor("manual-1987").map((row) => row.id)).toEqual([
      "team-ravelin-rvl-1-vtol",
      "team-ravelin-rvl-1-mech",
      "team-moat-dvb-1-hydrofoil",
      "team-moat-dvb-1-submarine",
    ]);
    expect(teamSampleListFor("fourth-edition")).toEqual([]);
    expect(() => teamSampleRecordOf("team-gabion-gbn-2s", "manual-1987", catalog)).toThrow();
    expect(() => teamSampleRecordOf("team-gabion-gbn-2s", "fourth-edition", catalog)).toThrow();
  });

  it("marks the VTOLAM 'Mechs for their folded-rotor paper doll and keeps the Buttress center leg armored", () => {
    for (const id of ["team-ravelin-rvl-1-mech", "team-glacis-glc-1-mech"]) {
      expect((teamSampleRecordOf(id, "total-warfare", catalog) as MechRecord).paperDoll, id).toBe("vtolam");
    }
    const buttress = teamSampleRecordOf("team-buttress-bts-1-mech", "total-warfare", catalog) as MechRecord;
    expect(buttress.armor.CL).toEqual({ front: 28 });
    const armor = Object.values(buttress.armor).reduce((sum, entry) => sum + (entry?.front ?? 0) + (entry?.rear ?? 0), 0);
    expect(armor).toBe(224);
  });

  it("has no rules errors on every built team record sheet", () => {
    for (const spec of TEAM_SAMPLES.filter((one) => one.recordSheet === true)) {
      const record = teamSampleRecordOf(spec.id, "total-warfare", catalog);
      const errors = spec.family === "mech" ? runChecks(record as MechRecord, catalog) : spec.family === "vehicle" ? checkVehicle(record as VehicleRecord, catalog) : checkAero(record as AeroRecord, catalog);
      expect(errors.filter((finding) => finding.level === "error"), spec.id).toEqual([]);
    }
  });

  it("keeps the Alpha Strike card of every variant in step with the live conversion", () => {
    expect(TEAM_SAMPLE_CARDS).toHaveLength(TEAM_SAMPLES.length);
    for (const spec of TEAM_SAMPLES) {
      const entry = TEAM_SAMPLE_CARDS.find((card) => card.id === spec.id);
      expect(entry, spec.id).toBeTruthy();
      expect(entry?.card).toEqual(teamSampleCardOf(spec.id, catalog).card);
    }
  });

  it("puts every team sample in the Aces roster samples, each flagged as a sample", () => {
    const units = sampleUnits();
    for (const spec of TEAM_SAMPLES) {
      const unit = units.find((one) => one.id === `sample-${spec.id}`);
      expect(unit, spec.id).toBeTruthy();
      expect(unit?.sample).toBe(true);
      expect(unit?.card).toEqual(teamSampleCardOf(spec.id, catalog).card);
      expect(unit?.name).toEqual({ chassis: spec.chassis, model: spec.model });
    }
  });

  it("keeps Conversion Gear on offer as fan-made custom content for Mechs, vehicles and Small Craft", () => {
    const row = catalog.all().find((one) => one.id === "conversion-gear-is");
    expect(row?.rulesLevel).toBe("fan-made");
    expect(row?.units).toEqual(expect.arrayContaining(["mech", "vehicle", "smallcraft"]));
  });
});
