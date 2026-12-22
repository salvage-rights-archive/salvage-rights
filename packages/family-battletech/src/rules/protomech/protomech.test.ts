// ProtoMech rules: the book's worked examples (TechManual pp. 82-89, 285, 306-307: the Siren-4, Hydra and Delphyne-2) decide the arithmetic.
import { beforeAll, describe, expect, it } from "vitest";
import { PROTO_MAX_ARMOR_FACTOR, PROTO_STRUCTURE } from "../../data/protomech";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { takesPiercing, ammoKg, armorPoints, energyHeat, engineKg, engineRating, structurePoints, tally } from "./build";
import { checkProto } from "./checks";
import { offeredEquipment } from "./offered";
import { protoBattleValue, protoCost } from "./rating";
import { newProtoRecord, withDefaults } from "./record";
import type { ProtoMount, ProtoRecord } from "./record";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const mount = (id: string, equipmentId: string, location: string, extra: Partial<ProtoMount> = {}): ProtoMount => ({ id, equipmentId, name: id, location, ...extra });

/** The Delphyne-2 (p. 89): 9 tons, walk 5, jump 5, 2 heat sinks, 40 armor, 2 ER micro lasers in the arms, 2 SRM 3 in the torso with 10 shots each. */
function delphyne(): ProtoRecord {
  const record = newProtoRecord({ chassis: "Delphyne", model: "2", tons: 9, walk: 5, year: 3070 });
  record.jump = 5;
  record.heatSinks = 2;
  record.armor = { hd: 6, t: 16, la: 4, ra: 4, lg: 10, mg: 0 };
  record.mounts = [
    mount("a", "er-micro-laser-clan", "la"),
    mount("b", "er-micro-laser-clan", "ra"),
    mount("c", "srm-2-clan", "t", { tubes: 3, shots: 10 }),
    mount("d", "srm-2-clan", "t", { tubes: 3, shots: 10 }),
  ];
  return record;
}

describe("the structure and armor table", () => {
  it("adds up to the printed maximum armor factor, with and without a main gun", () => {
    for (const [tons, [plain, gun]] of Object.entries(PROTO_MAX_ARMOR_FACTOR)) {
      const row = PROTO_STRUCTURE.rows[Number(tons)];
      const sum = (skip: string[]) => Object.entries(row?.armor ?? {}).filter(([c]) => !skip.includes(c)).reduce((s, [, n]) => s + n, 0);
      expect([sum(["mg"]), sum([])]).toEqual([plain, gun]);
    }
  });
});

describe("the worked examples", () => {
  it("builds the worked examples", () => {
    {
      // weighs the Delphyne-2 at exactly 9 tons and finds nothing wrong
      const record = delphyne();
      expect(tally(record, catalog).total).toBe(9000);
      expect([structurePoints(record), armorPoints(record), engineRating(record), engineKg(record)]).toEqual([20, 40, 75, 2000]);
      expect(checkProto(record, catalog).filter((f) => f.level !== "note")).toEqual([]);
    }
    {
      // weighs engines under rating 40 by the point and the rest by the Master Engine Table
      const siren = newProtoRecord({ tons: 3, walk: 10 });
      const hydra = newProtoRecord({ tons: 6, walk: 4 });
      expect([engineRating(siren), engineKg(siren), engineRating(hydra), engineKg(hydra)]).toEqual([45, 1000, 36, 900]);
    }
    {
      // gives the Delphyne-2 a Battle Value of 316 and a cost of 895,653
      const record = delphyne();
      const bv = protoBattleValue(record, catalog);
      expect([Math.round(bv.defensive.rating), bv.offensive.speedFactor, bv.total, bv.unvalued]).toEqual([182, 1.76, 316, []]);
      expect(protoCost(record, catalog).total).toBe(895_653);
    }
  });

});

