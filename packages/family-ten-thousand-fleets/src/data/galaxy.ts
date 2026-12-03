// The atlas: systems, their bodies, the sites charted on them, and the lanes between them. Everything named here comes
// from the setting reference (docs/ten-thousand-fleets/11-setting-reference.md, chs. 1–140) unless it is marked
// proposal. Coordinates are chart units on a 1000 × 640 plate, not real space: the map is a diagram of the Imperium,
// not a projection, and the story never gives distances.
//
// The `strategic` block is the hook for the naval layer: a supply figure, whether a yard can repair a hull, and the
// lane's kind. Nothing in the tactical game reads it yet, so it can be tuned without touching a rule.
// Systems sit on real stars: `starId` points into the catalogue in ./stars, and the map projects that star's J2000
// position into the galactic plane. Which real star a fictional world orbits is our reading, not the serial's.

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
  /** The real star the system orbits; see `data/stars.ts`. */
  readonly starId: string;
  readonly polity: Polity;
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

const BASE_SYSTEMS: readonly GalaxySystem[] = [
  {
    id: "terra",
    name: "Terra",
    starId: "sol",
    polity: "imperium",
    gate: true,
    chapter: "18, 25, 64, 140",
    blurb:
      "The imperial core and the seat of the Imperium Stellarum. Auctoritas Station hangs above it, the Senate sits under it, and the naval yard is the largest the story names.",
    bodies: [
      {
        id: "earth",
        name: "Earth",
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
      {
        id: "mars",
        name: "Mars",
        kind: "planet",
        orbit: 0.56,
        radiusKm: 3389,
        gravityG: 0.38,
        dayHours: 25,
        atmosphere: "thin",
        population: 40000000,
        blurb:
          "The old colony, terraformed in patches and still the Imperium's proving ground for hulls and habs.",
        sites: [],
        strategic: { supply: 4, yard: true, note: "Inner-system yard and depots." },
      },
      {
        id: "europa",
        name: "Europa",
        kind: "moon",
        orbit: 0.62,
        radiusKm: 1561,
        gravityG: 0.13,
        dayHours: 85,
        atmosphere: "none",
        blurb:
          "Jupiter's ice moon and a deep-range research station under kilometres of ice; the chart flattens the Jupiter orbit into the system.",
        sites: [],
        proposal: true,
      },
    ],
  },
  {
    id: "vidako",
    name: "Vidako",
    starId: "kepler-296",
    polity: "imperium",
    gate: true,
    chapter: "2, 4, 7, 53, 95, 135",
    blurb:
      "The academy world and the book's main stage. Two substantial cities, an orbital elevator, a fleet station, and enough cadets to field almost a hundred and fifty 'Mechs.",
    bodies: [
      {
        id: "vidako-iv",
        name: "Vidako IV",
        kind: "planet",
        orbit: 0.4,
        radiusKm: 7100,
        // Canon: "Vidako's slightly higher than standard gravity - 1.03 times that of earth" (ch. 2).
        gravityG: 1.03,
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
            "our-lady-of-mercy",
            "Our Lady of Mercy Hospital",
            "city",
            9,
            -28,
            "Downtown hospital with the spinal surgeons the academy infirmary does not keep; where a cadet mauled in the jungle is taken (ch. 17).",
            "17",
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
            "Tycho Hall, the Lake, the cadet barracks — where Arc and Phoebe train — and Nakagami Hall, whose half-sphere holo-tank is where war games and strategic analysis are run (ch. 22).",
            "2, 3, 7, 22, 28",
          ),
          site(
            "testing-quarry",
            "The testing quarry",
            "battlefield",
            3,
            62,
            "An abandoned granite quarry south of San Teodoro across the farmlands: pale faces falling a hundred and eighty metres to overgrown slopes and pools of no known depth, and the first waypoint of the academy's Tyro qualification course (chs 37, 76).",
            "37, 76",
          ),
        ],
        strategic: { supply: 4, yard: true, note: "Academy world; repairs escorts, not capital hulls." },
      },
      {
        id: "chel",
        name: "Chel",
        kind: "moon",
        orbit: 0.44,
        radiusKm: 1200,
        gravityG: 0.16,
        atmosphere: "none",
        blurb:
          "Vidako's artificial moon at just under a sixth of a g: Alu'kan engineers hauled trillions of tons of rock into orbit over decades and smashed it together, and the cuts, canyons, quarries and fissures left behind are the academy's training ground and the duelling ground of the book (chs 43, 44, 48). The radius and orbit here are ours; the gravity is canon.",
        sites: [
          site(
            "fleet-chel",
            "Fleet Station Chel",
            "station",
            0,
            -60,
            "Vidako's naval station and the story's most common location stamp: highly segmented, every module behind its own airlock, with six fusion reactors buried two hundred metres down (ch. 77). Coordinates are ours.",
            "41, 43, 48, 57, 64, 77",
          ),
          site(
            "the-deeps",
            "The Deeps",
            "battlefield",
            41,
            -18,
            "A fissure system in Chel's rock, mapped only as far as the entrance and chosen by Arc as the duel's ground: close quarters that strip a Kestrel's range advantage, accepted by the commandant (chs 68, 75, 77). Coordinates are ours.",
            "68, 75, 77",
          ),
        ],
        strategic: { supply: 3, yard: false, note: "Naval station and training ground; no hull work." },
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
    starId: "kepler-62",
    polity: "imperium",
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
    starId: "trappist-1",
    polity: "imperium",
    gate: false,
    chapter: "3, 28, 90, 114, 136",
    blurb:
      "Outworld of the Ashitomi-Solaris cadet branch: Nightside City, the kimono houses, and Kotetsu Sonics.",
    bodies: [
      {
        id: "trappist-1d",
        name: "TRAPPIST-1 IV",
        kind: "planet",
        orbit: 0.38,
        radiusKm: 6900,
        gravityG: 1.04,
        dayHours: 22,
        atmosphere: "breathable",
        population: 1500000000,
        blurb:
          "Mikaboshi itself: tidally locked, the capital on the night side and the day side a workshop. Charted as TRAPPIST-1 IV.",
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
      {
        id: "trappist-1e",
        name: "TRAPPIST-1 V",
        kind: "planet",
        orbit: 0.54,
        radiusKm: 6400,
        gravityG: 0.92,
        dayHours: 17,
        atmosphere: "breathable",
        population: 200000000,
        blurb:
          "The cadet branch's second holding: cold, damp, and settled around its narrow band of daylight.",
        sites: [],
      },
      {
        id: "trappist-1f",
        name: "TRAPPIST-1 VI",
        kind: "planet",
        orbit: 0.68,
        radiusKm: 6100,
        gravityG: 0.86,
        dayHours: 21,
        atmosphere: "thin",
        blurb:
          "The outer of the three settled TRAPPIST worlds; a mining and relay station rather than a home.",
        sites: [],
      },
    ],
  },
  {
    id: "karelia",
    name: "Karelia",
    starId: "gj-1061",
    polity: "imperium",
    gate: false,
    chapter: "106, 133, 134, 136",
    blurb:
      "The Fjellner duchy: snowbound, poor, and on the Na'xir front by proxy — its duchess's brother is at the front.",
    bodies: [
      {
        id: "karelia-ii",
        name: "Karelia II",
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
    starId: "teegarden",
    polity: "imperium",
    gate: false,
    chapter: "50, 87, 133, 135, 140",
    blurb:
      "The Sabran duchy. Célestin is heir, and La Cité des Étoiles is named alongside it — city or school is still unresolved.",
    bodies: [
      {
        id: "teegarden-i",
        name: "Teegarden I",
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
      {
        id: "teegarden-ii",
        name: "Teegarden II",
        kind: "planet",
        orbit: 0.62,
        radiusKm: 5900,
        gravityG: 0.82,
        dayHours: 46,
        atmosphere: "thin",
        population: 12000000,
        blurb:
          "The duchy's second world: cold, thin-aired, and held by the Sabran guard rather than a fleet.",
        sites: [],
      },
    ],
  },
  {
    id: "proxima-centauri",
    name: "Proxima Centauri",
    starId: "hyg-70666",
    polity: "imperium",
    gate: true,
    chapter: "4, 30, 38, 64, 136",
    blurb:
      "The Cardona duchy. Raul is heir, and Senator Amélie Lipień sits for the system — once Radecki's protégée, now his rival.",
    bodies: [
      {
        id: "proxima-ii",
        name: "Proxima Centauri II",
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
    starId: "hyg-57375",
    polity: "imperium",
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
    starId: "hyg-117960",
    polity: "imperium",
    gate: false,
    chapter: "3, 7, 54, 92",
    blurb:
      "Core world and one of the hardest targets after Terra, which is why the Na'xir have not tried it.",
    bodies: [
      {
        id: "morena-i",
        name: "Morena I",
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
      {
        id: "morena-ii",
        name: "Morena II",
        kind: "planet",
        orbit: 0.72,
        radiusKm: 5600,
        gravityG: 0.79,
        dayHours: 58,
        atmosphere: "thin",
        blurb:
          "The second world, a dry fortress moon of a planet that exists only to hold the approaches.",
        sites: [],
      },
    ],
  },
  {
    id: "tau-ceti",
    name: "Tau Ceti",
    starId: "hyg-8087",
    polity: "contested",
    gate: true,
    chapter: "50, 54, 57, 91, 140",
    blurb:
      "Imperial world attacked by the Na'xir. Van Itter holds it; Carel Van Itter is heir and tries to provoke Arc at court, and Tess Van Itter flies for the house.",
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
    starId: "lhs-1140",
    polity: "contested",
    gate: false,
    chapter: "45, 54, 57, 65",
    blurb:
      "A front-line system: Admiral Wai's carrier group went here, and the name is used as a battle rather than a place.",
    bodies: [
      {
        id: "lhs-1140-b",
        name: "LHS 1140 b",
        kind: "planet",
        orbit: 0.3,
        radiusKm: 9200,
        gravityG: 1.4,
        dayHours: 25,
        atmosphere: "breathable",
        population: 300000000,
        blurb:
          "Ha'veth itself: a temperate ocean world around a red dwarf, the LeShaii's foothold in this reach and the reason the Na'xir came.",
        sites: [],
        strategic: { supply: 4, yard: false, note: "Ocean world: food and water, no yard, and a long way from relief." },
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
    starId: "hyg-74766",
    polity: "naxir",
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
    starId: "gliese-12",
    polity: "imperium",
    gate: false,
    chapter: "14, 18, 45, 58",
    blurb:
      "A battle rather than a settled world: Void Skimmer lost his flagship and most of a carrier group here.",
    bodies: [
      {
        id: "bian-b",
        name: "Bian B",
        kind: "planet",
        orbit: 0.3,
        radiusKm: 6900,
        gravityG: 0.93,
        dayHours: 32,
        atmosphere: "breathable",
        population: 90000000,
        blurb:
          "Bian itself: the world the battle is named for, 39.7 ly out around Gliese 12, and still holding the salvage claims.",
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
    id: "carmine",
    name: "Carmine",
    starId: "kepler-1649",
    polity: "singularity",
    gate: true,
    chapter: "19, 42, 59",
    blurb:
      "The Singularity's seat, 303 ly from Sol around Kepler-1649: the megacorps' compound on Carmine II, the docks on its moonlet, and the phrase 'the very heart of our power'.",
    bodies: [
      {
        id: "carmine-ii",
        name: "Carmine II",
        kind: "planet",
        orbit: 0.3,
        radiusKm: 7400,
        gravityG: 1.0,
        dayHours: 26,
        atmosphere: "breathable",
        population: 260000,
        blurb:
          "The world the Singularity chose: 303 ly from Sol, its capital a corporate compound, its moonlet 2679 WLX turned into docks.",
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
    starId: "kepler-1652",
    polity: "pirate",
    gate: false,
    chapter: "59",
    blurb:
      "An asteroid belt and Rydin's base, its veins running dry — which is why the crew is for hire.",
    bodies: [
      {
        id: "ranarsalr-i",
        name: "Ranarsalr I",
        kind: "planet",
        orbit: 0.3,
        radiusKm: 6200,
        gravityG: 0.85,
        dayHours: 24,
        atmosphere: "thin",
        population: 4000000,
        blurb:
          "Ranarsalr I: 822 ly out and held by RHI, which is to say held loosely and for a price.",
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
    name: "Senja",
    starId: "kepler-442",
    polity: "imperium",
    gate: false,
    chapter: "87, 135",
    blurb:
      "The pirate ground Marlowe cleared before the story opens, 1,196 ly out: Senja I is Indonesian-settled now, and the cold beyond it still hides things.",
    bodies: [
      {
        id: "senja-i",
        name: "Senja I",
        kind: "planet",
        orbit: 0.3,
        radiusKm: 6400,
        gravityG: 0.9,
        dayHours: 28,
        atmosphere: "breathable",
        population: 60000000,
        blurb:
          "Senja itself: a frontier world 1,196 ly out, Indonesian-settled, and the far edge of the chart.",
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
  {
    id: "luyten",
    name: "Luyten's Star",
    starId: "hyg-36107",
    polity: "imperium",
    gate: false,
    blurb:
      "A red dwarf 12.35 ly out with two settled worlds, Luyten I and II. Named in David's system list; the story has not yet taken the reader there.",
    bodies: [
      {
        id: "luyten-i",
        name: "Luyten I",
        kind: "planet",
        orbit: 0.34,
        radiusKm: 6100,
        gravityG: 0.88,
        dayHours: 30,
        atmosphere: "breathable",
        population: 450000000,
        blurb: "The inner world and the settled one: a red-dwarf planet with a narrow temperate band.",
        sites: [],
        strategic: { supply: 3, yard: false, note: "Settled world; stores but no yard." },
      },
      {
        id: "luyten-ii",
        name: "Luyten II",
        kind: "planet",
        orbit: 0.6,
        radiusKm: 5400,
        gravityG: 0.71,
        dayHours: 44,
        atmosphere: "thin",
        blurb: "The outer world: cold, thin-aired, and little more than a claim on the chart.",
        sites: [],
      },
    ],
  },
  {
    id: "hadiqa",
    name: "Hadiqa",
    starId: "gliese-667",
    polity: "imperium",
    gate: false,
    blurb:
      "23 light years out, in the triple system of Gliese 667: Hadiqa II circles the M dwarf while its two companions burn as a distant double star.",
    bodies: [
      {
        id: "hadiqa-ii",
        name: "Hadiqa II",
        kind: "planet",
        orbit: 0.3,
        radiusKm: 7100,
        gravityG: 0.97,
        dayHours: 30,
        atmosphere: "breathable",
        population: 320000000,
        blurb: "The named world of a triple system; its sky carries two suns besides its own.",
        sites: [],
      },
    ],
  },
  {
    id: "wolf-1069",
    name: "Wolf 1069",
    starId: "wolf-1069",
    polity: "imperium",
    gate: false,
    blurb:
      "31 light years out, a red dwarf with one charted world. Amarok City is its capital and the only name the list gives it.",
    bodies: [
      {
        id: "wolf-i",
        name: "Wolf I",
        kind: "planet",
        orbit: 0.3,
        radiusKm: 6800,
        gravityG: 0.9,
        dayHours: 34,
        atmosphere: "breathable",
        population: 140000000,
        blurb: "The single charted world, capital Amarok City.",
        sites: [
          site("amarok-city", "Amarok City", "capital", 34, 12, "The system capital, and the only settlement the list names."),
        ],
      },
    ],
  },
  {
    id: "alu",
    name: "Alu",
    starId: "toi-700",
    polity: "imperium",
    gate: false,
    blurb:
      "101.4 light years out: two worlds around a red dwarf, held by the Alu'kan.",
    bodies: [
      {
        id: "alu-iii",
        name: "Alu III",
        kind: "planet",
        orbit: 0.3,
        radiusKm: 7000,
        gravityG: 0.95,
        dayHours: 27,
        atmosphere: "breathable",
        population: 80000000,
        blurb: "The nearer of the two charted worlds.",
        sites: [],
      },
      {
        id: "alu-iv",
        name: "Alu IV",
        kind: "planet",
        orbit: 0.5,
        radiusKm: 6600,
        gravityG: 0.88,
        dayHours: 31,
        atmosphere: "thin",
        population: 12000000,
        blurb: "The outer of the two charted worlds, thinner air and thinner claims.",
        sites: [],
      },
    ],
  },
  {
    id: "dusk",
    name: "Dusk",
    starId: "lp-890-9",
    polity: "imperium",
    gate: false,
    blurb:
      "105 light years out around a faint red dwarf, named for the light rather than the hour.",
    bodies: [
      {
        id: "dusk-ii",
        name: "Dusk II",
        kind: "planet",
        orbit: 0.3,
        radiusKm: 6900,
        gravityG: 0.91,
        dayHours: 40,
        atmosphere: "breathable",
        population: 46000000,
        blurb: "The single charted world of the system.",
        sites: [],
      },
    ],
  },
  {
    id: "toi-715",
    name: "TOI-715",
    starId: "toi-715",
    polity: "imperium",
    gate: false,
    blurb:
      "140 light years out, a red dwarf with one charted world, held by Yoruba dukes. The system's own name has not been given, so the chart carries the star's designation.",
    bodies: [
      {
        id: "toi-715-i",
        name: "TOI-715 I",
        kind: "planet",
        orbit: 0.3,
        radiusKm: 7300,
        gravityG: 1.0,
        dayHours: 29,
        atmosphere: "breathable",
        population: 90000000,
        blurb: "The named world, under Yoruba dukes.",
        sites: [],
      },
    ],
  },
  {
    id: "aristan",
    name: "Aristan",
    starId: "k2-3",
    polity: "imperium",
    gate: false,
    blurb:
      "143 light years out around K2-3: one world, Aristan III, held by the Kazak.",
    bodies: [
      {
        id: "aristan-iii",
        name: "Aristan III",
        kind: "planet",
        orbit: 0.3,
        radiusKm: 7100,
        gravityG: 0.99,
        dayHours: 25,
        atmosphere: "breathable",
        population: 70000000,
        blurb: "The named world of a red-dwarf system, Kazak-held.",
        sites: [],
      },
    ],
  },
  {
    id: "gaia",
    name: "Gaia",
    starId: "kepler-1229",
    polity: "imperium",
    gate: false,
    blurb: "875 light years out: one world around a red dwarf, and the furthest name the list puts on a red star.",
    bodies: [
      {
        id: "gaia-i",
        name: "Gaia I",
        kind: "planet",
        orbit: 0.3,
        radiusKm: 6800,
        gravityG: 0.9,
        dayHours: 33,
        atmosphere: "thin",
        population: 9000000,
        blurb: "The single charted world, at the far end of the gate chain.",
        sites: [],
      },
    ],
  },
  {
    id: "hyperborea",
    name: "Hyperborea",
    starId: "kepler-186",
    polity: "imperium",
    gate: false,
    blurb:
      "579 light years out, a red dwarf with five worlds, the fifth of which carries the name.",
    bodies: [
      {
        id: "hyperborea-v",
        name: "Hyperborea V",
        kind: "planet",
        orbit: 0.6,
        radiusKm: 6400,
        gravityG: 0.84,
        dayHours: 38,
        atmosphere: "thin",
        population: 30000000,
        blurb: "The outermost of the five worlds, and the one that bears the system's name.",
        sites: [],
      },
    ],
  },
  {
    id: "k2-72",
    name: "K2-72",
    starId: "k2-72",
    polity: "imperium",
    gate: false,
    blurb:
      "217 ly out: a red dwarf with a fourth world, named in David's system list. The system's own name has not been given yet, so the chart carries the star's designation.",
    bodies: [
      {
        id: "k2-72-iv",
        name: "K2-72 IV",
        kind: "planet",
        orbit: 0.5,
        radiusKm: 7000,
        gravityG: 0.9,
        dayHours: 30,
        atmosphere: "breathable",
        blurb: "The named world; nothing else about it has been stated.",
        sites: [],
      },
    ],
  },
];

/** A body the catalogue knows about but nothing has been charted on. */
interface UnchartedSpec {
  readonly id: string;
  readonly name: string;
  readonly kind: BodyKind;
  readonly orbit: number;
  readonly radiusKm: number;
  readonly atmosphere: CelestialBody["atmosphere"];
  readonly note?: string;
}

const UNCHARTED_NOTE = "Known from the catalogue; nothing is charted here.";

/**
 * Every body we know is in a system, inhabited or not. Sol gets its full setup, and the exoplanet hosts get the planets
 * their discovery papers give them — an uninhabited world is still a world, and the atlas should not pretend a system
 * is empty because the story has not visited it. Nothing here is marked `proposal`: these are facts, not our reading.
 */
const UNCHARTED: Readonly<Record<string, readonly UnchartedSpec[]>> = {
  terra: [
    { id: "mercury", name: "Mercury", kind: "planet", orbit: 0.3, radiusKm: 2440, atmosphere: "none" },
    { id: "venus", name: "Venus", kind: "planet", orbit: 0.36, radiusKm: 6052, atmosphere: "corrosive" },
    { id: "ceres", name: "Ceres", kind: "asteroid", orbit: 0.485, radiusKm: 473, atmosphere: "none" },
    { id: "main-belt", name: "The Main Belt", kind: "belt", orbit: 0.52, radiusKm: 0, atmosphere: "none" },
    { id: "jupiter", name: "Jupiter", kind: "gas-giant", orbit: 0.68, radiusKm: 69911, atmosphere: "corrosive" },
    { id: "io", name: "Io", kind: "moon", orbit: 0.69, radiusKm: 1822, atmosphere: "none" },
    { id: "ganymede", name: "Ganymede", kind: "moon", orbit: 0.695, radiusKm: 2634, atmosphere: "none" },
    { id: "callisto", name: "Callisto", kind: "moon", orbit: 0.7, radiusKm: 2410, atmosphere: "none" },
    { id: "saturn", name: "Saturn", kind: "gas-giant", orbit: 0.74, radiusKm: 58232, atmosphere: "corrosive" },
    { id: "titan", name: "Titan", kind: "moon", orbit: 0.745, radiusKm: 2575, atmosphere: "thin" },
    { id: "enceladus", name: "Enceladus", kind: "moon", orbit: 0.75, radiusKm: 252, atmosphere: "none" },
    { id: "uranus", name: "Uranus", kind: "gas-giant", orbit: 0.8, radiusKm: 25362, atmosphere: "corrosive" },
    { id: "neptune", name: "Neptune", kind: "gas-giant", orbit: 0.86, radiusKm: 24622, atmosphere: "corrosive" },
    { id: "triton", name: "Triton", kind: "moon", orbit: 0.87, radiusKm: 1353, atmosphere: "none" },
  ],
  mikaboshi: [
    { id: "trappist-i", name: "TRAPPIST-1 I", kind: "planet", orbit: 0.18, radiusKm: 7400, atmosphere: "none" },
    { id: "trappist-ii", name: "TRAPPIST-1 II", kind: "planet", orbit: 0.24, radiusKm: 7200, atmosphere: "none" },
    { id: "trappist-iii", name: "TRAPPIST-1 III", kind: "planet", orbit: 0.32, radiusKm: 7000, atmosphere: "thin" },
    { id: "trappist-vii", name: "TRAPPIST-1 VII", kind: "planet", orbit: 0.92, radiusKm: 6300, atmosphere: "none" },
  ],
  "proxima-centauri": [
    { id: "proxima-i", name: "Proxima Centauri I", kind: "planet", orbit: 0.26, radiusKm: 7100, atmosphere: "none" },
    { id: "proxima-iii", name: "Proxima Centauri III", kind: "planet", orbit: 0.74, radiusKm: 5900, atmosphere: "none" },
  ],
  "tau-ceti": [
    { id: "tau-ceti-i", name: "Tau Ceti I", kind: "planet", orbit: 0.2, radiusKm: 7400, atmosphere: "thin" },
    { id: "tau-ceti-ii", name: "Tau Ceti II", kind: "planet", orbit: 0.28, radiusKm: 6900, atmosphere: "none" },
    { id: "tau-ceti-iii", name: "Tau Ceti III", kind: "planet", orbit: 0.36, radiusKm: 8200, atmosphere: "thin" },
  ],
  karelia: [
    { id: "karelia-i", name: "Karelia I", kind: "planet", orbit: 0.2, radiusKm: 5800, atmosphere: "none" },
  ],
  teegarden: [
    { id: "teegarden-iii", name: "Teegarden III", kind: "planet", orbit: 0.72, radiusKm: 6600, atmosphere: "none" },
  ],
  luyten: [
    { id: "luyten-iii", name: "Luyten III", kind: "planet", orbit: 0.66, radiusKm: 6100, atmosphere: "none" },
    { id: "luyten-iv", name: "Luyten IV", kind: "planet", orbit: 0.82, radiusKm: 6900, atmosphere: "thin" },
  ],
  hadiqa: [
    { id: "hadiqa-i", name: "Hadiqa I", kind: "planet", orbit: 0.2, radiusKm: 6400, atmosphere: "none" },
  ],
  bian: [],
  alu: [
    { id: "alu-i", name: "Alu I", kind: "planet", orbit: 0.2, radiusKm: 5900, atmosphere: "none" },
    { id: "alu-ii", name: "Alu II", kind: "planet", orbit: 0.38, radiusKm: 6800, atmosphere: "thin" },
  ],
  "ha-veth": [
    { id: "lhs-1140-c", name: "LHS 1140 c", kind: "planet", orbit: 0.52, radiusKm: 8900, atmosphere: "none" },
  ],
  aristan: [
    { id: "aristan-i", name: "Aristan I", kind: "planet", orbit: 0.2, radiusKm: 6200, atmosphere: "none" },
    { id: "aristan-ii", name: "Aristan II", kind: "planet", orbit: 0.28, radiusKm: 6500, atmosphere: "thin" },
  ],
  dusk: [
    { id: "dusk-i", name: "Dusk I", kind: "planet", orbit: 0.2, radiusKm: 6100, atmosphere: "none" },
  ],
  carmine: [
    { id: "carmine-i", name: "Carmine I", kind: "planet", orbit: 0.2, radiusKm: 6800, atmosphere: "none" },
  ],
  vidako: [
    { id: "vidako-i", name: "Vidako I", kind: "planet", orbit: 0.2, radiusKm: 6200, atmosphere: "none" },
    { id: "vidako-ii", name: "Vidako II", kind: "planet", orbit: 0.28, radiusKm: 6600, atmosphere: "thin" },
    { id: "vidako-iii", name: "Vidako III", kind: "planet", orbit: 0.34, radiusKm: 6900, atmosphere: "thin" },
  ],
  hyperborea: [
    { id: "hyperborea-i", name: "Hyperborea I", kind: "planet", orbit: 0.2, radiusKm: 5400, atmosphere: "none" },
    { id: "hyperborea-ii", name: "Hyperborea II", kind: "planet", orbit: 0.3, radiusKm: 5900, atmosphere: "thin" },
    { id: "hyperborea-iii", name: "Hyperborea III", kind: "planet", orbit: 0.4, radiusKm: 6300, atmosphere: "thin" },
    { id: "hyperborea-iv", name: "Hyperborea IV", kind: "planet", orbit: 0.5, radiusKm: 6500, atmosphere: "none" },
  ],
  zurah: [
    { id: "zurah-i", name: "Zurah I", kind: "planet", orbit: 0.2, radiusKm: 7000, atmosphere: "none" },
    { id: "zurah-ii", name: "Zurah II", kind: "planet", orbit: 0.28, radiusKm: 7400, atmosphere: "thin" },
    { id: "zurah-iii", name: "Zurah III", kind: "planet", orbit: 0.34, radiusKm: 7600, atmosphere: "thin" },
  ],
  "k2-72": [
    { id: "k2-72-i", name: "K2-72 I", kind: "planet", orbit: 0.2, radiusKm: 5700, atmosphere: "none" },
    { id: "k2-72-ii", name: "K2-72 II", kind: "planet", orbit: 0.32, radiusKm: 6100, atmosphere: "none" },
    { id: "k2-72-iii", name: "K2-72 III", kind: "planet", orbit: 0.41, radiusKm: 6400, atmosphere: "thin" },
  ],
  ranarsalr: [],
  gaia: [],
  senja: [],
  "toi-715": [],
  "wolf-1069": [],
  "proxima-virginis": [],
  morena: [],
  "shaii-veth": [],
};

const withUncharted = (system: GalaxySystem): GalaxySystem => {
  const extra = UNCHARTED[system.id] ?? [];
  if (extra.length === 0) return system;
  return {
    ...system,
    bodies: [
      ...system.bodies,
      ...extra.map<CelestialBody>((body) => ({
        id: body.id,
        name: body.name,
        kind: body.kind,
        orbit: body.orbit,
        radiusKm: body.radiusKm,
        atmosphere: body.atmosphere,
        blurb: body.note === undefined ? UNCHARTED_NOTE : `${UNCHARTED_NOTE} ${body.note}`,
        sites: [],
      })),
    ],
  };
};

/** Every charted system, with the catalogue's uninhabited bodies folded in. */
export const GALAXY_SYSTEMS: readonly GalaxySystem[] = BASE_SYSTEMS.map(withUncharted);

/**
 * The three ringworlds the setting names. No star is given for any of them, so they are listed in the infodex rather than
 * placed on the map: a megastructure needs a real host before it can be plotted honestly.
 */
export interface Ringworld {
  readonly id: string;
  readonly name: string;
  readonly blurb: string;
}

export const RINGWORLDS: readonly Ringworld[] = [
  {
    id: "stellar-abyss",
    name: "Stellar Abyss",
    blurb: "A ringworld with artificial reefs at the Golden Banks, its inner face an ocean the size of a sky.",
  },
  {
    id: "indigo-nebula",
    name: "Indigo Nebula",
    blurb: "A ringworld named for the light it sits in; no star, orbit or polity has been stated.",
  },
  {
    id: "nova-expanse",
    name: "Nova Expanse",
    blurb: "A ringworld of the same class; no star, orbit or polity has been stated.",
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
  { from: "proxima-centauri", to: "carmine", kind: "military" },
  { from: "teegarden", to: "proxima-virginis", kind: "trade" },
  { from: "morena", to: "karelia", kind: "military" },
  { from: "karelia", to: "ha-veth", kind: "military" },
  { from: "tau-ceti", to: "ha-veth", kind: "military" },
  { from: "ha-veth", to: "shaii-veth", kind: "military" },
  { from: "tau-ceti", to: "bian", kind: "trade" },
  { from: "carmine", to: "ranarsalr", kind: "gate" },
  { from: "ranarsalr", to: "senja", kind: "trade" },
  { from: "ranarsalr", to: "hyperborea", kind: "trade" },
  { from: "carmine", to: "gaia", kind: "gate" },
  { from: "senja", to: "gaia", kind: "trade" },
  { from: "vidako", to: "hyperborea", kind: "trade" },
  { from: "terra", to: "wolf-1069", kind: "trade" },
  { from: "terra", to: "hadiqa", kind: "trade" },
  { from: "karelia", to: "teegarden", kind: "trade" },
  { from: "proxima-virginis", to: "bian", kind: "trade" },
  { from: "luyten", to: "proxima-centauri", kind: "trade" },
  { from: "k2-72", to: "tau-ceti", kind: "military" },
];

/**
 * The canon distances, in light years, from David's system post. Where the Imperium's figure and the catalogue
 * parallax disagree, canon wins: the plate, the infodex and the system chart all use these numbers. Systems with no
 * figure in the post (Terra, Shaii'veth) fall back to the star's measured distance.
 */
export const CANON_DISTANCE_LY: Readonly<Record<string, number>> = {
  "proxima-centauri": 4.25,
  "proxima-virginis": 11,
  "tau-ceti": 11.9,
  karelia: 12,
  luyten: 12.35,
  teegarden: 12.5,
  morena: 15.8,
  hadiqa: 23,
  "wolf-1069": 31.2,
  bian: 39.7,
  mikaboshi: 40.66,
  "ha-veth": 49,
  alu: 101.4,
  dusk: 105,
  "toi-715": 140,
  aristan: 143,
  "k2-72": 217,
  carmine: 303,
  hyperborea: 579,
  vidako: 720,
  ranarsalr: 822,
  gaia: 875,
  zurah: 982,
  senja: 1196,
};

/** The distance the atlas uses: the canon figure when the post gives one, the catalogue's otherwise. */
export const distanceOf = (systemId: string, catalogueLy: number): number =>
  CANON_DISTANCE_LY[systemId] ?? catalogueLy;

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
