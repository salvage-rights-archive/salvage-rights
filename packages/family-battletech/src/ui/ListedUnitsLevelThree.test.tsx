// Infantry and battle armor on screen at Level Three under Master Rules, Revised (plan 9, task 9): the rules level control in both editors and the new-unit form, the platoon types of Maximum Tech (pp. 40-41) and
// the special equipment of pp. 38-42 offered from Level Three and not before. Figures are those of rules/master-rules-level-three-units.test.ts. The Battle Value of each is task 12's.
import "fake-indexeddb/auto";
import { cleanup, configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, RouterProvider, createMemoryRouter, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_UNITS as U } from "../data/master-rules-units";
import { newListedBattleArmor, newListedInfantry } from "../rules/listed-units";
import type { BaRecord } from "../rules/battlearmor/record";
import type { InfantryRecord } from "../rules/infantry/platoon";
import BaEditorPage from "./battlearmor/BaEditorPage";
import { BA_EDITOR } from "./battlearmor/routes";
import { openBaStorage } from "./battlearmor/storage";
import HomePage from "./HomePage";
import InfantryEditorPage from "./infantry/InfantryEditorPage";
import { INFANTRY_EDITOR } from "./infantry/routes";
import { openInfantryStorage } from "./infantry/storage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

const MR = "master-rules-revised";
const entry = (id: string) => [...U.platoons.entries, ...U.levelThree!.platoons].find((p) => p.id === id)!;
const suit = (id: string) => U.suits!.entries.find((s) => s.id === id)!;

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const saveInfantry = async (record: InfantryRecord) => void (await (await openInfantryStorage()).save(record));
const saveBa = async (record: BaRecord) => void (await (await openBaStorage()).save(record));
const platoonUnit = (id = "foot-rifle", patch: Partial<InfantryRecord> = {}): InfantryRecord => ({
  ...newListedInfantry(MR, entry(id), "inner-sphere", false),
  id: "i1",
  name: { chassis: "Rifles", model: "" },
  rulesLevel: "experimental",
  ...patch,
});
const suitUnit = (patch: Partial<BaRecord> = {}): BaRecord => ({ ...newListedBattleArmor(MR, suit("standard-is"), suit("standard-is").options[0]), id: "b1", name: { chassis: "Squad", model: "" }, rulesLevel: "experimental", ...patch });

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
const checkboxes = () => [...(screen.queryByRole("heading", { name: "Special equipment" })?.closest("section")?.querySelectorAll("input[type=checkbox]") ?? [])].map((box) => (box as HTMLInputElement).labels?.[0]?.textContent ?? "");

describe("the rules level control in the infantry editor under the edition", () => {
  it("shows the edition's own level names, Level Two first, and offers the fifteen types at Level Two", async () => {
    await saveInfantry(platoonUnit("foot-rifle", { rulesLevel: "standard" }));
    openInfantry("i1");
    const level = await byId("field-rulesLevel");
    expect(optionTexts(level).slice(0, 2)).toEqual(["Level Two", "Level Three"]);
    expect(optionTexts(await byId("field-listed"))).toHaveLength(15);
    expect(screen.queryByRole("heading", { name: "Special equipment" })).toBeNull();
  });
  it("offers the LRM platoons and the combat engineers from Level Three, and the special equipment of the platoon", async () => {
    const user = userEvent.setup();
    await saveInfantry(platoonUnit("foot-rifle", { rulesLevel: "standard" }));
    openInfantry("i1");
    await user.selectOptions(await byId("field-rulesLevel"), "experimental");
    const types = optionTexts(await byId("field-listed"));
    expect(types).toHaveLength(19);
    expect(screen.getByText(/The book offers nineteen: a motive and one weapon/)).toBeTruthy();
    expect(types).toEqual(expect.arrayContaining(["Foot platoon, LRMs", "Motorized platoon, LRMs", "Jump platoon, LRMs", "Combat engineer platoon"]));
    // A foot rifle platoon: no TAG (it has no lasers) and no field guns (it is not motorized).
    expect(checkboxes().map((text) => text.split(" (")[0])).toEqual(["ECM suits", "Camo suits", "Heavy armor", "Narc launchers", "Paratroops", "Submersible"]);
  });
});

