// The simplified fighter's sheet (Rules of Warfare pp. 70-75, plan rules-of-warfare task 9): it prints the class's figures, the armor as its
// points, the items with their tons and the play figures of pp. 73 and 75, and nothing of an engine, thrust or heat, which the system has none of.
import { render, within } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import type { Catalog } from "../../../rules/catalog";
import { loadCatalog } from "../../../rules/catalog";
import { checkSimplifiedFighter, newSimplifiedFighter } from "../../../rules/simplified-fighter";
import SimplifiedFighterSheet from "./SimplifiedFighterSheet";

const EDITION = "rules-of-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the simplified fighter's sheet", () => {
  it("prints the class's armor and allowance, the items, the bombs and the book's attack figures", () => {
    const record = newSimplifiedFighter(
      { id: "f1", chassis: "Light Fighter", classId: "light", bombs: 2, mounts: [{ equipmentId: "ppc-is" }, { equipmentId: "medium-laser-is" }] },
      EDITION,
    );
    const view = render(<SimplifiedFighterSheet record={record} catalog={catalog} />);
    const sheet = within(view.container).getByRole("region", { name: "Light Fighter simplified fighter" });
    expect(sheet.textContent).toContain("Light fighter");
    expect(sheet.textContent).toContain("25 points");
    expect(sheet.textContent).toContain("up to 10 tons");
    // The armor boxes are drawn, not read out: one box a point (p. 70).
    expect(sheet.querySelectorAll(".sf-sheet__pips li")).toHaveLength(25);
    expect(sheet.textContent).toContain("PPC");
    expect(sheet.textContent).toContain("Bombs: 2 of 5");
    expect(sheet.textContent).toContain("8 to hit (p. 73)");
    expect(sheet.textContent).toContain("6 to hit (p. 73)");
    expect(sheet.textContent).toContain("9 to hit (p. 75)");
    expect(sheet.textContent).toContain("Piloting Skill Roll at +1");
  });

  it("shows a fighter's findings beside its figures", () => {
    const record = newSimplifiedFighter({ id: "f2", chassis: "Over", classId: "light", mounts: [{ equipmentId: "ppc-is" }, { equipmentId: "ppc-is" }] }, EDITION);
    const findings = checkSimplifiedFighter(record, catalog);
    expect(findings.map((row) => row.check)).toEqual(["simplified-fighter-weight"]);
    const view = render(<SimplifiedFighterSheet record={record} catalog={catalog} findings={findings} />);
    expect(view.container.textContent).toContain("may mount 10 tons");
  });
});
