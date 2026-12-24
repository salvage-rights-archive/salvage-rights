// A Singaporean Battletech Blog (battletechsg.wordpress.com), a mercenary campaign played in Singapore from 2011 to 2013, still online. The wording here is ours,
// with a link to every page. The blog's artwork and stories stay on the blog.
import type { HexapodRule } from "./hexapod";
import type { SiteRules } from "./site-rules";
import type { SiteScenario } from "./site-scenarios";

export const SINGAPORE_BLOG_ID = "battletechsg";
const MAKER = "A Singaporean Battletech Blog";
const SITE = "https://battletechsg.wordpress.com/";
const RULES = `${SITE}1999/01/01/`;

const rule = (title: string, text: string, ours?: string): HexapodRule => ({ letter: "", title, text, ...(ours === undefined ? {} : { ours }) });

export const SINGAPORE_BLOG_RULES: SiteRules = {
  id: SINGAPORE_BLOG_ID,
  maker: MAKER,
  name: "Mercenaries of the Tukayyid sector",
  line: "A mercenary campaign in 3049, with 48 pilot traits, by A Singaporean Battletech Blog.",
  credit: "This is the outline of a mercenary campaign from Singapore, played with published 'Mechs and Total Warfare. The site is still online, so the wording here is ours and its pages are linked below. Its contracts have pages of their own under Fan scenarios. You keep the books yourself: the app does not.",
  pages: [
    ["Starting up your unit", `${RULES}1-starting-up-your-unit/`],
    ["The black market", `${RULES}2-the-black-market/`],
    ["Taking up a contract", `${RULES}3-taking-up-a-contract/`],
    ["Playing the mission", `${RULES}4-playing-the-mission/`],
    ["Repair and salvage", `${RULES}5-repair-and-salvage/`],
    ["Pilot experience and injury", `${RULES}6-pilot-experience-and-injury/`],
    ["Pilot traits", `${RULES}7-pilot-traits/`],
    ["House rules", `${RULES}8-house-rules/`],
  ],
  rules: [
    rule("Starting out", "20 million C-bills and four pilots. Choose a faction for good: Davion, Steiner, Kurita, Marik, Liao, ComStar, the Dragoons, St. Ives or Rasalhague. One pilot is you, never worse than gunnery 4 and piloting 5, and starts with a good Rookie trait. For the others roll 1D6: a 1 gives a bad trait, a 6 a good one."),
    rule("DropShips", "You start with a Leopard for four 'Mechs and a civilian Manatee that stores four more but cannot drop them. A Leopard for five costs 10 million, one for six 20 million, and a Seeker for eight 40 million, less what the old ship cost. One military and one civilian ship at a time."),
    rule("Prices", "A 'Mech of your faction costs 0.9 of its price, a common one 1.0, an uncommon one 1.1 and a rare one 1.2. You sell at 0.75, or 0.7 for scrap. After the start you can buy only what the game master puts on the market."),
    rule("Hiring pilots", "Never more pilots than 'Mechs. Pay the pilot's value and a fee on top: 25% of it if gunnery and piloting add up to 10, 50% for 9, 100% for 8 and 200% for 7."),
    rule("What a pilot is worth", "100,000 C-bills, plus for each skill 10,000 at 5, 30,000 at 4, 80,000 at 3 and 150,000 at 2. A good trait adds 10,000, 20,000, 30,000 or 40,000 by its level. A bad one takes off 20,000, or 10,000 at the Elite level."),
    rule("Contracts and turns", "The game master posts contracts of one to four missions. A campaign turn ends when every player has played one mission. Reports on the enemy may be wrong, and most contracts sell a better one for 50,000 C-bills."),
    rule("Repairs", "Take off 2% for each location with armor damage, 6% with structure damage, 10% if it is destroyed and 30% for the center torso. Only the worst counts for each location. The total is the share of the price you pay to repair it. A damaged 'Mech cannot be sent out.", "One page says a 'Mech may go out above 80%, another that a damaged one never may. We give the stricter one."),
    rule("Time in the shop", "One turn for an engine destroyed, one for a gyro and one for four locations lost, at most two together."),
    rule("Another variant", "Pay the difference in price, or repair a damaged 'Mech as the new variant at the new price. Nothing comes back for a cheaper one."),
    rule("Salvage", "Only if you win, and only as much as your ships can carry; two vehicles take the room of one 'Mech. One with its center torso destroyed is scrap unless you roll 4 or more on 1D6. Your own wrecks come back if you win."),
    rule("Vehicles", "They can only be sold, at 0.75 of what is left of the price. Take off 60% if it is destroyed, 10% for structure damage and 2% for armor damage."),
    rule("Experience", "One point for each battle. Going from 6 to 5 in a skill costs 3 points, to 4 costs 6, to 3 costs 10 and to 2 costs 20, and no skill goes below 2. Taking a good trait or losing a bad one costs the same, by its level: Rookie 3, Regular 6, Veteran 10, Elite 20. One trait at each level."),
    rule("Rising in level", "Regular after 5 battles, Veteran after 10 and Elite after 20. Each time, either lose a bad trait or roll 1D6. A 1 gives a bad trait of the new level. A Regular or Veteran gets a good one on 5 or more, an Elite on 4 or more, and may choose which. A Veteran or Elite may take 1 off the roll and then never gets the bad one."),
    rule("Wounds", "With 1 or 2 a pilot is fit again. With 3 or 4 they miss a mission, with 5 two. With 6, or a destroyed head, they die; but your own pilots miss three missions instead, and you pay their value."),
    rule("Bailing out", "When a leg is destroyed or the head takes structure damage, roll 1D6 at the end of the turn. The pilot ejects if the roll is below their piloting, or below their piloting less 2 for the head."),
    rule("Prisoners", "The winner takes a pilot whose 'Mech was destroyed or abandoned on 2 or more on 1D6, and always one who is unconscious or has 3 wounds. Ask their value as ransom. If nobody pays, recruit them on 3 or more for their value, or let them go for 20% of it. Your own are always ransomed back."),
    rule("House rules: probes and ECM", "A Beagle probe finds hidden units within 5 hexes that it could see, picks up others within 8, and scans a building within 5 in one turn while still shooting. Electronic warfare equipment does the same at 3 and 5 hexes, with ECM out to 3. An ECM suite also stops a command console."),
    rule("House rules: CASE and two cockpits", "CASE in the center torso saves the pilot from ammunition explosions. A command console holds a second pilot, who takes over when the first is out and may change seats at the end of a turn. While both are awake it works as a probe, and if you sit there you win ties for initiative."),
    rule("Rookie traits, bad (1D6)", "1 Acrophobic: a piloting roll for each hex of a jump, or land there. 2 Tunnel Vision: when you lost the initiative, may target only the nearest standing enemy. 3 Malingerer: misses one battle more when hurt. 4 Jinxed: a critical hit on a 7 too, when the hit location was a double 1. 5 Glory Hound: no physical attack but a charge or death from above. 6 Eager Beaver: moves first on its side."),
    rule("Rookie traits, good (1D6)", "Each once a game, except Die Hard. 1 Like a Bird: attacks after a jump at +2, not +3. 2 Strong Initiative: moves last of all. 3 Die Hard: with one mission left to miss, may fight at +1 to both skills and with 2 wounds. 4 Born Lucky: rolls the location of one hit again. 5 Civilian Jock: piloting 1 better for one Physical Attack Phase. 6 Got the Touch: gunnery 1 better for one Weapon Attack Phase."),
    rule("Regular traits, bad (1D6)", "1 and 2 count below 60 tons, 3 and 4 above 55. 1 Heavy-Laden: may skid on any ground after running 6 hexes straight and turning. 2 Yellow-Bellied: physical attacks at +2. 3 Sore Thumb: 1 less from terrain after moving. 4 Light-Headed: piloting rolls at +2. 5 Paranoid: when armor over ammunition is gone, dumps it next turn. 6 Pushover: another +2 on rolls not to fall from a physical attack."),
    rule("Regular traits, good (1D6)", "1 Blended In (light): in woods, woods next to it on the same level give partial cover. 2 Mr. Sensitive (medium): with MP left, may turn one hexside after all have moved, then attacks at +4. 3 Cool Customer (heavy): loses 1 heat more if it does not run or jump. 4 Gunslinger (assault): no penalty for a second target in front if it does not run or jump. 5 Rain of Death: may fire all its missiles at +1 for +2 on the cluster table. 6 Fist of Fury: physical attacks at -1 if it fired nothing."),
    rule("Veteran traits, bad (1D6)", "1 and 2 count below 60 tons, 3 and 4 above 55. 1 Permanent Head Damage: -2 on consciousness rolls. 2 Frayed Nerves: two engine hits put the 'Mech out. 3 One-Eyed Jack: no second targets. 4 Once Burnt: at 10 heat, shuts down unless it rolls 3 or more. 5 Voices in My Head: autocannons at +1. 6 Amputee: kicks get only -1 to hit."),
    rule("Veteran traits, good (1D6)", "1 Forward Spotter (light): spots two targets for indirect fire, without the penalty if it stands still. 2 Skirmisher (medium): may run backward, then fires one weapon and makes no physical attack. 3 Pimped Ride (heavy): 1 more Walking MP in a turn without shooting, but may skid anywhere. 4 Seasoned Hunter (assault): no movement penalty for only turning on the spot. 5 In-fighter: -1 at minimum range. 6 Karate Kid: -2 on rolls not to fall after a physical attack, made or taken."),
    rule("Elite traits, bad (1D6)", "1 and 2 count below 60 tons, 3 and 4 above 55. 1 Center of Attention: standing still, hit at -1 from short range. 2 Daredevil: another +1 at long range. 3 Delusions of Grandeur: a piloting roll for each hex backward. 4 Death Before Dishonor: never ejects, retreats only as the last one moving, and dies at 7 wounds, not 6. 5 Gets Personal: no indirect missile fire. 6 Bushido-San: never attacks one who is down or unconscious, unless shot at first."),
    rule("Elite traits, good (1D6)", "1 Back-Stabber (light): +1 on the critical hit table from behind. 2 Pitbull (medium): -1 at short range after running or jumping. 3 Phantom Warrior (heavy): +1 to be hit when it stands still. 4 Steady Under Fire (assault): -2 instead of +1 on the roll for taking 20 damage. 5 Hard-Boiled: no effects from heat below 10. 6 One with the Sword: may shoot and strike with the same limb, and punches without a hand at no penalty."),
  ],
};

