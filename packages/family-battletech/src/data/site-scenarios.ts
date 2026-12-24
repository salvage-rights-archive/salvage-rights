// Battles from fan sites that are still online, each a page of its own under Fan scenarios. The sites keep their text, so the wording here is ours: enough to
// set the battle up and play it, with a link to its page, which has the story, the pictures and the rest.

export interface SiteScenario {
  readonly id: string;
  /** The site's id among the recovered sites (data/archaeology-leads.ts). */
  readonly site: string;
  readonly maker: string;
  readonly name: string;
  readonly line: string;
  readonly url: string;
  /** The page's language, where it is not English. */
  readonly language?: string;
  readonly parts: readonly (readonly [title: string, text: string])[];
  /** What we had to choose or leave out. */
  readonly ours?: string;
}

const ARJADE = "https://arjadesrangers.weebly.com/";
const WAYPOINT = "https://waypointzero.co.uk/rpg/numenera-penar-campaign/";
const arjade = (id: string, name: string, line: string, page: string, parts: SiteScenario["parts"], ours?: string): SiteScenario => ({
  id, site: "arjadesrangers", maker: "Arjade's Rangers", name, line, url: `${ARJADE}${page}.html`, parts, ...(ours === undefined ? {} : { ours }),
});
const NINE = "Divide the board into nine equal sections, three by three.";

