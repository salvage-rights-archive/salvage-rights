// The record sheets of infantry and battle armor at Level Three under Master Rules, Revised (Maximum Tech, Revised, plan 9, task 13): the LRM platoon's range row of p. 40, the level line, the special equipment of
// pp. 38-42 with the pages of its prices and Battle Value, and a heavy-armor platoon's second box for each trooper. The sheets of Level Two units are as they were.
import "fake-indexeddb/auto";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_UNITS as U } from "../data/master-rules-units";
import { loadCatalog } from "../rules/catalog";
import { newListedBattleArmor, newListedInfantry } from "../rules/listed-units";
import type { BaRecord } from "../rules/battlearmor/record";
import type { InfantryRecord } from "../rules/infantry/platoon";
import ListedBaSheet, { listedBaFacts } from "./battlearmor/ListedBaSheet";
import ListedInfantrySheet, { listedInfantryFacts } from "./infantry/ListedInfantrySheet";

const MR = "master-rules-revised";
const MAXIMUM = "Maximum Tech, Revised";
const catalog = await loadCatalog();
const entry = (id: string) => [...U.platoons.entries, ...U.levelThree!.platoons].find((p) => p.id === id)!;
const platoon = (id: string, patch: Partial<InfantryRecord> = {}, listed: Partial<NonNullable<InfantryRecord["listed"]>> = {}): InfantryRecord => ({
  ...newListedInfantry(MR, entry(id), "inner-sphere", false),
  id: "i1",
  name: { chassis: "Sheet", model: "" },
  rulesLevel: "experimental",
  ...patch,
  listed: { entry: id, ...listed },
});
afterEach(cleanup);

describe("the platoon sheet at Level Three", () => {
  it("draws an LRM platoon's strip with the rifle column's damage and the whole range row of p. 40, hexes 0 to 12", () => {
    const { container } = render(<ListedInfantrySheet record={platoon("foot-lrm")} catalog={catalog} />);
    expect(container.querySelectorAll('[data-box][data-live="true"]')).toHaveLength(28);
    expect(container.querySelector('[data-box="28"] text:nth-of-type(2)')?.textContent).toBe("7");
    const texts = [...container.querySelectorAll("text")].map((t) => t.textContent);
    expect(texts).toEqual(expect.arrayContaining(["12", "+8", "+5"]));
  });
  it("cites Maximum Tech's p. 40 for an LRM platoon's range table, not the Master Rules page", () => {
    const { container } = render(<ListedInfantrySheet record={platoon("foot-lrm")} catalog={catalog} />);
    const titles = [...container.querySelectorAll("text")].map((t) => t.textContent ?? "").filter((t) => t.startsWith("To-hit modifier by range"));
    expect(titles).toEqual([`To-hit modifier by range in hexes (${MAXIMUM}, p. 40)`]);
  });
  it("says in its facts the level, the equipment, and the pages of the cost and the Battle Value", () => {
    const facts = listedInfantryFacts(platoon("foot-rifle", {}, { options: ["ecm", "narc"], narc: 2 }), catalog);
    expect(facts.join(" | ")).toContain("Rules level: Level Three");
    expect(facts.join(" | ")).toContain("Special equipment: ECM suits, Narc launchers (2)");
    expect(facts.join(" | ")).toContain(`${MAXIMUM}, p. 89`);
    expect(facts.join(" | ")).toContain(`${MAXIMUM}, p. 93`);
    // (600,000 + 20,000) x 2 and 23 + 1 + 2.
    expect(facts.join(" | ")).toContain("Cost 1,240,000 C-bills");
    expect(facts.join(" | ")).toMatch(/BV1 26/);
  });
  it("gives a heavy-armor platoon a second box under each trooper's: both are crossed off for one trooper (p. 39)", () => {
    const plain = render(<ListedInfantrySheet record={platoon("foot-rifle")} catalog={catalog} />);
    expect(plain.container.querySelectorAll("[data-armor-box]")).toHaveLength(0);
    cleanup();
    const heavy = render(<ListedInfantrySheet record={platoon("foot-rifle", {}, { options: ["heavy-armor"] })} catalog={catalog} />);
    expect(heavy.container.querySelectorAll("[data-armor-box]")).toHaveLength(28);
  });
  it("says what heavy armor does on its sheet: two boxes a trooper, +1 to the platoon's own to-hit numbers (not to those against it), and no swarm or leg attacks (p. 39, review 9 T10)", () => {
    const facts = listedInfantryFacts(platoon("foot-rifle", {}, { options: ["heavy-armor"] }), catalog).join(" | ");
    expect(facts).toContain("two boxes");
    expect(facts).toMatch(/adds 1 to the platoon's own to-hit numbers/);
    expect(facts).not.toMatch(/against the platoon/);
    expect(facts).toMatch(/no swarm or leg attacks/);
  });
  it("keeps a Level Two platoon's facts as they were: no level line", () => {
    const facts = listedInfantryFacts(platoon("foot-rifle", { rulesLevel: "standard" }), catalog).join(" | ");
    expect(facts).not.toContain("Maximum Tech");
    expect(facts).toContain("Cost 600,000 C-bills (p. 150)");
  });
});

describe("the suit sheet at Level Three", () => {
  const suit = U.suits!.entries.find((s) => s.id === "standard-is")!;
  const unit = (options: string[]): BaRecord => ({ ...newListedBattleArmor(MR, suit, suit.options[0]), id: "b1", name: { chassis: "Squad", model: "" }, rulesLevel: "experimental", listed: { entry: suit.id, option: suit.options[0]!.id, ...(options.length > 0 ? { options } : {}) } });
  it("says a submersible squad's level, equipment and the pages of its price and Battle Value", () => {
    const facts = listedBaFacts(unit(["submersible"]), catalog).join(" | ");
    expect(facts).toContain("Rules level: Level Three");
    expect(facts).toContain("Special equipment: Submersible");
    expect(facts).toContain(`Cost 4,800,000 C-bills (p. 150; ${MAXIMUM}, p. 89)`);
    expect(facts).toContain(`BV1 178 (${MAXIMUM}, p. 93)`);
  });
  it("draws the sheet", () => {
    const { container } = render(<ListedBaSheet record={unit(["submersible"])} catalog={catalog} />);
    expect(container.querySelector("svg")).not.toBeNull();
  });
});
