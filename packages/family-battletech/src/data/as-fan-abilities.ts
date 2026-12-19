// Alpha Strike and Aces abilities for fan-made gear that is not a weapon: our own codes, not printed ones. The Companion ignores an item it does not
// list (p. 101), so without these the gear would do nothing on a card. The converters add them (data/as-convert-fan.ts says which item earns which),
// the unit page and the play aids explain them, and the method is in docs/archaeology-sampson-figures.md section 6.
// This file imports nothing, so the pages that only explain the codes do not load the catalog rows.

export interface FanAbility {
  readonly code: string;
  readonly name: string;
  readonly gloss: string;
  /** What each one adds to the Point Value, as the book's force bonuses do. Set beside the canon items of about the same Battle Value: Beagle probe
   * 10 BV is 1 point, Bloodhound 25 and Guardian ECM 61 are 2, Angel ECM 100 is 3 (ASC p. 140). Left out: an item with a Battle Value of 0, or none. */
  readonly pv?: number;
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
];

export const FAN_ABILITY_CODES: readonly string[] = FAN_ABILITIES.map((one) => one.code);

/** What one of each adds to the Point Value (ours), by code. */
export const FAN_FORCE_BONUS: Readonly<Record<string, number>> = Object.fromEntries(FAN_ABILITIES.flatMap((one) => (one.pv === undefined ? [] : [[one.code, one.pv]])));
