// The blowout magazine of Stardate Vol. 3 No. 4 (1987, p. 252), an optional rule of the magazine and a forerunner of CASE: a kit that turns most of an ammunition explosion outward. Figures only, read on
// the page image; the wording is ours.
export const BLOWOUT_MAGAZINE = {
  id: "blowout-magazine-is",
  cite: { book: "Stardate Vol. 3 No. 4", page: 252 },
  /** C-bills for a kit, which serves one ton of ammunition. */
  price: 20_000,
  /** Armor the location loses for each ton, or part of one, that explodes there. */
  armorPerTon: 16,
} as const;

interface MountLike {
  id: string;
  equipmentId: string | null;
  location: string | null;
  amount?: number | undefined;
}

/** The kits a bin of this many tons needs: one for each ton or part of one. */
const kitsFor = (tons: number | undefined): number => Math.max(1, Math.ceil(tons ?? 1));

/**
 * The ammunition bins a record's kits serve, by mount id, and the kits left over by location. A kit serves the bins of its own location in the record's order (ours: the page has the player name the
 * magazine). `explodes` says whether a mount is ammunition that can explode.
 */
export function blowoutBins(mounts: readonly MountLike[], explodes: (mount: MountLike) => boolean): { served: ReadonlySet<string>; spare: readonly MountLike[] } {
  const served = new Set<string>();
  const spare: MountLike[] = [];
  const kits = mounts.filter((mount) => mount.equipmentId === BLOWOUT_MAGAZINE.id);
  for (const location of new Set(kits.map((kit) => kit.location))) {
    const here = kits.filter((kit) => kit.location === location);
    let left = here.length;
    for (const bin of location === null ? [] : mounts.filter((mount) => mount.location === location && explodes(mount))) {
      const needs = kitsFor(bin.amount);
      if (needs > left) continue;
      left -= needs;
      served.add(bin.id);
    }
    spare.push(...here.slice(here.length - left));
  }
  return { served, spare };
}

/** The armor a bin's explosion blows off its location. */
export const blowoutArmor = (tons: number | undefined): number => kitsFor(tons) * BLOWOUT_MAGAZINE.armorPerTon;

/** The points a bin with the kit explodes for: one die times one shot's damage, and never more than the bin holds. */
export const blowoutPoints = (die: number, perShot: number, boom: number): number => Math.min(die * perShot, boom);

export const BLOWOUT_MAGAZINE_RULES =
  "An optional rule of the magazine. When the ton of ammunition it serves explodes, the explosion does 1D6 times the damage of one shot, or the damage of all the shots left if that is less. The location also loses 16 points of armor for each ton or part of a ton that explodes, and none of that loss goes on to another location. The ammunition is lost.";
