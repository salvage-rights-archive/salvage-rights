// Infantry and battle armor on screen under BattleTech Master Rules, Revised Edition (FanPro 35000): the new-unit form, the two editors and the shelves, each reading the edition's fixed entries
// (pp. 61-71) the way the construction screens read their rules. The current editions keep the screens they had.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, RouterProvider, createMemoryRouter, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_UNITS as U } from "../data/master-rules-units";
import { listedUnits, rulesetOf } from "../data/rulesets";
import { costRulesOf } from "../rules/cost";
import { loadCatalog } from "../rules/catalog";
import { listedInfantryFacts } from "./infantry/ListedInfantrySheet";
import { listedBaFacts } from "./battlearmor/ListedBaSheet";
import { newListedBattleArmor, newListedInfantry } from "../rules/listed-units";
import { newBaRecord } from "../rules/battlearmor/record";
import type { BaRecord } from "../rules/battlearmor/record";
import { newInfantryRecord } from "../rules/infantry/platoon";
import type { InfantryRecord } from "../rules/infantry/platoon";
import BaEditorPage from "./battlearmor/BaEditorPage";
import { BA_EDITOR } from "./battlearmor/routes";
import { SavedBattleArmor } from "./battlearmor/SavedBattleArmor";
import { openBaStorage } from "./battlearmor/storage";
import HomePage from "./HomePage";
import InfantryEditorPage from "./infantry/InfantryEditorPage";
import { InfantrySaved } from "./infantry/HomePart";
import { INFANTRY_EDITOR } from "./infantry/routes";
import { openInfantryStorage } from "./infantry/storage";

const MR = "master-rules-revised";
const TW = "total-warfare";
const suit = (id: string) => U.suits!.entries.find((s) => s.id === id)!;
const platoon = (id: string) => U.platoons.entries.find((p) => p.id === id)!;

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const saveInfantry = async (record: InfantryRecord) => void (await (await openInfantryStorage()).save(record));
const saveBa = async (record: BaRecord) => void (await (await openBaStorage()).save(record));
const platoonUnit = (id = "foot-rifle", patch: Partial<InfantryRecord> = {}): InfantryRecord => ({ ...newListedInfantry(MR, platoon(id), "inner-sphere", false), id: "i1", name: { chassis: "Rifles", model: "" }, ...patch });
const suitUnit = (id = "elemental", option?: string, patch: Partial<BaRecord> = {}): BaRecord => ({ ...newListedBattleArmor(MR, suit(id), option === undefined ? undefined : suit(id).options.find((o) => o.id === option)), id: "b1", name: { chassis: suit(id).name, model: "" }, ...patch });

function openInfantry(id: string) {
  render(<RouterProvider router={createMemoryRouter([{ path: INFANTRY_EDITOR, element: <InfantryEditorPage /> }, { path: "*", element: <Where /> }], { initialEntries: [`${INFANTRY_EDITOR}?id=${id}`] })} />);
}
function openBa(id: string) {
  render(<RouterProvider router={createMemoryRouter([{ path: BA_EDITOR, element: <BaEditorPage /> }, { path: "*", element: <Where /> }], { initialEntries: [`${BA_EDITOR}?id=${id}`] })} />);
}
function Where() {
  const location = useLocation();
  return <p data-testid="where">{`${location.pathname}${location.search}`}</p>;
}
const byId = async (id: string) =>
  waitFor(() => {
    const found = document.getElementById(id);
    if (!found) throw new Error(`no #${id}`);
    return found as HTMLInputElement;
  });
const optionTexts = (select: HTMLElement) => [...(select as HTMLSelectElement).options].map((o) => o.text);
const figures = (heading: string) => [...(screen.getByRole("heading", { name: heading }).closest("section")?.querySelectorAll("li") ?? [])].map((li) => li.textContent);

async function pickEdition(user: ReturnType<typeof userEvent.setup>, id = MR) {
  render(<MemoryRouter><HomePage /></MemoryRouter>);
  await user.selectOptions(await screen.findByLabelText("Edition"), id);
  return screen.findByRole("form", { name: "Build a new one" });
}

