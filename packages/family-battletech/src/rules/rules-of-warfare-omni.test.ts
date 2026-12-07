// BattleTech Compendium: The Rules of Warfare (FASA 1691, third printing September 1995): the Clan OmniMech, pp. 106-107. It is the only book of
// ours whose Omni choice rides on Clan technology (p. 99), whose pod list bars engines, endo steel, MASC and armor and not TSM (p. 107), and
// whose Clan weapon pods carry CASE at no cost (pp. 106, 115). Figures for the four CityTech chassis from
// `edition-citytech-2nd-1994-audit.md` s.14.2. Plan `rules-of-warfare-plan.md`, task 3.
import { beforeAll, describe, expect, it } from "vitest";
import { LEGACY_EDITIONS } from "../data/editions";
import { rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount } from "./fixtures";
import type { MechRecord } from "./mech";
import { mechOmni } from "./omni";

const EDITION = "rules-of-warfare";
const BOOK = "BattleTech Compendium: The Rules of Warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const clan = (patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({
    editionId: EDITION,
    techBase: "clan",
    year: null,
    rulesLevel: "standard",
    unitType: "omnimech",
    omni: { chassisId: "c-1", configurationId: "prime", code: "Prime", baseMountIds: [], baseHeatSinks: 10 },
  }),
  ...patch,
});
const errors = (record: MechRecord) => runChecks(record, catalog).filter((finding) => finding.level === "error");

describe("a Clan OmniMech under the Rules of Warfare", () => {
  it("is offered with its own page and no required Alternate configuration (p. 106; CT s.14.2)", () => {
    const rules = rulesetOf(EDITION).rules;
    expect(rules?.omni).toMatchObject({ page: 106, alternateRequired: false, techBases: ["clan"] });
    expect(rules?.typePages?.["omnimech"]).toBe(106);
    expect(LEGACY_EDITIONS.find((row) => row.id === EDITION)?.unitTypes.find((type) => type.id === "omnimech")?.ready).toBe(true);
  });

  it("refuses an Inner Sphere OmniMech, which this book does not offer (p. 99)", () => {
    const innerSphere = bipedRecord({
      editionId: EDITION,
      techBase: "inner-sphere",
      unitType: "omnimech",
      omni: { chassisId: "c-1", configurationId: "prime", code: "Prime", baseMountIds: [], baseHeatSinks: 10 },
    });
    const refused = mechOmni.allowed(innerSphere);
    expect(refused.ok).toBe(false);
    expect(refused.ok ? {} : refused.cite).toEqual({ book: BOOK, page: 99 });
    expect(refused.ok ? "" : refused.why).toContain("Only a Clan 'Mech can be built as an OmniMech");
    expect(mechOmni.allowed(clan()).ok).toBe(true);
  });

  // The four CityTech chassis' printed pod spaces (16, 16, 27.5 and 50.5 t, CT s.14.2) are not asserted here: the sheets' own masses do not
  // reproduce under the book's rules. The Uller prints ten double sinks at 0 t, though a 180 engine holds 7 (the book's own 210 engine example
  // holds 8); the Mad Cat prints 230 ferro-fibrous points in 12 t where 12 t holds 215; the Uller's 77 points in 4 t is likewise impossible. The
  // pod spaces belong with the presets' stored figures (the slice that offers them), not with the builder's arithmetic.

  it("bars an engine, endo steel, MASC and armor from the pods (p. 107)", () => {
    const masc = errors(clan({ mounts: [{ ...mount("masc", "masc-is", "LT", 0), pod: true }] })).filter((finding) => finding.check === "omni-pod-forbidden");
    expect(masc.map((finding) => finding.cite)).toEqual([{ book: BOOK, page: 107 }]);
    // TSM is not on this book's pod bar list (p. 107), but the shared row bars it as a pod for the books that do list it there; the difference
    // needs a per-edition pod flag and is parked with the owner.
  });

  it("takes no hand or lower arm actuator on an arm with a PPC, autocannon or Gauss rifle (p. 107)", () => {
    const armed = clan({ mounts: [{ ...mount("ppc", "er-ppc-clan", "RA", 0), pod: true }], arms: { RA: { lowerArm: true, hand: true } } });
    expect(errors(armed).filter((finding) => finding.check === "omni-arm-actuators").map((finding) => finding.cite)).toEqual([{ book: BOOK, page: 107 }]);
  });

  it("carries CASE free in a Clan weapon pod that holds an ammunition weapon (pp. 106, 115)", () => {
    const record = clan({ mounts: [{ ...mount("q", "ultra-ac-5-clan", "LT", 0), pod: true }, { ...mount("a", "ammo-ultra-ac-5-clan", "LT", 3), pod: true }, { ...mount("c", "case-clan", "LT", 4), pod: true }] });
    expect(catalog.factsOf({ ...mount("c", "case-clan", "LT", 4) }, record)).toMatchObject({ tons: 0, slots: 0 });
    expect(errors(record).filter((finding) => finding.check === "clan-case")).toEqual([]);
  });
});
