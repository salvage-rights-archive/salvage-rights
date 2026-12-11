// A combat vehicle built under BattleTech Master Rules (FASA 1707, 1998): the construction chapter's own pages (printed pp. 118-120), the Vehicle Table's seven motive
// types and four engines, and the same weights, prices and Battle Value as under Revised. Every figure is read on the page images (audit C section 1 and 4.1-4.4, and the
// vehicle pages read for this task); the Vedette is the record-sheet example of printed p. 120.
import { beforeAll, describe, expect, it } from "vitest";
import { bvLabel } from "../../data/editions";
import type { MotiveId } from "../../data/vehicle";
import { rulesetOf } from "../../data/rulesets";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import type { Finding } from "../checks";
import { copyTargets } from "../copy-edition";
import { MASTER_RULES_1998, vedette } from "../master-rules-1998-fixtures";
import { engineChoices } from "./availability";
import { vehicleBattleValue1 } from "./bv1";
import { checkVehicle } from "./checks";
import { vehicleCost } from "./cost";
import { armorPointsFor, assignedArmor, controlTons, engineRating, engineWeight, newVehicleRecord, structurePoints, structureTons, turretTons, vehicleTally } from "./vehicle";
import type { VehicleMount, VehicleRecord } from "./vehicle";

const MR98 = MASTER_RULES_1998;
const MR = "master-rules-revised";
const BOOK = "BattleTech Master Rules";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const mountOf = (id: string, equipmentId: string, location: string, amount?: number): VehicleMount => ({ id, equipmentId, name: equipmentId, location, ...(amount === undefined ? {} : { amount }) });

/** A vehicle under an edition: no year and no rules level, as the book gives neither. */
function build(editionId: string, fields: Partial<Omit<VehicleRecord, "mounts">> & { motive: VehicleRecord["motive"]; tons: number }, mounts: VehicleMount[] = []): VehicleRecord {
  const base = newVehicleRecord({ id: "v", editionId, motive: fields.motive as MotiveId, tons: fields.tons, year: null, rulesLevel: "standard" });
  return { ...base, ...fields, mounts };
}

const findings = (record: VehicleRecord): Finding[] => checkVehicle(record, catalog);
const errors = (record: VehicleRecord) => findings(record).filter((f) => f.level === "error");
const said = (record: VehicleRecord, check: string, level?: Finding["level"]) => findings(record).filter((f) => f.check === check && (level === undefined || f.level === level));

describe("the Vedette of the book's example (printed p. 120)", () => {
  it("weighs what the sheet prints, with the turret at the rule's 1.0 ton", () => {
    const tank = vedette();
    // Tracked: the engine rating is tons x Cruising MP, 50 x 5 = 250; an ICE weighs twice the 12.5 t table weight, so 25.
    expect(engineRating(tank)).toBe(250);
    expect(engineWeight(tank)).toBe(25);
    // Control components 5 percent of 50 t = 2.5; internal structure 10 percent = 5.0.
    expect([controlTons(tank), structureTons(tank), structurePoints(tank)]).toEqual([2.5, 5, 5]);
    // 6 tons of standard armor = 96 points, the sheet's 20/18/18/20/20.
    expect(armorPointsFor("standard", 6, MR98)).toBe(96);
    expect(assignedArmor(tank)).toBe(96);
    // The turret holds the AC/5's 8 tons: a tenth is 0.8, rounded up to the half ton by the rule.
    expect(turretTons(tank, catalog)).toBe(1);
    // 5 + 2.5 + 25 + 6 + 1 + 8 (AC/5) + 1 (its 20 rounds) + 0.5 (the machine gun) + 1 (its 200 rounds) = 50.0.
    expect(vehicleTally(tank, catalog).total).toBe(50);
  });

  it("the Vedette of the book's example (printed p. 120)", () => {
    // is clean, and weighs exactly what it weighs under Revised
    {
      const tank = vedette();
      expect(errors(tank)).toEqual([]);
      expect(findings(tank).map((f) => f.check)).not.toContain("weight");
      const revised = { ...tank, editionId: MR };
      expect([
        engineWeight(revised),
        controlTons(revised),
        structureTons(revised),
        turretTons(revised, catalog),
        vehicleTally(revised, catalog).total,
      ]).toEqual([engineWeight(tank), controlTons(tank), structureTons(tank), turretTons(tank, catalog), vehicleTally(tank, catalog).total]);
    }
    // prices the Vedette from the book's own vehicle cost table and price list (pp. 137-138)
    {
      const cost = vehicleCost(vedette(), catalog);
      expect(cost.lines.every((line) => line.cite.book === BOOK)).toBe(true);
      // The structural lines are the vehicle cost table's page; the weapons and their rounds are priced from the price list.
      expect(cost.lines.map((line) => line.cite.page)).toEqual(expect.arrayContaining([137, 138]));
      expect(cost.lines.filter((line) => line.cite.page === 138).map((line) => line.label)).toEqual(["Autocannon/5", "Autocannon/5 Ammo", "Machine Gun", "Machine Gun Ammo"]);
    }
  });
});