describe("special equipment on a platoon at Level Three", () => {
  it("prices what is ticked as the pages give it, with the page of the table", async () => {
    const user = userEvent.setup();
    await saveInfantry(platoonUnit());
    openInfantry("i1");
    await byId("field-listed");
    expect(figures("Platoon figures")).toContain("Cost 600,000 C-bills (p. 150)");
    await user.click(screen.getByRole("checkbox", { name: /^ECM suits/ }));
    expect(figures("Platoon figures")).toContain("Cost 1,200,000 C-bills (p. 150; Maximum Tech, Revised, p. 89)");
    await user.click(screen.getByRole("checkbox", { name: /^Heavy armor/ }));
    expect(figures("Platoon figures")).toContain("Cost 1,400,000 C-bills (p. 150; Maximum Tech, Revised, p. 89)");
    await user.click(screen.getByRole("checkbox", { name: /^Narc launchers/ }));
    // A launcher is 10,000 and the suits' factor comes last: (600,000 + 100,000 + 10,000) x 2.
    expect(figures("Platoon figures")).toContain("Cost 1,420,000 C-bills (p. 150; Maximum Tech, Revised, p. 89)");
    await user.clear(await byId("field-narc"));
    await user.type(await byId("field-narc"), "3");
    expect(figures("Platoon figures")).toContain("Cost 1,460,000 C-bills (p. 150; Maximum Tech, Revised, p. 89)");
  });
  it("asks which field gun and how many for a motorized platoon, and prices them", async () => {
    const user = userEvent.setup();
    await saveInfantry(platoonUnit("motorized-rifle"));
    openInfantry("i1");
    await byId("field-listed");
    expect(checkboxes().map((text) => text.split(" (")[0])).toContain("Field guns");
    await user.click(screen.getByRole("checkbox", { name: /^Field guns/ }));
    await user.selectOptions(await byId("field-fieldGun"), "ac-5-is");
    // 960,000 and two guns at 125,000 and a ton of ammunition at 4,500 each.
    await user.clear(await byId("field-fieldGun-count"));
    await user.type(await byId("field-fieldGun-count"), "2");
    expect(figures("Platoon figures")).toContain("Cost 1,219,000 C-bills (p. 150; Maximum Tech, Revised, p. 89)");
  });
  it("offers a combat engineer platoon no special equipment, and prices it 3,000,000 (p. 41)", async () => {
    await saveInfantry(platoonUnit("motorized-engineers"));
    openInfantry("i1");
    await byId("field-listed");
    expect(screen.queryByRole("heading", { name: "Special equipment" })).toBeNull();
    expect(figures("Platoon figures")).toContain("Cost 3,000,000 C-bills (Maximum Tech, Revised, p. 88)");
  });
  it("shows an LRM platoon's figures with the pages of Maximum Tech's table", async () => {
    await saveInfantry(platoonUnit("jump-lrm"));
    openInfantry("i1");
    await byId("field-listed");
    const shown = figures("Platoon figures");
    expect(shown).toContain("Jump platoon, LRMs");
    expect(shown).toContain("21 troopers (Inner Sphere platoon, Maximum Tech, Revised, p. 40)");
    expect(shown).toContain("Movement 3 Jump / 1 Ground (Maximum Tech, Revised, p. 40)");
    expect(shown).toContain("Damage 6 at full strength (p. 62)");
    expect(shown).toContain("Range modifiers by hex, 0 to 12: +8, +6, +4, +2, 0, 0, 0, +2, +2, +2, +4, +4, +5 (Maximum Tech, Revised, p. 40)");
    expect(shown).toContain("Cost 2,800,000 C-bills (Maximum Tech, Revised, p. 89)");
  });
  it("cites both pages of Maximum Tech's cost table for a foot LRM platoon with equipment: p. 88 for the platoon, p. 89 for the suits", async () => {
    const user = userEvent.setup();
    await saveInfantry(platoonUnit("foot-lrm"));
    openInfantry("i1");
    await byId("field-listed");
    expect(figures("Platoon figures")).toContain("Cost 1,400,000 C-bills (Maximum Tech, Revised, p. 88)");
    await user.click(screen.getByRole("checkbox", { name: /^ECM suits/ }));
    expect(figures("Platoon figures")).toContain("Cost 2,800,000 C-bills (Maximum Tech, Revised, pp. 88, 89)");
  });
  it("values a platoon with the tables of Maximum Tech's p. 93, shows what the equipment added and the squad's share", async () => {
    const user = userEvent.setup();
    await saveInfantry(platoonUnit("jump-lrm"));
    openInfantry("i1");
    await byId("field-listed");
    expect(figures("Platoon figures")).toContain("BV1 87 (Maximum Tech, Revised, p. 93)");
    // 87 over the platoon's 3 squads is 29.
    expect(figures("Platoon figures")).toContain("A squad: 29 (the platoon's figure over its 3 squads, up; Maximum Tech, Revised, p. 93)");
    await user.selectOptions(await byId("field-listed"), "foot-rifle");
    expect(figures("Platoon figures")).toContain("BV1 23 (p. 155)");
    await user.click(screen.getByRole("checkbox", { name: /^ECM suits/ }));
    expect(figures("Platoon figures")).toContain("BV1 24 (Maximum Tech, Revised, p. 93)");
    expect(figures("Platoon figures")).toContain("Includes ECM suits +1");
  });
  it("says an LRM platoon trained against 'Mechs has no printed Battle Value", async () => {
    await saveInfantry(platoonUnit("foot-lrm", { antiMech: true }));
    openInfantry("i1");
    await byId("field-listed");
    expect(figures("Platoon figures")).toContain("BV1: the book prints none.");
  });
  it("keeps a Level Three type the record holds when the level is lowered, and says it needs Level Three", async () => {
    await saveInfantry(platoonUnit("foot-lrm", { rulesLevel: "standard" }));
    openInfantry("i1");
    const select = await byId("field-listed");
    expect(optionTexts(select)).toContain("foot-lrm (as saved)");
    expect(await screen.findByText(/Foot platoon, LRMs needs Level Three rules/)).toBeTruthy();
  });
});

