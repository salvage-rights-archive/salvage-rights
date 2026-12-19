# Sampson Mechanized Industries: our C-bills, BV1 and BV2

The archived Sampson site (Archaeology-TRO) prints no C-bill price and no Battle Value for its 22 catalog rows. What it does print:

- a **Combat Value (CV)** for the drones (basic 50, advanced 400), the drone modules (bomb 50, sensor 70, courier 20) and the Stealth Cloak (320);
- **multipliers**: Ground-Effect Jump Jets cost double the jets' C-bills and CV, Screamer NARC pods three times a NARC pod's, and the cloak doubles the fighter's cost.

CV is the BattleTech Tactical Handbook's system (FASA 8630, 1994; BattleSpace p. 57 points fighters to the same values), which the Battle Value system replaced. Every figure below is the Salvage Rights Archive Team's. The data lives in `packages/family-battletech/src/data/archaeology-sampson-figures.ts`. The cost, BV2, BV1 and aerospace calculations read it, cite it to the site's card, and each catalog card shows the figures marked "ours".

## 1. CV to BV1

The Tactical Handbook's BattleMech Combat Value Table (printed p. 30) gives a CV for each canon weapon and item. Set against BV1 as BattleTech Master Rules, Revised prints it (pp. 156-158; Maximum Tech p. 90 for the Level Three rows), the ratio is steady within a group of items and different from group to group:

| Group | Rows | BV1 / CV |
| --- | --- | --- |
| Energy weapons | 18 | 1.50 (12 rows exactly: lasers, Clan pulse lasers, flamer) |
| ECM | Angel 100/100, Guardian 60/61 | 1.0 |
| Active probes | Beagle 50/10, Bloodhound 120/25 | 0.2 |
| Artillery | Long Tom 400/171, Sniper 200/86, Thumper 100/40 | about 0.42 |
| NARC | 50/30 | 0.6 |
| Ballistic | 22 | 0.76 to 1.54: no single ratio |
| Missiles | 18 | 1.15 to 2.05: no single ratio |

A printed CV converts at the ratio of the canon group whose job the item does:

| Item | CV | Group | BV1 |
| --- | --- | --- | --- |
| Basic Spider Drone | 50 | probes 0.2 | 10 |
| Advanced Spider Drone | 400 | probes 0.2 | 80 |
| Bomb Module | 50 | artillery 0.42 | 21 |
| Sensor Module | 70 | probes 0.2 | 14 |
| Courier Module | 20 | probes 0.2 | 4 |
| Stealth Cloak | 320 | ECM 1.0 (it acts as an Angel ECM suite) | 320, defensive |

## 2. Rows with no CV: damage times long range

For direct-fire weapons the BV1 tables come close to damage x long range: medium laser 5 x 9 = 45 (printed 46), large laser 120 (124), PPC 180 (176), flamer 6 (6), ER large laser 152 (163), AC/20 180 (178), Gauss rifle 330 (321).

