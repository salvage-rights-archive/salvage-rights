// The atlas: systems, their bodies, the sites charted on them, and the lanes between them. Everything named here comes
// from the setting reference (docs/ten-thousand-fleets/11-setting-reference.md, chs. 1–140) unless it is marked
// proposal. Coordinates are chart units on a 1000 × 640 plate, not real space: the map is a diagram of the Imperium,
// not a projection, and the story never gives distances.
//
// The `strategic` block is the hook for the naval layer: a supply figure, whether a yard can repair a hull, and the
// lane's kind. Nothing in the tactical game reads it yet, so it can be tuned without touching a rule.
import type { StarClassId } from "./terrain";

export type Polity = "imperium" | "singularity" | "naxir" | "pirate" | "contested";

export type BodyKind =
  | "planet"
  | "moon"
  | "gas-giant"
  | "station"
  | "belt"
  | "asteroid"
  | "ringworld"
  | "hive";

export type SiteKind =
  | "capital"
  | "city"
  | "spaceport"
  | "academy"
  | "yard"
  | "station"
  | "compound"
  | "battlefield";

export interface AtlasSite {
  readonly id: string;
  readonly name: string;
  readonly kind: SiteKind;
  /** Degrees north, for the body chart. */
  readonly lat: number;
  /** Degrees east, for the body chart. */
  readonly lon: number;
  readonly note: string;
  readonly chapter?: string;
}

export interface StrategicValue {
  /** Requisition a fleet can draw here in a campaign turn; 0 is a dead stop. */
  readonly supply: number;
  /** Whether a hull can be repaired here. */
  readonly yard: boolean;
  readonly note: string;
}

export interface CelestialBody {
  readonly id: string;
  readonly name: string;
  readonly kind: BodyKind;
  /** Orbit radius in chart radii from the star; 1 is the outer edge of the plate. */
  readonly orbit: number;
  readonly radiusKm: number;
  /** Surface gravity, in g. Absent for stations and belts. */
  readonly gravityG?: number;
  readonly dayHours?: number;
  readonly atmosphere: "breathable" | "thin" | "none" | "corrosive";
  readonly population?: number;
  readonly blurb: string;
  readonly sites: readonly AtlasSite[];
  readonly strategic?: StrategicValue;
  /** Marked when the entry is our reading rather than a name the serial states. */
  readonly proposal?: true;
}

export interface GalaxySystem {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly polity: Polity;
  readonly starClass: StarClassId;
  readonly gate: boolean;
  readonly blurb: string;
  readonly chapter?: string;
  readonly bodies: readonly CelestialBody[];
}

export interface Lane {
  readonly from: string;
  readonly to: string;
  readonly kind: "gate" | "trade" | "military";
}

/** The plate the map is drawn on. The viewBox is this rectangle; zoom and pan move inside it. */
export const GALAXY_PLATE = { width: 1000, height: 640 } as const;

const site = (
  id: string,
  name: string,
  kind: SiteKind,
  lat: number,
  lon: number,
  note: string,
  chapter?: string,
): AtlasSite => ({
  id,
  name,
  kind,
  lat,
  lon,
  note,
  ...(chapter === undefined ? {} : { chapter }),
});

