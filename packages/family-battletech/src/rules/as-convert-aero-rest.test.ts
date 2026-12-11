// The parts of the aerospace Alpha Strike conversion that came second (ASC pp. 97, 101, 111, 120-125, 143-144, errata v1.6): per-arc abilities on large craft,
// artillery, patchwork armor, Artemis V and Apollo, and the ENE and CASE cases. The units are made up; every expected figure is hand-worked from the page rules.
import { describe, expect, it } from "vitest";
import { convertAero } from "./as-convert-aero";
import { formatSpecials } from "./as-unit";
import type { AsCard } from "./as-unit";
import { locationsOf, newAeroRecord } from "./aero";
import type { AeroRecord } from "./aero";
import { loadCatalog } from "./catalog";

const catalog = await loadCatalog();
type Mount = [arc: string, id: string, extra?: { aft?: true }];
const mountsOf = (list: Mount[]) => list.map(([arc, equipmentId, extra], i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, arc, ...extra }));
const times = <T,>(n: number, item: T): T[] => Array.from({ length: n }, () => item);
const specialsOf = (c: Partial<AsCard>) => formatSpecials(c.specials ?? []).split(", ").filter((s) => s !== "");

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
const fighter = (mounts: Mount[], build: Partial<AeroRecord> = {}) => convertAero(spread(make("aerospace-fighter", 50, 6, { heatSinks: { type: "double", count: 30 }, fuelTons: 5, ...build }, mounts), 120), catalog);

describe("a large craft heat-modifies its Long value as it does Short and Medium (Converting Heat errata v1.3)", () => {
  it("thirty PPCs on too few sinks: the Nose's Long value drops with its Medium one (M and L are both 30 before heat)", () => {
    const r = convertAero(spread(make("dropship", 3000, 4, { si: 20, crew: 130, heatSinks: { type: "single", count: 20 } }, times(30, ["NO", "ppc-is"] as Mount), "spheroid"), 600), catalog);
    expect(r.heat?.reduces).toBe(true);
    const nose = r.unit.card.arcs?.find((a) => a.name === "Nose")?.classes.std;
    expect(nose?.m?.value).toBeLessThan(30);
    expect(nose?.l).toEqual(nose?.m);
    expect(specialsOf(r.unit.card)).not.toContain("OVL");
  });
});

describe("the units that made no card: screen launchers, special-munition bins, the DTAC system", () => {
  it("screen launchers add no damage and give SCR, one for each launcher whatever its arc (p. 130)", () => {
    const r = convertAero(spread(make("dropship", 3000, 4, { si: 20, crew: 130, heatSinks: { type: "double", count: 300 } }, [["NO", "medium-laser-is"], ["NO", "screen-launcher-is"], ["AF", "screen-launcher-is"], ["NO", "ammo-screen-launcher-is"]], "spheroid"), 600), catalog);
    expect(r.complete).toBe(true);
    expect(specialsOf(r.unit.card)).toContain("SCR2");
  });

  it("a bin of Artemis-capable rounds counts the shots of the standard ammunition it is loaded as", () => {
    const record = make("small-craft", 200, 5, { si: 10, crew: 5, heatSinks: { type: "single", count: 30 } }, [["NO", "lrm-15-is"]], "aerodyne");
    const bin = { id: "bin", equipmentId: "ammo-artemis-capable-is", name: "LRM 15 Artemis-capable", arc: "NO", loadedAs: "ammo-lrm-15-is", amount: 2 };
    const r = convertAero(spread({ ...record, mounts: [...record.mounts, bin] }, 300), catalog);
    expect(r.findings.map((f) => f.code)).not.toContain("ammunition-shots");
    expect(r.complete).toBe(true);
  });
});

describe("Indirect Fire is never given to an airborne unit (p. 125)", () => {
  it("a fighter with LRMs gets LRM and no IF", () => {
    const r = fighter([["NO", "lrm-10-is"], ["NO", "lrm-10-is"], ["NO", "ammo-lrm-10-is"], ["NO", "ammo-lrm-10-is"]]);
    expect(specialsOf(r.unit.card).some((s) => s.startsWith("LRM"))).toBe(true);
    expect(specialsOf(r.unit.card).some((s) => s.startsWith("IF"))).toBe(false);
  });
});

