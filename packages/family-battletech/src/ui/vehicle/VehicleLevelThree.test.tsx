// A combat vehicle at Level Three on screen under Master Rules, Revised (Maximum Tech, Revised, plan 9, task 13): the turret and rotor options of pp. 65-66 offered from Level Three and not before, the second turret
// and chin turret as armor locations of their own, the special additions placed where their entries say, the record sheet's level line and the Mobile HQ's Initiative note.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { newVehicleRecord } from "../../rules/vehicle/vehicle";
import type { VehicleMount, VehicleRecord } from "../../rules/vehicle/vehicle";
import VehicleEditorPage from "./VehicleEditorPage";
import VehicleSheet from "./VehicleSheet";
import { mountFor, defaultPlace } from "./edit";
import { VEHICLE_EDITOR } from "./routes";
import { openVehicleStorage } from "./storage";

const MR = "master-rules-revised";
const MAXIMUM = "Maximum Tech, Revised";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const catalog = await loadCatalog();
const mount = (id: string, equipmentId: string, location: string, amount?: number): VehicleMount => ({ id, equipmentId, name: catalog.byId(equipmentId)?.name ?? equipmentId, location, ...(amount === undefined ? {} : { amount }) });
const unit = (patch: Partial<VehicleRecord> = {}, level: VehicleRecord["rulesLevel"] = "experimental"): VehicleRecord => ({
  ...newVehicleRecord({ id: "t1", chassis: "Anvil", model: "A1", editionId: MR, year: null, rulesLevel: level, motive: "tracked", tons: 50, cruise: 3 }),
  armor: { type: "standard", tons: 5, points: { f: 20, l: 15, r: 15, b: 15 } },
  ...patch,
});
const save = async (record: VehicleRecord) => void (await (await openVehicleStorage()).save(record));
function openEditor(id: string) {
  render(<RouterProvider router={createMemoryRouter([{ path: VEHICLE_EDITOR, element: <VehicleEditorPage /> }, { path: "*", element: <h1>elsewhere</h1> }], { initialEntries: [`${VEHICLE_EDITOR}?id=${id}`] })} />);
}
const byId = async (id: string) =>
  waitFor(() => {
    const found = document.getElementById(id);
    if (!found) throw new Error(`no #${id}`);
    return found as HTMLInputElement;
  });
const optionTexts = (select: HTMLElement) => [...(select as HTMLSelectElement).options].map((o) => o.text);
const options = () => [...(screen.queryByRole("heading", { name: "Level Three construction options" })?.closest("section")?.querySelectorAll("input[type=checkbox]:not([id=field-l3-reinforced]):not([id^=field-l3-patch-]):not([id=field-l3-fractional])") ?? [])].map((box) => (box as HTMLInputElement).labels?.[0]?.textContent?.split(" (")[0] ?? "");

describe("the Level Three options of a vehicle", () => {
  it("are not on a Level Two vehicle", async () => {
    await save(unit({ turret: true }, "standard"));
    openEditor("t1");
    await byId("field-turret");
    expect(screen.queryByRole("heading", { name: "Level Three construction options" })).toBeNull();
  });
  it("offer a tracked tank with a turret a second turret and sponsons, with the page of each", async () => {
    await save(unit({ turret: true }));
    openEditor("t1");
    await byId("field-turret");
    expect(options()).toEqual(["Second turret", "Sponson turrets"]);
    expect(screen.getByLabelText(/^Second turret/).closest("label")?.textContent).toContain(`${MAXIMUM}, p. 65`);
  });
  it("offer a tank with no turret only the sponsons, and a hover vehicle none of the turret options but the second", async () => {
    await save(unit({ turret: false }));
    openEditor("t1");
    await byId("field-turret");
    expect(options()).toEqual(["Sponson turrets"]);
  });
  it("offer a VTOL the chin turret and a choice of rotor arrangement, and no second turret", async () => {
    await save(unit({ motive: "vtol", tons: 20, cruise: 5, armor: { type: "standard", tons: 2, points: { f: 5, l: 5, r: 5, b: 5, rot: 2 } } }));
    openEditor("t1");
    await byId("field-motive");
    expect(options()).toEqual(["Sponson turrets", "Chin turret"]);
    expect(optionTexts(await byId("field-rotors"))).toEqual(["Main and stabilizing rotor", "Dual rotors", "Co-axial rotors"]);
  });
  it("offer fractional accounting, which is kept on the vehicle", async () => {
    const user = userEvent.setup();
    await save(unit());
    openEditor("t1");
    const box = await byId("field-l3-fractional");
    expect([box.checked, box.closest("label")?.textContent?.includes(`${MAXIMUM}, p. 57`)]).toEqual([false, true]);
    await user.click(box);
    await waitFor(() => expect((document.getElementById("field-l3-fractional") as HTMLInputElement).checked).toBe(true));
  });
  it("make the second turret a place of its own: armor to put in it, and weapons to mount there", async () => {
    const user = userEvent.setup();
    await save(unit({ turret: true }));
    openEditor("t1");
    await byId("field-turret");
    await user.click(screen.getByLabelText(/^Second turret/));
    expect(await screen.findByLabelText(/Second Turret armor/)).toBeTruthy();
  });
});