describe("the new-unit form under the edition", () => {
  it("asks a battle armor unit for a suit of the chosen tech base, and no weight class or body", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user);
    await user.selectOptions(within(form).getByLabelText("Type"), "Battle armor");
    expect(within(form).queryByLabelText("Weight class")).toBeNull();
    expect(within(form).queryByLabelText("Body")).toBeNull();
    expect(optionTexts(within(form).getByLabelText("Suit"))).toEqual(U.suits!.entries.filter((s) => s.techBase === "inner-sphere").map((s) => s.name));
    await user.selectOptions(within(form).getByLabelText("Tech base"), "clan");
    expect(optionTexts(within(form).getByLabelText("Suit"))).toEqual(["Elemental", "Gnome", "Salamander", "Sylph", "Undine"]);
  });
  it("starts the suit chosen, with its troopers and tech base, and opens the editor", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user);
    await user.type(within(form).getByLabelText("Name"), "Point A");
    await user.selectOptions(within(form).getByLabelText("Type"), "Battle armor");
    await user.selectOptions(within(form).getByLabelText("Tech base"), "clan");
    await user.selectOptions(within(form).getByLabelText("Suit"), "Gnome");
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openBaStorage()).list();
      expect(entry?.record).toMatchObject({ editionId: MR, techBase: "clan", troopers: 5, listed: { entry: "gnome", option: "standard" }, name: { chassis: "Point A" } });
    });
  });
  it("asks a platoon for one of the fifteen types, and starts it trained as ordinary troops", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user);
    await user.type(within(form).getByLabelText("Name"), "Jumpers");
    await user.selectOptions(within(form).getByLabelText("Type"), "Conventional infantry");
    const types = optionTexts(within(form).getByLabelText("Platoon type"));
    expect(types).toHaveLength(15);
    expect(types[0]).toBe("Foot platoon, rifles");
    await user.selectOptions(within(form).getByLabelText("Platoon type"), "Jump platoon, lasers".replace("lasers", "portable lasers"));
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openInfantryStorage()).list();
      expect(entry?.record).toMatchObject({ editionId: MR, motive: "jump", antiMech: false, listed: { entry: "jump-laser" } });
    });
  });
  it("keeps the current editions' battle armor form: weight class and body, no suit", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user, TW);
    await user.selectOptions(within(form).getByLabelText("Type"), "Battle armor");
    expect(within(form).getByLabelText("Weight class")).toBeTruthy();
    expect(within(form).queryByLabelText("Suit")).toBeNull();
    await user.selectOptions(within(form).getByLabelText("Type"), "Conventional infantry");
    expect(within(form).queryByLabelText("Platoon type")).toBeNull();
  });
});

describe("the infantry editor under the edition", () => {
  it("lists the fifteen types in motive groups, and shows no construction control", async () => {
    await saveInfantry(platoonUnit());
    openInfantry("i1");
    const select = await byId("field-listed");
    expect(optionTexts(select)).toHaveLength(15);
    expect((select as unknown as HTMLSelectElement).querySelectorAll("optgroup")).toHaveLength(3);
    for (const id of ["field-squads", "field-perSquad", "field-secondary", "field-armor", "field-year", "field-era", "field-formation", "field-primary", "field-antimech-skill"]) expect(document.getElementById(id), id).toBeNull();
    for (const id of ["field-name", "field-techBase", "field-antiMech", "field-gunnery", "field-notes", "field-rulesLevel"]) expect(document.getElementById(id), id).not.toBeNull();
  });
  it("shows the type's figures with their pages: troopers, movement, damage, price and BV1", async () => {
    await saveInfantry(platoonUnit("jump-laser", { techBase: "clan" }));
    openInfantry("i1");
    await byId("field-listed");
    expect(figures("Platoon figures")).toEqual([
      "Jump platoon, portable lasers",
      "25 troopers (Clan platoon, p. 61)",
      "Movement 2 Jump / 1 Ground (p. 61)",
      "Damage 13 at full strength (p. 62)",
      "Cost 2,400,000 C-bills (p. 150)",
      "BV1 41 (p. 155)",
      "A Clan platoon of 25 is valued at the printed figure, unscaled (our reading of p. 156, which scales only a battle armor Point or squad).",
    ]);
  });
  it("follows the player's choices: another type, anti-'Mech training and Gunnery", async () => {
    const user = userEvent.setup();
    await saveInfantry(platoonUnit());
    openInfantry("i1");
    await user.selectOptions(await byId("field-listed"), "foot-machine-gun");
    expect(figures("Platoon figures")).toContain("Cost 800,000 C-bills (p. 150)");
    await user.click(await byId("field-antiMech"));
    expect(figures("Platoon figures")).toContain("Cost 4,000,000 C-bills (p. 150)");
    expect(figures("Platoon figures")).toContain("BV1 47 (p. 155)");
    const gunnery = await byId("field-gunnery");
    await user.clear(gunnery);
    await user.type(gunnery, "7");
    expect(figures("Platoon figures")).toContain("BV1 33 (p. 155)"); // 47 x 0.70 = 32.9
  });
  it("asks for a type when none is chosen, citing the page, and takes the focus to the field", async () => {
    const user = userEvent.setup();
    await saveInfantry({ ...platoonUnit(), listed: undefined });
    openInfantry("i1");
    const button = await screen.findByRole("button", { name: /Choose a platoon type/ });
    expect(screen.getByText("BattleTech Master Rules, Revised Edition, p. 61")).toBeTruthy();
    await user.click(button);
    expect(document.activeElement?.id).toBe("field-listed");
  });
  it("keeps the construction editor for a current edition", async () => {
    await saveInfantry({ ...newInfantryRecord({ editionId: TW, motive: "foot" }), id: "i1", name: { chassis: "Plain", model: "" } });
    openInfantry("i1");
    await byId("field-squads");
    expect(document.getElementById("field-listed")).toBeNull();
  });
});

