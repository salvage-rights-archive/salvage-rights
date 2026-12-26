import "fake-indexeddb/auto";
import { cleanup, configure, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { hephaestusChassis, hephaestusPrime } from "../../rules/vehicle/fixtures";
import { newVehicleChassis } from "../../rules/vehicle/omni";
import { newVehicleRecord } from "../../rules/vehicle/vehicle";
import HomePage from "../HomePage";
import VehicleEditorPage from "./VehicleEditorPage";
import VehicleShelf from "./VehicleShelf";
import { VEHICLE_EDITOR, VEHICLE_HOME } from "./routes";
import { openVehicleStorage } from "./storage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const catalog = await loadCatalog();
const heph = () => hephaestusChassis(catalog, () => "prime");
const saveChassis = async (chassis = heph()) => void (await (await openVehicleStorage()).saveChassis(chassis));

function openEditor(id: string) {
  const router = createMemoryRouter(
    [
      { path: VEHICLE_EDITOR, element: <VehicleEditorPage /> },
      { path: VEHICLE_HOME, element: <h1>Classic home</h1> },
    ],
    { initialEntries: [`${VEHICLE_EDITOR}?id=${id}`] },
  );
  render(<RouterProvider router={router} />);
  return router;
}
// The controls are found by id: a panel is labelled by its heading, which a label of the same words in it would otherwise share.
const byId = async (id: string) => waitFor(() => {
  const found = document.getElementById(id);
  if (!found) throw new Error(`no #${id}`);
  return found as HTMLInputElement;
});

describe("the new-unit form", () => {
  const form = async () => screen.findByRole("form", { name: "Build a new one" });
  const omniBox = (within_: HTMLElement) => within_.querySelector<HTMLInputElement>("input[type=checkbox][id=bt-new-vehicle-omni]");
  it("offers Omni for a hover vehicle in the current rules and not for a support vehicle", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={["/?type=vehicle"]}><HomePage /></MemoryRouter>);
    const f = await form();
    await user.selectOptions(within(f).getByLabelText("Kind"), "Hover");
    expect(omniBox(f)).not.toBeNull();
    expect(within(f).getByLabelText(/^Omni/)).toBeTruthy();
    cleanup();
    render(<MemoryRouter initialEntries={["/?type=support-vehicle"]}><HomePage /></MemoryRouter>);
    const sv = await form();
    await user.selectOptions(within(sv).getByLabelText("Kind"), "Support vehicle: Hover");
    expect(omniBox(sv)).toBeNull();
    cleanup();
    render(<MemoryRouter><HomePage /></MemoryRouter>);
    expect(omniBox(await form())).toBeNull();
  });

  it("opens a chassis with an empty Prime when it is ticked", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={["/?type=vehicle"]}><HomePage /></MemoryRouter>);
    const f = await form();
    await user.type(within(f).getByLabelText("Name"), "Hephaestus");
    await user.selectOptions(within(f).getByLabelText("Kind"), "Hover");
    await user.type(within(f).getByLabelText("Year"), "3060");
    await user.click(within(f).getByLabelText(/^Omni/));
    await waitFor(() => expect(within(f).getByRole<HTMLButtonElement>("button", { name: "Start building" }).disabled).toBe(false));
    await user.click(within(f).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const entries = await (await openVehicleStorage()).list();
      expect(entries).toHaveLength(1);
      expect(entries[0]?.record).toBeUndefined();
      expect(entries[0]?.chassis).toMatchObject({ name: { chassis: "Hephaestus" }, base: { motive: "hover" }, configurations: [{ code: "Prime", mounts: [] }] });
    });
  });

  it("makes a plain vehicle when it is not ticked", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={["/?type=vehicle"]}><HomePage /></MemoryRouter>);
    const f = await form();
    await user.type(within(f).getByLabelText("Name"), "Saladin");
    await user.selectOptions(within(f).getByLabelText("Kind"), "Hover");
    await user.type(within(f).getByLabelText("Year"), "3060");
    await waitFor(() => expect(within(f).getByRole<HTMLButtonElement>("button", { name: "Start building" }).disabled).toBe(false));
    await user.click(within(f).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openVehicleStorage()).list();
      expect(entry?.record?.name.chassis).toBe("Saladin");
      expect(entry?.chassis).toBeUndefined();
    });
  });
});

