// Tales From The Periphery, the site of UK BattleTech events by Mike Whitaker, still online. The site's own work is CC BY-NC-SA 4.0. The wording here is ours,
// with a link to every pack. The site also links a beta of official tournament rules: that is not a fan's work, so nothing here comes from it.
import type { HexapodRule } from "./hexapod";
import type { SiteRules } from "./site-rules";
import type { SiteScenario } from "./site-scenarios";

export const TALES_PERIPHERY_ID = "talesperiphery";
const MAKER = "Tales From The Periphery";
const FILES = "https://www.dropbox.com/scl/fi/";
const CROWN_MISSIONS = `${FILES}47zk6zapsom3km47gpdow/CT-MIssion-Pack-2026-7-v1.1.pdf?rlkey=nzuwh2jkxmxmgc7dv10ac7yfc&dl=0`;
const CROWN_PLAYERS = `${FILES}epkn3eznfq862al45l0xj/CT-Player-Pack-2026-7-v1.2.pdf?rlkey=5tle7yri2cl3qxn8ze6c39nmo&dl=0`;
const CROWN_ORGANISERS = `${FILES}6x6jjygnb5ox6tcd94uno/CT-TO-Guide.pdf?rlkey=t87swmyksvbffazbs01jlkkje&dl=0`;
const ASSAULT_MISSIONS = `${FILES}blovd1ktzxyuqh2395wnj/PA-Scenarios-2026-v1.3.pdf?rlkey=f8ppb50zo3c7u2z95gqp2njcr&dl=0`;
const ASSAULT_PLAYERS = `${FILES}cnlph41anyyrtlmsf9j38/PA-Player-Pack-2026-v1.3.pdf?rlkey=251268ni0r661wxtw8iqkz3ss&dl=0`;
const LICENCE = "The site shares its work under the Creative Commons licence CC BY-NC-SA 4.0.";

const rule = (title: string, text: string, ours?: string): HexapodRule => ({ letter: "", title, text, ...(ours === undefined ? {} : { ours }) });

export const TALES_PERIPHERY_RULES: SiteRules = {
  id: TALES_PERIPHERY_ID,
  maker: MAKER,
  name: "Crown Tourney and Periphery Assault",
  line: "Two tournament formats: one for Classic BattleTech, one for Alpha Strike.",
  credit: `This is the outline of two tournament packs by Mike Whitaker of Tales From The Periphery, who built on the Southern Assault player packs. ${LICENCE} The site is still online, so the wording here is ours and the packs are linked below. Their missions have pages of their own under Fan scenarios. The app does not check a force against these limits.`,
  pages: [
    ["Crown Tourney", "https://www.talesfromtheperiphery.org.uk/crown-tourney/"],
    ["Crown Tourney player pack", CROWN_PLAYERS],
    ["Crown Tourney organizer's guide", CROWN_ORGANISERS],
    ["Periphery Assault 2026", "https://www.talesfromtheperiphery.org.uk/event/periphery-assault-2026/"],
    ["Periphery Assault player pack", ASSAULT_PLAYERS],
  ],
  rules: [
    rule("Crown Tourney: the size of a force", "Three to six 'Mechs of one faction, with its general list if it is of the Inner Sphere or the Clans. 6,000 BV in the Succession Wars, 7,000 in the Star League, the Clan Invasion and the Civil War, 8,000 from the Jihad on. The organizer picks the era."),
    rule("Crown Tourney: what may come", "Published 'Mechs on the Master Unit List, one of each chassis, with equipment from the BattleMech Manual. No Arrow IV. A named pilot's own 'Mech only in the force it belongs to."),
    rule("Crown Tourney: limits", "At most two 'Mechs that jump 7 or more. At most 40 points of pulse laser damage in the whole force, or else one single 'Mech with pulse lasers. A-pods and B-pods may be there but do nothing."),
    rule("Crown Tourney: skills", "Gunnery and piloting from 0 to 5, and at most 2 apart. No quirks and no special abilities."),
    rule("Crown Tourney: ammunition", "One ton in the whole force may be special ammunition, in one 'Mech, and stays the same all day."),
    rule("Crown Tourney: Edge", "One point each, back at the start of the next round. Spend it to have either player roll a pair of dice again, or to move one attack or piloting roll by 1, yours or theirs."),
    rule("Crown Tourney: optional rules in use", "Backward level changes, careful stand, one-armed prone fire, floating criticals, the enhanced flamer, the piercing retractable blade and the targeting active probe. An ECM suite may work as ECCM instead; say so in the End Phase."),
    rule("Crown Tourney: initiative", "Front-loaded: the side with more units moves the extra ones early. A 'Mech that cannot move does not count."),
    rule("Crown Tourney: the day", "Three rounds of two and a half hours. The first pairs are drawn at random, then players with like results meet. Each round is worth 100 points: 60 for the mission and 40 for kills."),
    rule("Periphery Assault: the size of a force", "350 points in Alpha Strike, the same list for all four games, from one faction's Civil War list. One unit may be salvage from another faction. Name your commander."),
    rule("Periphery Assault: what may come", "'Mechs, combat vehicles, battle armor and infantry, and at least half of the units 'Mechs. At most two of any chassis, or two of the same infantry unit. At most two units with artillery, with a blast of 2 inches or less. Nothing experimental, unique or named after a person, and no special ammunition."),
    rule("Periphery Assault: skills", "Choose one rating for the force: elite 2, veteran 3, regular 4 or green 5. Every unit is within 1 of it."),
    rule("Periphery Assault: support and formations", "Add 5 points of battlefield support. Formation bonuses count, and are the only source of special abilities. Fill one formation before you start the next. More than half of the full number is enough for the bonus: 3 of a lance's 4, 3 of a Star's 5, 4 of a Level II's 6."),
    rule("Periphery Assault: rolling to hit", "Roll a pair of dice for each point of damage the unit can do. Any number of double sixes makes one critical hit through the armor. What would add damage, such as a shot from behind, adds one pair of dice. Physical attacks and artillery roll once."),
    rule("Periphery Assault: optional rules in use", "Engine explosions, front-loaded initiative, and ECM with ECCM. One unit with the FLK ability that sees the target of a strike or bombing card adds its FLK rating to the card's target number."),
    rule("Periphery Assault: the day", "Four games of six turns, 90 minutes each. The first pairs are drawn at random, then players with like results meet."),
  ],
};

