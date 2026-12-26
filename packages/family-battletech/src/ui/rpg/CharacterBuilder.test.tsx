// The character builder's pages, driven the way a player drives them: one test for each kind of step, then advancement, the saved list
// and its files, the record sheet, and a saved character used as a pilot. Figures are the book's (rpg/mw1/module.test.ts holds them).
import "fake-indexeddb/auto";
import { cleanup, configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { newCharacter, pickOption, pickSet } from "../../rpg/engine/character";
import type { Character, Pick } from "../../rpg/engine/character";
import { bipedRecord } from "../../rules/fixtures";
import { openFamilyStorage } from "../storage";
import CharacterBuilderPage from "./CharacterBuilderPage";
import CharacterSheetPage from "./CharacterSheetPage";
import RpgBookPage from "./RpgBookPage";
import { openCharacterStorage, toCharacterFile } from "./storage";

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
  return router;
};

const saveCharacter = async (picks: Pick[] = [], name = "Ann Lee"): Promise<Character> => {
  const character = { ...newCharacter("mw1", "point-buy", "ann"), build: picks };
  character.identity.name = name;
  await (await openCharacterStorage()).save(character);
  return character;
};
const stored = async (id = "ann") => (await (await openCharacterStorage()).get(id))?.record;

/** Opens the builder on a saved character and goes to a step. */
const builderAt = async (step: string, picks: Pick[] = []) => {
  const user = userEvent.setup();
  await saveCharacter(picks);
  open("mw1/character?id=ann");
  await screen.findByRole("heading", { level: 1, name: "Ann Lee" });
  await user.click(within(screen.getByRole("navigation", { name: "Steps" })).getByRole("button", { name: step }));
  return user;
};
const budget = () => screen.getByRole("group", { name: "Points" }).textContent;

