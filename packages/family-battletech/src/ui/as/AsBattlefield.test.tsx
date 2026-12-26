import "fake-indexeddb/auto";
import { cleanup, configure, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { newAsForce } from "../../rules/as-force";
import { newAsUnit } from "../../rules/as-unit";
import AsBattlefieldPage from "./AsBattlefieldPage";
import AsTablePage from "./AsTablePage";
import { openAsStorage } from "./storage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

async function openTable(type: string) {
  const user = userEvent.setup();
  const storage = await openAsStorage();
  const unit = newAsUnit("u1");
  unit.name = { chassis: "Test Walker", model: "TW-1" };
  unit.card = { ...unit.card, type, armor: 4, structure: 3, move: [{ mode: type === "AF" ? "a" : "", inches: 8 }], tmm: type === "AF" ? null : 2, damage: { s: { value: 2 }, m: { value: 2 }, l: { value: 1 } } };
  await storage.save(unit);
  await storage.saveForce({ ...newAsForce("f1", "Lance"), members: [{ unitId: "u1", skill: 4 }] });
  render(<MemoryRouter initialEntries={["/table?force=f1"]}><AsTablePage /></MemoryRouter>);
  await screen.findByRole("heading", { name: /Lance: turn/ });
  return user;
}

describe("the battlefield rules page", () => {
  it("opens a calculator, takes answers and rolls its dice", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0); // every die is a 1
    const user = userEvent.setup();
    render(<MemoryRouter><AsBattlefieldPage /></MemoryRouter>);
    await user.click(screen.getByText("Skidding and collisions"));
    const calc = await screen.findByRole("group", { name: "Skidding and collisions" });
    expect(within(calc).getByRole("status").textContent).toMatch(/Target Number 6\./);
    await user.click(within(calc).getByRole("button", { name: "Roll: 2D6" }));
    expect(within(calc).getByRole("status").textContent).toMatch(/2: it skids 6"/);
    await user.selectOptions(within(calc).getByLabelText("Unit"), "four");
    expect(within(calc).getByRole("status").textContent).toMatch(/Target Number 4\./);
  });

  it("lists the command abilities in our words", () => {
    render(<MemoryRouter><AsBattlefieldPage /></MemoryRouter>);
    expect(screen.getByText("Camouflage, p. 103").parentElement?.textContent).toMatch(/Removed by errata/);
  });
});

describe("the table's new controls", () => {
  it("sets conditions, jams a unit and applies a fall at once", async () => {
    const user = await openTable("BM");
    await user.selectOptions(screen.getByLabelText("Weather"), "rain");
    expect(screen.getByText("Battlefield conditions: Rain")).toBeTruthy();
    expect(screen.getByText("+1")).toBeTruthy();
    await user.type(screen.getByLabelText("Damage taken"), "2");
    await user.click(screen.getByRole("button", { name: "Apply it at once" }));
    expect(screen.getByText("Armor 2 of 4")).toBeTruthy();
    await user.selectOptions(screen.getByLabelText("Interference through next turn"), "attack");
    await user.click(screen.getByRole("button", { name: "Stage the hit" }));
    await user.click(screen.getByRole("button", { name: "End the turn" }));
    expect(screen.getByText("Interference")).toBeTruthy();
    expect(screen.getByText("+2")).toBeTruthy();
  });

  it("lets the crew leave only after asking, with the optional rule on", async () => {
    const user = await openTable("BM");
    expect(screen.queryByRole("button", { name: "Eject" })).toBeNull();
    await user.click(screen.getByLabelText(/Ejection and self-destruct/));
    await user.click(screen.getByRole("button", { name: "Eject" }));
    await user.click(screen.getByRole("button", { name: "Yes, the crew leaves" }));
    expect(screen.getByText("gone: it stands immobile and makes no attacks")).toBeTruthy();
  });

  it("tracks a fighter's altitude and tells its Control Roll", async () => {
    const user = await openTable("AF");
    await user.selectOptions(screen.getByLabelText("Altitude"), "1");
    expect(screen.getByText(/Control Roll of 6\+ in the End Phase/)).toBeTruthy();
  });
});
