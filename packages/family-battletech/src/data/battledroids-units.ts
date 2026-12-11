// The ten Battledroids the Expert chapter of Battledroids, A Game of Armored Combat (FASA 1604, 1984) lists on pp. 16-17, and the three tanks, two
// jeeps and one infantry squad its play chapter prints on pp. 22-23. Every figure is read on the listing or the page (edition-battledroids-1984-audit.md
// sections 2 and 4): the sheet's tonnage, engine and its tons, walking, running and jumping MP with the jet tons, the heat sinks and the tons they add,
// the armor factor, tons and boxes, and each weapon's location and number of boxes. No listing text ships, and the slips are in our own words, each with
// the printed figure it departs from. The tanks, jeeps and squad are fixed units: the book gives no construction rules for them and no record sheet, so
// they are figures for a screen and a test, never a design the app builds.
import { corrected } from "./print-correction";
import type { MechRecord } from "../rules/mech";
import type { FixedUnit, ReadyMadeDesign, ReconstructionNote } from "./master-rules";

/** The book that prints the ten listings (pp. 16-17), and the name a cite of them carries. */
export const BATTLEDROIDS_SHEETS = "Battledroids";

/** [catalog id, location, how many (default 1), rear (default false)]. Each item takes the next free slots of its location; the listing prints how
 * many boxes it takes, not which ones, so the cells are ours. */
export type ReadyPlace = readonly [id: string, location: string, count?: number, rear?: true];

export interface BattledroidSpec {
  /** The printed page of the listing. */
  page: number;
  chassis: string;
  model: string;
  tons: number;
  /** Walking MP; the engine rating is the tonnage times it, and the running MP one and a half times it, rounded up (p. 3). */
  walk: number;
  /** The Jumping MP the listing prints; every jet weighs half a ton (p. 24). */
  jump: number;
  /** Every heat sink the listing's "Total Heat Sinks" line counts, the ten free ones included. */
  heatSinks: number;
  /** The engine the listing names, with its rating and its tons. */
  engine: { maker: string; rating: number; tons: number };
  /** The listing's armor: its factor, its tons and the boxes the page prints. */
  armor: { factor: number; tons: number; boxes: MechRecord["armor"] };
  mounts: readonly ReadyPlace[];
  /** What the listing prints where the app's figures come out another way, in our words. */
  slips?: readonly string[];
}

/** A design's record id: stable, so a saved copy can say which listing it started from. */
export const readyMadeId = (spec: Pick<BattledroidSpec, "model">): string => `battledroids-listing-${spec.model.toLowerCase()}`;

