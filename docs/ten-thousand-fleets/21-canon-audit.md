# 21 · Canon audit, 1 December 2026

The story capture (chs. 1–140) against everything the app ships. Method first, because it bounds the claims:

- **Name sweep.** Every `name:` string in `src/data/*` and `src/rules/*` (964 names) was searched in the story, chapter
  by chapter. 133 appear in the prose; the other 831 are catalogue, star, talent, terrain and scenario names that are
  not supposed to appear (see §5 for what that means).
- **Numbers sweep.** Every tonnage, speed, range and ammunition figure in the serial was extracted with its chapter
  (64 figures) and compared with our unit data.
- **Term sweep.** 287 AI passages and 248 simulation passages were read in full (docs 19 and 20).
- **Not done.** A sentence-by-sentence check of all 140 chapters against every line of every doc. Where this audit
  says "verified", it means the specific quote in §2 was found in the text.

## 1. What we get right

| Canon | Chapter | Ours |
| --- | --- | --- |
| The cockpit is in the centre torso — "across the center torso of a Tyro, directly over the cockpit" | 135 | `rules/locations.ts`, cockpit panel, paper doll |
| Sensors are in the head — claws tear out "optical sensors, radar equipment, and microphones" | 135 | sensors → head in `locations.ts` |
| Automated ejection — "the automated eject systems in one of your mechs activate" | 88 | `rules/ejection.ts` auto-eject |
| Ejection seats and pods, a two-person pod in a Kestrel | 135 | seat model, `EJECTION_NOTE` wording |
| T-3 Tyro is 35 t | 24, 70, 135 | `mass: 35` |
| A-3 Culverin is 70 t | 9, 56, 135 | `mass: 70` |
| FS-3 Kestrel is 80 t | 77, 135 | `mass: 80` |
| F-1 Myrmidon is 60 t, a Singularity War line-breaker | 31 | threat `singularity-myrmidon`, 60 t |
| Na'xir heavy is 30 t; hive ship "about three-hundred thousand tons" | 55, 139 | threat masses 30 and 300,000 |
| *Black Queen's Revenge* is a 15,000 t destroyer, ex-*Astraeus*, 180 m | 19 | pirate raider 15,000 t |
| Tacticalis is a hex-and-dice wargame with a referee, sponsored by the emperor | 54 | hex grid, dice, scenarios |
| An AI may not fire — "human in the loop"; "never … independently of a living, biological operator" | 31, 88 | the app never fires for the player |
| No AI without neural lace; lace is Fleet-issued, permanent | 14, 17, 20 | docs 19, not modelled as a rule (correct: it is character background) |
| Simulation scenes end in a debrief and a score | 80 | `rules/debrief.ts` |

## 2. What was wrong, and is now fixed

| Error | Canon | Fix |
| --- | --- | --- |
| **Egeria** described as "the Singularity's control-ship programme" | She is Ogden Autenrieth-Fujita's shackled AI (chs. 19, 42, 59; his character block reads "AI: Egeria") | `11-setting-reference.md` corrected; `06-threats.md` re-cited to the control ships (chs. 23, 36, 135) |
| "The lattice fired the seat" in rules text | The word *lattice* appears **zero** times; canon says neural lace and, for the seat, the **automated eject system** (ch. 88) | `EJECTION_NOTE`, module header and two comments rewritten |
| **ISS Carrier** 100,000 t | Hive ships are "about fifty percent more than our current carriers" at 300,000 t (ch. 139) → a carrier is **200,000 t** | `mass: 200000`, `01-game-design.md`, worked example in `02-unit-construction.md` (budget doubled to match) |
| **ISS Destroyer** 20,000 t | The canon destroyer is 15,000 t (ch. 19); a frigate is 8,000 t (the *Olybrius*, ch. 135) | `mass: 15000`, `01-game-design.md`, `18-fleet-combat.md`, `HANDOFF.md`. Armour trimmed from 19 AV to 13 so a naval laser still fits the canon hull — warship plate is 500 t per AV, so 19 AV alone is 9,500 t of a 15,000 t ship |
| Two documents numbered 18 | — | this file's siblings renumbered: `19-ai-in-the-story.md`, `20-simulations-and-play.md` |

## 3. Still open — numbers we cannot settle from the text

| Item | Ours | Canon | Disposition |
| --- | --- | --- | --- |
| Hull-class mass bands | battleship 100,000–250,000 t | Carrier is now 200,000 t, so the battleship band overlaps it | **Proposal**: raise the battleship band to 250,000–400,000 t, or rename the classes by role instead of mass. Needs a decision |
| YF-4 Megaera mass | 50 t | Not stated in the serial | Provisional |
| Singularity control ship mass | 5,000 t | Not stated; ch. 36 only names the *Leyding* | Provisional |
| Saker VTOL mass | 8 t | Not stated | Provisional |
| Pronghorn IMV mass | 20 t | Not stated (it carries a 12-marine squad, ch. 55) | Provisional |
| Marine squad mass | 6 t | Not stated | Provisional |
| Assault shuttle mass | 100 t | Not stated | Provisional |
| "Pinnacle must move" | — | A protest sign in New Toledo (ch. 32); could mean the station, the elevator or a firm | **Open**: do not assume |

## 4. What we are missing

- **Which Void Skimmer is which.** Chapter 18 names the Torean director of imperial intelligence as **Wik** Void
  Skimmer. Chapter 6 has Arc citing **Meecha** Void Skimmer's analysis of the Battle of Sol, and chapter 1 has a
  **Professor** Void-Skimmer teaching Astronautics. Our cast row had folded all three into one man with two first
  names; that was wrong and is now split, and chapter 30's cast list gives the professor the first name **Zee** — so
  the professor is not Wik and not Meecha. Whether Wik is also the professor under another name, and whether Meecha is
  a third person, stays **open** — three names, one family, and no line yet that puts two of them in a room.

- **Where the first Emperor sent his gate.** Chapter 23 has **Maximilian Ascania** send "a generation-ship with a
  disassembled gate back to Terra" once he understood what gate technology could do. "Back to Terra" implies the
  ship left somewhere else — yet Terra is where Auctoritas Station and the throne sit (ch. 18), and the Ascania
  line rules from it. Either the empire's centre was elsewhere at the founding and later moved, or "back" is doing
  lighter work than it looks. Recorded, not resolved; the founding row in `11-setting-reference.md` says so.

- **Caelum, and whether he is one man or two.** Chapter 4 says "Emperor Caelum determined that our fleet would
train a generation of mech pilots" after the armistice, which makes him the academy's founder. Chapter 13 has
Cassie's uncle Caelum as her father's **older brother**, who stood for the imperial election and lost — and the
loser of an election is not the emperor who gave the order. Both readings are open: a previous reign and a later
contested election, or a slip. We record both and assert neither; it is a question for David, not a fact to pick.

- ~~**G-force tolerance is a gate we do not model.**~~ **Now modelled, on David's instruction.** A pilot carries a
  body stat, Fitness, and tolerance is derived from it: `gToleranceFor(fitness) = 3.5 + 0.4 × Fitness`, capped at
  canon's 9 g ceiling, with the space track gated at **more than 5 g**. The numbers are anchored to the serial, not
  invented: Fitness 3 — the human baseline — returns Arc's measured **4.7 g** (ch. 6), Fitness 5 returns Cassie's
  **5.5 g** (ch. 7), and the ceiling is the veterans' **9 g** (ch. 7). Both the pilot sheet and the character sheet
  print the figure and say whether it clears the gate. Ours to playtest: the slope between those points.

  One wrinkle worth naming: chapter 20 has the post-surgery scan read Arc's tolerance as **4.9 g, estimated**,
  against the **4.7 g** he measured in chapter 6. Our ladder is integral — Fitness 3 gives 4.7 and Fitness 4 gives
  5.1 — so canon's 4.9 sits between rungs. We have not bent the formula to hit it: a 0.2 g improvement after two
  weeks of Hard Burn is plausibly the same body measured twice, and the story labels the second figure an estimate.
  If David wants the gain to be a real stat progression rather than noise, the fix is a rung, not a rewrite.

