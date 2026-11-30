// Threats are enemies the setting describes but the builder does not make: the Na'xir swarm, the death root, the
// entity under the mountain, and factions outside the Imperium. A threat carries the same defensive ratings and
// mounted weapons a unit record does, so `asUnitDesign` lets the ordinary attack resolver fight it without a second
// combat system. Every trait is marked `proposal`: the story gives the behaviour, we wrote the rule.
import type {
  Defence,
  Facing,
  MountedWeapon,
  UnitClass,
  UnitDesign,
} from "./types";

export type ThreatKind = "swarm" | "xenoflora" | "psychic" | "faction";

export interface ThreatTrait {
  readonly id: string;
  readonly name: string;
  readonly effect: string;
  readonly proposal: true;
}

export interface Threat {
  readonly id: string;
  readonly name: string;
  readonly kind: ThreatKind;
  /** What it is on the table, when it can be attacked at all. */
  readonly unitClass?: UnitClass;
  readonly massTons?: number;
  readonly defence?: Readonly<Partial<Record<Facing, Defence>>>;
  readonly weapons?: readonly MountedWeapon[];
  readonly crew?: number;
  readonly traits: readonly ThreatTrait[];
  /** Where the capture describes it. */
  readonly chapters: readonly number[];
  readonly notes: string;
}

const defence = (
  front: number,
  side: number,
  rear: number,
): Readonly<Partial<Record<Facing, Defence>>> => ({
  front: { rating: front, integrity: Math.ceil(front / 2) },
  side: { rating: side, integrity: Math.ceil(side / 2) },
  rear: { rating: rear, integrity: Math.ceil(rear / 2) },
});

const trait = (id: string, name: string, effect: string): ThreatTrait => ({
  id,
  name,
  effect,
  proposal: true,
});

/** Warriors hatch in generations of this size, per chamber. */
export const WARRIORS_PER_CHAMBER = 5000;
/** Standard days between generations in one incubation chamber. */
export const HIVE_GENERATION_DAYS = 43;

