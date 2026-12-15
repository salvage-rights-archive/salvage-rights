// Helpers for the fan-made Conversion Gear row (data/transformable-gear.ts).
import { CONVERSION_GEAR_BV, CONVERSION_GEAR_COST } from "../data/transformable-gear";
import type { Catalog, EquipmentRow } from "./catalog";
import { stemOf } from "./walk";

export const isConversionGear = (row: Pick<EquipmentRow, "id"> | undefined): boolean => row !== undefined && stemOf(row.id) === "conversion-gear";

/** The gear's share of the unit's mass as a fraction (5% = 0.05). */
export const conversionGearShare = (row: Pick<EquipmentRow, "amount">, amount?: number): number => (amount ?? row.amount?.min ?? 10) / 100;

/** Share of the unit's one conversion gear, from record mounts; 0 when none is mounted. One row is one gear,
 * so extra mounts of the same row do not add a second share. */
export function conversionGearShareOf(mounts: readonly { equipmentId: string | null; amount?: number }[], catalog: Catalog): number {
  const seen = new Set<string>();
  let share = 0;
  for (const mount of mounts) {
    const row = mount.equipmentId === null ? undefined : catalog.byId(mount.equipmentId);
    if (!row || !isConversionGear(row) || seen.has(row.id)) continue;
    seen.add(row.id);
    share += conversionGearShare(row, mount.amount);
  }
  return share;
}

export const conversionGearBvFactor = (share: number): number => 1 + CONVERSION_GEAR_BV.factorPerShare * share;
export const conversionGearCost = (share: number, baseCost: number): number => CONVERSION_GEAR_COST.costFactorPerShare * share * baseCost;
