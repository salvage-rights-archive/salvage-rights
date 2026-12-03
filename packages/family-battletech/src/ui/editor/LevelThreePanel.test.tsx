// The Level Three construction options panel (Maximum Tech, Revised pp. 62-65): shown to a 'Mech of Master Rules, Revised that reaches Level Three, one checkbox for each option, and nowhere else.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { bipedRecord } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import LevelThreePanel, { levelThreeChoices } from "./LevelThreePanel";

afterEach(cleanup);
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const three = (patch: Partial<MechRecord> = {}): MechRecord => bipedRecord({ editionId: "master-rules-revised", year: null, rulesLevel: "experimental", ...patch });

describe("the choices", () => {
  it("are the five options at Level Three, none at Level Two, none under a current edition, none on an OmniMech", () => {
    expect(levelThreeChoices(three()).map((c) => c.id)).toEqual(["utility", "armless", "limits", "fractional", "armored-engine", "armored-cockpit"]);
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
    render(<LevelThreePanel record={three({ levelThree: { utility: true } })} catalog={catalog} onEdit={onEdit} />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(6);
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
    const { container } = render(<LevelThreePanel record={three({ rulesLevel: "standard" })} catalog={catalog} onEdit={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });
});

describe("fractional accounting and the hand-held weapon", () => {
  it("offers fractional accounting at Level Three, with its page", () => {
    expect(levelThreeChoices(three()).map((c) => c.id)).toContain("fractional");
    render(<LevelThreePanel record={three()} catalog={catalog} onEdit={vi.fn()} />);
    expect(screen.getByLabelText(/Fractional accounting \(Maximum Tech, Revised, p\. 57\)/)).toBeTruthy();
  });
  it("builds the book's example from a weapon: a medium laser with its 3 single heat sinks, held in the left hand", () => {
    const onEdit = vi.fn();
    render(<LevelThreePanel record={three()} catalog={catalog} onEdit={onEdit} />);
    fireEvent.change(screen.getByLabelText("Hand-held weapon"), { target: { value: "medium-laser-is" } });
    fireEvent.click(screen.getByRole("button", { name: "Add hand-held weapon" }));
    const draft = three({ mounts: [] });
    (onEdit.mock.calls[0]?.[0] as (d: MechRecord) => void)(draft);
    const host = draft.mounts.find((m) => m.equipmentId === "hand-held-weapon-is");
    expect(host).toMatchObject({ location: "LA" });
    const inside = draft.mounts.filter((m) => m.heldIn === host?.id);
    expect(inside.map((m) => m.equipmentId)).toEqual(["medium-laser-is", "heat-sink-is", "heat-sink-is", "heat-sink-is"]);
  });
  it("adds the weapon's ammunition, and removes the whole weapon with what it holds", () => {
    const onEdit = vi.fn();
    render(<LevelThreePanel record={three()} catalog={catalog} onEdit={onEdit} />);
    fireEvent.change(screen.getByLabelText("Hand-held weapon"), { target: { value: "srm-6-is" } });
    fireEvent.click(screen.getByRole("button", { name: "Add hand-held weapon" }));
    const draft = three({ mounts: [] });
    (onEdit.mock.calls[0]?.[0] as (d: MechRecord) => void)(draft);
    expect(draft.mounts.filter((m) => m.heldIn !== undefined).map((m) => m.equipmentId)).toEqual(["srm-6-is", "ammo-srm-6-is", "heat-sink-is", "heat-sink-is", "heat-sink-is", "heat-sink-is"]);
    cleanup();
    const onRemove = vi.fn();
    render(<LevelThreePanel record={draft} catalog={catalog} onEdit={onRemove} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove hand-held weapon" }));
    const after = structuredClone(draft);
    (onRemove.mock.calls[0]?.[0] as (d: MechRecord) => void)(after);
    expect(after.mounts).toEqual([]);
  });
});
