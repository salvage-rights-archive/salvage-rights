# Ten Thousand Fleets — equipment found in the story

Status: reference plus proposal, 2026-11-30. An inventory of gear the serial actually names, sorted by who carries
it, with the chapter where it appears. Internal reference: see [`species/README.md`](species/README.md).

The point of this note is to stop the catalogue inventing names the setting already has. Each entry says whether it
is **statted** (it has an id in `src/rules/catalog.ts` and can be mounted), **fluff** (it exists in the story but has
no separate record yet), or **folded** (it is modelled by an existing rule rather than a new item).

## 1. Personnel weapons and gear

| Item | What the story says | Status | Chapter |
| --- | --- | --- | --- |
| BA-50 flechette rifle | Standard marine and Imperial Guard long arm; fires bursts; a sidearm-scale threat to unarmoured torso | statted as `flechette-rifle` | 55, 133, 139 |
| Imperial Guard exosuit | Full-body suit worn by the guard on ceremonial and close-protection duty | fluff | 111, 121, 135 |
| Laser rifle | Line-infantry and mech-scale rifle; Na'xir fliers carry a yellow version | statted as `light-laser` / `infantry-rifle` proxies | 56, 127, 130 |
| Psionic rifle | LeShaii weapon using resonating crystals; the beam stuns sentients rather than burning armour | statted as `psi-rifle` | 112 |
| Combat knife, bayonet | Fixed bayonets on Na'xir rifles; cadet blades in the duel | fluff | 55, 84 |
| Armoured formalwear | A formal corset rated to stop a flechette rifle at the core | fluff | 27–34 |
| Field medical kit | Corpsmen and Medisynth vehicles; the story's casualty care is vehicle-mounted | fluff | 99–104 |
| Emergency oxygen | Every mech carries a five-litre tank and converter: forty-eight hours sealed or submerged | folded into scenario rules | 55 |

## 2. Mech weapons and equipment

| Item | What the story says | Status | Chapter |
| --- | --- | --- | --- |
| 30 mm rotary autocannon | Seven-barrelled, 1,200 rounds in a Janissary loadout; Broadleaf Arms make | statted as `rotary-autocannon` | 113, 118 |
| Light autocannon (20 mm) | Twin fire-linked mounts on Tyro and Outrider shoulders | statted as `light-autocannon` | 118 |
| Plasma accelerator | IMT shoulder mount; too dangerous to fire in a practice session | statted as `plasma-accelerator` | 55, 113 |
| Flamethrower | Thermic Labs snub-nosed flame gun with a 750-litre tank; developed against the swarm | statted as `flamethrower` | 55, 100, 113 |
| Plasma blade | Hilt magnetically locked to a hip; cuts a rifle barrel in half | statted as `plasma-blade` | 113, 114, 128 |
| Ultrasonic claws | Kotetsu Sonics aftermarket claws, swapped in for the last finger joint | statted as `ultrasonic-claws` | 28, 117, 128 |
| Missile pods | Fire-and-forget pods, discarded when empty; shoulder launchers behind them | statted as `short-range-missiles` | 114 |
| CO-4 laser rifle | Mech-grade laser rifle, treated as scrap after a duel | fluff | 127 |
| Plasma shield generator | IMT generator fed from the mech's batteries | fluff (battery drain) | 73, 112 |
| Low-altitude drop pack | Thrusters for a short hop; has its own fuel counter | fluff | 113 |
| AstraLabs thrusters (4th gen) | Faster than a drop pack or an Outrider's mounts | fluff | 127 |
| Adaptive camouflage armour | Outrider armour that changes to match its surroundings | fluff | 117 |
| RSiNC ceramic plate | Lady Ren's white and gold ceramic armour; graphene artificial muscle beneath | fluff | 61 |
| War club | Blunt mech melee weapon, used when a blade would be wasted | fluff | 128 |
| Targeting computer | Standard mech fire control; can be switched off to aim manually | folded into Gunnery | 31, 36 |
| Battery bank | One per ten tonnes of chassis; energy weapons spend charge per shot | statted (construction) | 113 |
| Jump jets / thrusters | Fitted to Janissaries and Outriders; fuel by the tonne | folded (thrust points) | 113, 118 |

