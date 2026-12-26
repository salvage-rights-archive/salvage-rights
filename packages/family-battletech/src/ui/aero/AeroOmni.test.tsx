import "fake-indexeddb/auto";
import { cleanup, configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { aeroEditionName } from "../../data/aero";
import { newAeroRecord } from "../../rules/aero";
import { sabutaiChassis, sabutaiPrime } from "../../rules/aero-omni-fixtures";
import { loadCatalog } from "../../rules/catalog";
import AeroEditorPage from "./AeroEditorPage";
import AeroHomePage from "./AeroHomePage";
import AeroSheetPage from "./AeroSheetPage";
import { AERO_EDITOR, AERO_HOME, AERO_SHEET } from "./routes";
import { openAeroStorage } from "./storage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const catalog = await loadCatalog();
const sabutai = (editionId?: string) => sabutaiChassis(catalog, () => "prime", editionId);
const saveChassis = async (chassis = sabutai()) => void (await (await openAeroStorage()).saveChassis(chassis));

function openEditor(id: string, query = "") {
  const router = createMemoryRouter(
    [
      { path: AERO_EDITOR, element: <AeroEditorPage /> },
      { path: AERO_HOME, element: <h1>AeroTech home</h1> },
    ],
    { initialEntries: [`${AERO_EDITOR}?id=${id}${query}`] },
  );
  render(<RouterProvider router={router} />);
  return router;
}
function openHome() {
  render(<RouterProvider router={createMemoryRouter([{ path: AERO_HOME, element: <AeroHomePage /> }], { initialEntries: [AERO_HOME] })} />);
}
// The controls are found by id: a panel is labelled by its heading, which a label of the same words in it would otherwise share.
const byId = async (id: string) =>
  waitFor(() => {
    const found = document.getElementById(id);
    if (!found) throw new Error(`no #${id}`);
    return found as HTMLInputElement;
  });
const omniBox = () => document.getElementById("bt-new-aero-omni");

describe("the new-unit form", () => {
  it("offers Omni for an aerospace fighter in the current rules, AeroTech 2 and AeroTech 2: Revised, and not for a conventional fighter", async () => {
    const user = userEvent.setup();
    openHome();
    await screen.findByLabelText("Name");
    for (const edition of ["tw-tm-so", "aerotech2", "aerotech2-revised"]) {
      await user.selectOptions(screen.getByLabelText("Edition"), edition);
      await user.selectOptions(screen.getByLabelText("Type"), "aerospace-fighter");
      expect(omniBox(), edition).not.toBeNull();
      await user.selectOptions(screen.getByLabelText("Type"), "conventional-fighter");
      expect(omniBox(), `${edition} conventional`).toBeNull();
    }
  });

  it("does not offer Omni under AeroTech (1986), which has no OmniFighter rules", async () => {
    const user = userEvent.setup();
    openHome();
    await screen.findByLabelText("Name");
    await user.selectOptions(screen.getByLabelText("Edition"), "aerotech-1986");
    expect(omniBox()).toBeNull();
  });

  it("makes a chassis with an empty Prime when it is ticked, and a plain fighter when it is not", async () => {
    const user = userEvent.setup();
    openHome();
    await user.type(await screen.findByLabelText("Name"), "Sabutai");
    await user.selectOptions(screen.getByLabelText("Edition"), "aerotech2");
    await user.selectOptions(screen.getByLabelText("Type"), "aerospace-fighter");
    await user.click(screen.getByLabelText(/^Omni/));
    await waitFor(() => expect(screen.getByRole<HTMLButtonElement>("button", { name: "Start building" }).disabled).toBe(false));
    await user.click(screen.getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const entries = await (await openAeroStorage()).list();
      expect(entries).toHaveLength(1);
      expect(entries[0]?.record).toBeUndefined();
      expect(entries[0]?.chassis).toMatchObject({ name: { chassis: "Sabutai" }, editionId: "aerotech2", base: { unitType: "aerospace-fighter" }, configurations: [{ code: "Prime", mounts: [] }] });
    });
  });
});

