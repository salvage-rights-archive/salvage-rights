// The Alpha Strike and BattleForce rules for Land-Air BattleMechs, read from the books (our own words, printed pages): Interstellar Operations: BattleForce (p. 144, the
// LAM special), Interstellar Operations: Alternate Eras (pp. 198-199, the BattleForce rules), and Alpha Strike: Commander's Edition (pp. 177-178 with its errata v7.01,
// which adds a modifier on p. 178). The two Move values of the LAM (#g/#a) special, the WiGE "g" value and the aerodyne "a" value, have no conversion printed in the
// Alpha Strike Companion's conversion chapter (pp. 91-99) or in any of these pages: the conversion fails there on purpose (rules/as-convert.ts) and says so.
export interface LamAlphaRule {
  /** What the rule is about. */
  title: string;
  /** What it says, in our words. */
  text: string;
  /** The books and printed pages it is read from. */
  cite: string;
  /** Which game it is for. */
  game: "Alpha Strike" | "BattleForce" | "both";
}

export const LAM_ALPHA_RULES: LamAlphaRule[] = [
  {
    title: "The special",
    text: "A LAM carries a LAM (#g/#a) special, or a BIM (#a) special if it is bimodal. The numbers are its Move in the WiGE (AirMech) mode, marked g, and its aerodyne Thrust (fighter mode), marked a. The rules for LAMs are those of IO:AE p. 100.",
    cite: "IO:BF p. 144; ASCE p. 177; IO:AE p. 198",
    game: "both",
  },
  {
    title: "Mode switches and movement",
    text: "A switch of mode happens at the start of the Movement Phase and is part of the movement. In BattleMech mode it moves as a jump-capable 'Mech on its basic Move; in AirMech mode as a 'Mech with WiGE movement on the g Move, using the WiGE rules; in Fighter mode as an aerospace element on the a Thrust. Converting from Fighter to BattleMech while airborne is a crash; Fighter to AirMech only at the start of the Movement Phase, from a flight path to a landing token; AirMech to Fighter keeps the location and picks a facing in the front arc.",
    cite: "ASCE p. 177; IO:AE p. 198",
    game: "both",
  },
  {
    title: "Attacks in AirMech mode",
    text: "A LAM adds +2 to the Target Number of every attack it makes while in AirMech mode.",
    cite: "ASCE p. 177",
    game: "Alpha Strike",
  },
  {
    title: "Target movement modifiers",
    text: "An attack against a LAM uses the target movement modifier of its current mode. Errata v7.01 adds a further +1 to a LAM in AirMech mode. LAMs in Fighter and AirMech mode count as airborne for targeting: an AirMech-mode LAM is attacked as an airborne 'Mech, a Fighter-mode LAM as an airborne aerospace fighter.",
    cite: "ASCE pp. 177-178 and errata v7.01 (p. 178); IO:AE p. 198",
    game: "both",
  },
  {
    title: "Arcs, control rolls, damage",
    text: "A LAM in every mode uses a BattleMech's attack arcs. A Fighter-mode LAM makes Control Rolls whenever an aerospace element would. In all three modes it takes damage and critical hits as a BattleMech and, unlike a fighter, does not check for critical hits from damage over its armor threshold (the last point is in ASCE only).",
    cite: "ASCE p. 178; IO:AE p. 198",
    game: "both",
  },
  {
    title: "Bimodal LAMs",
    text: "A LAM with the BIM (#a) special cannot use AirMech mode: it changes only between 'Mech and fighter forms.",
    cite: "ASCE p. 178; IO:AE p. 199",
    game: "both",
  },
  {
    title: "Unit transport",
    text: "A LAM in 'Mech mode can be carried by units with 'Mech cubicles (MT#); in Fighter mode by units with fighter cubicles (AT#).",
    cite: "ASCE p. 178; IO:AE p. 199",
    game: "both",
  },
];

/** What no page prints, so no figure is made: said on the sheet's page and in the conversion's finding. */
export const LAM_ALPHA_NOT_PRINTED = [
  "The Move numbers of the LAM (#g/#a) and BIM (#a) specials (the WiGE g value and the aerodyne a value): no book gives a conversion from the BattleMech's figures, so the card has no Move and no LAM special value.",
];

export const LAM_ALPHA_FINDING =
  "No book prints how a Land-Air 'Mech's AirMech (g) and fighter (a) Move values are worked out (the LAM special: IO:BF p. 144, ASCE pp. 177-178, IO:AE pp. 198-199), so the card is left without them.";