export const GALAXY_SYSTEMS: readonly GalaxySystem[] = [
  {
    id: "terra",
    name: "Terra",
    x: 500,
    y: 320,
    polity: "imperium",
    starClass: "g",
    gate: true,
    chapter: "18, 25, 64, 140",
    blurb:
      "The imperial core and the seat of the Imperium Stellarum. Auctoritas Station hangs above it, the Senate sits under it, and the naval yard is the largest the story names.",
    bodies: [
      {
        id: "terra",
        name: "Terra",
        kind: "planet",
        orbit: 0.42,
        radiusKm: 6371,
        gravityG: 1,
        dayHours: 24,
        atmosphere: "breathable",
        population: 11000000000,
        blurb:
          "The human home world and the imperial capital. The Xiao estate and the palace net are here; the Great Window looks out over the city.",
        sites: [
          site(
            "auctoritas",
            "Auctoritas Station",
            "capital",
            2,
            12,
            "Imperial seat: throne room, palace net, the Great Window, the Xiao estate.",
            "18, 25, 64, 140",
          ),
          site(
            "terra-yard",
            "Terra Naval Yard",
            "yard",
            -18,
            40,
            "The largest yard in the story; capital hulls are laid down here.",
            "64",
          ),
          site(
            "terra-senate",
            "The Senate",
            "city",
            34,
            -8,
            "Elects the emperor and can starve a war budget.",
            "57, 64, 86, 136",
          ),
        ],
        strategic: { supply: 6, yard: true, note: "Imperial core supply; full repair." },
      },
      {
        id: "luna",
        name: "Luna",
        kind: "moon",
        orbit: 0.5,
        radiusKm: 1737,
        gravityG: 0.17,
        dayHours: 708,
        atmosphere: "none",
        blurb: "Terra's moon; a proposal puts the deep-range sensor net here.",
        sites: [],
        proposal: true,
      },
    ],
  },
  {
    id: "vidako",
    name: "Vidako",
    x: 545,
    y: 398,
    polity: "imperium",
    starClass: "k",
    gate: true,
    chapter: "2, 4, 7, 53, 95, 135",
    blurb:
      "The academy world and the book's main stage. Two substantial cities, an orbital elevator, a fleet station, and enough cadets to field almost a hundred and fifty 'Mechs.",
    bodies: [
      {
        id: "vidako",
        name: "Vidako",
        kind: "planet",
        orbit: 0.4,
        radiusKm: 7100,
        gravityG: 1.02,
        dayHours: 27,
        atmosphere: "breathable",
        population: 2400000000,
        blurb:
          "One of the best-protected worlds outside the core, because the academy alone can field a hundred and fifty 'Mechs.",
        sites: [
          site(
            "san-teodoro",
            "San Teodoro",
            "capital",
            12,
            -32,
            "Vidako's capital: Downtown's banks and arms offices, and Uptown above them.",
            "2, 47, 135",
          ),
          site(
            "new-toledo",
            "New Toledo",
            "city",
            -26,
            24,
            "The second city; Broadleaf's industrial zone sits outside it.",
            "7, 22, 35",
          ),
          site(
            "academy",
            "Imperial Mech Academy",
            "academy",
            8,
            60,
            "Tycho Hall, the Lake, the cadet barracks — where Arc and Phoebe train.",
            "2, 3, 7, 22, 28",
          ),
          site(
            "fleet-chel",
            "Fleet Station Chel",
            "station",
            0,
            -60,
            "Vidako's naval station and the story's most common location stamp.",
            "41, 43, 48, 57, 64",
          ),
        ],
        strategic: { supply: 4, yard: true, note: "Academy world; repairs escorts, not capital hulls." },
      },
      {
        id: "pinnacle",
        name: "Pinnacle Station",
        kind: "station",
        orbit: 0.62,
        radiusKm: 3,
        atmosphere: "none",
        population: 120000,
        blurb:
          "The orbital arrival point, and the foot of the Pinnacle space elevator. Every visitor to Vidako passes through it.",
        sites: [
          site(
            "pinnacle-elevator",
            "Pinnacle Elevator",
            "station",
            0,
            0,
            "The elevator that makes Vidako's orbit reachable without a shuttle.",
            "1, 2, 20, 60, 80",
          ),
        ],
      },
    ],
  },
  {
    id: "zurah",
    name: "Zurah",
    x: 383,
    y: 322,
    polity: "imperium",
    starClass: "k",
    gate: false,
    chapter: "1, 5, 10, 35, 87, 135",
    blurb:
      "Arc's home system and an outworld: silk money on Zurah V, floating cities on Zurah IV, and the photograph of Thread City somewhere between them.",
    bodies: [
      {
        id: "zurah-v",
        name: "Zurah V",
        kind: "planet",
        orbit: 0.44,
        radiusKm: 6600,
        gravityG: 0.96,
        dayHours: 26,
        atmosphere: "breathable",
        population: 900000000,
        blurb:
          "The Sandhurst family world and the silk trade. The Katari Silk Corporation's money runs through Silk City.",
        sites: [
          site(
            "silk-city",
            "Silk City",
            "capital",
            18,
            44,
            "The silk capital, and the district Arc calls home.",
            "10, 35, 87",
          ),
          site(
            "thread-city",
            "Thread City",
            "city",
            -31,
            -18,
            "A beach and a lake from a photograph; which Zurah world holds it is not stated.",
            "1",
          ),
        ],
        strategic: { supply: 3, yard: false, note: "Silk money, no yard: hulls must go to Vidako." },
      },
      {
        id: "zurah-iv",
        name: "Zurah IV",
        kind: "planet",
        orbit: 0.66,
        radiusKm: 8200,
        gravityG: 1.1,
        dayHours: 31,
        atmosphere: "breathable",
        population: 400000000,
        blurb:
          "The floating cities, built on linked platforms above a sea the story never names.",
        sites: [
          site(
            "sargasso",
            "Sargasso City",
            "city",
            6,
            -50,
            "A floating city on linked platforms.",
            "10",
          ),
          site(
            "avataran-shahar",
            "Avataran Shahar",
            "city",
            -12,
            22,
            "The second floating city; Arc uses the name for home.",
            "35",
          ),
        ],
        strategic: { supply: 2, yard: false, note: "Platform cities: food and water, little else." },
      },
    ],
  },
  {
    id: "mikaboshi",
    name: "Mikaboshi",
    x: 612,
    y: 344,
    polity: "imperium",
    starClass: "f",
    gate: false,
    chapter: "3, 28, 90, 114, 136",
    blurb:
      "Outworld of the Ashitomi-Solaris cadet branch: Nightside City, the kimono houses, and Kotetsu Sonics.",
    bodies: [
      {
        id: "mikaboshi",
        name: "Mikaboshi",
        kind: "planet",
        orbit: 0.38,
        radiusKm: 6900,
        gravityG: 1.04,
        dayHours: 22,
        atmosphere: "breathable",
        population: 1500000000,
        blurb:
          "A tidally locked world where the capital sits on the night side and the day side is a workshop.",
        sites: [
          site(
            "nightside",
            "Nightside City",
            "capital",
            4,
            -24,
            "The cadet branch's city, and where Kotetsu Sonics works.",
            "28, 90, 114",
          ),
          site(
            "kotetsu",
            "Kotetsu Sonics",
            "city",
            11,
            6,
            "The 'Mech electronics house; its plant is inside Nightside's sprawl.",
            "136",
          ),
        ],
        strategic: { supply: 3, yard: true, note: "Kotetsu refit lines: sensors and electronics." },
      },
    ],
  },
  {
    id: "karelia",
    name: "Karelia",
    x: 604,
    y: 208,
    polity: "imperium",
    starClass: "m",
    gate: false,
    chapter: "106, 133, 134, 136",
    blurb:
      "The Fjellner duchy: snowbound, poor, and on the Na'xir front by proxy — its duchess's brother is at the front.",
    bodies: [
      {
        id: "karelia",
        name: "Karelia",
        kind: "planet",
        orbit: 0.3,
        radiusKm: 5900,
        gravityG: 0.88,
        dayHours: 29,
        atmosphere: "thin",
        population: 90000000,
        blurb: "Snowbound duchy world; the ducal guard is its only standing formation.",
        sites: [
          site(
            "karelia-keep",
            "The Fjellner Keep",
            "capital",
            52,
            30,
            "Seat of the duchy; Kirste Fjellner commands the guard from here.",
            "106, 136",
          ),
        ],
        strategic: { supply: 1, yard: false, note: "Snowbound; supply is the whole problem." },
      },
    ],
  },
  {
    id: "teegarden",
    name: "Teegarden's Star",
    x: 431,
    y: 384,
    polity: "imperium",
    starClass: "m",
    gate: false,
    chapter: "50, 87, 133, 135, 140",
    blurb:
      "The Sabran duchy. Célestin is heir, and La Cité des Étoiles is named alongside it — city or school is still unresolved.",
    bodies: [
      {
        id: "teegarden-b",
        name: "Teegarden b",
        kind: "planet",
        orbit: 0.34,
        radiusKm: 6300,
        gravityG: 0.94,
        dayHours: 40,
        atmosphere: "breathable",
        population: 600000000,
        blurb:
          "The Sabran seat: an old, quiet world whose academy rivals Vidako's for the families that can afford it.",
        sites: [
          site(
            "cite-des-etoiles",
            "La Cité des Étoiles",
            "academy",
            22,
            -14,
            "Named as Célestin's inheritance; Cassie's mother attended its Académie.",
            "33, 65, 87",
          ),
          site(
            "sabran-seat",
            "Sabran Seat",
            "capital",
            -8,
            38,
            "The ducal court, proposal for the seat itself.",
            "135, 140",
          ),
        ],
        strategic: { supply: 3, yard: false, note: "Old money, old yards: repairs escorts only." },
      },
    ],
  },
  {
    id: "proxima-centauri",
    name: "Proxima Centauri",
    x: 331,
    y: 268,
    polity: "imperium",
    starClass: "m",
    gate: true,
    chapter: "4, 30, 38, 64, 136",
    blurb:
      "The Cardona duchy. Raul is heir, and Senator Amélie Lipień sits for the system — once Radecki's protégée, now his rival.",
    bodies: [
      {
        id: "proxima-b",
        name: "Proxima b",
        kind: "planet",
        orbit: 0.28,
        radiusKm: 7100,
        gravityG: 1.07,
        dayHours: 33,
        atmosphere: "breathable",
        population: 1200000000,
        blurb:
          "Tidally locked and densely settled on the terminator; the Cardona court sits in permanent dusk.",
        sites: [
          site(
            "cardona-court",
            "Cardona Court",
            "capital",
            3,
            -66,
            "The ducal seat, on the terminator.",
            "86, 91, 135",
          ),
          site(
            "lipien-offices",
            "Senator Lipień's Offices",
            "city",
            -14,
            12,
            "The senator's constituency offices, and a polling machine.",
            "64, 69, 86",
          ),
        ],
        strategic: { supply: 4, yard: true, note: "Core-adjacent yard; repairs a cruiser." },
      },
    ],
  },
  {
    id: "proxima-virginis",
    name: "Proxima Virginis",
    x: 441,
    y: 246,
    polity: "imperium",
    starClass: "g",
    gate: false,
    chapter: "22, 86, 114, 133, 138",
    blurb:
      "Core world and the Emonstone duchy. Isla Emonstone-Granville is the duke's daughter and a fixture of the court.",
    bodies: [
      {
        id: "virginis-ii",
        name: "Proxima Virginis II",
        kind: "planet",
        orbit: 0.52,
        radiusKm: 8400,
        gravityG: 1.12,
        dayHours: 25,
        atmosphere: "breathable",
        population: 3400000000,
        blurb: "A rich core world: gardens, a great house, and a garrison that is mostly ceremonial.",
        sites: [
          site(
            "emonstone-house",
            "Emonstone House",
            "capital",
            28,
            46,
            "The ducal house and its gardens.",
            "86, 114, 138",
          ),
        ],
        strategic: { supply: 5, yard: true, note: "Core supply; the garrison is ceremonial but the yard is real." },
      },
    ],
  },
  {
    id: "morena",
    name: "Morena",
    x: 558,
    y: 272,
    polity: "imperium",
    starClass: "f",
    gate: false,
    chapter: "3, 7, 54, 92",
    blurb:
      "Core world and one of the hardest targets after Terra, which is why the Na'xir have not tried it.",
    bodies: [
      {
        id: "morena",
        name: "Morena",
        kind: "planet",
        orbit: 0.58,
        radiusKm: 7800,
        gravityG: 1.05,
        dayHours: 21,
        atmosphere: "breathable",
        population: 2600000000,
        blurb: "Fortified core world; the orbital defences are the setting's benchmark.",
        sites: [
          site(
            "morena-bastion",
            "Morena Bastion",
            "station",
            44,
            8,
            "The orbital bastion that makes the world hard to take.",
            "7, 54",
          ),
        ],
        strategic: { supply: 5, yard: true, note: "Fortified: capital repair and heavy supply." },
      },
    ],
  },
  {
    id: "tau-ceti",
    name: "Tau Ceti",
    x: 702,
    y: 432,
    polity: "contested",
    starClass: "g",
    gate: true,
    chapter: "50, 54, 57, 91, 140",
    blurb:
      "Imperial world attacked by the Na'xir. Van Itter holds it; Carel Van Itter is heir and tries to provoke Arc at court.",
    bodies: [
      {
        id: "tau-ceti-iv",
        name: "Tau Ceti IV",
        kind: "planet",
        orbit: 0.48,
        radiusKm: 7300,
        gravityG: 1.01,
        dayHours: 23,
        atmosphere: "breathable",
        population: 800000000,
        blurb:
          "The settled world, its northern cities burnt in the Na'xir assault and the southern ones still holding.",
        sites: [
          site(
            "van-itter-house",
            "Van Itter House",
            "capital",
            -22,
            58,
            "The ducal seat and the surviving civil government.",
            "140",
          ),
          site(
            "tau-ceti-line",
            "The Northern Line",
            "battlefield",
            46,
            18,
            "The burnt cities and the trench line that replaced them.",
            "54, 57",
          ),
        ],
        strategic: { supply: 2, yard: false, note: "Contested: supply falls while the hive is in the system." },
      },
      {
        id: "tau-ceti-belt",
        name: "Tau Ceti Belt",
        kind: "belt",
        orbit: 0.9,
        radiusKm: 0,
        atmosphere: "none",
        blurb: "Mining belt, now the forward anchorage for the relief fleet.",
        sites: [],
        strategic: { supply: 3, yard: false, note: "Anchorage: fuel and stores, no repair." },
      },
    ],
  },
  {
    id: "ha-veth",
    name: "Ha'veth",
    x: 762,
    y: 302,
    polity: "contested",
    starClass: "m",
    gate: false,
    chapter: "45, 54, 57, 65",
    blurb:
      "A front-line system: Admiral Wai's carrier group went here, and the name is used as a battle rather than a place.",
    bodies: [
      {
        id: "ha-veth-giant",
        name: "Ha'veth Giant",
        kind: "gas-giant",
        orbit: 0.6,
        radiusKm: 48000,
        gravityG: 2.4,
        dayHours: 14,
        atmosphere: "corrosive",
        blurb:
          "A gas giant with a ring system; fleets refuel from its upper atmosphere and hide in the rings.",
        sites: [],
        strategic: { supply: 4, yard: false, note: "Fuel skimming; no repair, but a fleet can refill." },
      },
      {
        id: "ha-veth-station",
        name: "Wai's Anchorage",
        kind: "station",
        orbit: 0.72,
        radiusKm: 2,
        atmosphere: "none",
        population: 4000,
        blurb:
          "Proposal: the carrier group's forward anchorage, named for Admiral Wai, half a kilometre of welded hangar.",
        sites: [],
        strategic: { supply: 2, yard: true, note: "Forward yard: patches a carrier, slowly." },
        proposal: true,
      },
    ],
  },
  {
    id: "shaii-veth",
    name: "Shaii'veth",
    x: 846,
    y: 226,
    polity: "naxir",
    starClass: "m",
    gate: true,
    chapter: "54, 139",
    blurb:
      "The LeShaii home world under a scarlet sun. Dozens of hive-ships warped into LeShaii space, and the word is also a title held by Admiral Nakagami.",
    bodies: [
      {
        id: "shaii-veth-prime",
        name: "Shaii'veth Prime",
        kind: "planet",
        orbit: 0.36,
        radiusKm: 6800,
        gravityG: 0.92,
        dayHours: 26,
        atmosphere: "breathable",
        population: 300000000,
        blurb:
          "The LeShaii home world, under a scarlet sun; the hive ships came out of warp above it.",
        sites: [
          site(
            "shaii-seat",
            "The Shaii'veth Seat",
            "capital",
            16,
            -40,
            "The LeShaii title and its seat; Nakagami holds it as of August.",
            "54, 139",
          ),
        ],
        strategic: { supply: 2, yard: false, note: "Under raid: supply only while a relief force holds orbit." },
      },
      {
        id: "hive-ship-1",
        name: "Hive Ship (grounded)",
        kind: "hive",
        orbit: 0.42,
        radiusKm: 4,
        atmosphere: "none",
        blurb:
          "A Na'xir hive ship down on the surface, its spinal cannon kept aimed at the sky. See the Na'xir threat entry.",
        sites: [],
        strategic: { supply: 0, yard: false, note: "Hive ships do not trade; their chambers add warriors every 43 days." },
      },
    ],
  },
  {
    id: "bian",
    name: "Bian",
    x: 722,
    y: 520,
    polity: "imperium",
    starClass: "a",
    gate: false,
    chapter: "14, 18, 45, 58",
    blurb:
      "A battle rather than a settled world: Void Skimmer lost his flagship and most of a carrier group here.",
    bodies: [
      {
        id: "bian-field",
        name: "The Bian Wreckfield",
        kind: "belt",
        orbit: 0.66,
        radiusKm: 0,
        atmosphere: "none",
        blurb:
          "The wreck belt left by the battle: hull sections, a lost flagship, and salvage nobody has finished claiming.",
        sites: [
          site(
            "flagship-wreck",
            "Void Skimmer's Flagship",
            "battlefield",
            0,
            0,
            "The flagship's wreck, and the reason the carrier group is a cautionary tale.",
            "45, 58",
          ),
        ],
        strategic: { supply: 1, yard: false, note: "Salvage ground: worth a recovery contract, not a fleet base." },
      },
    ],
  },
  {
    id: "shamballa",
    name: "Shamballa",
    x: 252,
    y: 428,
    polity: "singularity",
    starClass: "m",
    gate: true,
    chapter: "19, 42, 59",
    blurb:
      "Asteroid 2679 WLX, the Singularity's seat: the megacorps' compound, its own docking bays, and the phrase 'the very heart of our power'.",
    bodies: [
      {
        id: "shamballa-rock",
        name: "2679 WLX",
        kind: "asteroid",
        orbit: 0.3,
        radiusKm: 46,
        gravityG: 0.01,
        atmosphere: "none",
        population: 260000,
        blurb:
          "A mined-out asteroid turned corporate fortress: the compound, the docks, and the control-ship programme.",
        sites: [
          site(
            "shamballa-compound",
            "The Compound",
            "compound",
            0,
            0,
            "The Singularity's seat, with its own docking bays and no public chart.",
            "19, 42, 59",
          ),
          site(
            "shamballa-docks",
            "Shamballa Docks",
            "yard",
            8,
            -22,
            "Proposal: the docks that refit the remote-piloted Myrmidon lances.",
            "59",
          ),
        ],
        strategic: { supply: 4, yard: true, note: "Corporate yard; repairs drones, not Imperial hulls." },
      },
    ],
  },
  {
    id: "ranarsalr",
    name: "Ranarsalr",
    x: 186,
    y: 352,
    polity: "pirate",
    starClass: "k",
    gate: false,
    chapter: "59",
    blurb:
      "An asteroid belt and Rydin's base, its veins running dry — which is why the crew is for hire.",
    bodies: [
      {
        id: "ranarsalr-belt",
        name: "Ranarsalr Belt",
        kind: "belt",
        orbit: 0.54,
        radiusKm: 0,
        atmosphere: "none",
        blurb:
          "A worked-out belt with a hidden base in it; the Trjegul runs from here.",
        sites: [
          site(
            "rydin-base",
            "Rydin's Base",
            "compound",
            0,
            0,
            "A pirate anchorage in a drying belt; the crew sells its guns because the ore is gone.",
            "59",
          ),
        ],
        strategic: { supply: 1, yard: false, note: "Pirate anchorage: fuel at a price, no questions." },
      },
    ],
  },
  {
    id: "senja",
    name: "Senja's Kuiper Belt",
    x: 142,
    y: 512,
    polity: "pirate",
    starClass: "m",
    gate: false,
    chapter: "87, 135",
    blurb:
      "The pirate ground Marlowe cleared before the story opens: a Kuiper belt of icy rocks and cold hides.",
    bodies: [
      {
        id: "senja-belt",
        name: "Senja's Belt",
        kind: "belt",
        orbit: 0.8,
        radiusKm: 0,
        atmosphere: "none",
        blurb:
          "Icy bodies and a dozen unlit anchorages. The band that broke here still runs the outer rocks.",
        sites: [
          site(
            "marlowe-camp",
            "Marlowe's Old Camp",
            "battlefield",
            0,
            0,
            "Where Marlowe's campaign ended, and where the Revenant Wolf was last seen in the belt.",
            "87, 135",
          ),
        ],
        strategic: { supply: 1, yard: false, note: "Pirate ground: no supply line worth the trip." },
      },
    ],
  },
];

