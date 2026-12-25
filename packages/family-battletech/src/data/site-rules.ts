// Table rules of fan sites that are still online, each a page of its own under Fan rules. The sites keep their text, so the wording here is ours, with the
// credit first and a link to every page. You roll these at the table: neither the map board nor the Alpha Strike table uses them.
import { CAMPANHA_HISTORIAS_RULES } from "./campanha-historias";
import { FROGGIE_RULES } from "./ajfroggie";
import { DARK_PHOENIX, DARK_PHOENIX_ID, DARK_PHOENIX_URL } from "./dark-phoenix";
import { DRAGONS_HOBBIES, DRAGONS_HOBBIES_ID, DRAGONS_HOBBIES_RULES, DRAGONS_HOBBIES_RULES_CREDIT, DRAGONS_HOBBIES_RULE_PAGES } from "./dragons-hobbies";
import type { HexapodRule } from "./hexapod";
import { GAUSS_BEAR_CARD_RULES } from "./gauss-bear-cards";
import { DAMAGE_INC_RULES, GAUSS_BEAR_RULES } from "./old-site-gear";
import { ORION_RULES } from "./orion-gear";
import { OUTWORLDS_WASTES_RULES } from "./outworlds-wastes";
import { MECHWORLD_RULES } from "./mechworld";
import { QUAD_LAM_SITE_RULES } from "./quad-lam";
import { SINGAPORE_BLOG_RULES } from "./singapore-blog";
import { TALES_PERIPHERY_RULES } from "./tales-periphery";

export interface SiteRules {
  /** The site's id among the recovered sites (data/archaeology-leads.ts), and the rule page's own unless `rulePage` gives another. */
  readonly id: string;
  /** The id of this page, on a second set of rules of one site. */
  readonly rulePage?: string;
  /** The digest with the whole text, word for word, where the site is gone and its maker's text is worth keeping: `rules` is then empty. */
  readonly copy?: string;
  readonly maker: string;
  readonly name: string;
  readonly line: string;
  readonly credit: string;
  /** The pages' language, where it is not English. */
  readonly language?: string;
  readonly pages: readonly (readonly [name: string, url: string])[];
  readonly rules: readonly HexapodRule[];
}

const rule = (title: string, text: string, ours?: string): HexapodRule => ({ letter: "", title, text, ...(ours === undefined ? {} : { ours }) });
const online = "The site is still online, so the wording here is ours and the pages are linked below. You roll these at the table: the map board does not use them.";

const COMSTAR = "https://comstar.home.blog/";
const MEMORIAL = "http://battletechmemorial.com/";
const RENEGADE = "https://ourbattletech.com/wp-content/uploads/2011/02/";
const SUNDERED = "https://www.sunderedepoch.org/images/pdfs/BattleTech/";

