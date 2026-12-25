// The blowout magazine of Stardate Vol. 3 No. 4 (data/blowout-magazine.ts) on the map board: which bins it serves, and what an explosion then does.
import { beforeAll, describe, expect, it } from "vitest";
import { BLOWOUT_MAGAZINE, blowoutArmor, blowoutBins, blowoutPoints } from "../data/blowout-magazine";
import { runChecks } from "../rules/checks";
import type { Catalog } from "../rules/catalog";
import { loadCatalog } from "../rules/catalog";
import { priceOf } from "../rules/cost";
import { bipedRecord, mount } from "../rules/fixtures";
import type { MechRecord } from "../rules/mech";
import { heatExplosion, slotsFrom } from "./critical";
import { explode } from "./damage";
import { emptyMap } from "./format";
import { testMech } from "./test-mech";
import { readBoard, type BoardUnit } from "./units";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const AMMO = "ammo-ac-10-is";
const unit = (kits: number, bins = 1): MechRecord => ({
  ...bipedRecord(),
  mounts: [
    ...Array.from({ length: bins }, (_, i) => ({ ...mount(`bin-${String(i)}`, AMMO, "LT", i), amount: 1 })),
    ...Array.from({ length: kits }, (_, i) => ({ ...mount(`kit-${String(i)}`, BLOWOUT_MAGAZINE.id, "LT", null), name: "Blowout Magazine" })),
  ],
});
const bins = (record: MechRecord) => Object.values(slotsFrom(record, catalog) ?? {}).flat().filter((slot) => slot?.kind === "ammo");

describe("the blowout magazine", () => {
  it("does one die times a shot's damage, never more than the bin holds, and costs 16 armor a ton", () => {
    expect([blowoutPoints(1, 10, 100), blowoutPoints(6, 10, 100), blowoutPoints(6, 10, 30)]).toEqual([10, 60, 30]);
    expect([blowoutArmor(1), blowoutArmor(0.5), blowoutArmor(undefined), blowoutArmor(2)]).toEqual([16, 16, 16, 32]);
  });

  it("serves one ton of ammunition for each kit in the same location", () => {
    expect(bins(unit(0)).map((slot) => slot?.blowout)).toEqual([undefined]);
    expect(bins(unit(1)).map((slot) => slot?.blowout)).toEqual([16]);
    expect(bins(unit(1, 2)).map((slot) => slot?.blowout)).toEqual([16, undefined]);
    const { served, spare } = blowoutBins(unit(2).mounts, (one) => one.equipmentId === AMMO);
    expect([[...served], spare.map((kit) => kit.id)]).toEqual([["bin-0"], ["kit-1"]]);
    const idle = (record: MechRecord) => runChecks(record, catalog).filter((one) => /serves no ammunition/.test(one.message)).map((one) => one.where?.mountId);
    expect([idle(unit(1)), idle(unit(2))]).toEqual([[], ["kit-1"]]);
  });

  it("hands the board the die's figures when the heat sets the bin off", () => {
    const blast = (record: MechRecord) => {
      const board = { id: "u", locations: { LT: { armor: 12, rear: 6, structure: 12 } }, slots: slotsFrom(record, catalog) } as unknown as BoardUnit;
      return heatExplosion(board)?.effects[0];
    };
    expect(blast(unit(0))).toEqual({ type: "explosion", code: "LT", points: 100 });
    expect(blast(unit(1))).toEqual({ type: "explosion", code: "LT", points: 100, blowout: { perShot: 10, armor: 16 } });
  });

  it("rolls the die on the board: a smaller explosion, and 16 armor gone from the location, rear first, with none passed on", () => {
    // The board spends the bin before it explodes, so none is left in the slots to go off again.
    const rolls = new Set<number>();
    for (let seed = 1; seed <= 60; seed++) {
      const locations = { HD: { armor: 9, structure: 3 }, CT: { armor: 20, rear: 5, structure: 100 }, LT: { armor: 12, rear: 6, structure: 100 } };
      const board = { id: "u", locations, slots: {} } as unknown as BoardUnit;
      const after = explode(board, [{ type: "explosion", code: "LT", points: 100, blowout: { perShot: 10, armor: 16 } }], seed);
      const note = /a roll of (\d) makes the explosion (\d+) points, and 16 armor/.exec(after.notes.join(" "));
      const die = Number(note?.[1]);
      rolls.add(die);
      expect(Number(note?.[2])).toBe(die * 10);
      expect(after.unit.locations?.LT).toEqual({ armor: 2, rear: 0, structure: 100 - die * 10 });
      expect(after.unit.locations?.CT).toEqual(locations.CT);
    }
    expect([...rolls].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("is still there on a board that was saved and opened again", () => {
    const saved = JSON.parse(JSON.stringify({ units: [testMech({ slots: slotsFrom(unit(1), catalog) ?? {} })] })) as unknown;
    expect(readBoard(emptyMap("Test", 6, 6), saved).units[0]?.slots?.LT?.find((slot) => slot.kind === "ammo")?.blowout).toBe(16);
  });

  it("costs what the page prints", () => {
    const row = catalog.byId(BLOWOUT_MAGAZINE.id);
    if (row === undefined) throw new Error("no kit");
    expect(priceOf(row, "total-warfare")).toMatchObject({ price: 20_000, cite: BLOWOUT_MAGAZINE.cite });
    expect([row.tons, row.slots]).toEqual([0, 0]);
  });
});
