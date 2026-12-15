# House rule: lockdown artillery vehicles

A vehicle that stops, braces and becomes an artillery piece. This rule copies two things
that already work in BattleTech: the immobile target modifier and the LAM mode lock.

Companion research: `docs/transformable-tanks-and-artillery.md`, section 3.1.

## 1. Class names to choose from

The class needs a name in the style of **Land-Air 'Mech (LAM)** and **QuadVee** (quadrupedal
vehicle). These are class names, not unit names.

| Class name | Short form | Pattern it copies | Who would say it |
| --- | --- | --- | --- |
| Emplacement Vehicle | EV | Plain descriptive, like "gun emplacement" | Star League manuals, ComStar |
| Land-Lock Vehicle | LLV | Mirrors Land-Air 'Mech | SLDF procurement, later writers |
| Deployable Artillery Vehicle | DAV | Plain descriptive | Quartermaster General's office |
| Static Artillery Vehicle | SAV | Plain descriptive | Supply and logistics reports |
| Braced Gun Vehicle | BGV | Names the mechanism, not the job | Technician caste, field manuals |
| Fire Base Vehicle | FBV | Real-world "firebase" | Line officers, briefing rooms |
| Emplaceable Vehicle | EmpVee | Portmanteau, like QuadVee | Clan Hell's Horses |
| SiegeVee | SV | Portmanteau, like QuadVee | Clan Hell's Horses, troop slang |
| Set-Piece Vehicle | SPV | "Set-piece" is the word for a gun that must be placed | Capellan and Lyran staff |
| Anchored Support Vehicle | ASV | Plain descriptive | Defensive doctrine writers |
| Emplaced Gun Platform | EGP | Names the two modes | Technical Readout entries |
| Lock-and-Load Gun | LLG | Names the action | Troops, news feeds |

Troop slang that fits the same class: **Sitter**, **Spade**, **Sandbag**, **Tent-Peg**,
**Anvil**, **Digger**.

My picks: **Emplacement Vehicle (EV)** for formal documents, and **SiegeVee** if Clan
Hell's Horses builds it.

## 2. The rule

### What the unit needs

- A tracked or wheeled combat vehicle, 20 to 100 tons. No hover, WiGE or VTOL: they have
  nothing to push against the ground.
- **Emplacement gear:** 5% of the unit's mass, rounded up, minimum 1 ton, and 1 critical
  slot in the body. It cannot be pod-mounted.
- One tube artillery piece: Thumper, Sniper or Long Tom. Arrow IV does not work: it is a
  missile, and a reduced charge means nothing for a rocket.

### Two profiles, one gun

The Siege Tank has one weapon system, not two guns. The EV copies that: one tube, two ways
to fire it, no second battery.

- **Mobile: reduced charge, direct fire.** The crew loads a short charge and fires over open
  sights. Use the matching artillery cannon's range and damage as the yardstick. It works
  while the vehicle moves, it has a minimum range, and it cannot fire indirect. A turret
  works in this mode.
- **Locked: full artillery.** Full charge, high arc, full range and blast. The turret locks
  with the hull, so the gun fires only into the arc it locked in.

| Tube | Mobile (direct fire) | Locked (artillery) |
| --- | --- | --- |
| Thumper | 5 damage, 14 hexes, min 3 | 21 mapsheets |
| Sniper | 10 damage, 12 hexes, min 2 | 18 mapsheets |
| Long Tom | 20/10 damage, 20 hexes, min 4 | 30 mapsheets |

One ammunition bin. The short shot uses the same shell.

**Why not swap the barrel?** A cannon has a shorter barrel and a different chamber, and its
rounds do not fit a piece (errata: cannons may only use cannon munitions). A swap would need
a second barrel, a second breech and a second bin. So the rule never changes the gun, only
the charge and the sight. That is what the 5% buys: outriggers, recoil spades, an open sight
and interlocks that block a full charge while the hull is free. It buys no steel. If you
want two real guns, mount both, give each its own bin, and drop the mobile profile; that
costs 15 to 20 tons more.

