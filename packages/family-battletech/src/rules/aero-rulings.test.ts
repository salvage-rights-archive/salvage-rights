// Owner rulings of 2026-12-09 on aerospace units: the tactical computers (IO:AE pp. 139-141, 215), capital missile launchers on WarShips, and which
// checks are errors because a printed rule settles them. The units are made up.
import { beforeAll, describe, expect, it } from "vitest";
import { newAeroRecord, vessel } from "./aero";
import type { AeroRecord } from "./aero";
import type { AeroType } from "../data/aero";
import { aeroCost } from "./aero-bv";
import { checkAero } from "./aero-checks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const unit = (unitType: AeroType, tons: number, over: Partial<AeroRecord> = {}): AeroRecord => ({
  ...newAeroRecord({ id: "u", chassis: "Test Hull", model: "TH", unitType, tons, safeThrust: 3, year: 3075 }, "tw-tm-so"),
  ...over,
});
const computer = (unitType: AeroType, tons: number, equipmentId: string, drones?: number) =>
  unit(unitType, tons, { mounts: [{ id: "m", equipmentId, name: equipmentId, arc: "NO", ...(drones === undefined ? {} : { amount: drones }) }] });
const weighed = (record: AeroRecord) => {
  const tally = vessel(record, catalog)!.tally;
  return { tons: tally.lines.find((l) => /equipment/i.test(l.label))?.tons, unknown: tally.unknown.filter((u) => u === "m") };
};

describe("the tactical computers", () => {
  const ATAC = "autonomous-tactical-analysis-computer-is";
  const DTAC = "direct-tactical-analysis-control-system-is";

  it("are Inner Sphere, Experimental rows with the book's dates", () => {
    expect(catalog.byId(ATAC)).toMatchObject({ techBase: "inner-sphere", rulesLevel: "experimental", availability: [{ from: 2705, to: 2780 }] });
    expect(catalog.byId(DTAC)).toMatchObject({ techBase: "inner-sphere", rulesLevel: "experimental", availability: [{ from: 3072, to: 3078 }, { from: 3082 }] });
  });

  it("weigh a share of the unit and 150 tons for each drone directed", () => {
    expect(weighed(computer("warship", 500_000, ATAC))).toEqual({ tons: 10_000, unknown: [] });
    expect(weighed(computer("warship", 500_000, ATAC, 4))).toEqual({ tons: 10_600, unknown: [] });
    expect(weighed(computer("warship", 500_000, DTAC, 3))).toEqual({ tons: 15_450, unknown: [] });
    expect(weighed(computer("space-station", 100_000, DTAC))).toEqual({ tons: 3_000, unknown: [] });
    expect(weighed(computer("dropship", 4_000, ATAC, 1))).toEqual({ tons: 230, unknown: [] });
  });

  it("hold the autonomous computer's base weight to 50,000 tons, before the drones", () => {
    expect(weighed(computer("warship", 2_500_000, ATAC, 2)).tons).toBe(50_300);
  });

  it("cost 100,000 and 50,000 C-bills a ton", () => {
    const cost = (record: AeroRecord) => aeroCost(record, catalog)?.lines.find((l) => l.label === catalog.byId(record.mounts[0]!.equipmentId!)?.name)?.cost;
    expect(cost(computer("warship", 500_000, ATAC, 4))).toBe(100_000 * 10_600);
    expect(cost(computer("warship", 500_000, DTAC, 3))).toBe(50_000 * 15_450);
  });

  it("say on a DropShip that the text allows it and the table does not", () => {
    for (const id of [ATAC, DTAC]) {
      const found = checkAero(computer("dropship", 4_000, id), catalog).filter((f) => f.message.includes("table"));
      expect(found.map((f) => f.level), id).toEqual(["note"]);
      expect(checkAero(computer("warship", 500_000, id), catalog).filter((f) => f.message.includes("table")), id).toEqual([]);
    }
  });
});

describe("capital missile launchers", () => {
  it("are offered to WarShips as well as DropShips", () => {
    const rows = ["killer-whale", "white-shark", "barracuda", "ar-10-launcher"].flatMap((n) => [`${n}-is`, `${n}-clan`]);
    for (const id of [...rows, "kraken-t-is", "killer-whale-t-is", "white-shark-t-is", "barracuda-t-is", "screen-launcher-is"]) {
      expect(catalog.byId(id)?.units, id).toEqual(expect.arrayContaining(["dropship", "ship"]));
    }
    for (const n of ["killer-whale", "white-shark", "barracuda"]) {
      for (const side of ["is", "clan"]) expect(catalog.byId(`ammo-ar-10-${n}-${side}`)?.units).toEqual(expect.arrayContaining(["dropship", "ship"]));
    }
  });
});

describe("checks a printed rule does not settle are warnings", () => {
  const doors = (record: AeroRecord) => checkAero(record, catalog).filter((f) => f.check === "doors" && f.message.includes("door")).map((f) => [f.level, f.message]);

  it("a cargo or battle armor bay without a door warns; a bay carrying other units is still an error (TechManual p. 196)", () => {
    const soft = unit("dropship", 4_000, { bays: [{ kind: "cargo", capacity: 100, doors: 0 }, { kind: "battle-armor-is", capacity: 4, doors: 0 }] });
    expect(doors(soft).map(([level]) => level)).toEqual(["warning"]);
    const hard = unit("dropship", 4_000, { bays: [{ kind: "cargo", capacity: 100, doors: 0 }, { kind: "mech", capacity: 4, doors: 0 }] });
    const found = doors(hard);
    expect(found.map(([level]) => level).sort()).toEqual(["error", "warning"]);
    expect(found.find(([level]) => level === "error")?.[1]).toMatch(/^mech needs a door/);
  });

  it("a docking hardpoint before the K-F boom warns", () => {
    const early = unit("warship", 500_000, { year: 2372, systems: { "docking-hardpoint": 2 } });
    expect(checkAero(early, catalog).filter((f) => f.message.includes("not built before")).map((f) => f.level)).toEqual(["warning"]);
  });

  it("collars on a station under 50,000 tons stay an error (TO:AUE p. 116)", () => {
    const small = unit("space-station", 12_000, { systems: { "docking-hardpoint": 2 } });
    expect(checkAero(small, catalog).filter((f) => f.check === "systems" && f.message.includes("collar")).map((f) => f.level)).toEqual(["error"]);
  });
});

describe("fighter ammunition in the fuselage", () => {
  const inFuselage = (equipmentId: string) =>
    checkAero(unit("aerospace-fighter", 50, { mounts: [{ id: "m", equipmentId, name: equipmentId, arc: "FU" }] }), catalog).filter((f) => f.check === "arcs").map((f) => f.level);

  it("is where TechManual (p. 195) puts it, so nothing warns; a weapon there still does", () => {
    expect(inFuselage("ammo-ac-5-is")).toEqual([]);
    expect(inFuselage("medium-laser-is")).toEqual(["warning"]);
  });
});