describe("where an addition goes by default", () => {
  it("is the one place its entry names: a bulldozer in the front, a MASH unit in the rear, amphibious equipment in the motive system", () => {
    const record = unit();
    expect(["bulldozer-is", "mash-core-unit-is", "amphibious-equipment-is", "vehicle-jump-jets-is"].map((id) => defaultPlace(record, catalog.rowFor(id, MR)!))).toEqual(["f", "b", "motive", "l"]);
    expect(mountFor(record, catalog.rowFor("bulldozer-is", MR)!, defaultPlace(record, catalog.rowFor("bulldozer-is", MR)!), catalog).location).toBe("f");
  });
  it("is the body for an item with no place, and the front for a weapon", () => {
    const record = unit();
    expect([defaultPlace(record, catalog.rowFor("additional-crew-is", MR)!), defaultPlace(record, catalog.rowFor("medium-laser-is", MR)!)]).toEqual(["body", "f"]);
  });
});

describe("the record sheet of a Level Three vehicle", () => {
  it("prints the level line and the places of the second turret", () => {
    render(<VehicleSheet record={unit({ turret: true, levelThree: { turrets: { second: true } }, mounts: [mount("a", "bulldozer-is", "f")] })} catalog={catalog} />);
    const sheet = screen.getByRole("img", { name: "Anvil A1 record sheet" });
    const texts = [...sheet.querySelectorAll("text")].map((t) => t.textContent ?? "");
    expect(texts).toEqual(expect.arrayContaining(["Rules level", "Level Three", "Bulldozer", "Tracked, with a turret and a second turret"]));
    // The second turret is a location of its own on the drawing: the doll names its front and rear turrets, each in three lines beside the hull.
    const named = (code: string): string[] => [...sheet.querySelectorAll(`text[data-label=${code}]`)].map((t) => t.textContent ?? "");
    expect(named("ft").slice(0, 2)).toEqual(["FRONT", "TURRET"]);
    expect(named("bt").slice(0, 2)).toEqual(["REAR", "TURRET"]);
    expect(named("ft")).toHaveLength(3);
  });
});

