import { describe, expect, it } from "vitest";
import { DEFAULT_RULESET, availableUnder, withExtension } from "../rules/extensions";
import { GENEMODS, INTOXICANTS, PERSONAL_GEAR, carriedKit } from "./kit";

describe("the personal kit, genemods and intoxicants", () => {
  it("carries every name the equipment note used to call fluff", () => {
    const ids = PERSONAL_GEAR.map((item) => item.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        "guard-exosuit",
        "combat-knife",
        "armoured-formalwear",
        "field-medical-kit",
        "guard-drone",
        "shackled-ai",
        "emergency-oxygen",
        "imperial-standard-rations",
      ]),
    );
    expect(GENEMODS.map((mod) => mod.id)).toEqual(
      expect.arrayContaining([
        "enhanced-reflexes",
        "enhanced-coordination",
        "enhanced-health",
        "enhanced-intelligence",
        "enhanced-nmda-receptors",
        "toxin-neutralising-protein",
        "enhanced-adrenal-gland",
        "telomere-lengthening",
      ]),
    );
    expect(INTOXICANTS.map((item) => item.id)).toEqual(
      expect.arrayContaining(["spike", "unprocessed-flowers", "tuk-veer", "death-root"]),
    );
  });

  it("cites a chapter for every entry", () => {
    for (const entry of [...PERSONAL_GEAR, ...GENEMODS, ...INTOXICANTS]) {
      expect(entry.chapter, entry.id).toBeDefined();
      expect(entry.effect.length, entry.id).toBeGreaterThan(0);
    }
  });

  it("gives every proposal a real effect rather than a shrug", () => {
    for (const entry of [...GENEMODS, ...INTOXICANTS]) {
      expect(entry.proposal, entry.id).toBe(true);
      expect(entry.effect, entry.id).not.toMatch(/no effect|not modelled|fluff/i);
    }
  });

  it("hides the kit when field-kit is switched off", () => {
    const off = withExtension(DEFAULT_RULESET, "field-kit", false);
    expect(availableUnder(PERSONAL_GEAR, off).some((item) => item.id === "combat-knife")).toBe(
      false,
    );
    expect(availableUnder(GENEMODS, off)).toHaveLength(GENEMODS.length);
  });

  it("loads a carried kit by id and skips the unknown", () => {
    expect(carriedKit(["combat-knife", "not-a-thing"]).map((item) => item.id)).toEqual([
      "combat-knife",
    ]);
  });
});
