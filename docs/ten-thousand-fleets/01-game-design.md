# Ten Thousand Fleets tabletop — game design plan

Status: design plan, 2026-11-30. The built ruleset in `packages/family-ten-thousand-fleets/RULES.md`
supersedes this draft's AP/AV terminology with weapon rating against defensive rating; the table
procedures here remain the design reference. Companion to
[`02-unit-construction.md`](02-unit-construction.md) and [`03-delivery-plan.md`](03-delivery-plan.md).

## Intent

A hex-and-miniatures game for two or more players, set in Ten Thousand Fleets, that feels like the
fiction: 'Mechs are fast, heavily armed, and fragile once armour is breached; energy weapons run off
battery banks that can be shot out or swapped; missiles reach across a battlefield while autocannon
and laser fire decide the close fight; and warships duel at distances where light itself takes a
second to arrive.

One rules engine serves ground and space. The same AP/AV damage model, the same 2D6 skill check, the
same construction budget. Space changes movement, facing, and the meaning of a hex — not the core
maths.

## Design pillars

1. **Armour is ablated, not subtracted.** A hit that does not penetrate still strips armour. Enough
   chips and the next shot goes through. This is David's stated model and it gives every hit meaning.
2. **Energy is a resource.** Lasers and plasma draw from solid-state batteries; ballistic weapons
   draw from ammo bins. Both can be hit, and both reward a player who counts shots.
3. **Ranges are real, but bands keep them playable.** A 370 km railgun and a 1.5 km anti-missile
   mount can share a table because fire is resolved in range bands, with very long shots handled as
   off-board or scenario effects.
4. **Combined arms matters.** 'Mechs stiffen a force; they do not win alone. Infantry takes and holds
   ground, vehicles carry troops and guns, VTOLs and air support punish exposed flanks.
5. **Two scales, one campaign.** A ground battle can be the object of a space battle; a warship can
   be boarded; a 'Mech can drop from orbit. The two games connect through a short interface, not a
   second rulebook.

## 1. Core engine

**Dice.** Two six-sided dice (2D6). Bell curve, familiar to miniatures players, and fast without
custom dice.

**Crew skill.** Every unit has a Gunnery rating and a Piloting/Thrust rating from 1 (green) to 6
(elite). The default named pilot is 4; academy cadets are 3; aces are 5–6.

**Tests.** Roll `2D6 + rating + modifiers`. Meet or beat the target number (TN). A natural 2 always
fails; a natural 12 always succeeds.

**Attack TN.** `8 + range modifier + target modifier + situational modifier − attacker's Gunnery`.
Equivalently, roll `2D6 + Gunnery` against `8 + modifiers`. Range modifiers:

| Band | Ground | Space | Modifier |
| --- | --- | --- | --- |
| Knife | 0–1 hex (≤100 m) | 0–1 hex (≤100 km) | 0 |
| Close | 2–5 hexes (≤500 m) | 2–10 hexes (≤1,000 km) | +1 |
| Short | 6–15 hexes (≤1.5 km) | 11–100 hexes (≤10,000 km) | +2 |
| Medium | 16–40 hexes (≤4 km) | 101–1,000 hexes (≤100,000 km) | +3 |
| Long | 41–100 hexes (≤10 km) | 1,001–3,000 hexes (≤300,000 km) | +4 |
| Extreme | 101–400 hexes (≤40 km) | beyond 3,000 hexes | +6 |

Anything past Extreme on the ground (the 370 km railgun, the 8,000 km missile) is **strategic fire**:
it leaves the table and resolves as an off-board strike or scenario event, not a normal attack.

**Margin of success (MoS).** MoS = roll − TN.

- MoS 0–2: hit; roll location normally.
- MoS 3–4: the attacker picks the hit location (within the firing arc).
- MoS 5+: +1 AP for this attack.
- A failed roll by 3 or more with a ballistic weapon means the burst is spent; energy weapons still
  pay battery drain, because the shot was fired.

**Opposed tests.** When both sides act (a charge, a grapple, a boarding action, a sensor duel), both
roll `2D6 + rating`; the higher total wins, ties go to the defender.

## 2. Ground play

**Scale.** One turn is 20 seconds. One hex is 100 metres. One elevation level is 10 metres. A
standard table of 4×6 map sheets (each roughly 20×30 hexes) covers a battalion action; a skirmish
uses one or two sheets.