## 3. Ships and hulls

| Item | What the story says | Status | Chapter |
| --- | --- | --- | --- |
| Spinal cannon | Hive-ship main gun; organic lenses; pierces a destroyer lengthwise | statted as `spinal-cannon` | 139 |
| Naval laser | Capital energy weapon, one light-second reach | statted as `naval-laser` | 18 |
| Point defence | Our term for the close-in missile defence a carrier mounts | statted (catalogue only) | — |
| Capital missile | Our term for the heavy ship-killer missile | statted (catalogue only) | — |
| Carrier | Fleet core; the ISS carrier is the worked example | statted | 18 |
| Destroyer | Escort hull; one is cut through by a hive ship | fluff | 19, 139 |
| Courier ship | Fast dispatch hull used to move mechs and people | fluff | 136 |
| Drop pod | Detachable hive-ship nodule; the aerial breed launches from it | threat trait | 139 |
| Gate | Fixed jump point between systems; traffic control and blockade objectives | scenario terrain | 134–139 |
| Alcubierre drive | In-system warp; Torean drives are the best in the Imperium | folded into arrival rules | 93, 123 |
| Orbital elevator | Vidako's link to orbit; a strategic chokepoint | scenario terrain | 131–132 |
| Hive ship | 300,000 t, lands and becomes a hive | threat profile | 139 |

## 4. Body work: enhancements, lace and cybernetics

| Item | What the story says | Status | Chapter |
| --- | --- | --- | --- |
| Neural lace | Grown through the brain to the optical nerve and brainstem; required to pilot a mech | folded (pilot rule) | 17, 20, 27 |
| Shackled AI | A kernel riding the lace; cadets name it; it can be locked out of a test | fluff | 20, 80 |
| Enhanced Reflexes | Retrovirus on the withdrawal reflex; near-universal among aces | fluff | 27 |
| Enhanced Coordination / Health / Intelligence | The standard pilot package | fluff | 7 |
| Enhanced NMDA receptors | Memory and learning | fluff | 7 |
| Hyper-efficient brain flush | Cuts waking grogginess; Alu'kans do not need it | folded into traits | 7, 76 |
| Toxin-neutralising protein | Resistance to poison | fluff | 7 |
| Enhanced adrenal gland | Recommended for a pilot already at peak cognition | fluff | 27 |
| Telomere lengthening | Keeps the empress looking decades younger | fluff | 64 |
| Cosmetic gene splicing | Hair, build and colour; an Alu'kan splices in human hair genes | folded into traits | 89 |
| Navigator | Rare human psychic who bridges a fleet jump; Guild-controlled | folded (pilot flag) | 29, 138 |

The pilot model carries one implant at a time and one psychic power at a time, and refuses the combination. The
Navigator is the documented exception: a bridge officer, not a mech pilot. See
[`05-pilots-and-crew.md`](05-pilots-and-crew.md) and `RULES.md` §8.

## 5. Drugs and medicine

| Item | What the story says | Status | Chapter |
| --- | --- | --- | --- |
| Spike | A recreational narcotic, snorted; the empress lists it with the things a wild princess might come home having done | fluff | 136 |
| Unprocessed flowers | A mild leaf narcotic, weaker than the street version; withdrawal is real | fluff | 72, 79 |
| Tuk'veer | Torean fruit spirit, drunk like a red wine; not a drug, but the setting's other intoxicant | fluff | 86 |
| Alcohol | Humans and Toreans drink; LeShaii have no tolerance for it and drink water | folded into traits | 138 |
| Battle stimulants | Not named in the chapters read; do not invent a stat line for them yet | — | — |

No drug in the story has a stated game effect. If a campaign wants one, the smallest honest model is a one-use
re-roll with a cost after the game, not a new subsystem.

## 6. Weapons added in the first pass

Seven weapons were added so the story's gear has an id rather than a paragraph. All numbers are **proposal**, tuned
against the existing scale (light laser WR 4, heavy laser WR 7, railgun WR 12).

