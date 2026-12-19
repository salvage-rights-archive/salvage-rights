# Pleiades Mechworks' equipment in Alpha Strike

The 32 equipment rows from the r/NormalBattletech posts by u/PleiadesMechworks (CC BY-NC 4.0) are Classic BattleTech gear. The posts print no Alpha Strike figures, and the Alpha Strike Companion ignores an item its tables do not list (p. 101). Everything below is the Salvage Rights Archive Team's work and is unofficial. The method is the one used for Sampson (docs/archaeology-sampson-figures.md, section 6).

## Weapons

The improved weapons differ from the standard ones only in weight and slots, so each uses the standard weapon's own row in the Companion. The others have rows of ours in data/as-convert-fan.ts:

| Row | Heat | S / M / L / E | Working |
| --- | --- | --- | --- |
| Autocannon/12 | 4 | 1.2 / 1.2 / - / - | 12 damage, 4/8/12; earns AC |
| Light Autocannon/10 | 3 | 1 / 1 / - / - | 10 damage, 4/8/12; earns AC |
| Light Autocannon/20 | 7 | 2 / 2 / - / - | 20 damage, 2/4/6; earns AC |
| Rotary Autocannon/10 | 18 | 4 / 4 / - / - | 4 shots hit x 10; heat 6 x 3 |
| Rotary Autocannon/20 | 42 | 8 / 8 / - / - | 4 shots hit x 20; heat 6 x 7 |
| Vehicle-Mounted Recoilless Rifle | 0 | 0.3 / 0.3 / - / - | 3 damage, 2/4/6 |

The Companion's rotary rows give the damage of 4 shots and the heat of 6 (Rotary AC/2: 0.8 and 6; Rotary AC/5: 2 and 6), and it asks for 60 shots a weapon before it drops the x 0.75 for too little ammunition. Ours follow both.

Left out: the recoilless rifle's extra 2D6 against infantry, which Alpha Strike has no rule for.

## Ammunition

- An improved autocannon is fed by the standard bins of its bore.
- Boosted rounds count as shots for a standard, improved or /12 autocannon, never for a light one.
- Spitfire and Beehive rounds count as shots for the LRM launchers, when the unit carries one size of launcher. The Companion does not say how special munitions count, so for canon rounds the app still stops and says so where it matters.

## Abilities

The "Personal" ECM Suite works in its own hex only. One hex is 2", so it earns the book's own Light ECM (LECM). The rest earn codes of ours; data/as-fan-abilities.ts holds the play text.

| Row | Ability | From the post | In Alpha Strike | Point Value |
| --- | --- | --- | --- | --- |
| Advanced Ammunition Feed | AAF | bins mix round types | an attack may split the AC value between two kinds of round | 1 (Battle Value 10) |
| Alcyone Targeting System | ALC | -2 on the cluster table; ignores the target's movement | LRM or SRM value alone, 1 less, ignoring TMM | a fifth of its LRM and SRM values |
| Assault Smoke Launcher | ASL# | one shot, heavy smoke 3 hexes across | heavy smoke 6" across, once for each launcher | none |
| Boosted rounds | BAC# | longer range, more heat, worse up close | AC value alone: +1 at Short, -1 at Long, and -1 at Medium for the /20 only; the /5 reaches Extreme and the /10 Long; 1 heat from bore 10 up | none |
| Beehive LRMs | BEE | range 2/4/6, +1 to hit, -1 on the cluster table | LRM value alone within 12", +1, the Medium value even at Short | none |
| Blue Saviour | BSF | halves energy damage both ways, AMS, hostile ECM, 7 heat | the same effects at Alpha Strike's scale, 1 heat a turn | Armor Factor x 1.2 |
| Recon Drone | RDL# | two drones, 8 levels up, falling 1 a turn | 8" up, falling 1" a turn; shows 16" around | none |
| SR-1 heat sink | JHS# | jettison for -4 heat | jettison for -1 heat, once for each | none |
| Spitfire LRMs | SPF | -2 on the cluster table, smaller groups | 1 less damage, two critical hit rolls on structure | none |
| Rotary AC/10 | HRR | a Piloting roll to fire more than one shot on the move | the same roll against Skill; or single shots for 3 less damage | none |
| Rotary AC/20 | SRR | a Piloting roll always; jumping destroys the 'Mech | the same at the post's harder modifiers; or single shots for 6 less | none |

How the scale was set:

- A hex is 2", a level is 1" and 10 damage is 1. Heat of about 5 to 10 is 1, as on the Companion's heat table (p. 124); the SR-1's 4 is rounded up to 1.
- A Classic Piloting skill is usually one worse than Gunnery, so a roll with no modifier needs the Alpha Strike Skill +1. Six shots on the move or on a jump add the post's 6.
- Alpha Strike does not tell walking from running, so the Rotary AC/10's extra -1 for running is left out, and the Rotary AC/20's automatic failure when running uses the walking figure.
- The post says boosted rounds are less accurate at short range and gives no number, so a +1 at the round's own Short range is ours. The rest is the change that the longer ranges make in Classic, averaged over the hexes of each Alpha Strike bracket that both rounds reach: at Medium +0.3 (/2), +0.1 (/5), -0.4 (/10), -0.4 (/12) and -0.8 (/20); at Long -0.9 (/2) and -1.3 (/5 and /10). Rounded, only the /20 gains at Medium. At Extreme the ranges change nothing for the /2, and the /5 only starts to reach it.
- The Blue Saviour is priced as the Blue Shield it builds on. The Companion gives the Blue Shield no ability and no Point Value, so this is its Battle Value rule carried over: it adds 0.2 to the armor multiplier (TO:AUE p. 192), and the card's Armor Factor is multiplied by 1.2.
- Alcyone is priced as Artemis IV, which it is mounted like and cannot be combined with. Battle Value multiplies a launcher with Artemis IV by 1.2, so Alcyone adds a fifth of the card's LRM and SRM values to the Offensive Value, counting Medium twice as the Point Value does. A unit with neither value on its card cannot use the ability and pays nothing.
- Any other item with no Battle Value adds no Point Value: the drones, the smoke launcher and the SR-1.
- The Classic sheet does not count the SR-1's own point of cooling, so the card does not either.
- The Blue Saviour and the smoke launcher count as explosive components, as their posts make a critical hit a 5-point explosion. A unit with either has no ENE.

The boosted, Beehive and Spitfire rounds are also in the Alternate munitions calculator, marked fan-made.

## Still without a full Alpha Strike card

Pleiades keeps its yellow mark for its designs: the app does not convert battle armor, the Thagomizer 2 and 2.5 have a Partial Wing with no printed Move, and the Merman's torpedo launchers have no row in the book's tables.
