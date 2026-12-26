// Combat vehicles on screen under BattleTech Master Rules, Revised Edition (FanPro 35000): the new-unit form, the editor, the record sheet, the shelf and the copy to another edition,
// each reading the edition's ruleset the way the 'Mech screens do. The current editions keep the screens they had.
import "fake-indexeddb/auto";
import { cleanup, configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, Route, RouterProvider, Routes, createMemoryRouter, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { newVehicleChassis, vehicleOmni } from "../../rules/vehicle/omni";
import { newVehicleRecord } from "../../rules/vehicle/vehicle";
import type { VehicleMount, VehicleRecord } from "../../rules/vehicle/vehicle";
import HomePage from "../HomePage";
import { openFamilyStorage } from "../storage";
import VehicleEditorPage from "./VehicleEditorPage";
import VehicleSheet from "./VehicleSheet";
import VehicleShelf from "./VehicleShelf";
import { VEHICLE_EDITOR } from "./routes";
import { openVehicleStorage } from "./storage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

const MR = "master-rules-revised";
const COMPENDIUM = "compendium-1990";
const TW = "total-warfare";
const BOOK = "BattleTech Master Rules, Revised Edition (FanPro)";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const catalog = await loadCatalog();
const mount = (id: string, equipmentId: string, location: string, amount?: number): VehicleMount => ({ id, equipmentId, name: catalog.byId(equipmentId)?.name ?? equipmentId, location, ...(amount === undefined ? {} : { amount }) });
const tank = (patch: Partial<VehicleRecord> = {}, editionId = MR): VehicleRecord => ({
  ...newVehicleRecord({ id: "t1", chassis: "Anvil", model: "A1", editionId, year: editionId === MR ? null : 3060, rulesLevel: "standard", motive: "tracked", tons: 50, cruise: 3 }),
  armor: { type: "standard", tons: 5, points: { f: 20, l: 15, r: 15, b: 15 } },
  ...patch,
});
const save = async (record: VehicleRecord) => void (await (await openVehicleStorage()).save(record));

function openEditor(id: string) {
  const router = createMemoryRouter([{ path: VEHICLE_EDITOR, element: <VehicleEditorPage /> }, { path: "*", element: <h1>elsewhere</h1> }], { initialEntries: [`${VEHICLE_EDITOR}?id=${id}`] });
  render(<RouterProvider router={router} />);
  return router;
}
const byId = async (id: string) =>
  waitFor(() => {
    const found = document.getElementById(id);
    if (!found) throw new Error(`no #${id}`);
    return found as HTMLInputElement;
  });
const optionTexts = (select: HTMLElement) => [...(select as HTMLSelectElement).options].map((o) => o.text);

async function pickEdition(user: ReturnType<typeof userEvent.setup>, id = MR) {
  render(<MemoryRouter initialEntries={["/?type=vehicle"]}><HomePage /></MemoryRouter>);
  await user.selectOptions(await screen.findByLabelText("Edition"), id);
  return screen.findByRole("form", { name: "Build a new one" });
}

describe("the new-unit form under the edition", () => {
  it("lists the book's seven vehicle types under Vehicles, no WiGE, and asks the edition's rules level but no year or era", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user);
    expect(optionTexts(within(form).getByLabelText("Kind"))).toEqual(["Tracked", "Wheeled", "Hover", "VTOL", "Naval (displacement hull)", "Naval (hydrofoil)", "Naval (submarine)"]);
    for (const label of ["Year", "Era"]) expect(within(form).queryByLabelText(label), label).toBeNull();
    expect(within(form).getByLabelText("Rules level")).toBeTruthy();
  });

  it("says where the book builds the type, not TechManual", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user);
    const type = within(form).getByLabelText<HTMLSelectElement>("Kind");
    await user.selectOptions(type, "Hover");
    const note = document.getElementById(type.getAttribute("aria-describedby") ?? "")?.textContent ?? "";
    expect(note).toContain(`${BOOK}, p. 127`);
    expect(note).not.toContain("TechManual");
    expect(within(form).getByLabelText("Tech base")).toBeTruthy();
    expect(optionTexts(within(form).getByLabelText("Tech base"))).toEqual(["Inner Sphere", "Clan"]);
  });

  it("starts a plain vehicle under the edition at Standard with no year and no era", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user);
    await user.type(within(form).getByLabelText("Name"), "Digger");
    await user.selectOptions(within(form).getByLabelText("Kind"), "Tracked");
    await user.selectOptions(within(form).getByLabelText("Tech base"), "clan");
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openVehicleStorage()).list();
      expect(entry?.record).toMatchObject({ editionId: MR, rulesLevel: "standard", techBase: "clan", motive: "tracked", year: null, name: { chassis: "Digger" } });
      expect(entry?.record?.era).toBeUndefined();
    });
  });

  it("offers Omni for a hover vehicle under the edition and starts a chassis under it", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user);
    await user.type(within(form).getByLabelText("Name"), "Pod");
    await user.selectOptions(within(form).getByLabelText("Kind"), "Hover");
    await user.click(within(form).getByLabelText(/^Omni/));
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openVehicleStorage()).list();
      expect(entry?.chassis).toMatchObject({ editionId: MR, rulesLevel: "standard", year: null, base: { motive: "hover" }, configurations: [{ code: "Prime" }] });
    });
  });

  it("is still offered after a reload from the stored edition", async () => {
    await (await openFamilyStorage()).setEdition(MR);
    render(<MemoryRouter initialEntries={["/?type=vehicle"]}><HomePage /></MemoryRouter>);
    const form = await screen.findByRole("form", { name: "Build a new one" });
    await waitFor(() => expect(within(form).queryByLabelText("Year")).toBeNull());
    expect(optionTexts(within(form).getByLabelText("Kind"))).toContain("Tracked");
    expect(optionTexts(within(form).getByLabelText("Kind"))).not.toContain("Wing-in-Ground Effect (WiGE)");
  });

  it("keeps the current editions as they were: the WiGE is there and the note names TechManual", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user, TW);
    const type = within(form).getByLabelText<HTMLSelectElement>("Kind");
    expect(optionTexts(type).some((t) => t.startsWith("Wing-in-Ground"))).toBe(true);
    await user.selectOptions(type, "Hover");
    expect(document.getElementById(type.getAttribute("aria-describedby") ?? "")?.textContent).toContain("built under TechManual");
  });
});

