// The Fourth Edition box's printed slips: no FASA or Catalyst errata covers them (searched: the library's errata folder, the text archive,
// the publisher's errata page), so each design is corrected to what the rules need and its unit says so, naming the printed value.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { fourthEditionReadyMechs } from "./fourth-edition-ready-made";
import { printCorrectionsOf } from "./ready-made-print-corrections";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const note = (model: string) => {
  const mech = fourthEditionReadyMechs(catalog).find((m) => m.name.model === model);
  if (mech === undefined) throw new Error(model);
  return printCorrectionsOf(mech).join(" ");
};

describe("Fourth Edition corrections from the original print", () => {
  it("says what the Panther, Hermes II, Enforcer and Jenner sheets print and what the unit holds", () => {
    expect(note("PNT-9R")).toMatch(/^Corrected from the original print: .*"Endo Steel"/);
    expect(note("HER-2S")).toMatch(/^Corrected from the original print: .*"RI"/);
    expect(note("ENF-4R")).toMatch(/^Corrected from the original print: .*short range as 6/);
    expect(note("JR7-D")).toMatch(/^Corrected from the original print: .*right torso twice/);
  });

  it("has no note on a design whose sheet prints no slip, nor on another edition's record", () => {
    expect(note("COM-2D")).toBe("");
    const other = { ...fourthEditionReadyMechs(catalog)[0]!, editionId: "total-warfare" };
    expect(printCorrectionsOf(other)).toEqual([]);
  });
});