const scenario = (id: string, name: string, line: string, pages: NonNullable<SiteScenario["pages"]>, parts: SiteScenario["parts"], ours: string): SiteScenario => ({
  id: `singapore-${id}`, site: SINGAPORE_BLOG_ID, maker: MAKER, name, line, url: SITE, pages, parts, ours,
});
const at = (name: string, path: string): readonly [string, string] => [name, `${SITE}${path}/`];

const COMMON = "You are the mercenaries. Unless a contract says otherwise, play on four maps, two by two, and both sides follow forced withdrawal.";
const TWO_LOST = "The enemy leaves when two of its 'Mechs are lost or withdrawing.";
const COUNTERS = "Unknown contacts: each unit starts as a counter with a facing, and moves like the unit it stands for. Turn it over when an enemy has it in sight to the front, or is within 3 hexes, at the end of a Movement Phase. Nobody may shoot at a counter.";
const NOTE = "The stories, the pay for smaller goals and the campaign's other terms are on each contract's page. You choose the 'Mechs: a lance a side is what most contracts expect.";

export const SINGAPORE_BLOG_SCENARIOS: readonly SiteScenario[] = [
  scenario("escorts", "Escorts of the Tukayyid sector", "Five contracts to bring trucks, a surveyor or a crime boss through.", [
    at("Operation Firewall", "2013/02/17/operation-firewall-convoy-escort"),
    at("Operation Millipede", "2012/10/01/operation-millipede-convoy-escort"),
    at("Gold in My Pocket", "2012/09/13/gold-in-my-pocket-contract"),
    at("Operation Cross Country Run", "2013/02/15/operation-cross-country-run"),
    at("Operation Iron Wall", "2012/09/30/operation-iron-wall-hold-the-line-evacuation"),
  ], [
    ["All five", `${COMMON} ${TWO_LOST}`],
    ["The trucks", "Six wheeled trucks of 50 tons, 3/5, driving 5, with 8 points of armor and 4 of structure on each side. Nobody shoots at them on purpose."],
    ["Firewall and Millipede", "The same battle twice, on Khun, against a lance of light and medium bandits. The trucks and your 'Mechs start within 3 hexes of a short edge, the bandits on either or both long edges. Trucks stay within 2 hexes of each other. If none of your 'Mechs is within 2 hexes of a truck at the start of a turn, the bandits drive it that turn on 5 or more on 1D6, or without a roll if one of them is next to it."],
    ["Firewall and Millipede: winning", "A major victory for all six off the far short edge, or for driving the bandits away with no truck lost. A minor one for four, or for driving them away with fewer than three lost. The bandits want three trucks off the long edges. 1 million C-bills in advance, 1 million more for a major victory or half a million for a minor one, and full salvage."],
    ["Gold in My Pocket", "The same trucks, within 3 hexes of each other, and you move them all before the 'Mechs. The bandits come from the long edges on turn 1 on 4 or more on 1D6, on turn 2 on 3 or more, or on turn 3. They win the trucks that are left when all your 'Mechs are out. Victories as above; 2 million, 1.5 million, or 1 million even for a loss."],
    ["Cross Country Run", `On Kirchbach, two of the maps make a long canyon. Bring a surveyor in a tracked APC, 4/5, from your short edge to the other. A lance of medium mercenaries starts at least 18 hexes away and out of sight. ${COUNTERS}`],
    ["Cross Country Run: winning", "They may shoot at the APC only from the next hex, or if none of your 'Mechs that can move is within 9 hexes of it. 3 million C-bills if it gets across, 1 million if it gets back to your edge, and half of the repairs, up to 1 million."],
    ["Iron Wall", "On Dawn, a one-story building of 12 hexes, medium, CF 15, stands in the middle, with a crime boss inside. You start within 4 hexes of it, and one 'Mech must stay that close until the car comes. A lance of medium and heavy 'Mechs comes from the far short edge. On turn 6 the boss's car, a wheeled APC, 4/5, appears at the door, or on turn 8 if the door's hex has been destroyed."],
    ["Iron Wall: winning", "Get the car off your short edge. The boss dies with the car, or if more than half of the building falls while they are inside. 1 million C-bills and repairs up to 1 million in any case, and 2 million for a victory."],
  ], NOTE),
  scenario("raids", "Raids and rescues of the Tukayyid sector", "Seven contracts to scan, seize, guard or wreck something.", [
    at("Operation Broken Statue", "2013/02/08/operation-broken-statue-ambush-capture"),
    at("Operation Jungle Rat", "2013/02/08/operation-jungle-rat-extraction"),
    at("Operation Dragon Claw", "2012/10/02/operation-dragon-claw-extraction"),
    at("Operation Spectral Shield", "2012/11/29/operation-spectral-shield-garrison"),
    at("Operation Bull Hound", "2012/12/05/operation-bull-hound-recon"),
    at("Operation Night Watch", "2012/09/16/operation-night-watch"),
    at("Operation Blood Harvest", "2012/12/03/operation-blood-harvest-raid"),
  ], [
    ["All seven", COMMON],
    ["Unknown contacts", `Used in all but Broken Statue. ${COUNTERS}`],
    ["Broken Statue", "On Thannhausen, three maps in a row, two of them islands. Your 'Mechs hide anywhere, with an allied Hatchetman and Panther. A reinforced lance of light and medium terrorists, their leader in an assault 'Mech, comes in one at a time from one short edge, on turns 1, 3, 5 and so on, in the order of a die roll. They keep to the road at a run until they notice you."],
    ["Broken Statue: winning", "Stop the leader before they leave by the other short edge. One air strike at the start of any turn destroys all that have not come in yet; if the leader is one of them, that 'Mech and one other come in instead. A 'Mech on the bridge attacks at +1. Half a million C-bills for each enemy that came in, and half of the salvage. If the leader dies, no salvage."],
    ["Jungle Rat", "On Heiligendreuz, two forest maps and a base of two maps with a lance of terrorists, one of them assault. Their leader is in one of three buildings they point out. You start with up to three counters at the forest edge; the rest, and a commando team in a wheeled APC, 4/4, come later from any forest edge. The team takes a building by standing next to it for a turn."],
    ["Jungle Rat: the alarm", "It goes off the turn after one of your counters is turned over or the leader is taken. Until then the enemy only walks and the team moves last of all. Nobody may shoot at the team before the alarm, or while a friend is within 3 hexes. 3 million C-bills if the team leaves by a forest edge with the leader, half of that if it is destroyed later, and half a million more if nobody ever saw you."],
    ["Dragon Claw", "In a city on Thun, a Banshee and a lance of light and medium 'Mechs hold hostages in a building within 6 hexes of the middle. You come from three edges with a commando team in a wheeled APC; it takes the hostages aboard by ending a move next to them. From turn 13 the hostages can be moved, 3/5, but not past a hostile unit within 3 hexes unless a friend of theirs is as near to it."],
    ["Dragon Claw: winning", "Drive the enemy off by the end of turn 12, or get the hostages off one of your edges by turn 17. The enemy tries the same. If the APC is lost, the team walks, 2/3. 3 million C-bills and the salvage but for the Banshee, and half a million more for destroying it."],
    ["Spectral Shield", "In a city on Thun, guard a trade building within 6 hexes of the middle. One of your counters is near it and the others near the corners. A lance of light 'Mechs and four cars, 4/6 with 10 points each, come in at the corners, two a turn. Two of the cars carry a bomb: one that stands next to the building for a whole turn destroys it."],
    ["Spectral Shield: winning", "Destroy both bomb cars. 1.5 million C-bills and half of the salvage, or half of that if the building falls and you then drive all the 'Mechs away within six turns."],
    ["Bull Hound", "On New Caledonia, scan a mobile headquarters, a sensor tower (CF 20), a satellite station (CF 75) and a repair bay (CF 40), one near each corner. Stay within 3 hexes for a whole turn without shooting. Five slow 'Mechs guard them and keep within 3 hexes of their posts until they are shot at or scanned, or until turn 12. One that wakes up can wake others within 3 hexes."],
    ["Bull Hound: the four places", "Scanning the satellite station turns over every counter. Destroying the tower brings the guards running to it. Destroying the headquarters gives them -1 for initiative. The bay mends armor and structure of a 'Mech that rests in it for a turn. 500,000 C-bills in advance, 650,000 for each scan and as much again for all four, less 150,000 for each one destroyed. Three scans and half of your force home is a victory."],
    ["Night Watch", "On Shirotori, six maps. Scan four medium buildings, CF 40, at least 12 hexes apart. It is dark: all shots at +2 and -2 on the cluster table. Six light 'Mechs and two unarmed vehicles stand as counters, two of the 'Mechs on patrol at 3 MP and the others next to the buildings. They do nothing until you shoot or end a move within 5 hexes of one; then all within 5 hexes of that one wake up."],
    ["Night Watch: winning", "Two scans and half of your force home. 500,000 C-bills in advance and 500,000 for each scan, 100,000 for each 'Mech destroyed and 250,000 more for all four scans."],
    ["Blood Harvest", "On Galuzzo, surprise a garrison in its base along one long edge. Three of its four 'Mechs, one of them a Crockett or a Mauler, are shut down for repairs as counters at least 6 hexes apart, each with two engine hits (1 to 3 on 1D6) or a gyro hit (4 to 6). The fourth is awake near your edge. From turn 3 each sleeper wakes on 6 or more, with 1 more on the roll each turn. One you find first cannot act that turn."],
    ["Blood Harvest: winning", "Destroy them or drive them off. You must leave when three quarters of your force is out. 1.5 million C-bills in advance and 2 million for a victory. Half a million more for the headquarters, a heavy building with CF 60; without it the garrison has -2 for initiative."],
  ], NOTE),
  scenario("hunts", "Hunts of the Tukayyid sector", "Five contracts against bandits, pirates, a rival company and a patrol.", [
    at("Operation Glass Hammer", "2012/11/28/operation-glass-hammer-escort-search-destroy"),
    at("Operation Cold Steel", "2012/09/18/operation-cold-steel-search-and-destroy"),
    at("Operation Blood Diamonds", "2012/11/25/operation-blood-diamonds-ambush-destroy"),
    at("Operation Blinded Snake", "2012/09/14/operation-blinded-snake"),
    at("Dancing in Chertan", "2012/10/21/dancing-in-chertan"),
  ], [
    ["All five", `${COMMON} The enemy is a lance unless noted.`],
    ["Glass Hammer", `On Engadin, in heavy forest. The bandits choose three places for their camp, on different maps and at least 15 hexes apart, and hide within 6 hexes of any of them. You start at the other short edge with three of your 'Mechs and Louis Ekgarden, who leads the hunt, or believes so: a Wolfhound WLF-1, gunnery 4 and piloting 6, always the first of your side to move. ${TWO_LOST}`],
    ["Glass Hammer: winning", "2 million C-bills and all salvage if the bandits are beaten and Ekgarden lives, 1 million if Ekgarden only gets away, and 250,000 for each 'Mech Ekgarden destroys. If the Wolfhound is out, you all leave."],
    ["Cold Steel", "On Harvest, the same forest and the same hidden camps, with a stolen Hatchetman and three light or medium pirates. Destroy half of them or drive them off before turn 13. 2 million C-bills and the salvage but for the Hatchetman, and half a million more for destroying that."],
    ["Blood Diamonds", `On Kirchbach, two maps make a long canyon. Ambush a rival's surveyor in a tracked APC and a lance of light and medium 'Mechs, who start at a short edge. You start on the long edges, out of their sight. The APC cannot be shot at while one of its 'Mechs that can move is within 3 hexes; if it is destroyed, they all leave. ${TWO_LOST} 3 million C-bills and the salvage. ${COUNTERS}`],
    ["Blinded Snake", "In heavy forest. Hide your 'Mechs before a patrol of light 'Mechs comes in at a short edge with a Raven. Count turns from the moment the first of you is seen. Destroy the Raven, or make its pilot leave it, before turn 11; then you all run. The patrol leaves when the Raven is out. 2 million C-bills and the salvage but for the Raven, or 1 million for a loss."],
    ["Dancing in Chertan", "A joint exercise that will go wrong. You and an allied Centurion face a Quickdraw, a Trebuchet, a Hunchback and a Phoenix Hawk across the board. Nobody may attack, only push, until the enemy says at the start of a turn that the shooting begins; you lose the initiative that turn. A storm gives +1 on all attacks from turn 8 and +3 from turn 14, when everyone must leave."],
    ["Dancing in Chertan: winning", "Have one 'Mech on the map on turn 14 that is not withdrawing. The enemy leaves when half of its 'Mechs are out. 3 million C-bills, less half a million if the Centurion is lost, and half of the salvage."],
  ], NOTE),
  scenario("early", "The first contracts, 2011 and 2012", "Twenty older contracts of one to four missions, each with a line on what it asks.", [
    at("Dehgolan pirate hunting", "2012/03/15/dehgolan-pirate-hunting-contract"),
    at("Kirchbach hunter", "2011/12/18/kirchbach-hunter-contract"),
    at("Sheratan infiltration", "2011/12/15/sheratan-infiltration-contract"),
    at("Shirotori spearhead", "2011/12/13/shirotori-spearhead-contract"),
    at("Misplacidus extraction", "2011/12/12/misplacidus-extraction-contract"),
    at("Chertan's secret", "2011/11/01/chertans-secret-contract"),
    at("Bodrik base raid", "2011/11/01/bodrik-base-raid-contract"),
    at("Maule garrison", "2011/10/14/maule-garrison-contract"),
    at("Falconeer recon base raid", "2011/09/18/falconeer-recon-base-raid-contract"),
    at("Queben convoy escort", "2011/09/01/queben-convoy-escort-contract"),
    at("Litton convoy escort", "2011/09/01/litton-convoy-escort-contract"),
    at("Altenmarkt raid", "2011/08/29/altenmarkt-raid-contract"),
    at("House Wastenfort's joust", "2011/08/21/house-wastenforts-joust-contract"),
    at("Galuzzo escort", "2011/08/19/galuzzo-escort-contract"),
    at("Sulafat garrison", "2011/08/17/sulafat-garrison-contract"),
    at("Suk II raid", "2011/08/16/suk-ii-raid-contract"),
    at("Janesek covert ops", "2011/08/12/janesek-industries-covert-ops-contract"),
    at("Odin convoy escort", "2011/08/06/odin-manufacturing-convoy-escort-contract"),
    at("Lescot garrison", "2011/08/05/lescot-garrison-contract"),
    at("Grumium recon", "2011/07/30/grumium-creations-recon-contract"),
  ], [
    ["Long contracts", "Dehgolan: let two pirates get away with your tracking beacons on them, but not with your trucks. Kirchbach: find which of four Hunchbacks a rebel leader is in, then break a siege to reach a second one in a Cyclops. Sheratan: scan four buildings at night. Shirotori: four missions against the Iron Giants, with Arrow IV missiles on call. Misplacidus: run through three maps, one after another, then last 16 turns on a fourth battlefield."],
    ["Raids", "Chertan's secret: ambush a lance, then steal containers from its base. Bodrik: a landing zone, a convoy, then the base. Falconeer: hold up a patrol on one map while others wreck its base on a second. Altenmarkt: take four trucks, twice. Suk II: find a hidden water plant. Janesek: one 'Mech, at night, looks for a prototype in four factories, and then you take the convoy that carries it off."],
    ["Escorts", "Queben: four trucks against two light lances. Litton: three trucks against one lance. Galuzzo: a governor's Mobile Headquarters with two Drillson tanks. Odin: the other side of the Janesek contract, one truck in each of two missions."],
    ["Garrisons and the rest", "Maule: capture 'Mechs, answer an alarm, then hold two sectors at once. Sulafat: two attacks, with the 17th Galedon Regulars arriving on turn 15 of the second. Lescot: a light lance at the city. Joust: four 'Mechs and 200 tons a side, for honor. Grumium: a patrol, then bandits who hold you off until their Manatee DropShip can lift on turn 10."],
  ], "We give these as a list: each has long rules of its own, and they are on the contract's page. The first missions are the shortest."),
];
