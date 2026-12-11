// The Alpha Strike conversion of aerospace units (ASC pp. 91-137, errata v1.6, Converting Heat errata v1.3) and their Point Value (pp. 142-144). The units are
// made up for the tests: the book's worked figures (Rusalka threshold, Merlin threshold, Chaeronea structure, Mjolnir structure, Agamemnon capital armor, the
// 2/2/1 attack factor, the Defense Factor of 1.2 and the Threshold Factor of 16.5) are checked as they are printed; the rest is hand-worked from the page rules.
import { describe, expect, it } from "vitest";
import { aeroConversionDraft, aeroTypeCode, convertAero } from "./as-convert-aero";
import { aeroPointValue } from "./as-pv-aero";
import { formatSpecials, knownSpecial, newAsUnit, parseMove, parseSpecials } from "./as-unit";
import type { AsCard, AsDamage } from "./as-unit";
import { locationsOf, newAeroRecord } from "./aero";
import type { AeroRecord } from "./aero";
import { loadCatalog } from "./catalog";

const catalog = await loadCatalog();
type Mount = [arc: string, id: string, extra?: { aft?: true }];
const mountsOf = (list: Mount[]) => list.map(([arc, equipmentId, extra], i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, arc, ...extra }));
const times = <T>(n: number, item: T): T[] => Array.from({ length: n }, () => item);
const dmgText = (d: AsDamage | undefined | null) => (d === undefined || d === null ? "-" : d.minimal ? "0*" : String(d.value));
const damageOf = (c: Partial<AsCard>) => [c.damage?.s, c.damage?.m, c.damage?.l, c.damage?.e].map(dmgText).join("/");
const specialsOf = (c: Partial<AsCard>) => formatSpecials(c.specials ?? []).split(", ");

function make(unitType: "aerospace-fighter" | "conventional-fighter" | "small-craft" | "dropship" | "jumpship" | "warship" | "space-station", tons: number, thrust: number, build: Partial<AeroRecord> = {}, mounts: Mount[] = [], shape?: "aerodyne" | "spheroid"): AeroRecord {
  const base = newAeroRecord({ id: "t", unitType, tons, safeThrust: thrust, year: 3067, techBase: "inner-sphere", use: "military", ...(shape === undefined ? {} : { shape }) }, "tw-tm-so");
  const armor = { type: "standard", tons: 1, points: Object.fromEntries(locationsOf(base).armor.map((a) => [a, 0])) };
  return { ...base, armor, ...build, mounts: mountsOf(mounts) };
}
const spread = (record: AeroRecord, total: number): AeroRecord => {
  const locs = locationsOf(record).armor;
  const each = Math.floor(total / locs.length);
  const points = Object.fromEntries(locs.map((l, i) => [l, each + (i === 0 ? total - each * locs.length : 0)]));
  return { ...record, armor: { ...record.armor, points } };
};

describe("older editions", () => {
  it("are refused with a finding that says to copy to the current edition first", () => {
    const base = newAeroRecord({ id: "o", unitType: "aerospace-fighter", tons: 50, safeThrust: 5 }, "aerotech2-revised");
    const r = convertAero(base, catalog);
    expect(r.complete).toBe(false);
    expect(r.unit.card).toEqual({});
    expect(r.findings.map((f) => f.code)).toEqual(["edition"]);
    expect(r.findings[0]?.message).toMatch(/copy it to the current edition/);
  });
  it("a record under either current edition is not refused", () => {
    for (const editionId of ["tw-tm-so", "total-warfare", "bcr-tm"]) {
      const base = { ...newAeroRecord({ id: "c", unitType: "aerospace-fighter", tons: 50, safeThrust: 5 }, "tw-tm-so"), editionId };
      expect(convertAero(base, catalog).findings.map((f) => f.code)).not.toContain("edition");
    }
  });
});

describe("both current editions", () => {
  it("a record under either current edition is not refused", () => {
    for (const editionId of ["tw-tm-so", "total-warfare", "bcr-tm"]) {
      const base = { ...newAeroRecord({ id: "c", unitType: "aerospace-fighter", tons: 50, safeThrust: 5 }, "tw-tm-so"), editionId };
      expect(convertAero(base, catalog).findings.map((f) => f.code)).not.toContain("edition");
    }
  });
});

