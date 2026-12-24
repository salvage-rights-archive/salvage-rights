// The Land-Air 'Mech's printed tables on its second sheet, the bay list, the second skill set on the warrior block (IO:AE p. 100) and the extra hit boxes of its record
// sheet, per book.
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { bipedRecord, mount } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import RecordSheet from "./RecordSheet";

afterEach(cleanup);
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const lam = (editionId: string | undefined, configuration: "lam" | "bimodal-lam" | "quad-lam" | "biped" = "lam"): MechRecord => ({
  ...bipedRecord({ ...(editionId === undefined ? {} : { editionId }), techBase: "inner-sphere", tons: 50, configuration }),
  chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 250 } },
  mounts: Array.from({ length: 5 }, (_, i) => mount(`jj${String(i)}`, "jump-jet-is", "LL", i + 1)),
});
const drawn = (record: MechRecord) => render(<RecordSheet record={record} catalog={catalog} />).container;

describe("the LAM tables on the second sheet, per book", () => {
  const tableTitles = (record: MechRecord) => [...drawn(record).querySelectorAll(".bt-lampage [data-lam-table]")].map((t) => t.getAttribute("data-lam-table"));
  it("the current book prints the skill, critical hit, ordnance, hit location, arcs and attacker tables", () => {
    expect(tableTitles(lam(undefined))).toEqual([
      "LAM Skill Table",
      "LAM Critical Hit Table",
      "LAM Bomb Bay Ordnance Table",
      "LAM Bomb Bay Critical Hit Table",
      "LAM Fighter Hit Location Table",
      "LAM Fighter Firing Arcs Table",
      "AirMech Attacker Modifiers Table",
    ]);
  });
  it("the Manual prints three tables and says what it does not print", () => {
    expect(tableTitles(lam("manual-1987"))).toEqual(["Conversion Restriction Table", "Critical Hit Conversion Limitation Table", "Damage Locations (fighter mode)"]);
    expect(drawn(lam("manual-1987")).querySelector("[data-lam-not-printed]")?.textContent).toContain("Bomb bays and bomb ordnance");
  });
  it("the Compendium's tables are used, marked, by a later book that prints none", () => {
    expect(tableTitles(lam("fourth-edition"))).toEqual(tableTitles(lam("compendium-1990")));
  });
  it("lists each bay with its load and what a critical hit does", () => {
    const base = lam(undefined);
    const record: MechRecord = { ...base, mounts: [...base.mounts, { ...mount("b1", "lam-bomb-bay-is", "LT", 1), ordnance: "thunder" }] };
    expect(drawn(record).querySelector("[data-lam-bays]")?.textContent).toContain("ThunderExplodes for 20 points of damage");
  });
});

describe("the warrior block of a Land-Air 'Mech: a second skill set (IO:AE p. 100)", () => {
  const skills = (record: MechRecord) => [...drawn(record).querySelectorAll("svg.bt-sheet [data-skills]")].map((g) => g.textContent);
  it("names BattleMech and Aerospace Gunnery and Piloting under the current rules", () => {
    expect(skills(lam(undefined))).toEqual(["BattleMechGunnery:Piloting:", "AerospaceGunnery:Piloting:"]);
  });
  it("is one set under the Manual, the Compendium and for a plain 'Mech", () => {
    expect(skills(lam("manual-1987"))).toEqual([]);
    expect(skills(lam("compendium-1990"))).toEqual([]);
    expect(skills(lam(undefined, "biped"))).toEqual([]);
  });
});

describe("the LAM weapon table's Aero column (our reading: the fighter firing arc, IO:AE p. 106)", () => {
  const withLaser = (record: MechRecord): MechRecord => ({ ...record, mounts: [...record.mounts, mount("l1", "medium-laser-is", "LA", 0), mount("l2", "medium-laser-is", "CT", 5)] });
  it("heads the column and gives each weapon's arc under the current rules, and says it is our reading", () => {
    const sheet = drawn(withLaser(lam(undefined)));
    const text = [...sheet.querySelectorAll("svg.bt-sheet text")].map((t) => t.textContent);
    expect(text).toContain("Aero");
    expect(text).toContain("LW");
    expect(text).toContain("Nose");
    expect(sheet.querySelector("[data-lam-not-printed]")?.textContent).toContain("Our reading");
  });
  it("is absent under the Manual", () => {
    const text = [...drawn(withLaser(lam("manual-1987"))).querySelectorAll("svg.bt-sheet text")].map((t) => t.textContent);
    expect(text).not.toContain("Aero");
  });
});

describe("the four-legged LAM's modes page", () => {
  it("prints the figures we added, which a player needs at the table; a book's LAM has no such section", () => {
    const house = drawn(lam(undefined, "quad-lam")).querySelector("[data-lam-house]")?.textContent ?? "";
    expect(house).toContain("at most 1 level above the ground");
    expect(house).toContain("at least 5 levels");
    expect(drawn(lam(undefined)).querySelector("[data-lam-house]")).toBeNull();
  });
});

describe("the LAM record sheet's extra hit boxes (IO:AE)", () => {
  const boxes = (record: MechRecord) => [...drawn(record).querySelectorAll("svg.bt-sheet [data-hits]")].map((g) => `${g.getAttribute("data-hits") ?? ""}:${String(g.querySelectorAll("circle").length)}`);
  it("adds Avionics 3, Landing Gear 1, Engine Hits 3 and Structural Integrity under the current rules", () => {
    const got = boxes(lam(undefined));
    expect(got).toContain("Avionics:3");
    expect(got).toContain("Landing Gear:1");
    expect(got).toContain("Engine Hits:3");
    expect(got).toContain("Gyro Hits:2");
    expect(got).toContain("Sensor Hits:2");
    expect(got).toContain("Life Support:1");
    expect(got.some((b) => b.startsWith("Structural Integrity:"))).toBe(true);
  });
  it("a plain 'Mech and the older books add none", () => {
    expect(boxes(lam(undefined, "biped")).join()).not.toContain("Avionics");
    expect(boxes(lam("manual-1987")).join()).not.toContain("Avionics");
  });
});
