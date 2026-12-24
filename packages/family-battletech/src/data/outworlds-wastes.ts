// BattleTech: Outworlds Wastes, a league and event campaign edited by Jeremy L Thompson and still online. The maker's work is CC BY-NC-SA 4.0. The wording here
// is ours, enough to run it from, with a link to every page. The packs' surprises for the players are in the game master's files, and we do not tell them.
import type { HexapodRule } from "./hexapod";
import type { SiteRules } from "./site-rules";
import type { SiteScenario } from "./site-scenarios";

export const OUTWORLDS_WASTES_ID = "outworlds_wastes";
const MAKER = "BattleTech: Outworlds Wastes";
const SITE = "https://outworlds-wastes.jeremylt.org/";
const FILES = "https://raw.githubusercontent.com/Eudicods/outworlds-wastes/rules-pdf/";
const LICENCE = "The maker shares it under the Creative Commons licence CC BY-NC-SA 4.0.";

const rule = (title: string, text: string, ours?: string): HexapodRule => ({ letter: "", title, text, ...(ours === undefined ? {} : { ours }) });

export const OUTWORLDS_WASTES_RULES: SiteRules = {
  id: OUTWORLDS_WASTES_ID,
  maker: MAKER,
  name: "The Outworlds Wastes league",
  line: "A story league where you pay for repairs, pilots and new units in C-bills.",
  credit: `This is the outline of BattleTech: Outworlds Wastes, edited by Jeremy L Thompson with players of the Colorado BattleTech Discord. ${LICENCE} The site is still online, so the wording here is ours and the pages are linked below. You keep the books yourself: the app does not.`,
  pages: [
    ["Force construction", `${SITE}force-construction`],
    ["Force management", `${SITE}force-management`],
    ["Scenarios", `${SITE}scenarios`],
    ["Event play", `${SITE}event-play`],
    ["All downloads, with 20 sample forces", `${SITE}downloads`],
  ],
  rules: [
    rule("Your force", "Up to 10,000 BV, with skills counted, and no more than 7,000 of it in 'Mechs. Take units of your faction in the league's era. One may be unique or experimental. No skill better than 3/4 to start with, and gunnery and piloting at most 3 apart. You also have 3 million C-bills, to spend after your first battle."),
    rule("Your DropShip", "A changed Union with 15 bays, and everything must fit: at most 12 bays for 'Mechs, 5 for vehicles (two in each), 2 for fighters, 2 for ProtoMechs (five in each) and 2 for infantry (15 tons in each). A unit over 100 tons takes double the space."),
    rule("A battle", "About 6,000 BV a side for two players, 10,000 for four. In Alpha Strike 150 or 250 points. Five to seven turns."),
    rule("Pay", "The main goal is worth 7 million C-bills, shared by how much of it each side did. The second goal is worth 3 million, and both sides can earn it. A force that earned neither gets 2,000 C-bills for every 10 BV of the battle, and at least 600,000."),
    rule("Pay by era", "If you like, multiply the pay: 1.5 in the Star League and the Jihad, 1.25 in the early Succession Wars, the Dark Age and the ilClan era, 0.75 in the Renaissance, 0.5 in the LosTech years, 1 in all others."),
    rule("Repair", "A quarter of the unit's price if it has damage to its structure or a critical hit. Armor and motive damage are free. If its crew died, a 5/6 crew is included."),
    rule("Replace", "Half the price for a unit that was destroyed, with a 5/6 crew if the old one died. A unit you abandoned counts as destroyed if you do not hold the field at the end."),
    rule("Recruit", "Half the price of each soldier lost, in infantry or battle armor that was not wiped out."),
    rule("Buy, sell and salvage", "A new unit costs its price and comes with a 4/5 crew. You sell one for half, or a quarter if it is destroyed. An enemy unit destroyed in the battle can join you for half its price, or bring you a quarter of it."),
    rule("Train", "5 million C-bills times the difference in the BV skill multiplier. So 4/5 to 3/4 costs 1.6 million. A new unit, or one that missed the last battle, stops at 3/4, and nobody gets past 1/2."),
    rule("Refit", "The difference in price, whichever of the two is cheaper, and at least 250,000 C-bills or a tenth of the unit's price, whichever is less. An Omni may take a cheaper layout for one battle for nothing."),
    rule("Refit to another faction's variant (optional)", "Twice the difference in price, and at least 500,000 C-bills or a fifth of the unit's price, whichever is less."),
    rule("Your own changes (optional)", "Change a unit you own for twice the difference in price, by levels the league allows. Level 1: take gear out, change ammunition, add CASE or armor. Level 2: move things, add heat sinks, change to standard or Ferro-Fibrous armor. Level 3: add equipment, or change the gyro or heat sinks. Level 4: special armor. Level 5: add weapons. Each level past the first makes repairs and replacement 5% dearer, and only one unit of a force may be at level 3 or higher."),
    rule("Contracts (optional)", "Type A pays all the goals and salvage and no repairs. B pays all the goals, 65% of the salvage and 30% of the repairs. C pays 75%, 100% and 30%. D pays 75%, 65% and 50%."),
    rule("Pilot abilities (optional)", "After a battle roll 2D6 for each unit that came through it, with -2 if it already has an ability. On 10 or more it learns one. The maker's page has the tables."),
    rule("Changing your DropShip (optional)", "Five points to spend on ten things: upkeep of 'Mechs, ground vehicles, VTOLs, fighters or ProtoMechs, the machine shop, the medical bay, infantry quarters, simulators and the limits on bays. Level 1 costs 1 point, level 2 another 2 and level 3 another 3. For most of them, each level makes its work 10% cheaper. Going below level 0 gives points back and makes that work dearer."),
    rule("A last stand (optional)", "For a force under 10,000 BV and 3 million C-bills. For every 5% of it past 70% that you bring to a battle, you earn 5% more."),
    rule("Front loaded initiative (optional)", "When one side has more units left to move or fire, it names two at a time, or three when it has at least twice as many."),
    rule("Fire for effect (optional)", "Say what each unit fires at and roll it at once, in the order of initiative. A unit destroyed in this phase still fires."),
    rule("Small events", "Start with 3,000 BV and grow to 5,000 at most, in a Leopard with room for four units: at least one 'Mech, one battle armor squad, and something that can carry it. Every battle pays 500,000 C-bills, each main goal up to 2 million and each second goal up to 500,000. Training costs a tenth of the league's price."),
    rule("A card for initiative (optional, for events)", "Deal each player one card. A player's whole force acts together: from the lowest card to the highest to move, and from the highest to the lowest to attack."),
    rule("With the Chaos Campaign", "1,000 Support Points are worth 3.5 million C-bills, and a league force is of Scale 2. The maker also has a version that keeps to Support Points throughout, linked from the downloads page."),
  ],
};

