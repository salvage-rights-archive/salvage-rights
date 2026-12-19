// Alpha Strike and Aces abilities for fan-made gear that is not a weapon: our own codes, not printed ones. The Companion ignores an item it does not
// list (p. 101), so without these the gear would do nothing on a card. The converters add them (data/as-convert-fan.ts says which item earns which),
// the unit page and the play aids explain them, and the method is in docs/archaeology-sampson-figures.md section 6 and, for Pleiades Mechworks, docs/pleiades-alpha-strike.md.
// This file imports nothing, so the pages that only explain the codes do not load the catalog rows.

export interface FanAbility {
  readonly code: string;
  readonly name: string;
  readonly gloss: string;
  /** What each one adds to the Point Value, as the book's force bonuses do. Set beside the canon items of about the same Battle Value: Beagle probe
   * 10 BV is 1 point, Bloodhound 25 and Guardian ECM 61 are 2, Angel ECM 100 is 3 (ASC p. 140). Left out: an item with a Battle Value of 0, or none. */
  readonly pv?: number;
  /** The share it adds to the unit's Armor Factor. The Blue Saviour takes the Blue Shield's: Battle Value adds 0.2 to the armor's multiplier of 1
   * (TO:AUE p. 192). The Companion gives the Blue Shield itself no ability and no Point Value. */
  readonly pvArmor?: number;
  /** The share of the card's LRM and SRM damage it adds, counted as the Attack Damage Factor counts damage. Alcyone takes Artemis IV's, which it is
   * mounted like and rules out: Battle Value multiplies the launcher by 1.2 (TechManual). */
  readonly pvMissiles?: number;
}

const DRONE_PLAY =
  "It starts with its carrier, which sets it down or picks it up in base contact at the end of a turn in which the carrier did not move. Attacks against it are at +3; it makes none of its own. It cannot enter water, and climbs 1\" at a time.";

