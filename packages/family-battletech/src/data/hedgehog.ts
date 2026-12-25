// The armless tripod: the body of the HdG-2B Hedgehog and its Harasser (Stardate Vol. 3 No. 5, 1987, pp. 322-325). A tripod whose three legs hang from the body by a mounting each, with no arms and
// no side torsos. Figures only, read on the page images; the wording is ours. The hit tables are on p. 324, the damage diagram (leg to mounting to body) on p. 325.
import type { Cite } from "./chassis";

export const HEDGEHOG_BOOK = "Stardate Vol. 3 No. 5";
export const HEDGEHOG_CITE: Cite = { book: HEDGEHOG_BOOK, page: 324 };
export const ARMLESS_TRIPOD = "armless-tripod";

/** The structure the sheet prints where it is not the 'Mech table's own: 13 points in the body of a 35-ton 'Mech. The mountings have an arm's points and the legs a leg's, as the table gives them. */
export const HEDGEHOG_STRUCTURE = { tons: 35, CT: 13 } as const;

type Column = "left" | "front" | "right";
/** The Hedgehog's own hit location table by the total of two dice; "front" is also the rear. */
const HITS: Readonly<Record<number, Readonly<Record<Column, string>>>> = {
  2: { left: "LL", front: "CL", right: "RL" },
  3: { left: "LL", front: "CL", right: "RL" },
  4: { left: "LM", front: "CM", right: "RM" },
  5: { left: "LM", front: "CM", right: "RM" },
  6: { left: "CT", front: "CT", right: "CT" },
  7: { left: "CT", front: "CT", right: "CT" },
  8: { left: "CT", front: "CT", right: "CT" },
  9: { left: "CL", front: "RL", right: "CL" },
  10: { left: "CL", front: "LL", right: "CL" },
  11: { left: "CM", front: "RM", right: "CM" },
  12: { left: "HD", front: "LM", right: "HD" },
};
export const hedgehogHit = (total: number, column: Column): string => HITS[total]?.[column] ?? "CT";

/** Where damage goes once a location of this body is gone. */
export const HEDGEHOG_INWARD: Readonly<Record<string, string>> = { LL: "LM", RL: "RM", CL: "CM", LM: "CT", RM: "CT", CM: "CT" };

/** True for a unit's locations or slots when they are this body's: no other has a center mount. */
export const isHedgehogBody = (places: Partial<Record<string, unknown>> | undefined): boolean => places?.["CM"] !== undefined;

/** The special rules of pp. 324-325, short enough for the record's Overview note. */
export const HEDGEHOG_RULES = [
  "+1 to hit it when it runs. It may run in zigzags, a hex forward and then a 120-degree turn, left and right by turns: another +1 to hit, and its movement still counts as usual.",
  "It kicks once a turn, with the center leg only, on a punch's number of 4 (+2 for each mounting actuator lost, +1 for each leg actuator). The kick does 1 point for each 5 tons, 7 in all, and a miss asks for no Piloting Skill Roll.",
  "When it loses a leg it makes a Piloting Skill Roll at +4. If that fails, it falls and cannot stand again. If it succeeds, it has 4 MP and may neither fire nor kick. Every later roll is at +4 too.",
  "Punches against it, 1D6. From the front or rear: 1-2 body, 3 left mount, 4 right mount, 5-6 center mount. From a side: 1-2 body, 3-4 the mount on that side, 5-6 center mount.",
  "Kicks against it, 1D6. From the front or rear: 1-2 center leg, 3-4 right leg, 5-6 left leg. From a side: 1-2 and 5-6 the leg on that side, 3-4 center leg.",
].join(" ");
