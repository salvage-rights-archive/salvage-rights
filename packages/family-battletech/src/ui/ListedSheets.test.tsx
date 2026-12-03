// The record sheets of the fixed book entries under BattleTech Master Rules, Revised Edition (FanPro 35000): the platoon's damage strip (p. 62) and the suit's strips and tables (pp. 63, 72, 73),
// each drawn from the entry, and the pages that show them. The current editions keep the sheets they had.
import "fake-indexeddb/auto";
import { cleanup, render, waitFor } from "@testing-library/react";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_UNITS as U } from "../data/master-rules-units";
import { loadCatalog } from "../rules/catalog";
import { newListedBattleArmor, newListedInfantry } from "../rules/listed-units";
import { newBaRecord } from "../rules/battlearmor/record";
import type { BaRecord } from "../rules/battlearmor/record";
import { newInfantryRecord } from "../rules/infantry/platoon";
import type { InfantryRecord } from "../rules/infantry/platoon";
import BaSheetPage from "./battlearmor/BaSheetPage";
import ListedBaSheet, { listedBaFacts, salvoBoxes } from "./battlearmor/ListedBaSheet";
import { BA_SHEET } from "./battlearmor/routes";
import { openBaStorage } from "./battlearmor/storage";
import InfantrySheetPage from "./infantry/InfantrySheetPage";
import ListedInfantrySheet, { bandRows, listedInfantryFacts } from "./infantry/ListedInfantrySheet";
import { INFANTRY_SHEET } from "./infantry/routes";
import { openInfantryStorage } from "./infantry/storage";

const MR = "master-rules-revised";
const TW = "total-warfare";
const catalog = await loadCatalog();
const suit = (id: string) => U.suits.entries.find((s) => s.id === id)!;
const platoon = (id: string) => U.platoons.entries.find((p) => p.id === id)!;
const platoonUnit = (id: string, patch: Partial<InfantryRecord> = {}): InfantryRecord => ({ ...newListedInfantry(MR, platoon(id), "inner-sphere", false), id: "i1", name: { chassis: "Sheet", model: "" }, ...patch });
const suitUnit = (id: string, option?: string, patch: Partial<BaRecord> = {}): BaRecord => ({ ...newListedBattleArmor(MR, suit(id), option === undefined ? undefined : suit(id).options.find((o) => o.id === option)), id: "b1", name: { chassis: suit(id).name, model: "" }, ...patch });

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const live = (container: HTMLElement) => container.querySelectorAll('[data-box][data-live="true"]');
const textOf = (container: HTMLElement, selector: string) => [...container.querySelectorAll(selector)].map((n) => n.textContent);

describe("the platoon sheet", () => {
  it("has 28 boxes with the damage of the entry's column at each count, and the first live box of a full rifle platoon dealing 7", () => {
    const { container } = render(<ListedInfantrySheet record={platoonUnit("foot-rifle")} catalog={catalog} />);
    expect(container.querySelectorAll("[data-box]")).toHaveLength(28);
    expect(live(container)).toHaveLength(28);
    const damage = (n: number) => container.querySelector(`[data-box="${String(n)}"] text:nth-of-type(1)`)?.nextElementSibling?.textContent;
    expect([damage(1), damage(4), damage(5), damage(25), damage(28)]).toEqual(["1", "1", "2", "7", "7"]);
  });
  it("opens 25 boxes for a Clan jump platoon (damage 7 at full strength, a rifle platoon) and 21 for an Inner Sphere one, the rest crossed out", () => {
    const clan = render(<ListedInfantrySheet record={platoonUnit("jump-rifle", { techBase: "clan" })} catalog={catalog} />);
    expect(live(clan.container)).toHaveLength(25);
    expect(clan.container.querySelector('[data-box="25"] text:nth-of-type(2)')?.textContent).toBe("7");
    expect(clan.container.querySelectorAll('[data-box][data-live="false"] line')).toHaveLength(6);
    cleanup();
    const is = render(<ListedInfantrySheet record={platoonUnit("jump-rifle")} catalog={catalog} />);
    expect(live(is.container)).toHaveLength(21);
    expect(is.container.querySelector('[data-box="21"] text:nth-of-type(2)')?.textContent).toBe("6");
  });
  it("prints the book's two start marks, the whole range row of the weapon, and the leg, swarm and swarm hit tables", () => {
    const { container } = render(<ListedInfantrySheet record={platoonUnit("foot-srm")} catalog={catalog} />);
    expect(textOf(container, "[data-mark] text")).toEqual(["Clan platoons start here", "IS jump platoons start here"]);
    const range = container.querySelector('[data-table^="To-hit modifier by range"]');
    expect([...(range?.querySelectorAll("text") ?? [])].map((t) => t.textContent).slice(1, 9)).toEqual(["Hex", "0", "1", "2", "3", "4", "5", "6"]);
    expect([...(range?.querySelectorAll("text") ?? [])].map((t) => t.textContent).slice(9, 17)).toEqual(["Mod", "-1", "0", "0", "+2", "+2", "+4", "+4"]);
    expect(container.querySelector('[data-table="Leg attacks (p. 72)"]')?.textContent).toContain("22-28");
    expect(container.querySelector('[data-table="Swarm hit location (p. 73)"]')?.textContent).toContain("12HD");
  });
  it("states the facts as text: the type, troopers, movement, damage, training, price and BV1", () => {
    expect(listedInfantryFacts(platoonUnit("jump-laser", { techBase: "clan", antiMech: true }), catalog)).toEqual([
      "Jump platoon, portable lasers, Clan technology",
      "25 troopers; movement 2 Jump / 1 Ground",
      "Damage 13 at full strength; Gunnery 4; trained against 'Mechs",
      "Range modifiers by hex from 0: 0 -2, 1 0, 2 +2, 3 +4, 4 out, 5 out, 6 out",
      "Cost 12,000,000 C-bills; BV1 71",
    ]);
    expect(bandRows(U.antiMech.leg.platoon, 28)).toEqual([["22-28", "4"], ["16-21", "7"], ["10-15", "10"], ["5-9", "12"], ["1-4", "No attack"]]);
  });
});

