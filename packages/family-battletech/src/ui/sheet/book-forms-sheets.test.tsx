// The infantry form of the Manual (p. 93) and the Compendium (p. 144) and the Compendium's BattleArmor sheets (p. 145), drawn for a saved platoon or point.
// Chosen by the record's edition; the other fixed-unit editions keep the sheets they had. Fixtures are made up.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { listedUnits, rulesetOf } from "../../data/rulesets";
import { loadCatalog } from "../../rules/catalog";
import { newListedBattleArmor, newListedInfantry } from "../../rules/listed-units";
import type { BaRecord } from "../../rules/battlearmor/record";
import type { InfantryRecord } from "../../rules/infantry/platoon";
import ListedBaSheet from "../battlearmor/ListedBaSheet";
import ListedInfantrySheet from "../infantry/ListedInfantrySheet";

afterEach(cleanup);
const catalog = await loadCatalog();
const platoon = (edition: string, id: string, patch: Partial<InfantryRecord> = {}): InfantryRecord => {
  const entry = listedUnits(rulesetOf(edition))?.platoons.entries.find((e) => e.id === id);
  if (entry === undefined) throw new Error(`no ${id}`);
  return { ...newListedInfantry(edition, entry, "inner-sphere", false), id: "i1", name: { chassis: "Made-up", model: "Foot" }, ...patch };
};
const point = (patch: Partial<BaRecord> = {}): BaRecord => {
  const suit = listedUnits(rulesetOf("compendium-1990"))?.suits?.entries[0];
  if (suit === undefined) throw new Error("no suit");
  return { ...newListedBattleArmor("compendium-1990", suit, suit.options[0]), id: "b1", name: { chassis: "Made-up", model: "Point" }, ...patch };
};
const texts = (container: HTMLElement, selector: string) => [...container.querySelectorAll(selector)].map((n) => n.textContent ?? "");

describe("the Manual's infantry form (p. 93)", () => {
  it("is six blocks of three rows and a strip numbered 28 down to 1, with the jump mark at 21", () => {
    const { container } = render(<ListedInfantrySheet record={platoon("manual-1987", "foot-rifle")} catalog={catalog} />);
    expect(container.querySelector("svg")?.getAttribute("data-form")).toBe("infantry");
    expect(container.querySelectorAll("[data-strip]")).toHaveLength(6);
    expect(container.querySelectorAll("[data-row]")).toHaveLength(18);
    expect(texts(container, "[data-mark] text")).toEqual(Array(6).fill("↓ Jump Platoons start here"));
    expect(texts(container, '[data-strip="1"] [data-box] text').filter((t) => /^\d+$/.test(t)).slice(0, 3)).toEqual(["28", "27", "26"]);
    expect(texts(container, "text")).toContain("INFANTRY RECORD FORM");
  });

  it("prints the damage rows as the form does, and shades the row of the platoon's weapon in its own block only", () => {
    const { container } = render(<ListedInfantrySheet record={platoon("manual-1987", "foot-laser")} catalog={catalog} />);
    const first = [...container.querySelectorAll('[data-strip="1"] [data-row="laser-srm"] text')].map((t) => t.textContent);
    expect(first.slice(1, 5)).toEqual(["14", "14", "13", "13"]);
    expect(container.querySelectorAll('[data-strip="1"] [data-shaded="true"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-strip="2"] [data-shaded="true"]')).toHaveLength(0);
  });

  it("opens 21 boxes for a jump platoon and crosses the other seven out", () => {
    const { container } = render(<ListedInfantrySheet record={platoon("manual-1987", "jump-rifle")} catalog={catalog} />);
    expect(container.querySelectorAll('[data-strip="1"] [data-box][data-live="true"]')).toHaveLength(21);
    expect(container.querySelectorAll('[data-strip="1"] [data-box][data-live="false"]')).toHaveLength(7);
  });

  it("prints the to-hit table as the form does, the SRM row 2 4 4 6 6 8 8, with a note where p. 37 differs", () => {
    const { container } = render(<ListedInfantrySheet record={platoon("manual-1987", "foot-srm")} catalog={catalog} />);
    const table = container.querySelector('[data-table="Base To-Hit Numbers"]');
    expect(table).not.toBeNull();
    const cells = texts(table as unknown as HTMLElement, "text");
    expect(cells.slice(cells.indexOf("SRM"), cells.indexOf("SRM") + 8)).toEqual(["SRM", "2", "4", "4", "6", "6", "8", "8"]);
    expect(texts(container, "tspan").join(" ")).toMatch(/prints 2 for SRMs at range 0; the table on p\. 37 prints 3/);
  });
});