describe("the AeroTech home", () => {
  it("lists a chassis under its edition with its configurations, and Open, Sheet, Duplicate, Export and Delete", async () => {
    const user = userEvent.setup();
    await saveChassis();
    openHome();
    expect(await screen.findByText(/OmniFighter, 75 tons, 1 configuration/)).toBeTruthy();
    expect(screen.getByRole("group", { name: aeroEditionName("tw-tm-so") })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Open Sabutai" }).getAttribute("href")).toBe(`${AERO_EDITOR}?id=sabutai`);
    expect(screen.getByRole("link", { name: "Record sheet of Sabutai" }).getAttribute("href")).toBe(`${AERO_SHEET}?id=sabutai`);
    for (const name of ["Duplicate Sabutai", "Export Sabutai", "Delete Sabutai"]) expect(screen.getByRole("button", { name })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Configurations of Sabutai" }));
    const rows = await screen.findByRole("list", { name: "Configurations of Sabutai" });
    expect(within(rows).getByRole("link", { name: "Open Sabutai Prime" }).getAttribute("href")).toBe(`${AERO_EDITOR}?id=sabutai&c=prime`);
    expect(within(rows).getByRole("link", { name: "Record sheet for Sabutai Prime" }).getAttribute("href")).toBe(`${AERO_SHEET}?id=sabutai&c=prime`);
    expect(await within(rows).findByText(/BV2 [\d,]+, [\d,]+ C-bills/)).toBeTruthy();
  });

  it("duplicates a chassis under a new id and deletes it on confirmation", async () => {
    const user = userEvent.setup();
    await saveChassis();
    openHome();
    await user.click(await screen.findByRole("button", { name: "Duplicate Sabutai" }));
    await waitFor(async () => expect(await (await openAeroStorage()).list()).toHaveLength(2));
    expect((await (await openAeroStorage()).list()).map((e) => e.chassis?.name.chassis).sort()).toEqual(["Sabutai", "Sabutai (copy)"]);
    await user.click(screen.getByRole("button", { name: "Delete Sabutai" }));
    await user.click(within(screen.getByRole("group", { name: "Confirm delete" })).getByRole("button", { name: "Delete" }));
    await waitFor(async () => expect((await (await openAeroStorage()).list()).map((e) => e.chassis?.name.chassis)).toEqual(["Sabutai (copy)"]));
  });
});

describe("the editor on a chassis", () => {
  it("shows the base and the Primary as tabs, opening on the Primary", async () => {
    await saveChassis();
    openEditor("sabutai");
    const tabs = await screen.findAllByRole("tab");
    expect(tabs.map((t) => t.textContent)).toEqual(["Base", "Prime (Primary)"]);
    expect(tabs[1]?.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Sabutai Prime");
  });

  it("shows the engine, armor and fuel read-only on a configuration, with an Edit base link that opens the base", async () => {
    const user = userEvent.setup();
    await saveChassis();
    openEditor("sabutai");
    for (const id of ["field-unitType", "field-thrust", "field-engine", "field-armor-type", "field-armor-tons", "field-tons", "field-techBase", "field-heatSinks"]) expect((await byId(id)).disabled, id).toBe(true);
    expect((await byId("field-heatSinks-count")).disabled).toBe(false); // pod heat sinks are the configuration's
    expect((await byId("field-fuelTons")).disabled).toBe(false); // pod fuel, in the current rules
    await user.click(screen.getByRole("button", { name: "Edit base" }));
    expect(screen.getByRole("tab", { name: "Base" }).getAttribute("aria-selected")).toBe("true");
    for (const id of ["field-thrust", "field-engine", "field-armor-type", "field-armor-tons", "field-heatSinks", "field-heatSinks-count"]) expect((await byId(id)).disabled, id).toBe(false);
  });

  it("lets a configuration carry pod fuel under AeroTech 2 too, whose Vandal does (printed p. 85)", async () => {
    await saveChassis(sabutai("aerotech2"));
    openEditor("sabutai");
    expect((await byId("field-fuelTons")).disabled).toBe(false);
  });

  it("shows the base's pod space where the Battle Value goes, and the base's cost", async () => {
    const user = userEvent.setup();
    await saveChassis();
    openEditor("sabutai");
    await user.click(await screen.findByRole("tab", { name: "Base" }));
    const figures = await screen.findByRole("heading", { name: "Pod space and cost" });
    const panel = figures.closest("section") as HTMLElement;
    expect(panel.textContent).toContain("Pod space: 44.5 tons; open weapon slots: Nose 5, Left Wing 4, Right Wing 4, Aft 5");
    expect(panel.textContent).toMatch(/Cost of the base [\d,]+ C-bills/);
    expect(panel.textContent).not.toMatch(/BV[12] \d/);
  });

  it("shows a configuration's Battle Value and cost, and what its pods use of the pod space", async () => {
    await saveChassis();
    openEditor("sabutai");
    const figures = (await screen.findByRole("heading", { name: /Battle Value/ })).closest("section") as HTMLElement;
    expect(figures.textContent).toMatch(/BV2\d[\d,]*/);
    expect(figures.textContent).toMatch(/Cost\d[\d,]* C-bills/);
    const pods = screen.getByRole("heading", { name: "Pod space" }).closest("section") as HTMLElement;
    expect(pods.textContent).toContain("Pods use 44.5 of 44.5 tons");
    expect(pods.textContent).toContain("Nose: pods use 2 of 5 weapon slots");
    expect(pods.textContent).toContain("Left Wing: pods use 2 of 4 weapon slots");
    // The book's figure for the aft arc: its two ER small lasers; the CASE in it takes no weapon slot (TechManual p. 196).
    expect(pods.textContent).toContain("Aft: pods use 2 of 5 weapon slots");
  });

  it("lists the base's fixed items without a way to remove them from a configuration, and the pods with one", async () => {
    const chassis = sabutai();
    await saveChassis({ ...chassis, base: { ...chassis.base, mounts: [{ id: "fixed-ecm", equipmentId: "er-small-laser-clan", name: "ER Small Laser", arc: "NO" }] } });
    openEditor("sabutai");
    await screen.findAllByRole("tab");
    expect(await screen.findByText("Fixed in the base")).toBeTruthy();
    // Equal pods share a row (with their count); every pod row has a Remove button, the base's fixed row none.
    const rows = [...screen.getByRole("region", { name: "Weapons and equipment by arc" }).querySelectorAll("li.bt-row")];
    const fixed = rows.filter((row) => row.textContent.includes("Fixed in the base"));
    expect(fixed).toHaveLength(1);
    for (const row of fixed) expect(within(row as HTMLElement).queryByRole("button", { name: /^Remove / })).toBeNull();
    for (const row of rows.filter((one) => !fixed.includes(one))) expect(within(row as HTMLElement).getByRole("button", { name: /^Remove / })).toBeTruthy();
    expect(rows.length).toBeGreaterThan(1);
  });

  it("compares the configurations by Battle Value, cost, pod tons, heat and the items in each arc", async () => {
    const user = userEvent.setup();
    await saveChassis();
    openEditor("sabutai");
    await user.click(await screen.findByRole("button", { name: "Compare configurations" }));
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("rowheader").map((h) => h.textContent)).toEqual(["BV2", "Cost (C-bills)", "Pod tons used", "Heat, firing every weapon, of capacity", "Items in each arc, of the arc's limit"]);
    expect(within(table).getByText("44.5 of 44.5")).toBeTruthy();
  });

  it("saves an edit to a pod on the configuration, not the base", async () => {
    const user = userEvent.setup();
    await saveChassis();
    openEditor("sabutai");
    const heat = await byId("field-heatSinks-count");
    await user.clear(heat);
    await user.type(heat, "9");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => {
      const chassis = (await (await openAeroStorage()).get("sabutai"))?.chassis;
      expect(chassis?.configurations[0]?.heatSinks).toBe(4);
      expect(chassis?.base.heatSinks.count).toBe(5);
    });
  });
});

describe("a fighter already marked Omni (saved before OmniFighters had a shape)", () => {
  const legacy = () => ({ ...sabutaiPrime(), omni: {} });
  it("says it is on no chassis, offers Make Omni, and the Prime then holds the items that are not fixed", async () => {
    const user = userEvent.setup();
    await (await openAeroStorage()).save(legacy());
    openEditor("sabutai");
    expect(await screen.findByText(/marked Omni but is not on a chassis/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Make Omni" }));
    await waitFor(async () => {
      const entry = await (await openAeroStorage()).get("sabutai");
      expect(entry?.record).toBeUndefined();
      expect(entry?.chassis?.configurations).toHaveLength(1);
      expect(entry?.chassis?.configurations[0]?.mounts).toHaveLength(10);
      expect(entry?.chassis?.base).toMatchObject({ fuelTons: 3, heatSinks: { type: "double", count: 11 }, mounts: [] });
    });
    expect(await screen.findAllByRole("tab")).toHaveLength(2);
  });

  it("a conventional fighter marked Omni keeps loading, says the books allow OmniFighters only as aerospace fighters, and has no Make Omni", async () => {
    await (await openAeroStorage()).save({ ...newAeroRecord({ id: "c", chassis: "Buster", model: "B-1", unitType: "conventional-fighter", tons: 20, safeThrust: 5, year: 3060 }, "tw-tm-so"), omni: {} });
    openEditor("c");
    expect(await screen.findByText(/Only an aerospace fighter can be built as an OmniFighter/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Make Omni" })).toBeNull();
    // The finding points at the action that clears it, and the action does.
    expect(screen.getByText(/Use "Remove the Omni mark" to clear it\./)).toBeTruthy();
    await userEvent.setup().click(screen.getByRole("button", { name: "Remove the Omni mark" }));
    await waitFor(() => { expect(screen.queryByText(/Only an aerospace fighter can be built as an OmniFighter/)).toBeNull(); });
    expect(screen.queryByRole("button", { name: "Remove the Omni mark" })).toBeNull();
  });

  it("offers to remove the mark only where the books do not allow the fighter to be Omni", async () => {
    await (await openAeroStorage()).save(legacy());
    openEditor("sabutai");
    expect(await screen.findByText(/marked Omni but is not on a chassis/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Remove the Omni mark" })).toBeNull();
  });

  it("offers Make Omni on an aerospace fighter that is not marked, and hides it on a chassis", async () => {
    await (await openAeroStorage()).save(sabutaiPrime());
    const { unmount } = render(<RouterProvider router={createMemoryRouter([{ path: AERO_EDITOR, element: <AeroEditorPage /> }], { initialEntries: [`${AERO_EDITOR}?id=sabutai`] })} />);
    expect(await screen.findByRole("button", { name: "Make Omni" })).toBeTruthy();
    unmount();
    await (await openAeroStorage()).convertToChassis(sabutai());
    openEditor("sabutai");
    await screen.findAllByRole("tab");
    expect(screen.queryByRole("button", { name: "Make Omni" })).toBeNull();
  });
});

describe("the record sheet of a chassis", () => {
  const sheet = (query: string) => {
    render(<MemoryRouter initialEntries={[`${AERO_SHEET}?id=sabutai${query}`]}><AeroSheetPage /></MemoryRouter>);
  };
  const text = (svg: Element) => [...svg.querySelectorAll("text")].map((t) => t.textContent.replace(/\s+/g, " ").trim());

  it("titles the Primary's sheet with the chassis and the code, and shades the base's items", async () => {
    const chassis = sabutai();
    await saveChassis({ ...chassis, base: { ...chassis.base, mounts: [{ id: "fx", equipmentId: "er-small-laser-clan", name: "ER Small Laser", arc: "NO" }] } });
    sheet("&c=prime");
    const svg = await waitFor(() => {
      const found = document.querySelector("svg.bt-sheet");
      if (!found) throw new Error("no sheet");
      return found;
    });
    expect(svg.getAttribute("aria-label")).toMatch(/^Sabutai Prime /);
    expect(text(svg)).toContain("Shaded lines are fixed in the base (our own aid).");
    expect(svg.querySelectorAll("[data-fixed]").length).toBeGreaterThan(0);
  });

  it("prints the base's pod space and open slots where the Battle Value goes, lists no pods and shades nothing", async () => {
    await saveChassis();
    sheet("&c=base");
    const svg = await waitFor(() => {
      const found = document.querySelector("svg.bt-sheet");
      if (!found) throw new Error("no sheet");
      return found;
    });
    expect(svg.getAttribute("aria-label")).toMatch(/^Sabutai Base /);
    const lines = text(svg);
    expect(lines).toContain("Pod space: 44.5 tons");
    expect(lines).toContain("Open weapon slots: Nose 5, Left Wing 4, Right Wing 4, Aft 5");
    expect(svg.querySelectorAll("[data-line]").length).toBe(0);
    expect(svg.querySelectorAll("[data-fixed]").length).toBe(0);
  });
});
