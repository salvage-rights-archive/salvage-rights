// Battles from fan sites that are still online, each a page of its own under Fan scenarios. The sites keep their text, so the wording here is ours: enough to
// set the battle up and play it, with a link to its page, which has the story, the pictures and the rest.

import { CAMPANHA_HISTORIAS_SCENARIOS } from "./campanha-historias";
import { COMSTAR_SCENARIOS } from "./comstar-scenarios";
import { GAUSS_BEAR_SCENARIOS } from "./old-site-gear";
import { OUTWORLDS_WASTES_SCENARIOS } from "./outworlds-wastes";
import { MECHWORLD_SCENARIOS } from "./mechworld";
import { SINGAPORE_BLOG_SCENARIOS } from "./singapore-blog";
import { TALES_PERIPHERY_SCENARIOS } from "./tales-periphery";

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
  /** Where several battles are on one of our pages: the maker's page for each. */
  readonly pages?: readonly (readonly [name: string, url: string])[];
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

const CONTRACT_NOTE = "This needs the Mercenaries campaign rules and the tracks it names, from BattleTech: Mercenaries and Hot Spots: Hinterlands. The maker's file has the letters, the pilots for hire, the market and the tables.";
const contracts = (list: readonly (readonly [id: string, name: string, line: string, file: string, parts: SiteScenario["parts"]])[]): SiteScenario[] =>
  list.map(([id, name, line, file, parts]) => ({ id, site: "victorypoint", maker: "Victory Point Productions", name, line, url: `https://victorypointproductions.neocities.org/PDFs/${file}.pdf`, parts, ours: CONTRACT_NOTE }));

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
  ...contracts([
    ["titan-hunters", "Titan Hunters", "Two companies, together, against ex-Republic pirates with a superheavy.", "Titan%20Hunters", [
      ["How it runs", "Three months on Morges, a track a month, with an optional fourth. Two player companies of the same scale are allies and may not attack each other; a gamemaster runs the pirates. Terms: Retainer, 90% base pay, straight support 40%, no transport, 50% salvage, integrated command."],
      ["Tracks", "Month 1: Defend, as the defenders. Month 2: Strike, as the attackers. Month 3: Tartarus Base, below. Win that and the contract is won."],
      ["Complications", "Before each track roll 1D6, +1 for liaison, +2 for house, +3 for integrated command. 1: win initiative once. 2 to 4: nothing. 5: your support assets arrive in turn 2 and strikes wait until turn 4. 6: the gamemaster gets 13 support points for minefields or emplacements. 7 or more: each of your 'Mechs takes one critical hit check in a random place; nothing explodes, and a head or 2 or 12 result does nothing."],
      ["Tartarus Base", "Open ground beside a walled forward base; two more grassland maps at scale 2 or 3. The pirates start inside: a Republic force of the players' combined scale and one superheavy tripod 'Mech (Ares or Poseidon, by 1D6). The players enter from the edge farthest away. It ends after turn 12."],
      ["Artillery", "The players get 28 support points for artillery only, or 56 if they won Defend. If they won Strike, the tripod does not give the pirates its +1 to initiative."],
      ["Scoring", "Attackers: 150 for each tripod section destroyed or crew member killed, 100 for each unit inside the base at the end. Defenders: 75 for each attacker destroyed, 500 if none ever got in."],
      ["The wreck", "If the tripod can be salvaged and both companies want it, they fight a Meeting Engagement for it at once, with no repairs."],
    ]],
    ["devin-dropship", "DropShip Capture or DropShip Defense", "A baron wants a company's only DropShip. Each side hires a player.", "Devin_%20DropShip%20Capture%20vs%20DropShip%20Defense", [
      ["How it runs", "Two opposed contracts on Devin, two months, two tracks a month. The Barony: Raid, 80% pay, 50% salvage, liaison command. The Armorers: Garrison, 90% pay, full straight support, 50% salvage, house command."],
      ["Tracks", "In month 1 the Barony picks two of Objective Raid, Recon and Strike; the third is played in month 2, then Repel Boarders. The Barony attacks in all but Recon."],
      ["What the first tracks win", "Objective Raid: 12 support points for artillery in the last track. Recon: the choice of starting edge there. Strike: 13 support points for emplacements. A track played in month 2 gives more: 18 points, the choice of map as well, or 26 points."],
      ["Repel Boarders", "The defender puts an unarmed Danais DropShip within 8 hexes of its edge: a level 10 hill of seven hexes that nobody may shoot at. Defenders start within 4 hexes of it, attackers enter on turn 1."],
      ["Holding the ship", "The defender starts in control. Infantry that can swarm, and support assets that can, may enter the ship's hexes, and whoever did so last controls it. The track ends when a side has no units left, when the attacker has held the ship three turns running, or after turn 10. Whoever holds it wins the contract."],
    ]],
    ["devin-raid", "Devin Raid or Piracy Suppression", "Steal a planet's bullion, or guard it. Neither employer is to be trusted.", "Devin%20Raid%20vs%20Piracy%20Suppression", [
      ["How it runs", "Two opposed contracts on Devin, two months, two or three tracks. The Pirates: Raid, 90% pay, 20% salvage, house command. The Barony: Retainer, 80% pay, full support and transport, 10% salvage, liaison command."],
      ["Tracks", "Month 1: Breakthrough, the Pirates attacking with the bullion already in hand. Month 2: Strike on their hideout, the Barony hunting them. Whoever wins Strike wins the contract."],
      ["Keep the gold?", "Winning Pirates may keep it from their employers and play Assault as the defender against a pirate force. Win, and it sells for 1,000 support points; either way those employers never hire them again."],
      ["The baron cannot pay", "A winning Barony company finds its bonus missing. It takes 100% salvage from the last battle, or plays Assault against the palace guard, a Lyran force, for the gold. Neither optional track allows repairs first; both give 100% salvage and no support."],
    ]],
    ["dropship-robbery", "DropShip Robbery or Escort Duty", "A distraction, then a dash back to save a shipment of Clan 'Mechs.", "DropShip%20Robbery%20vs%20Escort%20Duty", [
      ["How it runs", "Two opposed contracts on Almotacen, one month, two tracks within hours of each other, so no repairs between them. The Guards: Retainer, full pay, 80% support, 40% salvage, house command. The Raiders: Raid, 70% pay, 40% support, 70% salvage, independent command."],
      ["Tracks", "First Retreat: the Raiders have made a noise far off and must get away from the Guards. Then Assault: the Raiders go for the landing field. An unarmed Danais DropShip may stand on the map as terrain. The winner of Assault wins the contract."],
      ["Complications", "Each side rolls before each track on a table of its own; the maker's page has both. They run from a cheap 'Mech for sale to one that starts the battle at 30 heat."],
      ["Reward", "The winner rolls twice for a Sea Fox 'Mech and keeps one of them free."],
    ]],
  ]),
  {
    id: "instant-action", site: "victorypoint", maker: "Victory Point Productions", name: "Instant Action", line: "Each player picks an aim in secret, and the pair of aims picks one of 15 missions.", url: "https://victorypointproductions.neocities.org/instantaction",
    ours: "This follows version 6.0 of August 2026. The maker's file has each mission in full, changes for small games, and three contracts that use them. The bomb in two of the missions does 200 area damage in its hex and 20 in each hex next to it.",
    parts: [
      ["Setting up", "Agree on an era, about 6,000 BV and three to six units a side, for any faction. Each player picks Confront, Hold, Recon, Destroy or Salvage in secret, and both show at once. Unless a mission says otherwise, both sides walk on from opposite edges in turn 1. Objectives, scanning, forced withdrawal and hidden units work as in the BattleTech Core Rulebook."],
      ["Confront and Confront: Circle of Equals", "The last side with a unit that is not destroyed, crippled or stuck wins."],
      ["Confront and Hold: Capture and Control", "Three objectives across the middle, each held from 1 hex away. From turn 3 each is worth a point a turn to whoever controls it. Seven turns."],
      ["Confront and Recon: Scanner Drop", "Recon plants beacons on the highest hex, the lowest, a landmark, the place where the first unit dies and one secret hex. Confront scans a beacon to kill it. Each turn, Recon scores if more of those places have a beacon than not, Confront if not. Seven turns."],
      ["Confront and Destroy: Death Before Dishonor", "Confront starts near Destroy's edge with a captured banner on one unit and decoys on the rest, and must carry it off the far edge. Destroy must take it and wreck it. A carrier that falls, is kicked or slows down drops it. Eight turns."],
      ["Confront and Salvage: Take Intact", "Confront's best unit is on trial: it wins by crippling one enemy or landing critical hits on two. Salvage wins by stopping it dead. Shots at it are at +1 and hit only the legs or sides, and only when no other unit is a nearer target. Eight turns."],
      ["Hold and Hold: King of the Hill", "The middle hex and the six around it. Each turn every unit there scores 3 points if it walks 4 or less, 2 if it is faster; infantry scores nothing. Ten turns."],
      ["Hold and Recon: Running Retreat", "Recon crosses the long way while half of Hold's units wait hidden until turn 4. Once Recon has scanned two thirds of them it may leave, and wins if more than half its BV gets out."],
      ["Hold and Destroy: Bombing Run", "Destroy carries a bomb on every unit that can hold one, to plant along Hold's edge; three quarters must arrive. Hold may scan a dropped bomb, or try a piloting roll to disarm it, which sets it off on a failure. Seven turns."],
      ["Hold and Salvage: One Man's Trash", "Six scrap piles, one with a data core. The first three scanned are always empty; then the real one is rolled for and can be carried. Salvage must hold it at the end of turn 8."],
      ["Recon and Recon: Scout Clash", "Six data points, start hexes written in secret at least 4 hexes from any. Scan them and leave by any edge: each different point scanned by units that got away scores one. Six turns."],
      ["Recon and Destroy: High Risk Extraction", "Destroy hides six agents. Recon finds them like hidden units, with a 3-hex probe on every unit, and wins by carrying three off. Destroy wins by killing four: a unit that starts its turn in an agent's hex and stays put kills them."],
      ["Recon and Salvage: Scan and Recover", "Both start from one edge. Six objectives: Recon wins by scanning five, Salvage by carrying off four, and nobody may pick one up before turn 4. After nine turns four and three will do."],
      ["Destroy and Destroy: Hot Potato", "One bomb in the middle. A 'Mech hands it on with any physical attack but a kick, and the first pass arms it. Each turn it is not passed it goes off on 4 or more on 1D6, and at the end of turn 7 in any case. Whoever holds it loses."],
      ["Destroy and Salvage: Under No Circumstances", "Five objectives midway. Destroy wrecks one by standing on it for a whole move, Salvage carries them off any edge and may come back. Three of the five win it. Eight turns."],
      ["Salvage and Salvage: Get the Goods", "One objective in the middle, and one more wherever a unit or part of a 'Mech is destroyed; torn-off limbs lie there as clubs. Carry them off any edge: one point each, two for a limb. Eight turns."],
    ],
  },
  {
    id: "mercenarys-pride", site: "jeremylt", maker: "Jeremy L Thompson", name: "Mercenary's Pride", line: "Pride and Prejudice with BattleMechs: a campaign of 15 months.", url: "https://mercenarys-pride.jeremylt.org/",
    ours: "The maker shares this under the Creative Commons licence BY-NC-SA 4.0, and so is this summary. The maker's pages have the letters and news between the battles, all the pilots, and the points for each scenario.",
    parts: [
      ["The sides", "Bennet's Badgers, a poor family of mercenaries, and Expeditionary Star Alpha of Clan Snow Raven, sent to judge them. October 3151 to December 3152, for Classic BattleTech or Alpha Strike. Pirates come from the Master Unit List and match the defenders' BV unless noted."],
      ["The cast", "Jane Bennet, Black Knight BL-12-KNT, 4/4 (gunnery first). Elizabeth Bennet, Atlas C 2, 3/5. Lydia Bennet, Griffin IIC, 4/5. Fitzwilliam Darcy, War Crow B, 3/5. Charles Bingley, Carrion Crow C, 4/4. George Wickham, Phoenix Hawk C, 3/6. Each side has more."],
      ["Lore points", "Every battle scores how near it came to the story, not who won it. A named character's death always costs points."],
      ["The worlds", "Jordan Wais: thin air, 1.14 g. Coraines: 1.31 g. Halla: thin air, 0.9 g. Alpheratz: standard."],
      ["1. Meryton Raid", "The Badgers and the Ravens, equal in number, stop pirates on the way to the capital. Darcy duels by zellbrigen and takes the enemy with the highest BV; only Elizabeth shooting at it makes him break off. Points if Jane and Bingley share a target."],
      ["2. Netherfield Trials", "Duels down the two rosters by BV. Jane and Bingley may meet three times. Elizabeth and Darcy go last, and only if the Badgers have won half."],
      ["3. Joint Patrol", "Pirate vehicles and one heavy 'Mech, up to two to one, ambush Elizabeth and Wickham's militia. Wickham hides behind the others when he is hurt."],
      ["4. Product Testing", "A mock battle to sell Merlins: Jane against Captain Gardner, a Night Hawk and pairs of Merlins."],
      ["5. Training Duel", "Elizabeth and Wickham with lasers only, to three critical hits. Wickham may cheat and use everything."],
      ["6. Bank Heist", "Elizabeth and Charlotte Lucas stop three gold trucks in a city. A unit that ends its turn in a truck's hex without having fired disables it."],
      ["7. Honor Duel", "Elizabeth refuses Darcy's offer and fights him, to three critical hits."],
      ["8. Training Exercise", "Wickham and Lydia are judged on variety: hits at each range, in each arc, and with each kind of physical attack."],
      ["9. Pirate Raid", "Twice the militia's BV in pirates, whom Wickham has called in. They want Lydia's 'Mech crippled, not killed."],
      ["10. Live Fire", "Elizabeth and Darcy hold a city against a Raven star. After turn 2 Darcy has a message and leaves."],
      ["11. Bondsmen", "Darcy alone against Wickham and Lydia. Disabling Lydia's 'Mech makes her a bondsman and saves her."],
      ["12. Trial of Refusal", "The Badgers against the Ravens for their good name. Darcy gives in if he is the last and is damaged inside."],
      ["13. Combat Patrol", "Jane, Bingley and the militia against a raid, without Elizabeth, Lydia or Darcy."],
      ["14. R-Team", "Elizabeth, Darcy, Lydia, ten Elementals and a recovery vehicle bring down the pirates' heavy 'Mech and take it home."],
      ["15. Sendoff", "Everyone, for the last raid, scored like the first."],
    ],
  },
  {
    id: "epic-sevon", site: "jeremylt", maker: "Jeremy L Thompson", name: "Alpha Strike Epic: Sevon", line: "The Reunification War with a battalion a side, for a day and a full table.", url: "https://battletech.jeremylt.org/alpha-strike-epic",
    parts: [
      ["Forces", "The SLDF 16th Royal Brigade against the Pitcairn Legion, 1,400 PV of 'Mechs and 300 PV of the rest each, nothing later than 2581. One command lance, a striker, a battle and a heavy company in lances of one chassis, armor and infantry. The Legion adds a lance of IndustrialMechs."],
      ["Table", "12 feet by 4, in five strips: SLDF desert with three landed DropShips, hills, woods with a road, then the Legion's town and city with three key buildings."],
      ["Key places", "Each side has a command center (CF 60, +1 to initiative), fire control (CF 40, one Long Tom a turn), forward control (CF 40, one strafing run a turn) and a repair station (CF 50, mends armor of units within 4 inches that did not attack). Losing a control center cuts its support to Sniper, or to a plain air strike."],
      ["Taking them", "The side with more total size within 2 inches controls a place."],
      ["Hidden lances", "Three tokens for every two hidden lances, one of them a ghost. They move 4 inches a turn and are revealed when an enemy is within 24 inches."],
      ["Turns", "By formation, in three activations; roll each attack die separately."],
      ["Winning", "10 points for each enemy place captured, 5 for each destroyed. The maker's sheets also have a personal scorecard."],
    ],
  },
  {
    id: "epic-antallos", site: "jeremylt", maker: "Jeremy L Thompson", name: "Alpha Strike Epic: Antallos", line: "Clan Snow Raven clears out a pirate port during the Jihad.", url: "https://battletech.jeremylt.org/alpha-strike-epic",
    parts: [
      ["Forces", "Snow Ravens against pirates, Dark Caste and Word of Blake, about 75 'Mechs a side."],
      ["Table", "12 feet by 4: Raven desert and hills on one side, heavy city on the other, low buildings between, with three DropShip pads that the pirate leaders try to reach."],
      ["Key places", "The Ravens have a forward control post (CF 40, one strafing run a turn), the pirates a fire control center (CF 40, one Long Tom a turn). Attacks on them hit easily, by a further -2 at long to -4 at short range, but do 1 damage less."],
      ["Pirates in hiding", "Vehicles and infantry may start inside buildings, unseen until they choose or a Raven unit walks in."],
      ["Reserves", "Up to a fifth of each side's 'Mechs, in whole formations, at the end of movement in turn 2 within 6 inches of a friend, on 5 or more on 2D6. A Raven that fails the drop scatters and takes 1 damage; a pirate that fails moves at half speed."],
      ["Winning", "10 points for a place captured, 5 for one destroyed, 10 for each pirate command that escapes or is destroyed, in proportion, and up to 25 for the share of enemy PV destroyed, less the more you lose."],
    ],
  },
  {
    id: "atlas-extravaganza", site: "jeremylt", maker: "Jeremy L Thompson", name: "Atlas Extravaganza", line: "Everybody drives an Atlas. Shoot one, or get shot, and pick a better one.", url: "https://battletech.jeremylt.org/",
    parts: [
      ["Forces", "One Atlas each, from tier 1 (AS7-A, C, D, K or S), starting against the arena wall. When you destroy a unit or lose yours, take a new Atlas from a higher tier: Helm-tech refits, then Clan models, then the AS7-D2 and D3. The better the 'Mech, the worse its pilot."],
      ["Hitting", "All target numbers are 2 lower. The crowd works weapons in the arena and may shoot at anyone."],
      ["Bounties", "For a physical attack, knocking a pilot out, a hit at all three ranges in one turn, a head hit, killing a higher tier, taking 100 damage in a phase and living, or having your ammunition explode."],
      ["What a bounty buys", "One trick each time, with none used twice until all are used: a Long Tom shell or a fire bomb within 10 hexes, -2 to hit with one kind of weapon, a turn of invisible movement, double speed, triple physical damage, a stumble for one unit or for everybody, or a critical hit on anything but a head."],
    ],
  },
  {
    id: "raid-italia", site: "cbt_italia", maker: "Democritus and Lorenz, CBT Italia", name: "Raid!", line: "Wreck a supply base before its relief arrives.", url: "http://cbt-italia.50webs.com/Raid.pdf", language: "Italian",
    parts: [
      ["Forces", "Defender: a heavy lance and six platoons of foot infantry, three with rifles and three with SRMs, all veteran. Attacker: a medium and an assault lance, regular. Roll the 'Mechs on the tables of an era you agree on. Best between equals, Inner Sphere or Clan."],
      ["Board", "Six maps, two wide and three deep. The defender picks and places four; the attacker adds two at either end and starts within 1 hex of the far short edge."],
      ["The base", "In the middle of the four, in rows a hex apart: three depots of 2 hexes; a command center of 2 and a hangar of 4; then six barracks of 1 in two rows. All are medium buildings: CF 15 for depots and barracks, 30 for the command center, 40 for the hangar, in each hex. The lance starts within 2 hexes of it."],
      ["Barracks", "One platoon sleeps in each. Roll 1D4+3 for each in secret: the turn it wakes up. If its barracks falls first, it is lost."],
      ["Turns", "The attacker has the initiative in turn 1. From the end of turn 7 roll 1D6: on 5 or more the relief is there and the battle ends. Add 1 for each turn after the 10th."],
      ["Attacker's points", "+1 for each depot or barracks, +2 for each hex of hangar or command center and for each 'Mech, +4 more for the whole command center, +7 more for the whole hangar."],
      ["Points lost", "-2 for each depot, hangar or command center untouched, -8 if the command center still stands in part, -12 for the hangar, -10 if four attackers are lost or cannot walk away. Above 0 the attacker wins, below it the defender."],
    ],
  },
  {
    id: "minimod-outreach", site: "cbt_italia", maker: "Lorenz, CBT Italia", name: "MiniMod: Outreach", line: "Four forces in Harlech, each with orders the others do not know.", url: "http://cbt-italia.50webs.com/Report.html", language: "Italian",
    ours: "The page is a report of an event for four players in April 2006. It does not print the points in full, so agree on them first. It goes best with a referee who hands out the orders.",
    parts: [
      ["Board", "The outskirts of Harlech on Outreach, mostly city. The game lasts 9 turns."],
      ["Orders", "Each player knows only their own. Let each read one of the next four parts and no more."],
      ["Wolf's Dragoons", "Enter in turn 1 from one long edge. Destroy every other 'Mech and trust nobody. Killing Waco helps but is not enough. Archer with Clan technology (Wolf, 1/2), Orion ON2-M (2/3), Imp IMP-3E, Shogun, Thunderbolt TDR-10SE, Wolfhound WLF-3S and Jackal JA-KL-55 (all 3/4)."],
      ["Waco Rangers", "Enter from the opposite long edge. Killing Wolf is worth most, other Dragoons come next, and anyone else almost nothing. BattleMaster BLR-3M (Waco, 2/3), Striker STR-2C, Warhammer WHM-7M and Marauder MAD-5D (all 3/4)."],
      ["51st Dark Panzer Jaegers", "Enter from the same edge as the Rangers. First kill an executive of Blackwell Industries and destroy a building, then any 'Mech that is not yours or Waco's. Cerberus, Tempest TMP-3M and Initiate INI-02 (all 3/4), Grim Reaper (4/5)."],
      ["Skull Crushers", "Enter from a short edge. Bring an APC with the executive to the far short edge, and save your 'Mechs the same way. Fire only if you are fired on. Victor VTR-10D (2/3), Catapult CPT-1C, Bushwacker BSW-1X and Phoenix Hawk PXH-3M (all 3/4)."],
    ],
  },
  {
    id: "new-dallas", site: "psbwar", maker: "Borsuczy warsztat", name: "Scrap Raiders: New Dallas", line: "Hold off the Word of Blake while technicians look for a bunker.", url: "http://psbwar.blogspot.com/2015/01/xxiv-pg-scrap-raiders-new-dallas-cz1.html", language: "Polish",
    ours: "The page is a report of the battle as played, with photos. We took the set-up from it; pick other units as you like.",
    parts: [
      ["Forces", "Defender, eight 'Mechs, four of them hidden: Highlander, Ostroc, Enforcer, Lineholder, Bushwacker, Catapult K2K, Victor and Warhammer. Attacker: a Buccaneer, Lightray, Initiate and Grim Reaper, a Galleon, a Lightning, a Condor, a Maxim with two Phalanx squads and a Pinto with Longinus armor."],
      ["Board", "Ruins, coast and wet ground at 0.86 g, so movement goes up and running or jumping too far can damage a 'Mech. The sides start at opposite edges."],
      ["Aims", "Find the bunker: after turn 10, on 10 or more on 2D6. Destroy at least 60% of the attackers."],
      ["Harder ground (optional)", "Roads count as gravel (+1 MP), rough as ultra-rough (+2 MP, closed to vehicles) and rubble as ultra-rubble (+2 MP, piloting at +1)."],
      ["Pay", "In the campaign's points: 400 to take the job; 300 for the bunker, 400 for the attackers, 300 for the harder ground."],
    ],
  },
  {
    id: "terima-kashik", site: "psbwar", maker: "Borsuczy warsztat", name: "Terima Kashik: the Airfield", line: "Wreck two wings of fighters on the ground before they can take off.", url: "http://psbwar.blogspot.com/2014/07/battletech-kampania-terima-kashik-cz2.html", language: "Polish",
    ours: "The page does not say when the reserves come, so agree on that first. In the game reported there, six of the twelve fighters burned.",
    parts: [
      ["Forces", "Attacker: Rifleman RFL-3N, Wolverine WVR-6R, Locust LCT-1V and Phoenix Hawk PXH-1. Defender: Thunderbolt TDR-5S and Crusader CRD-3R, with a Griffin GRF-1N and a Shadow Hawk SHD-2H in reserve."],
      ["Board", "Wooded hills where the attackers land, water, and an airfield with a runway and two wings of six fighters."],
      ["The fighters", "Each has 10 points of armor and 10 of structure. Once the attack begins, roll 2D6 for each every turn: it is ready on 12 or more in the first turn, 11 in the next, and so on. One ready fighter of each wing may take off a turn, if the runway is clear. A 'Mech standing on it blocks it."],
      ["Winning", "Destroy as many fighters as you can."],
    ],
  },
  {
    id: "last-trashcan", site: "puntonadir", maker: "Mostrok, of the Punto Nadir forum", name: "The Last Trashcan", line: "For one player: a lone UrbanMech against ten vehicles, for 20 turns.", url: "https://puntonadir.foroactivo.com/t2983-misiones-en-solitario", language: "Spanish",
    ours: "It uses the record cards and the heat, critical and morale rules of BattleTech Override by DFA Wargaming, which we do not have; the makers of both are on the page.",
    parts: [
      ["Forces", "You: one UrbanMech, gunnery 3, piloting 4. Against you: five light vehicles, three medium tanks and two heavy ones, gunnery 5, piloting 4."],
      ["Board", "A dense city map of 12 by 7 spaces, each worth 2 for range. Pick your corner; they come from the opposite one."],
      ["They move first", "Light, then medium, then heavy, by the shortest way to you: at a sprint until they see you, then at normal speed. If two ways are equal, roll."],
      ["New arrivals", "After they have moved, roll 1D6 twice. 1: nobody. 2 to 4: a light vehicle. 5: a medium tank. 6: a heavy one. If that kind has run out, a lighter one comes."],
      ["Fire", "After you move they shoot first, LRMs indirectly if they like, then you do. Ranges: short to 3, medium to 12, long to 21, extreme to 30."],
      ["Winning", "Still be there after turn 20."],
    ],
  },
  {
    id: "dragons-canyon", site: "puntonadir", maker: "Mostrok, of the Punto Nadir forum", name: "Steiner Scouts in the Dragon's Canyon", line: "A scout lance of four Atlases drops the bridges of a Kurita canyon.", url: "https://puntonadir.foroactivo.com/t3011-scouts-en-el-canon-del-dragon", language: "Spanish",
    ours: "A small game of its own, made over from Bommerz Over Da Sulphur River by Andy Chambers. The page has the printable map and tokens.",
    parts: [
      ["You need", "A canyon map with three bridges, four Atlases and eight face-down tokens on the Combine's spaces: two Behemoth tanks, two Hatamoto-Chi and four Striker light tanks."],
      ["Steiner's turn", "Roll 2D6 for each Atlas and choose one die as its speed. Move them in order of speed. An Atlas that comes next to a token stops, turns it over and fights; if it wins it may go on."],
      ["Combine's turn", "Each Hatamoto-Chi in play rolls 2D6, moves by the higher die toward the nearest Atlas and fights it."],
      ["'Mech against 'Mech", "Each rolls 1D6. The loser is pushed back a space, and takes a hit if beaten by 3 or more."],
      ["Alpha strike", "After its fights, an Atlas that was not pushed back rolls 2D6 at a tank or bridge: each die that equals or beats its speed is a hit. So slow is accurate."],
      ["What shoots back", "A Striker and a bridge's guns roll dice the same way. A Behemoth destroys the Atlas outright unless it rolls its speed or more on 2D6, then turns face down again."],
      ["Hits", "A 'Mech takes two, with -1 to its rolls after the first; a tank takes one, a bridge four."],
      ["Winning", "All bridges down is a major Steiner victory, one down and one damaged a minor one, none down a minor Combine victory. If all four Atlases are lost, a second lance comes, the tokens are filled up again, and each result is a step worse for Steiner."],
    ],
  },
  {
    id: "operation-red-array", site: "cavalier_cavalry", maker: "Cavalier Cavalry Productions", name: "Operation Red Array", line: "A campaign of 18 battles where each win or loss picks the next.", url: "https://battletech.cavaliercavalry.com/documents/redarrayfinal.pdf",
    ours: "The maker's file has the story, a picture of every map with the map sheets it uses, and the Marshal Zhukov. The maker leaves salvage and repairs to you.",
    parts: [
      ["The campaign", "Three allied commands land on Pacifica (Chara III) in January 3072 to take it back from the Word of Blake. There are 18 battles, and you never play them all: win or lose, each one says which comes next, up to a last victory or a last stand."],
      ["Forces", "By lance: a light one is 160 tons of 'Mechs, a medium one 240 and a heavy one 320; or 2,500, 3,750 and 5,000 BV. You are the Allies. Skills are gunnery first."],
      ["The Marshal Zhukov", "An 80-ton Charger with a 2/3 pilot who has Edge. It helps in battles 5, 10 and 15; its sheet is in the maker's file."],
      ["1. Drop Zone", "Light or medium lances. The defense brings as many, no more of them medium than yours beyond the first, and its first light lance is one skill better. It sets up first, each lance in its own part of the middle, within 3 hexes of its mates. Then drop your 'Mechs on any hexes: on a 1 on 1D6 one drifts, in a rolled direction, distance and facing. One that drifts off the map walks on at the start of turn 4. Win: go to 2. Lose: go to 3."],
      ["2. Battle at the Isthmus", "Light or medium lances, equal tonnage and skills. Each side starts within 3 hexes of its edge, you in the south. Win: go to 4. Lose: go to 5."],
      ["3. Hold the Isthmus", "Any lances, equal weight and skills. You start within 3 hexes of the west edge, the defense in the first 7 hexes of the east. Win: go to 5. Lose: go to 6."],
      ["4. Securing the Township", "Any lances. The defense has your weight and 80 tons more for every three lances. It holds the south-east quarter of a town; you start within 4 hexes of the north edge of the map beside it. Win: go to 7. Lose: go to 5."],
      ["5. Seaborne Invasion", "Light or medium lances, and the Marshal Zhukov. The defense matches your weight in lances of any size and sets up first, inland. You start in the shallows, in water of depth 1. Win: go to 7. Lose: go to 8."],
      ["6. Crossing the Straits", "Heavy lances only. The defense has medium ones, every third a heavy. You start beside the water of a seaport, off the buildings; the defense in the north half of the city. Win: go to 5. Lose: go to 8."],
      ["7. Meeting Engagement in the Forest", "Any lances, in heavy woods. Equal weight and skills, but the fourth enemy unit is one skill better. Each side starts within 3 hexes of its edge, you in the west. Win: go to 9. Lose: go to 10."],
      ["8. Gunfight at the Inventor's Hut", "Any lances; the defense has equal weight and no heavy lance. You start within 3 hexes of the south edge, the defense within 5 of the north half of the east. All the pavement of the ruins is one hardened building, 3 levels high, CF 450. Win: go to 10. Lose: go to 11."],
      ["9. Strike at Enemy HQ", "Light or medium lances. The defense has your weight and 80 tons more for every three lances, or one more 'Mech of 50 to 70 tons if you bring fewer than three. It sets up first, anywhere in the suburbs; you start within 3 hexes of the north edge. Win: go to 12. Lose: go to 10."],
      ["10. Held Up on the Coast Road", "Any lances, and the Marshal Zhukov if you like, which the defense does not count when it matches your weight. Put your lances one by one in the quarters of the coast; the defense starts within 5 hexes of the south edge. Win: go to 12. Lose: go to 13."],
      ["11. Strike South!", "Any lances, short of ammunition: roll 1D6 for each 'Mech, three quarters on 1 to 4, half on 5 or 6. The defense has no heavy lance until you field a second one, and then builds 80 tons lighter. It has -2 to initiative on turns 1 to 4 and -1 on turns 5 to 8. You start within 5 hexes of the north edge, the defense within 3 of the south. Win: go to 10. Lose: go to 13."],
      ["12. End Run", "Any lances, equal weight. The first unit of each enemy lance is one skill better. You start within 5 hexes of the west edge, the defense on the east halves of the open ground. Win: go to 14. Lose: go to 15."],
      ["13. Plains of Woe", "Any lances against the same again. Roll 1D6 for each of your units: full ammunition on 1, three quarters on 2 to 4, half on 5, a quarter on 6. You set up first, in the middle; the enemy within 3 hexes of any edge. Win: go to 15. Lose: go to 16."],
      ["14. Destroy the Linchpin Force", "Any lances, equal weight and skills, but the first pilot of each enemy lance is 1/1, or as good as yours if that is better. You start within 3 hexes of the south edge, the enemy within 1 of the north. Win: go to 17. Lose: go to 15."],
      ["15. Betrayal!", "Any lances, and the Marshal Zhukov. Equal weight and skills, but the enemy commander is 0/1. You start within one walk of the south edge, the enemy within 3 hexes of the north. At the end of each turn roll 2D6: if it is exactly the number of the turn plus 1, up to 8, an enemy 'Mech of your choice, not the commander's, turns out to be your agent and changes sides. Win: go to 17. Lose: go to 18."],
      ["16. Isle of Hope", "Heavy lances against medium ones that are one skill better. You start within 4 hexes of the south edge; the enemy is ahead of you, facing north. Win: go to 15. Lose: go to 18."],
      ["17. Extreme Sanction", "The victory. Any lances; the enemy has 80 tons less for each and is one skill worse, or two if you bring only light ones. You start in the south of the city, the enemy on the pavement of the DropPort."],
      ["18. Last Stand at the SLDF Facility", "The defeat. You hold the floor of a canyon; the enemy has your weight and 80 tons more, is two skills better, and comes from every edge. Each 'Mech it loses is replaced twice, by one within 5 tons and one skill worse. Take as many with you as you can."],
    ],
  },
  ...OUTWORLDS_WASTES_SCENARIOS,
  ...GAUSS_BEAR_SCENARIOS,
  ...TALES_PERIPHERY_SCENARIOS,
  ...CAMPANHA_HISTORIAS_SCENARIOS,
  ...SINGAPORE_BLOG_SCENARIOS,
  ...MECHWORLD_SCENARIOS,
  ...COMSTAR_SCENARIOS,
];
