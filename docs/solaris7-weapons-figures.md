# Solaris7 Custom Weaponry: our Battle Value, C-bills and Alpha Strike rows

The old Solaris7 site let players post their own weapons (`/weapons/weaponinfo.asp?ID=N`). 241 of those pages were saved
by the Wayback Machine. Each prints a range, weight, heat, damage, criticals and ammunition, with a few lines of how the
weapon works. Almost none prints a Battle Value or a price, and none an Alpha Strike value. Every such figure below is the
Salvage Rights Archive Team's. A built row's `credit` says so, and its `printedNote` gives the page's rule in our words.

The data lives in `packages/family-battletech/src/data/solaris7-weapons.ts` (the catalog rows) and
`solaris7-weapon-figures.ts` (Battle Value, C-bills, Alpha Strike rows). The list of all 241 pages is the digest
`list/solaris7-weapons`. The Solaris7 page shows it under "Custom weaponry from the old site". The tests are
`rules/solaris7-weapons.test.ts` and `ui/fan-tro/Solaris7Weapons.test.tsx`.

## 1. What is built

| State | Pages | What it means |
| --- | --- | --- |
| Built | 90 | At Fan-made: weapons and items for 'Mechs, ProtoMechs, ships and fighters. One page repeats another and shares its row |
| Built at Unlimited | 22 | Jokes and unbalanced weapons (99,999 damage, WarShip guns far off the official ones), at our highest level. One also has a balanced version of ours at Fan-made |
| Built as a rule | 2 | Two ProtoMech pages that are construction rules, in the ProtoMech editor at Fan-made (section 11) |
| Still to build | 104 | Personal weapons (23), a battle armor torpedo, and 'Mech, ProtoMech and naval pages whose figures are partial or need a rule of ours |
| Official gear under a maker's name | 2 | BBI BattleGrade (standard armor) and WF Special Blend (ferro-fibrous) |
| Lost | 21 | The saved copy keeps only the reviews, not the weapon |

Built rows are `rulesLevel: "fan-made"`: offered at Fan-made in every edition whose ladder has that level (owner
ruling 13). They mount on 'Mechs and IndustrialMechs, and on vehicles where the page says so.

## 2. The base weapon

Each built weapon names the official weapon it is closest to in job: a laser, a PPC, an autocannon, a Gauss rifle, a
machine gun, a flamer, an LRM, an MRM, an SRM or a vibroblade. The base's Battle Value is TechManual p. 317. Its C-bills are TechManual pp. 290-291.

## 3. Battle Value

    BV = base BV x (damage / base damage) x (long range / base long range) x rate

- **damage** is one shot's damage. A launcher counts its missiles: a Light LRM 20 is 20 points.
- Where the page's damage is not a plain number (a cluster, a falling-off spread), the spec gives an effective damage, the
  share that lands on average.
- **rate** counts shots a turn against the base's. It is 1.5 for the Gigas triple-rate autocannons, which fire three
  shots where their Ultra base fires two. It is 0.5 for the Pulse Cannon, which fires every other turn.
- **Ammunition**: a ton is worth the weapon's BV / 8 under the current system and BV / 8.9 under the old one. These
  are the official ammunition-to-weapon ratios, rounded.
- **The old system (BV1)** takes the weapon's figure unchanged.
- **A page that prints its own Battle Value keeps it.** The High-Focus lasers print 185, 72 and 24.
- **A weapon the formula cannot read** gets a fixed figure, which its `ours` note explains. The Stunner is 88, half the
  PPC's, because it shuts a location down for a turn and does no damage.

Example: the Light LRM 20 has the LRM 20's 20 missiles but reaches 20 hexes, not 21. 181 x (20 / 20) x (20 / 21) = 172.
A ton of its ammunition is 22.

## 4. C-bills

    price = base C-bills x (damage / base damage) x rate, rounded to the nearest 1,000

A ton of ammunition costs what a ton of the base's costs, or 10,000 C-bills where the base has none. A page that prints a
price keeps it. The Cypher Communications System is 250,000, half the page's 500,000 for two suites.

## 5. Alpha Strike

Each weapon gets a row in the same form as the official conversion table's (Alpha Strike: Commander's Edition pp. 96-101).

    value = damage x accuracy / 10

- **Short** is the value, cut by (1 - minimum range / 12) for a weapon with a minimum range.
- **Medium** is the value if the long range is 4 hexes or more.
- **Long** is the value if the long range is 16 or more.
- **Extreme** is the value if the long range is 24 or more.