export const THREATS: readonly Threat[] = [
  {
    id: "naxir-warrior",
    name: "Na'xir Warrior Stand",
    kind: "swarm",
    unitClass: "infantry",
    massTons: 0.3,
    defence: defence(3, 2, 1),
    weapons: [{ weaponId: "infantry-rifle", count: 3 }],
    traits: [
      trait(
        "chitin",
        "Chitin",
        "DR counts as one higher against ballistic weapons.",
      ),
      trait(
        "no-morale",
        "No Morale",
        "Never takes a morale check and never withdraws.",
      ),
    ],
    chapters: [55, 56, 139],
    notes:
      "Three troopers to a stand: 2.5 m, around 200 kg, overlapping near-black plates, rifle with a bayonet.",
  },
  {
    id: "naxir-flier",
    name: "Na'xir Flier",
    kind: "swarm",
    unitClass: "air",
    massTons: 0.5,
    defence: defence(2, 1, 1),
    weapons: [{ weaponId: "light-laser", count: 1 }],
    traits: [
      trait(
        "aerial-breed",
        "Aerial Breed",
        "Deploys from a drop pod even if the pod is destroyed.",
      ),
      trait(
        "no-morale",
        "No Morale",
        "Never takes a morale check and never withdraws.",
      ),
    ],
    chapters: [55, 56],
    notes:
      "Buzzing wings and a yellow laser rifle; the first wave out of a hive ship's pods.",
  },
  {
    id: "naxir-heavy",
    name: "Na'xir Heavy",
    kind: "swarm",
    unitClass: "mech",
    massTons: 30,
    defence: defence(10, 8, 6),
    weapons: [{ weaponId: "organic-lens-laser", count: 2 }],
    traits: [
      trait(
        "carapace",
        "Carapace",
        "Ignores the first critical it suffers each game.",
      ),
      trait(
        "stinger",
        "Stinger",
        "Melee attack at WR 12, damage 5, in the knife band.",
      ),
    ],
    chapters: [55, 107],
    notes:
      "Twelve metres and thirty tonnes on eight legs, with a scorpion tail and a war harness carrying two cannon.",
  },
  {
    id: "naxir-hive-ship",
    name: "Na'xir Hive Ship",
    kind: "swarm",
    unitClass: "spacecraft",
    massTons: 300000,
    defence: defence(18, 14, 10),
    weapons: [
      { weaponId: "spinal-cannon", count: 1 },
      { weaponId: "organic-lens-laser", count: 4 },
    ],
    crew: 1,
    traits: [
      trait(
        "spinal-mount",
        "Spinal Mount",
        "Its spinal cannon fires into orbit and pierces a destroyer lengthwise.",
      ),
      trait(
        "incubator",
        "Incubator",
        "Each intact chamber adds 5,000 warriors every 43 standard days.",
      ),
      trait(
        "drop-pods",
        "Drop Pods",
        "Launches detachable pods, aerial breed first; survivors fly out of a wreck.",
      ),
    ],
    chapters: [139],
    notes:
      "Roughly half again a fleet carrier in mass. It lands, becomes the hive, and keeps its spinal cannon aimed up.",
  },
  {
    id: "death-root-colony",
    name: "Death Root Colony",
    kind: "xenoflora",
    defence: defence(8, 8, 8),
    traits: [
      trait(
        "distributed",
        "Distributed",
        "Takes half damage, rounded up, from any single hit; ignores criticals.",
      ),
      trait(
        "immobile",
        "Immobile",
        "Cannot move; its tendrils reach one hex and hold a unit that fails a Piloting check.",
      ),
      trait(
        "fear",
        "Fear",
        "A psychic fear effect makes it release and recoil for one turn.",
      ),
    ],
    chapters: [78, 102, 128],
    notes:
      "The growth that makes the Snarl dangerous: a vine network with a single debatedly sapient mind.",
  },
  {
    id: "shadow-entity",
    name: "The Entity Under the Mountain",
    kind: "psychic",
    traits: [
      trait(
        "mind-attack",
        "Mind Attack",
        "Attacks morale, not armour: 2D6 + power against the pilot's Piloting.",
      ),
      trait(
        "gravity",
        "Gravity",
        "May lift or drop one mech a turn; the pilot makes a Piloting check.",
      ),
      trait(
        "survivor",
        "Survivor",
        "Cannot be destroyed by orbital bombardment; only a psychic attack reaches it.",
      ),
    ],
    chapters: [116, 121, 130, 132],
    notes:
      "Old, invisible to sensors, and armed with gravity technology the Imperium cannot match. A scenario, not a unit.",
  },
  {
    id: "black-raptor-fleet",
    name: "Black Raptor Fleet",
    kind: "faction",
    traits: [
      trait(
        "warp-drives",
        "Warp Drives",
        "May enter from any map edge once per scenario.",
      ),
      trait(
        "no-port",
        "No Known Port",
        "Cannot resupply: its units never reload or recharge beyond their opening load.",
      ),
    ],
    chapters: [45, 97],
    notes:
      "The fourth Torean ark-fleet, which refused the Imperium and disappeared with its drives 145 years ago.",
  },

  // The Singularity: a corporate AI polity across the border. It fights with remote-piloted mechs and the control
  // ships that fly them (ch. 23, 36), then with its fourth-generation Erinyes (ch. 42, 59, 136) and corporate
  // security divisions (ch. 59, 64). Numbers are ours; the shapes and names are the story's and the workbook's.
  {
    id: "singularity-myrmidon",
    name: "Singularity F-1 Myrmidon",
    kind: "faction",
    unitClass: "mech",
    massTons: 60,
    defence: defence(11, 9, 7),
    weapons: [
      { weaponId: "rotary-autocannon", count: 2 },
      { weaponId: "short-range-missiles", count: 1 },
    ],
    crew: 0,
    traits: [
      trait(
        "remote-pilot",
        "Remote Pilot",
        "No crew. If its control ship is destroyed, every weapon rating drops by 1 for the rest of the scenario.",
      ),
      trait(
        "first-generation",
        "First Generation",
        "Its armour is a generation behind: the first penetrating hit each game also rolls a critical.",
      ),
    ],
    chapters: [23, 31, 62],
    notes:
      "Sixty tonnes, built for the sneak attack at Wolf 1069 and still a line-breaker: a remote pilot sits in a mobile base behind the front.",
  },
  {
    id: "singularity-erinyes",
    name: "Singularity DF-4 Erinyes",
    kind: "faction",
    unitClass: "mech",
    massTons: 55,
    defence: defence(14, 12, 10),
    weapons: [
      { weaponId: "heavy-ion-rifle", count: 1 },
      { weaponId: "bladestorm-missile", count: 1 },
      { weaponId: "rotary-autocannon", count: 2 },
    ],
    crew: 1,
    traits: [
      trait(
        "ai-assisted",
        "AI-Assisted",
        "May re-roll one failed attack check per game.",
      ),
      trait(
        "ablative-coat",
        "Ablative Coat",
        "The first penetrating hit each game does one less damage.",
      ),
    ],
    chapters: [42, 59, 136],
    notes:
      "The first fourth-generation mech mass-produced in either polity: Bladestorm MIRVs, a heavy ion rifle, and RSiNC ablative armour.",
  },
  {
    id: "singularity-control-ship",
    name: "Singularity Control Ship",
    kind: "faction",
    unitClass: "spacecraft",
    massTons: 5000,
    defence: defence(12, 10, 8),
    weapons: [
      { weaponId: "point-defense", count: 2 },
      { weaponId: "short-range-missiles", count: 1 },
    ],
    crew: 40,
    traits: [
      trait(
        "drone-mother",
        "Drone Mother",
        "Fields up to four remote mechs; each one it launches keeps its full weapon ratings while the ship lives.",
      ),
      trait(
        "exposed-command",
        "Exposed Command",
        "A critical hit may be taken as a control-link hit instead: every remote mech loses 1 WR until the link is restored.",
      ),
    ],
    chapters: [23, 36],
    notes:
      "The ship a Myrmidon lance is flown from. Admiral Nakagami won the war by killing these and their pilots, not the mechs (ch. 23).",
  },
  {
    id: "singularity-security-division",
    name: "Singularity Security Division",
    kind: "faction",
    unitClass: "infantry",
    massTons: 0.5,
    defence: defence(4, 3, 2),
    weapons: [
      { weaponId: "flechette-rifle", count: 2 },
      { weaponId: "man-portable-missile", count: 1 },
    ],
    crew: 10,
    traits: [
      trait(
        "corporate-legion",
        "Corporate Legion",
        "Ignores the first morale failure each game; will not withdraw while its contract holds.",
      ),
      trait(
        "mixed-kit",
        "Mixed Kit",
        "One stand may exchange its rifle for a support weapon at the start of a scenario.",
      ),
    ],
    chapters: [59, 64],
    notes:
      "Every Singularity megacorp keeps its own security division and its own arms production (ch. 59). Better equipped than a marine, and paid rather than sworn.",
  },

  // Pirates: a converted destroyer, a boarding crew, and the Pirate Queen's prototype. The Black Queen's Revenge is
  // canon (180 m, 15,000 t, two shuttle bays knocked into one mech bay, ch. 19); the rest is the story's example.
  {
    id: "pirate-raider",
    name: "Pirate Raider (Converted Destroyer)",
    kind: "faction",
    unitClass: "spacecraft",
    massTons: 15000,
    defence: defence(9, 7, 5),
    weapons: [
      { weaponId: "light-autocannon", count: 4 },
      { weaponId: "short-range-missiles", count: 2 },
    ],
    crew: 120,
    traits: [
      trait(
        "converted-hull",
        "Converted Hull",
        "Carries and launches one mech in place of its shuttles.",
      ),
      trait(
        "boarding-action",
        "Boarding Action",
        "May grapple a disabled ship and take it as a prize instead of destroying it.",
      ),
    ],
    chapters: [19, 60],
    notes:
      "The Black Queen's Revenge: 180 metres, 15,000 tonnes, once the SS Astraeus, with a mech bay cut out of two shuttle bays.",
  },
  {
    id: "pirate-boarding-crew",
    name: "Pirate Boarding Crew",
    kind: "faction",
    unitClass: "infantry",
    massTons: 0.3,
    defence: defence(3, 2, 1),
    weapons: [
      { weaponId: "flechette-pistol", count: 2 },
      { weaponId: "combat-shotgun", count: 1 },
    ],
    crew: 8,
    traits: [
      trait(
        "scavengers",
        "Scavengers",
        "Starts with one random support weapon; never resupplies during a scenario.",
      ),
      trait(
        "press-ganged",
        "Press-Ganged",
        "Takes a morale check at 9 after its first casualty.",
      ),
    ],
    chapters: [19, 60],
    notes:
      "A mixed bag of scarred volunteers and pressed crew with antique pistols, cut-down shotguns and whatever was bolted on.",
  },
  {
    id: "pirate-queen-megaera",
    name: "YF-4 Megaera (Pirate Queen)",
    kind: "faction",
    unitClass: "mech",
    massTons: 50,
    defence: defence(13, 11, 8),
    weapons: [
      { weaponId: "short-range-missiles", count: 2 },
      { weaponId: "rotary-autocannon", count: 1 },
    ],
    crew: 1,
    traits: [
      trait("prototype", "Prototype", "Ignores the first critical each game."),
      trait(
        "vectoring-nozzles",
        "Vectoring Nozzles",
        "+2 hexes of movement, and may re-roll one Piloting check per game.",
      ),
    ],
    chapters: [19, 60],
    notes:
      "Autenrieth-Fujita's matte-black prototype, built around Annie Royce's own combat recordings and handed to the Pirate Queen of Nepenthe.",
  },
];

