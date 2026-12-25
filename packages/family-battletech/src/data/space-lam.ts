// The Space Land-Air 'Mech (SLAM), the "Protean" of ketsuen ryu: an article on Solaris7 (24 November 2005) gives its rules, and the author's Dragon's Teeth site two designs.
// Both sites are gone. A Fan-made body: no book has one. The rules are in our words, and `ours` marks what we added. docs/house-rule-solaris7-mechs.md is this for players.
import type { Cite } from "./chassis";
import type { HexapodRule } from "./hexapod";
import type { EditionLamTable } from "./master-rules";

export const SPACE_LAM = "space-lam";
export const SPACE_LAM_NAME = "Space Land-Air 'Mech";
export const SPACE_LAM_BOOK: `Fan-made: ${string}` = "Fan-made: Space Land-Air 'Mech, by ketsuen ryu; set out for the app by the Salvage Rights Archive Team";
export const SPACE_LAM_CITE: Cite = { book: SPACE_LAM_BOOK, page: 1 };

/** The year the article has the first one finished. */
export const SPACE_LAM_YEAR = 3069;
/** Its fuel cell, by catalog id (data/solaris7-mech-gear.ts): 1 ton and 1 slot. */
export const SPACE_LAM_FUEL = "space-lam-fuel-is";
/** Fuel points in a ton of fuel cells: those of a fighter's fuel in AeroTech 2, which the article names. */
export const SPACE_LAM_FUEL_PER_TON = 80;
/** The weight above which flying in an atmosphere hurts it. */
export const SPACE_LAM_SAFE_TONS = 55;
/** What its conversion gear adds to its cost, as a share: a bimodal Land-Air 'Mech's, which has the same two forms. The article gives no price. */
export const SPACE_LAM_COST_SHARE = 0.65;
/** One of these it must carry, by catalog id without the tech base: "a long-range or an anti-air targeting system, or a targeting computer". */
export const SPACE_LAM_TARGETING: readonly string[] = ["long-range-targeting", "anti-aircraft-targeting", "targeting-computer"];

