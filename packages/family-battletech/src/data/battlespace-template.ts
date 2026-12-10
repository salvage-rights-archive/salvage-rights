// BattleSpace (FASA 1680, 1993): the critical damage template of a DropShip, as the Rulebook prints it in the worked example of printed p. 21 (the box a damaged DropShip's
// critical hits are marked on). The page's box is twelve columns wide: the left six (first die 1 to 3) are the forward half of the craft, the right six (first die 4 to 6)
// the aft half (p. 20), and the second die picks the column in a half. A cell crosses one or more columns; a hit marks the cell of its column in each row going down, one
// box for each point of damage. A label is the system a hit on that cell damages; the rules for each are on printed pp. 22-29. An unlabelled cell is a box of the
// system named beside it (a bay's extra boxes) or, in the last row, one of the boxes that stand for destruction.
//
// What is the book's and what is our reading: the page prints the template once, for a ship with three cargo bays, and its example crosses out two columns (3 and 5) in
// the left half, hiding parts of seven labels. Four cannot be read from the letters left showing and are marked `ourReading`: they are read from the example's text (the KF boom,
// the nose weapons in column 3; the fore-right weapons and the bridge in column 5) and the Spanish edition's typeset page; the cell widths are read
// from the scan, and the three bay doors are read in order. The book says each class of ship has its own number and layout of boxes ("Critical Damage Data", p. 6); the
// other classes' templates are on record sheets our copies of the book do not hold, so only this layout is drawn, for a DropShip, whatever its bays.
// The labels are our words for the systems the page names; the page's own lettering and art are not kept.

export interface BsTemplateCell {
  /** The system the cell names; empty for an unlabelled box. */
  label: string;
  /** How many of the twelve columns the cell crosses. */
  span: number;
  /** The label's letters are hidden under the page's example marking and read from elsewhere. */
  ourReading?: true;
}

const c = (label: string, span: number, ourReading?: true): BsTemplateCell =>
  ourReading === true ? { label, span, ourReading } : { label, span };
const blank = (span = 1): BsTemplateCell => ({ label: "", span });

export const BS_TEMPLATE_PAGE = 21;

/** The nine rows of the box, top to bottom; each row's spans add to twelve. The last row's "Ship destroyed" is the book's own destruction row. */
export const BS_DROPSHIP_TEMPLATE: readonly (readonly BsTemplateCell[])[] = [
  [
    c("Transfer", 2),
    c("KF boom", 2, true),
    c("Docking collar", 2),
    c("Radar", 2),
    c("Landing gear", 2),
    c("Navigation", 2),
  ],
  [
    c("Fore-left weapons", 2),
    c("Nose weapons", 2, true),
    c("Fore-right weapons", 2, true),
    c("Aft-left weapons", 2),
    c("Aft weapons", 2),
    c("Aft-right weapons", 2),
  ],
  [
    c("Computer", 3),
    c("Bridge", 3, true),
    c("Left thruster", 3),
    c("Right thruster", 3),
  ],
  [c("Bay door", 3), c("Bay door", 3), c("Bay door", 3), c("Life support", 3)],
  [
    blank(),
    c("Bay 1", 2),
    blank(),
    c("Bay 2", 2),
    blank(),
    c("Bay 3", 2),
    blank(),
    c("CIC", 1),
    blank(),
  ],
  [c("Crew", 2), c("Reaction", 2), c("Fusion plant", 4), c("Transit drive", 4)],
  [
    c("Quarters", 2),
    c("Mass", 2),
    blank(),
    c("Damaged", 2),
    blank(),
    blank(),
    c("Damaged", 2),
    blank(),
  ],
  [c("Hull collapse", 4), c("Plant destroyed", 4), c("Drive destroyed", 4)],
  [
    blank(),
    blank(),
    blank(),
    blank(),
    c("Ship destroyed", 4),
    blank(),
    blank(),
    blank(),
    blank(),
  ],
];
