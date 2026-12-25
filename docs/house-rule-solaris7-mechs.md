# House rule: the players' 'Mechs of the old Solaris7 armories

Players kept their own 'Mech designs in armories on the old Solaris7 site. The app builds them as they were
designed. Most need no house rule, only the right rulebook. This page says which book each kind of design uses,
why some of their parts are not allowed where the designer put them, and which rule and items we wrote to let
them be played.

The app reads the rules below from `packages/family-battletech/src/data/solaris7-mech-gear.ts`.

## Which rulebook a design was built for

The Battle Value a page prints is the best evidence, because the old and the new systems give different figures.
After that come the checks, the program that made the design, and the day it was posted. A note on each unit gives
the day and the book.

- **Master Rules, Revised** for most of them, with Maximum Tech's fractional accounting where the weights need it.
- **The current rules** for a design whose Battle Value is that of the current system, or that uses newer
  equipment.

## Why a part is not allowed in a place

| Part | Master Rules, Revised, with Maximum Tech | The current rules (TechManual) |
| --- | --- | --- |
| CASE | Inner Sphere: torsos only. Clan: anywhere | Inner Sphere: torsos only |
| A weapon split over two locations | Some heavy weapons, over two locations next to each other | A weapon of ten or more slots, over an arm and its side torso or a side torso and the center torso. Never a leg (p. 57) |
| Stealth armor | Two slots in each arm, leg and side torso (p. 147) | The same |
| Null-Signature System | One slot in each of seven places (Maximum Tech, p. 83) | The same places, as Experimental equipment |
| Coolant pod | Torsos only (Maximum Tech, p. 77) | Torsos only |
| Jump jets | Torsos and legs | Torsos and legs |
| Land-Air 'Mechs | Not in the book. The app takes their rules from the BattleTech Compendium | Allowed, but not with an XL, light or XXL engine, armor or structure that takes up slots, or Clan parts (Interstellar Operations: Alternate Eras, p. 108) |

Where the part only had no room in its place, we moved it to the nearest place that has it, and the unit's note
says from where to where.

## As designed (ours)

A player's old design may be played as its designer made it where it breaks one of these rules:

- it weighs more or less than its tonnage;
- an item sits in a place its book bars;
- there are too few slots for its structure, armor or heat sinks;
- its body, or an item it carries, is not in the book it was built by;
- it has an engine or part the book keeps for IndustrialMechs;
- a pod holds an item that only the base of an OmniMech may carry.

The check says what is wrong, as a note and not an error. Nothing else about the design changes: its armor, speed
and Battle Value are those of its sheet. What is kept is written down for each design, so anything you change
beyond that is checked as usual. Agree on it with your opponent before the game.

The rule covers only what a design cannot lose without being redesigned. Other errors stay errors, such as
equipment newer than the design's year, and the unit's note says that it has one.

## The Land-Air 'Mechs

Six Land-Air 'Mechs are built under Master Rules, Revised, with the Land-Air rules of the Compendium: the Stinger
LAM STG-LAM2 and the GeoWing G3O-R6E by Lonely Coyote, the GN Flag Mk II and the Flag 1 by Tigershark, the
Hippogriff HGF-3-IPD by Thunder and the Mindflayer MND-8A by Nightstalker666. We tried each under the current rules
first. Those bar parts that make these designs what they are. Their Alpha Strike cards use the current conversion.

The seventh, the Perigrine Falcon PGFL-1 by User B., needs 50 slots and has 39, so no edition can build it.
We made our own version by the current rules, the Perigrine Falcon PGFL-1SR. It is in the Fan TROs
under Units, and its page says whose idea it was, why we built it, what we kept and what is ours.

## Clan Rotary AC/10 and AC/20, from the old site's weapon list