const THREATS_BY_ID: ReadonlyMap<string, Threat> = new Map(
  THREATS.map((threat) => [threat.id, threat]),
);

export const threatById = (id: string): Threat | undefined =>
  THREATS_BY_ID.get(id);

/**
 * A threat as an attackable record. Threats with no unit class or no facings — the entity, the faction, the
 * scenario pieces — have nothing to shoot at, so they return undefined by design.
 */
export const asUnitDesign = (threat: Threat): UnitDesign | undefined => {
  if (threat.unitClass === undefined || threat.defence === undefined)
    return undefined;
  const mobile = threat.unitClass === "mech" || threat.unitClass === "vehicle";
  return {
    id: `threat-${threat.id}`,
    name: threat.name,
    class: threat.unitClass,
    mass: threat.massTons ?? 1,
    quality: "veteran",
    armourTypeId: threat.unitClass === "spacecraft" ? "warship" : "heavy",
    defence: threat.defence,
    weapons: threat.weapons ?? [],
    crew: threat.crew ?? 1,
    ...(mobile ? { speedKph: 40 } : {}),
    ...(threat.unitClass === "air" ? { speedKph: 300 } : {}),
    ...(threat.unitClass === "spacecraft" ? { thrust: 2 } : {}),
  };
};

/**
 * How many new warriors a hive has bred in a span of days. Only a threat with the incubator trait grows; anything
 * else returns zero, so a caller can ask every threat without a type check.
 */
export const hiveGrowth = (
  threat: Threat,
  days: number,
  chambers = 1,
): number => {
  if (!threat.traits.some((entry) => entry.id === "incubator")) return 0;
  const safeDays = Math.max(0, days);
  const safeChambers = Math.max(0, Math.floor(chambers));
  return (
    Math.floor(safeDays / HIVE_GENERATION_DAYS) *
    WARRIORS_PER_CHAMBER *
    safeChambers
  );
};

/** The lines a scenario card prints for a threat. */
export const threatSummary = (threat: Threat): string[] => {
  const lines = [
    `${threat.name} — ${threat.kind}${threat.massTons === undefined ? "" : `, ${String(threat.massTons)} t`}`,
  ];
  for (const entry of threat.traits)
    lines.push(`${entry.name}: ${entry.effect}`);
  return lines;
};