describe("a large craft's damage abilities are worked out for each arc (pp. 101-103, 116-117, 120, 124, 131; heat errata v1.3)", () => {
  const ship = (mounts: Mount[]) => convertAero(spread(make("dropship", 3000, 4, { si: 20, crew: 130, heatSinks: { type: "double", count: 300 } }, mounts, "spheroid"), 600), catalog);
  const arcSpecials = (r: ReturnType<typeof convertAero>, name: string) => formatSpecials(r.unit.card.arcs?.find((a) => a.name === name)?.specials ?? []);

  it("AC, SRM and FLK use the weapons of that arc, folded as the arc's damage is (the Nose takes half of Fore-Left and Fore-Right)", () => {
    const r = ship([
      ...times(2, ["NO", "ac-10-is"] as Mount), ...times(2, ["NO", "ammo-ac-10-is"] as Mount),
      ...times(2, ["FL", "ac-10-is"] as Mount), ...times(2, ["FL", "ammo-ac-10-is"] as Mount),
      ...times(2, ["AF", "srm-6-is"] as Mount), ...times(2, ["AF", "ammo-srm-6-is"] as Mount),
      ...times(2, ["FR", "lb-10-x-ac-is"] as Mount), ...times(2, ["FR", "ammo-lb-10-x-is"] as Mount),
    ]);
    // Each AC/10 is 1 at Short and Medium. Nose: 2 + half of Fore-Left's 2 = 3. Left Side: the other half, 1.
    expect(arcSpecials(r, "Nose")).toContain("AC3/3/-");
    expect(arcSpecials(r, "Left Side")).toBe("AC1/1/-");
    // Two SRM 6 at 0.8 each, Aft: 1.6 rounds normally to 2.
    expect(arcSpecials(r, "Aft")).toBe("SRM2/2/-");
    // Two LB 10-X at 0.63: half sits in the Right Side, 0.63 rounds normally to 1, at all three ranges. The Nose has the other half.
    expect(arcSpecials(r, "Right Side")).toContain("FLK1/1/1");
    expect(arcSpecials(r, "Nose")).toContain("FLK1/1/1");
    expect(r.findings.map((f) => f.code)).not.toContain("arc-abilities");
  });

  it("an arc with none of the weapons has no such ability, and the card's own SPECIAL line does not repeat them", () => {
    const r = ship([["NO", "medium-laser-is"]]);
    expect(arcSpecials(r, "Nose")).toBe("");
    const r2 = ship([["NO", "ac-10-is"], ["NO", "ammo-ac-10-is"], ["NO", "ac-10-is"]]);
    expect(specialsOf(r2.unit.card).some((s) => s.startsWith("AC"))).toBe(false);
  });

  it("an ability that would deliver under 1 at Medium after heat is left off, as for a fighter", () => {
    const r = ship([["NO", "srm-6-is"], ["NO", "ammo-srm-6-is"]]);
    expect(arcSpecials(r, "Nose")).toBe("");
  });

  it("a WarShip's arcs carry theirs, and Point Defense stays one figure for the unit (p. 128)", () => {
    const ws = convertAero(spread(make("warship", 800_000, 3, { si: 20, heatSinks: { type: "double", count: 4000 } }, [...times(2, ["NO", "ac-10-is"] as Mount), ...times(2, ["NO", "ammo-ac-10-is"] as Mount), ["NO", "machine-gun-is"], ["AF", "machine-gun-is"]]), 330), catalog);
    expect(formatSpecials(ws.unit.card.arcs?.find((a) => a.name === "Front")?.specials ?? [])).toBe("AC2/2/-");
    expect(specialsOf(ws.unit.card).some((s) => s.startsWith("PNT"))).toBe(true);
  });
});