Accuracy is the share of its damage that the official table counts for the base's kind:

| Kind | Accuracy |
| --- | --- |
| Direct-fire lasers, PPCs, autocannons, Gauss | 1 |
| Pulse | 1.1 |
| LRM | 0.6 |
| LB-X | 0.63 |
| SRM | 0.83 |
| Ultra | 1.5 |
| Gigas triple rate | 2.1, and heat x 3 |
| Pulse Cannon | 0.5 (every other turn) |

The usual conversion steps then apply to the row as to any other, including the x0.75 for under 10 shots of ammunition
(p. 101). A Light LRM 20 with one ton converts to Medium 0.9, as the official LRM 20 does.

19 built items have no row, and the list says why for each one. Some do something Alpha Strike has no rule for: a
location shut down for a turn, or a thrown ECM field. Some are too small to count: 10 armor points are under the 30 that
make one point on a card.

## 6. ProtoMechs

The site filed 24 pages under ProtoMechs. 12 are built as Clan rows for ProtoMechs only, or for 'Mechs too where the page
says so. A ProtoMech is a Clan unit, so a page with no maker named is a Clan row. The Anti-ProtoMech Missile is an Inner
Sphere row, as its page says, and goes on a Mixed Technology ProtoMech. Two pages filed here (the Holy Avenger, 7 tons, and
the APM MRM) are made for 'Mechs and are 'Mech rows.

- **Weights** in kilograms are tons in the row: 200 kg is 0.2.
- **Ammunition** is given as shots a ton, from the page's weight a round: a 10 kg round is 100 shots a ton. The builder
  weighs a ProtoMech's rounds at 1,000 kg over that figure, for any weapon TechManual's table does not list.
- **Melee blades** (the beam saber, the Holy Avenger) are rows like the vibroblades: a fixed damage and no range. Their
  Battle Value and price are the nearest vibroblade's, scaled by damage. Alpha Strike counts melee in the physical attack,
  so they have no weapon row.
- **The anti-ProtoMech weapons** fire only at ProtoMechs. Their Battle Value is half the method's, and they have no Alpha
  Strike row.

## 7. Naval pages

The site filed 47 pages under naval. Six are on the ordinary scale and are built:

- **Ship weapons** (the Naval 'Lightning' PPC, the Focused Plasma Laser and the Arrow IV Vertical Launcher) are vehicle rows. A
  ship is a vehicle in the game.
- **The Particle Projection Torpedo** goes on 'Mechs and vehicles. Like the official torpedoes, it fires underwater only,
  which the board does not check.
- **The two DSI lasers** are fighter rows. Each fires twice a turn, so their Battle Value, price and Alpha Strike row count
  both shots, and their heat is doubled.
- **The Arrow IV Vertical Launcher** is Arrow IV artillery with half the reach (4 mapsheets). Its Battle Value is half the
  Arrow IV's. Its price is the page's.

The WarShip guns are not built. Each is far off the official capital weapons: the ELF Cannon does 160 damage for 100 tons,
where the Naval Laser 55 does 55 for 1,100 tons. The list gives the comparison for each one.

## 8. Pages with partial figures

Some 'Mech pages leave a figure out or put a rule in place of one. Where the text gives the rule, the page is built:

- **The MicroMissile LRMs** keep the LRMs' damage and reach, so their Battle Value and price are the LRMs'.
- **The Multihead Rocket Launcher** is a Streak in all respects, the page says. Its row carries `allHit`, so the board
  lands all six missiles as it does a Streak's. The 6 in its name is ours.
- **The Arrow VI** is Arrow IV artillery out to 6 mapsheets. Its Battle Value is the Arrow IV's scaled to that reach.
- **The Decapitating Sword Particle Cannon** alternates 15 and 10 damage while its capacitor recharges. It is counted at
  12.5.

The Annihilator autocannon fires 12 shots a turn, of which 2D6 hit. The board fires a gun's shots one at a time, so that
page waits.

## 9. Jokes and unbalanced weapons, at Unlimited

The owner's ruling (2026-12-21): jokes and unbalanced items are built too, at Unlimited, our highest level, so they sit
out of the way of a Fan-made game. Each page's entry says why it is there. Their figures come by the same method.

- **A figure the method would make absurd** is fixed. The 99,999-damage grenade's Battle Value is its damage again.
- **The five WarShip guns** are capital rows. Their capital damage is the page's damage over 10, and each has a bay class
  and range class like the official ones. Battle Value and price come from the nearest official capital weapon, per
  capital point: NAC Long 189.6 BV, NAC Medium 141.6, NL and N-PPC Extreme 252. They have no Alpha Strike row: a
  ship's capital attack counts them.

