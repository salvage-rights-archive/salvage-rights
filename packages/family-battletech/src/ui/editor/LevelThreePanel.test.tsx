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
  it("offers a current edition only the armless 'Mech at Licensed non-canon, under the older book's heading", () => {
    const tw = bipedRecord({ editionId: "total-warfare", year: 3140, rulesLevel: "licensed-noncanon" });
    expect(levelThreeChoices(tw).map((c) => c.id)).toEqual(["armless"]);
    render(<LevelThreePanel record={tw} catalog={catalog} onEdit={vi.fn()} />);
    expect(screen.getByText("From an earlier book: construction options")).toBeTruthy();
    expect(screen.getByLabelText(/Armless 'Mech \(Maximum Tech, Revised, p\. 62\)/)).toBeTruthy();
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
  it("takes the arm armor with the arms when the armless option is chosen (Maximum Tech p. 62)", () => {
    const onEdit = vi.fn();
    render(<LevelThreePanel record={three()} catalog={catalog} onEdit={onEdit} />);
    fireEvent.click(screen.getByLabelText(/Armless 'Mech/));
    const d = three();
    (onEdit.mock.calls[0]?.[0] as (d: MechRecord) => void)(d);
    expect(d.levelThree).toEqual({ armless: true });
    expect(d.armor.LA).toBeUndefined();
    expect(d.armor.RA).toBeUndefined();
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

describe("a hand-held weapon of several weapons, armor, Artemis and TAG (pp. 79-80, review 9 T6 and T7)", () => {
  const built = (record: MechRecord, weapon: string) => {
    const onEdit = vi.fn();
    render(<LevelThreePanel record={record} catalog={catalog} onEdit={onEdit} />);
    fireEvent.change(screen.getByLabelText("Hand-held weapon"), { target: { value: weapon } });
    fireEvent.click(screen.getByRole("button", { name: "Add hand-held weapon" }));
    const draft = structuredClone(record);
    (onEdit.mock.calls[0]?.[0] as (d: MechRecord) => void)(draft);
    cleanup();
    return draft;
  };
  const edit = (record: MechRecord, act: () => void) => {
    const onEdit = vi.fn();
    render(<LevelThreePanel record={record} catalog={catalog} onEdit={onEdit} />);
    act();
    const draft = structuredClone(record);
    (onEdit.mock.calls[0]?.[0] as (d: MechRecord) => void)(draft);
    cleanup();
    return draft;
  };
  it("holds the single heat sink of the record's own tech base: a Clan 'Mech's weapon gets Clan sinks", () => {
    const clan = built(three({ techBase: "clan", mounts: [] }), "er-medium-laser-clan");
    expect(clan.mounts.filter((m) => m.heldIn !== undefined).map((m) => m.equipmentId)).toEqual(["er-medium-laser-clan", ...Array<string>(5).fill("heat-sink-clan")]);
  });
  it("adds another weapon to the one it holds: ten medium lasers are one hand-held weapon (p. 79)", () => {
    const one = built(three({ mounts: [] }), "medium-laser-is");
    const two = edit(one, () => {
      fireEvent.change(screen.getByLabelText("Another weapon"), { target: { value: "small-laser-is" } });
      fireEvent.click(screen.getByRole("button", { name: "Add to the hand-held weapon" }));
    });
    const host = two.mounts.find((m) => m.equipmentId === "hand-held-weapon-is");
    expect(two.mounts.filter((m) => m.heldIn === host?.id).map((m) => m.equipmentId)).toEqual(["medium-laser-is", "heat-sink-is", "heat-sink-is", "heat-sink-is", "small-laser-is", "heat-sink-is"]);
  });
  it("takes an armor amount (standard armor, p. 79)", () => {
    const one = built(three({ mounts: [] }), "medium-laser-is");
    const armored = edit(one, () => {
      fireEvent.change(screen.getByLabelText("Armor points on it"), { target: { value: "12" } });
    });
    expect(armored.mounts.find((m) => m.equipmentId === "hand-held-weapon-is")?.amount).toBe(12);
  });
  it("may carry Artemis IV and TAG, and no other equipment (p. 79), and drops them again", () => {
    const one = built(three({ mounts: [] }), "lrm-10-is");
    const withArtemis = edit(one, () => {
      fireEvent.click(screen.getByLabelText("Artemis IV"));
    });
    const host = withArtemis.mounts.find((m) => m.equipmentId === "hand-held-weapon-is");
    expect(withArtemis.mounts.filter((m) => m.heldIn === host?.id).map((m) => m.equipmentId)).toContain("artemis-iv-is");
    expect(screen.queryByLabelText("ECM")).toBeNull();
    const removed = edit(withArtemis, () => {
      fireEvent.click(screen.getByLabelText("Artemis IV"));
    });
    expect(removed.mounts.some((m) => m.equipmentId === "artemis-iv-is")).toBe(false);
  });
});

describe("a level lowered below Level Three (review 9 T36)", () => {
  it("hides the panel of a record that holds no option, and shows every option the lowered record holds, each checked, so the rules check can name them", () => {
    const { container } = render(<LevelThreePanel record={three({ rulesLevel: "standard" })} catalog={catalog} onEdit={vi.fn()} />);
    expect(container.firstChild).toBeNull();
    cleanup();
    const lowered = three({ rulesLevel: "standard", levelThree: { utility: true, armless: true, armored: { engine: true } } });
    render(<LevelThreePanel record={lowered} catalog={catalog} onEdit={vi.fn()} />);
    const checked = screen.getAllByRole("checkbox").filter((box) => (box as HTMLInputElement).checked).map((box) => (box as HTMLInputElement).labels?.[0]?.textContent?.split(" (")[0]);
    expect(checked).toEqual(["Utility 'Mech", "Armless 'Mech", "Armored engine"]);
    expect(lowered.levelThree).toEqual({ utility: true, armless: true, armored: { engine: true } });
  });
});
