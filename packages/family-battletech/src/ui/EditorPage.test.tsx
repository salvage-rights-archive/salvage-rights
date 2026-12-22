import "fake-indexeddb/auto";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { equipmentAvailable } from "../rules/availability";
import { loadCatalog } from "../rules/catalog";
import type { RulesLevel } from "../data/chassis";
import { bipedRecord, mount, mordelBiped, mordelOdd, mordelQuad, mordelWith } from "../rules/fixtures";
import { fromMordel } from "../rules/mordel";
import type { MechRecord } from "../rules/mech";
import { splitRecord } from "../rules/omni";
import EditorPage from "./EditorPage";
import { openFamilyStorage } from "./storage";

// Decoding a picture needs a real canvas; the editor is tested with the reading mocked.
const PICTURE = "data:image/png;base64,iVBORw0KGgo=";
const { readPicture } = vi.hoisted(() => ({ readPicture: vi.fn() }));
vi.mock("./picture", async (original) => ({ ...(await original<typeof import("./picture")>()), readPicture }));
// A saving that fails, for the tests that say what the editor does then: only a record or chassis other than the one opened is refused.
const control = vi.hoisted(() => ({ failSaves: false }));
vi.mock("./storage", async (original) => {
  const real = await original<typeof import("./storage")>();
  return {
    ...real,
    openFamilyStorage: async () => {
      const storage = await real.openFamilyStorage();
      return {
        ...storage,
        save: (record: Parameters<typeof storage.save>[0]) => (control.failSaves ? Promise.reject(new Error("disk full")) : storage.save(record)),
        saveOmni: (chassis: Parameters<typeof storage.saveOmni>[0]) => (control.failSaves ? Promise.reject(new Error("disk full")) : storage.saveOmni(chassis)),
      };
    },
  };
});

beforeEach(() => {
  control.failSaves = false;
  globalThis.indexedDB = new IDBFactory();
  readPicture.mockReset();
  readPicture.mockResolvedValue({ ok: true, dataUrl: PICTURE });
});
afterEach(cleanup);

/** An imported 'Mech in the made-up Mordel shape, saved on the device. `own: true` drops the source, as a hand-made one. */
async function saved(response: unknown, own = false): Promise<MechRecord> {
  const result = fromMordel(response, await loadCatalog(), "total-warfare", "2026-01-01T00:00:00Z", () => (own ? "own-1" : "imported-1"));
  if (!result.ok) throw new Error(result.message);
  const record = { ...result.record };
  if (own) delete record.source;
  await (await openFamilyStorage()).save(record);
  return record;
}
/** The same 'Mech built under Standard rules in 3070, so the newer parts (an XL gyro, endo steel) are on offer. */
async function savedNewer(): Promise<void> {
  const record = await saved(mordelBiped());
  const source = record.source && { ...record.source, baseline: record.source.baseline && { ...record.source.baseline, year: 3070 } };
  await (await openFamilyStorage()).save({ ...record, rulesLevel: "standard", year: 3070, source });
}
const stored = async (id: string) => (await (await openFamilyStorage()).get(id))?.record;

async function open(id: string, state?: unknown) {
  const router = createMemoryRouter(
    [
      { path: "/battletech/classic/editor", element: <EditorPage /> },
      { path: "/battletech/classic/home", element: <h1>Classic BattleTech home</h1> },
    ],
    { initialEntries: [{ pathname: "/battletech/classic/editor", search: `?id=${id}`, state }] },
  );
  render(<RouterProvider router={router} />);
  return router;
}
const field = (label: string) => screen.findByLabelText<HTMLInputElement>(label);
const rules = () => screen.getByRole("region", { name: "Rules check" });
const slotList = (location: string) => screen.getByRole("list", { name: `${location} slots` });
const moveButton = (location: string) => within(slotList(location)).getByRole<HTMLButtonElement>("button", { name: "Move Medium Laser" });
type User = ReturnType<typeof userEvent.setup>;
const openActions = async (user: User, location: string, name = "Medium Laser") => {
  await user.click(await within(await screen.findByRole("list", { name: `${location} slots` })).findByRole("button", { name: `Actions for ${name}` }));
};

