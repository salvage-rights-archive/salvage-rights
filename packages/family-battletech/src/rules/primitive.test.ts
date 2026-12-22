import { describe, expect, it } from "vitest";
import { AMMUNITION } from "../data/equipment/ammunition";
import { OTHER } from "../data/equipment/other";
import { WEAPONS } from "../data/equipment/weapons";
import { createCatalog, expand } from "./catalog";
import { runChecks } from "./checks";
import { unitCost } from "./cost";
import { levelItems } from "./levels";
import { equipmentAvailable, partAvailable, typeAvailable } from "./availability";
import { toMtf } from "./megamek/mtf-write";
import { fromMtf } from "./mordel-files";
import { editRecord, engineRatingOf, freeHeatSinks, newRecord, weights } from "./mech";
import type { MechRecord, Mount } from "./mech";

const catalog = createCatalog(expand([...WEAPONS, ...AMMUNITION, ...OTHER]));

// The worked example of IO:AE printed pp.117-118: Charles' 100-ton Mackie, walking 3, a 300-rated engine built as a 360, 20 tons of primitive armor (214 points).
const mackie = (patch: Partial<MechRecord> = {}): MechRecord => {
  const record = newRecord({ chassis: "Mackie", model: "MSK-5S", tons: 100, walk: 3, techBase: "inner-sphere", configuration: "biped", year: 2445, rulesLevel: "advanced", unitType: "primitive-mech" }, "classic", "mackie");
  record.armor = { HD: { front: 9 }, CT: { front: 31, rear: 10 }, LT: { front: 20, rear: 10 }, RT: { front: 20, rear: 10 }, LA: { front: 24 }, RA: { front: 24 }, LL: { front: 28 }, RL: { front: 28 } };
  return { ...record, ...patch };
};
const messages = (record: MechRecord) => runChecks(record, catalog).filter((f) => f.level === "error").map((f) => f.message);
const mountAt = (id: string, equipmentId: string, location: Mount["location"], slot: number): Mount => ({ id, equipmentId, name: id, techBase: "inner-sphere", location, slot });

