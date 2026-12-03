import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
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
  it("has neither under an edition that asks no levels", async () => {
    await view({ ...gladiator(), editionId: "master-rules-revised" });
    expect(rowLabels()).not.toContain("Rules level");
    expect(screen.getByRole("table").querySelector("caption")?.textContent).not.toMatch(/level/i);
  });
  it("keeps the 'Mech rows and the Omni factor note", async () => {
    await view(gladiator());
    expect(rowLabels()).toEqual(expect.arrayContaining(["BV2", "Cost (C-bills)", "Pod tons used", "Heat, firing every weapon, of capacity", "Jump MP"]));
    expect(screen.getByText(/Cost includes the Omni factor of 1.25/)).toBeTruthy();
  });
});
