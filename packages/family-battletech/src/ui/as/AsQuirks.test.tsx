import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openStore } from "@salvage-rights/shared";
import { newAsForce } from "../../rules/as-force";
import { isTable } from "../../rules/as-table";
import { newAsUnit } from "../../rules/as-unit";
import AsTablePage from "./AsTablePage";
import AsUnitPage from "./AsUnitPage";
import { openAsStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("design quirks of an Alpha Strike unit", () => {
  it("are saved on the unit, and count at the table only when the switch is on", async () => {
    const user = userEvent.setup();
    const storage = await openAsStorage();
    const unit = newAsUnit("u1");
    unit.name = { chassis: "Test Walker", model: "" };
    unit.card = { ...unit.card, armor: 4, structure: 3, move: [{ mode: "", inches: 8 }], tmm: 2 };
    await storage.save(unit);
    await storage.saveForce({ ...newAsForce("f1", "Lance"), members: [{ unitId: "u1", skill: 4 }] });
    const router = createMemoryRouter(
      [
        { path: "/unit", Component: AsUnitPage },
        { path: "/table", Component: AsTablePage },
      ],
      { initialEntries: ["/unit?id=u1"] },
    );
    render(<RouterProvider router={router} />);
    await user.selectOptions(await screen.findByLabelText("Add a design quirk"), "obsolete");
    await user.click(screen.getByRole("button", { name: "Add quirk" }));
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => {
      expect((await storage.get("u1"))?.unit?.quirks).toEqual([{ id: "obsolete" }]);
    });

    await router.navigate("/table?force=f1");
    const toggle = await screen.findByRole("checkbox", { name: /Design quirks count in play/ });
    expect((toggle as HTMLInputElement).checked).toBe(false);
    expect(screen.getAllByText(/Obsolete/).length).toBeGreaterThan(0);
    await user.click(toggle);
    const played = async () => {
      const saved = await (await openStore("battletech")).get<unknown>("as-table:f1");
      return isTable(saved) ? saved.units[0]?.play.quirks : "no table";
    };
    await waitFor(async () => {
      expect(await played()).toEqual(["obsolete"]);
    });
    await user.click(toggle);
    await waitFor(async () => {
      expect(await played()).toBeUndefined();
    });
    expect((await storage.get("u1"))?.unit?.quirks).toEqual([{ id: "obsolete" }]);
  });
});