describe("unit type and size class (pp. 91-92)", () => {
  it("names the type, and a DropShip's shape picks DS or DA", () => {
    expect(aeroTypeCode({ unitType: "aerospace-fighter" })).toBe("AF");
    expect(aeroTypeCode({ unitType: "conventional-fighter" })).toBe("CF");
    expect(aeroTypeCode({ unitType: "small-craft", shape: "spheroid" })).toBe("SC");
    expect(aeroTypeCode({ unitType: "dropship", shape: "spheroid" })).toBe("DS");
    expect(aeroTypeCode({ unitType: "dropship", shape: "aerodyne" })).toBe("DA");
    expect(aeroTypeCode({ unitType: "jumpship" })).toBe("JS");
    expect(aeroTypeCode({ unitType: "warship" })).toBe("WS");
    expect(aeroTypeCode({ unitType: "space-station" })).toBe("SS");
    expect(aeroTypeCode({ unitType: "hovercraft" })).toBeNull();
  });

  it("bands by weight: fighters 50 and 75, craft 2,500 and 10,000, JumpShips 100,000 and 300,000, WarShips 500,000, 800,000 and 1,200,000", () => {
    const size = (type: Parameters<typeof make>[0], tons: number, shape?: "aerodyne" | "spheroid") => convertAero(make(type, tons, 3, {}, [], shape), catalog).unit.card.size;
    expect([49, 50, 74, 75].map((t) => size("aerospace-fighter", t))).toEqual([1, 2, 2, 3]);
    expect([2499, 2500, 9999, 10000].map((t) => size("dropship", t, "spheroid"))).toEqual([1, 2, 2, 3]);
    expect([99_999, 100_000, 299_999, 300_000].map((t) => size("jumpship", t))).toEqual([1, 2, 2, 3]);
    expect([499_999, 500_000, 799_999, 800_000, 1_199_999, 1_200_000].map((t) => size("warship", t))).toEqual([1, 2, 2, 3, 3, 4]);
  });
});

describe("Thrust and movement codes (pp. 92-95)", () => {
  it("Thrust is the Safe Thrust; a fighter and an aerodyne are a, a spheroid is p, a JumpShip or station is k at 0.2, a WarShip has no code", () => {
    const move = (r: AeroRecord) => convertAero(r, catalog).unit.card;
    expect(move(make("aerospace-fighter", 50, 8))).toMatchObject({ thrust: 8, move: [{ inches: 8, mode: "a" }], tmm: null });
    expect(move(make("dropship", 3000, 4, {}, [], "aerodyne"))).toMatchObject({ thrust: 4, move: [{ inches: 4, mode: "a" }] });
    expect(move(make("dropship", 3000, 4, {}, [], "spheroid"))).toMatchObject({ thrust: 4, move: [{ inches: 4, mode: "p" }] });
    expect(move(make("small-craft", 200, 5, {}, [], "spheroid"))).toMatchObject({ move: [{ mode: "p" }] });
    expect(move(make("jumpship", 200_000, 0))).toMatchObject({ thrust: 0.2, move: [{ inches: 0.2, mode: "k" }] });
    expect(move(make("space-station", 200_000, 0))).toMatchObject({ thrust: 0.2, move: [{ mode: "k" }] });
    expect(move(make("warship", 600_000, 3, { si: 12 }))).toMatchObject({ thrust: 3, move: [] });
    // The card's Move field reads the station-keeping figure back.
    expect(parseMove('0.2"k')).toEqual({ ok: true, value: [{ inches: 0.2, mode: "k" }] });
  });
});

