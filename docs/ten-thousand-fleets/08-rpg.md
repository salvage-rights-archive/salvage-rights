# Ten Thousand Fleets — roleplaying game

Status: **built and playable, 2026-11-30**. The roleplaying game is a second game in the Ten Thousand Fleets
family, published beside Tacticalis in the same tile (`/ten-thousand-fleets/rpg/…`). The code is
`packages/family-ten-thousand-fleets/src/data/rpg.ts` (the character), `src/data/campaign.ts` (the arcs),
`src/rules/advancement.ts`, `src/rules/campaign.ts`, and the pages in `src/ui/Rpg*Page.tsx`; this note is the
design record behind those numbers. Every figure here is **proposal** and awaits playtest.
Internal reference: see [`species/README.md`](species/README.md) for handling and licensing.

## 1. The decisions

1. **A human is the baseline.** Every human characteristic is 3. The other peoples are written as
   modifiers on that row, so there is one stat block to learn and four ways to shift it.
2. **Six characteristics, not eight.** Fitness, Agility, Intellect, Presence, Resolve, Perception.
   Everything the serial asks a character to do — fly, shoot, fix, command, endure, notice — maps onto
   one of them; anything narrower is a skill.
3. **The tabletop engine is the RPG engine.** A check is 2D6 + characteristic + skill against
   8 + difficulty, the same curve Tacticalis uses for weapon and pilot checks. A natural 2 fails and a
   natural 12 succeeds.
4. **Humans are the generalists.** They take no characteristic shift; they start with one extra skill
   point (5 against 4) and can enter any background. The specialists are better at their one thing.
5. **A character is played, not only built.** The record carries experience, a rank, and the two tracks
   (Wounds, Composure), and the campaign moves them. Nothing on a sheet is typed twice: the derived
   figures are computed from the characteristics every time.

## 2. The human baseline

| Characteristic | Human | Covers                                        |
| -------------- | ----- | --------------------------------------------- |
| Fitness        | 3     | Wind, strength, and the ability to take a hit |
| Agility        | 3     | Balance, reflexes, and fine control           |
| Intellect      | 3     | Memory, analysis, and technical work          |
| Presence       | 3     | Command, persuasion, and force of personality |
| Resolve        | 3     | Nerve, focus, and resistance to fear          |
| Perception     | 3     | Awareness, senses, and reading a situation    |

With no training a check averages 10, which clears a routine task (8) more often than not. That is
deliberate: a starting character should feel competent at ordinary work and stretched at hard work.

## 3. Racial modifiers

| People  | Fitness | Agility | Intellect | Presence | Resolve | Perception | Why                                                                 |
| ------- | ------- | ------- | --------- | -------- | ------- | ---------- | ------------------------------------------------------------------- |
| Human   | —       | —       | —         | —        | —       | —          | Baseline; +1 skill point instead                                    |
| Torean  | −1      | +2      | —         | —        | —       | —          | Light-boned, fast, born to fly                                      |
| Alu'kan | +2      | −1      | —         | —        | —       | —          | Large, powerful, semi-aquatic                                       |
| LeShaii | −1      | —       | —         | +1       | —       | +1         | A mind that touches yours; the shell is not built for a human fight |

Each non-human people is one point up overall, which is small enough that a bad roll still decides a
scene. The LeShaii Presence bonus is the one that needs watching in playtest: it feeds Psi.

## 4. Derived figures

Computed from the characteristics, never stored, so a sheet cannot disagree with itself.

| Figure     | Formula                           | Human |
| ---------- | --------------------------------- | ----- |
| Wounds     | 6 + Fitness × 2                   | 12    |
| Composure  | 4 + Resolve × 2                   | 10    |
| Initiative | Agility + Perception              | 6     |
| Move       | 3 + Agility hexes                 | 6     |
| Defence    | 8 + Agility                       | 11    |
| Load       | Fitness × 10 kg                   | 30    |
| Psi        | Presence + Resolve (LeShaii only) | —     |

Wounds and Composure are two tracks on purpose: a character can be talked out of a fight before being
shot out of one, which suits a setting where boarding actions and bridge confrontations matter as much
as mech duels.

## 5. Creation