describe("the rules check", () => {
  const has = (record: ProtoRecord, check: string, level = "error") => checkProto(record, catalog).some((f) => f.check === check && f.level === level);

  it("runs the rules check", () => {
    {
      // holds each location to what the book allows
      const record = delphyne();
      record.mounts.push(mount("e", "er-micro-laser-clan", "la"), mount("f", "er-micro-laser-clan", "hd"), mount("g", "er-micro-laser-clan", "t", { rear: true }));
      record.mounts.push(mount("h", "er-medium-laser-clan", "ra"));
      expect(has(record, "location")).toBe(true);
      const locations = checkProto(record, catalog).filter((f) => f.check === "location").map((f) => f.where?.location);
      expect(locations).toEqual(expect.arrayContaining(["la", "hd", "t", "ra"]));
    }
    {
      // needs a year the ProtoMechs exist in, and Experimental rules in their prototype years
      const early = { ...delphyne(), year: 3050 };
      expect(has(early, "year")).toBe(true);
      const prototype = { ...delphyne(), year: 3057 };
      // Set lower, the unit is raised for the items it mounts in their prototype years, in place of the level error.
      expect(checkProto(prototype, catalog).some((f) => f.raisedTo === "experimental")).toBe(true);
      expect(has(prototype, "level")).toBe(false);
      expect(has({ ...prototype, rulesLevel: "experimental" as const }, "level")).toBe(false);
    }
    {
      // is Clan only, and not part of Introductory
      expect(has({ ...delphyne(), techBase: "inner-sphere" }, "tech-base")).toBe(true);
      expect(has({ ...delphyne(), rulesLevel: "introductory" }, "level")).toBe(true);
    }
    {
      // reports jump over walk, too many armor points, no main gun and too few heat sinks
      const record = delphyne();
      record.jump = 6;
      record.armor.hd = 7;
      record.armor.mg = 1;
      record.heatSinks = 1;
      expect(["jump", "armor", "heat"].every((check) => has(record, check))).toBe(true);
      expect(checkProto(record, catalog).filter((f) => f.check === "armor")).toHaveLength(2);
    }
  });

});

describe("what is offered", () => {
  it("lists what is offered and reads a record", () => {
    {
      // lists Clan items by year, launchers once by their tubes, and none the chapter forbids
      const ids = (year: number) => offeredEquipment({ ...delphyne(), year }, catalog).map((r) => r.id);
      expect(ids(3065)).toEqual(expect.arrayContaining(["er-micro-laser-clan", "srm-2-clan", "lrm-5-clan", "streak-srm-2-clan"]));
      expect(ids(3065)).not.toEqual(expect.arrayContaining(["srm-4-clan"]));
      expect(ids(3065).some((id) => /^atm|^mml/.test(id))).toBe(false);
      expect(ids(3062)).not.toContain("plasma-cannon-clan");
      expect(ids(3070)).toContain("plasma-cannon-clan");
    }
    {
      // keeps keys it does not know and fills what is missing
      const read = withDefaults({ schema: 1, id: "x", tons: 5, later: { a: 1 } });
      expect(read?.tons).toBe(5);
      expect((read as unknown as Record<string, unknown>).later).toEqual({ a: 1 });
      expect(read?.armor.hd).toBe(0);
      expect(withDefaults({ schema: 2 })).toBeUndefined();
    }
  });
});

describe("the ProtoMech autocannons", () => {
  it("are offered from their year at Advanced, take 1,000 kg divided by the shots a ton per shot, and only fit a main gun", () => {
    const record = { ...newProtoRecord({ chassis: "Gun", model: "1", tons: 9, walk: 3, year: 3075 }), rulesLevel: "advanced" as const, mainGun: true };
    const offered = (r: ProtoRecord) => offeredEquipment(r, catalog).map((row) => row.id);
    expect(offered(record)).toEqual(expect.arrayContaining(["protomech-ac-2-clan", "protomech-ac-4-clan", "protomech-ac-8-clan"]));
    expect(offered({ ...record, year: 3065 })).not.toContain("protomech-ac-2-clan");
    const kg = (id: string) => ammoKg(mount("m", id, "mg", { shots: 4 }));
    expect([kg("protomech-ac-2-clan"), kg("protomech-ac-4-clan"), kg("protomech-ac-8-clan")]).toEqual([100, 200, 400]);
    const place = (location: string) => ({ ...record, mounts: [mount("g", "protomech-ac-2-clan", location)] });
    const where = (r: ProtoRecord) => checkProto(r, catalog).filter((f) => f.check === "location").map((f) => f.where?.location);
    expect([where(place("mg")), where(place("t"))]).toEqual([[], ["t"]]);
  });
});

