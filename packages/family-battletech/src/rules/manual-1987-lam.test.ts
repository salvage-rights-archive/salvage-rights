// The BattleTech Manual (FASA 1626, 1987): its Land-Air 'Mech, plan `manual-1987-plan.md` task 5. p. 78 prints the one construction line it adds
// to the BattleMech steps (conversion equipment of 10 percent of the tonnage) and p. 84 prices the conversion at 75 percent of the weapons and
// structure before the tonnage multiplier. The book prints no tonnage cap of its own (audit s. 5) and its modes (pp. 74-75) are play text the
// tool does not model.
import { beforeAll, describe, expect, it } from "vitest";
import { partOffered, rulesetOf } from "../data/rulesets";
import { configurationChoices } from "./availability";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { unitCost } from "./cost";
import { bipedRecord } from "./fixtures";
import { conversionTons, weights } from "./mech";
import type { MechRecord } from "./mech";

const EDITION = "manual-1987";
const BOOK = "The BattleTech Manual: The Rules of Warfare";
const COMPENDIUM = "compendium-1990";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A Land-Air 'Mech of the edition, no armor or mounts of its own: each test adds what it needs. */
const shell = (tons: number, patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, tons, configuration: "lam" }),
  armor: {},
  ...patch,
  chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: tons * 4 }, ...patch.chassis },
  mounts: patch.mounts ?? [],
});
const lamFindings = (record: MechRecord) => runChecks(record, catalog).filter((f) => f.check === "lam");

describe("a Land-Air 'Mech under The BattleTech Manual", () => {
  it("prints its own construction and cost pages, 10 percent and a half-ton rounding, with no tonnage cap", () => {
    // p. 78 gives the 10 percent beside the BattleMech steps; p. 84 prices the conversion. The book sets no cap on a LAM's tonnage, so the
    // 'Mech range of p. 78 (10 to 100 tons) is the only limit.
    expect(rulesetOf(EDITION).rules?.lam).toMatchObject({ page: 78, costPage: 84, conversionPercent: 10, rounding: "half-ton", costFactor: 0.75, plain: true, movement: { page: 74 } });
    expect(rulesetOf(EDITION).rules?.lam?.modes?.map((m) => m.page)).toEqual([74, 74, 75, 74]);
  });

  it("offers the body, and not the bimodal LAM the book does not print", () => {
    expect(partOffered("configuration", "lam", EDITION, "standard")).toBe(true);
    const keys = configurationChoices(shell(50), "").map(([key]) => key);
    expect(keys).toContain("lam");
    expect(keys).not.toContain("bimodal-lam");
  });

  it("weighs conversion equipment as 10 percent of the tonnage rounded up to the next half ton", () => {
    expect([10, 15, 50, 65, 75, 100].map((tons) => conversionTons(shell(tons)))).toEqual([1, 1.5, 5, 6.5, 7.5, 10]);
    expect(weights(shell(65), catalog.factsOf).lines.find((line) => line.label === "Conversion equipment")?.tons).toBe(6.5);
  });

  it("sets no tonnage cap, where the Compendium weighs at most 55 tons", () => {
    // The book prints no cap: a 65-ton or a 100-ton LAM is clean here, and the later book's own cap still names its page.
    expect([50, 65, 100].map((tons) => lamFindings(shell(tons)))).toEqual([[], [], []]);
    expect(lamFindings({ ...shell(65), editionId: COMPENDIUM })).toMatchObject([{ message: expect.stringContaining("weighs at most 55 tons") }]);
  });

  it("runs the LAM's construction check for this book: it is not one the book leaves off", () => {
    // The check is on, so its findings cite this book's p. 78: a shell that breaks a rule the plain LAM rules keep (see the Compendium's
    // own tests, which pin the rules) would raise one here. The list of checks the book leaves off is the proof it runs.
    expect(rulesetOf(EDITION).rules?.checksOff ?? []).not.toContain("lam");
  });

  it("prices conversion at 75 percent of the weapons and structure before the multiplier, on p. 84", () => {
    const record = shell(50);
    const cost = unitCost(record, catalog);
    const line = cost.lines.find((each) => each.label === "Conversion equipment");
    expect(line?.cost).toBeCloseTo(0.75 * (cost.structural + cost.equipment), 3);
    expect(line?.cite).toEqual({ book: BOOK, page: 84 });
  });
});
