// The record sheets of the fixed book entries under BattleTech Master Rules, Revised Edition (FanPro 35000): the platoon's damage strip (p. 62) and the suit's strips and tables (pp. 63, 72, 73),
// each drawn from the entry, and the pages that show them. The current editions keep the sheets they had.
import "fake-indexeddb/auto";
import { cleanup, render, waitFor } from "@testing-library/react";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_UNITS as U } from "../data/master-rules-units";
import { listedUnits, rulesetOf } from "../data/rulesets";
import { loadCatalog } from "../rules/catalog";
import { newListedBattleArmor, newListedInfantry } from "../rules/listed-units";
import { newBaRecord } from "../rules/battlearmor/record";
import type { BaRecord } from "../rules/battlearmor/record";
import { newInfantryRecord } from "../rules/infantry/platoon";
import type { InfantryRecord } from "../rules/infantry/platoon";
import BaSheetPage from "./battlearmor/BaSheetPage";
import ListedBaSheet, { listedBaFacts } from "./battlearmor/ListedBaSheet";
import { BA_SHEET } from "./battlearmor/routes";
import { openBaStorage } from "./battlearmor/storage";
import InfantrySheetPage from "./infantry/InfantrySheetPage";
import ListedInfantrySheet, { bandRows, listedInfantryFacts } from "./infantry/ListedInfantrySheet";
import { INFANTRY_SHEET } from "./infantry/routes";
import { openInfantryStorage } from "./infantry/storage";