### Locking and unlocking

- Locking: spend 0 MP, keep your facing, and declare at the end of the Movement Phase. The
  unit is now immobile and cannot fire that turn.
- A locked unit cannot move, turn, be towed or be carried.
- Unlocking: one full turn immobile with no fire. It is mobile again at the start of the
  next turn.

### What it costs

Every direct-fire attack on a locked unit gets the **−4 immobile target modifier**, and the
attacker may make an **aimed shot** at a chosen location (Total Warfare, p. 110). This is
the whole balance of the rule.

### Damage and the mode lock

- The gear is a critical slot. A critical hit jams the mode: the unit stays in that mode for
  the rest of the game (the LAM conversion-gear rule).
- A motive hit while locked keeps it locked until repaired.
- Losing the gun does not trap the unit; it may unlock normally.

### Battle Value

Add the gun and its ammunition as normal, then add 10% of the unit's BV for the gear.

## 3. When it would be built

The technology is hydraulics, a short charge and a brace. It is available in every era. The
question is who needs it, and who can pay.

| Era | Dates | Would it be built? |
| --- | --- | --- |
| Age of War | to 2570 | No. Tracked artillery already does the job, and no one pays for a second mode. |
| Star League | 2571-2780 | **First prototype, 2694.** The LAM programme runs 2680-2688 and the SLDF loves mode-changing machines. It fails: the SLDF has the Padilla, Chaparral and Marksman, and a locked vehicle is a dead vehicle on a Star League battlefield. No production. |
| Succession Wars | 2781-3049 | No. LAM lines are gone, and nobody can spare the factory time. |
| Clan Invasion | 3050-3061 | No. Every C-bill goes to OmniMechs and Clan tech. |
| Civil War | 3062-3067 | Maybe. A Capellan or St. Ives shop could build a testbed. Still no buyer. |
| Jihad | 3068-3085 | **Second prototype, 3072.** The Word of Blake revives the LAM with the Spectral series, and static defence of hidden bases is exactly the Blakist problem. Limited production, 3078 to 3085, and it dies with the Word. |
| Dark Age | 3086-3150 | **Production, 3149.** Clan Hell's Horses puts the QuadVee into production in 3136 (Arion, Cyllaros, Harpagos). A QuadVee-derived gun platform is a small step, and the Horses already mix vehicles and 'Mechs. This is where the class finally ships. |
| ilClan | 3151 onward | In service in small numbers. The Lyran Commonwealth takes a vehicle licence in 3151 (see section 5). |

**Short answer:** prototype in 2694 (Star League, cancelled), prototype again in 3072
(Word of Blake, limited run), and reach real production in 3149.

### Why the mobile profile is old news

The reduced charge needs no new technology. Bagged charges have been cut short since
pre-spaceflight, so the 2694 prototype can already defend itself. That removes one excuse
and leaves the real one: the SLDF does not want a vehicle that must stop to be useful.

## 4. Why it never becomes common

- A locked vehicle is the easiest target on the field: −4 to hit and aimed shots.
- Artillery already exists on vehicles that can drive away. The mode adds cost, not reach.
- The LAM and the QuadVee both show the pattern: mode-changing machines are expensive,
  fragile and rare. This class inherits that.

## 5. Sample unit: the GBN-2S Gabion

A production example, checked line by line against Total Warfare, TechManual and Tactical Operations.

The name is checked (15 December 2026): no canon BattleTech unit called Gabion was found on
Sarna, in the mech.guide unit index (about 8,700 units), or on Mordel.Net (all public
designs: canon and custom; name search returned 0 units).

