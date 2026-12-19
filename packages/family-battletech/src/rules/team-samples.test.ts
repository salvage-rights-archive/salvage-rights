import { describe, expect, it } from "vitest";
import { CURRENT_EDITIONS } from "../data/editions";
import { TEAM_SAMPLES, offersTeamSamples, teamSampleListFor } from "../data/team-samples";
import { acesSamples, sampleUnits } from "./aces-samples";
import { isAcesGame, newAcesGame, unitFromRoster } from "./aces-game";
import type { AcesCard, CommandCard } from "./aces-card";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import { checkAero } from "./aero-checks";
import { checkVehicle } from "./vehicle/checks";
import { weights } from "./mech";
import { vehicleTally } from "./vehicle/vehicle";
import { TEAM_SAMPLE_CARDS } from "./team-sample-cards";
import { isUnofficialUnit, printCard, printRoster } from "./as-print";
import { newAsForce } from "./as-force";
import { unitFindings, unitTitle } from "./as-unit";
import { isConversionCard, TANDEM_ROTOR_RULE, THIN_AIR_RULE, TRANSFORMABLE_CLASS_OF } from "../data/as-conversion";
import { teamSampleCardOf, teamSampleRecordOf, type TeamSampleRecord } from "./team-samples";
import type { MechRecord } from "./mech";
import type { VehicleRecord } from "./vehicle/vehicle";
import type { AeroRecord } from "./aero";

const catalog = await loadCatalog();