describe("a Primitive 'Mech", () => {
  it("builds its engine as the rating times 1.2 and weighs the Mackie as the book does: engine 33, gyro 4, cockpit 5, structure 10, armor 20 (and 4 more checks, each labelled in the body)", () => {
    // builds its engine as the rating times 1.2 and weighs the Mackie as the book does: engine 33, gyro 4, cockpit 5, structure 10, armor 20
    {
      expect(engineRatingOf(mackie())).toBe(360);
      const lines = Object.fromEntries(weights(mackie(), catalog.factsOf).lines.map((l) => [l.label, l.tons]));
      expect(lines).toMatchObject({ Engine: 33, Gyro: 4, Cockpit: 5, Structure: 10, Armor: 20 });
      expect(mackie().chassis).toMatchObject({ cockpit: "primitive", armorType: "primitive", structure: "standard" });
    }
    // starts an IndustrialMech's primitive version with its own cockpit and commercial armor, and costs the musculature at 1,000 a ton
    {
      const record = newRecord({ chassis: "Digger", model: "D-1", tons: 40, walk: 2, techBase: "inner-sphere", configuration: "biped", year: 2360, rulesLevel: "advanced", unitType: "primitive-industrialmech" }, "classic", "digger");
      expect(record.chassis).toMatchObject({ cockpit: "primitive-industrial", armorType: "commercial", structure: "industrial" });
      expect(unitCost(record, catalog).lines.find((l) => l.label === "Musculature")?.cost).toBe(40_000);
    }
    // prices a Primitive BattleMech's cockpit as the standard one, 200,000 (IO:AE p.117, TechManual p.277; owner ruling 2026-12-03), and an IndustrialMech's at the table's 50,000
    {
      const cockpit = (record: MechRecord) => unitCost(record, catalog).lines.find((l) => l.label.startsWith("Cockpit"))?.cost;
      expect(cockpit(mackie())).toBe(200_000);
      const digger = newRecord({ chassis: "Digger", model: "D-1", tons: 40, walk: 2, techBase: "inner-sphere", configuration: "biped", year: 2360, rulesLevel: "advanced", unitType: "primitive-industrialmech" }, "classic", "digger");
      expect(cockpit(digger)).toBe(50_000);
    }
    // buys a Primitive BattleMech's armor at 5,000 a ton (IO:AE p.215) and a Primitive IndustrialMech's commercial armor at 3,000 a ton (TechManual p.278)
    {
      const armorLine = (record: MechRecord) => {
        const tons = weights(record, catalog.factsOf).lines.find((l) => l.label === "Armor")!.tons ?? 0;
        return { tons, cost: unitCost(record, catalog).lines.find((l) => l.label.startsWith("Armor"))?.cost };
      };
      const big = armorLine(mackie());
      expect(big.cost).toBe(5_000 * big.tons);
      const digger = newRecord({ chassis: "Digger", model: "D-1", tons: 40, walk: 2, techBase: "inner-sphere", configuration: "biped", year: 2360, rulesLevel: "advanced", unitType: "primitive-industrialmech" }, "classic", "digger");
      digger.armor = { HD: { front: 9 }, CT: { front: 20, rear: 6 }, LT: { front: 14, rear: 4 }, RT: { front: 14, rear: 4 }, LA: { front: 10 }, RA: { front: 10 }, LL: { front: 14 }, RL: { front: 14 } };
      const small = armorLine(digger);
      expect(small.tons).toBeGreaterThan(0);
      expect(small.cost).toBe(3_000 * small.tons);
    }
    // is checked: Inner Sphere, a biped or quad, no modern parts, no jumping before 2464, nothing introduced after 2500
    expect(messages(mackie())).toEqual([]);
    expect(messages(editRecord(mackie(), (d) => void (d.techBase = "clan"))).some((m) => m.includes("is Inner Sphere"))).toBe(true);
    expect(messages(editRecord(mackie(), (d) => void (d.configuration = "tripod"))).some((m) => m.includes("biped or a quad"))).toBe(true);
    expect(messages(editRecord(mackie(), (d) => void (d.chassis.structure = "endo-steel"))).some((m) => m.includes("Endo Steel structure is not allowed"))).toBe(true);
    expect(messages(editRecord(mackie(), (d) => void (d.chassis.cockpit = "standard"))).some((m) => m.includes("Standard cockpit is not allowed"))).toBe(true);
    expect(messages(editRecord(mackie(), (d) => void d.mounts.push(mountAt("jj", "jump-jet-is", "LL", 4)))).some((m) => m.includes("cannot jump before 2464"))).toBe(true);
    expect(messages(editRecord(mackie({ year: 2480 }), (d) => void d.mounts.push(mountAt("er", "er-large-laser-is", "RA", 4)))).some((m) => m.includes("introduced by 2500"))).toBe(true);
  });

  it("needs Advanced rules and its years: a BattleMech from 2443 (prototype 2439), an IndustrialMech from 2350, both RetroTech after 2520 (and 2 more checks, each labelled in the body)", () => {
    // needs Advanced rules and its years: a BattleMech from 2443 (prototype 2439), an IndustrialMech from 2350, both RetroTech after 2520
    {
      expect(levelItems(mackie(), catalog).find((i) => i.what === "type")?.level).toBe("advanced");
      const subject = (unitType: "primitive-mech" | "primitive-industrialmech", year: number) => ({ techBase: "inner-sphere" as const, year, rulesLevel: "advanced" as const, era: undefined, unitType });
      expect([2438, 2439, 2443, 2521, 3075].map((year) => typeAvailable("primitive-mech", subject("primitive-mech", year)))).toEqual([false, false, true, true, true]); // after 2520 it is built as RetroTech (p.116)
      expect(typeAvailable("primitive-industrialmech", subject("primitive-industrialmech", 2351))).toBe(true);
      expect(typeAvailable("primitive-mech", { ...subject("primitive-mech", 2445), rulesLevel: "standard" })).toBe(false);
    }
    // offers a primitive part to a primitive 'Mech only, and only its own list
    {
      const subject = { ...mackie(), tons: 100 };
      expect(partAvailable("armor", "primitive", subject)).toBe(true);
      expect(partAvailable("armor", "ferro-fibrous", subject)).toBe(false);
      expect(partAvailable("armor", "primitive", { ...subject, unitType: "mech" })).toBe(false);
      expect(partAvailable("engine", "ice", subject)).toBe(true);
    }
    // hides from the picker equipment introduced after 2500 and the improved jump jets
    {
      const subject = { ...mackie({ year: 2480 }), tons: 100 };
      const row = (id: string) => catalog.byId(id)!;
      expect([equipmentAvailable(row("medium-laser-is"), subject, catalog), equipmentAvailable(row("er-large-laser-is"), subject, catalog), equipmentAvailable(row("improved-jump-jet-is"), subject, catalog)]).toEqual([true, false, false]);
    }
  });
});

