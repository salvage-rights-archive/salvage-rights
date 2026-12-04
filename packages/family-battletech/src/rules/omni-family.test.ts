import { describe, expect, it } from "vitest";
import { MECH_TYPES, OMNI_TECHNOLOGY } from "../data/chassis";
import { MASTER_RULES_REVISED_RULES } from "../data/master-rules";
import { AMMUNITION } from "../data/equipment/ammunition";
import { OTHER } from "../data/equipment/other";
import { WEAPONS } from "../data/equipment/weapons";
import { configurationChoices } from "./availability";
import { createCatalog, expand } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, gladiator } from "./fixtures";
import { editRecord } from "./mech";
import { mechAllowed, mechOmni, resolveConfiguration } from "./omni";
import type { MechRecord } from "./mech";

const catalog = createCatalog(expand([...WEAPONS, ...AMMUNITION, ...OTHER]));

describe("the OmniMech family on the shared core", () => {
  const lam = (r: MechRecord) => editRecord(r, (d) => void (d.configuration = "lam"));
  const prime = () => resolveConfiguration(gladiator(), "prime") as MechRecord;

  it("refuses a Land-Air 'Mech in the one predicate, citing IO:AE p. 108", () => {
    const answer = mechOmni.allowed(lam(prime()));
    expect(answer.ok).toBe(false);
    expect(!answer.ok && answer.cite).toEqual({ book: "Interstellar Operations: Alternate Eras", page: 108 });
  });

  it("refuses it in the omni-unit-type check with the same page, and hides it from the body list", () => {
    const finding = runChecks(lam(prime()), catalog).find((f) => f.check === "omni-unit-type");
    expect(finding?.cite?.page).toBe(108);
    const choices = configurationChoices(prime(), "biped").map(([key]) => key);
    expect(choices).toContain("biped");
    expect(choices).not.toContain("lam");
  });

  it("takes the unit's rules level in the one predicate, ready for a custom OmniLAM that is offered from Fan-made up, and answers as it did at every level for now", () => {
    for (const rulesLevel of ["introductory", "standard", "advanced", "experimental", "unlimited"] as const) {
      expect(mechAllowed({ unitType: "omnimech", configuration: "lam", rulesLevel }), rulesLevel).toMatchObject({ ok: false, cite: { page: 108 } });
      expect(mechAllowed({ unitType: "omnimech", configuration: "biped", rulesLevel }), rulesLevel).toEqual({ ok: true });
    }
  });

  it("refuses an IndustrialMech (TechManual p. 64) and allows a biped BattleMech", () => {
    const industrial = mechOmni.allowed(bipedRecord({ unitType: "industrialmech" }));
    expect(!industrial.ok && industrial.cite).toEqual({ book: "TechManual", page: 64 });
    expect(mechOmni.allowed(bipedRecord()).ok).toBe(true);
  });

  it("asks for an Alternate under the current rules and not under Master Rules, Revised (p. 129)", () => {
    expect(mechOmni.alternateCite(prime().editionId)).toEqual({ book: "TechManual", page: 20 });
    expect(MASTER_RULES_REVISED_RULES.omni).toEqual({ page: 129, alternateRequired: false });
  });
});

describe("Omni technology dates", () => {
  it("are Inner Sphere 3052, Clan 2856 and Clan prototype 2854, and the omnimech row reads them", () => {
    expect(OMNI_TECHNOLOGY).toEqual({ availability: [{ from: 3052 }], clanAvailability: [{ from: 2856 }], clanPrototypeYear: 2854 });
    const row = MECH_TYPES.find((r) => r.id === "omnimech");
    expect(row?.availability).toBe(OMNI_TECHNOLOGY.availability);
    expect(row?.clanAvailability).toBe(OMNI_TECHNOLOGY.clanAvailability);
    expect(row?.clanPrototypeYear).toBe(OMNI_TECHNOLOGY.clanPrototypeYear);
  });
});