export const SPACE_LAM_RULES: readonly HexapodRule[] = [
  {
    letter: "",
    title: "Protean Space Land-Air 'Mech: movement",
    text: "A Land-Air 'Mech that can fight in space. It has two forms, 'Mech and fighter, and none between. Changing costs 2 movement points and happens at the end of the turn; it may be done every turn, but once a turn at most. In each form it moves by that form's rules. As a fighter its safe thrust is its Walking MP + 1 and its maximum thrust half as much again, rounded up. As a 'Mech it jumps its Walking MP without jump jets; without gravity it goes one hex forward at most and turns with the MP left. It burns fuel only in vacuum, and enters and leaves an atmosphere as a fighter does. When it changes and lands in one turn, its legs take the hexes it moved forward times one less than the levels it came down, in groups of 5 on the kick table. In any hex where it is level with the ground it rolls against a crash: 2 if it is changing to a 'Mech, 10 if not, with the usual changes for piloting, terrain and damage.",
    ours: "The rule is ketsuen ryu's, in our words. The article counts a BattleTech turn as 15 seconds and lets only two weapons fire in a turn of change, but all of them in the minute turns of AeroTech; we keep that. The app builds one and works out its figures in both forms; its flight is for the table.",
  },
  {
    letter: "",
    title: "Protean Space Land-Air 'Mech: damage",
    text: "Its parts are sealed one by one. A breach, or damage to the structure, puts nothing out of action: only a critical hit on the item itself does. It ignores the fighter's rule for a hit of a tenth of the armor, but every shot whose two dice show 12 to hit also makes a critical hit. As a 'Mech it uses the 'Mech's hit tables. As a fighter it has its own, by 2D6 from 2 to 12 (2 is also a critical hit). Nose: center torso, right arm, right torso, right torso, center torso, center torso, center torso, left torso, left torso, left arm, head. Aft: center rear, right arm, right arm, right rear, right leg, center rear, left leg, left rear, left arm, left arm, head. Side: that side's torso, the other torso, near arm, center torso, near torso, near torso, near leg, center torso, near arm, the other torso, head. Above or below: center torso, right torso, right arm or leg, right torso, right arm or leg, center torso, left arm or leg, left torso, left arm or leg, left torso, head.",
    ours: "The rule is ketsuen ryu's, in our words. The article breaks off at a critical hit to the fuel tank: we treat it as a fighter's fuel hit in AeroTech 2. For \"arm or leg\" we take the arm from above and the leg from below. The article calls its weapons slightly less accurate on the ground and gives no figure, so we give no penalty.",
  },
  {
    letter: "",
    title: "Protean Space Land-Air 'Mech: construction",
    text: "Build a 'Mech of 20 to 100 tons with any engine, structure and armor, then add conversion gear of a tenth of its tonnage. Fuel comes in cells of 1 ton and 1 slot, each a ton of AeroTech 2 fuel. It must carry a long-range or an anti-air targeting system, or a targeting computer. Torso weapons fire forward, arm weapons to the side and rear torso weapons to the rear, in both forms. Over 55 tons it pays in an atmosphere as a fighter: each turn both arms, both legs and both side torsos take 1 point of structure damage, with rolls for critical hits; 2 thrust go to staying up; and its safe thrust must be a tenth of its tonnage, or it cannot fly. The article's example is the VLF-1P Valkyrie II of 50 tons: XL 300 engine 9.5, cockpit and gyro 6, Endo Steel 2.5, conversion gear 5, fuel 4, Light Ferro-Fibrous armor 8.5, ER PPC with a capacitor 8, two Small X-Pulse Lasers 2, Targeting Computer 3, Guardian ECM 1.5. It walks 6, jumps 6 and flies at 7/11.",
    ours: "The rule is ketsuen ryu's, in our words. The conversion gear takes no critical slots, since the article names none. The article gives the example's parts and not where they go; we added up the weights, and they come to 50 tons to the half ton.",
  },
  {
    letter: "",
    title: "Protean Space Land-Air 'Mech: in the app",
    text: "Choose the body in the 'Mech editor at Fan-made, in any edition. Its record sheet has a page with its figures in both forms. Two designs of ketsuen ryu's are under Fan units: the Valkyrie II and the Lightning.",
    ours: "All of this rule is ours. The article gives no price, Battle Value or Alpha Strike card, so we count it as a bimodal Land-Air 'Mech, which has the same two forms, with the jump of its Walking MP. Its card has the BIM special. The year, 3069, is when the article has the first one finished. The conversion gear rounds up to the half ton. The Classic map board plays it in 'Mech form only.",
  },
];

/** Its hit locations as a fighter, from the article. A 2 is also a critical hit. For "arm or leg" the arm is hit from above and the leg from below (ours). */
export const SPACE_LAM_TABLES: readonly Omit<EditionLamTable, "page">[] = [
  {
    title: "Fighter Hit Locations",
    head: ["2D6", "Nose", "Aft", "Side", "Above or below"],
    rows: [
      ["2", "Center torso (critical)", "Center torso, rear (critical)", "Near torso (critical)", "Center torso (critical)"],
      ["3", "Right arm", "Right arm", "Far torso", "Right torso"],
      ["4", "Right torso", "Right arm", "Near arm", "Right arm or leg"],
      ["5", "Right torso", "Right torso, rear", "Center torso", "Right torso"],
      ["6", "Center torso", "Right leg", "Near torso", "Right arm or leg"],
      ["7", "Center torso", "Center torso, rear", "Near torso", "Center torso"],
      ["8", "Center torso", "Left leg", "Near leg", "Left arm or leg"],
      ["9", "Left torso", "Left torso, rear", "Center torso", "Left torso"],
      ["10", "Left torso", "Left arm", "Near arm", "Left arm or leg"],
      ["11", "Left arm", "Left arm", "Far torso", "Left torso"],
      ["12", "Head", "Head", "Head", "Head"],
    ],
    notes: ["Arm or leg: the arm from above, the leg from below (our reading)."],
  },
  {
    title: "Firing Arcs, in both forms",
    head: ["Weapon in", "Fires"],
    rows: [
      ["Head or torso", "Forward"],
      ["Arm", "To its side"],
      ["Torso, rear-mounted", "To the rear"],
      ["Leg", "To the rear (ours: the article names no legs)"],
    ],
  },
];
