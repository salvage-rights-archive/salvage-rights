# Ten Thousand Fleets tabletop — unit construction plan

Status: design plan, 2026-11-30; the built construction code is in
`packages/family-ten-thousand-fleets/src/rules/construction.ts`, with a player-facing summary in
`RULES.md`. The implemented model uses defensive rating rather than AV. Every unit is built from the
same mass budget, whether it walks, rolls, flies, or burns for the outer system.

## Why mass-based

The workbook already builds 'Mechs this way, and chapter 24 confirms the two figures a reader can check from the
cockpit: the Tyro stands on feet "built sturdy enough to support thirty-five tons", and a cadet in the pod looks
down on the world "from a height of approximately sixteen meters". Ch. 101 takes the same measurement again and puts it two metres lower, "fourteen meters above the floor of the hangar" when Rain connects to unit forty-four; the two are recorded side by side and the sixteen metres stays the figure the tables use. Ch. 102 then comes in
on ch. 24's side, knocking a plate off a Tyro's upper torso "from sixteen meters up", so it is two chapters
against one. A T-3 Tyro is 35 tonnes, 16 m tall, carries four light
hardpoints, two autocannon, two light lasers, four solid-state batteries, and RSiNC light armour. An Outrider stands eighteen metres, about two metres taller than a Tyro (ch. 97), on integrated fuel tanks and vectoring nozzles. A
Culverin is 70 tonnes and a Kestrel is 80 tonnes, with eight battery packs and eight tonnes of
thruster fuel. Ch. 103 weighs the Culverin from the cockpit: the one on the bluff "weighed as much as two
training mechs", which is two Tyros at 35 tonnes each. Mass explains why a Culverin cannot carry a Kestrel's
thruster package, and why a
warship's spinal cannon is not an option on a 35-tonne chassis. It also gives players a familiar
budget: tonnes in, unit out.

The construction system is therefore a **mass budget with hard limits**, not a free point-buy:

- **Mass** limits armour, weapons, fuel, and cargo.
- **Hardpoints** limit how many weapons and what size.
- **Battery banks** limit energy weapons.
- **Heat signature** limits stealth and detection, not shot count.
- **Crew and transport** limit what the unit can do off the battlefield.

## 1. The common build sequence

Every unit, from an infantry squad to a 300,000-tonne hive ship, follows the same nine steps. The
entries differ by class; the order does not.

1. **Chassis and role.** Pick the class, mass, crew, faction/tech base, and generation.
2. **Mobility.** Walking, running, thrust, or towing; buy engine/thruster mass to reach the speed.
3. **Power.** Solid-state battery banks for 'Mechs; reactors, batteries, or both for vehicles and
   ships.
4. **Armour.** Choose a type and distribute AV across locations or sections.
5. **Hardpoints and weapons.** Mount weapons in legal locations, within slot and mass limits.
6. **Ammunition and fuel.** Buy rounds, missiles, warheads, and thruster fuel.
7. **Support systems.** Cockpit, sensors, targeting computer, ECM, anti-missile defence, life
   support, ejection, CASE, cargo, transport bays.
8. **Validate.** Check mass, slots, power draw, speed, and transport capacity.
9. **Cost and record sheet.** Compute Requisition value and fill the record sheet.

**Generation is a quality step (chs 142–144).** Step 1 asks for a generation, and the capture prices
both ends of the scale without printing a table: ch. 142 fits prototype ultrashort pulse lasers and
metallic-hydrogen thrusters in the Imperial Guard's bay, and ch. 144 offers **fourth-generation parts**
and an entire fourth-generation machine as a tournament prize. The number therefore stays a quality
multiplier on the same catalogue rather than a second list of weapons, which is how the Requisition
formula already treats technology.

**Refit systems are in the equipment catalogue.** The systems chs 142–143 add — drone docks,
EMP-hardened electronics, ablative entry armour, the microgravity landing claw — are recorded in
`07-equipment.md` rather than duplicated in the support table below, which stays the build sequence's
short list.

## 2. 'Mechs (ground and zero-G)

### 2.1 Chassis

