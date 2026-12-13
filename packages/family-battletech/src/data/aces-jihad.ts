// The Jihad, our own Aces campaign: six sorties of our design, not a copy of a published campaign and with no invented
// pages. The unit names, Skills, decks and PV are the printed Alpha Strike cards the app already holds. Everything else
// (the titles, the PV limits, the objectives, the turn limits and the chain from sortie 1 to 6) is ours.
import { SS_SORTIES } from "./aces-scouring-sands";
import type { SsSortie, SsUnit } from "./aces-scouring-sands";

export type AcesBook = "scouring-sands" | "jihad" | "own";

export const BOOK_LABEL: Readonly<Record<AcesBook, string>> = {
  "scouring-sands": "Scouring Sands",
  jihad: "The Jihad",
  own: "Own campaign",
};

/** The commander on the sample command deck: a player with no cards of their own can still run the campaign. */
const COMMANDER = "Sample Captain";

const unit = (name: string, skill: number, role: string, more: Partial<SsUnit> = {}): SsUnit => ({
  name,
  skill,
  deck: { role },
  ...more,
});

const base = {
  checked: "design",
  rules: { multipleAttackRolls: true, frontLoaded: true },
} as const;

const NO_RECON: SsSortie["recon"] = { pick: "none", options: [] };
const command = (start: SsSortie["command"]["start"]): SsSortie["command"] => ({
  commander: COMMANDER,
  faction: "The Jihad",
  start,
});

export const JIHAD_SORTIES: SsSortie[] = [
  {
    ...base,
    id: "jihad-1",
    n: 1,
    title: "The Word Strikes",
    player: { pv: 95 },
    recon: NO_RECON,
    waypoints: [],
    opposing: {
      pv: 93,
      units: [
        unit("Crab CRB-27", 3, "Skirmisher", { count: 2 }),
        unit("Guillotine GLT-4L", 3, "Skirmisher", { commander: true }),
      ],
    },
    command: command("A"),
    objectives: { primary: 600, secondary: 300 },
    turns: 6,
    withdrawal: "none",
    commandResets: [],
    spCap: 250,
    next: [{ n: 2 }],
  },
  {
    ...base,
    id: "jihad-2",
    n: 2,
    title: "Hold the HPG",
    player: { pv: 130 },
    recon: NO_RECON,
    waypoints: [],
    opposing: {
      pv: 129,
      units: [
        unit("Bushwacker BSW-X1", 3, "Skirmisher"),
        unit("Enforcer ENF-5D", 3, "Skirmisher"),
        unit("Blackjack BJ-2", 4, "Sniper"),
        unit("Legionnaire LGN-2D", 3, "Striker", { commander: true }),
      ],
    },
    command: command("B"),
    objectives: { primary: 750, secondary: 375 },
    turns: 6,
    withdrawal: "none",
    commandResets: [],
    spCap: 300,
    next: [{ n: 3 }],
  },
  {
    ...base,
    id: "jihad-3",
    n: 3,
    title: "The Dragon Answers",
    player: { pv: 150 },
    recon: NO_RECON,
    waypoints: [],
    opposing: {
      pv: 149,
      units: [
        unit("Cataphract CTF-3D", 3, "Sniper"),
        unit("Chimera CMA-1S", 3, "Striker"),
        unit("Akuma AKU-1X", 3, "Juggernaut", { commander: true }),
        unit("Shiro SH-1V", 3, "Missile Boat"),
      ],
    },
    command: command("C"),
    objectives: { primary: 900, secondary: 450 },
    turns: 6,
    withdrawal: "none",
    commandResets: [],
    spCap: 350,
    next: [{ n: 4 }],
  },
  {
    ...base,
    id: "jihad-4",
    n: 4,
    title: "Break the Blockade",
    player: { pv: 160 },
    recon: NO_RECON,
    waypoints: [],
    opposing: {
      pv: 160,
      units: [
        unit("Flashman FLS-8K", 3, "Skirmisher", { commander: true }),
        unit("Crab CRB-27", 4, "Skirmisher"),
        unit("Lancelot LNC25-02", 3, "Brawler", { count: 2 }),
        unit("Mongoose MON-66", 4, "Scout"),
      ],
    },
    command: command("D"),
    objectives: { primary: 900, secondary: 450 },
    turns: 6,
    withdrawal: "none",
    commandResets: [],
    spCap: 400,
    next: [{ n: 5 }],
  },
  {
    ...base,
    id: "jihad-5",
    n: 5,
    title: "The Road to Terra",
    player: { pv: 180 },
    recon: NO_RECON,
    waypoints: [],
    opposing: {
      pv: 178,
      units: [
        unit("Thanatos TNS-4S", 3, "Skirmisher"),
        unit("Hellspawn HSN-7D", 3, "Missile Boat"),
        unit("Enforcer ENF-5D", 4, "Skirmisher"),
        unit("Guillotine GLT-4L", 3, "Skirmisher", { commander: true }),
        unit("Legionnaire LGN-2D", 3, "Striker"),
      ],
    },
    command: command("D"),
    objectives: { primary: 1050, secondary: 525 },
    turns: 6,
    withdrawal: "none",
    commandResets: [],
    spCap: 450,
    next: [{ n: 6 }],
  },
  {
    ...base,
    id: "jihad-6",
    n: 6,
    title: "The Last Broadcast",
    player: { pv: 215 },
    recon: NO_RECON,
    waypoints: [],
    opposing: {
      pv: 212,
      units: [
        unit("Templar TLR1-O", 3, "Brawler", { commander: true }),
        unit("Akuma AKU-1X", 3, "Juggernaut"),
        unit("Crockett CRK-5003-1", 3, "Sniper"),
        unit("Flashman FLS-8K", 3, "Skirmisher"),
        unit("Crab CRB-27", 4, "Skirmisher"),
      ],
    },
    command: command("E"),
    objectives: { primary: 1200, secondary: 600 },
    turns: 6,
    withdrawal: "none",
    commandResets: [{ when: "primary", to: "A" }],
    spCap: 500,
    next: [],
    epilogue: true,
  },
];

/** The sorties of a built-in book. A campaign of the player's own has no list. */
export const bookSorties = (book: AcesBook): readonly SsSortie[] => (book === "jihad" ? JIHAD_SORTIES : SS_SORTIES);

/** One sortie of a built-in book by its number; the tutorials (number 0) are never offered. */
export const bookSortie = (book: AcesBook, n: number): SsSortie | undefined =>
  bookSorties(book).find((s) => s.n === n && s.n > 0);