| Id | Name | WR | Damage | Mass | Range (ground / space) | Why |
| --- | --- | --- | --- | --- | --- | --- |
| `rotary-autocannon` | 30mm Rotary Autocannon | 4 | 1 | 1.5 t | 3 km / 3 km | The Janissary's seven-barrel gun; better than a light autocannon, not a laser |
| `flechette-rifle` | Flechette Rifle | 3 | 1 | 0.15 t | 1.2 km / — | BA-50; a marine long arm that can hurt an unarmoured torso |
| `plasma-blade` | Plasma Blade | 9 | 4 | 3 t | 50 m / — | Mech melee; opens most side armour, useless at range |
| `flamethrower` | Flamethrower | 5 | 2 | 3 t | 200 m / — | The anti-swarm answer; short, and dangerous to use in a building |
| `ultrasonic-claws` | Ultrasonic Claws | 7 | 3 | 2 t | 50 m / — | Kotetsu aftermarket claws; a scout's ambush weapon |
| `organic-lens-laser` | Organic-Lens Laser | 6 | 2 | 6 t | 4 km / 6 km | Na'xir bio-weapon; the heavy's two cannon and the hive's secondary |
| `psi-rifle` | Psionic Rifle | 3 | 1 | 0.2 t | 1 km / — | LeShaii infantry weapon; the stun is a scenario rule, not extra damage |

Two traits were added to the weapon vocabulary with them: `psionic` and `stun`. The psi-rifle is the only user of
both, and a LeShaii unit is the only thing that should be issued one.

## 7. Infantry support, mortars and artillery

Mechs get the limelight, so the first catalogue followed them. The audit below closes the infantry gap. Entries are
either **canon** (the story or the workbook names the thing) or **extrapolated** (current real-world equipment at the
same scale). Extrapolated entries are marked in the catalogue comment and here; all numbers remain proposal.

### 7.1 What the story and workbook already give us

| Item | Evidence | Catalogue |
| --- | --- | --- |
| BA-50 flechette rifle, short bursts | Marine and Guard long arm; Na'xir carry a bayonet version (ch. 55, 56, 133, 139) | `flechette-rifle` |
| Flechette pistol, .50-calibre dart | Jessica's sidearm, tied to her shackled AI (ch. 121) | `flechette-pistol` |
| Portable rocket launchers | Marines use them against a Na'xir heavy while BA-50s fire (ch. 56) | `man-portable-missile` |
| Assault rifles, rocket launchers, one infantry-sized laser | The training range's paper targets (ch. 37) | `infantry-rifle`, `man-portable-missile`, `flechette-rifle` as the laser proxy |
| Pronghorn IMV | Armoured car, roof autocannon, built against mines and snipers (ch. 31; four of them at the IZ, ch. 55) | `light-autocannon`, vehicle mount |
| 127 mm Broadleaf artillery guns | Four on the 70-tonne Culverin (workbook; ch. 73, 76) | `field-gun-127mm` |
| Called artillery strikes | No gun on the table; a squad calls it in (ch. 112, 124) | barrage rules in `support.ts` |
| No mortar, machine gun, marksman rifle or shotgun | Never named in 139 chapters | extrapolated below |

### 7.2 Extrapolated from current equipment

| Real-world analogue | Game entry | WR | Damage | Range | Why this line |
| --- | --- | --- | --- | --- | --- |
| 5.56/7.62 mm squad automatic (M249 class) | `squad-automatic` | 2 | 1 | 0.8 km | The squad's base of fire; suppression, not penetration |
| .50 cal heavy machine gun (M2 class) | `heavy-machine-gun` | 3 | 1 | 1.8 km | Light-vehicle and aircraft threat; still cannot open a mech's front |
| 7.62 mm marksman rifle | `marksman-rifle` | 2 | 1 | 1.5 km | Precision at the rifle's scale, no new subsystem |
| 12-gauge combat shotgun | `combat-shotgun` | 1 | 1 | 100 m | Boarding and trench work; `anti-personnel` |
| 60 mm mortar (M224 class) | `mortar-60mm` | 3 | 1 | 2.5 km | The squad's own indirect fire; minimum 200 m |
| 81 mm mortar (M252 class) | `mortar-81mm` | 4 | 2 | 5.6 km | The company's; still light enough for a stand |
| 120 mm mortar (M120 class) | `mortar-120mm` | 6 | 3 | 7.2 km | The battalion's; first support weapon that threatens a mech's side |
| 127 mm gun (real 5-inch; canon Broadleaf) | `field-gun-127mm` | 8 | 4 | 18 km | The Culverin's gun; first weapon that can crack a heavy from the front |
| 155 mm howitzer (M777 class) | `howitzer-155mm` | 10 | 5 | 30 km | Off-table battery; the scenario's clock |
| 227 mm rocket artillery (M270 class) | `rocket-artillery` | 11 | 4 | 40 km | A barrage that covers a hex and its neighbours |
| Man-portable ATGM (Javelin class) | `man-portable-missile` | 6 | 2 | 2 km | Canon as a rocket launcher; the infantry's one answer to armour |