describe("armor, structure and Threshold (pp. 95-98)", () => {
  it("armor factor over 30 rounded normally; the Rusalka's Armor 7 gives a Threshold of 3 on an aerospace fighter (one arc)", () => {
    const fighter = convertAero(spread(make("aerospace-fighter", 50, 5), 210), catalog).unit.card;
    expect(fighter.armor).toBe(7);
    expect(fighter.threshold).toBe(3);
    expect(convertAero(spread(make("aerospace-fighter", 50, 5), 224), catalog).unit.card.armor).toBe(7);
    expect(convertAero(spread(make("aerospace-fighter", 50, 5), 225), catalog).unit.card.armor).toBe(8);
  });

  it("the Merlin's Armor 29 gives a Threshold of 3 on a unit with four firing arcs", () => {
    const craft = convertAero(spread(make("small-craft", 200, 5, { si: 11 }, [], "aerodyne"), 870), catalog).unit.card;
    expect(craft.armor).toBe(29);
    expect(craft.threshold).toBe(3);
  });

  it("structure is half the Structural Integrity rounded normally for a craft (the Chaeronea's 11 gives 6), 1 for a JumpShip or station, the SI for a WarShip (the Mjolnir's 140)", () => {
    expect(convertAero(make("dropship", 3000, 4, { si: 11 }, [], "spheroid"), catalog).unit.card.structure).toBe(6);
    expect(convertAero(make("jumpship", 200_000, 0), catalog).unit.card.structure).toBe(1);
    expect(convertAero(make("space-station", 200_000, 0), catalog).unit.card.structure).toBe(1);
    expect(convertAero(make("warship", 1_350_000, 4, { si: 140 }), catalog).unit.card.structure).toBe(140);
  });

  it("capital armor is the capital points times 0.33 rounded normally (the Agamemnon's 324 gives 107)", () => {
    const ship = spread(make("warship", 800_000, 3, { si: 20 }), 324);
    expect(convertAero(ship, catalog).unit.card.armor).toBe(107);
  });

  it("ferro-lamellor raises the armor factor by a fifth (rounded up) before the division, and earns CR", () => {
    const record = { ...spread(make("aerospace-fighter", 50, 5), 100), armor: { ...spread(make("aerospace-fighter", 50, 5), 100).armor, type: "ferro-lamellor" } };
    const card = convertAero(record, catalog).unit.card;
    expect(card.armor).toBe(4);
    expect(specialsOf(card)).toContain("CR");
    expect(convertAero(spread(make("aerospace-fighter", 50, 5), 100), catalog).unit.card.armor).toBe(3);
  });

  it("a reflective or reactive armor earns its special and leaves the armor factor alone (errata v1.6)", () => {
    const base = spread(make("aerospace-fighter", 50, 5), 120);
    const card = convertAero({ ...base, armor: { ...base.armor, type: "reactive" } }, catalog).unit.card;
    expect(card.armor).toBe(4);
    expect(specialsOf(card)).toContain("RCA");
  });
});

describe("fighter damage and heat (pp. 99-101, 115-116, errata v1.6 and v1.3)", () => {
  const fighter = (mounts: Mount[], extra: Partial<AeroRecord> = {}) => convertAero(spread(make("aerospace-fighter", 50, 6, { heatSinks: { type: "single", count: 0 }, fuelTons: 5, ...extra }, mounts), 120), catalog);

  it("counts nose and wing weapons and not the rear ones, and rounds the subtotal up", () => {
    const r = fighter([["NO", "medium-laser-is"], ["LW", "medium-laser-is"], ["RW", "medium-laser-is"], ["AF", "medium-laser-is"]]);
    expect(damageOf(r.unit.card)).toBe("2/2/-/-");
    expect(r.unit.card.ov).toBe(0);
  });

  it("a wing weapon that fires aft is a rear weapon", () => {
    const r = fighter([["NO", "medium-laser-is"], ["LW", "medium-laser-is", { aft: true }]]);
    expect(damageOf(r.unit.card)).toBe("1/1/-/-");
    expect(specialsOf(r.unit.card)).toContain("REAR1/1/-");
  });

  it("a unit that makes more heat than it sheds plus 4 is heat-modified, with an Overheat Value: eight medium lasers on 10 sinks give 2/2 and OV 2", () => {
    const r = fighter(times(8, ["NO", "medium-laser-is"] as Mount));
    expect(r.heat).toMatchObject({ output: 24, dissipation: 10, reduces: true, ov: 2, ovl: false });
    expect(damageOf(r.unit.card)).toBe("2/2/-/-");
    expect(r.unit.card.ov).toBe(2);
  });

  it("a unit with enough sinks is not reduced, and the damage rounds up from the tenth (0.5 x 3 = 1.5 gives 2)", () => {
    const r = fighter(times(3, ["NO", "medium-laser-is"] as Mount));
    expect(r.heat).toMatchObject({ reduces: false, ov: 0 });
    expect(damageOf(r.unit.card)).toBe("2/2/-/-");
  });

  it("OVL is given when the Long-range check drops Long damage by a whole point", () => {
    // Eight PPCs: S .75 M 1 L 1, 10 heat each = 80 against 10 sinks.
    const r = fighter(times(8, ["NO", "ppc-is"] as Mount), { heatSinks: { type: "double", count: 0 } });
    expect(r.heat?.reduces).toBe(true);
    expect(r.heat?.ovl).toBe(true);
    expect(specialsOf(r.unit.card)).toContain("OVL");
  });

  it("applies the ammunition rule: an autocannon with fewer than 10 shots counts three quarters", () => {
    const withAmmo = fighter([["NO", "ac-20-is"], ["NO", "ammo-ac-20-is"]]);
    const without = fighter([["NO", "ac-20-is"]]);
    expect(withAmmo.lines[0]?.damage.short).toBe(2 * 0.75);
    expect(without.lines[0]?.damage.short).toBe(2 * 0.75);
    const lots = fighter([["NO", "ac-5-is"], ["NO", "ammo-ac-5-is"], ["NO", "ammo-ac-5-is"]]);
    expect(lots.lines[0]?.damage.short).toBe(0.375);
  });

  it("bombs are not added to the damage, and a conventional fighter does not track heat", () => {
    const r = fighter([["NO", "medium-laser-is"], ["NO", "bomb-high-explosive-is"]]);
    expect(r.lines).toHaveLength(1);
    const cf = convertAero(spread(make("conventional-fighter", 30, 4, { engine: { type: "ice" } }, times(8, ["NO", "medium-laser-is"] as Mount)), 60), catalog);
    expect(cf.heat).toBeNull();
    expect(damageOf(cf.unit.card)).toBe("4/4/-/-");
    expect(cf.unit.card.ov).toBe(0);
    expect(cf.unit.card.threshold).toBeUndefined();
  });

  it("an unknown or unplaceable weapon stops the damage rather than guessing", () => {
    const r = fighter([["NO", "medium-laser-is"], ["NO", "no-such-weapon"]]);
    expect(r.complete).toBe(false);
    expect(r.unit.card.damage).toBeUndefined();
    expect(r.unit.card.pv).toBeUndefined();
    expect(r.findings.map((f) => f.code)).toContain("unknown-mount");
  });
});

