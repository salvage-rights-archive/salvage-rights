import "fake-indexeddb/auto";
import { cleanup, configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AERO_EDITIONS } from "../../data/aero";
import { AERO_FIGHTER_EDITIONS } from "../../data/aero-fighter-editions";
import { newAeroRecord } from "../../rules/aero";
import type { AeroRecord } from "../../rules/aero";
import AeroEditorPage from "./AeroEditorPage";
import AeroHomePage from "./AeroHomePage";
import AeroSheetPage from "./AeroSheetPage";
import { AERO_EDITOR, AERO_FIGHTER, AERO_HOME, AERO_SHEET } from "./routes";
import { openAeroStorage } from "./storage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const fighter = (id: string, editionId: string, extra: Partial<AeroRecord> = {}): AeroRecord => ({
  ...newAeroRecord({ id, chassis: "Sabre", model: "SB-27", unitType: "aerospace-fighter", tons: 25, safeThrust: 7, year: 3050 }, editionId),
  ...extra,
});
const save = async (record: AeroRecord) => void (await (await openAeroStorage()).save(record));

function openEditor(id: string) {
  const router = createMemoryRouter(
    [
      { path: AERO_EDITOR, element: <AeroEditorPage /> },
      { path: AERO_HOME, element: <h1>AeroTech home</h1> },
    ],
    { initialEntries: [`${AERO_EDITOR}?id=${id}`] },
  );
  render(<RouterProvider router={router} />);
  return router;
}
const optionsOf = (label: string) => within(screen.getByLabelText(label)).getAllByRole("option").map((o) => o.textContent);

