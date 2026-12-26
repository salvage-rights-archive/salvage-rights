// The Fan units page's groups, held to the units' own records.
import { beforeAll, describe, expect, it } from "vitest";
import { UNIT_KIND_IDS } from "../../data/unit-kinds";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { fanMechOf, fanOmniMechOf } from "../../rules/fan-mechs";
import { fanSupportOf } from "../../rules/fan-support";
import { fanOmniVehicleOf, fanVehicleOf } from "../../rules/fan-vehicles";
import { pleiadesDesignOf } from "../../rules/pleiades-designs";
import { sampsonDesignOf } from "../../rules/sampson-designs";
import { teamSampleRecordOf } from "../../rules/team-samples";
import { readDigest } from "../../rules/testdata/read-digest";
import { FAN_UNITS, groupFanUnits } from "./fan-units";
import type { FanUnit } from "./fan-units";
import { UNIT_GROUPS, groupOfKind, kindOf, kindOfChassis } from "./unit-homes";
import type { UnitKind } from "./unit-homes";

const EDITION = "total-warfare";
const BUILT = ["'Mech", "Vehicle", "Support vehicle"];
interface Facts {
  readonly unitType?: string;
  readonly configuration?: string;
  readonly motive?: string;
}
let catalog: Catalog;
const read = new Map<string, Promise<unknown>>();
const digest = <T,>(id: string): Promise<T> => {
  const held = read.get(id) ?? readDigest<T>(id);
  read.set(id, held);
  return held as Promise<T>;
};

async function factsOf(unit: FanUnit): Promise<Facts | undefined> {
  if (unit.id.startsWith("team-")) return teamSampleRecordOf(unit.id, EDITION, catalog) as Facts;
  if (unit.id.startsWith("pleiades-")) return pleiadesDesignOf(unit.id, EDITION, catalog) as Facts;
  if (unit.id.startsWith("sampson-")) return sampsonDesignOf(unit.id, EDITION, catalog) as Facts;
  if (unit.type === "Support vehicle") return fanSupportOf(unit.id, catalog) as Facts | undefined;
  if (unit.type === "Vehicle") {
    const omni = unit.omni === undefined ? undefined : await fanOmniVehicleOf(unit.omni, digest);
    return (omni?.chassis.base ?? (await fanVehicleOf(unit.id, catalog, digest))) as Facts | undefined;
  }
  const omni = unit.omni === undefined ? undefined : await fanOmniMechOf(unit.omni, catalog, digest);
  return (omni?.chassis.base ?? (await fanMechOf(unit.id, catalog, digest))) as Facts | undefined;
}

const MOTIVE: Readonly<Record<string, UnitKind>> = { vtol: "VTOLs", wige: "WiGEs", airship: "Airships", naval: "Surface", hydrofoil: "Surface", submarine: "Subsurface" };
/** Its record says "naval", and its page a missile submarine. */
const BY_NAME: Readonly<Record<string, UnitKind>> = { "solaris7-bay-support-akula": "Subsurface" };
function expected(unit: FanUnit, { unitType, configuration, motive }: Facts): UnitKind {
  const named = BY_NAME[unit.id];
  if (named !== undefined) return named;
  if (unit.type === "'Mech") {
    if (configuration?.includes("lam") === true) return "LAMs";
    if (configuration === "quadvee") return "QuadVees";
    return unitType === "industrialmech" ? "IndustrialMechs" : "BattleMechs";
  }
  return MOTIVE[motive ?? ""] ?? (unit.type === "Vehicle" ? "Combat Vehicles" : "Support Vehicles");
}

beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("where a fan unit goes", () => {
  it("follows how each built 'Mech and vehicle is made and moves", async () => {
    const units = FAN_UNITS.filter((unit) => BUILT.includes(unit.type) && unit.mordel === undefined && unit.base !== true);
    const wrong: string[] = [];
    for (const unit of units) {
      const facts = await factsOf(unit);
      if (facts === undefined) wrong.push(`${unit.id}: no record`);
      else if (kindOf(unit) !== expected(unit, facts)) wrong.push(`${unit.id}: ${kindOf(unit)}, its record says ${expected(unit, facts)}`);
    }
    expect(units.length).toBeGreaterThan(1000);
    expect(wrong).toEqual([]);
  }, 60_000);

  it("lists only units there are, each once", () => {
    const listed = Object.values(UNIT_KIND_IDS).flat();
    const known = new Set(FAN_UNITS.map((unit) => unit.id));
    expect(listed.filter((id) => !known.has(id))).toEqual([]);
    expect(new Set(listed).size).toBe(listed.length);
  });

  it("gives every type a home of its own, and leaves only mordel.net's vehicles unsorted", () => {
    expect([...new Set(FAN_UNITS.filter((unit) => kindOf(unit) === "Vehicles").map((unit) => `${unit.type} ${unit.mordel === undefined ? "here" : "on mordel.net"}`))]).toEqual(["Vehicle on mordel.net"]);
  });

  it("puts a unit that changes group under Special, and one that stays in its group with it", () => {
    const home = (chassis: string) => {
      const group = groupFanUnits(FAN_UNITS).find((one) => one.chassis === chassis && one.type === "Transforming unit");
      if (group === undefined) throw new Error(`no ${chassis}`);
      return `${groupOfKind(kindOfChassis(group))}: ${kindOfChassis(group)}`;
    };
    expect(["Redoubt", "Ravelin", "Glacis", "Palisade", "Bartizan", "Buttress", "Moat"].map(home)).toEqual([
      "Special: VTOLAMs and SLAMs",
      "Special: VTOLAMs and SLAMs",
      "Special: VTOLAMs and SLAMs",
      "Special: Other converters",
      "Air: VTOLs",
      "Ground: QuadVees",
      "Wet Navy: Subsurface",
    ]);
  });

  it("splits no chassis over two groups", () => {
    const split = groupFanUnits(FAN_UNITS).flatMap((group) => {
      const kinds = new Set(group.models.filter((unit) => unit.base !== true).map(kindOf).filter((kind) => kind !== "Vehicles"));
      return kinds.size > 1 ? [`${group.chassis}: ${[...kinds].join(", ")}`] : [];
    });
    expect(split).toEqual([]);
  });

  it("names every kind once", () => {
    const kinds = UNIT_GROUPS.flatMap((group) => group.kinds as readonly string[]);
    expect(new Set(kinds).size).toBe(kinds.length);
  });
});
