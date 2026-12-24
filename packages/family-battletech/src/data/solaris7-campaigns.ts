// Two campaign games of the old Solaris7 site, in our words: Ghast's Armoury RPG, second version (five articles, 11 January and 10 March 2004), and Dark Vampire's
// Solaris VII Stables RPG (two articles, 26 and 28 January 2004). Players ran them on the site's forum. The figures are the articles'; `ours` says where we
// choose or fill a gap. Shown by ui/fan-tro/Solaris7CampaignRules.tsx.

export interface CampaignTable {
  readonly caption: string;
  readonly head: readonly string[];
  /** The first cell of a row is its heading. */
  readonly rows: readonly (readonly string[])[];
}
export interface CampaignPart {
  readonly title: string;
  readonly text: readonly string[];
  readonly table?: CampaignTable;
  readonly ours?: string;
}
export interface CampaignGame {
  readonly credit: string;
  /** The Internet Archive's copies of the articles. */
  readonly pages: readonly (readonly [name: string, url: string])[];
  readonly parts: readonly CampaignPart[];
}

const saved = (stamp: string, id: number): string => `https://web.archive.org/web/${stamp}/http://solaris7.com:80/Fiction/FictionInfo.asp?ID=${String(id)}`;

/** The experience multiplier by the opponent's Gunnery and Piloting added up (rows, 9 to 0) and your own (columns, 9 to 0). */
export const STABLES_MULTIPLIERS: readonly (readonly string[])[] = [
  ["1", "3/4", "1/2", "1/4", "1/8", "0", "0", "0", "0", "0"],
  ["1.5", "1", "3/4", "1/2", "1/4", "1/8", "0", "0", "0", "0"],
  ["2", "1.5", "1", "3/4", "1/2", "1/4", "1/8", "0", "0", "0"],
  ["3", "2", "1.5", "1", "3/4", "1/2", "1/4", "1/8", "0", "0"],
  ["4", "3", "2", "1.5", "1", "3/4", "1/2", "1/4", "1/8", "0"],
  ["6", "4", "3", "2", "1.5", "1", "3/4", "1/2", "1/4", "1/8"],
  ["8", "6", "4", "3", "2", "1.5", "1", "3/4", "1/2", "1/4"],
  ["10", "8", "6", "4", "3", "2", "1.5", "1", "3/4", "1/2"],
  ["15", "10", "8", "6", "4", "3", "2", "1.5", "1", "3/4"],
  ["20", "15", "10", "8", "6", "4", "3", "2", "1.5", "1"],
];