A character is made in five choices, all on `/ten-thousand-fleets/rpg/create`, and saved to the device
from the same page.

- **People.** One of the four; it sets the characteristic base.
- **Background.** Seven of them (academy cadet, marine, corpsman, technician, fleet officer, scout,
  imperial noble). Each leaves its own skill at 1 for free.
- **Speciality.** The academy track: line pilot, brawler, skirmisher, fire support, recon, command. It
  also leaves its skill at 1, and names the lance role the character is qualified to lead. A background
  and a speciality may name the same skill; the levels stack, which is the point of a matched pair.
- **Characteristics.** 4 points to spend, no characteristic above 6, none below the people's base.
- **Skills.** 4 points (5 for a human), no skill above 2 at the start, plus the background's and the
  speciality's free levels. Skill ratings run 0–5 after advancement.
- **One edge, and one implant or one psychic power.** An edge adds +1 to one named skill's checks; an
  implant does the same and is the cybernetic route. The LeShaii take a psychic power and never an
  implant, which the record enforces rather than merely advising.

Everything the page shows is validated live: overspending, a value under the racial base, a skill above
the starting cap, two implants, an implant on a LeShaii, a power on a human, or the same edge twice.

## 6. Advancement

Experience is earned in the campaign and the rank follows it; a rank is never bought. The ladder is the
career the serial follows — a volume per academy year, then a volume per rank — and the thresholds are
ours.

| Rank       | Experience | What it means                                      |
| ---------- | ---------- | -------------------------------------------------- |
| Cadet      | 0          | Four years at the Imperial Mech Academy on Vidako; the space-based track opens only to cadets who can pull more than 5 g without passing out (ch. 6) |
| Ensign     | 20         | A first billet, a lance that is not a simulator    |
| Lieutenant | 50         | A lance of your own, and the names that go with it |
| Captain    | 100        | A ship, a crew, and a captain's responsibility     |
| Commander  | 170        | A squadron, and orders that outlive the day        |
| Commodore  | 260        | A task force, and the politics that come with it   |
| Admiral    | 380        | Fleets. The war, seen whole                        |

**Demerits, in canon numbers.** Two sentences in the capture price demerits: **two hundred and fifty demerits** for each of two charges (absence without leave, and leaving a sentry post), with the rest of the semester's passes gone and **five hours of walking tours** per charge. That sits inside ch. 26's fifty-to-four-hundred band for fighting, so the scale is at least consistent front to back; a table should treat 250 as the high end of a career-damaging offence rather than the maximum. Ch. 110 puts **two hundred demerits** on Cadet Fortin for breaking formation in the Janissary qualification, recommended by the cadet commanding the test and approved by the instructor — the same band, at the disciplinary end rather than the criminal one. Ch. 80 gives the aftermath in the same currency: Arc's balance goes from **657** to **157** — five hundred gone over the two charges, all of Thursday afternoon spent marching off the last of the punishment on the green at the centre of campus, and the genetic retrovirus treatment he wanted pushed back to the winter break of his second year at the earliest.