describe("artillery on an aerospace unit (pp. 101, 111, 120, 143, errata v1.6)", () => {
  it("an artillery weapon is an ART ability and adds nothing to the damage; the Point Value adds its damage times 4 for each weapon", () => {
    const base = fighter([["NO", "medium-laser-is"]]);
    const art = fighter([["NO", "medium-laser-is"], ["NO", "arrow-iv-is"], ["NO", "arrow-iv-is"], ["NO", "ammo-arrow-iv-is"]]);
    expect(specialsOf(art.unit.card)).toContain("ARTAIS-2");
    expect(art.unit.card.damage).toEqual(base.unit.card.damage);
    // The errata table gives the Arrow IV 2 damage: two of them add 2 x 2 x 4 = 16 to the offense.
    expect((art.unit.card.pv ?? 0) - (base.unit.card.pv ?? 0)).toBe(16);
  });

  it("single-figure artillery adds damage x 4; the Long Tom's 3/1 with its 6-inch radius takes the slash footnote: 3 x 4 + 1 x 2 + 2 x 2 = 18 (pp. 28, 139, 143)", () => {
    const t = fighter([["NO", "medium-laser-is"], ["NO", "thumper-artillery-is"], ["NO", "ammo-thumper-artillery-is"]]);
    const base = fighter([["NO", "medium-laser-is"]]);
    expect(specialsOf(t.unit.card)).toContain("ARTT-1");
    expect((t.unit.card.pv ?? 0) - (base.unit.card.pv ?? 0)).toBe(4);
    const lt = fighter([["NO", "medium-laser-is"], ["NO", "long-tom-artillery-is"], ["NO", "ammo-long-tom-artillery-is"]]);
    expect(specialsOf(lt.unit.card)).toContain("ARTLT-1");
    expect((lt.unit.card.pv ?? 0) - (base.unit.card.pv ?? 0)).toBe(18);
    expect(lt.findings.map((f) => f.code)).toContain("pv-artillery-slash");
  });

  it("artillery cannons are standard weapons on an aerospace unit and earn no ART ability (errata p. 143)", () => {
    const r = fighter([...times(4, ["NO", "thumper-cannon-is"] as Mount), ["NO", "ammo-thumper-cannon-is"]]);
    expect(specialsOf(r.unit.card).some((s) => s.startsWith("ART"))).toBe(false);
    expect(r.lines).toHaveLength(4);
    // The Thumper Artillery Cannon row: 0.375 Short and 0.5 Medium each; four of them, 1.5 and 2.
    expect([r.unit.card.damage?.s, r.unit.card.damage?.m]).toEqual([{ value: 2 }, { value: 2 }]);
  });

  it("a large craft gets the ART ability and a finding that its Point Value steps print no artillery factor", () => {
    const r = convertAero(spread(make("dropship", 3000, 4, { si: 20, crew: 130, heatSinks: { type: "double", count: 300 } }, [["NO", "arrow-iv-is"], ["NO", "ammo-arrow-iv-is"]], "spheroid"), 600), catalog);
    expect(specialsOf(r.unit.card)).toContain("ARTAIS-1");
    expect(r.findings.map((f) => f.code)).toContain("pv-artillery-large");
  });

  it("an artillery weapon's heat counts toward the unit's heat output (the heat rule counts every weapon)", () => {
    const r = fighter([["NO", "medium-laser-is"], ["NO", "arrow-iv-is"], ["NO", "ammo-arrow-iv-is"]]);
    expect(r.heat?.output).toBe(3 + 10);
  });
});