The calibration rule: squad weapons stop at WR 3, so a fire team cannot open a heavy mech's front (DR 10) in one
shot. They strip side and rear armour, kill infantry and force morale checks. Artillery starts at WR 8, which is the
first thing that can crack a heavy from the front — and that is why it is off-table, slow, and scenario-limited.

### 7.3 The rules

`src/rules/support.ts` holds the procedure and `support.test.ts` pins it:

1. **Indirect fire.** Target number is 8 + the range band's modifier + 2 for firing blind, less 1 per spotter and
   1 per ranging shot, each capped at 2. A blind shot at medium range is 10; a spotted, ranged-in shot is 6.
2. **Minimum range.** Every indirect weapon has one. Inside it, the weapon cannot fire, spotter or not.
3. **Barrage.** One 2D6 check per firing unit. On a success every unit in the hex takes the weapon's damage. On a
   failure it scatters 1D6 hexes on a 1D6 compass sector and hits nothing.
4. **Area and suppression.** An area weapon hits every stand in the hex. A suppression weapon forces a morale check
   at 8 + its damage, whether or not the hit penetrated.
5. **Ion and mines.** An ion hit drains one battery charge from the target. A mine weapon is laid as a hex marker
   with a strength instead of fired. Entering the hex triggers one mine automatically, with no attack roll: compare
   its WR with the facing's DR, strip one DR if lower, or apply damage and roll a critical if equal or higher. One
   mine is consumed and the field is revealed. Resolve each unit in an area hex separately.
6. **Battery budget.** A scenario gives each side a number of off-table barrages, called at the start of a turn and
   landing at the end of it. That is the whole counter-battery rule for now.

### 7.4 To-hit and cluster charts

`src/rules/hit-charts.ts` prints the 2D6 target number for every band and Gunnery from 1 to 6; the numbers come from
`8 + band + movement + cover − Gunnery`, clamped to 2–12. `src/rules/cluster.ts` holds the missile chart, and the
weapons that use it carry `cluster`: short-range missiles 2, long-range 3, man-portable 2, capital 3, Bladestorm 3,
rocket artillery 4.

A penetrating missile hit rolls 2D6: 2–3 lands a third of the clusters (at least one), 4–5 half, 6–8 two-thirds,
9–10 five-sixths, 11–12 all. The listed damage is the full salvo, split across the clusters that land and rounded
up; a hit always does at least one point. Stress hits do not roll clusters, and a critical is rolled once per attack
from the cluster damage. Barrages keep their full listed damage against every unit in the hex. The rules page and
RULES.md §3c print the same generated tables.

### 7.5 Mines

The story names Crow's Foot rockets in chapters 83–84: a mech missile that breaks into dozens of mines. That remains
`crow-foot-rockets`, the mech-scale ground mine delivered by missile. Two further mines close the domain gap between
infantry and naval play. Both are **proposal**, and the layout procedure is in `src/rules/mines.ts`.

