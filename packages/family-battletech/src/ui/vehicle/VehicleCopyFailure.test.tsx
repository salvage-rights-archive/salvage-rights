// A copy that cannot be made is not a save that failed: each says its own thing, on the shelf and in the editor.
import "fake-indexeddb/auto";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { newVehicleRecord } from "../../rules/vehicle/vehicle";
import { STORAGE_WRITE_FAILED } from "../storage";
import { COPY_FAILED } from "./edit";
import VehicleEditorPage from "./VehicleEditorPage";
import VehicleShelf from "./VehicleShelf";
import { VEHICLE_EDITOR } from "./routes";
import { openVehicleStorage } from "./storage";

/** The dialog works out what the target lacks with the same function before the copy is made, so the failure is switched on only when the copy button is pressed. */
const failing = vi.hoisted(() => ({ on: false }));
vi.mock("../../rules/vehicle/copy", async (original) => {
  const actual = await original<typeof import("../../rules/vehicle/copy")>();
  return {
    ...actual,
    copyVehicleToEdition: (...args: Parameters<typeof actual.copyVehicleToEdition>) => {
      if (failing.on) throw new Error("the copy cannot be made");
      return actual.copyVehicleToEdition(...args);
    },
  };
});

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  failing.on = false;
});
afterEach(cleanup);

await loadCatalog();
const saveTank = async () => void (await (await openVehicleStorage()).save({ ...newVehicleRecord({ id: "t1", chassis: "Anvil", model: "A1", year: 3060, rulesLevel: "standard", motive: "tracked", tons: 50, cruise: 3 }) }));

async function chooseCopy(user: ReturnType<typeof userEvent.setup>, openerName: string) {
  await user.click(await screen.findByRole("button", { name: openerName }));
  const dialog = await screen.findByRole("dialog");
  failing.on = true;
  await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
}

describe("a copy that cannot be made", () => {
  it("is said on the shelf as a copy that failed, not as a save that failed", async () => {
    await saveTank();
    const user = userEvent.setup();
    render(<MemoryRouter><VehicleShelf /></MemoryRouter>);
    await chooseCopy(user, "Copy to another edition: Anvil A1");
    expect((await screen.findByRole("alert")).textContent).toBe(COPY_FAILED);
    expect(screen.queryByText(STORAGE_WRITE_FAILED)).toBeNull();
    expect(await (await openVehicleStorage()).list()).toHaveLength(1);
  });

  it("is said in the editor as a copy that failed, not as a save that failed", async () => {
    await saveTank();
    const user = userEvent.setup();
    const router = createMemoryRouter([{ path: VEHICLE_EDITOR, element: <VehicleEditorPage /> }, { path: "*", element: <h1>elsewhere</h1> }], { initialEntries: [`${VEHICLE_EDITOR}?id=t1`] });
    render(<RouterProvider router={router} />);
    await chooseCopy(user, "Copy to another edition");
    expect((await screen.findAllByRole("alert")).map((a) => a.textContent)).toContain(COPY_FAILED);
    expect(screen.queryByText(STORAGE_WRITE_FAILED)).toBeNull();
    expect(await (await openVehicleStorage()).list()).toHaveLength(1);
  });
});