describe("the steps", () => {
  it("point buy: raising an attribute costs the book's points, a free level is the floor, and a rules error is tied to its field", async () => {
    const user = await builderAt("Attributes");
    await user.click(screen.getByRole("button", { name: "Raise DEX" }));
    await user.click(screen.getByRole("button", { name: "Raise DEX" }));
    // DEX 8 is 30 cp (p. 10).
    expect(budget()).toContain("30 spent, 120 left");
    const lrn = screen.getByLabelText("LRN");
    await user.clear(lrn);
    await user.type(lrn, "4");
    expect(lrn.getAttribute("aria-invalid")).toBe("true");
    const described = (lrn.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
    expect(described).toContain("may not have LRN under 5");
    await user.click(within(screen.getByRole("navigation", { name: "Steps" })).getByRole("button", { name: "Skills" }));
    const gunnery = screen.getByLabelText<HTMLInputElement>("Gunnery/Mech");
    expect(gunnery.value).toBe("1");
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Lower Gunnery/Mech" }).disabled).toBe(true);
    await user.click(screen.getByRole("button", { name: "Raise Gunnery/Mech" }));
    expect(gunnery.value).toBe("2");
  });

  it("one option: a package fixes its skills, options closed to the class are not offered, and a roll it needs is entered with it", async () => {
    const user = await builderAt("Skill package", [pickSet("attributes", "attr:lrn", 8)]);
    expect(screen.queryByRole("radio", { name: /Engineering/ })).toBeNull();
    await user.click(screen.getByRole("radio", { name: /University \(Military Sciences\)/ }));
    await user.type(screen.getByLabelText("University (Military Sciences) entry roll, die 1"), "6");
    await user.type(screen.getByLabelText("University (Military Sciences) entry roll, die 2"), "5");
    expect(screen.getByText(/Rolled 11: admitted/)).toBeTruthy();
    await user.click(within(screen.getByRole("navigation", { name: "Steps" })).getByRole("button", { name: "Skills" }));
    expect(screen.getByLabelText<HTMLInputElement>("Gunnery/Mech").disabled).toBe(true);
    expect(screen.getByLabelText<HTMLInputElement>("Gunnery/Mech").value).toBe("2");
  });

  it("several options: each ticked costs or gives its points, and a choice inside one is asked for", async () => {
    const user = await builderAt("Inborn abilities");
    await user.click(screen.getByRole("checkbox", { name: /Glass Jaw/ }));
    expect(budget()).toContain("165 left");
    await user.click(screen.getByRole("checkbox", { name: /Natural Aptitude/ }));
    expect(screen.getByRole("region", { name: "Rules check" }).textContent).toContain("is not chosen yet");
    await user.selectOptions(screen.getByLabelText("Natural Aptitude: Skill it fell on"), "pistol");
    expect(screen.getByRole("region", { name: "Rules check" }).textContent).not.toContain("is not chosen yet");
    await user.click(screen.getByRole("checkbox", { name: /Glass Jaw/ }));
    expect(budget()).toContain("140 left");
  });

  it("roll: the bought modifier and the dice land on the table's row, and the button rolls for the player", async () => {
    const user = await builderAt("'Mech assignment");
    await user.click(screen.getByRole("button", { name: "Raise 'Mech assignment: modifier bought before the roll" }));
    await user.type(screen.getByLabelText("'Mech assignment, die 1"), "3");
    await user.type(screen.getByLabelText("'Mech assignment, die 2"), "4");
    // 3 + 4 + 1 = 8 on the p. 17 table.
    expect(screen.getByText(/^Rolled 3 and 4, modifier \+1: 8\. \d+ tons/)).toBeTruthy();
    expect(budget()).toContain("130 left");
    await user.click(screen.getByRole("button", { name: "Roll for me" }));
    expect(screen.getByLabelText<HTMLInputElement>("'Mech assignment, die 1").value).toMatch(/^[1-6]$/);
  });

  it("items: a Scout buys contacts, as many of each as wanted", async () => {
    const user = await builderAt("Connections", [pickOption("class", "scout")]);
    const before = /(-?\d+) left/.exec(budget() ?? "")?.[1];
    await user.click(screen.getByRole("button", { name: "Raise Informant" }));
    await user.click(screen.getByRole("button", { name: "Raise Informant" }));
    expect(budget()).toContain(`${String(Number(before) - 10)} left`);
  });

  it("review: shows the derived figures and where the points went; a finding takes the player to its field; Save and Undo work", async () => {
    const user = await builderAt("Review", [pickSet("attributes", "attr:body", 9), pickSet("attributes", "attr:lrn", 4)]);
    expect(screen.getByText("HTK").closest("div")?.textContent).toContain("90");
    expect(screen.getByRole("list", { name: "Character points spent" }).textContent).toContain("BODY 9: 40 cp");
    await user.click(screen.getByRole("button", { name: /may not have LRN under 5/ }));
    await waitFor(() => { expect(document.activeElement).toBe(screen.getByLabelText("LRN")); });
    await user.click(screen.getByRole("button", { name: "Raise LRN" }));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Saved.")).toBeTruthy();
    expect((await stored())?.build).toContainEqual({ kind: "set", step: "attributes", stat: "attr:lrn", value: 5 });
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByLabelText<HTMLInputElement>("LRN").value).toBe("4");
  });
});

describe("advancement", () => {
  it("earns, converts and spends at the book's prices, and a line can be taken back", async () => {
    const user = await builderAt("Advancement");
    await user.type(screen.getByLabelText("Amount earned"), "1000");
    await user.click(screen.getByRole("button", { name: "Add what was earned" }));
    await user.type(screen.getByLabelText("xp Available to turn in (10 for 1)"), "800");
    await user.click(screen.getByRole("button", { name: "Convert" }));
    await user.selectOptions(screen.getByLabelText("What to buy"), "stat:attr:dex");
    // The first DEX increase is 80 cp (p. 23).
    expect(screen.getByTestId("rpg-price").textContent).toContain("80 cp");
    await user.click(screen.getByRole("button", { name: "Buy it" }));
    const pool = (name: string) => screen.getByText(name, { selector: "dt" }).closest("div")?.textContent;
    expect(pool("Total xp")).toContain("1000");
    expect(pool("xp Available")).toContain("200");
    expect(pool("cp from xp")).toContain("0");
    const log = screen.getByRole("list", { name: "Advancement log" });
    expect(within(log).getAllByRole("listitem")).toHaveLength(3);
    await user.click(within(log).getByRole("button", { name: /^Remove: Bought DEX/ }));
    expect(pool("cp from xp")).toContain("80");
  });
});

