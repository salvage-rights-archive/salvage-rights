// Slice E of the BattleTechnology issues 16-21 and the Special Editions (see data/battletechnology-16-21.ts): the items an audit found left out and the owner asked for (2026-12-11).
// Built from the printed text where the book prints no sheet, and marked as completed from the rules and the standard design in each design's slips.
//
// Not built here: the FSH-9R Fisher of The Early Years (p. 69). The page is a record sheet with armor as pips only; it prints no engine rating, no armor values, no armor or structure type and no heat sink
// count, and no stat block of the kind the other designs have, so the owner's instruction (build from the print if a stat block exists, otherwise record what is missing) stops it there.
import type { EquipmentGroup } from "../../rules/catalog";
import type { MagazineSpec } from "../battletechnology-designs";


/** The designs of this slice. */
export const DESIGNS: readonly MagazineSpec[] = [
  {
    // Issue 18, p. 30 (a footnote of the Kepler Station scenario): the Battlemaster-K, "a variant of the 3025 'Mech" taken from a captured BattleMaster: the machine guns and their ammunition out, the rear-firing
    // medium lasers out, the PPC replaced by two large lasers, and one more ton of SRM 6 rounds. No figures and no sheet are printed, so the record is the BLR-1G of the Third Edition (its sheet 14) with those changes.
    family: "mech", issue: "18", page: 30, chassis: "Battlemaster-K", model: "", tons: 85, engine: 340, heatSinks: 18, armorFactor: 232, apocryphal: true,
    armor: { HD: 9, CT: { front: 40, rear: 11 }, LT: { front: 28, rear: 8 }, RT: { front: 28, rear: 8 }, LA: 24, RA: 24, LL: 26, RL: 26 },
    mounts: [["large-laser-is", "RA"], ["large-laser-is", "LA"], ["medium-laser-is", "LT", 2], ["medium-laser-is", "RT", 2], ["srm-6-is", "LT"], ["ammo-srm-6-is", "LT", 3]],
    slips: [
      "Completed from the rules and the standard design; not printed in the magazine: the footnote names only the changes, so every other figure is the BLR-1G of the BattleTech Third Edition (sheet 14), the 3025 design: engine 340, 18 single heat sinks, armor 232 points, a pair of medium lasers in each side torso facing the front, and the SRM 6 with its rounds in the left torso. The footnote does not say where the two large lasers sit, so the record puts one in each arm, where the PPC and the machine guns were; those locations are ours.",
      "What the footnote takes out weighs 11 tons (the PPC 7, the two rear medium lasers 2, the two machine guns 1 and their rounds 1) and what it puts in weighs 11 (two large lasers 10 and a ton of rounds), so the parts weigh the 85 tons of the standard design.",
    ],
  },
];

/** This slice adds no catalog rows (the Battlemaster-K uses the catalog's lasers and SRM 6). */
export const ROWS: EquipmentGroup[] = [];

/** No row of this slice needs listing by the books. */
export const ITEMS: readonly (readonly [id: string, page: number, issue: string, year: number])[] = [];