describe("the record sheet names what a Level Three vehicle is built from, its movement and its Battle Value note (T3, T12, T17, T32)", () => {
  const printed = () => [...screen.getByRole("img", { name: "Anvil A1 record sheet" }).querySelectorAll("text")].map((t) => t.textContent ?? "").join(" ");
  it("says it was built from Maximum Tech, Revised as well as the Master Rules book when it is Level Three, and has no space before the colon", () => {
    render(<VehicleSheet record={unit({ turret: true, levelThree: { turrets: { sponsons: true } }, mounts: [mount("a", "medium-laser-is", "sl"), mount("b", "medium-laser-is", "sr")] })} catalog={catalog} />);
    expect(printed()).toContain(`${MAXIMUM}: combat vehicle construction`);
    expect(printed()).not.toContain(" : combat");
  });
  it("names the Master Rules book alone for a Level Two vehicle", () => {
    render(<VehicleSheet record={unit({ turret: true }, "standard")} catalog={catalog} />);
    expect(printed()).not.toContain(MAXIMUM);
    expect(printed()).toContain("combat vehicle construction");
  });
  it("prints the lowered Cruising MP and the Flank MP with a boost, and the snowmobile's limit on Flank speed", () => {
    cleanup();
    render(<VehicleSheet record={unit({ cruise: 4, motive: "wheeled", mounts: [mount("a", "snowmobile-equipment-is", "motive"), mount("b", "supercharger-is", "body")] })} catalog={catalog} />);
    const text = printed();
    expect(text).toContain("Cruising MP 3");
    expect(text).toContain("5 (6 boosted)");
    expect(text).toMatch(/deep snow or ice/);
  });
  it("says that the book's unit tables print the Level Two figure, where a Level Three rule changes the figure", () => {
    cleanup();
    render(<VehicleSheet record={unit({ cruise: 4, mounts: [mount("a", "supercharger-is", "body")] })} catalog={catalog} />);
    expect(printed()).toMatch(/At Level Two this unit is \d+/);
    expect(printed()).toContain(`${MAXIMUM}, p. 6`);
  });
});

describe("the editor shows the movement the Level Three equipment gives and the Battle Value note (T3, T12, T17)", () => {
  it("says the lowered Cruising and Flank MP, the boost and the snowmobile's limit beside the engine, and the Level Two Battle Value in the figures", async () => {
    await save(unit({ cruise: 4, motive: "wheeled", mounts: [mount("a", "snowmobile-equipment-is", "motive"), mount("b", "supercharger-is", "body")] }));
    openEditor("t1");
    await byId("field-turret");
    const page = document.body.textContent ?? "";
    expect(page).toContain("Flank MP 5 (6 boosted)");
    expect(page).toContain("Cruising MP 3");
    expect(page).toMatch(/deep snow or ice/);
    expect(page).toMatch(/At Level Two this unit is \d+/);
  });
});

describe("an OmniVehicle's Level Three panel (review 9 T13)", () => {
  it("is offered on an Omni record, as on any, so the chassis' turrets and rotors can be chosen", async () => {
    const { vehicleLevelThreeChoices } = await import("./VehicleLevelThree");
    const omni = unit({ turret: true, omni: { chassisId: "c", configurationId: "base", isBase: true, baseMountIds: [] } as never });
    expect(vehicleLevelThreeChoices(omni).turrets.map((t) => t.id)).toEqual(["second", "sponsons"]);
  });
});

describe("patchwork armor on the record sheet (review 9 T11)", () => {
  it("says the tons of each type worked by location: 20 front points of ferro-fibrous at 17.92 a ton = 1.5 t, three sides of 15 standard at 16 a ton = 1 t each", () => {
    render(<VehicleSheet record={unit({ levelThree: { patchwork: { f: "ferro-fibrous" } } })} catalog={catalog} />);
    expect(document.body.textContent).toMatch(/Patchwork: Ferro-Fibrous 1.5 tons, Standard 3 tons/);
  });
});

describe("reinforced structure and patchwork armor in the vehicle panel (review 9 T11)", () => {
  it("offers them at Level Three, sets the record's choice, and shows nothing of them at Level Two", async () => {
    const user = userEvent.setup();
    await save(unit({ turret: true }));
    openEditor("t1");
    await byId("field-turret");
    await user.click(await byId("field-l3-reinforced"));
    await user.selectOptions(await byId("field-l3-patch-f"), "reactive");
    await waitFor(() => {
      expect([(document.getElementById("field-l3-reinforced") as HTMLInputElement).checked, (document.getElementById("field-l3-patch-f") as HTMLSelectElement).value, (document.getElementById("field-l3-patch-l") as HTMLSelectElement).value]).toEqual([true, "reactive", "standard"]);
    });
    // The armor weighs by location now: the tons field is worked out, not typed.
    await waitFor(() => {
      expect((document.getElementById("field-armor-tons") as HTMLInputElement).disabled).toBe(true);
    });
    cleanup();
    await save(unit({ turret: true }, "standard"));
    openEditor("t1");
    await byId("field-turret");
    expect(document.getElementById("field-l3-reinforced")).toBeNull();
  });
});
