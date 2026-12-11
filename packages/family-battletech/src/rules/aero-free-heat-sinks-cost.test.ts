// What a fighter or craft pays for heat sinks, edition by edition, against each book's own cost chart (page images read). The units are made up.
//   The BattleTech Manual (1987) p. 85, Aerospace Fighter and Conventional Aircraft charts: "2,000 per each over 10" (the aircraft: over 10 if Fusion, each if ICE).
//   The BattleTech Compendium (1990) p. 131: normal sinks 2,000 each over 10 (aircraft: over 10 if Fusion, each if ICE); double sinks 6,000 each, "including 10 that come with engine".
//   AeroTech 2 p. 52 and AeroTech 2: Revised Edition p. 78: 2,000 each, 6,000 double, for "All Craft"; both worked Eisensturm examples (Revised p. 79) charge all 11 of its double sinks.
//   TechManual p. 283: 2,000 or 6,000 x "Total Number of Heat Sinks".
import { describe, expect, it } from "vitest";
import { newAeroRecord } from "./aero";
import type { AeroRecord } from "./aero";
import { aeroCost } from "./aero-bv";
import { loadCatalog } from "./catalog";
import { eachRow } from "./each-row";

const catalog = await loadCatalog();

function fighter(editionId: string, f: { type?: "aerospace-fighter" | "conventional-fighter"; engine?: string; sinks: "single" | "double"; added: number }): AeroRecord {
  const base = newAeroRecord({ id: "f", unitType: f.type ?? "aerospace-fighter", tons: 50, safeThrust: 5, year: 3025 }, editionId);
  return { ...base, ...(f.engine === undefined ? {} : { engine: { type: f.engine } }), heatSinks: { type: f.sinks, count: f.added } };
}
const sinks = (record: AeroRecord) => aeroCost(record, catalog)?.lines.find((l) => l.label === "Heat sinks")?.cost;

describe("heat sinks in an aerospace fighter's cost: the engine's free ten", () => {
  eachRow(["manual-1987", "compendium-1990"])("%s: a single sink is charged only over the ten the engine gives", (edition) => {
    expect([sinks(fighter(edition, { sinks: "single", added: 0 })), sinks(fighter(edition, { sinks: "single", added: 2 }))]).toEqual([0, 4_000]);
  });
  it("the Compendium charges every double sink, the engine's ten included (p. 131)", () => {
    expect([sinks(fighter("compendium-1990", { sinks: "double", added: 0 })), sinks(fighter("compendium-1990", { sinks: "double", added: 2 }))]).toEqual([60_000, 72_000]);
  });
  eachRow(["aerotech2", "aerotech2-revised", "tw-tm-so"])("%s: every sink counts, the free ten included", (edition) => {
    expect([sinks(fighter(edition, { sinks: "single", added: 2 })), sinks(fighter(edition, { sinks: "double", added: 1 }))]).toEqual([24_000, 66_000]);
  });
});

describe("heat sinks in a conventional fighter's cost", () => {
  eachRow(["manual-1987", "compendium-1990"])("%s: a fusion engine's ten are free and an ICE engine pays for every sink", (edition) => {
    const cf = (engine: string, added: number) => sinks(fighter(edition, { type: "conventional-fighter", engine, sinks: "single", added }));
    expect([cf("standard", 2), cf("ice", 3)]).toEqual([4_000, 6_000]);
  });
});