**Merits, in canon numbers.** A passed course is worth up to **50 merits** by grade; five courses a semester, two
semesters a year, so a perfect semester is **250 merits** and a perfect year **500**. One genetic treatment from the infirmary costs **1,000
merits** — two perfect years buys one. Best time on the obstacle course is **10**, a guest lecture after supper is
**20**, and upperclassmen earn merits for running the drills (ch. 9) and for **working in the infirmary** on the side (ch. 43). Small things count too: **making his bed every
morning** through Hard Burn had earned Arc **forty-two** merits by the first day of classes, out of a total of
**one hundred and thirty-two** — a little over a tenth of a genetic treatment, which matches the thousand-credit
figure above (ch. 22). By the end of that week he is at **one hundred and eighty-two**, and the fifty-merit jump is
exactly what Commandant Marlowe paid him for the street rescue (chs. 26, 29) — the ledger keeps adding up. Piloting earns its own: **running** in a simulator pod, as opposed to walking, is worth
**ten merits** on the record (ch. 23); ch. 62 gives the bottom of the scale, **ten merits** in Introductory Pilot Evaluation being a **C-** and the score of the last pilot candidate in the class; ch. 56 pays **ten merits each** to Arc and to Kievit Red Crest for beating the Na'xir probe, DeVault's reward for two very different approaches, and a **patrol into the jungle** pays them too, which is why Arc takes
Iyer's offer as a step toward graduation rather than a risk (ch. 35). The palace trip paid **one hundred merits** to each of them, "the equivalent of acing two academic courses", which
put Arc just shy of **three hundred** — and the thing he wanted, the **Hyper Efficient Brain Flush** retrovirus
against exhaustion, costs the same **one thousand** as any other genetic treatment, so the gap cannot be closed in
the time he has (ch. 36). Ch. 52 is the first full report card, and it settles the arithmetic: five courses and **250** merits possible in the semester, of which Arc takes **210** — Astronautics A- (92), 40; Imperial Naval History A (100), 50; Introductory Pilot Evaluation A- (93), 40; War and Its Theorists A (98), 45; Xenobiology 101 B+ (89), 35 — for a cumulative **657**. The narration calls that "halfway" to his first genetic retrovirus; at the thousand-merit price above it is nearer two-thirds. Cassie takes an A- in Xenobiology and As elsewhere and puts it down to heredity — she has **Enhanced NMDA receptors** — while Arc has no modifications at all. Room inspections go from daily to random once Hard Burn ends, so that particular drip slows.
The exchange rate is the setting's; we do not yet model a merits ledger, and adding one is a feature decision
rather than a transcription.

**A deployment rate, and Arc's own arithmetic (ch. 93).** Milla Cieszyński comes back from **eighty days on world**
at **ten merits a day** — **eight hundred** — plus "a bonus for every weird alien critter I bagged", and with last
year's grades that is "more than enough for my first retrovirus", which corroborates the thousand-merit price from
the other end of a career. Field time therefore pays a flat daily rate, the cheapest rule the capture offers for a
campaign that sends a cadet off-world. Arc's counterfactual in the same scene is a cadet's estimate rather than a
total: but for the **five hundred merits** the ch. 80 hearing took he says he would have been "getting close to
choosing" his own retrovirus, where the ledger (657 before the hearing, 157 after) still leaves hundreds to find.

**Patronage skips the ledger, and the story says so (ch. 92).** The Brain Flush Arc had been saving a thousand
merits toward arrives free, "customized for your genetic profile", in a bio-hazard case handed over on the
elevator down to San Teodoro — the emperor's apology "for making you fight Radecki. And that one functioning
mine." Cassie adds that the **Comprehensive G-Force Adaptation** is waiting too, on condition of a summer at
Auctoritas Station under monitoring. The merits economy is the route for a cadet without a patron, which is worth
stating in a game that prices enhancements in merits.

**What the emperor's vial contained, and what a course costs in time (ch. 94).** Seung's schedule is the only
worked administration in the capture: **07:00 on Monday 24 August**, nothing to eat from the night before, **twenty-
four hours in the infirmary** because that is when a fever turns dangerous, then a week ill in the dorm, with the
changes arriving over "most of the rest of the year" — the virus speeds cell death to make room for new growth, and
there is a limit to how much turnover a body takes at once. Seung's own mandate is "cheap, quick improvements that
will result in a better pilot", and by that standard the emperor's gift is neither: the vial was made from scratch
to sit inside a matched set with the **Comprehensive G-Force Adaptation**, and it carries a **heritable** package —
dominant instructions passed through the sperm so that any child inherits the modified brain, with the code to grow
it from fetus to adolescent without tumours. That is "the sort of thing that dukes add when they're having work done
on their children in the womb", and the academy does not buy it because it costs more and helps no cadet fight.
Arc works that out on the page and decides not to tell Cassie, which `11-` §10 files as an open question.

