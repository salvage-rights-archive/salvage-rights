// The Fourth Edition prints no Battle Value (audit 7), so its record sheet prints no Battle Value line: no label, no figure and no stand-in for one
// (plan fourth-edition, task 5; owner rulings 16 and 22). Figures from `edition-4th-1996-audit.md`; plan `fourth-edition-plan.md`, task 5.
import { render } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import type { Catalog } from "../../rules/catalog";
import { loadCatalog } from "../../rules/catalog";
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

describe("the Fourth Edition's record sheet", () => {
  it("prints no Battle Value line, and no figure standing in for one", () => {
    const facts = sheetFacts(commando(), catalog);
    expect([facts.bvLabel, facts.battleValue, facts.battleValueFrom]).toEqual([undefined, undefined, undefined]);
    const { container } = render(<RecordSheet record={commando()} catalog={catalog} />);
    expect(container.textContent).not.toMatch(/BV\d|Battle Value/);
  });
});
