// The battle armor editor's panels, on made-up suits.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { newBaRecord } from "../../rules/battlearmor/record";
import type { BaRecord } from "../../rules/battlearmor/record";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { ArmorPanel, EquipmentPanel, MotivePanel } from "./BaPanels";
import { linesOf } from "./BaSheet";
import type { BaOnEdit } from "./edit";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
afterEach(cleanup);

const suit = (over: Partial<BaRecord> = {}): BaRecord => ({ ...newBaRecord({ weightClass: "medium", year: 3100, rulesLevel: "advanced" }, "tw"), ...over });
const editing = (record: BaRecord): BaOnEdit => (change) => {
  change(record);
};

describe("battle armor editor panels", () => {
  it("weighs mixed armor by its own tech base in the hint", () => {
    render(<ArmorPanel record={suit({ mixed: true, armor: { type: "standard", points: 4, techBase: "clan" } })} onEdit={() => undefined} />);
    expect(screen.getByText(/25 kg a point/)).toBeTruthy();
  });

  it("prints an anti-personnel weapon as one on the sheet, with no empty place", () => {
    const record = suit({ mounts: [{ id: "w", equipmentId: "inf-auto-rifle-is", name: "Rifle", location: "", apm: true }] });
    const { weapons, items } = linesOf(record, catalog);
    expect(weapons).toEqual([]);
    expect(items).toEqual([expect.stringMatching(/\(anti-personnel\)$/)]);
  });

  it("sets a cargo lifter's capacity and a modular adaptor", () => {
    const record = suit({ manipulators: { la: "cargo-lifter", ra: "none" } });
    render(<MotivePanel record={record} onEdit={editing(record)} />);
    fireEvent.change(screen.getByLabelText("Left arm lifting capacity"), { target: { value: "1.5" } });
    fireEvent.click(screen.getByLabelText("Left arm modular equipment adaptor"));
    expect(record.manipulators).toMatchObject({ laSize: 1.5, laAdaptor: true });
  });

  it("adds an anti-personnel weapon once the suit has a mount for it", () => {
    const record = suit({ mounts: [{ id: "a", equipmentId: "ba-ap-mount-is", name: "Mount", location: "la" }] });
    render(<EquipmentPanel record={record} catalog={catalog} onEdit={editing(record)} />);
    fireEvent.change(screen.getByLabelText("Anti-personnel weapon"), { target: { value: "inf-auto-rifle-is" } });
    fireEvent.click(screen.getByRole("button", { name: "Add anti-personnel weapon" }));
    expect(record.mounts[1]).toMatchObject({ equipmentId: "inf-auto-rifle-is", apm: true });
  });

  it("lists an anti-personnel weapon with no place, and asks for mission equipment's weight", () => {
    const record = suit({
      mounts: [
        { id: "w", equipmentId: "inf-auto-rifle-is", name: "Rifle", location: "", apm: true },
        { id: "c", equipmentId: "ba-mission-equipment-is", name: "Cargo", location: "body" },
      ],
    });
    render(<EquipmentPanel record={record} catalog={catalog} onEdit={editing(record)} />);
    expect(screen.getByRole("button", { name: /Remove Rifle|Remove Auto/ })).toBeTruthy();
    expect(screen.getByLabelText("Cargo (kg)")).toBeTruthy();
  });
});
