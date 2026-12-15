// The one bridge from fan-made Classic Conversion Gear to the unofficial Alpha Strike CONV ability.
import { AS_CONVERSION } from "../data/as-conversion";

/** The Conversion Gear's id in the Classic equipment catalog. */
export const CONVERSION_GEAR_ID = "conversion-gear-is";

/** Whether a Classic record mounts the fan-made Conversion Gear. */
export const hasConversionGear = (record: { mounts: readonly { equipmentId?: string | null }[] }): boolean =>
  record.mounts.some((mount) => mount.equipmentId === CONVERSION_GEAR_ID);

/** The working line every converter records for the unofficial CONV ability. */
export const CONVERSION_WORKING = { rule: `${AS_CONVERSION.code}: ${AS_CONVERSION.because}`, detail: "", cite: AS_CONVERSION.cite } as const;
