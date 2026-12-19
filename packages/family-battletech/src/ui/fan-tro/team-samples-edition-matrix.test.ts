// Section 9 of docs/fan-tro-transformables.md is the edition offering matrix. This test reads that section and checks it
// against the real builder choices: the unit types an edition builds, its vehicle motives, its tripod and superheavy rules,
// and the AeroTech Small Craft type. It also builds every offered sample under every edition and checks the records.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_AERO_EDITION } from "../../data/aero";
import { ALL_EDITIONS, CURRENT_EDITIONS } from "../../data/editions";
import { buildsUnitType, rulesetOf } from "../../data/rulesets";
import { TEAM_SAMPLES, teamSampleListFor, teamSampleOfferedIn } from "../../data/team-samples";
import { SUPER_HEAVY, motiveOf } from "../../data/vehicle";
import type { MotiveId } from "../../data/vehicle";
import { configurationChoices, equipmentAvailable, superheavyMechOffered } from "../../rules/availability";
import { checkAero } from "../../rules/aero-checks";
import { loadCatalog } from "../../rules/catalog";
import { runChecks } from "../../rules/checks";
import { levelAtLeast } from "../../rules/levels";
import { teamSampleRecordOf } from "../../rules/team-samples";
import { checkVehicle } from "../../rules/vehicle/checks";
import { vehicleMotivesFor } from "../../rules/vehicle/availability";
import { isSuperHeavy, newVehicleRecord } from "../../rules/vehicle/vehicle";
import type { AeroRecord } from "../../rules/aero";
import type { MechRecord } from "../../rules/mech";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import { typesAt } from "../aero/edit";
import { offeredEquipment } from "../vehicle/edit";

const catalog = await loadCatalog();
const doc = readFileSync(resolve(process.cwd(), "docs/fan-tro-transformables.md"), "utf8");
const section9 = doc.slice(doc.indexOf("## 9."));
const chassis = [...new Set(TEAM_SAMPLES.map((spec) => spec.chassis))];

