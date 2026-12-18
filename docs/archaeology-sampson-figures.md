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

Current rules (Total Warfare, BattleMech Manual/TechManual): cost and BV2. AeroTech 2 and its Revised edition: the aerospace cost and BV1-based aerospace BV. The two Master Rules editions build the Sampson 'Mechs and vehicles but do not offer the site's catalog rows. The one unit that mounts one there, the Gunslinger with its two Ultra PPCs, keeps them as built (a slip says the edition lacks them): the cost leaves them out and names them, as it does for any item the book does not list, and BV1 counts our figure for them. BattleSpace prints neither cost nor BV.