Every page with figures is now built.

- **Ranges in meters** convert at 30 m a hex: the Thermal Nuclear Fusion Cannon's 25/550/1,050 m are 1/18/35 hexes, and
  the "Quick" Cannon's 100/550/800/1,200 m are a minimum of 3 and 18/27/40. The Quick Cannon's 9.5 damage is 10.
- **The Artillery Laser** prints a range line of 28/0/0/33. We read it as a minimum of 28 and a reach of 33. As printed it
  goes in at Unlimited, at a Battle Value of 107: the method's 708 for the 5 hexes of its 33 it can fire in. Our balanced
  version, the Horizon Laser, is at Fan-made: 20 damage at 18/26/33, minimum 10, 15 heat, 14 tons and 7 slots,
  for a Battle Value of 600 (708 less 15% for the minimum). The Heavy Gauss Rifle, 18 tons for 25 damage, is the yardstick
  for its weight. Like any energy weapon, it needs power amplifiers on a unit without a fusion engine.
- **The BBI Manslaughter Rifle** is the Light Machine Gun's figures at half the reach (1/2/3), so its price is half.
- **Two armors** (BBI BattleGrade, WF Special Blend) are makers' names for standard and ferro-fibrous armor. The list
  names the official armor each one is.
- **Two ProtoMech pages became rules** (section 11). The LAM conversion equipment filed under ProtoMechs is the
  ProtoLAM. The Inner Sphere ProtoMech components page is the Inner Sphere ProtoMech link, tied to the
  official interface cockpit.

## 10. Dates and credit

- A page prints no year. A built row is available from **3060**, the site's own era, with `yearsInferred`.
- A page that calls its weapon a prototype gets that year as `prototypeYear`. Production follows two years later.
- **A Fan-made prototype is Fan-made** (owner ruling, 2026-12-21). In its prototype years an official item needs
  Experimental rules (IO:AE p. 27). A Fan-made item keeps its own level instead, since Experimental is below it
  (rules/levels.ts `levelIn`). The same holds for Licensed non-canon and Unlimited items. A prototype with figures of
  its own is a row of its own, as the official prototype XL engine and prototype TSM are.
- The credit names the armory that listed the weapon, where one did (73 pages). Otherwise it says the weapon was
  posted by an unnamed member. The old site showed designers' e-mail addresses; none is kept.

## 11. ProtoMech rules from two pages

Both are in `data/protomech.ts` at Fan-made, and the list shows them under "Built as a rule".

**ProtoLAM, page 676.** This is a chassis in the ProtoMech editor, a biped with arms.

From the page:
- The conversion equipment weighs a tenth of the tonnage (600 kg on a 6-ton ProtoMech).
- The fighter mode carries 30 fuel points.
- Its Safe Thrust is the Walking MP.

Ours:
- **Price.** The conversion costs 0.75 of the structure and equipment cost, added before the final multiplier. That is
  what a Land-Air 'Mech's conversion costs (IO:AE p. 181); the page points to the Land-Air 'Mech rules for the rest.
- **Maximum Thrust** is 1.5 times the Safe Thrust, rounded up, as a fighter's.
- **Years.** It is a prototype from 3060 and in production from 3065.
- **Battle Value** is the ProtoMech's own, with nothing added for flight.
- **The record sheet** shows the fighter mode on the options line, for example "fighter Safe/Max Thrust 4/6, 30 fuel".

**Inner Sphere ProtoMech link (lenses and spinal chip), page 703.** This is a cockpit in the ProtoMech editor. Inner
Sphere pilots without neurohelmets drive a copy of a Clan ProtoMech: contact lenses let them see as the unit does, and a
chip in the spine moves it.

It is built as the official interface cockpit is:
- 500 kg, or 750 kg from 10 tons.
- 1,000,000 C-bills.
- No change to the Battle Value.
- The unit is Mixed Technology.

Ours:
- **Years.** It is a prototype from 3058, in production from 3060, and its last year is 3070. It gives way to the
  interface, which comes in 3071 (IO:AE p. 33). The page prints no years.
- **Prototype years at Fan-made.** Both rules are Fan-made in their prototype years too (section 10).

The page's "2-9 tons" is the ProtoMech weight range of its day. The link is not limited to it: from 10 tons it weighs
what the interface does.