const scenario = (id: string, name: string, line: string, url: string, parts: SiteScenario["parts"], ours?: string): SiteScenario => ({
  id: `outworlds-${id}`, site: OUTWORLDS_WASTES_ID, maker: MAKER, name, line, url, parts, ours: `${ours === undefined ? "" : `${ours} `}${LICENCE}`,
});
const LEAGUE = "6,000 BV a side for two players, 10,000 for four, from a league force of 10,000. The main goal pays 7 million C-bills in all and the second 3 million, to each player who earns it.";

export const OUTWORLDS_WASTES_SCENARIOS: readonly SiteScenario[] = [
  scenario("casual", "Eight casual battles", "Quick goals for two forces of the same size.", `${SITE}scenarios`, [
    ["Forces", `${LEAGUE} Five to seven turns. Without C-bills, just compare what each side would earn.`],
    ["Reconnaissance", "15 buildings, 7 with a secret the defender rolls for. To search one, end the turn in its hex with no enemy there and roll 7 or more on 2D6, or 5 or more for infantry. An active probe does it from its own range on 6 or more. 1 million for each secret found, or left hidden."],
    ["Supply raid", "3 to 7 depots near the middle, with 1 to 3 loads each. A unit with hands or cargo space takes a load at the end of its turn; cargo needs friendly infantry to load it. A 'Mech that carries one cannot fire its arms, and drops it when it falls. Bring them to your own edge."],
    ["Zone control", "3, 5 or 7 points. You hold one if only your units are in it or next to it. Each turn the side that holds more earns 1 million, or half that each if it is even."],
    ["Base defense", "Seven medium buildings of CF 60, 1 to 3 levels high, on the defender's side. 1 million for each one destroyed, or still standing."],
    ["King of the hill", "One building of CF 60 in the middle. 1 million for each turn that ends with only your infantry in it."],
    ["Assassination", "The defender takes a medium or heavy 'Mech across the board, with a 5/4 pilot, and counts half its BV. 7 million to the attacker if it is destroyed, or to the defender if it gets no crippling damage. Between the two, half each."],
    ["Extraction", "One to three hidden infantry teams, each within 4 rows of the defender's edge and more than 4 hexes from the other edges. A unit with a ton of cargo space picks one up at the end of a turn in its hex and takes it home."],
    ["Recovery", "4 to 6 dead 'Mechs along the diagonal. Drag one home with a unit of the same weight class or heavier: half walking speed, no jumping, and one arm that cannot fire."],
    ["Second goals", "Roll or agree on one: cripple a 'Mech, a ProtoMech or a vehicle; give a VTOL or fighter a critical hit; kill half an infantry unit; swarm something; land a death from above; damage the inside of the enemy's dearest unit; capture a crew; or fetch a hidden unit from the far edge."],
  ]),
  scenario("renorsal", "Renorsal: Castle Brian", "Five linked battles for what a Royal regiment left behind.", `${FILES}renorsal.pdf`, [
    ["Forces", `${LEAGUE} Succession Wars or later.`],
    ["1. The scavenger", "Flat desert, one map sheet for each player. The attacker brings the scavengers' leader home from one hex; the defender steals them for its own edge. Second goal: cripple a 'Mech."],
    ["2. The base", "9,000 BV a side for four players. Flat desert and seven light buildings: two a third of the way from each edge and three in the middle. Infantry inside one copies its data in the Weapon Attack Phase on 5 or more on the dice, the higher roll if both sides try, and must live to the End Phase. 1 million for each building. At most two infantry units a side, or three for four players."],
    ["3. The fallen DropShip", "Wooded hills, with four lost 'Mechs on the diagonal: two Spector SPR-4F and two Exterminator EXT-4C, the heavier near the middle. For four players, two Ostscout OTT-7Jb and two Phoenix Hawk PXH-1b \"Special\" as well. Drag them home. Second goal: a matching pair. You may give up the pay to keep one at the salvage price, or a pair's pay to keep one of the two for nothing."],
    ["4. The caves", "Caves in pitch black, with no VTOLs and no jumping. At the end of a turn a unit at a crossing scans it on 6 or more on 2D6: -2 if it fired, -2 if it fought, +2 with a searchlight, +3 with an active probe. Each crossing counts once, and the unit must get home. Second goal: destroy a unit for its scans."],
    ["5. The ravine", "Four maps, two of them the ravine to the base. At the end of a turn roll 1D6 for each hex of ravine with a ground unit in it: on 4 or more a mine of 20 goes off. Four bunkers of CF 100 each shut off the mines of their quarter for whoever holds them. Every 1,000 BV of 'Mechs that leaves by the far edge rolls 2D6 on the maker's table of finds, with +5 for the first across, +4 for the second and so on. Second goal: hold a bunker."],
  ], "The table of finds, 2 to 17, and the drawing of the ravine are in the maker's file."),
  scenario("linden", "Linden: The Castle", "Six linked battles for a petty tyrant with a very long name.", `${FILES}linden.pdf`, [
    ["Forces", `${LEAGUE} Succession Wars or later.`],
    ["1. Escort the Generalissimo", "Four sheets of flat desert. His Crusader CRD-3R, with a 5/4 pilot, walks in front to a circle of seven hexes near the attacker's edge. 1 million to the attacker for each part of it, the head left out, that is damaged inside, and to the defender for each that is not. Second goal, for the defender: send his speech from the radio tower on the other side, on 8 or more on 2D6 in its hex, or 4 or more for infantry. If it does not, the attacker earns this one."],
    ["2. The junkyard", "Four sheets of city with three unknown 'Mechs on each. A unit next to one knows it on 2D6: 3 or more for infantry, 5 for ground units, 7 in the air; an active probe knows all in range. Drag one home, and share the pay by the BV of what each side brought him. Second goal: catch the yard's boss with infantry, who knows them all."],
    ["3. Hold the DropShip", "Three open sheets in a row, his fallen ship in the middle, and he joins you in an Orion ON1-M (4/4) that counts in your BV. The raiders come on at one end and want off at the other: the pay is shared by the BV that got through. Second goal: three of their spies start on the ship, move a hex a turn in secret, and are found only by infantry in the same hex. 1 million for each that gets away, or is caught."],
    ["4. Hunt the spies", "Four open sheets with seven light buildings of CF 10 on the defender's side, one of them secretly the spies' home. The defender may hide vehicles and infantry. Only infantry searches: 500,000 for each building, and 3.5 million for the right one; the defender earns the same for what is not found. Second goal: take a prisoner."],
    ["5. The traitor", "Four hilly sheets. The Orion against his lieutenant's Archer ARC-2R, both 4/4. Half of each side is local pirates' 'Mechs, set up first. 2 million for the enemy leader destroyed, 2 million for yours alive, and 3 million shared by the locals still standing. Second goal: hits from behind, 1 million each, up to three."],
    ["6. The Deep Spin yard", "An asteroid: no air, and 0.2 G. Seven hangar doors around the middle line. At the end of a turn alone in one, roll 2D6, with -1 for each fighter you have already: on 4 or more your crew flies out another, rolled on the maker's table. Each side starts from its own DropShip's landing place, and the ship helps with a PPC, a large laser and three medium lasers at gunnery 5. Second goal: hit the enemy's ship with infantry, 1 million each, up to three."],
  ], "The story, the list of junkyard 'Mechs and the table of fighters are in the maker's file."),
  scenario("interstellar-expeditions", "Interstellar Expeditions: Convoy", "Five battles on the road to Wynn's Roost, for one of three paymasters.", `${FILES}interstellar-expeditions.pdf`, [
    ["Forces", `${LEAGUE} The ilClan era. New units and refits come only from the general Periphery list.`],
    ["Reputation", "Say before each battle who you fight for: the Expeditions, or one of two unknown backers. Every million you earn from goals is a point with them. If you fight for one backer against the other, you lose half as many with that other one. Good standing brings new orders and units, in three letters the league's organizer hands out."],
    ["1. Capture the flag", "Four sheets, 3 to 7 flags on the middle line. Pick one up at the end of a turn with no enemy in the hex, with a hand or infantry; the arm that holds it cannot fire. A flag brought home comes back at once to where it was. One only picked up counts half. Second goal: damage the enemy's commander and lieutenant, 1.5 million each. Nothing is destroyed here, only sent for repair, and nobody fights for a paymaster yet."],
    ["2. Endo steel", "Four rocky sheets, three exits of a mine near the middle line. The side with more total Size next to an exit holds it, and infantry in its hex counts double. After each turn roll 1D6 for each: if it is no more than the turn plus 1, the holder sends off a load for 1 million, up to seven in all. If it is held from inside, roll again: no more than the turn, and the unit takes 1D6 damage. Second goal: infantry alone in two secret hexes on the enemy's side."],
    ["3. The convoy", "Three rocky sheets in a row. Both sides start at the same end, and seven Maultier hover carriers stand a sheet ahead. From turn 2 they drive for the far end at cruising speed. End a turn in the hex of one with no enemy there and it is yours, and may go faster. They cannot be shot at. 1 million for each you take off the far edge, half for one you only hold. Second goal: swarm the enemy's commander and lieutenant."],
    ["4. The factories", "Three sheets of desert, seven factories of CF 150 placed in turns near the middle line. Half your BV may start anywhere. The side with more Size next to one holds it: 1 million undamaged, two thirds damaged, a third for one you damaged and do not hold. A unit in the line of fire may take a hit meant for a building. Second goal: carry off two prototypes, and roll for what they are."],
    ["5. The lost test force", "Caves in pitch black, with five wrecks to scan, or eight for four players: just be in the hex at the end of a turn. 6 million shared by scans, and 1 million to the first with five. Second goal: send infantry down the shaft in the middle, 1.5 million for each unit, up to two."],
  ], "The maker's file gives several battles the number 1, so the numbers here are ours. It has facts about three more worlds but no battles for them yet. The Antallos file is an earlier edition with the first three battles."),
  scenario("events", "Twelve packs for a game master", "Short stories for a convention or club night, against a game master's force.", `${SITE}event-play`, [
    ["How they work", "Each player brings 3,000 BV of one faction, by the rules for small events, and can grow to 5,000. A pack has a file for the players, with maps, goals and bounties, and one for the game master, with the enemy and the surprises. We leave those out."],
    ["Bounties", "Every pack pays extra: 100,000 C-bills for a unit damaged, a critical hit, a physical or anti-'Mech attack, an indirect hit or a skid. 250,000 for a pilot knocked out, a vehicle stopped, infantry cut down to one, a unit that hits at all three ranges, a charge or a death from above. 500,000 for a fast VTOL shot down, a hit or a blow to a 'Mech's head, or a crew captured."],
    ["Combined Arms Trainer", "Pirates have more tanks and VTOLs than crews. Take some with infantry, by a swarm or leg attack that succeeds, and use them the next turn."],
    ["Four beginnings", "Fox Patrol, Death Kangaroos, Ghost Dogs and Gray Death: two battles each, to play how a mercenary unit started. Bring 2,000 BV of 'Mechs, at least two, and add 1,500 BV after the first battle. An ambush in a town and a duel; a runaway daughter and a massacre acted out again; an escape and a ruined factory; a prison break and a spaceport."],
    ["Box Canyon", "Two teams play capture the flag in a canyon with traps, in 0.68 G, cold and bad air. The winner takes the salvage."],
    ["Rescue Mission", "Find who sent a call for help and bring them out. Then get back to the DropShip with pirates after you, with artillery for whatever you can see."],
    ["Local Contract", "Stop the pirates' convoy of germanium and take its trucks whole, with infantry only. Then catch the pirates at their DropShip."],
    ["Raven Raid", "Three battles against Clan Snow Raven: a landing port to wreck, a repair base in a mine to secure, and a base to defend with 50 points of air strikes and artillery for each player."],
    ["Resupply", "Four battles: search an old ComStar base, bring the convoy through, hold the airfield until the airlift comes, and raid the pirates by night with up to 2,000 BV more."],
    ["The Legate", "Three battles on Carsphairn, by Ian T: ambush a militia convoy and its bridge, wreck a workshop in a mine, and take the spaceport and the Legate."],
    ["Boarding Action", "Guard the VTOLs that board a Star League airship in a mountain pass, then take the base it flies from with its docking tower whole."],
  ]),
  scenario("pride", "Four Pride Month battles", "Mercenaries against the Red Cell, and one contest with paint.", `${SITE}downloads`, [
    ["How they work", "For a group of players against a game master, by the Colorado BattleTech Wizard's Chest crew. The big maps are one sheet with a base and eight around it. The Red Cell are zealots left over from the Word of Blake, and their units cannot be salvaged."],
    ["Strike Back (2024)", "Each player drops 5,000 BV on the outer sheets, against 4,000. One that fails its piloting roll drifts 1D6 hexes and takes one level of falling damage. Two control points and two turrets of CF 100 for each player. Destroy the enemy, for a share of 5 million. Hoist a flag of your choice over a control point, with a 'Mech and no enemy next to it, for a random support action. Infantry can take a turret and fire it the next turn."],
    ["Be Gay - Do Crime (2024)", "5,000 BV or 150 points each, and a coolant truck full of paint. A sheet of city for every two players, with five buildings or more for each. The truck hits at gunnery 3, range 2/4/6. Paint as many buildings as you can: the pot is 5 million a player, shared by tags. If your truck dies, another comes on. You may not shoot your own truck, but you may bribe someone else to."],
    ["Let's Riot (2025)", "3,000 BV each against as much. One 'Mech of each player starts captured in the base, and wakes when a friend ends a turn next to it. Free them all and destroy the enemy, for a share of 3 million. A 'Mech that did not fire an arm with a hand may throw a brick from it in the Physical Attack Phase, at range 1/2/3: 500,000 for a hit, up to four."],
    ["Unchained (2026)", "3,000 BV each, against 1,500 of the Red Cell and 1,500 of Marian slavers. Destroy the Red Cell for a share of 3 million. Four groups of captives for each player wait in the base: load one into an infantry bay with no enemy near, and let it out at the edge of the map. 500,000 for each, up to four. If the unit that carries them is destroyed, they die."],
  ]),
];
