// What Interstellar Operations: Alternate Eras prints for a Land-Air 'Mech's bomb bays and fuel (p. 108): up to 20 bays, each 1 ton and 1 slot in a left or right torso;
// extra fuel in whole tons of one slot each. Bays and tanks are for Land-Air 'Mechs alone.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount } from "./fixtures";
import type { MechRecord } from "./mech";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const lamWith = (configuration: "lam" | "bimodal-lam" | "biped", mounts: MechRecord["mounts"]): MechRecord => ({
  ...bipedRecord({ techBase: "inner-sphere", tons: 50, configuration }),
  chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 250 } },
  mounts: [...Array.from({ length: 5 }, (_, i) => mount(`jj${String(i)}`, "jump-jet-is", "LL", i + 1)), ...mounts],
});
const bays = (n: number, location: "LT" | "RT" | "CT" | "LA") => Array.from({ length: n }, (_, i) => mount(`bb-${location}-${String(i)}`, "lam-bomb-bay-is", location, i + 1));
const found = (record: MechRecord) => runChecks(record, catalog).filter((f) => f.check === "lam").map((f) => f.message);

describe("a Land-Air 'Mech's bomb bays and fuel tanks (Interstellar Operations: Alternate Eras p. 108)", () => {
  it("accepts 20 bays in the side torsos, one slot each", () => {
    expect(found(lamWith("lam", [...bays(10, "LT"), ...bays(10, "RT")]))).toEqual([]);
  });
  it("refuses a twenty-first bay", () => {
    expect(found(lamWith("lam", [...bays(11, "LT"), ...bays(10, "RT")]))).toEqual([expect.stringContaining("at most 20 bomb bays")]);
  });
  it("puts bays in a left or right torso only", () => {
    expect(found(lamWith("lam", bays(1, "CT")))).toEqual([expect.stringContaining("left or right torso")]);
    expect(found(lamWith("bimodal-lam", bays(1, "LA")))).toEqual([expect.stringContaining("left or right torso")]);
  });
  it("leaves bays and fuel tanks to Land-Air 'Mechs", () => {
    expect(found(lamWith("biped", [...bays(1, "LT"), mount("ft", "lam-fuel-tanks-is", "CT", 5)]))).toEqual([expect.stringContaining("LAM Bomb Bay"), expect.stringContaining("LAM Fuel Tanks")].map((m) => m));
  });
  it("accepts extra fuel in a center torso slot", () => {
    expect(found(lamWith("lam", [mount("ft", "lam-fuel-tanks-is", "CT", 5)]))).toEqual([]);
  });
});