describe("the battle armor editor at Level Three", () => {
  it("shows the level control, and offers submersible suits from Level Three alone", async () => {
    const user = userEvent.setup();
    await saveBa(suitUnit({ rulesLevel: "standard" }));
    openBa("b1");
    const level = await byId("field-rulesLevel");
    expect(optionTexts(level).slice(0, 2)).toEqual(["Level Two", "Level Three"]);
    expect(screen.queryByRole("checkbox", { name: /^Submersible/ })).toBeNull();
    await user.selectOptions(level, "experimental");
    expect(await screen.findByRole("checkbox", { name: /^Submersible/ })).toBeTruthy();
  });
  it("prices a submersible squad twice (p. 42), with the table's page", async () => {
    const user = userEvent.setup();
    await saveBa(suitUnit());
    openBa("b1");
    await byId("field-listed");
    expect(figures("Suit figures")).toContain("Cost 2,400,000 C-bills (p. 150)");
    await user.click(await screen.findByRole("checkbox", { name: /^Submersible/ }));
    expect(figures("Suit figures")).toContain("Cost 4,800,000 C-bills (p. 150; Maximum Tech, Revised, p. 89)");
    expect(figures("Suit figures")).toContain("BV1 178 (Maximum Tech, Revised, p. 93)");
  });
});

describe("the new-unit form under the edition", () => {
  it("offers the LRM platoons and the combat engineers once Level Three is chosen", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={["/?type=infantry"]}><HomePage /></MemoryRouter>);
    await user.selectOptions(await screen.findByLabelText("Edition"), MR);
    const form = await screen.findByRole("form", { name: "Build a new one" });
    expect(optionTexts(within(form).getByLabelText("Platoon type"))).toHaveLength(15);
    await user.selectOptions(within(form).getByLabelText("Rules level"), "experimental");
    expect(optionTexts(within(form).getByLabelText("Platoon type"))).toHaveLength(19);
  });
});
