# House rule: autorotation

When a helicopter loses its engine, the rotor keeps turning on the air rushing up through
it as the aircraft comes down. The pilot trades height for rotor speed, then spends that
speed in one flare just before the ground. It is not pretty, the aircraft glides about as
well as a brick, and it only works if there is somewhere to put it. But it works often
enough that every rotor crew trains for it, and a landing the crew walks away from counts.

This house rule is optional. A table switches it on in Play Options before the game; it is
off unless someone chooses it. It is Fan-made and offered in the current editions only.
It applies in Classic BattleTech play to VTOLs, including a rotor-wing vehicle in VTOL mode.

Code: `packages/family-battletech/src/maps/options/autorotation.ts`. The plain game's
engine-failure rule it builds on is in `packages/family-battletech/src/maps/vehicles.ts`.

## 1. What the canon rules already say

Total Warfare has no rule by the name, but its VTOL Engine Damage critical is autorotation
in all but name (p. 196):

- A landed VTOL whose engine is damaged cannot move for the rest of the game.
- A flying VTOL whose engine is damaged over a clear, paved, rough or building hex makes a
  Driving Skill Roll at +4. On a success it lands in that hex and is immobile. On a
  failure it is destroyed.
- Over any other terrain it is destroyed, with no roll.

The other ways a VTOL comes down give no chance at all. Rotors Destroyed destroys it
(p. 198), as does losing the rotor location to damage. Crew Killed crashes it (p. 194).
Tactical Operations adds nothing.

The canon rule is sound for open ground. It is harsh about the rest. Real crews put
aircraft into trees, onto soft ground and into water when nothing better is in reach, and
a fair share of those crews live.

## 2. The rule

**Engine failure in flight.** The VTOL autorotates. Its Driving Skill Roll depends on the
ground under it:

| Ground | Plain game | Autorotation | On a success |
| --- | --- | --- | --- |
| Clear, paved, rough or building | +4 | +4 | Lands, immobile |
| Woods | Destroyed | +7 | Lands in the trees, immobile |
| Mud | Destroyed | +6 | Lands, immobile |
| Water (any depth) | Destroyed | +6 | Ditches: the airframe is lost, the crew rolls to get out |
| Reef | Destroyed | +7 | Ditches: the airframe is lost, the crew rolls to get out |
| Cliff, cave or sea floor | Destroyed | Destroyed | No landing |

Every other modifier to the Driving Skill Roll still applies (pilot hit, flight stabilizer,
motive damage). A failed roll is a crash and the VTOL is destroyed.

Our reading of "clear, paved, rough": a road, a bridge, rubble, a crater, and sand, snow or
ice lying on clear ground count with them. This reading also applies without the house rule.

**The crew walks away.** When a VTOL is lost in a crash, its crew rolls 2D6:

| Cause | Roll needed |
| --- | --- |
| Failed autorotation | 7 or more |
| Rotor destroyed (critical or the location shot away) | 10 or more |
| Ditching, untrained crew | 9 or more |
| Ditching, crew trained in water egress | 6 or more |
| Crew Killed critical | No roll |

The rotor roll is harder for a reason. Autorotation needs a rotor. With the blades gone
there is nothing to slow the fall, and survival comes down to luck and a strong cabin.

A good ditching still isn't a rescue. A rotor craft is top-heavy, so it rolls over as soon
as it settles, and the cabin fills in the dark. The crew has to stay strapped in, keep a
hand on a reference point, wait for the roll to finish and the water to stop moving, and
only then unbuckle and pull out through an exit they can no longer see. Instinct says to
get out at once, and instinct drowns people. Crews who work over water learn it in a
dunker, a cabin mock-up dropped into a pool and flipped, and not every crew gets that
course. The option has a setting for trained crews. Scope it to one side or to chosen
units to train some crews and not others.

The crew roll is a setting of the option and can be switched off, leaving only the
landings. It matters most in a campaign, where a crew that lives flies again. The board
does not carry crews from game to game, so it reports the roll in the log for the
campaign to keep.

## 3. Units on a 'Mech sheet

A VTOLAM in VTOL mode is played on its 'Mech sheet, and its engine hits are 'Mech engine
criticals, so this rule does not touch it. A VTOLAM that loses its rotor already falls as a
'Mech and can keep fighting on foot (docs/fan-tro-transformables.md).

## 4. What the board does not play

- Crash damage to a VTOL that lands successfully: the roll is the whole cost.
- A ditched airframe floating for a turn or two: it is out of the fight at once, and the

  crew roll stands for the whole escape.
## 5. Alpha Strike and Aces

Alpha Strike already treats a powerless VTOL kindly. One reduced to 0" of Move by motive
damage while airborne crashes into the terrain below, takes 1 point of damage (critical
hits rolled as usual) and is immobilized; it is not destroyed (Alpha Strike: Commander's
Edition p. 51). The app now plays that canon crash on the Alpha Strike table and in Aces,
reading every VTOL as airborne, as the table tracks no elevation.

The house rule is a choice on the Alpha Strike table and on the Aces new-game page: Off,
On, or On with crews trained in water egress. With it on:

- **Ditching.** A VTOL that crashes in water ditches: the unit is lost and the crew rolls
  2D6 to get out, needing 9 or more, or 6 or more with the dunker course. The table has no
  map, so the players say whether it came down in water; the log tells them what follows.
- **The crew walks away.** When a VTOL is destroyed in the air, the app rolls for its crew
  and reports both readings: 7 or more on land, and the ditching number in water.

Code: `packages/family-battletech/src/rules/as-play.ts` (the crash and the crew roll),
`rules/as-table.ts` and `rules/aces-game.ts` (the choice copied onto every unit).
