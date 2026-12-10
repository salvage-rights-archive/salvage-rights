// What the building editor does to a record when it is made mobile and its motive system, power system, MP, linkages and armor are set (Tactical Operations: Advanced Units & Equipment pp. 75-82).
import { describe, expect, it } from "vitest";
import { building, mobileStructure } from "../../rules/building/fixtures";
import { compactShape } from "../../rules/building/layout";
import { cfBand, classificationChoices, makeMobile, makeStatic, setArmorPoints, setCf, setClassification, setLevels, setMotive, setMp, setRange, setSealed, setType, toggleFuelHex, toggleHex, toggleLinkage, typeChoices } from "./edit";

const fresh = () => mobileStructure({ classification: "fortress", type: "heavy", cf: 90, levels: 3, hexes: 7, motive: "ground", power: "fusion", mp: 1 });

describe("making a building mobile", () => {
  it("turns a one-hex gun emplacement into a mobile Building of two hexes with ground motive, fusion power and 1 MP (pp. 75, 77)", () => {
    const d = building({ classification: "gun-emplacement", type: "heavy", cf: 80, armor: 64 });
    makeMobile(d);
    expect(d.structure).toMatchObject({ classification: "standard", type: "heavy", mobile: { motive: "ground", power: "fusion", mp: 1 }, armor: 0 });
    expect(d.structure?.hexes).toHaveLength(2);
    expect(d.structure?.cf).toBe(80);
  });
  it("keeps a classification a mobile structure may have, and drops a generator and the static options", () => {
    const d = building({ classification: "fortress", type: "heavy", cf: 90, levels: 2, hexes: compactShape(3), options: ["sealed"], armor: 48 });
    d.mounts.push({ id: "g", equipmentId: null, name: "generator", location: "0.0,0.0,0.0", generator: "fusion", size: 3 });
    makeMobile(d);
    expect(d.structure?.classification).toBe("fortress");
    expect(d.structure?.options).toBeUndefined();
    expect(d.mounts).toEqual([]);
    expect(d.structure?.armor).toBe(48);
  });
  it("takes the mobile section off again", () => {
    const d = fresh();
    makeStatic(d);
    expect(d.structure?.mobile).toBeUndefined();
  });
});

describe("the mobile choices", () => {
  it("offers a Building, a Hangar and a Fortress, with the mobile CF bands (p. 76)", () => {
    expect(classificationChoices(true).map((c) => c.label)).toEqual(["Building", "Hangar", "Fortress"]);
    expect(typeChoices("hangar", true).map((t) => [t.id, t.cf])).toEqual([["light", [1, 8]], ["medium", [9, 20]], ["heavy", [21, 45]], ["hardened", [46, 75]]]);
    expect(typeChoices("standard", true).map((t) => t.id)).toEqual(["light", "medium", "heavy"]);
  });
  it("holds CF, levels and hexes to the mobile table when the type, CF or height is changed", () => {
    const d = mobileStructure({ classification: "standard", type: "heavy", cf: 90, levels: 10, hexes: 10, motive: "ground", power: "fusion", mp: 1 });
    setType(d, "light");
    expect(d.structure).toMatchObject({ cf: 15, levels: 5 });
    expect(d.structure?.hexes).toHaveLength(6);
    setCf(d, 500);
    expect(d.structure?.cf).toBe(15);
    setLevels(d, 99);
    expect(d.structure?.levels).toBe(5);
    expect(cfBand(d)).toEqual([1, 15]);
  });
  it("changing a Fortress to a Building drops armor, and a flying Fortress cannot be made: air goes back to ground (p. 76)", () => {
    const d = fresh();
    d.structure!.armor = 40;
    setClassification(d, "standard");
    expect(d.structure?.armor).toBe(0);
    setMotive(d, "air");
    setClassification(d, "fortress");
    expect(d.structure?.mobile?.motive).toBe("ground");
  });
  it("will not make a mobile structure a gun emplacement or a wall", () => {
    const d = fresh();
    setClassification(d, "wall");
    expect(d.structure?.classification).toBe("fortress");
  });
  it("keeps at least two hexes, and relocates linkages out of an uncovered hex", () => {
    const d = mobileStructure({ classification: "standard", type: "light", cf: 10, levels: 1, hexes: 3, motive: "ground", power: "fusion", mp: 1, mobile: { linkages: [compactShape(3)[2] ?? ""] } });
    toggleHex(d, compactShape(3)[2] ?? "");
    expect(d.structure?.hexes).toHaveLength(2);
    expect(d.structure?.mobile?.linkages).toBeUndefined();
    toggleHex(d, compactShape(3)[1] ?? "");
    expect(d.structure?.hexes).toHaveLength(2);
  });
});

describe("motive, power, MP, range and the rest", () => {
  it("holds MP to the motive system's most, in quarter points, never below a quarter (p. 78)", () => {
    const d = fresh();
    setMp(d, 7);
    expect(d.structure?.mobile?.mp).toBe(2);
    setMp(d, 1.3);
    expect(d.structure?.mobile?.mp).toBe(1.25);
    setMp(d, 0);
    expect(d.structure?.mobile?.mp).toBe(0.25);
    setMotive(d, "air");
    setMp(d, 4);
    expect(d.structure?.mobile?.mp).toBe(4);
    setMotive(d, "ground");
    expect(d.structure?.mobile?.mp).toBe(2);
  });
  it("sets range, sealing and linkages, and clears them", () => {
    const d = fresh();
    setRange(d, 700.4);
    expect(d.structure?.mobile?.rangeKm).toBe(700);
    setRange(d, 0);
    expect(d.structure?.mobile?.rangeKm).toBeUndefined();
    setSealed(d, true);
    expect(d.structure?.mobile?.sealed).toBe(true);
    setMotive(d, "submersible");
    expect(d.structure?.mobile?.sealed).toBeUndefined();
    const hex = compactShape(7)[6] ?? "";
    toggleLinkage(d, hex);
    expect(d.structure?.mobile?.linkages).toEqual([hex]);
    toggleLinkage(d, hex);
    expect(d.structure?.mobile?.linkages).toBeUndefined();
    toggleFuelHex(d, hex);
    expect(d.structure?.mobile?.fuelHexes).toEqual([hex]);
  });
  it("takes armor in points up to the CF on a Fortress, not rounded to a ton (p. 82)", () => {
    const d = fresh();
    setArmorPoints(d, 37);
    expect(d.structure?.armor).toBe(37);
    setArmorPoints(d, 400);
    expect(d.structure?.armor).toBe(90);
  });
});