describe("AeroTech pages", () => {
  it("the home lists the five editions oldest first with the current rules as the default", async () => {
    const router = createMemoryRouter([{ path: AERO_HOME, element: <AeroHomePage /> }], { initialEntries: [AERO_HOME] });
    render(<RouterProvider router={router} />);
    const cards = await screen.findAllByRole("heading", { level: 3 });
    expect(cards.map((h) => h.textContent)).toEqual([...AERO_EDITIONS.map((e) => e.name), ...AERO_FIGHTER_EDITIONS.map((e) => e.name)]);
    expect(screen.getAllByText("Default edition")).toHaveLength(1);
    expect(cards[AERO_EDITIONS.length - 1]?.parentElement?.textContent).toContain("Default edition");
    // The Rules of Warfare's fighter has its own card in the same section, and its own builder page.
    const fighter = cards.at(-1)?.parentElement;
    expect(fighter?.textContent).toContain("Fighter (simplified)");
    expect(fighter?.textContent).toContain("Light 25 / Medium 50 / Heavy 75 armor");
    expect(within(fighter as HTMLElement).getByRole("link", { name: "Build a simplified fighter" }).getAttribute("href")).toBe(AERO_FIGHTER);
    expect((screen.getByLabelText("Edition") as HTMLSelectElement).value).toBe("tw-tm-so");
    // The file input waits for storage.
    await waitFor(() => { expect((screen.getByLabelText("Import a file") as HTMLInputElement).disabled).toBe(false); });
  });

  it("changing the edition in the new-unit form resets only what the edition lacks", async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={createMemoryRouter([{ path: AERO_HOME, element: <AeroHomePage /> }], { initialEntries: [AERO_HOME] })} />);
    await user.type(await screen.findByLabelText("Name"), "Wasp");
    await user.selectOptions(screen.getByLabelText("Type"), "conventional-fighter");
    const tons = screen.getByLabelText("Tons");
    await user.clear(tons);
    await user.type(tons, "30");
    await user.selectOptions(screen.getByLabelText("Edition"), "aerotech-1986");
    // AeroTech (1986) builds no conventional fighter: the type moves to its own, the name and the tons (still in its range) stay.
    expect(optionsOf("Type")).toEqual(["Aerospace fighter"]);
    expect((screen.getByLabelText("Type") as HTMLSelectElement).value).toBe("aerospace-fighter");
    expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("Wasp");
    expect((screen.getByLabelText("Tons") as HTMLInputElement).value).toBe("30");
    // BattleSpace builds its fighter (from the figures the Sourcebook prints, pp. 36-41 and 78-79) and its large craft (a DropShip, JumpShip, WarShip or station).
    await user.selectOptions(screen.getByLabelText("Edition"), "battlespace");
    expect(optionsOf("Type")).toEqual(["Aerospace fighter", "Small craft", "DropShip", "JumpShip", "WarShip", "Space station"]);
  });

  it("the new-unit form reads rules level, year, era (when two), tech base in that order, takes the era from the year and the tech base, and needs the year until the level is Introductory", async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={createMemoryRouter([{ path: AERO_HOME, element: <AeroHomePage /> }], { initialEntries: [AERO_HOME] })} />);
    await user.type(await screen.findByLabelText("Name"), "Wasp");
    const order = ["Rules level", "Year", "Era", "Tech base"].map((name) => screen.getByLabelText(name));
    expect(order.every((field, i) => i === 0 || (order[i - 1]?.compareDocumentPosition(field) ?? 0) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    const start = screen.getByRole("button", { name: "Start building" }) as HTMLButtonElement;
    await waitFor(() => { expect(start.disabled).toBe(true); });
    await user.type(screen.getByLabelText("Year"), "3000");
    expect((screen.getByLabelText("Era") as HTMLSelectElement).value).toBe("late-succession-war-lostech"); // 3000 is in two eras: the Inner Sphere tech base takes the main one
    await user.selectOptions(screen.getByLabelText("Era"), "late-succession-war-renaissance");
    expect(optionsOf("Tech base")).toEqual(["Inner Sphere"]); // the era picked decides the base
    await user.selectOptions(screen.getByLabelText("Era"), "clan-golden-years");
    expect(optionsOf("Tech base")).toEqual(["Inner Sphere", "Clan"]);
    await waitFor(() => { expect(start.disabled).toBe(false); });
    await user.selectOptions(screen.getByLabelText("Era"), "age-of-war");
    expect((screen.getByLabelText("Year") as HTMLInputElement).value).toBe("2288"); // a year outside the era becomes the middle of its range
  });

  it("the editor offers only what the unit's edition builds", async () => {
    const user = userEvent.setup();
    await save(fighter("old", "aerotech-1986", { techBase: "inner-sphere" }));
    openEditor("old");
    // The editor loads the saved unit from storage: under a full check run that took longer than the 1 s default (2026-12-09).
    await screen.findByRole("heading", { level: 1, name: "Sabre SB-27" }, { timeout: 5000 });
    expect(optionsOf("Type")).toEqual(["Aerospace fighter"]);
    expect(optionsOf("Engine type")).toEqual(["Standard Fusion"]);
    expect(optionsOf("Heat sink type")).toEqual(["Single"]);
    expect(optionsOf("Tech base")).toEqual(["Inner Sphere"]);
    expect(screen.queryByLabelText("Rules level")).toBeNull();
    // Its weapon list is its own table: a medium laser, no extended-range one.
    await user.click(screen.getByRole("button", { name: "Add equipment to Nose" }));
    const picker = within(screen.getByRole("dialog"));
    await user.type(picker.getByLabelText("Search by name"), "medium laser");
    expect(picker.getByRole("button", { name: /^Medium Laser/ })).toBeTruthy();
    expect(picker.queryByRole("button", { name: /^ER Medium Laser/ })).toBeNull();
    await user.keyboard("{Escape}");
    cleanup();
    await save(fighter("new", "tw-tm-so", { rulesLevel: "standard" }));
    openEditor("new");
    await screen.findByRole("heading", { level: 1, name: "Sabre SB-27" });
    expect(optionsOf("Type")).toContain("Conventional fighter");
    expect(optionsOf("Engine type")).toContain("XL Fusion");
    expect(screen.getByLabelText("Rules level")).toBeTruthy();
  });

  it("asks before leaving with unsaved changes, and saving ends the question", async () => {
    const user = userEvent.setup();
    await save(fighter("a", "tw-tm-so"));
    const router = openEditor("a");
    await user.type(await screen.findByLabelText("Model"), "X");
    void router.navigate(AERO_HOME);
    const dialog = await screen.findByRole("alertdialog");
    expect(within(dialog).getByText("You have unsaved changes.")).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "Stay" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect((await (await openAeroStorage()).get("a"))?.record?.name.model).toBe("SB-27X");
    await router.navigate(AERO_HOME);
    expect(await screen.findByRole("heading", { name: "AeroTech home" }, { timeout: 10_000 })).toBeTruthy();
  });

  it("the check panel shows findings with their page, and Check under another edition lists that edition's", async () => {
    const user = userEvent.setup();
    await save(fighter("a", "aerotech-1986", { armor: { type: "standard", tons: 0, points: { NO: 20 } } }));
    openEditor("a");
    const panel = within((await screen.findByRole("heading", { name: "Rules check" })).closest("section") as HTMLElement);
    expect(panel.getByText(/20 armor points are set but the armor gives 10/)).toBeTruthy();
    expect(panel.getByText(/AeroTech.*p\. \d+/)).toBeTruthy();
    await user.selectOptions(panel.getByLabelText("Check under"), "aerotech2");
    const under = within(panel.getByRole("region", { name: "Check under AeroTech 2" }));
    expect(under.getByText(/20 armor points are set but the armor gives 0/)).toBeTruthy();
    // The unit itself is unchanged.
    expect((screen.getByRole("button", { name: "Save" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("every unit reads NOT OFFICIAL until the player states a book; a change to the design takes it away, and Undo gets it back", async () => {
    const user = userEvent.setup();
    await save(fighter("a", "tw-tm-so"));
    openEditor("a");
    const panel = within((await screen.findByRole("heading", { name: "Official or not" })).closest("section") as HTMLElement);
    expect(panel.getByText("NOT OFFICIAL")).toBeTruthy();
    expect((panel.getByRole("button", { name: "Mark OFFICIAL" }) as HTMLButtonElement).disabled).toBe(true);
    await user.type(panel.getByLabelText("Book"), "TechManual");
    await user.type(panel.getByLabelText("Page (optional)"), "12");
    await user.click(panel.getByRole("button", { name: "Mark OFFICIAL" }));
    expect(panel.getByText("OFFICIAL")).toBeTruthy();
    expect(panel.getByText("TechManual, p. 12")).toBeTruthy();
    // A change to the design (not the name) turns it NOT OFFICIAL and says which book it came from.
    await user.type(screen.getByLabelText("Fuel tons"), "1");
    expect(panel.getByText("NOT OFFICIAL")).toBeTruthy();
    expect(panel.getByText(/changed from the published design in TechManual/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(panel.getByText("OFFICIAL")).toBeTruthy();
    await user.click(panel.getByRole("button", { name: "Mark NOT OFFICIAL" }));
    expect(panel.getByText("NOT OFFICIAL")).toBeTruthy();
    expect(panel.queryByText(/changed from/)).toBeNull();
  });

  it("the sheet page prints a fighter and a DropShip, says plainly when a unit has no sheet, and links the editor to it", async () => {
    await save(fighter("a", "tw-tm-so"));
    await save({ ...newAeroRecord({ id: "d", chassis: "Leopard", model: "", unitType: "dropship", tons: 1900 }, "tw-tm-so") });
    await save({ ...newAeroRecord({ id: "x", chassis: "Odd", model: "", unitType: "dropship", tons: 1900 }, "aerotech-1986") });
    const router = createMemoryRouter(
      [
        { path: AERO_SHEET, element: <AeroSheetPage /> },
        { path: AERO_EDITOR, element: <AeroEditorPage /> },
        { path: AERO_HOME, element: <h1>AeroTech home</h1> },
      ],
      { initialEntries: [`${AERO_SHEET}?id=a`] },
    );
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: "Sabre SB-27 record sheet" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Sabre SB-27 aerospace fighter record sheet" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Print" })).toBeTruthy();
    await router.navigate(`${AERO_SHEET}?id=d`);
    expect(await screen.findByRole("img", { name: "Leopard aerodyne civilian dropship record sheet" })).toBeTruthy();
    await router.navigate(`${AERO_SHEET}?id=x`);
    expect(await screen.findByText(/We have no record sheet for this unit type/)).toBeTruthy();
    expect(screen.queryByRole("img")).toBeNull();
    // From the editor, a fighter and a DropShip link to their sheets and a unit with none does not.
    await router.navigate(`${AERO_EDITOR}?id=a`);
    expect(await screen.findByRole("link", { name: "Record sheet" })).toBeTruthy();
    await router.navigate(`${AERO_EDITOR}?id=d`);
    await screen.findByRole("heading", { level: 1, name: "Leopard" });
    expect(screen.getByRole("link", { name: "Record sheet" })).toBeTruthy();
    await router.navigate(`${AERO_EDITOR}?id=x`);
    await screen.findByRole("heading", { level: 1, name: "Odd" });
    expect(screen.queryByRole("link", { name: "Record sheet" })).toBeNull();
  });

  it("a WarShip's editor offers the station-keeping drive and the ship systems only where the edition builds them, and the check speaks for the edition", async () => {
    const user = userEvent.setup();
    await save({ ...newAeroRecord({ id: "w", chassis: "Mjolnir", model: "", unitType: "warship", tons: 500000, year: 3070 }, "tw-tm-so") });
    await save({ ...newAeroRecord({ id: "w2", chassis: "Old Mjolnir", model: "", unitType: "warship", tons: 500000, year: 3070 }, "aerotech2") });
    openEditor("w");
    await screen.findByRole("heading", { level: 1, name: "Mjolnir" });
    expect(optionsOf("Drive")).toEqual(["Maneuvering drive", "Station-keeping drive"]);
    expect(screen.getByLabelText("Docking hardpoint")).toBeTruthy();
    await user.selectOptions(screen.getByLabelText("Drive"), "station-keeping");
    // The drive gives no Safe Thrust to choose, and the check says what the book leaves out.
    expect(screen.queryByLabelText("Safe Thrust")).toBeNull();
    expect(screen.getByText("Max Thrust 1")).toBeTruthy();
    expect(await screen.findByText(/gives this drive no Max Thrust/)).toBeTruthy();
    cleanup();
    openEditor("w2");
    await screen.findByRole("heading", { level: 1, name: "Old Mjolnir" });
    expect(screen.queryByLabelText("Drive")).toBeNull();
    expect(screen.getByLabelText("Built to tow other vessels")).toBeTruthy();
  });
});