export const LANES: readonly Lane[] = [
  { from: "terra", to: "morena", kind: "military" },
  { from: "terra", to: "proxima-virginis", kind: "trade" },
  { from: "terra", to: "vidako", kind: "gate" },
  { from: "terra", to: "proxima-centauri", kind: "trade" },
  { from: "terra", to: "zurah", kind: "trade" },
  { from: "vidako", to: "tau-ceti", kind: "military" },
  { from: "vidako", to: "zurah", kind: "trade" },
  { from: "vidako", to: "mikaboshi", kind: "trade" },
  { from: "zurah", to: "teegarden", kind: "trade" },
  { from: "proxima-centauri", to: "shamballa", kind: "military" },
  { from: "teegarden", to: "proxima-virginis", kind: "trade" },
  { from: "morena", to: "karelia", kind: "military" },
  { from: "karelia", to: "ha-veth", kind: "military" },
  { from: "tau-ceti", to: "ha-veth", kind: "military" },
  { from: "ha-veth", to: "shaii-veth", kind: "military" },
  { from: "tau-ceti", to: "bian", kind: "trade" },
  { from: "shamballa", to: "ranarsalr", kind: "gate" },
  { from: "ranarsalr", to: "senja", kind: "trade" },
];

const SYSTEMS_BY_ID: ReadonlyMap<string, GalaxySystem> = new Map(
  GALAXY_SYSTEMS.map((system) => [system.id, system]),
);

