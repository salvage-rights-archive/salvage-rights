// The Rules of Warfare prints no Battle Value and no method for the Combat Value its sheets carry, so its calculator panel shows the cost
// alone, no pilot skill inputs and no Battle Value figure; its one help line says the book prints no method, and the typed Combat Value
// gets a field of its own (audit C s.4; design s.5; plan rules-of-warfare, task 5).
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { bipedRecord } from "../../rules/fixtures";
import { MECH_COMPARE } from "./OmniBar";
import CalculatorPanel from "./CalculatorPanel";

const ROW = "rules-of-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
afterEach(cleanup);

const mech = () => bipedRecord({ editionId: ROW, techBase: "inner-sphere", year: null, rulesLevel: "standard" });

describe("the calculator panel under the Rules of Warfare", () => {
  it("shows the cost alone, with no Battle Value figure and no pilot skill inputs", () => {
    render(<CalculatorPanel record={mech()} catalog={catalog} />);
    const panel = screen.getByRole("region", { name: "Cost" });
    expect(within(panel).queryByTestId("bv-total")).toBeNull();
    expect(within(panel).queryByLabelText("Gunnery")).toBeNull();
    expect(within(panel).queryByLabelText("Piloting")).toBeNull();
    expect(within(panel).getByTestId("cost-total").textContent).toMatch(/C-bills/);
    expect(panel.textContent).not.toMatch(/BV\d|Battle Value \d/);
  });

  it("says the book prints no method for its Combat Value, naming the book and the page", () => {
    render(<CalculatorPanel record={mech()} catalog={catalog} />);
    const note = screen.getByTestId("balance-note").textContent ?? "";
    expect(note).toContain("Combat Value");
    expect(note).toContain("no method");
    expect(note).toContain("p. 102");
    expect(note).not.toMatch(/BV\d|Battle Value \d/);
  });

  it("takes the typed Combat Value, and leaves it blank when cleared", () => {
    const onCombatValue = vi.fn();
    function Panel() {
      const [record, setRecord] = useState(mech());
      return (
        <CalculatorPanel
          record={record}
          catalog={catalog}
          onCombatValue={(value) => {
            onCombatValue(value);
            setRecord((d) => {
              const next = { ...d };
              if (value === undefined) delete next.combatValue;
              else next.combatValue = value;
              return next;
            });
          }}
        />
      );
    }
    render(<Panel />);
    const field = screen.getByLabelText("Combat Value");
    fireEvent.change(field, { target: { value: "4094" } });
    expect(onCombatValue).toHaveBeenLastCalledWith(4094);
    expect((field as HTMLInputElement).value).toBe("4094");
    fireEvent.change(field, { target: { value: "" } });
    expect(onCombatValue).toHaveBeenLastCalledWith(undefined);
    expect((field as HTMLInputElement).value).toBe("");
  });

  it("leaves an edition that prints a Battle Value as it was: BV2, the pilot skills, and no balance note", () => {
    render(<CalculatorPanel record={bipedRecord({ editionId: "total-warfare" })} catalog={catalog} />);
    const panel = screen.getByRole("region", { name: "BV2 (Battle Value 2) and cost" });
    expect(within(panel).getByTestId("bv-total")).toBeTruthy();
    expect(within(panel).getByLabelText("Gunnery")).toBeTruthy();
    expect(within(panel).queryByTestId("balance-note")).toBeNull();
    expect(within(panel).queryByLabelText("Combat Value")).toBeNull();
  });

  it("hides the Battle Value column of the OmniMech comparison under this edition", () => {
    const bvColumn = MECH_COMPARE[0];
    expect(bvColumn?.shown?.(ROW)).toBe(false);
    expect(bvColumn?.shown?.("total-warfare") ?? true).toBe(true);
  });
});
