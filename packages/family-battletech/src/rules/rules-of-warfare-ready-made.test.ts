// BattleTech Compendium: The Rules of Warfare (1995) with CityTech, Second Edition (1994): the ready-made units its two books print (plan
// rules-of-warfare, task 8; design ss.6-7, s.9 item 8). CityTech's twelve are read in `edition-citytech-2nd-1994-audit.md` s.14 (four
// Inner Sphere 'Mechs, four Clan OmniMechs, four vehicles); the eight of the Technical Readout are printed pages 125-132, read from the page
// images and recorded in `rules-of-warfare-audit-C.md` s.11. Both books print no Battle Value, no cost on those pages and no year; the eight
// record sheets at the back of the Compendium print a cost and a Combat Value, the box prints no price at all.
import { beforeAll, describe, expect, it } from "vitest";
import { ALL_EDITIONS, bvLabel, offeredEditions } from "../data/editions";
import { RULES_OF_WARFARE_COST } from "../data/cost-master-rules";
import { rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import type { MechRecord } from "./mech";
import { weights } from "./mech";
import { officialState } from "./official";
import { resolveBase, resolveConfiguration } from "./omni";
import { readyMadeOf } from "./rules-of-warfare-ready-made";
import { vehicleTally } from "./vehicle/vehicle";

const EDITION = "rules-of-warfare";
const RULES_OF_WARFARE = "BattleTech Compendium: The Rules of Warfare";
const CITYTECH = "CityTech, Second Edition";
const designs = () => rulesetOf(EDITION).rules?.readyMade ?? [];
const design = (name: string) => designs().find((row) => row.name.includes(name))!;

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** The figure a sheet prints for each design: tonnage, engine rating, heat sinks and armor points (both torsos counted once). */
const CARDS: readonly { name: string; tons: number; engine?: number; cruise?: number; sinks: number; armor: number }[] = [
  // CityTech, Inner Sphere (audit s.14.1), 30 to 80 tons.
  { name: "JVN-10P", tons: 30, engine: 180, sinks: 10, armor: 64 },
  { name: "CN9-D", tons: 50, engine: 300, sinks: 10, armor: 136 },
  { name: "ON1-M", tons: 75, engine: 300, sinks: 11, armor: 224 },
  { name: "VTR-9K", tons: 80, engine: 320, sinks: 15, armor: 200 },
  // CityTech, Clan OmniMechs (s.14.2).
  { name: "Uller", tons: 30, engine: 180, sinks: 10, armor: 77 },
  { name: "Black Hawk", tons: 50, engine: 250, sinks: 14, armor: 156 },
  { name: "Mad Cat", tons: 75, engine: 375, sinks: 15, armor: 230 },
  { name: "Daishi", tons: 100, engine: 300, sinks: 15, armor: 304 },
  // CityTech, vehicles (s.14.3): cruise MP, no heat sinks on an ICE engine.
  { name: "Condor", tons: 50, cruise: 8, sinks: 6, armor: 96 },
  { name: "Vedette", tons: 50, cruise: 5, sinks: 0, armor: 96 },
  { name: "Hetzer", tons: 40, cruise: 4, sinks: 0, armor: 96 },
  { name: "Demolisher", tons: 80, cruise: 3, sinks: 0, armor: 160 },
  // The Technical Readout, pp. 125-132 (audit C s.11).
  { name: "RVN-3L", tons: 35, engine: 210, sinks: 11, armor: 81 },
  { name: "BSW-X1", tons: 55, engine: 275, sinks: 11, armor: 161 },
  { name: "AXM-2N", tons: 65, engine: 260, sinks: 10, armor: 179 },
  { name: "MAL-1R", tons: 90, engine: 270, sinks: 11, armor: 206 },
  { name: "Hunchback IIC", tons: 50, engine: 200, sinks: 12, armor: 96 },
  { name: "Vulture", tons: 60, engine: 300, sinks: 12, armor: 163 },
  { name: "Thor", tons: 70, engine: 350, sinks: 14, armor: 182 },
];

const armorOf = (record: MechRecord) => Object.values(record.armor).reduce((n, part) => n + part.front + (part.rear ?? 0), 0);

describe("the ready-made units of the edition's two books", () => {
  it("offers and weighs the nineteen designs", () => {
    {
      // offers nineteen designs under this edition alone: seven Inner Sphere 'Mechs, six Clan OmniMechs and four vehicles
      expect(designs()).toHaveLength(19);
      const families = designs().map((row) => row.family ?? "mech");
      expect(families.filter((f) => f === "mech")).toHaveLength(9);
      expect(families.filter((f) => f === "omni")).toHaveLength(6);
      expect(families.filter((f) => f === "vehicle")).toHaveLength(4);
      for (const id of ["total-warfare", "bcr-tm", "master-rules-revised", "master-rules-1998"]) expect(rulesetOf(id).rules?.readyMade, id).toBeUndefined();
      expect(offeredEditions().map((e) => e.id)).toContain(EDITION);
    }
    {
      // prints the sheet's tonnage, engine, heat sinks and armor on every design, and each adds up to its tonnage
      for (const card of CARDS) {
        const made = readyMadeOf(design(card.name).id, catalog);
        if ("motive" in made) continue;
        // An OmniMech's own weight is its Prime configuration's (the base alone is no unit).
        const mech = ("body" in made ? (resolveConfiguration(made, made.primaryId) as MechRecord) : made) as MechRecord;
        expect(mech.tons, card.name).toBe(card.tons);
        expect(mech.chassis.engine.rating, card.name).toBe(card.engine);
        expect(mech.chassis.heatSinks.count, card.name).toBe(card.sinks);
        expect(armorOf(mech), card.name).toBe(card.armor);
        // A pod-mounted double heat sink is a heat sink of the 'Mech: it is counted in the chassis's sink total, so it weighs once there and
        // nothing again in the pods. Three pages count theirs twice, in the fixed line and again in the pod space, and their parts therefore
        // weigh what every item on the page adds to, not the chassis's printed figure: the Black Hawk 46 of its 50, the Mad Cat 73 of 75 and
        // the Daishi 93 of 100 (each slip says so). Every other design weighs what it prints, but the Thor, whose own page adds to 69.5
        // against its 70. The Bushwacker's 161 points are 9 t at the book's own ferro-fibrous rounding (p. 116) and its machine-gun ammunition is
        // the sheet's half ton (p. 126), so it weighs 55.
        const actual: Record<string, number> = { "Black Hawk": 46, "Mad Cat": 73, Daishi: 93, Thor: 69.5 };
        expect(weights(mech, catalog.factsOf).total, card.name).toBe(actual[card.name] ?? card.tons);
        if (actual[card.name] !== undefined) expect(design(card.name).slips?.join(" "), card.name).toMatch(/twice|half a ton|half-ton|half ton/);
      }
    }
    {
      // adds every vehicle's parts to its tonnage, with the engine and armor the sheet prints
      for (const card of CARDS.filter((one) => one.cruise !== undefined)) {
        const made = readyMadeOf(design(card.name).id, catalog);
        if (!("motive" in made)) throw new Error(`${card.name} is no vehicle`);
        expect([made.cruise, made.heatSinks.count], card.name).toEqual([card.cruise, card.sinks]);
        const points = Object.values(made.armor.points).reduce((a, b) => a + b, 0);
        expect(points, card.name).toBe(card.armor);
        const tally = vehicleTally(made, catalog);
        expect(tally.unknown, card.name).toEqual([]);
        // The Condor's parts come to 49.7 tons; the note on its slip records the shortfall (rulings 30 and 32).
        expect(Math.abs(tally.total - card.tons), card.name).toBeLessThanOrEqual(0.5);
      }
    }
  });

  it("marks, notes and cites each design", () => {
    {
      // marks each design OFFICIAL in the book it was printed in, even where our checks flag it
      for (const row of designs()) {
        const made = readyMadeOf(row.id, catalog);
        const book = row.book ?? "";
        expect(book, row.name).toMatch(/^(BattleTech Compendium: The Rules of Warfare|CityTech, Second Edition)$/);
        if ("motive" in made) expect(officialState({ ...made, official: made.official } as never)).toBeTruthy();
        else if (!("body" in made)) expect(officialState(made)).toMatchObject({ official: true, book });
        expect(made.official?.page, row.name).toBe(row.sheet);
      }
    }
    {
      // keeps the Mad Cat's pod space at 27.5, its printed 28 noted, and the Vedette's turret at 1.0 with the printed 0.8 noted
      expect(design("Mad Cat").slips?.join(" ")).toMatch(/27\.5/);
      expect(design("Mad Cat").slips?.join(" ")).toMatch(/28/);
      expect(design("Vedette").slips?.join(" ")).toMatch(/0\.8/);
      const vedette = readyMadeOf(design("Vedette").id, catalog);
      if (!("motive" in vedette)) throw new Error("the Vedette is no vehicle");
      expect(vedette.turretTons).toBe(1);
    }
    {
      // builds the Black Hawk from its locations, not its printed 160, and records the Thor's 69.5 t against 70
      const made = readyMadeOf(design("Black Hawk").id, catalog);
      if (!("body" in made)) throw new Error("the Black Hawk is no OmniMech");
      expect(armorOf(resolveBase(made))).toBe(156);
      expect(design("Black Hawk").slips?.join(" ")).toMatch(/160/);
      expect(design("Thor").slips?.join(" ")).toMatch(/69\.5|70/);
    }
    {
      // cites the printed page of each design, and both pages where both books print it
      expect(design("RVN-3L").book).toBe(RULES_OF_WARFARE);
      expect(design("RVN-3L").sheet).toBe(125);
      expect(design("Condor").book).toBe(CITYTECH);
      expect(design("Condor").sheet).toBe(84);
      // The Mad Cat is one design printed twice: the box's sheet (p. 81) and the readout (p. 132).
      const madCat = designs().filter((row) => row.name.includes("Mad Cat"));
      expect(madCat).toHaveLength(1);
      expect(madCat[0]?.also).toEqual({ book: RULES_OF_WARFARE, sheet: 132 });
      expect(madCat[0]?.slips?.join(" ")).toMatch(/CASE/);
    }
  });

  it("prints no year, Battle Value or invented price", () => {
    {
      // prints no year on any design and no Battle Value of any kind
      for (const row of designs()) expect(row.year, row.name).toBeUndefined();
      expect([bvLabel(EDITION, "mech"), bvLabel(EDITION, "vehicle")]).toEqual([undefined, undefined]);
      expect(ALL_EDITIONS.find((one) => one.id === EDITION)?.noBattleValue).toBe(true);
    }
    {
      // gives a CityTech unit no price (the box prints none) and the readout's sheet cost where the sheet prints one
      for (const row of designs().filter((one) => one.book === CITYTECH && !one.name.includes("Mad Cat"))) expect(row.cost, row.name).toBeUndefined();
      // The Mad Cat is CityTech's design, but the Compendium's sheet prints its price (audit C s.4).
      expect(design("Mad Cat").book).toBe(CITYTECH);
      expect(design("RVN-3L").cost).toBe(5_692_950);
      expect(design("Mad Cat").cost).toBe(24_012_734);
      expect(rulesetOf(EDITION).rules?.cost?.tables.mech).toBe(RULES_OF_WARFARE_COST.tables.mech);
    }
  });

});