describe("patchwork armor (p. 97, errata v1.6)", () => {
  const patch = (types: Record<string, string>, points: Record<string, number>) =>
    convertAero({ ...make("aerospace-fighter", 50, 6, { heatSinks: { type: "double", count: 30 } }, [["NO", "medium-laser-is"]]), armor: { type: "standard", tons: 1, points, patchwork: types } }, catalog);

  it("like types are grouped and multiplied before the sum: ferro-lamellor 55 x 1.2 = 66, plus 24 standard, 90 over 30 gives Armor 3, and no armor ability", () => {
    const r = patch({ NO: "ferro-lamellor", LW: "ferro-lamellor" }, { NO: 30, LW: 25, RW: 20, AF: 4 });
    expect(r.unit.card.armor).toBe(3);
    expect(specialsOf(r.unit.card)).not.toContain("CR");
    expect(r.findings.map((f) => f.code)).not.toContain("patchwork");
    expect(r.working.some((w) => /patchwork/i.test(w.rule))).toBe(true);
  });

  it("each group rounds up on its own: 25 ferro-lamellor x 1.2 = 30 and 7 standard, 37 over 30 is 1.23, Armor 1", () => {
    const r = patch({ NO: "ferro-lamellor" }, { NO: 25, LW: 3, RW: 2, AF: 2 });
    expect(r.unit.card.armor).toBe(1);
  });

  it("patchwork gives none of the special abilities of its types (reactive and reflective mixed with standard)", () => {
    const r = patch({ NO: "reactive", LW: "laser-reflective" }, { NO: 40, LW: 40, RW: 40, AF: 40 });
    expect(r.unit.card.armor).toBe(5);
    expect(specialsOf(r.unit.card)).not.toContain("RCA");
    expect(specialsOf(r.unit.card)).not.toContain("RFA");
  });

  it("the same types over the whole unit keep their ability", () => {
    const r = patch({}, { NO: 30, LW: 30, RW: 30, AF: 30 });
    expect(r.unit.card.armor).toBe(4);
  });
});

describe("Artemis V and Apollo choose the second or third table value (p. 101)", () => {
  it("Artemis V raises a Clan LRM 10 to its third value 0.84 (Short), Artemis IV to its second 0.8 at Medium", () => {
    const v = fighter([["NO", "lrm-10-clan"], ["NO", "artemis-v-clan"], ["NO", "ammo-lrm-10-clan"], ["NO", "ammo-lrm-10-clan"]]);
    expect(v.lines[0]?.damage.short).toBe(0.84);
    expect(v.lines[0]?.plain.short).toBe(0.6);
    const iv = fighter([["NO", "lrm-10-clan"], ["NO", "artemis-iv-clan"], ["NO", "ammo-lrm-10-clan"], ["NO", "ammo-lrm-10-clan"]]);
    expect(iv.lines[0]?.damage.medium).toBe(0.8);
    const none = fighter([["NO", "lrm-10-clan"], ["NO", "ammo-lrm-10-clan"], ["NO", "ammo-lrm-10-clan"]]);
    expect(none.lines[0]?.damage.short).toBe(0.6);
  });

  it("the LRM ability uses the plain value, not the Artemis one", () => {
    const v = fighter([...times(4, ["NO", "lrm-10-clan"] as Mount), ...times(4, ["NO", "artemis-v-clan"] as Mount), ...times(4, ["NO", "ammo-lrm-10-clan"] as Mount)]);
    // Four launchers at 0.6 (plain) = 2.4, rounded normally to 2, Long too; the damage line itself uses 0.84 each = 3.36, up to 4.
    expect(specialsOf(v.unit.card)).toContain("LRM2/2/2");
    expect(v.unit.card.damage?.s).toEqual({ value: 4 });
  });

  it("Apollo raises an MRM to its second value (MRM 20: 1.14 to 1.2)", () => {
    const a = fighter([["NO", "mrm-20-is"], ["NO", "mrm-apollo-fcs-is"], ["NO", "ammo-mrm-20-is"], ["NO", "ammo-mrm-20-is"]]);
    expect(a.lines[0]?.damage.short).toBe(1.2);
    const b = fighter([["NO", "mrm-20-is"], ["NO", "ammo-mrm-20-is"], ["NO", "ammo-mrm-20-is"]]);
    expect(b.lines[0]?.damage.short).toBe(1.14);
  });

  it("a fire-control system with no launcher to serve says so and changes nothing", () => {
    const r = fighter([["NO", "medium-laser-is"], ["NO", "artemis-v-clan"]]);
    expect(r.findings.map((f) => f.code)).toContain("fire-control-alone");
  });
});