describe("fighter abilities (pp. 116-133)", () => {
  it("BOMB at the Size, FUEL from the fuel points, SPC, VSTOL for an aerodyne, and ENE with no ammunition", () => {
    const r = convertAero(spread(make("aerospace-fighter", 50, 6, { fuelTons: 5, heatSinks: { type: "single", count: 0 } }, [["NO", "medium-laser-is"]]), 120), catalog);
    expect(specialsOf(r.unit.card)).toEqual(["BOMB2", "FUEL20", "SPC", "VSTOL", "ENE"]);
  });

  it("a conventional fighter gets ATMO and no SPC, and VSTOL only when built with it", () => {
    const cf = make("conventional-fighter", 30, 4, { engine: { type: "ice" } }, [["NO", "machine-gun-is"]]);
    expect(specialsOf(convertAero(spread(cf, 60), catalog).unit.card)).not.toContain("SPC");
    expect(specialsOf(convertAero(spread(cf, 60), catalog).unit.card)).toContain("ATMO");
    expect(specialsOf(convertAero(spread({ ...cf, vstol: true }, 60), catalog).unit.card)).toContain("VSTOL");
  });

  it("point defense: machine-gun Short damage plus 0.3 an anti-missile system, rounded up", () => {
    const r = convertAero(spread(make("aerospace-fighter", 50, 6, { heatSinks: { type: "single", count: 0 } }, [["NO", "machine-gun-is"], ["NO", "ams-is"], ["NO", "ams-is"]]), 120), catalog);
    expect(specialsOf(r.unit.card)).toContain("PNT1");
    expect(r.unit.card.specials?.some((s) => s.code === "AMS")).toBe(false);
  });

  it("probes and ECM come from the same equipment tables as the ground conversion", () => {
    const r = convertAero(spread(make("aerospace-fighter", 50, 6, { heatSinks: { type: "single", count: 0 } }, [["NO", "medium-laser-is"], ["NO", "guardian-ecm-suite-is"], ["NO", "beagle-active-probe-is"]]), 120), catalog);
    expect(specialsOf(r.unit.card)).toEqual(expect.arrayContaining(["ECM", "PRB"]));
  });
});

