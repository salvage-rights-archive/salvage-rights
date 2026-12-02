import { describe, expect, it } from "vitest";
import {
  DEFAULT_RULESET,
  EXTENSIONS,
  activeExtensions,
  availableUnder,
  isEnabled,
  withExtension,
} from "./extensions";
import { equipmentFor, weaponsFor } from "./catalog";
import { sampleUnitsFor } from "./data";

describe("the optional-module registry", () => {
  it("starts with every canon module switched on", () => {
    expect(EXTENSIONS.length).toBeGreaterThan(0);
    expect(activeExtensions(DEFAULT_RULESET)).toHaveLength(EXTENSIONS.length);
    expect(isEnabled(undefined, "genemods")).toBe(true);
  });

  it("treats an absent ruleset as the defaults", () => {
    expect(isEnabled(undefined, "support-fire")).toBe(true);
    expect(isEnabled({}, "mines")).toBe(true);
  });

  it("switches one module off without touching the rest", () => {
    const ruleset = withExtension(DEFAULT_RULESET, "mines", false);
    expect(isEnabled(ruleset, "mines")).toBe(false);
    expect(isEnabled(ruleset, "support-fire")).toBe(true);
    expect(activeExtensions(ruleset)).toHaveLength(EXTENSIONS.length - 1);
  });

  it("switches a module back on", () => {
    const off = withExtension(DEFAULT_RULESET, "psionics", false);
    const on = withExtension(off, "psionics", true);
    expect(isEnabled(on, "psionics")).toBe(true);
  });

  it("keeps a dependant off when its requirement is off", () => {
    const ruleset = withExtension(DEFAULT_RULESET, "field-kit", false);
    // Nothing in the registry requires `field-kit` today; the mechanism is what is pinned here.
    const gated = EXTENSIONS.filter((extension) =>
      (extension.requires ?? []).includes("field-kit"),
    );
    for (const extension of gated) expect(isEnabled(ruleset, extension.id)).toBe(false);
  });

  it("hides optional catalogue entries when their module is off", () => {
    const kitOff = withExtension(DEFAULT_RULESET, "field-kit", false);
    expect(weaponsFor(kitOff).some((weapon) => weapon.id === "combat-knife")).toBe(false);
    expect(weaponsFor(DEFAULT_RULESET).some((weapon) => weapon.id === "combat-knife")).toBe(true);
    expect(weaponsFor(kitOff).some((weapon) => weapon.id === "light-laser")).toBe(true);
  });

  it("hides optional fitted equipment and legacy hulls", () => {
    const fittedOff = withExtension(DEFAULT_RULESET, "fitted-equipment", false);
    expect(equipmentFor(fittedOff).some((item) => item.id === "drop-pack")).toBe(false);
    expect(equipmentFor(fittedOff).some((item) => item.id === "plasma-shield-generator")).toBe(
      false,
    );

    const legacyOff = withExtension(DEFAULT_RULESET, "legacy-chassis", false);
    expect(sampleUnitsFor(legacyOff).some((unit) => unit.id === "f2-tagma")).toBe(false);
    expect(sampleUnitsFor(legacyOff).some((unit) => unit.id === "f3-janissary")).toBe(true);
  });

  it("keeps every module documented", () => {
    for (const extension of EXTENSIONS) {
      expect(extension.name.length).toBeGreaterThan(0);
      expect(extension.summary.length).toBeGreaterThan(0);
      expect(extension.without.length).toBeGreaterThan(0);
    }
  });

  it("filters a mixed list and leaves untagged items alone", () => {
    const items = [{ id: "core" }, { id: "optional", extension: "mines" as const }];
    expect(availableUnder(items, DEFAULT_RULESET).map((item) => item.id)).toEqual([
      "core",
      "optional",
    ]);
    expect(
      availableUnder(items, withExtension(DEFAULT_RULESET, "mines", false)).map(
        (item) => item.id,
      ),
    ).toEqual(["core"]);
  });
});