describe("the Compendium's infantry form (p. 144)", () => {
  it("is four blocks, the to-hit table titled and dashed as that book prints it", () => {
    const { container } = render(<ListedInfantrySheet record={platoon("compendium-1990", "foot-srm")} catalog={catalog} />);
    expect(container.querySelectorAll("[data-strip]")).toHaveLength(4);
    expect(texts(container, "text")).toContain("Infantry Record Form");
    const table = container.querySelector('[data-table="To-Hit Numbers of Infantry Weapons"]');
    const cells = texts(table as unknown as HTMLElement, "text");
    expect(cells.slice(cells.indexOf("SRM Missiles"), cells.indexOf("SRM Missiles") + 8)).toEqual(["SRM Missiles", "3", "4", "4", "6", "6", "8", "8"]);
    expect(cells).toContain("-");
  });
});

describe("the other editions' infantry sheets", () => {
  it("are untouched: the Master Rules' one strip stays", () => {
    const { container } = render(<ListedInfantrySheet record={platoon("master-rules-revised", "foot-rifle")} catalog={catalog} />);
    expect(container.querySelector("[data-strip]")).toBeNull();
    expect(container.querySelectorAll("[data-box]")).toHaveLength(28);
  });
});

describe("the Compendium's BattleArmor sheets (p. 145)", () => {
  it("are ten points of five troopers, eleven boxes to a trooper from 10 to 00, with two salvo boxes", () => {
    const { container } = render(<ListedBaSheet record={point()} catalog={catalog} />);
    expect(container.querySelector("svg")?.getAttribute("data-form")).toBe("battle-armor");
    expect(container.querySelectorAll("[data-point]")).toHaveLength(10);
    expect(container.querySelectorAll("[data-trooper]")).toHaveLength(50);
    expect(texts(container, '[data-point="1"] [data-trooper="1"] text').filter((t) => t.length === 2)).toEqual(["10", "09", "08", "07", "06", "05", "04", "03", "02", "01", "00"]);
    expect(container.querySelectorAll("[data-salvos] rect")).toHaveLength(20);
    expect(texts(container, "text")).toContain("Missile Salvo 1");
  });

  it("crosses out the troopers a squad of three lacks, in the unit's own point only", () => {
    const { container } = render(<ListedBaSheet record={point({ troopers: 3 })} catalog={catalog} />);
    expect(container.querySelectorAll('[data-point="1"] [data-trooper][data-live="false"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-point="2"] [data-trooper][data-live="false"]')).toHaveLength(0);
  });

  it("prints the missile, direct fire, leg, swarm and swarm hit tables, the first and last rows as the page prints them", () => {
    const { container } = render(<ListedBaSheet record={point()} catalog={catalog} />);
    const table = (title: string): string[] => texts(container.querySelector(`[data-table="${title}"]`) as unknown as HTMLElement, "text");
    const missiles = table("BATTLEARMOR MISSILES (2D6)");
    expect(missiles.slice(1, 7)).toEqual(["Roll", "1 (2)", "2 (4)", "3 (6)", "4 (8)", "5 (10)"]);
    expect(missiles.slice(7, 13)).toEqual(["2", "1", "1", "2", "2", "3"]);
    expect(missiles.slice(-6)).toEqual(["12", "2", "4", "6", "8", "10"]);
    expect(table("BATTLEARMOR DIRECT FIRE (2D6)").slice(-6)).toEqual(["12", "1", "2", "3", "4", "5"]);
    expect(table("LEG ATTACKS")).toContain("no attack possible");
    expect(table("SWARM ATTACKS")).toContain("28-22");
    expect(table("SWARM HIT LOCATIONS (2D6)")).toContain("Rear Center Torso");
  });
});