**Resolved 1 December — the two loadout discrepancies were our arithmetic, and it was wrong in three places.**
David's workbook, `10KF/Copy of Ten Thousand Fleets_ Mech Files.xlsx`, prices every part, and our catalogue
disagreed with it:

| Part | Ours | Workbook |
| --- | --- | --- |
| Plasma blade | 3 t | **0.5 t each** (Lady Ren sheet) |
| War club | 3 t | **5 t** (F-3 Janissary sheet) |
| Flamethrower | 3 t, 200 m | **1 t, 170 m, 32 shots** |
| Plasma shield generator | not modelled, assumed 3 t | **2 t**, a 15 m bubble negating blast waves |

The plasma blade alone explains Cassie's refit: at 3 t a blade, two blades cost six tonnes that the canon sheet
charges one. The flamethrower explains the Janissary: our 3 t gun could not fit the 2.6 t of headroom, and the canon
1 t gun fits with room to spare.

**The chassis fraction was the deeper error.** The 55–60% band in `02-unit-construction.md` was ours, not the
workbook's, and it cannot build the canon machine: the Janissary's own sheet carries 19 t of armament on 55 t, so a
55–60% frame leaves the design roughly ten tonnes overweight before armour. The fraction is now **22% + 1% per km/h
of walk** (cap 62%), which puts the workbook Janissary at **52.4 t** and the Sabran refit at **45.4 t**. Nothing else
in the rules moved: armour, batteries, ammunition and support are unchanged, and every sample unit still validates.

**Built from the workbook, not just documented:** `f3-janissary` (accelerator, four L-27s, flamer, club — the sheet's
fit), `f3-janissary-autocannon` (chapter 16's four 20 mm revolving autocannons and the club, which is a different
machine and now has its own record), `f3-janissary-sabran` (two blades, four L-27s, missile pods, thrusters),
`t3-tyro-training`, `yf4-megaera`, and `fs2-black-harrier` (85 t, two LD-6s, ten LRMs, anti-missile turret, eight
tonnes of fuel — the retired zero-G fighter the workbook describes as a heavier, worse Kestrel).

**Still open, and only David can settle it:** whether the serial's chapter 16 Janissary (autocannons) and the
workbook's Janissary (accelerator and lasers) are the same machine at different dates, two patterns, or a drift
between prose and sheet. We carry both rather than choose, and the audit records the question.

**Added on 1 December, in response to this audit:** the **F-3 Janissary** (55 t, six batteries, plasma accelerator,
plasma blade, two light autocannon), the **Outrider** (40 t scout), the **Pulsar** (50 t LeShaii machine) and the
**ISS Frigate** (8,000 t, the *Olybrius* pattern, sixty marines). All four fit their canon hulls under the
construction budget; their armour values and points are **provisional** (§5).

Still missing:

| Missing | Canon | Chapter |
| --- | --- | --- |
| **AS-3 Leviathan** | Launched from the same catapult as a Kestrel; designation AS-3 | 60, 96, 135 |
| **Riptide** | "Over two hundred tons", plasma cannons | 73, 135 |
| **Revenant Wolf** | 60 t, custom, Commandant Marlowe's | 80 |
| **Kestrel B loadout** | Long-range missiles only, 80 t | 135 |
| **ISS *Honorius*** | Decommissioned carrier at Pinnacle | 135 |
| **Chel, Pinnacle Station, The Snarl** | The moon and the academy's station; the jungle training ground | 48, 135 |
| **Hard Burn** | The six-week selection course before implantation | 17, 25 |

**Built under the inclusion ruling (1 December 2026):** the **R-2 Skiritai** (35 t scout, plain plate, no adaptive
camo — `r2-skiritai`), the **F-2 Tagma** (55 t assault, slow, no shoulder plasma accelerator — `f2-tagma`) and the
**A-2 Mangonel** (65 t fire support — `a2-mangonel`) are now records. Canon gives their role and their missing
feature, not their mass or armament, so every number is **provisional** and all three sit behind the `legacy-chassis`
module; see `23-chapter-log.md`, chapters 32 and 33. Chapter 33 also settles a cast question: Esteban Montalban is
the duke's **brother**, not his son, and it is his Mangonel that is late to dinner.

What remains is scenery and the zero-G layer: Chel, Pinnacle Station and The Snarl have no map, and the Kestrel B is
a loadout rather than a unit.

## 5. Inferences — provisional, pending David's approval

Everything below is **our invention or our extrapolation**, not canon. It should be treated as provisional until
David approves it, and it should never be presented to a player as "how the setting works".

