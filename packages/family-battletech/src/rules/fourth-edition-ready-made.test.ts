// BattleTech, Fourth Edition (FASA 1604, 1996): the twenty-four 'Mechs its box prints on record sheets (S2-S14, S19-S29), offered as
// ready-made designs. Each is the sheet's figures (audit 8.1-8.3): tonnage, armor factor, engine rating and heat sinks as the card adds
// them; OFFICIAL as printed even where our checks find a slip (owner ruling 15); the printed year a sortable field, not a date the
// availability check reads (ruling 29); and the printed price kept (ruling 28). The five designs whose sheets put jump jets in the center
// torso run the placement check (design 2.6). Figures from `edition-4th-1996-audit.md`; plan `fourth-edition-plan.md`, task 3.
import { beforeAll, describe, expect } from "vitest";
import { rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import { fourthEditionReadyMechs } from "./fourth-edition-ready-made";
import { officialLabel, officialState } from "./official";
import type { MechRecord } from "./mech";
import { weights } from "./mech";
import { eachRow } from "./each-row";

const EDITION = "fourth-edition";
/** The engine-held sinks audit 3.4 reads from three sheets (rating / 25, down), pinned by name. */
const HELD_IN_ENGINE: Readonly<Record<string, number>> = { "COM-2D": 6, "PNT-9R": 5, "AS7-D": 12 };
/** What the box's sheets are called when a record cites them, and what a mark names for one sheet. */
const SHEETS = "FASA 1604 box record sheets";
const sheetNote = (sheet: number) => `FASA 1604 box, sheet S ${String(sheet)}`;
export const BOOK = SHEETS;

/** The card of one design: the sheet it is on, its chassis and model, and the figures the card adds up (audit 8.1, 8.2). */
interface Card {
  sheet: number;
  chassis: string;
  model: string;
  tons: number;
  engine: number;
  sinks: number;
  /** The armor factor the card prints: every location's points, both torsos counted twice. */
  armor: number;
  year: number;
  cost: number;
}

// Audit 8.1: the sheet, tonnage, engine rating, total heat sinks, Tech Base year and printed price. Audit 8.2: the armor factor.
const CARDS: readonly Card[] = [
  { sheet: 2, chassis: "Commando", model: "COM-2D", tons: 25, engine: 150, sinks: 10, armor: 64, year: 2463, cost: 1_891_250 },
  { sheet: 3, chassis: "Spider", model: "SDR-5V", tons: 30, engine: 240, sinks: 10, armor: 56, year: 2650, cost: 2_984_540 },
  { sheet: 4, chassis: "Jenner", model: "JR7-D", tons: 35, engine: 245, sinks: 10, armor: 64, year: 2784, cost: 3_198_376 },
  { sheet: 5, chassis: "Panther", model: "PNT-9R", tons: 35, engine: 140, sinks: 13, armor: 104, year: 2739, cost: 2_485_711 },
  { sheet: 6, chassis: "Assassin", model: "ASN-21", tons: 40, engine: 280, sinks: 10, armor: 72, year: 2980, cost: 3_765_814 },
  { sheet: 7, chassis: "Cicada", model: "CDA-2A", tons: 40, engine: 320, sinks: 10, armor: 64, year: 2840, cost: 3_705_218 },
  { sheet: 8, chassis: "Clint", model: "CLNT-2-3T", tons: 40, engine: 240, sinks: 10, armor: 72, year: 2507, cost: 3_572_380 },
  { sheet: 9, chassis: "Hermes II", model: "HER-2S", tons: 40, engine: 240, sinks: 10, armor: 120, year: 2798, cost: 3_165_680 },
  { sheet: 10, chassis: "Whitworth", model: "WTH-1", tons: 40, engine: 160, sinks: 10, armor: 128, year: 2610, cost: 2_912_934 },
  { sheet: 11, chassis: "Vindicator", model: "VND-1R", tons: 45, engine: 180, sinks: 16, armor: 144, year: 2826, cost: 3_181_083 },
  { sheet: 12, chassis: "Enforcer", model: "ENF-4R", tons: 50, engine: 200, sinks: 12, armor: 144, year: 2777, cost: 3_536_876 },
  { sheet: 13, chassis: "Hunchback", model: "HBK-4G", tons: 50, engine: 200, sinks: 13, armor: 160, year: 2572, cost: 3_467_876 },
  { sheet: 14, chassis: "Trebuchet", model: "TBT-5N", tons: 50, engine: 250, sinks: 10, armor: 120, year: 2780, cost: 4_239_501 },
  { sheet: 19, chassis: "Dervish", model: "DV-6M", tons: 55, engine: 275, sinks: 10, armor: 120, year: 2520, cost: 4_980_668 },
  { sheet: 20, chassis: "Dragon", model: "DRG-1N", tons: 60, engine: 300, sinks: 10, armor: 160, year: 2754, cost: 4_293_501 },
  { sheet: 21, chassis: "Quickdraw", model: "QKD-4G", tons: 60, engine: 300, sinks: 13, armor: 128, year: 2779, cost: 5_514_560 },
  { sheet: 22, chassis: "Catapult", model: "CPLT-C1", tons: 65, engine: 260, sinks: 15, armor: 160, year: 2561, cost: 5_790_126 },
  { sheet: 23, chassis: "Jagermech", model: "JM6-S", tons: 65, engine: 260, sinks: 10, armor: 96, year: 2890, cost: 5_248_926 },
  { sheet: 24, chassis: "Grasshopper", model: "GHR-5H", tons: 70, engine: 280, sinks: 22, armor: 208, year: 2786, cost: 6_024_574 },
  { sheet: 25, chassis: "Awesome", model: "AWS-8Q", tons: 80, engine: 240, sinks: 28, armor: 240, year: 2665, cost: 6_598_170 },
  { sheet: 26, chassis: "Zeus", model: "ZEU-6S", tons: 80, engine: 320, sinks: 17, armor: 184, year: 2439, cost: 7_617_901 },
  { sheet: 27, chassis: "Cyclops", model: "CP-10-Z", tons: 90, engine: 360, sinks: 12, armor: 160, year: 2710, cost: 9_375_360 },
  { sheet: 28, chassis: "Banshee", model: "BNC-3E", tons: 95, engine: 380, sinks: 16, armor: 240, year: 2475, cost: 9_530_854 },
  { sheet: 29, chassis: "Atlas", model: "AS7-D", tons: 100, engine: 300, sinks: 20, armor: 304, year: 2751, cost: 9_682_000 },
];

/** The five sheets that put jump jets in the center torso (design 2.6): Jenner, Assassin, Dervish, Quickdraw, Vindicator. */
const CENTER_TORSO_JETS = ["JR7-D", "ASN-21", "DV-6M", "QKD-4G", "VND-1R"];

let catalog: Catalog;
let mechs: MechRecord[];
beforeAll(async () => {
  catalog = await loadCatalog();
  mechs = fourthEditionReadyMechs(catalog);
});

const mechOf = (model: string): MechRecord => {
  const found = mechs.find((mech) => mech.name.model === model);
  if (found === undefined) throw new Error(`${model} is not one of the ready-made 'Mechs`);
  return found;
};
const armorPoints = (mech: MechRecord) => Object.values(mech.armor).reduce((sum, plate) => sum + (plate ? plate.front + (plate.rear ?? 0) : 0), 0);
const nonNotes = (mech: MechRecord) => runChecks(mech, catalog).filter((finding) => finding.level !== "note");

describe("the Fourth Edition box's ready-made 'Mechs", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["offers the twenty-four designs, each with the sheet the box prints it on", () => {
      expect(mechs.map((mech) => [mech.name.model, mech.name.chassis])).toEqual(CARDS.map((card) => [card.model, card.chassis]));
      expect(new Set(mechs.map((mech) => mech.id)).size).toBe(24);
      expect(mechs.every((mech) => mech.editionId === EDITION && mech.configuration === "biped" && mech.techBase === "inner-sphere")).toBe(true);
      expect(mechs.map((mech) => (mech.source?.kind === "book" ? mech.source.cite : undefined))).toEqual(CARDS.map((card) => ({ book: SHEETS, page: card.sheet })));
    }],

    ["stores each sheet's printed year and price as figures to sort by, not as the design's date", () => {
      expect(rulesetOf(EDITION).rules?.readyMade?.map((design) => [design.name, design.sheet, design.year, design.cost])).toEqual(
        CARDS.map((card) => [`${card.model} ${card.chassis}`, card.sheet, card.year, card.cost]),
      );
      // The printed year is the Technology Base: it sorts the list, and the availability check reads none of it (ruling 29).
      expect(mechs.map((mech) => mech.year)).toEqual(CARDS.map(() => null));
      expect(mechs.map((mech) => mech.source?.values.cost)).toEqual(CARDS.map((card) => card.cost));
    }],

    ["keeps the name variants the cards and scenarios print", () => {
      const aliases = Object.fromEntries((rulesetOf(EDITION).rules?.readyMade ?? []).map((design) => [design.name, design.aliases ?? []]));
      expect(aliases["WTH-1 Whitworth"]).toEqual(["WHT-1"]);
      expect(aliases["QKD-4G Quickdraw"]).toEqual(["QKG-4D"]);
      expect(aliases["JM6-S Jagermech"]).toEqual(["JagerMech"]);
    }],

    ["adds up each card: tonnage, armor factor, engine rating and heat sinks", () => {
      for (const card of CARDS) {
        const mech = mechOf(card.model);
        expect([card.model, weights(mech, catalog.factsOf).total], card.model).toEqual([card.model, card.tons]);
        expect([card.model, armorPoints(mech)], card.model).toEqual([card.model, card.armor]);
        // The engine rating is the tonnage times the Walking MP each sheet prints.
        const walk = card.engine / card.tons;
        expect([card.model, Number.isInteger(walk), walk * card.tons], card.model).toEqual([card.model, true, card.engine]);
        expect([card.model, mech.chassis.engine.rating, mech.chassis.heatSinks.count], card.model).toEqual([card.model, card.engine, card.sinks]);
        // The engine holds a sink for each 25 rating, down, and no more than the chassis has (r.p43, audit 3.4); every other sink is placed in a slot.
        const held = Math.min(card.sinks, Math.floor(card.engine / 25));
        const placed = mech.mounts.filter((mount) => mount.equipmentId === "heat-sink-is").length;
        expect([card.model, held, placed, held + placed], card.model).toEqual([card.model, held, card.sinks - held, card.sinks]);
        // The audit's own examples: the Commando 150 holds 6, the Panther 140 holds 5, the Atlas 300 holds 12.
        expect([card.model, held], card.model).toEqual([card.model, HELD_IN_ENGINE[card.model] ?? held]);
      }
    }],

    ["is OFFICIAL as printed, the mark naming the sheet", () => {
      for (const card of CARDS) {
        const mech = mechOf(card.model);
        expect([card.model, officialState(mech)], card.model).toEqual([card.model, { official: true, book: sheetNote(card.sheet) }]);
        expect([card.model, officialLabel(officialState(mech)).badge], card.model).toEqual([card.model, "OFFICIAL"]);
      }
    }],

    ["passes every check as a design of the box: no error and no warning, and the armor note alone", () => {
      for (const card of CARDS) {
        const found = runChecks(mechOf(card.model), catalog);
        expect([card.model, nonNotes(mechOf(card.model)).map((finding) => `${finding.check}: ${finding.message}`)], card.model).toEqual([card.model, []]);
        expect([card.model, [...new Set(found.map((finding) => finding.check))]], card.model).toEqual([card.model, ["armor"]]);
      }
    }],

    ["places the five center-torso jump jets without a finding (design 2.6)", () => {
      for (const model of CENTER_TORSO_JETS) {
        const mech = mechOf(model);
        const jets = mech.mounts.filter((mount) => mount.equipmentId === "jump-jet-is");
        expect([model, jets.some((jet) => jet.location === "CT")], model).toEqual([model, true]);
        expect([model, runChecks(mech, catalog).filter((finding) => finding.check === "placement")], model).toEqual([model, []]);
      }
      // The other nineteen sheets put every jet in a leg or a side torso.
      for (const card of CARDS.filter((entry) => !CENTER_TORSO_JETS.includes(entry.model))) {
        const jets = mechOf(card.model).mounts.filter((mount) => mount.equipmentId === "jump-jet-is");
        expect([card.model, jets.every((jet) => jet.location !== "CT")], card.model).toEqual([card.model, true]);
      }
    }],

    ["keeps the table's figure where a sheet prints a slip, and records the slip", () => {
      const slips = (model: string) => rulesetOf(EDITION).rules?.readyMade?.find((design) => design.name.includes(model))?.slips ?? [];
      // The Panther's legs print "Endo Steel", a structure this book does not have; its card gives 3.5 tons of plain structure.
      expect([mechOf("PNT-9R").chassis.structure, slips("PNT-9R").some((slip) => /Endo Steel/.test(slip))]).toEqual(["standard", true]);
      // The Hermes II prints its autocannon at "RI"; the right torso is where it is recorded and where the quick-start sheet has it.
      expect([mechOf("HER-2S").mounts.find((mount) => mount.equipmentId === "ac-5-is")?.location, slips("HER-2S").some((slip) => /"RI"/.test(slip))]).toEqual(["RT", true]);
      // The Enforcer prints the large laser's short range as 6 where its table (p. 45) says 5; the table's figure is the one kept.
      expect([catalog.byId("large-laser-is")?.range?.[1], slips("ENF-4R").some((slip) => /short range as 6/.test(slip))]).toEqual([5, true]);
      // The Jenner card prints the second pair of jump jets in the right torso twice; the sheet has them in the left torso.
      expect([mechOf("JR7-D").mounts.filter((mount) => mount.equipmentId === "jump-jet-is" && mount.location === "LT").length, slips("JR7-D").some((slip) => /right torso twice/.test(slip))]).toEqual([2, true]);
    }],

    ["offers a design under the edition's ruleset alone", () => {
      expect(rulesetOf(EDITION).rules?.readyMade).toHaveLength(24);
      expect(rulesetOf("master-rules-1998").rules?.readyMade).toBeUndefined();
    }],
  ])("the Fourth Edition box's ready-made 'Mechs: %s", (_name, run) => run());
});
