// Campanha Battletech Histórias, a Brazilian mercenary campaign by Rosemberg A. F. with Fernando C. M., still online and in Portuguese. The site keeps its text:
// the wording here is ours, enough to play from, with a link to each mission. We saw seventeen of its missions; the site has more.
import type { HexapodRule } from "./hexapod";
import type { SiteRules } from "./site-rules";
import type { SiteScenario } from "./site-scenarios";

export const CAMPANHA_HISTORIAS_ID = "campbthist";
const MAKER = "Campanha Battletech Histórias";
const SITE = "https://www.campbthist.club/";
const LANGUAGE = "Portuguese";

const rule = (title: string, text: string, ours?: string): HexapodRule => ({ letter: "", title, text, ...(ours === undefined ? {} : { ours }) });

export const CAMPANHA_HISTORIAS_RULES: SiteRules = {
  id: CAMPANHA_HISTORIAS_ID,
  maker: MAKER,
  name: "Campanha Battletech Histórias",
  line: "A mercenary campaign through the history of the Inner Sphere, one MechWarrior for each player.",
  language: LANGUAGE,
  credit: "This is the outline of a Brazilian campaign by Rosemberg A. F. and Fernando C. M., played in MegaMek or at a table. The site is still online, so the wording here is ours. Its page has the tables for ranks, experience and repair time. You keep the books yourself: the app does not.",
  pages: [
    ["Rules", `${SITE}regras`],
    ["Inner Sphere missions", `${SITE}capitulosmissoes`],
    ["Exodus missions", `${SITE}exodus`],
  ],
  rules: [
    rule("Your MechWarrior", "Gunnery 5, piloting 6 and 3 million C-bills, or a roll on the page's table instead. You have one MechWarrior and take one 'Mech to a mission. Your hangar holds up to ten. The players are one mercenary company, and the game master or MegaMek plays the enemy."),
    rule("Pay", "The enemy's BV times 1,500 C-bills. Take off the cost of repairs for the whole company. What is left counts in full for a victory, half for a draw and 30% for a defeat, and is shared out equally. If it is a debt, share that equally instead."),
    rule("Buying and selling", "A new 'Mech costs its full price. Your old one is worth 80% of it."),
    rule("The black market", "Put down 10% of the price and roll 2D6. On 8 or more you find the 'Mech and buy it for 60% of its price. If not, the deposit is lost. A higher rank makes it easier."),
    rule("A loan", "Until you have paid it back, 20% of what you still owe comes off your pay after each mission."),
    rule("Salvage", "If the story leaves time for it, sell each enemy 'Mech that was not wholly destroyed for its price less the damage, and share the money. Whoever wants to keep one pays the others their shares."),
    rule("Repair time", "Only when the next mission is less than about 8 days away. The page has the days by tonnage and damage. A second crew halves the time and adds half to the cost; a makeshift site doubles the time. A 'Mech with no center torso left cannot be repaired."),
    rule("Your own changes", "Once a chapter, after its last mission. Pay 20% of the 'Mech's price and the price of the new parts. Each weapon gives way to one of the same kind, ballistic, energy or missile, in the same place, and you may not add more. Your rank decides if you may also change equipment, structure or engine."),
    rule("Reputation", "Points for each House: up with the one that hired you, down with the one you fought, by the result. The company also gains 1 point for each victory and loses 1 for each defeat. Every point changes your pay by 0.1%."),
    rule("Rank", "Career points for the result, the state of your 'Mech, the goals and any legendary feats. A promotion also needs a minimum gunnery and piloting. Rank opens heavier 'Mechs, newer technology and more changes."),
    rule("Highlander (optional)", "Your MechWarrior always survives somehow, but takes no further part in that mission. You may turn this off at the start of a chapter, for a quarter more experience and pay. If your MechWarrior then dies, you keep the hangar and the money, debts included, and start again at 5/6."),
    rule("Crippling damage (optional)", "A 'Mech counts as destroyed for the mission when it has lost a leg, all its weapons or its gyro, or has two engine hits. It stays on the board, may not fire, and must head back to where it came in."),
    rule("Legendary feats: the company", "Win against twice your own strength: a quarter more pay, and +1 initiative in the next mission. Meet every goal against a stronger enemy and lose nobody: a quarter more pay, and the black market needs only 6 and asks half the price."),
    rule("Legendary feats: one MechWarrior", "Destroy alone a 'Mech two weight classes heavier: bring a light or medium vehicle to the next mission, outside the BV. Down five units in a mission: 1 experience. Win with a charge or a death from above: your repairs cost a quarter less. Destroy two 'Mechs or more in one turn: as many experience points as 'Mechs."),
    rule("Experience", "Spend it on gunnery, piloting or a special ability from MegaMek's list. The page has the costs, and how many abilities your skills allow."),
  ],
};

