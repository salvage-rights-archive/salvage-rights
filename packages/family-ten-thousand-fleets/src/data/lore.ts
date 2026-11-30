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
      "Named as a coming competition: a venue the story has promised and not yet shown.",
    inPlay:
      "A natural next arc: a tournament, a truce, and every rival in one place.",
    chapters: [19, 140],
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
      "The Imperial Guard's AI: a machine intelligence that fights beside the emperor's own.",
    chapters: [135],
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
