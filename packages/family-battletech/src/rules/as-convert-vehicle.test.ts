import { describe, expect, it } from "vitest";
import { DEFAULT_EDITION } from "../data/editions";
import { PLEIADES_DESIGNS, pleiadesDesignId } from "../data/pleiades-designs";
import { convertClassicVehicle } from "./as-convert-all";
import { convertVehicleArmor, convertVehicleMovement, convertVehicleStructure } from "./as-convert-vehicle";
import { formatMove, formatSpecials, parseDamage } from "./as-unit";
import { loadCatalog } from "./catalog";
import { pleiadesDesignOf } from "./pleiades-designs";
import { newVehicleRecord } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";

const catalog = await loadCatalog();
const convert = (name: string) => {
  const spec = PLEIADES_DESIGNS.find((one) => one.name === name);
  if (spec === undefined || spec.family !== "vehicle") throw new Error(`missing vehicle ${name}`);
  const record = pleiadesDesignOf(pleiadesDesignId(spec), DEFAULT_EDITION, catalog) as VehicleRecord;
  return convertClassicVehicle(record, catalog);
};

describe("Combat Vehicle Alpha Strike conversion (ASC pp. 91-101)", () => {
  it("converts Pleiades Mechworks vehicles to Combat Vehicle cards with their motive codes", () => {
    const dart = convert("Dart SCT");
    expect(dart.unit.card).toMatchObject({ type: "CV", size: 1, tmm: 4, armor: 2, structure: 1, ov: 0 });
    expect(formatMove(dart.unit.card.move ?? [])).toBe('24"g');
    expect(dart.unit.card.damage).toEqual({ s: null, m: null, l: null });
    expect(formatSpecials(dart.unit.card.specials ?? [])).toContain("IT1");
    expect(formatSpecials(dart.unit.card.specials ?? [])).toContain("ENE");
    expect(dart.unit.card.pv).toBe(12);

    const cyclone = convert("Cyclone");
    expect(cyclone.unit.card).toMatchObject({ type: "CV", size: 1, tmm: 3, armor: 4, structure: 2 });
    expect(formatMove(cyclone.unit.card.move ?? [])).toBe('14"h');
    expect(formatSpecials(cyclone.unit.card.specials ?? [])).toContain("ARTTC-1");
    expect(formatSpecials(cyclone.unit.card.specials ?? [])).toContain("EE");
    expect(cyclone.unit.card.pv).toBe(20);

    const lugger = convert("Lugger Repair VTOL");
    expect(lugger.unit.card).toMatchObject({ type: "CV", size: 1, tmm: 1, armor: 1, structure: 2 });
    expect(formatMove(lugger.unit.card.move ?? [])).toBe('8"v');
    expect(formatSpecials(lugger.unit.card.specials ?? [])).toContain("BAR");
    expect(lugger.unit.card.role).toBeNull();

    const weasel = convert("Weasel");
    expect(weasel.unit.card).toMatchObject({ type: "CV", size: 1, tmm: 3, armor: 1, structure: 1 });
    expect(formatMove(weasel.unit.card.move ?? [])).toBe('14"t');
    expect(weasel.unit.card.damage?.s).toEqual(parseDamage("0*").ok ? { value: 0, minimal: true } : null);
    expect(formatSpecials(weasel.unit.card.specials ?? [])).toContain("PNT1");

    const bullseye = convert("Bullseye BST-1");
    expect(bullseye.unit.card).toMatchObject({ type: "CV", size: 1, tmm: 2, armor: 3, structure: 1 });
    expect(formatMove(bullseye.unit.card.move ?? [])).toBe('12"t');
    expect(bullseye.unit.card.damage?.s).toEqual({ value: 1 });
    expect(bullseye.unit.card.damage?.m).toEqual({ value: 1 });
    expect(bullseye.unit.card.damage?.l).toBeNull();
    expect(formatSpecials(bullseye.unit.card.specials ?? [])).toBe("ENE, TUR(1/1/0)");
    expect(bullseye.unit.card.pv).toBe(13);
  });

  it("counts every hit location for structure and armor, and applies the vehicle motive code", () => {
    const manteuffel = newVehicleRecord({ id: "tank", editionId: DEFAULT_EDITION, chassis: "Manteuffel", model: "", motive: "tracked", techBase: "inner-sphere", tons: 70, cruise: 4, rulesLevel: "standard" });
    manteuffel.turret = true;
    manteuffel.engine = { type: "standard" };
    manteuffel.armor = { type: "standard", tons: 10, points: { f: 30, l: 20, r: 20, b: 20, t: 30 } };
    manteuffel.heatSinks = { count: 10 };
    expect(convertVehicleStructure(manteuffel).value).toBe(4);
    expect(convertVehicleArmor(manteuffel).value).toBe(4);
    expect(convertVehicleMovement(manteuffel, catalog).value?.move).toEqual([{ inches: 8, mode: "t" }]);
    expect(manteuffel.name.chassis).toBe("Manteuffel");
  });
});