describe("the vehicle editor on a chassis", () => {
  it("shows the base and the Primary as tabs, opening on the Primary", async () => {
    await saveChassis();
    openEditor("heph");
    const tabs = await screen.findAllByRole("tab");
    expect(tabs.map((t) => t.textContent)).toEqual(["Base", "Prime (Primary)"]);
    expect(tabs[1]?.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Hephaestus Prime");
  });

  it("shows the motive, engine and armor read-only on a configuration, with an Edit base link that opens the base", async () => {
    const user = userEvent.setup();
    await saveChassis();
    openEditor("heph");
    for (const id of ["field-motive", "field-cruise", "field-engine", "field-armor-type", "field-armor-tons", "field-tons", "field-era"]) expect((await byId(id)).disabled, id).toBe(true); // the era is the chassis, and a change here would be dropped
    expect((await byId("field-year")).disabled).toBe(false); // a configuration has a year of its own
    expect((await byId("field-heatSinks")).disabled).toBe(false); // pod heat sinks are the configuration's
    await user.click(screen.getByRole("button", { name: "Edit base" }));
    expect(screen.getByRole("tab", { name: "Base" }).getAttribute("aria-selected")).toBe("true");
    for (const id of ["field-motive", "field-cruise", "field-engine", "field-armor-type", "field-armor-tons", "field-era"]) expect((await byId(id)).disabled, id).toBe(false);
  });

  it("lists the base's fixed items without a way to remove them from a configuration, and the pods with one", async () => {
    await saveChassis();
    openEditor("heph");
    const list = await screen.findByRole("list", { name: "Weapons and equipment" });
    expect(within(list).getAllByText("Fixed in the base")).toHaveLength(2);
    expect(within(list).queryByRole("button", { name: "Remove active-probe-clan" })).toBeNull();
    expect(within(list).getAllByRole("button", { name: /^Remove / })).toHaveLength(4);
  });

  it("sets the turret's weight from its capacity on the base: 5 tons of equipment is a 0.5-ton turret", async () => {
    const user = userEvent.setup();
    await saveChassis(newVehicleChassis({ id: "n", chassis: "Newcomer", motive: "hover", tons: 30, cruise: 8, techBase: "clan", year: 3060 }, "total-warfare", "n", () => "p"));
    openEditor("n");
    await user.click(await screen.findByRole("tab", { name: "Base" }));
    await user.click(await screen.findByLabelText("Turret (one, in its own location)"));
    const capacity = await byId("field-turret-capacity");
    await user.clear(capacity);
    await user.type(capacity, "5");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => expect((await (await openVehicleStorage()).getChassis("n"))?.base.turretTons).toBe(0.5));
    await user.clear(capacity);
    await user.type(capacity, "15");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => expect((await (await openVehicleStorage()).getChassis("n"))?.base.turretTons).toBe(1.5));
  });

  it("shows the base's pod space where the Battle Value goes, and the base's cost", async () => {
    const user = userEvent.setup();
    await saveChassis();
    openEditor("heph");
    await user.click(await screen.findByRole("tab", { name: "Base" }));
    const figures = await screen.findByRole("heading", { name: /cost/i });
    const panel = figures.closest("section") as HTMLElement;
    expect(panel.textContent).toContain("Pod space: 6 tons, 8 item slots, with up to 5 tons of it in the turret");
    expect(panel.textContent).toContain("1,255,000 C-bills");
    expect(panel.textContent).not.toMatch(/BV[12] \d/);
  });

  it("says nothing of the turret's share of the pod space while the base sets no turret weight (never up to 0 tons)", async () => {
    const user = userEvent.setup();
    const chassis = heph();
    delete chassis.base.turretTons;
    await saveChassis(chassis);
    openEditor("heph");
    await user.click(await screen.findByRole("tab", { name: "Base" }));
    const panel = (await screen.findByRole("heading", { name: /cost/i })).closest("section") as HTMLElement;
    expect(panel.textContent).toContain("Pod space: 6.5 tons, 8 item slots");
    expect(panel.textContent).not.toMatch(/in the turret|up to 0/);
  });

  it("sets the size of the base's cargo space in half tons, and the pod space follows", async () => {
    const user = userEvent.setup();
    await saveChassis();
    openEditor("heph");
    await user.click(await screen.findByRole("tab", { name: "Base" }));
    const size = (await screen.findByLabelText("Size of cargo-standard-clan (tons)")) as HTMLInputElement;
    expect(size.value).toBe("4");
    await user.clear(size);
    await user.type(size, "2.5");
    const panel = (await screen.findByRole("heading", { name: /cost/i })).closest("section") as HTMLElement;
    await waitFor(() => expect(panel.textContent).toContain("Pod space: 7.5 tons, 8 item slots"));
    // A size off the half-ton step is not taken.
    fireEvent.change(size, { target: { value: "2.25" } });
    expect(panel.textContent).toContain("Pod space: 7.5 tons");
  });

  it("says why a size is not taken, tied to the field and announced politely, and keeps the last good size", async () => {
    const user = userEvent.setup();
    await saveChassis();
    openEditor("heph");
    await user.click(await screen.findByRole("tab", { name: "Base" }));
    const size = (await screen.findByLabelText("Size of cargo-standard-clan (tons)")) as HTMLInputElement;
    const hint = () => document.getElementById(`${size.id}-hint`) as HTMLElement;
    expect(size.getAttribute("aria-describedby")).toBe(`${size.id}-hint`);
    expect(hint().getAttribute("aria-live")).toBe("polite");
    expect(hint().textContent).toBe("0.5 tons or more, in steps of 0.5.");
    fireEvent.change(size, { target: { value: "2.25" } });
    expect(hint().textContent).toBe("2.25 is not a size we can take. Sizes are 0.5 tons or more, in steps of 0.5. Kept 4.");
    const panel = (await screen.findByRole("heading", { name: /cost/i })).closest("section") as HTMLElement;
    expect(panel.textContent).toContain("Pod space: 6 tons");
    fireEvent.change(size, { target: { value: "2.5" } });
    expect(hint().textContent).toBe("0.5 tons or more, in steps of 0.5.");
  });

  it("shows a configuration's Battle Value and cost, and what its pods use of the pod space", async () => {
    await saveChassis();
    openEditor("heph");
    const figures = (await screen.findByRole("heading", { name: /Battle Value/ })).closest("section") as HTMLElement;
    expect(figures.textContent).toContain("BV2 777");
    expect(figures.textContent).toContain("1,995,000 C-bills");
    const pods = screen.getByRole("heading", { name: "Pod space" }).closest("section") as HTMLElement;
    expect(pods.textContent).toContain("Pods use 6 of 6 tons");
    expect(pods.textContent).toContain("4 of 8 item slots");
    expect(pods.textContent).toContain("Turret holds 5 of 5 tons");
  });

  it("compares the configurations by Battle Value, cost, pod tons, items and turret load", async () => {
    const user = userEvent.setup();
    await saveChassis();
    openEditor("heph");
    await user.click(await screen.findByRole("button", { name: "Compare configurations" }));
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("rowheader").map((h) => h.textContent)).toEqual(["BV2", "Cost (C-bills)", "Pod tons used", "Items in pods", "Turret load"]);
    expect(within(table).getByText("777")).toBeTruthy();
    expect(within(table).getByText("1,995,000")).toBeTruthy();
  });
});

