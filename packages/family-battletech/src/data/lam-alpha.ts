// The Alpha Strike and BattleForce rules for Land-Air BattleMechs, read from the books (our own words, printed pages): Interstellar Operations: BattleForce (p. 144, the
// LAM special), Interstellar Operations: Alternate Eras (pp. 198-199, the BattleForce rules), and Alpha Strike: Commander's Edition (pp. 177-178 with its errata v7.01,
// which adds a modifier on p. 178), and the Alpha Strike Companion (pp. 120 and 125), which prints how the LAM and BIM specials are worked out (rules/as-convert.ts).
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
    title: "Converting the numbers",
    text: "The first number of the LAM special is 2 inches for every point of AirMech Cruising MP, marked g; the second is the Safe Thrust, marked a. A Phoenix Hawk LAM with Cruising MP 15 and Safe Thrust 5 has LAM(30\"g/5a). A bimodal LAM has BIM(#a), the Safe Thrust alone; a Shadow Hawk LAM with Safe Thrust 4 has BIM(4a).",
    cite: "ASC pp. 120, 125",
    game: "Alpha Strike",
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