describe("the vehicle editor under the edition", () => {
  it("asks the edition's rules level but no year or era, offers Inner Sphere and Clan and the seven types, and says what it was built under", async () => {
    await save(tank());
    openEditor("t1");
    await byId("field-motive");
    expect(document.getElementById("field-rulesLevel")).not.toBeNull();
    for (const id of ["field-year", "field-era"]) expect(document.getElementById(id), id).toBeNull();
    expect(optionTexts(await byId("field-techBase"))).toEqual(["Inner Sphere", "Clan"]);
    expect(optionTexts(await byId("field-motive"))).toEqual(["Tracked", "Wheeled", "Hover", "VTOL", "Naval (displacement hull)", "Naval (hydrofoil)", "Naval (submarine)"]);
    expect(screen.getByText("Built under: Master Rules, Revised")).toBeTruthy();
    expect((document.getElementById("field-motive-hint") as HTMLElement).textContent).toContain(`${BOOK}, p. 127`);
    expect((document.getElementById("field-motive-hint") as HTMLElement).textContent).not.toContain("TechManual");
  });

  it("does not say Built under for a vehicle of the current editions, which keeps its level, year and era fields", async () => {
    await save(tank({}, TW));
    openEditor("t1");
    await byId("field-motive");
    expect(document.getElementById("field-rulesLevel")).not.toBeNull();
    expect(document.getElementById("field-year")).not.toBeNull();
    expect(screen.queryByText(/^Built under:/)).toBeNull();
  });

  it("counts armor points the book's way: 5 tons of Inner Sphere ferro-fibrous give 90 (rounded to nearest), and no cap is stated", async () => {
    await save(tank({ armor: { type: "ferro-fibrous", tons: 5, points: { f: 20, l: 15, r: 15, b: 15 } } }));
    openEditor("t1");
    const armor = (await screen.findByRole("heading", { name: "Armor" })).closest("section") as HTMLElement;
    expect(armor.textContent).toContain("5 tons give 90 armor points; 65 points assigned.");
    expect(armor.textContent).not.toContain("the most this vehicle may mount");
  });

  it("names the figure BV1 and shows its steps, and each cost line with the page of the book's cost table", async () => {
    const user = userEvent.setup();
    await save(tank({ mounts: [mount("w", "ac-5-is", "f"), mount("a", "ammo-ac-5-is", "body", 1)] }));
    openEditor("t1");
    const figures = (await screen.findByRole("heading", { name: "BV1 (Battle Value 1) and cost" })).closest("section") as HTMLElement;
    expect(figures.textContent).toMatch(/BV1 \d/);
    await user.click(within(figures).getByRole("button", { name: "Show the steps" }));
    expect(figures.textContent).toContain(`${BOOK}, p. 150`);
    const ammo = within(figures).getAllByRole("listitem").find((li) => li.textContent?.startsWith("Autocannon/5 Ammo"));
    expect(ammo?.textContent).toContain(`${BOOK}, p. 151`);
  });

  it("says plainly that an item the book prices nowhere is left out of the cost", async () => {
    await save(tank({ engine: { type: "compact" } }));
    openEditor("t1");
    const figures = (await screen.findByRole("heading", { name: "BV1 (Battle Value 1) and cost" })).closest("section") as HTMLElement;
    expect(figures.textContent).toMatch(/Not priced, so the cost leaves it out: the engine/);
  });

  it("says an item with no BV1 of its own is not an error, and not that the book prints no Battle Value", async () => {
    await save(tank({ mounts: [mount("c", "cargo-standard-is", "body", 2)] }));
    openEditor("t1");
    const figures = (await screen.findByRole("heading", { name: "BV1 (Battle Value 1) and cost" })).closest("section") as HTMLElement;
    expect(figures.textContent).toMatch(/No BV1 of its own, and counted as nothing: Cargo, Standard/);
    expect(figures.textContent).not.toContain("no printed Battle Value");
  });

  it("sets cargo space in tenths under the edition and in half tons under the current rules, and explains a refused size, a size below the least too, with the size kept", async () => {
    const user = userEvent.setup();
    await save(tank({ mounts: [mount("c", "cargo-standard-is", "body", 4)] }));
    openEditor("t1");
    const size = await byId("vehicle-mount-c-size");
    expect(document.getElementById("vehicle-mount-c-size-hint")?.textContent).toBe("0.1 tons or more, in steps of 0.1.");
    // A tenth is a size under the edition; an off-step size is not, and says what was kept (the size the player began with).
    await user.clear(size);
    await user.type(size, "0.3");
    expect(size.value).toBe("0.3");
    await user.clear(size);
    await user.type(size, "0.35");
    expect(document.getElementById("vehicle-mount-c-size-hint")?.textContent).toBe("0.35 is not a size we can take. Sizes are 0.1 tons or more, in steps of 0.1. Kept 0.3.");
    await user.tab();
    // Left with a size that is refused, the field shows the size it kept.
    expect(size.value).toBe("0.3");
    cleanup();
    await save(tank({ mounts: [mount("c", "cargo-standard-is", "body", 4)] }, TW));
    openEditor("t1");
    const half = await byId("vehicle-mount-c-size");
    expect(document.getElementById("vehicle-mount-c-size-hint")?.textContent).toBe("0.5 tons or more, in steps of 0.5.");
    await user.clear(half);
    await user.type(half, "0.3");
    expect(document.getElementById("vehicle-mount-c-size-hint")?.textContent).toBe("0.3 is not a size we can take. Sizes are 0.5 tons or more, in steps of 0.5. Kept 4.");
    await user.clear(half);
    await user.type(half, "2.5");
    await waitFor(() => { expect(document.getElementById("vehicle-mount-c-size-hint")?.textContent).toBe("0.5 tons or more, in steps of 0.5."); });
    expect(half.value).toBe("2.5");
  });

  it("keeps the wording of the current editions for an item with no printed Battle Value", async () => {
    await save(tank({ mounts: [mount("c", "cargo-standard-is", "body", 2)] }, TW));
    openEditor("t1");
    const figures = (await screen.findByRole("heading", { name: "BV2 (Battle Value 2) and cost" })).closest("section") as HTMLElement;
    expect(figures.textContent).not.toMatch(/BV1/);
  });

  it("offers no Show everything and no level words when adding equipment", async () => {
    const user = userEvent.setup();
    await save(tank());
    openEditor("t1");
    await user.click(await screen.findByRole("button", { name: "Add equipment" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).queryByLabelText("Show everything")).toBeNull();
    expect(dialog.textContent).not.toMatch(/Level Two level/);
    expect(dialog.textContent).not.toMatch(/Showing what this unit's rules level/);
  });

  it("says the book's item rule for ammunition on the equipment panel", async () => {
    await save(tank());
    openEditor("t1");
    const panel = (await screen.findByRole("heading", { name: "Weapons and equipment" })).closest("section") as HTMLElement;
    expect(panel.textContent).toContain("All the ammunition for one kind of weapon counts as one item");
    expect(panel.textContent).toContain("Ammunition is sold by the ton, machine gun ammunition by the half ton.");
  });

  it("says the Compendium sets no item limit, so it reads no count out", async () => {
    await save(tank({}, COMPENDIUM));
    openEditor("t1");
    const panel = (await screen.findByRole("heading", { name: "Weapons and equipment" })).closest("section") as HTMLElement;
    expect(panel.textContent).toContain("This book sets no limit on the number of items a vehicle carries");
    expect(panel.textContent).not.toContain("counts as one item");
    expect(panel.textContent).not.toContain("item slots used");
    expect(panel.textContent).toContain("Ammunition is sold by the ton, machine gun ammunition by the half ton.");
  });

  it("sets an OmniVehicle's turret capacity from the book: a 2-ton turret holds 20 tons (p. 129)", async () => {
    const user = userEvent.setup();
    const chassis = newVehicleChassis({ id: "o1", chassis: "Pod", motive: "tracked", tons: 50, cruise: 3, techBase: "inner-sphere", year: null, rulesLevel: "standard" }, MR, "o1", () => "p");
    await (await openVehicleStorage()).saveChassis(chassis);
    openEditor("o1");
    await user.click(await screen.findByRole("tab", { name: "Base" }));
    await user.click(await screen.findByLabelText("Turret (one, in its own location)"));
    const capacity = await byId("field-turret-capacity");
    await user.clear(capacity);
    await user.type(capacity, "20");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => expect((await (await openVehicleStorage()).getChassis("o1"))?.base.turretTons).toBe(2));
  });

  it("says the base has no BV1 and cites the book's page, and the comparison says the book prints no Omni cost factor", async () => {
    const user = userEvent.setup();
    const chassis = newVehicleChassis({ id: "o1", chassis: "Pod", motive: "tracked", tons: 50, cruise: 3, techBase: "inner-sphere", year: null, rulesLevel: "standard" }, MR, "o1", () => "p");
    await (await openVehicleStorage()).saveChassis(chassis);
    openEditor("o1");
    await user.click(await screen.findByRole("tab", { name: "Base" }));
    const figures = (await screen.findByRole("heading", { name: "Pod space and cost" })).closest("section") as HTMLElement;
    expect(figures.textContent).toContain(`The base has no BV1: it is not a legal unit until a configuration fills its pods (${BOOK}, p. 129).`);
    expect(figures.textContent).not.toContain("TechManual");
    await user.click(screen.getByRole("button", { name: "Compare configurations" }));
    expect(document.body.textContent).toContain("Cost has no Omni factor: the book prints none (p. 150).");
    expect(document.body.textContent).not.toContain("1.25");
  });
});

describe("the record sheet under the edition", () => {
  const sheet = (record: VehicleRecord) => render(<VehicleSheet record={record} catalog={catalog} />);
  const text = (label: string): string | undefined => screen.queryByText(label, { selector: "dt" })?.nextElementSibling?.textContent ?? undefined;

  it("names the edition and BV1, prints no year, and says it was built from the book, not TechManual", () => {
    const { container } = sheet(tank());
    expect(text("Rules edition")).toBe("Master Rules, Revised (FanPro 35000)");
    expect(text("Year")).toBeUndefined();
    expect(text("BV1")).toMatch(/^\d/);
    expect(text("Crew")).toBeDefined();
    const printed = [...container.querySelectorAll("svg text")].map((t) => t.textContent).join(" ");
    expect(printed).toContain(`Built from ${BOOK}`);
    expect(printed).not.toContain("TechManual");
  });

  it("keeps the sheet of a current-edition vehicle as it was: a year line, no edition line, TechManual", () => {
    const { container } = sheet(tank({}, TW));
    expect(text("Year")).toBe("3060");
    expect(text("Rules edition")).toBeUndefined();
    expect(text("BV2")).toMatch(/^\d/);
    expect([...container.querySelectorAll("svg text")].map((t) => t.textContent).join(" ")).toContain("Built from TechManual");
  });

  it("prints an artillery piece's longest range in mapsheets where the range bands go, with the book's damage", () => {
    const { container } = sheet(tank({ mounts: [mount("w", "arrow-iv-is", "f")] }));
    const row = within(container.querySelector("table") as HTMLElement).getByText("Arrow IV").closest("tr") as HTMLElement;
    expect(within(row).getAllByRole("cell").map((c) => c.textContent)).toEqual(["1", "Arrow IV", "Front", "10", "20/10", "Max 5 mapsheets"]);
    expect([...container.querySelectorAll("svg text")].some((t) => t.textContent === "Max 5 mapsheets")).toBe(true);
  });

  it("leaves the mechanized battle armor note off an OmniVehicle's sheet: the book has no such rule", () => {
    const chassis = newVehicleChassis({ id: "o1", chassis: "Pod", motive: "tracked", tons: 50, cruise: 3, techBase: "inner-sphere", year: null, rulesLevel: "standard" }, MR, "o1", () => "p");
    const prime = vehicleOmni.resolve(chassis, "p");
    if (!prime) throw new Error("no Prime");
    const { container } = sheet(prime);
    expect(container.textContent).not.toContain("mechanized battle armor");
  });
});

describe("the shelf and the copy to another edition", () => {
  const Probe = () => <output aria-label="state">{JSON.stringify(useLocation().state)}</output>;
  const renderShelf = () =>
    render(
      <MemoryRouter initialEntries={["/battletech/classic/home"]}>
        <Routes>
          <Route path="/battletech/classic/home" element={<VehicleShelf />} />
          <Route path="*" element={<Probe />} />
        </Routes>
      </MemoryRouter>,
    );

  it("says what a vehicle of the edition was built under, and its BV1", async () => {
    await save(tank());
    renderShelf();
    expect(await screen.findByText("Built under Master Rules, Revised")).toBeTruthy();
    expect(await screen.findByText(/Tracked, 50 tons, BV1 \d/)).toBeTruthy();
  });

  it("opens the same dialog for a vehicle, offering the other editions, and names nothing missing when the other edition has it all", async () => {
    const user = userEvent.setup();
    await save(tank());
    renderShelf();
    await user.click(await screen.findByRole("button", { name: "Copy to another edition: Anvil A1" }));
    const dialog = await screen.findByRole("dialog", { name: "Copy Anvil A1 to another edition" });
    expect(optionTexts(within(dialog).getByLabelText("Copy to"))).toEqual(["Core Rulebook (BCR) / TechManual", "Total Warfare / TechManual", "Master Rules (1998)", "Rules of Warfare (1995)", "The BattleTech Compendium", "The BattleTech Manual: The Rules of Warfare", "BattleTech (Second Edition)"]);
    await user.keyboard("{Escape}");
    cleanup();
    await save(tank({ id: "t3", name: { chassis: "Bolt", model: "B1" } }, TW));
    renderShelf();
    await user.click(await screen.findByRole("button", { name: "Copy to another edition: Bolt B1" }));
    const second = await screen.findByRole("dialog", { name: "Copy Bolt B1 to another edition" });
    expect(optionTexts(within(second).getByLabelText("Copy to"))).toEqual(["Core Rulebook (BCR) / TechManual", "Master Rules, Revised", "Master Rules (1998)", "Rules of Warfare (1995)", "The BattleTech Compendium", "The BattleTech Manual: The Rules of Warfare", "BattleTech (Second Edition)"]);
    expect(within(second).getByText(/Core Rulebook \(BCR\) \/ TechManual has everything this unit uses/)).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("copies a Master Rules, Revised tank to Total Warfare at the level its items need, with a year to choose, and back", async () => {
    const user = userEvent.setup();
    await save(tank({ mounts: [mount("w", "arrow-iv-is", "f"), mount("e", "tag-is", "f")] }));
    renderShelf();
    await user.click(await screen.findByRole("button", { name: "Copy to another edition: Anvil A1" }));
    const dialog = await screen.findByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), TW);
    expect(within(within(dialog).getByRole("list", { name: "What Total Warfare / TechManual does not have" })).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "A year: Total Warfare / TechManual dates its equipment, and this unit has no year; choose one in the editor.",
    ]);
    await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
    const state = JSON.parse((await screen.findByLabelText("state")).textContent ?? "null") as { notes: string[]; copied: boolean };
    expect(state.copied).toBe(true);
    expect(state.notes[0]).toBe("Copied from Master Rules, Revised.");
    const entries = await (await openVehicleStorage()).list();
    expect(entries).toHaveLength(2);
    const copy = entries.flatMap((e) => (e.record ? [e.record] : [])).find((r) => r.id !== "t1");
    expect(copy).toMatchObject({ editionId: TW, name: { chassis: "Anvil", model: "A1 (copy)" }, year: null });
    expect(copy?.mounts.map((m) => m.equipmentId)).toEqual(["arrow-iv-is", "tag-is"]);
    expect(copy?.rulesLevel).toBe("advanced");
    expect(entries.flatMap((e) => (e.record ? [e.record] : [])).find((r) => r.id === "t1")?.editionId).toBe(MR);

    // And back: the Total Warfare copy, dated, to the edition that names no year.
    cleanup();
    await (await openVehicleStorage()).save({ ...(copy as VehicleRecord), year: 3060, era: "clan-invasion", rulesLevel: "advanced", id: "t2" });
    renderShelf();
    await user.click((await screen.findAllByRole("button", { name: /^Copy to another edition: Anvil A1 \(copy\)/ }))[0]!);
    const back = await screen.findByRole("dialog");
    await user.selectOptions(within(back).getByLabelText("Copy to"), MR);
    expect(within(within(back).getByRole("list", { name: "What Master Rules, Revised does not have" })).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Year and era: The copy leaves it off; Master Rules, Revised dates nothing.",
    ]);
    await user.click(within(back).getByRole("button", { name: "Make the copy" }));
    await waitFor(async () => {
      const made = (await (await openVehicleStorage()).list()).flatMap((e) => (e.record ? [e.record] : [])).find((r) => r.editionId === MR && r.id !== "t1");
      expect(made).toMatchObject({ rulesLevel: "standard", year: null, name: { model: "A1 (copy) (copy)" } });
      expect(made?.era).toBeUndefined();
    });
  });

  it("names everything the target lacks of a Total Warfare vehicle: a WiGE, an engine, armor, items, a Mixed tech base", async () => {
    const user = userEvent.setup();
    await save(
      tank(
        {
          motive: "wige",
          techBase: "mixed",
          engine: { type: "compact" },
          armor: { type: "hardened", tons: 5, points: { f: 20, l: 15, r: 15, b: 15 } },
          mounts: [mount("w", "light-ppc-is", "f"), mount("m", "masc-is", "body")],
          cruise: 5,
          tons: 40,
        },
        TW,
      ),
    );
    renderShelf();
    await user.click(await screen.findByRole("button", { name: "Copy to another edition: Anvil A1" }));
    const dialog = await screen.findByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), MR);
    const lacks = within(dialog).getByRole("list", { name: "What Master Rules, Revised does not have" });
    const names = within(lacks).getAllByRole("listitem").map((li) => li.querySelector("strong")?.textContent);
    expect(names).toEqual(["Wing-in-Ground Effect (WiGE) type", "Mixed technology", "Year", "Compact Fusion engine", "Hardened armor", "Light PPC", "MASC"]);
  });

  it("copies an OmniVehicle chassis with every configuration, both ways", async () => {
    const user = userEvent.setup();
    const chassis = newVehicleChassis({ id: "o1", chassis: "Pod", motive: "hover", tons: 30, cruise: 5, techBase: "inner-sphere", year: 3060, rulesLevel: "standard" }, TW, "o1", () => "p");
    const withPod = { ...chassis, configurations: [{ ...chassis.configurations[0]!, mounts: [mount("l", "light-ppc-is", "f")] }, { id: "q", code: "A", mounts: [] }] };
    await (await openVehicleStorage()).saveChassis(withPod);
    renderShelf();
    await user.click(await screen.findByRole("button", { name: "Copy to another edition: Pod" }));
    const dialog = await screen.findByRole("dialog", { name: "Copy Pod to another edition" });
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), MR);
    expect(within(within(dialog).getByRole("list", { name: "What Master Rules, Revised does not have" })).getAllByRole("listitem").map((li) => li.querySelector("strong")?.textContent)).toEqual(["Year", "Light PPC"]);
    await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
    await screen.findByLabelText("state");
    const entries = await (await openVehicleStorage()).list();
    const copy = entries.flatMap((e) => (e.chassis ? [e.chassis] : [])).find((c) => c.id !== "o1");
    expect(copy).toMatchObject({ editionId: MR, rulesLevel: "unlimited", year: null, name: { chassis: "Pod (copy)" }, primaryId: "p" }); // the Light PPC is on no list of the edition
    expect(copy?.configurations.map((c) => c.code)).toEqual(["Prime", "A"]);
    expect(copy?.configurations[0]?.mounts.map((m) => m.equipmentId)).toEqual(["light-ppc-is"]);

    cleanup();
    renderShelf();
    const rows = await screen.findAllByRole("button", { name: /^Copy to another edition: Pod/ });
    await user.click(rows.find((b) => b.getAttribute("aria-label")?.includes("(copy)")) ?? rows[0]!);
    const back = await screen.findByRole("dialog");
    await user.selectOptions(within(back).getByLabelText("Copy to"), TW);
    await user.click(within(back).getByRole("button", { name: "Make the copy" }));
    await waitFor(async () => expect((await (await openVehicleStorage()).list()).filter((e) => e.chassis)).toHaveLength(3));
  });

  it("says a chassis of a type the target builds no OmniVehicle of is not there, and keeps it", async () => {
    const user = userEvent.setup();
    const chassis = newVehicleChassis({ id: "o2", chassis: "Glider", motive: "wige", tons: 30, cruise: 5, techBase: "inner-sphere", year: 3060, rulesLevel: "standard" }, TW, "o2", () => "p");
    await (await openVehicleStorage()).saveChassis(chassis);
    renderShelf();
    await user.click(await screen.findByRole("button", { name: "Copy to another edition: Glider" }));
    const dialog = await screen.findByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), MR);
    const names = within(within(dialog).getByRole("list", { name: "What Master Rules, Revised does not have" })).getAllByRole("listitem").map((li) => li.querySelector("strong")?.textContent);
    expect(names).toEqual(["Wing-in-Ground Effect (WiGE) type", "OmniVehicle", "Year"]);
  });

  it("is offered in the editor, waits for Save, and opens the copy with its notes", async () => {
    const user = userEvent.setup();
    await save(tank({ mounts: [mount("w", "arrow-iv-is", "f")] }));
    const router = createMemoryRouter([{ path: VEHICLE_EDITOR, element: <VehicleEditorPage /> }], { initialEntries: [`${VEHICLE_EDITOR}?id=t1`] });
    render(<RouterProvider router={router} />);
    const button = await screen.findByRole("button", { name: "Copy to another edition" });
    expect((button as HTMLButtonElement).disabled).toBe(false);
    await user.click(button);
    const dialog = await screen.findByRole("dialog", { name: "Copy Anvil A1 to another edition" });
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), TW);
    await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
    // The copy opens in its own editor, at its heading, with the notes that say it is a copy and what the other edition lacks.
    await waitFor(() => expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Anvil A1 (copy)"));
    expect(await screen.findByText("Copy notes")).toBeTruthy();
    expect(screen.getByText("Copied from Master Rules, Revised.")).toBeTruthy();
    expect(screen.getByText(/^Not in Total Warfare \/ TechManual: A year\./)).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
    expect(await (await openVehicleStorage()).list()).toHaveLength(2);
  });
});
