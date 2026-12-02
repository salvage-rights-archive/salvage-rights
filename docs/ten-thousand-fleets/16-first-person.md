# Contact: the first-person layer

Status: **decided design, 2026-12-01.** This supersedes the engine and scope recommendation in
`15-videogame-plan.md`; that document's rules mapping still applies, and its engine gate is answered here. Nothing in
this document is built yet. The plan does not change the tabletop game: Tacticalis still plays exactly as it does
today, and every number below is either an existing table or a new table the tactical app can read.

The working title is **Contact**, the word the rules use for the moment two sides come to grips inside the knife
band. It is the layer underneath the hex game: the part of a firefight a 1 km hex cannot show.

## 1. What the game is, and why in this order

**Infantry first, cockpit second, the hand-off as the headline.**

The ground range bands bottom out at **knife: 100 m**. That is the floor of the tabletop game and the ceiling of a
firefight. Everything below it — a corridor, a station yard, the inside of a dropship — is currently one 2D6 roll and
a note on the log. Contact is that missing resolution.

Three consequences decide the whole design:

1. **The tactical game hands off to it.** When two stands come within a hex of each other, Tacticalis can suspend the
   abstracted knife-band fight and resolve it as a Contact mission. The result writes back into the counters: who is
   alive, which arc lost armour, what was fired, whether the objective held.
2. **Infantry is the cheap proof.** A rifle squad needs a corridor, three walls and a door. It is the fastest way to
   show the loop, and it is the layer that boarding — a known gap in Tacticalis — will reuse unchanged.
3. **The cockpit is the product.** Once the loop is proven, the same contact layer seats the player inside a 'Mech,
   where the arc diagram, criticals, battery banks and heat readouts are already written.

`15-videogame-plan.md` proposed a standalone Unreal or Godot product. This document reverses that for one reason: the
hand-off is the design's centre, and a separate engine makes the hand-off a file-format project between two codebases.
Contact is built in the app that already owns the rules, with **Three.js + React Three Fiber** inside the existing
Vite/React/TypeScript build. That is a deliberate ceiling — a convincing greybox, not a graphics showcase — and it
keeps the rules package in one place.

## 2. The hand-off contract

The hand-off is the headline feature, so it is specified before any renderer work.

### 2.1 The loop

