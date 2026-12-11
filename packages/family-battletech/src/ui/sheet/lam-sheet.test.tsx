// A Land-Air 'Mech's sheets: the first names the AirMech and fighter figures under its Movement Points, the second page gives each mode's figures and the book's text,
// per book (The BattleTech Manual, the Compendium, Interstellar Operations: Alternate Eras, or the Compendium's rules borrowed and marked apocryphal).
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { bipedRecord, mount } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import LamModesPanel from "../editor/LamModesPanel";
import RecordSheet from "./RecordSheet";

afterEach(cleanup);
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const lam = (editionId: string | undefined, configuration: "lam" | "bimodal-lam" | "biped" = "lam"): MechRecord => ({
  ...bipedRecord({ ...(editionId === undefined ? {} : { editionId }), techBase: "inner-sphere", tons: 50, configuration }),
  chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 250 } },
  mounts: Array.from({ length: 5 }, (_, i) => mount(`jj${String(i)}`, "jump-jet-is", "LL", i + 1)),
});
const drawn = (record: MechRecord) => render(<RecordSheet record={record} catalog={catalog} />).container;

describe("a Land-Air 'Mech's second sheet", () => {
  it("under the current rules gives each mode's figures and the page, and the Phoenix Hawk's worked numbers", () => {
    const page = drawn(lam(undefined)).querySelector(".bt-lampage");
    expect(page).not.toBeNull();
    const air = page?.querySelector('[data-lam-mode="AirMech"]')?.textContent ?? "";
    expect(air).toContain("Cruise15");
    expect(air).toContain("Flank23");
    const fighter = page?.querySelector('[data-lam-mode="Fighter"]')?.textContent ?? "";
    expect(fighter).toContain("Safe Thrust5");
    expect(fighter).toContain("Maximum Thrust8");
    expect(fighter).toContain("Fuel points80");
    expect(fighter).toContain("Structural integrity16");
    expect(page?.querySelector("[data-lam-source]")?.textContent).toBe("The rules of Interstellar Operations: Alternate Eras.");
  });

  it("names the AirMech and fighter figures on the first sheet under Movement Points", () => {
    const text = [...drawn(lam(undefined)).querySelectorAll("svg.bt-sheet text")].map((t) => t.textContent);
    expect(text).toContain("AirMech Walking 2, Running 3, Cruise 15, Flank 23");
    expect(text).toContain("Fighter Safe Thrust 5, Maximum Thrust 8");
  });

  it("under the Manual keeps to its figures: 30 fuel, no bombs, no flank", () => {
    const page = drawn(lam("manual-1987")).querySelector(".bt-lampage");
    const fighter = page?.querySelector('[data-lam-mode="Fighter"]')?.textContent ?? "";
    expect(fighter).toContain("Fuel points30");
    expect(fighter).toContain("Bombsnone");
    expect(page?.querySelector('[data-lam-mode="AirMech"]')?.textContent).not.toContain("Flank");
    expect(page?.querySelector("[data-lam-source]")?.textContent).toBe("The rules of The BattleTech Manual: The Rules of Warfare.");
  });

  it("under a later book without rules of its own says the 'Mech is apocryphal and whose rules it uses", () => {
    const page = drawn(lam("fourth-edition")).querySelector(".bt-lampage");
    expect(page?.querySelector("[data-lam-source]")?.textContent).toContain("apocryphal here and uses the rules of The BattleTech Compendium");
  });

  it("a bimodal LAM has no AirMech block, and a plain 'Mech has no second sheet", () => {
    expect(drawn(lam(undefined, "bimodal-lam")).querySelector('[data-lam-mode="AirMech"]')).toBeNull();
    expect(drawn(lam(undefined, "biped")).querySelector(".bt-lampage")).toBeNull();
  });
});

// The AirMech movement line, in every place a figure is shown, for each book: the editor's panel, the sheet's drawing and its hidden text.
describe("the AirMech movement line, per edition (a 50-ton LAM walking 5, running 8, jumping 5)", () => {
  const CASES: [string, string | undefined, string][] = [
    ["The BattleTech Manual (walk and run each a third, jump times 3)", "manual-1987", "AirMech Walking 2, Running 3, Jumping 15"],
    ["The BattleTech Compendium (run from the AirMech walk, jump times 3)", "compendium-1990", "AirMech Walking 2, Running 3, Jumping 15"],
    ["Interstellar Operations: Alternate Eras (Cruise and Flank)", undefined, "AirMech Walking 2, Running 3, Cruise 15, Flank 23"],
    ["a later book borrowing the Compendium's (apocryphal)", "fourth-edition", "AirMech Walking 2, Running 3, Jumping 15"],
  ];
  it.each(CASES)("%s", (_name, edition, line) => {
    const record = lam(edition);
    const container = drawn(record);
    expect([...container.querySelectorAll("svg.bt-sheet text")].map((t) => t.textContent)).toContain(line);
    const hidden = [...container.querySelectorAll(".bt-sheet-text dt")].find((dt) => dt.textContent === "AirMech movement");
    expect(hidden?.nextElementSibling?.textContent).toBe(line.replace("AirMech ", ""));
    const { container: panel } = render(<LamModesPanel record={record} catalog={catalog} />);
    const air = panel.querySelector('[data-lam-mode="AirMech"]');
    for (const part of line.replace("AirMech ", "").split(", ")) {
      const [label, value] = part.split(" ");
      const row = [...(air?.querySelectorAll("tr") ?? [])].find((tr) => tr.querySelector("th")?.textContent === label);
      expect(row?.querySelector("td")?.textContent, `${edition ?? "current"} ${label}`).toBe(value);
    }
  });
  it("a bimodal LAM has the fighter line alone", () => {
    const hidden = [...drawn(lam(undefined, "bimodal-lam")).querySelectorAll(".bt-sheet-text dt")].map((dt) => dt.textContent);
    expect(hidden).not.toContain("AirMech movement");
    expect(hidden).toContain("Fighter movement");
  });
});