export const ARMOURY_RPG: CampaignGame = {
  credit: "The Armoury RPG is Ghast's: the second version, posted on the old Solaris7 site on 11 January 2004, with its last part on 10 March 2004. The wording here and everything marked \"Our part\" are ours.",
  pages: [
    ["Rules", saved("20040427050445", 260)],
    ["Turn summary", saved("20040427043052", 261)],
    ["Costs", saved("20040427043508", 262)],
    ["Specialist engineers", saved("20040427044905", 263)],
    ["Modifying designs", saved("20040427042239", 307)],
  ],
  parts: [
    {
      title: "The game",
      text: [
        "Each player owns a 'Mech factory. You design 'Mechs for the open market and for the contracts of the great states, and grow the factory with what you earn. The game is about design: nobody has to fight a battle.",
        "Start with a production line for 'Mechs of up to 35 tons, one research facility, and 1,000 Resource Points (RP), which stand for money, parts and favors. Keep the designs of the game apart from your others. Three game masters run it, and it suits play by post.",
      ],
    },
    {
      title: "A turn",
      text: [
        "1. The game masters open the turn with market trends, technology news, contracts, and the day the turn ends.",
        "2. The players act, in any order, and announce what they do. Each has one action a turn: look for a specialist engineer, or look for a trade deal. A game master rolls what turns up and what it costs. You have a day to take it; after that anybody may, until the turn ends.",
        "3. Besides that action, design one 'Mech for each research facility, build or upgrade as much as you can pay for, trade with the other players, and enter any design you control for a contract.",
        "4. The game masters sum up the turn, so that the players can correct mistakes, and then vote on the contracts. Each names a first, second and third choice, worth 3, 2 and 1 points. The most points win, and the contract starts next turn.",
      ],
    },
    {
      title: "Costs and income",
      text: ["A design costs RP equal to its price in C-bills divided by 10,000, and it must fit the biggest line you own. A line builds one design a turn; what it builds in a turn is one unit of production. Changing to another design takes a turn, in which the line still builds the old one. An upgrade closes the line for a turn, and a line takes one upgrade a turn."],
      table: {
        caption: "Costs and open market prices, in RP",
        head: ["Item", "RP"],
        rows: [["New production line, 35 tons", "2,500"], ["10 tons more on a line", "300"], ["New research facility", "1,000"], ["Sale of a turn's light 'Mechs", "300"], ["Sale of a turn's medium 'Mechs", "500"], ["Sale of a turn's heavy 'Mechs", "650"], ["Sale of a turn's assault 'Mechs", "900"]],
      },
      ours: "The first design needs no turn to set the line up, but the line's first 'Mechs are sold in the second turn, as the article says. Read a design's price from its record in this app.",
    },
    {
      title: "Contracts, deals and the market",
      text: [
        "A contract says what kind of 'Mech is wanted, how many units of production, over how many turns, and what each pays. Fall short of its minimum and it passes to the design in second place, perhaps with a fine. You may have other players build for you.",
        "Players may buy, sell, lease or swap designs, lines, facilities and engineers on any terms they like. A deal counts once it is announced and nobody in it objects.",
        "Each weight class has a wanted trait and an unwanted one, each with a percentage that raises or lowers what a design with that trait earns: a light 'Mech that is fast, say, is one that moves 7/11 or more. Trends shift a little every turn. A design with newly found technology sells for 10% more in the first five turns after it comes out.",
        "A trade deal with a maker of weapons is paid in one sum and lasts about three turns. A design that uses that maker's weapons, and only those of their kind, earns a few percent more. A deal cannot be passed on. It can also bring equipment that is not on the market yet, though a specialist is still needed to use it. A player with a weapons factory may offer such deals too, and pays half of what they bring the other player.",
      ],
      ours: "The rules give a trade deal 3 to 5% and the list of costs 5 to 15%: we use 5 to 15%. The article sets no price for a weapons factory; we suggest that of a production line, 2,500 RP.",
    },
    {
      title: "Specialist engineers",
      text: [
        "Special equipment may be used only when the right specialist works on the design. A specialist works on one design a turn, and either opens up that equipment or helps, which takes 5% off the cost of development. A weapons specialist can help only where the 'Mech really relies on that kind of weapon, and an artillery specialist never can. A design takes one specialist of each kind. The hiring price is all they cost, and they can be sold or leased.",
        "Look for one with 2D6. On a 7, roll 1D6 for a weapons specialist. Very complex equipment needs several: a Gauss rifle, for one, needs an engine and a ballistics specialist.",
      ],
      table: {
        caption: "Specialists",
        head: ["Roll", "Specialist", "RP", "Opens up"],
        rows: [
          ["2 or 12", "Engine", "450", "XL and light engines"],
          ["3 or 11", "Coolant", "350", "Double heat sinks"],
          ["4", "Systems", "650", "TAG, Beagle probe, ECM, Targeting Computer"],
          ["5", "Armor", "600", "Ferro-Fibrous armor"],
          ["6", "Gyro", "300", "Jump jets"],
          ["8", "Structure", "550", "Endo Steel"],
          ["9", "Myomer", "450", "Triple-Strength Myomer"],
          ["10", "Actuator", "400", "Hatchets"],
          ["7, then 1", "Lasers", "600", "ER and pulse lasers"],
          ["7, then 2", "Ballistics", "500", "Ultra and LB-X autocannons"],
          ["7, then 3", "Missiles", "550", "Artemis IV, Streak launchers"],
          ["7, then 4", "PPCs", "500", "ER PPCs"],
          ["7, then 5", "Small arms", "400", "A-Pods"],
          ["7, then 6", "Artillery", "450", "All artillery"],
        ],
      },
    },
    {
      title: "Changing a design",
      text: ["A new version of a design you have costs part of what it would cost to develop from nothing. Add up every line that applies. If they come to 100% or more, pay the full price. A new weight, engine or internal structure is always a new design, and so is a change to an OmniMech."],
      table: {
        caption: "Share of the new version's development cost",
        head: ["Change", "Share"],
        rows: [
          ["Up to 5 tons of equipment, for the same weight, slots and place", "5%"],
          ["Up to 10 tons of equipment, for the same weight", "15%"],
          ["Up to 20 tons of equipment, for the same weight", "30%"],
          ["Equipment, armor, heat sinks, jump jets or MASC added or removed", "5, 15 or 30%, by weight as above"],
          ["Armor moved: up to half a ton", "5%"],
          ["Armor moved: up to 2 tons", "15%"],
          ["Armor moved: more", "30%"],
          ["One arm actuator added or removed", "5%"],
          ["One in each arm", "10%"],
          ["Two in one arm", "15%"],
          ["All four", "20%"],
          ["Another kind of heat sink", "15%"],
          ["Another kind of armor, spread as before", "35%"],
          ["Triple-Strength Myomer added or removed", "40%"],
        ],
      },
      ours: "The article leaves out armor moves between half a ton and one ton: we count them as up to 2 tons.",
    },
  ],
};