| Id | Name | Domain / terrain | WR | Damage | Mass | Per tonne | Traits | Why |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ground-mine` | Ground Mine | infantry / ground | 4 | 2 | 0.02 t | 50 | `mine`, `area`, `anti-personnel` | A 20 kg anti-personnel mine; strips a mech's DR, kills stands |
| `space-mine` | Space Mine | naval / space | 15 | 6 | 2 t | 5 | `mine`, `area`, `capital` | A capital mine that can open a warship's fore arc |
| `crow-foot-rockets` | Crow's Foot Rockets | mech / ground | 4 | 1 | 0.5 t | 10 | `missile`, `mine` | The story's missile-delivered scatter mine |

Ground mines serve infantry and ground maps; space mines serve naval units and space maps. Crow's Foot rockets stay the
mech/vehicle option. A minefield is a hex marker with a strength; one mine is consumed per triggering unit, and a field
at zero is spent. The separate low-gravity wall mines in chapter 84 are a story set-piece and remain unstatted.

## 8. Inventory to catalogue: what this pass wired in

| Item | Before | Now |
| --- | --- | --- |
| CO-4 laser rifle (12 km, ch. 129) | fluff | `co-4-laser-rifle` |
| War club (ch. 128) | fluff | `war-club` |
| Crow's Foot rockets (ch. 83–84) | mentioned | `crow-foot-rockets` |
| Ground and space mines (this pass) | trait only, no rule | `ground-mine`, `space-mine`, plus `layMinefield` / `triggerMinefield` |
| Bladestorm MIRV, Heavy Ion Rifle, DF-4 Erinyes | workbook only | `bladestorm-missile`, `heavy-ion-rifle`, threat `singularity-erinyes` |
| RSiNC ceramic plate (ch. 61, 85) | fluff | armour type `rsinc` |
| 127 mm Broadleaf artillery (workbook) | gap | `field-gun-127mm` |
| BA-50, flechette pistol, 30 mm rotary | partly statted | `flechette-rifle`, `flechette-pistol`, `rotary-autocannon` |
| Pronghorn IMV | fluff | `light-autocannon` mount, no chassis yet |
| Plasma shield generator (ch. 73, 112) | fluff | still fluff: a defensive rule without a damage model to hang it on |
| Adaptive camouflage, Astra Labs thrusters | fluff | unchanged; one is terrain, one is thrust points |
| Medisynth, grav-trucks, VTOLs | fluff | unchanged: transport, not weapons |

## 9. Gaps

- **No vehicle designs of their own.** The Pronghorn has a weapon and a description, not a chassis record. A light
  IMV and a Medisynth are the obvious next two.
- **No ship classes beyond carrier, destroyer, courier and shuttle.** The pirate raider is a converted-destroyer
  profile, not a hull class.
- **No cost for cybernetics, and no drug rules.** Spike exists; its effects do not.
- **No separate points cost for support weapons.** Construction charges their mass, not their scarcity; a mortar and
  a machine gun are equally available to any stand.
- **No counter-battery or ammunition-supply rule.** The battery budget is the placeholder.

## 10. Open questions for David

1. Are the named manufacturers (Broadleaf, Thermic Labs, IMT, Kotetsu, Centauran Optics, Astra Labs, RSiNC) his, or
   flavour the story invented once? May we use them in the catalogue?
2. Does a plasma blade run off the mech's batteries, as modelled, or off its own cell?
3. What does spike do, and is it legal anywhere?
4. Are flechette rifles standard for all marines, or only the Guard?
5. Which ship classes does the fleet actually field, beyond carrier and destroyer?
6. Do mortars and towed artillery exist in the setting, or is all artillery mech-mounted and ship-called?
7. Do the Singularity's security divisions fight as infantry, or only as remote-mech control teams?

## 11. Chapter index

Personnel: 37, 55, 56, 84, 100–104, 111–113, 121, 124, 127–130, 133, 135, 139. Mech: 28, 31, 36, 55, 61, 73, 76,
84, 95, 100, 112–118, 127–129. Ships: 18, 19, 23, 36, 93, 123, 131–139. Body work: 7, 17, 20, 27, 29, 64, 76, 89,
138. Drugs: 72, 79, 86, 136, 138. Makers: 19, 23, 36, 42, 59, 61, 64, 73, 76, 84, 85, 95, 99–101, 108, 117, 127,
129, 136; workbook.
