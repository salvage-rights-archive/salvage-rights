// Other tools' names for our rows: the hand-kept table read first, and every name a row goes by. Made-up records only.
import { describe, expect, it } from "vitest";
import { altNamesOf, altRow } from "./alt-names";
import { loadCatalog } from "./catalog";

const catalog = await loadCatalog();

describe("altRow", () => {
  it("finds the row a MegaMek name stands for in each tech base, whatever its case or spacing", () => {
    expect(altRow("megamek", "Thumper", "inner-sphere", catalog)?.id).toBe("thumper-artillery-is");
    expect(altRow("megamek", "thumper", "clan", catalog)?.id).toBe("thumper-artillery-clan");
    expect(altRow("megamek", "Ammo iATM-6", "clan", catalog)?.id).toBe("ammo-improved-atm-6-clan");
    expect(altRow("megamek", "ArrowIVFuel-AirAmmo", "inner-sphere", catalog)?.id).toBe("ammo-fuel-air-arrow-iv-is");
    expect(altRow("megamek", "ArrowIVInferno-IVAmmo", "clan", catalog)?.id).toBe("ammo-inferno-iv-clan");
    expect(altRow("megamek", "ArrowIVThunder (FASCAM)Ammo", "inner-sphere", catalog)?.id).toBe("ammo-thunder-fascam-artillery-is");
    expect(altRow("megamek", "Ammo SRM-6 Inferno", "inner-sphere", catalog)?.id).toBe("ammo-inferno-is");
    expect(altRow("megamek", "Ammo SRM-4 (Clan) Inferno", "inner-sphere", catalog)?.id).toBe("ammo-inferno-clan");
    expect(altRow("megamek", "Ammo LRM-10 Thunder", "inner-sphere", catalog)?.id).toBe("ammo-thunder-is");
    expect(altRow("megamek", "Flak Ammo AC/5", "inner-sphere", catalog)?.id).toBe("ammo-flak-ac-is");
    expect(altRow("megamek", "Flechette Ammo AC/5", "inner-sphere", catalog)?.id).toBe("ammo-flechette-is");
    expect(altRow("megamek", "No Such Item", "inner-sphere", catalog)).toBeUndefined();
  });

  it("picks between two rows one name covers by the unit's year", () => {
    expect(altRow("megamek", "DoubleHeatSinkPrototype", "inner-sphere", catalog, 2800)?.id).toBe("double-heat-sink-prototype-is");
    expect(altRow("megamek", "DoubleHeatSinkPrototype", "inner-sphere", catalog, 3050)?.id).toBe("double-heat-sink-recovered-is");
  });
});

describe("altNamesOf", () => {
  it("lists a row's other names with whose they are, MegaMek's written name among them", () => {
    const row = catalog.byId("thumper-artillery-is");
    if (!row) throw new Error("no row");
    const names = altNamesOf(row);
    expect(names.some((n) => n.source === "megamek" && n.kind === "id" && n.name === "ISThumper")).toBe(true);
    expect(names.every((n) => n.name.toLowerCase() !== row.name.toLowerCase())).toBe(true);
  });
});

describe("the Primitive Prototype Jump Jet", () => {
  it("is in the catalog as Interstellar Operations prints it, and its other name reads as it", () => {
    const row = catalog.byId("primitive-prototype-jump-jet-is");
    expect(row).toMatchObject({ kind: "jump-jet", techBase: "inner-sphere", slots: 1 });
    expect(catalog.match("Prototype Jump Jet", "inner-sphere")?.id).toBe("primitive-prototype-jump-jet-is");
  });
});
