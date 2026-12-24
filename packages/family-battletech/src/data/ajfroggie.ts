// The table rules of Froggie's BattleTech page, still online. The wording here is ours, with a link to every page. Its 'Mechs are files our import reads, so the site's
// page links them (data/archaeology-leads.ts); three it gives as text only are built (data/live-mechs.ts).
import type { HexapodRule } from "./hexapod";
import type { SiteRules } from "./site-rules";

export const FROGGIE_ID = "ajfroggie";
export const FROGGIE_SITE = "http://www.ajfroggie.com/battletech/";

const rule = (title: string, text: string, ours?: string): HexapodRule => ({ letter: "", title, text, ...(ours === undefined ? {} : { ours }) });

export const FROGGIE_RULES: SiteRules = {
  id: FROGGIE_ID,
  maker: "Froggie's BattleTech Page",
  name: "Fighter missiles, armed JumpShips and MechBall",
  line: "House rules for AeroTech 2, new weapons and engines, and football with 'Mechs.",
  credit: "These are from Froggie's BattleTech Page and its archive of the rec.games.mecha newsgroup. They are Froggie's own unless a rule names another writer. The site is still online, so the wording here is ours and the pages are linked below. You roll these at the table: the map board does not use them.",
  pages: [
    ["Fighter rules and equipment", `${FROGGIE_SITE}at2/at2-optional.htm`],
    ["Aerospace missiles", `${FROGGIE_SITE}at2/at2-missile.htm`],
    ["Refueling", `${FROGGIE_SITE}at2/at2-refueling.htm`],
    ["Ship components", `${FROGGIE_SITE}at2/at2-comp.htm`],
    ["Escape pods and lifeboats", `${FROGGIE_SITE}at2/escape-lifeboat.htm`],
    ["Smallest crews", `${FROGGIE_SITE}at2/at2-crew.htm`],
    ["Capital weapons on DropShips", `${FROGGIE_SITE}at2/navwep-drop.htm`],
    ["Other K-F drives", `${FROGGIE_SITE}at2/kf-drives.htm`],
    ["Omnimech Refit Kit", `${FROGGIE_SITE}rgm/omni-refit-kit.htm`],
    ["Cheap fusion engines", `${FROGGIE_SITE}rgm/cheap-fusion.htm`],
    ["Compact LRMs", `${FROGGIE_SITE}rgm/compact-lrm.htm`],
    ["Continuous Beam PPC", `${FROGGIE_SITE}rgm/cb-ppc.htm`],
    ["Dead Eye lasers", `${FROGGIE_SITE}rgm/dead-eye-laser.htm`],
    ["Athena Fire Control System", `${FROGGIE_SITE}rgm/athena-fcs.htm`],
    ["Spear", `${FROGGIE_SITE}rgm/spear.htm`],
    ["MechBall", `${FROGGIE_SITE}rgm/mechball.htm`],
  ],
  rules: [
    rule("High-G cockpit", "5 tons and 400,000 C-bills, for any fighter; in a conventional one it is the control weight too. Blackout rolls and others caused by high G are at -2."),
    rule("Dual cockpit", "5 tons and 400,000 C-bills. With both crew alive, Control, Piloting and Gunnery Rolls are at -1. Without the pilot, Control and Piloting Rolls are at +1. Without the gunner the pilot has no bonus in a turn of firing, and Gunnery Rolls are at +1. A cockpit hit wounds both."),
    rule("Rear turret", "2 tons and 100,000 C-bills, for an aerospace fighter. Its own gunner fires the rear weapons at -1. A critical hit on a rear weapon or the engine also wounds that gunner, who dies at the fourth. After that the pilot fires them at +1. On an OmniFighter it is fixed, never a pod."),
    rule("V/STOL equipment", "A tenth of the craft's weight, at 40,000 C-bills a ton, for fighters and aerodyne small craft. It lands and takes off like a spheroid DropShip: 5 thrust to land, 10 to take off, and Safe Thrust of 3 or more. Flying slowly on it needs a Control Roll every turn, or it drops a level. It is lost once engine hits bring Safe Thrust under 3."),
    rule("A fighter with two engines", "An aerospace engine for space and high altitude, and a conventional one for low altitude, each paid for in weight. A turbine weighs twice a fusion engine. Thrust Points double on the way down and halve on the way up."),
    rule("Armor for fighters", "Light and heavy ferro-fibrous fit fighters, small craft and DropShips. With heavy, a wing carries 3 weapons at most. Laser-reflective armor halves laser damage. Gauss rifles do half as much again to it, and crashes, rams and physical attacks double."),
    rule("Bombs and missiles inside", "An OmniFighter may give pod space to bombs and missiles, and a designer may give any fighter weight for them. Each takes 1 ton, an Arrow IV 5 and a torpedo 3. The usual number per fighter still holds, but they do not slow it."),
    rule("What a bomb costs", "10,000 C-bills for high explosive or inferno, 20,000 for cluster, laser-guided or FASCAM, 30,000 for Arrow IV, 50,000 for a TAG pod you can use again."),
    rule("Fuel pods", "One takes the place of a bomb and holds half a ton: 40 Thrust Points, or 80 for a conventional fighter. It is burned first and may be dropped. An empty one costs 10,000 C-bills."),
    rule("Missiles: how many", "One for each 10 tons of a fighter, or each 40 tons of an aerodyne small craft. With bombs too, a missile counts as two bombs."),
    rule("Missiles: firing", "Say so at the end of the Movement Phase. The target is in the front arc and in sight. Each missile makes 5 heat, and nothing else fires that turn. Both sides make a Control Roll, a DropShip at -2 and a WarShip at -4, and the difference changes the to-hit number. Then roll to hit. A target that does not fire may evade, for +2 to its Control Roll."),
    rule("Missiles: shooting them down", "Each point defense or anti-missile system in the arc may try for one missile, on 6 or more on 2D6. A torpedo takes two such hits. After one it attacks at +1 and does half damage."),
    rule("Dumb-fire missile", "Damage 40, or 4 capital. +2 to hit. Range 6/12/18/24. It alone may be fired along with other weapons. 40,000 C-bills.", "The page prints long range as 15 to 18, which leaves out 13 and 14. We read it as 13 to 18."),
    rule("Heat-seeking missile", "Damage 25, or 2 capital, and only at the target's rear. -1 to hit, and 1 more for every two engine hits the target has. Range 5/9/13/17, but not under 3 hexes. 80,000 C-bills. A 'Mech on the ground with 15 or more heat is at -2 instead."),
    rule("Image-recognition missile", "Damage 20, or 2 capital. -2 to hit, and range costs +1, +3 and +6 in place of +2, +4 and +8. Range 5/9/13/17, but not the next hex. 100,000 C-bills."),
    rule("HARM missile", "Damage 10, or 1 capital, and a hit destroys one weapon turret at random. -1 to hit a DropShip or larger with working weapons in that arc, +2 without, +4 against fighters and small craft. Range 5/10/15/20, but not the next hex. 100,000 C-bills."),
    rule("Friend-or-foe missile", "Damage 15, or 1 capital. It goes for the nearest enemy within 14 hexes, in any direction, on 5 or more and no Control Rolls. A friend with sensor damage counts as an enemy. 80,000 C-bills."),
    rule("Torpedo", "Damage 80, or 8 capital, and it takes three missile places. Only for targets of 500 tons or more. No Control Rolls. To hit: -1 to 2 hexes, 0 to 6, +2 to 10, +4 to 14, +6 to 18, +8 to 22, and +2 more against a DropShip. A hit rolls for a critical hit besides any other. 80,000 C-bills."),
    rule("Chaff pod", "It takes a missile place. Drop it against one missile from the side or rear: 7 or more on 2D6 makes it miss, or 9 for image recognition. It also works against Streak, ATM, Artemis and Narc missiles. 20,000 C-bills."),
    rule("Refueling", "Any small craft with refueling gear (5 tons, 50,000 C-bills) can do it. Both craft end a turn in one hex at the same speed and heading. Next turn both make Control Rolls, at -1 for each turn already spent trying. A miss by 1 or 2 means try again; by 3 or more they bump for 10 points each. Then 1 ton flows each turn, and letting go takes a turn. Attackers are at -2 against either, and a hit on the nose or the tanker's rear breaks the hose for 5 points. On 9 or more it also explodes for 20 to both."),
    rule("Bays by size", "'Mech or fighter: up to 50 tons in a 100-ton bay, up to 75 in one of 125. Vehicles: up to 25 tons in a bay of 25, 50 in 50, 75 in 75 and 200 in 200. The Universal Bay, 165 tons, changes in half an hour between one 'Mech, two light ones, one to four vehicles, 60 battle armor troopers, four platoons or 150 tons of cargo."),
    rule("Better ship systems", "Bridge: 1% of the ship in place of the usual one, +1 to all Control Rolls. Combat center: 0.5%, one more hit to destroy and -1 to hit until its first. Radar: 0.1%, or 2 tons for a fighter or a ship under 2,000 tons, twice the range and one more hit. Radio: 0.1%, +1 to Initiative while no crew are hit. Medical bay: 10 tons a bed, and each bed heals one box, one crew member or two troopers after a battle."),
    rule("Escape pods and lifeboats", "With its launcher: a pod for 4 weighs 5 tons and one for 10 weighs 8. A lifeboat for 6 weighs 7 tons and one for 16 weighs 10, and both can fly at 4/6. Pods keep people alive for 30 days, lifeboats for about three weeks."),
    rule("Smallest crews", "DropShip: 4, or 3 if civilian, and 1 for each 5,000 tons. JumpShip: 6 and 1 for each 20,000. WarShip: 45 and 1 for each 5,000. Add a gunner for every 6 standard weapons and for each capital one, 3 for a small craft or heavy fighter, 2 for a lighter fighter or a 'Mech, and 2 to 7 for a vehicle. One in five is an officer."),
    rule("Capital weapons on a DropShip", "In the nose only, and up to 30% of the ship's weight. The structure weighs 20% more, and the engine 0.5% more of the ship's weight for each point of thrust. Fire control is 5% of the capital weapons' weight, and 20% of any other nose weapons. When they fire, nothing else does. Each needs two crew."),
    rule("Light K-F drive", "Makes an armed JumpShip: the drive is 85% of the ship. It may choose its Structural Integrity, at 1/500 of the ship for each point, and carry a fifteenth of that weight in armor. The drive costs twice as much, and the crew is 8 and 1 for each 15,000 tons."),
    rule("Sub-compact core", "For WarShips: 65% of the ship, as tough as a compact core. All drive costs are times 3."),
    rule("Long-range K-F drive", "For JumpShips: 92.5% of the ship, and it jumps 40 light-years, or twice that with a lithium-fusion battery. All drive costs are times 2.5. The crew is 10 and 1 for each 15,000 tons."),
    rule("Omnimech Refit Kit (Mike Miller and Froggie)", "Turns a plain 'Mech into something like an OmniMech, one location at a time: 240 minutes each, at +2 to the technician's roll. Pods then take 60 minutes to swap. A pod in a torso has one slot at most, ammunition is in the same place as its weapon, and jump jets, hands and lower arms stay fixed. It costs 100,000 C-bills, 20,000 for each location and 10,000 for each ton of pod space."),
    rule("Cheap fusion engine (Mike Miller)", "Half as heavy again as a fusion engine, or twice as heavy in a vehicle. It takes four hits to destroy: 2 heat after the first, 5 after the second and 10 after the third. The price is the unit's tons, times the rating, times 50."),
    rule("Compact LRM (from an idea of Derrick Reeves)", "LRM 5, 10, 15 and 20 at 1.5, 3.5, 5.5 and 7.5 tons, with 1, 2, 2 and 4 slots and 4, 6, 8 and 10 heat. Minimum range 3, then 7/14/21. A to-hit roll of 2 jams it: clear it like a rotary autocannon and lose the salvo. A critical hit while jammed explodes for the launcher's size."),
    rule("Continuous Beam PPC (Mike Miller)", "9 tons, 4 slots, 15 heat, damage 10, minimum range 3, then 6/12/18. It is at -1 to hit. Or scribble with it: -3 to hit, and 3-point groups by the SRM 4 column, with no aimed shots or targeting computer."),
    rule("Dead Eye large laser (Ahab42)", "6 tons, 3 slots, 8 heat, damage 8, range 5/10/15. The Clan one has 2 slots and range 6/12/18. In dead-eye mode it only fires if it hits, so a miss makes 1 heat. In that mode each woods hex is 1 worse, infantry 2 and battle armor 1."),
    rule("Athena Fire Control System (Mike Miller)", "1 ton and 1 slot for each launcher, by the rules of Artemis IV. It gives -1 to hit in place of the better cluster roll. Changing a ton of missiles from Artemis takes 4 hours."),
    rule("Spear", "One to a 'Mech, by the rules of the hatchet. To hit is 5 and it does 1 point for each 10 tons. Every hit also rolls for a critical hit: at -4 from a light 'Mech, -3 medium, -2 heavy, -1 assault."),
    rule("MechBall", "Football, first played with a Savannah Master for the ball. Pass with both arms whole: Piloting at -1 to throw and +1 to catch. A handoff is -2 for both. To trip, tackle or push, both sides roll Piloting. The runner drops the ball on a failed roll. In a push the heavier 'Mech has -1 for each 15 tons, and losing by 5 costs one more hex. Nobody fires while they wrestle. By custom you fire only at the ball carrier, who may fire back."),
  ],
};
