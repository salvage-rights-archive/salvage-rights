// The vehicle editor's "Download for MegaMekLab (.blk)": the vehicle on screen as a MegaMek file; an OmniVehicle configuration marks its pods.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { hephaestusChassis, hephaestusPrime } from "../../rules/vehicle/fixtures";
import VehicleEditorPage from "./VehicleEditorPage";
import { VEHICLE_EDITOR } from "./routes";
import { openVehicleStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const catalog = await loadCatalog();

/** Opens the editor on a saved vehicle, presses the button and gives back the text of the file made. */
async function download(id: string): Promise<string> {
  const made: string[] = [];
  vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
    void (blob as Blob).text().then((t) => made.push(t));
    return "blob:x";
  });
  const router = createMemoryRouter([{ path: VEHICLE_EDITOR, element: <VehicleEditorPage /> }], { initialEntries: [`${VEHICLE_EDITOR}?id=${id}`] });
  render(<RouterProvider router={router} />);
  await userEvent.setup().click(await screen.findByRole("button", { name: "Download for MegaMekLab (.blk)" }));
  await waitFor(() => {
    expect(made).toHaveLength(1);
  });
  return made[0] ?? "";
}

describe("Download for MegaMekLab (.blk)", () => {
  it("gives a vehicle as a MegaMek vehicle file and says the download started", async () => {
    await (await openVehicleStorage()).save(hephaestusPrime());
    const text = await download("heph");
    expect(text).toMatch(/<UnitType>\n(Tank|VTOL)\n<\/UnitType>/);
    expect(text).toMatch(/<Name>\nHephaestus/);
    expect(screen.getByRole("status").textContent).toBe("Download for MegaMekLab started.");
  });

  it("alerts the player to a vehicle that will not convert cleanly, and still downloads it", async () => {
    await (await openVehicleStorage()).save({ ...hephaestusPrime(), rulesLevel: "experimental" });
    expect(await download("heph")).toMatch(/<UnitType>/);
    expect(screen.getByRole("alert").textContent).toMatch(/^This unit does not convert cleanly\. .*rules level 3 \(Advanced\)/);
  });

  it("marks an OmniVehicle's configuration on screen as an Omni file with its pods", async () => {
    await (await openVehicleStorage()).saveChassis(hephaestusChassis(catalog, () => "prime"));
    const text = await download("heph");
    expect(text).toMatch(/<omni>\n1\n<\/omni>/);
    expect(text).toMatch(/:OMNI$/m);
  });
});