describe("a RetroTech 'Mech, a Primitive one built after 2520 (IO:AE p.116)", () => {
  const retro = (patch: (d: MechRecord) => void = () => undefined) => editRecord(mackie({ year: 3075 }), patch);

  it("mounts weapons, equipment and jump jets of any era, and no modern armor or structure", () => {
    expect(messages(retro())).toEqual([]);
    expect(messages(retro((d) => void d.mounts.push(mountAt("er", "er-large-laser-is", "RA", 4), mountAt("jj", "improved-jump-jet-is", "LL", 4)))).filter((m) => /primitive/i.test(m))).toEqual([]);
    expect(messages(retro((d) => void (d.chassis.structure = "endo-steel"))).some((m) => m.includes("Endo Steel structure is not allowed"))).toBe(true);
    expect(messages(retro((d) => void (d.chassis.armorType = "ferro-fibrous"))).some((m) => m.includes("armor is not allowed"))).toBe(true);
    const subject = { ...mackie({ year: 3075 }), tons: 100 };
    expect(equipmentAvailable(catalog.byId("er-large-laser-is")!, subject, catalog)).toBe(true);
    expect(partAvailable("armor", "ferro-fibrous", subject)).toBe(false);
  });

  it("takes Clan weapons, their ammunition, Artemis and targeting computers as a Mixed 'Mech after 2850, and no other Clan equipment (IO:AE p.116)", () => {
    const mixed = (year: number, ...ids: string[]) => retro((d) => {
      d.year = year;
      d.techBase = "mixed";
      ids.forEach((id, at) => d.mounts.push({ ...mountAt(`c${String(at)}`, id, "RT", at * 3), techBase: "clan" }));
    });
    const said = (record: MechRecord) => messages(record).filter((m) => /primitive|retrotech|inner sphere;/i.test(m));
    expect(said(mixed(3075, "er-medium-laser-clan", "lrm-10-clan", "ammo-lrm-10-clan", "artemis-iv-clan"))).toEqual([]);
    expect(said(mixed(3075, "ecm-suite-clan")).join()).toMatch(/Clan equipment other than weapons/);
    expect(said(mixed(2850)).join()).toMatch(/is Inner Sphere/);
    expect(said(editRecord(mixed(3075), (d) => void (d.techBase = "clan"))).join()).toMatch(/is Inner Sphere/);
    const subject = { ...mixed(3075), tons: 100 };
    const offered = (id: string) => equipmentAvailable(catalog.byId(id)!, subject, catalog);
    expect(["er-medium-laser-clan", "artemis-iv-clan", "targeting-computer-clan", "ecm-suite-clan"].map(offered)).toEqual([true, true, true, false]);
    expect(["single", "double-clan"].map((key) => partAvailable("heatSink", key, subject))).toEqual([true, false]);
    // the IndustrialMech too
    const digger = newRecord({ chassis: "Digger", model: "D-2", tons: 40, walk: 2, techBase: "mixed", configuration: "biped", year: 3075, rulesLevel: "advanced", unitType: "primitive-industrialmech" }, "classic", "digger");
    expect(said(digger)).toEqual([]);
    expect(typeAvailable("primitive-industrialmech", digger)).toBe(true);
    expect(typeAvailable("primitive-industrialmech", { ...digger, year: 2700 })).toBe(false);
  });

  it("has the weight-free heat sinks of its engine type, as any Primitive 'Mech has: ten for fusion, five for fission, one for a fuel cell, none for internal combustion (TechManual p.71)", () => {
    const sinks = (type: string) => freeHeatSinks({ unitType: "primitive-mech", chassis: { ...mackie().chassis, engine: { type, rating: 300 } } });
    expect(["standard", "fission", "fuel-cell", "ice"].map(sinks)).toEqual([10, 5, 1, 0]);
  });
});

