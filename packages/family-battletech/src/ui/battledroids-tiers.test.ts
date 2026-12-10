// Battledroids' three tiers (plan `battledroids`, task 7; audit s. 7.1): Basic (pp. 1-6), Advanced (pp. 7-13) and Expert (pp. 14-25, every section optional),
// with the Basic Game Statistics table of p. 6 for the ten droids it lists. The tier a record is built at is kept on the record and shown on its sheet; a
// record with none saved is an Expert one, since the design chapter (pp. 23-25) belongs to the Expert game.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { BASIC_STATISTICS, tierOf } from "../data/battledroids-tiers";
import { rulesetOf } from "../data/rulesets";
import TierPanel from "./editor/TierPanel";
import { sheetFacts } from "./sheet/facts";
import { loadCatalog } from "../rules/catalog";
import type { Catalog } from "../rules/catalog";
import { copyToEdition } from "../rules/copy-edition";
import { bipedRecord, mount } from "../rules/fixtures";
import { editRecord } from "../rules/mech";
import type { MechRecord } from "../rules/mech";

const EDITION = "battledroids";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
afterEach(cleanup);

const walker = (patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  mounts: [mount("ml", "medium-laser-is", "RA", 0)],
  ...patch,
});

describe("the three tiers", () => {
  it("are Basic, Advanced and Expert, on the pages the book prints them, the Expert sections all optional", () => {
    const tiers = rulesetOf(EDITION).rules?.tiers;
    expect(tiers?.rows.map((row) => [row.id, row.label, row.pages, row.optional === true])).toEqual([
      ["basic", "Basic", "pp. 1-6", false],
      ["advanced", "Advanced", "pp. 7-13", false],
      ["expert", "Expert", "pp. 14-25", true],
    ]);
    expect(tiers?.rows.every((row) => row.adds.length > 20)).toBe(true);
    expect(tiers?.statistics.page).toBe(6);
  });
});

describe("the Basic Game Statistics table of p. 6", () => {
  it("lists ten droids, figure for figure, with the two names the book misspells kept as printed", () => {
    expect(BASIC_STATISTICS.map((row) => [row.droid, row.printed ?? row.droid, row.move, row.jump, row.armor, row.contact, row.short, row.medium, row.long])).toEqual([
      ["Stinger", "Stinger", 6, 6, 5, 3, 6, 5, null],
      ["Wasp", "Wasp", 6, 6, 5, 3, 6, 5, null],
      ["Shadow Hawk", "Shawdow Hawk", 5, 3, 9, 7, 7, 9, 6],
      ["Phoenix Hawk", "Phoenix Hawk", 6, 6, 8, 7, 11, 10, 6],
      ["Griffin", "Griffin", 5, 6, 8, 7, 7, 9, 9],
      ["Archer", "Archer", 4, null, 11, 8, 7, 15, 12],
      ["Crusader", "Crusader", 4, null, 10, 8, 11, 16, 10],
      ["Warhammer", "Warhammer", 4, null, 9, 8, 16, 16, 11],
      ["Rifleman", "Riffleman", 4, null, 7, 7, 14, 14, 14],
      ["Marauder", "Marauder", 4, null, 10, 9, 16, 16, 12],
    ]);
  });
});

describe("the tier a record is built at", () => {
  it("is kept on the record, and a record with none is an Expert one", () => {
    expect(tierOf(walker())).toBe("expert");
    expect(tierOf(walker({ tier: "basic" }))).toBe("basic");
    // An id the book does not print is not a tier.
    expect(tierOf(walker({ tier: "master" }))).toBe("expert");
  });

  it("is shown on the sheet, with the Basic figures of a droid the table lists", () => {
    expect(sheetFacts(walker(), catalog).tier).toBe("Tier: Expert (pp. 14-25)");
    const griffin = walker({ tier: "basic", name: { chassis: "Griffin", model: "GRF-2N" } });
    expect(sheetFacts(griffin, catalog).tier).toBe("Tier: Basic (pp. 1-6). Basic Game Statistics, p. 6: move 5, jump 6, armor 8, damage 7 contact, 7 short, 9 medium, 9 long");
    // A droid the table does not list has the tier and no figures.
    expect(sheetFacts(walker({ tier: "basic" }), catalog).tier).toBe("Tier: Basic (pp. 1-6)");
  });

  it("goes when the record is copied to an edition with no tiers", () => {
    const out = copyToEdition(walker({ tier: "advanced" }), "total-warfare", catalog);
    expect(out.record.tier).toBeUndefined();
  });
});

describe("the tier panel", () => {
  it("offers the three tiers, saves the one chosen, and shows the Basic table under Basic", () => {
    const edits: MechRecord[] = [];
    const record = walker();
    const onEdit = (change: (draft: MechRecord) => void) => edits.push(editRecord(record, change));
    render(createElement(TierPanel, { record, onEdit }));
    expect(screen.getAllByRole("radio").map((radio) => (radio as HTMLInputElement).value)).toEqual(["basic", "advanced", "expert"]);
    expect((screen.getByRole("radio", { name: /Expert/ }) as HTMLInputElement).checked).toBe(true);
    expect(screen.getByText(/every section is optional/i)).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: /Basic/ }));
    expect(edits[0]?.tier).toBe("basic");
    cleanup();
    render(createElement(TierPanel, { record: edits[0] ?? record, onEdit }));
    expect(screen.getByRole("table").textContent).toContain("Stinger");
    expect(screen.getAllByRole("row")).toHaveLength(11);
  });

  it("shows nothing for an edition with no tiers", () => {
    const { container } = render(createElement(TierPanel, { record: { ...walker(), editionId: "second-edition" }, onEdit: () => undefined }));
    expect(container.textContent).toBe("");
  });
});