describe("The 'Mech editor", () => {
  it("names the page for the 'Mech, credits the designer of an imported one and not of one made here", async () => {
    await saved(mordelBiped());
    await open("imported-1");
    expect(await screen.findByRole("heading", { level: 1, name: "Test Walker TW-1" })).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByText("Designed by Nobody In Particular on mordel.net")).toBeTruthy();
    expect(screen.getByText("Mordel's figures: BV2 1000, cost 2000000 C-bills, rules level Introductory, era Succession Wars")).toBeTruthy();
    cleanup();
    await saved(mordelOdd(), true);
    await open("own-1");
    await screen.findByRole("heading", { level: 1, name: "Test Oddity TO-X" });
    expect(screen.queryByText(/Designed by/)).toBeNull();
    expect(screen.getByText(/^[\d.]+ of 50 tons, not counting \d+ items? of unknown weight$/)).toBeTruthy();
  });

  it("puts Name, Model, Type, Rules level, Year and Era above Configuration in the identity card, the era a select beside the year, and switching to IndustrialMech re-filters the lists and judges the parts by its rules", async () => {
    await saved(mordelBiped());
    const user = userEvent.setup();
    await open("imported-1");
    const card = (await screen.findByRole("heading", { level: 2, name: "Identity" })).closest("section");
    if (!card) throw new Error("no identity card");
    expect([...card.querySelectorAll("label")].map((l) => l.textContent).slice(0, 7)).toEqual(["Name", "Model", "Type", "Rules level", "Year", "Era", "Configuration"]);
    const era = within(card).getByLabelText("Era");
    expect(era.tagName).toBe("SELECT");
    expect(era.closest(".bt-grid")).toBe(within(card).getByLabelText("Year").closest(".bt-grid"));
    const type = within(card).getByLabelText<HTMLSelectElement>("Type");
    const config = within(card).getByLabelText<HTMLSelectElement>("Configuration");
    const texts = (select: HTMLSelectElement) => [...select.options].map((o) => o.text);
    expect([type.value, texts(type)]).toEqual(["mech", ["BattleMech"]]); // the import is Introductory, which has no IndustrialMechs
    await user.selectOptions(within(card).getByLabelText("Rules level"), "standard");
    expect(texts(type)).toEqual(["BattleMech", "IndustrialMech"]);
    await user.selectOptions(type, "industrialmech");
    expect(texts(config)).toEqual(["Biped", "Quad"]);
    expect(within(rules()).getByText(/Standard structure is not allowed on an IndustrialMech/)).toBeTruthy();
    expect(within(rules()).getByText(/Standard cockpit is not allowed on an IndustrialMech/)).toBeTruthy();
  });

  it("says so, with a way home, when the 'Mech is not saved here", async () => {
    await open("nobody");
    expect(await screen.findByText("That 'Mech is not saved on this device.")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Classic BattleTech/ }).getAttribute("href")).toBe("/battletech/classic/home");
  });

  it("recomputes the rules check as tonnage is typed, without saving, and flags what is not a number", async () => {
    await saved(mordelBiped());
    const user = userEvent.setup();
    await open("imported-1");
    const tons = await field("Tons");
    await user.clear(tons);
    expect(tons.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Enter a number.")).toBeTruthy();
    await user.type(tons, "55");
    expect(tons.getAttribute("aria-invalid")).toBeNull();
    expect(within(rules()).getByText(/of 55 tons/)).toBeTruthy();
    expect((await stored("imported-1"))?.tons).toBe(50);
  });

  it("undoes and redoes edits, with both buttons disabled at the ends of the history", async () => {
    await savedNewer();
    const user = userEvent.setup();
    await open("imported-1");
    const undo = await screen.findByRole<HTMLButtonElement>("button", { name: "Undo" });
    const redo = screen.getByRole<HTMLButtonElement>("button", { name: "Redo" });
    expect([undo.disabled, redo.disabled]).toEqual([true, true]);
    await user.selectOptions(screen.getByLabelText("Gyro"), "xl");
    expect([undo.disabled, redo.disabled]).toEqual([false, true]);
    await user.click(undo);
    expect(screen.getByLabelText<HTMLSelectElement>("Gyro").value).toBe("standard");
    expect([undo.disabled, redo.disabled]).toEqual([true, false]);
    await user.click(redo);
    expect(screen.getByLabelText<HTMLSelectElement>("Gyro").value).toBe("xl");
    await user.clear(screen.getByLabelText("Tons"));
    await user.type(screen.getByLabelText("Tons"), "60");
    await user.click(undo);
    expect(screen.getByLabelText<HTMLInputElement>("Tons").value).toBe("50");
    expect(screen.getByLabelText<HTMLSelectElement>("Gyro").value).toBe("xl");
  });

  it("adds a structure type's slots unplaced in one edit that Undo takes back whole, and lists the import notes", async () => {
    await savedNewer();
    const user = userEvent.setup();
    await open("imported-1", { notes: ["Mordel does not say where the heat sinks go."] });
    expect(await screen.findByText("Mordel does not say where the heat sinks go.")).toBeTruthy();
    expect(screen.getByText("Import notes")).toBeTruthy();
    await user.selectOptions(screen.getByLabelText("Structure type"), "endo-steel");
    const tray = screen.getByRole("heading", { name: "Unplaced" }).parentElement as HTMLElement;
    expect(within(tray).getAllByText("Endo Steel")).toHaveLength(14);
    await user.click(within(tray).getAllByRole("button", { name: "Actions for Endo Steel" })[0] as HTMLElement);
    expect(within(tray).queryAllByRole("button", { name: /^(Replace|Remove)/ })).toHaveLength(0);
    expect(within(tray).getByText("Changes with the structure type")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.queryByRole("heading", { name: "Unplaced" })).toBeNull();
  });

  it("points a finding at its field and saves with a status", async () => {
    await saved(mordelBiped());
    const user = userEvent.setup();
    await open("imported-1");
    await user.type(await field("Tons"), "5");
    await user.click(within(rules()).getByRole("button", { name: /weighs 20 to 100 tons/ }));
    expect(document.activeElement).toBe(screen.getByLabelText("Tons"));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect((await screen.findByText("Saved.")).closest("[role=status]")).toBeTruthy();
    expect((await stored("imported-1"))?.tons).toBe(505);
  });

  it("asks before leaving with unsaved changes: focus on Stay, Tab kept inside, Escape stays and focus returns", async () => {
    await saved(mordelBiped());
    const user = userEvent.setup();
    const router = await open("imported-1");
    const tons = await field("Tons");
    // The way back to the list is a link in the header; leaving by it is guarded like any other navigation.
    expect(screen.getByRole("link", { name: "Your 'Mechs" }).getAttribute("href")).toBe("/battletech/classic/home");
    await user.type(tons, "5");
    void router.navigate("/battletech/classic/home");
    const dialog = await screen.findByRole("alertdialog", { name: "You have unsaved changes." });
    const stay = within(dialog).getByRole("button", { name: "Stay" });
    // The dialog moves focus once it is open, a moment after it appears: a busy machine can look in between.
    await waitFor(() => {
      expect(document.activeElement).toBe(stay);
    });
    await user.tab();
    expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "Leave without saving" }));
    await user.tab();
    expect(document.activeElement).toBe(stay);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(document.activeElement).toBe(tons);
    expect(router.state.location.pathname).toBe("/battletech/classic/editor");
    void router.navigate("/battletech/classic/home");
    await user.click(await screen.findByRole("button", { name: "Leave without saving" }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/battletech/classic/home");
    });
  });

  it("shows Mordel's picture of the 'Mech, removes it if it will not load, and ignores any other host", async () => {
    await saved(mordelWith(mordelBiped(), { image_url: "https://example.com/pictures/test.png" }));
    await open("imported-1");
    await screen.findByRole("heading", { level: 1, name: "Test Walker TW-1" });
    expect(screen.queryByRole("img")).toBeNull();
    cleanup();
    await saved(mordelWith(mordelBiped(), { image_url: "https://mordel.net/pictures/test.png" }));
    await open("imported-1");
    const picture = await screen.findByRole("img", { name: "Test Walker TW-1, picture from mordel.net" });
    expect(picture.getAttribute("referrerpolicy")).toBe("no-referrer");
    fireEvent.error(picture);
    expect(screen.queryByRole("img", { name: /picture from mordel.net/ })).toBeNull();
  });

  it("uploads a picture in place of Mordel's, undoes and removes it, and reports a file it cannot use", async () => {
    await saved(mordelWith(mordelBiped(), { image_url: "https://mordel.net/pictures/test.png" }));
    const user = userEvent.setup();
    await open("imported-1");
    await screen.findByRole("img", { name: "Test Walker TW-1, picture from mordel.net" });
    const upload = screen.getByLabelText("Upload a picture");
    const file = new File(["x"], "mine.png", { type: "image/png" });
    readPicture.mockResolvedValueOnce({ ok: false, message: "That picture could not be read." });
    await user.upload(upload, file);
    expect((await screen.findByRole("alert")).textContent).toBe("That picture could not be read.");
    expect(screen.queryByText("You have changes that are not saved.")).toBeNull();

    await user.upload(upload, file);
    expect(await screen.findByRole("img", { name: "Test Walker TW-1, your picture" })).toBeTruthy();
    expect(screen.queryByRole("img", { name: /picture from mordel.net/ })).toBeNull();
    expect(screen.getByText("You have changes that are not saved.")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe("");

    await user.click(screen.getByRole("button", { name: "Remove picture" }));
    expect(screen.queryByRole("img", { name: /your picture/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Remove picture" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByRole("img", { name: "Test Walker TW-1, your picture" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Save" }));
    await screen.findByText("Saved.");
    expect((await stored("imported-1"))?.picture).toEqual({ dataUrl: PICTURE });
  });

  it("marks what was changed since the import and nothing that was not", async () => {
    await savedNewer();
    const user = userEvent.setup();
    await open("imported-1");
    await screen.findByRole("heading", { name: "Critical slots" });
    expect(screen.queryByText("Changed since import")).toBeNull();
    await user.selectOptions(screen.getByLabelText("Gyro"), "xl");
    const markerOf = (label: string) => {
      const id = screen.getByLabelText(label).getAttribute("aria-describedby");
      return id ? document.getElementById(id)?.textContent : undefined;
    };
    expect(markerOf("Gyro")).toBe("Changed since import");
    expect(markerOf("Cockpit")).toBeUndefined();
    // The readout texts are in a section closed by default, and an edit to one is marked.
    expect((screen.getByText("Readout: the unit's written description").closest("details") as HTMLDetailsElement).open).toBe(false);
    await user.type(screen.getByLabelText("Overview"), "!");
    expect(markerOf("Overview")).toBe("Changed since import");
    await openActions(user, "Left Arm");
    await user.click(moveButton("Left Arm"));
    await user.click(screen.getByRole("button", { name: "Place Medium Laser in Left Torso slot 5" }));
    expect(within(slotList("Left Torso").querySelector("li:has(button[aria-label='Actions for Medium Laser'])") as HTMLElement).getByText("Changed since import")).toBeTruthy();
    const untouched = within(slotList("Right Arm")).getByText("Medium Laser").closest("li") as HTMLElement;
    expect(within(untouched).queryByText("Changed since import")).toBeNull();
  });
});