describe("a Primitive 'Mech in a .mtf file", () => {
  const read = (text: string) => {
    let n = 0;
    const result = fromMtf(text, catalog, "total-warfare", "2026-12-22T00:00:00Z", () => `id-${String((n += 1))}`);
    if (!result.ok) throw new Error(result.message);
    return result;
  };

  it("is written with the raised engine rating MegaMek keeps, and read back as the Primitive 'Mech it was, with the rating of its speed", () => {
    const { text } = toMtf(mackie(), catalog);
    expect(text).toMatch(/^engine:360 Fusion Engine/m);
    expect(text).toMatch(/^cockpit:Primitive Cockpit$/m);
    const { record } = read(text);
    expect([record.unitType, record.techBase, record.chassis.engine.rating, record.chassis.cockpit, record.chassis.armorType]).toEqual(["primitive-mech", "inner-sphere", 300, "primitive", "primitive"]);
    expect(weights(record, catalog.factsOf).total).toBe(weights(mackie(), catalog.factsOf).total);
  });

  it("reads a Primitive IndustrialMech, a file that gives the unraised rating, and one with no walking speed", () => {
    const digger = newRecord({ chassis: "Digger", model: "D-1", tons: 40, walk: 2, techBase: "inner-sphere", configuration: "biped", year: 2360, rulesLevel: "advanced", unitType: "primitive-industrialmech" }, "classic", "digger");
    const back = read(toMtf(digger, catalog).text).record;
    expect([back.unitType, back.chassis.engine.rating, back.chassis.cockpit]).toEqual(["primitive-industrialmech", 80, "primitive-industrial"]);
    const { text } = toMtf(mackie(), catalog);
    expect(read(text.replace(/^engine:360/m, "engine:300")).record.chassis.engine.rating).toBe(300);
    expect(read(text.replace(/^walk mp:.*$/m, "")).record.chassis.engine.rating).toBe(300);
  });

  it("reads and writes a Mixed RetroTech 'Mech with Clan weapons", () => {
    const made = mackie({ year: 3075, techBase: "mixed" });
    made.mounts.push({ ...mountAt("er", "er-medium-laser-clan", "RT", 0), techBase: "clan" });
    const { record } = read(toMtf(made, catalog).text);
    expect([record.unitType, record.techBase, record.chassis.engine.rating, record.mounts.map((m) => m.equipmentId)]).toEqual(["primitive-mech", "mixed", 300, ["er-medium-laser-clan"]]);
  });

  it("gives a dumper the cargo beside it, which no .mtf names, so that it weighs its share (TechManual p.243)", () => {
    const digger = newRecord({ chassis: "Digger", model: "D-1", tons: 40, walk: 2, techBase: "inner-sphere", configuration: "biped", year: 2360, rulesLevel: "advanced", unitType: "primitive-industrialmech" }, "classic", "digger");
    digger.mounts.push({ ...mountAt("cargo", "cargo-standard-is", "RT", 0), amount: 4 }, { ...mountAt("dumper", "dumper-is", "RT", 4), linkedTo: "cargo" });
    const back = read(toMtf(digger, catalog).text).record;
    expect(weights(back, catalog.factsOf).total).toBe(weights(digger, catalog.factsOf).total);
    expect(weights(back, catalog.factsOf).lines.find((l) => l.label.startsWith("Dumper"))?.tons).toBe(0.5);
  });

  it("says so when the engine and the speed do not agree, and leaves a standard 'Mech's rating alone", () => {
    const { text } = toMtf(mackie(), catalog);
    const odd = read(text.replace(/^engine:360/m, "engine:340"));
    expect(odd.record.chassis.engine.rating).toBe(300);
    expect(odd.notes.join(" ")).toMatch(/engine rated 340.*speed of 3 needs one built as a 360/);
    const plain = newRecord({ chassis: "Plain", model: "P-1", tons: 50, walk: 4, techBase: "inner-sphere", configuration: "biped", year: 3025, rulesLevel: "standard", unitType: "mech" }, "classic", "plain");
    const same = read(toMtf(plain, catalog).text).record;
    expect([same.unitType, same.chassis.engine.rating]).toEqual(["mech", 200]);
  });
});