1. In Tacticalis, a unit ends its movement **within one hex (the scenario's `hexKm`) of an enemy stand**, or a player
   declares an assault or boarding action.
2. The app raises a **contact**: a JSON object describing only what the table already knows. It offers three
   outcomes — *resolve on the table* (today's behaviour), *resolve in Contact*, *defer*.
3. Contact runs the fight at 1:1 scale in the contact zone (default **0.4 × 0.4 km**, centred on the contact hex).
4. Contact returns a **contact result**: casualties, per-arc damage, criticals, ammunition spent, objectives held, and
   a winner. It never invents damage: every number it returns is one the tactical app's own functions produce.
5. The app applies the result to the `PlayState` exactly as if the shots had been rolled at the table, appends the
   after-action to the battle log, and resumes the turn.

### 2.2 Outbound contact

```json
{
  "version": 1,
  "kind": "contact",
  "battleId": "8d1c…",
  "scenarioId": "hold-the-line",
  "turn": 3,
  "hexKm": 1,
  "contact": {
    "hex": "D4",
    "radiusKm": 0.4,
    "environment": "ground",
    "terrainId": "urban",
    "starClass": "m",
    "timeOfDay": "dusk"
  },
  "blue": [
    {
      "unitId": "marine-squad",
      "design": { "…the saved UnitDesign verbatim…": true },
      "defence": { "front": { "rating": 2, "integrity": 1 } },
      "counters": { "battery": 0, "ammo": { "infantry-rifle": 400 } },
      "morale": "steady",
      "heading": 0,
      "troopers": 4
    }
  ],
  "red": [ "…the same shape…" ],
  "objectives": [{ "id": "hold", "text": "Keep at least one blue unit in the central urban block." }],
  "seed": 918273
}
```

Rules for the outbound object:

- **The design is verbatim.** Contact never re-derives a unit; it receives the same `UnitDesign` the sheet prints.
- **The seed is fixed by the tactical app**, so a contact can be replayed and a dispute settled by re-running it.
- **A stand carries its troopers.** An infantry design is a stand; Contact divides it into troopers for the fight and
  reports back the survivors.
- **No account, no server.** The object is a file the app writes and Contact imports, and the reverse. `ui/backup.ts`
  already proves the pattern: a versioned JSON record, a validator that refuses an unknown version, a download.

### 2.3 Inbound result

```json
{
  "version": 1,
  "kind": "contact-result",
  "battleId": "8d1c…",
  "hex": "D4",
  "seed": 918273,
  "durationSeconds": 214,
  "casualties": [{ "unitId": "marine-squad", "troopersLost": 2, "troopersLeft": 2 }],
  "damage": [
    {
      "unitId": "t3-tyro",
      "arc": "front",
      "rating": 4,
      "integrity": 1,
      "criticals": ["sensors"],
      "destroyed": false
    }
  ],
  "ammo": [{ "unitId": "marine-squad", "weaponId": "infantry-rifle", "rounds": 84 }],
  "objectives": [{ "id": "hold", "held": true }],
  "winner": "blue",
  "notes": ["The relay was destroyed in the third exchange."]
}
```

Rules for the inbound object:

- **Contact never sends a bare damage number.** It sends the arc, the new rating and the new integrity, which is what
  the tracker's own steppers write.
- **Criticals use the table's list**, so `applyCritical` on the tactical side produces the same effects it always
  does: the disabled mount, the −1 MP, the dead sensors.
- **A destroyed stand is reported as destroyed**, not as negative integrity.
- **The app refuses a result whose `battleId` or `seed` does not match** the contact it issued. That is the whole
  integrity check, and it is enough for a table aid.

### 2.4 What the hand-off is not

- It is not a second combat system. Contact calls `resolveAttack`, `rollCluster`, `applyCritical`, `moraleCheck` and
  `presentArc` from `packages/family-ten-thousand-fleets/src/rules`.
- It is not mandatory. The table can always resolve the contact with dice; the button says so.
- It does not require a network. The static archive stays static.

## 3. Damage conversion, with the real numbers

The core decision: **the damage model is not converted.** Weapon rating against defensive rating, damage, integrity,
criticals and armour stress stay exactly as `rules/combat.ts` defines them. What changes is the clock and the way a hit
is decided. Everything below is an addition, not a replacement.

### 3.1 The numbers the tables already give

| Quantity | Table value | Source |
| --- | --- | --- |
| Weapon rating (AP) | 1–20; rifle 2, light laser 4, medium laser 5, man-portable missile 6, railgun 12, naval laser 16 | `rules/catalog.ts` |
| Damage | 1–12; rifle 1, medium laser 2, heavy laser 3, railgun 4, naval laser 8 | `rules/catalog.ts` |
| Defence rating (AV) | per arc, 0–20 for ground plate, up to 30 for warship plate | `rules/catalog.ts`, `data.ts` |
| Integrity | `ceil(AV / 2)`, minimum 1 | `rules/construction.ts` (`defenceFor`) |
| Range bands | knife 0.1 km, close 0.5, short 1.5, medium 4, long 10, extreme 40 | `rules/ranges.ts` |
| Band modifier | 0, 1, 2, 3, 4, 6, 8 | `rules/ranges.ts` |
| To-hit | `8 + band + movement + cover − Gunnery`, clamped 2–12 on 2D6 | `rules/combat.ts` |
| Criticals | 2D6: ≤3 weapon, ≤5 mobility, ≤7 sensors, 8 power, ≤10 crew, 11–12 catastrophic | `rules/combat.ts` |
| Requisition | `mass × 0.5 + weaponMass × 8 + totalDR × 2`, × quality (0.8/1.0/1.2/1.5) | `rules/construction.ts` |

### 3.2 What "one attack" means in real time

At the table, one weapon makes **one attack roll per turn** whatever its rate of fire: the turn abstracts the burst.
Contact keeps that: **one trigger pull is one tabletop attack.** A burst is a turn's worth of fire.

| Weapon (example) | FPS burst | Damage per penetrating burst | Ammunition per burst |
| --- | --- | --- | --- |
| Infantry rifle | 3 rounds | 1 | 3 |
| Flechette rifle | 3 rounds | 1 | 3 |
| Squad automatic | 6 rounds | 1 | 6 |
| Heavy machine gun | 8 rounds | 1 | 8 |
| Man-portable missile | 1 missile | 2 (`cluster` 2) | 1 |
| Light autocannon | 3 rounds | 1 | 3 |
| Light laser | 1 beam | 1 | 0 (1 battery bank) |
| Medium laser | 1 beam | 2 | 0 (1 bank) |
| Heavy laser | 1 beam | 3 | 0 (4 banks) |
| Railgun | 1 slug | 4 | 1 |

The consequences follow the sheet rather than a new design:

- A T-3 Tyro's front is AV 5, integrity 3 (`ceil(5/2)`). A **medium laser** (AP 5 ≥ AV 5) penetrating burst takes 1
  integrity; three penetrating bursts open the front.
- A **rifle** (AP 2 < AV 5) cannot penetrate; each hit wears 0.1 AV, so forty bursts of rifle fire wear the Tyro's front
  from 5 to 1 and let the squad's **man-portable missile** (AP 6) through. That is the tabletop's armour-stress rule
  doing the work of an anti-armour mechanic, unchanged.
- Battery banks are the endurance track, not a new heat bar: a Tyro's 4 banks are four light-laser bursts. A cockpit
  may *show* reactor heat, but heat never becomes a second resource.
- Ammunition is the bin on the record, spent at the burst's round count: a rifle's 400 rounds are 133 bursts.

### 3.3 Penetration in millimetres, for the fiction (and for the art)

A presentation conversion only, never a rule: **1 point of AP or AV = 12 mm of rolled homogeneous equivalent**.

| Item | Rating | Equivalent |
| --- | --- | --- |
| Infantry rifle | AP 2 | 24 mm |
| Heavy machine gun | AP 3 | 36 mm |
| Body plate, light | +1 Defence | 12 mm class (stops fragments and flechettes) |
| Light 'Mech front (T-3 Tyro) | AV 5 | 60 mm |
| Medium laser | AP 5 | 60 mm |
| Medium 'Mech front (A-3 Culverin) | AV 9 | 108 mm |
| Heavy laser | AP 7 | 84 mm |
| Railgun | AP 12 | 144 mm |
| Naval laser (warship plate) | AP 16 | 192 mm against a 30-rating, 360 mm belt |

The equality is the point: a medium laser at 60 mm penetrates a Tyro's 60 mm front and not a Culverin's 108 mm, which
is exactly what `AP ≥ AV` says. Art, sound and hit effects should read from this table, never from a separate one.

### 3.4 Hit resolution: the player aims, the dice decide for everyone else

The 2D6 roll is not thrown away; it is **moved off the player's hands**.

**Player.** A burst hits if the shot's dispersion cone covers the aim point. The cone replaces the roll:

```
dispersion_mrad = base_mrad × (1 + rangeModifier(band)) × (1 + recoil_steps × 0.5)
```

with `base_mrad` per weapon (rifle 1.1, flechette 1.3, SAW 1.6, HMG 1.4, autocannon 1.0, laser 0.6). At knife range
(modifier 0) a rifle is 1.1 mrad — 0.11 m at 100 m; at long range (modifier 4) it is 5.5 mrad — 0.55 m at 100 m, and
5.5 m at 1 km. The band table therefore *is* the weapon's practical range, without a second range table.

**Bots and every non-player shot.** The table dice are rolled as written:
`check(8 + band + movement + cover − gunnery)`. Quality sets how well a bot uses its weapon:

| Quality | Dispersion multiplier | Reaction delay | Nerve |
| --- | --- | --- | --- |
| Green | ×2.0 | 0.9 s | morale check at −1 |
| Regular | ×1.5 | 0.6 s | as written |
| Veteran | ×1.2 | 0.4 s | as written |
| Elite | ×1.0 | 0.25 s | morale check at +1 |

**Cinematic mode** rolls the dice for the player too, using the same `check`, for players who want the table's odds
rather than their aim. Both modes produce the same result object, so the hand-off cannot tell them apart.

### 3.5 The player's body

A person is not a tank, so the player does not use AV and integrity. The RPG layer already answers this
(`rules/personal.ts`): Defence from `derivedStats`, cover as +2 or +4, and `woundsFromMargin` (margin ≥5 → 4 wounds,
≥3 → 3, otherwise 2).

| Armour | Weight | Effect |
| --- | --- | --- |
| None | 0 kg | no bonus |
| Light plate | 8 kg | +1 Defence |
| Medium plate (RSiNC) | 16 kg | +2 Defence |
| Heavy plate | 24 kg | +3 Defence, −1 MP |

A vest never makes a rifle bounce; it shifts the wound band, which is what `personalAttack` already does with cover.

### 3.6 Casualties in a stand

An infantry design is a **stand** of four troopers. Contact tracks the four bodies and returns a count:

- A penetrating vehicle-scale hit on the stand's hex removes `damage` troopers (area weapons remove the full damage,
  which is why a flamethrower (damage 2) clearing a room is worth its 3 t).
- A stand reduced to one trooper fights at **Shaken** morale and cannot spot for indirect fire.
- A stand at zero troopers is destroyed; the tactical app marks it destroyed and broken.
- Casualties are reported, never invented: the tactical app applies the troopers it is told about.

## 4. Loadout budget rules

The table's construction system is a mass budget in tonnes, which is right for a 'Mech and wrong for a person: a
marine stand's armour alone is 0.75 t. So the FPS gets **two budgets**, and they do different jobs.

### 4.1 The kit budget (kilograms)

A trooper carries kit by weight, and weight is a tactical choice.

| Role | Carry allowance | Movement |
| --- | --- | --- |
| Line | 30 kg | full MP |
| Assault | 40 kg | full MP |
| Heavy weapons | 50 kg | full MP |
| Any role over allowance | — | −1 MP per 5 kg over, and +1 to enemy to-hit |

Each 5 kg over the allowance costs one MP and makes the trooper easier to hit. That is the whole overweight rule; the
console shows both numbers before the mission.

Field weights (new table, `src/contact/kit.ts` when the spike lands):

| Item | kg | Notes |
| --- | --- | --- |
| Infantry rifle | 4.0 | 30-round magazine, 0.4 kg |
| Flechette rifle | 4.2 | 30-round magazine, 0.4 kg |
| Marksman rifle | 6.8 | 10-round magazine, 0.6 kg |
| Combat shotgun | 3.9 | 8-shell tube, 0.3 kg |
| Squad automatic | 7.4 | 60-round drum, 0.9 kg |
| Heavy machine gun | 12.5 | tripod 6.0 kg; 100-round belt, 2.1 kg |
| Man-portable missile | 8.5 | 1.4 kg a round; 2 rounds standard |
| Psionic rifle | 5.6 | battery cell 0.8 kg |
| Plate: light / medium / heavy | 8 / 16 / 24 | +1 / +2 / +3 Defence |
| Fragmentation grenade | 0.4 | area 1, throws 30 m |
| Ground mine | 2.6 | lays one mine, table rules |
| Demolition charge | 1.8 | opens a wall; a scenario may require one |
| Medkit | 1.5 | one stabilisation |

### 4.2 The Requisition price

Kit is priced from the same factors `requisitionValue` uses, so the table's economy and the shooter's agree:

```
kitPrice = round((catalogueMass_t × 800 + armourDefenceBonus × 40 + gadgetCount × 25) × qualityFactor)
```

`qualityFactor` is the table's own: green 0.8, regular 1.0, veteran 1.2, elite 1.5.

Worked kits:

| Kit | Contents | kg | Price (regular) |
| --- | --- | --- | --- |
| Line marine | Rifle, 6 magazines, light plate, 2 grenades, medkit | 17.3 | 120 |
| Breacher | Shotgun, 6 tubes, light plate, 2 charges, 2 grenades | 22.9 | 98 |
| Gunner | SAW, 4 drums, medium plate | 27.4 | 96 |
| Anti-armour | Rifle, 4 magazines, missile launcher, 2 rounds, light plate | 28.3 | 144 |
| Marksman | Marksman rifle, 6 magazines, light plate, medkit | 19.3 | 52 |
| Heavy | HMG, tripod, 2 belts, medium plate, 2 grenades | 43.9 | 112 |

A four-person fireteam therefore costs 350–550 Requisition, which sits inside the existing scenario budgets
(250–1,200). A mission's budget is the scenario's `budget`; a campaign carries unspent Requisition forward.

**Built, 2026-12-01, the cockpit, the corridor and the convoy (P4–P6):** `contact/cockpit.ts` reads a seated unit's
every instrument off the record — arc ratings and integrity, battery cells, live and knocked-out mounts, criticals as
dead panels — and computes the arc the hull presents at any torso twist between ±60°, using the same 45°/135° bands
as `rules/los`. `ui/CockpitPage.tsx` lists the lance from the record's own sides, seats any of them, shows that on a canopy MFD and
fires through `ui/shot.ts` (the attack application
the battle console now shares, extracted so the two cannot disagree). `contact/boarding.ts` applies the same stand
rules in a 60 m corridor with zero gravity, closed bulkheads and vents that stop fire and kill a trooper every four
seconds; `contact/convoy.ts` drives three Pronghorns down a two-kilometre road against Sakers whose altitude is added
to the range. Both emit the §2.3 hand-off object, so a boarding action or a raid is a contact the table can take back. The cockpit's
canopy is now a real 3D interior (`ui/CockpitCanopy.tsx`, three.js, lazy and WebGL-gated), the convoy's Saker escort is
flyable through the same altitude bands the AI uses, and the battle console raises a contact prompt when an enemy is a
hex away. What is *not* built: a 3D corridor for boarding (it is drawn top-down), movement in the cockpit rather than
on the map, and formation orders for the convoy.

**Built, 2026-12-01, the hand-off (P3):** `ui/contactIssue.ts` turns a live battle into a contact — every unit on its
side, the scenario's own scale and environment, the hex the active unit stands on — and turns a received contact back
into the yard's two stands, troopers, rounds and weapon included. The Play page issues a contact, shows its JSON and
links to the yard; the yard plays that contact's seed and stands and says which battle it is answering; pasting the
result back is checked against the battle id, the **hex** and the seed (`contactMatches`) before anything is applied,
and the after-action goes into the battle log. Both sides' casualties, armour and ammunition are now reported. What is
*not* built: contact *prompts* (the table still decides when a hex is contested), and the cockpit is still the P1
spike rather than this state.

**Built, 2026-12-01, the yard:** `src/contact/mission.ts` is the P2 engine — a pure, seeded mission over a 400 m
square with two four-trooper stands, two cover walls and a hold objective. Every shot is `fireBurst` (that is,
`resolveAttack`), a penetrator removes the damage in troopers, a non-penetrator is armour stress written back to the
arc, and the clock, the marker and the casualties decide the winner. `ui/ContactMissionPage.tsx` plays it top-down
with buttons, WASD and touch. The result it emits is the hand-off object from §2.3, unchanged, and the page copies
it as JSON, and reads a battle's issued contact when there is one. What is *not* built: the 3D greybox still runs its
own P1 scene rather than reading this state.

**Built, 2026-12-01:** `src/contact/kit.ts` (with `kit.test.ts`) carries the item and reload tables, the kilogram
allowance, the overweight rule, the price formula and the refusals, plus the standard four-person fireteam. Three
arithmetic slips in the tables above were corrected there rather than copied: the breacher kit sums to **18.1 kg**
(not 22.9), the line kit to **16.7 kg** (not 17.3), and the gunner's SAW needs the sling §4.3 requires. The built
fireteam prices at **440** Requisition: line 128, gunner 102, breacher 154, anti-armour 56.

### 4.3 What the budget refuses

- More than one primary weapon over 6 kg without a sling (a sling is 0.5 kg and counts).
- More ammunition than the weapon's own bin: the table's `ammoPerTon` is the ceiling, not a suggestion.
- Armour above the stand's rating: a trooper cannot wear heavy plate and carry a heavy machine gun's tripod on a
  30 kg line allowance.
- Anything the scenario forbids: a stealth mission may ban the HMG, and the console says so rather than silently
  allowing it.

## 5. Phased build order

| Phase | Scope | Exit criteria | Effort |
| --- | --- | --- | --- |
| **P0 Tactical gaps** | Line of sight, presented arcs, cover from the line, altitude bands — **done in this change** (`rules/los.ts`, `rules/space3d.ts`, board and console wiring) | A blocked shot is refused with the blocking hex named; the arc is proposed from geometry; a space unit's range includes its altitude | 2 days |
| **P1 Spike (in this app) — built** | One greybox yard, one box 'Mech, one weapon, pointer-lock and touch controls, HUD reading a real `PlayUnit` | Met: AV 5/4/3 on the sheet, four side hits at AP 4 take integrity 2 → 0 and destroy; chunk 929 kB, 247 kB gzip; 57 fps measured in a 390 px tab. Open: a real phone frame rate | 1 week |
| **P2 Infantry slice** — **playable yard built** | 0.4 km contact zone, four troopers a side, two cover walls, one marker, casualties and ammo reported. Played top-down at `…/tacticalis/contact`; the 3D greybox is not wired to it yet | Met in part: winnable and losable with touch or keyboard, and the report validates against the inbound schema (`contact/mission.test.ts`, `ui/ContactMissionPage.test.tsx`). Open: the four troopers are one stand rather than four bodies; Hive Breach is not the second mission yet; no 3D view of the same state | 6–8 weeks |
| **P3 Hand-off** — **built** | Contact/result JSON, export and import in Tacticalis, contact prompts, the yard consuming an issued contact, after-action in the log | Met: a battle issues a contact, the yard plays its seed and stands, pasting the result marks the arcs, ammunition and objectives and writes the log, and an enemy a hex from the active unit raises the prompt that offers the hand-off (`ui/contactIssue.test.ts`, `ui/PlayPage.test.tsx`) | 2–3 weeks |
| **P4 Cockpit** — **built** | First-person 'Mech, arc diagram on the MFD, battery banks, criticals as dead panels, torso twist, lance roster, fire control through the table's attack | Met: a 3D canopy (three.js, lazy-loaded, with an SVG fallback where there is no WebGL) turns with the torso; every friendly unit is listed with its own armour and damage, any seat can be taken, and its fire resolves with the on-screen arc, twist and range (`contact/cockpit.test.ts`, `ui/CockpitPage.test.tsx`). Open: movement is still the map's, and the canopy is a greybox rather than a modelled interior | 8–12 weeks |
| **P5 Boarding** — **built** | Zero-G corridor, three compartments, two bulkheads, hull breaches, the same stand rules | Met: a boarding action is playable and emits the same hand-off object (`contact/boarding.test.ts`, `ui/BoardingPage.test.tsx`); no new rule was added — bulkheads block lines and vacuum is a casualty source | 6 weeks |
| **P6 Vehicles and air** — **built** | Pronghorn and Saker as drivable and flyable units, a convoy raid from the driver's seat | Met: the raid is playable from the lead APC, the Saker escort can be taken over and flown through the altitude bands, and either seat hands back a result (`contact/convoy.test.ts`, `ui/ConvoyPage.test.tsx`). Open: the convoy follows its own spacing rather than taking formation orders | 6 weeks |
| **P7 Multiplayer** | Server-authoritative co-op, rules core on the server | Two clients, one contact, identical results to a replay | later |

P3 is deliberately before the cockpit: the hand-off is the headline, and it must be proven before the expensive
content exists.

## 6. The spike, in the existing app

The spike answers one question: **can the rules package drive a first-person view inside this build without hurting
the app?** It is a test bed, not a game, and it is expected to be deleted or replaced.

**Status: built (2026-12-01).** `tacticalis/spike` loads `src/ui/ContactSpikePage.tsx` lazily. The whole renderer is
929 kB (247 kB gzip) in its own chunk, and the family home's first load is unchanged. In Chromium at 390 px the yard,
the HUD and the Fire button all fit, the touch layer covers the canvas, and four light-laser bursts on the Tyro's side
arc took integrity 2 → 0 and reported the kill. The frame rate on real phone hardware is still unmeasured; 57 fps in a
desktop tab says the loop is not the problem, not that the reference phone passes.

### 6.1 What it adds

- **Route:** `spike` under the Tacticalis base, in `src/index.ts`'s `tacticalisRoutes`, label
  `"Contact (spike)"`, loaded with a dynamic import so Three.js lands in its own chunk.
- **Files:** `src/ui/ContactSpikePage.tsx` (scene, input, HUD), `src/contact/aim.ts` (pure dispersion and burst
  maths), `src/contact/aim.test.ts`.
- **Dependencies:** `three` and `@react-three/fiber`, plus `@types/three` for the compiler, in the family package's
  workspace. `drei` was on the list and was not needed: nothing in the spike uses a helper it provides, and leaving it
  out keeps the chunk smaller.
- **Assets:** none. The yard is boxes and a grid; the 'Mech is a stack of boxes sized from the T-3 Tyro's 35 t and
  ~9 m height.

### 6.2 What it proves

- `sampleUnitById("t3-tyro")` and `playUnitFor` are imported into the renderer and the HUD reads the live `PlayUnit`,
  so a burst calls the same `resolveAttack` the table console calls.
- Pointer lock, WASD, 1.7 m eye height, one hitscan weapon with the burst table from §3.2.
- A touch layer on the same scene — left stick, right drag, fire button and the §7.2 aim assist — so the phone gate is
  tested in the spike rather than discovered in P2.
- The arc under the crosshair comes from `presentArc`, so shooting a Tyro in the back shows `rear` and the rear
  integrity.
- Frame time on the development machine at 1080p, and the size of the lazy chunk.

### 6.3 Acceptance

| Check | Pass |
| --- | --- |
| Frame rate | 60 fps at 1920×1080 on the development machine, greybox |
| Rules fidelity | A light-laser burst on the Tyro's front reports AV 5 → 4, integrity unchanged; a medium laser reports integrity 3 → 2 |
| Bundle | The spike chunk is under 1.5 MB uncompressed; the family home's first load is unchanged |
| Input | Mouse look, WASD, Escape releases the pointer, no stuck keys on blur |
| Phone frame rate | 30 fps at 720p render scale on the reference mid-range Android; no thermal collapse in 15 minutes |
| Phone input | Touch only: move, look, fire, reload, crouch and interact reachable with two thumbs; landscape lock, and a rotate prompt in portrait |
| Phone layout | No HUD text below 14 px at 720p; safe areas respected; pause on blur and on a phone call |
| Teardown | Removing the route and three dependencies leaves `npm run check` green |

### 6.4 What would fail the gate

- Under 40 fps in the greybox, or the chunk above 3 MB, means the web stack is not the shipping target and the decision
  returns to `15-videogame-plan.md`'s engine table.
- If importing the rules package into a renderer needs a shim, the rules are not as pure as they look and that is a
  refactor to do before P2, not during it.

## 7. Phones first, not ported

The shooter ships to phones as the primary device, not as a cut-down port. The tactical game is already a web app with
a mobile viewport, so the phone target costs a control layer and a render budget, not a second codebase. Everything
below is a spike or P2 requirement, not a later polish pass.

### 7.1 Devices and budgets

| Item | Target |
| --- | --- |
| Reference phone | 2023 mid-range Android: 4 GB RAM, Adreno 642L class, 6.1 in |
| Reference iPhone | iPhone 12 or newer |
| Frame rate | 30 fps locked at 720p render scale on the reference phone; 60 fps at 1080p on desktop; 120 Hz capped where the display supports it |
| Draw calls | 120 or fewer |
| Triangles | 200,000 or fewer |
| Memory | 150 MB or less |
| Download | 25 MB first install at most; the contact chunk 1.5 MB at most |
| Thermal | A 15-minute contact without a frame collapse; warn and pause at 45 °C battery temperature |

### 7.2 Touch controls

| Control | Placement | Behaviour |
| --- | --- | --- |
| Move | Left thumb, anchored stick | Analog, 0.15 deadzone, 60 px radius, appears where the thumb lands |
| Look | Right half, drag | 0.22° per pixel; drag and fire are separate so aiming does not shoot |
| Fire | Right thumb button | One tap is one burst; hold-to-fire is a setting, off by default |
| Reload, crouch, interact, swap | Four 48 px buttons inside the thumb arcs | Interact holds for the 8 s chamber burn with a ring timer |
| Aim | Tap and hold the fire button | 0.55× look speed while held |

Aim assist is a setting with three states. It never applies in the last 10% of the cone toward a target, and never to
a target behind cover.

| Range | Standard magnetism | Light |
| --- | --- | --- |
| 50 m or less | 2.5° cone | 1.2° |
| 50–200 m | 1.5° | 0.8° |
| Over 200 m | none | none |

Gyro aim is an option at 1.2° per unit, off by default. Landscape only; portrait shows a rotate prompt rather than a
broken layout.

### 7.3 Interface

- Safe areas from `env(safe-area-inset-*)` on every fixed element.
- Text no smaller than 14 px at 720p, with a HUD scale slider from 80% to 140%.
- The arc and AV readout collapses to a four-icon strip on phones — front, side, rear, integrity — and tapping it opens
  the full sheet.
- The battle log and the after-action report are full-screen sheets, not side panels.
- Pause on `visibilitychange`, `touchcancel` and a phone call. The contact state saves on every pause, because a phone
  will take the app away mid-fight.

### 7.4 Install, offline and the unsupported case

- A PWA manifest with `display: "fullscreen"`, `orientation: "landscape"` and a maskable icon.
- The existing service worker caches the contact chunk; a version check offers "new build — reload" rather than
  swapping the build silently mid-mission.
- Screen Wake Lock during a contact, released on pause, with a plain message when the browser refuses it.
- WebGL 2 is required. A device without it gets a supported-devices card, not a black screen.

### 7.5 What the phone changes in the design

- **Nothing in the numbers.** Burst counts, dispersion, AP/AV and the hand-off schema are identical on every device. A
  phone is not a rules variant.
- **Enemy count.** The spawn budget is a device setting: 3–5 hostiles alive on phone, 6–10 on desktop. The rules do not
  know the difference.
- **Mission length.** 4–6 minutes per contact on phone, because that is a phone session; the scenario's turn limit still
  maps to the objective, not to the clock.

## 8. Hive Breach: the Na'xir contact

The hive aliens are already in the rules: `rules/threats.ts` carries the Na'xir warrior stand, the flier, the heavy and
the hive ship, with the chitin, no-morale, drop-pod and incubator traits. Hive Breach is the contact that uses them, and
it is also the fifth Tacticalis starter scenario, seeded from the threat catalogue, so the same fight can be played on
the table today.

### 8.1 The enemy, in numbers

| Threat | Class | AV front/side/rear | Weapons | What it does in a contact |
| --- | --- | --- | --- | --- |
| Na'xir Warrior Stand | Infantry | 3 / 2 / 1 | 3 × infantry rifle | Chitin adds 1 AV against ballistic; never checks morale; 2.5 m, 200 kg, bayonet |
| Na'xir Flier | Air | 2 / 1 / 1 | Light laser | Enters from a pod, dives, leaves; the first wave of any landing |
| Na'xir Heavy | 'Mech | 10 / 8 / 6 | 2 × organic-lens laser | Ignores its first critical; stinger at AP 12, damage 5, in the knife band |
| Na'xir Hive Ship | Spacecraft | 18 / 14 / 10 | Spinal cannon, 4 × organic-lens laser | Lands, becomes the hive, keeps the spinal cannon aimed up |

### 8.2 Why chitin teaches the rules without a tutorial

A warrior's front is AV 3. In the §3.3 presentation numbers that is 36 mm.

| Weapon | AP | Against AV 3 |
| --- | --- | --- |
| Combat shotgun | 1 | wears AV by 0.1 a burst; never penetrates |
| Infantry rifle | 2 | wears AV by 0.1 a burst; ten bursts take a point |
| Flechette rifle | 3 | penetrates on the first hit |
| Man-portable missile | 6 | penetrates, and the cluster roll decides how much |

That is the table's armour-stress rule teaching the player: the flechette rifle in the kit table is the answer to
chitin, and the shotgun is not. No tutorial text is needed; the hit marker says it.

### 8.3 The mission

- **Ground:** 0.4 km of station yard under a landed hive ship. Three incubation chambers, two approach lanes, one ramp
  up to the hull.
- **Blue:** four marines with kits from §4; a Pronghorn on the higher difficulty setting.
- **Red:** three warrior stands, one flier wave, one heavy. The heavy is the brood guardian and arrives at 2:00.
- **Objective:** burn all three chambers, or kill the heavy and hold the ramp. A chamber takes an 8 s interact with a
  demolition charge (1.8 kg, §4).
- **Timer:** 6 minutes. One warrior stand hatches from an intact chamber every 90 s, capped at three alive. That is a
  contact pacing rule, not `hiveGrowth`: the catalogue's 5,000 warriors per 43 days per chamber is the campaign clock,
  and using it here would put a division on a 400 m map.
- **Nerve:** the Na'xir never check morale, so the marine's Composure is the only nerve track that matters. They come
  until they are destroyed.
- **Failure:** all marines down, or the timer ends with a chamber intact.

### 8.4 On a phone

- Three hostiles alive at once, never more, and never two fliers.
- A two-second telegraph before a flier dives: a rising wing tone and an arrow at the screen edge.
- The chamber burn ring is the only 8-second hold in the game, and any input cancels it.
- The heavy's stinger has a half-second wind-up and a distinct low tone, so a phone speaker carries the warning.

### 8.5 What it returns to Tacticalis

The result maps onto the `hive-breach` starter: the chamber objective, the heavy's destruction and the marine stand's
surviving troopers. Nothing about the Na'xir is invented twice — the contact reads the threat catalogue, and the
tactical scenario seeds the same designs.

## 9. Content

- **Maps:** one contact zone per terrain type the table already has (`data/terrain.ts`), built from the same cover and
  movement numbers. The first three: station yard (industrial), city block (urban), dropship corridor (boarding).
- **Characters:** the four peoples and the RPG sheet, so a trooper is a `Character` and advancement between contacts
  is the existing advancement table.
- **Weapons:** the infantry catalogue as it stands; no new guns until the slice plays.
- **Art:** greybox until the loop is proven. No 10KF reference captures, no BattleTech assets, nothing GPL. The
  archive's placeholder key art may be used as a loading image; new art needs the licence recorded in `NOTICE.md`.

## 10. Saves, multiplayer, comfort

- **Saves:** the existing device store. A contact is written as a `ContactResult` in the play record, so a battle can
  be closed mid-contact and resumed.
- **Multiplayer:** not in P1–P6. When it comes, the rules core runs on the server and clients send input, not results.
  That is the only way the hand-off stays trustworthy.
- **Comfort:** FOV 70–95°, head bob off by default, camera shake toggle, motion blur off by default, crosshair options.
  These are first-person requirements, not polish, and they are built in P2.

## 11. Risks

1. **Rules drift.** The failure mode is a second damage implementation inside the renderer. The guard is that Contact
   imports the rules and returns arcs and integrity, never damage; a replay test compares Contact's result with a
   table-rolled fight from the same seed.
2. **The hand-off becoming theatre.** If Contact's result is cosmetic, players will skip it. The result must change the
   Tacticalis counters, the morale and the objectives, and the log must read like the table wrote it.
3. **Scope.** The cockpit is the attractive phase and the least proven. P3 comes first for a reason.
4. **Web performance.** Answered by the spike, not by argument.
5. **Licensing.** The package is proprietary (`UNLICENSED`). Contact is part of it, in the `ten-thousand-fleets`
   edition only, never the GPL `free` build. No GPL dependency may enter that build; Three.js is MIT and must be
   recorded in `THIRD_PARTY.md` when it is added.
6. **Motion sickness.** Comfort settings at P2, not at beta.

## 12. The first three tasks after this document

1. Run the spike (§6) and record the frame time, the chunk size and the rules fidelity result. **Done** — see the
   status note in §6.
2. Write `src/contact/aim.ts` and its tests, so dispersion and burst counts are pure functions before any renderer
   touches them. **Done** — `aim.test.ts` covers bursts, the band-driven cone, recoil and the touch assist.
3. Sketch the contact/result schemas as TypeScript types in `src/contact/contract.ts` with a validator and a test,
   reusing the `backup.ts` pattern, so the headline feature has a tested contract before it has a screen. **Done** —
   `contract.ts` validates both directions and `contactMatches` holds the battle and seed check; `ui/contactResult.ts`
   applies a result to the play record, which `contactResult.test.ts` covers.

Next, in order: the P2 contact zone (one room set, four troopers, kits), and the phone hardware measurement the spike
could not make.