| | |
| --- | --- |
| Type | Combat vehicle, tracked, Inner Sphere |
| Mass | 80 tons |
| Chassis | Arcturan HVT-8 standard |
| Engine | 320 XL fusion, 17.5 tons |
| Cruising / flank | 4 / 6 (64 km/h) |
| Armour | 18 tons standard, 288 points: front 70, sides 50/50, rear 40, turret 78 |
| Armour maximum | 320 points (3.5 × 80 + 40). 288 is legal. |
| Turret | 2 tons (10% of the 20-ton Sniper, rounded up) |
| Armament | 1 Sniper artillery piece, 3 machine guns |
| Ammunition | 4 tons Sniper (40 rounds), 0.5 ton machine gun (100 rounds) |
| Emplacement gear | 4 tons (5%), 1 critical slot in the body |
| Battle Value | 1046 base, 1151 with the rule's +10% gear modifier |
| Manufacturer | Arcturan Heavy Vehicles, Arcturus |

**Engine shielding:** A combat vehicle's fusion engine weighs 1.5 times the Master Engine
Table weight for shielding (TechManual p. 101). A 320 standard fusion engine weighs 34 tons
(22.5 × 1.5 = 33.75, rounded up to the half ton), which does not fit this 80-ton design.
The 320 XL fusion engine weighs 17.5 tons with shielding (11.5 × 1.5 = 17.25, rounded up
to the half ton). The hull keeps its speed, gun and gear, and uses the 5 tons saved for
more armour.

**Mass:** 8 structure + 4 controls + 17.5 engine + 2 turret + 20 gun + 4 gun ammo + 1.5
machine guns + 0.5 machine gun ammo + 0.5 CASE + 4 gear + 18 armour = 80 tons.

**Battle Value:**
- Defensive: 288 × 2.5 = 720, plus 40 structure points × 1.5 = 60. Total 780, × 0.9 for
  tracked (TechManual p. 316), × 1.2 for the +2 target modifier at flank speed = 842.4.
- Offensive: Sniper 85, its ammo 44 (Tactical Operations p. 383), two forward machine guns
  10, one rear machine gun 2.5 (rear weapons count half), their ammo 0.5, plus 40 for half
  the tonnage = 182, × 1.12 for flank 6 = 203.84.
- Total 1046.24, rounded to 1046. With the rule's +10% gear modifier: 1046 × 1.1 = 1150.6,
  rounded to 1151.

TechManual does not list artillery BV. The Sniper values (85 for the piece, 11 per ton of
ammunition) come from Tactical Operations p. 383.

**Overview.** The Gabion is the Lyran licensed build of the emplacement vehicle class, in
service from 3151. Arcturan Heavy Vehicles sells it as a defensive gun that can also escort
itself. The sales line is simple: "It drives there, it digs in, it reaches out."

**Capabilities.** In mobile mode the Gabion moves 4/6 and its turret traverses. The Sniper
fires a short charge: 10 damage out to 12 hexes with a minimum range of 2. That keeps scout
vehicles and infantry away, and it needs no second gun. To lock, the crew spends one turn
with no movement and no fire. The gear drops four outriggers and two recoil spades, and the
turret locks with the hull. From the next turn the Sniper fires as artillery: 18 mapsheets, full
blast, scatter and flight time. While locked, every direct-fire attack on the Gabion gets
−4 to hit and may be an aimed shot, so the crew wants hull-down ground and a friend to
watch the flanks.

For infantry the Gabion carries three machine guns, two forward and one rear, with 100
rounds in a CASE-protected bin. The rear gun covers the dead zone behind the hull, which is
the arc the Sniper cannot reach when locked.

**Deployment.** The Lyran Commonwealth buys the Gabion for static defence of repair depots
and drop ports. Mercenary commands use it as a fire base that can move between positions
without a prime mover.

**Other hulls.** Each chassis carries one gun type. The Thumper version and the Long Tom
version are separate hulls with their own record sheets, not variants of the Gabion. A gun
swap on one hull does not balance.

**Notable.** Sergeant Vela Ortíz of the 12th Donegal Guards held a river crossing for six
hours with two Gabions, using the short charge at 10 hexes to keep a hover tank company
honest and the full charge to break the follow-up. Her crew painted "DIG IN, DIG OUT" on
the barrel.