describe("large craft: arcs, damage classes and abilities (pp. 100-103, 114, 121-133)", () => {
  const sphere = (mounts: Mount[], build: Partial<AeroRecord> = {}) => convertAero(spread(make("dropship", 3000, 4, { si: 20, crew: 130, heatSinks: { type: "double", count: 300 }, ...build }, mounts, "spheroid"), 600), catalog);
  const arcText = (r: ReturnType<typeof convertAero>, name: string) => {
    const std = r.unit.card.arcs?.find((a) => a.name === name)?.classes.std;
    return std ? [std.s, std.m, std.l, std.e].map(dmgText).join("/") : "none";
  };

  it("a spheroid folds its six arcs into Nose, two Sides and Aft: the side arcs share half of each fore and aft side", () => {
    const r = sphere([...times(2, ["NO", "medium-laser-is"] as Mount), ...times(4, ["FL", "medium-laser-is"] as Mount), ...times(4, ["FR", "medium-laser-is"] as Mount), ...times(2, ["AL", "medium-laser-is"] as Mount), ...times(2, ["AR", "medium-laser-is"] as Mount), ...times(2, ["AF", "medium-laser-is"] as Mount)]);
    // Nose 1 + half of 2 + half of 2 = 3; each side half of 2 + half of 1 = 1.5, up to 2; Aft 1 + 0.5 + 0.5 = 2.
    expect(r.unit.card.arcs?.map((a) => a.name)).toEqual(["Nose", "Left Side", "Right Side", "Aft"]);
    expect([arcText(r, "Nose"), arcText(r, "Left Side"), arcText(r, "Right Side"), arcText(r, "Aft")]).toEqual(["3/3/-/-", "2/2/-/-", "2/2/-/-", "2/2/-/-"]);
    expect(damageOf(r.unit.card)).toBe("3/3/-/-");
  });

  it("an aerodyne keeps Nose, Left Wing, Right Wing and Aft, and a wing weapon that fires aft counts in Aft", () => {
    const record = spread(make("dropship", 3000, 4, { si: 20, crew: 130, heatSinks: { type: "double", count: 300 } }, [["NO", "medium-laser-is"], ["LW", "medium-laser-is"], ["LW", "medium-laser-is", { aft: true }], ["RW", "medium-laser-is"], ["AF", "medium-laser-is"]], "aerodyne"), 600);
    const r = convertAero(record, catalog);
    expect(r.unit.card.arcs?.map((a) => a.name)).toEqual(["Nose", "Left Wing", "Right Wing", "Aft"]);
    expect([arcText(r, "Nose"), arcText(r, "Left Wing"), arcText(r, "Right Wing"), arcText(r, "Aft")]).toEqual(["1/1/-/-", "1/1/-/-", "1/1/-/-", "1/1/-/-"]);
    expect(r.unit.card.arcs?.find((a) => a.name === "Aft")?.classes.std?.s).toEqual({ value: 1 });
  });

  it("keeps the weapon classes apart and heat-modifies each by the unit's whole heat: a WarShip's capital weapons", () => {
    const ship = spread(make("warship", 800_000, 3, { si: 20, heatSinks: { type: "double", count: 4000 } }, [["NO", "nac-10-is"], ["NO", "nac-10-is"], ["FL", "medium-scc-is"], ["LB", "killer-whale-is"]]), 330);
    const r = convertAero(ship, catalog);
    expect(r.unit.card.arcs?.map((a) => a.name)).toEqual(["Front", "Left", "Right", "Rear"]);
    const front = r.unit.card.arcs?.find((a) => a.name === "Front");
    expect(front?.classes.cap).toEqual({ s: { value: 20 }, m: { value: 20 }, l: { value: 20 }, e: null });
    expect(front?.classes.scap).toEqual({ s: { value: 5 }, m: { value: 5 }, l: null, e: null });
    expect(r.unit.card.arcs?.find((a) => a.name === "Left")?.classes.msl).toEqual({ s: { value: 4 }, m: { value: 4 }, l: { value: 4 }, e: { value: 4 } });
    expect(specialsOf(r.unit.card)).toEqual(expect.arrayContaining(["CAP", "SCAP", "MSL"]));
  });

  it("reduces a class when the unit cannot shed its heat: 2 NAC/10 (60 heat) on 20 sinks gives 20 x 20 / 56 = 7.2, up to 8", () => {
    const ship = spread(make("warship", 800_000, 3, { si: 20, heatSinks: { type: "single", count: 0 } }, times(2, ["NO", "nac-10-is"] as Mount)), 330);
    const free = convertAero(ship, catalog).heat?.dissipation ?? 0;
    const r = convertAero(ship, catalog);
    expect(r.heat?.output).toBe(60);
    const expected = Math.ceil(Math.ceil((20 * free * 10) / (60 - 4)) / 10);
    expect(r.unit.card.arcs?.find((a) => a.name === "Front")?.classes.cap?.s).toEqual({ value: Math.min(expected, 20) });
  });

  it("DropShip abilities: size-based LG/VLG/SLG, crew, docking collars, bays with doors, cargo with doors", () => {
    const r = sphere([["NO", "medium-laser-is"]], { systems: { "docking-hardpoint": 2 }, bays: [{ kind: "fighter", capacity: 6, doors: 2 }, { kind: "small-craft", capacity: 2, doors: 1 }, { kind: "cargo", capacity: 1515, doors: 2 }] });
    expect(specialsOf(r.unit.card)).toEqual(expect.arrayContaining(["VLG", "CRW2", "DT2", "AT6D2", "ST2D1", "CK1.515-D2"]));
    expect(specialsOf(r.unit.card)).not.toContain("VSTOL");
    expect(r.role?.role).toBe("Transport");
  });

  it("a Small Craft is LG and has no CRW", () => {
    const r = convertAero(spread(make("small-craft", 200, 5, { si: 11, crew: 300 }, [["NO", "medium-laser-is"]], "aerodyne"), 300), catalog);
    expect(specialsOf(r.unit.card)).toContain("LG");
    expect(r.unit.card.specials?.some((s) => s.code === "CRW")).toBe(false);
  });

  it("a JumpShip: structure 1, CRW over 120, KF, k movement", () => {
    const r = convertAero(spread(make("jumpship", 200_000, 0, { crew: 240 }, []), 100), catalog);
    expect(specialsOf(r.unit.card)).toEqual(expect.arrayContaining(["CRW2", "KF"]));
    expect(r.unit.card.type).toBe("JS");
  });
});