**The second round, both at once (ch. 144).** By 27 October, Arc has taken the **Hyper Efficient
Brain Flush** and the **Comprehensive G-Force Adaptation** together. Doctor Janet Astruc, the emperor's personal
geneticist, agreed to proceed with both treatments at once during the nearly three months Arc is spending on
Auctoritas Station, after enough injections to numb both arms; he then spent most of a week horribly sick, with the
fever breaking at 03:42. The Brain Flush is meant to tune his sleep-cycle so that he can get by on as little as
**three standard hours of sleep in a night**. The g-work is the modification ch. 88 said could not be done during the
school year, and the docs still carry no new g tolerance figure for him. Cassie supplies the contrast: her own
modifications were made in the embryo, where everything "grows the right way the first time", while Arc's cells must
die and be replaced, so the muscle work in his arms and legs will hurt and the blood-vessel reinforcement will go
unfelt because those places lack the right nerves. At a table the Brain Flush is best treated as an implant
with a narrative effect rather than a characteristic change: the treatment aims at as little as **three
standard hours of sleep** a night, and the capture puts that as the theory rather than the result, so the
sheet's proposal is a character who needs less sleep, not a re-scored characteristic. The g-work is the same
problem from the other side: the sheet derives g tolerance from Fitness, so the simplest reading is a Fitness
increase, which the story has not yet quantified.

**G-force tolerance.** Derived from Fitness, never stored: `3.5 + 0.4 × Fitness`, capped at 9 g. Fitness 3 — the
human baseline — is 4.7 g, which is Arc's measured figure (ch. 6); Fitness 5 is Cassie's 5.5 g (ch. 7); the ceiling
is the 9 g a veteran pilot can pull beyond grav-field compensation (ch. 7). **More than 5 g** clears the space-based
track; at 5 g or below the cadet is placed in ground-based training, which is what happens to Arc unless he builds
the body to carry it. Arc's own figure moves: **4.7 g** at the start of term (ch. 6) and **4.9 g** by November (ch. 45),
with the year-end requirement being five. The slope between the three canon figures is ours and awaits playtest. **Ch. 88 adds the ceiling and the paperwork:** Cassie asks her father for the **Comprehensive G-Force Adaptation** for Arc, and gets a Hyper Efficient Brain Flush instead, because the g-work"can't take that during the school year" — the symptoms are worse than in-womb modification and the treatment is unsafe without monitoring, so it has to be a summer at Auctoritas Station with his records and genome transferred from Vidako. A campaign rule follows from it: the big physical modifications are between-term events with a facility attached, not infirmary purchases, which is also why a cadet's merits buy the cheap end of the list.

**A worked sheet.** Ch. 45 prints Arc's assessment: age 18, Cadet 4th Class, Cardiac Health 51st percentile, Cognitive
Processing Speed **99.9th** (asterisked in the display, unexplained), Hand Eye Coordination 66th, Reflexes 50th, Spatial
Intelligence 92nd, Strength 48th, G-Force Tolerance 4.9, genetic modifications none, qualification T-3 Tyro. It is a good
check on the model: the cadet who wins a strategy tournament and cannot yet take five g. **Ch. 81 reprints the same sheet six months on, on Seung's tablet, and it has moved:** Strength **49th** and **G-Force Tolerance 5.1**, the gain she attributes to the **centrifuge training**, which is now over the **five-g** threshold she set for the duel; cognitive processing is "still ticking up, more than six months after the neural lace was installed", where she expected the number to have stabilised. So canon gives a cadet sheet twice, and the second one is the progression the model's slope is trying to describe. **Ch. 87 gives a third, at nineteen and away from the academy, explicitly flagged as an estimate** — derived from heart rate, run times, muscle mass and "the fact that your mother had to purchase you new shirts": cardiac 55th, cognition 99.9th, hand-eye 67th, reflexes 50th, spatial 92nd, strength 51st, and **g-force tolerance 5.4**. Three canon sheets, then, and a slope that runs upward across eleven months.

**The enlisted side.** Ch. 57 supplies the rung below the officer ladder, in Natalie's own words: a cadet graduates as an **Ensign**, "That's O-1", while a tech student graduates as an **E-3 on a maintenance crew**. That gap is why she calls the cadet tables "officer country" and says she sticks "out like a sore thumb" eating there, and it is the clearest statement in the serial of what the tech track costs its students in rank.

Experience buys improvements on the character sheet, and the price rises with the value being bought:

| Improvement           | Cost         |
| --------------------- | ------------ |
| Characteristic at 1–5 | 3 XP         |
| Characteristic at 6–7 | 5 XP         |
| Characteristic at 8   | 8 XP (cap 9) |
| Skill at 0–2          | 2 XP         |
| Skill at 3            | 4 XP         |
| Skill at 4            | 6 XP (cap 5) |
| A new edge            | 6 XP         |