const MR = "master-rules-revised";
const TW = "total-warfare";
const catalog = await loadCatalog();
const suit = (id: string) => U.suits!.entries.find((s) => s.id === id)!;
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
  it("prints the price and the BV1 each with its page, from the book's data, and the note on a Clan platoon's figure", () => {
    const { container } = render(<ListedInfantrySheet record={platoonUnit("foot-rifle", { techBase: "clan" })} catalog={catalog} />);
    const texts = [...container.querySelectorAll("text, tspan")].map((t) => t.textContent ?? "");
    expect(texts.some((t) => /^Cost 600,000 C-bills \(p\. 150\); BV1 23 \(p\. 155\)$/.test(t))).toBe(true);
    expect(texts.some((t) => /unscaled/.test(t))).toBe(true);
  });
  it("wraps a long note of the player's inside the sheet, line by line, and keeps its own line breaks", () => {
    const note = `${"A long note that goes on and on about the platoon and what it did. ".repeat(6)}\nSecond paragraph.`;
    const { container } = render(<ListedInfantrySheet record={platoonUnit("foot-rifle", { notes: note })} catalog={catalog} />);
    const lines = [...container.querySelectorAll("[data-notes] tspan")];
    expect(lines.length).toBeGreaterThan(3);
    for (const line of lines) expect(Number(line.getAttribute("x")) + (line.textContent ?? "").length * 24 * 0.55).toBeLessThanOrEqual(1700);
    expect(lines.at(-1)?.textContent).toBe("Second paragraph.");
  });
  it("states the facts as text: the type, troopers, movement, damage, training, price and BV1", () => {
    expect(listedInfantryFacts(platoonUnit("jump-laser", { techBase: "clan", antiMech: true }), catalog)).toEqual([
      "Jump platoon, portable lasers, Clan technology",
      "25 troopers; movement 2 Jump / 1 Ground",
      "Damage 13 at full strength; Gunnery 4; trained against 'Mechs",
      "Range modifiers by hex from 0: 0 -2, 1 0, 2 +2, 3 +4, 4 out, 5 out, 6 out",
      "Cost 12,000,000 C-bills (p. 150); BV1 71 (p. 155)",
      "A Clan platoon of 25 is valued at the printed figure, unscaled (our reading of p. 156, which scales only a battle armor Point or squad).",
      // The edition has rules levels of its own (Level Two and Level Three), so the facts end with the unit's level.
      "Rules level: Level Two.",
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
    cleanup();
    expect(render(<ListedBaSheet record={suitUnit("fenrir", "machine-guns")} catalog={catalog} />).container.querySelectorAll("[data-salvo]")).toHaveLength(0);
  });
  it("draws the boxes each suit's weapons have, not only an SRM-2's: the Fenrir's SRM 4 four, the Purifier's Narc two, the Undine's torpedo one, the Sloth's mines one a trooper", () => {
    const boxes = (record: BaRecord) => {
      const { container } = render(<ListedBaSheet record={record} catalog={catalog} />);
      const found = [...container.querySelectorAll("[data-salvo-group]")].map((g) => [g.getAttribute("data-salvo-group"), g.querySelectorAll("[data-salvo]").length]);
      cleanup();
      return found;
    };
    expect(boxes(suitUnit("fenrir", "srm-4"))).toEqual([["SRM 4", 4]]);
    expect(boxes(suitUnit("purifier", "narc"))).toEqual([["Compact Narc launcher (two salvos)", 2]]);
    expect(boxes(suitUnit("undine"))).toEqual([["Torpedo rack (one salvo, as an LRM 5)", 1]]);
    expect(boxes(suitUnit("sloth"))).toEqual([["Magnetic mine launcher (1 mine a trooper)", 4]]);
    expect(boxes(suitUnit("sloth", undefined, { troopers: 3 }))).toEqual([["Magnetic mine launcher (1 mine a trooper)", 3]]);
    expect(boxes(suitUnit("elemental", "flamer"))).toEqual([["SRM 2", 2]]);
    expect(boxes(suitUnit("kage", "flamer"))).toEqual([]);
  });
  it("draws the leg and swarm tables for a suit that makes those attacks, the leg table alone for the Undine, and neither for the others", () => {
    const tables = (id: string, option?: string) => {
      const { container } = render(<ListedBaSheet record={suitUnit(id, option)} catalog={catalog} />);
      const found = ["Leg attacks (p. 72)", "Swarm attacks (p. 72)", "Swarm hit location (p. 73)"].map((t) => container.querySelector(`[data-table="${t}"]`) !== null);
      cleanup();
      return found;
    };
    expect(tables("elemental", "flamer")).toEqual([true, true, true]);
    expect(tables("undine")).toEqual([true, false, false]);
    for (const id of ["gnome", "fenrir", "kanazuchi", "sloth", "infiltrator-stealth"]) expect([id, ...tables(id, id === "fenrir" ? "srm-4" : undefined)]).toEqual([id, false, false, false]);
  });
  it("puts each field of the unit block in its own text, so that no run of spaces is left to collapse, and labels every armor box with a number (the trooper's own is 0)", () => {
    const { container } = render(<ListedBaSheet record={suitUnit("elemental", "small-laser")} catalog={catalog} />);
    const texts = [...container.querySelectorAll("text, tspan")].map((t) => t.textContent ?? "");
    expect(texts.filter((t) => /\s{2,}/.test(t))).toEqual([]);
    expect(texts).toContain("Gunnery skill: 4");
    expect(texts).toContain("Troopers: 5 of 5");
    expect(texts.some((t) => t.startsWith("Cost 3,500,000 C-bills"))).toBe(true);
    expect(texts.some((t) => t.startsWith("BV1 279"))).toBe(true);
    const labels = [...container.querySelectorAll("[data-trooper='1'] text")].map((t) => t.textContent);
    expect(labels).toEqual(["Trooper 1", "10", "9", "8", "7", "6", "5", "4", "3", "2", "1", "0"]);
  });
  it("wraps every long line inside the sheet: nothing of any suit block, damage column or notes runs past its panel", () => {
    // A line width is estimated as the sheet own helper does, 0.55 of the type size a character; the unit block ends at x 1160, the tables start at 1190 and the sheet ends at 1700.
    for (const entry of U.suits!.entries) {
      for (const option of entry.options) {
        const { container } = render(<ListedBaSheet record={suitUnit(entry.id, option.id)} catalog={catalog} />);
        const over = [...container.querySelectorAll("text")]
          .filter((t) => !t.closest("[data-table]") && !t.hasAttribute("textLength") && t.getAttribute("text-anchor") !== "middle")
          .flatMap((t) => (t.querySelector("tspan") === null ? [{ t, line: t }] : [...t.querySelectorAll("tspan")].map((line) => ({ t, line }))))
          .map(({ t, line }) => {
            const x = Number(line.getAttribute("x") ?? t.getAttribute("x") ?? 0);
            return { text: line.textContent ?? "", x, y: Number(t.getAttribute("y") ?? 0), end: x + (line.textContent ?? "").length * Number(t.getAttribute("font-size") ?? 24) * 0.55 };
          })
          // Inside the unit block (y 250 to 2090, x under 1160) a line has to end by 1160; anywhere else by the sheet edge, 1700.
          .filter((l) => (l.x < 1160 && l.y > 250 && l.y < 2090 ? l.end > 1160 : l.end > 1700) && l.text.length > 0);
        expect([entry.id, option.id, over.map((o) => o.text)]).toEqual([entry.id, option.id, []]);
        cleanup();
      }
    }
  });
  it("breaks a long damage text into lines inside its own column, clear of the range column", () => {
    const { container } = render(<ListedBaSheet record={suitUnit("sylph")} catalog={catalog} />);
    const lines = [...container.querySelectorAll("[data-weapon='2'] [data-col='damage'] tspan")];
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) expect(Number(line.getAttribute("x")) + (line.textContent ?? "").length * 24 * 0.55).toBeLessThanOrEqual(Number(container.querySelector("[data-weapon='2'] [data-col='range']")?.getAttribute("x")) + 1);
    expect(lines.map((l) => l.textContent).join(" ")).toBe("2 a surviving trooper in the target hex, 1 beside it");
  });
  it("shows the TAG note beside the figures, and no note for a suit with no TAG", () => {
    const tagged = render(<ListedBaSheet record={suitUnit("kage", "tag")} catalog={catalog} />);
    expect(tagged.container.textContent).toMatch(/200 is added to its final Battle Value/);
    expect(listedBaFacts(suitUnit("kage", "tag"), catalog).some((f) => /200 is added/.test(f))).toBe(true);
    cleanup();
    expect(render(<ListedBaSheet record={suitUnit("kage", "flamer")} catalog={catalog} />).container.textContent).not.toMatch(/200 is added/);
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
  it("prints the Compendium suit sheet with the book form header: its sheet page and the rules pages as a range", () => {
    const C = "compendium-1990";
    const entry = listedUnits(rulesetOf(C))!.suits!.entries[0]!;
    const record = { ...newListedBattleArmor(C, entry, entry.options[0], "inner-sphere"), id: "c1", name: { chassis: "BattleArmor", model: "" } };
    const { container } = render(<ListedBaSheet record={record} catalog={catalog} />);
    const header = textOf(container, "text").find((text) => text?.includes("the sheets are on"));
    expect(header).toContain("the sheets are on PDF page 145, the rules on pp. 46 to 48");
    expect(header).not.toContain("46 to 46");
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

