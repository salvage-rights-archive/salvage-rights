// The Second Edition through the same pages: the book page offers characters, an archetype is taken on its step, the priorities and
// budgets show, the record sheet prints, and a saved character fills the converter and goes onto a 'Mech as its pilot.
import "fake-indexeddb/auto";
import { cleanup, configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { newCharacter } from "../../rpg/engine/character";
import { ARCHETYPE_ROWS } from "../../rpg/mw2/archetypes";
import { archetypeTemplate } from "../../rpg/mw2/data";
import { bipedRecord } from "../../rules/fixtures";
import { openFamilyStorage } from "../storage";
import CharacterBuilderPage from "./CharacterBuilderPage";
import CharacterSheetPage from "./CharacterSheetPage";
import RpgBookPage from "./RpgBookPage";
import { openCharacterStorage } from "./storage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  localStorage.clear();
});
afterEach(cleanup);

const open = (path: string) => {
  const router = createMemoryRouter(
    [
      { path: "/battletech/mechwarrior-rpg/:book", element: <RpgBookPage /> },
      { path: "/battletech/mechwarrior-rpg/:book/character", element: <CharacterBuilderPage /> },
      { path: "/battletech/mechwarrior-rpg/:book/character-sheet", element: <CharacterSheetPage /> },
    ],
    { initialEntries: [`/battletech/mechwarrior-rpg/${path}`] },
  );
  render(<RouterProvider router={router} />);
};

const bounty = ARCHETYPE_ROWS.find((r) => r.id === "bounty-hunter");
const saveBounty = async () => {
  if (!bounty) throw new Error("no archetype");
  const character = { ...newCharacter("mw2", "construction", "bob"), build: archetypeTemplate(bounty) };
  character.identity.name = "Bob Roe";
  await (await openCharacterStorage()).save(character);
};

describe("the Second Edition's pages", () => {
  it("the book page offers characters and prints the rulings the book needed", async () => {
    open("mw2");
    expect(await screen.findByRole("heading", { level: 2, name: "Where the book needed a ruling" })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /New character/ }).length).toBeGreaterThan(0);
  });

  it("an archetype is taken on its step and the priorities and budgets follow it", async () => {
    const user = userEvent.setup();
    await saveBounty();
    open("mw2/character?id=bob");
    await screen.findByRole("heading", { level: 1, name: "Bob Roe" });
    const steps = within(screen.getByRole("navigation", { name: "Steps" }));
    await user.click(steps.getByRole("button", { name: "Priorities" }));
    expect(screen.getAllByRole("combobox").length).toBeGreaterThanOrEqual(5);
    await user.click(steps.getByRole("button", { name: "Attributes" }));
    expect(screen.getByRole("group", { name: "Points" }).textContent).toMatch(/spent/);
  });

  it("the record sheet prints and the character goes onto a 'Mech as its pilot", async () => {
    const user = userEvent.setup();
    const storage = await openFamilyStorage();
    await storage.save(bipedRecord({ id: "walker", editionId: "total-warfare" }));
    await saveBounty();
    open("mw2/character-sheet?id=bob");
    const sheet = await screen.findByRole("article", { name: "MechWarrior character record sheet" });
    expect(sheet.textContent).toContain("Bob Roe");
    cleanup();
    open("mw2?character=bob");
    await waitFor(() => { expect(screen.getByLabelText<HTMLInputElement>("Gunnery/BattleMech skill level").value).not.toBe(""); });
    await user.selectOptions(await screen.findByLabelText("Which 'Mech"), "walker");
    await user.click(screen.getByRole("button", { name: "Use as pilot" }));
    await waitFor(() => { expect(screen.getByTestId("rpg-status").textContent).toContain("now has Gunnery"); });
    expect((await storage.get("walker"))?.record?.pilot).toMatchObject({ name: "Bob Roe", characterId: "bob" });
  });
});