| Inference | Where | Why it is an inference |
| --- | --- | --- |
| **Every AP/AV number** in the catalogue and unit records | `rules/catalog.ts`, `rules/data.ts`, docs 02, 06, 07 | David has AP/AV values and deliberately withholds them ("I keep separate") |
| **Armour wear of 0.1 AV per non-penetrating hit** | `rules/combat.ts` | David's email rule, but no number in the prose; his figure, unverified against the serial |
| **The morale system** (steady/shaken/broken, the reaction table) | `rules/morale.ts`, doc 14 | Ours. Canon has nerve and breaking, never a table |
| **Ejection triggers** — auto on a crew critical, auto on broken morale | `rules/ejection.ts` | The automated system is canon (ch. 88); *when* it fires is our design |
| **Battery = mass/10** | `rules/construction.ts` | David's rule by email; the serial gives battery counts (four in a Tyro, six in a Janissary) but no formula |
| **Weapon catalogue** — every range, damage, tonnage and cost | `rules/catalog.ts` | Ours, built to fit the prose's descriptions |
| **The star atlas** — 618 real catalogue stars, Gliese/HIP designations | `data/stars.ts` | Real astronomy, not the setting. Canon names a handful (Wolf 1069, K2-155, Teegarden's Star, Proxima, Morena, Karelia, Mikaboshi, Zurah) |
| **Planet and moon enumeration** (Vidako I–IV, Zurah I–III, …) | `data/galaxy.ts` | Ours; the serial names Vidako, Chel, Zurah V, Bian, Morena, Karelia and others without a full order of battle |
| **Faction rosters** — Singularity security division, pirate raider, control ship | `rules/threats.ts`, doc 06 | The factions are canon; these formations are labelled proposals in doc 06 |
| **Scenario names, NPCs and budgets** (Cadet Varo Senn, Convoy Seven, Factor Mattern…) | `data/campaign.ts`, `data/scenarios.ts` | Entirely ours |
| **RPG talents, bestiary stat blocks** | `data/rpg.ts`, `data/bestiary.ts` | Ours, from the prose's creatures and the Guard's roles |
| **Terrain and cover modifiers** | `data/terrain.ts`, `rules/hits` | Ours |
| **Debrief scoring** — objectives, turns, hulls | `rules/debrief.ts` | The *shape* is canon (ch. 80 scores an attempt; ch. 56 compares times); the arithmetic is ours |
| **Prices for neural lace or an AI** | none — deliberately | The serial states no price; doc 19 lists the gaps |

## 6. What this audit did not establish

- **Pod space is our reading of the loadouts, not a named system.** Canon never says "pod" and never gives a
  chassis-versus-mission split; it simply shows the same Janissary with different armament in different chapters
  (a plasma blade in ch. 9, four autocannons and a war club in ch. 16) and a Kestrel whose lasers are built into
  its arms (ch. 1). We model that as fixed mounts plus open pod tonnage, and mark which is which per mount. The
  mechanism is **provisional pending David's approval**; the canon it rests on is not.

- It did not re-read all 140 chapters sentence by sentence against every doc line. A claim not in §2 has not been
  verified in this pass, only carried forward from earlier work.
- It did not check the workbook (`Copy of Ten Thousand Fleets_ Mech Files.xlsx`) against the app in this pass. The
  AP/AV question lives there and needs David's permission to use his figures.
- It did not test the app's *feel* against the prose — only names, numbers, mechanics and stated rules.

## 7. Next actions, in order of value

1. ~~Add the Janissary, Outrider and Pulsar~~ — **done** 1 December, with the *Olybrius*-pattern frigate.
2. ~~Decide the hull-class mass bands~~ — **done**: a frigate band (5,000–10,000 t) was added, the carrier is fixed at
   200,000 t, and the battleship band moved to 250,000–400,000 t so it no longer overlaps the carrier.
3. **Ask David** for the AP/AV policy: does he want his numbers used, ours kept as an alternate-universe layer, or
   ours only? Every inference in §5 hangs off that answer.
4. Map the late-volume places — Chel, Pinnacle Station, The Snarl, Auctoritas Station — as terrain or scenario maps.

## 8. The newest chapters (136–140), checked separately

Because the docs were first written from a capture that ended at 139, the newest material was swept on its own:

- Every proper noun in chs. 136–140 (522 phrases) was matched against the entire docs tree and package source.
  Site chrome was discarded — the capture carries "Patreon", "Tiny Preview", "Chapter Next", "Comments Showing"
  and the like, which are not story text.
- **Two real gaps, both now closed.** **Andrietta Steytler**, Regional Director of Autenrieth-Fujita, who delivers the
  Erinyes tournament invitation on Shambala (chs. 42, 59, 138), was in no document; added to `09-manufacturers.md`.
  **Eris Izar Xiao-Solaris**, Cressida's younger sister (ch. 138), was missing from the Xiao line; added to
  `11-setting-reference.md`.
- **Already covered, confirmed by the sweep:** the imperial house (chs. 135, 138, 140), the Ashitomi-Solaris cadet
  branch including Hataki and Fumiyo (chs. 86, 90, 136), the Xiao claim on Auctoritas, Camden Sandhurst, the
  *Olybrius* frigate, the latest spelling argument over the Fjellner heir Kirste/Kirske (ch. 136 against ch. 140,
  already noted in `10-commentary.md`).
- **Author-note names** — Victor Yanez (David's artist), "Duncan", "Charlie", "Pug", "Emily" — appear in credit and
  comment blocks, not in the story, and were deliberately not added.

## 9. The chapter-by-chapter sweep, 1 December

Every chapter in the capture was walked in order and each one diffed against the whole docs tree and package source:
139 chapters in the main file plus chapter 140, looking for titled people (`Captain`, `Doctor`, `Cadet` … followed by a
name), 'Mech designations (`F-2`, `R-3`, `AS-3` …), ship-type statements, and unit names.

**What it found, and what was done:**

| Finding | Scale | Action |
| --- | --- | --- |
| **No cast existed.** Doctor Nara Seung (18 chapters), Chief Jastrow (15), Doctor Vogel (9), Van Camp, Yarborough, Courtenay, Townshend, Catalina and a hundred others appeared in no document | 162 named people unmatched | `22-cast.md` written: faculty, cadets, Imperium, Singularity, Vidako, with chapters, plus a list of names not yet placed |
| **Designations were missing or wrong.** The story uses F-2 Tagma, AS-3 Leviathan, R-2 Skiritai, A-2 Mangonel, R-3 Outrider, FS-3R Kestrel, FS-2 "Black…" | 8 designations | `R-3 Outrider` renamed in the data; the rest recorded in §4, and the three with a described role (Skiritai, Tagma, Mangonel) built as provisional records |
| **A canon weapon was absent:** the CO-4 laser rifle, "a twelve-klick range" (ch. 135) | 1 weapon | Added to `catalog.ts` as `co-4-laser-rifle`, ground range 12 km |

**What the sweep cannot do.** It matches names, not meaning. It will not notice a rule we have wrong, a place
described but unfiled under a different name, or a fact carried only in a sentence with no proper noun in it. Those
still need a reader, and that is what docs 19 and 20 did for AI and simulations.

## 10. Chapter 34 (Brandy and Wine), checked

Most of the chapter is character, but three of its sentences are rules, and one of them contradicted a record.

- **The duel convention.** The **challenged party chooses the time and the ground** — Marcus Ajewọle states it as
  tradition, and it is why Esteban Montalban picked a salt flat with no cover anywhere in sight. A duel ends at a
  **surrender signal or an ejection**; when neither comes the winner keeps firing, and identity is settled by DNA.
  That sits alongside the cadet duels in `13-flora-and-fauna.md` (a yield or an instructor's word) at a very different
  price, and is recorded in `11-setting-reference.md` §4.
- **The throne is elective and the election is a price.** Montalban's grievance is Imperial Standard, and his offer is
  his vote: a candidate "willing to consider changes" to it "would enjoy substantial support during the next
  election", and he names **Cressida Xingxi Xiao-Solaris** as sympathetic. Cassie's answer is that her father is
  **fifty-four**. This is the first chapter to make the succession a bargaining chip at a dinner table rather than in
  a senate scene; §1 and §4 of `11-` now carry it.
- **Imperial Standard is English.** Said flatly, with schools, contracts and legislation as the instruments, plus a
  **common calendar** justified by months-long message delays. Nothing in the docs contradicted it; nothing had it.

**Record changed.** `a2-mangonel` carried a 127 mm pair as pure proposal, and that cannot do what ch. 34 says a
Mangonel does: kill a Tagma at over thirty kilometres while the Tagma's own reach stops at twelve. The record now
carries two `short-range-missiles` racks — 36 km in this table — and a `light-laser`. Mass 39.45 t of a 65 t budget.
The Tagma needed no change: its medium laser and light autocannons are all inside twelve kilometres, and both facts
are now written down in `12-units-and-formations.md` §4 so the next pass does not have to rediscover them.

**Cast filled in.** Esteban's full name and post — **Commander of the duke's 'Mech forces** — his marriage to
**Marcus Ajewọle** (ten years, two children), his Mangonel and the Culverin he finished his last deployment in;
**Santiago**'s real ambition, which is piloting and not architecture; **Señora Ruiz** of the First Bank of New Toledo;
**Abbas Jahalin**, dead on the flats; and the duchess's Christmas invitation.

**Open.**

1. Whether **Jahalin** is the **Al-Jahalin** of chs. 86, 135 and 140. Different spelling, and nothing links them.
2. Whether 'Mech duels are *normally* to the death. Abbas's death is told as a fact rather than a scandal, which
   suggests the culture accepts it, but Esteban's flatness suggests otherwise.
3. Wai is **Rear Admiral** in ch. 18 and **Admiral** here: a promotion, a courtesy, or a slip.
4. What the "rescue efforts" are — the lost world of the Fifth Fleet's campaign (`12-` §2) or a separate operation.

## 11. Chapter 35 (Twisted Metal), checked

**What the chapter is.** October 5, 2847, the morning after the palace. Arc and Cassie fly back to Academy Hill and
find the academy's answer to the palace waiting for them: a Tyro on its back on the tarmac with the techs cutting the
cockpit open. The chapter is nearly all scene and character. It settles one piece of geography, one piece of family
history, one character's exit, and two pieces of academy machinery.

**Geography corrected.** Ch. 35 has Arc picture showing Cassie around "Silk City, Avataran Shahar back home"; ch. 87's
dateline is "Avataran Shahar, Zurah V"; and ch. 120 has Vijay Iyer, who is from Zurah IV, crossing to Avataran Shahar's
spaceport on **Zurah V** on his way out to L2. `11-setting-reference.md` had Avataran Shahar **on Zurah IV** beside
Sargasso City, and that cannot be right. Silk City and Avataran Shahar are one city on Zurah V; Zurah IV keeps the
floating cities, including the platforms ch. 120 says are under a square kilometre apiece.

**Mechanics added.** Two rows in `12-units-and-formations.md` §6 and a clause in `08-rpg.md`:

- **Jungle patrols.** The commandant publishes a monthly schedule of patrols into the jungle; the cadet leading one
  picks his own squad; qualifying on an **actual Tyro**, out of the simulator, is the gate; patrol service earns
  **merits**. Chs. 36–40 run inside this frame, so it goes in before the patrol itself is swept.
- **Getting a pilot out.** Techs cut the ceramic plates and then the cockpit open, and the doctors and corpsmen come
  after them. Ejection is not a guarantee: in Arc's reading the wreck's **ejection mechanisms had been disabled**,
  which is why the cockpit had to be cut open at all. `rules/ejection.ts` now records that the seat can fail, and that
  we do not model the failure — here it works unless the hull is destroyed outright.

**Cast filled in.** Blake Van Camp's exit — under twenty-two, left leg tourniqueted, career over by the author's own
note; **Doctor Seung** coming out from the infirmary to direct the extraction; **Ireti**, **Karisa** and **Vijay** in
the Tycho Hall welcome-back; **Santiago** with the tabloid headline and the promise of a training talk at Christmas;
**Jessica** outed as "Cadet Morrow" by the palace photographs; **Phoebe**'s death placed between **Zurah and its L2
gate**; and **Vee**'s absence, which Rain covers for. The author's note also states the theme outright: Delvan Beck
washed out, and Van Camp is broken, because "sometimes soldiers just brutally lose limbs and that's the end of their
career" — the academy's attrition is not only the duel and the drop-out.

**Open.**

1. "To his parents. To Teo and Rashmi." The fragment reads as though Teo and Rashmi were Arc's parents, but they are
   the two friends of ch. 20 and the author's own cast list names **Camden** and **Audrey Pirotte Sandhurst**. We read
   it as a second list — parents, then friends — and did **not** rename the parents. If a later chapter calls them Teo
   and Rashmi, this entry is where the change starts.
2. ~~Whether Van Camp loses the leg.~~ **Answered by ch. 36**: Arc's fear is "spending the next year getting a new leg
   grown and rehabbing it", so the leg is lost and regrown like any other limb. The career still ends there, by the
   author's note.
3. Whether a training patrol is the same jungle ground as the ch. 12–16 expedition. Both are "into the jungle"; nothing
   says they are the same route.
4. Whose Tyro it was, and who was flying it besides Van Camp, is not stated.

**Not added.** The silk pillowcase's "100% organic Zuran Silk" tag, the hot shower, the sandwiches and the half a
million views are scene and texture rather than setting; Zuran silk is already in `11-` §8. Radecki's failure to come
and gloat is characterisation.

## 12. Chapter 36 (October Days), checked

**What the chapter is.** October 6 to 27, 2847. A simulator morning Cassie wins six ways, a month of grinding at piloting,
and the Tyro qualification trial that lets Arc join Iyer's patrol. Almost everything in it that matters to us is a
**procedure** rather than a machine, and the procedures were the gap.

**Added.**

- **The qualification trial** in `12-` §6: three waypoints on the pilot's sensors, out south of the city and back, a set
  of targets at each, **three standard hours**, a **sixty percent** hit rate, a Saker overhead, and the machine walked
  into a hangar to finish. First years must pass it by the end of the first term in December; Arc goes early on
  27 October because the patrol leaves on the 30th. Passing hands him **unit seventeen**.
- **Simulator booking** in `20-` §1: an upperclassman certified on both Tyro and Janissary books time without an
  instructor and may extend it to underclassmen; slots are scarce and come in two-hour blocks. That is the mechanism
  behind every extra-hours scene in the book, and it was not written down.
- **The ch. 36 duel** as a worked example in `20-` §2, including the two things the rules care about: two hundred metres
  of separation, and radar that the canopy degrades and the ravine removes.
- **Sensor limits** in `19-` §4: fusion is only as good as the emitters, and ground cover beats them.
- **Merits arithmetic** in `08-`. 182 at the end of the week of ch. 22 plus the **100** Marlowe approves for the palace
  trip is **282**, which is exactly Arc's "just shy of three hundred" in ch. 36. That is the tightest the ledger has
  ever closed, and it is worth keeping as the check that the merit figures are not drifting.
- **Limb regrowth** in `species/human.md` §2: a new leg and a year of rehab. This also answers ch. 35's open question —
  Van Camp's leg is lost and regrown, and the career still ends.
- **The Redeemer's standing** in `species/human.md` §7: not a majority, perhaps a plurality, and the academic calendar
  descends from Terran universities rather than from the Church.
- **The *Leyding*** in `12-` §5, Jastrow's title and Libby's eye in `22-cast.md`, and the **six hundred rounds a gun** in
  the `t3-tyro` comment, which corroborates ch. 31's 1,200 total rather than contradicting it.

**Open.**

1. ~~The trial's result.~~ **Answered by ch. 37**: he passes at **66 percent** with thirteen minutes to spare, and is
   given unit seventeen and hangar 311. The course itself is now written up in `12-` §6 — a granite quarry, pop-up
   grav-tank and infantry targets, a 'Mech out of a flooded pool — along with the **Mole Rat Actual** call sign and
   Stalker Actual's authority over a cadet in the testing zone.
2. **Unit seventeen.** Ch. 36 gives it to Arc as a **Tyro**. `12-` §1 has "unit seventeen" in **Salamander Squad** in
   chs. 99–104, and ch. 61 has Arc saying goodbye to unit seventeen when a Janissary is unpacked. A hull number may be
   reused between airframes, or these may be different machines; nothing in the text says which. Recorded, not resolved.
3. Whether the Redeemer is a plurality. The sentence hedges inside Arc's own uncertainty and should stay that way.
4. Whether "slow is fast" is ever taught as doctrine or stays one cadet's advice. It reads as advice.

**Not added.** The blanket, the head scritches, the promise to come back and the physics of Cassie's scalp are
character. The author's note is commentary — Patreon roll, Rising Stars, a birthday party, six chapters left in volume
one — and none of it is setting.

## 13. Chapter 37 (The Quarry), checked

**What the chapter is.** The Tyro qualification run, start to finish, and the first chapter to show the machine from
the inside rather than through a simulator. It is the richest single chapter we have had for the **seat** and for the
**course**, and it confirms several numbers we had already derived.

**Added.**

- **The ejection seat and the missing capsule** (`07-` §2). The seat is a steel frame above and below the cushions,
  fired by a **two-stage rocket motor**, with no grav version yet; a Tyro has **no escape capsule**, because a trainer
  never leaves Vidako, while an imperial line 'Mech needs one for zero-g, hostile atmosphere and underwater work. That
  is a fleet-wide rule we did not have, and it explains why our Kestrel pod (ch. 135) is the only capsule in the book.
  `rules/ejection.ts` records the seat's limits; the capsule is still unmodelled.
- **The testing course** (`12-` §6): the south gate, the city holding traffic, the agricultural belt, the jungle, and a
  granite quarry with 180 m faces and flooded pools; pop-up grav-tank cut-outs at 398 m, infantry groups of a dozen,
  concealed artillery and a 'Mech out of the water. Plus the **Mole Rat Actual** call sign and the **66 percent**,
  thirteen-minutes-to-spare result that closes ch. 36's open question.
- **Stalker Actual's authority** (`12-` §3): the patrol leader covering the testing zone holds tactical command and may
  fold a cadet into his squad in an emergency. That is the first command rule in the book covering a cadet outside his
  own unit, and it belongs with the squad table rather than in the chapter log.
- **Hangar 311** and the signal-rod procedure for backing a machine in on the ground crew's X (`12-` §6).
- **Cornibus** as the field word for the spiked terror (`13-`), with mating season as a patrol problem — which is also
  the first time the academy's patrols are given an operational reason to exist that is not the Na'xir.
- **Ramírez's crew** (`22-cast.md`): student-leader of three techs, Tremblay and Moore among them, from the Hard Burn
  water run to unit seventeen.

**Corroborated, not changed.** The Tyro's **14.8 km/h walk** and **28.6 km/h run** are already the derivation behind
Walk and Run MP in `01-game-design.md`, taken from the workbook; ch. 37 puts both figures on the page in one paragraph,
so the chapter is now cited there. The 20 mm pair, the L-27s and the CO-4 needed no change beyond chapter numbers.

**Open.**

1. What the ***Honorius*** is. First-class cadets "go out on the Honor for the spring semester" (ch. 37) and the text
   assumes we know what that means. Ch. 43 adds that upperclassmen on the zero-g track spend much of the second semester
   aboard her, which is the commandant's reason the duel waits until May; ch. 44 names her — the *Honorius*, which "takes a
   run around the system" that semester — but still not her class of hull. A decommissioned carrier *ISS Honorius* is at
   Pinnacle by ch. 135; probably the same ship, unconfirmed. Recorded in `12-` §5.
2. Whether unit seventeen the Tyro and "unit seventeen" in Salamander Squad are the same hull. Ch. 37 confirms the Tyro
   assignment ch. 36 promised; it does not speak to the later uses, so §12's note stands.
3. Whether cornibus and the spiked terror are one animal. Bhaskar says cornibus and Arc thinks spiked terror in the next
   breath, and *terribilis cornibus* is the formal name, so we have merged them in `13-` with the inference marked.

**Not added.** The vertigo at the cockpit lip, the duckling line and Ramírez's admiral joke are character. The author's
note is commentary — a birthday, a convention, a posting schedule — and none of it is setting.

## 14. Chapter 38 (Ambush), checked

**What the chapter is.** Cassie's point of view, at the academy while Arc is out on patrol: a roommate row, a peace
offering from the commissary, and Radecki's proposal on a path at dinner hour. It is a politics-and-character chapter
with almost no machine content, and the politics is the part we did not have.

**Added.**

- **The Senate's currency** (`11-` §1). Ch. 34 had Montalban pricing his vote; ch. 38 shows what a vote is worth in
  practice — "an entire block of votes" for an election, and a senior senator's influence over an **admiral's
  confirmation**. That second item is new: promotions above a certain rank run through the Senate, which is why a
  cadet's marriage prospects and her career are the same negotiation.
- **The Right of Espousal, quoted** (`11-` §4). Cassie's answer is the constitution itself: only her father may say whom
  she marries, "unless the senate has changed the constitution". Ch. 28 gave the rule and ch. 34 gave it a name; ch. 38
  gives its text as an argument.
- **Procyoni locusts** (`13-`). A Torean delicacy, chocolate-dipped and freeze-dried, and a genuine quarantine rule:
  **no live exports from the system**, dead shipments inspected for eggs, because an introduced population with no
  predator could strip a continent in months. That is the first biosecurity law in the book, and it belongs with the
  fauna rather than in the chapter log.
- **Vee's motive** and Radecki's full offer, both in `22-cast.md`, plus Camden Sandhurst at the silk mills — the fact
  Cassie uses to answer "farm boy".
- **Juno** identified (`19-` §6): she is the AI that knows where Jessica Morrow is, not merely a name in passing. Whether
  she is Jessica's own or a second Guard system beside Aegis is left open.
- **Two academy details** in `12-` §6: cadets not listed for a patrol wait until after the winter break to test out, and
  Cassie's room is shared with Vee and C'rise.

**Open.**

1. **Procyon.** "Procyoni" is a demonym for a system the story has not otherwise named, and the atlas has no Procyon
   entry. The locusts are recorded against "the locusts' system" rather than silently filed under Proxima Centauri, which
   would have been a wrong guess two cells over from a real one.
2. **Juno.** A second AI in the Imperial Guard's orbit, or Jessica's own. Aegis is the Guard's AI of record (ch. 121),
   and nothing here reconciles the two.
3. **Vee.** Whether the withdrawal is heartbreak alone or the start of a wash-out. Ch. 35 had Rain covering for her; ch.
   38 has her missing classes and undressed at midday.
4. Whether Cassie and Vee reconcile. The chapter ends with the bag of locusts bought and the apology planned, not given.

**Not added.** The socks, the pillow, the baker's waistline, the headache and Radecki's parting line are character. The
author's note is commentary: a Patreon roll, a Mango Monday recommendation, and a note that the volume-one manuscript has
been through reader edits.

## 15. Chapter 39 (Sareth Khan), checked

**What the chapter is.** Arc's first patrol, two days in: a cornibus killed by a three-machine volley, a latrine dug
badly, and a drug camp with two spiked terrors in it. It is the chapter that makes the **squad** concrete and the one
that introduces **Sareth Khan**, whose court martial the docs already knew about from the other end.

**Added.**

- **A patrol squad** (`12-` §6): Janissary, two Tyros, Outrider; the scout running loops away from the column, its
  sensors reading for the others, and the volley fired on the commander's word with the AIs guiding off the scout's
  data. That is the first time the story shows an Outrider being *used* rather than described, and it is why `12-`'s
  chassis row for the R-3 now says the scout hands targeting data to the squad.
- **Bivouac and the emergency band** (`12-` §6): high ground for sensor range and drainage, tarp and netting, the
  commander on the middle watch, meals sealed inside the machines, and a radio watch on civilian frequencies. Small
  things, but they are what a patrol scenario is made of.
- **Cornibus behaviour and resilience** (`13-`): a mating challenge between two adults wrecked a camp and shrugged off
  black-market small arms; a wounded juvenile was killed by one guided volley. The existing entry had size, bite and
  ambush; it did not have what the animal does to a built-up site.
- **Zombie-fly countermeasures** (`13-`): height, breeze, fire, repellent, netting, and staying sealed by day.
- **Spike's manufacture** (`07-`): death root flowers processed in jungle labs, which is the missing link between the
  drug in the Pylons and the flowers in the jungle.
- **Khan and Özacar** (`22-cast.md`), and Fortin's full character, plus the correction that `10-commentary.md`'s "Khan,
  punished for running" and `19-ai-in-the-story.md`'s "Sareth Kahn loses his career" are the same cadet this patrol is
  carrying.

**Cross-checked against later chapters.** The court-martial chapters name the dead friend as **Cadet Özacar** and give
the outcome — expulsion, separation for psychological reasons, a fine equal to the cost of his neural lace, and a
finding entered against Iyer and Libby. That is recorded in the cast row, not invented here, and it makes ch. 39 the
first half of a case the book returns to at chs. 63–72.

**Open.**

1. Whether this refusal is the "running" of the later chapters. The court martial tries this incident, so the reading is
   safe; the row marks it as a reading.
2. ~~Whether the camp feeds the Pylons spike market.~~ **Answered by ch. 40**: the survivors are split into the
   workers the gang held at gunpoint and "the surviving members of **Calle Infierno** who'd made them do it", and the
   San Teodoro police take the gangers into custody. `13-`'s ganger entry already had this; `12-`'s Pylons row now
   carries it too. What the product's retail market is remains unstated, but the gang is named.
3. **Khan** or **Kahn**. One later line spells it with the h; the chapter title and body do not.

**Not added.** The breakfast-ration complaint, the tablet photo and the guilt about Phoebe, and the pizza are character.
The author's note is commentary — Patreon, a Breaking Bad joke, "kaiju battle next chapter" — except its summary of
Vidako's problems, which is a fair statement of the world's design and is already in `11-` §2.

## 16. Chapter 40 (Courage and Cowardice), checked

**What the chapter is.** The fight at the drug camp, the recovery, and the walk home. It is the first real combat in the
book, and it gives three things the rules wanted: **doctrine** for the cornibus, a hard number for **camouflage drain**,
and a **limb loss** that leaves a machine fighting.

**Added.**

- **Cornibus doctrine** (`13-`): Libby's "accepted wisdom is to engage cornibus with two mechs, or from a significant
  distance". Until now the entry had size, bite and ambush; it did not have how the fleet fights one.
- **Energy versus kinetic** (`13-`): a CO-4 cauterises a shoulder and the beast keeps coming; autocannons blow a back
  spike off and do not slow it; at contact range it pins a Tyro by the bicep and tears the arm off with its horn. That is
  the clearest statement in the book that lasers and slug-throwers do different work.
- **Camouflage drain** (`07-`): Fortin's Outrider at **76 percent** after minutes of combat — "one battery just about
  entirely drained". Our armour type had no cost at all.
- **Battery counts and hot swap** (`12-` §6): four in a Tyro or Outrider, six in a Janissary, which is what makes a
  field swap possible. The counts match `data.ts` exactly, so this is corroboration rather than a change.
- **Calle Infierno's jungle labs** (`12-` §6, Pylons row): tented processing sites worked by forced labour. `13-`'s
  ganger entry already said "traffics the workers who process the product" and cited this chapter; `12-` now says it too.
  That also closes ch. 39's open question about who ran the camp.
- **Iceni's limits** (`19-` §4): she can talk a pilot through an adrenaline crash and even him out chemically, but less
  well than she could a genetically modified adrenal system. A small line that bounds what an AI may do to a body.
- **Iyer's admission**, **Fortin's save**, **Ramírez's anger** and **Libby's verdict** in `22-cast.md`.

**Unmodelled, and recorded as such.** **Limb loss.** Ch. 40 has a cornibus tear a Tyro's right arm off, rifle included,
and the machine stays in the fight with its balance thrown off. `rules/` tracks locations and criticals but has no
severed-limb state, and inventing one is a design decision rather than a transcription, so the canon is written down in
`13-` and the gap is named here.

**Open.**

1. Whether Khan's stolen Tyro is recovered, and whether the court martial (chs. 63–72) treats the machine as well as the
   man. The later chapters give the man's outcome; the hull is not mentioned in what we hold.
2. Whether "two 'Mechs or a significant distance" is fleet doctrine or Libby's shorthand in the moment.
3. Whether the San Teodoro police thread — statements, evidence, custody — returns.

**Not added.** The hysteria about where the arm lands, the counted breathing, and the thoughts about Phoebe are
character. The author's note is commentary.

## 17. Chapter 41 (Chosen Ground), checked

**What the chapter is.** The end of volume one: a homecoming, an ambush staged under the live oaks, and a challenge of
honour that Arc turns by choosing the ground. It is a law chapter more than a machine chapter, and the law was the gap.

**Added.**

- **The duel procedure** (`11-` §4). Ch. 34 gave the convention — challenged party picks time and ground, ends at
  surrender or ejection — and ch. 41 gives it a legal spine: duelling is **enshrined in imperial law** by the imperial
  family; a public insult is a matter of honour; the insulted party must be answered, either by an **apology** or a
  **fight**; refusal is cowardice that ends a career; each side has a **second**; the ground must be **reasonable** and
  suit both machines; and the Princess Imperial cannot deny one. That last point is the most useful thing in the chapter
  for us, because it means a duel is a scenario the setting cannot talk its way out of.
- **Chel is a moon, not just a station** (`11-` §3). The row said "Vidako's naval station"; the moon carries the academy
  training ground and the **quarries** — cuts, canyons and mineshafts — which is the ground Arc picks and therefore the
  scenario volume two opens on. `17-atlas.md` and `20-simulations-and-play.md` already had Chel at just under a sixth of
  a g; the site row now matches them.
- **Cadet authority is bounded** (`12-` §6). Vee's rule — not his squad, not his training, off duty, equal right to the
  campus — is the first time the book states what an upperclassman's rank actually reaches, and Radecki accepts it.
- **The repair bill** (`12-` §6, Hangar 311): shoulder assembly replaced, lower arm and hand saved, support structure
  checked, a week or two in the barn.
- **Iceni as a tactician** (`19-` §4): asked for ground with cover, she names the quarries. Until now her table had
  navigation, records and sensor fusion; this is the first time she is asked to solve a tactical problem and does.
- **Nalu, Radecki and Vee** in `22-cast.md`.

**Repaired during the pass.** One edit script double-escaped its quotes and put eight literal backslashes into two cast
rows. Caught by grepping the file after the edit, replaced, and re-verified that no backslashes remain.

**Open.**

1. What "a reasonable location" means, and who judges it. Nalu asserts it; nobody argues, and the duel goes to Chel.
2. Whether the duel is fought under imperial law, fleet regulation, or academy discipline — and whether the academy could
   have forbidden it. Chs. 42–43 should settle it.
3. Whether Cassie's inability to deny the duel is law or only convention. She believes it is law ("your own family
   enshrined dueling in imperial law") and Radecki agrees, which is two interested parties.

**Not added.** Pika's lift, the "whipped dog" line and the three accomplices are character. The author's note is
commentary — volume one closes, *Duel* opens next — and none of it is setting.

## 18. Chapter 42 (Subject E-01), checked

**What the chapter is.** The other half of November 2: the board of Autenrieth-Fujita learning that the Imperium is going
to be at war for a while, one murder inside the family, and a walk through Ward 1 ending on a name. Volume one's real
closer, and the chapter that makes Phoebe a character rather than a wound.

**The reconciliation that mattered.** Both `22-cast.md` and the Sandhurst row in `11-` recorded Phoebe as dead — the row
said "dead before the story opens", which was true of the information available to Arc, her family and the fleet, and
false about the setting. Both now say what the chapter says: alive, amnesiac, in Ward 1, left arm gone from the elbow
down, name deleted and replaced with **E-01**. The ch. 35 audit note that places her death "between Zurah and its L2
gate" stays as it is, because that is the *report*, which is a real thing in the world and the thing Arc grieves.

**Added.**

- **Phoebe as Subject E-01** (`22-cast.md`, `11-` Sandhurst row). The knife in the chapter is that she is described
  before she is named: a pilot's muscle memory, forty-eight hours for a new arm, and then the screen.
- **The war's opening** (`06-` §1, `12-` §5, `11-` Ha'veth row). Na'xir hit **LHS 1140** in mid-September 2847; Wai's
  Fifth Fleet carrier group through the **Shai'veth** gate on 9 October; three buoys home; Madine's Second Fleet moving.
  This is the only chapter that dates the war, and until now we had the fleets without a calendar.
- **Automated communications buoys** (`07-` §3): through a gate, encrypted, collected by the LeShaii on the far side.
  Cheap detail, but it is how news crosses the Imperium in this book, and a scenario hook in its own right.
- **Prosthetic limbs** (`07-` §4): a corporate clinic fits "the latest model" in forty-eight hours. The Imperium regrows
  (ch. 36); the Singularity replaces. That contrast is worth keeping.
- **What a Singularity yard cannot make** (`09-`): standardised solid-state batteries either way, shells and missiles
  simple, imperial **adaptive armour** impossible. It explains why the megacorps need the Imperium's war and cannot
  simply out-build it.
- **Shamballa's boardroom and Ward 1** (`11-` §3): lace-keyed projectors, a panic button that drops the room into the
  asteroid under six layers of warship-grade armour, and the fifth-level labs.
- **The Erinyes program as a supply chain** (`19-` §6): a model voracious for pilot data, fed by Royce and topped up
  from Ward 1.
- **Cast**: Ogden the First, Shioya, Steytler, Theron, Rensburg, Addis expanded, Wai's Fifth Fleet.

**Two spellings in the source.** The serial writes the system **Hav'eth** eleven times (ch. 42 among them) and **Ha'veth**
ten (chs. 26 and 38 among them). We keep Ha'veth and record the variant in the row rather than silently normalising, since
either spelling may appear in a later chapter.

**Open.**

1. Whether Phoebe's ship was taken by Royce's raid. Addis says Royce delivered "many of the specimens" and Phoebe was a
   cargo pilot, which fits, but the chapter does not say so. Left as inference.
2. Whether memory can be restored at all. Addis says no; Addis also wants his requisition signed.
3. What the Erinyes program is for beyond feeding a model.
4. Whether the Imperium knows Ward 1 exists — Royce supplies the subjects, which implies at least one imperial officer is
   either bribed or blind.

**Not added.** Ogden's marriage, his father's decline and the table are character. The author's note (Gundam, agency,
"internally screaming") is commentary.

## 19. Chapter 43 (Know Your Enemy), checked

**What the chapter is.** Volume two opens in the commandant's outer office. No machines, no jungle: a faculty member
telling a first year the truth about his odds, then quietly giving him the one thing she can give — time. Two pieces of
setting came out of it, and one of them is the best single fact we have about Vidako.

**Added.**

- **Chel is an artificial moon** (`11-` §3). Vidako's gravity was "a touch too high for human comfort" when it was
  colonised, so **Alu'kan engineers** spent decades hauling trillions of tons of the planet's densest rock into orbit and
  smashing it together — "the planet didn't have a moon until we got here" — which is also why so much of the local
  building material is in orbit. This changes what Chel is for: a construction aggregate stockpile that became a naval
  station, a training ground and, now, a duelling ground. It also implies the Alu'kans were the Imperium's heavy engineers
  before anyone was calling it that.
- **The duel in practice** (`11-` §4). A commandant's standing remedy is a mediated apology, and ch. 43 shows the limits
  of it: infirmary work earning merits, a hand on the back that is not chargeable, a senator's media contacts, and the
  duelling law itself, which puts the fight on the challenger's battlefield.
- **The *Honor* and the calendar** (`12-` §5). Not a new record — ch. 37's unresolved row now carries ch. 43's fact, that
  upperclassmen on the zero-g track spend much of the second semester aboard her, and that this is the hook the commandant
  hangs the May date on. The open question in §4 above is updated rather than struck, because the hull class is still
  unstated.
- **Ground and zero-g tracks** (`12-` §6). Separate tracks; low-gravity sims are the commandant's to approve, centrifuge
  time is **Doctor Seung's**, and the commandant will not overrule her. That is a clean, concrete authority boundary for a
  game — and a reason for a cadet to need a doctor's signature.
- **Courts martial** (`12-` §6): the ch. 40 disaster is going to one, and Arc will testify.
- **Merits from the infirmary** (`08-`): upperclassmen earn them working there on the side.
- **AIs misreading people** (`19-` §5): Iceni turns a pointed cough into a diagnosis and infection advice. It is played
  for comedy and it is a real limit — the same literal-mindedness that makes her good at terrain is bad at a room.
- **Marlowe and Hayes** in `22-cast.md`. Marlowe's reversal is the chapter's spine: she starts with the standard speech and
  ends by bending the calendar to save a cadet she cannot otherwise protect.

**Duplicate caught and merged.** The *Honor* already had a row in `12-` §5 from ch. 37; I first added a second one in §6.
Merged into the existing record and the duplicate deleted, which is the second time this session a duplicate/escape slip
was caught by checking the file after the edit rather than trusting the script.

**Open.**

1. What the *Honor* is. Still only "the ship the first-class cadets go out on for the spring semester".
2. What medical grounds Doctor Seung could refuse centrifuge time on, and what Arc does about it — chs. 44 onward.
3. Whether the academy has ever *stopped* a duel rather than delayed one.
4. Whether Iceni's social misreads are the shackled kernel or her age. Ch. 41 says she is weeks old; Cassie reports Lyra
   is no better, which points at the kernel rather than the age.

**Not added.** The flirting, the Sun Tzu quotation and DeVault's evident fondness are character. The author's note is
commentary — volume two half-written, faculty viewpoints still to come.

## 20. Chapter 44 (War Room), checked

**What the chapter is.** The walk back from the commandant's office becomes a war council: a prince offers to fight in Arc's
place, a bodyguard offers her access codes, and the team divide up six months of preparation in a Tycho Hall study room.
The chapter's real work is doctrinal — it tells us how a Kestrel fights and how to beat one — and gives a name to a ship we
had been calling by shorthand since ch. 37.

**Added.**

- **The Kestrel's weaknesses** (`12-` §6). A dogfighter with 32 thrust points (ch. 2 notation) still has to come down or
  shoot from altitude: ch. 44 says it fights a kilometre up, opens with **bunker-busters** to dig a hidden enemy out, and
  keeps short-range rockets for the close fight if that fails. Its **fuel tanks explode** under laser fire — a genuine
  critical-hit target we did not have — and it cannot melee at all: no sabre unless a tech crew replaces an arm, and Kestrel
  pilots do not train for it. That is the whole reason the duel is winnable, and it is now recorded as doctrine rather than
  as trivia.
- **The *Honorius*** (`12-` §5). The ch. 37 row is renamed and the spelling variant recorded: the *Honor* is the
  ***Honorius***, and she "takes a run around the system" in the second semester with the zero-g pilots aboard. A
  decommissioned carrier *ISS Honorius* sits at Pinnacle by ch. 135; flagged as probably the same hull, not confirmed.
- **Champions** (`11-` §4). A duel may be fought by a named champion, and the interesting part is Arc's reason for
  refusing: delegating takes the planning away from him. That is a rules-usable distinction — the champion fights, the
  challenger still owns the ground.
- **Alu'kan mining on Chel** (`11-` §3): the moon's mines are largely Alu'kan company work, which is why Pika can get a
  site list. It also ties the artificial moon to the species that built it.
- **Guard scanner** (`07-` §1): magnetic field detector, RF scan and infrared in one handheld. The Imperium's counter-
  surveillance kit, and a good prop.
- **Study rooms** (`12-` §6): RA-signed, hours at a time, holo-projector under the table edge.
- **Cast**: Bhaskar's champion offer and his reason for it; Ọlatẹru's unnamed Kestrel pilot; Jessica volunteering the
  recordings and admitting the reach of her access; Karisa opening the room.

**A bad citation found and fixed.** `species/alukan.md` said Chel "was made this way and runs at one and a half gravities
(ch. 93)". The phrase does not exist in the capture, and it contradicts the text: ch. 48 has Chel at "just under one sixth
of a g", later chapters say "unlike Chel" when a station has gravity, and ch. 43 has "only low gravity". Replaced with what
is sourced — built by the Alu'kan mass-lift (chs. 43, 93), running at just under a sixth of a g (ch. 48). This is the first
*fabricated* figure the sweep has caught; the previous errors were slips of mine from this session, not errors of record.

**Open.**

1. Whether the *ISS Honorius* at Pinnacle (ch. 135) is this hull.
2. Which Kestrel pilot Ọlatẹru knows, and whether they are a cadet or faculty.
3. Whether a champion fights under the same terms as the man he replaces — ch. 44 only establishes that the delegating
   party loses the planning.
4. Whether the No. 135 mooring of a carrier named Honorius means the academy ship is decommissioned by then, which would
   date the class's training cruise.

**Not added.** Cassie noticing Arc being assertive, the flirting, and Lyra's hormonal misreading are character. The author's
note is commentary (Bhaskar's royalism; a sister, Cressida, possibly in volume three).

## 21. Chapter 45 (Pyrrhus and Achilles), checked

**What the chapter is.** A lecture, a dressing-down and a doctor's appointment. It is the most strategically interesting
chapter in the book so far and it also prints a character sheet, which is rare enough to be worth the whole pass on its
own.

**Added.**

- **Naval doctrine** (`18-fleet-combat.md`). DeVault's lecture is a gift to a fleet game: engagements in space are
  voluntary, a defending fleet can leave before an attacker arrives, planets can be ceded, and **gates** are the only
  reliable way to force battle. Add the three warp-capable threats — Black Raptor Fleet, Na'xir, Singularity — and a
  campaign has both its set-piece (a gate fight) and its exceptions.
- **The assessment sheet** (`05-` §1). Six percentile fields, G-Force Tolerance in g, genetic modifications, qualifications.
  Until now our pilot record was name/race/gunnery/piloting, which is the tabletop minimum; this is what the academy
  actually holds.
- **Arc's numbers** (`08-`). The ch. 45 display: Cardiac 51st, Cognitive 99.9th (asterisked), Hand-Eye 66th, Reflexes
  50th, Spatial 92nd, Strength 48th, 4.9 g. It also corrects a small thing in our own record — Arc was 4.7 g in ch. 6 and
  is 4.9 g by November, which is real progress toward the five-g gate, not a fixed figure.
- **Ejection in vacuum** (`07-`): a Tyro cockpit is not built for it. This is the second time the escape-capsule problem has
  come up (ch. 37), and it is now on the record with the reason.
- **Host safety outranks regulations** (`19-` §5): the shackling doctrine, with *Coldwater vs.* cited. It also explains
  why Iceni is not simply a lock on the cadet's behaviour.
- **The war games course** (`12-` §6): recommendation only, second semester.
- **Cast**: DeVault finally has a row — he was cited in the docs for fourteen chapters and had none — and so does Seung,
  whose terms matter for the duel: no Kestrel, a Tyro, and she will be on Chel.

**Two things noted rather than smoothed over.** First, Arc's cognitive percentile is **99.9th** and asterisked in the
display, and the chapter never explains the asterisk; recorded as an open question rather than explained by us. Second,
DeVault's "Harriers of Toree" reads as a second name for the Black Raptor Fleet, but `12-` §4 already records that the
identity of the fourth ark-fleet is not stated outright, so `06-` §5 now says "probably" instead of merging them.

**Open.**

1. What the asterisk on 99.9th percentile means — a flag, a note, a data-quality mark.
2. Whether the academy will allow an escape capsule to be fitted to unit seventeen, and who signs for it.
3. Whether Arc will be cleared onto a Kestrel at all; Seung refuses early training and says the fight is in a Tyro.
4. Whether the *Honorius* / Black Raptor Fleet characters overlap — Vee's surname is an ark-fleet name.

**Not added.** The burned-arm tech student, the lecture-hall atmosphere and the Christmas errand are colour. The author's
note is commentary.

## 22. Chapter 46 (The White Parasol), checked

**What the chapter is.** Two cadets shopping. No machines, no politics — the quietest chapter of the volume, and the one
that finally establishes what religion looks like in this setting and what Rain's childhood was.

**Added.**

- **The imperial family is Christian** (`11-` §4). Arc states it as common knowledge, which makes the Redeemer the court's
  faith and explains the academic calendar's December term-end.
- **Two surviving Terran religions** (`species/human.md` §7). Of thousands, two adapted to the stars. The Redeemer is one;
  Arc says Taara Buddhism is the other, and although the chapter never spells out the pairing, it is recorded as his
  account rather than as narration.
- **Taara Buddhism in practice** (`11-` §3). Bodhisattvas from any world (an Alu'kan, **Mea the singer**, counts), the
  protector **Sitātapatrā** ("White Parasol"), statues sold for cockpit mounts, artificial sandalwood because the real
  thing will not grow off Terra, and the shop itself, **The Ashvattha Tree**. This is the setting's most usable religious
  detail because it is a *purchase*: a faith you can carry into a cockpit.
- **Alu'kan mating custom** (`species/alukan.md`). Pika's mother will choose his mate; while young men wait, they
  experiment with each other, which the author's note confirms as a cultural norm rather than a quirk.
- **Rain's origin** (`22-cast.md`). She has never visited a ringworld, never lived among her own people, and was carried
  out of the place she was born by **7th Battalion marines off the *Nerva***. That connects the 7th Battalion, which the
  docs already had from chs. 10 and 21, to the person it rescued.
- **Places and fauna** (`12-` §6, `13-`): San Teodoro Bay, Valley Beach Park with its changing rooms, lockers and three
  lifeguards, the cadet-family shops, and the purple shore crustacean sold fried at the beach stand.

**Judgement calls.**

1. The two adapted faiths: recorded as "the Redeemer and, by Arc's account, Taara Buddhism". The text says only two adapted
   and has Arc name Taara Buddhism as what he would be if he were anything; it does not say outright that the two are
   those two.
2. Alu'kan bisexuality: Pika's line is canon dialogue; the norm is the author's note. Both are cited to ch. 46, with the
   note flagged as commentary so a later reader knows which is which.

**Open.**

1. Who or what **Mea the singer** is — living, historical, or myth.
2. What Rain's birthplace was and why marines had to take her out of it. The cast row says what the chapter says and no
   more.
3. Whether Sitātapatrā actually ends up mounted in Cassie's cockpit, and whether a religious object in a war machine is
   ordinary in the Imperium or notable.

**Not added.** The mole-rat souvenir, the chowder, the swim, the clerks' stares. The author's note is commentary on
religion and on Alu'kan custom.