**Movement.** A 'Mech has a Walk MP and a Run MP, derived from its real speeds: `MP = round(km/h ÷
18)`. A 14.8 km/h walk becomes 1 MP; a 28.6 km/h run becomes 2 MP — both are the Tyro's own
speeds on the qualification course (ch. 37). Vehicles and VTOLs use the same
formula on their own movement mode. Facing matters for vehicles; 'Mechs may turn one hex face per MP
spent. Terrain costs are standard: clear 1, rough 2, woods 2, water 2 (depth permitting), buildings
2–4, elevation +1 per level.

**Spotting and sensors.** Every unit has a sensor range in bands. A target at Long or Extreme range
must be spotted by the firing unit or a networked ally; ECM imposes +1 to hit and can break a lock.
Infantry can hide (no lock unless it fires or is within Close range). This gives scouts and
reconnaissance a job beyond shooting.

**Attack sequence.**

1. Declare the target and weapon group. Fire-linked weapons fire together and resolve as one attack.
2. Check line of sight and arc.
3. Pay battery drain or ammo.
4. Roll to hit; apply range, movement, cover, ECM, and skill.
5. Roll hit location for the facing struck.
6. Compare AP with the location's current AV.

**AP vs AV.** Each weapon has an Armour Penetration (AP) value. Each location has an Armour Value
(AV), tracked to one decimal place.

- **AP ≥ AV: penetrating hit.** Roll on the critical table for that location. The armour is not
  reduced by the hit, but the internals are.
- **AP < AV: surface hit.** The location loses 0.1 AV. Ten such hits strip one full point, and the
  next attack is more likely to penetrate. David's rule, kept literally.

Armour can also be ablated by area-effect weapons: a missile or artillery hit strips 0.1 AV from
every location in the blast, or 0.2 if the warhead is specifically anti-armour.

**Hit location ('Mech, front arc).** Roll 2D6: 2 centre torso (critical), 3–4 right torso, 5 right
arm, 6 right leg, 7 centre torso, 8 left leg, 9 left arm, 10–11 left torso, 12 head (critical). Rear
and side arcs shift the table; a plan sheet will carry the four arc tables.

**Critical table.** Roll 2D6 and apply the location:

| Roll | Effect |
| --- | --- |
| 2–3 | Weapon destroyed (attacker chooses among that location's weapons) |
| 4–5 | Mobility hit: +1 MP cost for walk/run, or a thruster point lost in space |
| 6–7 | Sensors: −1 Gunnery and no Long/Extreme lock until repaired |
| 8 | Battery: one bank loses half its charge; a second hit to the same bank destroys it |
| 9 | Ammo: roll again; on 6+ the bin cooks off (damage to the location, pilot hit) |
| 10 | Cockpit: pilot takes a hit; roll Piloting or the 'Mech falls |
| 11 | Reactor/fuel: +1 heat signature, and the unit may not run next turn |
| 12 | Catastrophic: location destroyed; centre torso or head destroys the 'Mech |

**Location destruction.** A limb is disabled by one penetrating critical and destroyed by two. A side
torso is destroyed by two. The centre torso is destroyed by three, or by any cockpit critical that
kills the pilot. A destroyed side torso takes its arm with it. These thresholds are proposals; they
are the main balance knob in playtest.

**Battery and ammo.**

- A 'Mech carries solid-state battery banks equal to roughly one tenth of its mass (David's rule).
  A 35-tonne Tyro therefore carries about 3.5 tonnes of batteries, split into four packs.
- Each bank holds 100 charge. A weapon with "1% per shot" spends 1 charge per shot; a fire-linked
  pair spends 2. A volley listing, such as "16% volley (1%)", means the whole volley costs 16 and
  each laser costs 1.
- An engine recharge of 5 charge per turn is a proposal, enough to keep a laser firing but not to
  outlast a dedicated energy boat.
- Swapping an ejectable pack takes one turn and a Piloting check if the unit is under fire.
- Ballistic weapons track rounds; missile racks track missiles. A ton of autocannon ammunition is
  600 rounds in the Tyro pattern; a ton of short-range missiles is 10; a ton of long-range missiles
  is 5.

**Infantry.** A stand is three troopers; a squad is three stands (nine troopers) or four cells of
three (twelve marines), matching the story's marine organisation. Infantry has an AP weapon rating
per stand, an AV rating for body armour, and a movement allowance. It takes double damage from
area-effect weapons, ignores terrain that would stop vehicles, and can enter buildings. Na'xir
breeds — aerial, standard, heavy assault — are trait packages on the same chassis, not a separate
game.

**Vehicles.** Ground vehicles have facings (front/side/rear/turret), motive hits, and transport
capacity. A Pronghorn armoured carrier moves a marine squad and mounts a light defensive weapon; a
grav-tank trades transport for armour and a main gun. Skidded, tracked, wheeled, and grav chassis
differ in terrain cost and MP, not in the damage model.

**Air.** VTOLs such as the Saker use an altitude band (nap-of-earth, low, medium, high) and a
separate air map at 250 m per hex and 10 seconds per turn. They may strafe ground units, and ground
units may fire up at them with a +2 penalty unless the weapon has an anti-air trait. Aerospace
fighters and zero-G 'Mechs transition to the space rules when they leave the atmosphere.

**Terrain and weather.** Woods and buildings block line of sight; smoke and storms add to hit
numbers; night reduces sensor bands. These are scenario modifiers, not a separate chapter.

## 3. Space play

**Scale.** One turn is 60 seconds. One hex is 100 km. This makes the 8,000 km missile a Medium-band
weapon and the light-second naval laser an Extreme-band weapon, while keeping a battle group on a
table.

**Movement and vectors.** Each unit has a velocity in hexes per turn and a facing. Thrust changes
velocity by one hex per turn per thrust point spent; it does not instantly change position. A unit
must move its current velocity each turn, then may apply thrust. This is vector movement, and it is
the heart of space tactics: the ship that can point its nose and still kill its velocity wins.

**Fuel.** Thruster fuel is measured in tonnes and burned at one tonne per minute at full military
thrust, matching the workbook's "8 tonnes, 7–8 minutes full burn." For play, one tonne yields four
thrust points; a Kestrel with 8 tonnes has 32 thrust points for the battle. A scenario may allow
refuelling from a carrier.

**Facing and arcs.** Warships have fore, aft, port, starboard, dorsal, and ventral arcs. Weapons
fire in their mounted arc; damage strikes the section facing the attacker. Small craft and zero-G
'Mechs use a single forward arc and may pivot one face per thrust point.

**Sensors and lock.** Space combat at Long or Extreme requires a sensor lock. Lock is a Piloting
(sensor) test against the target's ECM; a lock persists until broken. Missiles need a lock at launch
and again at impact; this is what makes point defence and ECM worthwhile.

**Capital damage.** Warships do not use the 'Mech hit-location table. Each section has an AV and a
breach count. A penetrating hit rolls on the capital critical table: weapons bay, hangar, reactor,
bridge, fuel, point defence, or spinal mount. A section is destroyed by three breaches; a ship is
lost when the reactor or bridge is destroyed, or when the fore section and two others are gone.

**Weapons by scale.**

- **Naval lasers** reach Long (one light second) and have capital-scale AP. They are ship-killers;
  they cannot track 'Mechs or fighters at close range without a dedicated mount.
- **Railguns and mass drivers** reach Long and hit hard, but need a firing solution and a stable
  vector.
- **Missile racks** carry conventional, MIRV, or nuclear warheads: capital racks reach Medium, Ch. 66 gives the short-range MIRV's behaviour: one launch splits into three independently targeted warheads, so eight missiles become twenty-four, and four volleys put "nearly a hundred missiles" into the air from above.
  while 'Mech racks reach Short. Both are vulnerable to point defence and interceptors.
- **Point defence** (anti-missile turrets) fires in the Knife band, once per incoming salvo, and
  uses the same AP/AV maths against the missile's AV.
- **'Mech and fighter weapons** only reach Knife in space; they are for the close fight, boarding,
  and anti-missile work.

**Boarding and 'Mech deployment.** A carrier or assault shuttle may launch 'Mechs and marines in the
Knife band. Boarding is an opposed Piloting test followed by infantry combat on a small deck map;
the defender's marines, bulkheads, and point defence all matter. A 'Mech can also be deployed from
orbit to a ground battle as a scenario transition: it lands at the start of the ground game, with
thruster fuel spent and any drop damage applied.

**Fleet organisation.** A carrier group is one carrier, two to four escorts (destroyers or frigates),
and a wing of 12 zero-G 'Mechs or fighters. The story's hive ship is "about three-hundred thousand
tons" and "about fifty percent more than our current carriers" (ch. 139), which makes a fleet carrier
**200,000 tonnes**; a destroyer is 15,000 tonnes (the *Black Queen's Revenge*, ch. 19) and a frigate
8,000 (the *Olybrius*, ch. 135); an assault shuttle is 100 tonnes (ours). Those ratios set the points
budget and the number of sections, not a fixed ship list.

## 4. Force organisation and scenarios

**Ground.** A 'Mech squad is four machines; a platoon is four squads (16); a company adds a platoon
of infantry, a platoon of vehicles, and a flight of VTOLs. A starter game is one squad per side; a
full game is a company per side.

**Space.** A starter game is two small craft or zero-G 'Mechs per side; a full game is a carrier
group per side.

**Scenario list for the first release.**

1. **Academy Duel** — two 'Mechs each, no infantry, teach movement, ranges, and armour ablation.
2. **Deep Strike** — an infantry-heavy attacker drops onto a defended objective; teaches hidden
   units, VTOLs, and close assault.
3. **Convoy Raid** — Pronghorns, escorts, and a pair of 'Mechs; teaches transports and objective
   play.
4. **Orbital Assault** — a space battle to clear the approach, then a ground landing with the
   surviving forces.
5. **Fleet Action** — carrier group against carrier group; teaches vectors, lock, point defence,
   and capital damage.
6. **Arena Circuit** — one 'Mech a side, a ladder of duels, and a different arena each round;
   teaches the single-machine fight across terrain, gravity and atmosphere.

**The arena circuit, as ch. 144 gives it.** The Interstellar Dueling Federation's championship is the
canon form of that sixth scenario: fights "across nine different arenas and dueling grounds, each a
different environment", a total purse of "over thirty million credits", and fourth-generation parts
plus "the entire fourth generation mech" as prizes. It is a ranked, one-on-one circuit played in
public — Estefanía Sandoval is the number-one challenger at 5-0 and Calico Pierce has held the title
for three years — and the machines are not stock: "no one, and I mean no one, is going to be bringing a
stock mech." A table can run it in an evening: three rounds, one 'Mech each, a different arena and a
different problem in each, the same pilot carried through. Our Academy Duel is the training version of
the format; the circuit is what the training is for.

**Victory.** Objectives first, attrition second. Every scenario lists two or three objective cards
and a turn limit; destroying the enemy is a means, not the win condition.

## 5. Battle rating

Each unit gets a **Requisition value** from construction: base tonnage, plus weapon and armour cost,
multiplied by a quality factor for crew skill and technology. Scenario budgets are stated in
Requisition points. The first playtest target is a 150-point duel, a 600-point skirmish, a 2,000-point company, and a
6,000-point fleet action.

**Generations are a quality step.** Ch. 142 fits prototype ultrashort pulse lasers and
metallic-hydrogen thrusters in the Imperial Guard's bay, and ch. 144 puts **fourth-generation parts**
and an entire fourth-generation machine up as a tournament prize, so the setting counts generations of
equipment without ever printing a table of them. The quality factor above is where that belongs: a
generation is a multiplier on the same catalogue, not a second list of weapons.

The formula and the cost tables live in [`02-unit-construction.md`](02-unit-construction.md). The
number is a guide, not a tournament equality guarantee; the plan is to publish it as a beta and
adjust after playtests.

## 6. Open design questions

These need David's answer or a playtest, in roughly this order:

1. Is battery drain the only energy cost, or should "Heat" weapons also build a heat signature that
   affects detection and stealth?
2. Should armour ablation be 0.1 per hit as written, or scale with weapon damage? At 0.1, a light
   'Mech can absorb dozens of non-penetrating hits, which may be right for fiction but slow on the
   table.
3. How lethal should a penetrating hit be? The current proposal disables a limb in one hit and a
   centre torso in three; that is deliberately fragile.
4. Do 'Mechs use the same location table in space, or a simplified four-section table?
5. Should infantry be stands of three, or fire teams of three with a separate squad leader?
6. Is *Tacticalis* the right product name, and do we want the in-fiction game's "Deep Strike" rule?
   Ch. 107 now says what that rule does — a unit is held off the table and placed on a later turn, which
   Kievit uses to put Na'xir air behind an enemy's line — so the question is narrower than it was: whether
   our deep-strike scenario (an attacker dropping onto a defended objective, §4) should take the name, the
   reserve mechanic, or both. As written they are two different things.