| Class | Mass | Height | Chassis mass fraction | Max AV per location |
| --- | --- | --- | --- | --- |
| Light | 20–35 t | 12–18 m | 22% + 1% per km/h of walk | mass ÷ 7 |
| Medium | 40–55 t | 16–22 m | 22% + 1% per km/h of walk | mass ÷ 7 |
| Heavy | 60–75 t | 20–26 m | 22% + 1% per km/h of walk | mass ÷ 7 |
| Assault | 80–100 t | 24–30 m | 22% + 1% per km/h of walk | mass ÷ 7 |

The workbook's 35-tonne Tyro, 70-tonne Culverin, and 80-tonne Kestrel fit these bands. Ch. 122 puts the 70-tonne Culverin at **twenty-eight metres**, two over the heavy band's ceiling; the band is ours and the canon figure is recorded beside it rather than bending the table. Chassis mass
includes structure, myomer, cockpit framing, and the walking engine. A zero-G chassis is 30–35% of
mass because it has no legs or ground drivetrain; the saved mass goes into thrusters and fuel.

**Why the fraction is 22% and not 55%.** An earlier draft used 55–60%, which reads plausible and is wrong. The
workbook prices the F-3 Janissary's armament at **19 tonnes** — a 5 t plasma accelerator, four 2 t L-27 lasers, a 1 t
flamethrower and a 5 t war club — on a 55 t chassis with six batteries and RSiNC medium armour. A 55–60% frame
spends 30 t on structure alone, leaving 25 t for armour, guns, power and support, so the canon machine came out over
budget every time; and Cassie's refit, with two plasma blades and a plasma shield generator, could not be built at
all. At 22% + 1% per km/h the Janissary comes to **52.4 t** and the Sabran refit to **45.4 t**, both legal with room
for a mission load. The old band was ours, not the workbook's, and the canon sheets are the test it failed.

