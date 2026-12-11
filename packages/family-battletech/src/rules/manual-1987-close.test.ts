// The two figures task 8 closes for The BattleTech Manual (plan `manual-1987-plan.md`, task 8), both read on the page images: the conventional
// vehicle flamer's weight (p. 45 prints a row of 5 tons, corrected to the .5 of every later book) and the heat sinks an engine hides (p. 79's worked
// Merlin: a 240 engine hides 9 of 18, so 9 need slots; the vehicle chapter's "ten built into them", p. 80, is the vehicle rule).
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { newRecord } from "./mech";

const EDITION = "manual-1987";
const TW = "total-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the conventional vehicle flamer's weight (p. 45)", () => {
  it("weighs .5 ton, corrected from the original print's 5 (no decimal point on the page image; no errata exists for the Manual)", () => {
    // p. 45's row: Vehicle Flamer (conventional), heat 3, damage 2, ranges 1/2/3, "5" tons, 20 shots a ton. Every later book prints .5 t, so the
    // misprint is fixed for this edition too (owner rule: a misprint with no errata is corrected, with the note "Corrected from the original print").
    expect(catalog.rowFor("vehicle-flamer-is", EDITION)?.tons).toBe(0.5);
    expect(catalog.rowFor("vehicle-flamer-is", TW)?.tons).toBe(0.5);
  });
});

describe("the sinks an engine hides (p. 79 against p. 80)", () => {
  /** The free sinks the engine cannot hold, which wait for a slot: the ten free sinks less the floor of the rating over 25. */
  const waiting = (tons: number, walk: number): number => {
    const record = newRecord({ chassis: "Merlin", model: "", tons, walk, techBase: "inner-sphere", configuration: "biped", year: null }, EDITION, "close");
    return record.mounts.filter((mount) => mount.equipmentId === "heat-sink-is").length;
  };

  it("hides the lesser of ten and the rating over 25, as the Merlin's 18 sinks on a 240 engine show: 9 need slots", () => {
    // The Merlin's 60 tons at 4 MP give a 240 engine, which holds 9: of its 18 sinks 9 wait for slots (p. 79), and 1 of its free ten waits.
    expect(waiting(60, 4)).toBe(1);
    // A 200 engine holds 8, so two of the free ten wait.
    expect(waiting(50, 4)).toBe(2);
    // The ten free sinks of a 250 or larger engine all sit in the engine.
    expect(waiting(50, 5)).toBe(0);
  });
});
