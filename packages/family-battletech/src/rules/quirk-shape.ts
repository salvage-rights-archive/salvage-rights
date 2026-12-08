// The shape of the quirk fields of a stored unit. Apart from rules/quirks.ts so that the record modules load nothing else for it.

/** Absent, or a list of unit quirks. */
export function isUnitQuirks(v: unknown): boolean {
  return v === undefined || (Array.isArray(v) && v.every((q: unknown) => typeof q === "object" && q !== null && typeof (q as { id?: unknown }).id === "string" && ["string", "undefined"].includes(typeof (q as { detail?: unknown }).detail)));
}

/** Absent, or a list of weapon quirk codes. */
export function isWeaponQuirks(v: unknown): boolean {
  return v === undefined || (Array.isArray(v) && v.every((q: unknown) => typeof q === "string"));
}

const text = (v: unknown, most: number): boolean => typeof v === "string" && v.length >= 1 && v.length <= most;

/** A custom quirk as the tool makes them: a name of up to 60 characters, an effect of up to 300 and whole points from 0 to 10. */
export function isCustomQuirk(v: unknown): boolean {
  if (typeof v !== "object" || v === null) return false;
  const q = v as Record<string, unknown>;
  return (
    typeof q.id === "string" &&
    q.id.startsWith("custom_") &&
    text(q.name, 60) &&
    text(q.effect, 300) &&
    (q.kind === "positive" || q.kind === "negative") &&
    (q.scope === "unit" || q.scope === "weapon") &&
    (q.points === undefined || (Number.isInteger(q.points) && (q.points as number) >= 0 && (q.points as number) <= 10))
  );
}

/** Absent, or a list of custom quirk definitions. */
export function isCustomQuirks(v: unknown): boolean {
  return v === undefined || (Array.isArray(v) && v.every(isCustomQuirk));
}