export const BATTLEDROIDS_READY_MADE: readonly BattledroidSpec[] = [
  {
    // A medium laser and a machine gun in the right arm, a machine gun in the left, its rounds in the centre torso.
    page: 16, chassis: "Stinger", model: "STG-3R", tons: 20, walk: 6, jump: 6, heatSinks: 10,
    engine: { maker: "GM", rating: 120, tons: 4 },
    armor: {
      factor: 64, tons: 4,
      boxes: { HD: { front: 9 }, CT: { front: 10, rear: 4 }, LT: { front: 7, rear: 2 }, RT: { front: 7, rear: 2 }, LA: { front: 6 }, RA: { front: 6 }, LL: { front: 8 }, RL: { front: 8 } },
    },
    mounts: [["medium-laser-is", "RA"], ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-is", "CT"]],
    slips: ["The listing prints 20 tons, but its own figures add to 21: its 69 armor boxes are more than the 64 points its 4 tons of armor prints, and the rest of the sheet comes to 20 tons with 1 ton to spare (audit s. 3.6). The rules do not say which figure is the slip (the boxes, the armor tons or a part), so it is undetermined and the print is kept."],
  },
  {
    // A PPC in the right arm, an LRM 10 and its two tons of rounds in the right torso; six jump jets.
    page: 16, chassis: "Griffin", model: "GRF-1N", tons: 55, walk: 5, jump: 6, heatSinks: 12,
    engine: { maker: "CoreTek", rating: 275, tons: 15.5 },
    armor: {
      factor: 144, tons: 9,
      boxes: { HD: { front: 8 }, CT: { front: 20, rear: 6 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: { front: 13 }, RA: { front: 13 }, LL: { front: 16 }, RL: { front: 16 } },
    },
    mounts: [["ppc-is", "RA"], ["lrm-10-is", "RT"], ["ammo-lrm-10-is", "RT", 2]],
  },
  {
    // An LRM 20 in each side torso with two tons of rounds each, a medium laser in each arm, two in the centre torso firing to the rear.
    page: 16, chassis: "Archer", model: "ARC-2R", tons: 70, walk: 4, jump: 0, heatSinks: 10,
    engine: { maker: "VOX", rating: 280, tons: 16 },
    armor: {
      factor: 208, tons: 13,
      boxes: { HD: { front: 9 }, CT: { front: 35, rear: 10 }, LT: { front: 30, rear: 7 }, RT: { front: 30, rear: 7 }, LA: { front: 15 }, RA: { front: 15 }, LL: { front: 25 }, RL: { front: 25 } },
    },
    mounts: [
      ["lrm-20-is", "RT"], ["lrm-20-is", "LT"], ["ammo-lrm-20-is", "RT", 2], ["ammo-lrm-20-is", "LT", 2],
      ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["medium-laser-is", "CT", 2, true],
    ],
  },
  {
    // Autocannon and its rounds in the left torso, an LRM 5 in the right, its rounds in the left, an SRM 2 in the head, a medium laser in the right arm.
    page: 16, chassis: "Shadow Hawk", model: "SHD-2H", tons: 55, walk: 5, jump: 3, heatSinks: 12,
    engine: { maker: "CoreTek", rating: 275, tons: 15.5 },
    armor: {
      factor: 152, tons: 9.5,
      boxes: { HD: { front: 9 }, CT: { front: 23, rear: 8 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 }, LA: { front: 16 }, RA: { front: 16 }, LL: { front: 16 }, RL: { front: 16 } },
    },
    mounts: [["ac-5-is", "LT"], ["ammo-ac-5-is", "LT"], ["lrm-5-is", "RT"], ["ammo-lrm-5-is", "LT"], ["medium-laser-is", "RA"], ["srm-2-is", "HD"], ["ammo-srm-2-is", "LT"]],
  },
  {
    // A PPC in each arm, an SRM 6 and its rounds in the right torso, a medium laser in each side torso, a small laser and a machine gun in each.
    page: 16, chassis: "Warhammer", model: "WHM-6R", tons: 70, walk: 4, jump: 0, heatSinks: 18,
    engine: { maker: "VOX", rating: 280, tons: 16 },
    armor: {
      factor: 160, tons: 10,
      boxes: { HD: { front: 9 }, CT: { front: 22, rear: 9 }, LT: { front: 17, rear: 8 }, RT: { front: 17, rear: 8 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 15 }, RL: { front: 15 } },
    },
    mounts: [
      ["ppc-is", "LA"], ["ppc-is", "RA"], ["srm-6-is", "RT"], ["ammo-srm-6-is", "RT"], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"],
      ["small-laser-is", "RT"], ["small-laser-is", "LT"], ["machine-gun-is", "RT"], ["machine-gun-is", "LT"], ["ammo-machine-gun-is", "CT"],
    ],
  },
  {
    // A large laser and a medium in the right arm, a medium and a machine gun in the left, a machine gun in the right, its rounds in the centre torso.
    page: 17, chassis: "Phoenix Hawk", model: "PXH-1K", tons: 45, walk: 6, jump: 6, heatSinks: 10,
    engine: { maker: "GM", rating: 270, tons: 14.5 },
    armor: {
      factor: 128, tons: 8,
      boxes: { HD: { front: 6 }, CT: { front: 25, rear: 5 }, LT: { front: 18, rear: 3 }, RT: { front: 18, rear: 3 }, LA: { front: 10 }, RA: { front: 10 }, LL: { front: 15 }, RL: { front: 15 } },
    },
    mounts: [["large-laser-is", "RA"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-is", "CT"]],
  },
  {
    // A medium laser in the right arm, an SRM 2 in the left leg, its rounds in the centre torso; six jump jets.
    page: 17, chassis: "Wasp", model: "WSP-1A", tons: 20, walk: 6, jump: 6, heatSinks: 10,
    engine: { maker: "GM", rating: 120, tons: 4 },
    armor: {
      factor: 64, tons: 4,
      boxes: { HD: { front: 6 }, CT: { front: 10, rear: 4 }, LT: { front: 7, rear: 2 }, RT: { front: 7, rear: 2 }, LA: { front: 6 }, RA: { front: 6 }, LL: { front: 7 }, RL: { front: 7 } },
    },
    mounts: [["medium-laser-is", "RA"], ["srm-2-is", "LL"], ["ammo-srm-2-is", "CT"]],
    slips: ["The listing prints 20 tons, but its own figures add to 21, as the Stinger's do (audit s. 3.6). The rules do not say which part is the slip, so it is undetermined and the print is kept."],
  },
  {
    // An LRM 15 in each arm with a ton of rounds each in the side torsos, an SRM 6 in each leg, a medium laser and a machine gun in each arm.
    page: 17, chassis: "Crusader", model: "CRD-3R", tons: 65, walk: 4, jump: 0, heatSinks: 10,
    engine: { maker: "Magna", rating: 260, tons: 13.5 },
    armor: {
      factor: 184, tons: 11.5,
      boxes: { HD: { front: 6 }, CT: { front: 30, rear: 8 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 20 }, RL: { front: 20 } },
    },
    mounts: [
      ["lrm-15-is", "RA"], ["lrm-15-is", "LA"], ["ammo-lrm-15-is", "RT"], ["ammo-lrm-15-is", "LT"], ["srm-6-is", "RL"], ["srm-6-is", "LL"], ["ammo-srm-6-is", "CT"],
      ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-is", "CT"],
    ],
    slips: ["The listing prints 65 tons, but its own figures add to 64.5: its parts come to half a ton less than the tonnage it prints (audit s. 3.6). The book bars only a total over the tonnage, so this is no error and the print stands."],
  },
  {
    // A PPC and a medium laser in each arm, the autocannon in the right torso and its rounds in the left.
    page: 17, chassis: "Marauder", model: "MAD-3R", tons: 75, walk: 4, jump: 0, heatSinks: 16,
    engine: { maker: "Vlar", rating: 300, tons: 19 },
    armor: {
      factor: 184, tons: 11.5,
      boxes: { HD: { front: 9 }, CT: { front: 35, rear: 16 }, LT: { front: 16, rear: 8 }, RT: { front: 16, rear: 8 }, LA: { front: 22 }, RA: { front: 22 }, LL: { front: 16 }, RL: { front: 16 } },
    },
    mounts: [["ppc-is", "RA"], ["ppc-is", "LA"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["ac-5-is", "RT"], ["ammo-ac-5-is", "LT"]],
  },
  {
    // A large laser and an autocannon in each arm, the rounds in the centre torso.
    page: 17, chassis: "Rifleman", model: "RFL-3N", tons: 60, walk: 4, jump: 0, heatSinks: 10,
    engine: { maker: "Pitban", rating: 240, tons: 11.5 },
    armor: {
      factor: 120, tons: 7.5,
      boxes: { HD: { front: 6 }, CT: { front: 22, rear: 4 }, LT: { front: 15, rear: 2 }, RT: { front: 15, rear: 2 }, LA: { front: 15 }, RA: { front: 15 }, LL: { front: 12 }, RL: { front: 12 } },
    },
    mounts: [["large-laser-is", "RA"], ["large-laser-is", "LA"], ["ac-5-is", "RA"], ["ac-5-is", "LA"], ["ammo-ac-5-is", "CT"]],
    slips: [corrected("The listing names a VOX 260 engine at 13.5 tons. A droid's engine rating is its tonnage times its walking MP (p. 3), so 60 tons at 4 MP takes a 240, the Pitban of 11.5 tons in the Engine Table (p. 23), which has no VOX 260 (260 is a Magna). The record stores the 240, so its parts come to 58 of the 60 tons; the book bars only a total over the tonnage (audit s. 3.3 and 3.6).")],
  },
];

/** The magazine that prints the SPI-5R Spider (May 1985, p. 13): not a FASA book, so its design is not marked OFFICIAL. */
export const BATTLEDROIDS_MAGAZINE = "Game News #3";

/** The backs of the 1984 TCI Battledroids kit boxes: six biped stat sheets, and the Crabgunner back with the one four-legged sheet and its special rules; a box back has one side, cited as page 1. */
export const BATTLEDROIDS_KIT_BACKS = "TCI Battledroids kit backs";

/** The stat pages of the 1986 TCI twofer booklets (Sets 1-12): BattleTech-branded, TM 1985 FASA, (c) 1986 TCI. Only Set 2's page is readable (the Locust LCT-1V and the
 * Griffin GRF-1N); it is cited as page 1, the booklet's one stat sheet, which prints no page number. */
export const BATTLEDROIDS_KIT_BOOKLETS = "TCI kit set booklets";

/** The assembly sheets of the kits: they name a design, its weapons and its parts (SCORPION SCP-1N, PPC, SRM 6-Pack, Flare Cannon) and print no figure.
 * What is built from them is our reconstruction, never printed, so the name says so wherever the record is cited. */
export const BATTLEDROIDS_KIT_LABELS = "TCI kit labels (our reconstruction: not printed)";

/** A design of this edition printed outside the book's ten listings: the Merlin worked example, the magazine's Spider, and the box backs' six
 * bipeds. It keeps the listing layout plus the source it was read from; the Merlin alone is OFFICIAL, in the book. */
export interface BattledroidOtherSpec extends BattledroidSpec {
  /** The stable record id (data/battledroids-units.ts `otherDesignId`). */
  id: string;
  /** The book, magazine or kit box the figures are printed in, and its page (a box back's one side is 1). */
  book: string;
  /** Whether the game's publisher printed the design in a named book: only the Merlin, in Battledroids. */
  official: boolean;
  /** A four-legged droid (the Goliath of the Crabgunner box back): its armor boxes are the quad's, front and rear legs. */
  quad?: true;
  /** Present only on a reconstruction: a design the kits only label, built by us under the edition's rules. Says where each figure came from and what was dropped. */
  reconstruction?: { sources: readonly ReconstructionNote[]; dropped: readonly string[] };
}

/** An other design's record id: stable, distinct from the book's `battledroids-listing-*` ids. */
export const otherDesignId = (slug: string): string => `battledroids-other-${slug}`;

/** Every design the edition prints outside pp. 16-17, in source order. Figures read on the page image; see `slips` for each contradiction. */
export const BATTLEDROIDS_OTHER_DESIGNS: readonly BattledroidOtherSpec[] = [
  {
    // The book's worked example, finished on p. 25: PPC and LRM 5 in the right torso, a medium laser in each arm, flamer and machine gun in the left.
    id: otherDesignId("merlin"), book: BATTLEDROIDS_SHEETS, page: 25, official: true,
    chassis: "Merlin", model: "Merlin", tons: 60, walk: 4, jump: 4, heatSinks: 18,
    engine: { maker: "Pitban", rating: 240, tons: 11.5 },
    armor: {
      factor: 192, tons: 12,
      boxes: { HD: { front: 9 }, CT: { front: 26, rear: 13 }, LT: { front: 19, rear: 9 }, RT: { front: 19, rear: 9 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 24 }, RL: { front: 24 } },
    },
    mounts: [["ppc-is", "RT"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["lrm-5-is", "RT"], ["flamer-is", "LT"], ["machine-gun-is", "LT"],
      ["ammo-lrm-5-is", "RT"], ["ammo-machine-gun-is", "LT"]],
    slips: [
      corrected("The page's armor split puts 28 on each arm and 0 on the head: 28 is more than the 20 its 10 boxes allow, and the sheet's own diagram leaves the head's 9 open. The record uses 20 and 9, which with the page's other figures give the 192 points and 12 tons it allots (audit s. 3.6)."),
      corrected("The page gives the machine gun 1 ton of rounds for 100 shots; the Weapons Table (p. 20) gives 200 shots a ton, and only the full ton makes the parts add to the 60 tons. The record stores the ton, which holds 200 shots (audit s. 3.6)."),
    ],
  },
  {
    // Game News #3 p. 13: four medium lasers, one in the head, one in the center torso and one in each arm; six jump jets.
    id: otherDesignId("spider"), book: BATTLEDROIDS_MAGAZINE, page: 13, official: false,
    chassis: "Spider", model: "SPI-5R", tons: 30, walk: 6, jump: 8, heatSinks: 13,
    engine: { maker: "GM", rating: 180, tons: 7 },
    armor: {
      factor: 64, tons: 4,
      boxes: { HD: { front: 6 }, CT: { front: 10, rear: 4 }, LT: { front: 6, rear: 2 }, RT: { front: 6, rear: 2 }, LA: { front: 7 }, RA: { front: 7 }, LL: { front: 7 }, RL: { front: 7 } },
    },
    mounts: [["medium-laser-is", "HD"], ["medium-laser-is", "CT"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"]],
  },
  {
    // TCI Dougram box back: PPC and LRM 10 in the right arm, two tons of LRM rounds in the right torso; six jump jets.
    id: otherDesignId("griffin-grf-2n"), book: BATTLEDROIDS_KIT_BACKS, page: 1, official: false,
    chassis: "Griffin", model: "GRF-2N", tons: 55, walk: 5, jump: 6, heatSinks: 13,
    engine: { maker: "CoreTek", rating: 275, tons: 15.5 },
    armor: {
      factor: 144, tons: 9,
      boxes: { HD: { front: 7 }, CT: { front: 20, rear: 6 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: { front: 13 }, RA: { front: 13 }, LL: { front: 16 }, RL: { front: 16 } },
    },
    mounts: [["ppc-is", "RA"], ["lrm-10-is", "RA"], ["ammo-lrm-10-is", "RT", 2]],
    slips: [
      "The sheet prints 55 tons, but its own figures add to 56: with 13 heat sinks (3 tons beyond the engine's 10) its parts come to one ton more than its tonnage.",
      "Its armor boxes add to 143 against the factor of 144 it prints.",
    ],
  },
  {
    // TCI Dougram box back: autocannon and its rounds in the left torso, an LRM 10 and two tons of rounds in the right, a medium laser in the right
    // arm, a machine gun and its rounds in the head and left torso.
    id: otherDesignId("shadow-hawk-shd-3h"), book: BATTLEDROIDS_KIT_BACKS, page: 1, official: false,
    chassis: "Shadow Hawk", model: "SHD-3H", tons: 55, walk: 5, jump: 3, heatSinks: 12,
    engine: { maker: "CoreTek", rating: 275, tons: 15.5 },
    armor: {
      factor: 152, tons: 9.5,
      boxes: { HD: { front: 9 }, CT: { front: 23, rear: 8 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 }, LA: { front: 16 }, RA: { front: 16 }, LL: { front: 16 }, RL: { front: 16 } },
    },
    mounts: [["ac-5-is", "LT"], ["ammo-ac-5-is", "LT"], ["lrm-10-is", "RT"], ["ammo-lrm-10-is", "RT", 2], ["medium-laser-is", "RA"],
      ["machine-gun-is", "HD"], ["ammo-machine-gun-is", "LT"]],
    slips: ["The sheet prints 55 tons, but its own figures add to 58.5: its weapons and their rounds come to 3.5 tons more than the tonnage allows."],
  },
  {
    // TCI Dougram box back: LRM 15 and two tons of rounds in the side torsos, a large laser in the right arm, two medium lasers in the left torso,
    // an SRM 2 and its rounds in the right torso, two rear machine guns and their rounds there.
    id: otherDesignId("thunderbolt-thn-8t"), book: BATTLEDROIDS_KIT_BACKS, page: 1, official: false,
    chassis: "Thunderbolt", model: "THN-8T", tons: 65, walk: 4, jump: 0, heatSinks: 15,
    engine: { maker: "Magna", rating: 260, tons: 13.5 },
    armor: {
      factor: 208, tons: 13,
      boxes: { HD: { front: 9 }, CT: { front: 30, rear: 11 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 29 }, RL: { front: 29 } },
    },
    mounts: [["lrm-15-is", "LT"], ["ammo-lrm-15-is", "RT", 2], ["large-laser-is", "RA"], ["medium-laser-is", "LT", 2], ["srm-2-is", "RT"],
      ["ammo-srm-2-is", "RT"], ["machine-gun-is", "RT", 2, true], ["ammo-machine-gun-is", "RT"]],
    slips: [
      "The sheet prints 65 tons, but its own figures add to 64: its parts come to one ton less than the tonnage it prints.",
      corrected("The Internal Structure Table (p. 24) prints 14 leg boxes for a 65-ton droid and 15 for a 60-ton droid, which would cap a leg's armor at 28 and put this sheet's 29 on each leg over it. The table's 60 and 65 rows are swapped: the book's own Merlin text (p. 24) reads a 60-ton leg as 14, and the 1987 Manual, the Compendium, CityTech and the later tables print 14 for 60 tons and 15 for 65. The record uses 15, which allows 30, so the sheet's 29 stands."),
    ],
  },
  {
    // TCI Dougram box back: a PPC in the right arm, three SRM 2 racks and their rounds in the left torso, two medium lasers in each side torso,
    // a rear medium laser in each, two machine guns and their rounds in the left arm.
    id: otherDesignId("battlemaster-btl-5r"), book: BATTLEDROIDS_KIT_BACKS, page: 1, official: false,
    chassis: "Battlemaster", model: "BTL-5R", tons: 85, walk: 4, jump: 0, heatSinks: 18,
    engine: { maker: "VOX", rating: 340, tons: 27 },
    armor: {
      factor: 232, tons: 14.5,
      boxes: { HD: { front: 9 }, CT: { front: 40, rear: 11 }, LT: { front: 28, rear: 8 }, RT: { front: 28, rear: 8 }, LA: { front: 24 }, RA: { front: 24 }, LL: { front: 26 }, RL: { front: 26 } },
    },
    mounts: [["ppc-is", "RA"], ["srm-2-is", "LT", 3], ["ammo-srm-2-is", "LT"], ["medium-laser-is", "LT", 2], ["medium-laser-is", "RT", 2],
      ["machine-gun-is", "LA", 2], ["ammo-machine-gun-is", "LA"], ["medium-laser-is", "LT", 1, true], ["medium-laser-is", "RT", 1, true]],
    slips: ["The sheet prints 85 tons, but its own figures add to 84: its parts come to one ton less than the tonnage it prints."],
  },
  {
    // TCI Blockhead box back, first sheet: three SRM 2 racks and their rounds in the left torso, an autocannon and its rounds in the right arm and
    // torso, a medium laser in the head; five jump jets.
    id: otherDesignId("wolverine-wlv-3nb"), book: BATTLEDROIDS_KIT_BACKS, page: 1, official: false,
    chassis: "Wolverine", model: "WLV-3Nb", tons: 55, walk: 5, jump: 5, heatSinks: 12,
    engine: { maker: "CoreTek", rating: 275, tons: 15.5 },
    armor: {
      factor: 168, tons: 10.5,
      boxes: { HD: { front: 8 }, CT: { front: 24, rear: 8 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: { front: 16 }, RA: { front: 16 }, LL: { front: 16 }, RL: { front: 16 } },
    },
    mounts: [["srm-2-is", "LT", 3], ["ammo-srm-2-is", "LT"], ["ac-5-is", "RA"], ["ammo-ac-5-is", "RT"], ["medium-laser-is", "HD"]],
    slips: [
      "Its armor boxes add to 156 against the factor of 168 it prints.",
      "The sheet prints 55 tons, but its own figures add to 55.5: its parts come to half a ton more than its tonnage.",
    ],
  },
  {
    // TCI Blockhead box back, second sheet: the same weapons and movement as the 3Nb, with more armor on the legs.
    id: otherDesignId("wolverine-wlv-3nc"), book: BATTLEDROIDS_KIT_BACKS, page: 1, official: false,
    chassis: "Wolverine", model: "WLV-3Nc", tons: 55, walk: 5, jump: 5, heatSinks: 12,
    engine: { maker: "CoreTek", rating: 275, tons: 15.5 },
    armor: {
      factor: 188, tons: 12,
      boxes: { HD: { front: 8 }, CT: { front: 24, rear: 8 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: { front: 16 }, RA: { front: 16 }, LL: { front: 18 }, RL: { front: 18 } },
    },
    mounts: [["srm-2-is", "LT", 3], ["ammo-srm-2-is", "LT"], ["ac-5-is", "RA"], ["ammo-ac-5-is", "RT"], ["medium-laser-is", "HD"]],
    slips: [
      "Its armor boxes add to 160 against the factor of 188 it prints.",
      "The sheet prints 55 tons, but its own figures add to 55.5: its parts come to half a ton more than its tonnage.",
    ],
  },
  {
    // TCI Crabgunner box back, the one four-legged sheet: a PPC, the two machine guns and the rounds of both all in the center torso, an LRM 10 in each side
    // torso. Its "Rt/Lt Arm" is the front pair of legs and its "Rt/Lt Leg" the rear pair. It prints no cockpit line and no engine tons; both are the book's.
    id: otherDesignId("goliath-gol-1h"), book: BATTLEDROIDS_KIT_BACKS, page: 1, official: false, quad: true,
    chassis: "Goliath", model: "GOL-1H", tons: 80, walk: 4, jump: 0, heatSinks: 13,
    engine: { maker: "Pitban", rating: 320, tons: 22.5 },
    armor: {
      factor: 293, tons: 18.5,
      boxes: { HD: { front: 9 }, CT: { front: 50, rear: 40 }, LT: { front: 30, rear: 27 }, RT: { front: 30, rear: 27 }, FLL: { front: 20 }, FRL: { front: 20 }, RLL: { front: 20 }, RRL: { front: 20 } },
    },
    mounts: [["ppc-is", "CT"], ["lrm-10-is", "RT"], ["lrm-10-is", "LT"], ["ammo-lrm-10-is", "CT", 2], ["machine-gun-is", "CT", 2], ["ammo-machine-gun-is", "CT"]],
    slips: [
      corrected("The sheet gives the head 12 armor points and prints an armor factor of 296; a head holds at most 9, twice its 3 structure boxes plus three (p. 25). The record stores 9 on the head, so its boxes add to 293, which its 18.5 tons of armor hold. The 3 points are not moved to another location, because the sheet does not say where they would go."),
      "It places 8 equipment boxes in the center torso (the PPC's 3, two tons of rounds 2, two machine guns 2 and their ton 1); the center torso of the chart has 2 open once the engine and the gyro are in, so the rest stands past its last cell. The rules do not say which items belong elsewhere, so this slip is undetermined and the print is kept.",
    ],
  },
  {
    // TCI Set 2 booklet stat page (left column): a medium laser in the center torso, a machine gun in each arm, a ton of machine gun rounds.
    id: otherDesignId("locust-lct-1v"), book: BATTLEDROIDS_KIT_BOOKLETS, page: 1, official: false,
    chassis: "Locust", model: "LCT-1V", tons: 20, walk: 8, jump: 0, heatSinks: 10,
    engine: { maker: "LTV", rating: 160, tons: 6 },
    armor: {
      factor: 64, tons: 4,
      boxes: { HD: { front: 8 }, CT: { front: 10, rear: 2 }, LT: { front: 8, rear: 2 }, RT: { front: 8, rear: 2 }, LA: { front: 4 }, RA: { front: 4 }, LL: { front: 8 }, RL: { front: 8 } },
    },
    mounts: [["medium-laser-is", "CT"], ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-is", "CT"]],
    slips: [
      "The set is branded BattleTech (TM 1985 FASA, (c) 1986 TCI), not Battledroids: it is a later booklet than the 1984 box backs.",
      "The page's tons (structure 2.0, engine 6, gyro 2, cockpit 3, armor 4, and the weapons) add to exactly 20 with no slip.",
    ],
  },
  {
    // TCI Set 2 booklet stat page (right column): PPC in the right arm, LRM 10 and its two tons of rounds in the right torso; five jump jets.
    id: otherDesignId("griffin-grf-1n-set-2"), book: BATTLEDROIDS_KIT_BOOKLETS, page: 1, official: false,
    chassis: "Griffin", model: "GRF-1N", tons: 55, walk: 5, jump: 5, heatSinks: 12,
    engine: { maker: "CoreTek", rating: 275, tons: 15.5 },
    armor: {
      factor: 152, tons: 9.5,
      boxes: { HD: { front: 9 }, CT: { front: 20, rear: 7 }, LT: { front: 20, rear: 7 }, RT: { front: 20, rear: 7 }, LA: { front: 14 }, RA: { front: 14 }, LL: { front: 17 }, RL: { front: 17 } },
    },
    mounts: [["ppc-is", "RA"], ["lrm-10-is", "RT"], ["ammo-lrm-10-is", "RT", 2]],
    slips: [
      "This is the Set 2 booklet's GRF-1N: 5 jump, 152 armor and the LRM 10 in the right torso. It is not the book's own GRF-1N listing (p. 16: 6 jump, 144 armor), and it differs from the box back's GRF-2N (6 jump, 144 armor, the LRM 10 in the right arm).",
      "The set is branded BattleTech (TM 1985 FASA, (c) 1986 TCI), not Battledroids.",
    ],
  },
  {
    // TCI Set 1 booklet stat sheet (left column, photographed at an angle): a four-legged droid with a PPC and an SRM 6 in the right torso and a ton of rounds in the left.
    // Its "Rt/Lt Arm" is the front pair of legs and its "Rt/Lt Leg" the rear pair, as on the Crabgunner back.
    id: otherDesignId("scorpion-scp-1n"), book: BATTLEDROIDS_KIT_BOOKLETS, page: 1, official: false, quad: true,
    chassis: "Scorpion", model: "SCP-1N", tons: 55, walk: 6, jump: 0, heatSinks: 10,
    engine: { maker: "VOX", rating: 330, tons: 24.5 },
    armor: {
      factor: 112, tons: 7,
      boxes: { HD: { front: 8 }, CT: { front: 24, rear: 8 }, LT: { front: 11, rear: 5 }, RT: { front: 11, rear: 5 }, FLL: { front: 10 }, FRL: { front: 10 }, RLL: { front: 10 }, RRL: { front: 10 } },
    },
    mounts: [["ppc-is", "RT"], ["srm-6-is", "RT"], ["ammo-srm-6-is", "LT"]],
    slips: [
      "The set is branded BattleTech (TM 1985 FASA, (c) 1986 TCI), not Battledroids. Its sheet is cut off at the left edge in the photograph, and the middle column of figures sits one line below its labels: read in order, they are heat sinks 10, gyro 4, cockpit 3, armor 112 (7 tons), head 8, center torso 24/8, side torsos 11/5, front legs 10, rear legs 10.",
      "Every figure is printed, and the parts add to exactly 55 tons. The kit's flare cannon, I.R. spot and tow bar (assembly sheet callouts) have no figures and no Battledroids equipment, so they are not on the record.",
      "The sheet prints its own four-legged rules, worded more fully than the Crabgunner back's: see the quad rules on the sheet.",
    ],
  },
  {
    // TCI Set 1 booklet stat sheet (right column): the same Shadow Hawk as the book's p. 16 listing and the Jakt box sticker, with the rounds elsewhere.
    id: otherDesignId("shadow-hawk-shd-2h-set-1"), book: BATTLEDROIDS_KIT_BOOKLETS, page: 1, official: false,
    chassis: "Shadow Hawk", model: "SHD-2H", tons: 55, walk: 5, jump: 3, heatSinks: 12,
    engine: { maker: "CoreTek", rating: 275, tons: 15.5 },
    armor: {
      factor: 152, tons: 9.5,
      boxes: { HD: { front: 9 }, CT: { front: 23, rear: 8 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 }, LA: { front: 16 }, RA: { front: 16 }, LL: { front: 16 }, RL: { front: 16 } },
    },
    mounts: [["ac-5-is", "LT"], ["ammo-ac-5-is", "LT"], ["lrm-5-is", "RT"], ["ammo-lrm-5-is", "RT"], ["srm-2-is", "HD"], ["ammo-srm-2-is", "CT"], ["medium-laser-is", "RA"]],
    slips: [
      "The Set 1 sheet is a second printing of the SHD-2H: it follows the booklet's own columns (autocannon LT 4, its rounds LT, LRM 5 RT, its rounds RT, SRM 2 in the head, SRM rounds CT, medium laser RA; each rounds line 1 box). The Jakt box sticker and the book's p. 16 listing (offered as the book's SHD-2H) put the LRM rounds and the SRM rounds in the left torso and give the LRM 5 two critical boxes; the record keeps the booklet's places and one box, which the catalog's own LRM 5 also takes.",
      "The set is branded BattleTech (TM 1985 FASA, (c) 1986 TCI), not Battledroids.",
    ],
  },
  {
    // RECONSTRUCTION. The Set 3 assembly sheet labels THUNDERBOLT TDR-5S; the box back's THN-8T carries a near-identical loadout.
    id: otherDesignId("thunderbolt-tdr-5s"), book: BATTLEDROIDS_KIT_LABELS, page: 1, official: false,
    chassis: "Thunderbolt", model: "TDR-5S", tons: 65, walk: 4, jump: 0, heatSinks: 15,
    engine: { maker: "Magna", rating: 260, tons: 13.5 },
    armor: {
      factor: 208, tons: 13,
      boxes: { HD: { front: 9 }, CT: { front: 30, rear: 11 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 29 }, RL: { front: 29 } },
    },
    mounts: [["large-laser-is", "RA"], ["medium-laser-is", "LT", 3], ["lrm-15-is", "RT"], ["srm-2-is", "RT"], ["ammo-srm-2-is", "RT"], ["ammo-lrm-15-is", "CT", 2],
      ["machine-gun-is", "LA", 2], ["ammo-machine-gun-is", "LA"]],
    reconstruction: {
      sources: [
        { figure: "The design and its name, THUNDERBOLT TDR-5S", from: "kit label", detail: "Set 3 assembly sheet; no figure is printed on it." },
        { figure: "65 tons, engine 260, walking 4, 15 heat sinks, armor 208 and its boxes", from: "later book", detail: "The design's readout entry as MegaMek's data records it (source line TR:3039); no page was checked. The tonnage, engine, sinks and 208 total also equal the box back's THN-8T." },
        { figure: "Large laser, three medium lasers, LRM 15, SRM 2, two machine guns", from: "later book", detail: "The same entry; the kit sheet labels no weapon, and the box back's THN-8T carries two medium lasers instead of three." },
        { figure: "Legs 29 each and side torsos 24 front", from: "later book", detail: "The same entry's split, which the box back's THN-8T also prints. A 65-ton leg has 15 structure boxes and holds 30 armor once the Internal Structure Table's swapped 60 and 65 rows (p. 24) are read the right way round, so the 208 total and the 13 tons stand." },
        { figure: "Placement and the tons of rounds (LRM 15: 2, SRM 2: 1, machine gun: 1)", from: "our choice", detail: "The entry's layout, with the round counts taken from its critical slots; Battledroids sells ammunition by the ton. The parts add to exactly 65 tons." },
      ],
      dropped: [],
    },
  },
  {
    // RECONSTRUCTION. The Set 3 assembly sheet labels BATTLEMASTER BLR-1G; the box back's BTL-5R carries a different loadout.
    id: otherDesignId("battlemaster-blr-1g"), book: BATTLEDROIDS_KIT_LABELS, page: 1, official: false,
    chassis: "Battlemaster", model: "BLR-1G", tons: 85, walk: 4, jump: 0, heatSinks: 18,
    engine: { maker: "VOX", rating: 340, tons: 27 },
    armor: {
      factor: 232, tons: 14.5,
      boxes: { HD: { front: 9 }, CT: { front: 40, rear: 11 }, LT: { front: 28, rear: 8 }, RT: { front: 28, rear: 8 }, LA: { front: 24 }, RA: { front: 24 }, LL: { front: 26 }, RL: { front: 26 } },
    },
    mounts: [["ppc-is", "RA"], ["srm-6-is", "LT"], ["ammo-srm-6-is", "LT", 2], ["medium-laser-is", "LT", 2], ["medium-laser-is", "LT", 1, true],
      ["medium-laser-is", "RT", 2], ["medium-laser-is", "RT", 1, true], ["machine-gun-is", "LA", 2], ["ammo-machine-gun-is", "LT"]],
    reconstruction: {
      sources: [
        { figure: "The design and its name, BATTLEMASTER BLR-1G", from: "kit label", detail: "Set 3 assembly sheet; no figure is printed on it." },
        { figure: "85 tons, engine 340, walking 4, 18 heat sinks, armor 232 and its boxes", from: "later book", detail: "The design's readout entry as MegaMek's data records it (source line TR:3039); no page was checked. The armor equals the box back's BTL-5R." },
        { figure: "PPC, SRM 6, six medium lasers (one rear in each side torso), two machine guns", from: "later book", detail: "The same entry; the box back's BTL-5R carries three SRM 2 racks and four front medium lasers instead." },
        { figure: "Placement and the tons of rounds (SRM 6: 2, machine gun: 1)", from: "our choice", detail: "The entry's layout; Battledroids sells ammunition by the ton. The parts add to exactly 85 tons." },
      ],
      dropped: [],
    },
  },
];

/** The other designs as a screen lists them apart from the book's ten: id, name, page, book, slip and whether it is OFFICIAL. */
export const BATTLEDROIDS_OTHER_DESIGNS_LIST: readonly ReadyMadeDesign[] = BATTLEDROIDS_OTHER_DESIGNS.map((spec) => ({
  id: spec.id,
  name: spec.model === spec.chassis ? spec.chassis : `${spec.model} ${spec.chassis}`,
  sheet: spec.page,
  book: spec.book,
  slips: spec.slips,
  official: spec.official,
  ...(spec.reconstruction === undefined ? {} : { reconstruction: spec.reconstruction }),
}));

/** The ten listings as a screen sorts and prints them: id, name, page and any slip (figures only). */
export const BATTLEDROIDS_READY_MADE_LIST: readonly ReadyMadeDesign[] = BATTLEDROIDS_READY_MADE.map((spec) => ({
  id: readyMadeId(spec),
  name: `${spec.model} ${spec.chassis}`,
  sheet: spec.page,
  book: BATTLEDROIDS_SHEETS,
  slips: spec.slips,
}));

/** A tank, a jeep or the squad: the play chapter gives no construction rules and no record sheet, only the figures on pp. 22-23. */
export const BATTLEDROIDS_FIXED_UNITS: readonly FixedUnit[] = [
  {
    id: "scorpion", name: "SCR-8N Scorpion", kind: "tank", page: 22,
    // Four MP in a turn it does not fire, three in a turn it does (p. 22); every tank carries the same armor.
    mp: { move: 4, fire: 3 },
    armor: { front: 20, side: 10, rear: 8, turret: 5 },
    loadouts: [[{ name: "SRM 6", shots: 15, count: 3, arc: "front" }]],
    notes: [{ text: "This tank has no turret, and its three 6-pack short-range missile launchers fire forward, 15 shots each (p. 22).", page: 22 }],
  },
  {
    id: "hunter", name: "HNT-3R Hunter", kind: "tank", page: 22,
    mp: { move: 4, fire: 3 },
    armor: { front: 20, side: 10, rear: 8, turret: 5 },
    loadouts: [[{ name: "LRM 20", shots: 18, arc: "front" }]],
    notes: [{ text: "This tank has no turret, and its 20-pack long-range missile launcher fires forward with ammunition for 18 shots (p. 22).", page: 22 }],
  },
  {
    id: "vedette", name: "VDE-3T Vedette", kind: "tank", page: 22,
    mp: { move: 4, fire: 3 },
    armor: { front: 20, side: 10, rear: 8, turret: 5 },
    turret: true,
    loadouts: [[{ name: "Auto Cannon", shots: 40, arc: "turret" }, { name: "Machine Gun", shots: 200, arc: "turret" }]],
    notes: [{ text: "Its turret carries an autocannon with 40 shots and a machine gun with 200, and fires in any direction (p. 22).", page: 22 }],
  },
  {
    id: "jeep-srm", name: "Jeep (SRM 2)", kind: "jeep", page: 22,
    // Six MP in a turn it does not fire, five in a turn it does; five points of damage kill it (p. 22).
    mp: { move: 6, fire: 5 },
    destroyedBy: 5,
    loadouts: [[{ name: "SRM 2", shots: 5, arc: "any" }]],
    notes: [{ text: "The launcher fires in any direction and carries enough ammunition for 5 shots (p. 22).", page: 22 }],
  },
  {
    id: "jeep-mg", name: "Jeep (machine gun)", kind: "jeep", page: 22,
    mp: { move: 6, fire: 5 },
    destroyedBy: 5,
    loadouts: [[{ name: "Machine Gun", shots: 10, arc: "any" }]],
    notes: [{ text: "The machine gun fires in any direction and carries enough ammunition for 10 shots (p. 22).", page: 22 }],
  },
  {
    id: "squad", name: "Infantry squad", kind: "infantry", page: 23,
    // Nine men, one hex a turn; one point of damage kills the unit (p. 23).
    troopers: 9,
    mp: 1,
    destroyedBy: 1,
    loadouts: [[{ name: "SRM 2", shots: 12, arc: "any" }], [{ name: "Machine Gun", shots: 25, arc: "any" }]],
    notes: [{ text: "A squad is nine men, and carries either a 2-pack short-range missile launcher with 12 shots or one machine gun with 25 (p. 23).", page: 23 }],
  },
];
