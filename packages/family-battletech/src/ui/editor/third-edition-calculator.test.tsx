// The Third Edition prints no cost table (audit s. 6), so its calculator panel prices the record by the 1998 Master Rules' tables and says on the panel
// that they are borrowed (owner ruling 21). It prints no Battle Value, Combat Value or tonnage limit (audit s. 7), so the panel shows the cost alone: no
// figure, no pilot skill inputs, no Combat Value box, and no balance note naming a method the book does not print. Plan `third-edition-plan.md`, task 3.
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import type { Catalog } from "../../rules/catalog";
import { loadCatalog } from "../../rules/catalog";
import { bipedRecord, mount } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import CalculatorPanel from "./CalculatorPanel";

const EDITION = "third-edition";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
afterEach(cleanup);

/** A 50-ton shell of the edition with a medium laser, an AC/10 and a ton of its rounds. */
const walker = (): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  armor: {
    HD: { front: 3 },
    CT: { front: 4, rear: 2 },
    LT: { front: 3, rear: 2 },
    RT: { front: 3, rear: 2 },
    LA: { front: 2 },
    RA: { front: 2 },
    LL: { front: 2 },
    RL: { front: 2 },
  },
  mounts: [mount("laser", "medium-laser-is", "LT", 0), mount("ac", "ac-10-is", "RT", 0), mount("ammo", "ammo-ac-10-is", "RT", 7)],
});

describe("the calculator panel under the Third Edition", () => {
  it("shows the cost alone: no Battle Value figure, no pilot skills and no Combat Value box", () => {
    render(<CalculatorPanel record={walker()} catalog={catalog} />);
    const panel = screen.getByRole("region", { name: "Cost" });
    expect(within(panel).queryByTestId("bv-total")).toBeNull();
    expect(within(panel).queryByLabelText("Gunnery")).toBeNull();
    expect(within(panel).queryByLabelText("Piloting")).toBeNull();
    expect(within(panel).queryByLabelText("Combat Value")).toBeNull();
    expect(within(panel).getByTestId("cost-total").textContent).toMatch(/C-bills/);
    // No figure and no label under any of the book's absent names.
    expect(panel.textContent).not.toMatch(/BV\d|Battle Value \d|Combat Value \d/);
  });

  it("says the prices are borrowed from the 1998 Master Rules, and cites that book for the cost", () => {
    render(<CalculatorPanel record={walker()} catalog={catalog} />);
    const panel = screen.getByRole("region", { name: "Cost" });
    expect(within(panel).getByTestId("cost-borrowed").textContent).toBe(
      "BattleTech (Third Edition) prints no cost table; priced by the Master Rules (FASA 1707) tables.",
    );
    // The 1998 book's Costs Table and price list, printed pp. 136-138, named as the book's own panel names it (with its publisher).
    expect(panel.textContent).toContain("Cost: BattleTech Master Rules (FASA), pp. 136-138.");
    // No printed price, because no sheet stands behind a record built here.
    expect(within(panel).queryByTestId("cost-printed")).toBeNull();
  });

  it("names no balance method at all: not an agreed tonnage, not a page, not a figure", () => {
    render(<CalculatorPanel record={walker()} catalog={catalog} />);
    const note = screen.getByTestId("balance-note").textContent ?? "";
    expect(note).toBe("The book prints no Battle Value.");
    expect(note).not.toMatch(/tonnage|agreed|p\. \d/);
  });
});
