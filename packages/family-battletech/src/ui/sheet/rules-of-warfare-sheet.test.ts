// BattleTech Compendium: The Rules of Warfare: the record sheet prints a Combat Value line above a Cost line where other editions print a
// Battle Value, and the value is typed, never worked out (audit C s.4; design s.5). Its heat scale runs 00 to 30 with no Overflow box and the
// thresholds of its own pp. 53-55 (audit C s.7), its sheets put Clan and Inner Sphere beside the tech base, the consciousness track is
// 3, 5, 7, 10, 11, Dead and the critical table is laid out as its sheets are. Plan `rules-of-warfare-plan.md`, task 5.
import { render } from "@testing-library/react";
import { createElement } from "react";
import { beforeAll, describe, expect, it } from "vitest";
import { bvLabel, playCites } from "../../data/editions";
import { CONSCIOUSNESS } from "../../data/sheet";
import { rulesetOf } from "../../data/rulesets";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { unitCost } from "../../rules/cost";
import { bipedRecord, mount } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import RecordSheet from "./RecordSheet";
import { sheetFacts } from "./facts";

const ROW = "rules-of-warfare";
const BOOK = "BattleTech Compendium: The Rules of Warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 65-ton Inner Sphere 'Mech of this book, as the Axman of its readout (audit C s.4). */
const mech = (patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId: ROW, techBase: "inner-sphere", year: null, rulesLevel: "standard", tons: 65 }),
  chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 260 } },
  mounts: [mount("ml", "medium-laser-is", "RA", 0)],
  ...patch,
});

/** The heat scale of pp. 53-55 and the sheets (audit C s.7): every level that has an effect, in its own wording, down to 00 with no Overflow box. */
const HEAT_SCALE: [number, string][] = [
  [30, "Shutdown"],
  [28, "Ammo Explosion avoid 8+"],
  [26, "Shutdown avoid 10+"],
  [25, "-5 Movement Points"],
  [24, "+4 Modifier to Fire"],
  [23, "Ammo Explosion avoid 6+"],
  [22, "Shutdown avoid 8+"],
  [20, "-4 Movement Points"],
  [19, "Ammo Explosion avoid 4+"],
  [18, "Shutdown avoid 6+"],
  [17, "+3 Modifier to Fire"],
  [15, "-3 Movement Points"],
  [14, "Shutdown avoid 4+"],
  [13, "+2 Modifier to fire"],
  [10, "-2 Movement Points"],
  [8, "+1 Modifier to Fire"],
  [5, "-1 Movement Points"],
];

describe("the Rules of Warfare's record sheet", () => {
  it("prints the book's Combat Value line, blank until a figure is typed, over the Cost line", () => {
    const facts = sheetFacts(mech(), catalog);
    expect(facts.combat?.label).toBe("Combat Value");
    expect(facts.combat?.value).toBe("");
    const { container } = render(createElement(RecordSheet, { record: mech(), catalog }));
    expect(container.textContent).toContain("Combat Value:");
    expect(container.textContent).toContain("Cost:");
    // Nothing is worked out for the line: no figure stands where the blank is.
    expect(container.querySelector("[data-combat-figure]")?.textContent).toBe("Combat Value: ");
  });

  it("prints the figure that was typed, and never a worked-out one", () => {
    const typed = mech({ combatValue: 4094 });
    expect(sheetFacts(typed, catalog).combat?.value).toBe("4094");
    const { container } = render(createElement(RecordSheet, { record: typed, catalog }));
    expect(container.textContent).toContain("Combat Value: 4094");
  });

  it("prints the computed price on the Cost line", () => {
    expect(sheetFacts(mech(), catalog).combat?.cost).toBe(unitCost(mech(), catalog).total.toLocaleString("en-US"));
  });

  it("prints no Battle Value of any kind, and no stand-in for one", () => {
    expect(bvLabel(ROW, "mech")).toBeUndefined();
    const facts = sheetFacts(mech(), catalog);
    expect([facts.bvLabel, facts.battleValue, facts.battleValueBeside]).toEqual([undefined, undefined, undefined]);
    const { container } = render(createElement(RecordSheet, { record: mech(), catalog }));
    expect(container.textContent).not.toMatch(/BV\d|Battle Value \d/);
  });

  it("names Clan and Inner Sphere beside the tech base, and the sheets' consciousness track", () => {
    expect(CONSCIOUSNESS).toEqual(["3", "5", "7", "10", "11", "Dead"]);
    const { container } = render(createElement(RecordSheet, { record: mech(), catalog }));
    expect(container.textContent).toContain("Tech Base:");
    expect(container.textContent).toContain("Inner Sphere");
    expect(container.textContent).toContain("Consciousness #");
    expect(container.textContent).toContain("Dead");
  });
});

describe("the Rules of Warfare's heat scale", () => {
  it("runs 00 to 30 with no Overflow box, in the wording of pp. 53-55", () => {
    const heat = rulesetOf(ROW).rules?.heat;
    expect(heat?.cite).toEqual({ book: BOOK, page: 53 });
    expect(heat?.top).toBe(30);
    expect(heat?.overflow).toBe(false);
    expect(heat?.rows.map((row): [number, string] => [row.level, row.effect])).toEqual(HEAT_SCALE);

    const { container } = render(createElement(RecordSheet, { record: mech(), catalog }));
    const scale = container.querySelector("[data-heat-scale]");
    expect(scale?.textContent).not.toContain("Overflow");
    expect(scale?.querySelectorAll("[data-level]")).toHaveLength(31);
    const at = (level: number) => container.querySelector(`[data-heat="${String(level)}"]`)?.textContent ?? "";
    for (const [level, effect] of HEAT_SCALE) expect(at(level)).toContain(effect);
  });
});

describe("the Rules of Warfare's play pages", () => {
  it("cites the pages of its own book, and leaves off the rules it does not print", () => {
    expect(playCites(ROW)).toBe(
      `${BOOK}: weapon figures p. 104-106; movement heat p. 53; heat effects p. 53-55; target movement modifier p. 37; ` +
        "consciousness rolls p. 17; MASC p. 119; triple-strength myomer p. 121-122; physical weapons p. 117; damage transfer p. 41; " +
        "MechWarrior skills p. 15-17.",
    );
    // It prints no stealth armor; its damage transfer is "Transferring Damage" on p. 41, and its diagram on p. 9.
    expect(playCites(ROW)).not.toMatch(/stealth/i);
  });
});
