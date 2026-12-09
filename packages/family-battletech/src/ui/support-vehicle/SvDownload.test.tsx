// The Support Vehicle editor's "Download for MegaMekLab (.blk)": the vehicle on screen as a MegaMek file. The units are made up.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { newSvRecord } from "../../rules/support-vehicle/sv";
import SvEditorPage from "./SvEditorPage";
import { SV_EDITOR } from "./routes";
import { openSvStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const barge = (year: number | null) => newSvRecord({ id: "barge", chassis: "Testbed Barge", model: "N-1", motive: "naval", tons: 40, year });

/** Opens the editor on the saved vehicle, presses the button and gives back the text of the file made. */
async function download(): Promise<string> {
  const made: string[] = [];
  vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
    void (blob as Blob).text().then((t) => made.push(t));
    return "blob:x";
  });
  const router = createMemoryRouter([{ path: SV_EDITOR, element: <SvEditorPage /> }], { initialEntries: [`${SV_EDITOR}?id=barge`] });
  render(<RouterProvider router={router} />);
  await userEvent.setup().click(await screen.findByRole("button", { name: "Download for MegaMekLab (.blk)" }));
  await waitFor(() => {
    expect(made).toHaveLength(1);
  });
  return made[0] ?? "";
}

describe("Download for MegaMekLab (.blk), Support Vehicle", () => {
  it("gives the vehicle as a MegaMek Support Vehicle file and says the download started", async () => {
    await (await openSvStorage()).save(barge(3000));
    const text = await download();
    expect(text).toMatch(/<UnitType>\nSupportTank\n<\/UnitType>/);
    expect(text).toMatch(/<Name>\nTestbed Barge\n/);
    expect(screen.getByRole("status").textContent).toBe("Download for MegaMekLab started.");
    expect(screen.getByRole("alert").textContent).toBe("");
  });

  it("alerts the player to a vehicle that will not convert cleanly, and still downloads it", async () => {
    await (await openSvStorage()).save(barge(null));
    expect(await download()).toMatch(/<UnitType>/);
    expect(screen.getByRole("alert").textContent).toMatch(/^This unit does not convert cleanly\. .*the file says 3150/);
  });
});
