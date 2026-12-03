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
| Death root  | Jungle    | 71, 74, 100, 101, 112 | Scarlet narcotic flowers on saw-toothed leaves; buds open toward warmth; roots drag vehicles under; burned back a hundred metres; the Snarl is named for it Ch. 71 spells it **deathroot** and gives it a use: the bright red flowers, shaped like jagged blades, are what a **tree cat chews after a zombie-fly sting**, and in the bloodstream the flowers kill the eggs. Two or three leaves is a tree-cat dose, which is how Arc settles on six for Pika. It is also the raw material of **spike**, the street drug, and much less concentrated than what the Pylons sell. Ch. 101 and 112 describe saw-toothed leaves and buds, which is a fuller plant than ch. 71's "flowers" — recorded as the same thing,  Ch. 74 is the mechanism, hedged as the medics' reading rather than a settled finding: the eggs taken out of Pika were **already dead**, "the toxin in the leaves, they think", and C'rise draws the parallel to "what Doctor Vogel said about the indigenous tree-cats" — so the flowers are killing the infestation, not only sedating the host Ch. 100 is the colony in the field: walls of hanging root thirty or forty metres high over trunks it has killed and now carries, gaps too small for a zombie fly, red flowers scarlet at dawn; a root that waits until a 'Mech is almost past before it takes the blade arm ("like an ambush predator", Lyra's reading); severed vines that recoil "like a wounded animal"; and fifty metres of tendrils lashing back the moment the knots are cut. Vogel's Hard Burn lecture, quoted there, is the biology — a "carnivorous, predatory plant" joined by "a vast subterranean network of mycelium which functioned as a kind of brain", letting the roots work together to trap prey. Burning it ignites the colony, spreads along the roots, and poisons the air. | 24 Wounds, Defence 9, grasping roots 3, colony trait |
| Mulberry (Zurah V) | Groves, Avataran Shahar | 35, 87, 90 | The tree the silk trade feeds on: green leaves on a world where Vidako's foliage is black, stripped by ladder crews who spend their lives climbing and carrying between trunks to feed the silkworms, and fruiting in the local early spring that falls in imperial August. **Terran, imported and then engineered**, which ch. 90 settles: the first settlers found that "some particular quirk of the planet's soil, by a one in a million galactic chance" suited mulberry, tinkered with the growth rate, and the first Katari dukes subsidised the immigration of arborists, silk weavers and dyers to build the trade on it. Nor was mulberry the only import: millions of imperial scientists spent careers adapting Terran crop genomes world by world, and past the groves Zurah V grows mango and apple orchards, wheat and rice, tomato and garlic, because a colony that imported its food would spend the silk profits on it (ch. 90) | Not a threat. The groves are Katari Silk Corporation property, patrolled and guarded against industrial espionage |
| Pale lichen | Highlands | 104      | Grey crust on the high rock, edible if boiled twice, no game value                                                                                          | 1 Wound, Defence 8, no attack, forage trait          |
| Snarl vine  | Jungle    | 112      | Thick vines in the ravine, they take a lane and hold a truck                                                                                                | 6 Wounds, Defence 8, thin vines 1, entangle trait    |

## Fauna

| Lifeform        | Ground    | Chapters | What the serial gives                                                                            | Our numbers                                                                 |
| --------------- | --------- | -------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Spiked terror (*terribilis cornibus*) | Jungle | 11, 12, 37, 39, 112 | The thing the science team's transmission was about; spines, ambush, faster than its size. Twenty metres at the shoulder as an adult and about a Tyro's weight — a **juvenile** runs fifteen or sixteen metres and is smaller than a Tyro (ch. 16) — the apex predator that earns Vidako its death-world classification (ch. 11) | 30 Wounds, Defence 12, spiked forelimbs 4, ambush trait. Canon adds a bite of about **20,000 psi** at the tooth tip, enough to chew through RSiNC light armour given time, and a formal name: *terribilis cornibus*. The field word is **cornibus**, and in mating season two males circle each other — the academy's patrols track them and warn cadets on the testing course, and Stalker Squad had a pair about sixty kilometres out during Arc's trial (ch. 37). A mating challenge between two adult males wrecked a drug camp in the jungle: tents torn, a generator knocked over, and the camp's black-market small arms useless — Iyer's judgement is that nothing short of military grade would put one down, never mind two. A wounded juvenile headed for the city was killed by a single guided volley of two CO-4s and a shoulder plasma accelerator (ch. 39). Libby's "accepted wisdom" is to **engage one with two 'Mechs, or from a significant distance** (ch. 40). Energy weapons cauterise and do not move it — the CO-4's beam left a blackened wound and the beast came on — while autocannon tracers blew a back spike off without slowing it. At contact range it pinned a Tyro, drove its snout-horn through the right bicep and **tore the whole arm off**, rifle and all |
| Live oak (engineered) | Vidako, San Teodoro | 25 | Black-leaved, genetically engineered street tree planted between the sidewalks and the faculty apartments along Camino del Soldado: tall, wide, limbs dipping almost to head height, so the whole street walks in shade | Not a threat; municipal planting |
| Red Sail (fish) | Vidako — San Teodoro bay | 79 | "Our native Red Sail, from the bay": DeVault sears it in a brandy-and-cream sauce because the original recipe wants tuna, so it is a food fish of the local water and a stand-in for a Terran staple | Food fish; no stat. Where it sits in the food web, and whether it is farmed or netted, is not stated |
| Procyoni locust | Procyon — the locusts' system, which nothing else in the story names | 38, 58 | Called a locust but not one; freeze-dried and chocolate-dipped, a Torean delicacy, and Professor Void-Skimmer buys them by the quarter-kilo at the academy commissary. **Live specimens may not be exported from the system**: with no natural predator in a new ecosystem they could strip a continent of plant life in months, and even the dead shipments are inspected for eggs. Ch. 58 gives them the cadet name — **Procy-Chocky** — bought by the paper bagful at the commissary and thereafter demanded "as tribute" | Hazard and trade good, not a unit |
| Bombyx zurahis  | Zurah V   | 11       | The engineered silk moth of Zurah V; lives in the introduced mulberry stands and is too valuable to the world's economy for anyone to go tramping through them with a rifle | Not a threat; the source of Zuran silk |
| Shadow rabbit   | Mikaboshi | 3        | Dark-furred, huge-eyed, purring; kept as a therapy animal rather than a pet, and grows "the size of a mech" if overfed | 2 Wounds, Defence 8, no attack, therapy trait; not a threat |
| Vidakan tree cat | Jungle   | 7, 11, 12, 13, 36, 71, 78 | Amber-eyed, thick-furred, not truly a cat; nocturnal, semi-arboreal ambusher; clawed primate hands; males to 400 kg; takes leatherbacks; eats death-root leaves when stung by a zombie fly | 22 Wounds, Defence 13, claws and jaws 4, ambusher trait |
| Zombie flies    | Estuary   | 39, 74, 101, 104 | Drawn to carcasses in the estuaries; the reason the cities are inland and the highlands are safe. Kept off by high open ground, a breeze, a fire and chemical repellent; a patrol sleeps under netting and eats sealed inside its machines by day (ch. 39) Ch. 70 uses them: the sting goes through a cadet's jumpsuit and plants **eggs in the muscle** beneath, which have to be cut out — small, slippery, and inclined to slide deeper every failed grip, per Doctor Vogel's Hard Burn lecture. A field kit's cutting and chitosan will close a wound with eggs still inside it. A laser will burn through dozens in one shot and leave nothing to fall, and  Ch. 74 gives the outcome of the ch. 70 sting: **two** eggs, both dead, surgically removed — the count is two where ch. 70 leaves one behind, and the docs record both Ch. 75 has Pika keep them: a **stoppered test tube** on his bedside tray, "two pale, shrunken grape-like eggs", produced as proof that "The flowers killed the eggs" — Rain's view being that he should not have kept them at all Ch. 99 is the camp practice at the equator, where Vidako "never really got cold, even at night": the bedding "was designed to be waterproof and to protect from any wandering zombie flies that braved the chemical repellent in the campfire, then somehow managed to burrow their way through the netting", and its outer layer is "a Kevlar textile designed to prevent even a very sharp ovipositor from piercing all the way to the occupant's skin" — with Arc's own conclusion that "If it went for your face, Arc supposed that you were just out of luck." | 8 Wounds, Defence 13, biting swarm 1, swarm trait (small arms do one Wound), 75, 99 |
| Leatherback     | Highlands | 52, 104  | Herd game, slow, a lot of meat, hunted with rifles; ch. 52 makes the hunt an industry — cleared land is scarce, so off-world tourists pay to shoot them and keep what they kill, the spare cuts sell at a premium, and a seared steak at the duke's table tastes better than vat-grown beef                                               Ch. 65 puts it on the cadet menu: raw steaks ground into burger patties and grilled behind the chow line, which Arc judges compares "pretty well" with vat-grown beef | 18 Wounds, Defence 10, trample 3, herd trait                                |
| Old Crook Tooth | Estuary   | 104      | The named estuarine predator that took a twenty-seven-man boat; a two-day hunt to kill it        | 40 Wounds, Defence 13, jaws 6, named-beast trait                            |
| Shore crustacean | Beach     | 46       | Immense, purple-shelled, eye-stalks, a rear stinger "as long and straight as a sword" and a dozen scuttling legs; sold fried at the beach stand and eaten three at a sitting by an Alu'kan | food, no stat |
| Coral fish      | Station   | 104      | Tankful in the academy labs; food and a lesson                                                   | 1 Wound, Defence 12, no attack                                              |

| Iberian lynx (engineered) | City | 53 | A **luxury companion** line, not a wild animal: the original Iberian lynx went extinct in the wild in the mid-21st century, the DNA survived in zoos and preserves, and about a hundred years before the story a megacorp (ch. 53 names **Biosynth Corporation**) began breeding it for purchase. Light grey with dark spots, tufted ears and long fur hanging "like sideburns" from the cheeks; bonding instincts heightened and the hunting urge redirected, so it is gentle with its owner and "a nasty little bodyguard" against anyone who threatens them. Males reach **sixteen kilograms**. Itzia Montalban's is called **Carámbano** ("icicle") | Not a unit; a status item and a scenario hook. A 16 kg animal with claws retracted by breeding is a narrative guard dog, not a bestiary fight — if it must be statted, use 4 Wounds and a bite 1 with a guard trait, and mark it provisional |

## People

| Threat | Ground | Chapters | What the serial gives | Our numbers |
| --- | --- | --- | --- | --- |
| Calle Infierno ganger | City (The Pylons) | 25, 26, 40, 71, 99 | Gang out of The Pylons in reds, oranges and yellows with flame and burning-road marks; beats a tech cadet in the street; drug crews in the Snarl; traffics the workers who process the product | 8 Wounds, Defence 10, knife or fists 2, never-alone trait |
| Rival cadet | City (Academy Hill and San Teodoro) | 4, 8, 10, 23, 29, 41 | Upperclassmen haze first-years; cadets settle grudges with fists and training blades; formal duels on chosen ground; fights end at a yield or an instructor's word | 6 Wounds, Defence 10, fists or training blade 1, not-to-the-death trait |

**There is no mole-rat animal.** In the serial, "mole rat" is the academy's name for a first-year cadet, whose
head is shaved for the neural-lace operation (chs 17, 29). Ch. 89 has Pika greet a cadet arriving into the fourth
class as "a new mole rat" before she has been near the implant chair, so the word names the intake as much as the
haircut. The only literal mole rat is a novelty toy in a San Teodoro tourist shop (ch. 46). The bestiary carries the slang on the rival-cadet entry and has no mole-rat
creature or mole-rat encounter result.

The serial names the gang **Calle Infierno**, out of The Pylons. Its colours are reds, oranges and yellows, but
the published chapters give no separate "Red ..." name; red is the gang's colour, not another title.

## Xeno and hazard

| Lifeform    | Ground                  | Chapters | What the serial gives                                               | Our numbers                                    |
| ----------- | ----------------------- | -------- | ------------------------------------------------------------------- | ---------------------------------------------- |
| Shadow-life | Station (Luyten's Star) | 104      | Its own native life; skin bubbles in twelve hours without treatment | 1 Wound, Defence 15, no attack, contact hazard |
| K2-155d surface life | Dead world (K2-155d) | 93 | Lichen, moss, bacteria, weeds, fish and insects, "nothing too advanced"; **radiotrophic fungi** at the edge of every ruin, which is the expedition's evidence of a nuclear extinction | none — flavour and a hazard check for a dig scenario |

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