**Battery banks.** One bank per ten tonnes of chassis, rounded to the nearest; each bank holds 100
charge and masses about one tonne (the Tyro's four packs total 3.5 t).
This reproduces the workbook: the 35-tonne Tyro has four packs, the 70-tonne Culverin seven, the
80-tonne Kestrel eight. A bank holds 100 charge.

**Cockpit and sensors.** The cockpit is in the centre torso; sensors are in the head. Both are
critical locations. A small cockpit saves 0.5 t but adds +1 to all Piloting tests; a command cockpit
costs 1 t and grants a command trait.

### 2.2 Mobility

Ground 'Mechs buy walking speed from the chassis fraction; running speed is roughly double walking
speed and costs no extra mass, but generates a higher heat signature. A design may trade speed for
armour within its chassis fraction:

| Walk speed | Chassis fraction |
| --- | --- |
| 10 km/h | 32% |
| 15 km/h | 37% |
| 20 km/h | 42% |
| 30 km/h | 52% |
| 40 km/h | 62% (cap) |

Zero-G 'Mechs instead buy **thruster points**: one tonne of thruster hardware gives one thrust
point per turn at full burn; one tonne of fuel gives four thrust points of endurance. A Kestrel's
eight tonnes of fuel therefore buys 32 thrust points, matching the workbook's "7–8 minutes full
burn."

### 2.3 Armour

Armour is bought per AV point and distributed across six locations: head, centre torso, left/right
torso, left/right arm, left/right leg (the head and torso are single locations). At the light rate, ten AV points
cost 1.5 tonnes.

| Type | Mass per AV | Trait |
| --- | --- | --- |
| RSiNC Light | 0.15 t | Cheap, no trait |
| RSiNC Medium | 0.20 t | No trait; standard |
| RSiNC Heavy | 0.25 t | −1 to enemy critical rolls |
| Ablative tiles | 0.25 t | First surface hit each turn strips only 0.05 AV |
| Warship-grade | 0.50 t | Capital scale only; immune to 'Mech-scale AP below 10 |

A location's AV may not exceed the class maximum. Armour is tracked to one decimal place; a surface
hit removes 0.1 AV as described in the play rules.

### 2.4 Hardpoints

Hardpoints are the physical mounts; mass is separate. The workbook distinguishes **light hardpoints**
(wing or shoulder mounts for 20 mm autocannon and light lasers) from **hardpoints** (shoulder, forearm,
and rear mounts for lasers, plasma, missiles, and railguns).

| Mount | Slots | May carry |
| --- | --- | --- |
| Light hardpoint | 1 | Weapons of 2 t or less |
| Hardpoint | 2 | Weapons of 8 t or less |
| Heavy hardpoint | 3 | Weapons of any 'Mech scale |
| Integrated mount | 0 slots | Fixed at construction; cannot be swapped |
| Handheld | 1 hand | One weapon, carried; may be dropped |

A hardpoint's location matters: arm mounts can fire into the side arcs; rear mounts fire backward;
shoulder mounts may fire over cover. A weapon may be fire-linked with another in the same location;
linked weapons resolve as one attack, cost the sum of their mass and drain, and count as one mount
for critical hits.

### 2.5 Weapons

The weapon catalogue is built from the workbook's patterns and is deliberately small at launch. AP
is the armour penetration rating; range is the real effective range converted to a band.

| Weapon | Mass | Range | AP | Drain/ammo | Type |
| --- | --- | --- | --- | --- | --- |
| 20 mm revolving autocannon | 0.5 t (with ammo) | 3 km (Medium) | 3 | 600 rounds | Ballistic |
| L-27 light laser | 2 t | 9 km (Long) | 4 | 1%/shot | Heat |
| CO-4 laser | 4 t | 12 km (Long) | 5 | 1%/shot or 50 shots/pack | Heat |
| Heavy laser | 8.5 t | 15 km (Long) | 7 | 4%/shot | Heat |
| Plasma accelerator | 5 t | 2 km (Close) | 8 | 5%/shot | Heat, EMP |
| Railgun | 8 t | 370 km (strategic) | 12 | 150 rounds | Ballistic |
| Short-range missile rack | 1 t per 10 missiles | 36 km (Extreme) | 6 | 10/tonne | Explosive |
| Long-range missile rack | 1 t per 5 missiles | 8,000 km (strategic on ground; Short in space) | 9 | 5/tonne | Explosive |
| Anti-missile turret | 0.5 t | 1.486 km (Short) | 2 | 600 rounds | Ballistic, anti-missile |
| Naval laser | 2,000 t | 1 light-second (Long) | 60 | 10%/shot | Capital |
| Spinal cannon | 20,000 t | 1 light-second (Long) | 120 | 1 shot/3 turns | Capital |
| Capital missile | 50 t | Medium | 80 | 1/tonne | Capital, nuclear option |

A design may mount a weapon not on this list if the group agrees its mass and AP by comparison; the
catalogue grows by playtest, not by a thousand-row spreadsheet at launch.

### 2.6 Support systems

| System | Mass | Effect |
| --- | --- | --- |
| Targeting computer | 1 t | −1 TN at Long/Extreme |
| ECM suite | 1.5 t | +1 enemy TN within Medium; breaks lock on 8+ |
| Active probe | 1 t | Spot hidden units at Close; +1 sensor lock |
| Anti-missile turret | 0.5 t | Intercepts one salvo in Knife |
| CASE | 0.5 t | Ammo explosion does not transfer to the centre torso |
| Ejection seat | 0.25 t | Pilot survives a destroyed centre torso on 7+ |
| Life support | 0.5 t | Required for vacuum or underwater |
| Cargo/troop bay | 1 t per tonne | Carries cargo or one troop stand per 0.25 t |

### 2.7 Worked example: T-3 Tyro

| Item | Mass |
| --- | --- |
| Chassis (35 t, 15 km/h walk) | 21.0 t |
| Battery banks (4) | 3.5 t |
| Light armour (AV 5 × 6 locations = 30 AV) | 4.5 t |
| 2 × 20 mm autocannon | 1.0 t |
| 2 × L-27 light laser | 4.0 t |
| Cockpit, sensors, life support | 0.75 t |
| Cargo/misc | 0.25 t |
| **Total** | **35.0 t** |

The Tyro is a training 'Mech with a light punch: AP 3 and AP 4 against AV 5, so it must strip armour
before it penetrates. That is the intended feel of a trainer.

### 2.8 Worked example: A-3 Culverin

| Item | Mass |
| --- | --- |
| Chassis (70 t, 11.8 km/h walk) | 40.0 t |
| Battery banks (7) | 7.0 t |
| Medium armour (AV 9 × 6 = 54 AV) | 10.8 t |
| Railgun | 8.0 t |
| 3 short-range missiles (0.3 t) + 12 long-range missiles (2.4 t) | 2.7 t |
| Anti-missile turret | 0.5 t |
| Cockpit, sensors, life support | 0.75 t |
| Cargo/misc | 0.25 t |
| **Total** | **70.0 t** |

The railgun's AP 12 defeats almost any 'Mech location, but it is a strategic weapon: on the table it
fires only with a spotter and a pre-plot, or as an off-board strike. The missiles are the Culverin's
table-range answer.

### 2.9 Worked example: FS-3 Kestrel (zero-G)

| Item | Mass |
| --- | --- |
| Zero-G chassis (80 t) | 27.0 t |
| Battery banks (8) | 8.0 t |
| Ablative armour (AV 7 × 6 = 42 AV) | 10.5 t |
| 2 × heavy laser | 17.0 t |
| 32 short-range missiles | 3.2 t |
| Anti-missile turret | 0.5 t |
| Thrusters (4 thrust points) | 4.0 t |
| Thruster fuel (8 t) | 8.0 t |
| Cockpit, sensors, life support | 0.75 t |
| Cargo/misc | 1.05 t |
| **Total** | **80.0 t** |

The Kestrel is a dogfighter: 32 thrust points is eight turns of full burn at four points a turn, and its heavy
lasers are AP 7, enough to threaten another 'Mech but not a warship. That is why the Leviathan exists.

### 2.10 Spare tonnage and balance

A design does not have to spend its budget. That was already legal; what it **buys** is now a rule (`spare-tonnage`,
on by default). A machine under its budget is carrying less frame, less plate and fewer guns than it could, so it is
lighter and livelier:

| Bonus | Rate | Cap |
| --- | --- | --- |
| Battery endurance | +1 charge per spare tonne, 'Mechs only | +6 |
| Top speed | +5% of the sheet speed per 10% of budget spare | +20% |
| Handling | +1 to Piloting checks at 10% spare or more | +1 |

The speed bonus is real in play: `baseMp` reads `effectiveSpeedKph`, not the sheet figure, so a scout with 40% of its
budget free moves a hex further. Battery charges and handling are printed for the table; the handling bonus is applied
to Piloting checks by the referee, because no single check in the engine owns it.

The trade is the whole point: every tonne spare is a tonne not spent on armour or guns. An underweight machine is not
a free upgrade, it is a different bet.

**Which sort of underweight is it?** More than a quarter of the budget unspent usually means a record is missing kit,
not that the machine was built light. `spareCapacity` says so in an `advisory` string and the builder prints it beside
the bonus; the finding list stays reserved for illegal designs. The bonus still applies — canon machines really are
lighter than their frame — but the note asks the question before a table believes the number.

**Balance** (`load-balance`, also on). Mounts may declare a side — `left`, `right` or `centre`; an undeclared mount is
central and cannot unbalance anything. `loadBalance` adds the declared mass on each side and reports the difference. A
machine is lopsided when one side carries **more than a tonne and more than 10%** of the side-mounted mass. The
validator raises a `balance` finding, and the machine loses the handling bonus until the load is trimmed or the other
side is loaded to match.

```ts
spareCapacity(design); // { tons, fraction, batteryCharges, speedBonusKph, handlingBonus }
loadBalance(design);   // { left, right, centre, imbalanceTons, heavySide, balanced }
```

Both are modules: switch `spare-tonnage` off and unused mass buys nothing; switch `load-balance` off and every mount
is central. Existing records declare no sides, so the balance rule only applies once a builder or a record says where
a mount sits.

## 3. Infantry

Infantry is built per squad, not per trooper, to keep the table manageable.

- **Formation.** Three troopers to a stand; three stands (nine) to an Imperial marine squad, or four
  three-trooper cells (twelve) as in the story's marine organisation. A platoon is three squads.
- **Weapons.** Each stand carries one primary weapon and may carry one support weapon. A squad may
  attach one special weapon (flamer, missile launcher, laser cannon) at +1 t and +1 AP for that
  stand.
- **Armour.** Body armour gives AV 1 (light), 2 (marine), or 3 (powered). Powered armour costs 0.25 t
  per stand and requires a power pack.
- **Mobility.** Foot 1 MP, jump 2 MP, grav 3 MP. A squad may be mounted in a transport instead.
- **Traits.** Na'xir breeds are traits: *Aerial* (fly 3 MP, ignore terrain), *Heavy assault* (AV +1,
  move 1 MP), *Organic lens* (AP 6, range Close, no ammo), *Psychic* (one power per game).
