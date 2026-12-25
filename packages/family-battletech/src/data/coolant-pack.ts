// The coolant backpack of Stardate Vol. 3 No. 2 (1987, p. 86, by Blaine L. Pardoe): a Star League pack of heat sinks strapped to a heavy 'Mech's back. Figures only, read on the page image; the
// wording is ours. The page's story counts eight sinks and its game statistics nine: the statistics are used.
export const COOLANT_PACK = {
  id: "coolant-pack-is",
  cite: { book: "Stardate Vol. 3 No. 2", page: 86 },
  tons: 9,
  sinks: 9,
  /** The emergency flush, once a battle and for one turn. */
  flush: 14,
  armor: 5,
  /** A 'Mech must weigh more than this to carry it. */
  overTons: 65,
} as const;

/** How many packs a record carries, by its mounts alone. */
export const coolantPacks = (record: { mounts: readonly { equipmentId: string | null }[] }): number => record.mounts.filter((mount) => mount.equipmentId === COOLANT_PACK.id).length;

/** A speed with the pack on: 30% less, the result rounded down. */
export const packedSpeed = (mp: number): number => Math.floor((mp * 7) / 10);

/** What the pack does in play, for the item's note and the rules check. */
export const COOLANT_PACK_RULES =
  "Once a battle it can flush the 'Mech with liquid nitrogen, as 14 more heat sinks for that turn. Its 5 points of armor count with the 'Mech's rear armor; after them each point of damage destroys one of its heat sinks, and one more point the flush, 15 points in all. The 'Mech cannot jump or make a Death from Above attack, adds 2 to the Piloting Skill Roll to stand up, and counts a gyro hit as two. Four technicians need two hours to take the pack off.";