describe("the special codes the conversion writes", () => {
  it("are all known to the card's special-ability reader, and read back as the same text", () => {
    const codes = ["BOMB2", "FUEL20", "SPC", "ATMO", "VSTOL", "LG", "VLG", "SLG", "CRW3", "DT2", "KF", "LF", "AT6D2", "ST2D1", "MT4D2", "PT1D1", "VTM2D1", "VTH2D1", "VTS1D1", "IT30", "CK1.515-D2", "CT100-D1", "CAP", "SCAP", "MSL", "PNT2", "ENE", "CR", "RFA", "RCA", "ABA", "BRA", "EE", "FC", "OVL", "REAR1/1/-", "FLK1/1/-", "IF1", "AC2/2/-", "LRM1/1/1", "SRM2/-/-", "ECM", "PRB", "TAG"];
    for (const text of codes) {
      const [parsed] = parseSpecials(text);
      expect(parsed && knownSpecial(parsed.code), text).toBe(true);
      expect(formatSpecials(parsed ? [parsed] : []), text).toBe(text);
    }
  });
});

describe("the draft", () => {
  it("opens as an AsUnit marked converted, with the card as converted kept for comparison", () => {
    const record = spread(make("aerospace-fighter", 50, 6, { heatSinks: { type: "single", count: 0 } }, [["NO", "medium-laser-is"]]), 120);
    const conversion = convertAero(record, catalog);
    const draft = aeroConversionDraft(record, conversion, "new-1", "2026-12-10T00:00:00.000Z");
    expect(draft.source).toMatchObject({ kind: "converted", ref: "t" });
    expect(draft.card.type).toBe("AF");
    expect(draft.card.pv).toBeGreaterThan(0);
    expect(draft.source.values).toEqual(draft.card);
    expect(newAsUnit("x").card.arcs).toBeUndefined();
  });
});

// ---- Point Value ---------------------------------------------------------------------------------------------------------------------

const card = (c: Partial<AsCard>): AsCard => ({ ...newAsUnit("p").card, ...c });
const D = (n: number): AsDamage => ({ value: n });