describe("ENE and CASE for an aerospace unit (pp. 122-123, errata v1.6)", () => {
  const clan = (mounts: Mount[]) => fighter(mounts, { techBase: "clan" });

  it("a Clan unit with explosive components gets CASE and no ENE; with none it gets ENE and no CASE", () => {
    const hot = clan([["NO", "lrm-10-clan"], ["NO", "ammo-lrm-10-clan"], ["NO", "ammo-lrm-10-clan"]]);
    expect(specialsOf(hot.unit.card)).toContain("CASE");
    expect(specialsOf(hot.unit.card)).not.toContain("ENE");
    const cool = clan([["NO", "er-medium-laser-clan"]]);
    expect(specialsOf(cool.unit.card)).toContain("ENE");
    expect(specialsOf(cool.unit.card)).not.toContain("CASE");
  });

  it("an Inner Sphere unit gets CASE only when it lists CASE", () => {
    const listed = fighter([["NO", "ac-10-is"], ["NO", "ammo-ac-10-is"], ["NO", "case-is"]]);
    expect(specialsOf(listed.unit.card)).toContain("CASE");
    const plain = fighter([["NO", "ac-10-is"], ["NO", "ammo-ac-10-is"]]);
    expect(specialsOf(plain.unit.card)).not.toContain("CASE");
    expect(specialsOf(plain.unit.card)).not.toContain("ENE");
  });

  it("a weapon that uses ammunition is explosive even where the record lists no ammunition", () => {
    const r = fighter([["NO", "ac-10-is"]]);
    expect(specialsOf(r.unit.card)).not.toContain("ENE");
  });

  it("plasma weapons and rocket launchers are not explosive, even with ammunition (errata p. 123)", () => {
    const p = fighter([["NO", "plasma-rifle-is"], ["NO", "ammo-plasma-rifle-is"]]);
    expect(specialsOf(p.unit.card)).toContain("ENE");
    const rk = fighter([["NO", "rocket-launcher-10-is"]]);
    expect(specialsOf(rk.unit.card)).toContain("ENE");
  });

  it("a Clan unit with only plasma or rockets has nothing explosive, so no CASE", () => {
    const p = clan([["NO", "plasma-cannon-clan"], ["NO", "ammo-plasma-cannon-clan"]]);
    expect(specialsOf(p.unit.card)).not.toContain("CASE");
    expect(specialsOf(p.unit.card)).toContain("ENE");
  });

  it("a mixed-technology unit gets CASE only for a CASE item, with a finding that the book does not say more", () => {
    const m = fighter([["NO", "lrm-10-clan"], ["NO", "ammo-lrm-10-clan"], ["NO", "case-is"]], { techBase: "mixed" });
    expect(specialsOf(m.unit.card)).toContain("CASE");
    expect(m.findings.map((f) => f.code)).toContain("case-mixed");
  });

  it("capital ammunition-fed weapons (naval autocannon, missiles) are explosive; naval lasers are not", () => {
    const heavy = convertAero(spread(make("warship", 800_000, 3, { si: 20, heatSinks: { type: "double", count: 4000 } }, [["NO", "nac-10-is"]]), 330), catalog);
    expect(specialsOf(heavy.unit.card)).not.toContain("ENE");
    const lasers = convertAero(spread(make("warship", 800_000, 3, { si: 20, heatSinks: { type: "double", count: 4000 } }, [["NO", "nl-35-is"]]), 330), catalog);
    expect(specialsOf(lasers.unit.card)).toContain("ENE");
  });

  it("a conventional fighter on an internal-combustion engine burns fuel, so it is not Energy (p. 123 lists fuel tanks); a finding says it is our reading", () => {
    const cf = convertAero(spread(make("conventional-fighter", 30, 4, { engine: { type: "ice" }, fuelTons: 2 }, [["NO", "medium-laser-is"]]), 60), catalog);
    expect(specialsOf(cf.unit.card)).not.toContain("ENE");
    expect(specialsOf(cf.unit.card)).toContain("EE");
    expect(cf.findings.map((f) => f.code)).toContain("ene-fuel");
  });
});