The sheet lists every option, marks what the experience cannot cover, and re-checks the option on the
click, so a stale button cannot buy something the character cannot afford.

## 7. The campaign

Three arcs, nine missions, played a scene at a time on `/ten-thousand-fleets/rpg/campaign`. The arcs are
written for this app: they use the setting's places and titles (Vidako, Nepenthe, the Imperium
Stellarum, the Pirate Queen), but no scene reproduces the serial's prose and the named characters are
ours.

1. **Hard Burn** — the academy: the jungle run, the boarding drill, the first live sortie.
2. **The Black Queen's Wake** — the Nepenthe run: convoy escort, a wreck to board, and the Queen's
   offer of a pardon for a convoy.
3. **The Sins of the First Emperors** — a lost fleet, a dead world with a machine still running, and a
   hearing before a Senate whose throne is empty by design.

**A fourth frame, proposed from ch. 144.** The Interstellar Dueling Federation's circuit is a candidate
for a fourth arc rather than one of the three above, and nothing is written for it yet. Ch. 144 gives it a
shape worth using — a ranked ladder of one-on-one duels fought "across nine different arenas and dueling
grounds, each a different environment", a purse of "over thirty million credits" and fourth-generation
prizes. At the RPG's scale the duels themselves would be the problem, because `rules/` resolves a fight
between people and not between 'Mechs, so the proposal is to write the arc as the run-up: the invitation,
the qualifying bout, the rival's camp, the arena draw, with the personal fight rules covering what happens
when two pilots meet outside their machines. It is a proposal, not a commitment; the three arcs above are
the campaign the app actually ships.

A scene is one of two things:

- **Story.** Read it, press Continue, move on. The last beat of a mission also pays the mission.
- **Test.** The scene offers two approaches (for example Athletics or Survival at a gorge) and the
  player picks one. The engine rolls that character's own check — same target number the sheet prints,
  plus any edge or implant bonus — and the outcome moves Wounds, Composure and experience. The failure
  is written, not improvised, so a table that stops playing mid-mission can pick it up cold.

A fight between two people is resolved with `rules/personal.ts` rather than a scene check: roll Agility +
Shooting (or Fitness + Melee) against the defender's Defence plus cover, deal 2 to 4 Wounds by margin, and
check Composure separately. The rules page carries the table.

A fight against the wild is a scene of its own. `rules/encounter.ts` builds an encounter from the
bestiary's spawns, resolves an exchange (the character strikes the creature they choose, then everything
still standing answers), moves the round on, and reports the survivors. The campaign's fight scenes use it
directly: `beginFight` starts the encounter from the scene's spawn, `fightRound` plays one round and
carries the wounds and composure onto the campaign as they happen, and the round that drops the last
creature settles the scene on its success or failure outcome and its experience. Order is side-based — the
character acts, then the creatures — which is the simplification one player at one keyboard needs; a
character who wins the initiative does not get to act twice for it.

Swarm creatures use one Wound track for the whole swarm and take a single Wound from small arms whatever the
margin, so fire is the answer to the flies.

Nerve is part of the fight. `rollEncounterReaction` rolls 2D6 + the creature's reaction before the first
exchange and records how the group opens; a watching, withdrawing or ignoring group does not strike back until
the player shoots, and a withdrawing one can be let go, settling the scene on its success outcome. The first
time one of a group drops, the survivors check 2D6 + their morale against 8 (10 when half the group is down):
a failure by 1–2 leaves the creature shaken and one less dangerous, a failure by 3 or more breaks it and it
is marked fled. The encounter is won when nothing is left standing or willing to fight. The modifiers are
printed on each bestiary entry, and `14-reaction-and-morale.md` records the table.

Experience is banked at the end of a mission into the character's unspent XP, which is where the sheet's
advancement table spends it. Wounds and Composure carry across missions inside an arc and reset on a
rest; the run's experience stays.

## 8. Life on Vidako: the bestiary