describe("Point Value, aerospace fighters (p. 142, errata v1.6)", () => {
  it("the book's 2/2/1 fighter has an Attack Damage Factor of 7", () => {
    const pv = aeroPointValue(card({ type: "AF", size: 2, thrust: 6, armor: 4, structure: 3, threshold: 2, damage: { s: D(2), m: D(2), l: D(1) } }));
    expect(pv.working[0]?.detail).toMatch(/= 7;/);
    // Offense 7; movement 1.5; armor 4 x (1.3 + 0.2) = 6; structure 3; defense factor 1.2: (6 + 3) x 1.2 = 10.8 up to 11; defense 12.5; 19.5 rounds to 20.
    expect([pv.offense, pv.defense, pv.value]).toEqual([7, 12.5, 20]);
  });

  it("the Defense Factor of an airborne aerospace fighter is 1.2", () => {
    const pv = aeroPointValue(card({ type: "AF", size: 1, thrust: 5, armor: 10, structure: 10, threshold: 0, damage: { s: D(1), m: D(1), l: null } }));
    expect(pv.working.find((w) => w.rule.startsWith("defensive interaction"))?.detail).toMatch(/x 1\.2 =/);
  });

  it("the Overheat Factor is 1 for OV 1 and 1 plus 0.5 per point past 1, halved when only Short damage; the OVL special adds OV x 0.25", () => {
    const base = { type: "AF", size: 2, thrust: 5, armor: 4, structure: 3, threshold: 1 } as const;
    const factor = (ov: number, dmg: AsCard["damage"]) => aeroPointValue(card({ ...base, damage: dmg, ov })).working.find((w) => w.rule.startsWith("overheat factor"))?.detail;
    expect(factor(0, { s: D(2), m: D(2), l: null })).toMatch(/: 0$/);
    expect(factor(1, { s: D(2), m: D(2), l: null })).toMatch(/: 1$/);
    expect(factor(3, { s: D(2), m: D(2), l: null })).toMatch(/: 2$/);
    expect(factor(3, { s: D(2), m: null, l: null })).toMatch(/Short only: 1$/);
    const withOvl = aeroPointValue(card({ ...base, damage: { s: D(2), m: D(2), l: D(2) }, ov: 2, specials: [{ code: "OVL", values: [], raw: "OVL" }] }));
    expect(withOvl.working.some((w) => w.rule === "offensive special: OVL" && w.detail.endsWith("= 0.5"))).toBe(true);
  });

  it("the errata's Thrust bonus: 7 to 9 adds 0.5, 10 or more adds 2", () => {
    const movement = (thrust: number) => aeroPointValue(card({ type: "AF", size: 2, thrust, armor: 4, structure: 3, threshold: 1, damage: { s: D(1), m: D(1), l: D(1) } })).working.find((w) => w.rule === "movement factor")?.detail;
    expect(movement(6)).toMatch(/= 1\.5$/);
    expect(movement(8)).toMatch(/= 2\.5$/);
    expect(movement(10)).toMatch(/= 4\.5$/);
  });

  it("force bonuses are added after the subtotal; the value is at least 1", () => {
    const plain = aeroPointValue(card({ type: "AF", size: 1, thrust: 5, armor: 2, structure: 2, threshold: 1, damage: { s: D(1), m: null, l: null } }));
    const ecm = aeroPointValue(card({ type: "AF", size: 1, thrust: 5, armor: 2, structure: 2, threshold: 1, damage: { s: D(1), m: null, l: null }, specials: [{ code: "ECM", values: [], raw: "ECM" }] }));
    expect((ecm.value ?? 0) - (plain.value ?? 0)).toBe(2);
    expect(aeroPointValue(card({ type: "AF", size: 1, thrust: 0, armor: 0, structure: 0, threshold: 0, damage: { s: null, m: null, l: null } })).value).toBe(1);
  });
});

