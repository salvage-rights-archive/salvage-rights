// The Fourth Edition's sheet and play pages: its heat scale stops at 30 with no Overflow box and carries its r.p32 effects, its engine table prints
// a manufacturer beside every rating (r.p41), a box design's sheet prints the year it carries as "Technology Base" (r.p41, S2-S29), and its play
// cites name the pages of its own book (plan fourth-edition, task 6). Figures from `edition-4th-1996-audit.md` sections 3.2, 8.1, 9.5 and 9.6.
import { render } from "@testing-library/react";
import { createElement } from "react";
import { beforeAll, describe, expect, it } from "vitest";
import { playCites } from "../../data/editions";
import { ENGINE_MAKERS } from "../../data/sheet";
import { rulesetOf } from "../../data/rulesets";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { copyToEdition } from "../../rules/copy-edition";
import { fourthEditionReadyMechs } from "../../rules/fourth-edition-ready-made";
import RecordSheet from "./RecordSheet";
import { sheetFacts } from "./facts";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** The box's first sheet (Commando COM-2D), a ready-made record of the edition. */
const commando = () => {
  const [mech] = fourthEditionReadyMechs(catalog);
  if (mech === undefined) throw new Error("the box has no ready-made 'Mechs");
  return mech;
};

/** The Heat Scale of r.p32, as the audit reads it: every level the page prints, and the number the avoid roll needs. */
const HEAT_SCALE: [number, string][] = [
  [30, "Shutdown"],
  [28, "Ammo Exp. avoid on 8+"],
  [26, "Shutdown, avoid on 10+"],
  [25, "-5 Movement Points"],
  [24, "+4 Modifier to Fire"],
  [23, "Ammo Exp. avoid on 6+"],
  [22, "Shutdown, avoid on 8+"],
  [20, "-4 Movement Points"],
  [19, "Ammo Exp. avoid on 4+"],
  [18, "Shutdown, avoid on 6+"],
  [17, "+3 Modifier to Fire"],
  [15, "-3 Movement Points"],
  [14, "Shutdown, avoid on 4+"],
  [13, "+2 Modifier to Fire"],
  [10, "-2 Movement Points"],
  [8, "+1 Modifier to Fire"],
  [5, "-1 Movement Points"],
];

describe("the Fourth Edition's heat scale and engine makers", () => {
  it("prints the r.p32 effects to 30, with no Overflow box", () => {
    const heat = rulesetOf("fourth-edition").rules?.heat;
    expect(heat?.cite).toEqual({ book: "BattleTech (Fourth Edition)", page: 32 });
    expect(heat?.top).toBe(30);
    expect(heat?.overflow).toBe(false);
    expect(heat?.rows.map((row): [number, string] => [row.level, row.effect])).toEqual(HEAT_SCALE);

    const { container } = render(createElement(RecordSheet, { record: commando(), catalog }));
    const scale = container.querySelector("[data-heat-scale]");
    expect(scale?.textContent).not.toContain("Overflow");
    expect(scale?.querySelectorAll("[data-level]")).toHaveLength(31);
    const at = (level: number) => container.querySelector(`[data-heat="${String(level)}"]`)?.textContent ?? "";
    for (const [level, effect] of HEAT_SCALE) expect(at(level)).toContain(effect);
  });

  it("names the manufacturer the r.p41 table prints beside each rating", () => {
    const rules = rulesetOf("fourth-edition").rules;
    expect(Object.keys(rules?.engineMakers ?? {})).toHaveLength(79);
    for (let rating = 10; rating <= 400; rating += 5) expect(rules?.engineMakers?.[rating], String(rating)).toBeTruthy();
    expect([ENGINE_MAKERS[10], ENGINE_MAKERS[100], ENGINE_MAKERS[210], ENGINE_MAKERS[300], ENGINE_MAKERS[400]]).toEqual(["Omni", "Hermes", "GM", "Vlar", "LTV"]);

    const facts = sheetFacts(commando(), catalog);
    expect(facts.engine).toBe("GM 150");
    const { container } = render(createElement(RecordSheet, { record: commando(), catalog }));
    expect(container.textContent).toContain("Engine: GM 150");
  });

  it("prints no Rules level: the book names the game's level and marks no item with one (r.p4)", () => {
    expect(sheetFacts(commando(), catalog).level).toBeUndefined();
    const { container } = render(createElement(RecordSheet, { record: commando(), catalog }));
    expect(container.textContent).not.toContain("Rules level");
  });

  it("prints the box design's own year where its sheet carries it, and none for a design copied out of the box", () => {
    expect(sheetFacts(commando(), catalog).year).toBe("2463");
    // Taken into the player's 'Mechs under an id of its own, the record still cites its sheet, so the year still shows.
    expect(sheetFacts({ ...commando(), id: "8f6d1c2e-taken" }, catalog).year).toBe("2463");
    // Copied to the 1998 book the design is that book's, which prints no box year: the edition's list has no such sheet.
    expect(sheetFacts(copyToEdition(commando(), "master-rules-1998", catalog).record, catalog).year).toBeUndefined();
    const { container } = render(createElement(RecordSheet, { record: commando(), catalog }));
    expect(container.textContent).toContain("Year: 2463");
  });

  it("cites the pages of its own book for the play rules", () => {
    expect(playCites("fourth-edition")).toBe(
      "BattleTech (Fourth Edition): weapon figures p. 45; movement heat p. 12 and 32; heat effects p. 32-33; target movement modifier p. 22; " +
        "consciousness rolls p. 10; hit location p. 23; missile hits p. 21; piloting skill rolls p. 14.",
    );
    // No MASC, triple-strength myomer or stealth armor: the book has no page for them, and they are left off rather than guessed.
    expect(playCites("fourth-edition")).not.toMatch(/MASC|triple-strength|stealth/i);
  });
});

describe("a box design's printed slip on its sheet", () => {
  it("is named on the Hermes II sheet, with the printed value, and absent from the Commando sheet", () => {
    const hermes = fourthEditionReadyMechs(catalog).find((m) => m.name.model === "HER-2S");
    if (hermes === undefined) throw new Error("no Hermes");
    const { container, unmount } = render(createElement(RecordSheet, { record: hermes, catalog }));
    expect(container.textContent).toMatch(/Corrected from the original print: .*"RI"/);
    unmount();
    const plain = render(createElement(RecordSheet, { record: commando(), catalog }));
    expect(plain.container.textContent).not.toMatch(/Corrected from the original print/);
  });
});