const page = (name: string, path: string): readonly [string, string] => [name, `${SITE}post/${path}`];
const campaign = (id: string, name: string, line: string, path: string, pages: NonNullable<SiteScenario["pages"]>, parts: SiteScenario["parts"], ours: string): SiteScenario => ({
  id: `historias-${id}`, site: CAMPANHA_HISTORIAS_ID, maker: MAKER, name, line, url: `${SITE}${path}`, language: LANGUAGE, pages, parts, ours,
});
const SIDES = "The enemy's BV is given as a share of yours. Its crews are 4/5, unless the mission says otherwise. The goals are worth points; the higher total wins. Nobody may leave the map unless the mission says so: a 'Mech that does is lost.";
const NOTE = "The lists of 'Mechs for each side and the maps for MegaMek are on the mission's own page.";

export const CAMPANHA_HISTORIAS_SCENARIOS: readonly SiteScenario[] = [
  campaign("first-contracts", "Contracts of the First Succession War", "Seven missions for a mercenary company, 2788 to 2793.", "capitulosmissoes", [
    page("Terra 1", "1-missao-terra"),
    page("Tyrfing 5", "5-missao-tyrfing"),
    page("Calloway VI 1", "1-missao-calloway-vi"),
    page("Cholame 1", "1-missao-cholame"),
    page("Styx 1", "1-missao-styx"),
    page("Styx 2", "2-missao-styx"),
    page("Anegasaki 1", "1-missao-anegasaki"),
  ], [
    ["All seven", SIDES],
    ["Terra, June 2788", "For ComStar, against a Davion company in Berlin: three lances, each with one 'Mech of every weight class, 100% of your BV, one of them marked as the leader. Major General Hayes fights beside you and does not count for BV. You start in the southwest corner, they in the northeast. 200 points for taking the other side down to half, and 200 for its leader. Every shot that misses costs you its damage times 1,000 C-bills."],
    ["Tyrfing, December 2788", "For the 7th Donegal Guards, in retreat through a mountain pass, 1.04 G. A Lyran force of half your BV fights beside you. Marik 'Mechs, 100% of your BV, come in behind you from the west on turn 2. The Black Sharks, another 100% and 3/4, hold the east. Everyone else starts in the west. 50 points for each unit that leaves by the east edge, and 50 to the enemy for each it stops. Nothing is repaired during this chapter."],
    ["Calloway VI, March 2789", "For the Helm Cuirassiers, 1.18 G. As many Red Lancers as you have 'Mechs, four at most and 3/4, enter by the east edge on turn 1 and run for the west. You follow from the east on turn 4, when the rest of the Lancers, 100% of your BV, land in the middle. 100 points for each runner destroyed, or for each that gets away."],
    ["Cholame, March 2790", "For the Federated Suns, 0.75 G. Twice as many Kurita 'Mechs as you have, 100% of your BV in all and 3/4, come from the east. You start in the west. 25 points for each one you stop; 50 to them for each of yours. Keep your damage for the next mission."],
    ["Styx, 2 January 2791", "For the Lyran Commonwealth, 0.83 G. Archon Jennifer Steiner, 3/4, comes with you and does not count for BV. Kurita has 125% of your BV, 3/4. You start in the north, they in the south. 300 points for destroying them all, or 300 to them for the Archon."],
    ["Styx, 4 January 2791", "The ambush. You are in the middle of the map, and four groups of 75% of your BV each, 3/4, come from all four sides. From turn 10 a DropShip can take you off at hex 2311: 25 points for each unit saved, 900 for destroying them all, and 25 to them for each of yours. If you own the DropShip, you must bring it, and a victory pays 3 million C-bills more."],
    ["Anegasaki, May 2793", "For the 21st Centauri Lancers, under a false flag, 0.84 G. The Marik militia in the middle has 100% of your BV, 3/4, and six LRM 20 turrets besides, in hexes 1328, 1529, 2219, 2419, 3024 and 4025. You come from any side. 300 points for destroying all the 'Mechs, and 50 for each of seven buildings gone before turn 16: 2223, 2224, 2226, 2227, 2228, 2329 and 2731. The militia gets 300 for three quarters of your force and 50 for each building left."],
  ], NOTE),
  campaign("davion-returns", "The Suns strike back", "Seven missions against the Draconis Combine, 2797 to 2806.", "capitulosmissoes", [
    page("Goderich 1", "1-missao-goderich"),
    page("New Avalon 1", "1-missao-nova-avalon"),
    page("Arcadia 4", "arcadia-4-missao"),
    page("Tancredi IV 7", "tancredi-iv-7-missao"),
    page("Avawatz 4", "avawatz-4-missao"),
    page("Northfield 8", "northfield-8-missao"),
    page("Corydon 19", "corydon-19-missao"),
  ], [
    ["All seven", `${SIDES} To scan a building, stand next to it for a whole turn without moving or attacking.`],
    ["Goderich, October 2797", "A raid on the 6th Sword of Light's base. A garrison of 100% of your BV is inside. You all come in by the west edge, or all by the east. On turn 15 another 100% comes from the north, and friends of the same strength from the side you did not take. 300 points for the generator, CF 40, in hex 2906. 300 more for the whole garrison before turn 15. They get 300 if the generator stands, and 300 for half of your force. After turn 15 you may leave by any edge."],
    ["New Avalon, December 2797", "John Davion has been killed, and the assassin is getting away in an Assassin ASN-21, 3/4, with guards of 75% of your BV. The assassin starts in the northwest and must leave by the east edge; the guards start in the north, and you in the southwest. 300 points for stopping the assassin, or 300 to them. 25 for each guard before turn 20, and 25 to them for each of yours. Twenty turns."],
    ["Arcadia, July 2798", "Kurita is running south, with 100% of your BV but only half of the armor left. You wait in the middle of the map, 1.14 G. They start in the north and must leave by the south edge. 25 points for each unit you stop, and 300 for all of them; the same to them for each that gets away and for all."],
    ["Tancredi IV, April 2799", "A lost data store is in one of four buildings: hexes 2226, 2731, 4303 and 4342. Scan one and roll 1D4: 1, a distraction that costs your next turn; 2, an old Star League MechWarrior to take home for 1 experience each; 3, harmless tourists; 4, the data. A 4 in the first building, or a result you already had, is rolled again. 200 points for leaving with the data, and 200 for then destroying that building, CF 90. You come from the north. 75% of your BV comes from the south, and 125% more after turn 10."],
    ["Avawatz, October 2801", "Three bombs lie in some of five hangars: hexes 1810, 3011, 3014, 3017 and 3020. Go next to one and roll 1D4: 1 to 3, a bomb, each of another kind; 4, empty. The first is never a bomb, and a result does not come twice. A 'Mech picks up one with each hand, and cannot attack that turn. 100 points for each one taken off the map by any edge. If a 'Mech that carries one is destroyed, the bomb goes off and nobody is left. The enemy has 125% of your BV in the middle and seven LRM 10 turrets, CF 50."],
    ["Northfield, September 2802", "Stop a train without hurting it: a Mobile Headquarters that moves 6/9 along the rails from hex 3001 to the south edge. It stands still while one of your 'Mechs is in front of it. You start near hex 0101, and guards of 100% of your BV in the middle. 100 points if the train is still there after turn 20, and 100 for the guards. 0.84 G and 47 degrees Celsius."],
    ["Corydon, September 2806", "Copy the files of a data center in the forest, a block of 13 hexes around 1115. You start near hex 3532 in the southeast; 'Mechs and mechanized infantry, 100% of your BV and 3/4, come from the north. 100 points for each turn that you scan it. An enemy next to the 'Mech that scans stops it for that turn, and scores 100. Fifteen turns, 1.08 G."],
  ], `${NOTE} In the Avawatz mission four results have to do for five hangars, so we take it that once all three bombs are found the rest are empty.`),
  campaign("exodus", "The road to the Exodus", "Three missions for young officers of the Star League army, 2784 and 2785.", "exodus", [
    page("Axton", "missao-axton"),
    page("New Samarkand", "exodus-miss%C3%A3o-new-samarkand"),
    page("Gutara V, part 2", "exodus-missao-gutara-v-parte-ii"),
  ], [
    ["All three", "Ten turns each. Nobody's MechWarrior dies here: they are always found afterward."],
    ["Axton: the forces", "The Bears must reach their DropShips. You play cadets, a lance of Catapult CPLT-C1, 5/5, and Kinet Lat's Firestarter FS9-H, 4/4 with 2 points of Edge. Against you is 100% of the BV of the cadets and Catapults, half Atlas AS7-D and half Stalker STK-3F, 5/5. The cadets start in the west and the Catapults in the middle. Two Atlases and two Stalkers come from the east on turn 1, Lat on turn 4, and the rest on turn 5."],
    ["Axton: goals", "Fog: 1 MP more for each hex. From turn 8, 1 point for each cadet and Catapult that leaves by the west edge. 2 points if Lat is alive and still on the map at the end. 1 point for destroying the bridge in hex 2908, CF 120, or 1 less if it stands. The attacker gets 1 point for Lat and 1 for each unit that has not left."],
    ["New Samarkand: the forces", "Inside a recharge station, on a map of 21 by 21 hexes. You have at least five squads of six in Nighthawk battle armor, 4/5. For each squad the defender has two foot squads, one jump squad and one motorized squad, 4/5, and one UrbanMech in all, or two against seven squads or more."],
    ["New Samarkand: entry", "You come in at the middle of the south edge. The foot squads and the UrbanMech start near the center, the jump squads arrive on turn 3 at any marked change of level, and the motorized ones on turn 4 near any edge."],
    ["New Samarkand: goals", "2 points for shutting down the reactor: end a turn with one unit in hex 1108 and one in 1111, and roll 2D6 for each. It works if the two rolls differ by 1 at most. 1 point for the UrbanMech. The defender gets 2 if the reactor still runs, and 1 if the UrbanMech destroys a unit with a physical attack."],
    ["Gutara V: the forces", "An ambush at dawn, 0.95 G. You start in the middle with your own 'Mechs and three supply trucks, 4/5. Captain Wen's 'Mech is near the north edge, with one enemy 'Mech in the way. The Rim Worlds force, 100% of your BV and 4/5, comes from the south; Wen, the trucks and the 'Mech in the north do not count. All shots are at +1, unless the target is lit up or has 25 heat or more."],
    ["Gutara V: goals", "1 point for each truck that leaves by the west edge from turn 4 on, 1 if Wen leaves by the north edge between turns 4 and 6, and 1 if the 'Mech in the north is out of action first. Both sides get 1 point for each quarter of the other's force. The enemy gets 1 for each truck, and for Wen. A friend next to a truck and in the line of fire must be shot at instead of it."],
  ], `${NOTE} Axton and Gutara V follow published stories, "When the Bears Left" by Dan C. Duval and "Last Stop" by Chris Hussey; the site says so.`),
];
