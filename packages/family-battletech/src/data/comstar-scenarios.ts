// Battles from the ComStar blog (site-scenarios.ts lists them with the rest). Six of its tracks (Assault, Break Through, Counter Attack, Defence, Meeting
// Engagement and Pursuit) take their text from an official campaign book, so they stay on the blog.
import type { SiteScenario } from "./site-scenarios";

const BLOG = "https://comstar.home.blog/";
const MAKER = "Stuart Marsh, the ComStar blog";
const TRACK_NOTE = "Written as a track for a Chaos Campaign, where it is paid for and earns warchest points. On its own, the side with more points wins. An option is a handicap: the side that takes it scores its points and the other side gets the help.";
const TWO_BY_TWO = "Four map sheets, two by two.";
const HOME = "One side takes the north edge, the other the south, within 3 hexes of it.";
const CRIPPLED = "Crippled units must withdraw.";
const COMMANDER = "Each side names one unit as its commander's.";

type Parts = SiteScenario["parts"];
const track = (id: string, name: string, line: string, page: string, parts: Parts): SiteScenario => ({
  id: `track-${id}`, site: "comstar_home_blog", maker: MAKER, name, line, url: `${BLOG}tracks/${page}/`, parts, ours: TRACK_NOTE,
});
const post = (id: string, name: string, line: string, page: string, parts: Parts, ours?: string): SiteScenario => ({
  id, site: "comstar_home_blog", maker: MAKER, name, line, url: `${BLOG}${page}/`, parts, ...(ours === undefined ? {} : { ours }),
});

const CARRYING = "It moves with the infantry that took it. If they die, other infantry, a vehicle with cargo space or a 'Mech with hands may pick it up in that hex. Each hit on the arm that carries it kills on 1 or 2 on 1D6, a destroyed vehicle on 1 to 4, and a VTOL shot down always.";
const DROPSHIP = "+200, defender takes it: the attacker may bring a Union DropShip onto the board within 3 hexes of the north edge, at any altitude or landed, and combat-drop 'Mechs with jump jets within 1 hex of it.";
const DROPSHIP_LOST = "A DropShip that takes internal damage surrenders with all it carries. One that is destroyed takes everything aboard with it.";
const THREE_LONG = "Three map sheets end to end, north to south.";
const FAR_SIDE = "50 for a quarter of your units on the far side, 50 more for half. After turn 12, by BV on the far side: 300 for more than the enemy has there, 200 for the same, 100 for at least one unit. Lose 50 if you have less BV than the enemy on your own side, 100 if you have less on theirs.";
const HOVERCRAFT = "+100: the other side gets two J. Edgars and two Saladins, crews 4/5.";