| | Tons | Slots | Heat a shot | Damage a shot | Range | Shots a ton | Battle Value | Ammunition |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Rotary AC/10 | 14 | 7 | 3 | 10 | 6/12/18 | 10 | 778 | 97 |
| Rotary AC/20 | 16 | 10 | 7 | 20 | 4/8/12 | 5 | 878 | 110 |

Both fire one to six shots a turn and jam as the other rotary autocannons do.

**Ours:** the prices (400,000 and 600,000 C-bills), and the Battle Values, which we worked back from the figures
printed for the designs that carry them.

## Thunderbolt (OS), as Lonely Coyote used it

1 ton, 1 slot. One Thunderbolt missile in a disposable launcher: heat 3, damage 5, minimum range 5, range 6/12/18.
It fires once in a game.

**Ours:** everything but the name, the weight and the slot. The figures are those of the Thunderbolt 5 (Maximum
Tech, Revised, p. 84), with a fifth of its Battle Value (13) and half its price.

## Recon Pod, by the armory Kinnetic Impact Weapons Industries

Half a ton, 1 slot. A camera for all weathers that sees ultraviolet and infrared, with a range of 22/44/66 hexes.

**Ours:** it works as the Recon Camera of Tactical Operations does and costs the same, it adds no Battle Value,
and on an Alpha Strike card it gives Recon (RCN).

## Torso Scabbard, from the design file of the IAI-2G

Half a ton, 1 slot. A sheath on the torso for the sword, so that the hand is free while there is no fight. It does nothing in play.

**Ours:** the price, 1,000 C-bills, that it adds no Battle Value, and that drawing the sword takes no time.

## Rail Gun and Anti-Air LRM, from Technical Readout: Nuts & Bolts

| | Tons | Slots | Heat | Damage | Range | Shots a ton | Battle Value | Ammunition |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Rail Gun | 15 | 7 | 1 | 14 | 5/8/12 | 12 | 145 | 18 |
| Anti-Air LRM 5 | 2 | 1 | 2 | 1 a missile | 7/14/21, minimum 6 | 24 | 64 | 8 |
| Anti-Air LRM 10 | 5 | 2 | 4 | 1 a missile | 7/14/21, minimum 6 | 12 | 128 | 16 |
| Anti-Air LRM 15 | 7 | 3 | 5 | 1 a missile | 7/14/21, minimum 6 | 8 | 193 | 24 |
| Anti-Air LRM 20 | 10 | 5 | 6 | 1 a missile | 7/14/21, minimum 6 | 6 | 258 | 32 |

The Rail Gun goes through one tank and into the next. If a vehicle stands in the line of fire, make a to-hit roll
for each one in the way as well as for the target.

- Hit in the front, the rear or the turret, a vehicle takes 6 points to its armor and 6 to its structure.
- Hit in a side, it takes 4 points to both sides and a critical hit on everything in that place.
- A turret hit on a vehicle with no turret goes on without harm.
- Conventional infantry takes 4 points.

Its critical hits and heat are those of a Gauss rifle.

The Anti-Air LRMs fire only at units that use VTOL or WiGE movement and at aerospace units, with -2 to hit, and
never at a target on the ground.

**Ours:** the prices (300,000 C-bills for the Rail Gun, and half as much again as an LRM of the size for the
Anti-Air LRMs) and the year, 2437, when the book's story has them. The app does not play a rail gun's shot through
several vehicles, and the Anti-Air LRMs have no Alpha Strike figures, so a 'Mech that carries one gets no card.

## Captain's Inner Sphere Heavy Laser and Railgun

| | Tons | Slots | Heat | Damage | Range | Shots a ton | Battle Value | Ammunition |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Inner Sphere Heavy Laser | 9 | 5 | 16 | 16 | 5/10/15 | | 296 | |
| Railgun | 30 | 22 | 5 | 50 | 11/22/33, minimum 10 | 2 | 1,600 | 200 |

The laser is the Word of Blake's copy of the Clans' heavy large laser, without its penalty to hit. When a critical
hit strikes it, it melts down: 25 points of damage to its location and one more critical hit there.