const scenario = (id: string, name: string, line: string, url: string, parts: SiteScenario["parts"], ours: string): SiteScenario => ({
  id: `periphery-${id}`, site: TALES_PERIPHERY_ID, maker: MAKER, name, line, url, parts, ours: `${ours} ${LICENCE}`,
});

export const TALES_PERIPHERY_SCENARIOS: readonly SiteScenario[] = [
  scenario("crown-tourney", "Crown Tourney: six missions", "Tournament missions for three to six 'Mechs a side, eight turns each.", CROWN_MISSIONS, [
    ["All six", "Roll off; the winner picks a long edge as home. Units come in one by one at their own edge, the loser of initiative first, before turn 1. Eight turns at most, or until one force is gone."],
    ["Points for kills", "Up to 40. At the end each enemy unit destroyed is worth its BV divided by 100, rounded up, and half that if it is crippled."],
    ["Push the Line", "Take turns to place four objectives, each exactly 9 hexes in front of its player's edge, and more than 4 hexes from the others and from the map's edges. After the Heat Phase a unit standing on one pushes it straight toward the enemy's edge: 1 hex for a light 'Mech, 2 medium, 3 heavy, 4 assault, and half if it is crippled. Terrain does not matter, and one pushed off the map is gone. At the end, 2 points for each hex from where it began, up to 60. All eight turns are played, even if one force is gone. A pilot on an objective may eject as the 'Mech's move, which destroys it."],
    ["Handle With Care", "Six crates in two groups: hexes 1008, 1009, 1109 and 2109, 2208, 2209. At the end of the Heat Phase score 4 points for each crate you carry, up to 60, then pick up, then put down. A 'Mech carries two with hands, or one with only lower arms. It may still shoot."],
    ["Handle With Care: the crates blow up", "Check when the carrier falls, when it takes 20 damage or more in a turn, or when it moves more than 5 hexes or half its running speed, whichever is more. On 8 or more on 2D6 the crate does 10 damage in two groups of 5; on 10 or more it is also gone. A punch with the hand that holds one sets it off at once and hurts both. A 'Mech that jumps with one makes a piloting roll at +2 or falls."],
    ["Hired Escorts", "This one is played from the short edges. Each side has a truck: 6 MP, 100 points of damage to destroy it, 1 level high, and always +2 to be hit from its own movement. It moves over ground as a 'Mech does, and over water for 2 MP a hex. It is always the first of your units to move. It cannot be pushed or charged, nor be shot at through one of its own side. It takes that +2 or the bonus of the terrain it stands in, not both. At the end, 1 point for each hex it is from its start and 10 more if it left by the far edge, but nothing if it was destroyed. 2 points for every 10 damage to the enemy's truck."],
    ["Recon Drones", "Four drones, in hexes 0709, 1309, 1909 and 2509. At the end of each turn, 3 points for each drone with one of your units next to it, or within the range of its probe. An enemy ECM field over the unit or the drone stops it, unless the probe is immune. Then each drone drifts 1D6 hexes in a random direction. They cannot be hurt. Up to 60."],
    ["Base Assault", "Each side places three buildings within 4 hexes of its edge and at least 6 hexes apart, 2 levels high, CF 125. At the end, 20 points for each enemy building destroyed, or 10 if it has less than 50 left. One that is destroyed does 20 damage, in groups of 5, to every hex around it."],
    ["Objective Raid", "Markers in hexes 0709, 1609 and 2509. From turn 2, at the end of each turn, 4 points for each marker where you have the greater size within 2 hexes: light 1, medium 2, heavy 3, assault 4. A crippled unit does not count. Up to 60."],
  ], "The missions are by Mike Whitaker and Steve Maisel, one of them from an idea of Phillip Ebdon. The hex numbers fit two map sheets side by side."),
  scenario("assault", "Periphery Assault: seven missions", "Alpha Strike missions for 350 points a side, six turns each.", ASSAULT_MISSIONS, [
    ["All seven", "A table 48 inches square, with a strip 3 inches deep on each side to deploy in. Six turns. Only units on the ground and not being carried count for an objective."],
    ["Points for damage", "Up to 40. 1 point for every 10 PV destroyed, 1 for every 20 PV crippled, and 5 more for the enemy commander. Crippled means no armor and half the structure left, no damage left at medium and long range, or unable to move."],
    ["Confrontation", "Three markers on the center line: one in the middle and one 16 inches to each side of it. From turn 2, at the end of each turn, 6 points for each marker where you have the greater size within 2 inches, or 3 each if it is even. Up to 60."],
    ["Hold the Line", "Each side has three markers 6 inches in front of its strip, 16 inches apart. End a turn touching one of the enemy's, uncrippled and with no enemy touching it, and it is destroyed: 30 points for the middle one, 15 for each of the others."],
    ["Overrun", "In front of each strip lies a home zone 6 inches deep, then a center zone of 15. A zone belongs to whoever last had the greater size in it at the end of a turn, even after they leave. At the end: 30 points for the enemy's home zone, 20 for the enemy's center, 10 for your own center. You start with your home zone."],
    ["Kill or Be Killed", "Damage only, up to 100: 1 point for every 3 PV destroyed, 1 for every 6 PV crippled, and 15 for the commander."],
    ["Karnov Down!", "Two crashed VTOLs on the center line, 12 inches from the sides, each with two passengers 1 inch away. One of the four is the governor: roll for which at the start of turn 3, or when the first is picked up. To pick one up, end a move in contact without sprinting and do nothing else that turn. A second one costs 1 TMM and 2 inches of movement, unless the unit has CT or IT."],
    ["Karnov Down!: points", "5 for each passenger picked up and 5 for each brought to your strip, both doubled for the governor. 5 at the end of each turn for each VTOL that you touch with no enemy within 2 inches. A unit that is crippled or destroyed drops its passengers. Up to 60."],
    ["Bunker Assault", "Each side has three bunkers, placed like the markers of Hold the Line: 20 points of damage to destroy, TMM 0, skill 4, and a turret that does 2 at short and medium range. They count neither for initiative nor for the 40 points. At the end, 1 point for each point of damage to the enemy's bunkers, up to 60."],
    ["Data Acquisition", "Eight tokens face down: three data, three ghosts, two minefields. Take turns to place them more than 9 inches in front of either strip and at least 8 inches apart. Identify one a turn with each unit: within 2 inches after moving, or with a probe at 12 inches (LPRB), 18 (PRB) or 26 (BH), if no ECM is in the way."],
    ["Data Acquisition: points", "3 for being the first to identify a token by probe. 4 at the end of turns 4, 5 and 6 for each data token with an uncrippled unit of yours within 2 inches and none of the enemy's. A minefield found on foot does 1 damage, and either way becomes a minefield of density 3, 2 inches around. Up to 60."],
  ], "The force limits are on the rules page for these tournaments."),
  scenario("chasing-shadows", "Chasing Shadows", "Three linked Alpha Strike battles for a hidden cache of the Word of Blake, in 3110.", "https://drive.google.com/uc?export=download&id=1yTuqUzIN0oEWZ6Fim_cMgE0CisGG5ODo", [
    ["Forces", "500 points of an Inner Sphere, Inner Sphere Clan or mercenary force of the Dark Age. Each battle uses a part of it. Special abilities come only from formations. Alternate munitions are allowed. A table 60 by 48 inches; units come in from opposite edges, and the winner of a roll picks one."],
    ["Rolling to hit", "A pair of dice for each point of damage, with at most one critical hit from a natural 12 in each attack."],
    ["Damage stays", "Nobody has time for repairs, so what you lose stays lost. After each battle every unit gets back 1D6 points of armor and structure, in any mix."],
    ["1. Vultures to the Carcass", "250 points a side. Five objectives, 3 inches across: one in the center and four 14 inches in from the corners. The greater size holds one; support vehicles and carried units do not count. Units that can jump may drop from orbit on turn 1. Hold four at once and you win on the spot. Each one held at the end is worth 1 campaign point and 1D6 of repairs."],
    ["2. Finding the Thread", "350 points a side, with one officer in each lance, Star or Level II. When an officer's unit is lost, put a marker there. A unit that ends its turn touching it takes it, one at a time, and can neither sprint nor jump until it leaves by its own edge. Each officer brought home is worth 1 campaign point, or is ransomed for 1D6 of repairs."],
    ["3. Clash for the Cache", "Everything you have left. Whoever has more campaign points defends, and starts in a strip 12 inches deep with three entrances in it, 3 inches across. An attacker that ends its turn touching one goes in and leaves the table. The total size that got in gives the attacker campaign points: 1 for up to 10, 2 for 11 to 20, 3 for 21 to 30, 4 for 31 to 40, 5 for more."],
    ["Winning", "The most campaign points after the three battles."],
  ], "This event is Dark Sphere's, linked from the site. The pack does not say what an attack that gets nobody into the cache is worth: we would give it nothing."),
];
