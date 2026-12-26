import "fake-indexeddb/auto";
import { cleanup, configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { newAsForce } from "../../rules/as-force";
import { newAsUnit } from "../../rules/as-unit";
import { bipedRecord } from "../../rules/fixtures";
import { openAsStorage } from "../as/storage";
import { openFamilyStorage } from "../storage";
import RpgBookPage from "./RpgBookPage";
import RpgHomePage from "./RpgHomePage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const renderPage = (book = "mw1") =>
  render(
    <MemoryRouter initialEntries={[`/battletech/mechwarrior-rpg/${book}`]}>
      <Routes>
        <Route path="/battletech/mechwarrior-rpg/home" element={<RpgHomePage />} />
        <Route path="/battletech/mechwarrior-rpg/:id" element={<RpgBookPage />} />
      </Routes>
    </MemoryRouter>,
  );
const figure = (name: string) => screen.getByText(name, { selector: "dt" }).closest("div") as HTMLElement;

describe("Character to pilot", () => {
  it("shows the book's name, publisher, year and printing, and works its figures with the page of each", () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 1, name: "MechWarrior, First Edition" })).toBeTruthy();
    const about = screen.getByRole("region", { name: "About this book" });
    expect(about.textContent).toContain("FASA");
    expect(about.textContent).toContain("1986");
    expect(about.textContent).toContain("FASA 1607");
    expect(screen.queryByLabelText("Which book is the character from?")).toBeNull();
    // MechWarrior 1st Edition, DEX 6 and LRN 6 with level 1: 9 - 1 = 8 for both, and the Alpha Strike rule gives (8 + 8) / 2 = 8.
    expect(within(figure("Gunnery")).getByText("8", { selector: "strong" })).toBeTruthy();
    expect(figure("Gunnery").textContent).toContain("MechWarrior, First Edition (FASA 1607, 1986), pp. 10, 11, 12, 90");
    expect(figure("Alpha Strike Skill").textContent).toContain("Alpha Strike: Commander's Edition (2024 printing), p. 29");
  });

  it("gives each of the other books its own page and figures", () => {
    renderPage("atow");
    expect(screen.getByRole("heading", { level: 1, name: "A Time of War" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "About this book" }).textContent).toContain("Catalyst Game Labs");
    expect(screen.getByRole("region", { name: "About this book" }).textContent).toContain("2022 corrected third printing");
    expect(within(figure("Gunnery")).getByText("4", { selector: "strong" })).toBeTruthy();
    expect(figure("Gunnery").textContent).toContain("A Time of War");
    cleanup();
    renderPage("destiny");
    expect(screen.getByRole("heading", { level: 1, name: "MechWarrior: Destiny" })).toBeTruthy();
    expect(figure("Alpha Strike Skill").textContent).toContain("p. 175");
  });

  it("opens six cards from the RPG home, one page for each book, and says so for a book that is not one", async () => {
    const user = userEvent.setup();
    renderPage("home");
    const cards = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(cards.map((card) => within(card).getByRole("heading", { level: 3 }).textContent)).toEqual([
      "MechWarrior, First Edition",
      "MechWarrior, Second Edition",
      "MechWarrior, Third Edition",
      "Classic BattleTech RPG",
      "A Time of War",
      "MechWarrior: Destiny",
    ]);
    expect(within(cards[3] as HTMLElement).getByRole("link", { name: "Open Classic BattleTech RPG" }).getAttribute("href")).toBe("/battletech/mechwarrior-rpg/classic-rpg");
    await user.click(within(cards[2] as HTMLElement).getByRole("link", { name: "Open MechWarrior, Third Edition" }));
    expect(screen.getByRole("heading", { level: 1, name: "MechWarrior, Third Edition" })).toBeTruthy();
    cleanup();
    renderPage("nonsense");
    expect(screen.getByRole("alert").textContent).toContain("not one of the MechWarrior RPG books");
  });

  it("shows a Gunnery for each weapon type in the Third Edition, marks the one on the sheet and says where the book's example differs", async () => {
    const user = userEvent.setup();
    renderPage("mw3");
    await user.selectOptions(screen.getByLabelText("Gunnery/Laser/Humanoid skill bonus"), "6");
    await user.selectOptions(screen.getByLabelText("Gunnery/Ballistic/Humanoid skill bonus"), "3");
    const list = screen.getByRole("list", { name: "Gunnery for each weapon type" });
    expect(within(list).getByText(/^Laser: Gunnery 2 \(this one goes on the unit's sheet\)/)).toBeTruthy();
    expect(within(list).getByText(/^Ballistic: Gunnery 3\. /)).toBeTruthy();
    expect(screen.getByText(/prints 4 for a \+3 ballistic skill/)).toBeTruthy();
  });

  it("names a box that is empty or out of range, with its message tied to it, and works no figures until it is mended", async () => {
    const user = userEvent.setup();
    renderPage();
    const dex = screen.getByLabelText("DEX (Dexterity)");
    await user.clear(dex);
    expect(dex.getAttribute("aria-invalid")).toBe("true");
    const message = document.getElementById((dex.getAttribute("aria-describedby") ?? "").split(" ").at(-1) ?? "");
    expect(message?.textContent).toBe("DEX (Dexterity) is a whole number from 2 to 12.");
    expect(screen.queryByText("Gunnery", { selector: "dt" })).toBeNull();
    await user.type(dex, "13");
    expect(dex.getAttribute("aria-invalid")).toBe("true");
    await user.clear(dex);
    await user.type(dex, "7");
    expect(dex.getAttribute("aria-invalid")).toBeNull();
    expect(within(figure("Gunnery")).getByText("7", { selector: "strong" })).toBeTruthy();
  });

  it("puts the figures on a saved 'Mech as its pilot, held to the edge of its edition's table, and says so", async () => {
    const user = userEvent.setup();
    const storage = await openFamilyStorage();
    await storage.save(bipedRecord({ id: "old", editionId: "master-rules-revised" }));
    await storage.save(bipedRecord({ id: "new", editionId: "total-warfare", name: { chassis: "Test Walker", model: "TW-2" } }));
    renderPage();
    // DEX 6 with no level is 9; Piloting with level 1 is 8.
    await user.clear(screen.getByLabelText("Gunnery/Mech skill level"));
    await user.type(screen.getByLabelText("Gunnery/Mech skill level"), "0");
    const choose = await screen.findByLabelText<HTMLSelectElement>("Which 'Mech");
    // The saved 'Mechs fill the list after it first shows.
    await waitFor(() => expect([...choose.options].map((option) => option.value)).toContain("old"));
    await user.selectOptions(choose, "old");
    const preview = screen.getByTestId("rpg-preview");
    expect(preview.textContent).toContain("Gunnery 7, Piloting 7");
    expect(preview.textContent).toContain("it is held to 7");
    await user.type(screen.getByLabelText("Pilot's name (optional)"), "Ann Lee");
    await user.selectOptions(choose, "new");
    expect(screen.getByTestId("rpg-preview").textContent).toContain("Gunnery 8, Piloting 8");
    await user.click(screen.getByRole("button", { name: "Use as pilot" }));
    await waitFor(() => { expect(screen.getByTestId("rpg-status").textContent).toContain("now has Gunnery 8 and Piloting 8 (Ann Lee) as its pilot"); });
    const saved = (await storage.get("new"))?.record;
    expect(saved?.pilot).toEqual({ name: "Ann Lee", gunnery: 8, piloting: 8, from: "from MechWarrior 1st Edition" });
    expect((await storage.get("old"))?.record?.pilot).toBeUndefined();
    // The next time it says what the new pilot replaces.
    expect(screen.getByTestId("rpg-preview").textContent).toContain("This replaces its saved pilot (Ann Lee, Gunnery 8, Piloting 8)");
  });

  it("puts the Alpha Strike Skill on a force member and on a unit saved on its own, and tells a player who has none saved where to add one", async () => {
    const user = userEvent.setup();
    const storage = await openAsStorage();
    const unit = newAsUnit("u1");
    unit.name = { chassis: "Test Walker", model: "TW-1" };
    await storage.save(unit);
    const force = { ...newAsForce("f1", "Red lance"), members: [{ unitId: "u1", skill: 4 }] };
    await storage.saveForce(force);
    renderPage("atow");
    await user.click(screen.getByRole("radio", { name: "A saved Alpha Strike unit" }));
    // A Time of War, Gunnery level 4 and Piloting 3 is Gunnery 4 and Piloting 5: the average, rounded down, is 4; use level 6 and 6 for a 2.
    for (const label of ["Gunnery/'Mech skill level", "Piloting/'Mech skill level"]) {
      await user.clear(screen.getByLabelText(label));
      await user.type(screen.getByLabelText(label), "6");
    }
    const choose = await screen.findByLabelText<HTMLSelectElement>("Which unit");
    // The saved force fills the list after the select first shows.
    await waitFor(() => expect([...choose.options].map((option) => option.value)).toContain("member:f1:0"));
    expect(within(choose).getByRole("group", { name: "Force Red lance" })).toBeTruthy();
    await user.selectOptions(choose, "member:f1:0");
    await user.type(screen.getByLabelText("Pilot's name (optional)"), "Kai");
    await user.click(screen.getByRole("button", { name: "Use as pilot" }));
    await waitFor(() => { expect(screen.getByTestId("rpg-status").textContent).toContain("Skill 2 and the pilot name Kai"); });
    expect((await storage.getForce("f1"))?.force?.members[0]).toEqual({ unitId: "u1", skill: 2, pilot: "Kai" });
    await user.selectOptions(choose, "unit:u1");
    await user.click(screen.getByRole("button", { name: "Use as pilot" }));
    await waitFor(() => { expect(screen.getByTestId("rpg-status").textContent).toContain("now has Skill 2."); });
    expect((await storage.get("u1"))?.unit?.skill).toBe(2);
  });

  it("says where to add a 'Mech when none is saved", async () => {
    renderPage();
    const hint = await screen.findByTestId("rpg-none");
    expect(within(hint).getByRole("link", { name: "Add one on the Classic BattleTech page" }).getAttribute("href")).toBe("/battletech/classic/home");
  });
});