describe("Point Value, large craft (p. 144)", () => {
  const arc = (name: string, std?: [number, number, number], cap?: [number, number, number]): NonNullable<AsCard["arcs"]>[number] => ({
    name,
    classes: {
      ...(std ? { std: { s: D(std[0]), m: D(std[1]), l: D(std[2]), e: null } } : {}),
      ...(cap ? { cap: { s: D(cap[0]), m: D(cap[1]), l: D(cap[2]), e: null } } : {}),
    },
  });

  it("the book's Threshold Factor for a WarShip: Size 3, Armor 32, Threshold 11 gives 16.5", () => {
    const pv = aeroPointValue(card({ type: "WS", size: 3, thrust: 4, armor: 32, threshold: 11, structure: 10, arcs: [arc("Nose", [2, 2, 2])] }));
    expect(pv.working.find((w) => w.rule.startsWith("threshold factor"))?.detail).toBe("11 x 1.5 = 16.5");
    expect(pv.findings.some((f) => f.code === "pv-threshold-example")).toBe(true);
  });

  it("an aerodyne adds the Nose and Wing arcs unmodified, plus a quarter of the capital damage; the aft arc and Extreme do not count", () => {
    const pv = aeroPointValue(card({ type: "DA", size: 2, thrust: 4, armor: 20, threshold: 2, structure: 10, arcs: [arc("Nose", [2, 2, 1], [4, 4, 0]), arc("Left Wing", [1, 1, 1]), arc("Right Wing", [1, 1, 1]), arc("Aft", [9, 9, 9])] }));
    // Standard 5 + 3 + 3 = 11; capital 8 x 0.25 = 2; offense 13.
    expect(pv.offense).toBe(13);
    // Defense (errata v1.6): movement 1; DIR (20 x 1.5 + 10) x 1.0 = 40.
    expect(pv.defense).toBe(1 + 40);
    expect(pv.value).toBe(54);
  });

  it("DropShips take the errata v1.6 DIR: +2 aerospace and -2 DropShip give a Defense Factor of 1.0, and no Threshold Factor", () => {
    // Armor 17, Threshold 1: 17 x 1.4 = 23.8; + Structure 4 = 27.8, rounded up to the half point 28; movement 1.
    const pv = aeroPointValue(card({ type: "DA", size: 1, thrust: 4, armor: 17, threshold: 1, structure: 4, arcs: [arc("Nose", [5, 6, 4]), arc("Left Wing", [3, 4, 4]), arc("Right Wing", [3, 4, 4])] }));
    expect(pv.working.find((w) => w.rule.startsWith("defense factor"))?.detail).toBe("+2 aerospace -2 DropShip = 0: 1");
    expect(pv.working.some((w) => w.rule.startsWith("threshold factor"))).toBe(false);
    expect(pv.defense).toBe(29);
    expect(pv.value).toBe(37 + 29);
    expect(pv.findings.find((f) => f.code === "pv-large-errata")?.message).toMatch(/applied to DropShips and Small Craft/);
  });

  it("Small Craft take the errata v1.6 DIR without the DropShip modifier; the armor multiplier stops at 1.9", () => {
    // Threshold 7: 1.3 + 0.7 = 2.0, capped at 1.9; armor 10 x 1.9 = 19; + 5 = 24; +2 aerospace -1 Large = 1, factor 1.1: 26.4, up to 26.5.
    const pv = aeroPointValue(card({ type: "SC", size: 1, thrust: 6, armor: 10, threshold: 7, structure: 5, specials: [{ code: "LG", values: [], raw: "LG" }], arcs: [arc("Nose", [1, 1, 1])] }));
    expect(pv.working.find((w) => w.rule.startsWith("armor factor"))?.detail).toBe("10 x 1.9 = 19");
    expect(pv.working.find((w) => w.rule.startsWith("defense factor"))?.detail).toBe("+2 aerospace -1 Large = 1: 1.1");
    expect(pv.working.find((w) => w.rule.startsWith("defensive interaction rating"))?.detail).toBe("(19 + 5) x 1.1 = 26.5");
  });

  it("a spheroid counts every arc and divides by 4 (a DropShip) or 3 (a JumpShip), with a fifth of the capital damage", () => {
    const arcs = [arc("Nose", [2, 2, 2], [5, 5, 5]), arc("Left Side", [1, 1, 1]), arc("Right Side", [1, 1, 1]), arc("Aft", [1, 1, 1])];
    // 6 + 3 + 3 + 3 = 15 standard; capital 15 / 5 = 3; sub-total 18.
    expect(aeroPointValue(card({ type: "DS", size: 2, thrust: 4, armor: 10, threshold: 1, structure: 6, arcs })).offense).toBe(4.5);
    expect(aeroPointValue(card({ type: "JS", size: 2, thrust: 0.2, armor: 10, threshold: 1, structure: 1, arcs })).offense).toBe(6);
    expect(aeroPointValue(card({ type: "WS", size: 2, thrust: 3, armor: 10, threshold: 1, structure: 6, arcs })).offense).toBe(4.5);
  });

  it("has no value when the card holds no arcs", () => {
    const pv = aeroPointValue(card({ type: "DS", size: 2, thrust: 4, armor: 10, structure: 6 }));
    expect(pv.value).toBeNull();
    expect(pv.findings[0]?.code).toBe("pv-arcs");
  });
});
