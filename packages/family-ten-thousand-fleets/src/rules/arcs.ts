// Which arcs a record carries. The table game uses front/side/rear for everything, which the rules call the
// simplified version; a warship may carry all six space arcs. Adding a class or changing a default is a table edit.
import type { Arc, Defence, Facing, SpaceArc, UnitDesign } from "./types";

export const GROUND_ARCS: readonly Facing[] = ["front", "side", "rear"];
export const SPACE_ARCS: readonly SpaceArc[] = [
  "fore",
  "aft",
  "port",
  "starboard",
  "dorsal",
  "ventral",
];
export const ALL_ARCS: readonly Arc[] = [...GROUND_ARCS, ...SPACE_ARCS];

/** The arcs a record prints and plays with: its own list, or the simplified three. */
export const arcsFor = (design: Pick<UnitDesign, "arcs">): readonly Arc[] =>
  design.arcs ?? GROUND_ARCS;

/** The defence on one arc, or undefined when the record does not carry that arc. */
export const defenceOf = (design: UnitDesign, arc: Arc): Defence | undefined =>
  design.defence[arc];

/** Every rating on the record, summed: the armour bill and the requisition price both use this. */
export const totalRating = (design: Pick<UnitDesign, "defence">): number =>
  Object.values(design.defence).reduce(
    (sum, defence) => sum + (defence?.rating ?? 0),
    0,
  );

const LABELS: Readonly<Record<Arc, string>> = {
  front: "Front",
  side: "Side",
  rear: "Rear",
  fore: "Fore",
  aft: "Aft",
  port: "Port",
  starboard: "Starboard",
  dorsal: "Dorsal",
  ventral: "Ventral",
};

export const arcLabel = (arc: Arc): string => LABELS[arc];

export const arcIsSpace = (arc: Arc): boolean =>
  (SPACE_ARCS as readonly string[]).includes(arc);