The Railgun explodes for 60 points when a critical hit strikes it. When it fires, roll Piloting to stay standing:

- an assault 'Mech at +1, a heavy one at +2, and twice that if it moved this turn;
- a medium or light 'Mech falls without a roll;
- a superheavy 'Mech rolls only if it moved, with no penalty.

It is far stronger than anything its size, so it is in the equipment list at Unlimited.

**Ours:** the prices (267,000 and 1,000,000 C-bills), the years (3068 and 3067), the Battle Values, and that a light
'Mech falls as a medium one does. The app does not roll the meltdown, the explosion or the fall: do that at the table.

## Two rounds from the site's articles

| | For | Shots a ton | C-bills a ton |
| --- | --- | --- | --- |
| Penetrator Gauss round, by Mark Tsunami | the standard Gauss Rifle | 4 | 100,000 |
| Hyper-velocity LRM, by Lancehead | Inner Sphere LRM launchers | half the standard rounds | 90,000 |

The Penetrator does 15 points of damage, with a minimum range of 3 and a range of 7/15/22. Every hit rolls for critical
hits with +1 to the roll, even where armor is left.

The hyper-velocity LRMs do 1 point each. Attacks with them get -1 to hit, and an Anti-Missile System cannot stop them.

**Ours:** the year, 3067, and the Battle Values: a ton of either counts as a ton of standard rounds. The app does not roll
the Penetrator's critical hits or apply the missiles' bonus to hit: do that at the table.

## Claws and combustion engines at the Custom levels

At Fan-made and Unlimited, a BattleMech of any edition may mount Claws, and under the current rules it may run on an
internal combustion engine. The two may be used together, as the Besshi by Ice Hellion does.

- With that engine a BattleMech has no free heat sinks. It carries power amplifiers for a tenth of the weight of its
  energy weapons, as an IndustrialMech does (TechManual, pp. 71 and 74).
- Under Master Rules, Revised the engine is the low-tech one of Maximum Tech (p. 64), with that book's amplifiers.
- The claw has the weight, damage and Battle Value factor of Tactical Operations: Advanced Units and Equipment.

**Ours:** all of it. No edition has both.

## Narrow Hulls, by Coalition

Two bodies for a two-legged 'Mech, from an article of 7 August 2005. They are in the 'Mech editor under Configuration, at
the Fan-made level.

| | Slots in each side torso | Slots in the center torso | To hit, from the front or rear | To hit, from a side | Price |
| --- | --- | --- | --- | --- | --- |
| Narrow Hull | 9 | 18 | +1 | | +20% |
| Narrow Hull, second generation | 6 | 24 | +2 | -1 | +40% |

Front and rear go by the way the torso faces. The map board applies the modifiers to shots.

For a critical hit in the center torso, the first die picks the group of six slots and the second the slot. With three
groups that is 1-2, 3-4 or 5-6.

**Ours:**

- With four groups the first die picks 1 to 4, and a 5 or 6 is rolled again. The article leaves this to the players.
- In a side torso of 9 slots, use the usual two dice and roll again past the ninth slot.
- The years are 2612 and 3053, when the Marauder and the Bushwacker came out. The article names them as examples.
- Each hull counts as 1 more in the Target Movement Modifier of the Battle Value.
- The Alpha Strike card does not count the hull, and MegaMek has no such body, so there is no MegaMekLab download.

## Heavier Internal Structure

A house rule by Coalition. A 'Mech gives more of its tonnage to its internal structure, and can then carry more armor.
Choose it in the 'Mech editor at Fan-made or Unlimited.

| Extra structure | Armor maximum of every location but the head |
| --- | --- |
| 1% of the tonnage | +20% |
| 2% | +35% |
| 3% | +45% |
| 4% | +50% |

