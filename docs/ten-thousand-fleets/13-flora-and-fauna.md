# Flora and fauna of the Ten Thousand Fleets

Internal reference for the RPG bestiary. Everything here is drawn from the captured serial (chapters cited);
the numbers are ours unless a chapter gives one. Nothing in this document is published: the player-facing
version is `/ten-thousand-fleets/rpg/bestiary`, built from `src/data/bestiary.ts`.

## How the entries are built

Each entry is a record with a habitat (`jungle`, `estuary`, `highlands`, `station`, `city`, `void`), a kind
(`flora`, `fauna`, `xeno`, `people`), a one-paragraph note in the serial's own terms, a size and threat band, a stat
line a character fight can use (`wounds`, `defence`, `initiative`, an optional attack with damage and reach),
traits that say what makes it behave as it does, the chapters it comes from, and `provisional: false` only
where the capture states the behaviour rather than our reading of it.

Advice taken from the games the family already leans on: Traveller puts animals on 2d6 terrain tables and
gives each a short stat line; Stars Without Number gives a one-line block plus reaction and round notes;
Lancer labels each enemy with a role. The shape here is a Traveller table entry with an SWN block, nothing
copied.

## Flora

| Lifeform    | Ground    | Chapters | What the serial gives                                                                                                                                       | Our numbers                                          |
| ----------- | --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Death root  | Jungle    | 101, 112 | Scarlet narcotic flowers on saw-toothed leaves; buds open toward warmth; roots drag vehicles under; burned back a hundred metres; the Snarl is named for it | 24 Wounds, Defence 9, grasping roots 3, colony trait |
| Pale lichen | Highlands | 104      | Grey crust on the high rock, edible if boiled twice, no game value                                                                                          | 1 Wound, Defence 8, no attack, forage trait          |
| Snarl vine  | Jungle    | 112      | Thick vines in the ravine, they take a lane and hold a truck                                                                                                | 6 Wounds, Defence 8, thin vines 1, entangle trait    |

## Fauna

| Lifeform        | Ground    | Chapters | What the serial gives                                                                            | Our numbers                                                                 |
| --------------- | --------- | -------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Spiked terror   | Jungle    | 112      | The thing the science team's transmission was about; spines, ambush, faster than its size        | 30 Wounds, Defence 12, spiked forelimbs 4, ambush trait                     |
| Vidakan tree cat | Jungle   | 7, 11, 12, 13, 36, 71, 78 | Amber-eyed, thick-furred, not truly a cat; nocturnal, semi-arboreal ambusher; clawed primate hands; males to 400 kg; takes leatherbacks; eats death-root leaves when stung by a zombie fly | 22 Wounds, Defence 13, claws and jaws 4, ambusher trait |
| Zombie flies    | Estuary   | 101, 104 | Drawn to carcasses in the estuaries; the reason the cities are inland and the highlands are safe | 8 Wounds, Defence 13, biting swarm 1, swarm trait (small arms do one Wound) |
| Leatherback     | Highlands | 104      | Herd game, slow, a lot of meat, hunted with rifles                                               | 18 Wounds, Defence 10, trample 3, herd trait                                |
| Old Crook Tooth | Estuary   | 104      | The named estuarine predator that took a twenty-seven-man boat; a two-day hunt to kill it        | 40 Wounds, Defence 13, jaws 6, named-beast trait                            |
| Coral fish      | Station   | 104      | Tankful in the academy labs; food and a lesson                                                   | 1 Wound, Defence 12, no attack                                              |

## People

| Threat | Ground | Chapters | What the serial gives | Our numbers |
| --- | --- | --- | --- | --- |
| Calle Infierno ganger | City (The Pylons) | 25, 26, 40, 71, 99 | Gang out of The Pylons in reds, oranges and yellows with flame and burning-road marks; beats a tech cadet in the street; drug crews in the Snarl; traffics the workers who process the product | 8 Wounds, Defence 10, knife or fists 2, never-alone trait |
| Rival cadet | City (Academy Hill and San Teodoro) | 4, 8, 10, 23, 29, 41 | Upperclassmen haze first-years; cadets settle grudges with fists and training blades; formal duels on chosen ground; fights end at a yield or an instructor's word | 6 Wounds, Defence 10, fists or training blade 1, not-to-the-death trait |

**There is no mole-rat animal.** In the serial, "mole rat" is the academy's name for a first-year cadet, whose
head is shaved for the neural-lace operation (ch. 17, 29). The only literal mole rat is a novelty toy in a San
Teodoro tourist shop (ch. 46). The bestiary carries the slang on the rival-cadet entry and has no mole-rat
creature or mole-rat encounter result.

The serial names the gang **Calle Infierno**, out of The Pylons. Its colours are reds, oranges and yellows, but
the published chapters give no separate "Red ..." name; red is the gang's colour, not another title.

## Xeno and hazard

| Lifeform    | Ground                  | Chapters | What the serial gives                                               | Our numbers                                    |
| ----------- | ----------------------- | -------- | ------------------------------------------------------------------- | ---------------------------------------------- |
| Shadow-life | Station (Luyten's Star) | 104      | Its own native life; skin bubbles in twelve hours without treatment | 1 Wound, Defence 15, no attack, contact hazard |

## Encounter tables

Five d6 tables, one per ground, in `ENCOUNTER_TABLES`. A jungle table may reach into the estuary and the
highlands (the flies follow a kill up the slopes; a leatherback will come down to water), so the rule is
that most of a table is that ground's own life, not all of it. `rollEncounter(habitat, die)` clamps a stray
die into 1-6 and returns `undefined` for a ground with no table. The city table covers San Teodoro and
Academy Hill, and its results are people: Calle Infierno crews and cadet fights.

## Still to come

- Chapter 140 (the capture stops at 139) may name more life; the bestiary is a data edit when it does.
- Reaction and morale are modelled as of 2026-11-30: each entry carries a reaction and a morale modifier, and
  the encounter rolls both. `14-reaction-and-morale.md` records the table and why the herd animals got their
  reaction roll first. The modifiers are ours and still want a playtest pass.
