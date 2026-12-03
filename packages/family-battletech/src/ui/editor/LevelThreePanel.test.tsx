// The Level Three construction options panel (Maximum Tech, Revised pp. 62-65): shown to a 'Mech of Master Rules, Revised that reaches Level Three, one checkbox for each option, and nowhere else.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { bipedRecord } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import LevelThreePanel, { levelThreeChoices } from "./LevelThreePanel";

afterEach(cleanup);
const three = (patch: Partial<MechRecord> = {}): MechRecord => bipedRecord({ editionId: "master-rules-revised", year: null, rulesLevel: "experimental", ...patch });

describe("the choices", () => {
  it("are the five options at Level Three, none at Level Two, none under a current edition, none on an OmniMech", () => {
    expect(levelThreeChoices(three()).map((c) => c.id)).toEqual(["utility", "armless", "limits", "armored-engine", "armored-cockpit"]);
    expect(levelThreeChoices(three({ rulesLevel: "standard" }))).toEqual([]);
    expect(levelThreeChoices(bipedRecord({ editionId: "total-warfare", year: 3140, rulesLevel: "experimental" }))).toEqual([]);
    expect(levelThreeChoices(three({ unitType: "omnimech" }))).toEqual([]);
  });
  it("keep an option the record already uses visible at a lower level, so the checks can speak of it", () => {
    expect(levelThreeChoices(three({ rulesLevel: "standard", levelThree: { armless: true } })).map((c) => c.id)).toEqual(["armless"]);
  });
});

describe("the panel", () => {
  it("shows a checkbox for each option with the book and page that lists it, and sets and clears the record's choice", () => {
    const onEdit = vi.fn();
    render(<LevelThreePanel record={three({ levelThree: { utility: true } })} onEdit={onEdit} />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(5);
    expect((screen.getByLabelText(/Utility 'Mech \(Maximum Tech, Revised, p\. 64\)/) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText(/Armored cockpit \(Maximum Tech, Revised, p\. 62\)/) as HTMLInputElement).checked).toBe(false);
    fireEvent.click(screen.getByLabelText(/Armored cockpit/));
    const change = onEdit.mock.calls[0]?.[0] as (d: MechRecord) => void;
    const d = three({ levelThree: { utility: true } });
    change(d);
    expect(d.levelThree).toEqual({ utility: true, armored: { cockpit: true } });
    fireEvent.click(screen.getByLabelText(/Utility 'Mech/));
    const clear = onEdit.mock.calls[1]?.[0] as (d: MechRecord) => void;
    const e = three({ levelThree: { utility: true } });
    clear(e);
    expect(e.levelThree).toBeUndefined();
  });
  it("draws nothing where no option is offered", () => {
    const { container } = render(<LevelThreePanel record={three({ rulesLevel: "standard" })} onEdit={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });
});