| Item | Working | BV1 |
| --- | --- | --- |
| Small / Medium / Large EMP Cannon | target heat x long range: 5 x 9, 8 x 15, 12 x 21 | 45 / 120 / 252 |
| Medium Flamer | 6 x 6 | 36 |
| Sampson Heavy Flamer | 10 x 12 | 120 |
| "Block Clearer" Ultra-Heavy Flamer | 20 x 9 (the splash is not counted) | 180 |
| Ultra PPC | 50 x 23 (the ER PPC's 23 hexes, the longest long range in the fit; it is not carried past that) / 4, since it fires once in four turns | 288 |
| Light / Heavy Mech Buster | 15 x 18 and 30 x 22, x 321/330 (the Gauss rifle's ratio for a short minimum range) | 263 / 642 |
| Mech Buster ammunition, a ton | the weapon's BV / 8.9 (Gauss rifle and AC/20) | 30 / 72 |
| Mini-Grenade / Mech Grenade / Demolition Charge, a ton | a throw is 10 x 6, 20 x 6, 40 x 3; a ton of N throws counts N/5 of that (a single-shot launcher counts 1/5) | 60 / 72 / 24 |
| Screamer NARC pods, a ton | 3 x a NARC pod's 0 | 0 |
| Ground-Effect Jump Jets | jump jets have no BV of their own; their value is in movement | none |

## 3. BV1 to BV2

For every canon item in the groups used above, TechManual (p. 317) prints the same figure as the BV1 tables: medium laser 46/46, PPC 176/176, flamer 6/6, Angel ECM 100/100, Guardian 61/61, Beagle 10/10, Bloodhound 25/25, NARC 30/30. Only the redesigned artillery differs. So **BV2 = BV1** for every Sampson row, except for ammunition: BV2 ammunition is the weapon's BV / 8 (Gauss rifle 320/40, AC/20 178/22), so the Mech Buster rounds are 33 and 80 a ton.

## 4. C-bills

| Item | Working | C-bills |
| --- | --- | --- |
| Drones and modules | CV x C-bills per CV of the same group: probes about 4,000 (Beagle 200,000 for 50 CV, Bloodhound 500,000 for 120); artillery about 1,500 (Thumper 187,500 for 100, Sniper 300,000 for 200) | basic 200,000; advanced 1,600,000; bomb 75,000; sensor 280,000; courier 80,000 |
| EMP Cannons | each is a ton heavier than the medium laser, large laser and PPC, and is priced as that weapon | 40,000 / 100,000 / 200,000 |
| Flamers | 5,000 a point of damage (flamer 7,500 for 2; Maximum Tech's heavy flamer 20,000 for 4) | 30,000 / 50,000 / 100,000 |
| Ultra PPC | the PPC's 20,000 a point of damage x 50 | 1,000,000 |
| Mech Busters | the AC/20's 15,000 a point of damage | 225,000 / 450,000 |
| Grenades, a ton | 100 a point of damage the ton delivers (the Arrow IV round: 10,000 for 5 x 20) | 5,000 / 6,000 / 4,000 |
| Ammunition, a ton (only where an edition buys ammunition) | Screamer 3 x 6,000; Mech Buster 100 a point delivered (the AC/20 round) | 18,000; 7,500 / 9,000 |
| Ground-Effect Jump Jets | the page: double the jets' C-bills | the jump jets' cost added once more |
| Stealth Cloak | the page: installing it doubles the fighter's cost | x 2 on the finished cost |

## Where the figures apply

Current rules (Total Warfare, BattleMech Manual/TechManual): cost and BV2. AeroTech 2 and its Revised edition: the aerospace cost and BV1-based aerospace BV. The two Master Rules editions: cost and BV1. Their lists do not print the site's rows, but owner ruling 13 sends Fan-made work to every edition at its own figures, so a Sampson row a unit mounts there is priced at our figure and cited to the site's card, rounds included (those books buy ammunition). A canon row the Master Rules do not list still has no price there: only a fan work's row (one that carries a credit) takes its own figure. BattleSpace prints neither cost nor BV.

## 5. Where each item is offered

Every Sampson row is Fan-made, except the Ultra PPC, which is Unlimited. In every Classic edition the units are built in (Total Warfare, BCR/TechManual, both Master Rules editions) a 'Mech or vehicle is offered the rows from Fan-made up, and the Ultra PPC from Unlimited; nothing below that. Each row goes to the units its page names:

| Row | Units |
| --- | --- |
| Grenades, Ground-Effect Jump Jets | 'Mechs (BattleMechs and IndustrialMechs) |
| EMP Cannons, flamers, drones and modules, Screamer pods | 'Mechs and vehicles |
| Mech Busters and their rounds | vehicles only (the page bars 'Mechs) |
| Ultra PPC | 'Mechs, vehicles and aerospace fighters (the Arrow II Heavy Assault carries two) |
| Stealth Cloak | aerospace fighters only |

Aerospace: the current rules offer the cloak from Fan-made and the Ultra PPC from Unlimited. The older AeroTech books keep no rules levels, so every one of them with a weapon list (AeroTech, the 1987 Manual, the Compendium, AeroTech 2 and its Revised edition) offers both, marked Fan-made in the picker. BattleSpace lists no weapons yet and offers neither.

## 6. Alpha Strike

The Alpha Strike Companion lists only canon weapons, and says an item its tables do not list is ignored (p. 101): read strictly, every Sampson weapon would do nothing. So each has a row of ours (data/as-convert-fan.ts), built the way the book's rows are. The pattern, read off the canon rows:

- Damage is the weapon's damage / 10 at Short, and at each further bracket its long range reaches: Medium at 4 hexes or more, Long at 16 or more, Extreme at 24 or more. (Medium Laser 3/6/9 has S and M; PPC 6/12/18 has L; ER PPC 7/14/23 has no E; AC/2 8/16/24 has E.)
- A minimum range cuts Short by (1 - minimum / 12): AC/5 (minimum 3) x 0.75, Gauss (2) x 0.83, AC/2 (4) x 0.66.
- Ammunition: the book's rule (fewer than 10 shots, x 0.75) runs from the ammunition rows, as for a canon weapon. A grenade is its own round, so the factor is in its figures: x 0.75 for 5 or 3 throws a ton, and the one-throw Demolition Charge as a one-shot (x 0.1, p. 103).
- Heat: the firing heat, as the canon rows print it. Heat put on the target goes on the Heat-Generating Weaponry Table (p. 124), as for canon flamers, and earns the Heat (HT) ability at 5 and 11.
- The Ultra PPC fires once in four turns, so its damage and heat are a quarter, as its Battle Value is.
- Left out, as Alpha Strike has no rule for them: splash around the target (Block Clearer, Ultra PPC), the EMP cannon's +3 to-hit, the Mech Buster's struts.

| Row | Heat | S / M / L / E | Heat on target (S / M / L) |
| --- | --- | --- | --- |
| Mini-Grenade (10, 0/2/4/6, 5 a ton) | 0 | 0.75 / 0.75 / - / - | |
| Mech Grenade (20, 3 a ton) | 0 | 1.5 / 1.5 / - / - | |
| Demolition Charge (40, 0/1/2/3, 1 a ton) | 0 | 0.4 / - / - / - | |
| Small EMP Cannon (3/6/9) | 4 | 0 / 0 / - / - | 5 / 5 / 0 |
| Medium EMP Cannon (5/10/15) | 6 | 0 / 0 / - / - | 8 / 8 / 0 |
| Large EMP Cannon (7/14/21) | 8 | 0 / 0 / 0 / - | 12 / 12 / 12 |
| Medium Flamer (6, 2/4/6) | 7 | 0.6 / 0.6 / - / - | 4 / 4 / 0 |
| Sampson Heavy Flamer (10, 4/8/12) | 16 | 1 / 1 / - / - | 7 / 7 / 0 |
| Block Clearer (20, 3/6/9) | 24 | 2 / 2 / - / - | 13 / 13 / 0 |
| Ultra PPC (50, 10/30/75), a quarter | 6.25 | 1.25 / 1.25 / 1.25 / 1.25 | |
| Light Mech Buster (15, minimum 1, 2/6/18) | 8 | 1.375 / 1.5 / 1.5 / - | |
| Heavy Mech Buster (30, minimum 2, 3/8/22) | 15 | 2.49 / 3 / 3 / - | |

Abilities: the Stealth Cloak earns AECM (it acts as an Angel ECM suite even when off) and STL (while on, no weapon may fire at the craft in space, and fire at it in the atmosphere is at +4). The Companion has no ability for the rest of the gear, so each item earns one of ours (data/as-fan-abilities.ts, where the play rules are written out):

| Row | Ability | What it does | Point Value for each |
| --- | --- | --- | --- |
| Ground-Effect Jump Jets | GEJ# | a skim of three times the jump Move, as a hover vehicle | none (no Battle Value) |
| Screamer NARC pods | SCRM | a Narc-marked target also counts as marked by TAG | none (Battle Value 0) |
| Basic Spider Drone | BSD# | Move 4", destroyed by 1 damage, moves on orders | 1 |
| Advanced Spider Drone | ASD# | Move 10", destroyed by 2 damage, moves freely | 2.5 |
| Bomb Module | DMB# | 6 / 4 / 2 damage to the target, within 1", within 3" | 2 |
| Sensor Module | DMS# | spots; on an advanced drone also TAG or C3 slave | 1 |
| Courier Module | DMC# | carries a message or small cargo | none |

The figures are the page's in Alpha Strike's scale: 1 MP is 2", damage is a tenth, rounded up for the drones' 8 and 16. The Point Values sit beside the book's force bonuses (p. 140) for canon items of about the same Battle Value: Beagle probe 10 BV is 1 point, Bloodhound 25 and Guardian ECM 61 are 2, Angel ECM 100 is 3. The grenades and the bomb module count as explosive components, so a unit with one has no ENE. The Mech Buster rounds have no ability of their own: they feed the book's ammunition rule.

With these rows every Sampson 'Mech, vehicle and fighter converts with nothing left unplaced, the large craft included, and each design's entry links its Alpha Strike card (the aerospace ones under the current rules). The Alpha Strike home lists them all under Fan-made designs.


## 7. Dates: prototypes and production

The rows used to carry 3025. The site's own story puts them later. The colonists land on the Warhammer system in May 3054, the history speaks of the colony as four years settled, and the plants are running by then, so the site's present is 3058. Each row's first date is read from the text that names it:

| Rows | Prototype | Production |
| --- | --- | --- |
| Grenades and demolition charge | 3057 | 3058 |
| EMP cannons | 3056 | 3058 |
| Ground-effect jump jets | 3056 | 3058 |
| Screamer NARC pods | 3057 | 3058 |
| Medium, Sampson Heavy and Block Clearer flamers | 3057 | 3058 |
| Mech Busters and their rounds | 3056 | 3058 |
| Ultra PPC | prototype only, from 3058 | |
| Spider drones and their modules | prototype only, from 3058 | |
| Stealth Cloak | 3058 | 3059 |

## 8. Our corrections

The site's spelling is corrected where it is plainly a slip, and its own names and British spellings are kept. The site page's editing note lists every word. The six reader designs whose pages print no description (Night Wolf, Stone Rhino I2, Akuma Y, Pillager-2, Bull Dog, Mamba) carry Technical Readout text of our own, and each entry says so.

Where a design as printed breaks the construction rules, we corrected it. Each correction is marked "Corrected (ours)" in the unit's notes with the page's own figure. Most are armor cut to what the tons allow, or parts moved to where the slots hold them. A few are bigger:

- **Conqueror:** BattleSpace allows a DropShip at most eight weapons in a bay and one bay of each kind in an arc (Rulebook p. 68). The page's lines of 10 to 40 ER PPCs and machine guns are cut to eight each, which leaves 48 of each where the page prints 100 and 200. In the later books its armor is cut to the 90 tons the structure carries, and its Ultra AC/20s come from the Inner Sphere row. The page's rear-wing lines, "(r)", are read as BattleSpace's aft side arcs, AL and AR.
- **Halifax:** the eight-weapon limit is a DropShip rule. A WarShip's standard bay "may mount any number of standard weapons" (p. 75), so its lines stand. Our BattleSpace check now holds only DropShips to the limit. In the later books its armor is cut to the 500 tons its structure carries and its crew is raised to 185.
- **Fighters:** the six printed armor areas on four facings are cut in proportion to what the armor's tons buy. The Arrow II AV-RO3 carries 9 tons of armor, not 10, to make room for its cloak.
- **Night Wolf and Pillager-2:** with their armor at the most the frame carries and every slot that can take a heat sink filled, 2.5 and 4 tons stay unused. The weight check notes it.

## 9. The fighters' Combat Value

The page prints no Combat Value for its fighters, and no errata we hold gives one. BattleSpace (Rulebook p. 57) uses the Combat Value the Mercenary's Handbook 3055 prints for canon fighters, and gives a formula for an approximate one: (tons × heat sinks) + (tons × thrust) + (total Fire Factors × 90) + (Armor Value × 15). The book calls it a Maintenance Point Value; a fighter needs 20 percent of it in maintenance a week.

The book does not say which thrust or which Fire Factors to use. We use the Maximum Thrust, the thrust a BattleSpace fighter prints, and add up each weapon line's short-range Fire Factor, since every weapon in a bay fires at short range. Weapons the Master Weapons Table lacks add nothing: the Arrow II's Ultra AC/10 and the Heavy Assault's Ultra PPC.

| Fighter | Tons | Heat sinks | Thrust | Fire Factors | Armor Value | MPV |
| --- | --- | --- | --- | --- | --- | --- |
| Star Fire STR-FR3 | 75 | 15 | 9 | 9 | 5 | 2,685 |
| Star Scream STR-SCR2 | 30 | 10 | 18 | 4 | 1 | 1,215 |
| Arrow II AV-RO3 | 50 | 10 | 12 | 3 | 4 | 1,430 |
| Arrow II AV-RO3 Heavy Assault | 50 | 15 | 12 | 3 | 4 | 1,680 |

The app works the same figure for any BattleSpace fighter or small craft, in its own panel on the BattleSpace record.
