// The codex: what the captured chapters and the reference notes establish about the setting, in entries a player can
// read at the table. Nothing here is invented scenery — every entry names the chapters it comes from, and the few
// places where the record is thin say so in the entry itself. The prose is ours; the facts are the serial's.
export type LoreCategory =
  | "polity"
  | "world"
  | "house"
  | "honour"
  | "institution"
  | "custom"
  | "technology"
  | "ship";

export interface LoreEntry {
  readonly id: string;
  readonly title: string;
  readonly category: LoreCategory;
  readonly summary: string;
  /** A second line for the table: what it means in play, when that is not obvious. */
  readonly inPlay?: string;
  readonly chapters: readonly number[];
  /** False when the entry is our reading rather than something the capture states. */
  readonly canonical: boolean;
}

export const LORE: readonly LoreEntry[] = [
  {
    id: "imperium-stellarum",
    title: "The Imperium Stellarum",
    category: "polity",
    summary:
      "The human empire the story serves: an elected emperor, a Senate, houses, a Navy of ten thousand fleets, and four alien peoples who have joined it because they want to be part of what it is building.",
    inPlay:
      "The Imperium is the campaign's employer and its conscience. Its sins are the first emperors'; its promise is that the joining was voluntary.",
    chapters: [1, 140],
    canonical: true,
  },
  {
    id: "senate",
    title: "The Senate",
    category: "institution",
    summary:
      "The chamber that elects the emperor and hears the record. The throne stands empty by design between elections — a fact the third arc leans on.",
    inPlay:
      "A Senate hearing is the campaign's political battlefield: Persuade and Command, with Composure as the wound track.",
    chapters: [140],
    canonical: true,
  },
  {
    id: "imperial-mech-academy",
    title: "The Imperial Mech Academy",
    category: "institution",
    summary:
      "The academy on Vidako where officers learn to pilot 'Mechs. Four years, a jungle intake, hazing from upperclassmen, and the enhancements a pilot needs — the only route for a silk-worker's son.",
    inPlay:
      "The first arc is the academy; its ranks and hazing are the opening pressure on a new character.",
    chapters: [1, 101, 102],
    canonical: true,
  },
  {
    id: "imperial-guard",
    title: "The Imperial Guard",
    category: "institution",
    summary:
      "The emperor's own: 'Mechs and an AI called Aegis. Guard service is a mark of favour and a constraint on a career.",
    chapters: [135],
    canonical: true,
  },
  {
    id: "home-fleet",
    title: "The Home Fleet",
    category: "institution",
    summary:
      "The capital's fleet: the carrier Galba, the cruisers Temperance and Tenacity, the destroyers Verina, Fabia and Euphrosyne. Names worth using when a scene needs a hull overhead.",
    chapters: [130, 135],
    canonical: true,
  },
  {
    id: "the-guild",
    title: "The Navigator's Guild",
    category: "institution",
    summary:
      "The Guild supplies Navigators: bridge officers who are psychic by nature and do not take the neural lace a 'Mech pilot needs. A Navigator is the one case where psychic and crew are compatible.",
    inPlay:
      "A Navigator is a scenario role, not a character option: one power, no implant, no cockpit.",
    chapters: [60],
    canonical: true,
  },
  {
    id: "vidako",
    title: "Vidako",
    category: "world",
    summary:
      "The academy's deathworld: steaming jungle, the Snarl, the Sorrow river, and the cities San Teodoro and New Toledo. The heights are cool and free of the zombie flies; the estuaries are not.",
    inPlay:
      "Jungle and estuary encounter tables are Vidako's; the highlands are the safe bivouac.",
    chapters: [1, 101, 103],
    canonical: true,
  },
  {
    id: "nepenthe",
    title: "Nepenthe",
    category: "world",
    summary:
      "A world whose name belongs to a pirate queen. Her raiders take convoys on the run named for her, and her factor comes aboard under flag of parley with offers that are also threats.",
    inPlay:
      "The second arc's ground: convoy escort, wreck-boarding, and a parley that turns.",
    chapters: [4, 87, 135],
    canonical: true,
  },
  {
    id: "shamballa",
    title: "Shamballa",
    category: "world",
    summary:
      "The Singularity's seat: asteroid 2679 WLX, 178 km long and 147 km mean diameter, about 17 per cent ice by volume, in the Carmine system some 300 light years from Terra. Hydroponic caverns, six fusion reactors, a casino-and-corporate city over a slum warren, and no law above Autenrieth-Fujita's board.",
    inPlay:
      "A raid or a parley: the one place in the setting where the Singularity's own ground can be walked.",
    chapters: [19, 42, 59, 146],
    canonical: true,
  },
  {
    id: "luyten",
    title: "Luyten's Star",
    category: "world",
    summary:
      "A system with its own native life: shadow-life bacteria whose spores bubble human skin within twelve standard hours without treatment.",
    inPlay:
      "The station encounter table's hazard; a scenario can make it the whole problem.",
    chapters: [104],
    canonical: true,
  },
  {
    id: "van-itter",
    title: "House Van Itter",
    category: "house",
    summary:
      "A ducal house of Tau Ceti: political rather than industrial, which is the line the setting draws between houses and megacorps.",
    chapters: [140],
    canonical: true,
  },
  {
    id: "fjellner",
    title: "House Fjellner",
    category: "house",
    summary:
      "A ducal house of Karelia, with an heir the capture spells two ways (Kirste in ch. 136, Kirske in ch. 140). The record keeps both rather than guessing.",
    chapters: [136, 140],
    canonical: true,
  },
  {
    id: "silver-pulsar",
    title: "The Silver Pulsar",
    category: "honour",
    summary:
      "An imperial decoration, named alongside the Medal of the Imperium in the same scene of honours.",
    inPlay:
      "A reward worth more than experience: a decoration can open a door a rank cannot.",
    chapters: [140],
    canonical: true,
  },
  {
    id: "medal-of-the-imperium",
    title: "The Medal of the Imperium",
    category: "honour",
    summary:
      "The Imperium's own medal, awarded for service the Senate is willing to name aloud.",
    chapters: [140],
    canonical: true,
  },
  {
    id: "hard-burn",
    title: "Hard Burn",
    category: "custom",
    summary:
      "The academy's word for the hard acceleration and the harder training both: the intake's first ordeal, and the name the first arc carries.",
    chapters: [1, 101],
    canonical: true,
  },
  {
    id: "hazing",
    title: "Hazing",
    category: "custom",
    summary:
      "Upperclassmen haze the intake, sometimes to the edge of murder; the staff allow it as a filter. A character's first rivals are the year above.",
    inPlay:
      "Composure is the track hazing attacks: the jungle does not care what you were before you came here.",
    chapters: [101],
    canonical: true,
  },
  {
    id: "neural-lace",
    title: "The neural lace",
    category: "technology",
    summary:
      "The implant that lets a pilot feel a 'Mech as a body. Psychics do not take it; Navigators are crew instead of pilots for exactly that reason.",
    inPlay:
      "The lace is the Pilot implant in character creation: +1 to Pilot checks.",
    chapters: [1, 60],
    canonical: true,
  },
  {
    id: "aegis",
    title: "Aegis",
    category: "technology",
    summary:
      "The Imperial Guard's AI: a machine intelligence that fights beside the emperor's own, and by ch. 146 rides in Special Agent Jessica Morrow's mind.",
    chapters: [135, 146],
    canonical: true,
  },
  {
    id: "ark-fleet",
    title: "Ark-fleets",
    category: "technology",
    summary:
      "Fleets that carry a people rather than fight: the Nightjar is one. A hull with a nation inside it changes what a boarding action means.",
    chapters: [120],
    canonical: true,
  },
  {
    id: "black-queens-revenge",
    title: "The Black Queen's Revenge",
    category: "ship",
    summary:
      "A destroyer of 180 metres and 15,000 tonnes, once the SS Astraeus, taken and renamed by the raiders. Its wreck is a place the second arc boards.",
    chapters: [19, 87],
    canonical: true,
  },
  {
    id: "lance-organisation",
    title: "Squad, platoon and wing",
    category: "custom",
    summary:
      "Four 'Mechs to a squad, four squads to a platoon, four platoons to a wing; a marine cell is three. The numbers a lance lead actually counts.",
    inPlay:
      "Scenario scale: patrol 2–4, response platoon 12–16, academy action 150+.",
    chapters: [103],
    canonical: true,
  },
  {
    id: "singularity",
    title: "The Singularity",
    category: "polity",
    summary:
      "The corporate power across the border: three megacorporations governing from Shamballa, an asteroid they call the heart of their power. Its control-ship programme is Egeria.",
    inPlay:
      "The clean enemy: a corporate fleet with better machines and no senate to answer to.",
    chapters: [19, 42, 59],
    canonical: true,
  },
  {
    id: "jendai",
    title: "The Jendai",
    category: "polity",
    summary:
      "The Imperium's fifth member species, met in 2301 when a Jendai ship came through the gate the first Morena settlers found. They taught humans to build gates and signed the treaty the Imperium rests on; they were jailors, and they burned K2-155d and dozens of worlds from orbit; Guild Representative Chasach has since apologised to the three who faced the escaped prisoner on Vidako.",
    inPlay:
      "The setting's deepest secret: a treaty with an old, tired species that once killed worlds, and one prisoner it failed to kill.",
    chapters: [112, 148],
    canonical: true,
  },
  {
    id: "naxir-swarm",
    title: "The Na'xir Swarm",
    category: "polity",
    summary:
      "The invading hive fleets. Four systems were assaulted in the first wave, Tau Ceti among them, and every LeShaii world that had just joined the Imperium. Their hive ships are compared to Torean ark-ships in scale and purpose; ch. 148 makes them a servitor race of the enemy the Jendai imprisoned, seeking the Jendai home world to open the prison.",
    inPlay:
      "The military clock behind the election: refugees, convoy duty, and a front that moves while the Senate argues.",
    chapters: [18, 54, 139, 148],
    canonical: true,
  },
  {
    id: "member-peoples",
    title: "The four member peoples",
    category: "polity",
    summary:
      "Four peoples joined the Imperium: Human, Torean, Alu'kan and LeShaii. Each is described with a technological specialty and its own fleet contribution.",
    inPlay:
      "The pilot peoples in character creation; a mixed squad is the setting's normal, not an exception.",
    chapters: [12, 45, 135],
    canonical: true,
  },
  {
    id: "terra",
    title: "Terra and Auctoritas Station",
    category: "world",
    summary:
      "The imperial core: Auctoritas Station above Terra holds the throne room, the palace net, the Great Window and the Xiao estate, with the naval yard and the court beside them.",
    inPlay:
      "Where a campaign ends up when it has the emperor's attention: a court scene, a hearing, or the defence of the yard.",
    chapters: [18, 25, 64, 135, 140],
    canonical: true,
  },
  {
    id: "luna-yards",
    title: "The Luna naval yards",
    category: "world",
    summary:
      "The fleet's yard and academy at Luna: three space elevators, three carrier berths and twelve smaller berths, nationalized by the first emperor Maximilian Ascania Solaris. Domes and the academy stand at the south pole, with Astra Labs' catapult range at Shackleton Crater.",
    inPlay:
      "A yard is a scenario map: berths, elevators, a catapult and a prototype that must not be lost.",
    chapters: [145],
    canonical: true,
  },
  {
    id: "astra-labs",
    title: "Astra Labs",
    category: "institution",
    summary:
      "The thruster house on Luna: fourth-generation metallic-hydrogen vectoring thrusters, a facility and a test pilot, and a cockpit programme with LeShaii crystal anchors and a grav-generator built with Imbrium Gravitics that offsets three g, with four promised.",
    inPlay:
      "The patron who supplies the next machine: a test range, a prototype, and a schedule the war does not respect.",
    chapters: [108, 127, 140, 142, 144, 145],
    canonical: true,
  },
  {
    id: "star-kite",
    title: "Project Star Kite",
    category: "technology",
    summary:
      "Astra Labs' prototype: longer wings, metallic-hydrogen thrusters, graphene muscles and thrust-vectoring nozzles, a chest escape pod, and no armour or weapons. Built for hive-ship interception and air support.",
    inPlay:
      "A machine defined by what it lacks: fast, fragile, and a prize either side would spend a squadron to take intact.",
    chapters: [145],
    canonical: true,
  },
  {
    id: "ithax",
    title: "The Ithax",
    category: "technology",
    summary:
      "Delvan Beck's private machine: forty-five tons, thrust-vectoring nozzles at the legs, hips and rear torso, and armour for a few solid hits. Built for speed and agility rather than the line, and carrying a black-market AFX 127 mm rifle.",
    inPlay:
      "The private machine a rich family buys instead of a service model: fast, lightly armed, and the player's own anyway.",
    chapters: [147],
    canonical: true,
  },
  {
    id: "beck-bioscience",
    title: "Beck Bioscience",
    category: "institution",
    summary:
      "The Beck family's genetics house on Mars, at Elysium City. It sells genetics, not machines; the family spent what it had on Delvan's lace, AI exemption and Ithax, and his tournament invitation came from Senator Rebane's last favour.",
    inPlay:
      "A patron with money but no army: a contract worth taking, and a family that expects a return on it.",
    chapters: [147],
    canonical: true,
  },
  {
    id: "erinyes-tournament",
    title: "The Shamballa tournament",
    category: "custom",
    summary:
      "Autenrieth-Fujita's tournament on Shamballa: sixty-four spots, one invitation to every ducal house, nine arenas each a different environment, and a purse over thirty million credits. The winner takes a DF-4 Erinyes; second and third take a fourth-generation mech system and retrofit expertise.",
    inPlay:
      "The next arc's frame: an invitation is a seat at the table, a house's choice of champion is a political act, and the arenas are the scenario list.",
    chapters: [136, 140, 141, 144, 147],
    canonical: true,
  },
  {
    id: "zurah",
    title: "Zurah",
    category: "world",
    summary:
      "Arc's home system and an outworld. Zurah V is his family's world and the silk trade, with Silk City and its spaceport; Zurah IV carries the floating cities, Sargasso City and Avataran Shahar among them.",
    inPlay:
      "Silk money, home leave and a world that floats: ground for a story that needs a break from Vidako's jungle.",
    chapters: [1, 5, 10, 35, 87, 135],
    canonical: true,
  },
  {
    id: "mikaboshi",
    title: "Mikaboshi",
    category: "world",
    summary:
      "An outworld of the Ashitomi-Solaris cadet branch: Nightside City, its kimono houses, and the Kotetsu Sonics works.",
    chapters: [3, 28, 90, 114, 136],
    canonical: true,
  },
  {
    id: "tau-ceti",
    title: "Tau Ceti",
    category: "world",
    summary:
      "An imperial world the Na'xir attacked, held by House Van Itter. Its defence is one of the war's named battles, and its heir, Carel, is at court.",
    inPlay:
      "A home world to defend or a ruin to recover: the war's cost on a map.",
    chapters: [50, 54, 57, 140],
    canonical: true,
  },
  {
    id: "sabran-solaris",
    title: "House Sabran-Solaris",
    category: "house",
    summary:
      "The imperial house: Emperor Altair Janus Solaris, Empress Cordelia Anne Sabran-Solaris, Cassie (Cascada Vega Sabran-Solaris) and Prince Orion. The court is at Auctoritas, and the succession is the story's political clock.",
    chapters: [135, 138, 140],
    canonical: true,
  },
  {
    id: "xiao",
    title: "House Xiao",
    category: "house",
    summary:
      "Cressida Xingxi Xiao-Solaris, Princess Imperial and rival for the throne, and the Xiao estate on Auctoritas. The house is the election's other pole.",
    inPlay:
      "A patron or an antagonist with a claim of her own; a character who serves the Xiaos is in the succession story.",
    chapters: [13, 136],
    canonical: true,
  },
  {
    id: "montalban",
    title: "House Montalban",
    category: "house",
    summary:
      "Vidako's great house and the academy's host. The duchess is Nicé in ch. 140 and Nicté in ch. 33; Santiago Xavier is her son. The record keeps both spellings.",
    chapters: [22, 33, 38, 135, 140],
    canonical: true,
  },
  {
    id: "black-raptor-fleet",
    title: "The Black Raptor Fleet",
    category: "institution",
    summary:
      "The fourth Torean ark-fleet: it refused the Imperium, kept its warp drives, and has not been seen for a hundred and forty-five years. Fleet intelligence would pay for its location.",
    inPlay:
      "A mystery fleet with no address: patron, ambush, or the campaign's long objective.",
    chapters: [18, 45, 97],
    canonical: true,
  },
  {
    id: "imperial-election",
    title: "The imperial election",
    category: "custom",
    summary:
      "The Senate elects the emperor, and the throne stands empty by design between elections. Senators can be flipped and a war budget starved while the vote is counted.",
    inPlay:
      "The campaign's political clock: court a candidate, swing a senator, or keep the fleet out of it.",
    chapters: [57, 64, 86, 136],
    canonical: true,
  },
  {
    id: "toasts",
    title: "The toast for the day",
    category: "custom",
    summary:
      "A navy custom older than the Imperium, inherited from the wet navy of ancient Terra: a different toast for every day of the week. \"A willing foe, and sea-room\"; Sunday's \"absent friends\"; \"a bloody war or a sickly season\", followed in jest by \"and a quick promotion\"; and Saturday's \"wives and sweethearts — may they never meet\".",
    inPlay:
      "A table that opens a session with the day's toast in character has done the setting's work; give it a point of morale or an extra die on the first social check. Saturday's is a joke, and an officer who takes it seriously is the joke.",
    chapters: [79],
    canonical: true,
  },
];

const LORE_BY_ID: ReadonlyMap<string, LoreEntry> = new Map(
  LORE.map((entry) => [entry.id, entry]),
);

export const loreById = (id: string): LoreEntry | undefined =>
  LORE_BY_ID.get(id);

export const CATEGORY_LABELS: Readonly<Record<LoreCategory, string>> = {
  polity: "Polities",
  world: "Worlds",
  house: "Houses",
  honour: "Honours",
  institution: "Institutions",
  custom: "Customs and organisation",
  technology: "Technology",
  ship: "Ships",
};

const LORE_BY_CATEGORY: ReadonlyMap<LoreCategory, readonly LoreEntry[]> =
  (() => {
    const grouped = new Map<LoreCategory, LoreEntry[]>();
    for (const entry of LORE) {
      const list = grouped.get(entry.category);
      if (list === undefined) grouped.set(entry.category, [entry]);
      else list.push(entry);
    }
    return grouped;
  })();

export const loreIn = (category: LoreCategory): readonly LoreEntry[] =>
  LORE_BY_CATEGORY.get(category) ?? [];