export const systemById = (id: string | undefined): GalaxySystem | undefined =>
  id === undefined ? undefined : SYSTEMS_BY_ID.get(id);

export interface FoundBody {
  readonly system: GalaxySystem;
  readonly body: CelestialBody;
}

/** Every body on the plate, flattened, so a deep link can find one without knowing its system. */
export const ALL_BODIES: readonly FoundBody[] = GALAXY_SYSTEMS.flatMap((system) =>
  system.bodies.map((body) => ({ system, body })),
);

export const bodyByKey = (
  systemId: string | undefined,
  bodyId: string | undefined,
): FoundBody | undefined =>
  ALL_BODIES.find(
    (entry) =>
      (systemId === undefined || entry.system.id === systemId) &&
      entry.body.id === bodyId,
  );

export const bodiesOf = (system: GalaxySystem): readonly CelestialBody[] =>
  [...system.bodies].sort((a, b) => a.orbit - b.orbit);

/** Systems sorted for the infodex: by polity, then name. */
export const INFODEX: readonly GalaxySystem[] = [...GALAXY_SYSTEMS].sort(
  (a, b) => a.polity.localeCompare(b.polity) || a.name.localeCompare(b.name),
);

export const POLITY_LABEL: Readonly<Record<Polity, string>> = {
  imperium: "Imperium",
  singularity: "The Singularity",
  naxir: "Na'xir held",
  pirate: "Pirate",
  contested: "Contested",
};

export const BODY_KIND_LABEL: Readonly<Record<BodyKind, string>> = {
  planet: "Planet",
  moon: "Moon",
  "gas-giant": "Gas giant",
  station: "Station",
  belt: "Belt",
  asteroid: "Asteroid",
  ringworld: "Ringworld",
  hive: "Hive ship",
};

export const SITE_KIND_LABEL: Readonly<Record<SiteKind, string>> = {
  capital: "Capital",
  city: "City",
  spaceport: "Spaceport",
  academy: "Academy",
  yard: "Yard",
  station: "Station",
  compound: "Compound",
  battlefield: "Battlefield",
};