The armor is bought as usual. The 'Mech gains no structure points and adds 1 to all its Piloting Skill Rolls. A
structure or armor type that takes critical slots takes 2 more. Repairs to the structure take 25% longer.

**Ours:** the weight is rounded with the rest of the structure, up to half a ton, and a part point of armor is lost.
Stealth armor and other types with a fixed place for each slot take no more slots, and patchwork armor does not either.
Each percent adds a tenth to the structure's price. The Battle Value counts the armor and not the piloting penalty. It is
not for OmniMechs, FrankenMechs or 'Mechs over 100 tons. The map board adds the 1 to the piloting rolls.

## The Falcon missiles

Two rounds against aircraft, by DeadFish.

| | For | Shots a ton | C-bills a ton | To hit | To destroy the engines |
| --- | --- | --- | --- | --- | --- |
| Falcon IV | an Arrow IV launcher made to fire it | 5 | 45,000 | 75% + 0.2% a ton of the target | 100% - 0.5% a ton |
| Falcon 5 | any Thunderbolt 5 launcher | 12 | 75,000 | 60% + 0.3% a ton of the target | 80% - 0.5% a ton, + 10% for each earlier miss of the engines |

The rules text in the app has every modifier: ECM, stealth armor, active probes, the launcher's own aids, the kinds of
engine, and DropShips.

**Ours:** the Falcon IV's year (3067), its shots, both prices, and the Battle Values: a ton counts as a ton of the
launcher's standard rounds. The app carries the rounds and does not roll them: do that at the table.

## The Modular Support Weapon Mount

A mount by Toby that carries an infantry support weapon on a 'Mech: a quarter of a ton of aiming gear, in one slot,
with modules that change to suit the gun. The gun must be ballistic and weigh 250 kg at most. A ton of ammunition is
200 shots.

**Ours:** the page gives no figures for play. The mount and its gun count as half a ton together, and every gun plays
the same: no heat, damage 1, range 1/2/3, and extra damage to conventional infantry as a machine gun. The mount costs
5,000 C-bills and a ton of ammunition 1,000. Its Battle Value is 3, and 1 for a ton of ammunition. The year is 3067.

## The Protean Space Land-Air 'Mech

A Land-Air 'Mech for space as well as the ground, by ketsuen ryu (24 November 2005). The rules text in the app covers its
movement, damage and construction. The 'Mech editor builds one at Fan-made in every edition, and its sheet has a page for
both forms (`packages/family-battletech/src/data/space-lam.ts`). Its flight is for the table: the map board plays it as a
'Mech only. As a fighter it is hit on these tables; a 2 is also a critical hit.

| 2D6 | Nose | Aft | Side | Above or below |
| --- | --- | --- | --- | --- |
| 2 | Center torso | Center torso (rear) | Near torso | Center torso |
| 3 | Right arm | Right arm | Far torso | Right torso |
| 4 | Right torso | Right arm | Near arm | Right arm or leg |
| 5 | Right torso | Right torso (rear) | Center torso | Right torso |
| 6 | Center torso | Right leg | Near torso | Right arm or leg |
| 7 | Center torso | Center torso (rear) | Near torso | Center torso |
| 8 | Center torso | Left leg | Near leg | Left arm or leg |
| 9 | Left torso | Left torso (rear) | Center torso | Left torso |
| 10 | Left torso | Left arm | Near arm | Left arm or leg |
| 11 | Left arm | Left arm | Far torso | Left torso |
| 12 | Head | Head | Head | Head |

**Ours:** the article breaks off at a critical hit to the fuel tank, which we treat as a fighter's fuel hit. For "arm or
leg" we take the arm from above and the leg from below. The conversion gear takes no critical slots, since the article
names none, and there is no penalty for its weapons on the ground, since the article gives no figure for one. For its
cost, Battle Value and Alpha Strike card (BIM) we count it as a bimodal Land-Air 'Mech, which has the same two forms.
