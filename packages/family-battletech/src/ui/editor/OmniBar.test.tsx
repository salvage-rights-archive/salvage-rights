import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_RULES } from "../../data/master-rules";
import { loadCatalog } from "../../rules/catalog";
import { gladiator } from "../../rules/fixtures";
import { mechOmni } from "../../rules/omni";
import type { OmniChassis } from "../../rules/omni";
import { CompareView, MECH_COMPARE, mechCompareNote } from "./OmniBar";

afterEach(cleanup);

const rowLabels = () => screen.getAllByRole("rowheader").map((h) => h.textContent);
const view = async (chassis: OmniChassis) => render(<CompareView family={mechOmni} chassis={chassis} columns={MECH_COMPARE} note={mechCompareNote(chassis.editionId)} catalog={await loadCatalog()} />);

describe("The OmniMech comparison table", () => {
  it("has a rules level row, and says so in its caption, under an edition that asks for levels", async () => {
    await view(gladiator());
    expect(rowLabels()).toContain("Rules level");
    expect(screen.getByRole("table").querySelector("caption")?.textContent).toContain("rules level");
  });
  it("has a rules level row under Master Rules, Revised, which has levels of its own", async () => {
    await view({ ...gladiator(), editionId: "master-rules-revised" });
    expect(rowLabels()).toContain("Rules level");
  });
  it("has neither under an edition whose book marks no levels (the ruleset of Master Rules, Revised with its levels turned off)", async () => {
    // No edition is left that marks no levels; the older ones to come will, so the code path is kept by turning the levels off for one run.
    const rules = MASTER_RULES_REVISED_RULES as { levels: unknown };
    const kept = rules.levels;
    rules.levels = false;
    try {
      await view({ ...gladiator(), editionId: "master-rules-revised" });
      expect(rowLabels()).not.toContain("Rules level");
      expect(screen.getByRole("table").querySelector("caption")?.textContent).not.toMatch(/level/i);
    } finally {
      rules.levels = kept;
    }
  });
  it("keeps the 'Mech rows and the Omni factor note", async () => {
    await view(gladiator());
    expect(rowLabels()).toEqual(expect.arrayContaining(["BV2", "Cost (C-bills)", "Pod tons used", "Heat, firing every weapon, of capacity", "Jump MP"]));
    expect(screen.getByText(/Cost includes the Omni factor of 1.25/)).toBeTruthy();
  });
});
