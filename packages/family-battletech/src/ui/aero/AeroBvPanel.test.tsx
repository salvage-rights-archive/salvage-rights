import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { sheetProfileFor } from "../../data/aero-sheet";
import { newAeroRecord } from "../../rules/aero";
import { loadCatalog } from "../../rules/catalog";
import AeroBvPanel from "./AeroBvPanel";
import { fighterFacts } from "./sheet/facts";

afterEach(cleanup);
const catalog = await loadCatalog();

const fighter = (editionId: string) => ({
  ...newAeroRecord({ id: "f", unitType: "aerospace-fighter", tons: 50, safeThrust: 6, year: 3050 }, editionId),
  mounts: [{ id: "m1", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "NO" }],
});

describe("the AeroTech Battle Value and cost panel", () => {
  it("an AeroTech 2 fighter with an item we cannot value shows 'at least' in the panel and leaves the sheet's BV field blank", () => {
    // The Master Rules value no bomb of the Thunder family, so a fighter that carries one has a Battle Value of at least.
    const record = { ...fighter("aerotech2"), mounts: [{ id: "m1", equipmentId: "bomb-thunder-fascam-is", name: "Thunder (FASCAM) Bomb", arc: "NO" }] };
    render(<AeroBvPanel record={record} catalog={catalog} />);
    expect(screen.getByTestId("bv-total").textContent).toMatch(/^at least \d/);
    const profile = sheetProfileFor(record.editionId, record.unitType);
    if (!profile) throw new Error("no AeroTech 2 sheet");
    expect(fighterFacts(record, catalog, profile).bv).toBe("");
  });

  it("keeps the words Battle Value for an AeroTech 2 record, which has its own system, and says BV2 only for the current edition", () => {
    const old = render(<AeroBvPanel record={fighter("aerotech2")} catalog={catalog} />);
    expect(old.container.querySelector("h2")?.textContent).toBe("Battle Value and cost");
    expect(old.container.querySelector("h3")?.textContent).toBe("Battle Value");
    expect(old.container.textContent).not.toContain("BV2");
    cleanup();
    const current = render(<AeroBvPanel record={fighter("tw-tm-so")} catalog={catalog} />);
    expect(current.container.querySelector("h2")?.textContent).toBe("BV2 (Battle Value 2) and cost");
  });

  it("is not there at all for AeroTech (1986), which prints no Battle Value", () => {
    const { container } = render(<AeroBvPanel record={fighter("aerotech-1986")} catalog={catalog} />);
    expect(container.innerHTML).toBe("");
  });
});
