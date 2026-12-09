// The Fourth Edition prints no Battle Value (audit 7), so its calculator panel shows the cost alone: no figure, no pilot skill inputs, and one hint
// line for the book's own balance method, an agreed tonnage limit (r.p38), outside the Battle Value slot (plan fourth-edition, task 5; owner rulings
// 16 and 22).
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import type { Catalog } from "../../rules/catalog";
import { loadCatalog } from "../../rules/catalog";
import { fourthEditionReadyMechs } from "../../rules/fourth-edition-ready-made";
import { bipedRecord } from "../../rules/fixtures";
import CalculatorPanel from "./CalculatorPanel";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
afterEach(cleanup);

const commando = () => {
  const [mech] = fourthEditionReadyMechs(catalog);
  if (mech === undefined) throw new Error("the box has no ready-made 'Mechs");
  return mech;
};

describe("the calculator panel under the Fourth Edition", () => {
  it("shows the cost alone, with no Battle Value figure and no pilot skill inputs", () => {
    render(<CalculatorPanel record={commando()} catalog={catalog} />);
    const panel = screen.getByRole("region", { name: "Cost" });
    expect(within(panel).queryByTestId("bv-total")).toBeNull();
    expect(within(panel).queryByLabelText("Gunnery")).toBeNull();
    expect(within(panel).queryByLabelText("Piloting")).toBeNull();
    expect(within(panel).getByTestId("cost-total").textContent).toMatch(/C-bills/);
    // No figure and no label; the one sentence that says the book prints none is the help line, not a figure in the slot.
    expect(panel.textContent).not.toMatch(/BV\d|Battle Value \d/);
  });

  it("describes the book's own balance method, an agreed tonnage limit, outside the Battle Value slot", () => {
    render(<CalculatorPanel record={commando()} catalog={catalog} />);
    const note = screen.getByTestId("balance-note").textContent ?? "";
    expect(note).toContain("agreed tonnage only");
    expect(note).toContain("p. 38");
    expect(note).not.toMatch(/BV\d|Battle Value \d/);
  });

  it("leaves an edition that prints a Battle Value as it was: BV2, the pilot skills, and no tonnage note", () => {
    render(<CalculatorPanel record={bipedRecord({ editionId: "total-warfare" })} catalog={catalog} />);
    const panel = screen.getByRole("region", { name: "BV2 (Battle Value 2) and cost" });
    expect(within(panel).getByTestId("bv-total")).toBeTruthy();
    expect(within(panel).getByLabelText("Gunnery")).toBeTruthy();
    expect(within(panel).queryByTestId("balance-note")).toBeNull();
  });
});