- **Construction budget.** 1 t per stand, plus weapons and armour; a 12-marine squad is roughly 6–9 t
  of transport capacity and 40–70 Requisition points.

Infantry does not track battery banks. Its limits are ammo, morale, and transport.

## 4. Ground vehicles

Vehicles use the same mass budget with a different location map: front, sides, rear, turret.

- **Chassis types.** Tracked (rough terrain 2, stable firing), wheeled (road 0.5, rough 3), skidded
  (snow/ice 1, other 3), grav (all terrain 1, higher mass).
- **Mass.** 5–100 t. A 20-tonne armoured carrier moves a 12-marine squad; a 70-tonne grav-tank
  carries a capital-grade gun.
- **Motive hits.** A side or rear penetrating hit may destroy a wheel/track; each motive hit halves
  MP. A hover/grav motive hit costs 1 MP and a Piloting test to avoid grounding.
- **Crew.** Driver, gunner, commander. A remote or drone vehicle costs +1 t for the control suite and
  uses the controller's Gunnery.
- **Transport.** One tonne carries one squad (12 marines) or two cargo tonnes; a Pronghorn carries a
  squad and a light turret.

**Worked example: Pronghorn armoured carrier (proposal).** 20 t wheeled, AV 3 front/side/rear, 4 MP,
light autocannon AP 3, carries 12 marines, 60 Requisition.

