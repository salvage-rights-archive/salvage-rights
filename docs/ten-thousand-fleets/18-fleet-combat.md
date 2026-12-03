# Ten Thousand Fleets — the fleet layer

Status: **built, 2026-12-01**. The capital-ship rules from `01-game-design.md` §3, in code, with a board to play them on
at `…/tacticalis/fleet`. Reference only for the fiction: `12-units-and-formations.md` (formations, ships named as units)
and `11-setting-reference.md`.

## What the table said, and what is now code

| Rule (`01-game-design.md`) | Where it lives | Notes |
| --- | --- | --- |
| "One tonne yields four thrust points" | `rules/fleet.ts` `THRUST_PER_TONNE`, `thrustOf`, `burnThrust` | A carrier with 40 t of fuel has 160 points for the battle; the tank never goes below zero |
| "Each section has an AV and a breach count" | `rules/fleet.ts` `warshipFor` | A hull's sections are the arcs its record carries — six for a destroyer or ark, the simplified three for a record built that way |
| "A section is destroyed by three breaches" | `BREACHES_PER_SECTION`, `capitalHit` | Breaches accumulate per section; the third takes it |
| "A penetrating hit rolls on the capital critical table: weapons bay, hangar, reactor, bridge, fuel, point defence, spinal mount" | `CAPITAL_CRITICALS`, `capitalCriticalFor` | 2D6, one row per system, the spinal mount the rare 11–12 |
| "A ship is lost when the reactor or bridge is destroyed, or when the fore section and two others are gone" | `shipLost` | The two loss conditions are separate and both are tested |
| "Lock is a Piloting (sensor) test against the target's ECM" | `sensorLock` | The table's own 2D6 check, target 8 + ECM − Piloting |
| "Missiles need a lock at launch and again at impact" | `contact/fleet.ts` `launchSalvo` | A failed impact lock burns the salvo out; the lock is not spent on the launch |
| "Point defence fires in the Knife band, once per incoming salvo" | `interceptSalvo`, `pointDefenceRating` | One roll per salvo, the turrets' rating against the missile's |
| "A carrier group is one carrier, two to four escorts … and a wing" | `squadronFor` | A squadron is a flagship and its escorts in line or screen — a deployment order, not a combat modifier |

**The judgement this layer makes, stated plainly.** The document says point defence "uses the same AP/AV maths against
the missile's AV". Expressed as this game's single mechanic that is a 2D6 check at 8 + the missile's rating − the turrets'
rating, clamped to 2–12, and the turrets' rating is their weapon rating plus one per extra mount. That is a reading, not
a quotation; if the table wants different numbers, `interceptSalvo` is the one place to change them.

## The board

`ui/FleetPage.tsx` runs the *Galba* (carrier) and the destroyer *Verina* against a Torean ark at 150,000 km — one light
second, which is the naval laser's reach. Every hull shows its sections, armour value, breach pips, thrust left and point
defence; the orders are take a lock, fire the naval laser, launch a capital salvo, burn four thrust. Every order draws
one answering shot from the ark — its own lock, then its naval laser at the first blue hull still fighting — so the
board teaches what a hit costs to take as well as what it costs to give. The log is the signals list, and the action
ends when a side has lost its hulls.

Three sample records were added or adjusted for it: `iss-destroyer` (15,000 t, six arcs, a naval laser and two point
defence mounts), `torean-ark` (300,000 t, the hive-ship ratio the design document gives), and 40 t of fuel on the
carrier so its tank is a real number.

## Gates, and why naval battles happen there

Professor DeVault's ch. 45 lecture is the cleanest statement of the setting's naval logic, and it belongs in front of a
table:

- **Every engagement in space is voluntary.** Space is vast enough that one fleet can always avoid another. In the hours
  an attacker needs to burn in from the gate, a defending squadron can leave.
- **Ceding ground is a strategy, not a defeat.** "It is not incumbent upon us to defend a planet, strategically, unless
  there is more to be gained by such a defense than by ceding the territory."
- **Gates are the exception.** Because faster-than-light travel is constrained to fixed points in each system, a defender
  willing to risk damage to the gate can hold it — and the system — against any incomer. That is the only reliable way to
  bring a naval force to battle without its consent, which is why blockades and gate assaults are the set-piece fight.
- **Three ways around it.** DeVault counts "no less than three potential enemies" who could warp in and then hold our own
  choke points: the **Black Raptor Fleet**, which kept its warp drives; the **Na'xir**, with no indication they use gates
  at all; and the **Singularity**, which cannot build gates and may have gone back to warp research.

**What a gate looks like, and what crossing it costs.** Ch. 91 is the only close look at one: a roughly square
frame more than a **hundred metres** on a side, wide enough for a carrier, held on station at the L2 point by
automatic vectoring thrusters against drift and debris, and lit by lines of deep purple and indigo that pulse
like waves of plasma poured through glass pipes — each one as thick as a tree trunk at that scale. Automatic
shades come down over the windows for the crossing, because the transit runs through a dimension whose light the
eye cannot take: a headache if you are lucky, and vomiting for anyone who reads the signals anyway.

For a scenario: a gate fight is the default; anything else needs a reason to stand — a world that must be held, a convoy
that cannot run, or an enemy with warp. The same logic makes a defence of Vidako's orbital elevator or a carrier group's
arrival a decision rather than a formality.

## What is not built

- **Vectors.** Ships hold a range, not a position, velocity or heading; there is no map, no facing choice, and every
  shot strikes the fore section because both sides are closing. The document's "vectors, lock, point defence" scenario
  is only two thirds taught.
- **The rest of the ark's firepower.** The ark has four naval lasers and six capital missile racks; it answers with
  one laser a turn. Its salvos are not launched at the player, and repairs, damage control and engineering are absent.
- **Formations as orders.** `squadronFor` records line or screen for display; nothing yet says what a screen changes.
  The fiction's formations (Home Fleet, Fifth Imperial Fleet, the ark-fleets) are order-of-battle names, and this layer
  does not invent bonuses for them.
- **The transition to boarding.** A carrier launching 'Mechs and marines in the knife band, and the orbital-assault
  scenario that hands a space battle to a ground one, are still described rather than built.
