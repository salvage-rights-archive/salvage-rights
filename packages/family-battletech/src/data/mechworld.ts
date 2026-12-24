// Mechworld (battletech.hagelpilot.de), a German online league of BattleTech chapters from 2005 to 2006, still online. The wording here is ours, from its German and English
// pages, with links to them. Its map sheets are for private use only, so they stay in its files. Its four units are files our import reads (data/archaeology-leads.ts).
import type { HexapodRule } from "./hexapod";
import type { SiteRules } from "./site-rules";
import type { SiteScenario } from "./site-scenarios";

export const MECHWORLD_ID = "mechworld";
const MAKER = "Mechworld";
const SITE = "http://battletech.hagelpilot.de/";
const DOWNLOADS = `${SITE}?display=cms&subdisplay=display&CMS_Id=1`;

const rule = (title: string, text: string, ours?: string): HexapodRule => ({ letter: "", title, text, ...(ours === undefined ? {} : { ours }) });

export const MECHWORLD_RULES: SiteRules = {
  id: MECHWORLD_ID,
  maker: MAKER,
  name: "Support vehicles that support, engineers and salvage",
  line: "Work for APCs, MASH trucks, bridgelayers, coolant trucks and engineers, with salvage and duel rules, by the German league Mechworld.",
  credit: "These are the house rules of Mechworld, a German league, for the Master Rules, Revised. The league calls them suggestions: what the players agree on at the table comes first. The site is still online, so the wording here is ours, from the German, and its pages are linked below. You play these at the table: the map board does not use them.",
  pages: [
    ["Rules for 3025, in German", `${SITE}?display=public&subdisplay=rules&T_Id=1&index=no`],
    ["Rules for 3067, in German", `${SITE}?display=public&subdisplay=rules&T_Id=6&index=no`],
  ],
  rules: [
    rule("Destroyed, wrecked or salvage", "Destroyed units leave the board and nobody gets them: a 'Mech with no structure left in the center torso or with three engine hits, or a vehicle with no structure left in a location (a VTOL's rotor does not count). A wreck leaves the board too, but is salvage: a 'Mech without a cockpit or a head, or one that can neither stand up nor shoot lying down, a vehicle whose crew was killed, or a hovercraft or VTOL stopped over water."),
    rule("What the winner may take", "All wrecks, and every unit that cannot leave the field on its own: a 'Mech with two gyro hits or no legs, or a vehicle that cannot move. An unconscious pilot gets three tries to wake up after the battle, and a 'Mech lying down on one leg three tries to stand. If they fail, the unit is salvage too."),
    rule("Support vehicles", "They count as units for initiative. They make no physical attacks and shoot only when someone has shot at them. They do not block enemy movement but count for stacking. They may not come back once they leave the board, and cannot spot unless their rule says so."),
    rule("APCs", "An APC may load or unload one platoon a turn, at the end of its move and for 1 MP, even when it cannot move. Infantry counts in full tons, whatever its losses."),
    rule("MASH truck", "If it ended its last move next to a unit with an unconscious pilot, or beside an unconscious crew in the same hex, and stays there this turn, the pilot gets +2 on the roll to wake up. If only waiting would wake them, they wake at the end of the turn. The bonus stays if the truck is destroyed that turn."),
    rule("Bridgelayer", "It lays a bridge with CF 45 in the water hex in front of it, which holds 90 tons. Several can lay bridges in a line across a river. At least one end must touch land."),
    rule("BattleMech recovery vehicle", "It takes up to two units that cannot move, of 100 tons together, from its own hex or the next one on the same level. That takes the rest of this turn and all of the next, without moving. With more than 30 tons aboard it moves at two thirds of its speed. If the enemy wins, what it carries is the enemy's, unless it left by another edge than theirs. If its owner loses, enemy units aboard go back."),
    rule("Coolant truck", "It has three hoses: a light or medium 'Mech needs one, a heavier one two. A 'Mech that ends its move next to it connects for the rest of the turn and can do nothing else. After that it loses up to 10 more heat a turn, but is an immobile target. The truck's flamers can fire coolant if you say so first: a hit cools the target by 2 points or puts out a fire."),
    rule("Mobile headquarters", "Its owner gets +1 on the initiative roll while it is on the board. A second one adds nothing."),
    rule("Swiftwind scout car and Hi-Scout drone carrier", "The Swiftwind may spot. The carrier has three Pathtrack drones. Two or more of them that see a target from different hexes spot for one unit's indirect fire, without a penalty; one alone cannot. Enemy ECM switches a drone off, and all go off if the carrier is destroyed or leaves. The carrier and its drones move as one unit."),
    rule("Engineering vehicle", "In two turns without moving it digs a position in its own hex, on level ground, with CF 25 all around. Going in costs 1 MP more. Hits on a 'Mech's legs go to the position instead. A vehicle inside can be hit only in the turret and fires only turret weapons. Damage beyond the CF is lost, and partial cover does not add to it."),
    rule("J-27 ordnance transport", "Write down which weapon each ton of its ammunition is for. It fills one bin a turn, from one full ton, and what does not fit is lost. The unit must shut down, as you say the turn before, with the J-27 in the hex behind it. It may start again in the Heat Phase. A hit on the J-27, or on the unit's back, sets off the ton for both of them at full damage. A trailer carries more but does not load faster."),
    rule("Combat engineers", "A motorized platoon has gear for two jobs, and is then plain motorized rifle infantry. A job takes whole turns without moving or shooting. Pauses are allowed, and all is lost if the platoon dies before the end. Each further platoon takes one turn off, down to one. Charges go off in the Weapon Attack Phase of the next turn or later, once the engineers have left the hex."),
    rule("Engineers: ground", "One turn each: cut heavy woods to light, or light to rough; clear a minefield in the next hex; blow up a road, which becomes rough; or blow up a dug-in position in or next to their hex, for 1 point of damage for each trooper. Clearing rough takes one turn and rubble two. A unit in the hex when a road, rough or rubble goes up takes 5 points."),
    rule("Engineers: bridges and buildings", "A bridge takes two turns. It is gone, the hex below becomes rubble, and units on it take 5 points and fall. A building takes one turn for each three levels, and 1, 2, 3 or 4 more if it is light, medium, heavy or hardened. If it has six levels or more, the hexes around it become rubble too, and units there take a tenth of its CF for each level above the fifth, in groups of 5."),
    rule("Combat drop", "Only 'Mechs and battle armor can drop. A 'Mech makes a Piloting Skill Roll, battle armor needs 4 or more on 2D6. On a miss, it falls as many levels as the roll was short: a tenth of its tonnage in damage, times the levels plus 1. If that is more than the CF of a building it lands on, the building falls and its levels are added."),
    rule("Raven RVN-1X", "It spots for indirect LRM fire without the +1, and artillery it spots for gets -2 to hit. Its SRM 6 gets +1 on the cluster table. Hidden units it passes or stops near, closer than 4 hexes, are found, except infantry and units under water, and may not move any more that turn."),
    rule("Clubs, hatchets, swords and roads", "Against a 'Mech standing on the same level, a club, hatchet or sword uses the punch table. In 3067 a sword's base to-hit number is 3. On a road, work out a wheeled or tracked vehicle's flank speed from its raised cruising speed: 4/6 becomes 5/8."),
    rule("Heavy lifter over the battle", "The Planetlifter can bring 70 tons of 'Mechs and vehicles, or 20 tons of infantry, with piloting 5. It lands straight down, or along six hexes in a line on one level. Troops unload the turn after it lands and act the turn after that. Jump infantry and paratroopers can be dropped on a hex and those around it; if the roll fails, all of them scatter as artillery does."),
    rule("Heavy lifter: fuel and fire", "Up to turn 10 it can land and take off straight up. From 11 to 15 only one of the two. From 16 to 20 it can use a strip for both, or land straight down and stay. From 21 to 30 it can only land on a strip and stay; dropping troops still works. In flight it is seen by all and hit at +2. While it unloads it is immobile, and on 5 or 6 on 1D6 a hit strikes the troops instead."),
    rule("Zellbrigen in 3067", "Only 'Mechs are bound, unless you agree on more. The winner of a 2D6 roll challenges first, aloud, not by shooting. You may refuse another weight class while others are free. In a duel: no help from outside, no physical attack while a weapon still works, no aiming at the head, no shots at the unconscious, no area weapons and no flight. Three turns out of sight end it."),
    rule("Hegira and dezgra", "Offer a helpless foe, without weapons, ammunition or a leg, the way out. The 'Mech goes with them unless you claimed it as isorla in the challenge. Whoever breaks a duel is dezgra, and everyone may shoot at them, their own side too. A second offense, or any use of TAG, C3 or area weapons, opens the battle to all."),
    rule("Arrow IV duel missile, 3067", "Clan only, in full tons, and only in a duel. It is fired directly: 7, 14 and 21 hexes, minimum 3, 10 heat. It hits with two shells of 10 points each. ECM, TAG, Narc and targeting computers do nothing for it or against it. Its Battle Value is that of standard ammunition."),
  ],
};

