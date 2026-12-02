import { describe, expect, it } from "vitest";
import { massOf, validateUnit } from "./construction";
import { SAMPLE_UNITS } from "./data";

const unit = (id: string) => {
  const found = SAMPLE_UNITS.find((design) => design.id === id);
  if (!found) throw new Error(`No unit ${id}`);
  return found;
};

const load = (id: string) =>
  unit(id).weapons.map((mounted) => `${mounted.weaponId} x${String(mounted.count)}`);

/** Every 'Mech sheet in David's workbook, by the id we build it under. */
const WORKBOOK_ROSTER = [
  "t3-tyro",
  "outrider",
  "pulsar",
  "f3-janissary",
  "f3-janissary-sabran",
  "revenant-wolf",
  "f1-myrmidon",
  "a3-culverin",
  "fs3-kestrel",
  "fs3-kestrel-b",
  "fs3-kestrel-k",
  "fs3r-bloodhawk",
  "fs3ra-asura",
  "f4-erinyes",
  "fs2-black-harrier",
  "p3-riptide",
  "as3-leviathan",
] as const;

describe("canon loadouts", () => {
  it("has a record for every 'Mech sheet in the workbook", () => {
    for (const id of WORKBOOK_ROSTER) {
      expect(SAMPLE_UNITS.some((design) => design.id === id), id).toBe(true);
    }
  });

  it("builds every sample unit inside its budget", () => {
    for (const design of SAMPLE_UNITS) {
      expect(validateUnit(design), `${design.id}: ${JSON.stringify(validateUnit(design))}`).toEqual(
        [],
      );
    }
  });

  it("gives Cassie's custom Janissary the loadout Jastrow inventories (ch. 21)", () => {
    const design = unit("f3-janissary-sabran");
    expect(design.mass).toBe(55);
    expect(load("f3-janissary-sabran")).toEqual([
      "plasma-blade x2",
      "light-laser x4",
      "short-range-missiles x2",
    ]);
    // The war club the custom replaced is gone, and nothing invented stands in its place.
    expect(load("f3-janissary-sabran")).not.toContain("war-club x1");
  });

  it("builds the workbook Janissary to its sheet weights (5 t accelerator, 4x2 t lasers, 1 t flamer, 5 t club)", () => {
    expect(load("f3-janissary")).toEqual([
      "plasma-accelerator x1",
      "light-laser x4",
      "flamethrower x1",
      "war-club x1",
    ]);
    // 19 t of armament on a 55 t chassis: it has to fit, and it has to leave room for a mission load.
    expect(massOf(unit("f3-janissary"))).toBeLessThanOrEqual(55);
    expect(massOf(unit("f3-janissary"))).toBeGreaterThan(50);
  });

  it("keeps chapter 16's autocannon Janissary as its own record", () => {
    expect(load("f3-janissary-autocannon")).toEqual([
      "plasma-blade x1",
      "war-club x1",
      "light-autocannon x4",
    ]);
  });

  it("builds the retired Black Harrier from its sheet (85 t, two LD-6s, ten LRMs)", () => {
    expect(load("fs2-black-harrier")).toEqual([
      "heavy-laser x2",
      "long-range-missiles x2",
      "anti-missile x1",
    ]);
    expect(unit("fs2-black-harrier").mass).toBe(85);
  });

  it("fields the Megaera with the prototype's canon armament (ch. 19)", () => {
    expect(load("yf4-megaera")).toEqual(["short-range-missiles x2", "rotary-autocannon x1"]);
    expect(unit("yf4-megaera").mass).toBe(50);
  });

  it("fits Cassie's plasma shield generator and charges it to the budget", () => {
    const design = unit("f3-janissary-sabran");
    expect(design.equipment?.map((fitted) => fitted.equipmentId)).toContain(
      "plasma-shield-generator",
    );
    const stripped = { ...design, equipment: [] };
    expect(massOf(design) - massOf(stripped)).toBeCloseTo(2, 5);
    expect(validateUnit(design)).toEqual([]);
  });

  it("leaves the training Tyro unarmed, like the simulator does (ch. 24)", () => {
    const design = unit("t3-tyro-training");
    expect(design.mass).toBe(35);
    expect(design.weapons).toEqual([]);
    expect(massOf(design)).toBeLessThanOrEqual(35);
  });
});