describe("Make Omni on a vehicle already marked Omni", () => {
  const legacy = () => ({ ...hephaestusPrime(), omni: {} });
  it("says it is on no chassis, offers Make Omni, and the Prime then holds the items that are not fixed", async () => {
    const user = userEvent.setup();
    await (await openVehicleStorage()).save(legacy());
    openEditor("heph");
    expect(await screen.findByText(/marked Omni but is not on a chassis/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Make Omni" }));
    await waitFor(async () => {
      const entry = await (await openVehicleStorage()).get("heph");
      expect(entry?.record).toBeUndefined();
      expect(entry?.chassis?.configurations).toHaveLength(1);
      expect(entry?.chassis?.configurations[0]?.mounts.map((m) => m.id)).toEqual(["probe", "cargo", "l1", "l2", "tag", "ecm"]);
      expect(entry?.chassis?.base).toMatchObject({ turretTons: 0.5, heatSinks: { count: 10 }, mounts: [] });
    });
    expect(await screen.findAllByRole("tab")).toHaveLength(2);
  });

  it("offers to remove the mark only where the books do not allow the vehicle to be Omni, and then not Make Omni", async () => {
    const user = userEvent.setup();
    // Allowed (a tank on no chassis): Make Omni, and no way to remove the mark.
    await (await openVehicleStorage()).save(legacy());
    const { unmount } = render(<RouterProvider router={createMemoryRouter([{ path: VEHICLE_EDITOR, element: <VehicleEditorPage /> }], { initialEntries: [`${VEHICLE_EDITOR}?id=heph`] })} />);
    expect(await screen.findByRole("button", { name: "Make Omni" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Remove the Omni mark" })).toBeNull();
    unmount();
    // Not allowed (a WiGE under Master Rules, Revised, whose book has none): the finding, the way out, and no Make Omni.
    await (await openVehicleStorage()).save({ ...newVehicleRecord({ id: "wige", chassis: "Glide", model: "G1", editionId: "master-rules-revised", motive: "wige", tons: 20, year: null }), omni: {} });
    openEditor("wige");
    expect(await screen.findByText(/does not build this type of vehicle, so it has no OmniVehicle of it/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Make Omni" })).toBeNull();
    expect(screen.getByText(/Use "Remove the Omni mark" to clear it\./)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Remove the Omni mark" }));
    await waitFor(() => { expect(screen.queryByText(/has no OmniVehicle of it/)).toBeNull(); });
    expect(screen.queryByRole("button", { name: "Remove the Omni mark" })).toBeNull();
    // Undo puts the mark back.
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(await screen.findByRole("button", { name: "Remove the Omni mark" })).toBeTruthy();
  });

  it("offers Make Omni on a combat vehicle of the current rules that is not marked, and hides it on a chassis", async () => {
    await (await openVehicleStorage()).save(hephaestusPrime());
    const { unmount } = render(<RouterProvider router={createMemoryRouter([{ path: VEHICLE_EDITOR, element: <VehicleEditorPage /> }], { initialEntries: [`${VEHICLE_EDITOR}?id=heph`] })} />);
    expect(await screen.findByRole("button", { name: "Make Omni" })).toBeTruthy();
    unmount();
    await (await openVehicleStorage()).convertToChassis(heph());
    openEditor("heph");
    await screen.findAllByRole("tab");
    expect(screen.queryByRole("button", { name: "Make Omni" })).toBeNull();
  });
});

describe("the vehicle shelf", () => {
  it("lists a chassis with its configurations and Open, Record sheet, Duplicate and Delete", async () => {
    const user = userEvent.setup();
    await saveChassis();
    render(<MemoryRouter><VehicleShelf /></MemoryRouter>);
    expect(await screen.findByText(/OmniVehicle, 30 tons, 1 configuration/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Open Hephaestus" }).getAttribute("href")).toBe(`${VEHICLE_EDITOR}?id=heph`);
    expect(screen.getByRole("link", { name: "Record sheet for Hephaestus" }).getAttribute("href")).toContain("vehicle-sheet?id=heph");
    expect(screen.getByRole("button", { name: "Duplicate Hephaestus" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Delete Hephaestus" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Configurations of Hephaestus" }));
    const rows = await screen.findByRole("list", { name: "Configurations of Hephaestus" });
    expect(within(rows).getByRole("link", { name: "Open Hephaestus Prime" }).getAttribute("href")).toBe(`${VEHICLE_EDITOR}?id=heph&c=prime`);
    expect(within(rows).getByRole("link", { name: "Record sheet for Hephaestus Prime" }).getAttribute("href")).toContain("vehicle-sheet?id=heph&c=prime");
    expect(await within(rows).findByText(/BV2 777, 1,995,000 C-bills/)).toBeTruthy();
  });

  it("duplicates a chassis under a new id and deletes it on confirmation", async () => {
    const user = userEvent.setup();
    await saveChassis();
    render(<MemoryRouter><VehicleShelf /></MemoryRouter>);
    await user.click(await screen.findByRole("button", { name: "Duplicate Hephaestus" }));
    await waitFor(async () => expect(await (await openVehicleStorage()).list()).toHaveLength(2));
    const names = (await (await openVehicleStorage()).list()).map((e) => e.chassis?.name.chassis).sort();
    expect(names).toEqual(["Hephaestus", "Hephaestus (copy)"]);
    await user.click(screen.getByRole("button", { name: "Delete Hephaestus" }));
    await user.click(within(screen.getByRole("group", { name: "Confirm delete" })).getByRole("button", { name: "Delete" }));
    await waitFor(async () => expect((await (await openVehicleStorage()).list()).map((e) => e.chassis?.name.chassis)).toEqual(["Hephaestus (copy)"]));
  });
});