export const SITE_SCENARIOS: readonly SiteScenario[] = [
  arjade("infestation", "Infestation", "Hold out as long as you can against a horde that doubles when it dies.", "scenario-1-infestation", [
    ["Forces", "Defender: anything from one lance to a battalion. Attacker: one kind of small, short-ranged or melee unit to stand for the horde."],
    ["Board", `Small, and dense with cover. ${NINE} Roll for the section the defender sets up in.`],
    ["Spawn points", "Roll 1D6 for how many there are, and place each in a section of its own rolled at random, out of the defender's sight and not in the defender's section. A new infester comes from a spawn point rolled at random and moves at once."],
    ["Killing one", "Two more come for each that dies, and those that come together count as a group. If you like, each spawn point also makes 1D6 plus the turn number of them each turn."],
    ["Winning", "Nobody asks whether the defender lives, only for how many turns."],
  ]),
  arjade("convoy", "Convoy", "Bring 6 to 12 slow trucks across the board, or rob them.", "scenario-2-convoy", [
    ["Forces", "Two equal forces, the defender's mostly fast. The convoy is 6 to 12 well-armored, unarmed vehicles that move about half as fast as a usual unit. Roll 1D3 for the payloads on each."],
    ["Board", `${NINE} Roll for the convoy's starting section, then for its road from section to section until it reaches the far side; it never turns straight back. Fill in the terrain that explains the road. The defender sets up around the start, the attacker opposite.`],
    ["The convoy", "It moves before the defender, at the speed of its slowest vehicle, and only along its road unless that is blocked. It stops when it sees an enemy, until it is ordered on. An order takes effect a turn later."],
    ["Raiding", "A physical attack that hits a truck may take a payload instead of doing damage. A unit can hold three, picks up or drops them at the start of its movement, and cannot fire or fight while it holds any. A raider that reaches its own edge leaves the board with what it holds."],
    ["Sensor ghosts (optional)", "The attacker keeps up to a third more units back, in groups. Place 1D6+3 markers out of sight. When a marker is first seen, roll 1D6: a group's own number brings it on, any other number was a ghost."],
    ["Winning", "When every truck has left or is destroyed, the side that controls more payloads wins."],
  ]),
  arjade("guns-of-station-zero", "Guns of Station Zero", "A small raiding force against a gun that reaches the whole board.", "scenario-3-guns-of-station-zero", [
    ["Forces", "Attacker: a small, mobile force, such as a lance of medium or heavy 'Mechs. Defender: two to three times as much, five turrets with a medium laser each and a 45-degree arc, and the gun, a PPC with no longest range. Turrets and gun shoot as a 4/5 crew and never move."],
    ["Board", `Large, with much rough ground, and cover near the attacker's corner and the edges. ${NINE} The defender picks a corner for the gun and three turrets, the attacker takes the opposite one, and the last two turrets go down after the terrain.`],
    ["The gun", "Each turn it picks the nearest enemy it sees and fires on a 1D6 roll of 4 or more; otherwise it is still loading. Every target counts as at short range. It cannot fire at anything within 2 hexes."],
    ["Winning", "The attacker wins when the gun is destroyed. A unit that starts its turn touching it can begin to sabotage it; if it is still touching it at the start of its next turn, the gun is gone. It can do nothing else meanwhile."],
  ]),
  arjade("pirate-raid", "Pirate Panty Raid", "Pirates grab what they can carry and run.", "scenario-4-pirate-panty-raid", [
    ["Forces", "Equal, about 5,000 BV a side. Raiders want speed and armor, defenders firepower."],
    ["Board", `A town or anything else that blocks movement. ${NINE} Each gets 1D6+2 pieces of terrain, the middle one 2D6+2. Roll 1D6 for the edge the raiders come from: 1 or 2 top, 3 left, 4 right, 5 or 6 bottom.`],
    ["Loot", "Each section that is not on the raiders' edge gets 1D3 tokens, placed in turns, the defender first."],
    ["Setting up", "Take turns, the raiders first. Raiders start touching the edge of the board, in the middle section of their side or one of those around it. Defenders start in the middle of the board."],
    ["Carrying", "A unit that starts its turn touching a token may carry it, once each turn, and then can only move. It drops the token when it is attacked at close quarters or dies. Transports can load tokens. Raiders leave only by the middle section of their edge, and do not come back."],
    ["Winning", "When no raider is left on the board: 5 points to the raiders for each token taken away, 2 to the defender for each still there."],
  ]),
  arjade("siege-mode", "Siege Mode Activate", "One side has a wall. The other wants through it.", "scenario-5-siege-mode-activate", [
    ["Forces", "Equal, or uneven to even out the players. Attackers want speed and armor, defenders long range and heavy hits."],
    ["Board", "Best long and thin, played from the short edges, in three strips. The defender's strip has a high, impassable wall right across it. Roll 2D6+3: each side places that many pieces of blocking terrain in its own strip. The middle strip stays open, with nothing that blocks sight or movement."],
    ["Setting up", "Take turns, the defender first. Every defender starts behind the wall. The attacker has the first turn."],
    ["Winning", "The attacker wins by making a way through the wall."],
  ], "The page names the wall among its special rules but says no more, so agree first on how much damage opens a hole. We suggest the Construction Factor of a hardened building."),
  arjade("not-enough-crystals", "Not Enough Crystals", "Two forces harvest the same field, and the field hurts.", "scenario-6-not-enough-crystals", [
    ["Forces", "Equal. Fast units that can take a hit or two, and transports if they are armored."],
    ["Board", `One map sheet, with a good deal of cover. ${NINE} Roll 1D6 for the corners to start in: 1 to 3 north-west and south-east, 4 to 6 north-east and south-west. Every other section gets 1D3 crystals, each in the middle of a patch of dangerous terrain, and every section 1D3 other pieces.`],
    ["Dangerous terrain", "Roll 1D6 for a unit that starts its turn in it: on 1 it is damaged twice, on 2 to 4 once, on 5 or 6 not at all. Damage is what a medium laser does."],
    ["Carrying", "As for the loot in Pirate Panty Raid. Units leave only by the corner they started in."],
    ["Winning", "3 points for each crystal taken off the board, 1 for each still held by your units on it. To end it on time, roll 1D6+4 for the number of turns."],
  ]),
  arjade("sewers", "The Sewers", "Two small teams meet in the tunnels.", "scenario-7-the-sewers", [
    ["Forces", "Small and stealthy: a few infantry or battle armor units, or characters."],
    ["Board", "Build a network of tunnels in turns, with at least one dead end for each player, a few choke points, and sewage down the middle. Both sides start in the same third of the board. If you play for the exits, they are on the far edge."],
    ["Slipping", "Roll 1D6 for a unit that moves more than half its speed, or takes a hit and lives: on 1 or 2 it falls, does no more this turn and misses its next movement; on 3 or 4 it can do nothing else this turn. If it fails beside the sewage, roll again: on 1 to 3 it goes in."],
    ["Sewage", "Going in hurts as much as one hit from a usual enemy."],
    ["Winning", "Be the last team standing. If you play for the exits, the attacker wants a good part of the team out. Leaving takes a whole turn at the edge."],
  ]),
  {
    id: "urbiekombat", site: "waypointzero", maker: "WaypointZero", name: "UrbieKombat", line: "Tag-team UrbanMech wrestling, with a deck of twists.", url: `${WAYPOINT}340/`,
    parts: [
      ["Teams", "Two or more teams of two UrbanMechs (UM-R60)."],
      ["The ring", "Mark an arena on any map, such as a set of level 1 hills. One 'Mech of each team starts in it, all equally far apart; the others start from their team's own edge."],
      ["Twists", "Each turn the side that won initiative draws a twist. It keeps either the initiative or the choice between the card's two effects, and gives the other to its opponent. The effect lasts until the next card."],
      ["The twists given", "The arena's columns change, three ways; night fighting; every destroyed 'Mech comes back for a turn as a guest star; everyone's ammunition is refilled."],
      ["Tagging", "At the end of each turn every team says one of three things: its fighter stays, its fighter changes places with a partner, or the team gives up. A team with no 'Mechs left has given up."],
      ["Winning", "When one team is left, count victory points."],
    ],
    ours: "The page is a demo: four of its ten twists are blank and its scoring table is not there. Make up the rest, or count a point for each 'Mech destroyed in the ring.",
  },
  {
    id: "battletech-olympics", site: "waypointzero", maker: "WaypointZero", name: "BattleTech Olympics", line: "ComStar's five events for a lance: race, king of the hill, tag, brawl and shooting.", url: `${WAYPOINT}131/`,
    parts: [
      ["Teams", "2 to 6 players, each with at least four 'Mechs for 4,000 BV in all, from the Succession Wars record sheets. Every crew starts at 4/5."],
      ["The events", "A race, king of the hill, tag, a brawl and a shooting gallery. A 'Mech may enter more than one, but keeps its damage."],
      ["Medals", "Gold is 9 points, silver 6, bronze 3 and taking part 1. A team is paid for its best place only."],
      ["Experience", "Everyone who enters an event gains a point of experience, and winners improve."],
    ],
    ours: "The page gives no rules for the single events, so agree on those before you start.",
  },
  {
    id: "lamento-del-oso", site: "snordirregulars", maker: "Irregulares de Cranston Snord", name: "El Lamento del Oso", line: "Tukayyid, 3073: Devlin Stone's lance ambushes a star of Ghost Bears for a year's use of the HPG.", url: "https://snordirregulars.blogspot.com/2011/05/escenario-el-lamento-del-oso-este.html", language: "Spanish",
    parts: [
      ["Board", "Two map sheets side by side: Heavy Woods #1 on the left, Rolling Hills #2 on the right."],
      ["Ghost Bears", "Star Commander Lars Borjon (gunnery 1, piloting 1), Solitaire. Hanson (3/4), Mad Dog Prime. Torin (3/4), Timber Wolf Prime. Lisa Tseng (3/3), Timber Wolf D. Star Captain Nue Chen (3/4), Dire Wolf D. They start in the three rows of hexes farthest right."],
      ["Stone's Lament", "Devlin Stone (3/4), Atlas II AS7-D-H2. Bella Lee (1/2), Victor VTR-10D. David McKinnon (3/3), Black Knight BL-8-KNT. John Hopewell (2/3), Blackjack BJ-3. They start hidden anywhere on the left map."],
      ["Stone's rules", "+4 to initiative. The lance may use Overrun three times in the battle, may shield Bella Lee, and is under Forced Withdrawal."],
      ["The Bears' rules", "Lars Borjon finds hidden units within 6 hexes, as a Beagle Active Probe does."],
      ["Honor", "Either side may challenge to a duel. Stone's side may refuse freely; a Bear may refuse only a heavier 'Mech. The Bears make no physical attacks until the other side does."],
      ["Winning", "The Bears accept hegira once three of their 'Mechs are out, if at least two of Stone's are still in action."],
    ],
  },
];
