// Who carries what, in the battle armor editor and on the sheet.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { newBaRecord } from "../../rules/battlearmor/record";
import type { BaMount, BaRecord } from "../../rules/battlearmor/record";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { EquipmentPanel } from "./BaPanels";
import BaSheet, { linesOf } from "./BaSheet";
import type { BaOnEdit } from "./edit";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
afterEach(cleanup);

const laser = (over: Partial<BaMount> = {}): BaMount => ({ id: "l", equipmentId: "ba-small-laser-is", name: "Small Laser", location: "body", ...over });
const suit = (mounts: BaMount[], over: Partial<BaRecord> = {}): BaRecord => ({ ...newBaRecord({ weightClass: "heavy", year: 3100, rulesLevel: "advanced" }, "tw"), mounts, ...over });
const editing = (record: BaRecord): BaOnEdit => (change) => {
  change(record);
};
const options = (select: HTMLElement) => [...select.querySelectorAll("option")].map((o) => o.textContent);

describe("the Swarm bonus choice", () => {
  const claws = { weightClass: "medium", manipulators: { la: "battle-claw", ra: "battle-claw" } };

  it("is off until ticked, and saved with the design", () => {
    const record = suit([laser()], claws);
    render(<EquipmentPanel record={record} catalog={catalog} onEdit={editing(record)} />);
    const box = screen.getByLabelText(/every direct-fire weapon/) as HTMLInputElement;
    expect(box.checked).toBe(false);
    fireEvent.click(box);
    expect(record.swarmAllDirectFire).toBe(true);
  });

  it("is not offered to a suit that cannot swarm", () => {
    render(<EquipmentPanel record={suit([laser()], { body: "quad" })} catalog={catalog} onEdit={() => undefined} />);
    expect(screen.queryByLabelText(/every direct-fire weapon/)).toBeNull();
  });
});

describe("carried by", () => {
  it("offers every trooper, each trooper and the squad support mount", () => {
    render(<EquipmentPanel record={suit([laser()])} catalog={catalog} onEdit={() => undefined} />);
    expect(options(screen.getByLabelText("Carried by"))).toEqual(["Every trooper", "Trooper 1", "Trooper 2", "Trooper 3", "Trooper 4", "Squad support weapon"]);
  });

  it("sets a trooper or the squad support mount, never both", () => {
    const record = suit([laser()]);
    render(<EquipmentPanel record={record} catalog={catalog} onEdit={editing(record)} />);
    const select = screen.getByLabelText("Carried by");
    fireEvent.change(select, { target: { value: "3" } });
    expect(record.mounts[0]).toEqual(laser({ trooper: 3 }));
    fireEvent.change(select, { target: { value: "squad" } });
    expect(record.mounts[0]).toEqual(laser({ squadSupport: true }));
    fireEvent.change(select, { target: { value: "" } });
    expect(record.mounts[0]).toEqual(laser());
  });

  it("does not offer a quad the squad support mount", () => {
    render(<EquipmentPanel record={suit([laser()], { body: "quad" })} catalog={catalog} onEdit={() => undefined} />);
    expect(options(screen.getByLabelText("Carried by"))).not.toContain("Squad support weapon");
  });

  it("keeps showing a trooper the squad no longer has", () => {
    render(<EquipmentPanel record={suit([laser({ trooper: 5 })])} catalog={catalog} onEdit={() => undefined} />);
    expect((screen.getByLabelText("Carried by") as HTMLSelectElement).value).toBe("5");
    expect(options(screen.getByLabelText("Carried by"))).toContain("Trooper 5, not in the squad");
  });

  it("says what each suit carries of a squad support weapon", () => {
    render(<EquipmentPanel record={suit([laser({ squadSupport: true })])} catalog={catalog} onEdit={() => undefined} />);
    expect(screen.getByText(/100 kg of 200 kg per suit/)).toBeTruthy();
  });

  it("lists each suit's weight when they differ", () => {
    render(<EquipmentPanel record={suit([laser({ trooper: 2 })])} catalog={catalog} onEdit={() => undefined} />);
    expect(screen.getByText(/Trooper 2: \d+ kg/)).toBeTruthy();
  });
});

describe("the sheet", () => {
  it("lists one trooper's items under the trooper's number and marks the squad support weapon", () => {
    const record = suit([laser({ squadSupport: true }), laser({ id: "t", trooper: 3, location: "ra" }), { id: "e", equipmentId: "ba-ecm-suite-is", name: "ECM", location: "body", trooper: 1 }]);
    const { weapons, items, own } = linesOf(record, catalog);
    expect(weapons.map((w) => w.label)).toEqual([expect.stringContaining("squad support weapon")]);
    expect(items).toEqual([]);
    expect(own.map((o) => [o.trooper, o.weapons.length, o.items.length])).toEqual([[1, 0, 1], [3, 1, 0]]);
    const { container } = render(<BaSheet record={record} catalog={catalog} />);
    const text = container.textContent ?? "";
    expect(text).toContain("Trooper 3 only:");
    expect(text).toMatch(/Trooper 1 only: ECM Suite, Body/);
    expect(text).toContain("squad support weapon");
  });
});
