// The Classic home's file field with a Support Vehicle file (.blk): saved in the Support Vehicle store and opened in its editor with the import notes. The units are made up.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import HomePage from "../HomePage";
import { openFamilyStorage } from "../storage";
import { openVehicleStorage } from "../vehicle/storage";
import SvEditorPage from "./SvEditorPage";
import { SV_EDITOR, SV_HOME } from "./routes";
import { openSvStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const block = (tag: string, ...lines: (string | number)[]) => [`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n");
const HAULER = `${[
  block("UnitType", "SupportTank"),
  block("Name", "Testbed Hauler"),
  block("Model", "TH-1"),
  block("year", 2900),
  block("type", "IS Level 2"),
  block("motion_type", "Wheeled"),
  block("cruiseMP", 4),
  block("engine_type", 1),
  block("armor_type", 45),
  block("armor", 10, 8, 8, 6),
  block("Front Equipment", "Frobnicator 9000"),
  block("barrating", 4),
  block("structural_tech_rating", 3),
  block("tonnage", "20.0"),
  block("fuel", "1.5"),
].join("\n\n")}\n`;

function renderClassic() {
  const router = createMemoryRouter(
    [
      { path: "/battletech/classic/home", element: <HomePage /> },
      { path: SV_EDITOR, element: <SvEditorPage /> },
    ],
    { initialEntries: [SV_HOME] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

async function choose(text: string) {
  await userEvent.setup().upload(await screen.findByLabelText(/^Import a MegaMekLab or Mordel/), new File([text], "Testbed_Hauler_TH-1.blk", { type: "text/plain" }));
}

describe("Importing a Support Vehicle file on the Classic home", () => {
  it("says in the field's help that a Support Vehicle file opens", async () => {
    renderClassic();
    const field = await screen.findByLabelText(/^Import a MegaMekLab or Mordel/);
    expect(document.getElementById(field.getAttribute("aria-describedby") ?? "")?.textContent).toContain("Support Vehicle");
  });

  it("saves it in the Support Vehicle store and opens its editor with the import notes", async () => {
    const router = renderClassic();
    await choose(HAULER);
    expect(await screen.findByRole("heading", { level: 1, name: "Testbed Hauler TH-1" })).toBeTruthy();
    const saved = await (await openSvStorage()).list();
    expect(saved).toHaveLength(1);
    expect(router.state.location.pathname + router.state.location.search).toBe(`${SV_EDITOR}?id=${saved[0]?.id ?? ""}`);
    expect(saved[0]?.record).toMatchObject({ tons: 20, motive: "wheeled", editionId: "total-warfare", year: 2900 });
    expect(screen.getByText("Import notes")).toBeTruthy();
    expect(screen.getByText("Not in our equipment table: Frobnicator 9000.")).toBeTruthy();
    expect(await (await openVehicleStorage()).list()).toEqual([]);
    expect(await (await openFamilyStorage()).list()).toEqual([]);
  });

  it("imports under the default edition, and says so, where the chosen edition builds no Support Vehicles", async () => {
    await (await openFamilyStorage()).setEdition("master-rules-revised");
    renderClassic();
    await waitFor(() => {
      expect(screen.getByLabelText<HTMLSelectElement>("Edition").value).toBe("master-rules-revised");
    });
    await choose(HAULER);
    expect(await screen.findByText("Master Rules, Revised does not build Support Vehicles, so this one is imported under Total Warfare / TechManual.")).toBeTruthy();
    const [entry] = await (await openSvStorage()).list();
    expect(entry?.record).toMatchObject({ editionId: "total-warfare", year: 2900 });
  });

  it("imports a rail unit (Tactical Operations) and opens it in the editor", async () => {
    renderClassic();
    await choose(HAULER.replace("Wheeled", "Rail"));
    expect(await screen.findByRole("heading", { level: 1, name: "Testbed Hauler TH-1" })).toBeTruthy();
    const [entry] = await (await openSvStorage()).list();
    expect(entry?.record).toMatchObject({ motive: "rail", tons: 20 });
  });
});
