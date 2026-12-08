// The shape of the quirk fields of a stored unit. Apart from rules/quirks.ts so that the record modules load nothing else for it.

/** Absent, or a list of unit quirks. */
export function isUnitQuirks(v: unknown): boolean {
  return v === undefined || (Array.isArray(v) && v.every((q: unknown) => typeof q === "object" && q !== null && typeof (q as { id?: unknown }).id === "string" && ["string", "undefined"].includes(typeof (q as { detail?: unknown }).detail)));
}

/** Absent, or a list of weapon quirk codes. */
export function isWeaponQuirks(v: unknown): boolean {
  return v === undefined || (Array.isArray(v) && v.every((q: unknown) => typeof q === "string"));
}