describe("the Salvage Rights Archive Team's samples", () => {
  it("builds a Classic record for every mode in both current editions, at Fan-made level, with Conversion Gear on every transformable", () => {
    expect(TEAM_SAMPLES).toHaveLength(19);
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
        if (TRANSFORMABLE_CLASS_OF[spec.unitId] === undefined) {
          expect(gear, spec.id).toBeUndefined();
          continue;
        }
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
    expect(teamSampleListFor("total-warfare")).toHaveLength(18);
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

  it("gives every mode sheet the armour points, weapons, ammunition and heat sinks of the build it belongs to", () => {
    const sheets = TEAM_SAMPLES.filter((spec) => spec.modeSheetOf !== undefined);
    expect(sheets.map((spec) => spec.id).sort()).toEqual(["team-buttress-bts-1-vehicle", "team-glacis-glc-1-vtol", "team-ravelin-rvl-1-vtol", "team-redoubt-rdt-1-shuttle"]);
    const isMech = (record: TeamSampleRecord): record is MechRecord => "chassis" in record;
    const weaponsOf = (record: TeamSampleRecord) => record.mounts.flatMap((mount) => (catalog.byId(mount.equipmentId ?? "")?.kind === "weapon" && !(mount.equipmentId ?? "").startsWith("shield-") ? [mount.equipmentId] : [])).sort(); // shields are the 'Mech's, stowed in flight
    const ammoTonsOf = (record: TeamSampleRecord) => record.mounts.reduce((sum, mount) => {
      const row = catalog.byId(mount.equipmentId ?? "");
      if (row?.kind !== "ammunition") return sum;
      return sum + (!isMech(record) ? (mount.amount ?? 1) : typeof row.tons === "number" ? row.tons : 1);
    }, 0);
    // A Small Craft built as a mode of a 'Mech takes no free armour for its SI: that frame is the build's internal structure.
    const armourOf = (record: TeamSampleRecord) => isMech(record)
      ? Object.values(record.armor).reduce((sum, entry) => sum + (entry?.front ?? 0) + (entry?.rear ?? 0), 0)
      : Object.values(record.armor.points).reduce((sum, points) => sum + points, 0);
    const sinksOf = (record: TeamSampleRecord) => (isMech(record) ? record.chassis.heatSinks.count : record.heatSinks.count);
    for (const spec of sheets) {
      const sheet = teamSampleRecordOf(spec.id, "total-warfare", catalog);
      const build = teamSampleRecordOf(spec.modeSheetOf ?? "", "total-warfare", catalog);
      expect(build.id, spec.id).toBe(spec.modeSheetOf);
      expect(armourOf(sheet), spec.id).toBe(armourOf(build));
      expect(weaponsOf(sheet), spec.id).toEqual(weaponsOf(build));
      expect(ammoTonsOf(sheet), spec.id).toBe(ammoTonsOf(build));
      expect(sinksOf(sheet), spec.id).toBe(sinksOf(build));
      const findings = "motive" in sheet ? checkVehicle(sheet, catalog) : checkAero(sheet as AeroRecord, catalog);
      const weight = findings.filter((finding) => finding.check === "weight");
      expect(weight.map((finding) => finding.level), spec.id).toEqual(["note"]);
    }
  });

  it("matches half-ton machine gun ammo to the machine guns on every vehicle sheet", () => {
    for (const spec of TEAM_SAMPLES.filter((one) => one.family === "vehicle")) {
      const findings = checkVehicle(teamSampleRecordOf(spec.id, "total-warfare", catalog) as VehicleRecord, catalog);
      expect(findings.filter((finding) => /no weapon on the unit|no ammunition on the unit/.test(finding.message)), spec.id).toEqual([]);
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
      expect(unit?.mode).toBe(spec.mode === "" ? undefined : spec.mode);
      expect(unit?.notes).toContain("UNOFFICIAL");
    }
  });

  it("converts every transformable mode with the unofficial CONV ability, a mode label, no findings and an UNOFFICIAL printed card", () => {
    const units = sampleUnits();
    for (const spec of TEAM_SAMPLES) {
      const card = teamSampleCardOf(spec.id, catalog);
      const unit = units.find((one) => one.id === `sample-${spec.id}`);
      expect(card.rulesLevel, spec.id).toBe("fan-made");
      const transformable = TRANSFORMABLE_CLASS_OF[spec.unitId] !== undefined;
      expect(isConversionCard(card.card), spec.id).toBe(transformable);
      expect(card.card.specials.some((s) => s.code === "CONV"), spec.id).toBe(transformable);
      expect(unitFindings(card), spec.id).toEqual([]);
      expect(unitFindings(unit!), spec.id).toEqual([]);
      expect(card.mode, spec.id).toBe(spec.mode === "" ? undefined : spec.mode);
      expect(unitTitle(card), spec.id).toContain(card.mode ?? "");
      expect(isUnofficialUnit(card), spec.id).toBe(true);
      const printed = printCard(unit!, 4);
      expect(printed.unofficial, spec.id).toBe(true);
      expect(printed.title, spec.id).toContain(card.mode ?? "");
      expect(printed.specialsFit.more, spec.id).toBe(false);
      expect(card.notes, spec.id).toContain("UNOFFICIAL");
      expect(card.notes, spec.id).toContain(TRANSFORMABLE_CLASS_OF[spec.unitId] === "vtolam" ? "VTOLAM" : "rule");
      const flies = (spec.family === "vehicle" && spec.motive === "vtol") || TRANSFORMABLE_CLASS_OF[spec.unitId] === "vtolam";
      expect(card.notes?.includes(THIN_AIR_RULE.name), spec.id).toBe(flies);
    }
  });

  it("puts all nineteen team cards in a readable Alpha Strike force and its printed roster", () => {
    const units = sampleUnits().filter((u) => u.id.startsWith("sample-team-"));
    expect(units).toHaveLength(19);
    const force = { ...newAsForce("team-force", "Team force"), members: units.map((u) => ({ unitId: u.id, skill: 4 })) };
    const roster = printRoster(force, new Map(units.map((u) => [u.id, u])));
    expect(roster.rows).toHaveLength(19);
    expect(roster.missing).toBe(0);
    expect(roster.total).toBeGreaterThan(0);
    expect(roster.rows.every((r) => r.unofficial)).toBe(true);
    expect(new Set(roster.rows.map((r) => r.title)).size).toBeGreaterThanOrEqual(15);
  });

  it("sets up an Aces game with all nineteen team cards on a side", () => {
    const units = sampleUnits();
    const team = units.filter((u) => u.id.startsWith("sample-team-"));
    const records = acesSamples("2026-01-01T00:00:00Z");
    const cards = records.filter((r): r is AcesCard => r.kind === "aces-card");
    const commands = records.filter((r): r is CommandCard => r.kind === "aces-command");
    const game = newAcesGame({
      id: "team-game",
      name: "Team transformables",
      seed: 7,
      at: "2026-01-01T00:00:00Z",
      player: { units: team.map((u) => unitFromRoster(u)) },
      automated: { units: [unitFromRoster(units[0]!)] },
      cards,
      commandCards: commands,
    });
    expect(isAcesGame(game)).toBe(true);
    expect(game.sides.player.units).toHaveLength(19);
    expect(game.sides.player.units.filter((u) => u.card.specials.some((s) => s.code === "CONV"))).toHaveLength(15);
    expect(game.sides.player.units.map((u) => u.name).filter((name) => name.includes("mode")).length).toBe(14);
  });

  it("builds the Barbican as a 60-ton tandem-rotor VTOL transport with the thin-air house rule on its sheet and card", () => {
    const record = teamSampleRecordOf("team-barbican-brb-1", "total-warfare", catalog) as VehicleRecord;
    expect(record.motive).toBe("vtol");
    expect(record.tons).toBe(60);
    expect(record.mounts.filter((mount) => mount.equipmentId === "tandem-rotor-is")).toHaveLength(1);
    expect(checkVehicle(record, catalog).filter((finding) => finding.check === "weight")).toEqual([]);
    expect(record.notes.notes).toContain("Thin atmosphere: -1 Cruising MP instead of -2");
    const card = teamSampleCardOf("team-barbican-brb-1", catalog);
    expect(card.notes).toContain(THIN_AIR_RULE.name);
    expect(card.notes).toContain(TANDEM_ROTOR_RULE.name);
    expect(card.card.specials.map((special) => special.raw)).toEqual(expect.arrayContaining(["IT4", "CT15", "TNDM"]));
    // The tandem rotor is a VTOL rotor layout: another motive type may not mount it.
    const hover = { ...record, motive: "hover" as const };
    expect(checkVehicle(hover, catalog).some((finding) => finding.message === "A tandem rotor is for VTOLs only.")).toBe(true);
  });

  it("builds our versions of two unfinished Solaris7 designs at their printed tonnage, and says whose idea each was", () => {
    for (const [id, tons, name] of [["team-duke-duk-1sr", 55, "Tigershark"], ["team-mash-truck-mk-ivsr", 51, "ammoman"]] as const) {
      const record = teamSampleRecordOf(id, "total-warfare", catalog) as VehicleRecord;
      expect([id, record.tons, vehicleTally(record, catalog).total]).toEqual([id, tons, tons]);
      expect(record.notes["notes"]).toContain(name);
      expect(teamSampleCardOf(id, catalog).notes).toContain(name);
    }
    // Four theaters: the core unit's one and three added.
    expect(teamSampleCardOf("team-mash-truck-mk-ivsr", catalog).card.specials.map((special) => special.raw)).toEqual(expect.arrayContaining(["MASH4", "IT4", "CT12"]));
  });

  it("builds our version of a Land-Air 'Mech no book's slots can hold, with the original's armor", () => {
    const id = "team-perigrine-falcon-pgfl-1sr";
    const record = teamSampleRecordOf(id, "total-warfare", catalog) as MechRecord;
    expect([record.configuration, weights(record, catalog.factsOf).total, record.chassis.heatSinks]).toEqual(["lam", 55, { type: "double", count: 10 }]);
    expect(Object.values(record.armor).reduce((sum, entry) => sum + (entry?.front ?? 0) + (entry?.rear ?? 0), 0)).toBe(184);
    const card = teamSampleCardOf(id, catalog);
    expect(card.notes).toContain("User B.");
    expect(card.card.specials.map((special) => special.code)).toEqual(expect.arrayContaining(["LAM", "ECM"]));
  });

  it("keeps Conversion Gear on offer as fan-made custom content for Mechs, vehicles and Small Craft", () => {
    const row = catalog.all().find((one) => one.id === "conversion-gear-is");
    expect(row?.rulesLevel).toBe("fan-made");
    expect(row?.units).toEqual(expect.arrayContaining(["mech", "vehicle", "smallcraft"]));
  });
});
