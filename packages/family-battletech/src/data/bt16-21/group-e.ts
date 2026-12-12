// Slice E of the BattleTechnology issues 16-21 and the Special Editions (see data/battletechnology-16-21.ts): the items an audit found left out and the owner asked for (2026-12-11).
// Built from the printed text where the book prints no sheet, and marked as completed from the rules and the standard design in each design's slips.
//
// The FSH-9R Fisher of The Early Years (p. 69) is built here as a reconstruction (owner, 2026-12-12). The page is a record sheet with armor as pips and slot boxes only: it prints no engine rating, no armor
// values and no armor type, so those are read off the sheet or worked out from it (the engine from the walking points, the armor from the pips, the type from the slots left), and the design is never OFFICIAL.
// The manufacturer and the Battle Value are printed nowhere and are left out; the text says only that it was built in the 2750s on Mars.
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
  {
    // EY p. 69 (the text and history are on p. 68). The Star League scout 'Mech that carries three Riders (jump infantry): an ER large laser in the right arm, a medium laser in each arm and one in the left torso, an anti-missile
    // system with its rounds in the left torso, a Beagle probe in the right torso, seven jump jets (one in each torso, two in each leg), endo steel, an extralight 315 engine, ten double heat sinks. The sheet's three rider bays
    // (one slot each in the right, centre and left torso, facing the rear) are not built (no catalog row, no printed weight).
    family: "mech", issue: "EY", page: 69, chassis: "Fisher", model: "FSH-9R", tons: 45, engine: 315, engineType: "xl", structure: "endo-steel", heatSinkType: "double", heatSinks: 10, armorFactor: 152, apocryphal: true,
    armor: { HD: 9, CT: { front: 17, rear: 10 }, LT: { front: 12, rear: 10 }, RT: { front: 12, rear: 10 }, LA: 14, RA: 14, LL: 22, RL: 22 },
    mounts: [
      ["er-large-laser-is", "RA"], ["medium-laser-is", "LA", 2], ["medium-laser-is", "LT"], ["ams-is", "LT"], ["ammo-ams-is", "LT"], ["beagle-active-probe-is", "RT"],
      ["jump-jet-is", "CT"], ["jump-jet-is", "RT"], ["jump-jet-is", "LT"], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2],
    ],
    overview: "Reconstructed from the record sheet (the page prints no stat block): a Star League scout 'Mech built to carry three Riders, jump infantry who dismount to scout and sabotage. The manufacturer and the Battle Value are not printed.",
    slips: [
      "Reconstructed, never OFFICIAL: the page is a record sheet of pips and slot boxes with no stat block, so the figures below are read off it or worked out from it, not printed as figures. The engine is 315 (7 walking points at 45 tons; the three engine slots in each side torso make it extralight), the armor is counted from the pips (head 9, centre torso 17 front and 10 rear, side torsos 12 and 10, arms 14, legs 22: 152 points, every location at the most a 45-ton design allows but the centre torso, 27 of 28), the armor is standard (every slot of the sheet is taken, so none is left for ferro-fibrous), and the structure is endo steel (14 slots, the same count as on the sheet). The manufacturer and the Battle Value are printed nowhere, and the text gives no year but the 2750s.",
      "The sheet gives nine slots to double heat sinks (three each in the right arm, the right torso and the left torso) and ticks ten sinks; a 315 engine holds twelve, so the record keeps all ten in the engine, as the book's other sheets are read, and leaves those slots free. The sheet gives the Beagle probe one slot; the catalog's probe takes two, which the record carries.",
      "The sheet's three rider bays (a slot each in the right, centre and left torso, facing the rear) have no catalog row and no printed weight, so they are not built. With the rules' weights the other parts come to 44.5 tons of the 45 the sheet prints; the half ton may be the bays', but the page does not say, so no figure is invented to fill it and the weight check, in a book that bars a total under the tonnage, reports it.",
    ],
  },
];

/** This slice adds no catalog rows (the Battlemaster-K uses the catalog's lasers and SRM 6). */
export const ROWS: EquipmentGroup[] = [];

/** No row of this slice needs listing by the books. */
export const ITEMS: readonly (readonly [id: string, page: number, issue: string, year: number])[] = [];