describe("the battle armor sheet", () => {
  it("draws a strip of armor plus one boxes for each trooper: 11 for the Elemental, 16 for the Kanazuchi", () => {
    const elemental = render(<ListedBaSheet record={suitUnit("elemental", "small-laser")} catalog={catalog} />);
    expect(elemental.container.querySelectorAll("[data-trooper]")).toHaveLength(5);
    expect(elemental.container.querySelectorAll("[data-trooper='1'] rect")).toHaveLength(11);
    cleanup();
    const kanazuchi = render(<ListedBaSheet record={suitUnit("kanazuchi")} catalog={catalog} />);
    expect(kanazuchi.container.querySelectorAll("[data-trooper]")).toHaveLength(4);
    expect(kanazuchi.container.querySelectorAll("[data-trooper='4'] rect")).toHaveLength(16);
  });
  it("draws as many troopers as the unit has, and two salvo boxes for a suit with an SRM-2", () => {
    const three = render(<ListedBaSheet record={suitUnit("elemental", "flamer", { troopers: 3 })} catalog={catalog} />);
    expect(three.container.querySelectorAll("[data-trooper]")).toHaveLength(3);
    expect(three.container.querySelectorAll("[data-salvo]")).toHaveLength(2);
    expect(salvoBoxes(["SRM 2", "Flamer"])).toBe(2);
    expect(salvoBoxes(["Medium Pulse Laser"])).toBe(0);
    cleanup();
    expect(render(<ListedBaSheet record={suitUnit("fenrir", "machine-guns")} catalog={catalog} />).container.querySelectorAll("[data-salvo]")).toHaveLength(0);
  });
  it("prints the attack and missile tables with row 12, which the book's printed form leaves out, and the leg and swarm tables", () => {
    const { container } = render(<ListedBaSheet record={suitUnit("elemental", "flamer")} catalog={catalog} />);
    const attack = container.querySelector('[data-table="Battle armor attack (p. 63)"]');
    expect([...(attack?.querySelectorAll("text") ?? [])].map((t) => t.textContent).slice(-6)).toEqual(["12", "1", "2", "3", "4", "5"]);
    const missiles = container.querySelector('[data-table="Missiles hit (p. 63)"]');
    expect([...(missiles?.querySelectorAll("text") ?? [])].map((t) => t.textContent).slice(-6)).toEqual(["12", "2", "4", "6", "8", "10"]);
    expect(container.querySelector('[data-table="Leg attacks (p. 72)"]')?.textContent).toContain("4-54");
    expect(container.querySelector('[data-table="Swarm attacks (p. 72)"]')?.textContent).toContain("1-310");
  });
  it("shows the Undine's torpedo rack and its page, and states the suit's facts as text", () => {
    const { container } = render(<ListedBaSheet record={suitUnit("undine")} catalog={catalog} />);
    expect(container.textContent).toContain("Torpedo rack");
    expect(container.textContent).toContain("(p. 66)");
    expect(listedBaFacts(suitUnit("elemental", "flamer", { troopers: 3 }), catalog).slice(0, 2)).toEqual([
      "Elemental, Clan technology, 3 of 5 troopers",
      "Movement 3 Jump / 1 Ground; armor 10 points and the trooper's own; Gunnery 4",
    ]);
  });
});

describe("the sheet pages", () => {
  it("show the platoon sheet under the edition, and the construction sheet under a current one", async () => {
    await (await openInfantryStorage()).save(platoonUnit("foot-rifle"));
    await (await openInfantryStorage()).save({ ...newInfantryRecord({ editionId: TW }), id: "i2", name: { chassis: "Plain", model: "" } });
    for (const [id, listed] of [["i1", true], ["i2", false]] as const) {
      const router = createMemoryRouter([{ path: INFANTRY_SHEET, element: <InfantrySheetPage /> }], { initialEntries: [`${INFANTRY_SHEET}?id=${id}`] });
      const { container, unmount } = render(<RouterProvider router={router} />);
      await waitFor(() => expect(container.querySelector("svg.bt-sheet")).not.toBeNull());
      expect(container.querySelector("[data-box]") !== null).toBe(listed);
      unmount();
    }
  });
  it("show the suit sheet under the edition, and the construction sheet under a current one", async () => {
    await (await openBaStorage()).save(suitUnit("elemental", "flamer"));
    await (await openBaStorage()).save({ ...newBaRecord({ weightClass: "medium", chassis: "Plain" }, TW), id: "b2" });
    for (const [id, listed] of [["b1", true], ["b2", false]] as const) {
      const router = createMemoryRouter([{ path: BA_SHEET, element: <BaSheetPage /> }], { initialEntries: [`${BA_SHEET}?id=${id}`] });
      const { container, unmount } = render(<RouterProvider router={router} />);
      await waitFor(() => expect(container.querySelector("svg.bt-sheet")).not.toBeNull());
      expect(container.querySelector("[data-trooper]") !== null).toBe(listed);
      unmount();
    }
  });
});