describe("The critical slots", () => {
  it("labels fixed cells without controls and gives each mount an Actions button that opens Move, Replace and Remove", async () => {
    await saved(mordelBiped());
    await open("imported-1");
    await screen.findByRole("heading", { name: "Critical slots" });
    const arm = within(slotList("Left Arm"));
    const shoulder = arm.getByText("Shoulder").closest("li");
    expect(shoulder && within(shoulder).queryAllByRole("button")).toHaveLength(0);
    const laser = arm.getByText("Medium Laser").closest("li");
    expect(laser && within(laser).getAllByRole("button").map((b) => b.textContent)).toEqual(["Actions"]);
    await openActions(userEvent.setup(), "Left Arm");
    expect(laser && within(laser).getAllByRole("button").map((b) => b.textContent)).toEqual(["Actions", "Move", "Replace", "Remove"]);
    expect(laser && within(laser).getByRole("button", { name: "Actions for Medium Laser" }).getAttribute("aria-expanded")).toBe("true");
    expect(arm.getAllByText("Empty").length).toBeGreaterThan(0);
    // Tab order is the order of the widest layout, column by column: legs follow their side torsos.
    expect([...document.querySelectorAll(".bt-slotcol__head")].map((h) => h.textContent)).toEqual([
      "Left Arm", "Left Torso", "Left Leg", "Head", "Center Torso", "Right Torso", "Right Leg", "Right Arm",
    ]);
  });

  it("offers the Rear toggle only where rear fire is allowed; it sets and clears rear and changes the Battle Value", async () => {
    // A laser in the left torso is worth less than the AC/10 in the right torso, so firing it to the rear halves it.
    const record = await saved(mordelBiped());
    await (await openFamilyStorage()).save({ ...record, mounts: record.mounts.map((m) => (m.id === "mount-3" ? { ...m, location: "LT" as const, slot: 4 } : m)) });
    await open("imported-1");
    await screen.findByRole("heading", { name: "Critical slots" });
    const user = userEvent.setup();
    await openActions(user, "Right Arm");
    expect(within(slotList("Right Arm")).queryByRole("button", { name: "Fire Medium Laser to the rear" })).toBeNull();
    await openActions(user, "Left Torso");
    const total = () => screen.getByTestId("bv-total").textContent;
    const before = total();
    const toggle = () => within(slotList("Left Torso")).getByRole("button", { name: "Fire Medium Laser to the rear" });
    await user.click(toggle());
    expect(toggle().getAttribute("aria-pressed")).toBe("true");
    await waitFor(() => { expect(total()).not.toBe(before); });
    await user.click(toggle());
    expect(toggle().getAttribute("aria-pressed")).toBe("false");
    await waitFor(() => { expect(total()).toBe(before); });
  });

  it("moves a mount by keyboard to a free slot in another location, and Escape leaves it where it was", async () => {
    await saved(mordelBiped());
    const user = userEvent.setup();
    await open("imported-1");
    await screen.findByRole("heading", { name: "Critical slots" });
    await openActions(user, "Left Arm");
    moveButton("Left Arm").focus();
    await user.keyboard("{Enter}");
    const status = screen.getByText("Choose a slot for Medium Laser. Press Escape to cancel.");
    expect(document.activeElement).toBe(status);
    await user.keyboard("{Escape}");
    const actions = within(slotList("Left Arm")).getByRole("button", { name: "Actions for Medium Laser" });
    expect(document.activeElement).toBe(actions);
    expect(actions.getAttribute("aria-expanded")).toBe("false");
    // Escape closes an open Actions row and returns focus to its button.
    await user.keyboard("{Enter}");
    expect(actions.getAttribute("aria-expanded")).toBe("true");
    moveButton("Left Arm").focus();
    await user.keyboard("{Escape}");
    expect(actions.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(actions);
    await user.keyboard("{Enter}");
    await user.click(moveButton("Left Arm"));
    await user.click(within(rules()).getByRole("button", { name: /weighs 20 to 100 tons|parts weigh/ }));
    expect(screen.queryByText(/Choose a slot for/)).toBeNull();
    expect(document.activeElement?.id).toBe("field-tons");
    await openActions(user, "Left Arm");
    await user.click(moveButton("Left Arm"));
    await user.click(screen.getByRole("button", { name: "Place Medium Laser in Left Torso slot 5" }));
    expect(within(slotList("Left Arm")).queryByText("Medium Laser")).toBeNull();
    expect(document.activeElement).toBe(within(slotList("Left Torso")).getByRole("button", { name: "Actions for Medium Laser" }));
    expect(within(slotList("Left Torso")).getByText("Medium Laser").closest("li")?.textContent).toMatch(/^5/);
  });

  it("allows a move onto an occupied slot and reports the clash naming both items", async () => {
    await saved(mordelBiped());
    const user = userEvent.setup();
    await open("imported-1");
    await openActions(user, "Left Arm");
    await user.click(moveButton("Left Arm"));
    await user.click(screen.getByRole("button", { name: "Place Medium Laser in Right Torso slot 1" }));
    const clash = within(rules()).getAllByText(/shares slot 1 of the Right Torso with/);
    expect(clash.map((c) => c.textContent).join(" ")).toMatch(/AC\/10.*Medium Laser/);
    expect(screen.getByRole("heading", { name: "Sharing a slot, or taking none" })).toBeTruthy();
  });

  it("shows a five-slot shield over every slot the record gives it, and the check names the same slots", async () => {
    const shield = (slot: number) => ({ ...mount("shield", "shield-medium-is", "LA", slot), name: "Shield, Medium" });
    const storage = await openFamilyStorage();
    // From slot 1 it lands on the four actuators: the panel names the clash in each of them and the check numbers them the same.
    await storage.save(bipedRecord({ id: "clash", editionId: "total-warfare", rulesLevel: "experimental", mounts: [shield(0)] }));
    await open("clash");
    const arm = await screen.findByRole("list", { name: "Left Arm slots" });
    expect(within(arm).getByText("Shoulder + Shield, Medium")).toBeTruthy();
    expect(within(arm).getByText("Shield, Medium").closest("li")?.textContent).toMatch(/^1-5/);
    expect(within(rules()).getAllByText(/Shield, Medium shares slot \d of the Left Arm with/)).toHaveLength(4);
    cleanup();
    // After the actuators, in slots 5 to 9, it is one block with no slot errors.
    await storage.save(bipedRecord({ id: "fits", editionId: "total-warfare", rulesLevel: "experimental", mounts: [shield(4)] }));
    await open("fits");
    expect((await within(await screen.findByRole("list", { name: "Left Arm slots" })).findByText("Shield, Medium")).closest("li")?.textContent).toMatch(/^5-9/);
    expect(within(rules()).queryByText(/shares slot/)).toBeNull();
  });

  it("keeps an unplaced mount in the tray and places it from there", async () => {
    await saved(mordelBiped());
    const user = userEvent.setup();
    await open("imported-1");
    await openActions(user, "Left Arm");
    await user.click(moveButton("Left Arm"));
    await user.click(screen.getByRole("button", { name: "Leave unplaced" }));
    const tray = screen.getByRole("heading", { name: "Unplaced" }).parentElement as HTMLElement;
    await user.click(within(tray).getByRole("button", { name: "Actions for Medium Laser" }));
    await user.click(within(tray).getByRole("button", { name: "Place Medium Laser" }));
    await user.click(screen.getByRole("button", { name: "Place Medium Laser in Left Arm slot 7" }));
    expect(within(slotList("Left Arm")).getByText("Medium Laser").closest("li")?.textContent).toMatch(/^7/);
    expect(screen.queryByRole("heading", { name: "Unplaced" })).toBeNull();
    await openActions(user, "Left Arm");
    await user.click(moveButton("Left Arm"));
    expect(screen.getByText(/Choose a slot for Medium Laser/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.queryByText(/Choose a slot for/)).toBeNull();
  });
});

describe("The equipment picker", () => {
  it("offers what the unit may use in groups, shows a group's items when it is opened, lifts the filters on request and replaces equipment in place", async () => {
    const record = await saved(mordelBiped());
    const user = userEvent.setup();
    const catalog = await loadCatalog();
    const count = (level: RulesLevel, everything: boolean) => catalog.all().filter((row) => equipmentAvailable(row, { ...record, rulesLevel: level }, catalog, everything)).length;
    const offered = count("introductory", false);
    expect([offered, count("introductory", true), count("standard", true)].sort((x, y) => x - y)).toEqual([offered, count("introductory", true), count("standard", true)]);
    expect(offered).toBeLessThanOrEqual(count("introductory", true));
    await open("imported-1");
    await openActions(user, "Left Arm");
    await user.click(within(slotList("Left Arm")).getByRole("button", { name: "Replace Medium Laser" }));
    const dialog = screen.getByRole("dialog", { name: "Replace Medium Laser" });
    expect(document.activeElement).toBe(within(dialog).getByLabelText("Search by name"));
    expect(within(dialog).getByRole("status").textContent).toMatch(new RegExp(`^${String(offered)} items in \\d+ groups`));
    // The first groups are open, the rest closed; a closed group lists nothing until it is opened.
    const energy = within(dialog).getByRole("button", { name: /^Energy weapons \(\d+\)$/ });
    expect(energy.getAttribute("aria-expanded")).toBe("true");
    const ammunition = within(dialog).getByRole("button", { name: /^Ammunition: ballistic/ });
    expect(ammunition.getAttribute("aria-expanded")).toBe("false");
    expect(within(dialog).queryByRole("list", { name: /^Ammunition: ballistic/ })).toBeNull();
    await user.click(ammunition);
    expect(within(within(dialog).getByRole("list", { name: /^Ammunition: ballistic/ })).getAllByRole("button").length).toBeGreaterThan(0);
    // A search runs across every group; an item that is not yet on sale is not offered.
    await user.type(within(dialog).getByLabelText("Search by name"), "light machine gun");
    expect(within(dialog).getByText("No equipment matches.")).toBeTruthy();
    await user.clear(within(dialog).getByLabelText("Search by name"));
    await user.click(within(dialog).getByRole("checkbox", { name: "Show everything" }));
    expect(within(dialog).getByRole("status").textContent).toMatch(new RegExp(`^${String(count("introductory", true))} items`));
    // Raising the unit's level brings in the rest of Standard.
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await user.selectOptions(screen.getByLabelText("Rules level"), "standard");
    await user.click(within(slotList("Left Arm")).getByRole("button", { name: "Replace Medium Laser" }));
    const again = screen.getByRole("dialog", { name: "Replace Medium Laser" });
    await user.click(within(again).getByRole("checkbox", { name: "Show everything" }));
    expect(within(again).getByRole("status").textContent).toMatch(new RegExp(`^${String(count("standard", true))} items`));
    // A group with nothing to show is not listed, and a searched group opens by itself.
    await user.type(within(again).getByLabelText("Search by name"), "ecm");
    expect(within(again).getByRole("button", { name: /^Electronics and targeting \(\d+\)$/ }).getAttribute("aria-expanded")).toBe("true");
    expect(within(again).queryByRole("button", { name: /^Energy weapons/ })).toBeNull();
    await user.clear(within(again).getByLabelText("Search by name"));
    await user.type(within(again).getByLabelText("Search by name"), "light machine gun");
    await user.click(within(again).getByRole("button", { name: /^Light Machine Gun Inner Sphere, 0.5 tons, 1 slot/ }));
    expect(screen.queryByRole("dialog")).toBeNull();
    const cell = within(slotList("Left Arm")).getByText("Light Machine Gun").closest("li");
    expect(cell?.textContent).toMatch(/^5/);
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Replace Light Machine Gun");
  });

  it("leaves a replaced weapon's quirks behind", async () => {
    const record = await saved(mordelBiped());
    const storage = await openFamilyStorage();
    await storage.save({ ...record, mounts: record.mounts.map((m) => (m.location === "LA" && m.name === "Medium Laser" ? { ...m, quirks: ["imp_cooling"] } : m)) });
    const user = userEvent.setup();
    await open("imported-1");
    const worn = () => within(screen.getByRole("region", { name: "Quirks" })).queryAllByText(/^Improved Cooling Jacket \(/, { selector: "span" });
    await screen.findByRole("region", { name: "Quirks" });
    expect(worn()).toHaveLength(1);
    await openActions(user, "Left Arm");
    await user.click(within(slotList("Left Arm")).getByRole("button", { name: "Replace Medium Laser" }));
    const dialog = screen.getByRole("dialog", { name: "Replace Medium Laser" });
    await user.type(within(dialog).getByLabelText("Search by name"), "IS Auto Cannon/5");
    await user.click(within(dialog).getByRole("button", { name: /^Autocannon\/5 / }));
    expect(worn()).toHaveLength(0);
  });

  it("finds an item by the name another tool writes for it, and says whose name each other name is", async () => {
    await saved(mordelBiped());
    const user = userEvent.setup();
    await open("imported-1");
    await openActions(user, "Left Arm");
    await user.click(within(slotList("Left Arm")).getByRole("button", { name: "Replace Medium Laser" }));
    const dialog = screen.getByRole("dialog", { name: "Replace Medium Laser" });
    await user.type(within(dialog).getByLabelText("Search by name"), "IS Auto Cannon/5");
    const ac = within(dialog).getByRole("button", { name: /^Autocannon\/5 / });
    expect(ac.textContent).toContain("MegaMek and MegaMekLab: IS Auto Cannon/5");
  });
});

describe("The armor panel", () => {
  it("accepts armor above the maximum, shows the maximum beside the field and reports it", async () => {
    await saved(mordelBiped());
    const user = userEvent.setup();
    await open("imported-1");
    const arm = await field("LA, Left Arm armor");
    expect(screen.getAllByText("/ 16").length).toBeGreaterThan(0);
    await user.clear(arm);
    await user.type(arm, "20");
    expect(within(rules()).getByText(/Left Arm armor is 20; the most it can carry is 16/)).toBeTruthy();
    // The doll draws only the circles the location can carry (16), so it outlines the location in red and says so in
    // its name; a location within its limit stays as it was.
    const outline = document.querySelector("[data-error=la] polygon");
    expect(outline?.getAttribute("stroke")).toBe("rgb(179,38,30)");
    expect(document.querySelector(".bt-doll--armor [data-loc=la]")?.getAttribute("aria-label")).toBe("Left Arm, 16 armor, in error");
    expect(document.querySelector("[data-error=ra]")).toBeNull();
  });

  it("moves focus to a location's armor field when it is chosen on the doll", async () => {
    await saved(mordelBiped());
    const user = userEvent.setup();
    await open("imported-1");
    await user.click(await screen.findByRole("button", { name: "Left Arm, 8 armor" }));
    expect(document.activeElement).toBe(screen.getByLabelText("LA, Left Arm armor"));
    expect(screen.getByRole("button", { name: "Left Arm", pressed: true })).toBeTruthy();
  });

  it("draws a quad doll, and choosing a leg on it focuses that leg armor field", async () => {
    await saved(mordelQuad());
    const user = userEvent.setup();
    await open("imported-1");
    expect(await field("FLL, Front Left Leg armor")).toBeTruthy();
    expect(screen.queryByText("No doll is drawn for this body type yet.")).toBeNull();
    await user.click(await screen.findByRole("button", { name: "Rear Right Leg, 16 armor" }));
    expect(document.activeElement).toBe(screen.getByLabelText("RRL, Rear Right Leg armor"));
  });
});

describe("The size and link of a mount", () => {
  const withMounts = async (...extra: ReturnType<typeof mount>[]) => {
    const record = await saved(mordelBiped());
    await (await openFamilyStorage()).save({ ...record, mounts: [...record.mounts, ...extra] });
    await open("imported-1");
    await screen.findByRole("heading", { name: "Critical slots" });
  };

  it("changes the weight of communications equipment with the size typed in its actions", async () => {
    await withMounts(mount("comms", "communications-equipment-is", "CT", 11));
    const user = userEvent.setup();
    const summary = () => screen.getByText(/^[\d.]+ of 50 tons/).textContent;
    const before = summary();
    await openActions(user, "Center Torso", "comms");
    const size = await screen.findByLabelText<HTMLInputElement>("Size of comms (tons)");
    await user.clear(size);
    await user.type(size, "3");
    await waitFor(() => { expect(summary()).not.toBe(before); });
  });

  it("clears the bare-launcher finding when an Artemis IV is linked to that launcher", async () => {
    await withMounts(
      mount("l1", "lrm-5-is", "LT", 0),
      mount("l2", "lrm-5-is", "LT", 1),
      { ...mount("a1", "artemis-iv-is", "LT", 2), linkedTo: "l1" },
      { ...mount("a2", "artemis-iv-is", "LT", 3), linkedTo: "l1" }, // both on the first launcher, so the second is bare
    );
    const user = userEvent.setup();
    const bare = () => within(rules()).queryByText(/l2 in the Left Torso has no Artemis IV/);
    await waitFor(() => { expect(bare()).toBeTruthy(); });
    await openActions(user, "Left Torso", "a2");
    await user.selectOptions(await screen.findByLabelText("a2 is linked to"), "l2");
    await waitFor(() => { expect(bare()).toBeNull(); });
  });

  it("picks a Land-Air Mech bomb bay's ordnance and shows what a critical hit to it does (IO:AE p. 105)", async () => {
    const record = bipedRecord({ id: "lam-1", techBase: "inner-sphere", tons: 50, configuration: "lam", mounts: [mount("bay1", "lam-bomb-bay-is", "LT", 4)] });
    await (await openFamilyStorage()).save({ ...record, chassis: { ...record.chassis, engine: { type: "standard", rating: 250 } } });
    await open("lam-1");
    await screen.findByRole("heading", { name: "Critical slots" });
    const user = userEvent.setup();
    await openActions(user, "Left Torso", "bay1");
    await user.selectOptions(await screen.findByLabelText("Ordnance in bay1"), "anti-ship-missile");
    await waitFor(() => { expect(document.querySelector("[data-lam-panel] [data-lam-bays]")?.textContent).toContain("Anti-Ship MissileExplodes for 30 points of damage"); });
  });
});

describe("The 'Mech editor under Master Rules, Revised", () => {
  const under = (patch: Partial<MechRecord> = {}): MechRecord => bipedRecord({ id: "mr-1", editionId: "master-rules-revised", year: null, rulesLevel: "standard", mounts: [], ...patch });
  const openUnder = async (record: MechRecord) => {
    await (await openFamilyStorage()).save(record);
    await open(record.id);
    const card = (await screen.findByRole("heading", { level: 2, name: "Identity" })).closest("section");
    if (!card) throw new Error("no identity card");
    return card;
  };
  const texts = (select: HTMLElement) => [...(select as HTMLSelectElement).options].map((o) => o.text);

  it("shows the rules level as the edition's books name it, no year or era, and offers the BattleMech and OmniMech, Inner Sphere and Clan, and no Mixed", async () => {
    const card = await openUnder(under());
    for (const label of ["Year", "Era"]) expect(within(card).queryByLabelText(label), label).toBeNull();
    // Plan 9: the edition has levels of its own; Introductory, Advanced and Experimental are hidden, the books' Level Two and Level Three come first.
    expect(texts(within(card).getByLabelText("Rules level"))).toEqual(["Level Two", "Level Three", "Licensed non-canon", "Fan-made", "Unlimited"]);
    expect((within(card).getByLabelText("Rules level") as HTMLSelectElement).value).toBe("standard");
    expect([...card.querySelectorAll("label")].map((l) => l.textContent).slice(0, 5)).toEqual(["Name", "Model", "Type", "Rules level", "Configuration"]);
    expect(texts(within(card).getByLabelText("Type"))).toEqual(["BattleMech", "OmniMech"]);
    expect(texts(within(card).getByLabelText("Tech base"))).toEqual(["Inner Sphere", "Clan"]);
    expect(texts(within(card).getByLabelText("Configuration"))).toEqual(["Biped", "Quad"]);
    expect(screen.queryByLabelText(/FrankenMech/)).toBeNull();
    expect(screen.queryByText("Patchwork armor")).toBeNull();
  });

  it("cites the book under Type: construction p. 115 for a BattleMech and p. 129 for an OmniMech", async () => {
    const card = await openUnder(under());
    const type = within(card).getByLabelText("Type");
    const note = () => document.getElementById(type.getAttribute("aria-describedby") ?? "")?.textContent ?? "";
    expect(note()).toMatch(/BattleTech Master Rules, Revised Edition \(FanPro\), p\. 115\.$/);
    cleanup();
    const omni = await openUnder(under({ id: "mr-2", unitType: "omnimech" }));
    const omniType = within(omni).getByLabelText("Type");
    expect(document.getElementById(omniType.getAttribute("aria-describedby") ?? "")?.textContent).toMatch(/BattleTech Master Rules, Revised Edition \(FanPro\), p\. 129\.$/);
  });

  it("shows no tournament check, which asks Standard rules and a year the book never names, and keeps it under Total Warfare", async () => {
    await openUnder(under());
    expect(screen.queryByRole("heading", { name: "Tournament check" })).toBeNull();
    expect(screen.queryByText(/no year or era/)).toBeNull();
    cleanup();
    await openUnder(bipedRecord({ id: "tw-3", editionId: "total-warfare", year: 3070, rulesLevel: "standard" }));
    expect(await screen.findByRole("heading", { name: "Tournament check" })).toBeTruthy();
  });

  it("hides the FrankenMech option even for a unit that came with a higher level, which now shows as Level Three, and offers patchwork armor there (Maximum Tech p. 75)", async () => {
    const card = await openUnder(under({ rulesLevel: "experimental", year: 3100 }));
    expect((within(card).getByLabelText("Rules level") as HTMLSelectElement).value).toBe("experimental");
    expect(within(card).queryByLabelText("Year")).toBeNull();
    expect(screen.queryByLabelText(/FrankenMech/)).toBeNull();
    expect(screen.getByText("Patchwork armor")).toBeTruthy();
  });

  it("lists the book's equipment in the picker at the level of the unit, in the edition's words, and names the level under Total Warfare", async () => {
    const user = userEvent.setup();
    await openUnder(under());
    await user.click(await screen.findByRole("button", { name: "Add equipment" }));
    const dialog = await screen.findByRole("dialog");
    const status = within(dialog).getByRole("status").textContent ?? "";
    expect(status).toMatch(/^\d+ items? in \d+ groups?, at Level Two or below$/);
    expect(dialog.textContent).not.toMatch(/Level Two level/);
    // "Show everything" would only lift the tech base here, and the book keeps each base to its own equipment: there is nothing for it to show, so it is not offered.
    expect(within(dialog).queryByLabelText("Show everything")).toBeNull();
    cleanup();
    await openUnder(bipedRecord({ id: "tw-2", editionId: "total-warfare", year: 3070, rulesLevel: "standard" }));
    await user.click(await screen.findByRole("button", { name: "Add equipment" }));
    expect(within(await screen.findByRole("dialog")).getByRole("status").textContent).toMatch(/at Standard level or below$/);
    expect(within(screen.getByRole("dialog")).getByLabelText("Show everything")).toBeTruthy();
  });

  it("keeps a unit saved under Total Warfare showing and editing as it was, whatever edition the home page has picked", async () => {
    const card = await openUnder(bipedRecord({ id: "tw-1", editionId: "total-warfare", year: 3070, rulesLevel: "standard" }));
    expect(screen.getByText("Built under: Total Warfare / TechManual")).toBeTruthy();
    for (const label of ["Rules level", "Year", "Era"]) expect(within(card).getByLabelText(label), label).toBeTruthy();
  });
});

describe("The 'Mech editor: copy to another edition", () => {
  const tw = (): MechRecord => bipedRecord({ id: "tw-copy", editionId: "total-warfare", year: 3025, rulesLevel: "introductory", mounts: [mount("m", "light-ppc-is", "RA", 0)] });

  it("copies the saved unit to the chosen edition, says what it lacks first, and opens the copy in its own editor", async () => {
    const user = userEvent.setup();
    const storage = await openFamilyStorage();
    await storage.save(tw());
    await open("tw-copy");
    const button = await screen.findByRole("button", { name: "Copy to another edition" });
    await user.click(button);
    const dialog = await screen.findByRole("dialog", { name: /^Copy .* to another edition$/ });
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), "master-rules-revised");
    expect(within(within(dialog).getByRole("list", { name: "What Master Rules, Revised does not have" })).getByText("Light PPC")).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
    await waitFor(async () => {
      expect(await storage.list()).toHaveLength(2);
    });
    const copy = (await storage.list()).flatMap((e) => (e.record ? [e.record] : [])).find((r) => r.id !== "tw-copy");
    // The Light PPC the source carries is on no list of the edition, so the copy is at the level its lists open at.
    expect(copy).toMatchObject({ editionId: "master-rules-revised", rulesLevel: "unlimited", year: null });
    expect(await screen.findByText("Built under: Master Rules, Revised")).toBeTruthy();
    expect((await stored("tw-copy"))?.editionId).toBe("total-warfare");
  });

  it("says in the new editor that it is a copy and what the copy lacks, and puts focus on the page heading", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).save(tw());
    await open("tw-copy");
    await user.click(await screen.findByRole("button", { name: "Copy to another edition" }));
    const dialog = await screen.findByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), "master-rules-revised");
    await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
    await screen.findByText("Built under: Master Rules, Revised");
    const notes = screen.getByText("Copy notes").closest("details") as HTMLElement;
    expect(notes.textContent).toContain("Copied from Total Warfare / TechManual.");
    expect(notes.textContent).toContain("Light PPC");
    expect(notes.textContent).toContain("Year");
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
    });
  });

  it("tells the player the copy could not be saved, and stays on the unit", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).save(tw());
    await open("tw-copy");
    await user.click(await screen.findByRole("button", { name: "Copy to another edition" }));
    const dialog = await screen.findByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), "master-rules-revised");
    control.failSaves = true;
    await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
    expect((await screen.findByRole("alert")).textContent).toBe("We could not save that on this device.");
    expect(screen.getByText("Built under: Total Warfare / TechManual")).toBeTruthy();
    expect(await (await openFamilyStorage()).list()).toHaveLength(1);
  });

  it("copies an OmniMech chassis with its configurations from the editor", async () => {
    const user = userEvent.setup();
    const storage = await openFamilyStorage();
    await storage.saveOmni(splitRecord({ ...tw(), unitType: "omnimech", id: "omni-copy" }, [], () => "cfg-1"));
    await open("omni-copy");
    await user.click(await screen.findByRole("button", { name: "Copy to another edition" }));
    const dialog = await screen.findByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), "master-rules-revised");
    expect(within(within(dialog).getByRole("list", { name: "What Master Rules, Revised does not have" })).getByText("Light PPC")).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
    await waitFor(async () => {
      expect(await storage.list()).toHaveLength(2);
    });
    const copy = (await storage.list()).flatMap((e) => (e.chassis ? [e.chassis] : [])).find((c) => c.id !== "omni-copy");
    expect(copy).toMatchObject({ editionId: "master-rules-revised", primaryId: "cfg-1", rulesLevel: "unlimited", year: null });
    expect(copy?.configurations).toHaveLength(1);
    expect(await screen.findByText("Built under: Master Rules, Revised")).toBeTruthy();
  });

  it("says why the copy button waits, to a screen reader as well", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).save(tw());
    await open("tw-copy");
    const button = await screen.findByRole<HTMLButtonElement>("button", { name: "Copy to another edition" });
    expect(button.getAttribute("aria-describedby")).toBeNull();
    await user.clear(await field("Model"));
    await user.type(await field("Model"), "TW-9");
    expect(button.disabled).toBe(true);
    const hint = button.getAttribute("aria-describedby");
    expect(hint).not.toBeNull();
    expect(document.getElementById(hint ?? "")?.textContent).toBe("Save first: the copy is made from what is saved");
  });

  it("waits for Save while there are unsaved changes, and Escape closes the dialog and returns focus to the button", async () => {
    const user = userEvent.setup();
    await (await openFamilyStorage()).save(tw());
    await open("tw-copy");
    const button = await screen.findByRole<HTMLButtonElement>("button", { name: "Copy to another edition" });
    await user.click(button);
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(button);
    await user.clear(await field("Model"));
    await user.type(await field("Model"), "TW-9");
    expect(button.disabled).toBe(true);
  });

  it("is not offered for a Gothic unit", async () => {
    await (await openFamilyStorage()).save(bipedRecord({ id: "g-1", editionId: "gothic", year: 3015, rulesLevel: "standard", mounts: [] }));
    await open("g-1");
    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByRole("button", { name: "Copy to another edition" })).toBeNull();
  });
});

