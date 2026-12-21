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
| Built | 57 | 'Mech weapons and items with complete figures: 49 weapons and 8 other items, with 30 ammunition rows |
| Still to build | 156 | ProtoMech (24), naval (47) and personal (23) weapons, and 'Mech pages whose figures are partial |
| Not playable | 7 | Jokes (99,999 damage) or ranges the saved page garbled past reading |
| Lost | 21 | The saved copy keeps only the reviews, not the weapon |

Built rows are `rulesLevel: "fan-made"`: offered at Fan-made in every edition whose ladder has that level (owner
ruling 13). They mount on 'Mechs and IndustrialMechs, and on vehicles where the page says so.

## 2. The base weapon

Each built weapon names the official weapon it is closest to in job: a laser, a PPC, an autocannon, a Gauss rifle, a
machine gun, an LRM or an SRM. The base's Battle Value is TechManual p. 317. Its C-bills are TechManual pp. 290-291.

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

11 built items have no row, and the list says why for each one. Some do something Alpha Strike has no rule for: a
location shut down for a turn, or a thrown ECM field. Some are too small to count: 10 armor points are under the 30 that
make one point on a card.

## 6. Dates and credit

- A page prints no year. A built row is available from **3060**, the site's own era, with `yearsInferred`.
- A page that calls its weapon a prototype gets that year as `prototypeYear`. Production follows two years later.
- The credit names the armory that listed the weapon, where one did (73 pages). Otherwise it says the weapon was
  posted by an unnamed member. The old site showed designers' e-mail addresses; none is kept.