/** The rows of the first table under a section 9 heading, without its header and separator. */
function tableRows(heading: string): string[][] {
  const start = section9.indexOf(heading);
  if (start < 0) throw new Error(`section 9 is missing ${heading}`);
  const after = section9.slice(start + heading.length);
  const end = after.search(/\n#{2,3} /);
  const block = end < 0 ? after : after.slice(0, end);
  return block
    .split("\n")
    .filter((line) => line.trim().startsWith("|"))
    .map((line) => line.trim().slice(1, -1).split("|").map((cell) => cell.trim()))
    .slice(2);
}

const EDITION_LABELS: readonly [string, string][] = [
  ["Core Rulebook / TechManual (current)", "bcr-tm"],
  ["Total Warfare / TechManual (current)", "total-warfare"],
  ["Master Rules, Revised", "master-rules-revised"],
  ["Master Rules (1998)", "master-rules-1998"],
  ["BattleTech Fourth Edition", "fourth-edition"],
  ["Rules of Warfare (1995)", "rules-of-warfare"],
  ["BattleTech Third Edition", "third-edition"],
  ["The BattleTech Compendium (1990)", "compendium-1990"],
  ["The BattleTech Manual (1987)", "manual-1987"],
  ["BattleTech Second Edition (with CityTech)", "second-edition"],
  ["Battledroids", "battledroids"],
];

const editionOf = (label: string): string => {
  const found = EDITION_LABELS.find(([name]) => label.startsWith(name));
  if (found === undefined) throw new Error(`section 9 names an edition the test does not know: ${label}`);
  return found[1];
};

/** The samples a 9.1 row says the edition offers, read from its third column. */
function expectedSamples(row: readonly string[]): Set<string> {
  const cell = row[2] ?? "";
  if (/\bNone\b/.test(cell)) return new Set();
  if (cell.includes("All seven types and all eight samples")) return new Set(chassis);
  return new Set(chassis.filter((name) => new RegExp(`\\b${name}\\b`).test(cell)));
}

const SHORT_EDITION_LABELS: readonly [string, readonly string[]][] = [
  ["Master Rules, Revised", ["master-rules-revised"]],
  ["Master Rules (1998)", ["master-rules-1998"]],
  ["Rules of Warfare", ["rules-of-warfare"]],
  ["Compendium", ["compendium-1990"]],
  ["Manual", ["manual-1987"]],
  ["Current", CURRENT_EDITIONS],
];

/** The editions a 9.2 cell names, including "Current" for both current editions. */
function editionsIn(text: string): Set<string> {
  const found = new Set<string>();
  for (const [label, ids] of SHORT_EDITION_LABELS) if (text.toLowerCase().includes(label.toLowerCase())) for (const id of ids) found.add(id);
  return found;
}

/** The part of a 9.2 cell that speaks about one sample, where a cell names more than one. */
function segmentFor(text: string, name: string): string {
  const marker = `${name}:`;
  const at = text.indexOf(marker);
  if (at < 0) return text;
  const rest = text.slice(at + marker.length);
  const next = chassis.map((other) => rest.indexOf(`${other}:`)).filter((index) => index >= 0).sort((a, b) => a - b)[0];
  return next === undefined ? rest : rest.slice(0, next);
}

const subject = (editionId: string, configuration = "biped", tons = 50) => ({
  techBase: "inner-sphere" as const,
  year: rulesetOf(editionId).dated ? 3152 : null,
  rulesLevel: "fan-made" as const,
  editionId,
  unitType: "mech" as const,
  configuration,
  tons,
});

const canBuildMech = (editionId: string, configuration: string, tons: number): boolean => {
  if (!buildsUnitType(editionId, "mech")) return false;
  const record = subject(editionId, configuration, tons);
  if (!configurationChoices(record, "").some(([id]) => id === configuration)) return false;
  return tons <= 100 || superheavyMechOffered(record);
};

const canBuildVehicle = (editionId: string, motive: MotiveId, tons: number): boolean => {
  if (!vehicleMotivesFor(editionId, "fan-made").some((row) => row.id === motive)) return false;
  if (tons <= (motiveOf(motive)?.maxTons ?? 0)) return true;
  return isSuperHeavy({ motive, tons, editionId }) && levelAtLeast("fan-made", SUPER_HEAVY.level);
};

const vehicleEquipment = (editionId: string, motive: MotiveId, tons: number, cruise: number): Set<string> => {
  const record = newVehicleRecord({ editionId, motive, tons, cruise, year: rulesetOf(editionId).dated ? 3152 : null, rulesLevel: "fan-made" });
  return new Set(offeredEquipment(record, catalog).map((row) => row.id));
};

const mechEquipment = (editionId: string, configuration: string, tons: number): Set<string> => {
  const record = subject(editionId, configuration, tons);
  return new Set(catalog.all().filter((row) => equipmentAvailable(row, record, catalog)).map((row) => row.id));
};

const hasAll = (wanted: readonly string[], offered: ReadonlySet<string>): boolean => wanted.every((id) => offered.has(id));

/** What the real builder choices allow, sample by sample. */
function builderCanOffer(name: string, editionId: string): boolean {
  switch (name) {
    case "Gabion":
      return (
        canBuildVehicle(editionId, "tracked", 80) &&
        hasAll(["sniper-artillery-is", "machine-gun-is", "ammo-sniper-artillery-is", "ammo-machine-gun-half-is", "case-is", "conversion-gear-is"], vehicleEquipment(editionId, "tracked", 80, 4))
      );
    case "Ravelin":
      return (
        canBuildVehicle(editionId, "vtol", 30) &&
        canBuildMech(editionId, "biped", 30) &&
        hasAll(["medium-laser-is", "srm-4-is", "machine-gun-is", "ammo-srm-4-is", "ammo-machine-gun-half-is", "conversion-gear-is"], vehicleEquipment(editionId, "vtol", 30, 8)) &&
        hasAll(["medium-laser-is", "srm-4-is", "machine-gun-is", "ammo-srm-4-is", "ammo-machine-gun-half-is", "conversion-gear-is"], mechEquipment(editionId, "biped", 30))
      );
    case "Palisade":
      return (
        canBuildVehicle(editionId, "hover", 50) &&
        canBuildVehicle(editionId, "wige", 50) &&
        hasAll(["large-laser-is", "medium-laser-is", "srm-4-is", "ammo-srm-4-is", "conversion-gear-is"], vehicleEquipment(editionId, "hover", 50, 8))
      );
    case "Bartizan":
      return (
        canBuildVehicle(editionId, "vtol", 30) &&
        canBuildVehicle(editionId, "wige", 30) &&
        hasAll(["medium-laser-is", "srm-6-is", "tag-is", "beagle-active-probe-is", "ammo-srm-6-is", "conversion-gear-is"], vehicleEquipment(editionId, "vtol", 30, 8))
      );
    case "Glacis":
      return (
        canBuildVehicle(editionId, "vtol", 60) &&
        canBuildMech(editionId, "biped", 60) &&
        hasAll(["medium-laser-is", "lrm-10-is", "tag-is", "ammo-lrm-10-is", "conversion-gear-is"], vehicleEquipment(editionId, "vtol", 60, 7)) &&
        hasAll(["medium-laser-is", "lrm-10-is", "tag-is", "ammo-lrm-10-is", "conversion-gear-is"], mechEquipment(editionId, "biped", 60))
      );
    case "Buttress":
      return (
        canBuildMech(editionId, "tripod", 80) &&
        canBuildVehicle(editionId, "tracked", 80) &&
        hasAll(["medium-laser-is", "machine-gun-is", "ammo-machine-gun-half-is", "lift-hoist-is", "cargo-standard-is", "conversion-gear-is"], mechEquipment(editionId, "tripod", 80)) &&
        hasAll(["medium-laser-is", "machine-gun-is", "ammo-machine-gun-half-is", "lift-hoist-is", "cargo-standard-is", "conversion-gear-is"], vehicleEquipment(editionId, "tracked", 80, 4))
      );
    case "Moat":
      return (
        canBuildVehicle(editionId, "hydrofoil", 30) &&
        canBuildVehicle(editionId, "submarine", 30) &&
        hasAll(["medium-laser-is", "srm-4-is", "lrm-5-is", "ammo-srm-4-is", "ammo-lrm-5-is", "conversion-gear-is"], vehicleEquipment(editionId, "hydrofoil", 30, 8))
      );
    case "Barbican":
      return (
        canBuildVehicle(editionId, "vtol", 60) &&
        hasAll(["medium-laser-is", "machine-gun-is", "ammo-machine-gun-half-is", "tandem-rotor-is", "compartment-infantry-is", "cargo-standard-is"], vehicleEquipment(editionId, "vtol", 60, 6))
      );
    // The three rebuilt designs are written up by the current rules, so only the current editions have them.
    case "Duke":
      return CURRENT_EDITIONS.includes(editionId) && canBuildVehicle(editionId, "tracked", 55) && hasAll(["er-large-laser-is", "er-medium-laser-is", "small-pulse-laser-is", "machine-gun-is", "streak-srm-4-is", "case-is"], vehicleEquipment(editionId, "tracked", 55, 5));
    case "MASH Truck":
      return CURRENT_EDITIONS.includes(editionId) && canBuildVehicle(editionId, "wheeled", 51) && hasAll(["mash-core-unit-is", "mash-added-theater-is", "paramedic-equipment-is", "compartment-infantry-is", "cargo-standard-is"], vehicleEquipment(editionId, "wheeled", 51, 4));
    // A Land-Air 'Mech of 3067: none is built any more in the year the other samples are from.
    case "Perigrine Falcon":
      return CURRENT_EDITIONS.includes(editionId) && configurationChoices({ ...subject(editionId, "lam", 55), year: 3067 }, "").some(([id]) => id === "lam") && hasAll(["er-medium-laser-is", "medium-pulse-laser-is", "er-small-laser-is", "guardian-ecm-suite-is", "jump-jet-is"], mechEquipment(editionId, "lam", 55));
    case "Redoubt":
      return (
        canBuildMech(editionId, "biped", 150) &&
        superheavyMechOffered(subject(editionId, "biped", 150)) &&
        typesAt({ editionId: DEFAULT_AERO_EDITION, rulesLevel: "fan-made" }).some((row) => row.type === "small-craft") &&
        hasAll(["sniper-artillery-is", "medium-laser-is", "ammo-sniper-artillery-is", "cargo-standard-is", "conversion-gear-is", "transformable-bay-infantry-foot-is", "transformable-quarters-steerage-is", "cargo-liquid-is"], mechEquipment(editionId, "biped", 150))
      );
    default:
      return false;
  }
}

const sorted = (values: Iterable<string>): string[] => [...values].sort();

describe("section 9 edition matrix", () => {
  it("matches the 9.1 edition rows against the real builder choices", () => {
    for (const row of tableRows("### 9.1 By edition")) {
      const editionId = editionOf(row[0] ?? "");
      const expected = expectedSamples(row);
      const actual = new Set(chassis.filter((name) => builderCanOffer(name, editionId)));
      expect(sorted(actual), editionId).toEqual(sorted(expected));
    }
  });

  it("matches the 9.2 unit-type rows against the real builder choices", () => {
    const expected = new Map(chassis.map((name) => [name, new Set<string>()]));
    for (const row of tableRows("### 9.2 By unit type")) {
      for (const name of chassis.filter((one) => (row[1] ?? "").includes(one))) {
        for (const editionId of editionsIn(segmentFor(row[3] ?? "", name))) expected.get(name)?.add(editionId);
      }
    }
    for (const name of chassis) {
      const actual = new Set(ALL_EDITIONS.map((edition) => edition.id).filter((editionId) => builderCanOffer(name, editionId)));
      expect(sorted(actual), name).toEqual(sorted(expected.get(name) ?? []));
    }
  });

  it("offers each sample in the editions section 9 names, and no other", () => {
    const expectedByEdition = new Map(tableRows("### 9.1 By edition").map((row) => [editionOf(row[0] ?? ""), expectedSamples(row)]));
    for (const edition of ALL_EDITIONS) {
      const expected = expectedByEdition.get(edition.id) ?? new Set<string>();
      const rows = teamSampleListFor(edition.id);
      const expectedRows = TEAM_SAMPLES.filter((spec) => spec.family !== "aero" && expected.has(spec.chassis)).map((spec) => spec.id);
      expect(rows.map((row) => row.id), edition.id).toEqual(expectedRows);
      for (const spec of TEAM_SAMPLES.filter((one) => expected.has(one.chassis))) {
        expect(teamSampleOfferedIn(spec.unitId, edition.id), `${edition.id} ${spec.unitId}`).toBe(true);
        const record = teamSampleRecordOf(spec.id, edition.id, catalog);
        const errors = spec.family === "mech" ? runChecks(record as MechRecord, catalog) : spec.family === "vehicle" ? checkVehicle(record as VehicleRecord, catalog) : checkAero(record as AeroRecord, catalog);
        expect(errors.filter((finding) => finding.level === "error"), `${edition.id} ${spec.id}`).toEqual([]);
      }
      for (const spec of TEAM_SAMPLES.filter((one) => !expected.has(one.chassis))) {
        expect(teamSampleOfferedIn(spec.unitId, edition.id), `${edition.id} ${spec.unitId}`).toBe(false);
        expect(() => teamSampleRecordOf(spec.id, edition.id, catalog), `${edition.id} ${spec.id}`).toThrow();
      }
    }
    expect(CURRENT_EDITIONS.every((editionId) => teamSampleListFor(editionId).length === TEAM_SAMPLES.filter((spec) => spec.family !== "aero").length)).toBe(true);
  });
});
