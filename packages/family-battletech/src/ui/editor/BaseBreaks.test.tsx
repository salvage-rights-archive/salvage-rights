// The "What the base changes break" panel, shared by every Omni editor (rules/omni-core.ts `brokenBy`): when the changes to the base break nothing, it says only that; the line that tells the player to fix
// each configuration or undo the base change belongs to the case where something is broken.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { hephaestusChassis } from "../../rules/vehicle/fixtures";
import { vehicleOmni } from "../../rules/vehicle/omni";
import { BaseBreaks } from "./OmniBar";

afterEach(cleanup);
const catalog = await loadCatalog();
const FIX_OR_UNDO = "Nothing was changed in the configurations; fix each one or undo the base change.";

describe("What the base changes break", () => {
  it("says only that nothing is broken when the base change breaks nothing, and does not tell the player to fix anything", () => {
    const before = hephaestusChassis(catalog);
    // A slower cruise lightens the engine; the pods fit as they did.
    const after = { ...before, base: { ...before.base, cruise: before.base.cruise - 1 } };
    render(<BaseBreaks family={vehicleOmni} before={before} after={after} catalog={catalog} />);
    expect(screen.getByRole("status").textContent).toBe("The changes to the base break nothing in any configuration.");
    expect(screen.queryByText(FIX_OR_UNDO)).toBeNull();
    expect(screen.queryByText(/fix each one/)).toBeNull();
  });

  it("keeps the fix-or-undo line when something is broken, with what each configuration lost", () => {
    const before = hephaestusChassis(catalog);
    // A faster cruise makes a heavier engine, so the Prime's pods no longer fit.
    const after = { ...before, base: { ...before.base, cruise: before.base.cruise + 2 } };
    render(<BaseBreaks family={vehicleOmni} before={before} after={after} catalog={catalog} />);
    expect(screen.getByRole("status").textContent).toMatch(/^The changes to the base break 1 configuration of 1\.$/);
    expect(screen.getByText(FIX_OR_UNDO)).toBeTruthy();
  });

  it("shows nothing at all while the base is as it was saved", () => {
    const before = hephaestusChassis(catalog);
    const { container } = render(<BaseBreaks family={vehicleOmni} before={before} after={before} catalog={catalog} />);
    expect(container.textContent).toBe("");
  });
});