describe("the battle armor editor under the edition", () => {
  it("offers a Clan unit only the Clan suits, and the Fenrir five weapon sets and the Kanazuchi none to choose", async () => {
    const user = userEvent.setup();
    await saveBa(suitUnit("elemental", "flamer"));
    openBa("b1");
    expect(optionTexts(await byId("field-listed"))).toEqual(["Elemental", "Gnome", "Salamander", "Sylph", "Undine"]);
    expect(optionTexts(await byId("field-option"))).toEqual(["Small laser", "Flamer", "Machine gun"]);
    await user.selectOptions(await byId("field-techBase"), "inner-sphere");
    expect(optionTexts(await byId("field-listed"))).toContain("Fenrir");
    await user.selectOptions(await byId("field-listed"), "Fenrir");
    expect(optionTexts(await byId("field-option"))).toHaveLength(6); // "Choose one" and the five sets
    await user.selectOptions(await byId("field-listed"), "Kanazuchi");
    expect(document.getElementById("field-option")).toBeNull();
  });
  it("shows no construction panel, and the suit's figures with their pages", async () => {
    await saveBa(suitUnit("elemental", "small-laser"));
    openBa("b1");
    await byId("field-listed");
    for (const id of ["field-weightClass", "field-body", "field-ground", "field-motive", "field-armor", "field-year"]) expect(document.getElementById(id), id).toBeNull();
    // The edition has rules levels of its own since Maximum Tech (Level Two and Level Three), so the level control is shown: it is no construction control.
    expect(document.getElementById("field-rulesLevel")).not.toBeNull();
    expect(screen.queryByRole("heading", { name: "Equipment" })).toBeNull();
    expect(figures("Suit figures").slice(0, 3)).toEqual(["Elemental: 5 of 5 troopers", "Movement 3 Jump / 1 Ground", "Armor 10 points, plus 1 for the trooper (p. 63)"]);
    expect(figures("Suit figures")).toContain("Cost 3,500,000 C-bills (p. 150)");
    expect(figures("Suit figures")).toContain("BV1 279 (p. 155)");
  });
  it("scales the price and the BV1 to the troopers present, and errors on more than the suit has", async () => {
    const user = userEvent.setup();
    await saveBa(suitUnit("elemental", "flamer"));
    openBa("b1");
    const troopers = await byId("field-troopers");
    await user.clear(troopers);
    await user.type(troopers, "3");
    expect(figures("Suit figures")).toContain("Cost 2,100,000 C-bills (p. 150)");
    expect(figures("Suit figures")).toContain("BV1 147 (p. 155)");
    await user.clear(troopers);
    await user.type(troopers, "6");
    expect(await screen.findByText(/has 5 troopers; this unit has 6/)).toBeTruthy();
  });
  it("says the book prints no BV for the Cavalier, and gives the Infiltrator Mk. II the standard movement row", async () => {
    await saveBa(suitUnit("cavalier", "flamer"));
    openBa("b1");
    await byId("field-listed");
    expect(figures("Suit figures")).toContain("BV1: the book prints none.");
    cleanup();
    await saveBa({ ...suitUnit("infiltrator-mk-ii"), id: "b2" });
    openBa("b2");
    await byId("field-listed");
    expect(figures("Suit figures")).toContain("Movement 3 Jump / 1 Ground");
  });
  it("sets the troopers to the full count of the suit chosen, up for a Point of five and down for a squad of four", async () => {
    const user = userEvent.setup();
    await saveBa(suitUnit("fenrir", "srm-4"));
    openBa("b1");
    const troopers = await byId("field-troopers");
    expect(troopers.value).toBe("4");
    await user.selectOptions(await byId("field-techBase"), "clan");
    await user.selectOptions(await byId("field-listed"), "Elemental");
    expect((await byId("field-troopers")).value).toBe("5");
    await user.selectOptions(await byId("field-techBase"), "inner-sphere");
    await user.selectOptions(await byId("field-listed"), "Kanazuchi");
    expect((await byId("field-troopers")).value).toBe("4");
  });
  it("takes a Gunnery of 0 to 7 only, as the Battle Value table prints it, in both editors", async () => {
    const user = userEvent.setup();
    await saveBa(suitUnit("elemental", "flamer"));
    openBa("b1");
    const gunnery = await byId("field-gunnery");
    await user.clear(gunnery);
    await user.type(gunnery, "8");
    expect(gunnery.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Enter a number from 0 to 7.")).toBeTruthy();
    expect(figures("Suit figures")).toContain("BV1 245 (p. 155)");
    await user.clear(gunnery);
    await user.type(gunnery, "7");
    expect(gunnery.getAttribute("aria-invalid")).toBeNull();
    cleanup();
    await saveInfantry(platoonUnit());
    openInfantry("i1");
    const platoonGunnery = await byId("field-gunnery");
    await user.clear(platoonGunnery);
    await user.type(platoonGunnery, "9");
    expect(platoonGunnery.getAttribute("aria-invalid")).toBe("true");
  });
  it("shows the TAG note among a TAG suit's figures, and the Clan platoon note among a Clan platoon's", async () => {
    await saveBa(suitUnit("kage", "tag"));
    openBa("b1");
    await byId("field-listed");
    expect(figures("Suit figures").some((f) => /200 is added to its final Battle Value/.test(f ?? ""))).toBe(true);
    cleanup();
    await saveInfantry(platoonUnit("foot-rifle", { techBase: "clan" }));
    openInfantry("i1");
    await byId("field-listed");
    expect(figures("Platoon figures").some((f) => /unscaled/.test(f ?? ""))).toBe(true);
  });
  it("keeps the construction editor for a current edition", async () => {
    await saveBa({ ...newBaRecord({ weightClass: "medium", chassis: "Plain" }, TW), id: "b1" });
    openBa("b1");
    await byId("field-ground");
    expect(document.getElementById("field-listed")).toBeNull();
  });
});

describe("the Rules of Warfare, which prints no Battle Value of any kind", () => {
  it("shows none on its platoon or its suit, in the figures or the editor", async () => {
    const ROW = "rules-of-warfare";
    const units = listedUnits(rulesetOf(ROW))!;
    const platoonRecord = { ...newListedInfantry(ROW, units.platoons.entries[0]!, "inner-sphere", false), id: "i1", name: { chassis: "Foot", model: "" } };
    const suitRecord = { ...newListedBattleArmor(ROW, units.suits!.entries.find((s) => s.id === "elemental")!, undefined), id: "b1", name: { chassis: "Elemental", model: "" } };
    expect(listedInfantryFacts(platoonRecord, await loadCatalog()).join(" ")).not.toMatch(/Battle Value|\bBV\b/);
    expect(listedBaFacts(suitRecord, await loadCatalog()).join(" ")).not.toMatch(/Battle Value|\bBV\b/);
    await saveInfantry(platoonRecord);
    openInfantry("i1");
    await byId("field-listed");
    expect(document.body.textContent).not.toMatch(/Battle Value|\bBV\b/);
    cleanup();
    await saveBa(suitRecord);
    openBa("b1");
    await byId("field-listed");
    expect(document.body.textContent).not.toMatch(/Battle Value|\bBV\b/);
  });
});

describe("the shelves", () => {
  it("name the book's type or suit and its troopers", async () => {
    await saveInfantry(platoonUnit("jump-srm", { techBase: "clan" }));
    await saveBa(suitUnit("kanazuchi"));
    render(<MemoryRouter><InfantrySaved /><SavedBattleArmor /></MemoryRouter>);
    expect(await screen.findByText("Jump platoon, SRMs, 25 troopers")).toBeTruthy();
    expect(await screen.findByText(/Kanazuchi, 4 troopers/)).toBeTruthy();
  });
});

describe("under The BattleTech Compendium", () => {
  const C = "compendium-1990";
  const cu = () => listedUnits(rulesetOf(C))!;
  const priced = () => costRulesOf(C)!;
  const cite = () => `${priced().book}, p. ${String(priced().cost.units!.page)}`;

  it("opens a platoon under the book, priced by its own infantry table (p. 130)", async () => {
    const foot = { ...newListedInfantry(C, cu().platoons.entries[0]!, "inner-sphere", true), id: "ci1", name: { chassis: "Foot", model: "Rifles" } };
    await saveInfantry(foot);
    openInfantry("ci1");
    await byId("field-listed");
    expect(cite()).toBe("The BattleTech Compendium, p. 130");
    expect(figures("Platoon figures")).toEqual([
      "Foot platoon, rifles",
      "28 troopers (Inner Sphere platoon, p. 44)",
      "Movement 1 Ground (p. 44)",
      "Damage 7 at full strength (p. 144)",
      // The panel already names the edition, so its own book's cite is the page alone.
      "Cost 3,000,000 C-bills (p. 130)",
    ]);
  });

  it("makes an Inner Sphere point from the new-unit form, as p. 46 gives the Inner Sphere the same suit", async () => {
    const user = userEvent.setup();
    const form = await pickEdition(user, C);
    await user.type(within(form).getByLabelText("Name"), "Squad");
    await user.selectOptions(within(form).getByLabelText("Type"), "Battle armor");
    expect(optionTexts(within(form).getByLabelText("Suit"))).toEqual([cu().suits!.entries[0]!.name]);
    // The suit's tables are on one page (p. 46); the note does not print a range of one page.
    expect(form.textContent).toContain("The BattleTech Compendium, p. 46");
    expect(form.textContent).not.toContain("pp. 46-46");
    await user.click(within(form).getByRole("button", { name: "Start building" }));
    await waitFor(async () => {
      const [entry] = await (await openBaStorage()).list();
      expect(entry?.record).toMatchObject({ editionId: C, techBase: "inner-sphere", troopers: 5, listed: { entry: "elemental" } });
    });
  });

  it("opens its one BattleArmor point, with no Battle Value and its price in the book's own table (p. 130)", async () => {
    const entry = cu().suits!.entries[0]!;
    const point = { ...newListedBattleArmor(C, entry, entry.options[0], "inner-sphere"), id: "cb1", name: { chassis: "BattleArmor", model: "Point" } };
    await saveBa(point);
    openBa("cb1");
    await byId("field-listed");
    const lines = figures("Suit figures");
    expect(lines).toContain("Cost 3,500,000 C-bills (p. 130)");
    expect(lines.some((line) => line?.includes("BV1"))).toBe(false);
    // The troopers scale no figure under a book that prints no Battle Value, so the hint cites no Battle Value page.
    expect(document.getElementById("field-troopers-hint")?.textContent).toBe("Up to 5.");
  });
});

describe("the Second Edition's platoons", () => {
  it("names CityTech where its platoon figures are printed there, not the 1985 book", async () => {
    const units = listedUnits(rulesetOf("second-edition"))!;
    const record = { ...newListedInfantry("second-edition", units.platoons.entries[0]!, "inner-sphere", false), id: "i1", name: { chassis: "Foot rifles", model: "" } };
    await saveInfantry(record);
    openInfantry("i1");
    await waitFor(() => expect(figures("Platoon figures").some((text) => text?.includes("CityTech, p. 36"))).toBe(true));
    // No figure sends the player to page 36 of the 1985 book: every cite of it names CityTech.
    expect(figures("Platoon figures").filter((text) => text?.includes("p. 36"))).toEqual([
      "28 troopers (Inner Sphere platoon, CityTech, p. 36)",
      "Movement 1 Ground (CityTech, p. 36)",
      "Cost/tonnage 7: the book's balance figure (CityTech, p. 36)",
    ]);
  });

  it("balances the platoon by its cost/tonnage, because the book prints no price at all", async () => {
    const units = listedUnits(rulesetOf("second-edition"))!;
    const record = { ...newListedInfantry("second-edition", units.platoons.entries[0]!, "inner-sphere", false), id: "i1", name: { chassis: "Foot rifles", model: "" } };
    await saveInfantry(record);
    openInfantry("i1");
    await waitFor(() => expect(figures("Platoon figures").some((text) => text?.includes("Cost/tonnage 7"))).toBe(true));
    const lines = figures("Platoon figures");
    expect(lines).toContain("Cost/tonnage 7: the book's balance figure (CityTech, p. 36)");
    expect(lines.some((text) => text?.includes("C-bills"))).toBe(false);
  });
});

describe("copy to another edition", () => {
  const openCopy = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(await screen.findByRole("button", { name: "Copy to another edition" }));
    return screen.findByRole("dialog");
  };
  it("offers a platoon of the edition both current editions, and says what each lacks before anything is made", async () => {
    const user = userEvent.setup();
    await saveInfantry(platoonUnit("jump-laser", { techBase: "clan" }));
    openInfantry("i1");
    const dialog = await openCopy(user);
    expect(optionTexts(within(dialog).getByLabelText("Copy to"))).toEqual(["Core Rulebook (BCR) / TechManual", "Total Warfare / TechManual", "Master Rules (1998)", "Rules of Warfare (1995)", "The BattleTech Compendium", "The BattleTech Manual: The Rules of Warfare", "BattleTech (Second Edition)"]);
    expect(within(dialog).getByText(/^Portable laser/)).toBeTruthy();
    expect(within(dialog).getByText(/25 troopers/)).toBeTruthy();
    // This copy leaves things off, so the dialog does not promise to keep every part and item.
    expect(within(dialog).queryByText(/keeps each part and item/)).toBeNull();
    expect(within(dialog).getByText(/carries what it can/)).toBeTruthy();
  });
  it("saves the copy and opens it in its own editor, with the lacks as copy notes", async () => {
    const user = userEvent.setup();
    await saveInfantry(platoonUnit("foot-rifle"));
    openInfantry("i1");
    const dialog = await openCopy(user);
    // The picker runs newest first, so the copy is aimed at Total Warfare by name.
    await user.selectOptions(within(dialog).getByLabelText("Copy to"), TW);
    await user.click(within(dialog).getByRole("button", { name: "Make the copy" }));
    await waitFor(async () => {
      const list = await (await openInfantryStorage()).list();
      expect(list.map((e) => e.record?.editionId).sort()).toEqual([MR, TW]);
    });
    expect(await screen.findByText("Copy notes")).toBeTruthy();
    expect(screen.getByText(/Not in Total Warfare \/ TechManual: Rifle\./)).toBeTruthy();
    await byId("field-squads");
  });
  it("offers a suit unit the same, and a current unit a copy into the edition, naming its design as a lack", async () => {
    const user = userEvent.setup();
    await saveBa(suitUnit("kage", "tag"));
    openBa("b1");
    const dialog = await openCopy(user);
    expect(within(dialog).getByText(/^Compact TAG/)).toBeTruthy();
    cleanup();
    await saveBa({ ...newBaRecord({ weightClass: "medium", chassis: "Plain", year: 3050, rulesLevel: "standard" }, TW), id: "b2" });
    openBa("b2");
    const into = await openCopy(user);
    expect(optionTexts(within(into).getByLabelText("Copy to"))).toContain("Master Rules, Revised");
    await user.selectOptions(within(into).getByLabelText("Copy to"), "Master Rules, Revised");
    expect(within(into).getByText(/^The suit's design/)).toBeTruthy();
  });
});
