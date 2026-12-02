import { describe, expect, it } from "vitest";
import { PILOT_RACES, traitsFor } from "./pilots";

/** Canon: every LeShaii is a psycher, and the sense cannot be switched off (chs. 27, 110). */
describe("the psycher trait", () => {
  it("belongs to the LeShaii and says what it does at the table", () => {
    const psycher = traitsFor("leshii").find((trait) => trait.id === "psycher");
    expect(psycher).toBeDefined();
    expect(psycher?.name).toBe("Psycher");
    expect(psycher?.proposal).toBe(true);
    // The mechanic has to name a range and a cost, or it is flavour text.
    expect(psycher?.effect).toMatch(/6 hexes/);
    expect(psycher?.effect).toMatch(/Piloting check/);
  });

  it("is not handed to the other peoples", () => {
    for (const race of PILOT_RACES) {
      if (race.id === "leshii") continue;
      expect(race.traits.some((trait) => trait.id === "psycher")).toBe(false);
    }
  });

  it("keeps the LeShaii off cybernetics, which is why the trait costs them the lace", () => {
    const interfaceTrait = traitsFor("leshii").find(
      (trait) => trait.id === "psionic-interface",
    );
    expect(interfaceTrait?.effect).toMatch(/Cannot take cybernetics/);
  });
});