export const FAN_ABILITIES: readonly FanAbility[] = [
  {
    code: "GEJ",
    name: "Ground-Effect Jump Jets (unofficial)",
    gloss:
      "In place of its Move it may skim up to this many inches (three times its jump Move) along the ground, under a hover vehicle's terrain limits and costs, climbing 1\" at a time. It counts as having jumped for every to-hit modifier. A skim longer than its jump Move adds 1 heat. It may cross water, but sinks if it ends its move on water 1\" or deeper.",
  },
  {
    code: "SCRM",
    name: "Screamer Narc Pods (unofficial)",
    gloss:
      "Its Narc launcher may fire Screamer pods: a marked target takes the Narc's usual effect and also counts as marked by a friendly TAG, so homing artillery can always home on it. Each time the target takes damage later, roll 2D6: on 11+ the pod is destroyed.",
  },
  {
    code: "BSD",
    name: "Basic Spider Drone (unofficial)",
    gloss: `Carries that many basic drones: Move 4"f, destroyed by 1 damage. It moves only on orders, given by a friendly unit with line of sight in place of that unit's attack (go to a place, follow a unit, wait, or explode). No woods, rough, rubble or buildings. ${DRONE_PLAY}`,
    pv: 1,
  },
  {
    code: "ASD",
    name: "Advanced Spider Drone (unofficial)",
    gloss: `Carries that many advanced drones: Move 10"f, destroyed by 2 damage. It needs no orders and moves as a regular unit. ${DRONE_PLAY}`,
    pv: 2.5,
  },
  {
    code: "DMB",
    name: "Spider Drone Bomb Module (unofficial)",
    gloss:
      "That many of its drones carry a bomb (a drone carries one module). When the drone reaches the unit it follows, or when ordered, it explodes: 6 damage to that unit, 4 to every other unit within 1\", 2 to every unit within 3\". A bomb drone destroyed by an attack explodes on 6+ on 2D6.",
    pv: 2,
  },
  {
    code: "DMS",
    name: "Spider Drone Sensor Module (unofficial)",
    gloss: "That many of its drones carry sensors (a drone carries one module): the drone may spot for indirect fire. On an advanced drone it may also act as a TAG spotter or a C3 slave.",
    pv: 1,
  },
  {
    code: "DMC",
    name: "Spider Drone Courier Module (unofficial)",
    gloss: "That many of its drones can carry a message or about a cubic metre of cargo (a drone carries one module). It has no effect of its own; use it for scenarios that move cargo.",
  },
  {
    code: "XTUR",
    name: "Extendable Turret (unofficial)",
    gloss:
      "At the end of its movement the unit raises or lowers its turret. Raised, it counts as 1\" taller for line of sight, both ways. An attack that has line of sight only because of the raised turret deals half damage (rounded down, minimum 0*), and the target gets the partial cover modifier. A critical hit to weapons jams the turret as it is. See Thunder's Solaris7 bay.",
  },
  // Pleiades Mechworks.
  {
    code: "AAF",
    name: "Advanced Ammunition Feed (unofficial)",
    gloss:
      "One attack may use two kinds of autocannon ammunition: split the AC value between them as you like, and each part follows its own rules.",
    pv: 1,
  },
  {
    code: "ALC",
    name: "Alcyone Targeting System (unofficial)",
    gloss:
      "In place of its normal attack it may attack with its LRM or SRM value alone, 1 less (least 1), and ignore the target's TMM. It may do so as an indirect attack only if the spotter also has ALC and shares its C3 network.",
    pvMissiles: 0.2,
  },
  {
    code: "ASL",
    name: "Assault Smoke Launcher (unofficial)",
    gloss:
      "That many times in a game, at any point of its move, it may lay heavy smoke in a circle 6\" across, centred 2\" in front of it (behind it, if the launcher faces the rear). The smoke is gone at the start of the next Movement Phase.",
  },
  {
    code: "BAC",
    name: "Boosted Autocannon Rounds (unofficial)",
    gloss:
      "For its autocannons of these bores. In place of its normal attack it may attack with the AC value alone: +1 to hit at Short range, -1 at Long, and no change at Medium, except -1 for BAC20. BAC5 also reaches Extreme range with the Long value, and BAC10 reaches Long range with the Medium value. Bores of 10 and up add 1 heat to a unit that tracks heat. Not for light autocannons.",
  },
  {
    code: "BEE",
    name: "Beehive LRM Rounds (unofficial)",
    gloss:
      "In place of its normal attack, at 12\" or less, it may attack with its LRM value alone at +1 to hit, using the Medium value even at Short range: these rounds have no minimum range.",
  },
  {
    code: "BSF",
    name: "Blue Saviour Dispersion Field (unofficial)",
    gloss:
      "Switched on or off in the End Phase. While on: an attack from a unit with ENE does half damage to it (rounded down, least 1) and any other weapon attack 1 less (least 1), except one made with an AC value alone; its own weapon attacks lose 1 (least 1). It works as AMS, counts as inside hostile ECM, loses STL, cannot hide, and takes 1 heat each End Phase. After six turns of use roll 2D6 each turn: under 2 plus the turns past six, it shuts down for the game. A critical hit while it is on ends it and does 1 damage, unless the unit has CASE.",
    pvArmor: 0.2,
  },
  {
    code: "HRR",
    name: "Heavy Rotary Recoil (unofficial)",
    gloss:
      "When it attacks after moving, first roll 2D6: it needs its Skill +1, or Skill +7 if it jumped. If it fails, the attack is at +2, and a 'Mech falls after it and takes 1 damage. It may fire single shots instead: no roll, but 3 less damage for each Rotary AC/10.",
  },
  {
    code: "JHS",
    name: "Jettison-Capable Heat Sink (unofficial)",
    gloss:
      "That many times in a game, at the start of the End Phase, it may throw off a heat sink to lower its heat by 1.",
  },
  {
    code: "RDL",
    name: "Recon Drone Launcher (unofficial)",
    gloss:
      "Each launcher holds two drones; it may launch one a turn in place of its attack. A drone starts 8\" up and sinks 1\" a turn. It either looks one way, with line of sight from its own height, or shows everything within 16\" of where it was launched; it may change over each turn. The unit may spot through it. Anyone with line of sight to a point 8\" above the launcher knows that a drone went up.",
  },
  {
    code: "SPF",
    name: "Spitfire LRM Rounds (unofficial)",
    gloss:
      "An attack that uses its LRMs may fire Spitfire rounds: 1 less damage (least 1), but if it damages structure, make two critical hit rolls and not one.",
  },
  {
    code: "SRR",
    name: "Super-Heavy Rotary Recoil (unofficial)",
    gloss:
      "Whenever it attacks, first roll 2D6: it needs its Skill +2 if it stood still, or Skill +7 if it moved. If it fails, the attack is at +2, and a 'Mech falls after it and takes 1 damage. A 'Mech that jumped is destroyed after the attack. It may fire single shots instead: no roll, but 6 less damage for each Rotary AC/20.",
  },
];

export const FAN_ABILITY_CODES: readonly string[] = FAN_ABILITIES.map((one) => one.code);

/** What one of each adds to the Point Value (ours), by code. */
export const FAN_FORCE_BONUS: Readonly<Record<string, number>> = Object.fromEntries(FAN_ABILITIES.flatMap((one) => (one.pv === undefined ? [] : [[one.code, one.pv]])));