## 5. Air vehicles

Air units split into VTOLs, conventional aircraft, and grav craft. They use the air map (250 m per
hex, 10-second turns) and the altitude bands from the play rules.

- **VTOL.** Rotors or ducted fans; mass 5–30 t; speed 200–400 km/h; must spend 1 MP to hover; rotor
  hit = crash on a failed Piloting test.
- **Conventional aircraft.** Wings, higher speed, must move at least half their MP; cannot hover.
- **Grav craft.** Hover and climb without rotors; +20% mass for the grav drive.
- **Weapons.** Light hardpoints only; a VTOL can carry rockets, light lasers, or a troop bay.
- **Fuel.** One tonne per 30 minutes of flight; a Saker carries 1.5 t.

**Worked example: Saker VTOL (proposal).** 8 t, 300 km/h, AV 2, carries 6 troops or 1 t cargo, two
light hardpoints, 45 Requisition.

## 6. Spacecraft

Spacecraft are built in the same sequence at capital scale. The key change is that sections replace
locations, and thrust replaces walking.

### 6.1 Zero-G 'Mechs and small craft

Zero-G 'Mechs are 'Mech construction with a thruster package, as the Kestrel shows. Small craft are
50–200 t: a shuttle, an assault shuttle, a boarding pod. They have fore/aft/side sections, 10–30 AV,
a thrust rating, a fuel tonnage, and a weapon bay or troop bay. An assault shuttle carries one
squad and a boarding tube; a shuttle carries cargo.

### 6.2 Warships

