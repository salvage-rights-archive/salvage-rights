// The suit's sheet: its other items on as many lines as they need, and its own note in print.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { newBaRecord } from "../../rules/battlearmor/record";
import type { BaMount, BaRecord } from "../../rules/battlearmor/record";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import BaSheet from "./BaSheet";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
afterEach(cleanup);

const own = (id: string, name: string): BaMount => ({ id, equipmentId: null, name, location: "body", asDesigned: { kg: 5, slots: 1 } });
const suit = (over: Partial<BaRecord>): BaRecord => ({ ...newBaRecord({ weightClass: "heavy", year: 3100, rulesLevel: "fan-made" }, "tw"), ...over });

describe("the battle armor sheet", () => {
  it("wraps a long list of items and counts the same item once", () => {
    const names = ["Extra magazine", "Extra magazine", ...["A", "B", "C", "D", "E", "F"].map((letter) => `Detachable missile pack ${letter}`)];
    const { container } = render(<BaSheet record={suit({ mounts: names.map((name, i) => own(String(i), name)) })} catalog={catalog} />);
    const text = [...container.querySelectorAll("text")].find((node) => node.textContent.startsWith("Other equipment:"));
    expect(text?.textContent).toContain("2 x Extra magazine (Body)");
    expect(text?.querySelectorAll("tspan").length).toBeGreaterThan(1);
    expect(text?.getAttribute("textLength")).toBeNull();
  });

  it("prints the unit's own note, and no box where it has none", () => {
    render(<BaSheet record={suit({ notes: { notes: "Designed by Nobody." } })} catalog={catalog} />);
    expect(screen.getByTestId("sheet-note").textContent).toBe("Designed by Nobody.");
    cleanup();
    render(<BaSheet record={suit({})} catalog={catalog} />);
    expect(screen.queryByTestId("sheet-note")).toBeNull();
  });
});
