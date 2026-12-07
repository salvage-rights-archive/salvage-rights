// The Alternative Munitions Table's modifiers (TO:AUE p. 198), added to a bin's own ammunition BV (owner ruling 2026-12-07, as Mordel and MegaMekLab do).
import { describe, expect, it } from "vitest";
import { munitionModifier } from "./bv";

describe("the Alternative Munitions Table modifier of a bin", () => {
  it("comes from the munition row, or from the munition word a Mordel file tags a standard bin with", () => {
    expect(munitionModifier({ id: "ammo-tandem-charge-srm-is" }, "Tandem-Charge SRM Ammo", "total-warfare")).toBe(1);
    expect(munitionModifier({ id: "ammo-srm-6-is" }, "SRM 6 (Ammo 7) [Tandem Charge]", "total-warfare")).toBe(1);
    expect(munitionModifier({ id: "ammo-flamer-inferno-fuel-is" }, "Fluid Gun (Ammo 20) [Inferno]", "total-warfare")).toBe(2);
    expect(munitionModifier({ id: "ammo-ac-10-is" }, "Autocannon/10 (Ammo 5) [Tracer]", "total-warfare")).toBe(0.25);
    expect(munitionModifier({ id: "ammo-srm-6-is" }, "SRM 6 (Ammo 15)", "total-warfare")).toBe(0);
  });
  it("gives armor-piercing its 0.2 only on a mortar's ammunition", () => {
    expect(munitionModifier({ id: "ammo-ac-10-is" }, "Autocannon/10 (Ammo 5) [Armor-Piercing]", "total-warfare")).toBe(0);
    expect(munitionModifier({ id: "ammo-mortar-armor-piercing-shaped-charge-is" }, "Armor-Piercing Mortar Ammo", "total-warfare")).toBe(0.2);
  });
  it("adds nothing for a munition the Core Rulebook prints (errata v0.2 p. 1)", () => {
    expect(munitionModifier({ id: "ammo-caseless-ac-is" }, "Caseless AC Ammo", "bcr-tm")).toBe(0);
    expect(munitionModifier({ id: "ammo-caseless-ac-is" }, "Caseless AC Ammo", "total-warfare")).toBe(1);
  });
});