| Class | Mass | Sections | Crew | Typical weapons |
| --- | --- | --- | --- | --- |
| Corvette | 1,000–5,000 t | 4 | 20–60 | 2 naval lasers, point defence |
| Frigate | 5,000–10,000 t | 6 | 40–120 | Naval laser, missiles, point defence |
| Destroyer | 10,000–30,000 t | 6 | 80–200 | Naval laser, missiles, railgun |
| Carrier | **200,000 t** | 6 | 500–1,500 | Point defence, missiles, hangar |
| Battleship | 250,000–400,000 t | 6 | 800–2,000 | Spinal cannon, naval lasers, missiles |
| Hive ship (Na'xir) | 300,000 t | 6 | — | Spinal cannon, organic lenses, pods |

Mass anchors from the story: the carrier is 200,000 t because a hive ship is "about three-hundred thousand
 tons" and "about fifty percent more than our current carriers" (ch. 139); a destroyer is 15,000 t (ch. 19);
a frigate is 8,000 t, the *Olybrius* pattern, sixty marines and forty-eight missiles (ch. 135). The frigate
and battleship bands are ours, and the destroyer band runs wide so one class covers 15,000 t hulls and larger.

**Mass budget.** A warship spends roughly 40% on hull and drives, 20% on armour, 15% on weapons,
15% on fuel, and 10% on crew, hangars, and systems. Those are starting ratios, not laws; a carrier
trades guns for hangar, a battleship trades hangar for spinal mount.

**Sections.** Fore, aft, port, starboard, dorsal, ventral. Each has AV 30–120 and three breach boxes.
A section is destroyed at three breaches; the ship is lost when the reactor or bridge is destroyed,
or when the fore section and two others are gone.

**Weapons.** Naval lasers (2,000 t, AP 60), railguns (2,000 t, AP 50, Long), capital missile racks
(50 t per missile, AP 80), point defence (10 t, AP 10 vs missiles), spinal cannon (20,000 t, AP 120,
one shot every three turns). A warship may not mount 'Mech-scale weapons except point defence.

**Hangars and troops.** One 'Mech bay is 150 t and carries one 'Mech; one marine bay is 50 t and
carries one squad. A carrier's hangar is its main weapon: 12 zero-G 'Mechs and their fuel.

**Fuel and gates.** Ships burn fuel for thrust; interstellar travel is through gates, not onboard
FTL. A warship's fuel is measured in days at 1 g; a carrier carries 30 days, a destroyer 15. The
gate is a scenario objective, not a construction item.

**Worked example: ISS-pattern carrier (proposal).** 200,000 t, the mass ch. 139 implies for a fleet carrier:
hull 80,000; armour 40,000 (AV 60 per section); weapons 16,000; hangar 12,000 (12 'Mech bays); fuel
30,000 (30 days); crew and systems 14,000; stores 8,000. Armament: 8 point-defence mounts, 4 capital
missile racks, 2 naval lasers. Requisition 4,000 (fleet scale, weapons included).

## 7. Validation

A design is legal when:

1. **Mass** is within 0.1 t of the class limit (or under it, for vehicles and ships).
2. **Hardpoints** are not oversubscribed; integrated weapons occupy their location but no slot.
3. **Battery draw** of all energy weapons firing together does not exceed 25% of total charge per
   turn, unless the design mounts extra banks (a "hot" design is legal but risks depletion).
4. **Armour** per location does not exceed the class maximum.
5. **Speed** matches the chassis fraction paid for.
6. **Transport** capacity covers the troops or cargo carried.
7. **Crew** is sufficient for the weapons and systems fitted.
8. **Ammo** is bought for every ballistic or missile weapon.
9. **Fuel** is bought for every thruster or engine.

The app will show these as live findings, not as a refusal: a design may be saved while illegal, the
way the BattleTech family already treats imported records.

## 8. Requisition value

A starting formula, to be tuned in playtest:

`RP = (tonnage × 0.5) + (weapon mass × 8) + (total AV ÷ 2) + support cost`, then multiply by a
quality factor: green ×0.8, regular ×1.0, veteran ×1.2, elite ×1.5.

Examples: Tyro ≈ 17.5 + 40 + 15 = 73 RP; Culverin ≈ 35 + 89.6 + 27 = 152 RP; Kestrel ≈ 40 + 165.6
+ 21 = 227 RP. A 150-point duel is two Tyros; a 600-point skirmish is a mixed lance.

Capital units use a fleet scale of one RP per 50 tonnes, so a 200,000-tonne carrier is 4,000 RP before
weapons; fleet scenarios use 6,000-point budgets.

The formula deliberately makes armour and weapons expensive relative to chassis. A player who
strips armour to buy guns gets a glass cannon, which is the fiction's flavour.

## 9. Open construction questions for David

1. Are the workbook's masses, heights, and speeds fixed canon, or illustrative? May we adjust a
   design by 5–10% to make the mass budget close?
2. The workbook gives armour *types* (RSiNC light/medium, ablative tiles) but not AV values. Are our
   AV ranges (light 4–6, medium 8–10, heavy 11–14 per location) acceptable as a starting point?
3. Should integrated weapons be swappable in refits (the Lady Ren is a Janissary refit), and does
   that change their construction cost?
4. Do zero-G 'Mechs use the same six locations, or a four-section airframe?
5. For warships, are the class masses above consistent with the fiction's carrier and hive-ship
   ratios (hive ship about 1.5× a carrier)?
6. Should infantry be built per squad or per platoon, and does the 12-marine squad match his intent?
7. Is there a canon name for the armour rating system, or should the rules use "Armour Value"
   plainly?