describe("the ProtoMech-only items", () => {
  const record = (extra: Partial<ProtoRecord> = {}): ProtoRecord => ({ ...newProtoRecord({ chassis: "Only", model: "1", tons: 9, walk: 3, year: 3080 }), rulesLevel: "experimental" as const, ...extra });
  const findings = (r: ProtoRecord) => checkProto(r, catalog).filter((f) => f.check === "location" || f.check === "item").map((f) => f.where?.mountId);

  it("handles the ProtoMech-only items: melee weapon, Streak LRM, clamp", () => {
    {
      // keeps the melee weapon to one, on an arm, and values it at 1.25 per 5 tons of damage
      const one = record({ mounts: [mount("a", "protomech-melee-weapon-clan", "la")] });
      expect(findings(one)).toEqual([]);
      expect(offeredEquipment(one, catalog).map((r) => r.id)).toContain("protomech-melee-weapon-clan");
      expect(findings(record({ mounts: [mount("a", "protomech-melee-weapon-clan", "t")] }))).toEqual(["a"]);
      expect(findings(record({ mounts: [mount("a", "protomech-melee-weapon-clan", "la"), mount("b", "protomech-melee-weapon-clan", "ra")] }))).toEqual(["b"]);
      expect(protoBattleValue(one, catalog).unvalued).toEqual([]);
      expect(protoCost(one, catalog).lines.some((l) => l.cost === 50_000)).toBe(true);
    }
    {
      // values a Streak LRM by the tube, a heavy flamer's ammunition by the shot and a mine dispenser as a 10-point standard minefield (TO:AUE pp. 195, 197, 218, 220)
      const record = newProtoRecord({ tons: 10, walk: 4, year: 3090 });
      const streak = mount("a", "streak-lrm-protomech-tube-clan", "t", { tubes: 7, shots: 12 });
      const flamer = mount("b", "heavy-flamer-clan", "t", { shots: 9 });
      record.mounts = [streak, flamer, mount("c", "vehicular-mine-dispenser-clan", "t")];
      expect([ammoKg(streak), ammoKg(flamer)].map((kg) => Number(kg.toFixed(2)))).toEqual([699.72, 900]); // 12 x 7 x 8.33, kept exact
      const bv = protoBattleValue(record, catalog);
      expect(bv.lines.map((l) => [l.bv, Number(l.ammoBv.toFixed(4))])).toEqual([[120, 10.4958], [15, 1.8], [8, 0]]);
      expect(bv.unvalued).toEqual([]);
      expect(protoCost(record, catalog).lines.find((l) => l.label === "Streak LRM 7")?.cost).toBe(105_000);
    }
    {
      // weighs the magnetic clamp by the tonnage of the ProtoMech and holds it to the torso; the quad melee system is not offered to a biped
      const kgAt = (tons: number) => tally(record({ tons, mounts: [mount("c", "magnetic-clamp-system-clan", "t")] }), catalog).total - tally(record({ tons, mounts: [] }), catalog).total;
      expect([kgAt(5), kgAt(8), kgAt(10)]).toEqual([250, 500, 1000]);
      expect(findings(record({ mounts: [mount("c", "magnetic-clamp-system-clan", "la")] }))).toEqual(["c"]);
      expect(offeredEquipment(record(), catalog).map((r) => r.id)).not.toContain("protomech-quad-melee-weapon-system-clan");
    }
  });

  it("weighs and values boosted movement and the special ammunition", () => {
    {
      // takes the boosted Running MP into the Speed Factor with no extra 1 (owner's ruling of 2026-12-03: match Mordel and MegaMekLab)
      const plain = newProtoRecord({ tons: 5, walk: 4, year: 3090 });
      const boosted = { ...plain, booster: true, rulesLevel: "experimental" as const };
      expect(protoBattleValue(plain, catalog).offensive.speed).toBe(6); // 4 x 1.5
      expect(protoBattleValue(boosted, catalog).offensive.speed).toBe(8); // twice the Walking MP, nothing added
    }
    {
      // weighs chemical laser ammunition by the exact shot and rounds once, not each shot (owner's ruling of 2026-12-03, TO:AUE p. 131)
      const chem = (id: string, shots: number) => ammoKg(mount("a", id, "t", { shots }));
      expect([chem("chemical-laser-medium-clan", 3), chem("chemical-laser-small-clan", 6), chem("chemical-laser-large-clan", 2)]).toEqual([100, 100, 200]);
    }
    {
      // adds up all of the unit's ammunition exactly and rounds it up once (owner's ruling of 2026-12-22, to match mordel.net): the Centaur (Fire Support), two LRM 3s with 13 shots each
      const launcher = (id: string) => mount(id, "lrm-5-clan", "t", { tubes: 3, shots: 13 });
      const centaur = { ...newProtoRecord({ tons: 5, walk: 6, year: 3090 }), mounts: [launcher("a"), launcher("b")] };
      const empty = { ...centaur, mounts: centaur.mounts.map((m) => ({ ...m, shots: 0 })) };
      expect(tally(centaur, catalog).total - tally(empty, catalog).total).toBe(650); // 649.74 once, where each 324.87 rounded by itself also gives 650
      const odd = { ...centaur, mounts: centaur.mounts.map((m) => ({ ...m, shots: 5 })) };
      expect(tally(odd, catalog).total - tally(empty, catalog).total).toBe(250); // 249.9
      expect(protoBattleValue(centaur, catalog).offensive.ammunition).toBeCloseTo(2.599, 3);
    }
    {
      // weighs an armor-piercing round for a ProtoMech autocannon twice (a ton holds half as many shots, TW p. 140; the Proto-AC may use it, TO:AUE p. 98), and counts that weight in the ammunition Battle Value
      const ac4 = (extra: Partial<ProtoMount>) => mount("a", "protomech-ac-4-clan", "mg", { shots: 10, ...extra });
      expect([ammoKg(ac4({})), ammoKg(ac4({ apShots: 4 })), ammoKg(ac4({ apShots: 10 }))]).toEqual([500, 700, 1000]);
      // Only the Proto-AC takes the round here: an Ultra AC/5 is not a standard or light autocannon.
      expect(ammoKg(mount("u", "ultra-ac-5-clan", "mg", { shots: 10, apShots: 10 }))).toBe(500);
      const unit = (extra: Partial<ProtoMount>) => ({ ...record({ tons: 14, mounts: [ac4(extra)] }), mainGun: true });
      const bv = (extra: Partial<ProtoMount>) => protoBattleValue(unit(extra), catalog).offensive.ammunition;
      expect([bv({}), bv({ apShots: 10 })]).toEqual([3, 6]);
      // The editor offers the count only for the weapons that may use the round.
      expect([takesPiercing(ac4({})), takesPiercing(mount("u", "ultra-ac-5-clan", "mg")), takesPiercing(mount("s", "srm-2-clan", "t", { tubes: 2 }))]).toEqual([true, false, false]);
    }
  });

});

describe("chemical lasers on a ProtoMech (TO:AUE p. 131; TechManual p. 86)", () => {
  it("need no heat sinks, as on any unit with no heat scale, while the other lasers still do", () => {
    const unit = { ...newProtoRecord({ tons: 7, walk: 4, year: 3090 }), mounts: [mount("a", "chemical-laser-medium-clan", "t", { shots: 10 }), mount("b", "er-micro-laser-clan", "la")] };
    const lone = { ...unit, mounts: unit.mounts.slice(0, 1) };
    expect([energyHeat(lone, catalog), energyHeat(unit, catalog) > 0]).toEqual([0, true]);
    expect(checkProto({ ...lone, heatSinks: 0 }, catalog).filter((f) => f.check === "heat")).toEqual([]);
  });
});