describe("The Combined Unit List naming rule on Save", () => {
  it("proposes the next number where another layout holds the name, and saves under it", async () => {
    const mine = await saved(mordelBiped());
    // Another design of the same chassis and model with one weapon fewer: another layout.
    await (await openFamilyStorage()).save({ ...mine, id: "other-1", mounts: mine.mounts.slice(0, -1) });
    const user = userEvent.setup();
    await open("imported-1");
    await user.type(await field("Tons"), "5");
    await user.click(screen.getByRole("button", { name: "Save" }));
    const panel = await screen.findByTestId("layout-advice");
    const proposed = `${mine.name.model}${/\d$/.test(mine.name.model) ? "-" : ""}2`;
    await user.click(within(panel).getByRole("button", { name: `Rename to ${proposed} and save` }));
    expect((await screen.findByText("Saved.")).closest("[role=status]")).toBeTruthy();
    expect((await stored("imported-1"))?.name.model).toBe(proposed);
  });

  it("offers the model that already has the layout, and Save as it is keeps the player's own", async () => {
    const mine = await saved(mordelBiped());
    await (await openFamilyStorage()).save({ ...mine, id: "twin-1", tons: 505, name: { ...mine.name, model: "TWIN-1" } });
    const user = userEvent.setup();
    await open("imported-1");
    await user.type(await field("Tons"), "5");
    await user.click(screen.getByRole("button", { name: "Save" }));
    const panel = await screen.findByTestId("layout-advice");
    expect(within(panel).getByRole("button", { name: `Open ${mine.name.chassis} TWIN-1` })).toBeTruthy();
    await user.click(within(panel).getByRole("button", { name: "Save as it is" }));
    expect((await screen.findByText("Saved.")).closest("[role=status]")).toBeTruthy();
    expect((await stored("imported-1"))?.name.model).toBe(mine.name.model);
  });
});