describe("the engines the book builds a vehicle with (p. 119)", () => {
  it("the engines the book builds a vehicle with (p. 119)", () => {
    // offers internal combustion and the standard, XL and Clan XL fusion engines, and no Light engine
    {
      const rules = rulesetOf(MR98).rules;
      expect(rules?.vehicle?.engines).toEqual(["ice", "standard", "xl", "xl-clan"]);
      // The XL engine is half the shielded weight; the Light engine's three-quarters is not the book's (the part is not in it).
      expect(rules?.vehicle?.engineShare).toEqual({ xl: 0.5, "xl-clan": 0.5 });
      // Each tech base gets its own XL: the Inner Sphere vehicle the Inner Sphere engine (2 items), the Clan one its own (1 item).
      expect(engineChoices(vedette()).map(([id]) => id)).toEqual(["ice", "standard", "xl"]);
      expect(engineChoices(vedette({ techBase: "clan", engine: { type: "standard" } })).map(([id]) => id)).toEqual(["ice", "standard", "xl-clan"]);
    }
    // is no XL internal combustion engine, as the page says
    {
      // 50 t at Cruising 5 with an ICE is rated 250 and weighs 25; under the edition no ICE variant beyond the plain one is offered.
      expect(engineChoices(vedette()).map(([id]) => id)).not.toContain("ice-xl");
      expect(engineWeight(vedette({ engine: { type: "ice" } }))).toBe(25);
    }
  });
});

describe("the cites under the 1998 book", () => {
  it("the cites under the 1998 book", () => {
    // cites the under-weight rule p. 119 and the Vehicle Table p. 118
    {
      // 50 tons with only the controls and structure: 42.5 tons are not used.
      const bare = build(MR98, { motive: "tracked", tons: 50, cruise: 5, engine: { type: "ice" } });
      const weight = said(bare, "weight", "error");
      expect(weight).toHaveLength(1);
      expect(weight[0]?.cite).toEqual({ book: BOOK, page: 119 });
      // A WiGE is not one of the book's seven types: the Vehicle Table is where that is said.
      const wige = said(build(MR98, { motive: "wige", tons: 20, cruise: 5 }), "type", "error");
      expect(wige).toHaveLength(1);
      expect(wige[0]?.cite).toEqual({ book: BOOK, page: 118 });
    }
    // cites the heat sink and turret rules p. 120
    {
      // An ICE engine gives no free sinks: four medium lasers make 12 heat and the unit has 10.
      const hot = build(MR98, { motive: "tracked", tons: 20, cruise: 5, engine: { type: "ice" }, heatSinks: { count: 10 } }, [
        mountOf("l1", "medium-laser-is", "f"), mountOf("l2", "medium-laser-is", "f"), mountOf("l3", "medium-laser-is", "f"), mountOf("l4", "medium-laser-is", "f"),
      ]);
      const heat = said(hot, "heat", "error");
      expect(heat).toHaveLength(1);
      expect(heat[0]?.cite).toEqual({ book: BOOK, page: 120 });
      const vtol = said(build(MR98, { motive: "vtol", tons: 20, cruise: 5, turret: true }), "type", "error");
      expect(vtol.map((f) => f.message)).toEqual(["A VTOL may not carry a turret."]);
      expect(vtol[0]?.cite).toEqual({ book: BOOK, page: 120 });
    }
    // cites the Omni rules p. 120, as the book prints them with the construction chapter's second page
    {
      const rules = rulesetOf(MR98).rules;
      expect(rules?.vehicle?.omni?.page).toBe(120);
      expect(rules?.vehicle?.checkPages["omni-turret-capacity"]).toBe(120);
      expect(rules?.vehicle?.checkPages["omni-overweight"]).toBe(120);
    }
    // maps the VTOL movement rule the Battle Value's jumping bonus rests on (Revised p. 59, the book's p. 57)
    {
      const vtol = build(MR98, { motive: "vtol", tons: 20, cruise: 5, armor: { type: "standard", tons: 2, points: { f: 10, l: 6, r: 6, b: 4, rot: 2 } } });
      const line = vehicleBattleValue1(vtol, catalog).lines.find((l) => l.label === "Defensive movement factor");
      expect(line?.note).toContain("a VTOL's, with the jumping bonus, p. 57");
    }
  });
});

describe("an Unlimited vehicle with a heavy Gauss rifle", () => {
  it("says only that the item is not in the book, never the front-or-rear rule of another book", () => {
    const tank = build(MR98, {
      motive: "tracked", tons: 70, cruise: 3, rulesLevel: "unlimited", heatSinks: { count: 10 },
      armor: { type: "standard", tons: 10, points: { f: 30, l: 20, r: 20, b: 30, t: 20 } },
    }, [mountOf("hg", "heavy-gauss-rifle-is", "l"), mountOf("hg-ammo", "ammo-heavy-gauss-rifle-is", "body")]);
    const text = JSON.stringify(findings(tank));
    // The book has neither the item nor its placement rule (Revised p. 138), so neither is said of it.
    expect(text).not.toContain("front or the rear");
    expect(text).not.toContain("heavy Gauss");
    // The BV1 has no figure for it: the tables the book does print have no row for it.
    const bv = vehicleBattleValue1(tank, catalog);
    expect(bv.unvalued.join(" ")).toContain("BattleTech Master Rules");
    expect(bv.complete).toBe(false);
  });
});

describe("labels and the offer", () => {
  it("labels and the offer", () => {
    // calls a vehicle's Battle Value BV1 and offers the edition as a copy target for vehicles
    {
      expect(bvLabel(MR98, "vehicle")).toBe("BV1");
      expect(bvLabel(MR, "vehicle")).toBe("BV1");
      expect(copyTargets(MR, "vehicle").map((e) => e.id)).toContain(MR98);
      expect(copyTargets(MR98, "vehicle").map((e) => e.id)).toContain(MR);
    }
    // calls infantry's and battle armor's Battle Value BV1 too
    {
      // Both families come to the edition with its own Battle Value (Task 12): every family the 1998 book builds is BV1 under it.
      expect(bvLabel(MR98, "infantry")).toBe("BV1");
      expect(bvLabel(MR98, "battlearmor")).toBe("BV1");
    }
  });
});