export const STABLES_RPG: CampaignGame = {
  credit: "The Solaris VII Stables RPG is Dark Vampire's, posted on the old Solaris7 site on 26 January 2004, with its list of 'Mechs on 28 January 2004. The wording here and everything marked \"Our part\" are ours.",
  pages: [
    ["Rules", saved("20040427045556", 283)],
    ["'Mech lists", saved("20040427050240", 286)],
  ],
  parts: [
    {
      title: "The game",
      text: [
        "Some players own stables, and the others are the pilots who fight for them in the arenas of Solaris VII. The duels are played with the BattleTech rules, on MegaMek or on a table.",
        "A stable starts with 50 million C-bills to hire pilots and to buy and repair 'Mechs. It may also have pilots that its owner plays: each costs 50,000 C-bills to hire and a fifth of its winnings, and does not improve.",
        "A pilot player has one MechWarrior, with Gunnery 4 and Piloting 5, and nothing else: no money and no 'Mech. Agree on pay with a stable; a tenth of the purse and something on signing is a fair start, and more for a pilot who has a 'Mech or experience. If the MechWarrior dies, the player loses every 'Mech and half the money, and starts another.",
      ],
    },
    {
      title: "Fights",
      text: [
        "The owners arrange the fights. The pilot with the better record picks the map and a side; if the records are equal, roll for it. Each then picks a 'Mech. The fight ends when one gives up or is destroyed: three engine hits, two gyro hits, a leg and an arm lost, or the pilot dead or unconscious.",
        "The purse is 150% of the price of all the 'Mechs in the fight. The crowd has its favorite 'Mechs: the winner gets 20% more if one of them fought, and 50% more if two did.",
        "A wreck can be salvaged unless its center torso has no structure left. In that case the salvager is paid the 'Mech's price times the part of its whole structure that is left, counted as a quarter, a half or three quarters.",
      ],
      ours: "The article does not say who picks the favorites or who gets the wreck. Let the owners choose a few favorites by vote every month, and give the wreck to the winner. Round the part of the structure down.",
    },
    {
      title: "Experience",
      text: [
        "A kill is worth 10 points for a light 'Mech, 20 for a medium, 30 for a heavy and 40 for an assault. Multiply that by the table: add up Gunnery and Piloting for each pilot, find yours across the top and your opponent's down the side.",
        "For 100 points a pilot takes 1 off Gunnery or Piloting. Gunnery may never be more than 2 below Piloting; Piloting may be as far below Gunnery as you like.",
      ],
      table: {
        caption: "Multiplier, by the two skills added up",
        head: ["Opponent", ...Array.from({ length: 10 }, (_, i) => `You ${String(9 - i)}`)],
        rows: STABLES_MULTIPLIERS.map((row, i) => [String(9 - i), ...row]),
      },
    },
    {
      title: "Buying and changing 'Mechs",
      text: [
        "Every 'Mech with basic (introductory) technology is for sale to all. A stable may side with one of the great Houses: it then pays 25% less for the 'Mechs its House builds and for that House's variants, and 25% more for those its House could hardly get. A stable that sides with nobody pays the usual price.",
        "Clan 'Mechs and OmniMechs come from the black market only and are rare. They are sold with every configuration on offer, all or nothing.",
        "To change a 'Mech, keep the tons and slots of each location as they were: an LRM 15 (7 tons, 3 slots) may become a PPC, or a Large Laser with a Medium Pulse Laser. Pay for the new parts and 1,000 C-bills for each ton put in. The parts you take out are yours to use again, for the labor alone.",
      ],
      table: {
        caption: "'Mechs at 25% less",
        head: ["House", "Light", "Medium", "Heavy", "Assault", "Variants"],
        rows: [
          ["Davion", "Javelin, Valkyrie", "Centurion, Dervish, Enforcer", "Crusader, JagerMech", "Victor", "D"],
          ["Steiner", "Commando, Wolfhound", "Griffin, Hatchetman", "Archer, Thunderbolt", "Zeus", "S"],
          ["Kurita", "Jenner, Panther", "Assassin, Phoenix Hawk, Whitworth", "Dragon, Grand Dragon", "Charger", "K"],
          ["Marik", "Firestarter, Spider", "Hermes II, Vulcan, Wolverine", "Orion, Quickdraw", "Awesome", "M"],
          ["Liao", "Raven, UrbanMech", "Vindicator", "Cataphract, Catapult", "Stalker", "L"],
        ],
      },
      ours: "The article also gave a House a week's discount on 'Mechs that its news thread announced. That thread is gone, so we leave it out.",
    },
    {
      title: "The Grand Tournament",
      text: ["After a time the owners agree on, the better half of the pilots meet in duels until one is left, the Champion. The Champion and the Champion's stable each get 1 million C-bills for every pilot who took part."],
    },
  ],
};