export const MECHWORLD_SCENARIOS: readonly SiteScenario[] = [
  {
    id: "mechworld-hesperus",
    site: MECHWORLD_ID,
    maker: MAKER,
    name: "ComStar's raid on Hesperus II",
    line: "Two linked battles in 3028: slip past the patrols, then storm the tunnel to the power plant.",
    url: DOWNLOADS,
    pages: [["Mechworld's downloads, with the campaign in English", DOWNLOADS]],
    parts: [
      ["The forces", "ComStar punishes the Lyrans for raids on its worlds, and strikes at the power plants of the 'Mech factories, not at the factories. Each side has 18 'Mechs with 3025 technology, about 15,000 Battle Value. The Lyrans split theirs into the lances Red, Green and Blue and a reserve of six."],
      ["1. The canyons: setup", "Twelve maps, two wide and six long. ComStar comes in from the south with all 18 'Mechs and three Packrats, which have no weapons but ECM that keeps the raid secret. The Lyrans set up anywhere: Red lance, and a Griffin GRF-1N and two Commandos COM-2D of Gold lance."],
      ["1. Turns", "The side with more units moves its extra ones first. Then both take turns, beginning with the side that lost the initiative."],
      ["1. Goals", "ComStar wants as many 'Mechs as it can off the north edge by the end of turn 10, and at least one Packrat must stay while its 'Mechs that can move are on the map. The Lyrans hold them up and hunt the Packrats. ComStar 'Mechs still there after turn 10, and the Lyrans of this battle, miss the next one."],
      ["What the Packrats decide", "None destroyed: no help for the base. One: two off-board Long Toms, and Green lance from any edge on turn 7. Two: the same, but Green lance on turn 4. All three: also Blue lance on turn 7, and two Lyran 'Mechs may start hidden anywhere."],
      ["2. The base: setup", "Nine maps, three by three, with the walled base in the north and east. ComStar comes in from the west with what got through, without repairs or new ammunition. The Lyrans set up their reserve and two Zeus ZEU-6S anywhere."],
      ["2. Goals", "ComStar wins when 225 tons of its 'Mechs have gone down the tunnel and off the map by the end of turn 10, when the blast doors close. The Lyrans may not go into the tunnel, whose three hexes lie two levels down."],
      ["2. The base", "The wall is two levels high, CF 150. A 'Mech may jump over it but not stand on it or climb it, and can walk through where it is rubble. The large turret, CF 100, is two levels high, has two AC/10s and fires all around. The small ones, one level, have two large lasers and cannot fire at the tunnel's entrance. The buildings are hardened, CF 150, and all ground inside is paved."],
      ["2. Trench, bridge and guns", "The trench is two levels deep. Leaving it takes a Piloting Skill Roll, and a second one to stay on your feet if that fails. The bridge has CF 150, 'Mechs can pass below it, and Lyrans may not shoot at it. The Long Toms have no targets set in advance and may not fire into the base. A 'Mech may move through an enemy's hex for 1 MP more."],
    ],
    ours: "By Stephan Ludewig for the Mechworld league. The site's file has the maps to print, for private use, and markers for drawing the order of moves in place of initiative.",
  },
  {
    id: "mechworld-bithinia",
    site: MECHWORLD_ID,
    maker: MAKER,
    name: "The last train from Bithinia",
    line: "Stop a monorail with the prototypes of a new Cataphract, behind a mined river, by turn 12.",
    url: DOWNLOADS,
    pages: [["Mechworld's downloads, with the campaign in German", DOWNLOADS]],
    parts: [
      ["The story", "House Liao builds a new Cataphract in a secret plant on Bithinia, until reporters film a test. The plant is being cleared by monorail when the raiders land: House Marik, or the St. Ives Compact."],
      ["Setup", "Three maps in a column: a basic one, Open Terrain 1 and Open Terrain 2, with the plant and a river laid on top. Liao sets up first, anywhere, with 6,000 Battle Value, and may hide every unit, in the buildings too. The raiders come in from the south with 10,000. Neither side has fighters."],
      ["Goal", "The raiders win if, on turn 12, at least 60 tons of their 'Mechs or vehicles block hex 1501 of Open Terrain 2, where the train must pass. If not, Liao wins. Liao's units must keep out of hexes 1501 and 1502 on turns 11 and 12. A unit in 1402 can always shoot at one in 1501."],
      ["Mines", "Liao hides ten. When an enemy 'Mech or vehicle enters a mined hex, roll 2D6: on 7 or more the mines go off for 20 points, in groups of 5. Liao's own units cross safely. Roll in secret, and now and then for nothing."],
      ["The plant and the bridge", "Both sides want the buildings whole. They are hardened, CF 150, cannot be aimed at, and stray hits do nothing. A unit that ends up in one leaves by the side it came in. You may shoot at units hidden inside. The bridge is hardened too, CF 250 for each hex, and engineers may blow it up."],
    ],
    ours: "By Stephan Ludewig for the Mechworld league, played in August 2006. The site's file has the sheets of terrain to lay on the maps, which are only for playing it. The league's rules for engineers are under Fan rules. The prize was the Cataphract CTF-1XA, which its site gives as a file our import reads.",
  },
];