export const SITE_RULES: readonly SiteRules[] = [
  QUAD_LAM_SITE_RULES,
  OUTWORLDS_WASTES_RULES,
  TALES_PERIPHERY_RULES,
  CAMPANHA_HISTORIAS_RULES,
  SINGAPORE_BLOG_RULES,
  MECHWORLD_RULES,
  ORION_RULES,
  FROGGIE_RULES,
  DAMAGE_INC_RULES,
  GAUSS_BEAR_RULES,
  GAUSS_BEAR_CARD_RULES,
  {
    id: "aanhet",
    maker: "Denebola's Warriors and Open-TRO",
    name: "Vehicle crews that get out, and two refits",
    line: "A house rule of Denebola's Warriors, and refits of the Dervish and the Hitman.",
    credit: `These are from the site of Denebola's Warriors and its Open-TRO. ${online}`,
    pages: [
      ["Vehicle crews", "http://games.aanhet.net/bt/dw_06.html"],
      ["Refits", "http://games.aanhet.net/bt/rebuilds.html"],
    ],
    rules: [
      rule("Vehicle crews", "When a vehicle is destroyed, roll 2D6: the crew takes that many hits. They live on 5 or less, which is 10 chances in 36."),
      rule("Dervish refit", "For the 3050 Dervish of 55 tons. Left torso: an ER large laser and an ECM suite for the LRM 10, its ammunition and CASE. Right torso: an ER large laser, a double heat sink and a medium pulse laser for the LRM 10 and three tons of ammunition. Arms: three small lasers for the Streak SRMs. Triple-strength myomer takes the place of the ferro-fibrous armor.", "The page says left torso twice. We read the second as the right."),
      rule("Hitman refit", "For the 3055 Hitman of 30 tons. Right torso: an ECM suite for the probe. Left torso: an improved C3 computer for the ECM suite. Three medium lasers take the place of the LRM 5, its ammunition and its Artemis IV."),
    ],
  },
  {
    id: DRAGONS_HOBBIES_ID,
    maker: DRAGONS_HOBBIES,
    name: "The Hedgehog, hit charts and physical attacks",
    line: "Table rules of the Dragon's Hobbies site, by Dave Wright and Nathaniel Dragon.",
    credit: DRAGONS_HOBBIES_RULES_CREDIT,
    pages: DRAGONS_HOBBIES_RULE_PAGES,
    rules: DRAGONS_HOBBIES_RULES,
  },
  {
    id: DARK_PHOENIX_ID,
    maker: DARK_PHOENIX,
    name: "The C4 network and the Dark Phoenix table rules",
    line: "New gear and rule changes of a 1998 play group, by The Neon Samurai.",
    credit: `These are the table rules and new weapons of the Dark Phoenix, a play group's own unit, by The Neon Samurai (1998). ${online}`,
    pages: [
      ["Rules variations", `${DARK_PHOENIX_URL}rules.htm`],
      ["New weapons", `${DARK_PHOENIX_URL}weapons.htm`],
    ],
    rules: [
      rule(
        "The C4 system",
        "A better copy of the C3. The command computer weighs 4 tons, takes 2 slots and serves up to five slaves; a slave weighs 1 ton, is built into the cockpit and takes no slot. A unit fires as if from the range of the nearest unit of its network that sees the target, but never past its own weapon's longest range. A Guardian ECM or a Watchdog does not disturb it; an Angel ECM does. A command computer may be the slave of another, so one network can hold 36 units.",
        "Both parts are in the 'Mech and vehicle builders as Fan-made gear. The page gives no year or price: the year, 3055, is ours, and the prices are those of the C3 computers. They add no Battle Value.",
      ),
      rule(
        "Inferno mines",
        "Say when you lay them whether they are fired by hand or by weight. One fired by hand goes off once, whenever its owner likes; one fired by weight can go off three times. A 'Mech that is hit gains 10 heat at once and burns for ten turns, during which attacks made with infrared sensors get a -2 modifier. More mines lengthen the fire but add no heat. Unarmored infantry and vehicles are destroyed.",
        "The page does not say whom the -2 helps. We read it as making the burning 'Mech easier to hit.",
      ),
      rule("More torso armor", "The front of a torso location may carry the full double of its internal structure, and the rear up to 40% of that on top. It costs so much that only the unit's Ninja 'Mechs have it, and the page gives no price."),
      rule("Ultra autocannons", "The second shot has a to-hit roll of its own, at +2, in place of the Missile Hits table."),
      rule("Losing a side torso with an XL engine", "Roll 1D6 when the side torso is destroyed. On 1 to 3 the engine takes one critical hit, on 4 to 6 two."),
      rule("Angel ECM", "While it is on, it works against both sides."),
      rule("Slowing down", "A 'Mech that spent more than its Walking MP must, in its next turn, move at least half as many hexes as it did. Jumping does not count."),
      rule("Land-Air 'Mechs", "They are allowed, and may be OmniMechs too."),
      rule("Streak missiles", "All the damage of a Streak launcher that hits goes to one location: 12 points for a Streak SRM 6, 15 for a Streak LRM 15."),
      rule("Gauss rifles", "They have no minimum range."),
      rule("Gauss cannon", "Two Gauss rifles that a picture shows as one gun, such as the Behemoth's, may be played as one weapon: 30 points of damage, four shots to a ton, and a critical hit on it does 40 points to the internal structure instead of 20.", "The author says the group had not settled this one, so it is not in the builder."),
      rule("Skills below zero", "Gunnery and Piloting may be improved past 0. The group had pilots at -2."),
    ],
  },
  {
    id: "battletechmemorial",
    maker: "The Battletech Memorial",
    name: "Units as the readouts tell them, hero points and quick forces",
    line: "Strengths and faults of 12 units, talents and hero points for named pilots, GURPS characters, and a point system for forces.",
    credit: `These optional rules are from The Battletech Memorial, which suggests them for a chosen scenario or a campaign, not for every game. ${online}`,
    pages: [
      ["House rules", `${MEMORIAL}hrules.html`],
      ["'Mech Fu", `${MEMORIAL}campaigns/schticks.html`],
      ["Characters in battle", `${MEMORIAL}campaigns/running.html`],
      ["GURPS characters", `${MEMORIAL}campaigns/gurps/combat.html`],
      ["Fast unit creation", `${MEMORIAL}campaigns/construction.html`],
    ],
    rules: [
      rule("Spider", "It may evade while it jumps, for 2 Jumping MP: everyone who fires at it gets +2 to hit. It has no ejection system."),
      rule("UrbanMech", "Partial cover gives it +2 instead of +1."),
      rule("Whitworth", "Make a Piloting Skill Roll each time it jumps. If it fails, each leg takes 1 point of internal structure damage. A leg damaged by a fall rolls for a critical hit."),
      rule("Clint", "-1 to hit with its own autocannon, but not with one put in its place. The 3050 Clint has the -1 with its ER PPC instead."),
      rule("Centurion", "Its autocannon jams on a to-hit roll of 2, as an Ultra autocannon does."),
      rule("Scorpion", "-1 to Piloting Skill Rolls, on top of what four legs give. Infantry in its hex may hit its rear armor whichever way it faces."),
      rule("Quickdraw", "It may flip its arms, though it has every arm actuator."),
      rule("Marauder-L", "+1 to hit with its large laser."),
      rule("Goliath", "Its LRM racks and machine guns do not turn when it twists its torso. With a leg gone it can stand but not move. The 3050 Goliath has -1 to hit with its Gauss rifle until a leg or its gyro takes a critical hit."),
      rule("Cyclops", "Its cowling is 2 more points of head armor, against LRMs and any attack from above only."),
      rule("Partisan tanks", "Four of them can link as a simple C3 network with one as the master. All four fire at one target and use the master's Gunnery, the others at +1. Each works out its own line of sight and terrain. If the master is destroyed the link is gone."),
      rule("Schrek PPC Carrier", "Autocannons, machine guns and Gauss rifles get +1 to hit it."),
      rule("Carrying", "A 'Mech can carry 10% of its weight in each arm."),
      rule(
        "'Mech Fu: talents for named pilots",
        "Ten paths of talents in the manner of the Feng Shui game: for brawlers, hot runners, dodgers, chargers, marksmen, autocannon gunners, missile crews, sneaks and jumpers, and one for masters. A talent usually needs the one before it on its path. A green pilot should have 2 at most, a regular 4 and a veteran 5, and pilots without a name have none. The page prices them for GURPS: the first costs 5 points and each one after it a point more, up to 14.",
        "Only the outline is here. Each talent's own rule is on the page.",
      ),
      rule("Personal initiative", "In a campaign each player's character rolls 2D6 for itself, and the GM rolls for the others one by one, by group or all at once. Units then move one at a time, the lowest roll first. This replaces the turns by side."),
      rule("Command radio", "A 'Mech known for its communications gear (Ostscout, Hermes II, SLDF Crab, Black Knight, Marauder, Cyclops, Atlas or Marauder II) may use it from the start of a turn. Its own side, up to a company, gets +1 initiative, and never more than +1. Its pilot gets +1 on every Gunnery and Piloting roll that turn. A sensor hit ends it."),
      rule("Hero points", "Characters who matter have up to 5, back in full each session. For 1 point, a hit that would kill the pilot is lost. For 2, a shot that would destroy the 'Mech is lost. For 3, roll all your shots of the turn again before their locations and choose between the two rolls, or cancel an effect that would destroy the 'Mech, such as ammunition set off by heat. For 4, cancel any one hit. A GM may give extra points for a session."),
      rule("GURPS characters", "A skill of 5 counts as 8 in BattleTech, 9 as 7, 12 as 6, 14 as 5, 16 as 4, 19 as 3, 22 as 2, 26 as 1 and 30 as 0. A side whose leader has 5 more than the other's in leadership and tactics together gets +1 initiative. A pilot with tactics 12 or combat reflexes gets +1 of their own. Health 14 lets a pilot ignore the first hit, and health 8 or less starts them with one."),
      rule("Physical attacks by skill", "For each 2 full levels the attacker's Piloting is better than the target's, -1 to hit; for each 3 it is worse, +1. Punches and clubs start at 4, kicks and pushes at 3.", "The page says these are older than Total Warfare and wait for an update."),
      rule("Quick forces: the points", "Agree on a number of points. An Inner Sphere lance costs 100 for 'Mechs or 60 for vehicles, a Clan star 160 or 100. Each unit may be worth so much Battle Value: a 'Mech 800 in the Succession Wars, 1,000 in the Star League, 1,250 for later Inner Sphere gear, 1,200 for the Clans and 1,400 for later Clan gear; a vehicle 500, 750, 1,000, 1,000 and 1,250.", "The page is unfinished: it has no cost for infantry, battle armor or fighters."),
      rule("Quick forces: the options", "Inner Sphere crews start at Gunnery 5 and Piloting 6, Clan crews at 4 and 5. A lance has 20 option points if green, 40 if regular and 50 if veteran; a star 23, 46 or 58. A level of Gunnery costs 3, one of Piloting 2, 150 more Battle Value 1, a talent 2, and leave to change an Omni's configuration between battles 2. A limit 200 lower gives 1 back. No skill goes below 2, the two may be 2 apart at most, and no unit takes more than half the points."),
    ],
  },
  {
    id: "sunderedepoch",
    maker: "Sundered Epoch",
    name: "Alpha Strike house rules and Alpha Strike Destiny",
    line: "Changes to Alpha Strike for a local club, and a way to role-play with it, by Randal Snyder.",
    credit: "These are Randal Snyder's house rules for Alpha Strike (January 2025), written to replace or add to the Commander's Edition. The site is still online, so the wording here is ours and the files are linked below. You roll these at the table: our Alpha Strike table does not use them.",
    pages: [
      ["House rules", `${SUNDERED}Alpha_Strike-House_Rules.pdf`],
      ["Alpha Strike Destiny", `${SUNDERED}AlphaStrikeDestiny.pdf`],
      ["Destiny 'Mech sheet", `${SUNDERED}AlphaStrikeDestiny_MechSheet.pdf`],
    ],
    rules: [
      rule("Alternate ammunition", "It costs PV: 1 for each point of the special ability that uses it. AC1/1/0 costs 1 and LRM1/2/2 costs 2. Infantry with LRM or SRM in its name may use it too, and Battle Armor for one attack."),
      rule("Taking turns", "The side that lost initiative moves half its force, rounded up, then the winner does, and so on."),
      rule("Sprinting", "+1 to TMM, if the unit ends farther away than its standard move could take it by the shortest way. Whatever changes a unit's Move also changes its TMM."),
      rule("Burst fire", "Machine guns, flamers and small or micro pulse lasers add damage against conventional infantry: 1 at Short range, and 1 at Medium too for light machine guns and AP Gauss rifles."),
      rule("Falling", "A 'Mech that takes 2 or more damage in a round rolls 2D6 against its Skill. If it falls, it takes half its Size in damage, rounded down, and moves at half speed in the next round."),
      rule("Heat from outside", "At most 2 a round; more becomes damage. A unit may give up 2 points of its damage to make 1 heat less."),
      rule("Friends in the way", "+1 to hit for each friendly base the line of fire crosses. If the shot misses by no more than that, each friend in turn, nearest first, makes a Skill Roll; the first to fail takes 1 damage."),
      rule("Partial cover", "+1 whenever terrain as tall as the target hides any part of its base, for vehicles as well as 'Mechs."),
      rule("Infantry and VTOLs", "Conventional infantry is at +1 to be hit, for its size. Every VTOL can carry bombs up to its Size. Range to a flying VTOL is the height or the distance to its base, whichever is more."),
      rule("Buildings", "Damage is kept for each 2-inch square. A square falls when its Construction Value is gone or too much weight stands on it, and leaves rubble an inch high for each 4 inches, under light smoke. A unit that survives inside cannot move or attack in the next round, and is at +3 to be hit."),
      rule("Probes, AMS and flak", "A unit with PRB at Medium range or LPRB at Short range rolls its critical hits twice and picks one, if no hostile ECM is in the way. AMS stops a NARC pod on 4+. Flak that misses a unit on the ground by 1 still does its FLK damage."),
      rule("Artillery", "Roll against the point as indirect fire, -1 if the spotter has TAG. With variable damage, roll one pair of dice for each point of damage."),
      rule("Twelves", "With one roll for each point of damage, roll every 12 again: 10 or more is a critical hit."),
      rule("Aerospace", "A Control Roll needs Skill +3, and the unit adds its TMM to the roll. TMM comes from Thrust as it does from Move, with +1 for a target in the air."),
      rule(
        "Alpha Strike Destiny",
        "Role-play with Alpha Strike cards. Damage and armor stay as on the card, best doubled for the players' units, and critical hits go to 'Mech locations. The printed Move counts as running (+1 to hit); half of it is walking (+0), standing still gives -1 and jumping +2. Piloting rolls come back for falls, gyro and leg hits, water and buildings.",
        "Only the outline is here. The full rules and a sheet are in the files.",
      ),
    ],
  },
  {
    id: "ourbattletech",
    maker: "Francis Greenaway and Danyel Woods",
    name: "Renegade Tech: damage by template",
    line: "Hits carve shapes out of an armor grid, as in Renegade Legion.",
    credit: `Renegade Tech is by Francis Greenaway; its second edition is by Danyel Woods, on the Our BattleTech site. ${online} To play you need the makers' files, which have the templates and the record sheets.`,
    pages: [
      ["Renegade Tech 2.0, ground combat", `${RENEGADE}Renegade-Tech-2.0-Ground-Combat-beta.pdf`],
      ["Renegade Tech 2.0, weapons of 3025", `${RENEGADE}Renegade-Tech-2.0-Weapons-Book-3025-Tech-Level-D-beta.pdf`],
      ["Renegade Tech 2.0, aerospace combat", `${RENEGADE}Renegade-Tech-2.0-Aerospace-Combat-beta.pdf`],
      ["First edition weapons, all eras", `${RENEGADE}rtweapons.pdf`],
      ["First edition with Maximum Tech", `${RENEGADE}supp1.pdf`],
      ["'Mech record sheet", `${RENEGADE}rtechmio.pdf`],
    ],
    rules: [
      rule("The idea", "A location is a grid six boxes wide: armor rows on top, structure below, and the equipment itself at the bottom. Each weapon has a shape. Autocannons dig deep, lasers burn wide, missiles pepper the surface."),
      rule("Filling the grid", "Armor rows are 1 plus a quarter of the location's points, rounded to the nearest. The head has 1 row for 1 or 2 points, 2 for 3 or 4, 3 for 5 or 6, and 4 for more. Structure rows come from tonnage: from none in a light 'Mech's arms to 6 in an assault 'Mech's center torso and legs."),
      rule("A hit", "Roll to hit and for location as usual, then 1D6 for the column. Put the shape there, against the lowest armor left, and mark off what it covers. A shape two or four boxes wide needs another die: odd is left, even is right. In the torsos it can run into the next location; elsewhere what hangs over is lost."),
      rule("Order counts", "Declare every shot and its order before any dice are rolled, because the first hit changes what the next one does."),
      rule("Missiles", "Add what the roll to hit made or missed by to the cluster roll. Some hit even on a near miss."),
      rule("Widowed armor", "At the end of the turn, armor with no path down to the bottom row through touching boxes falls off."),
      rule("Critical hits", "There is no roll for them: any damage that reaches a part breaks it. As an option, a 2 on the location roll damages the first part in that column, behind the armor."),
      rule("Losing a location", "A torso is gone when a breach runs all the way through it, a limb when damage reaches its last row; on 12 on 2D6 the limb comes off."),
      rule("Blows and falls", "These strip rows. A kick takes 1 and 1 more for each 20 tons, a fall a fortieth of the tonnage for each level fallen and one more. A punch takes a row two boxes wide for each 30 tons."),
      rule("Vehicles", "Armor rows are a quarter of the points, over one to five rows of structure. Any damage past the last row destroys the vehicle. A rotor loses 1 point a hit, or 2 on a 5 or 6 from the heavier weapons."),
    ],
  },
  {
    id: "comstar_home_blog",
    maker: "Stuart Marsh, the ComStar blog",
    name: "Infantry, morale and gun buildings",
    line: "House rules for foot soldiers, nerve, turrets on buildings and a random mercenary company.",
    credit: `These are house rules of Stuart Marsh from the ComStar blog. ${online} Only the outline is here; the pages have every table, and two larger systems that we only link: moves on a strategic map, and Mercenary Company 3.0, a campaign.`,
    pages: [
      ["Infantry Operations 2.0", `${COMSTAR}2025/12/29/infantry-operations-2-0/`],
      ["Infantry Operations, with carriers for each squad", `${COMSTAR}2022/05/30/infantry-operations/`],
      ["Morale", `${COMSTAR}2026/10/26/morale/`],
      ["Building Mounted Weaponry and Battle Value", `${COMSTAR}building-mounted-weaponry-and-battle-value/`],
      ["Mercenary Force Generator", `${COMSTAR}2025/09/21/mercenary-force-generator/`],
      ["Weather for tracks, and how to write one", `${COMSTAR}tracks/`],
      ["Strategic Movement System", `${COMSTAR}2025/08/28/strategic-movement-system/`],
      ["BattleTech: Mercenary Company 3.0", `${COMSTAR}battletech-mercenary-company-3-0/`],
    ],
    rules: [
      rule("Infantry: squads", "A platoon may split into squads as it moves. It still acts once, but each squad goes its own way and picks its own target."),
      rule("Infantry: attacks", "Add up the damage of the weapons used, round up, and roll to hit with gunnery. A hit rolls on the cluster table in that column. Rifles, support weapons and blades each get a roll of their own."),
      rule("Infantry: against armor", "A weapon that does less than 1 point does nothing to a location with more than 1 point of armor."),
      rule("Infantry: cover", "Each point of damage puts one trooper out. In the open it counts double, in rough or woods as it is, and dug in half, rounded down."),
      rule("Infantry: carriers", "Each squad has a small vehicle that takes 5 hits; what is left over in that turn goes to the squad inside. Troopers get out at the end of its move and back in at the start of the next for 1 MP. On foot behind it, they are at +3 to be hit across three hexsides, and a shot that misses by that much hits the vehicle."),
      rule("Infantry: suppressing fire", "A weapon that can fire bursts may watch a hex instead of attacking. It then attacks whoever enters, leaves or shoots from there."),
      rule("Morale: the test", "At the end of a turn roll 2D6 against a number for the crew, from 0 for a legendary one to 8 for civilians, 4 for regulars. Add 2 for crippling damage, 4 for being immobilized, 2 for a dead commander and 1 for each unit of the lance destroyed; take off 4 for simply going into battle, 2 for any damage and 2 with the commander there. At 2 or less there is no roll."),
      rule("Morale: the roll", "+1 in a 'Mech or fighter, +2 for infantry in a building or dug in, -1 for infantry in the open, -2 for a support vehicle, -2 while withdrawing and -4 when broken."),
      rule("Morale: the result", "Made by 4 or more: rallied, +2 on later tests. Missed by 2: the unit withdraws but fights on. By 4: it is broken, runs for the nearest edge that is not the enemy's, and shoots at +3. By 6: it gives up."),
      rule("Gun buildings: battle value, defense", "For each hex: armor times 2.5, plus CF times 0.25 for a light building, 0.5 medium, 1 heavy or 1.5 hardened, plus defensive gear. Halve the sum."),
      rule("Gun buildings: battle value, weapons", "Add up the weapons, at half for a fixed mount, three quarters for one that covers half the circle and full for a turret. Ammunition counts for no more than its weapon. Take a fifth of the sum and add it to the defense."),
      rule("Gun buildings: far-off power", "Guns fed by generators elsewhere are worth a quarter of that with one generator, half with two, three quarters with three, 0.9 with four and all of it with five."),
      rule("Weather for a battle", "Roll 2D6. Light: 2 to 7 light rain, 8 or 9 with a light gale, 10 light fog or snow, 11 light hail. Heavy: heavy rain, with a moderate gale, heavy fog or moderate snow, heavy hail or sleet. A 12 rolls on the next worse table.", "The page leaves out a 7. We count it as rain."),
      rule("A random mercenary company", "Start with 60 million C-bills in the Succession Wars and Dark Age, 90 million in other eras, and spend at most 90% on twelve 'Mechs. Roll 2D6 for each: 4 or more finds a light one, 5 a medium, 6 a heavy, 8 an assault, 3 harder for Clan or advanced technology and 2 harder from another faction's list. If you miss, roll one of that weight on a random table."),
    ],
  },
  {
    id: "cavalier_cavalry",
    maker: "Cavalier Cavalry Productions",
    name: "AeroTech 2 without hexes",
    line: "Ships and fighters on a bare table, by Cavalier Cavalry Productions.",
    credit: `This is the outline of a guide by Cavalier Cavalry Productions to playing AeroTech 2 as a miniatures game. ${online}`,
    pages: [["AeroTech 2 guide", "https://battletech.cavaliercavalry.com/documents/at2guide.pdf"]],
    rules: [
      rule("What you need", "A large table, the bigger the better for capital weapons; a tape measure; small dice; a vector chit for each unit; a template for the firing arcs; and a laser level or a string for lines of fire. The guide has an arc template for WarShips to print."),
      rule("The vector chit", "A hex base with an arrow on one side, next to each unit. The arrow shows where the unit is drifting, and the die on it how fast. The unit's own base shows where it is pointing, which may be another way."),
      rule("Moving", "Spend thrust as usual to change the speed on the die or the way the chit points. Then measure that many points along the arrow, move the chit there, and set the unit beside it, pointing as it did before.", "The guide does not say how long a point is. We suggest an inch for each hex, or two centimeters on a small table."),
      rule("Rolling", "Turn the chit over to show that a ship has rolled its other side toward the enemy. A base with two different sides makes it plain."),
      rule("Arcs and range", "Put the template around the base to see which arcs the target is in, and draw the line from the center of one ship to the center of the other. Measure the range along it."),
    ],
  },
];
export const rulePageOf = (site: SiteRules): string => site.rulePage ?? site.id;
/** The set on this rule page: a site's first one goes by the site's own id. */
export const siteRules = (id: string | null | undefined): SiteRules | undefined => SITE_RULES.find((one) => rulePageOf(one) === id);
