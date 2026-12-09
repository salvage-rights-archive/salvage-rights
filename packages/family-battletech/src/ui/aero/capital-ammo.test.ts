import { describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { newAeroRecord } from "../../rules/aero";
import type { AeroRecord } from "../../rules/aero";
import { mountFor, offeredEquipment } from "./edit";
import { ammoLines } from "./sheet/facts";

const catalog = await loadCatalog();
const ship = (): AeroRecord => ({ ...newAeroRecord({ unitType: "dropship", tons: 2000, year: 3070 }, "tw-tm-so"), rulesLevel: "advanced" });

describe("capital ammunition in the aerospace editor", () => {
  it("offers the AR10 rounds with the AR10 launcher", () => {
    const ids = offeredEquipment(ship(), catalog).map((row) => row.id);
    expect(ids).toContain("ar-10-launcher-is");
    for (const missile of ["killer-whale", "white-shark", "barracuda"]) expect(ids).toContain(`ammo-ar-10-${missile}-is`);
  });

  it("starts a mount at one ton, or at one shot where a shot weighs more", () => {
    const record = ship();
    const amount = (id: string) => {
      const row = catalog.byId(id);
      if (!row) throw new Error(`no row ${id}`);
      return mountFor(record, row, "NO").amount;
    };
    expect(amount("ammo-killer-whale-is")).toBe(50);
    expect(amount("ammo-nac-10-is")).toBe(1);
    expect(amount("ammo-lrm-20-is")).toBe(1);
  });

  it("prints the shots the tons hold on the sheet", () => {
    const record = ship();
    record.mounts = [
      { id: "a", equipmentId: "ammo-killer-whale-is", name: "Killer Whale Ammo", arc: "NO", amount: 100 },
      { id: "b", equipmentId: "ammo-nac-10-is", name: "NAC/10 Ammo", arc: "NO", amount: 4 },
    ];
    expect(ammoLines(record, catalog)).toEqual(["Killer Whale Ammo (NO): 100 t, 2 shots", "NAC/10 Ammo (NO): 4 t, 20 shots"]);
  });
});