export const COMSTAR_SCENARIOS: readonly SiteScenario[] = [
  track("acquire", "Acquire", "Two forces race to pull one person out of a bunker.", "acquire", [
    ["Forces", "Each side adds four Sleipnir APCs, each with a foot rifle platoon."],
    ["Board", `${TWO_BY_TWO} In the middle stands a hardened building of 1 hex, level 1, CF 150, with the target inside. ${HOME} That is also the only edge a side may leave by.`],
    ["Taking the target", `Infantry must be alone in the building from the start of a turn to its end. ${CARRYING}`],
    ["Points, 400 at most", "50 for each enemy infantry unit destroyed (200 at most), 100 for having held the target, 100 for leaving with it. Lose 200 for killing it."],
    ["Options", "+100: the other side's APCs become Vargrs."],
    ["End", `When the target is dead or away. ${CRIPPLED}`],
  ]),
  track("armored-fury", "Armored Fury", "Escort four tanks into a ruined town and keep them alive.", "armored-fury", [
    ["Forces", "Each side adds a Goblin, a Manticore, an SRM Carrier and a Demolisher, which is the command tank."],
    ["Board", `${TWO_BY_TWO} Rubble and ruins around a central building. ${HOME}`],
    ["Points", "50 for each enemy tank crippled or destroyed, 150 for the command tank. Lose 25 for each of your own, 75 for the command tank. 100 for more tanks than the enemy within 10 hexes of the central building at the end of turn 10. Only the added tanks count."],
    ["Options", "+100: the other side hides four foot SRM platoons in buildings or rubble on your side of the board."],
    ["End", "After turn 12, or when one side has no tanks left. Crippled tanks must withdraw."],
  ]),
  track("assassinate", "Assassinate", "Each side guards one person and hunts the other's.", "assassinate", [
    ["Forces", "Each side adds a target: a 'Mech or vehicle of the same weight class as its lance's average, crew 4/5. It never withdraws, ejects or leaves the board."],
    ["Board", `${TWO_BY_TWO} ${HOME}`],
    ["Points for the enemy target", "100 for internal damage to a limb, 200 for internal damage to a torso or an engine or gyro hit, 300 for crippling it, 400 for destroying it."],
    ["Points lost for yours", "50, 100, 150 and 200 for the same."],
    ["Options", "+100: the other side's target is one weight class heavier."],
    ["End", "When a target is destroyed, or after turn 12."],
  ]),
  track("assault-the-fortress", "Assault the Fortress", "Storm a walled base covered by bunkers.", "assault-the-fortress", [
    ["Board", "Two map sheets, the northern one a walled base. Roll for the southern one: open ground, hills, streams or lakes. Walls and gun emplacements are hardened, CF 120; the generator building is medium, CF 40. The defender adds six infantry bunkers of level 1, CF 120, within 6 hexes of the walls."],
    ["Setting up", "The defender anywhere on the base's sheet. The attacker then comes on from the south edge."],
    ["Points", "100 each for a quarter and for half of the enemy crippled or destroyed, for the enemy commander's unit, and for more BV than the enemy inside the walls."],
    ["Options", "+100 to the defender: losing the generator shuts down every turret, and it blows up for 50, 40, 30, 20 and 10 at 0 to 4 hexes. +100 to the attacker: the defender places two turrets, with a single AC/5 or AC/10 or two AC/2, LRM 10 or SRM 6."],
    ["End", `After turn 12. A defender down to a quarter of its BV surrenders; an attacker down to a quarter retreats. ${COMMANDER}`],
  ]),
  track("beachhead", "Beachhead", "Push your force onto the enemy's half in eight turns.", "beachhead", [
    ["Board", "Two map sheets. The attacker walks on from its own edge; the defender starts anywhere on its own sheet."],
    ["Points, attacker", "100 for each quarter of its BV that has crossed onto the defender's sheet."],
    ["Points, defender", `100 each for a quarter, half and three quarters of the attacker crippled or destroyed, and for the commander's unit. ${COMMANDER}`],
    ["Options", "+50 or +100: light or heavy bad weather. +100 to the defender: the attacker has artillery. +100 to the attacker: the defender may lay mines anywhere at least 8 hexes from the attacker's edge."],
    ["End", "After turn 8."],
  ]),
  track("bridgehead", "Bridgehead", "A deep river, two bridges, and charges under every pier.", "bridgehead", [
    ["Board", `${TWO_BY_TWO} A large river runs through the middle, with two bridges of CF 90 and the bare piers of older ones, about 4 hexes apart. ${HOME}`],
    ["Three ways over", "Drive across, jump from pier to pier, or wade."],
    ["The charges", "One on each pier, CF 5. A charge that is hit does 100 at its own hex and 10 less for each hex away, and sets off the rest: all bridges fall."],
    ["Points", `${FAR_SIDE} Lose 100 for damaging a bridge or setting off the charges.`],
    ["Options", `${HOVERCRAFT} They do not count for BV.`],
    ["End", `After turn 12. ${CRIPPLED}`],
  ]),
  track("control", "Control", "Five points to stand on, the middle one worth most.", "control", [
    ["Board", `${TWO_BY_TWO} Mark the center hex of each sheet and the point where all four meet. ${HOME}`],
    ["Taking a point", "End your turn on it with a combat unit."],
    ["Points, 400 at most", "50 for each point you hold, less 25 for each the enemy holds. 200 for the middle one."],
    ["Options", "+100: the other side adds up to four vehicles or infantry units worth a quarter of its BV."],
    ["End", "After turn 12."],
  ]),
  track("convoy", "Convoy", "Four APCs have to cross a long board from south to north.", "convoy", [
    ["Forces", "The defender adds two Sleipnirs and two Vargrs."],
    ["Board", "Six map sheets, two wide and three deep. The convoy and its guards start within 3 hexes of the south edge. The attackers come on in turn 1 within 3 hexes of the east or west edge, on the middle or northern sheets."],
    ["Points", "Attacker: 100 for each APC destroyed. Defender: 100 for each that leaves by the north edge."],
    ["Options", "+100 to the attacker: a Rommel tank joins the convoy. +100 to the defender: half the attackers may start hidden on the middle or northern sheets. +100: bad weather."],
    ["End", "When no APC is left on the board. If all the guards are lost, the convoy drives on alone. A crippled APC is abandoned."],
  ]),
  track("lights-out", "Turning Out the Lights", "Blow up four generators and get away.", "defend-turning-out-the-lights", [
    ["Board", `${TWO_BY_TWO} Four generators on the southern ones: 1 hex, level 1, CF 50. One that is destroyed blows up for 50, 40, 30, 20 and 10 at 0 to 4 hexes.`],
    ["Setting up", "The defender within 6 hexes of any generator. The attacker walks on from the north edge and may leave by it at any time; the defender may leave by the south."],
    ["Points", "Attacker: 100 for each generator, less 50 for each quarter of its force crippled or destroyed. Defender: 100 for each quarter of the enemy, less 50 for each generator lost."],
    ["End", "When all four generators or three quarters of a force are gone."],
  ]),
  track("demolition", "Demolition", "Get in, destroy the ammunition dumps, get out.", "demolition", [
    ["Board", "Two map sheets. Each side walks on from its own edge. The defender places four medium buildings, 1 hex, level 1, CF 50."],
    ["Points", `Attacker: 100 for each building. Defender: 100 each for a quarter, half and three quarters of the attacker crippled or destroyed, and for the commander's unit. ${COMMANDER}`],
    ["Options", "+100: a building that is destroyed blows up for 50, 40, 30, 20 and 10 at 0 to 4 hexes."],
  ]),
  track("destroy", "Destroy", "Each side has four supply dumps. Break the other's.", "destroy", [
    ["Board", `${TWO_BY_TWO} Each side places four heavy buildings, 1 hex, CF 90, in its half. ${HOME}`],
    ["Points", "100 for each enemy building destroyed, less 50 for each of yours."],
    ["Options", "+100: the other side's buildings are hardened, CF 120."],
    ["End", "When all of one side's buildings are gone, or after turn 12."],
  ]),
  track("drop-zone", "Drop Zone", "Drop onto a command complex, then call in the paratroops.", "drop-zone", [
    ["Forces", "The attacker adds two veteran rifle and two regular SRM platoons, all jump paratroopers. The defender adds two veteran rifle and two regular SRM platoons, which may hide."],
    ["Board", `${TWO_BY_TWO} The south-west one is a city or base with a command building. The defender starts anywhere.`],
    ["The drop", "At the start of turn 2 the attacker names a hex for each unit and rolls piloting: a success lands there. A 'Mech that lands on a roof with less CF than its tons goes through it. The platoons drop at the start of turn 3, on their gunnery skill."],
    ["Points", "For both sides: 50 for each enemy unit destroyed or withdrawing (200 at most), and after turn 10, 100 for more troopers than the enemy in the command building or 200 for having it alone. If either side destroys the building, the other gets the 200."],
    ["End", "After turn 10."],
  ]),
  track("escort", "Escort", "Each side has four vehicles to keep alive.", "escort", [
    ["Forces", "Each side adds four vehicles worth three quarters of its lance's BV. One is the command vehicle, up to 40% of that."],
    ["Board", `${TWO_BY_TWO} ${HOME}`],
    ["Points", "50 for each enemy vehicle crippled or destroyed, 150 for the command vehicle. Lose 25 for each of yours, 75 for the command vehicle. 100 for more vehicles than the enemy within 10 hexes of the middle after turn 12. Only the added vehicles count."],
    ["Options", "+100: the other side's vehicles are worth its lance's full BV."],
    ["End", `After turn 12, or when one side has no vehicles left. ${CRIPPLED}`],
  ]),
  track("fighting-withdrawal", "Fighting Withdrawal", "Cross the board with the enemy two turns behind you.", "fighting-withdrawal", [
    ["Board", "Two map sheets. The defender walks on in turn 1 from the attacker's edge, the attacker from the same edge in turn 3."],
    ["Points, defender", "100 for each quarter of its force that leaves by its own edge."],
    ["Points, attacker", `100 each for a quarter, half and three quarters of the defender crippled or destroyed, and for the commander's unit. ${COMMANDER}`],
    ["Options", "+50 or +100: light or heavy bad weather. +100 to the attacker: the defender has artillery. +100 to the defender: an attacker that holds the field may claim salvage."],
    ["End", "After turn 8."],
  ]),
  track("frontline", "Frontline", "Get your force across the border while stopping theirs.", "frontline", [
    ["Board", `${TWO_BY_TWO} ${HOME}`],
    ["Points", FAR_SIDE],
    ["Options", HOVERCRAFT],
    ["End", `After turn 12. ${CRIPPLED}`],
  ]),
  track("inferno", "Inferno", "A third of the board is on fire, and there are buildings to burn.", "inferno", [
    ["Board", `${TWO_BY_TWO} Twelve target buildings on each half, 1 hex, level 2, CF 90. Each side starts within 4 hexes of its own edge and goes for the buildings on the far half.`],
    ["Fire", "Roll 1D6 for each hex that can burn: on 1 or 2 it does. Roll for the wind each turn; the smoke drifts with it."],
    ["Points", "100 for each enemy building destroyed (400 at most), less 50 for each of yours."],
    ["Options", "+100: it is 70 degrees Celsius."],
    ["End", `When a side has destroyed four. ${CRIPPLED}`],
  ]),
  track("iwo-jima", "Iwo Jima", "Land 'Mechs on a fortified island chain.", "iwo-jima", [
    ["Board", "Sixteen map sheets, four by four: islands, with waypoints and one in the command center. The defender starts within 1 hex of three hangars in the south-east; the attacker within 3 hexes of any edge."],
    ["Coming ashore", "The attacker has a 240-ton Peregrine wing-in-ground-effect transport for each 'Mech or two vehicles. It unloads on land and then leaves by the nearest edge. One shot down over water takes its load with it; on 1 to 4 on 1D6 the crew is saved."],
    ["Points, 400 at most", "50 for each waypoint you hold, less 25 for each the enemy holds, and 200 for the middle one. A combat unit takes a waypoint by ending its turn there."],
    ["Options", "+100 to the attacker: for each lance the defender adds two rifle and two SRM foot platoons, four AC/10 turrets on level 1 bunkers of CF 120, and two Thumper vehicles. +100 to the defender: for each lance the attacker adds four jump rifle platoons in Karnovs and two Kent destroyers."],
    ["Bunkers (optional)", "Attacking infantry alone in a bunker at the end of a turn may wreck its gun."],
    ["End", "After turn 14. The crew of a crippled unit ejects."],
  ]),
  track("kobayashi-maru", "Kobayashi Maru", "Hold a desert city against five growing waves.", "kobayashi-maru", [
    ["Forces", "The attacker is run by someone outside the campaign, or by MegaMek's Princess. For each of its lances the defender adds a Ferret for rescue and two Long Toms, and eight AC/10 turrets stand on the wall."],
    ["Board", "Nine map sheets, three by three. A wall crosses the northern part with eight gun emplacements of CF 120. Three landing pads in the south hold the defenders' DropShips. The defender starts anywhere south of the wall, the waves at the north edge."],
    ["The waves", "In turns 1, 5, 9, 13 and 17, with 40, 60, 80, 100 and 120% of the defenders' BV. For each defending lance: four vehicles; two 'Mechs and two vehicles; four 'Mechs and two Long Toms; four 'Mechs; four veteran 'Mechs."],
    ["No surrender", "Nobody withdraws for damage. A defender may call for take-off at any time: what was aboard the turn before escapes, the rest is lost. A Ferret that lands next to an ejected pilot can bring the pilot to the ship."],
    ["Points", "25, 75 and 150 for three quarters of the first, second and third wave. 50, 100 or 150 for a quarter, half or three quarters of the fourth. 300 for everything, the fifth included."],
    ["End", "When the last DropShip has gone."],
  ]),
  track("liberation", "Liberation", "Break hostages out of an ice-world prison before the other side does.", "liberation", [
    ["Forces", "Each side adds four Sleipnir APCs with foot rifle platoons for each lance."],
    ["Board", `${TWO_BY_TWO} The prisons are medium buildings of 2 hexes, level 2, CF 40 a hex, inside hardened walls of level 3, CF 150. ${HOME}`],
    ["Cold and ice", "At -50 degrees Celsius a 'Mech loses 2 more heat a turn. A 'Mech or ground vehicle that turns while running or at flank speed must roll to avoid skidding."],
    ["Getting them out", `Only a unit next to a prison may fire at it; 15 points of damage open the doors. Infantry must then be alone inside for a full turn. ${CARRYING}`],
    ["Points", "50 for each prison opened, 50 for each prisoner taken off the board in an APC. Lose 50 for each you kill."],
    ["Options", "+100: the other side's APCs become Vargrs."],
    ["End", `When every prisoner is safe or dead. ${CRIPPLED}`],
  ]),
  track("minecraft", "Minecraft", "Fight through the tunnels of a booby-trapped mine.", "minecraft", [
    ["Board", `${TWO_BY_TWO} A maze of narrow tunnels and five caverns, one in the middle, with lava, hot springs and rubble. Each side starts in the open within 4 hexes of its own edge.`],
    ["Traps", "Thirteen fuel tankers of CF 15. One that is destroyed does 50, 40, 30, 20 and 10 at 0 to 4 hexes."],
    ["Taking a cavern", "End your turn on its marker with a combat unit and no enemy there. It stays yours until an enemy combat unit takes it."],
    ["Points", "50 for each cavern you hold (200 at most), less 25 for each the enemy holds. 200 for the middle one at the end."],
    ["Options", "+100: the other side hides four rifle platoons of angry miners in the rubble."],
    ["End", "After turn 12, when one side holds all five, or when three quarters of one are crippled or destroyed. Good with hidden movement, and harder at night."],
  ]),
  track("probe", "Probe", "Scan four buildings and live to report it.", "probe", [
    ["Board", "Two map sheets. The defender places four heavy buildings of CF 90 and starts within 6 hexes of one. The attacker walks on from its own edge."],
    ["Scanning", "Instead of attacking, a unit within 2 hexes of a building scans it; within 4 with a Beagle probe. Mark the unit: it has to get off by its own edge."],
    ["Points", "Attacker: 100 for each building scanned and reported. Defender: 100 each for a quarter, half and three quarters of the attacker crippled or destroyed, and for stopping a unit with a scan."],
    ["Options", "+100: heavy bad weather."],
  ]),
  track("rapid-strike", "Rapid Strike", "Land a DropShip beside a control tower and bring it down.", "rapid-strike", [
    ["Board", `${TWO_BY_TWO} The tower stands between the two southern ones: hardened, level 3, CF 180. Six heavy gun emplacements of level 1, CF 90, ring it 2 hexes away and take half damage.`],
    ["Turrets", "Seven, gunnery 4, one on each emplacement and one on the tower: a PPC, twin AC/5s, twin large lasers, two with an LRM 20 and two with twin medium lasers. All go dead when the tower falls."],
    ["Setting up", "The defender within 6 hexes of the tower. The attacker's Union arrives anywhere at altitude 1 in turn 1, lands in turn 2 and unloads. Its gunnery is 6."],
    ["Points", "For both: 50 for each enemy unit crippled or destroyed (200 at most). 50, 100, 150 and 200 for 45, 90, 135 and 180 damage, by the attacker to the tower and by the defender to the DropShip."],
    ["End", "When the tower is down, the DropShip has taken 180, or three quarters of the units are out. 'Mechs next to the DropShip may board, and it may leave when it likes."],
  ]),
  track("recon", "Recon", "Each side has four places to scan behind the other's lines.", "recon", [
    ["Board", `${TWO_BY_TWO} Each side marks four hexes within 8 hexes of the enemy's edge. ${HOME}`],
    ["Scanning", "End the movement phase within 3 hexes of a marked hex, or 5 with any probe, and stay in range for two full turns without attacking. A unit with a probe may attack. Line of sight is not needed, and infantry cannot scan."],
    ["Points", "100 for each hex scanned, less 50 for each the enemy scans."],
    ["Options", "+100: the other side lays four minefields of level 4 anywhere."],
    ["End", "When a side has scanned all four, or after turn 12."],
  ]),
  track("rescue", "Rescue", "Five pilots are down between two forces.", "rescue", [
    ["Forces", "Each side adds four Sleipnir APCs with foot rifle platoons for each lance."],
    ["Board", `${TWO_BY_TWO} One pilot in the middle and one halfway along each seam between two sheets. ${HOME}`],
    ["Picking up", `Infantry must spend a full turn at the crash site. ${CARRYING}`],
    ["Points", "50 for each pilot picked up and 50 for each taken off the board in an APC, four at most of each. Lose 50 for each you kill."],
    ["Options", "+100: the other side's APCs become Vargrs."],
    ["End", "When every pilot is safe or dead."],
  ]),
  track("secure-the-city", "Secure the City", "Hold the governor's building at the end of turn 8.", "secure-the-city", [
    ["Board", "A city with the governor's building in the middle. The attacker comes on from the south edge, the defender from the north."],
    ["Points", "100 each for a quarter and for half of the enemy crippled or destroyed. 200 for more BV than the enemy within 6 hexes of the building, crippled units not counted."],
    ["Options", "+100 to the attacker: the defender adds two Scorpions, two heavy wheeled APCs and four rifle platoons, crews 4/6 and infantry 4/8. +100 to the defender: the attacker adds four Warriors, crews 4/5, and two Karnovs with two rifle platoons each."],
    ["End", "After turn 8. If the attacker holds the building the governor is captured, otherwise the governor flies out."],
  ]),
  track("skirmish", "Skirmish", "Two forces meet and shoot.", "skirmish", [
    ["Board", `${TWO_BY_TWO} ${HOME}`],
    ["Points", "100 for each quarter of the enemy crippled or destroyed, less 50 for each quarter of yours."],
    ["Options", "+100: the other side adds up to four vehicles or infantry units worth a quarter of its BV."],
    ["End", "After turn 12."],
  ]),
  track("total-war", "Total War", "Nobody withdraws and the winner keeps the scrap.", "total-war", [
    ["Board", `${TWO_BY_TWO} Each side comes on from its own edge in turn 1.`],
    ["Points", "100 for each quarter of the enemy destroyed. Crippled units fight on."],
    ["Options", "+100: the other side has two Long Toms off the board."],
    ["End", "When one side is destroyed or gives up. The winner may salvage the enemy's units."],
  ]),
  track("safe-lz", "Spaceport 1: Safe LZ", "Land well away from the port and take the village on the road to it.", "spaceport-safe-lz", [
    ["Board", `${THREE_LONG} A settlement in the middle. The attacker starts within 3 hexes of the north edge, the defender of the south.`],
    ["Points", "100 each for a quarter and for half of the enemy's BV crippled or destroyed. 200 for more BV than the enemy within 6 hexes of the middle after turn 12, militia not counted."],
    ["Options", `${DROPSHIP} +200, attacker takes it: the defender adds a militia on the middle sheet, two Strikers, two Galleons, two rifle and two SRM platoons, which may hide. +50 each: light bad weather, dusk.`],
    ["End", `After turn 12. The side with more points may salvage what cannot move. ${DROPSHIP_LOST}`],
    ["Next", "If the attacker wins, go on to Spaceport Assault."],
  ]),
  track("hot-lz", "Spaceport: Hot LZ", "Skip the walls and land in the middle of the port.", "spaceport-hot-lz", [
    ["Board", `${THREE_LONG} The defender places five markers: one in the middle, the others at least 6 hexes from each other and from the edges. The defender starts anywhere and leaves by the south edge.`],
    ["The landing", "The attacker starts aboard a Union, which stays off the board unless the option brings it on. Before turn 1 its 'Mechs with jump jets may combat-drop. It can retreat only by going back aboard."],
    ["Markers", "At the end of a turn, one is yours if you have a unit within 3 hexes and the enemy has none. Port security does not count."],
    ["Points", "100 each for a quarter and for half of the enemy's BV crippled or destroyed. 200 for more markers than the enemy after turn 12."],
    ["Options", `${DROPSHIP} +200, attacker takes it: the defender adds two rifle and two SRM platoons, two heavy wheeled APCs and two Galleons anywhere. +50 each: light bad weather, dusk.`],
    ["End", `After turn 12. ${DROPSHIP_LOST}`],
  ]),
  track("spaceport-assault", "Spaceport 2: Assault", "Break through the wall and take the port.", "spaceport-assault", [
    ["Board", `${THREE_LONG} A hardened wall of level 3, CF 120, crosses the middle one; all south of it is the port. The defender starts inside, then the attacker within 3 hexes of the north edge.`],
    ["Fuel", "The defender places three tanks of level 1, CF 40, inside the port, 6 hexes or more from the edges. One that is destroyed does 30, 20 and 10 at 0 to 2 hexes."],
    ["Points", "Attacker: 100 each for a quarter and for half of the enemy's BV crippled or destroyed. Defender: 100 each for keeping a quarter and half of the attacker's BV from crossing the wall. 200 to the side with more BV in the port after turn 12, special forces not counted."],
    ["Options", "+200, defender takes it: the attacker hides two veteran rifle platoons trained against 'Mechs and two veteran SRM platoons north of the wall. +200, attacker takes it: the defender adds two emplacements of level 3, CF 60, armor 60, each with an AC/10 and 4 tons of ammunition. +50 each: light bad weather, dusk."],
    ["End", "After turn 12. If the defender wins, the attackers leave the planet."],
  ]),
  post("high-noon", "High Noon at HighWater", "A train robbery, a bank job and a duel, for new players.", "2021/12/27/high-noon-at-highwater-quick-start-version", [
    ["Forces", "Two mercenary companies, each with two lances of four introductory 'Mechs, 225 tons a lance at most, crews 4/5. One works for Santa Anna, the other for Hamilton. One lance plays the first mission, the other the second; any four that survive, repaired, the third. The most points over all three wins."],
    ["1. The land train", "Two map sheets, short edges touching, with a road down the row of hexes numbered 08; one side comes from the west, one from the east. After the movement phase of each turn the train, a tractor and four carriages, moves 5 hexes south, ramming what is in its way for a tenth of its tons times 5. Carriages 1 and 3 have an AC/10 to the left, 2 and 4 to the right, gunnery 4."],
    ["Shooting at the train", "Hits strike the side they come from, with no location roll. Armor and structure: tractor (90 tons) front 34 and 9, sides and rear 30 and 9; each carriage (30 tons) front 22 and 3, sides 15 and 3, rear 10 and 3. A carriage that is destroyed stops, with all behind it."],
    ["Points for the train", "8 turns. 100 for silencing all guns that face your edge; 100 for each destroyed carriage where you have more tons of 'Mechs in or next to it."],
    ["2. The bank", "Two map sheets, long edges touching. The bank is a heavy building of level 1, CF 90, in the middle of a small town. An UrbanMech with half its armor, crew 4/5, stands 4 hexes north and another 4 hexes south, and goes for the nearest 'Mech; your opponent moves the one on your side."],
    ["The vault", "A 'Mech in the bank's hex that fired no arm or torso weapon may lift it in the physical phase with a piloting roll: +1 for each damaged shoulder, arm or hand actuator, +5 for a missing arm. It then only walks and fires no arm or torso weapons but rear ones. It may hand it over with the same roll. An enemy may grab it: both roll, and the better success has it. It drops when the 'Mech falls."],
    ["Points for the bank", "8 turns. 100 each for making the UrbanMech on your side withdraw, for having lifted the vault, and for holding it at the end; 200 for leaving with it by your own edge."],
    ["3. The duel", "Two map sheets and a few buildings. Santa Anna's Wolverine WVR-6R stands 4 hexes south of the middle, Hamilton's Shadow Hawk SHD-2H 4 hexes north, each with its four hired 'Mechs in line, two on either side, a hex apart. The two only leave if they must withdraw."],
    ["Points for the duel", "On the enemy's leader: 100 each for half the armor of one location, for internal damage to a torso and for a forced withdrawal; 200 for destroying it or killing the pilot. It ends when one is destroyed or flees."],
  ], "The blog also has a longer version with campaign costs, salvage and repairs, a sheet to print, and secret cards for the duel."),
  post("hpg-havoc", "HPG Havoc", "Two to eight players, all against all, for one professor.", "2026/10/08/hpg-havoc-a-battletech-scenario", [
    ["Forces", "Each player: 3 to 6 'Mechs worth 8,000 BV, from one faction's list for 3152, one of them from any other. Each also gets a Maxim II hover tank, crew 4/5, and a foot platoon with automatic rifles."],
    ["Board", "Four map sheets, two by two, with an HPG station in the middle. The professor is on its second floor."],
    ["Setting up", "Each player takes an outside edge of one sheet, the loser of the roll first. Or write them down in secret: two may then come from the same one."],
    ["Taking the professor", "Infantry alone with the professor in the hex takes charge of them. A 'Mech with hands that has not used that arm or made a physical attack may pick them up in the physical phase with a piloting roll, even from a platoon."],
    ["Carrying", "The arm is then of no other use. A 'Mech that falls, shuts down, loses the hand or arm or has its pilot knocked out drops the professor a hex away. A 'Mech without hands may lead them, 1 hex a turn. Nobody may shoot at them."],
    ["Winning", "Take the professor off the board."],
  ]),
  post("urbie-derby", "Urbie Derby", "UrbanMechs only, dropped onto one map to fight over a trinket.", "2024/04/24/urbie-derby", [
    ["Forces", "One UrbanMech UM-R60 each, gunnery 2, piloting 3. Or deal out other models at random, with the skills on the page that even them out."],
    ["Board", "One map sheet with the prize on it."],
    ["The drop", "In turn 1 everyone writes down a hex and starts above it at altitude 3. Falling 'Mechs fire at +3 and are hit at +5. At the end of the turn roll piloting: on a failure land 1D6 hexes away and fall as many levels as you failed by. A pilot knocked out on the way down is lost with the 'Mech. If two land in one hex, the later falls on the earlier."],
    ["The prize", "End your turn on it to pick it up. If you fall, it lands a hex away in that direction."],
    ["Points", "1 for each turn you end with the prize, 1 for each UrbanMech you destroy. A destroyed one drops in again next turn with its score back at 0. The best score anyone reached wins."],
  ]),
  post("outreach", "The Battle of Outreach", "Waco's mercenaries against Wolf's Dragoons, for a table full of players.", "2023/03/28/the-battle-of-outreach", [
    ["Forces", "Each player: exactly four 'Mechs, and up to four vehicles, infantry or battle armor units, 7,000 BV in all, standard rules only, from the Civil War era lists of the side played, one unit from any other. Regular or veteran crews; then improve every skill by 1 for free."],
    ["Commander", "Each player names one, up to elite, with pilot abilities by skill. It gives +2 to initiative while it fights."],
    ["Board", "Six map sheets. In the middle a round building of 7 hexes or more, height 4, the Hiring Hall. Place one point for each Dragoon player 10 hexes from the middle, evenly around it."],
    ["Setting up", "The Dragoons' side first, within 5 hexes of the middle. Then the attackers, at least 16 hexes from it."],
    ["Points", "Each turn, the side with more BV within 3 hexes of a point scores 1. If the attackers have more BV within 6 hexes of the Hall, they score 2 more. Units shut down, crippled or without a conscious crew do not count."],
    ["End", "At a time agreed on. The most points wins."],
  ], "The page also has the organizer's rules for the day and a set of changed pilot abilities."),
  post("redemption-pass", "Redemption Rift 1: The Battle of the Pass", "A Dragoon star and its hovertanks against a militia dug in on the highway.", "2020/07/05/redemption-rift", [
    ["Dragoons", "Guillotine IIC 2 and Hellstar, crews 2/3; Pack Hunter 4, Linebacker A and Linebacker Prime, 3/4; five Regulator IIs and five close-support Donars, one of each 3/4 and the rest 4/5."],
    ["Militia", "A BattleMaster BLR-2G, crew 2/3, a Shockwave SKW-6H, a Griffin GRF-6S and a Rook NH-2; eight armed ForestryMechs; a Morgan, two Marksmen, two Brutuses, a JES III, four Strikers, four Condors and two SM1s."],
    ["Board", "Six map sheets, two wide and three deep: woods, hills and a four-lane highway from north to south. The Dragoons start within 3 hexes of the south edge, the militia anywhere on the middle or northern sheets."],
    ["Points, Dragoons", "300 for a quarter of the enemy's BV, 600 more for half, 300 more for three quarters before it gets away. 50 for each 'Mech (150 at most), 10 for each ForestryMech (50 at most), 100 for the BattleMaster and 100 for taking its colonel alive."],
    ["Points, militia", "300 for a quarter, 600 more for half, 300 for getting a quarter of its force off the north edge, 50 for each 'Mech (200 at most), 100 for the Guillotine and 100 for its colonel alive."],
    ["Option", "+500 to the Dragoons: the militia may start hidden in the woods."],
    ["Special rules", "The militia retreats north at half its BV. Its ForestryMechs have -2 on attacks with their saws. A colonel who ejects stands behind the 'Mech with 1 MP; an enemy that ends in that hex takes the colonel prisoner, a friend picks the colonel up."],
  ], "It follows a novel by Jason Schmetzer. The page has its story and all the crews."),
  post("redemption-forest", "Redemption Rift 2: The Forest of Marv", "Five OmniMechs on a forest road walk into an ambush.", "2020/07/10/redemption-rift-scenario-2", [
    ["Dragoons", "Ebon Jaguar B, crew 2/3; Summoner, Stormcrow, Grendel and Timber Wolf, all Prime, 3/4; five points of laser Elementals, 3/5, riding on them."],
    ["Militia", "An Atlas AS7-K, crew 2/3, a Catapult CPLT-C5A, 3/4, a Blade BLD-7R and a Thunderbolt TDR-10S; six armed ForestryMechs, which may start with clubs; a Marksman M1A, six Galleon GAL-103s, four tracked APCs, and ten foot platoons: six with SRMs, two with flamers, two with rifles. All 4/5, the infantry 4/8."],
    ["Board", "Four map sheets of heavy woods, two by two, with a road from east to west. The Dragoons start within 3 hexes of the west edge. The militia may hide in any woods or rough."],
    ["Artillery", "The militia has two Long Toms three sheets away, for 6 turns."],
    ["Points, Dragoons", "100 for each 'Mech, 25 for each ForestryMech, 100 if all five OmniMechs come through, 150 for three quarters of the enemy's BV before it can retreat."],
    ["Points, militia", "100 for each OmniMech, 50 for each point of Elementals, 150 for leaving with a quarter of its BV once it is down to half."],
    ["Option", "+200 to the Dragoons: the militia has +2 on initiative."],
    ["Retreat", "At half its BV the militia leaves by the north or south edge. Crews of crippled units eject."],
  ], "It follows a novel by Jason Schmetzer. The page has its story and all the crews."),
];