describe("saved characters", () => {
  it("starts a new one, copies and deletes, and opens a character file as a second record when its id is taken", async () => {
    const user = userEvent.setup();
    const character = await saveCharacter();
    const router = open("mw1");
    const list = await screen.findByRole("list", { name: "Your characters" });
    await waitFor(() => { expect(within(list).getByRole("link", { name: "Ann Lee" })).toBeTruthy(); });
    expect(list.textContent).toContain("MechWarrior, experience class GRN");

    await user.click(screen.getByRole("button", { name: "Copy Ann Lee" }));
    await waitFor(() => { expect(within(list).getByRole("link", { name: "Ann Lee (copy)" })).toBeTruthy(); });
    await user.click(screen.getByRole("button", { name: "Delete Ann Lee (copy)" }));
    await user.click(screen.getByRole("button", { name: "Delete it for good: Ann Lee (copy)" }));
    await waitFor(() => { expect(screen.queryByRole("link", { name: "Ann Lee (copy)" })).toBeNull(); });

    const file = toCharacterFile(character);
    expect(file).toMatchObject({ app: "salvage-rights", kind: "rpg-character", version: 1, character: { id: "ann" } });
    await user.upload(screen.getByLabelText("Open a character file"), new File([JSON.stringify(file)], "ann.json", { type: "application/json" }));
    await waitFor(() => { expect(screen.getAllByRole("link", { name: "Ann Lee" })).toHaveLength(2); });
    await user.upload(screen.getByLabelText("Open a character file"), new File(['{"app":"salvage-rights","kind":"mech"}'], "no.json", { type: "application/json" }));
    expect(await screen.findByText("This file does not hold a character.")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "New character" }));
    await waitFor(() => { expect(router.state.location.pathname).toBe("/battletech/mechwarrior-rpg/mw1/character"); });
    expect(await screen.findByRole("heading", { level: 1, name: "Unnamed character" })).toBeTruthy();
  });

  it("says so when the character asked for is not saved here", async () => {
    open("mw1/character?id=nobody");
    expect(await screen.findByText("That character is not saved on this device.")).toBeTruthy();
  });
});

describe("the record sheet", () => {
  it("draws the book's form: identity, attributes, all 25 skills in two columns, the boxes to tick and the notes", async () => {
    const character = await saveCharacter([pickSet("attributes", "attr:body", 9)]);
    character.boxes.notes = "Owes a favour to <b>nobody</b>.";
    await (await openCharacterStorage()).save(character);
    open("mw1/character-sheet?id=ann");
    const sheet = await screen.findByRole("article", { name: "MechWarrior character record sheet" });
    expect(sheet.textContent).toContain("Ann Lee");
    const columns = within(sheet).getAllByRole("table", { name: /^Skills, column/ });
    expect(columns).toHaveLength(2);
    expect(within(columns[0] as HTMLElement).getByRole("rowheader", { name: "Athletics" })).toBeTruthy();
    expect(within(columns[1] as HTMLElement).getByRole("rowheader", { name: "Mechanical" })).toBeTruthy();
    expect(within(sheet).getByRole("img", { name: "Lethal HTK: 90 boxes" })).toBeTruthy();
    // Text the player typed is shown as text.
    expect(sheet.textContent).toContain("<b>nobody</b>");
  });
});

describe("From a saved character", () => {
  it("fills the converter from the character and puts it on a 'Mech, which keeps where its pilot came from", async () => {
    const user = userEvent.setup();
    const storage = await openFamilyStorage();
    await storage.save(bipedRecord({ id: "walker", editionId: "total-warfare" }));
    await saveCharacter([pickSet("attributes", "attr:dex", 8), pickOption("package", "academy")]);
    open("mw1?character=ann");
    await waitFor(() => { expect(screen.getByLabelText<HTMLInputElement>("DEX (Dexterity)").value).toBe("8"); });
    expect(screen.getByLabelText<HTMLInputElement>("Gunnery/Mech skill level").value).toBe("2");
    expect(screen.getByLabelText<HTMLInputElement>("Pilot's name (optional)").value).toBe("Ann Lee");
    await user.selectOptions(await screen.findByLabelText("Which 'Mech"), "walker");
    await user.click(screen.getByRole("button", { name: "Use as pilot" }));
    await waitFor(() => { expect(screen.getByTestId("rpg-status").textContent).toContain("now has Gunnery 6"); });
    expect((await storage.get("walker"))?.record?.pilot).toMatchObject({ name: "Ann Lee", gunnery: 6, characterId: "ann", from: "Ann Lee, MechWarrior 1st Edition" });
    // Typing over a number lets go of the character.
    await user.clear(screen.getByLabelText("DEX (Dexterity)"));
    await user.type(screen.getByLabelText("DEX (Dexterity)"), "6");
    expect(screen.getByLabelText<HTMLSelectElement>("From a saved character").value).toBe("");
  });
});