`data/bestiary.ts` holds twelve entries under the chapters that name them: the death root and the Snarl
vines of the jungle (ch. 101, 112), the spiked terror the science team's last transmission was about
(ch. 112), the Vidakan tree cat of the canopy (ch. 7, 11), the zombie flies and the leatherback herds and
Old Crook Tooth of the estuary and the highlands (chs 39, 52, 122), the coral fish of an imperial
residence's tanks (ch. 138), the pale lichen of the bare rock (chs 70, 71), the shadow-life of Luyten's Star
(ch. 116), and the city's people: Calle Infierno's gangers
(ch. 25, 26) and rival cadets (ch. 8, 41). Each carries a habitat, a size and threat band, a note in the serial's terms,
a stat line (Wounds, Defence, initiative, an optional attack with damage and reach), traits that explain how
it behaves, and the chapters it comes from. Only statements the capture makes are marked settled; every
number is ours and the entry says so.

`ENCOUNTER_TABLES` gives each ground a d6 table in the manner of Traveller's animal tables: jungle,
estuary, highlands, station and city. A ground's table may reach into its neighbours — the flies follow a kill up
the slopes — but most of it is that ground's own life. `rollEncounter` clamps a stray die and refuses a
ground with no table.

The city table holds people rather than fauna: Calle Infierno gangers and cadets settling a grudge. "Mole rat"
is not a creature in this bestiary; it is the academy's slang for a first-year cadet whose head has been shaved
for the neural lace (ch. 17, 29), and the only literal mole rat in the serial is a novelty toy (ch. 46).

The shape of the entries follows the games the family already leans on: a Traveller terrain table, a
Stars Without Number one-line block, a Lancer role label. No rules text is copied.

## 9. The codex

`data/lore.ts` holds thirty-three entries in eight categories — polities, worlds, houses, honours,
institutions, customs and organisation, technology, ships — each with a summary, a note on how it plays at
the table, its chapters, and a `canonical` flag for the entries that are the setting's own writing rather
than our reading. It is the pick-list the arcs and the bestiary both draw on, and `/rpg/codex` prints it.

## 10. The people in it

Eight named characters appear across the arcs, in `data/campaign.ts`: Instructor Halvard Kess, Sergeant
Oyelaran, Cadet Varo Senn, Fleet Captain Ines Aldarra, Factor Mattern, Provost Haim, Doctor Osei, and the
Pirate Queen of Nepenthe. All are ours and marked `proposal`; the Queen is the setting's, and the arc
treats her as the antagonist the serial's protagonist enlisted to reach.

## 11. What is built

| Route                | What it does                                                                                                                                                |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/rpg/home`          | The pitch, the baseline table, the four peoples                                                                                                             |
| `/rpg/create`        | Character creation and the save                                                                                                                             |
| `/rpg/characters`    | The saved roster, with rank and speciality                                                                                                                  |
| `/rpg/sheet?id=…`    | The sheet: figures, skill target numbers, talents, advancement, print                                                                                       |
| `/rpg/campaign?id=…` | The scene runner, fight scenes, the two tracks, the log, banking experience                                                                                 |
| `/rpg/bestiary`      | The life of the worlds: stat lines, traits, chapter citations, and a d6 table for each ground                                                               |
| `/rpg/codex`         | The setting as a player needs it: polities, worlds, houses, honours, institutions, customs, technology, ships                                               |
| `/rpg/rules`         | Checks, baseline, modifiers, derived figures, skills, backgrounds, psychics, specialities, edges and implants, ranks, advancement, encounters, the campaign |

Characters and campaign runs are kept in the family's own device store (`character:…`, `campaign:…`), so
they survive a reload and never leave the machine.

## 12. Still open

1. **Balance of the bestiary.** The numbers are ours and untested past the first pass: the death root's
   colony falls in roughly six rounds to a cadet's pistol, and nothing yet checks whether that is the right
   length for a table.
2. **Psi.** One power per game is placeholders; the LeShaii need a cost and a duration.
3. **Wounds and recovery.** How long a wound lasts, and what a corpsman can do about it in a scene.
4. **The tone of the campaign.** The arcs are ours; David may want them replaced with the serial's own
   plot once he has read them, and they are a data edit if so.
5. **'Mech-scale duels.** The arena circuit ch. 144 describes is fought machine against machine, and nothing
   in `rules/` resolves that at the RPG's scale; a duel is currently a scene check or a handover to
   Tacticalis.
