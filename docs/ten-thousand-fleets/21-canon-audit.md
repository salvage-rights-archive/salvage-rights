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
| "Pinnacle must move" | — | A protest sign in New Toledo (ch. 32); ch. 135 shows what Pinnacle is | **Partly answered**: Pinnacle is the **station above Vidako**, three rings of cargo, concourse and habitation, reached by the planet's space elevator, and compared with Auctoritas as "a child's toy" to it. What the sign wants moved — the station, the elevator, or a firm — is still not stated |

## 4. What we are missing

- **Which Void Skimmer is which.** Chapter 18 names the Torean director of imperial intelligence as **Wik** Void

- **A fourth Void Skimmer, with a rank.** Ch. 138 has an admiral briefed that "Rear Admiral Void Skimmer lost his flagship and most of his carrier group at Bian", which makes the admiral distinct from Wik (intelligence) and the professor (Zee, ch. 30). Whether the admiral is Meecha is not said, and no line yet puts two of them in the same room.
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

## 23. Chapter 47 (Twilight), checked

**What the chapter is.** The other half of ch. 46's Saturday — the girls' evening while Arc and Pika shop — and the
quietest chapter in the book: six people on a roof mending what the last twenty chapters broke. No machines, no
politics. It still yields the three things a setting needs most: **the city's plan**, **the academy's roof**, and the
**rules of LeShaii telepathy**. That last one is the largest addition, because it turns a species trait into training
with a syllabus, and gives the Imperium a reason to want it.

**Added.**

- **The city's plan** (`11-` §3). San Teodoro is laid over three high points, two west of the river and one east, joined
  by two bridges that cross both the river and The Pylons. From the academy's roof the districts sort themselves:
  **Government Hill** across the river, **Downtown** just north of it between the rise and the coast (its lit signs
  naming Meridian Power, Great Bay Shipping, Broadleaf Arms and the First Bank), **Uptown** on the third hill, and
  **Coastside** below it on the water, with the spaceport island and the **Pinnacle Space Elevator** across a short
  stretch of bay. Until now the docs had the districts as a list without a shape; a chase, a surveillance scene or a
  map can use a shape.
- **Tycho Hall's roof** (`12-` §6). Three storeys, a short stair, a door with a red/green lock, ducts and air-conditioning
  units, and a clear west side. The useful part is the *permission*: Rain has standing access because she asked the
  Residential Advisor for somewhere to be alone and Karisa cleared it with Doctor Seung. That is a better answer than a
  cracked lock — the academy has a procedure for a cadet in distress, and the medical officer is in it.
- **The course** (`12-` §6). Three and a half years remain in the first November, and the class is the class of 2851.
- **Christmas at home** (`11-` §4). Cassie's presents go to **Terra** by cargo ship; she is managing her mother's temper
  by volume, and shielding **Admiral Nakagami** from the fallout.
- **The holiday itself** (`species/human.md` §7). Lyra's "fusion of traditions" line and the radioactive flying cervid in
  her media archive, with Cassie's verdict that religion in the Imperium is a mess nobody should examine too hard.
- **Sleep** (`species/leshii.md` §3). The best telepathy rule the story has given us. A sleeping mind broadcasts what a
  waking one suppresses, "even less" control applies asleep, and the sensation is a tablet at full volume — or, with
  three roommates, "a confused mess". This is what makes the `psycher` trait a liability rather than a bonus, and it
  gives a referee a reason to make a LeShaii NPC leave a crowded room.
- **The lessons** (`species/leshii.md` §3). C'rise offered over a month ago and was refused; the room reverses it, and
  the argument that does it is Jessica's — the Imperium will need telepathic shielding for anyone handling classified
  material. Training starts awake, with **emptying the mind**, and the dreams come after.
- **Cast** (`22-cast.md`): C'rise's full name and her promotion from the room's problem to its teacher; Vee's confession
  and the promise to stop cutting classes; Rain's intervention and her reason for it; Ramírez's inclusion as "part of the
  team"; Karisa's arrangement.

**A duplicate found and fixed.** `22-cast.md` had **Doctor Nara Seung** twice: correctly in §1, the academy faculty and
staff, and again in §2 among the cadets and classmates — a second row for the same woman, carrying the ch. 45 material
about her office, the centrifuge gate and her terms for the duel on Chel. The two have been merged into the §1 row and
the stray deleted. Worth flagging because the file is a reading aid that a person consults rather than reads, so a
duplicate row is invisible until someone counts.

**Judgement calls.**

1. **The course length.** Rain's "three and a half more years here", said in November of the first year by a cadet of the
   class of 2851, implies a four-year course. The chapter does not state a length, so `12-` §6 gives the figure and the
   arithmetic behind it rather than the bare claim.
2. **Who the six are.** Rain calls Ramírez "part of the team now" and excludes the upperclassmen by name. That reads as
   the first-year squad forming, but she is talking about a social group and not a unit, so the cast row keeps her words
   and does not call them a squad.
3. **Nakagami.** The chapter assumes he is exposed to the Empress's displeasure and never says why. It would be easy to
   write him in as the academy's commandant or as the officer who kept the children at Vidako; both would be invention.
   Recorded as an open question instead.

**Open.**

1. Which of the city's three high points Academy Hill is. The chapter lists the three and puts the campus above the city
   without joining the two.
2. Whether the academy course is officially four years, and whether the three and a half years are counted from
   commissioning or from the end of the first term.
3. What Nakagami's connection to the imperial children's Christmas is.
4. Whether the roof arrangement is a standing medical accommodation that other cadets can request, and what happens to it
   when Rain leaves Tycho Hall.
5. Whether the Imperium does institute shielding training, and whether it becomes a qualification the way g-tolerance is.

**Not added.** The wrapping paper and the communal scissors, the pork loin, the jokes about whose dreams are loudest,
and the two sunsets are colour. The author's note is commentary: twenty chapters ahead on Patreon, and a LitRPG
convention in Denver.

## 24. Chapter 48 (End of Semester), checked

**What the chapter is.** The term closing: a training montage with real numbers in it, an intelligence problem solved off
the academy's own flight recorders, a simulation that goes badly in a useful way, and Cal Madine alone in a dark room. It
is the most mechanically load-bearing chapter since ch. 45, and the first to give the duel a *quantified* opponent.

**Added.**

- **Low-gravity ground fighting** (`04-terrain-and-maps.md` §2). Chel at just under a sixth of a g turns a run into a
  ten-metre hop, a fall into a slow descent everyone can shoot at, and it lengthens missile range while leaving
  direct-fire range alone — which is why the match opens at thirty-six kilometres. The tile set does not change; a
  gravity figure on the scenario does.
- **The anti-missile shoulder fit** (`07-equipment.md`). Two Broadleaf Arms turrets, half a tonne and six hundred rounds
  each, on the light-laser hardpoints via a ball-and-socket mount for near-360° coverage. A useful reminder that the
  sheet already priced this exactly — `02-unit-construction.md` has 0.5 t and 600 rounds — so the chapter confirms the
  numbers rather than moving them.
- **Chaff, flares, thrusters, internal gyros** (`07-`). The Kestrel package a Tyro lacks, and the reason Arc's machine
  cannot recover once it is airborne. Folded to a decoy modifier; the story gives no range, duration or price.
- **The centrifuge** (`07-`, `12-` §6). Seven-metre arm on the athletic building's second floor, corpsman-fitted, and
  **thirty million credits** of machinery the academy will not replace with grav-plates because grav-tech is still new
  and a refit would cost millions more. That is a setting fact as much as an equipment one: the Imperium has grav
  fields and still runs centrifuge training on a spinning arm.
- **Cockpit recordings** (`07-`). Everything an academy machine does is recorded, hundreds of hours over two years, and
  the Imperial Guard has backdoor access to the academy's systems. For a game this is the intelligence layer — a
  referee now has a canonical way for a player to study an opponent, with a cost (someone has to have the access).
- **AIs in the planning room** (`19-` §4). They hook into the holo-projector's speakers, cross-check each other and hand
  the table a figure. Not tools being queried: participants.
- **Analysing an opponent** (`12-` §6). Jessica's filter is the reusable method, and the finding is a rules datum —
  **Radecki's missile hit rate is eight percent lower than his direct-fire rate** because he leans on his targeting
  computer and never nudges the machine himself.
- **The academic calendar** (`12-` §6). The term ends in December; the last week is essays and exams; classes resume
  **13 January**; DeVault wants twenty pages printed on paper.
- **Chel's surface** (`11-` §3): rock, canyons and embankments left by the mass-lift, black star-strewn sky, one sun.
- **Cast** (`22-cast.md`): Cal Madine and his father in the chapter's one quiet scene, Ọlatẹru flying the sim herself,
  Bhaskar's diagnosis, Ramírez's mounting sketch, and a new row for **Corpsman Miller**.

**A rank split in the source, recorded.** The chapter calls Cal's father **Vice Admiral**; its own dramatis personae
calls him a **Rear Admiral**; ch. 8 already had him as a vice admiral commanding the Second Fleet. The docs keep the
chapter and the fleet list, and the cast row says outright that the source disagrees with itself. This is the same
treatment as the *Honor*/*Honorius* and Nicé/Nicté splits — the variant is named, not smoothed away.

**Judgement calls.**

1. **"Railguns" plural.** Ọlatẹru says the Culverin's normal armament is "railguns"; our unit table has a single railgun
   rifle. Recorded as loose speech rather than changed, because the table's figure comes from the workbook and neither
   reading can be falsified from the text.
2. **Eight percent.** Iceni's figure is a straight comparison "accounting for all other factors", which is more precision
   than a tabletop needs. It is recorded as canon and left unstatted; turning it into a −1 on missile attacks is our
   call and is not written into the rules.
3. **The Anti-missile turret row.** `07-` already had one, describing a Tagma's field conversion. The ch. 48 fit is a
   different mount on a different machine, so it gets its own row rather than being folded into that one.

**Open.**

1. Whether the two shoulder turrets are ever actually fitted to unit seventeen, and what they cost in armour or heat.
2. Whether the academy's grav-plate grant ever lands — which decides whether the centrifuge room is still spinning in a
   later year.
3. How to model Radecki's manual-aim weakness at the table: a Gunnery penalty on missiles, a trait, or a scenario note.
4. Whether chaff and flares exist outside the Kestrel family at all.
5. What "this deployment" is in Madine's call — the Second Fleet's move, or a separate operation the news has not
   reported yet.

**Not added.** Miller's tour of the price tag, the raspberry at DeVault, the suitcase with the busted wheels, and Arc's
private worry that three weeks with nothing to do will bore her are colour. The author's note is commentary: the posting
schedule, and Farragut Madine's rank among the series' bad fathers.

## 25. Chapter 49 (Scandal), checked

December 20, 2847 — the same day as ch. 48, and the second half of it. The academy empties, the car drives into San
Teodoro, the princess walks a press gauntlet to the Montalbans' plane, and the flight to New Toledo is where the duel
stops being a campus matter. Almost everything the chapter establishes is political rather than mechanical; nothing in
it changes a stat.

**What it establishes.**

- **Press and scandal** (`11-` §4, new row). Cassie's account of the mechanism, and the most reusable political
  machinery in the book: the planetary net is the only imperium most people have, the first version told sets the tone,
  a romantic rivalry is the cheapest frame available ("fling enough shit at the wall"), and the product is a lever on a
  senator's votes rather than a verdict on anyone's honour. For a table this is the reputation layer the setting
  actually has — it arrives with the medium, the audience and the price named, rather than as an abstract score.
- **The senate's abolitionist bloc** (`11-` §1, Senate row). The scandal's second audience: politicians who want the
  throne gone and everything in the senate's hands, and who read any imperial embarrassment as proof that the family is
  "a drain on resources. Antiquated". The constitutional argument now has two named sides.
- **The spaceport cordon** (`11-` §3, San Teodoro). Five metres of separation, city police reinforcing spaceport
  security, drones overhead, and a portable staircase as the only route from car to aircraft.
- **The Guard's method** (`12-` §4). The cover arrangement from the principal's side: a cadet who matches her
  qualifications on campus, a bodyguard off it, and the sweep, the driving and the liaison as the visible part.
- **Ground cars and private aircraft** (`07-` §3, new subsection). An armoured grav-car whose computers do the driving
  and whose manual override is the remaining hole, and a ducal plane boarded from a staircase in the open.
- **The Sandhursts' means** (`11-` §4, cast). The fare home is beyond the family, which is why the break is spent with
  the Montalbans; and the press has reached Zurah before the news has.
- **Cast** (`22-cast.md`): a new row for **Senator Tarquin Radecki**, who had existed only inside his son's, plus ch. 49
  detail for Catalina, Camden, Audrey, Nicté, Jessica, Fletcher and the Rain–Pika thread.

**Matched already, and left alone.** December 20 (ch. 48); Chel as "the artificial moon" in the press (chs. 41, 43);
duels as public, legal business (ch. 41); Jessica's cover and the "Cadet Morrow" exposure (chs. 21, 35); her mandate
(ch. 44); the Montalbans as hosts (ch. 34); Catalina's patronage of Rain (ch. 7); the Saker as transport (ch. 32);
Nicé/Nicté (chs. 33, 140).

**Judgement calls.**

1. **A subsection, not new rows.** `07-` §3 is titled ships and hulls and a grav-car is neither, so the two vehicles
   went into a `Ground cars and private aircraft` subsection under it. A table running an escort needs the car, and
   the file that already holds the Saker is where it will look for one.
2. **The manual override.** The chapter's logic is that the car is armoured and computer-driven and that the human
   override is the hole left in it, which is why the driver must be cleared rather than hired. Recorded as a
   vulnerability note, not as an armour value: the text gives none.
3. **"Something like a mother-figure".** Cassie's hedge is kept as she said it. Nothing in this chapter says what
   Catalina wants from Rain.
4. **A name the docs had wrong.** `10-commentary.md` listed "Tarquin Radecki" as the senator's *son*. The capture
   settles it the other way: the cast list attached to the duel broadcast reads "Tarquin Radecki - Senior Senator of
   Proxima Centauri and father of Fletcher Radecki", and the impeachment proceedings are against the senator. The
   commentary row now reads Fletcher, which is what every other document already had.
5. **The kiss.** Recorded as the counter-move Cassie chooses, in the log and the press row, and not adjudicated as a
   relationship beat.

**Open.**

1. Whether the interview costs the Radeckis anything, or is as free as Cassie says it is.
2. Whether Rain takes up the Stellar Abyss invitation; this chapter does not say.
3. What Catalina's interest in Rain actually is.
4. When the news reaches Zurah — Arc's "must have got as far as Zurah by now" is a guess about his own parents.
5. Whether Jessica's misgiving about the kiss is vindicated later in the sweep.

**Not added.** The chauffeur and the suitcases, the bucket-of-ice-water look, the cat marking its territory, the
plane's cushions and the reporter's holo-drama line are colour. The author's note is commentary: the Patreon lead, the
convention schedule, and Jessica wanting a team for Cassie's second year.

## 26. Chapter 50 (Maneuvers), checked

December 20, 2847, New Toledo — the second half of the day ch. 49 began. The duke's plane, a police-blocked convoy, the Palacio de las Orquídeas, and a Cassie chapter: a bug hunt, her parents' briefing, and a twelve-year-old reciting the constitution. This is the most useful political chapter in the sweep so far, and it changes no stat.

**What it establishes.**

- **Rights and Obligations** (`11-` §4, new row). For the first time the constitution is enumerated: the emperor has **ten Rights and three Obligations**, a duke **six and two**, and a Princess Imperial **four beyond Election and Espousal** — Recommendation, Service, Support, Impeachment. Because Cassie completes and corrects the child's recital, this reads as canon rather than as a child's summary. The chapter also names what is not on the list — there is no right to call off a duel — and gives the system's real currency a name: **soft power**. For a table this is a constitutional frame for imperial play, and the first statement of a princess's domestic powers.
- **The vetting of a partner** (`11-` §4, new row). Imperial intelligence runs a background check on anyone entering a relationship with a royal, "much more… extensive" than the academy's own preliminary investigation, and the file goes to the emperor and empress. Reusable as written: the Guard already holds the dossier.
- **The empress** (`11-` §4, cast). Cordelia Anne Sabran-Solaris is **Yves Arsène Sabran's** daughter, Duke of Teegarden's Star; extensively gene-modified so she looks hardly older than her daughter; and — the useful line — not bound by the laws limiting an emperor's lifespan, since she can never reign in her own right. That is the first statement in the sweep that an imperial lifespan is legally capped.
- **Espousal's scope and second name** (`11-` §4). "The Obligation of Espousal only covers marriages. Not boyfriends." The name appears as a Right in ch. 34 and as an Obligation here; the split is recorded, not smoothed.
- **The four-group push** (`12-` §2, §5). Ha'veth, Madine following, *Carinus* to Bian, *Vitellius* to Tau Ceti, contact at Shaii'veth, and the *Numerian* to the Singularity border. Lyra's **twenty-seven thousand** is the first order-of-magnitude figure for a fleet commitment in the source.
- **Practising in a Tagma** (`12-` §6). Two F-2s, lent to Arc for a month.
- **The tonnage limit in prose** (`07-` §2). Ajewọle's "practical limit to how many guns you can bolt onto something" says in words what the weight table says in tonnes, which is exactly the corroboration the anti-missile row needed.
- **Two AI rows** (`19-` §4): Lyra's fleet arithmetic, and the private lace channel between Cassie and Jessica.
- **A personal invitation** (`11-` §3). Formal event versus private visit, and the security difference between them — parade and streets closed for one, a convoy on a police-blocked route for the other.
- **Cast** (`22-cast.md`): Itzia, Esteban, Marcus, Santiago, Cordelia and Jessica, plus new rows for **Cree Void Skimmer** and **Masarik**.

**Matched already, and left alone.** New Toledo and the palace (chs. 32–34, 49); the duke's Tagmas (chs. 32, 33); the *Numerian* and Orion (ch. 21); Wai's Fifth Fleet and the Second Fleet (ch. 42); Espousal (chs. 28, 34, 38); Altair at fifty-four (ch. 34); telomere work (ch. 64); F-2 Tagma as last-generation ducal chassis (ch. 32).

**Judgement calls.**

1. **A child's recital as canon.** The enumeration comes from Itzia, who is twelve and admits gaps. It is recorded as canon because Cassie supplies the parts she leaves out and the two of them agree on the counts; the row says who is speaking.
2. **Carinus and Vitellius.** Both are named as the hulls two rear admirals are bringing, and neither is called a carrier. The ship rows say "the hull" and leave the type open rather than promoting them to carriers to tidy the briefing.
3. **Madine's rank.** Third data point, second contradiction: ch. 48 prose says Vice, its cast list and ch. 50's briefing say Rear. The docs keep Vice from ch. 8 and the order of battle, and now record the split in three places instead of resolving it.
4. **The schematic.** Cassie opens a schematic and the chapter ends. Nothing is written about it, because nothing is known.
5. **The bug.** Jessica's theory is a bribed cleaner, not the duke, and the count is one device. Both are kept as her guess.

**Open.**

1. What the schematic is — almost certainly the duel refit, but the text does not say.
2. Whether the bug matters later, and whose it was.
3. Whether the four groups are the deployment Madine was warned not to be distracted by, or a larger mobilisation.
4. What an emperor's statutory lifespan limit actually is; ch. 50 establishes that one exists and gives no number.
5. Whether the F-2 loan matters mechanically — a Tagma is not a Janissary, so what Arc learns in one may not transfer.

**Not added.** The cigar smoke, Itzia's nose wrinkle and her knowledge of the palace paintings, and the author's note are colour and commentary.

## 27. Chapter 51 (Dancing on Fire), checked

December 23, 2847. A training chapter, and the first in the sweep that is mostly about how a machine feels in the hands.

**What it establishes.**

- **Tagma C riot loadout** (`07-` §2). Baton rounds, CS gas, no war club, one blade, PADS: the first police 'Mech the story shows, and a complete variant rather than a refit.
- **PADS** (`07-` §2). Seven laser-guided rockets in a shoulder launcher, anti-drone. A weapon class the catalogue did not have.
- **Thruster doctrine** (`07-` §2). Four named uses — charge, jump to higher ground, controlled fall, evasion — AI-fired at first, with measured performance: 50, 60 and 70 km/h out of a 27.9 km/h sprint. That is the most precise movement data in the sweep, and it corroborates the thrust-point abstraction rather than replacing it.
- **Old-chassis wear** (`12-`, last-generation section). No factory parts for ten or twelve years, a hesitating right leg, a sprint that falls short. The `legacy-chassis` module now has a cost as well as a feature list.
- **Basiliscus and Licinius** (`12-` §5) and the **Church of the Progenitors** (`11-` §1): a ship, a wreck, and a religious body that funds xeno-archeology, all new to the material.
- **The guard's base** (`11-` §3): east side of New Toledo, hangar, walled firing range.
- **G-force modifications** (`species/human.md` §3): lung efficiency and cancer prevention, plus the fact that a land-combat specialist skips the whole programme.
- **AI in old hardware** (`19-` §4): legacy protocols and unprompted readouts.
- **Cast** (`22-cast.md`): Estrada and Lysholm get rows of their own; Esteban, Marcus and Santiago each gain the chapter's deal-making.

**Matched already.** The F-2 Tagma as last-generation chassis (ch. 32, `12-`); the two lieutenants already named as the squad's pilots (chs. 32, 34); thrusters as fitted equipment (`07-`); the high-g cardiovascular overhaul and its lock-in (ch. 29); the palace and the guard (chs. 32–35, 50).

**Judgement calls.**

1. **Mass.** The narration says "sixty-odd tons"; the workbook sheet says 55 t, and "twenty tons heavier than a Tyro" implies about 40 t for a Tyro. The workbook keeps the crunch, per the standing rule, and both the `07-` row and the log record that the prose disagrees.
2. **PADS gets a row, not a stat.** It is described by name, count and guidance type with no range, mass or damage. Statting it would be invention; recording it means a later chapter can fill the numbers in.
3. **The riot loadout stays one row.** It is one machine's shape, not four separate items, and splitting it would lose that.
4. **The Church of the Progenitors is a body, not a power.** It sits in §1 with an explicit note that the sweep knows nothing of its doctrine, size or standing, rather than being promoted beside the Imperium and the Singularity.
5. **HD 189733 b is real astronomy.** It is the setting borrowing a catalogue star, and it is recorded as the story's use of it. Neither `17-atlas.md` nor the app's star data carries HD 189733, so nothing is added there; whether it should be is left open rather than invented.

**Open.**

1. What happened at HD 189733 b — the derelict, the Church's interest and the classification are all deliberately withheld.
2. Whether Lysholm is used again, and what comp time is worth in a ducal guard.
3. Whether Tagma hours transfer to a Janissary or a Kestrel at all.
4. Whether HD 189733 belongs in the atlas and the star data.
5. Whether the PADS launcher is standard on the C variant or a fit for the range.

**Not added.** Iceni's disgust at tobacco smoke, the smell of an old cockpit, and the author's note are colour and commentary.

## 28. Chapter 52 (Gifts), checked

December 23, 2847, New Toledo — the report card, the duke's grievance, Christmas Eve at the palace, and two presents. A quiet chapter that happens to carry three hard numbers and one arithmetic error in our own docs.

**What it establishes.**

- **The semester report card** (`08-`). Five courses and **250** merits possible in the term; Arc takes **210**, course by course, for a **cumulative 657**, and Cassie takes an A- in Xenobiology against As elsewhere. The first time the sweep can check the merit economy against a full term rather than a running total.
- **The merit arithmetic, corrected** (`08-`). The doc said a perfect year was 2,000 merits. Five courses at up to fifty, two semesters, is 500, and the chapter's own 250 a semester settles it; the figure is fixed, which also restores the doc's adjacent claim that two perfect years buy one thousand-merit treatment.
- **The garrison and the emergency power** (`12-` §4, `11-` §4). Vidako's duke normally keeps one squad of four; the emperor stations twelve times that number at no cost — a company, with techs, pilots, munitions, transports and the *Honorius* in orbit. In a Singularity attack, a pirate raid or the Swarm, he invokes **in loco imperatoris** and takes the entire academy under his command. The first time the sweep has the power's triggers and the size of the standing force.
- **Vidako's economy** (`11-` §2, `13-`). Very little cleared land; meat from an off-world tourist hunting industry that keeps what it kills and sells the spare at a premium; no room for lamb; a native leatherback steak better than vat-grown beef. The space elevator is "the single most significant economic driver on the planet", built free of charge, and its distance from New Toledo is the duchy's standing grievance.
- **Christmas at New Toledo** (`11-` §2, §3, §4). **La Nochebuena**, fish and shellfish for Christmas Eve, a midnight service at a cathedral in the centre of the city, and the family's public appearance on the **south balcony** — half an hour of a crowd with hand-drawn signs and children on shoulders, under Jessica's half-dozen drones working with the duke's guard and the city police.
- **The exhibition** (`11-` §4). Cassie's counter-offer: a travelling exhibition from Terran museums — El Greco, Picasso, Dalí and **Benéitez's portrait of the first emperor** — given as a friend's gift rather than traded for a vote.
- **Nakagami's memoir** (`22-cast.md`). The admiral as **"Uncle Jack"**, close enough to the imperial children to inscribe a book to a cadet he has never met, with notes in the margins.
- **Iceni's claim to be someone** (`19-` §5). The AI breaks the news of the grades unprompted and answers "I have to tell someone" with "Am I not someone?"
- **Cassie's modification** (`species/human.md`). Enhanced NMDA receptors, offered by her as the explanation for a near-perfect term.

**Matched already, and left alone.** The palace, the duchess's Christmas invitation and the guard (chs. 32–35, 49–51); Nakagami (chs. 7, 36, 47); Taara Buddhism, Sitātapatrā and the shop in The Valley (ch. 46); the leatherback (chs. 7, 104); the merits economy (chs. 9, 22, 29, 36); the *Honorius* (chs. 37, 43, 44); *in loco imperatoris* (ch. 13); Zurah V's mulberry-and-rice agriculture (chs. 1, 11).

**Judgement calls.**

1. **A doc error, not a canon variant.** 2,000 merits a year was our own arithmetic; the chapter contradicts it, so it is corrected in place rather than recorded as a split. Every other disagreement in this sweep is a source disagreement and is left standing.
2. **"Halfway".** 657 of 1,000 is not half, so the word is kept as the narrator's and the price stays at the thousand the doc already had. Inventing a 1,314-merit price to make the sentence true would be the wrong trade.
3. **The company.** "An entire company of front line mechs" and "twelve times that number" of a squad of four appear in one speech. Forty-eight is the only reading that satisfies both, and the ch. 103 chart makes it three platoons; a company's establishment is never stated, so the doc gives the figures and says they are arithmetic.
4. **Fifteen years.** Ch. 33's ten years against ch. 52's "nearly fifteen" is a source split like any other; both cast rows carry both readings.
5. **The *Honorius*.** Ch. 52 puts her in orbit over Vidako in December; chs. 43–44 have her taking a run around the system in the second semester with the zero-g pilots aboard. Both can be true of a hull that is stationed in the system, so nothing is resolved and the ship row notes the Christmas mention.
6. **"Benéitez".** A surname as printed, no first name, known here only for a portrait of the first emperor. Recorded as the chapter gives it rather than guessed at.
7. **The exhibition is not a new power.** It sits in the house rows as an example of soft power spent, not as its own polity-table entry.

**Open.**

1. Whether Arc ever buys the retrovirus, and which modification he chooses.
2. Whether the exhibition happens, what travels, and who pays for it.
3. Whether the *Honorius* in orbit is a standing station or a visit.
4. What became of the duke's request for a second elevator.
5. Whether the crowd's enthusiasm for Cassie is an asset or, as her mother's ch. 50 warning implies, a cost.
6. Whether Arc's unmodified status changes on the page before the duel.

**Not added.** The four centimetres of regrown hair and the need for a trim, the chef's rub, Cassie's face in his shoulder, the security of the corridor, and the author's note are colour and commentary. The fade to black is the author's own editorial line.

## 29. Chapter 53 (The New Year), checked

December 25, 2847 into 2848, New Toledo and then the road back to San Teodoro. A domestic chapter that turns out to carry the fleet's only total, the war's first confirmed loss, and the first working use of a constitutional right the sweep had only listed.

**What it establishes.**

- **The academy against the fleet** (`12-` §1, `11-` §2). Townshend: "almost a hundred and fifty mechs at any given time… one fifth the mech forces spread throughout the entire fleet". Two numbers that multiply to roughly **750 fleet 'Mechs** — the first order-of-magnitude figure for the Imperial Fleet's 'Mech strength anywhere in the sweep, and an inference from his arithmetic rather than a stated establishment.
- **The first losses of the Na'xir war** (`12-` §5, `06-`). The *Vitellius* engaged "on the outskirts of the Tau Ceti system, in the star's extensive debris disk" and substantially damaged; the **Livian-class destroyer** *Orestilla* lost with a complement of **362**, potentially the worst single loss of imperial life in a combat engagement since the Singularity War. The war now has hulls, a class name and a casualty baseline.
- **The Right of Recommendation in use** (`11-` §4). Santiago Montalban asks Cassie for hers after his father refuses; she defers the decision to the family and promises to spend the right so the duke need not break commitments already made. Ch. 50 enumerated the right; ch. 53 shows what it is for.
- **The imperial family's public duty** (`11-` §4). Cassie's own statement — "to calm the public, to comfort people when they are frightened" — plus a full press exchange: the war, Wai's actual command (a carrier battle group), the senate-fissure line, and Arc answering the "irresponsible" question himself.
- **Townshend on the page** (`22-cast.md`). Superintendent of the academy, not its commandant; budgets, regulations, supplies and politics; sixty-five years of preparation since Wolf 1069; "stay calm, and go about your business".
- **Biosynth Corporation and the engineered lynx** (`09-`, `13-`). A megacorp selling revivified animals as luxury companions, with heightened bonding and redirected aggression; Carámbano at sixteen kilograms.
- **Cadet selection** (`12-` §6). A duke recommends cadets and selects them three years ahead; Esteban's sponsorship of Estrada is the same machinery.
- **AIs alone together** (`19-`). Lyra has "only had Iceni to talk to all night", and Cassie declines to ask what they discussed.

**Matched already, and left alone.** The Montalbans and the palace (chs. 32–35, 49–52); Jessica's mandate (chs. 28, 44, 49–50); Wai's carrier group and the rumours about it (chs. 42, 50); Wolf 1069 as the Singularity's benchmark (chs. 23, 36); the cathedral and the south balcony (ch. 52); the Na'xir war's opening (chs. 42, 54).

**Judgement calls.**

1. **750 is arithmetic, not canon.** Townshend says "one fifth"; he does not say 750. The doc gives his two figures and marks the total as inferred, because a fleet order of battle built on an unmarked inference is exactly how a game doc starts inventing canon.
2. **The *Orestilla* is the first confirmed loss.** The sweep has plenty of ships destroyed in the *past* (the *Adversity*, the *Leyding*) and one admiral who "lost his flagship" at Bian, but this is the first hull the war itself is reported to have taken, and it is recorded as such rather than folded into the Bian losses.
3. **Livian-class.** A destroyer class named once, with a crew of 362. Nothing else in the sweep uses the name, so the row says what the chapter says and stops.
4. **Carámbano is not a unit.** The lynx is a status item and a narrative guard animal; `13-` records the canon detail and offers a provisional stat line only if a table needs one, clearly labelled.
5. **Biosynth's allegiance is unknown.** The chapter says "one of the mega-corps" and never places it in the Singularity or the Imperium, so `09-` records the uncertainty rather than filing it with Autenrieth-Fujita.
6. **Four months.** Cassie's own count from the day they met, and the first date the relationship is given; it sits in the cast row rather than as a setting fact.
7. **The recommendation is not a plot resolution.** Cassie neither grants nor refuses it, so nothing is recorded as decided; the doc says what she promised and the conditions she set.

**Open.**

1. Whether Santiago gets to the academy, and through whose recommendation.
2. How badly the *Vitellius* was damaged, and whether Masarik survives the book.
3. Whether the *Orestilla* was lost with all hands, which the reporter only hypothesises.
4. Whether the press's turn to the war displaces the ch. 49 duel scandal or merely pauses it.
5. Whether the Montalbans' stiffness over Santiago outlasts the visit.
6. Whether Biosynth is a Singularity house, and whether the imperial family keeps engineered animals too.

**Not added.** The breakfast menu, the coffee, Cassie's pine-green dress, the lynx's mewing, the shower joke, the palace servants' discretion and the author's note are colour and commentary.

## 30. Chapter 54 (Applied Tactics and Simulations), checked

January 12, 2848, room 207 and then the first class of the second semester. A quiet academy chapter that nonetheless defines the course the whole story's tactics come from, names the three AIs that train the officer corps, and puts a date on the fourth-year draft.

**What it establishes.**

- **Applied Tactics and Simulations** (`12-` §6, `20-` §1). The practicum behind every simulation scene in chs. 55–56, 62, 73 and 80: war studies majors only, admitted on DeVault's recommendation, repeatable for credit, held in a half-sphere "nearly a third" of the war studies building with a balcony a third of the way up the dome. The chapter also supplies the course's doctrine — no rules abstraction, no terrain modifiers to memorise, no morale system to game, only the fleet's engagement records and classified blueprints, adjudicated by Skuld.
- **Tacticalis is a game, and DeVault says so in as many words** (`20-` §5). "This, however, is not Tacticalis. That is a game. A very useful game, as both a propaganda piece and a manner of identifying talented minds, but a game nevertheless." This is the single most useful line in the sweep for the tabletop project: canon puts our product on the recruitment-and-propaganda side of the institution, not the training side, and `20-` now says so rather than leaving the two conflated.
- **Skuld and the three training AIs** (`19-` §6). Third and youngest of the Fleet-built training AIs; siblings at **Luna** (ship-captains) and **Morena** (marine colonels); at the academy "since the founding of the academy, at the end of the Singularity War"; a black box; and the only AI seen addressing other AIs as a group — "my brothers and sisters, who I know are listening", which Iceni reads as every AI on campus.
- **Kievit Red Crest** (`22-cast.md`, `species/torean.md`). The Tacticalis winner the year before Arc: nearly all-white plumage with a red streak through the crest, and, from public records, "the previous two winners washed out during Hard Burn". Talent-spotting is real in this setting and survival is not guaranteed by it, which is the counterweight to DeVault's own pitch.
- **Nakagami at a distance** (`11-` §5, `22-cast.md`). Chief of fleet operations and, by Cal's reckoning, "the highest ranking officer in the entire fleet"; his memoirs reach Arc signed, annotated and inscribed "Uncle Jack" — all of which ch. 52 already established; what ch. 54 adds is the post itself, chief of fleet operations, and Cal's measure of what it costs a man like his father to get near it.
- **Stellar Abyss, and the Alu'kan ring as engineering** (`11-` §2). The ring and the contours of its ocean floor were made, biome by biome, with some stretches deliberately left alone; the **Golden Banks** are a reef the Alu'ka designed. Pika dives it with "my mother and the rest of the pod" and invites the whole group next winter, which is the homeliest Alu'kan scene in the sweep.
- **The fourth-year draft** (`12-` §5). "They will both be shipping out on the ISS *Honorius* before the week is out, as will all of our fourth year cadets" — the academy's first class leaving for the war in the first week of the semester.


**Matched already, and left alone.** Skuld as one of exactly three Fleet-built training AIs (`19-` §6); Kievit as a Torean tournament winner (`22-cast.md`); Prussia, Tacticalis and the emperor's sponsorship of it (`20-` §5); the *Honorius* and the first class's spring deployment (`12-` §5); the Na'xir ground breeds (`06-` §1); room 207 in Tycho Hall (`12-` §6, log ch. 1); the recommendation machinery (`12-` §6, ch. 53); and Madine's rank split (`12-` §2, `22-cast.md`).

**Judgement calls.**

1. **"Almost eleven-hundred years" is DeVault's arithmetic, not ours.** It puts the invention of wargames in the 1740s, well before Kriegsspiel (1824). The doc quotes the lecture and does not correct it; a professor's aside is canon of character, not a date to be fixed.
2. **Kitree and Kievit are now a recorded split, not a person.** `species/torean.md` previously listed "Kitree / Kievit Red Crest" as one cadet. Both are Torean, both called Red Crest, both hostile to outsiders — and the chapter gives no surname, no history and no meeting that ties them together. The species table now says the given name is spelled two ways and that the identity is unsettled, and `22-cast.md` keeps a row under each spelling, which is how the sweep has handled *Honor*/*Honorius* and Nicé/Nicté.
3. **Madine's rank, fourth data point, and the first from his son.** Ch. 48's prose says Vice; its cast list and ch. 50's briefing say Rear; ch. 54 has Cal say Rear. The order of battle keeps Vice because that is the rank in the fleet document, but the entry now records that the split has moved into ordinary prose.
4. **The January draft and the May cruise are left as a tension.** Ch. 43 has upperclassmen on the zero-g track aboard for much of the second semester, with the commandant using their schedule to postpone a duel until May; ch. 54 has every fourth-year cadet gone in the first week. The provisional reading — one deployment in two movements, the *Honorius* sailing first and taking the training cruise later — is not supported by anything on the page, so it is marked as unconfirmed rather than written into `12-` §5 as fact.
5. **The Na'xir silhouettes are a training model, not a sighting.** `06-` §1 files them as what the simulation was built from, not as a field report: two forms, both eight-legged and compound-eyed, the smaller winged. The winged one corroborates the Flier first described in ch. 55 rather than adding a breed.
6. **Nothing is statted.** The holo-tank, Skuld, the course and the ring get no numbers beyond the quotes: a third of a building, a third of a dome, four rows of seats, three AIs, two tournament winners.

**Open.**

1. Whether Kitree (ch. 30) and Kievit (ch. 54) are the same cadet.
2. Whether the January *Honorius* draft and ch. 43's May training cruise are two movements of one deployment.
3. Which year Arc won Tacticalis, and whether the two washouts sit immediately before Kievit's win.
4. Whether Skuld's greeting reaches every AI on Vidako or only her two siblings; Iceni reads it as everyone, which is a guess, not a statement.
5. What became of the Kestrel pilot Ireti promised Arc, now that she has shipped out.
6. Whether the Golden Banks have a fixed place on the ring, and whether "Biome" stretches are named anywhere else.

**Not added.** The unmatched sock, Cal's pillow and the empty bunk, the muted newscast, the elevator ride, the joke about Vee swimming, Lyra's "ridiculous" diagnosis, and the author's note with its Patreon count, revision schedule and pinup poll are colour and commentary.

## 31. Chapter 55 (The Ambush at Ha'veth), checked

January 13, 2848, the Applied Tactics cubicles. The first chapter of the sweep that is almost entirely a battle — fought inside a simulation, which the chapter is careful to keep reminding the reader of — and the first extended look at a Na'xir-held world.

**What it establishes.**

- **Wai's ground-probe, as an order of battle** (`12-` §1). The sweep's only full ground force: a combined-arms company of one Outrider, two Janissaries, at least one Culverin, a forty-eight man marine platoon in four Pronghorn-carried squads, and four Sakers. Arc's own reading is that it is "a bit understrength" and "light on energy weapons", which is the chapter's thesis stated before the shooting starts.
- **The swarm's infantry profile** (`06-` §1). The flier is now on the page in detail: 1.5 m, ~50 kg, four legs, two clawed arms, two pincers, membranous wings, a tank backpack and breathing mask, and a rifle-analogue. "A closer equivalent to infantry than any kind of vehicle."
- **Flechettes, autocannon and lasers** (`06-` §1). The finding that matters for loadouts: fliers dodge autocannon rounds, cannot evade lasers, are killed by a flamethrower's area, and their chitin resists flechettes better than heavier autocannon. The lighter round is the worse one against this enemy.
- **Oxygen tanks as the weak point** (`06-` §1). Three burst under a flamethrower; the wearers went down with them. Every Na'xir outside its own atmosphere is carrying a bomb.
- **Terraforming as critical infrastructure** (`06-` §1). Oxygen rising east of the island, traced to something in or near the hive. Arc's judgement — that the swarm must defend it, and that it implies they cannot operate in imperial atmosphere without suits — is the first campaign-level target the war has produced.
- **Ha'veth under a red dwarf** (`04-` §4). Black flora, no blue or green, a sea that runs brown to orange. The clearest evidence yet that the setting's default light is not yellow and its palette is not Earth's.
- **The defile** (`04-` §2). A road cut with ten-metre rock faces and wooded tops, twenty-four metres wide: cover for infantry above, a killing zone below, and a ceiling that stops flyers scattering. The ground the nine-tile set cannot build.
- **The Saker and the Pronghorn** (`07-` §3). A rotary autocannon under the cockpit and eight short-range missiles a wing, with about five hours of endurance — which is why a four-ship squad rotates rather than deploys as a flight. The Pronghorn's roof autocannon makes it a gun platform as well as a carrier.
- **The practicum cubicles** (`12-` §6). Each cadet gets a room for the semester, keyed to lace, biometrics and AI, with Skuld and the staff holding override.
- **AIs studying humans** (`19-` §5). Iceni and Lyra worked through half a million items of human courtship media and concluded it is "wildly inaccurate" — the same social blindness already recorded, now with a method and a sample size.


**Matched already, and left alone.** The simulation's freeze, rewind, one-tenth-speed replay and unlimited resets (`20-` §3), which all appear here as used rather than described; Wai's ground-probe as the historical scenario (`20-` §3); the Saker and Pronghorn as lift and carriers (`01-`, `02-`); LeShaii shell architecture and the crystal plinth (`species/leshii.md`, already sourced to chs. 42 and 55); the Flier and Heavy rows (`06-` §1); and Iceni's habit of offering tactical advice with a caveat (`19-`).

**Judgement calls.**

1. **The Culverin count stays open.** The force summary names one Outrider and two Janissaries, then says "one of the Culverins" carried a plasma blade and puts "the Culverin" at the rear. `12-` §1 records at least one and states the ambiguity, because that table is the document a game reads force sizes from: quietly adding a second Culverin there is exactly how an inference becomes canon.
2. **The simulation is a model, and the chapter says so twice.** Skuld limits the player to "only the information our ground commanders actually had", and Arc remembers mid-scene that Wai already had his answers "weeks or months before". So `06-` files the tactical findings as what the simulation establishes, not as field intelligence — and the sim is itself built from data the reader has never seen verified.
3. **"Aeriel" is left as written.** It is the label Arc asks for, not a fleet designation; recording it exactly keeps a later reader from silently "fixing" a word that may be the character's error or the author's.
4. **Flechette versus autocannon is doctrine, not trivia.** It decides loadouts: the marine platoon's standard long arm is the worse weapon against Na'xir chitin, which is what makes "I knew I wanted more lasers" a lesson rather than a grumble.
5. **The defile is an argument, not a tenth tile.** `04-` §2 states nine terrain types and the box is planned and priced on nine. The chapter's road cut is written in as the case for a later tile, on the same rule that keeps the 750-'Mech total marked as inference.
6. **Nothing is statted.** Sizes, masses, armament and endurance are quoted as the chapter gives them; no stat lines are invented for the Saker, the Pronghorn or the flier.

**Open.**

1. How many Culverins the probe company actually carried.
2. Whether the scenario reproduces Wai's real engagement or Skuld's reconstruction of it, which Arc suspects.
3. What the swarm wants the raised oxygen for — its own atmosphere, or denial of the world to the LeShaii.
4. Whether "Aeriel" is a misspelling of "aerial" and, if so, whose.
5. How many Heavies a hive can field, given six arriving at short notice.
6. What Wai's actual probe cost, since the simulation can be reset and the real one could not.

**Not added.** The romance-holo-drama exchange, the whistle at the map, the author's "most advanced RTS game ever" framing, and the Patreon and publication news are colour and commentary.

## 32. Chapter 56 (Paths to Victory), checked

January 13, 2848, the same Applied Tactics session as ch. 55, run to its close and its debrief. Where ch. 55 showed the swarm, this one measures it, and it is the first chapter to put the academy's marking scheme on the page.

**What it establishes.**

- **The warrior, in numbers** (`06-` §1). Four legs, 30 km/h carrying rifle and breathing rig over broken ground and corpses, still fighting with a limb gone, extremely resistant to impact and vulnerable to heat. That is the whole tactical problem of the war in one line, and it is why the flamethrower becomes standard.
- **The tunnelling worker** (`06-` §1). A breed that beats a fifty-five tonne Janissary with geology rather than firepower: it webs the passages it needs and brings a tunnel up until the ground gives under a 'Mech's weight. Cal Madine loses an Outrider to one, which is the chapter's neatest piece of characterisation — the cadet who began by resenting Arc's luck is the one brave enough to say where he failed.
- **The Heavy's real weapon** (`06-` §1). Not the stinger, which kills a marine spectacularly, but the two laser cannon, which took an Outrider apart in two shots and cooked off its ammunition. The war-game's lesson and the chapter's: the anti-infantry machine is not the anti-Heavy one.
- **"Na'xir Heavy Armor"** (`06-` §1). Arc's convenience label, "close enough to a grav tank", with Iceni objecting that grav tanks have no claws, fangs or tails. Canon is explicit that fleet command has its own names and that the cadets are working blind, which is the licence the bestiary has been using.
- **The hive, measured** (`06-` §1). Twelve acres of footprint, nearly sixty storeys, most of a LeShaii city inside it, and exterior vines converting carbon dioxide to oxygen at a six percent rise. The first hard numbers for a hive anywhere in the sweep.
- **Flamethrower doctrine** (`07-` §2). Arc and Kievit say the word at the same instant, and Arc's reasoning is the doctrine: missiles wreck your own machine, a 'Mech can take some fire, a warrior cannot.
- ***Galerius*'s drop-ships** (`12-` §5). The supply limit Skuld sets on an approved loadout change, which also tells us how the probe got to the ground.
- **Ten merits each** (`08-`). DeVault's reward, and the first merits of the second semester.
- **Kievit on the page** (`22-cast.md`, `species/torean.md`). "Mole-rat", the throat-trill, the citrus scent, "the class of '47", and the forest ambush she found by repetition.


**Matched already, and left alone.** The simulation's freeze, rewind, half-speed replay, unlimited resets and scored attempts (`20-` §3), all used here rather than described; the Flier and Heavy rows (`06-` §1); the probe's order of battle (`12-` §1); the flamethrower's existing entry (`07-` §2); Kievit as tournament winner and fastest run (`22-cast.md`, ch. 54); Ireti's promise of a Kestrel pilot (ch. 44).

**Judgement calls.**

1. **Kievit's year stays a split.** Three signals, none decisive: DeVault's spoken line calls her **Cadet Third Class**, the chapter's own cast list calls her **second class** (with "2rd" for want of a proofread), and she says she has had little competition "since the class of '47 left". A second-class cadet in 2848 entered in 2846 and would have overlapped the class of '47 for a year, which makes the cast list the better fit — but that is arithmetic on our side, not a statement, so `22-cast.md` gives both and says so.
2. **The third spelling is recorded, not normalised.** *Kitree* (ch. 30), *Kievit* (chs. 54, 56) and *Kieva* (the ch. 56 author's note) now all appear in `species/torean.md`. The shared epithet — "mole-rat" for Cassie in ch. 30, for Arc in ch. 56 — nudges toward one cadet but proves nothing, and the entry keeps the question open rather than closing it.
3. **The numbers are the simulation's.** 30 km/h, twelve acres, sixty storeys and the six percent oxygen rise are all Iceni's readings inside Skuld's scenario, built from fleet data. They are filed as the simulation's figures and attributed, because a scenario can only be as right as its inputs.
4. **"Heavy Armor" is a cadet's label, and the file says so.** Arc coins it for convenience and canon is explicit that fleet command has its own names; `06-` keeps the label alongside the breed rather than treating it as a designation.
5. **The merits are second-semester.** Ten each does not disturb the ch. 52 report card, which is term one's 210 of 250.
6. **Nothing is statted.** No stat lines are invented for the worker, the vines or the hive; the measurements are quoted where the chapter quotes them.

**Open.**

1. Whether Kitree, Kievit and Kieva are one cadet, and which year she is in.
2. Who the Kestrel pilot is — ch. 57 answers it.
3. Whether the hive holds LeShaii prisoners, which is Arc's stated reason for not bombarding it.
4. Whether the six percent oxygen rise is deliberate terraforming or a by-product of the vines.
5. What the "surprise" Arc and Cassie have for the sparring partner is.

**Not added.** The author's note on the intended Arc/Kievit contrast, the Patreon count, and the class-presentation jokes are colour and commentary.

## 33. Chapter 57 (Clipped Wings), checked

January 13, 2848, evening. Where ch. 56 measured the enemy, this one populates the second semester: a new pilot, a new duchy, the war on the news, and the first half of a match. It is also the chapter that says out loud what a recommendation costs a cadet who cannot fly.

**What it establishes.**

- **Volans and the Taiwos** (`11-` §2). Cassie names the duchy in a single question and Abioye confirms the house: third son of **Duke Sijuade**, from Ireti's planet, rival for the same year's recommendation. It is the second ducal family placed by conversation alone, after Montalban.
- **Abioye Taiwo** (`22-cast.md`). A qualified Kestrel pilot medically grounded by **juvenile myoclonic epilepsy** at the end of his second year, because g-forces trigger the seizures: clearance pulled even on medication, a year repeated, and a place at the academy for the whole semester while his cohort leaves on the *Honorius*. His bearing is drawn as carefully as his diagnosis — the clipped hair over the lace, the shaved sides, the beard, the voice that carries — and Iceni reads the body language before Arc does.
- **The enlisted ladder** (`08-`). Natalie's "That's O-1" against her own "E-3 on a maintenance crew" is the clearest statement in the serial of what the tech track costs: the same academy, a different rank for life, and "officer country" as a room she is a guest in.
- **The Ha'veth ground war** (`11-` §2). Wai's egg and hammer, Madine's "deliberate, methodical offensive", island by island, and refugees in front of a field hospital. It is also the first time the campaign's political problem is stated: an imperial world cannot be irradiated, so the fleet fights slowly.
- **AI on the actuators** (`19-` §4). Arc hands Iceni the thrusters because "You can do it quicker than I can", and she hands back the bill — four g's in a real machine. A capability line, and a boundary line.
- **The turret fit working** (`07-` §2). Six of eight missiles downed, two broken on the canyon walls, on the run where Arc had died in every earlier attempt.
- **A cadet-run match** (`20-` §2). Terrain from a flat-screen, a countdown from a peer, "Preferred loadout?" at the seat, and a reason to keep the Tyro: the hall is public and Radecki is not to know about Cassie's Kestrel.

**Matched already, and left alone.** Tech students without neural lace (`19-` §2); the Bachman hall, its two bays and catwalk (`20-` §1); the Ha'veth dates and the carrier group (`11-` §2); Gamma Squad as Taiwo's (`12-` §3); the duel with Radecki and Cassie's Kestrel offer (chs. 41, 48); Doctor Seung's clearances (`12-` §6).

**Judgement calls.**

1. **Madine's rank now splits inside a single chapter.** Ch. 57's narration calls him "Vice Admiral Farragut Madine" and its dramatis personae heads him "Farragut Madine, Vice Admiral", while that same list gives Wai "Rear Admiral of the Imperial Fleet" — and chs. 48, 50 and 54 all have him Rear. Both readings are recorded in `11-` §5 and `22-cast.md`; nothing is normalised, because the serial is inconsistent and picking a side would hide it.
2. **Volans is a duchy, not a map pin.** The name arrives only inside Cassie's question. The docs say so and invent no capital, no system, no seat.
3. **Nothing is statted from the diagnosis.** Juvenile myoclonic epilepsy is recorded as canon medical fact about one character; no game mechanic, penalty or trait is derived from it, since the serial states only that g-forces are a trigger and that a clearance was withdrawn.
4. **"Six of eight" is arithmetic on the text.** Iceni says the turrets accounted for "the rest" after two hit the canyon walls; the count is ours and is presented as a count, not a quote.
5. **The Tyro-only decision is filed as environment, not statistics** (`20-` §2): why a cadet would deliberately fly below his best machine in an open hall, which is the sort of thing the play layer should be able to represent.
6. **The dinner is cast material, not a scene to model.** Cal's thaw, Vee claiming Natalie, C'rise alerting to Ha'veth, and Arc off double rations all go to `22-cast.md` and nowhere else.

**Open.**

1. The island the hive stands on, and the rest of the archipelago.
2. Whether Taiwo's condition recurs; whether he ever flies again.
3. What Radecki does when he learns about the Kestrel.
4. Who wins the match, which ch. 58 answers.

**Not added.** The Patreon and Discord blocks, the *Perfect Ten* promotion, the author's note on Taiwo's role in book three, and the cast list's jokes are apparatus and commentary.

## 34. Chapter 58 (Obstacles), checked

January 14, 2848, Academy Hill — the first Cassie-POV chapter of the sweep that turns on the academy's own administration rather than on an enemy. It also names a journalist two chapters late, which is the sort of thing this log exists to keep straight.

**What it establishes.**

- **The qualification queue** (`12-` §6). The Tyro trial was documented from Arc's side in chs. 36–37, where he took it early because a patrol needed him. Ch. 58 shows the other side: **more than forty** runs a year, **one a day**, each needing a **Saker** aloft and the **San Teodoro police** to reroute traffic, and dates **notified** rather than chosen — patrol picks first, then the year in rough order of skill. Cassie's slot is **18 March**, two months out, and she is **last of her entire year**. That is a procedure with a queue, and a queue can be used.
- **Libby as the schedule's holder** (`10-`, `22-cast.md`). The same instructor who was generous in chs. 36 and 40 answers a request for an earlier slot with "You won't find any special treatment here, cadet". Both are in character; the docs hold both.
- **The lecture side of the academy** (`12-` §6). **Talleyrand Hall**, **Comparative Torean Politics**, and a human professor — **Calderari** — teaching humans how the fleets and ark-ships are run. It is the first time the sweep has been inside a non-pilot course.
- **Nina** (`22-cast.md`). The reporter who pressed Arc about the space elevator at the duke's dinner in ch. 50 was given no name there; ch. 58 names her and puts her in front of a camera reading a housekeeper's story. Recorded as named-in-retrospect, the same convention used for Nalu/Balu.
- **The marriage clause, broadcast** (`11-` §4). "The constitution requires his approval for either of his children to be married" — the Right of Espousal in its plainest form, and the first statement that it binds **Orion** as well as Cassie.
- **Procy-Chocky** (`13-`). A cadet nickname for a documented delicacy, which is how a world acquires slang.
- **C'rise's teaching in use** (`22-cast.md`). The promise of ch. 47 is exercised under stress rather than in calm, and the chapter notes her Imperial Standard improving — the LeShaii's integration measured in grammar.

**Matched already, and left alone.** Vidako's rainy season (ch. 24), the engineered live oaks (`13-`), the locusts and their export quarantine (`13-`), the trial's three hours and sixty percent (`12-` §6), Sixkiller's recovery-room acquaintance with Cassie (ch. 135), the Right of Espousal (`11-` §4).

**Judgement calls.**

1. **The queue is procedure, and Arc's theory stays a theory.** Nothing in the chapter confirms that Libby is protecting Cassie; Arc offers it as "a theory. You're not going to like it", and Cassie's own fear is that the academy will not let her fly. The log records both as dialogue and refuses to promote either to fact.
2. **18 March is not an error to correct.** It sits two months into the semester and reads as a backlog, which is exactly what Libby describes; the docs note the lead time rather than smoothing it.
3. **Nina is dated to when she was named, not when she appeared.** The row says the ch. 50 reporter is her, with both chapters cited, because a name arriving later does not move the earlier scene.
4. **Calderari leaves §7 with a trace.** The unplaced list keeps a sentence recording that she was on it until this chapter placed her, so the file's own history stays readable rather than being tidied away.
5. **No weather rule was invented.** The rainy season is canon and already logged at ch. 24; nothing in ch. 58 turns it into a terrain or visibility modifier, so `04-` gains no row.
6. **Nothing is statted from the gossip or the queue.** No reputation mechanic, no press mechanic: both are narrative until a chapter gives them numbers.

**Open.**

1. Whether Libby's motive is ever stated.
2. Whether Cassie's plan — beat the year one by one — succeeds, and against whom.
3. What the palace does about the story; whether the emperor or Arc's parents answer it.
4. Whether any of the qualifiers ahead of her fail, which is the only route to an earlier slot.

**Not added.** The Patreon and Discord blocks, the *Fall of Duties* promotion, the author's note on giving Cassie a conflict independent of the duel, and the cast list's jokes are apparatus and commentary.

## 35. Chapter 59 (Negotiation), checked

January 15, 2848, Shamballa — the first chapter of the sweep with no Imperium in it at all, and the one that turns the Singularity from a rumour in a boardroom holo into an industrial base with a plan.

**What it establishes.**

- **The Singularity's own account of itself** (`11-` §2). Independence young enough that a bottle of **Balvenie 2764** predates it; "atomized" corporations with their own security divisions, arms plants and shipyards; no appetite for territory since the armistice, because "the very principles which drove us to separate" are "antithetical to the sort of hierarchical, central control necessary to field a fleet at scale". That last line is the strategic problem the three megacorps have, stated by the man about to solve it.
- **The RHI lease** (`09-`). A **century** of asteroid-belt mineral extraction rights to Rydin Heavy Industries, **sixty-forty**, with **right of first refusal** on osmium, palladium and a short list of deposits — and RHI taking it because its own Ranarsalr veins are failing and it has an expensive extractor fleet to feed. The war economy's first contract.
- **Thirty 'Mechs a year** (`09-`). The Livingston-Baylies lines are to gear up to that rate, which is the first production figure the Singularity has anywhere in the sweep, and the measure of what the Imperium has not noticed.
- **The core simulator bay** (`11-` §2). A secure shaft from the executive floors to the asteroid's core, a repurposed docking bay, four pods, four regrown pilots and the first quartet of Erinyes with their cockpits open.
- **Lars Rydin** (`22-cast.md`). A hundred and fourteen, gold-wire glasses that Egeria identifies as an unregistered encrypted device, a twenty-year absence since the Hyperborea chromium business, and a security file "a kilometer long".
- **The succession** (`22-cast.md`). Ogden the First dead in his bed two mornings later, "his artificial heart non-functional"; Ogden the Second confirmed CEO that evening and the deal signed; Lobar Shioya offered, and taking, the rank of admiral.
- **Egeria in a negotiation** (`19-` §4). Predicted lines, sample replies over the ocular nerve, and a device in the room she can read but not place.

**Matched already, and left alone.** Shamballa, the compound and the boardroom with its panic button (`11-` §2); Ranarsalr (`11-`, `17-`); the *Trjegul* (`12-` §5); Egeria as a shackled AI (`19-`); the Erinyes programme (`06-`, `09-`); Evelyn's capture and marriage (ch. 19); Rensburg's murder (ch. 42).

**Judgement calls.**

1. **The death is left unattributed, because the chapter leaves it so.** Everything in the scene reads as the son arranging it — the rehearsed bad-cop routine, the corrected fifty-fifty, the three-day interval — and then the last line files the death in "Shioya's file detailing just how many deaths Rydin had arranged". Both readings belong to the text; the docs record the death and the file entry and name no killer.
2. **Thirty a year is a target, not output.** The sentence is "will continue to gear up until they are producing thirty mechs a year"; `09-` words it as intent for that reason.
3. **No date is derived from the whisky.** The label is the text's joke about a young polity, and `11-` repeats the joke rather than dating the independence off a bottle.
4. **Rydin's age is recorded, not extrapolated.** A hundred and fourteen with telomere treatments and a greying beard says something about lifespans, but `07-`'s telomere entry already carries what the story gives, and nothing here is turned into a rule.
5. **The lease is a fact about one deal, not a treasury mechanic.** No corporate-economics subsystem is invented for sixty-forty splits or first-refusal clauses.
6. **The faction stays narrative.** 06- already models the Singularity as a force with ships and doctrine; this chapter adds industry and intent, not new unit statistics.

**Open.**

1. Who killed Ogden the First.
2. Whether the thirty-a-year figure is met, and by when.
3. What RHI is paid beyond the lease for arming a war.
4. Whether the Imperium ever learns of the army being built at the core of Shamballa.

**Not added.** The Patreon and Discord blocks, *The Menace Above* promotion, the author's note on Ogden consolidating power, and the cast list's jokes are apparatus and commentary.

## 36. Chapter 60 (Fencing), checked

January 21, 2848, Academy Hill. A hinge chapter: the senior class leaves, the first years are finally pushed into cockpits as a cohort, fleet command issues its answer to the Na'xir, and the academy's commandant turns out to run a blade club in gym clothes.

**What it establishes.**

- **The *Honorius*'s run, and what she is** (`12-` §5). The doc had asked whether she was a training ship or a deployment; ch. 60 answers — "a decommissioned cruiser which had been given to the academy for precisely this purpose" — and gives the manifest and itinerary: forty-five fourth-year cadets, "just over a hundred and twenty" technical cadets, six professors, nine FS-3 Kestrels, a model of each line 'Mech, one AS-3 Leviathan; Pinnacle, Chel, the L2 gate, the fifth planet, home by 22 May.
- **How the academy numbers its cohorts** (`12-` §6). Fourth years leaving in 2848 are "the class of '48", third years "the class of '49" — graduation year, which matches the four-year arithmetic already in the file for Arc's class of 2851 and settles what "class of '47" meant in chs. 56–57.
- **The patrol economy** (`12-` §6). The jungle patrols that keep spiked terrors off the city were the senior cadets' work; when they leave it falls to the class of '49, who fill their squads with second years. That is the reason "the mole rats as a group" get cockpits, which is a cleaner explanation of the academy's sudden pace than any instructor's preference.
- **Qualification pace** (`12-` §6). Libby runs a run every day but the weekend, six first years are qualified by late January — Arc, Cal Madine, John Rixey, the rest of the military-brat crew and Milla Cieszyński — and Arc, already blooded, goes to the bottom of the rotation so the new pilots get trigger time.
- **The "E" variants** (`07-`). Fleet's standardised anti-Na'xir loadout: lasers, flamethrowers, plasma accelerators, bunker busters for tunnel work and ground-penetrating radar, with the Janissary trading its CrCoNi war club for two plasma blades. The reasoning DeVault gives — ballistics do not penetrate carapace, and the swarm does not use missiles the imperial way — is the same conclusion the class reached in ch. 56, which is the point of the exercise.
- **The handheld flamethrower** (`07-`). Thermic Labs' arm-mount rebuilt as a carried snub-nose because Outriders and Tyros lack the right hardpoint: a stopgap with a manufacturer's name on it.
- **Fencing club** (`12-` §6, `22-cast.md`). Run by **Commandant Marlowe**; a discipline "only goes back a few decades" because 'Mech-scale plasma blades are that new; cut, block, drill; a third of the room on weighted wooden clubs. It is also where the chapter plants the question of what Marlowe pilots.
- **Fortin's squad and Pika** (`22-cast.md`). She requested Arc on the strength of ch. 39's patrol, and takes Pika onto her roster on Arc's word rather than his record.
- **Sloane's house** (`22-cast.md`). Iceni confirms the Emonstone cadet branch, which explains a great deal of ch. 22's classroom manner.

**Matched already, and left alone.** Hangar 417 and the Janissary inside it (chs. 14, 21); the CO-4 (`02-`, `07-`); the *Honorius* in chs. 43–44; the spiked terrors (`13-`); Milla as top shot and Sloane as an Emonstone (`22-cast.md`).

**Judgement calls.**

1. **Cohort numbering is stated once and then used consistently.** "Class of '48" for the departing fourth years and "class of '49" for the third years fixes the convention as graduation year, which retroactively explains "the class of '47" in Kievit's line. Recorded in `12-` §6 rather than left implicit.
2. **The E variants are loadout presets, not new machines.** Nothing in the chapter gives new masses, ranges or part counts; the docs file them as standardised configurations and leave the chassis statistics alone.
3. **"Six first years" is a snapshot, not a quota.** The chapter says six were qualified when the fourth years left and that new qualifiers join on passing, so the docs say exactly that.
4. **Marlowe's machine stays unknown.** Iyer's hint and the author's note's mention of ch. 80 are recorded as a tease and an answer-to-come, not as a chassis.
5. **The club is not a sport.** The chapter is explicit that this is a weapons discipline built for 'Mech-scale blades, decades old, so the docs describe drilling and do not import historical fencing terminology beyond the words Marlowe uses.
6. **Pika's place on the roster is conditional.** Fortin says "tell him to make sure he passes his qualification test"; the row keeps the condition.

**Open.**

1. What waits in hangar 417 (ch. 61).
2. What the commandant flies (ch. 80).
3. Whether Pika qualifies in time.
4. Whether the E variants work as advertised once flown.
5. **A commentary row to check later.** `10-` lists **Lady Ren** as "Marlowe's machine and the yardstick for a heavy duel" at ch. 112, while the ch. 60 author's note calls the Lady Ren art "what Cassie's custom mech looks like". One of the two is wrong and the chapter text will settle it when chs. 61 and 112 are swept; nothing is changed on the strength of an author's note alone.

**Not added.** The Patreon and Discord blocks, the featured-fiction promotion, the author's note on the Lady Ren art and Marlowe's mech, and the cast list's jokes are apparatus and commentary.

## 37. Chapter 61 (Lady Ren), checked

January 21, 2848, hangar 417. The reveal the last chapter set up, and the first time the sweep has been given a 'Mech in this much detail from the inside.

**What it establishes.**

- **Lady Ren's specification, as observed** (`12-` §6). A custom Janissary at the class figures — 22 metres, about 55 tonnes, hulking shoulders, thin waist, wide feet — in spotless white RSiNC with metallic gold on the torso's side plates, key lower-leg pieces and the front plate, and a stylised blue eye-slit at the head. The livery is the empress's contribution, per Arc's guess; the machine is Orion's idea, sold as the condition of Cassie's coming at all.
- **What she carries** (`12-` §6). Two extra missile pods on the shoulder hardpoints where a Janissary's four light lasers go; thrust-vectoring nozzles on the lower legs and rear torso; no anti-missile turret but an assembly on the right arm where the flamethrower normally sits; a plasma blade mag-locked to each thigh; a standard laser rifle on the rack.
- **The cockpit** (`12-` §6). Chest armour irises open onto a **full zero-g escape pod** behind radiation shielding, which is why there is no ejection seat and the chair is fixed — and why it is emphatically not built for two.
- **Enrolment and power-up** (`12-` §6). "Add user: Arcturus Sandhurst. Access level: pilot", by thumbprint and a right-eye scan; ten solid-state batteries from warehouse A-01, six fitted and four kept in the hangar, slotted through rear torso ports on the gantries; the thruster tanks never filled, so the fuel lines need flushing.
- **Jastrow's ownership ruling** (`22-cast.md`). The machine is the princess's property, not the academy's — she may let it be banged up — but it is "a lot of mech", and the chief takes the lead rather than let the cadets learn on it unsupervised.
- **The name** (`12-` §6). Sun Shangxiang, the second-century warlord's daughter with a hundred sword-armed women for a bodyguard: a name chosen by a princess who has thought about what marriage is for, which is the chapter's quiet joke.

**Matched already, and left alone.** Hangar 417 and the packing plastic (chs. 14, 21); the six batteries a Janissary carries (`12-` §6); Orion's role in the arrangement (`22-cast.md`); the Right of Espousal (`11-` §4); the E variants (ch. 60).

**Judgement calls.**

1. **The light lasers are a split, not a correction.** Ch. 21's inventory — Jastrow reading the build sheet — and the `f3-janissary-sabran` record both give four L-27s; ch. 61, with Arc standing under the machine, has missile pods on those hardpoints and no lasers at all. The later, closer look is not automatically the better evidence, and the stat block is used by tests, so both readings are recorded in `12-` §6 and nothing is changed in code on the strength of one description.
2. **The right-arm assembly is left unnamed.** Ch. 61 says only that it sits where a Janissary mounts its flamethrower and is "meant to compensate" for the missing turret. It is probably the sealed plasma shield generator of Jastrow's inventory, but the page does not say so, and the row does not either.
3. **Ten batteries fetched is not ten carried.** "Six for today, and four to keep here in the hangar" — the docs record the errand and keep the six-battery figure for the machine, which ch. 61 confirms rather than changes.
4. **The "two additional missile pods" stay uncounted.** The text is ambiguous about whether the machine ends up with two pods or four; the row describes what is on the hardpoints and does not assert a total.
5. **22 metres and 55 tonnes are the class figures, not new ones.** Nothing here restats the Janissary; the custom build's differences are in equipment and cockpit.
6. **Sun Shangxiang is real-world history in a character's mouth.** Cassie reads Three Kingdoms material and names a 'Mech after it; nothing in the chapter says the Imperium remembers her, and the docs treat the reference as Cassie's erudition rather than as setting history.
7. **The cockpit-for-two is a beat, not a rule.** No crew mechanism is derived from it: the seat is fitted for one, and the chapter says so.

**Open.**

1. Whether Lady Ren has light lasers or not — the split above.
2. Whether the right-arm assembly is ever named on the page.
3. What the machine handles like, which the test flight answers next.
4. Whether Cassie ever pilots her own 'Mech.

**Not added.** The Patreon and Discord blocks, the featured-fiction promotion, the author's note, and the cast list's jokes are apparatus and commentary.

## 38. Chapter 62 (Fire Support), checked

January 21–22, 2848. A chapter with no enemy in it: one tarmac walk, one court-martial appointment, and a simulator bout that is really a lesson in how fire support works.

**What it establishes.**

- **The bottom of the merit scale** (`08-`). Ten merits in Introductory Pilot Evaluation is a **C-**, and it belongs to the last pilot candidate in the class of 2851. The grade-to-merit ladder had a ceiling of fifty; it now has a floor.
- **Ana Va'ai** (`22-cast.md`). Recommended by the junior senator from Proxima, dead last in her year, and — after one afternoon of Cassie's coaching — a natural static gunner. The Culverin she flies later is set up by this chapter's lesson.
- **Mafui'e, corrected** (`19-` §6). The AI table called him "Ana Va'ai's instructor"; he is her AI, and calls her "his cadet". A two-word error in a name column, fixed rather than left to propagate into later chapters where he will speak again.
- **Two AIs building one scenario** (`19-` §4). Lyra lays out the terrain, Mafui'e picks the enemy, and then they count the match down "in a sort of chorus". The AIs are not tools being queried; they are the referee pair.
- **The drop pack's mass** (`07-`). Cassie burns hers to close, hits the release as the nozzles gutter, and loses **three tons** — "nearly ten percent of a Tyro's total mass". Canon mass for a fuelled pack, against the **1 t** the record currently stats.
- **Improvised fire support** (`07-`). Three shoulder-mounted short-range missiles on a Tyro, the way most Culverins carry them, at the cost of two tons of one-sided weight; long-range racks cannot be fitted to a Tyro at all.

**Matched already, and left alone.** The Mangonel and Culverin as fire-support chassis (`12-` §4); the drop pack as equipment (`07-`); pairs and teams in second-semester sims (`20-` §3); Khan's court martial (`12-` §6); Va'ai's later squad (`12-` §3).

**Judgement calls.**

1. **The drop pack is recorded as a gap, not restatted.** Canon says three tons; the record says one. The stat is ours and tests run against it, so the row now carries both figures and names the job for the next equipment pass. Silently changing a tonnage to match one line of prose would move every loadout that carries a pack.
2. **"Ten merits is a C-" extends the scale downward.** The chapter gives the number and the letter together, so the ladder can now be read from C- to a perfect course, and `08-` says so.
3. **Mafui'e's label is a correction, not a split.** Nothing anywhere else describes him as an instructor; the ch. 62 text makes him the cadet's own AI, and the table was simply wrong.
4. **The improvisation is filed as equipment, not as a new chassis.** A Tyro with three shoulder SRMs is a loadout trick, not a variant with a record of its own.
5. **"Two tons heavier on the other side" is specific to that rig.** It is canon's number for one shoulder pod set and is not turned into a general balancing rule.
6. **The laser rule is quoted, not codified.** "Once a laser had been fired, no one could actually dodge it" is a statement about the setting's weapons; the combat record already handles hits and the docs do not add a new dodge rule on the strength of one paragraph.
7. **Cassie's motive is characterisation.** The chapter is explicit that she is using the class as leverage on Libby; the docs record the bargain and the doctrine she teaches, not a reputation mechanic.

**Open.**

1. Whether the drop pack is restatted at three tons.
2. Whether Va'ai qualifies, and when the Culverin arrives.
3. Whether beating the year actually moves Libby.
4. What Arc says at the court martial, which ch. 63 opens.

**Not added.** The Patreon and Discord blocks, the featured-fiction promotion, the author's note on *Spare*, and the cast list's jokes are apparatus and commentary.

## 39. Chapter 63 (The Court Martial), checked

January 22, 2848, Montalban Hall. The first courtroom in the sweep, and the chapter that puts the ch. 39 patrol on trial a second time — this time with the squad leader in the dock's shadow.

**What it establishes.**

- **Court-martial procedure** (`12-` §6). The accused elects a **panel**; eight officers sit in two rows behind a divider, with a judge advocate presiding and one each for prosecution and defence; witnesses are briefed beforehand, seated where directed, sworn under the pains and penalties of perjury, and examined by prosecution then defence. The briefing's most useful line for the docs is the one that tells witnesses they are not on trial and need not salute, speak to or even look at the panel.
- **Who sits** (`12-` §6). The commandant and the superintendent are on the panel, and among the other six there is one representative each of the **Alu'kan** and **Torean** species — the first sign the Imperium's justice is multi-species in composition as well as in jurisdiction.
- **Why AIs do not testify** (`19-` §7). Not a privilege and not a disability: the court simply will not put an intelligence under about three years old on the stand, because it takes that long to have "a real context for human behaviors and social norms" — "we think of them as children, though legally of course they aren't". It is the clearest statement in the serial of where AIs sit in law, and it comes from a prosecutor being helpful rather than a judge being stern.
- **The defence's theory** (`22-cast.md`). Lack of mental responsibility, built on **Özacar**'s death the previous spring and Khan's withdrawal afterwards, and then turned into an attack on Iyer's judgement: two people warned him, one of them a first-year who had never met Khan.
- **The cost to Iyer** (`22-cast.md`). Arc's answer under oath — that a commander cannot accept a subordinate refusing an order, that Iyer showed "weakness, instead of discipline" — is the chapter's real verdict, and it is delivered by the boy Iyer went out of his way to help.

**Matched already, and left alone.** The ch. 39 patrol and Khan's flight (chs. 39–40); Özacar's death (`22-cast.md`); courts martial as the serious-incident route (`12-` §6); Marlowe and Townshend (`22-cast.md`); the pulsar as imperial emblem (`11-` §5).

**Judgement calls.**

**Judgement calls.**

1. **Özacar is named two chapters earlier than the file claimed.** The `22-cast.md` row said he was named in ch. 67's testimony; ch. 63 names him on the stand in Fortin's examination. The row is corrected, with both citations kept.
2. **The profanity is quoted once, in two versions.** Fortin gives "Fuck this. I'm not getting killed for a bunch of drug running scum bags"; Arc remembers "The fuck I will" and the same gist. Two witnesses, two recollections, no contradiction to resolve — the log records both rather than harmonising them.
3. **The panel's composition is practice, not statute.** Eight officers with two species represented is what this court martial looks like; the docs do not turn it into a rule about how every panel must be constituted.
4. **The AI-child rationale stays a quote.** It is the court's explanation, offered by one lieutenant, and `19-` §7 keeps it in his words rather than paraphrasing it into a legal doctrine the serial never states.
5. **Nothing is statted from the proceedings.** No reputation, discipline or morale mechanic is invented: Khan's fate and Iyer's damaged record are narrative facts until a chapter gives them numbers.
6. **Arc's testimony is recorded as an event, not a character shift.** He damages a friend under oath and knows it; the docs note the fact and leave the relationship to later chapters.

**Open.**

1. The panel's finding, and whether it is insubordination, cowardice in the face of the enemy, or both.
2. What becomes of Vijay's career.
3. Whether Iyer forgives the testimony.
4. Whether the grief defence moves the panel at all.

**Not added.** The Patreon and Discord blocks, the featured-fiction promotion, the author's note on West Point and the UCMJ, and the cast list's jokes are apparatus and commentary.

## 40. Chapter 64 (Tarquin Radecki), checked

January 23, 2848, Auctoritas Station. The first chapter from inside the emperor's head, and the first that shows the duel being fought on two fronts at once — one on Chel, one in a committee room.

**What it establishes.**

- **The intelligence committee** (`11-` §1). A dozen senators of the **Imperial Senate Committee for Intelligence and Security**, chaired by the matriarch of Alu, with the Director of Imperial Intelligence attending and his senior analyst presenting. Altair's own statement of its limits is the useful part: the committee's purpose is oversight, "not to dictate military policy", and a senator who instructs the admiralty is out of order even when he is right about the risk.
- **Tarquin Radecki** (`22-cast.md`). Senior senator of Proxima Centauri and Fletcher's father, a man who "never served a day in his life" and is quite willing to lecture the admiralty. Ch. 64 supplies the price he puts on his son's duel — a public apology, Cassie's repudiation of Arc, and a committee seat for **Senator Lipień** — and the reasoning behind it: his son will win, "will likely kill this foolish boy", and the embarrassment will hobble Cassie's claim on the throne.
- **The back channel, and what replaced it** (`09-`). **Marten Rensburg** was "our voice of reason on their board", and with him went the prospect of Autenrieth-Fujita and Livingston-Baylies selling the Imperium solid-state batteries and munitions. Livingston-Baylies is instead "turning out mech parts… just not for us. Some new production model."
- **The ground is Chel** (`11-` §4, `12-` §6). Radecki's side concedes a surface fight because "first year cadets haven't started zero-g training yet" — which quietly abandons ch. 41's demand for orbit and fixes the duel's setting.
- **Why the AIs are not witnesses, restated from the throne** (`19-` §7). Altair wishes he had a shackled AI to read a room for him, and plans to ask his daughter about neural lace over the break. The chapter's interest is that the most powerful man in the Imperium envies the thing his own courts treat as a child.
- **Four children** (`11-` §4). "The genetic engineering approved by his own parents for all four of their children" — four, where the serial names Cassie and Orion.

**Matched already, and left alone.** The Senate's power over budgets and confirmations and Radecki's son trading a block of votes for an admiral's confirmation (ch. 38); Lipień as Proxima's junior senator and Radecki's one-time protégée (`11-` §1); U'ilani's age and grandchildren (`species/alukan.md`); Yarborough and Void Skimmer (`22-cast.md`); Auctoritas Station, Terra and Chel (`11-` §2); the duel's law, seconds and procedure (`11-` §4, chs. 34, 41, 43); the empress's modification and her view of Cassie's affairs as security (`22-cast.md`, ch. 50).

**Judgement calls.**

1. **"All four of their children" is recorded as canon with two unnamed.** It is a passing thought, not a roll-call, but the number is explicit and the docs should not pretend the family has two children. The row now says four and names the two the serial shows.
2. **The Chel concession is logged as a change of plan, not a contradiction.** Ch. 41 had Radecki's second insisting on orbit; ch. 64 has the ground conceded. Two chapters, an intervening negotiation, and the later text wins on the facts.
3. **Rensburg's board seat is kept separate from his vice-presidency.** Ch. 42 kills the Vice President of Autenrieth-Fujita; ch. 64 makes him the Imperium's friend on the Singularity's board. Both are recorded, one person, two roles.
4. **The kiss is a public act, and is recorded as one.** It is the answer Cassie gives to a reporter's question, in front of cameras, and the docs keep it in the press machinery rather than in her relationship timeline.
5. **Radecki's numbers are his, not the docs'.** "Sixty-two years of peace" is a senator's rhetorical figure and sits in the log as his claim; the Singularity's independence date is not derived from it.
6. **Cordelia's French is kept as a tell, not a translation.** The docs note that Altair reads the switch as the end of the performance; no gloss is offered for the phrase.
7. **No new institution is invented.** The committee is recorded with what the chapter shows — membership, chair, attendance, limits — and no powers are extrapolated beyond Altair's own line.

**Open.**

1. Whether Altair pays any part of the price, and what Cordelia does about it.
2. Who the new Singularity asset is.
3. What Livingston-Baylies' "new production model" is, and who buys it.
4. The names of the other two imperial children.
5. Whether the duel on Chel goes ahead as announced.

**Not added.** The Patreon and Discord blocks, the featured-fiction promotion, and the author's note, which confirms the duel as volume two's climax and a reaction chapter to come.

## 41. Chapter 65 (Hangar 356), checked

January 30, 2848. A quiet academy chapter that turns the duel's preparation into intelligence work: the same week Arc spends in a courtroom, his friends are counting cadets and his enemies are, apparently, rebuilding a 'Mech.

**What it establishes.**

- **Hangar 356** (`12-` §6). Storage hangars for machines held but not mothballed still need their systems checked, so someone walks the rounds once a week, in groups, and earns merits for it. It is the sort of duty that exists in every real garrison and had not been in the docs yet.
- **Kestrel unit 88** (`12-` §6, `11-` §4). Radecki's own machine is still in storage weeks after every other Kestrel went up the elevator with the *Honorius*, while the academy records have him on Chel. The consequences are left where the chapter leaves them — unknown — but the docs now carry the discrepancy as a live question about the duel.
- **The upgraded-machine theory** (`11-` §4). Cassie's reasoning is worth keeping because it is institutional, not personal: a senator with decades in the seat, money and committee places can have a stock chassis reworked over a break; a first-term senator from an out-world cannot. Natalie's estimate — "a couple weeks" — is the technical half.
- **The clearance chain** (`12-` §6). A simulation profile for two cadets had to be cleared by Jastrow and then by the superintendent, because of the assembly on Arc's arm — a reminder that the academy's secrecy is administrative before it is dramatic.
- **Professor LeMay** (`22-cast.md`). Space physics, and the man whose lectures are the low bar by which Arc measures a bad afternoon.
- **Esteban and Marcus** (`19-` §7). Arc's example of two people who both carry integrated AIs in a long-term relationship, and Iceni's remark that Lyra "wants what Cassie will want, when she gets around to thinking about it" — the closest the serial comes to describing an AI's stake in its host's love life.

**Matched already, and left alone.** Tycho Hall (`12-` §6); Libby's qualification runs and the quarry (`12-` §6); the Jastrow rule (`12-` §6); Pinnacle and its elevator (`11-` §2); the succession politics around Caelum, Bhaskar and Cressida (`22-cast.md`, `11-` §1); leatherbacks (`13-`); the right-arm assembly (`07-`).

**Judgement calls.**

1. **"Esteban and Marcus" is recorded as a pair with almost nothing attached.** The serial names them once, as the people Arc thinks of when he asks about two AI-carrying partners. The docs say that and no more; whether Esteban is the Montalban of the Jahalin contract is not assumed.
2. **The Kestrel discrepancy is not resolved.** Two readings — a different machine, or an upgraded one — are both live, and Pika's caution is recorded beside Arc's assumption rather than being overwritten by it.
3. **The merits are noted, not costed.** Hangar rounds earn merits; no new merit value is invented for them.
4. **The kiss is placed with the dinner-table comedy, not the relationship timeline.** It happens in a dining hall to stop an argument about ancient battles, and that is how the log records it.
5. **Sloane's blush is left as a blush.** Two characters read it as interest; the docs do not declare a relationship.
6. **"Lü Bu at the north gate of Chang'an" is kept as canon quotation.** Arc's history is his own; the docs do not correct his examples or expand them.

**Open.**

1. What Radecki flies on Chel.
2. What Jastrow tells Arc, and on what terms.
3. Whether Libby's patience or his orders give out first.
4. Whether Cassie's daily beatings actually move the qualification list.

**Not added.** The Patreon and Discord blocks, the featured-novel promotion, the author's note, and the cast list's jokes.

## 42. Chapter 66 (Espionage), checked

January 30, 2848, all of it off the record. The chapter's title is exact: an intelligence operation run by first- and fourth-year cadets against their own chief of maintenance, and the answer to the question ch. 65 posed is a machine nobody has seen.

**What it establishes.**

- **The Karabela** (`07-` §2). "A Kestrel K, or Karabela": a modified Kestrel A, set up for dog-fighting, **lasers instead of autocannons**, **MIRV** missiles, and the ablative entry tiles traded for **RSiNC ceramic plate**. Cassie's reading of the armour trade is the useful part of the chapter — on an airless moon entry tiles are ballast, and the substitute buys protection against autocannons and railguns without giving up anything against lasers or plasma.
- **MIRV behaviour** (`01-`). One launch becomes three independently targeted warheads; eight missiles become twenty-four; four volleys is "nearly a hundred missiles" from above, after which the lasers do the killing.
- **The limit of Jessica's access** (`22-cast.md`). Arc's judgement, not hers: Marlowe almost certainly knows which records have been opened and is looking the other way, which is a favour with a ceiling, and he will not spend it on a duel.
- **Jastrow's line** (`22-cast.md`). He will not brief against an opponent — "that wouldn't be impartial" — and still answers in a way he can defend: he inspects every machine that arrives, "hypothetically speaking". It is the cleanest statement in the book of a man helping without lying.
- **The telepathy law** (`species/leshii.md` §3). The senate is still writing the rules on LeShaii telepathy, and the Na'xir attack has delayed the timeline — which is why C'rise can do this at all, and why Arc's objection has to be moral rather than legal.
- **The campus's industrial half** (`12-` §6). South of the dormitories: fenced hangar bays, testing fields, landing pads, munitions warehouses — "more like an industrial complex than a college".

**Matched already, and left alone.** C'rise's species and her inability to take lace (`22-cast.md`, `species/leshii.md`); Jessica's drones and taps (`22-cast.md`); Jastrow's authority (`12-` §6); Sync (`19-` §6); the south peninsula (`04-`); chaff and flares (`07-`); Kotetsu's ultrasonic claws (`07-`, `09-`); the workbook's Kestrel K row (`12-` roster).

**Judgement calls.**

1. **The Karabela is recorded from the prose, with the workbook split named.** The workbook's `fs3-kestrel-k` is an 80 t machine with 32 SRMs, vectoring thrusters and 10 g; the prose has lasers instead of autocannons, MIRV racks and RSiNC plate. Standing rule applies: the stat block stays as it is, the divergence is written down, and the next equipment pass rules on it. It is also possible the workbook's entry is a different build under the same letter — that is one of the possibilities the note leaves open.
2. **"Nearly a hundred missiles" is kept as Arc's arithmetic, not as a firing table.** Eight launchers, three warheads, four volleys is his estimate; the docs give the mechanic and his figure, not a new salvo rule.
3. **RSiNC is spelled as the prose spells it** in the new row, and the existing armour table's `RSiNC` entries are untouched.
4. **C'rise's method is recorded as surface reading.** She catches what a direct question makes him think; she is not described as extracting anything buried, and the docs do not upgrade her.
5. **Jastrow's suspicion is left as a detail, not a plot.** He looks at C'rise twice; the docs note it in the log and do not assert that he knew.
6. **The ethics are logged as Arc's, not the book's verdict.** He decides he can live with it; the docs do not adjudicate.

**Open.**

1. The Karabela's true missile load.
2. What goes in *Lady Ren*'s free hand.
3. Whether Jastrow reports the conversation.
4. Whether Libby's "awfully close to insubordination" becomes anything on the record.

**Not added.** The Patreon and Discord blocks, the featured-fiction promotion, the author's note, and the cast list's jokes.

## 43. Chapter 67 (Osprey), checked

January 30 and February 7, 2848. The court martial closes, a patrol opens, and the book's two hardest-working supporting characters — Abioye and Natalie — get their first proper use.

**What it establishes.**

- **Khan's sentence** (`12-` §6, `22-cast.md`). Expelled and separated from imperial military service "for psychological reasons"; no confinement and no less-than-honourable discharge, but a lifetime ban and a fine "equal to the imperium's investment in his neural lace". The panel also enters its opinion in the personnel files of **Libby and Iyer**: Khan should never have been in that cockpit. It is the first judicial outcome in the sweep with a shape the docs can cite — a finding, a sentence, and a precedent that blame spreads to the supervisor.
- **The Osprey patrol** (`12-` §3). Four machines with numbers: Christina One, Semirye Two in the Culverin, Arc Three, Pika Four, marching Outrider–Tyros–Culverin at eighteen kilometres an hour. The docs had the academy's patrol practice but not a named squad with an order of march.
- **Abioye's standing** (`22-cast.md`). The beard is the joke and the point: a duke's son with every genetic modification already bought can treat the merit system as "a twenty millimeter shell does to an ant", and has a place waiting in his father's guard at Volans. He came back to finish what he started, and for Ireti.
- **Abioye's reading of the Karabela** (`22-cast.md`, `07-`). Not tactically new, but canonically the best analysis in the book: armour instead of thrusters, missiles instead of accuracy, "the choices of a man who is, fundamentally, afraid".
- **The qualifier's shape** (`12-` §6). A three-hour timer, and a pass two minutes inside it, is a concrete measure of what "qualified" costs.
- **The right arm** (`07-`, `02-`). Rebuilt from scratch by Natalie's crew, tested for motion and function, with the blades magnetically locked to the shoulders — the repair is now on the record as a rebuild, not a patch.

**Matched already, and left alone.** Fortin's Outrider and her command (`22-cast.md`, `12-` §3); Pika (`22-cast.md`); the patrol burden and southern terrain (`12-` §6, `04-`); the court martial's panel procedure (`12-` §6); the lace as a capital investment and the ch. 67 fine (`19-` §3); Volans and the Taiwos (`11-` §2); *Lady Ren*'s blades (`07-`).

**Judgement calls.**

1. **The fine is recorded as a fine, not as a debt schedule.** "Equal to the imperium's investment in his neural lace" is the only figure canon gives, and the docs keep it in those terms — `19-` §3 already refused to invent a credit price, and that refusal stands.
2. **Libby gets a clause, not a chapter.** The panel's opinion in her file is a fact about the case; the docs do not turn it into a finding against her competence.
3. **Semirye is introduced with what the chapter shows** — third class, Culverin, Christina's roommate, the bob — and her later concussion (ch. 70) is left to that chapter.
4. **The dormitory night is logged, not narrated.** Two people arrange two hours; the docs record the arrangement, the morning, and Jessica's line, and nothing else.
5. **"Quantity is a quality of its own" is quoted as Abioye quoting Stalin.** Arc's objection to the attribution is kept, because it is characterisation, not a correction.
6. **Eighteen kilometres an hour is recorded as the Culverin's limit**, not a general patrol speed.

**Open.**

1. What Osprey finds on the south coast.
2. Whether a separated cadet's fine can be collected at all.
3. What the file entry does to Vijay's career.
4. Whether Abioye's guard posting at Volans takes him out of the war.

**Not added.** The Patreon and Discord blocks, the featured-fiction promotion, the author's note, and the cast list's jokes.

## 44. Chapter 68 (The Trail), checked

February 10 onward, the first two days of the Osprey patrol. The chapter's real work is done sitting down: three candidate battlegrounds, argued over ration pouches, before the jungle interrupts.

**What it establishes.**

- **The three Chel sites** (`04-` §2). Each has a stated rule, which is what makes them usable rather than scenery. The **Great Polar Fault** is a four-hundred-kilometre canyon three kilometres deep, opened about forty years ago by a meteor, unstable enough that missiles may be banned on it, and narrow enough that there is no indirect fire. The **Astra Resources bastnäsite mines** are two hundred metres of tight shafts and pits where nothing but a bunker-buster or a warhead reaches the bottom, and the commandant will not licence either. **The Deeps** are unmapped gaps between huge rock faces where "who knows where the two of you end up" — the only site neither side can prepare for.
- **Astra Resources Corporation** (`09-`). A mining house, not a 'Mech builder: yttrium out of bastnäsite, for the comms in imperial machines, abandoned about a decade before the chapter. It needed its own row because **Astra Labs** already has one and they are not the same company.
- **Osprey Actual** (`12-` §3). The callsign the squad leader answers to, and the patrol's standing routine: fire doused with repellent, netting over the bags, four watches with the experienced pilots in the middle.
- **Pika** (`22-cast.md`). His chapter. The mining reports, the briefing, and then the tackle: rifle abandoned, arms spread, a Tyro at a full run into a cornibus's chest.
- **The Culverin's failure** (`22-cast.md`). Unlocked feet, a shoulder pod firing inside its arming range, and estuary mud — three small mechanical facts that add up to forty tons on its back.

**Matched already, and left alone.** Spiked-terror behaviour (`06-`); zombie flies, leatherbacks and death-root (`13-`); the Broadleaf rifle (`07-`); the Culverin and Outrider (`02-`, `12-`); the southern estuaries (`04-`); the duel's ground rule (`11-` §4).

**Judgement calls.**

1. **The three sites are recorded as terrain notes, not as new tiles.** `04-` §2 has a deliberate nine-type set with a note explaining why the defile from ch. 55 is *not* a tenth; the Chel sites go in the same way, as the argument for a Chel-surface set later, with their rules attached.
2. **The chapter's own tactical claims are kept as claims.** "No indirect fire" and "nothing but bunker-busters" are what the mining briefs and Pika say, not physics the docs assert.
3. **Astra Resources is not merged with Astra Labs.** Two names, one shared word, no chapter connecting them; the row says so explicitly rather than guessing.
4. **The watch rotation's motive is left as Arc's suspicion.** He reinterprets Iyer's arrangement; the docs record the arrangement and the doubt, and do not upgrade it.
5. **The tackle is described, not statted.** No charge bonus, no ramming rule, no collision damage: a Tyro ran into a beast and carried it off.
6. **Rations stay colour.** Leatherback stew and the lemon-pepper red sail go in the log because they characterise Pika and the academy's local-meat experiment, not because the docs need a food table.

**Open.**

1. Which site Arc picks.
2. Whether Semirye is injured.
3. How the cornibus fight ends.
4. Whether the local-meat substitutions become permanent.

**Not added.** The Patreon and Discord blocks, the featured-fiction promotion, the author's note, and the cast list's jokes.

## 45. Chapter 69 (Two Meetings), checked

February 10, 2848. Two conversations in one afternoon, and the rare chapter where the academy's administration is the best material in it.

**What it establishes.**

- **The qualification list** (`12-` §6). Fourteen classmates beaten, each one coached afterwards, and **Ana Va'ai** petitioning the commandant for merits on Cassie's behalf. Libby's order is neither alphabetical nor by grade: it favours cadets already requested for patrols, and it puts the best grade in the course last. Asked which factor did that, he asks to speak in private.
- **Marlowe's ruling** (`12-` §6). "No special treatment" means no favours *and* no penalties: "this cadet shall not be penalized for the mere fact of her birth". The remedy is administrative and cheap — make the fifteenth a test day, a Saturday, with a Saker overhead and the commandant handling traffic, because bumping the rest of the year is not acceptable.
- **Libby's case** (`22-cast.md`). Stated properly with permission, and better than a caricature: succession, institutional exposure, squad-mates' safety and careers, the bodyguard, and the impossibility of a squad leader holding ground against a possible empress.
- **Yarborough's mission** (`22-cast.md`, `11-` §4). The dead drop, the recording, the expected second offer on Chel, and the two things Terra actually wants: a refusal, and Arc winning "convincingly, while leaving the senator's son alive". The impeachment is Cassie's guess and is not denied.
- **Intelligence shielding** (`19-` §5). The chapter's most reusable fact for the tabletop and for any AI scene: after the meeting Lyra can say someone was present and that words were exchanged, and cannot produce a syllable or an image. Jessica's version is that nothing "manufactured or programmed in the imperium" records them.

**Matched already, and left alone.** Marlowe's faculty briefing (`22-cast.md`); Libby's runs (`12-` §6); Ana (`22-cast.md`); Karisa's war room and Jessica's scanner (`22-cast.md`); Yarborough and Void Skimmer (`11-` §1); Lipień (`11-` §1); Radecki's offer (ch. 64); the shackling backdoor (`19-` §5); Sakers (`07-`).

**Judgement calls.**

1. **This chapter answers ch. 65's open question about Libby.** The suspicion that he was stalling is now canon, and the log for ch. 65 stands as written — it was an open question when it was recorded, and the answer is filed here rather than backdated.
2. **The fourteen is recorded as a count at this date, not a running total.** The number is what Marlowe says on the tenth; chapters after this one may move it.
3. **Marlowe's ruling is logged as a policy statement, not a regulation.** The docs do not write a "no penalties" rule into the academy's establishment; they record what the commandant said and did.
4. **The intelligence shielding is recorded against the existing classified-material limit**, because the mechanism is the same one ch. 74 uses from the other side; no new trait or modifier is invented for it.
5. **The impeachment stays a guess.** Cassie infers it, Yarborough neither confirms nor denies, and the docs keep it as her reading.
6. **Yarborough's manner is not moralised.** She is pleasant while discussing whether Arc lives; the log records the manner and leaves the judgement to the reader.
7. **The g-force modification line is kept as a character fact.** It is the only academy benefit Cassie actually wants, and it says something about how she was raised.

**Open.**

1. What Yarborough says to Arc, and what he does with it.
2. Whether the second offer comes, and whether Lyra can record it.
3. What passes between Marlowe and Libby after Cassie leaves.
4. Whether the fifteenth qualifies her.

**Not added.** The Patreon and Discord blocks, the featured-fiction promotion, the author's note, and any invented detail about the dead drop's location or method.

## 46. Chapter 70 (Carried), checked

February 10, 2848, the estuary and a sea-cliff. The pay-off of a seed planted in Hard Burn, and the first chapter where the squad's survival depends on cadet first aid rather than on 'Mechs.

**What it establishes.**

- **The sting and the eggs** (`13-`). A zombie fly's sting goes through a jumpsuit and plants eggs in the muscle beneath. They have to be cut out; they are slippery enough to slide deeper on a failed grip, which is what turns a field procedure into a slow, widening incision. Chitosan closes a wound with eggs still inside it, which is the chapter's actual cliff-hanger.
- **The field trauma kit** (`07-`). Disinfectant swabs, a utility knife, thumb forceps, chitosan spray, bandages — and a procedure described closely enough to be recorded as canon method: incise, spread, pinch out, wipe, close. It is now the most detailed medical passage in the sweep.
- **The emergency release** (`12-` §3). A manual code typed at the hull, deliberately slow and deliberately not remote, because a remote input can be cracked by an enemy. Good, hard, unglamorous engineering detail, and the sort of thing a scenario needs.
- **Semirye's concussion** (`22-cast.md`). Uneven pupils, confusion, in and out; the ejection seat's neck braces and her helmet did their job. "She's got hurt again" makes it a repetition, not an accident.
- **Pika's carry** (`22-cast.md`). Thirty-five tons of Tyro, a fireman's carry up a rope ladder, one rung at a time, with the swarm coming over the water.

**Matched already, and left alone.** The spiked terror as patrol quarry (`06-`, `12-` §6); zombie flies and their habits (`13-`); Vogel's lecture (`22-cast.md`); the CO-4 (`07-`); the Culverin and Outrider (`02-`); the Tyro's ladder (`07-`); Sakers (`07-`, `12-`).

**Judgement calls.**

1. **The surgery is recorded as method, not as a mechanic.** There is no "field surgery" check, no dice, no infection timer: the chapter narrates a procedure and the docs keep it as procedure. Anything mechanical would be invention.
2. **"At least one egg" stays at least one.** Neither Arc nor Christina knows how many are left; the docs say what the characters know.
3. **The emergency release is recorded without inventing a device.** The code is manual and typed; nothing is said about who holds the code, and the docs do not guess.
4. **Zombie flies are not restatted.** The laser behaviour — dozens burned per shot, most disintegrating — is added as a fact about shooting them, not as a new damage rule against swarms.
5. **The abandoned Culverin is left abandoned.** The docs note it in the log and do not assert that it was recovered.
6. **"She's got hurt again" is quoted, not explained.** The earlier injury is not identified here, and the docs do not go looking for it in this chapter.

**Open.**

1. The egg left inside Pika.
2. Semirye's condition when she wakes.
3. Whether the Culverin is recovered.
4. Whether the rescue arrives before either of them gets worse.

**Not added.** The Patreon and Discord blocks, the featured-fiction promotion, the content warning, and the author's note.

## 47. Chapter 71 (The Dark Jungle), checked

Night of 10–11 February 2848. The quiet chapter after the action, and the one that turns a monster encounter into a duty question: a patrol commander hiding a concussion to save a classmate's career, and a first year going alone into the jungle for a plant.

**What it establishes.**

- **The suns have names** (`04-` §4). **K'in**, orange, and **Neto**, red, with a colour cast that makes Vidako's sea wrong to a cadet raised under one yellow star. This is the first time the binary is named anywhere in the capture, and it is recorded as names and colours only.
- **Chel is in that sky** (`04-` §4). A crescent sliver overhead at night, which means a disc, which means it is close. Every earlier use of "Chel" in these docs — the duel ground, Radecki's estate, the sites in `04-` §2 — still reads correctly; what is new is that Chel is a body you can see from Vidako.
- **Deathroot is medicine** (`13-`). The bright red flowers are what a tree cat chews after a zombie-fly sting, and in the bloodstream they kill the eggs. This is the chapter's real gift: a plausible, non-magical answer to the egg problem that was set up in ch. 39 and paid off in ch. 70.
- **Deathroot is also spike** (`07-`). The same plant, processed, is the street drug. The chapter states the relationship through Pika recognising it, and through Arc's warning that leftovers must not come back to the academy.
- **The cost of an evacuation** (`12-` §6). Christina's whole case, in her own words: a medical board, weeks or months off patrols, probably out of the simulators, possibly a year to make up, "if they let her come back at all", and the phrase **medical discharge**.
- **Semirye's history** (`22-cast.md`). A concussion last spring, and a childhood crash that nearly cost her the neural lace. It makes the current injury a pattern and the concealment a real gamble rather than a whim.
- **Pika's request** (`22-cast.md`). Shoot me if it reaches my brain. Arc says "Sure" and Iceni calls it a lie.
- **Iceni's route log and arithmetic** (`19-` §4). The AI's record of ground covered is what makes the night errand possible, and it is the AI, not Arc, that knows how many leaves a tree cat eats.

**Matched already, and left alone.** The BA-50 flechette rifle (`07-`); the ISR pouch and its flameless heater (`07-`); the zombie fly, the tree cat and its death-root habit (`13-`); spike (`07-`); Culverin and Outrider (`02-`); the Saker and the academy's reach (`07-`, `12-`); Tycho Hall and the four-year course (`12-` §6).

**Judgement calls.**

1. **K'in and Neto are recorded as names and colours, nothing more.** The chapter does not say their spectral classes, and `04-` §4's distribution table is a design argument, not a claim about Vidako. No attempt is made to slot the system into it.
2. **Whether Chel is Vidako's moon or a companion planet stays open.** The chapter says a crescent sliver; the docs say a body close enough to show a disc, and stop there.
3. **Deathroot's two descriptions are both kept.** Ch. 71 has bright red flowers shaped like jagged blades; chs 101 and 112 have saw-toothed leaves and buds. Recorded as one plant described at different stages rather than one of them being corrected.
4. **The dose is a cat's dose.** Two or three leaves is what a tree cat eats; six is Arc's extrapolation for a larger body. The docs keep the distinction, because it is the difference between canon and a character's guess.
5. **Spike and deathroot now cross-reference each other.** Raw plant in `13-`, processed drug in `07-`, each pointing at the other, because readers will look in both places.
6. **"Medical discharge" is quoted, not defined.** Christina uses the phrase; nothing in the chapter establishes it as a formal finding, and the docs say so in the open list rather than inventing a regulation.
7. **The unlawful-order thought stays private.** Arc thinks *unless those orders are unlawful*, and the docs record that he thought it, not that the order was in fact unlawful. No regulation is invented to settle it.
8. **No mechanics were added.** No egg timer, no addiction penalty, no "field medicine" skill. The chapter supplies narrative cause and effect, and the docs keep it there.

**Open.**

1. Whether the egg hatches.
2. Whether Pika can stop taking the flowers, and what the withdrawal would look like.
3. Whether Christina's order is judged — and by whom — once the squad is back.
4. Whether the Culverin is recovered.
5. Whether a dose of the raw flowers is an intoxicant in game terms, which `07-` already lists as an open question about spike.
6. Whether Chel is moon or planet.

**Not added.** The author's note (a reader's tweezers suggestion and a mis-scheduled chapter), the promotions and the content warning. The note's correction to ch. 70 is already reflected in how that chapter reads: the capture has Arc using thumb forceps, not fingers.

## 48. Chapter 72 (Duty), checked

Dawn 11 February to the return on the 12th. The chapter the sweep has been building toward since ch. 67: a cadet decides his commander is endangering the squad and takes her command off her in front of everyone, then has to live inside the system he has just invoked.

**What it establishes.**

- **Relief of command** (`12-` §6). A subordinate may relieve a commander whose judgement is compromised — Arc's phrasing is "my obligation" — and the handling is concrete: the relieved officer is disarmed, kept away from the ladders, allowed to eat and tend a casualty, and reported over the net as "relieved of command". Arc expects "a disciplinary hearing, at least, if not a court martial or two".
- **The ladder above the panel** (`12-` §6). Hearing or full court martial, at **Commandant Marlowe**'s and **Rear Admiral Townshend**'s discretion; a **judge advocate** assigned; the **right to silence** available and used twice on the page; and Courtenay named as the advocate Arc asks for.
- **The Saker as medevac** (`07-`). Four at once, each slung for a 'Mech beneath, medics aboard under the fleet physician, two aircraft straight back to Academy Hill, one to collect the Culverin, one to tow the Tyro.
- **The command net** (`12-` §3). "Osprey Three calling base"; base asking after Osprey Actual; the operator requiring the relief to be said twice before acting.
- **Libby** (`22-cast.md`). The interrogation, the Outrider flown home by an instructor who can fly anything, the pound cake, "you can't hesitate to do the hard things", "I think you have potential, son", and the promise to request Courtenay.
- **Seung** (`22-cast.md`). "Since yesterday? Then why didn't you call it in yesterday?"
- **Pika** (`22-cast.md`). Awake, armed, dilated, hearing half of it.
- **Iceni** (`19-` §4). It is the AI that names the justification for relief, and the AI that pushes when Arc hesitates.

**Matched already, and left alone.** The BA-50 (`07-`); the Saker's five hours (`07-`); the Osprey callsigns (`12-` §3); the ch. 43 court martial and the panel (`12-` §6); Seung, Libby and Courtenay's existing rows (`22-cast.md`).

**Judgement calls.**

1. **The relief is recorded as procedure, not as a rule with numbers.** The chapter gives the obligation, the handling and the paperwork; the docs record those and add no check, no authority rating, no dice.
2. **The right to silence is recorded as a right, without inventing its basis.** Christina and Arc both invoke it; nothing says where it comes from, and the docs do not supply a statute.
3. **"Might be a disciplinary hearing, might be a full court martial" is quoted whole.** Libby is guessing at the discretion of two senior officers, and the docs keep the uncertainty rather than picking one.
4. **Courtenay's conflict is flagged, not resolved.** He briefed the prosecution in ch. 67 and Arc asks for him as his own advocate in ch. 72. That is a real question about the academy's legal practice, and it goes to the open list rather than being smoothed over.
5. **Libby's "one doctor" stays unnamed.** The line is "I think maybe I know one doctor who needs to keep her trap shut about those flowers next year" — Vogel lectured on the eggs, Seung runs the infirmary, and the chapter does not say which. Recorded as ambiguity.
6. **Pika's condition is Arc's reading, and is labelled as such.** Dilated eyes, swaying, hearing half of what he is told — "he thought", in the text.
7. **No charge is named.** Arc is taken by military police at the hangar; nothing in the chapter says what he is held on, and the docs do not invent one.

**Open.**

1. Hearing or court martial, and the finding.
2. Whether Courtenay can act for Arc at all.
3. What Arc is charged with, and who holds him.
4. Which doctor Libby means.
5. Whether Christina's hearing is separate, and what happens to her Outrider and her place on patrols.
6. Whether the Culverin comes back intact from the fourth Saker's errand.

**Not added.** The author's note, the promotions and the content warning. Arc's rifle handling and Libby's piloting are recorded as conduct and skill, not as statlines.

## 49. Chapter 73 (Riptide), checked

Tuesday 11 February, Cassie's side of the same day ch. 72 spends on a sea cliff. A training chapter that carries more canon than its shape suggests: a new enemy machine, a new weapon, a new room in the academy, and the numbers that make a marine fight different from a land one.

**What it establishes.**

- **The Riptide** (`07-`). 190 tonnes, "as much an armored submarine as a mech", two arm-mounted plasma cannons that are scaled-up IMT Plasma Accelerators, four anti-air missiles behind hull hatches, and enough firepower to wreck a Tyro in one volley. The only counter the cadets find is to close inside the missile's arming envelope.
- **The Broadleaf Arms 30mm rifle** (`07-`). Seven barrels, four thousand rounds a minute theoretical, twelve hundred carried, four kilometres rated against the CO-4's twelve — and a recoil that nearly throws a Tyro off course.
- **Super cavitation rounds** (`07-`). The reason a marine fight is a ballistic fight: lasers diffuse in water, and these rounds do not.
- **Tyro emergency oxygen** (`07-`). Five litres of liquid oxygen and a converter rated for forty-eight hours, sealed inside the machine. It explains why the Tyro is watertight at all.
- **Marine operations** (`12-` §6). Kekoa's strategic argument — everything needs water, so wars will be coastal — and the exercise that teaches it: four squads, four islands, one Riptide each, long-range missiles removed.
- **Bachman Training Center** (`12-` §6). The hall and the catwalk named as the place the simulators live.
- **The Pulsar** (`22-cast.md`). Fifty tonnes, four metres taller than a Tyro, crystals grown through the armour, integrated vectoring thrusters, and a hull that amplifies the pilot's range a thousandfold. The most detailed LeShaii machine the sweep has had.
- **The news arrives** (`22-cast.md`). Yarborough tells Cassie what ch. 72 showed: four Sakers, two back with wounded, one cadet in custody, Arc and Libby walking home.

**Matched already, and left alone.** The Bachman hall, the pod display and the countdown (`20-`); sonic claws (`07-`, `09-`); the plasma blade and the IMT accelerator (`07-`, `09-`); the drop pack (`07-`); the CO-4's range (`07-`); the Saturday test (`12-` §6); Yarborough's access (`22-cast.md`).

**Judgement calls.**

1. **The Riptide is recorded, not statted.** Mass, armament and behaviour as the chapter gives them; no armour value, no damage track. Whether the simulator's Riptide is a faithful model of a real one is an open question, not an assumption.
2. **The mass arithmetic stays dialogue.** "Fifty tons" and "thirty-five" are Rain's and C'rise's running sums against four Tyros and a Pulsar; the docs quote the sums rather than making them a rule.
3. **The thousandfold amplification is recorded as stated.** Five or six metres to five kilometres is C'rise's own illustration. Turning that into a tabletop range would be a rules decision nobody has made.
4. **The crystals' function stays unknown.** Lyra says plainly that she has no idea what a resonating crystalline structure does, and the docs do not supply an answer.
5. **The 30mm rifle's four kilometres is not written over the statted three.** `07-` §10 now carries the question of whether they are the same weapon or two models.
6. **The forty-eight hours is an emergency reserve.** The text rates it for failed oxygen extraction or being submerged; the docs do not turn it into a dive endurance.
7. **The missile question stays open in the text.** Cassie does not know whether Vee or C'rise drew two missiles; the chapter's cast list says Vee, and the docs record both the uncertainty and whose answer that is.
8. **The chronology is recorded, not repaired.** Ch. 73 is dated 11 February and describes the Sakers leaving "this morning", while ch. 72 has the wounded flown out the same day and the march home finishing "the next day". The two accounts are compatible if Yarborough is speaking on the 11th; the docs note the overlap instead of moving a date.
9. **Lyra's suspicion about punishment is labelled as suspicion.** Nothing in the chapter confirms that Libby is in trouble with anyone but his own conscience and his commandant.

**Open.**

1. Whose navy fields a Riptide.
2. Whether the exercise was designed to be unwinnable.
3. Whether the 30mm rifle supersedes the statted 3 km weapon.
4. Whether Libby's absence has a disciplinary cause.
5. What Yarborough's "everything we talked about" now amounts to.
6. Whether the Pulsar's amplification has limits the simulation did not model.

**Not added.** The author's note, the promotions and the content warning. Kekoa's grin and Yarborough's heels are characterisation and stay in the log.

## 50. Chapter 74 (Command), checked
 12 February, the day after ch. 73, and the sweep's first chapter set entirely in an office. What it carries is procedure and politics rather than equipment: the charge sheet, the ladder above the commandant, the machinery of Imperial Intelligence in a room, and the one line that explains why a shackled AI is trusted with anything at all.

**What it establishes.**

- **The formal notice of allegations** (`12-` §6). Three named charges — absence without leave, leaving his post as sentinel before being relieved, and wrongful use and possession of deathroot flower — plus the standing rule that any relief of a superior convenes a hearing on whether the relief was appropriate. Read by the commandant in her own office, with the right to counsel stated and an academy judge-advocate provided.
- **The inquiry ladder** (`12-` §6). A judge-advocate presents evidence to the commandant; the commandant recommends to the superintendent, Rear Admiral Townshend, as between court martial, academy disciplinary hearing, and dismissal of some or all allegations; "several weeks" to assemble. Interim status turns on the charges, not the evidence: no violent crime alleged means no detention, classes attended, patrols barred, weekend passes refused.
- **The military police** (`12-` §6). Fleet blue under a black armoured tactical vest lettered MILITARY POLICE front and back, sidearm holstered, two escorts at a cadet's shoulders through the middle of campus.
- **The counter-surveillance device** (`07-` §1). White noise against audio-recording, jammers against transmissions, and a charged LeShaii crystal against telepathic observers, in one pocket unit.
- **Telepathy past a block** (`05-` §3). C'rise reaches Arc after the school network is cut off from his AI: faint, echoing, partly in a language he does not know, painful to hold, and not to be fought.
- **Classified notice as AI paperwork** (`19-` §4). The acknowledgement form confirming Arc understands the classification goes to Iceni, who also cannot see the officer in the room.
- **Imperial Intelligence at work** (`22-cast.md`, `11-`). Yarborough's rank and director are named, the senate committee is stated as the prize, and the emperor's command is given in his own name: win decisively, and leave Radecki alive.
- **The egg outcome** (`13-`, `06-` §8). Two eggs, both dead, toxin in the leaves; Pika at 136 kg and Alu'kan.

**Matched already, and left alone.** The court martial and panel (`12-`, chs 63, 67); the relief of command and its consequences (`12-`, ch. 72); Arc in military police custody (`12-`, ch. 72); Courtenay's request (`12-`, `22-cast.md`, ch. 72); the AI backdoor (`19-` §5, ch. 69); Chel (`11-`, chs 64, 135); the Radecki committee seat (`11-`, chs 38, 69); LeShaii crystals (`species/leshii.md`); the death root and zombie fly eggs (`13-`, chs 70–71).

**Judgement calls.**

1. **Allegations are recorded as allegations.** Nothing in the chapter finds any of the three charges proved, and the docs say "allegations" every time.
2. **"Sentinel" stays a post.** The word occurs once in the whole capture, in the charge sheet. It is not promoted to a rank, a branch or a unit.
3. **The 136 kg is a records figure, not a mass table.** C'rise reads it off Pika's file; the docs quote it and do not re-derive any chassis or species weights from it.
4. **Two eggs are not reconciled with one.** Ch. 70 leaves one egg in him and ch. 74 removes two, both dead. The count is recorded in both places and neither chapter is corrected.
5. **The jammer is equipment, not a species trait.** `07-` §1 carries the device and `05-` §3 points at it; the LeShaii doc keeps the crystal as their technology.
6. **Tierny is a variant, not a correction.** ch. 74's single line spells the name Tierny where the cast list has Tierney; the docs keep Tierney and record the variant, as with every other spelling split.
7. **Void Skimmer's title and rank are kept apart.** Director of Imperial Intelligence here, Rear Admiral at Bian in ch. 138. Neither is treated as an error against the other.
8. **Yarborough's instruction is political, not a rules change.** The emperor requires the duel to be fought and won; nothing about the duel's terms, ground or conduct changes, and the academy retains punishment.
9. **The crowd at the steps is characterisation.** DeVault's frown, Cal's disapproval, Kievit's swivel, and the colour of the MPs' uniforms stay in the log unless a doc has a use for them. 10. **The Luna transfer stays a road not taken.** It is Arc's own reflection, not a plot thread, and no doc assumes he could have taken it.

**Open.**

1. What the initial inquiry finds, and which of the three routes Marlowe recommends.
2. Whether Courtenay can act for Arc after briefing the prosecution at ch. 67.
3. Whether two eggs correct ch. 70's one, or describe a second sting nobody saw.
4. Whether the academy's discipline is independent of Imperial Intelligence in practice.
5. Whether 136 kg is ordinary for an Alu'kan, or Pika is simply large.

**Not added.** The author's note, the Patreon and Discord blocks, the featured-fiction advertisement and the content warning. The cast list's jokes are annotation and are named as such in the log rather than quoted into the docs.

## 51. Chapter 75 (Choosing the Battleground), checked

12 February, the evening of ch. 74, and the chapter that makes the duel concrete: a ground is chosen, a drug is costed, and the academy's own disciplinary practice is described by a cadet who has watched it work. It also supplies the first real price paid for the counter-surveillance device of the chapter before it.

**What it establishes.**

- **The ground** (`04-` §2, `11-`). Arc picks **the Deeps** from the three Chel sites of ch. 68 and sends the choice through Pika to Radecki's second and to the commandant. The reasons are tactical and stated — the Fault lets a Kestrel shoot down from above, the mines are mapped and studyable, the Deeps force contact and defeat pre-planning — and Pika's warning is recorded with them: unmapped fissures, unknown depth, both pilots potentially trapped.
- **Deathroot withdrawal** (`07-` §5). A named syndrome with named signs: irritability, tremors, diarrhoea, nausea, difficulty sleeping, and an **imperial standard week** in the infirmary, on Doctor Seung's diagnosis.
- **The infirmary** (`12-` §6). Two-bed wards with a curtain, an IV, a tray, and **two visitors at a time**.
- **Academy confinement** (`12-` §6). It "hardly ever" confines: it is a school, not a military detention facility, and imprisoning a cadet would mean moving them off campus. Being allowed the simulators and classes is read as a good sign; the offences that fill the procedure are fighting, cheating and drunken weekend trouble.
- **Relief of command, from a peer** (`12-` §6). Dead, unconscious or a psychotic break, and always a hearing.
- **Semirye's fear** (`12-` §6, `22-cast.md`). Release for medical disability, and Pika's belief that she has had more concussions than she has admitted.
- **The eggs** (`13-`). Kept in a stoppered test tube as evidence that the flowers killed them.
- **The jammer's cost** (`05-` §3, `22-cast.md`). A nosebleed, a headache and a dark quiet room for the psychic on the receiving end, and her own remark that nobody at the academy should have the technology to do it.

**Matched already, and left alone.** The roof and Karisa's arrangement (`12-` §6, ch. 47); the three sites (`04-`, ch. 68); the hearing's existence (`12-`, chs 72, 74); Semirye's concussion (`22-`, chs 70–71); Jessica's sweeps (`22-`, chs 44, 66); Yarborough's instructions (`22-`, chs 69, 74); Arc's restrictions (`12-`, ch. 74).

**Judgement calls.**

1. **The choice is recorded, not ratified.** Arc sends it; nothing in the chapter says the commandant accepts it, and `11-` does not assume she does. The question is filed in `04-` §8.
2. **Withdrawal is Pika's case before it is a rule.** One imperial week for one dose at one body weight; `07-` records the signs and the stay and does not generalise the duration.
3. **The state of war is Cassie's statement, not Vee's joke.** "The senate has approved a state of war" is recorded; "technically" and "nowhere near the front" are dialogue and are quoted as such.
4. **Cal's rule is a cadet's summary.** The regulation in `12-` is still ch. 72's procedure; his three cases are his own reading and are attributed to him.
5. **Abioye's years are a split, not a correction.** "almost four years here" against **Cadet Second Class** is recorded in the cast row and in the open list, and neither figure is adjusted to fit the other.
6. **The test tube is an object, not a policy.** Nothing says the academy keeps specimens; Pika keeps his own.
7. **The nosebleed is attributed to the crystal, and labelled.** C'rise does not say so outright; the inference rests on ch. 74's spike of pain and her own line about the technology, and the docs mark it as hers.
8. **Rain's feelings stay Arc's reading.** "a long-suffering wife or mother" is his description, and the question of reciprocity is left open rather than settled in the cast.
9. **Saturday is the 15th by arithmetic.** Ch. 73 dates 11 February a Tuesday, so Cassie's "qualification test on Saturday" is the moved date of ch. 69. The derivation is stated, not assumed.
10. **A doc error was repaired in `04-`.** The ch. 68 sentence about the three Chel sites had been inserted into the middle of ch. 55's defile paragraph, leaving "sheared rock" followed by a new paragraph and the rest of the sentence four lines below. The two are now separate bullets. That is a formatting repair, not a change to canon.

**Open.**

1. Whether the commandant can refuse the Deeps, having refused to licence the mines' weapons in ch. 68.
2. What the duel law's requirement that the ground be "reasonable" means for unmapped fissures.
3. Whether Abioye Taiwo is a fourth-year, or a second-class cadet speaking loosely.
4. Whether Semirye is released for medical disability.
5. Whether the week's withdrawal is general, or a function of Pika's size and dose.
6. Whether Rain's attention to Pika is reciprocated, and what Arc's reading is worth.

**Not added.** The author's note, the Patreon and Discord blocks, the featured-fiction advertisement, the content warning, and the cast list — which is the previous chapter's, pasted whole, stale jokes included.

## 52. Chapter 76 (Unit Twelve), checked

15 February, the Saturday chs 69 and 75 promised, and the chapter that pays off the qualification thread: the course ch. 37 described from the outside is flown from the cockpit, the princess is cleared to fly, and the academy's own record falls. It also supplies the first full picture of who stands at the foot of a cadet's machine.

**What it establishes.**

- **The result** (`12-` §6, `22-cast.md`). Twenty-seven minutes ahead of the mission clock and a **new academy record**, thirty-two seconds better than **Beecher Red Crest's**; "you're a Tyro pilot".
- **The patrol over the course** (`12-` §6, `20-` §6). A Saker aloft and a cadet-led patrol on the call sign **Sparrow Hawk Actual**, confirming on comms and taking command "in the event of an emergency". The testing cadet's own call sign stays **Mole Rat Actual**.
- **The pass mark, in the chapter's own words** (`12-` §6, §8). "A hit rate in excess of sixty-percent".
- **Unit twelve's fit** (`12-` §6, `07-` §1). A fuelled high-altitude drop pack, a plasma blade magnetically locked to each hip, and a BA 30 mm rotating autocannon instead of the standard laser rifle, chosen for rate of fire.
- **The course's mechanics from inside** (`12-` §6). Proximity-activated targets, a descent from the rim that trips several at once and confuses the automated scoring, shoulder tracers, and a final target marked a **Singularity Myrmidon**.
- **Speed under load** (`07-` §1). "Just under twenty-eight kilometers an hour" with a fuelled pack aboard, against ch. 37's 28.6 km/h.
- **The cockpit's furniture** (`07-` §1). A stock seat rather than a fitted one, a harness secured by hand, and ceramic plates telescoping inward to seal the machine.
- **A cadet's crew** (`12-` §6, `22-cast.md`). First-year tech students and a crew chief the student-leader picked, display-screen glasses, Guard vetting of every name, and a three-hour inspection of the machine.
- **An AI's alarm** (`19-` §4). Lyra protests a hundred-and-eighty-metre drop and is overruled, and is then the one calling the kills and the clock.
- **The spelling split** (`07-` §1). "Seven-barrelled" and "seven-barelled" in the same chapter.
- **The place** (`galaxy.ts`). The quarry charted as a battlefield site on Vidako IV.

**Matched already, and left alone.** The three-waypoint course and the quarry (`12-` §6, ch. 37); the sixty percent threshold and the Saker (`12-` §6); Mole Rat Actual as Libby's (`12-`, chs 29, 37); the moved date (`12-`, chs 69, 75); hangar 311 (`12-`, chs 36–41); the 30 mm rifle (`07-`, ch. 73); the drop pack (`07-`, ch. 62); the ejection seat (`07-`, ch. 37); the sim's limits (`20-` §4, ch. 62); Ramírez and Morrow (`22-cast.md`, chs 36–44); Arc's restrictions (`12-`, chs 74–75); Lyra's piloting (`19-` §4).

**Judgement calls.**

1. **The date is arithmetic, not a stamp.** The chapter opens "February 15, 2848" and calls it Saturday; ch. 73 dates 11 February a Tuesday, so ch. 75's "qualification test on Saturday" is the 15th and ch. 69's move is what put it there. Recorded as the moved date, not a new one.
2. **Hangar 311 is a number on a door, not an identification.** Ch. 76 says a hangar labelled 311 held Cassie's test machine; the docs record the number and file the question of whether it is Arc's hangar rather than deciding it.
3. **"In excess of sixty-percent" is a wording split.** Ch. 37 says a sixty percent hit rate; neither figure is adjusted, and `12-` §8 now carries the question of whether exactly sixty passes.
4. **Unit twelve is a training machine, not a new mount.** *Lady Ren* stays in 417 and nothing in the chapter gives Cassie a Tyro of her own. Her qualified status is recorded; her machine is not.
5. **The 28 km/h figure is a speed under load.** It corroborates ch. 37's 28.6 rather than correcting it, and `07-` states it as the pack's cost in speed.
6. **The Myrmidon is a target designation.** The course's last target is marked one; the chapter does not say the Singularity fields Myrmidons or that the academy expects them.
7. **Lyra's "panic" is Arc's reading.** The narration hears "a note of panic in the AIs mental voice"; `19-` attributes it to him rather than asserting an AI emotion.
8. **Red Crest's authority is scoped to the test.** A cadet leading a patrol over a qualification run takes command in an emergency; nothing generalises that to cadets commanding cadets elsewhere.
9. **The statue is an object, not a rule.** Sitātapatrā is recorded as Arc's gift carried in a pocket; no game effect is invented for it.
10. **The spelling split is recorded, not normalised.** "Seven-barrelled" appears in the loadout paragraph and "seven-barelled" in the sweep of the artillery position; both are quoted.

**Wiring check, the four layers.** The chapter's canon is now in every place it belongs, and the check was run rather than assumed:

- **Tacticalis (tabletop).** `12-` §6 gains the outcome, the patrol call sign and the crew row; `07-` §1 gains the pack's descent, the stock seat and the rifle's use; `20-` §6's call-sign gap now cites the canon call signs. No scenario was added: a qualification run is an academy test, not a Tacticalis engagement, and `01-` §4's scenarios are unchanged.
- **Videogame.** No entry was added, and none invented: ch. 76 already stands as the evidence in `20-` §4 for what a simulation cannot fake, while `16-`, the document that decides the video game, carries no per-chapter citations to extend.
- **Atlas.** `src/data/galaxy.ts` gains **the testing quarry** as a battlefield site on Vidako IV, south of San Teodoro, citing chs 37 and 76; `galaxy.test.ts` and the rest of the package suite pass with it (424 tests).
- **RPG.** Deliberately unchanged. The chapter adds no creature, people or kit the bestiary or codex carries; the quarry and the estuary are places, and places live in the atlas.
- **Code against docs.** Every stat key named in `02-`, `07-` and `12-` (92 distinct records) resolves to a name in the rules code, checked mechanically; the fleet, contact and RPG data tables were not touched by this chapter.

**Open.**

1. Whether a hangar labelled 311 is Arc's hangar or one of several carrying the number.
2. How a qualification run is scored when the course is taken out of order.
3. Whether exactly sixty percent passes, or "in excess of" means more.
4. What an academy record earns in merits, standing or patrol priority.
5. Whether the drop pack is a standard fit for a qualification run or a dispensation.

**Not added.** The author's note, the Patreon and Discord blocks, the featured-fiction advertisement, the content warning, and the dramatis personae's jokes.

## 53. Chapter 77 (Karabela), checked

15 February on Chel, the same day as ch. 76, and the first chapter from inside the duel's other side. It confirms the ground the commandant accepted, builds the station around it, and turns the ch. 75 question of who is planting what into an order with a supplier, a count and a method.

**What it establishes.**

- **The site is approved** (`11-` §4, `04-` §8). "Duel site confirmed and approved by the commandant. It's The Deeps" — not one of the mines. This closes the first half of `04-` §8's question; the "reasonable location" reading stays open.
- **Fleet Station Chel** (`11-` §3). Segmented into airlocked modules that each check credentials, about two hundred marines, six fusion reactors buried two hundred metres down and dispersed, oxygen held per compartment, and zero-g Kestrel storage in Hangar 2.
- **The wing** (`12-` §3, `22-cast.md`). Four pilots on Chel under Fletcher's squadron command: himself, Kitree, Naku and **Britta Lange**, the only one who is not his, from Terra.
- **The Karabela's camouflage** (`07-` §1). Three-tone grey air-brushed over black for optical camouflage, with Kitree's objection and Fletcher's answer. The 32 short-range missiles of the stat line are not contradicted.
- **The Radeckis' second offer** (`11-` §4, `06-` §8). A recorded commitment of support to a candidate of their choice before the next imperial election, held to be released at will; acceptance immaterial, because the duel supplies the scandal either way.
- **The marriage plan** (`11-` §1). Cressida unwed, and a match the family's service might buy.
- **The minefield** (`07-` §7.5). Two dozen mobile dual-activation mines from Astra Resources, proximity triggers plus a short-range ignition code, laid in pairs, weeks early, in the mapped chambers only.
- **Kitree's part in it** (`22-cast.md`). She is the one who will carry and lay them; she asks for a promise he will get out.
- **Fletcher's own reasoning** (`22-cast.md`). Marlowe's coming promotion, "no court martials" because of his father, Kitree as convenience, and children ruling as worth dying for.

**Matched already, and left alone.** The Karabela's mass and loadout (`07-`, ch. 66); Chel's quarries and the three sites (`11-`, chs 41, 43, 48; `04-` §2, ch. 68); Praetorian and clearances (`19-` §4); the press machinery (`11-` §4, chs 49, 64); Cressida (`11-` §1); the cast's earlier appearances (`22-`, chs 30, 38, 41); Astra Resources (`09-`); the mine rules (`07-` §7.5).

**Judgement calls.**

1. **The approval settles the ground, not the law.** `04-` §8's item is marked **partly answered**: the commandant accepts the Deeps, and what an unmapped site does to the "reasonable location" rule is untouched, because the chapter argues tactics rather than law.
2. **The naming split is recorded four ways, not resolved.** Ch. 77's body has **Naku** and, twice, **Naru**; its cast list has **Nalu**; chs 30 and 41 have **Nalu**; ch. 41's cast list has **Balu**. The cast row now carries all four and the docs use the body spelling for the chapter's own facts.
3. **"Dual-activation" is left unexplained.** The chapter gives a proximity trigger and an ignition code and does not say what the second activation is; `06-` §8 files the question rather than choosing.
4. **The mines are canon, the code is not.** `07-` §7.5 records the count, the supplier, the pair-laying and the mapped-chambers limit as canon, and states plainly that remote arming is a scenario rule the `mine` trait does not model and that mobility is a crew action rather than a stat.
5. **Britta Lange is a suspicion, not a finding.** Fletcher's reasoning is quoted as his; nothing corroborates it, and the cast row says so.
6. **Fletcher's "head of the squadron" is recorded as stated.** A second-class cadet with command overrides is what the chapter says; whether it is a cadet appointment or a staff one is filed open rather than explained.
7. **The marriage talk is his calculation.** Cressida's own view does not appear, and `11-` §1 attributes the plan to Tarquin's message.
8. **The Karabela's paint is not a rules effect.** `07-` records the camouflage as canon description; no modifier is invented, and the chapter does not claim one in play.
9. **The station's numbers are quoted, not derived.** Six reactors, two hundred metres and "nearly two-hundred marines" are the chapter's; nothing is rounded or extrapolated into a garrison order of battle.
10. **The atlas was extended, and an older error fixed with it.** Chel was charted only as a *site* on Vidako IV, which contradicted `11-` §3's canon that it is Vidako's moon. It is now a **moon body** of Vidako carrying Fleet Station Chel (moved off the planet) and **The Deeps** as a battlefield site. The chapter is what made the extension necessary — Chel is where the station and the duel are, and it was not on the chart as a place at all — and the old placement of the station stayed as a defect found on the way. The radius, the orbit and both new sites' coordinates are marked ours in the atlas text; the gravity is the canon sixth of a g.

**Open.**

1. Whether the mines are laid, and whether anyone sweeps the Deeps before the duel.
2. What "dual-activation" means — trigger plus code, or two independent triggers.
3. Whether Britta Lange is an imperial spy.
4. Whether the second offer reaches Cassie, and what she does with it.
5. Whether a cadet's squadron command is a cadet or staff appointment.

**Not added.** The author's note, the Patreon and Discord blocks, the featured-fiction advertisement, the content warning, and the dramatis personae's jokes.

## 54. Chapter 78 (Rear Admiral Townshend), checked

2 March 2848, and the chapter that turns ch. 74's procedure into a worked case. It prices a sentence, disposes of a charge, refers another cadet to a panel, and puts the duel on a calendar with the academy's own staff going along.

**What it establishes.**

- **The preliminary hearing's purpose** (`12-` §6). A recommendation to the superintendent; a same-day judgement means no panel is empanelled; a recommendation of court martial is the only thing that happens.
- **The relief recorded as justified** (`12-` §6, `22-cast.md`). On Libby's testimony about the refusal to call an evac and the reasons Arc could not call one himself.
- **Fortin referred onward** (`12-` §6, `22-cast.md`). Her allegations proceed to a full disciplinary panel for knowingly endangering two cadets.
- **The death root charge dismissed** (`07-` §5, `22-cast.md`). Two dead eggs, a blood concentration, years of unlicensable research, and Vogel's lecture substantiated by six witnesses and her own statement.
- **The sentence** (`12-` §6, `08-`). Two hundred and fifty demerits per charge, the semester's passes gone, five hours of walking tours per charge, approved by thumbprint.
- **The advanced survival course** (`12-` §6, §8). The institutional remedy, ordered rather than shown.
- **The duel's month and arrangements** (`11-` §4). Chel, May, quarters and hangars approved, the media in, Marlowe supervising from her cockpit and Seung's team along.
- **Townshend in person** (`22-cast.md`). The refusal to be leaned on by anyone, Portsmouth and the Victory, and the order to keep Arc's name quiet until May.
- **The AI's judgement** (`19-` §4). Iceni could have warned Cassie and chose not to.

**Matched already, and left alone.** Montalban Hall and the courts-martial room (`12-`, chs 63, 67); the inquiry ladder (`12-`, ch. 74); Courtenay (`22-`, ch. 74); the relief and the hearing it triggers (`12-`, chs 72–75); the eggs and the death root (`13-`, `07-` §5); Vogel (`22-`, ch. 71); merits and demerits (`08-`, chs 23, 26, 62); the working tour (`12-`, ch. 65); Radecki on Chel (`12-` §3, ch. 77); Yarborough (`22-`, chs 69, 74); Cassie's record (`12-`, ch. 76).

**Judgement calls.**

1. **The four officials are not a court martial panel.** Ch. 63's panel is eight officers behind a divider; ch. 78's preliminary hearing is the commandant, an instructor, a doctor and the superintendent at a table. Both are recorded as what they are, and the smaller body is not read as a change to the court martial.
2. **"The circumstances are notes" is a sentence, not a tariff.** The docs record the commandant's words, the figures she imposes and the open question of whether they are standard, rather than deriving a penalty table from one case. **External note (Discord, 16 September 2026):** the author answered a reader's suggestion that the intended word was "noted" with "Oh yeah should be noted". The docs keep the capture's "notes"; the confirmation is recorded here, not substituted into the quotation.
3. **The walking tours are the working tour under another name.** Ch. 65's merit-earning extra duty is the same practice; `12-` says so and gives ch. 78's hours rather than inventing a separate system.
4. **The dropped charge is a dismissal, not a precedent.** Townshend's reasoning is quoted and the institutional consequence recorded (Vogel, the write-up, the course); nothing is generalised into a rule about cadet medicine.
5. **The survival course is an order, not a fact.** `12-` and its open list say no chapter shows it running.
6. **The duel date is a month, not a day.** "This May" is recorded as May; no date is inferred from the calendar.
7. **Marlowe's presence is her own decision, reported as such.** It is not folded into the duel's procedure as a rule, because nothing says a commandant always supervises.
8. **Townshend's Portsmouth is Earth, not a colony.** The Victory and Nelson place Portsmouth on Terra; the docs do not move it.
9. **Iceni's silence is a judgement with an alternative.** She could have used Lyra and chose not to; `19-` records the line and marks it as her choice rather than as a capability limit.
10. **A stale citation was removed rather than renumbered.** `06-` cited ch. 78 for the Snarl extraction in its index and in a §7 scenario frame; the captured ch. 78 is this hearing, so the citation is gone from both and the question is filed in `06-` §8 rather than guessed at.

**The atlas, twice touched.** The two loose ends from the ch. 77 commit are closed here: the invented values are now labelled in the atlas itself — "The radius and orbit here are ours; the gravity is canon" on the Chel body, and "Coordinates are ours" on both new sites — and audit §53 no longer describes the change as a correction: it was an **extension** (Chel did not exist as a body at all) that happened to fix an old placement on the way.

**Open.**

1. What the full disciplinary panel does with Fortin.
2. Whether 250 demerits and five hours a charge is the standard rate.
3. Whether the advanced survival course is created.
4. Where the Snarl extraction chapter actually is.

**Not added.** The author's note, the Patreon and Discord blocks, the featured-fiction advertisement, the content warning, and the dramatis personae's jokes.

## 55. Chapter 79 (A Willing Foe), checked

May 2848, and the last quiet chapter before the duel: the semester, the dorm, a dinner, and the plan Arc has been building since the winter break, laid out on a professor's dining table.

**What it establishes.**

- **DeVault's household** (`22-`). First name Othniel, "Neil" since birth; Ruth, an editor at a press that specialises in histories; the apartment on the north edge of campus; the dinner and the toasts.
- **Room 207's arrangement** (`12-` §6). Delvin Beck's empty mattress pushed against Pika's and bridged, Cal's bunk moved, the Blood Hawk and the memoir on the second desk.
- **What a punishment march is** (`12-` §6, `07-`). Full uniform, BA-50 at the shoulder, the centre of campus, Saturdays — and cadets other than Arc walking them.
- **Unit twelve as Cassie's machine** (`12-` §6). Scratched by foliage on her first patrol.
- **The mess toasts** (`11-` §8, codex). A Royal Navy inheritance, a toast for every day, four of them named.
- **Red Sail** (`13-`). A native fish of the bay, cooked in place of tuna.
- **The Deeps' surveyed depth and who mapped them** (`11-` §4). About three hundred metres, close quarters, Alu'kan mining-corporation maps by way of Pika's relatives.
- **The practicum's threat set** (`20-` §3). Singularity mechs, xenobeasts, pirate rigs and a deliberately house-less duke's guard, refreshed with LeShaii front data every week or two.

**Matched already, and left alone.** Tycho Hall and room 207 (`12-`, chs 38, 47, 54, 65); the BA-50 (`07-`); unit twelve and the qualification trial (`12-`, ch. 76); Skuld and the simulation's rules (`19-`, `20-`); DeVault's transfer offer (`22-`, ch. 74); the Deeps approved as the ground (`11-`, chs 75, 77); Lady Ren (`12-`, ch. 77).

**Judgement calls.**

1. **The toasts are not filled in.** The chapter says a toast for every day but names four and assigns days to only two (Sunday, Saturday); the historical week's order is not imported into the docs or the codex.
2. **Othniel and Neil are both recorded**, as the name and the name he uses; nothing is inferred about why his parents chose it beyond his mother's joke.
3. **Delvin Beck is a name and an empty mattress.** The docs say that much and no more: the capture does not say why he left, and nothing is invented to fill it.
4. **Unit twelve is read as Cassie's patrol machine** from "unit twelve's paint job" after her first patrol, alongside her flying it at the trial in ch. 76. The reading is marked as a reading in `12-`.
5. **Red Sail is a food fish, not a creature with statistics.** "Native" places it in Vidako's water; the tuna substitution is DeVault's cooking, not a claim about Vidakan cuisine.
6. **The duke is house-less on purpose.** The practicum's fictional noble is recorded as a training device, and the noble-house lists are untouched — which is what makes Arc's check with Cassie and Iceni worth noting.
7. **Three hundred metres is the surveyed depth, not the Deeps' floor.** The docs quote the limit as the text gives it and do not extend the map.
8. **Arc's tactical argument is his, not the setting's rule.** That close quarters "should just about completely negate" a Kestrel's advantages is recorded as an argument he makes to a professor, and left unproven until the duel shows it.
9. **The author's note's structure is excluded.** Patreon's lead, the duel's end at ch. 84, the 85–86 wrap-up and volume three's start at 87 are publication facts, not canon, and the log records them as excluded rather than folding them into the docs.
10. **DeVault's two offers are one position, not a contradiction.** The transfer to Luna (ch. 74) and the offer to end the duel outright (chs 79, first made before the winter break) are the same protective impulse with different instruments.

**Open.**

1. Whether the close-quarters plan works.
2. Who Delvin Beck was.
3. Whether the faculty could have stopped the duel.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's jokes.

## 56. Chapter 80 (Up the Gravity Well), checked

15 May 2848 — the last academy chapter, and a structural one: it closes the semester with three exams and a brutal simulation, then moves the whole cast off Vidako and reveals that the commandant is an ace.

**What it establishes.**

- **The spring exam week** (`12-` §6). 11–15 May by the Imperial Standard Calendar; four papers with the tablets locked by academy controls; grades carried out with the ships' data-packages.
- **The pilot evaluation** (`12-` §6). A Saker drop from a hundred and fifty metres, a thirty-kilometre approach under paintball and laser fire from second years, and Estrada's winter training paying off.
- **The applied-tactics final** (`12-` §6, `20-` §3). A Na'xir invasion off-gate, Chel and Pinnacle Station, two landings, the ducal guard's four machines, a 670,000-person denominator, one attempt, and a score computed from civilians saved.
- **The swarm's arrival premise** (`06-` §1). DeVault's scenario assumes alternative FTL; the docs say plainly that the capture shows no such crossing.
- **The Revenant Wolf** (`07-`). Sixty tons, custom, digitigrade with claws and toed feet, torso lasers, two plasma blades, and the ace of spades.
- **Marlowe's identity** (`22-`). Raab before her marriage, full captain on taking the post, the Revenant Wolf, and Catalina.
- **Catalina** (`22-`). The painter wife, the September show, and the name Marlowe took.
- **New Toledo's population** (`11-` §2). Six hundred and seventy thousand, which is also the exam's denominator.
- **The route to Chel** (`11-` §4). Saker, space elevator, Pinnacle Station, shuttle, forty-eight hours of low gravity.
- **Arc's merit balance** (`08-`). 657 down to 157, with the retrovirus deferred to the next winter break.
- **The AI's examination wall** (`19-` §5). Explicitly forbidden from helping during a paper.
- **Milla's summer** (`22-`). The archaeological expedition and the reason a first year is on it.

**Matched already, and left alone.** Unit seventeen, hangar 311 and the merit economy (`12-`, `08-`); the Saker (`01-`, `02-`); Estrada (`22-`, ch. 71); Skuld (`19-` §6); the swarm and the gate (`06-` §1); the ducal guard (`12-` §3); the Revenant Wolf's stat line (`12-` §7); Pinnacle Station (`11-` §3); New Toledo (`11-` §2); Lady Ren (`12-` §3).

**Judgement calls.**

1. **The off-gate arrival is an instructor's premise, not intelligence.** It is recorded in `06-` with DeVault's framing intact and a plain statement that no chapter confirms a swarm drive — the threat profiles in `06-` §6 are left as they are.
2. **The Raab reveal was already in the docs.** The name Amelia Raab Marlowe came in with the later chapters' material; ch. 80 is where the serial discloses it, so the cast row now anchors the disclosure and the reason she hid it rather than presenting it as new information.
3. **The Wolf's description and its stat sheet are both recorded.** The serial gives the frame, the blades and the torso lasers; the published sheet gives 4× 127 mm artillery, 4× Kotetsu claws and 2× plasma blades. Neither is read as contradicting the other, and `07-` says so.
4. **The ace of spades is recorded, not explained.** The same mark appears on Beecher Red Crest's Blood Hawk miniature (ch. 79); the docs note the coincidence and file the question rather than assigning it to a pilot.
5. **157 is arithmetic, not a stated figure.** The chapter gives 657 and "five hundred merits"; the balance is subtracted and marked as ours.
6. **The exam score is checked.** 616,417 of 670,000 is 92.0 per cent, and the lowest pass, 435,500, is 65 per cent — both consistent with the text's own arithmetic, which Kievit states aloud.
7. **"Two Spiked Terrors stomping on his skull" stays a simile.** It is not evidence about the creature's size or behaviour, and `13-`'s entry is untouched.
8. **Grades travelling with ships is consistent with the setting's comms.** It matches the ch. 77 point that nothing from Chel reaches the planetary net, and no ansible is inferred.
9. **The commandant's promotion is recorded as rank, not as a change of authority.** She is a full captain and the commandant; `11-` §5's rank ladder is not rewritten.
10. **Milla's expedition is recorded as an opportunity, not a mission.** Nothing in the chapter says where the dig is or what it is for.

**Open.**

1. What the ace of spades means.
2. Whether the swarm has non-gate FTL.
3. What 157 merits cost Arc beyond the deferred retrovirus.
4. What Catalina's September show is for.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's annotations.

## 57. Chapter 81 (Final Offer), checked

16 May 2848, Fleet Station Chel. The duel's last political move happens while Arc is outside learning to fly in a sixth of a g: Radecki's terms, refused on the record.

**What it establishes.**

- **Arc's assessment, second printing** (`08-`). Strength 49th, g-force tolerance 5.1, cognition 99.9th and still climbing, the centrifuge credited for the gain.
- **The appropriations seat** (`11-` §4). Gilchrist retires, Lipień is the candidate, and the imperial family's support is the price.
- **Radecki's four terms, and his own fifth** (`22-`). Apology, breakup, recorded commitment, and marriage behind his father's back.
- **Cassie's answer** (`22-`). Her brother, the committee seats, and the refusal.
- **Aegis** (`19-` §6, `22-`). Jessica's AI named on the page.
- **Rebecca Cuevas** (`22-`). Radecki's reporter, aboard with a crew.
- **Kitree Red Crest** (`22-`). Second Class, out-ranking Cassie, and spoiling for it.
- **The comms lag** (`11-` §4). Two point five four seconds, recorded.
- **The zero-g hangar** (`12-` §6). Why the station stores its mechs weightless and why Lady Ren is walked out.

**Matched already, and left alone.** Fleet Station Chel and the forty-eight hours (`11-`, ch. 78); Lady Ren (`12-` §7); Jastrow and Seung (`22-`); the five-g threshold (`12-`, chs 74–75); Yarborough (`22-`, chs 69, 78); Lipień (`11-` §4); the Senate's electoral role (`11-` §1); the duel's supervision (`11-` §4, ch. 78).

**Judgement calls.**

1. **The sheet is a progression, not a contradiction.** Ch. 45 gives strength 48th and 4.9 g; ch. 81 gives 49th and 5.1 g six months later, with the centrifuge named as the cause. Both printings are kept, and `08-` now says which is which; the earlier audit note about 4.9 sitting between rungs stays true of ch. 45.
2. **Fletcher's marriage offer is recorded as his own.** The chapter is explicit that his father is not in the room, and Cassie's reading of his motive is kept as hers.
3. **Lipień's consent is not implied.** Nothing says she knows her name is being traded; `11-` records the demand and no more.
4. **Gilchrist is a name and a retirement.** The docs do not invent a party, a world or a history for him.
5. **The marriage clause is quoted as it is put.** "He's beneath you" is Radecki's phrase and stays attributed to him.
6. **The recording is a procedure, not a plot device.** Two copies, one per AI, and a courier that beats the net — all of that is canon, and `19-` files Aegis's first naming against it.
7. **Kitree's rank is recorded as she states it.** "Second Class" with her own gloss that she is practically first class now the exams are over; the docs keep both.
8. **The lag is recorded as a number** because the chapter gives one (2.54 s), and it explains live coverage of the duel without any need for an ansible.
9. **The Leviathan is recorded as a patrol vehicle, not a class.** Chel keeps Kestrels and one Leviathan; nothing is added about its type.
10. **"Everything is up to Arc, now" is Cassie's line, not the book's verdict.** The chapter ends on her and the log says so.

**Open.**

1. What Cuevas films, and what it is used for.
2. Whether Lipień learns of the bargain.
3. Whether Fletcher's private offer reaches his father.
4. What Yarborough's recording is for.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's annotations.

## 58. Chapter 82 (The Duel on Chel I: Launch), checked

18 May 2848, from 03:47 to the launch. A chapter of preparation, and the place where the duel's procedure is finally stated on the page.

**What it establishes.**

- **The skinsuit** (`07-`). Nickel-titanium shape-memory coils, hydrostatic channels of three litres, the mating collar, the retracting face-shield.
- **The duel's conduct** (`11-` §4). Slower machine first, the overwatch in the Wolf, the start called at the chamber's entrance, weapons free, four end conditions, the ten-kilometre exclusion.
- **The first chamber's dimensions** (`04-` §5). Three surface entrances, ~130 m, two acres, just over 36 m tall, dead ends below.
- **Station life** (`12-` §6). 0.67 g in living quarters, marine racks, nine to a room, a two-hundred-seat mess.
- **C'rise's calming** (`22-`). A psycher's touch taking a pilot from 140 to 115.
- **Pika as second** (`22-`). Carb loading, the head, the protein bars.
- **Marlowe's patches** (`22-`). The ace beside her rank, the wolf on her arms.
- **The AI's stake** (`19-` §4). "our conjoined existence".

**Matched already, and left alone.** The Deeps as ground (`11-`, `04-`, chs 75, 77); the supervision and the party (`11-`, ch. 78); Lady Ren (`12-` §7); the Revenant Wolf (`07-`, ch. 80); Seung's clearance (`08-`, ch. 81); C'rise, Pika and Marlowe in the cast (`22-`).

**Judgement calls.**

1. **0.67 g is the station's, not Chel's.** The moon's own pull is a sixth of a g, which the atlas and `20-` already carry; the generators' 0.67 g is internal habitat gravity, and `12-` says so rather than overwriting the surface figure.
2. **The start time is arithmetic.** 03:47 plus three hours, twelve minutes and eight seconds gives 07:00; the docs do not print a start time the chapter does not state.
3. **The four end conditions are this duel's arbitration.** They are Marlowe's stated procedure as overwatch, and `11-` records them as such, not as a general duelling code that later duels must follow.
4. **The ten-kilometre exclusion is recorded with its consequence** — a halt — because that is the enforcement the chapter gives.
5. **The chamber's "two acres" is left in the serial's units.** No conversion is offered into the tile scale, since `04-`'s hexes are ours.
6. **The Kestrel's thirty metres is consistent with `02-`'s class band** (80–100 t, 24–30 m), so no number is changed anywhere.
7. **C'rise's touch is recorded as an ability, not a mechanic.** No psycher rule is derived from one demonstration on one cadet.
8. **The skinsuit's three litres stay a hardware fact.** Nothing is added to the g-tolerance model, which still runs on the assessment sheet.
9. **Marlowe's wolf patch is recorded as the text calls it** — not standard uniform — with no heraldry attached to it.
10. **The chapter ends at the launch.** Nothing here is evidence about the fight, and the log says so; the combat chapters that follow will carry their own audit.

**Open.**

1. Whether the end conditions are ever used.
2. What Cuevas films.
3. Whether the Deeps' instability matters.
4. What Arc does with his emperor's command.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's annotations.

## 59. Chapter 83 (The Duel on Chel II: Into the Deeps), checked

18 May 2848. The duel's first half: an approach flown on a fuel budget, one exchange at the north entrance, a second in Buried Mountain Cavern, and a retreat into the unmapped Deeps.

**What it establishes.**

- **The closures** (`11-` §4). Ten kilometres for combatants, thirty-six for traffic with violators fired upon, and three media satellites squatting outside it.
- **The fuel asymmetry** (`11-` §4). One tonne against eight; a three-second 3.5 g burn; 95 per cent in, 91 per cent down.
- **The ground's names** (`04-` §5). The sinkhole and its three entrances, Exley Gap, Buried Mountain Cavern, Dead Man's Drop.
- **The salvaged shield** (`07-`). Ceramic plates and composite metal foam, built by a first-year tech.
- **The Karabela's fit** (`07-`). Two Centauran heavy lasers, twenty-four MIRV short-range missiles.
- **Crow's Foot detail** (`07-` §7.5). Pairs, and seismic, acoustic and infrared fusing.
- **Chaff, flares and jamming** (`07-`). The dipoles' size, the flare chemistry, the jammer's trick.
- **The AI weapons ban** (`19-` §5). The Imperium's law, quoted in the cockpit.
- **Radecki's kill shot and his offer** (`22-`). A laser over the cockpit, and "One girl isn't worth dying, mole-rat".

**Matched already, and left alone.** The Deeps and the first chamber (`04-`, `11-`, ch. 82); the overwatch's rules (`11-`, ch. 82); the Karabela (`07-`, ch. 66); Crow's Foot as a mech mine (`07-` §7.5); chaff and flares as a Kestrel fit (`07-`); the IMT plasma shield (`09-`, `02-`); the AI weapons ban (`19-` §5); "mole-rat" (`13-`); the skinsuit (`07-`, ch. 82).

**Judgement calls.**

1. **Two exclusion radii, two purposes.** Ch. 82's ten kilometres keeps other craft away from the combatants and halts the duel; ch. 83's thirty-six kilometres keeps all traffic out of the site and is enforced with fire. `11-` §4 records them as two separate closures rather than one rule with two numbers.
2. **Fuel is reported as the text reports it.** Percentages and the single tonne are kept; no tank capacity, burn rate or range is derived beyond them.
3. **The 3.5 g burn sits inside Arc's 5.1 g tolerance** (`08-`), and nothing is inferred about a limit the chapter does not test.
4. **The Kestrel's ten g and Radecki's seven are different numbers.** One is the airframe's acceleration, the other the tolerance Jessica's training data shows; `11-` says which is which.
5. **The twenty-two-metre entrance is the mech's own size**, not a stated clearance margin, so no squeeze rule is derived from it.
6. **Exley's disappearance is a map's story.** The crevice is named for an explorer who never came back; the docs record the name and the tale without inventing a body.
7. **The mines' fusing is hardware, not a bonus.** Seismic, acoustic and infrared acquisition is recorded as what the round does; no targeting modifier is added to the game's tables on the strength of it.
8. **The AI weapons ban was already canon** (`19-` §5, and the audit's earlier line). Ch. 83 anchors it in a cockpit, and the docs add the anchor rather than a new rule.
9. **"Shot to kill" is Iceni's reading**, and the docs attribute it to her rather than to the narration.
10. **The chapter ends with Arc retreating.** No result is recorded, and the log says so; the verdict belongs to the next chapter.

**Open.**

1. Who wins.
2. Whether the shield can be replaced.
3. What the media footage shows.
4. What is down Dead Man's Drop.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's annotations.

## 60. Chapter 84 (The Duel on Chel III: Dead Man’s Drop), checked

18 May 2848, the bottom of the Deeps. The duel is decided by terrain, a pair of mines nobody admits to placing, and a thrust instead of a slash.

**What it establishes.**

- **The ending of the duel** (`11-` §4). Ambush at the shaft, the laser sheared, the foot and nozzles lost, the blade hilt-deep, the pod firing.
- **The bottom of the drop** (`04-` §5). A distorted-diamond chamber, then an abyss of unknown depth with Robin Exley's name attached to it.
- **The escape pod** (`07-`). Spherical, armoured, fired by the explosive bolts that cut the neural link.
- **Mines as equipment** (`07-` §7.5). Laid unarmed, carried and released to spread, authorized to one AI.
- **Thrust over slash** (`12-` §6). The lesson, its two teachers, and the armour that made the difference.

**Matched already, and left alone.** The four end conditions (`11-`, ch. 82); the caverns (`04-`, ch. 83); the Karabela (`07-`, chs 66, 83); the AI weapons ban (`19-` §5); Lady Ren's blades (`12-` §7); the taunt (`22-`, ch. 83).

**Judgement calls.**

1. **The mines' provenance is left unnamed.** Arc's deduction is quoted and the person he means is not identified, because the chapter does not identify her; the question is filed in `11-` §10 rather than resolved by inference.
2. **The AI detonating a mine is filed, not ruled on.** Iceni triggers the pair on Arc's order, which reads as a human in the loop; but the mines were armed and authorized by someone absent. `19-` §8 records the event as an open boundary and does not amend the rule.
3. **Robin Exley's death is a suspicion.** The text is "he suspected", so `04-` marks it as Arc's reading and does not state that she died there.
4. **The ejection is the second of ch. 82's conditions**, and the docs say so: the cross-reference is canon's own, and it makes the rule pay off exactly once in the fight.
5. **The kill question stays unasked and unanswered.** Arc is "just about to have to make a decision" when the pod fires; the docs record the moment and do not claim what he would have done.
6. **The damage is recorded from the readout, not turned into numbers.** Green-to-orange, the lost foot, the three nozzles, the buckled structure are kept as the fiction reports them; no armour value is derived.
7. **RSiNC's performance is a physical detail, not a stat line.** The blade skidding off the intact torso and going in where mines and a missile had already cracked the armour reflects what the chapter shows, and the equipment tables are unchanged.
8. **The Karabela's wreck is not accounted for.** It falls into the abyss; nothing says it is recovered, so the docs say nothing.
9. **"Thrust, not slash" is attributed to both teachers** the chapter names, and filed as instruction in `12-` rather than as a rule that a thrust always wins.
10. **The volume's structure is excluded.** Two wrap-up chapters and volume three on Friday are publication facts, and the log lists them as not added.

**Open, and where each one now lives.**

1. Who left the mines and why one stayed live — `11-` §10.
2. Whether the duelling-law breach is investigated — `12-` §8.
3. Whether an AI may detonate a mine — `19-` §8.
4. How deep the Deeps go and what is below the abyss — `04-` §8.
5. What became of the Karabela — recorded in the log as unstated.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's annotations.

## 61. Chapter 85 (Departures), checked

18 May 2848 and the days after. The duel's aftermath, the mine plot's author, and the party that ends the semester.

**What it establishes.**

- **The mines were Yarborough's** (`11-` §10, `22-`). Triggers removed, all but one set to refuse Radecki, kept live for a record.
- **The arrests and the charges** (`12-` §8, `22-`). A marine platoon under the emperor's authority; duelling law, conspiracy, trafficking; the Kestrel's computer as evidence.
- **The AI's access was granted** (`19-` §8). The authorization question is answered; the legal one is not.
- **The floor under Dead Man's Drop** (`04-` §8). Nearly two thousand metres.
- **Rock blocks the feed** (`04-` §5). Signal lost in the lower chambers and back where there is less stone.
- **DelVeccio's** (`11-` §3). Wood, natural fibre, an Italian menu, and the commandant paying.
- **The cast's summer** (`22-`). Cassie's fight with Yarborough, Radecki's fall and concussion, Vee's ark-fleet, Rain's ringworld.

**Matched already, and left alone.** The Deeps (`04-`, ch. 83); the ejection and verdict (`11-` §4, chs 82, 84); Yarborough (`22-`, chs 69, 78, 81); Auctoritas Station and Pinnacle Station (`11-` §3); Senator Catalina (`11-` §4); Stellar Abyss (`11-`, ch. 45); Naku and Kitree (`22-`).

**Judgement calls.**

1. **The open question filed last chapter is rewritten, not left standing.** Ch. 84's "who left the mines" is answered here by name and method; `11-` §10 now says so and keeps only what is still open, which is whether the charges hold.
2. **The record mine is the ch. 83 one.** Yarborough's evidence is Radecki's signal detonating "that first mine", which is the late detonation behind Arc; `11-` links the two chapters so the sequence reads as the serial has it.
3. **The authority is the emperor's.** Yarborough acts on it rather than on the academy's or the Senate's, and the docs keep the distinction.
4. **The charges are listed as the chapter lists them** — duelling law, conspiracy, and smuggling or weapons trafficking — without inventing a statute or a court.
5. **Two thousand metres is a floor, not a survey.** `04-` records it as a partial answer to how deep the Deeps go, since one pod's fall is not a map.
6. **The comms rule is a terrain consequence**, added to `04-` because granite and basalt between the mech and the station are what break the feed.
7. **Cassie's strength is her own claim in a fight.** "Faster than you and stronger than you" is dialogue; the cast annotation about genetic engineering is not promoted into a rules entry.
8. **Italian is a Terran dialect here**, and `11-` says so without implying Imperial Standard is anything but the standard.
9. **The unsaid "I love you" is a beat, not a fact to rule on.** The log records that neither said it and why she did not; nothing is asserted about what either feels beyond the page.
10. **Yarborough's operation is recorded without endorsement.** The docs give her reasoning and Cassie's objection in the same breath, and neither is adopted as the book's judgement.

**Open.**

1. Whether the charges reach Senator Radecki.
2. Whether the operation is reviewed.
3. Arc's and Cassie's summer.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's annotations.

## 62. Chapter 86 (Political Theater), checked

20 May 2848, the Astrea Theater at Auctoritas Station. Volume two closes with the court watching the duel it has been arguing about, and the emperor acting on what it shows.

**What it establishes.**

- **The right of impeachment** (`11-` §1). Invoked against a sitting senator and executed immediately, with no vote shown.
- **The Astrea Theater** (`11-` §3). Built under Empress Astrea Vesper Solaris, in the round, four bars, under two hundred years old.
- **The *Nusku*** (`12-`). The courier that beats everyone home, and the drive that carries the only copy.
- **Isla Emonstone and Malik Al-Jahalin-Solaris** (`22-`). The prince's partner at court, and the cousin who names the law.
- **Wik's production** (`22-`). The edited feeds, the claim of unaltered substance, and the recording of the offer.
- **The other three at court** (`22-`). Altair staging the reveal, Cordelia reading the room, Orion naming the mine.
- **An'cet as senator** (`22-`). An election held on a war front, by the emperor's insistence.
- **Tuk'veer's origin** (`07-`). Torean home-world fruit, carried through the diaspora.

**Matched already, and left alone.** Auctoritas Station (`11-` §3); the Senate (`11-` §1); the Radecki terms (`22-`, ch. 81); Lipień (`11-` §4); the courier (`12-`, ch. 85); the duel's machines and the shield (`07-`, `12-`, chs 80–84); Tuk'veer (`07-`); An'cet (`22-`); Proxima Virginis (`11-`, `17-`).

**Judgement calls.**

1. **The impeachment is recorded as it happens, not as a procedure.** The emperor invokes, the guard acts, a senator is dragged out protesting; nothing shows a vote, a hearing or a defence, so `11-` describes the event and files the procedure as open rather than inventing one.
2. **The "on your behalf" tension is a split, not a correction.** Ch. 81 has Fletcher Radecki offering marriage "since it isn't him here, and it's just you and I", and ch. 86 has Wik describe the withdrawal offer as made on the senator's behalf. Both are recorded, with the question filed; the docs do not decide which telling is right.
3. **Karabella stays a variant.** Altair's narration and the feed captions spell it that way; chs 66 onward have Karabela. The docs keep the earlier spelling and note the variant, as `11-` §10 does for other names.
4. **Isla's "resident" is not a contradiction of later "doctor".** `10-commentary.md` records her as a doctor decorated at ch. 140; ch. 86 has her still in residency in May, which is a progression the cast row now states.
5. **The shield painted to match is Cassie's addition**, which is consistent with ch. 83's salvaged shield built by Natalie; the docs note the paint and do not revise the provenance.
6. **Wik's edit is recorded as his claim.** "Every effort has been made not to alter the substance" is quoted as what he tells the court, alongside the offer of raw data.
7. **The audience's swings are political weather, not canon rules.** The murmurs, cheers and gasps are logged as what the room did, and nothing is inferred about the Senate's arithmetic.
8. **Tuk'veer's tree is filed with the drink**, in `07-`, rather than opened as a new flora row; it is canon about a beverage the equipment chapter already carries.
9. **An'cet's election is recorded with the emperor's reason**, because Altair's stated principle — that letting one crisis suspend democracy sets a precedent for seizing power — is the chapter's own explanation.
10. **The debt is left as a line of dialogue.** "We owe this Sandhurst kid" is Orion's, and Altair's "I suppose that we do" is recorded as an admission rather than as a promise the docs can hold him to.

**Open, and where each one now lives.**

1. Whether the Senate confirms an impeachment — `11-` §10.
2. Whether the offer was made on the father's behalf — `11-` §10.
3. The Karabella/Karabela spelling — `11-` §10.
4. What the debt to Arc becomes — recorded in the log as unstated.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's annotations.

## 63. Chapter 87 (Silk City), checked

10 August 2848, Avataran Shahar on Zurah V. Volume three opens away from the academy, with a homeworld, a media siege, a family breakfast and one hard conversation in a silk shop.

**What it establishes.**

- **Zurah's distance** (`11-` §2). Three hundred and one parsecs, with Senja the only world further out.
- **The seasons** (`11-` §2). Imperial August is local early spring; the mulberries are just coming in.
- **The city's working geography** (`11-` §3). KSC's gates, the silk workers' metro, the dumpsters and rats, the bonda cart on Nutmeg Street.
- **Interstellar Media Corporation** (`11-` §1). The gossip machine behind the coverage, with no ownership stated.
- **The household** (`11-` §4). Audrey's breakfasts, Camden's shift, Phoebe dead a year and a half, the uncaught killers.
- **Mulberry** (`13-`). The tree the silk economy feeds on.
- **Célestin Sabran and the paparazzi** (`22-`). The decoy cousin, and Dumb and Dumber with their drones.
- **The third assessment** (`08-`). 55th cardiac, 67th hand-eye, 51st strength, 5.4 g, all flagged as estimates.
- **AI correspondence** (`19-` §7). Iceni and Lyra messaging every few weeks; an assessment made without a lab.

**Matched already, and left alone.** Silk City and the groves (`11-` §2–§3); Katari and Ishaan (`11-` §4); the Sandhursts (`11-` §4); Teo and Rashmi (`22-`, ch. 20); Célestin and Teegarden's Star (`11-` §2); the assessments (`08-`, chs 45, 81); the lace and the AIs (`19-` §1–§2); mulberry purple (`12-` §3).

**Judgement calls.**

1. **The parsec figure was checked against the atlas, not just filed.** 301 parsecs is 981.7 light years, and `17-atlas.md` already charts Zurah at 982 ly from Kepler-62; the two agree, and the atlas row now says the serial's figure is the same distance rather than a rival one.
2. **The assessment is recorded as an estimate.** Iceni labels it as inference from heart rate, run times, muscle and shirts, and `08-` keeps that label on every number rather than treating them as measurements.
3. **Arc's "goal" is recorded as a lie the narration admits**, and the objective he does not name is filed in `11-` §10 rather than inferred from Phoebe's death, even though the chapter puts the anger right beside it.
4. **The gala decoy is Cassie's arrangement.** Célestin's relationship to her, his inheritance and his lack of interest in women are all stated by the narration, and the cast row keeps them as such.
5. **The mulberry's origin is not guessed.** The chapter never says whether the trees are native or engineered, and `13-` says so.
6. **IMC has no stated owner.** The row describes what the corporation does and says plainly that the capture names nobody behind it.
7. **Rashmi's confession is recorded, not adjudicated.** Her assumption, her timing and her exit are kept as she says them, and nothing is promised about what Arc does next.
8. **"Stealth mode" is Teo's joke**, and `22-` attributes it to him rather than treating it as a tactic with a name.
9. **The duke's threat is recorded as the reason the drones hold off.** Ishaan Katari's industrial-espionage charge is what keeps KSC's airspace clear, which fits the silk money already in `11-` §4.
10. **The calendar distinction is the chapter's own.** Imperial standard months against local seasons is how the text tells time here, and `11-` keeps both without converting one into the other.

**Open, and where each one now lives.**

1. Who funds Arc's coverage — `11-` §10.
2. What Arc's real objective is — `11-` §10.
3. What comes of Rashmi's confession — recorded in the log as unanswered.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's annotations.

## 64. Chapter 88 (Macapá), checked

11 August 2848, the Macapá refugee camp and Auctoritas Station. Cassie's homeworld chapter: a state visit staged for the nets, a psychic problem nobody planned for, and a bargain with her father that she wins on paper and loses in substance.

**What it establishes.**

- **Macapá** (`11-` §3). Terra's equatorial elevator city, its spaceport, and the camp on cleared land outside it.
- **The camp's arithmetic** (`11-` §3). 3,500 homes, 12,000 expected, 20,000 present.
- **Gestalt night-terrors** (`species/leshii.md` §3). Trauma slipping the discipline, blocks-wide, and the species' answer of dispersal.
- **The Nightmare Singer** (`species/leshii.md` §3). The children's ghost, its names, its altars and its offerings.
- **Comprehensive G-Force Adaptation** (`species/human.md` §3, `08-`). The heavy g-work, with the rules for giving it to an adult.
- **The trade** (`08-`, `22-`). The Brain Flush she got against the adaptation she asked for.
- **Orion and Isla's engagement** (`22-`). Canon as of this chapter, and the empress's dinner subject.
- **Cassie's vow, detail and subcommittee** (`22-`). What she promised on camera and what it cost her.

**Matched already, and left alone.** Auctoritas Station (`11-` §3); the twenty-three systems (`11-` §1); Hav'eth and the invasion (`06-`); the LeShaii (`species/leshii.md`); the cast (`22-`); Lady Ren (`07-`, `12-`); the assessments and merits (`08-`); "Uncle Jack" (`22-`); the telepathy law (`species/leshii.md` §3).

**Judgement calls.**

1. **The clinical reason for refusing the adaptation is recorded as the emperor's**, not as physics. The chapter gives it through Altair, and the docs keep the conditions — not during term, adults only with monitoring, at Auctoritas Station — without declaring them a rule of the setting beyond what he says.
2. **The adaptation and the ch. 7 high-g overhaul are kept as separate entries.** They may well be the same package under two names, and nothing in the capture says so; `species/human.md` now carries both and says plainly that they are not merged.
3. **The camp's numbers are recorded as given.** 3,500 units for 12,000 people is under three and a half to a home; 20,000 is nearly six. The docs do not "correct" the arithmetic, because the crowding is the chapter's point.
4. **The night-terrors are recorded as reports.** "There have already been reports" is what An'cet says; ch. 117's weaponised event is the later and larger version, and `species/leshii.md` keeps the progression rather than treating ch. 88 as the same phenomenon.
5. **The children's names are kept with C'rise's hedge.** She doubts her own translation, so the doc offers the three renderings as attempts rather than as canon names — which also means nothing is settled about whether the thing is real.
6. **Cassie's vow is recorded with her father's counter in the same breath.** She promises on camera, he says the war may be over before she graduates, and the open item asks which is right rather than choosing.
7. **The emperor's silence is logged as an answer-shaped silence.** Cassie reads it as one, and the docs record that she read it that way, with the question filed in `11-` §10.
8. **The engagement is dated to this chapter.** Isla passed the May visit and by 11 August it is an engagement; the earlier cast row said only that she was at court in May.
9. **The twenty-three systems figure is a repeat, not a new claim.** Ch. 34 has it already; ch. 88's addition is the phrase "nearly a thousand light years out from Terra", which fits the atlas's rim worlds at 982 ly.
10. **The bio-hazard box is described, not explained.** The case, the foam, the tube and the blinking green cap are what Cassie sees; the docs do not invent a storage protocol for retroviruses.

**Open, and where each one now lives.**

1. What the emperor decided about the mine — `11-` §10.
2. Whether Arc gets the adaptation, and who tells him what it commits him to — `11-` §10.
3. Whether Cassie's public vow binds her — `11-` §10.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's annotations.

## 65. Chapter 89 (Stellar Abyss), checked

12 August 2848, White Sands on the Alu'kan ringworld. A homecoming chapter with almost no plot in it: an offer, a refusal that is not quite one, and a fourth-class cadet who is what the species' next generation looks like.

**What it establishes.**

- **White Sands** (`11-` §3). The city behind the reef, and the beach as a place rather than a name.
- **The ringworld's setting** (`11-` §2, `species/alukan.md` §5). The yellow sun, the water, the rims, the horizon that rises.
- **Adoption as a legal act** (`species/alukan.md` §4). Senatorial approval, imperial countersignature, updated identification, consent outstanding.
- **The Star Walkers** (`species/alukan.md` §4, `11-` §8). Spliced hair, fleet service, and the gender argument won on law.
- **Nane, Iolana, Eleka, Torres** (`22-`). The pod's next generation, its matriarch, the senator in the argument, and the marine Rain still measures safety by.
- **Off-world skin** (`species/alukan.md` §2). Iolana's physiology in her own words.
- **Whisper on the page** (`19-` §6). The AI's manner, and a correction to its first appearance.
- **Arc's forecast** (`06-` §1). Four or five years, as Pika repeats it.
- **The light rule** (`04-` §4). The narration now says what the terrain chapter had been arguing from star-class data.

**Matched already, and left alone.** Stellar Abyss and its engineered ocean (`11-`, chs 21, 46, 54); the pod, the Council of Matriarchs and arranged mating (`species/alukan.md` §4); no natural hair (`species/alukan.md` §2); Admiral Wai (`12-`, `22-`); Senator Catalina (`22-`); the *Nerva* (`22-`); Whisper (`19-` §6); "mole rat" (`13-`, `14-`); neural lace (`19-`).

**Judgement calls.**

1. **Rain is offered adoption, not adopted.** The earlier `species/alukan.md` line said she "is adopted"; the chapter is explicit that the only thing missing is her approval, so the row now says offered and the consent outstanding. That corrects our wording, not the story.
2. **Whisper's first appearance is corrected from 135 to 89.** The AI is named and given lines here, earlier in the serial than the cast table had it; 135 keeps its place as a later appearance.
3. **The junior senator from Stellar Abyss is filed as an office, not a person.** No name is given, and it is not assumed to be U'ilani, who is matriarch and senator of **Alu** (ch. 64) — a different seat.
4. **Senator Eleka is recorded only as far as Nane takes her.** The chapter gives the argument and the law she cites, not the senator's world, species or answer, and the cast row says so rather than filling the gap.
5. **The gender-discrimination law is Nane's own account**, given to a peer, and `species/alukan.md` attributes it to her rather than stating it as the setting's law.
6. **"Nene" is a typographical slip for Nane**, in "Nene explained" a few paragraphs after she introduces herself, and is recorded as a slip rather than as a second character.
7. **Iolana arranging the passage does not contradict ch. 85.** Ch. 85 has Rain going to Stellar Abyss "on Senator Catalina's invitation"; ch. 89 has Iolana arranging her passage from Vidako and back. An invitation and a berth are different things, and both are kept.
8. **Alu is called "the home world" and still not located.** Iolana's phrase is recorded in `species/alukan.md` §5 as settling that Alu is ancestral and explicitly not as settling whether it is a planet or a ring, which the earlier note had left open entirely.
9. **The paperwork is recorded as process, not politics.** A junior senator's approval plus a bureaucratic countersignature is what the chapter shows; nothing is inferred about how routine an adoption is or what a senator's part in one normally amounts to.
10. **Rain's reason for refusing stays in her words and is not diagnosed.** She says she cannot be a wife or mother in a pod and that nobody should be dragged down by what happened to her; the docs record that as her account, beside Whisper calling the panic a trauma response, and convert neither into a clinical finding.
11. **The light passage is cited, not turned into a rule.** `04-` already argued the palette from star-class distribution; ch. 89 states it in the narration, so the chapter is cited there rather than the tables being rebuilt.
12. **Arc's forecast is a character's estimate.** Four or five years is Pika relaying what Arc thinks; `06-` files it as a campaign clock and says plainly it is not arithmetic.
13. **Two citations were sharpened rather than left.** The ringworld-defence scenario frame now says the reef line is ch. 89's and the terraces ch. 95's, since ch. 89 contains no raid at all; and the atlas's note that ringworlds are charted without a host star now records ch. 89 as the pattern holding rather than a gap closing.

**Open, and where each one now lives.**

1. Whether Rain accepts the adoption, and whether she goes to Alu — `11-` §10.
2. Who the junior senator from Stellar Abyss is — `11-` §10.
3. What the Star Walkers want beyond fleet service — `species/alukan.md` §9.
4. Senator Eleka's seat, species and answer — recorded in the cast row as unstated.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's annotations.

## 66. Chapter 90 (The Loop), checked

13 August 2848, Avataran Shahar. A chapter with no plot and one revelation, which is that the engine of the whole series has been idling in plain sight since ch. 5.

**What it establishes.**

- **The cemetery, the lake and the tree** (`11-` §3). Vishal Jheel, the ashvattha, the crew pillar, Phoebe's headstone.
- **The Lofstrom loop** (`11-` §3, `11-` §8, `17-`). The outworld's route to orbit, with the chapter's own numbers.
- **Mulberry's origin** (`13-`). Terran, imported, suited by chance and engineered for growth.
- **The domestic larder** (`13-`, `11-` §2). Why a silk world feeds itself.
- **Arc's objective** (`11-` §10, `06-` §4.2). The pirate, named as his goal at last.
- **The impeachment trial** (`11-` §10). It exists by mid-August 2848.
- **The *Adversity* described three ways** (`12-`). Passenger ship, cargo hauler, twenty-nine crew.
- **The send-off** (`22-`). Camden's twenty-five years, Audrey's protein bars, Teo and the cameras.
- **The second-year plan** (`12-`). Zero-g track, Kestrel, space.

**Matched already, and left alone.** Zurah V and the silk trade (`11-` §2, `13-`); the garment district (`11-` §3); Phoebe, Camden, Audrey, Teo, Dumb and Dumber (`22-`); the *Adversity* and the Black Queen (`06-`, `12-`); Beecher Red Crest (`22-`); the zero-g track (`12-`); Iceni and the lace (`19-`).

**Judgement calls.**

1. **Arc's goal is recorded as settled, because he says it himself.** The ch. 87 open item asked what he was aiming at; ch. 90 has him name the pirate at Phoebe's grave. `11-` §10 now says so and leaves only the execution open.
2. **The impeachment trial is recorded as a reporter's phrase, not as procedure.** "Senator Tarquin's impeachment trial" establishes that a trial is under way on 13 August 2848 and nothing more — not the court, the charges or the verdict — so `11-` records exactly that and no more.
3. **The *Adversity*'s three descriptions are kept side by side.** `12-` called it a passenger ship, ch. 21 has Phoebe taking a berth on a cargo hauler, and ch. 90's monument names twenty-nine crew. No telling is preferred, and what Phoebe was doing aboard is filed as the open question it is.
4. **The mulberry row's "not stated" was answered, so it was corrected rather than appended to.** Ch. 90 is explicit that the tree came from Terra, that the soil suited it by "one in a million" chance and that the growth rate was engineered; `13-` no longer says the origin is unknown.
5. **The loop's numbers are recorded as given and not converted into rules.** Eighty kilometres, two thousand kilometres, twenty seats, thirty-five launches, forty minutes and three g are all the chapter's, including the note that about half the launches carry freight only.
6. **The cemetery's ashvattha is not the San Teodoro shop.** The Valley shop called **The Ashvattha Tree** (ch. 46) and the tree in the Avataran Shahar cemetery are different things, and `11-` §3 now carries both without merging them.
7. **Phoebe's grave is recorded without disturbing what the reader knows.** Ch. 42 has her alive in Ward 1; ch. 90 is her brother at an empty grave. The docs record the grave, the interred belongings and his grief as they stand, and the cast row keeps her survival exactly where it already was.
8. **The duke's two payments are kept distinct.** Katari paid for the crew pillar directly and for the headstone out of consideration for twenty-five years of Camden's work — the chapter's own wording, not a claim that the family paid.
9. **Iceni's estimate is not promoted to canon.** "Statistically, she's likely to be dead" is an AI's inference; `06-` says so, and records Arc's disagreement as his.
10. **The winter-break decision is Arc's, not the empire's.** He goes home with Cassie because the fare to Zurah is beyond the family, and means to bring Cassie to Zurah in May; the docs record the intent and promise nothing about either visit.
11. **The loop is filed as infrastructure, not as a vehicle.** It goes in `11-` §3 and the vocabulary of `11-` §8, with a clause in the atlas row, rather than into the craft tables of `12-`, because nothing in the chapter gives it a combat or transport role.

**Open, and where each one now lives.**

1. Who tries a senator's impeachment, and the verdict — `11-` §10.
2. Whether Arc's hunt happens, and how far the fleet lets him take it — `06-` §8.
3. What Phoebe was to the *Adversity* — `12-`, ship table.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's annotations.

## 67. Chapter 91 (The Proximan Princess), checked

13 August 2848, a civilian liner from Zurah V to Pinnacle Station. The sweep's first chapter spent in transit, and its first look at how the other half of the Imperium travels.

**What it establishes.**

- **The *Proximan Princess*** (`12-`). A century-old liner: ring, twelve thrusters, no grav-generator, a circuit of half a dozen systems.
- **Seren Maria Cardona-Solaris** (`11-` §4). The princess the ship is named for, dead in 2717.
- **The senate's wartime measure** (`11-` §1, `11-` §10). Priority seats as the compromise against pressing ships and crews.
- **The gate, described** (`18-`, `11-` §8). A hundred-metre square, vectoring thrusters, and what the transit does to a passenger.
- **Grav-generators** (`07-`). The modern alternative to a spinning ring, and a way to date a hull.
- **The war in mid-August 2848** (`06-` §1). Tau Ceti, Ha'veth, the *Carinus* lost, Shaii'veth and three carriers.
- **Five new names** (`22-`). Indira Katari, Marco Soares, Cui Jia, Mrs. Adaway, and the duke's deal.
- **Vee's parcel** (`22-`). The band, the Alu'kan bassist and the standing threat.
- **Cassie's hair** (`22-`). Grown out and cut at an angle.

**Matched already, and left alone.** Pinnacle Station (`11-` §3); the gate and its transit effects (`07-` §3, `18-`); the three academies (`11-` §3); the senate (`11-` §1); Iyer, Nadarajah and the mole rats (`22-`); Hard Burn (`12-`); warp-ghosts (`species/leshii.md`); the Alu'kan bassist (`species/alukan.md` §4); Vee and the ark-fleet (`22-`); the *Carinus* and Cree Void Skimmer (`12-`, `22-`); Nakagami (`22-`, `11-` §5).

**Judgement calls.**

1. **Seren Maria is recorded as history and not as cast.** She died in 2717 and exists in the capture only as the name of a ship; `11-` §4 carries her in the Cardona row rather than opening a cast row for a woman no scene includes.
2. **The war paragraph is recorded as reported news, with Arc's doubt attached.** Every figure in it comes off a liner's screens, including the three carriers, and the narration says Arc is "doubtful" of the numbers. `06-` says so plainly and does not promote any of it to order of battle.
3. **"Admirals Wai and Farragut" is kept as spoken.** `22-` and `12-` have Wai as a rear admiral and Farragut Madine as a vice admiral; a news reader's plural is not evidence of a promotion, so the chapter's phrase is quoted in the log and no rank changes.
4. **The *Carinus* loss updates the ch. 50 row rather than replacing it.** The ch. 50 briefing has Cree Void Skimmer "bringing" her to Bian; ch. 91 has her destroyed there. The cast row carries both, in order, with the admiral surviving and his command gone.
5. **The priority measure is recorded as a senate act with its politics.** It is temporary, it was a compromise, and what was traded away was a proposal to press independent ships and crews — all three facts are kept together, because the third is what makes the first interesting.
6. **Trillie's species is not stated and is not guessed.** Kala is called Alu'kan and her harmony is described as an Alu'kan voice; Trillie is only "no human could mimic", which implies and does not say. The cast row describes what the text describes.
7. **Cui Jia's reasons are filed, not invented.** She refuses to explain why she turned down the other academies, and `12-` §8 records the refusal as the open question it is.
8. **The gate gained description, not a rule.** Its hundred metres and vectoring thrusters go into `18-`'s gate section as what a gate looks like; nothing about its size changes the range or movement numbers.
9. **The grav-generator entry is the text's inference, not the author's note's.** Ch. 91 says the absence of one is the first clue to the ship's age; the author's note explains the wider distribution, and that part is left in the log as commentary rather than written into `07-` as setting law.
10. **Cassie's haircut is recorded as appearance.** The chapter notes that the change is why Arc misses her in the crowd; nothing is inferred about what it means for her or for the court.
11. **Iyer's rank is consistent, so nothing changes.** Ch. 91 calls him a first class and the "nominal leader of the Zuran contingent"; `22-` already had him two years senior and Arc's mentor, and the row now carries the leadership phrase as the shipboard arrangement it is.
12. **The algae farms are a clause, not a new world.** Soares's home industry goes into the existing Zurah row in `11-` §2 rather than into `17-atlas.md`, because the atlas charts bodies and the farms are an industry on Zurah IV.

**Open, and where each one now lives.**

1. Whether the temporary priority measure survives the war, and whether a ship is ever pressed — `11-` §10.
2. Who Cui Jia is and why she chose Vidako — `12-` §8.
3. Whether the reported Shaii'veth numbers are real — `06-`, with Arc's doubt attached.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's annotations.

## 68. Chapter 92 (Reunion), checked

13 August 2848, Pinnacle Station down to San Teodoro and the academy. The arrival chapter, and the first one in the sweep with the new intake in it.

**What it establishes.**

- **Cassie's security detail** (`22-`). The negotiation with her father, and guards who are meant to be invisible.
- **Lynn Clarke** (`22-`). A fourth-class cadet on Cassie's recommendation, and the Guard's computer specialist.
- **The Brain Flush handover** (`08-`). Tailor-made, delivered cold in a bio-hazard case, given as an apology.
- **The trial's state** (`11-` §10). Confined to quarters between hearings; career finished; prison hoped for.
- **The Kestrel flyby** (`11-` §3). The tradition on the descent to San Teodoro.
- **Badar Hall's rotation** (`12-`). Halls change hands with the graduating class.
- **K2-155d** (`11-` §2, `11-` §10). The dig, the crates, the quarantine argument, and the untouched find.
- **Morena and Milla** (`11-` §2, `22-`). A core world gains one native, and Milla comes back a third class.
- **Jessica and Kekoa** (`22-`). The detail's commander, and the same speech for a new year.
- **The lace line** (`19-` §2). The Guard as the legal route to lace, said here first.

**Matched already, and left alone.** Pinnacle Station and the elevator (`11-` §3); Jessica, C'rise and the Guard (`22-`, `12-`); Kekoa and Hard Burn (`22-`); Tycho Hall (`12-` §6); the Janissary and Lady Ren (`07-`, `12-`); merits and enhancements (`08-`); the Guard's lace route (`19-` §2); Milla and the dig (`22-`, ch. 80); the twin suns (`04-` §4); the three academies (`11-` §3).

**Judgement calls.**

1. **Lynn Clarke's cast row was corrected, not appended to.** It read "Imperial Guard, joins later for the lace" with ch. 135, and ch. 92 is her introduction — a fourth-class cadet in this year's intake, on Cassie's recommendation. The row now starts there, with 135 kept as her later material.
2. **The lace line's first appearance moves from 135 to 92.** Same speaker, earlier chapter, and `19-` §2 now cites both rather than attributing the line to a chapter that only repeats it.
3. **Radecki's confinement is recorded as Cassie's account, not as procedure.** "Confined to their quarters… when they aren't on trial" establishes that a restraint exists; nothing says who imposed it, on what authority, or whether it is bail. `11-` §10 keeps the question open.
4. **The Brain Flush is recorded as patronage, not as a rules change.** `08-` now says a patron can bypass the merits price; the thousand-merit figure and the worked sheet are untouched.
5. **The adaptation's conditions repeat ch. 88, so `species/human.md` was left alone.** The ch. 92 passage adds who hands the vial over and when, not what the treatment requires.
6. **K2-155d is filed as a world and a cargo, not as a plot.** The chapter's last line is a hook; `11-` §2 records the world, the crates and the quarantine argument, and `11-` §10 files the find as open rather than inferring it.
7. **The identification of the dig with Milla's summer rests on her own "we found".** Ch. 80 never names a world; ch. 92 has her organising the crates and speaking in the first person, which links them without describing the site.
8. **Badar's rotation is recorded as a rule.** Ch. 3 put Ireti at Badar Hall; ch. 92 explains why a hall changes hands, which is exactly the institutional detail `12-` exists to carry.
9. **The Kestrel flyby is tradition and nothing more.** Nothing says who flies them, and "That should be me next year" is Arc's expectation rather than the arrangement, so the row does not promise him a flyby.
10. **Morena gains a face and keeps its function.** The row said core world and a hard target; ch. 92 adds that Milla is from there, which is all the chapter gives and does not turn a marine world into a cadet one.
11. **Jessica's year is recorded as the cast list gives it.** She is a third class here, where `22-` had her posing as a cadet without a year; the row now says which, and the detail-command fact beside it.
12. **The guard contingent is not counted.** "More than a dozen people" in the concourse are onlookers, not guards, and the size of Cassie's detail is left as the chapter's "full security detail" rather than totalled into a number `12-` would have to defend.

**Open, and where each one now lives.**

1. What the K2-155d crates hold — `11-` §10.
2. Who tries the senator, on what charges, with what verdict — `11-` §10.
3. Whether Lady Ren gets thrusters for the zero-g track — `22-`, Cassie's row.

**Not added.** The author's note, the mech-stat link, the advertisement, and the dramatis personae's annotations.

## 69. Chapter 93 (Dead Worlds), checked

13 August 2848, Academy Hill, Vidako — the same afternoon as ch. 92, from the tarmac to room 207. Arc's POV.

**What it establishes.**

- **K2-155d** (`11-` §2). A red dwarf just under three hundred light years out, liquid water, one and a half g's, and a dead industrial civilisation thirteen thousand years old.
- **The dead and the Na'xir** (`11-` §10, `06-` §8). A date that coincides with the first mention of the Na'xir in LeShaii texts, and nothing more than that.
- **The Na'xir origin** (`11-` §10, `06-` §8). The fleet does not know where they come from; the ark-fleets would have to find out, and a gate would have to be built and held.
- **The marine buildup** (`06-` §1, `12-` §1). New senate signing terms, half a million more marines, a regenerative retrovirus for each, six weeks against a pilot's four years.
- **The class of forty-five** (`12-` §1, `22-`). Three drummed out, and one class worth more than half a carrier complement.
- **The buy-out** (`11-` §10). A standing offer to buy academy graduates out of ducal guards.
- **Portable grav-generators** (`07-` §3). Expensive, and they change weight rather than mass.
- **The regenerative retrovirus** (`07-` §4). Every marine's signing bonus.
- **A deployment rate** (`08-` §6). Ten merits a day in the field, eighty days on world.
- **K2-155d's life** (`13-`). Lichen, moss, bacteria, weeds, fish, insects, and the radiotrophic fungi at every ruin.
- **The miniatures** (`22-`). Beecher's Kestrel and the Revenant Wolf, both carrying the ace of spades.

**Matched already, and left alone.** K2-155d and the crates (`11-` §2, ch. 92); Milla's dig (`22-`, ch. 80); merits and the thousand-merit price (`08-`); Seung and the infirmary (`22-`); Tycho Hall and room 207 (`12-` §6); the four systems (`11-` §1, `06-` §1); the ark-fleets (`12-` §8); Pronghorns and marine platoons (`12-` §1); the E variants (`21-`, ch. 80); the ace of spades (`07-`, ch. 80).

**Judgement calls.**

1. **Ch. 92's title in the log and §68 is corrected to *Reunion*.** The capture's own heading for the chapter is "92: Reunion"; "Morena" was the working name the sweep began with, and it now matches the source like every other entry.
2. **The dead city is not identified with the Na'xir.** C'rise's line puts the structures "around the same time our earliest texts first mention the Na'xir", which dates them and says nothing about who they were. `11-` §2 records the coincidence in her own words and `11-` §10 keeps the identification open rather than reaching for the obvious guess.
3. **The atlas was corrected, not extended.** `17-atlas.md` labelled Shaii'veth "Na'xir home", which cannot stand against a chapter in which the fleet admits it does not know where the Na'xir come from, and against ch. 91, where Shaii'veth is the LeShaii home world still holding. The row now reads "LeShaii home world" and §8 says why it changed.
4. **The half-million is scuttlebutt, the signing terms are law.** The chapter has Cal say the senate "approved new signing terms" and the number as "scuttlebutt", so `06-` §1 keeps the distinction instead of reporting the total as an establishment figure.
5. **The forty-five are recorded as a class, not as graduates.** Pika's line puts every first-class cadet at the front "as soon as they graduate in May"; the count is of the class and `12-` does not turn it into a commissioning figure.
6. **The three who were drummed out are named as the chapter names them.** Radecki, Naku and Kitree Red Crest, from forty-eight to forty-five; the Naku/Nalu/Balu split already recorded in `22-` is untouched by this line.
7. **Milla's retrovirus is filed as her choice, not as a statted package.** She names hand-eye coordination and Seung as the clinician; `07-`'s statted *enhanced-coordination* genemod is a different thing in the rules, and the docs do not equate them.
8. **The 800 merits corroborate the thousand-merit price and add a rate.** Eighty days at ten a day is arithmetic the chapter does itself; `08-` §6 records it as the field rate and notes that Arc's "getting close" counterfactual is a cadet's estimate against a ledger that still leaves hundreds to find.
9. **The grav-generator entry is Cassie's engineering, not a new rule.** Weight is not mass in the chapter's own sentence, and `07-` records it as the reason the tarmac still runs forklifts rather than as a change to how loads are moved.
10. **The E variants are corroborated as presets.** Ch. 93 has "the academy's got the new E variants programmed into the computers", which is the reading `21-` took from ch. 80, so no new machine was invented.
11. **The ace of spades is settled, after this section was written.** Ch. 93 shows it on two painted miniatures —
    Marlowe's machine and Beecher's — and Rixey reads it as an ace's mark; the mark is confirmed to mean ace for
    this project outside the capture (Discord, reported 2026-12-04), and an ace is **five confirmed enemy 'Mech kills**, so `07-` §10 records it as answered rather than leaving it open.
12. **Milla's forecast about Vogel is recorded as Milla's.** "This is gonna make Vogel's career… she's gone from the academy by next year" is a cadet's guess; the cast row keeps what the capture later establishes and adds nothing here.
13. **The setting line was read as a location, not a change of scene.** "Academy Hill, Vidako" with the same 13 August date continues ch. 92's day, which is why the log calls it the same afternoon.

**Open, and where each one now lives.**

1. Who the dead of K2-155d were, and whether they are the Na'xir — `11-` §10, `06-` §8.
2. Where the Na'xir come from — `11-` §10, `06-` §8.
3. Whether anyone takes the ducal-guard buy-out — `11-` §10.

**Not added.** The author's note, the *Chaos Disciples* advertisement, the mech link, and the dramatis personae's annotations.

## 70. Chapter 94 (Planning for the Future), checked

14 August 2848, Academy Hill, Vidako — the arrival weekend, then Sunday afternoon in the infirmary. Arc's POV.

**What it establishes.**

- **Kievit Red Crest as Residential Advisor** (`12-` §6, `22-`). A third-year post, and the room refitted around a wraparound screen.
- **Beecher's cousin** (`22-`). The chapter's cast list, and the only family either of them is given.
- **The fourth-year cruise** (`12-` §6, `06-` §1). Fourth years leave at mid-year, which is why the campus is packed.
- **Christina Fortin's standing** (`22-`). Out of Applied Tactics, no leadership track, last on the patrol list.
- **The third-class patrol leader** (`12-` §7, §8). An appointment offered to Arc for the second semester.
- **Tacticalis as a competitive scene** (`20-` §5). Zhèng's win with the Na'xir list, the map table, the loaner armies.
- **Skuld is not a toy** (`19-`). The AI cannot be hooked into a study room's projectors for extra games.
- **The matched set** (`07-` §4, `08-` §6). The Brain Flush was built with room for the g-force adaptation.
- **The heritable section** (`08-` §6, `species/human.md`). Dominant instructions written into sperm production, with the code to grow the brain safely.
- **The treatment schedule** (`08-` §6, `22-`). Fasting, a day in the infirmary, a week ill, changes over the year.
- **Arc's silence** (`11-` §10). He decides not to tell Cassie, and the chapter ends there.

**Matched already, and left alone.** Tycho Hall, the RA and the study rooms (`12-` §6); Karisa and Flopsy (`22-`); Applied Tactics and the holo-tank (`20-` §5); Skuld (`19-`); Christina's relief of command (`22-`, chs. 72, 78); merits and the thousand-merit price (`08-`); the g-force adaptation (`species/human.md`, ch. 88); the Brain Flush (`07-`, chs. 7, 76); the *Honorius* (`12-`).

**Judgement calls.**

1. **The ace question is settled, and §69 has been corrected.** The black spade is the mark of an ace, answered for this project outside the capture (Discord, reported 2026-12-04); an ace is **five confirmed enemy 'Mech kills**. `07-` §10 records it in its settled list and says plainly that no chapter states the convention, so the meaning is not given a false citation. §69's judgement call that the mark "still has no meaning" has been rewritten to point at that answer.
2. **The fourth years are not a contradiction.** Ch. 54 shipped the previous cohort out on the *Honorius* in January; ch. 94 has this year's staying "until after winter break", which is the same rhythm seen a year later. `12-` records it as the mid-year cruise rather than as a change of policy.
3. **Kievit's cousinhood is recorded as the cast list gives it.** "Cousin of Beecher" is a family relation, not a house or a clan, and the docs do not build a Red Crest family tree out of one line.
4. **The RA rule is institutional, and quoted.** "Third years only" and the reason — a fourth year leaves at mid-year — are Kievit's own explanation, which is why the row cites ch. 94 rather than inferring the rule from Karisa's promotion.
5. **Christina's fall is recorded as a consequence, not a sentence.** The capture gives "not on any kind of leadership track" and "absolute last of the list"; `22-` keeps both phrases and does not add a penalty the chapter never states.
6. **The patrol-leader offer is filed as an offer.** It is conditional on the patrol going well and on Libby agreeing, so `12-` §7 describes the appointment and §8 carries it as open rather than writing Arc into the command chair.
7. **The heritable package is recorded as a property of the vial, not as a new rules option.** `species/human.md` says what Seung says — dukes buy it for children in the womb, the academy never does — and leaves the price and the legality to the capture, which is silent.
8. **The g-force compatibility is filed as design, not as treatment.** Seung reads the vial's room for vessel reinforcement and adrenaline work; nothing in the chapter says Arc has had any of it, and ch. 88's summer at Auctoritas still stands as the condition.
9. **The schedule's arithmetic checks.** 14 August 2848 is a Friday, and Monday the twenty-fourth is the Monday ten days later, which is the first working Monday after the patrol leaves — the dates line up with chs. 92 and 93 and need no adjustment.
10. **"The Honor" is read as the *Honorius*.** The capture shortens the ship's name in one line; every other appearance gives *Honorius*, and `12-` keeps the full name with ch. 94 cited beside it.
11. **Seung's awkwardness is Arc's reading.** "It felt a bit awkward, because of the way she'd taken Fletcher Radecki's side" is his impression of the room, not a fact about her, and the cast row does not carry it as one.
12. **Tacticalis is recorded as a scene rather than as a rules change.** Zhèng's Na'xir army list, the map table and the loaner armies say what the game is like to play; no new unit or rule is invented for it.

**Open, and where each one now lives.**

1. Whether Arc tells Cassie what the virus was built to do — `11-` §10.
2. Whether he is made third-class patrol leader — `12-` §8.

**Not added.** The author's note, the *Reborn as a Demonic Rock* advertisement, the mech link, and the dramatis personae's annotations.

## 71. Chapter 95 (Rules of Engagement), checked

17 August 2848, Academy Hill, Vidako — convocation at Vance Hall, then the walk to the hangars. Arc's POV.

**What it establishes.**

- **The standing order** (`12-` §6, `06-` §1). Cadets on Chel, Pinnacle Station or the *Honorius* may engage Na'xir forces entering the Vidako system without waiting for approval.
- **The academy's fifty-ninth year** (`12-` §6). Founded in the wake of the Singularity War.
- **Nine months to commissioning** (`12-` §6, `22-`). May 2849, and the first class goes to the front rather than to escort duty.
- **Vidako's defences** (`06-` §1). Chel and Pinnacle's guns, the *Honorius*, and nearly a hundred and fifty 'Mechs.
- **The patrol's make-up** (`12-` §3). Three Tyros and a Pulsar, with no scout, fire support or front line.
- **Kievit's Kestrel** (`22-`). One patrol before a shift at Pinnacle Station, which is why she flies a trainer.
- **New names** (`22-`). Diane, Zoya Al-Hamra, and "Ree'chk" for C'rise.
- **Vogel changed** (`22-`). Hair down, glasses pocketed, and animated — the summer dig showing.
- **The snub-nosed flame gun** (`07-` §2). Thermic Labs' war-pattern gun, wanted for flies.
- **Spelling** (`11-` §10). Marlow, Karissa, Tierny, each once.

**Matched already, and left alone.** Third-class caps and stripes (`12-` §6); Vance Hall (`12-` §6); Pinnacle Station, Chel and the *Honorius* (`11-` §3, `12-` §5); the Singularity War (`06-`, `19-`); the four systems (`06-` §1, `11-` §1); Townshend and Montalban (`22-`); the hundred and fifty 'Mechs (`12-` §1); the Oort Cloud pickets (`06-` §1); Thermic Labs' flamethrower (`07-`, `09-`); unit seventeen (`12-`).

**Judgement calls.**

1. **The standing order is quoted, not paraphrased.** It is an authorization to engage at "the discretion of the commanding officer of any individual patrol, flight, ship, or other unit", not an order to seek battle, and `12-` keeps both the scope and the discretion rather than turning it into a licence for the whole academy.
2. **It does not cover Arc's year.** Second- and first-class cadets are named, and the third class is not — which is why the war reaches him through other people's orders and not his own.
3. **The three posting names are kept exactly.** Chel, Pinnacle Station and the *ISS Honorius* are the caps the order applies to, which is a useful piece of institutional shape: the academy's cadets are only authorized where its own assets are.
4. **"Nine months" is read as May 2849.** Ch. 93 has Pika say the first class ships out "as soon as they graduate in May"; nine months from 17 August lands on May, so the two agree and neither is corrected.
5. **Vidako's standing is recorded as the characters' estimate.** Iceni counts the defences and Arc puts only Terra and maybe Morena above Vidako; neither is doctrine, and `06-` §1 attributes the reading rather than stating a ranking as fact.
6. **The ringworld gap is recorded as a gap.** Arc says he has never seen an Alu'kan ringworld's defences publicly confirmed; the docs do not fill that in from the Riptide's guns, and Iceni only speculates.
7. **The academy's fifty-ninth year is recorded as stated and no founding date is computed.** Fifty-nine years before 2848 is not the same as a founding date, and the chapter gives the era — after the Singularity War — not a year.
8. **Kievit's Tyro is stated, not inferred.** Arc says "Which means she'll be in a Tyro", so the machine comes from her Kestrel qualification plus the Pinnacle shift, and `12-` §3 records it as the patrol's actual composition.
9. **The patrol's weakness is Arc's complaint.** "No dedicated scout, no fire support, no front line" is his assessment and Cassie's answer is a workaround, so the row carries both rather than ruling the patrol unfit.
10. **Diane is placed by role, not given a surname.** She is Cassie's crew chief on Ramírez's recommendation and the person Tremblay is sweet on; the chapter says nothing else, and the row stops there.
11. **Zoya Al-Hamra is a name and a seat.** Tierney's attempt goes nowhere in the capture, and her row says exactly that rather than inventing a class or a squad.
12. **The spelling variants are recorded in `11-` §10 and not normalised.** Marlow, Karissa and Tierny each appear once against the docs' Marlowe, Karisa and Tierney, which is the same treatment the capture's other variants get.

**Open, and where it now lives.**

1. Whether the standing order is ever invoked — `06-` §8, `12-` §8.

**Not added.** The author's note, the *Horizon's Edge* advertisement, the mech link, and the dramatis personae's annotations.

## 72. Chapter 96 (Back in the Saddle), checked

18 August 2848, Academy Hill, Vidako — the first morning of classes. Cassie's POV.

**What it establishes.**

- **Intermediate Pilot Training** (`12-` §6). The second year opens the simulator course with a battery, not a
  specialisation: five hours minimum in each of the five standard third-generation line models — R-3 Outrider,
  F-3 Janissary, A-3 Culverin, FS-3 Kestrel, AS-3 Leviathan — twenty-five hours, any order, then an appointment
  to argue for a choice. Nothing skips ahead, and the zero-g machines still need Seung's clearance.
- **The shape of the year** (`12-` §6). Roughly four hours of morning sim time against patrols, a seven-to-ten
  day battery, the two-week Hard Burn march out to the lake as a competing commitment, pod time set opposite the new
  intake's, and no fourth-class cadet in a pod for six weeks. Together that is the first account of what a third
  class's days look like, against the first-year timetable the doc already had.
- **The five line models** (`07-` §2). Ch. 96 calls all five "standard third generation Imperial line mech
  models", which extends the generation ch. 3 assigns to the Tyro, Culverin and Janissary across the Kestrel and
  Leviathan as well.
- **Milla's rash** (`22-` §2, `11-` §10). A raised red rash over the ribs, noticed "on the way back" rather
  than on K2-155d, treated with a corpsman's cream and expected to clear in a week; Cassie decides to message Doctor
  Seung anyway, on Lyra's argument that a world with an alien biosphere makes any medical oddity worth escalating.
- **The mole rats' run** (`22-` §2). Lynn Clarke at the front and enjoying it, Nane mid-pack in a pony-tail,
  Indira conditioned, Cui Jia at the back and struggling.
- **The choices** (`22-` §2). Arc's Kestrel last, Cassie's Janissary with a Culverin first, Pika's Culverin-or-
  Leviathan, Vee's Kestrel, Rain's claws, and C'rise's expectation of being the exception again.
- **Lyra's consent rule** (`19-` §5). The AI will not record nude images of others without express consent, which
  is what stops Cassie photographing the rash — and, in her own reading, what has kept her out of the press.
- **Bachman's position** (`12-` §6). South end of campus by the fenced hangars and tarmac, the simulator hall in
  the basement, stairs down to the cadets' own pods.

**Matched already, and left alone.** Unit twelve and Cassie's lace (`12-` §6, chs 76, 79); the Bachman hall
(`12-` §6, `20-` §1); Libby's qualification trial and its figures (`12-` §6); Tycho Hall's third floor
(`12-` §6); K2-155d, its dig and its artifacts (`11-` §2, `13-`, `22-`); C'rise's growths and her missing
lace (`22-`, `species/leshii.md`); the Zuran mole rats (`22-`, ch. 91); Lynn Clarke's cover (`22-`, ch. 92); the five
designations (`12-` §7); a Culverin's seventy tons (`02-` §2); Seung's clearances (`12-` §6).

**Judgement calls.**

1. **All five are recorded as third generation.** Ch. 96's phrase covers the Kestrel and Leviathan, which the
   Generations paragraph had not named; the equipment row says so rather than rewriting ch. 3's sentence.
2. **"Second year" and "third class" are the same people.** The chapter calls them second-year cadets and the docs
   call the rank third class; the timetable row uses the year and leaves the rank alone.
3. **The rash is recorded as Milla's own account.** "Not on the planet, no. I noticed it on the way back" is her
   statement, not a medical finding, and no chapter names an organism; `11-` §10 says so and `13-` is not
   amended to imply one.
4. **Room 305 is a split, not a correction.** Chs 38, 47 and 54 put Cassie in 207; ch. 96 puts her in 305 with four
   roommates. Nothing says the year moved, so both are kept and the question is filed.
5. **C'rise's "exception" is her expectation.** She goes to ask Libby what a cadet without lace does with the
   battery, and the chapter ends before he answers; no rule is invented for her.
6. **The Culverin's mass is not new.** "Seventy tons of armor, artificial muscle, and weaponry" is the workbook's
   70 t, and `02-` already carries it; the chapter's contribution is what it feels like to interface with.
7. **The five-model tour is curriculum, not equipment.** `12-` carries the hours and the appointment, `07-` carries
   the model list, and neither is turned into a rule for the games.
8. **Libby gets a cast row.** He has appeared since ch. 30 without one, and ch. 96 is mostly his brief; the row
   states his course and his argument and stops there.
9. **Nane's pony-tail is recorded as appearance.** It sits beside the Star Walker detail in her row and changes
   nothing about the retrovirus.
10. **Rain is in the room.** Ch. 96 has four roommates, where the Tycho Hall row lists three; the addition is noted
    with the room-number question rather than written into the hall's description as though it had always been so.

**Open, and where it now lives.**

1. What Milla caught on K2-155d, and what Seung does with Cassie's message — `11-` §10.
2. Whether Cassie's room moved between the second and third year — `12-` §8.

**Not added.** The author's note, the advertisement, the mech link, and the dramatis personae's annotations.

## 73. Chapter 97 (Salamander), checked

18–19 August 2848, Academy Hill, Vidako — the Outrider sim, the first academic class and the patrol's
departure. Arc's POV.

**What it establishes.**

- **The year's order** (`22-` §2). Outrider first, up through the weight classes, Leviathan immediately before
  the Kestrel, Kestrel last. The chapter gives no order for the Janissary or the Culverin, and only these four
  positions are stated.
- **The Outrider's build** (`07-` §2, `02-` §1, `12-` §7). Eighteen metres, about two metres taller than a
  Tyro's sixteen; integrated fuel tanks and vectoring nozzles from the factory where a Tyro needs the
  low-altitude drop pack; 94.4 km/h unassisted and 110 km/h on the thrusters. Its guns, adaptive camouflage
  and 40 t are already recorded.
- **The training module** (`20-` §1). A level stretch of grassland with a ridge and a brook, and a fuelled
  Outrider's thrusters set the grass smoking — the sim's fire is cosmetic.
- **The Torean course** (`12-` §6, `22-` §1, `species/torean.md` §3). Halliday Hall, the only Torean on the
  academic faculty, the syrinx, the tonal language, the consolidation on the ark-ships, the exact full name,
  and the four surnames.
- **The patrol** (`12-` §3, `22-` §2). The unit call sign **Salamander**, the crew Kievit picks, four 'Mechs,
  a week's supplies, Libby's last word, and Jastrow's flame gun test.
- **Semirye** (`22-` §2). Grounded pending scans, off the patrol roster, doubtful of finishing, and the cause
  of her first concussion.
- **The Harriers** (`06-` §5, `12-` §8). Arc uses the name for the Torean fleets as a body.

**Matched already, and left alone.** The five models and the five-hour battery (`07-` §2, `12-` §6); the Tyro
at 35 t, 16 m, four hardpoints (`02-` §1); the Outrider's 40 t, 2× 20 mm and 2× L-27, CO-4, adaptive
camouflage (`12-` §7); three Tyros and a Pulsar (`12-` §3); the Harriers, the Black Raptor Fleet, the four
fleets and the hundred and forty-five years (`06-` §5); Syrinx, the tonal language, the consolidation and Zee
as a phoneme (`species/torean.md`); Seung's medical gate and the centrifuge (`12-` §6, `22-` §1); the
officers' club (`12-` §6); the code of conduct and the demerits (`12-` §6).

**Judgement calls.**

1. **The reference docs already cite ch. 97.** `06-` §5 and `species/torean.md` were compiled from the whole
   capture ahead of this sweep, so this pass confirmed them against the chapter rather than adding them again;
   anything they had wrong is corrected there, not duplicated here.
2. **"Salamander" is a call sign, not the squad.** Ch. 97 is the patrol's unit call sign; the *Salamander
   Squad* of chs 99, 103 and 104 is a formation, and `12-` §3 records both without merging them.
3. **The speed split is recorded, not reconciled.** The roster gives "thrusters 94 km/h" (`12-` §7); ch. 97
   has 94.4 km/h unassisted and 110 km/h on the thrusters. Both stay; the equipment row carries the chapter's
   figures and names the roster's.
4. **Eighteen metres and sixteen agree.** Ch. 97's Outrider is "about two meters taller" than the Tyro, and
   `02-` §1's Tyro is "approximately sixteen meters", so no conflict is raised and the Tyro's figure is left
   as the source.
5. **Four surnames is settled, the hedge was ours.** `species/torean.md` had "three or four"; ch. 97's
   professor corrects a cadet's three to four, and the count was already four fleets in `06-` §5, so the file
   now says four and cites 97.
6. **The weight-class order is not a full order.** "Working my way up through the weight classes" is Arc's
   phrasing and does not place the Janissary and the Culverin; only the four stated positions are recorded.
7. **"War studies" and ch. 94's "Applied Tactics and Simulations" are kept apart.** Ch. 94 has Christina out
   of the tactics course and ch. 97 has DeVault bounce her out of the war studies programme; both are recorded
   in `22-` and the docs do not decide whether they are the same act.
8. **The corpsman detail is an exception, not a rewrite.** `20-` §1 keeps the corpsman protocol as the ch. 96
   practice, and `22-` §1 records that ch. 97's first connections go unwatched.
9. **Semirye's first concussion has a cause.** Ch. 97's skiing fall at eleven is added to her row alongside
   the ch. 75 childhood crash that nearly cost her the lace; nothing says they are the same accident.
10. **The chapter ends at the gate.** The patrol is loaded and cleared, and nothing about the jungle operation
    itself is established.

**Open, and where it now lives.**

1. Whether the Harriers is the Black Raptor Fleet or Toree's fleets as a body — `12-` §8.
2. Whether Cassie's room moved — `12-` §8 (carried from ch. 96).
3. What Milla caught on K2-155d — `11-` §10 (carried from ch. 96).

## 74. Chapter 98 (Outstanding Threats), checked

19 August 2848, Academy Hill, Vidako. Jessica Morrow's first POV chapter: a guard briefing on the three
threats standing against the princess imperial.

**What it establishes.**

- **Jessica's rank** (`22-` §2, `11-` §5). **Special agent**, held after "nine months living her life as a
cadet at the academy", and taken as her own condition for heading the detail.

- **The briefing room** (`12-` §6). The room Sandhurst's group used as a war room, ten chairs, an electronic
lock, and Clarke's sweep and jammers.

- **The detail's reach** (`12-` §4, `22-` §2). Ten chairs and ten times last year's resources; the kitchen
posting, the 'Mech monitors, the geostationary commsat, the Luna precedent, and the stated priority of
princess before boyfriend.

- **The principal's calendar** (`22-` §2). Three years, with New Toledo, jungle patrols, San Teodoro, Terra,
Zurah V and the *Honorius* tour named as expectation.

- **Cuevas's file** (`22-` §3). Full name, age, the tap under sealed warrant, the two-assignation finding,
and the leak priced at two thousand credits.

- **The bomb** (`22-` §2, `11-` §3). A device on a 'Mech battery, *The Sad Clown*, 29 August, Pinnacle
Station security.

- **The quarantine** (`22-` §2, `11-` §10). Seung collects Milla from Tycho Hall; the order filed an hour
later and approved by Marlowe half an hour after that.

- **Biodine's 2837 dig** (`11-` §2, `22-` §1). A decade-old expedition to the same world, its deaths, its
settlement, and **Daniel Brantly**.

- **Aegis at work** (`19-` §6). Supplying a forgotten fact, forecasting Cassie's reaction, and arguing the
detail should have been issued neural lace.

**Matched already, and left alone.** Jessica's mandate, methods and access (`22-` §2, `12-` §4); Aegis and
its two copies of the Radecki recording (`19-` §6); Kaia, Eshika Kana and Lynn Clarke as named guard (`12-`
§4); Kaia in the Alu'kan contingent (`species/alukan.md`); Rimas as first-year tech student and crew chief
(`22-` §2); Milla, Seung and the rash (`22-` §2, `11-` §10); Vogel's authority over the quarantine rule
(`22-` §1); the fleet academy on Luna and its place in the three academies (`11-` §3); the study rooms and
the officers' club (`12-` §6); Tarquin Radecki and the appropriations seat (`22-` §3); the Palacio de las
Orquídeas (`11-` §3).

**Judgement calls.**

1. **A guard rank is not an academy one.** "Special agent" goes into `11-` §5 with the court's titles rather
than `12-` §7's formation ranks, because the chapter presents it as a promotion inside the Imperial Guard
and not a cadet grade.

2. **The three years are a projection, not a schedule.** "probably Zurah V between semesters" is Jessica's
estimate and is recorded with that hedge; nothing in the chapter dates any of the visits.

3. **The bomb is a plan, not an outcome.** Ch. 98 stops before the twenty-ninth. `22-` records the plot and
the interception Eshika is preparing, and says nothing about whether it works.

4. **Benny and Benjamin are recorded side by side.** Ch. 76's narrative and its cast list have **Benny**;
ch. 98 has **Benjamin**. Neither is corrected to the other.

5. **Daniel Brantly leaves the unplaced list on this pass's evidence only.** Ch. 98 makes him Vogel's
husband and one of the 2837 dead, so `22-` moves him out of §7 into §1 and keeps the ch. 116 reference the
list already carried, since that chapter has not been swept here.

6. **Two expeditions, one woman.** The 2837 Biodine dig had **Amity Vogel Brantly** as a graduate student;
the dig whose crates reach the academy in ch. 92 is the one "the professor who led the expedition" ran.
`22-` §1 records both roles and does not merge them, and nothing says what she was doing in the eleven years
between.

7. **The first name agrees, and stops there.** Ch. 98 has "Amelia Marlowe"; `22-` §1 already carries
**Amelia Raab Marlowe** from later chapters. No correction is made either way, and the middle name is not
attributed to this chapter.

8. **The rash is quarantined, not explained.** `11-` §10 still carries the question and now records what the
quarantine order was — filed by Seung, approved by Marlowe — while saying plainly that no chapter names the
condition.

9. **The commsat and the 'Mech monitors are capability, not crunch.** No figures are given for either, so
they stay in `12-` §4 with the guard and out of `07-`.

10. **Cast colour stays in the cast.** Kaia's size, Eshika's notes and Clarke's sleeping are quoted in `22-`
§2 and nowhere else; the chapter gives them no bearing on the threat work.

11. **Aegis's judgement is recorded as Aegis's.** That every agent should have had lace and an AI is the
AI's opinion in a private exchange, and `19-` §6 attributes it rather than treating it as guard policy.

**Open, and where it now lives.**

1. What Milla caught on K2-155d — `11-` §10 (carried, and narrowed by the quarantine).

2. Whether Amity Vogel went back to K2-155d for her husband — `11-` §10 (new).

3. Whether the Harriers is the Black Raptor Fleet or Toree's fleets as a body — `12-` §8 (carried).

4. Whether Cassie's room moved — `12-` §8 (carried from ch. 96).

## 75. Chapter 99 (The Snarl), checked

21 August 2848, the Snarl, Vidako. The patrol's second day in the jungle: the camp, a day's march on the
Medisynth team's trail, and the edge of the Snarl at sundown. Arc's POV.

**What it establishes.**

- **C'rise's range, in figures** (`species/leshii.md` §3, `22-` §2). Ten or twenty metres unaugmented, a
thousand times that with the crystals, further for a familiar mind, and a theoretical anywhere-on-the-planet
from orbit.

- **The squad's method** (`12-` §3). Kievit as Salamander Actual, the triangle formation, C'rise as the
detector, the extract plan, and the Sakers meeting them halfway.

- **Sakers against the Snarl** (`06-` §2). They cannot land in the death root: unarmoured and without plasma
blades, they would be crushed.

- **The Snarl itself** (`06-` §2). The centre of the death-root spread, locally at least, which is a sharper
definition than the docs carried.

- **Broadleaf Industrial Zone** (`11-` §3, `09-` §2). The complex, its company housing, the bay bridge to
Coastside, and the relays that keep comms steady.

- **Medisynth Pharmaceuticals** (`09-` §2). A bioprospecting corporation, and the paperwork trail that
reached Libby.

- **The comms plan** (`12-` §3, `species/leshii.md` §3). C'rise to Rain to Libby, and the observation that
it is an EMP-proof network.

- **Talon** (`19-` §6). Named and given the sensor work beside Iceni and Lyra.

- **Camp practice** (`13-` Fauna, `species/leshii.md` §7, `22-` §2). The Kevlar bedding, the ration trial,
and "klicks" as Kievit's idiom.

**Matched already, and left alone.** K'in and Neto (`04-`, ch. 71); Uptown, Coastside and the spaceport bay
(`11-` §3); the death root and the Snarl as a region (`06-` §2); C'rise's thousandfold factor and the Pulsar
(`22-` §2, ch. 73); LeShaii telepathy as the fleet's comms answer (`species/leshii.md` §3, already citing
ch. 99); Skuld as scenario builder (`20-` §3); the Salamander Squad and unit seventeen (`12-` §3); Calle
Infierno in the Valley (`12-` §6); the zombie fly's habits (`13-` Fauna).

**Judgement calls.**

1. **The IZ was in the wrong place in our own reference and has been corrected.** `11-` §3's New Toledo row
read "an airport with a press cordon, and Broadleaf's IZ outside it". No chapter in the capture places a
Broadleaf IZ near New Toledo — the only mention of the complex is ch. 99, which puts it across the bay from
Coastside on San Teodoro's coast, and `09-` §2 already had it outside San Teodoro. The clause is removed
from the New Toledo row and the IZ given its own entry.

2. **The range figures are a split, not a correction.** Ch. 73 has a thousandfold factor turn five or six
metres into five kilometres; ch. 99 has ten or twenty metres become one or two hundred klicks. Both stay,
and `species/leshii.md` §3 now says so explicitly rather than choosing one. **External note (Discord, 29 September and 3 October 2026):** the author acknowledged the arithmetic — 10–20 m × 1,000 is 10–20 km, not 100–200 km — with "I might have messed up" and "it's definitely something I may adjust". No revised chapter exists, and the ch. 99 figure stays as printed.

3. **"Klicks" is recorded as Kievit's idiom.** She corrects C'rise's "kilometers" and says "We call them
klicks while we're running around out here"; the docs keep kilometres in the figures and the aside in the
cast row.

4. **The mole rats line leaves the squad open.** Arc's worry about "a very bad look in front of the mole
rats" implies first-years are somewhere in the picture, but the chapter puts four pilots in four 'Mechs and
no other cadet on the ground, so the composition is filed open in `12-` §8 rather than decided.

5. **"Lost its scientists to the death root" is not from this chapter.** `12-` §3's Salamander Squad row
carried that from the chs 103–104 material compiled ahead of this sweep. Ch. 99 has the team missing,
afraid, and at the edge of C'rise's range, and nothing more, so this pass adds only what ch. 99 says.

6. **The day count is the chapter's own.** It calls the morning "their second day in the jungle" and heads
the scene 21 August, with the patrol leaving on 19 August; the count is recorded as written and not
renumbered.

7. **Medisynth is filed as a corporation, not as a vehicle.** `07-` §9's unchassised medical vehicle and ch.
99's pharmaceutical house share a name and nothing else on the page, so the corporation goes into `09-` §2
and the question of whether it builds the vehicle goes to `07-` §9 as an open item.

8. **The Broadleaf relays are capability, not crunch.** They explain steady comms along the coast and give
no figures, so they stay in `11-` §3 with the site and out of `07-`.

9. **Talon was already recorded, from ch. 135.** Ch. 99 is a year earlier than the chapter that first put it
in the docs, so `19-` §6 now cites both and quotes the earlier naming.

10. **Skuld's request is filed as a request.** Kievit wants LeShaii 'Mechs modelled in the sims and Arc
answers "When we get back"; nothing on the page says it happened, so `20-` §3 records the ask.

**Open, and where it now lives.**

1. Whether first-years are with Salamander Squad — `12-` §8 (new).

2. Whether the Medisynth medical vehicle is made by Medisynth Pharmaceuticals — `07-` §9 (new).

3. What Milla caught on K2-155d — `11-` §10 (carried).

4. Whether Amity Vogel went back to K2-155d for her husband — `11-` §10 (carried from ch. 98).

5. Whether the Harriers is the Black Raptor Fleet or Toree's fleets as a body — `12-` §8 (carried).

6. Whether Cassie's room moved — `12-` §8 (carried from ch. 96).

## 76. Chapter 100 (Among the Roots), checked

21 August 2848, the Snarl, Vidako. The night run into the death root and the dawn cutting-out of the
Medisynth team: the colony's structure and behaviour, the flame gun's price, and the squad's first contact
with Tecuatl. Arc's POV.

**What it establishes.**

- **The colony, in the field** (`06-` §2, `13-`). Root walls thirty or forty metres high over trunks it has
killed and now carries, a canopy left open by the death of everything else, scarlet flowers, and a gap below
the size of a zombie fly.

- **How it hunts** (`06-` §2, `13-`). Vogel's Hard Burn lecture quoted as the biology — carnivorous,
predatory, a mycelial network that "functioned as a kind of brain" — and then the behaviour: the ambush
timing, the recoil, and fifty metres of tendrils lashing back the moment the knots are cut.

- **Whether it can crush a 'Mech** (`06-` §2, `06-` §8). Kievit's official no, the ribcage and the confirmed
deaths, and the overgrown hulk as hearsay. Filed as an open question rather than smoothed into either
answer.

- **Fire, and what it costs** (`06-` §2, `13-`). The colony ignites and the fire spreads along the roots;
the smoke is visible twenty or thirty klicks out; and the air turns toxic, which puts the 'Mechs on liquid
oxygen and the rescue on a clock.

- **The flame gun's endurance** (`07-` §2). The 750-litre tank emptied in one engagement — the first thing
in the sweep that prices the gun in time rather than shots.

- **The drop pack's fuel** (`07-` §2). 72% and yellow after the ravine crossings, against a chassis battery
at 91%: the pack's counter read aloud, which is what the record said it had.

- **The extraction** (`12-` §3). One 'Mech to each truck and one on the flame gun, Cassie tearing a truck
free and carrying it, and the Tyro staggering under it.

- **Tecuatl** (`22-` §3). His first voice on the page: the open channel, the coordinates, the trapped trucks
and the two people outside.

- **The AIs conferring** (`19-` §4). Iceni's toxic-air clock, and "We've discussed it, yes. And we've each
informed our partner" — four AIs holding their own conversation and briefing their pilots from it.

- **The scenario frame** (`06-` §7, `06-` §9). The Snarl extraction gains its method, and the chapter index
gains its chapter.

**Matched already, and left alone.** Chel's crescent (`04-`, ch. 71); the Thermic Labs gun, its tank and its
170 metres (`07-` §2, `09-` §2, chs 55, 60, 95, already citing 100); the Tyro's mass and its emergency
oxygen (`02-`, `07-` §2, chs 45, 73); the Pulsar's crystals pulsing under a psycher's use and panic as a
LeShaii attack (`species/leshii.md` §3, §4, both already citing ch. 100); death root and the Snarl as a
region (`06-` §2, `13-`); Salamander Squad and unit seventeen (`12-` §3); Tecuatl's name, title and
expedition (`22-` §3, ch. 103).

**Judgement calls.**

1. **The ch. 78 citation was ours, and ch. 100 retires it.** `06-` §2 still read that death root "grabs
vehicles and mechs and drags them down (ch. 78, 128)" — the leftover §8 item 12 was written to flag exactly
that. Ch. 78 is Arc's disciplinary hearing and ch. 100 is the chapter that shows the grab, so the citation
is replaced and item 12 now records the answer.

2. **No numbers invented for the colony.** Thirty or forty metres of root wall, fifty metres of lashing
tendrils, a hundred and seventy metres of flame and twenty or thirty klicks of smoke are all the chapter's
and all go in as the chapter's. The bestiary entry keeps our 24 Wounds and gains nothing: the chapter gives
behaviour, not a stat line.

3. **"Officially, no" stays a quotation and becomes a question.** Whether the growth can crush armour is the
one thing here a table would most like settled, so it is filed in `06-` §8 rather than answered in `06-` §2
on the strength of an anecdote Kievit explicitly cannot source.

4. **The endurance figure is the useful thing, and it has no number.** "I'm out of fuel!" after one
engagement is better crunch than a shot count the chapter never gives, so `07-` records the tank emptying in
a single fight and leaves any conversion to the next equipment pass.

5. **The AI row is behaviour, not a rule.** Ch. 48 already had the AIs cross-checking analysis in a planning
session; ch. 100 has them doing it unasked and then reporting separately to four pilots. `19-` §4 gets the
second row beside the first, and no capability is claimed beyond what the chapter shows.

6. **Tecuatl keeps 103 and gains 100.** The row's "expedition three" comes from ch. 103, where he gives his
full name and title; ch. 100 has only "Doctor Tecuatl, head of this expedition", the first time he speaks.
Both citations stand, the earlier chapter first.

7. **The panic is left where it already was.** `species/leshii.md` §3 cites ch. 100 for a wave of panic as a
LeShaii attack and §4 for the crystals, so the chapter's ending adds nothing to the species doc; the log
records the scene and the doc is untouched.

8. **The two missing team members are not a doc item.** Iceni finds cloth, a boot and bloodstains, and Arc
keeps it from the scientists. The chapter never says they are dead, and the rescue that answers it is ch.
102's, so recording casualties here would be the sweep writing ahead of the text.

**Open, and where it now lives.**

1. Can death root crush a sealed 'Mech — `06-` §8 (new).

2. Whether first-years are with Salamander Squad — `12-` §8 (carried; ch. 100 is still four machines).

3. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

4. What Milla caught on K2-155d, and whether Amity Vogel went back for her husband — `11-` §10 (carried).

5. Whether the Harriers is the Black Raptor Fleet or Toree's fleets as a body — `12-` §8 (carried).

6. Whether Cassie's room moved — `12-` §8 (carried).

## 77. Chapter 101 (Muster), checked

22 August 2848, Academy Hill, Vidako. C'rise's message across the jungle at 04:35, the commandant's alert,
and the ad-hoc platoon standing on the tarmac by first light. Rain's POV.

**What it establishes.**

- **The Muster platoon** (`12-` §3). Four named squads, the machine mix, the sixteen-hangar lift, and Vee's
force chart with the commandant's one constraint on it.

- **Threat condition Alpha** (`12-` §6). The academy's alert state, called from the commandant's office,
with the klaxon, the recorded announcement and the tablet notice.

- **Acting command** (`11-` §5). Marlowe hands Academy Hill to Lieutenant Kekoa and takes Libby as her XO,
with a debrief on her return.

- **Lizzie** (`19-` §6). Vee's AI, named in passing as the one that sends the notes — another of the cadets' AIs on the page, and the first mention of Vee's.

- **Whisper's log** (`19-` §4). The telepathic message recorded as evidence and quoted back in the office,
and the neuron reading that goes with it.

- **The relay at range** (`species/leshii.md` §3). C'rise reaching Rain from the Snarl: the pain, her own
apology, and coordinates delivered as light.

- **Feathers, and custom** (`species/torean.md`, `species/alukan.md`). Vee sleeping without a nightshirt,
and Whisper on Rain's refusal of her people's mating practices.

- **Two figures, taken again** (`02-`, `07-` §2). The pilot's height above the ground as fourteen metres
rather than sixteen, and the Revenant Wolf as "nearly double the mass of a Tyro".

- **Milla's absence** (`11-` §10, `22-` §2). Three days, an escort by military police, and no return to the
dormitory or to class.

**Matched already, and left alone.** The Revenant Wolf (`07-` §2, `12-` §5, ch. 80); the chassis mix and
their tonnages (`02-`, `07-` §2); the Broadleaf 30 mm rotary and the Thermic Labs gun (`07-` §2); Sakers as
'Mech lift (`12-` §4); Amarok (`11-` §7, `19-` §6, already citing 101); Whisper (`19-` §6); Libby and Kekoa
as officers (`11-` §5, `22-` §1); Milla's quarantine (`11-` §10, already open); C'rise's telepathy as an
EMP-proof network (`species/leshii.md` §3, already citing 101); Tycho Hall, room 207 and the third floor
(`12-` §6); Academy Hill and its tarmac (`12-` §6).

**Judgement calls.**

1. **The sixteen is arithmetic, and it is marked as arithmetic.** The chapter never says "sixteen 'Mechs":
it enumerates nine Tyros, three Outriders, two Janissaries, one Culverin and the Wolf, opens sixteen hangars
and puts a Saker under each machine. The sum and the lift agree, which is why `12-` states the count — and
states it as a sum of the enumeration rather than as a figure the chapter gives, on the same rule that keeps
the fleet's 750 as inference.

2. **The Tyro's height is now a split, not a correction.** Ch. 24 has a cadet looking down "from a height of
approximately sixteen meters"; ch. 101 has the connected point of view "fourteen meters above the floor of
the hangar". Both are the same measurement, so `02-` keeps both with the difference named, and the tables
keep sixteen. Choosing one would be the sweep normalising a narration difference.

3. **Nothing is invented around Alpha.** The alert ladder has exactly one rung in the capture — threat
condition Alpha, with no Bravo, Charlie or lower state named anywhere — so `12-` records the state, the
klaxon and the notice, and says nothing about what a lower condition would be.

4. **Kekoa's command is a delegation, not a promotion.** "Transferring command of the academy to Lieutenant
Kekoa until my return" is an acting appointment with a debrief attached, and `11-` §5 records it as such
beside the rank ladder rather than entering him as commandant.

5. **Lizzie is recorded for what the chapter shows and no more.** She exists as the AI whose notes go to
Marlowe and Libby. Whether she is a personal AI on the Whisper pattern, or something else, is not stated, so
`19-` §6 gives the name and the one job.

6. **Milla gets no diagnosis and no closure.** Ch. 101 adds a second account of the same afternoon —
military police before curfew, where ch. 98 has Doctor Seung collecting her — and both are kept, the open
item is extended rather than answered, and no reading of the rash is offered.

7. **The Revenant Wolf's mass is the prose's reading.** "Nearly double the mass of a Tyro" is a shade under
seventy tonnes against the sheet's sixty. It is a loose comparison in a character's head rather than a
specification, so `07-` names the gap and leaves the stat line alone.

8. **The date boundary is recorded, not resolved.** Ch. 100 is headed 21 August and its night run ends at
the dawn ch. 101 is dated 22 August; the two headers stand, and this entry takes 04:35 on the 22nd as the
muster's clock because that is the chapter's own.

**Open, and where it now lives.**

1. The Muster platoon's unnamed pilots — `12-` §8 (new): eleven of sixteen are named.

2. What Milla Cieszyński caught on K2-155d — `11-` §10 (carried, and now with ch. 101's escort).

3. Whether Amity Vogel went back to K2-155d — `11-` §10 (carried).

4. Whether first-years are with Salamander Squad — `12-` §8 (carried).

5. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

6. Can death root crush a sealed 'Mech — `06-` §8 (carried from ch. 100).

7. Whether the Harriers is the Black Raptor Fleet or Toree's fleets as a body — `12-` §8 (carried).

8. Whether Cassie's room moved — `12-` §8 (carried).

## 78. Chapter 102 (The Rescue), checked

21 August 2848 by the chapter's header, the Snarl, Vidako — the same continuous morning as chs 100 and 101:
the trucks cut free, carried out through a running fight, and the relief arriving. Arc's POV.

**What it establishes.**

- **The fear effect, priced** (`06-` §2, `species/leshii.md` §3). Every tendril limp and twitching, the
roots round the Pulsar recoiling as if burned, half a kilometre bought and then a colony that came on
harder.

- **The herding** (`06-` §2). Iceni's 68/32 count, Kievit's reading of it as a steer, and the order to break
into the heavier side.

- **The ground as a weapon** (`06-` §2). Roots squeezing a crevice's cracks until the rock shattered and the
cliff came down on the carriers.

- **Awareness** (`06-` §2, `06-` §7). "Our mistake was to treat this thing like an environmental hazard.
It's just as aware as a tree cat or a cornibus" — and a change of appetite once civilians were aboard.

- **The 1,200 rounds** (`07-` §2). A hundred three-round bursts from each gun until both were dry: the
magazine figure this record carries, confirmed in action.

- **Medisynth's livery** (`09-` §2). The blue mark on all three trucks — an M with a long stem in a
snake-like s, read in the text as the rod of Asclepius.

- **The carry out** (`12-` §3, and "Salamander Prime"). Single file, the carrying mechs alternating blade
hands, Arc's one-armed truck, Kievit at the rear and then handed command back.

- **The spike and the arithmetic** (`19-` §4). Iceni talking Arc down from a cortisol spike and counting
attack rates by side in the middle of a fight.

- **The training that worked** (`species/leshii.md` §3). Cassie comes out of the wave fighting and credits
the meditation lessons; the wave hits friends as well as the colony.

- **Sixteen metres again** (`02-`). A plate knocked off a Tyro's upper torso "from sixteen meters up", which
sides with ch. 24 against ch. 101.

**Matched already, and left alone.** The Snarl and death root (`06-` §2, `13-`); the Salamander squad, unit
seventeen and unit twelve (`12-` §3); the Medisynth team as a story fact (`12-` §3), with the question of
what builds the Medisynth vehicle still open (`07-` §9); the Muster platoon and its relief (`12-` §3, `12-`
§6); Rain and Whisper (`19-` §6); Marlowe's Revenant Wolf (`07-` §2, `12-` §5).

**Judgement calls.**

1. **The fear effect is a pause with a distance on it, not a save.** `06-` §2's rule gives a table one turn
of release, and the chapter gives a narrative scale — "perhaps half a kilometre" before the colony recovered
— plus a warning that it came back worse. Both are recorded; neither is turned into a hex range, because the
chapter's distance is how far the squad carried the trucks, not how far the effect reached.

2. **The 1,200 rounds is arithmetic that agrees.** Three-round bursts from each of two guns, a hundred
trigger pulls, both dry: 600 a gun. The record already carried 1,200 between them from the workbook, so ch.
102 is cited as confirmation rather than as a correction, and the rule of three-round bursts is the one the
prose states.

3. **The date is the book's split, recorded and not repaired.** Chs 100 and 102 are both headed 21 August,
ch. 101 is headed 22 August, and all three are one continuous morning: ch. 101 is the muster before dawn and
ch. 102 the rescue after it. Each log entry keeps its own chapter's header and the audit says so, rather
than picking a date the book does not.

4. **"Salamander Prime" is a variant, not a second call sign.** `12-` §3 already has Kievit as "Salamander
Actual"; Arc's "Salamander Prime" is the only other form in the sweep. The row records both and does not
promote one over the other.

5. **The wave's friendly fire is narration, not a new mechanic.** It takes Arc at his harness and leaves
Kievit swinging at nothing, which is the interesting part for a table — but `05-` and `species/leshii.md`
already carry the psychics' rules, so the effect is described in the species doc and no friendly-fire rule
is invented from one scene.

6. **The sixteen metres now has a majority.** Ch. 101's fourteen is against ch. 24's sixteen and ch. 102's
"from sixteen meters up". The split note says two against one and the tables keep sixteen, which is the
least the sweep can do without pretending ch. 101 does not say what it says.

7. **Medisynth's livery is identity, not a product.** A blue rod-of-Asclepius mark on three grav-trucks says
what the corporation looks like; it does not say the corporation makes the Medisynth vehicle `07-` §9 has
open, and the open question stays open.

8. **Nothing is said about the root node.** The team's explanation is ch. 103's, and the previous entry
promised not to pre-empt it. This chapter's loose end — whether the colony feels fear — is the only one
filed.

**Open, and where it now lives.**

1. Does the colony feel fear, or only answer a stimulus — `06-` §8 (new).

2. The Muster platoon's unnamed pilots — `12-` §8 (carried).

3. What Milla Cieszyński caught on K2-155d — `11-` §10 (carried).

4. Whether Amity Vogel went back to K2-155d — `11-` §10 (carried).

5. Whether first-years are with Salamander Squad — `12-` §8 (carried).

6. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

7. Can death root crush a sealed 'Mech — `06-` §8 (carried from ch. 100).

8. Whether the Harriers is the Black Raptor Fleet or Toree's fleets as a body — `12-` §8 (carried).

9. Whether Cassie's room moved — `12-` §8 (carried).

## 79. Chapter 103 (A Question of Sentience), checked

21 August 2848, the Snarl, Vidako — the same date as chs 100 and 102, and the clear-up after the rescue.
Arc's POV.

**What it establishes.**

- **The force chart, completed** (`12-` §1). A 'Mech as a three-man cell, twelve marines to a squad, no
mixing below company level, and at company level 'Mechs with infantry, grav-tanks and Sakers — plus wings
and carrier battle groups in space.

- **The Muster platoon, counted** (`12-` §3). A full-strength platoon is sixteen by fleet standard; Marlowe
brings none of her marines, comes down on thrusters and drop packs, and keeps the Culverin thirty klicks out
on a bluff.

- **"Bad News Sandhurst"** (`12-` §3). Kievit's proposal, recorded as a proposal: the sweep's first attempt
at a call sign for Arc.

- **The rhizome and the epiphyte** (`06-` §2, `13-`). How the colony spreads and how it climbs, which is the
canon answer to why the Snarl is so hard to clear.

- **Mature colonies** (`06-` §2, `13-`). The older, larger colonies react and hunt; the ones nearer the city
are juvenile — and nobody had taken a mature root node before this expedition.

- **The root node** (`06-` §2, `13-`). The extraction is the wound that explains ch. 102: C'rise's "you
ripped out one of its eyes", and the node left behind in the Snarl.

- **Sixteen against four** (`06-` §2). "Devastated so thoroughly by sixteen" — the platoon's work on the
organism that had run a squad off, with the caveats the chapter itself gives (fresh, fully loaded, half of
it heavier).

- **Sentience, officially** (`06-` §2, `11-` §4). A recommendation to Townshend for re-evaluation with a
LeShaii consultant and a request to him and Montalban for a ban on experimentation and harvesting.

- **The Culverin's thirty klicks** (`07-` §9, `02-`). Fire support kept far from the fighting, against a gun
that reaches 18 km; and a second, independent figure for its mass.

- **The legal line on telepathy** (`species/leshii.md` §3). Passive receiving is allowed and digging is not,
stated in the field by Cassie and then used by the commandant.

- **C'rise's instinct** (`species/leshii.md` §3). The wave is untrained self-defence, not a technique, and
she apologises for it.

- **The cast, extended** (`22-`, `11-` §4). Tecuatl's confession, Marlowe's field authority, Arc's
mech-envy, de Ligne as the bluff, Seung's team cutting the trucks open, Townshend's rank split.

**Matched already, and left alone.** The force structure's core (`12-` §1, already citing ch. 103 for the
platoon, the cell and the wing); Tecuatl's name and title (`22-`); the psycher-ink and the octopus
(`species/leshii.md` §3, already citing ch. 103); the Culverin's 70 t (`02-`, `21-`); the Revenant Wolf and
the drop pack (`07-` §2); Seung and the corpsmen (`22-`); Marlowe as commandant and Townshend as
superintendent (`22-`).

**Judgement calls.**

1. **The force chart is the chapter's, not ours.** `12-` §1 already carried squad, platoon, cell and wing
from ch. 103 — the sweep confirms it rather than adding it — so the only new writing there is the company
level and the space wing, which the doc had not taken from the passage.

2. **"Full-strength" is a standard, not a count invented for the scene.** Ch. 101 draws sixteen machines on
the tarmac; ch. 103 supplies the term that makes them a standard platoon rather than a lucky number, and the
Muster row now carries both.

3. **The Culverin's thirty klicks is posture, not range.** The workbook's 127 mm reaches 18 km, and a
fire-support machine 30 km out could not shoot the fight it was supporting. The chapter never has it fire,
and the distance is what the promise to Doctor Seung bought — stay far in the rear — so the record keeps 18
km as the gun's reach and notes the placement as a deployment question. Nothing is restatted.

4. **"Bad News Sandhurst" is a proposal.** Kievit offers it and nobody uses it again in the chapter; the
record calls it the first call sign offered to Arc and does not promote it. The author's own cast note,
which speculates whether it will stick, is a dramatis-personae annotation and is not added.

5. **Townshend's rank is split inside one chapter.** Marlowe says she must report to "Admiral Townshend" and
then recommends to "Rear Admiral Townshend"; the cast row says so and keeps Rear Admiral, which is what chs
53 and 101 give.

6. **Lady Ren's ownership is not settled here, and the docs now say so.** Ch. 103 has Arc speak of the
machine as one he could have been piloting; `12-` §7 has it as a Sabran refit that will go back to Vidako
with Cassie; `11-` §4 has it as Marlowe's heavy at ch. 112. Three readings, one machine, and ch. 112 is not
yet swept — filed open in `12-` §8 rather than decided.

7. **Tecuatl's biology goes to the threat doc, not a bestiary rewrite.** Rhizome, epiphyte, mature colonies
and the root node all describe the same organism chs 100 and 102 already stat; `13-` and `06-` record the
behaviour and the numbers stay as they were.

8. **The sentience question is a policy, not a stat.** It is recorded where the docs keep policy (`11-` §4)
and where they keep threats (`06-` §2), with the open question in `06-` §8. No intelligence rating is
invented from a recommendation that no chapter says was acted on.

**Open, and where it now lives.**

1. Is death root sentient, and does the ban hold — `06-` §8 (new).

2. Who flies Lady Ren, and for whom — `12-` §8 (new).

3. The Muster platoon's unnamed pilots — `12-` §8 (carried).

4. What Milla Cieszyński caught on K2-155d — `11-` §10 (carried).

5. Whether Amity Vogel went back to K2-155d — `11-` §10 (carried).

6. Whether first-years are with Salamander Squad — `12-` §8 (carried).

7. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

8. Can death root crush a sealed 'Mech — `06-` §8 (carried).

9. Whether the Harriers is the Black Raptor Fleet or Toree's fleets as a body — `12-` §8 (carried).

10. Whether Cassie's room moved — `12-` §8 (carried).

## 80. Chapter 104 (Gamma Squad), checked

21 August 2848, the Snarl, Vidako, and the march home to 25 August. Arc's POV. The first chapter in the
sweep set entirely after a fight.

**What it establishes.**

- **The march home, sized** (`12-` §1). Twenty 'Mechs, "seven hundred tons", a full platoon of four squads plus an ad-hoc scouting squad,
  ninety-minute watches in rotation, and the battery swap that evened out the cells — the sweep's worked
  example of a force improvised in the field.

- **The scouting squad** (`12-` §3). Taiwo, Fortin and Lynstan-Hanigata in three Outriders, thirty klicks ahead, two hours' warning, "a little
  understrength", and no designation anywhere in the chapter.

- **The squad moves** (`12-` §3). Delta broken up into Beta and Salamander, Gamma handed to Arc, Salamander left at four for the march —
  recorded as field orders on the existing rows, not as a new order of battle.

- **The battery swap and the Sakers** (`07-` §2). A four-battery trade that spreads the lowest cells across an over-strength force without adding energy, and
  five Sakers committed to one operation with none left to lift the 'Mechs.

- **The Culverin's unpopularity** (`07-` §2, §9). Not armour but doctrine: no manoeuvrability without Outriders to find targets and Janissaries to keep it
  alive, and "hardly anyone wants to actually be the one in the cockpit".

- **De Ligne's terms** (`22-`, `07-` §9). The Thursday brain scan, the weekly rescan, the month out of the cockpit that became a sim clearance, the
  maximum-range drop, and the medical discharge waiting behind one more concussion.

- **Marlowe's refusal** (`22-`, `12-` §1). No recovery of the dead, the cost of the exercise stated outright, and the march run as a push into enemy
  territory because permission would never have been given.

- **Cassie's first fight, after** (`22-`). The adrenaline crash, recorded as what the chapter calls it — a normal reaction, not an injury, and nothing
  in the text treats it as one.

- **Vee's staff work, Iyer's record** (`22-`). Marlowe teaching by drafting, against Vee's stated wish to fly; and the court martial priced for the first
  time, in Arc's own words.

- **Our Lady of Mercy** (`11-` §3). The downtown hospital, its helipad, and the medical chain that puts an academy casualty there rather than in
  the infirmary.

- **The telepathy amplifier** (`species/leshii.md` §4). The Pulsar described as a machine built to amplify its pilot's telepathy, which is the canon explanation for
  how far C'rise reached and what it cost Rain.

**The numbers kept separate from the establishment.** Ch. 103's chart (squad four, platoon sixteen) is not
amended. Ch. 104's twenty 'Mechs are recorded as an over-strength ad-hoc force — Salamander at five, a scout
squad of three bolted on, Delta's people redistributed — and the "seven hundred tons" is marked as Arc's own
estimate, which reads as twenty machines at a Tyro's thirty-five tonnes.

1. **The platoon is over strength, and the docs say so.** "A full platoon of four squads" plus the scouting
squad is not sixteen machines, and `12-` §1 now states both the standard and the exception rather than
quietly counting to twenty.

2. **The scouting squad has no name.** Marlowe's "ad-hoc scouting squad" is recorded in those words, with
the absence of a designation filed open rather than filled in.

3. **Delta's dissolution is an order, not a table.** The row keeps the mechanism (Nightjar dragging names
around a tablet) and the chapters 101 and 104 both, because Delta exists in one and not the other.

4. **The bestiary correction is the sweep's largest change.** Chapter 104 names no animal and no plant. The
ch. 104 citations the reference docs carried for five creatures were wrong before this sweep, and the
chapter is what exposed them: fixing the citations also fixed two descriptions that had been invented around
them.

5. **De Ligne's flying is recorded as an exception, not a clearance.** She is on sims, then in a cockpit at
the far edge of her own weapons range; the docs keep both halves and file the timing question open.

6. **Cassie's crash is not statted.** No morale or reaction number is invented for a character having a
normal reaction to her first real fight; it goes to the cast row and stops there.

**Open, and where it now lives.**

1. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (new).

2. What the three-Outrider scouting squad was called — `12-` §8 (new).

3. How many Culverin pilots exist — `07-` §9 (new).

4. Is death root sentient, and does the ban hold — `06-` §8 (carried).

5. Who flies Lady Ren, and for whom — `12-` §8 (carried).

6. The Muster platoon's unnamed pilots — `12-` §8 (carried).

7. What Milla Cieszyński caught on K2-155d — `11-` §10 (carried).

8. Whether Amity Vogel went back to K2-155d — `11-` §10 (carried).

9. Whether first-years are with Salamander Squad — `12-` §8 (carried).

10. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

11. Can death root crush a sealed 'Mech — `06-` §8 (carried).

12. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

13. Whether Cassie's room moved — `12-` §8 (carried).

## 81. Chapter 105 (Enemy Action), checked

26 August 2848, Academy Hill, Vidako. Cassie's POV — her second, and the first to spend a whole chapter
inside a 'Mech simulator.

**What it establishes.**

- **The Culverin's railgun** (`07-` §2, §9). A microparticle tungsten sabot, twenty kilometres of reach, anchored foot-claws and an ejectable munitions
  platform, nuclear warheads launched from high ground — and the two limits stated from inside the cockpit: a
  spotter, and the curvature of the planet at nineteen kilometres.

- **The five hours, from the cadet's side** (`12-` §6). Four days away costs Cassie and Arc "roughly sixteen hours of time in the pods", and the course is worked
  off model by model until the next one, a Leviathan.

- **The Radecki deal** (`11-` §4). Resign and exile to Proxima Centauri in return for the charges against both Radeckis, with Fletcher's crew
  expendable, and three senators and two dukes still pressing for unity.

- **The Xiao marriage** (`11-` §4). Caelum's courtship read as election arithmetic, Kai Li's hold on the Luyten senators, and Cressida's arrival
  timed a week before the final vote.

- **Two quarantines** (`11-` §10, `22-`). Cieszyński under protocols Seung asked for and was granted, and Vogel — formerly Brantly — in the infirmary
  as well, with neither question answered.

- **The instrument problem** (`22-`). Arc's reading of the rash as a sensor failure rather than a ghost, and his answer — a xenobiologist they can
  trust, and possibly a lifeform that is not carbon-based.

- **The guard's order of priorities** (`22-`). Jessica's two statements, that she would take the princess off the world in a heartbeat and that she would
  save her before the system.

- **Kaia Hallik** (`12-` §4). A surname for the Alu'kan guard, who has been "Kaia" since ch. 98.

1. **The railgun is not merged with the 127 mm gun.** Ch. 105 calls the weapon a railgun and its round a
microparticle tungsten sabot; the equipment doc has four 127 mm Broadfield guns on the same chassis at 18
km. Nothing on the page says the sabot leaves that tube, so both are recorded and the question is filed in
`07-` §9 rather than settled by guess.

2. **Nuclear warheads are recorded, not statted.** The chapter has Cassie launch them from high ground and
does not describe the weapon beyond its mounting. `02-` already gives capital missile racks a nuclear
option, so nothing new is priced for a 'Mech-scale warhead.

3. **Fleming stays in the log.** The text says only "an old Terran spy turned novelist"; the name is the
author's cast annotation ("Ian Fleming quote!") and the docs do not adopt it, so `22-` quotes the rule and
leaves the attribution where the story left it.

4. **Politics go in as state of play.** The Radecki offer and the Xiao marriage are recorded on the house
rows they belong to, in the conditional voice the chapter uses — a deal "looking at", an election arithmetic
"some people think" was a lie — and nothing is promoted to settled history.

5. **Both quarantines are logged as open.** Ch. 105 is the first chapter to put Vogel under guard, and it
answers why the question was asked (she went back) without answering why she went, or what either woman has.

6. **The 200-tonne Leviathan is corroboration, not a new figure.** Ch. 105's "over two hundred tons" matches
the roster's 200 t, and the record is unchanged.

**Open, and where it now lives.**

1. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (new).

2. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

3. What the three-Outrider scouting squad was called — `12-` §8 (carried).

4. How many Culverin pilots exist — `07-` §9 (carried).

5. What Milla Cieszyński caught on K2-155d — `11-` §10 (carried, updated).

6. Why Amity Vogel went back to K2-155d — `11-` §10 (carried, updated).

7. Is death root sentient, and does the ban hold — `06-` §8 (carried).

8. Who flies Lady Ren, and for whom — `12-` §8 (carried).

9. The Muster platoon's unnamed pilots — `12-` §8 (carried).

10. Whether first-years are with Salamander Squad — `12-` §8 (carried).

11. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

12. Can death root crush a sealed 'Mech — `06-` §8 (carried).

13. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

14. Whether Cassie's room moved — `12-` §8 (carried).

## 82. Chapter 106 (Cold War), checked

**What the chapter adds.** A school day, and three things worth recording. The practicum's shape for the year — the
move to mornings, the fall in simulator hours, the rise in patrols — which dates the five-model battery's end from
the faculty's side. The **Karelia** exercise, the first scenario in the capture built on a named world's real
history and a named duke's household, complete with the reading that sits behind it (**Irya Länsman** on the
re-unification defence of Karelia) and a set of constraints — four squads, carrier-standard kit only, composition
approved by the end of the hour — that make it usable as written. And the **Riptide**, which stops being a
simulator threat with its missiles removed and becomes a machine with a role: ice-breaking, sea control six months
of the year, nuclear warheads aboard, and enough mass that a four-'Mech guard is "like fighting eight mechs instead
of four".

**Where each claim sits.**

1. **The scenario** (`12-` §6, new row). Brief, force, stolen chassis, arctic camouflage, the four-squad platoon,
   DeVault's approval deadline, Sloane's overkill question and his answer. Jane Chill's fictional biography is
   carried in the same row rather than in `22-`, because she is a character in an exercise and the cast doc holds
   people in the story.

2. **The reading** (`11-` §2, on the Karelia row). Länsman led the planet's defence during the re-unification and
   ran a guerrilla war against imperial supply lines. The chapter does not date her, so the docs do not either.

3. **The Riptide** (`07-` §2, `06-` §8). Ice, seas, warheads and the mass argument recorded; nothing restatted,
   and the 190-tonne figure stands. `06-` §8's "whose navy" question is **narrowed** — a core-world duke's personal
   guard has one — and explicitly not closed, because the guard is a scenario's, not an order of battle.

4. **Cui Jia** (`22-`, `12-` §8). Recorded as she is on the page: a cadet who has decided to leave, not a cadet who
   has left. `12-` §8's ch. 91 question about who she is and why she came stays open, and the new question is the
   narrower one — whether she stays.

5. **The Kataris** (`11-` §4). Arc's aside that his ancestors came when "the Kataris started subsidizing people to
   come over" is the only statement of the house's part in settlement, and it is recorded as his account rather
   than as history. His "we weren't from Morena" answers Kievit's question about conquered worlds and is not a
   claim about where the family did come from beyond Zurah V.

**What the sweep checked and corrected.**

1. **`species/torean.md` over-read a phrase.** The bullet said a Torean who cannot stand their fleet "can move to
   another when two fleets meet; there is no other exit" — the second clause is the doc's inference dressed as
   canon, where Kievit says only that a Torean "could go to a different ark-fleet when two of them met up". The
   sentence now says that is the only route the chapter offers, and adds her own line — her people "haven't had the
   luxury to fight against each other", not for a very long time.

2. **Sloane's class is an annotation, not prose.** The dramatis personae calls her a **third class**; the prose has
   her a fourth-class cadet in Arc's War Studies lecture (ch. 22). The annotation is not adopted, and the cast row
   is unchanged.

3. **Nothing was taken from the cast list.** Five of its nine entries carry character notes the prose does not; all
   of them are authorial commentary and are listed as not added.

4. **The Na'xir taxonomy stays unstated** (`06-` §1). Cassie's "some kind of reptile, aren't they - not birds?" is a
   cadet's guess, and the doc now says so rather than letting the guess harden into a description.

**Open, and where it now lives.**

1. Whether Cui Jia stays at the academy — `12-` §8 (new).

2. Whether the Karelia scenario is fiction throughout — `12-` §8 (new).

3. What a 'Mech-scale nuclear warhead costs — `07-` §9 (new).

4. Whose navy fields a Riptide — `06-` §8 (carried, narrowed).

5. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

6. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

7. What the three-Outrider scouting squad was called — `12-` §8 (carried).

8. How many Culverin pilots exist — `07-` §9 (carried).

9. What Milla Cieszyński caught on K2-155d — `11-` §10 (carried).

10. Why Amity Vogel went back to K2-155d — `11-` §10 (carried).

11. Is death root sentient, and does the ban hold — `06-` §8 (carried).

12. Who flies Lady Ren, and for whom — `12-` §8 (carried).

13. The Muster platoon's unnamed pilots — `12-` §8 (carried).

14. Whether first-years are with Salamander Squad — `12-` §8 (carried).

15. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

16. Can death root crush a sealed 'Mech — `06-` §8 (carried).

17. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

18. Whether Cassie's room moved — `12-` §8 (carried).

## 83. Chapter 107 (Deep Strike), checked

**What the chapter adds.** Two things, and one of them is the answer to a question the last sweep filed. The dinner
ch. 106 promised happens, and **Cui Jia's** reason for being at Vidako is finally on the page: an arranged husband,
a family that is hardline about cybernetics because her grandfather died fighting the Singularity, and a hope that
neural lace would make her unacceptable — which turns the washout into a cadet with a plan rather than a cadet who
cannot cope. The other is the machinery of the **zero-g and ground tracks** made concrete: approvals by **Lieutenant
Commander Libby** on **7 September 2848**, a roster read out on the catwalk, the **twenty-five hours** of mandated
simulator time as the gate to it, and a question left over — Arc has been testing out for **two** models, and the
chapter ends before anyone says which.

**Where each claim sits.**

1. **The split** (`12-` §6, two rows). The roster goes in its own row because it is a list of names and machines, and
   the machinery — who approves, what clears a cadet for the choice, how the patrols stagger it — goes in the tracks
   row that already held the centrifuge and the medical clearance. The chapter reads out only the names Arc knows,
   and both rows say so rather than presenting the list as the whole year.

2. **Cui Jia** (`22-`, `12-` §8). Her reasons, her Luna scores and the "one more day" go to the cast row; `12-` §8's
   ch. 106 question is **advanced rather than closed**, because she defers the decision instead of making it.

3. **The two models and the track** (`12-` §8, both new). The chapter's last line is a question, so the docs carry it
   as one. Nothing names the machines, and the roll-call does not say what Arc's omission means.

4. **Tacticalis** (`20-` §5, `01-` §6). The one game played on the page: painted figures rather than holo tanks, the
   plastic flying stands, the RA's room as a venue, and the **Deep Strike** rule defined as a unit held off the table
   and placed later. `01-` §6's open question is **narrowed** rather than answered, because canon now fixes the
   mechanic and leaves the naming decision to us — and canon's Deep Strike is not our deep-strike scenario.

5. **The Na'xir heavy's armament** (`06-` §1). "Organic lens laser cannons" is the Imperium's name for a weapon
   already statted as two organic-lens lasers; nothing is restatted, and the ch. 139 figures stand.

6. **The quarantine** (`11-` §10). Updated rather than duplicated: the welt is now behaving as something that passes
   between cadets, the academy's response is soap and twice-daily checks, and Cassie's refusal to leave is filed with
   the envoy question, which is where the politics of it will land.

7. **The table's imports and the light** (`11-` §2, `13-`). Red sail, frozen **elua'pu** and engineered **tuna** on
   the cadet menu; and "the first sunset of the day", which is the binary's second sunset **inferred**, not
   described — the row says so.

8. **The cost of a court martial** (`12-` §6). Vee's "probably gonna take him twenty years" is the only figure
   anyone puts on the ch. 67 penalty. It is a cadet's estimate and is recorded as one.

**What the sweep checked and corrected.**

1. **`species/leshii.md` had the lullaby backwards.** The bullet said Cassie hears the phrase at the refugee camp
   "and later repeats" it, citing ch. 107. In the chapter **C'rise** says it — "Kush, kush" — and Cassie is the one
   who can name it, which is a different thing and a better one: the LeShaii cadet is comforting a human with her
   own mother's words. The bullet now gives the words, the temple touch and the correct attribution.

2. **The ch. 106 log entry was missing its table delimiter.** Its "Where it went" table had a header row and rows
   but no `| --- | --- | --- |` line, so it would have rendered as pipe text rather than a table. The delimiter is
   restored; nothing else in that entry is touched.

3. **Ch. 101's room is widened, not contradicted.** Ch. 101 gives the room Milla shares as Lucy Dwyer's and
   Sloane's; ch. 107 puts **Teagan Culligan** in it as well. A chapter naming two roommates is not a chapter giving
   the roll, so the docs record the third name and no amendment is needed.

4. **The cast list's classes are wrong again.** It gives **Rain Makani** as a fourth class, where she has been one of
   Cassie's roommates and a third class since ch. 38 and goes through the split with Arc's year in this very chapter;
   and it repeats the "**2rd class**" typo for Kievit. Neither is adopted. **Sloane's** ch. 106 annotation and this
   chapter's "Very punk" and "Who needs anti-anxiety meds!" are character notes, not record.

5. **"Casse" for Cassie.** The prose has one instance — "Casse admitted" — in the paragraph about the Na'xir models.
   A capture typo, not adopted, and not propagated to any doc.

6. **The date is shared, not doubled.** Ch. 106 and ch. 107 both carry 27 August 2848, and they are the same
   evening: ch. 106 stops at the door with "We're going to have this conversation over dinner", and ch. 107 is the
   dinner. The two ends of the scene are consistent, and the dinner is not recorded twice.

7. **The split does not contradict the track rule.** `12-` §6 has the tracks chosen "before the upperclassman
   years"; the third class choosing in September of their third year is inside that, and the row now carries the
   date so the two statements read together.

8. **The log's older tables did not render.** From ch. 98 to ch. 106 the chapter log was written with a blank
   line between the header, the delimiter and every row, which breaks a Markdown table into loose pipe text. The
   blanks are removed throughout the log so that every entry renders as a table; no cell content is changed. The
   ch. 104, ch. 105 and ch. 106 entries were missing their delimiter rows as well, so they are restored too. Cell
   content is untouched in every case.

**Open, and where it now lives.**

1. Whether Cui Jia stays — `12-` §8 (carried, advanced).

2. Which two models Arc is testing out for, and whether it is sanctioned — `12-` §8 (new).

3. Which track Arc takes — `12-` §8 (new).

4. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

5. What Milla Cieszyński caught, now that it appears contagious — `11-` §10 (carried, updated).

6. Who Terra sends, and whether Cassie leaves — `11-` §10 (new).

7. Whose navy fields a Riptide — `06-` §8 (carried).

8. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

9. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

10. What the three-Outrider scouting squad was called — `12-` §8 (carried).

11. How many Culverin pilots exist — `07-` §9 (carried).

12. Why Amity Vogel went back to K2-155d — `11-` §10 (carried).

13. Is death root sentient, and does the ban hold — `06-` §8 (carried).

14. Who flies Lady Ren, and for whom — `12-` §8 (carried).

15. The Muster platoon's unnamed pilots — `12-` §8 (carried).

16. Whether first-years are with Salamander Squad — `12-` §8 (carried).

17. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

18. Can death root crush a sealed 'Mech — `06-` §8 (carried).

19. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

20. Whether Cassie's room moved — `12-` §8 (carried).

## 84. Chapter 108 (The Hunters), checked

**What the chapter adds.** The second test-out, and the first time an instructor is shown negotiating an exception
rather than refusing one. It closes the two questions ch. 107 left hanging — Arc has chosen the **zero-g track** and a
**Kestrel**, and is approved for a **Janissary** as well — and it gives the qualification of a line machine a shape of
its own, nothing like the Tyro trial: not three waypoints and a hit rate but **an hour of being hunted by five
upperclassmen**, weapons in training mode and damage taken as systems shut down. It also prices the setting's refit
economy in one exchange: prototype thrusters go to whatever comes off the line next, not to the fleet's existing
Kestrels, because the refit is too expensive and the fuel production is too small.

**Where each claim sits.**

1. **The test** (`12-` §6, new row). The brief, the five hunters, the training-mode rules and the one-hour clock. The
   chapter stops at the brief; the row says so rather than implying an outcome.

2. **The calendar** (`12-` §6, new row). Kekoa's **14 September** march, Libby's refusal to test at weekends and the
   reason for it, and the three consecutive slots. The date matters because it is the deadline the lake escort has to
   be qualified by, and because it is the first fixed date after the track split.

3. **Arc's track and the two models** (`12-` §6 tracks row; `12-` §8 cleared). The answers are recorded where the
   procedure lives, and the two ch. 107 bullets are **removed** from the open list rather than left to rot — a list
   that keeps answered questions stops being a list of open ones.

4. **Lady Ren and the thrusters** (`07-` §2, `22-`). The refit is cast material and the thrusters are equipment: the
   Astra row gains metallic hydrogen, the weight-and-volume argument and the reason the fleet is not refitted, which is
   also the reason a princess has them at all.

5. **The Janissary's loadout** (`07-` §9, new gap). Two plasma blades, the 30 mm seven-barrel rotary, the arm
   flamethrower and the drop pack; and the calibre question the chapter raises, filed rather than decided.

6. **Unit numbers** (`12-` §8, new). Natalie's positional rule for the Janissaries, set against unit seventeen and
   unit twelve, neither of which follows it.

7. **The cast** (`22-`). Diane's surname and rank, Moore's first name, Jastrow's storage arithmetic and his scotch,
   Natalie's naming rule, Libby's proviso and his warning, and the goodbye to unit seventeen, which also goes to
   `19-` §4 because it is the AI doing the remembering.

**What the sweep checked and corrected.**

1. **`19-ai-in-the-story.md` cited the wrong chapter.** Its "Be certain" row gave ch. 135 for "I could… but she's just
   looking at repair records", and that sentence appears **once** in the whole capture, at ch. 108 — Arc wondering
   whether Iceni could fix Diane's lens display for him. The row now carries the line in its own sentence with ch.
   108, and leaves "working hypothesis" and "doubtful" with ch. 135, where they belong.

2. **Diane's surname is the cast list's.** The prose calls her Diane throughout; the chapter's own list gives
   **Jensen**. That is the same class of evidence as Kievit's kinship (ch. 94), so the surname is adopted with the
   attribution stated, and her rank — second-year tech student — comes from the same list and agrees with the prose's
   account of her promotion.

3. **The Janissary's autocannon is recorded as a split.** Ch. 108 has a **30 mm seven-barrelled rotary** fitted where
   the stat line gives **4 × 20 mm revolving**. Both are real mounts in this setting — the 30 mm rotary is the Tyro's
   gun — so the docs keep both and merge neither, and the question of which is standard is filed in `07-` §9.

4. **Ch. 107's two questions are closed, not carried.** They are answered on the page, so they leave `12-` §8; the
   log and this section record where the answers went, which is the traceability the list would otherwise lose.

5. **The two chapters are one day.** Ch. 107 and ch. 108 both carry **7 September 2848**: the first ends with Libby
   keeping Arc behind, the second opens on the question he asks. Nothing is counted twice, and the split's catwalk
   scene is not re-recorded.

6. **The Janissary's height is inside the model.** Ch. 108 calls unit 1056 a "twenty-two-meter machine", and `02-`'s
   medium band is **16–22 m** for 40–55 tonnes, so the tallest medium sits at the top of its range and nothing is
   restatted.

7. **The cast list's character notes are not record.** "Bribable with alcohol", "Stalking her friends online all
   summer", "Acquiring chronic health problems from the stress induced by his students" and "Knows a bit of Greek
   mythology too, it turns out" are authorial asides. The last of them at least points at a line the prose does have,
   which is where the Theseus joke is recorded.

**Open, and where it now lives.**

1. How a 'Mech's unit number is assigned — `12-` §8 (new).

2. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (new).

3. Whether Cui Jia stays — `12-` §8 (carried, advanced).

4. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

5. What Milla Cieszyński caught, now that it appears contagious — `11-` §10 (carried, updated).

6. Who Terra sends, and whether Cassie leaves — `11-` §10 (new in ch. 107, carried).

7. Whose navy fields a Riptide — `06-` §8 (carried).

8. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

9. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

10. What the three-Outrider scouting squad was called — `12-` §8 (carried).

11. How many Culverin pilots exist — `07-` §9 (carried).

12. Why Amity Vogel went back to K2-155d — `11-` §10 (carried).

13. Is death root sentient, and does the ban hold — `06-` §8 (carried).

14. Who flies Lady Ren, and for whom — `12-` §8 (carried).

15. The Muster platoon's unnamed pilots — `12-` §8 (carried).

16. Whether first-years are with Salamander Squad — `12-` §8 (carried).

17. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

18. Can death root crush a sealed 'Mech — `06-` §8 (carried).

19. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

20. Whether Cassie's room moved — `12-` §8 (carried).

## 85. Chapter 109 (The Hunted), checked

**What the chapter adds.** The test performed, and a pilot winning it by refusing the shape of it. Ch. 108's brief
offered a waypoint and an hour; ch. 109 has Arc treat the waypoint as the trap and the hour as the only requirement,
which is the first time the serial shows a qualification being passed on judgement rather than on score. It also
gives the hunted side's arithmetic — sensor ranges, weapon reach, fuel for a burn — and the hunter squad as people
rather than a threat, with a first-class cadet leading four machines that are not the ones they usually fly.

**Where each claim sits.**

1. **The run and its geography** (`12-` §6, appended to the Janissary qualification row). The ninety-metre tree, the
   no-instruments rule for waypoints, Arc's off-trail loop and the streambed. The row keeps the result honest: the
   chapter ends before the waypoint is tagged.

2. **The squad, and its count** (`12-` §6; `12-` §8, new open item). Four machines met, against five briefed, filed
   as a split rather than a correction.

3. **The weapons** (`07-` §2). A new row for the four shoulder light lasers and their nine kilometres; the 30 mm
   rotary's armour-piercing burst and paint shells; the plasma accelerator's wholly simulated effect; the drop pack's
   weight felt again; the adaptive camouflage's limits at speed.

4. **Training mode** (`20-` §3, new row). How a live test is adjudicated: paint, low-power lasers, shutdowns, and a
   feed edited twice so the pilot sees the paint before the damage.

5. **The AIs** (`19-` §4). The five-kilometre figure against an Outrider's eight or nine, and the map fusion with
   satellite imagery and ground-level reference photographs.

6. **The people** (`22-`). Fortin's grudge and her class, Lange's first scene and her account of Radecki's wing,
   Nadarajah's introduction, and the new row for Aorangi, which the cast had not carried at all.

7. **The country** (`11-` §2). Vidako's black-leaved apple orchards under industrial sprinklers, and the field left
   empty for the intake.

**What the sweep checked and corrected.**

1. **The hunters are five in ch. 108 and four here.** Ch. 108 promises "an entire squad of upperclassmen" and "All five of your
   mechs" put into training mode; ch. 109 has four machines introduce themselves and Arc speak of cutting "his odds down from
   four-to-one, to three". The count is recorded as a split: the four named hunters are canon, the fifth's absence is
   not explained, and `12-` §8 carries the question.

2. **The burn arithmetic does not close.** Arc puts the problem as covering "four kilometers as quickly as possible"
   and answers "just under eight-six kilometers an hour… That's five minutes and forty-three seconds". Four
   kilometres at eighty-six is two minutes forty-seven; five minutes forty-three is four kilometres at about
   forty-two, or eight at eighty-six. The chapter's own figure is recorded as stated and no rule is built on it; the
   conclusion Arc draws from it — that he cannot burn that long — stands whatever the divisor.

3. **"Eight-six" is a capture typo for eighty-six,** and the log and the audit write the number the meaning gives.
   Nothing else in the chapter depends on it.

4. **The cast list's classes are adopted only where the prose agrees.** It calls Fortin a **second class** cadet,
   which fits: she was a third class in Arc's first year, a year ahead of him, and ch. 109 therefore has her second
   class now. Lange and Aorangi are first class, Nadarajah second, all three consistent with the wing on Chel and the
   flight from Zurah. The annotations attached to those names are not record.

5. **"Quad-linked" is four tubes.** The prose calls the fit "quad-linked light lasers mounted two to either
   shoulder" and then counts them separately — "one of his four shoulder-mounted lasers grayed out", "his three
   remaining lasers" — so the record says four, two per shoulder, and does not invent a linked-fire rule.

6. **The waypoint is a landmark, not a buoy.** The Tyro trial's waypoints light up on the pilot's sensors (chs.
   36–38); this one is a tree chosen so it can be found "without access to any instruments in an emergency". Both
   are the academy's practice and neither contradicts the other: the difference is the course, not the rule.

7. **The hunter machines are not the hunters' own.** Lange and Nadarajah both normally fly Kestrels, and the squad
   fields a Janissary and a Tyro. That is an inference from the prose and the cast list rather than a statement on
   the page, and it is recorded as the reading that explains the mismatch, not as canon.

8. **The result comes from the cast list.** The prose stops with Arc heading for the waypoint. The list's
   "Officially cleared to pilot Janissaries, now" is the only statement that he passed, and it is attributed where it
   is used, the same way Diane Jensen's surname was in `## 84.`.

**Open, and where it now lives.**

1. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (new).

2. How a 'Mech's unit number is assigned — `12-` §8 (carried).

3. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

4. Whether Cui Jia stays — `12-` §8 (carried, advanced).

5. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

6. What Milla Cieszyński caught, now that it appears contagious — `11-` §10 (carried, updated).

7. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

8. Whether Britta Lange is an imperial spy — `11-` §10 (carried, updated).

9. Whose navy fields a Riptide — `06-` §8 (carried).

10. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

11. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

12. What the three-Outrider scouting squad was called — `12-` §8 (carried).

13. How many Culverin pilots exist — `07-` §9 (carried).

14. Why Amity Vogel went back to K2-155d — `11-` §10 (carried).

15. Is death root sentient, and does the ban hold — `06-` §8 (carried).

16. Who flies Lady Ren, and for whom — `12-` §8 (carried).

17. The Muster platoon's unnamed pilots — `12-` §8 (carried).

18. Whether first-years are with Salamander Squad — `12-` §8 (carried).

19. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

20. Can death root crush a sealed 'Mech — `06-` §8 (carried).

21. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

## 86. Chapter 110 (Britta Lange), checked

**What the chapter adds.** The name of the squad that hunted Arc, and the correction that reframes ch. 108's brief:
the hour was a ceiling, not a pass mark — "No one makes the hour… The point isn't to make the hour, it's to see how
you respond when you're getting hit from all sides." It also prices the first disciplinary offence of the year's
second half, gives Lange and Aorangi bodies and histories rather than call signs, and turns the quarantine from a
rumour into a ward with an airlock, ending on C'rise feeling something on sub-level two.

**Where each claim sits.**

1. **Hunter Squad** (`12-` §3, stub filled out). The designation, the four names, the authority Lange holds for the
   day, and the caution that it is not a standing formation.

2. **The test's purpose** (`12-` §6, appended to the qualification row). Both statements — Lange's and Libby's — with
   the one-hour task left as the brief it was, so the row now says what ch. 108 could not: nobody is meant to reach
   the hour.

3. **Fortin's demerits** (the `12-` §6 conduct row; `08-`, corrected). Two hundred, recommended by the cadet commanding
   the test and approved by the instructor, with the reason stated in the sentence.

4. **The people** (`22-`). Lange's appearance and her offer of tips at Pinnacle; Aorangi's tattoo and her technical
   verdict; Nadarajah's verdict; Fortin's class and her record; Varnell on the desk; Milla's family; Tremblay's first
   name; Cassie's confidence and her hospital history; Arc's qualification, the retrovirus and the popcorn.

5. **The retrovirus as an object** (`07-` §4). Held in the infirmary's containment and releasable on a note, which is
   a physical detail the merit-price passages never gave.

6. **The ward** (`11-` §3, new row; `11-` §10, updated). Negative pressure, filters, airlock, alarms, an anteroom with
   a communication system, and the ordinary front of the building.

7. **The comms limit** (`19-` §5, new row). No live feed from beyond the academy net; a data pack once the pilot is
   back in range.

**What the sweep checked and corrected.**

1. **`08-rpg.md` said ch. 78 was the only priced sentence for demerits.** Ch. 110 prices a second — two hundred for
   breaking formation — so the paragraph now names both and treats 250 as the high end of the band rather than the
   only figure. This is a correction to our own document, and it is why the chapter's demerits went into `08-` at all.

2. **The hour is a clarification, not a contradiction.** Ch. 108 sets the task as surviving an hour; ch. 110 says
   nobody makes it and that surviving was never the point. Both are true of the same event, and `12-` §6 now carries
   the brief and the disclosure side by side rather than choosing one.

3. **Fortin's class is now the prose's, not the list's.** Ch. 110's narration says "Cadet Second Class Fortin", which
   agrees with the cast list and with a cadet a year ahead of Arc; the docs no longer rest the class on the list
   alone.

4. **Lange's hair is a cost of the lace.** "Three years of post-surgery growth" reads against ch. 17's shaved head
   before implantation. Recorded in her cast row as the second account of that cost, not as a new fact about her.

5. **The cast list's "thought" for "though" survives another chapter** — "Pilots a Kestrel, normally, thought not in
   this scene" — and is again not adopted. The same list's "three - four - of you" in the prose is the corpsman
   noticing Jessica, which is how the guard is written throughout, not a typo.

6. **Tremblay's first name is Bill.** The cast row carried the surname only, from the water run; the hangar scene
   names him, and the row now does too.

7. **C'rise's line is not a diagnosis.** "There's something down here" is recorded as what she says, with the open
   question filed in `11-` §10; no document reads it as the answer to Milla's illness.

8. **Cassie's test is confirmed for the Thursday.** Ch. 108's calendar gives her Thursday, and ch. 110's "tomorrow
   for the princess" agrees, so the two are not counted as separate scheduling statements.

**Open, and where it now lives.**

1. What C'rise senses on infirmary sub-level two — `11-` §10 (new).

2. What Milla Cieszyński caught, with the ward now described — `11-` §10 (carried, updated).

3. Whether Britta Lange is an imperial spy — `11-` §10 (carried, updated).

4. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

5. How a 'Mech's unit number is assigned — `12-` §8 (carried).

6. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

7. Whether Cui Jia stays — `12-` §8 (carried, advanced).

8. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

9. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

10. Whose navy fields a Riptide — `06-` §8 (carried).

11. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

12. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

13. What the three-Outrider scouting squad was called — `12-` §8 (carried).

14. How many Culverin pilots exist — `07-` §9 (carried).

15. Why Amity Vogel went back to K2-155d — `11-` §10 (carried).

16. Is death root sentient, and does the ban hold — `06-` §8 (carried).

17. Who flies Lady Ren, and for whom — `12-` §8 (carried).

18. The Muster platoon's unnamed pilots — `12-` §8 (carried).

19. Whether first-years are with Salamander Squad — `12-` §8 (carried).

20. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

21. Can death root crush a sealed 'Mech — `06-` §8 (carried).

22. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

## 87. Chapter 111 (The Ghost), checked

**What the chapter adds.** The ward from the inside, and the answer to the question ch. 110 left in an elevator: there
was a mind down there, it was not human, and it was gone by the time anyone went to look. It also closes the oldest
open question in the Vogel thread — why she went back to K2-155d — with her own account rather than an inference, and
it puts a name and a claim to the ghost: **Daniel Brantly**, dead ten years, whom she says "changed". Around that it
deploys the Imperial Guard as a fighting unit for the first time, gives Cassie a code name, and makes the LeShaii
language problem the chapter's own subject.

**Where each claim sits.**

1. **The four minds** (`11-` §10, narrowed; `22-`). Three patients known to Seung, four minds felt, three human and
   one not, with C'rise unable to say whether it is Na'xir. The open item now asks what the mind was rather than
   whether there was one.

2. **Vogel's return trip** (`11-` §10, answered). Her account is quoted in full and set against Jessica's flat "dead
   for a decade", with the motive recorded and the truth left open. `22-` carries the same material from her side.

3. **Daniel Brantly** (`22-`; `11-` §10, new open). What she says of him, and the contradiction, kept side by side.
   The cast row that already held him as the dead husband now holds the claim as well.

4. **The guard** (`12-` §4; `07-` §1). The detail: exosuits with powered braces and visored helmets, handguns and
   cut-down rifles, six down and four on the entrances, all of them women by the emperor's concession. The code-name
   practice goes with the guard rather than with Cassie alone.

5. **The corridor** (`11-` §3). Six rooms, the three patients' positions, the speakers and the double-layered
   windows.

6. **Milla's rash** (`11-` §10, updated). Spread up the side of her face in "strangely thin, geometric lines" that
   read as fractals, with both cadets in a barely suppressed panic. Still no organism, still no diagnosis.

7. **C'rise's lace** (`species/leshii.md` §2). Her own reason for refusing the surgery is not the risk to her mind
   but the risk of being cut off from the **Mentality**, which no earlier chapter states.

**What the sweep checked and corrected.**

1. **The LeShaii, Alu'kan and Torean language material was already right.** `species/leshii.md` §6, `species/alukan.md`
   and `species/torean.md` all cite ch. 111 from the first build, and the sweep checked each claim against the
   chapter: *Vel'Va'Sin* for the quick idle thoughts, *Marath Va'Sin* for the slow deep ones, Ole'Alu's tides, fish
   schools and returning echoes, and the Torean word for the grief of a home world no living Torean has seen. All
   three stand unchanged; only the lace note needed adding.

2. **A question is closed, and its replacement filed.** "Did Amity Vogel go back to K2-155d?" has been carried since
   ch. 98 and was widened in ch. 105. Ch. 111 has her answer it, so the bullet now records the answer and stops
   asking; "what became of Daniel Brantly" takes its place, because that is what is actually unresolved.

3. **The three patients are not a miscount.** Seung says three patients; C'rise says four minds. The chapter is
   explicit that the fourth is not a patient — and explicitly not "an animal that somehow got into the walls" — so the
   docs record both counts and the difference between them rather than treating one as an error.

4. **The guard detail's composition is a concession, not a rule.** The narrator says every guard in the elevator is a
   woman because Cassie's father made that concession to her comfort. The docs record it as that, and do not turn it
   into the Guard's establishment.

5. **The code names are the guard's, and only Cassie's is given.** "Celestial" is hers; the chapter gives Arc none, and
   the cast list's aside that he may one day have one is not adopted. The guards themselves are addressed as "agent",
   which `12-` §4 now says.

6. **Vogel's name is not resolved into Brantly or out of it.** Ch. 98's list had her as "Amity Vogel Brantly", ch. 105's
   as "Doctor Amity Vogel, formerly Brantly", and her husband is "Daniel Brantly" throughout. Both names stay as the
   capture gives them and are not merged.

7. **The cast list's annotations are not record.** "Loves her ghost husband… Totally and completely sane", "In over
   her head", "Running into language difficulties" and the rest are authorial asides; the prose's own evidence is what
   the rows carry.

8. **The ghost is not a diagnosis.** No document connects Vogel's account to Milla's rash or to the quarantine. The
   chapter does not, and the temptation to make the mystery one mystery is exactly what the docs are for resisting.

**Open, and where it now lives.**

1. What the fourth mind on infirmary sub-level two was — `11-` §10 (carried, narrowed).

2. What became of Daniel Brantly — `11-` §10 (new).

3. What Milla Cieszyński caught, with the rash spreading across her face — `11-` §10 (carried, updated).

4. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

5. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

6. How a 'Mech's unit number is assigned — `12-` §8 (carried).

7. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

8. Whether Cui Jia stays — `12-` §8 (carried, advanced).

9. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

10. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

11. Whose navy fields a Riptide — `06-` §8 (carried).

12. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

13. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

14. What the three-Outrider scouting squad was called — `12-` §8 (carried).

15. How many Culverin pilots exist — `07-` §9 (carried).

16. Is death root sentient, and does the ban hold — `06-` §8 (carried).

17. Who flies Lady Ren, and for whom — `12-` §8 (carried).

18. The Muster platoon's unnamed pilots — `12-` §8 (carried).

19. Whether first-years are with Salamander Squad — `12-` §8 (carried).

20. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

21. Can death root crush a sealed 'Mech — `06-` §8 (carried).

22. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

## 88. Chapter 112 (Contingencies), checked

**What the chapter adds.** The first plan anyone makes against a mind without a body, and the first time the friends'
machines are chosen on the page. It also settles a question that has been carried since ch. 103 — who flies **Lady
Ren** — by putting Cassie in her own refit for the qualification, and it opens a new species: the **Jendai**, known
only from Cassie's interior monologue and explicitly beyond the clearance of everyone else in the room. Cassie's test
is the second half, run against four hunters including two instructors.

**Where each claim sits.**

1. **Lady Ren's ownership** (`12-` §6, Hangar 417 row; `12-` §8, question removed; `11-` §6, corrected; `10-`,
   corrected). Cassie calls the machine "my mech", Libby puts her in it for the test, and Marlowe is in the Revenant
   Wolf. The open bullet in `12-` §8 is deleted rather than carried, and the two documents that had it as Marlowe's
   are corrected.

2. **The Jendai** (`11-` §1, new row; `11-` §10, new open). Cassie's private reasoning, Chasach, the gates older than
   the steam engine, and the clearance that stops her saying it aloud. `22-` carries the same material in her row and
   in Chasach's, marked as her inference.

3. **The contingency squads** (`12-` §3, new row). The two halves, the four machine choices, and the role chosen for
   C'rise, recorded as a plan rather than a formation.

4. **The second test** (`12-` §6, new row). The machine, the four hunters, the missile volley, the three kills and the
   duel that the chapter stops in the middle of.

5. **The loadout** (`07-` §2). Twenty-eight missiles and dummy MIRV shells, the shield's automatic activation, and
   the Revenant Wolf's lasers, blade, claws and digitigrade legs.

6. **The psi-rifle** (`22-`). C'rise's own account of the resonating crystals and the psychic carrier, which the
   equipment doc already records from ch. 112's first-build citation.

**What the sweep checked and corrected.**

1. **Lady Ren is Cassie's, and three documents said otherwise.** `11-` §6 called her Marlowe's heavy "at ch. 112";
   `12-` §8 carried the ownership open, with the note that ch. 112 was not yet swept; `10-`'s commentary row called
   her Marlowe's machine. Ch. 112 has Cassie flying her and Marlowe in the Revenant Wolf, so the reference is
   corrected, the open bullet is removed, and the commentary row is marked as a reader's slip rather than silently
   rewritten.

2. **The 127 mm quad is not assigned.** Lyra starts to identify the mount and Cassie cuts her off with "I know". The
   record's only quad-127 machines are the Culverin and the Revenant Wolf, and the Wolf is on the hill, so the
   artillery is most likely the commandant's — recorded as the reading, not as a statement.

3. **The date is the chapter's opening, not the test's.** Ch. 112 carries 9 September and closes on a morning its own
   dialogue places the day after; ch. 108 scheduled Cassie for Thursday the 10th. The row says the chapter opens on
   the 9th and runs into the 10th, and no contradiction is recorded.

4. **The Jendai are Cassie's knowledge, not the narrator's.** Everything about them is interior monologue, including
   the guess that the mind could be one; the docs mark the guess and do not treat Chasach's species as confirmed
   beyond it.

5. **The amalgamation is ruled out on the page.** C'rise's rule is that it takes many LeShaii and a species already
   psychic, and the K2-155d expedition was neither, so no open question is filed for it; `species/leshii.md` already
   carries the rule from ch. 112.

6. **"Libby pulled a fast one" is the machine swap, not a new test.** The trial is ch. 108's; what changed is that
   Cassie runs it in Lady Ren instead of a Tyro, and the row says so rather than describing a second kind of test.

7. **The psi-rifle's claims are C'rise's.** "Should temporarily stun" is her expectation, not a demonstrated result,
   and the cast row and audit keep the modal.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (new).

2. What the fourth mind on infirmary sub-level two was — `11-` §10 (carried).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash spreading across her face — `11-` §10 (carried, updated).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

7. How a 'Mech's unit number is assigned — `12-` §8 (carried).

8. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

9. Whether Cui Jia stays — `12-` §8 (carried, advanced).

10. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

11. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

12. Whose navy fields a Riptide — `06-` §8 (carried).

13. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

14. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

15. What the three-Outrider scouting squad was called — `12-` §8 (carried).

16. How many Culverin pilots exist — `07-` §9 (carried).

17. Is death root sentient, and does the ban hold — `06-` §8 (carried).

18. The Muster platoon's unnamed pilots — `12-` §8 (carried).

19. Whether first-years are with Salamander Squad — `12-` §8 (carried).

20. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

21. Can death root crush a sealed 'Mech — `06-` §8 (carried).

22. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

## 89. Chapter 113 (Targe Actual), checked

**What the chapter adds.** The second year on the other side of its own first year: the class of '49 escorting the new
intake's Hard Burn march, with **Targe Squad** named and given its call signs, the march's numbers on the page for the
first time, and the camp standard the second years are expected to enforce. It also puts **Vee and Natalie** on the
page as a couple, gives Jessica's Outrider its foliage-penetrating radar, and sets Arc's rule for the cornibus family
that shares the jungle with the column.

**Where each claim sits.**

1. **Targe Squad** (`12-` §3). Arc as Targe Actual, Cassie as Two in *Lady Ren*, Vee as Three in a Tyro, Jessica as
   Four in an Outrider, and the orders Arc gives each of them.

2. **The march and the camp** (`12-` §6, new row). The convoy's numbers, the pace on the road, the tent layout and
   the duty split, recorded as the academy's standard rather than as a one-off.

3. **The radar** (`07-` §2, new row). Jessica's upgrade and the sensor net she wants built from it.

4. **The cornibus family** (`13-`, spiked terror row). A mother and two young, eleven kilometres out, and the
   five-kilometre rule that keeps them out of the exercise.

5. **The cast** (`22-`). Arc, Cassie, Vee, Jessica, Kekoa, Natalie, Soares, Cui Jia, Nane, Indira and Lynn Clarke, one
   sentence each.

6. **The loadout** (`07-` §2). The cockpit check confirms what the equipment record already carries: twelve hundred
   rounds for the 30 mm rotary, both blades, a full flamethrower and drop pack, and a 99% battery.

**What the sweep checked and corrected.**

1. **Targe Squad's row had 115's material before it had 113's.** It carried the score, the merits and Vee's
   assignment but described the squad only as "the commandant's force-composition exercise". Ch. 113 is what the
   row was missing: the command structure, the four machines, the convoy and the roles, now written in and cited.

2. **The class numbers are the march's, not the intake's.** `12-` §6 counts **sixty-two** pilot cadets entering,
   fifteen to twenty percent washing out through Hard Burn and **fifty-one** reaching the jungle expedition. Ch. 113
   has **fifty-six** on 14 September, four weeks in, which is the same curve rather than a contradiction; the new
   row carries the march's figure and §6 keeps its own.

3. **The technical programme's size is not the march's.** `12-` §6 says the technical programme is "three or four
   times the size of the pilot course"; the march puts **127** tech students against **56** pilot cadets. The road's
   numbers are not the programme's, and neither figure is rewritten.

4. **Lynn Clarke is in Hard Burn, not through it.** Ch. 112 plans the ground squad around her "once she's through
   Hard Burn and qualified on a Tyro"; ch. 113 has her marching with the intake on 14 September. Both stand, and her
   row says which chapter shows which.

5. **Vee and Natalie are on the page for the first time.** Nothing earlier has it; ch. 113 has Cassie's aside, the
   seat at the fire and the cast list's own line. Recorded in both rows, not filed as an open question.

6. **"Cadet Third Class Sandhurst" is his rank now, not then.** Cassie uses it in a story about his first patrol,
   when he was a fourth class. The log keeps the story without dating his rank by it.

7. **The cornibus family is not an encounter.** It stays eleven kilometres off the line of march and nothing in the
   chapter fights it; `13-` records the sighting and the rule, and no engagement is added to the species row.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth mind on infirmary sub-level two was — `11-` §10 (carried).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash spreading across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

7. How a 'Mech's unit number is assigned — `12-` §8 (carried).

8. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

9. Whether Cui Jia stays — `12-` §8 (carried, advanced: she is still on the march on 14 September, four weeks into
   Hard Burn).

10. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

11. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

12. Whose navy fields a Riptide — `06-` §8 (carried).

13. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

14. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

15. What the three-Outrider scouting squad was called — `12-` §8 (carried).

16. How many Culverin pilots exist — `07-` §9 (carried).

17. Is death root sentient, and does the ban hold — `06-` §8 (carried).

18. The Muster platoon's unnamed pilots — `12-` §8 (carried).

19. Whether first-years are with Salamander Squad — `12-` §8 (carried).

20. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

21. Can death root crush a sealed 'Mech — `06-` §8 (carried).

22. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

## 90. Chapter 114 (Barrage), checked

**What the chapter adds.** Hard Burn's field phase as a course in command rather than a march: Kekoa's seven
squad-leader try-outs at the lake, a nightly debrief for the whole squad, and a live-fire demonstration that is
deliberately wasteful because the mole rats have never watched a bombardment be called. It puts names to two more of
them, advances the Cui Jia question, and brings **Doctor Donovan Beckford** into the story's timeline four days before
the column returns, with the resident Jessica identifies as Cassie's future sister-in-law.

**Where each claim sits.**

1. **The ten-missile flight** (`07-` §2, missile pods). Half of each pod, the thirty-six-kilometre reach, "Fox two",
   and the coordinates read out and read back.

2. **The cornibus hunt** (`13-`). A mother and two young at four kilometres, killed by the flight, three confirmed.

3. **The flamethrower** (`07-` §2; `13-`, zombie flies). The mounted gun against a swarm, kept away from the cadets.

4. **Hard Burn in the field** (`12-` §6, new row). The march, the lake, seven try-outs, the return.

5. **Targe Squad's field work** (`12-` §3). The same material from the squad's side, with the names put forward for
   squad leader.

6. **The merit total** (`22-`, Arc). 140 from this, 220 from the second semester, 157 after the hearing, 547 stated.

7. **The mole rats** (`22-`, Agatsuma and Kyffin new rows). Nightside City, Terra, the water run, the work ethic.

8. **The return and Beckford** (`11-` §10; `22-`, Jessica and Kekoa). The arrival, the resident, the family question.

**What the sweep checked and corrected.**

1. **The merit arithmetic does not close.** Ch. 114's own components are 140 + 220 + 157 = **517**, and the text says
   "Five-hundred and forty-seven". The figure is recorded as stated, with the sum noted here, and no rule is built on
   it.

2. **The missile pods row already cited ch. 114 from the initial build and carried no text.** The sweep filled the
   citation rather than leaving the bare number.

3. **The flamethrower row already cited ch. 113 from a sibling pass.** Ch. 114's use is added without repeating 113's
   material.

4. **The date is consistent, not contradictory.** The chapter is stamped 15 September 2848, the day after ch. 113's 14 September start, and ends "two weeks
   after they'd left Academy Hill"; ch. 115 is stamped 27 September, which two weeks counted inclusively from the
   14th reaches. Recorded, not corrected.

5. **The cornibus hunt adds description, not rules.** The spiked terror's statline is untouched; the doc records the
   hunt and the three kills.

6. **Cui Jia is advanced, not settled.** Kekoa says he will watch her; nothing in the chapter says whether she stays.

7. **The fiancée is unnamed.** Ch. 114 gives only "future sister-in-law" and Beckford's resident; the identification
   with Cressida is explicitly not made, in `11-` §10 or anywhere else.

8. **No apparatus leaked into the body.** The Patreon and Discord blocks, the advertisement, and all six dramatis
   personae annotations are in the log's **Not added.** paragraph.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth mind on infirmary sub-level two was — `11-` §10 (carried).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried; four per test in ch. 117 against
   five in ch. 108).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried; Culverin 366 added).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried; ch. 114 has Kekoa watching her as a squad-leader candidate).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried; ch. 114 brings Beckford and his resident, but
    no family).

13. Whose navy fields a Riptide — `06-` §8 (carried; Cal's Alu'kan-carrier rule and the *Galerius* recorded).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Who Orion's fiancée is — `11-` §10 (new).

## 91. Chapter 115 (Donovan Beckford), checked

**What the chapter adds.** The infection gets its diagnosis, and the diagnosis is not a bacterium at all: Beckford
reads the electron-microscope image as a footprint and calls the organism **shadow matter**, life "detectable only by
its effect on the world around". The chapter also opens the setting's one piece of deep history — Castor II's purge of
a mirror-life weapons group, a moon, a gate and a system taken off the maps — and puts Catalina Marlowe, the
commandant's wife, on the page for the first time. It is otherwise the quiet chapter after the qualification: Targe
Squad scored, Vee handed homework, and the princess taken to the officers' club as the commandant's guest.

**Where each claim sits.**

1. **Shadow matter** (`06-` §3, new bullet). Beckford's diagnosis, the "footprint in mud" image, and the phrasing
   "mirror matter, or shadow matter". Recorded as his conclusion, with the entity connection left where ch. 130 puts
   it rather than imported into this chapter.

2. **Reverse chirality** (`06-` §3, same bullet). Left-handed amino acids, the Church of the Progenitors' argument,
   and the right-handed bioweapon Beckford and Seung describe.

3. **Castor II's purge** (`11-` §4, new row; `11-` §10, new open item). Cassie's classified summary: three hundred
   years, a terrorist group, a nuked moon, rocks from orbit, a blown gate, a system off the maps.

4. **Targe Squad's score** (`12-` §3). Kekoa's "first group in seven years" and the hundred merits each, plus Vee's
   Friday assignment.

5. **The officers' club** (`12-` §6). The exception for underclassmen, the hour and the private chamber.

6. **Beckford** (`22-`, new row), and **Catalina**, **Isla**, **Sloane**, **Cal** and **Jessica** (`22-`, appended).
   The doctor's appearance and manner, the wife's first scene, Isla's title, the tailored uniform, the plus-one
   complaint.

**What the sweep checked and corrected.**

1. **Isla is called "Doctor" where the cast had her a resident.** `22-` records her as "a medical **resident**, not
   yet a doctor" from ch. 86; ch. 115 introduces "Doctors Beckford and Emonstone" and has her offer to help with
   Seung's surgeries. The row now carries both as a split — completed residency or courtesy title, no page decides.

2. **Targe Squad's row was a stub.** It had 115 in its chapters cell from the first build and one line of
   description; ch. 115 supplies the assessment, the merits and Vee's assignment, so the row is filled rather than
   duplicated.

3. **Madine's rank is now a third "Rear Admiral".** `22-` already records the ch. 48 "Vice Admiral" against ch. 50's
   "Rear Admiral"; ch. 115 has Cassie call him "Rear Admiral Farragut Madine" at the table. The row notes the third
   instance and keeps the split.

4. **The officers' club row had only the guest rule.** Ch. 115 is the commandant overriding it from above, which is
   a different mechanism from a cadet's invitation and is recorded as such.

5. **Nothing in the chapter answers Milla, the fourth mind or Brantly.** The temptation is to read Beckford's
   shadow-matter diagnosis as the answer to all three; the chapter itself stops at "I'll want to speak to her", so
   the existing open questions stay open and only the history question is added.

**Open, and where it now lives.**

1. What was the mirror-life group, and which system did the fleet erase — `11-` §10 (new).

2. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

3. What the fourth mind on infirmary sub-level two was — `11-` §10 (carried).

4. What became of Daniel Brantly — `11-` §10 (carried).

5. What Milla Cieszyński caught, with the rash spreading across her face — `11-` §10 (carried).

6. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

## 92. Chapter 116 (Shadow Life), checked

**What the chapter adds.** The first mechanism anyone offers for the K2-155d patients: **shadow life**, matter out of
phase with ordinary matter and interacting with it only through gravity and the weak nuclear force. It is a working
hypothesis offered over dinner, not a finding, and the chapter is careful about that — Isla attacks it, Marlowe tests
it, and Beckford says it remains a hypothesis until there is data. What the chapter does settle is the instrument: a
gravitic sensor stripped from the academy's decommissioned teaching ship *Honor*, which is also where the second
teaching ship, the *Ollie*, is named. It adds the commandant's quarantine threshold and a cast of dinner guests, and it
spells its own commandant's surname "Marlow" throughout.

**Where each claim sits.**

1. **Shadow life and the fourth mind** (`11-` §10, new bullet). The two interaction channels, "a step to the left", the
   sensor's sensitivity, and every reason the chapter gives for doubt, recorded as a hypothesis with the modal intact.

2. **The gravitic sensor** (`07-` §2, new row). Where it would come from, what it would have to resolve, and why a
   human-sized mass is easier than a bacterium.

3. **The gravity weapon** (`07-` §2, Grav-generator row). Cassie's proposal, Isla's objection, Marlowe's answer and
   Iceni's joke, recorded as a proposal.

4. **The teaching ships** (`12-` §5). The *Honor* row now carries the sensor plan and the reason the suite is current;
   the *Ollie* has a row of her own.

5. **The quarantine** (`11-` §3, `11-` §10). The threshold at one more patient, and the reason Marlowe will not ship
   the patients out.

6. **The dinner and the walk** (`22-`). Beckford's new row, and the new facts in Marlowe's, Catalina's, Cassie's,
   Jessica's, Sloane's, Cal's and Isla's.

**What the sweep checked and corrected.**

1. **The chapter's surname is "Marlow", and the docs do not adopt it.** The capture uses "Catalina Marlow" and
   "Commandant Marlow" four times and "Marlowe" nowhere; every other chapter, the cast and the setting spell it
   *Marlowe*. Recorded in Catalina's cast row, the log and here as a spelling split — not silently corrected in the
   body, and not propagated.

2. **Shadow life is not recorded as the answer.** `11-` §10 keeps the fourth-mind question open and files the theory
   under it with "as a hypothesis only"; no document says the patients have shadow life, because the chapter's own
   expert will not.

3. **The Honor is not newly a teaching ship.** Ch. 60 already made her "a decommissioned cruiser which had been given
   to the academy for precisely this purpose"; ch. 116 adds the *Ollie* and the reason the sensors are worth having.
   The row is extended, not rewritten, and the new ship gets her own row rather than being folded into the older one.

4. **The gravity weapon does not become equipment.** Cassie proposes it, Isla and Marlowe reject it in the room, and
   the equipment doc records it as a proposal in the existing Grav-generator row; nothing is statted.

5. **Jessica's "inverted into shadow matter" is Arc's idea, not the narrator's.** The log and the open bullet attribute
   the restatement, so a reader cannot mistake a dinner-table guess for canon.

6. **Noticed, and left for its own chapter.** `07-` §2's Plasma shield row is missing the space before its delimiter
   after ch. 112's appended sentence ("…missile volley.| statted"). It is ch. 112's row and this pass does not touch
   another chapter's text; the fix is a single space.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth mind on infirmary sub-level two was — `11-` §10 (carried; ch. 116's shadow-life theory is filed
   under it, untested).

3. What became of Daniel Brantly — `11-` §10 (carried, updated with the inversion hypothesis).

4. What Milla Cieszyński caught, with the rash creeping toward her face — `11-` §10 (carried, updated).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

7. How a 'Mech's unit number is assigned — `12-` §8 (carried).

8. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

9. Whether Cui Jia stays — `12-` §8 (carried).

10. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

11. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

12. Whose navy fields a Riptide — `06-` §8 (carried).

13. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

14. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

15. What the three-Outrider scouting squad was called — `12-` §8 (carried).

16. How many Culverin pilots exist — `07-` §9 (carried).

17. Is death root sentient, and does the ban hold — `06-` §8 (carried).

18. The Muster platoon's unnamed pilots — `12-` §8 (carried).

19. Whether first-years are with Salamander Squad — `12-` §8 (carried).

20. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

21. Can death root crush a sealed 'Mech — `06-` §8 (carried).

22. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

23. Whether Marlowe carries out the campus quarantine, and what would trigger it — `11-` §10 (new).

24. What the *Ollie* is, and what her full name and class are — `11-` §10 (new).

## 93. Chapter 117 (Into the Black), checked

**What the chapter adds.** The testing season as a system rather than a single run: six sites, four hunters, a
morning-of reveal, training loads and damage that nobody pretends is avoidable. It gives the war its first Na'xir
defeat at LeShaii hands — an outlying hive on **Bian** destroyed by a psychic nightmare — states the constitutional
limit that keeps a prince from superseding a duke, sends the zero-g cadets to Pinnacle Station for a week under
**Lieutenant Goddard**, and confirms from outside the duel that **Marlowe beat Cassie** in the jungle.

**Where each claim sits.**

1. **The testing season** (`12-` §6, new row; `12-` §8, two open bullets updated). Sites, secrecy, four
   hunters, training loads, Libby's fairness doctrine, and the two outstanding runs.

2. **Hunter volunteers** (`12-` §3, Hunter Squad row). Qualified cadets may join the hunter squads for the rest of
   the tests, under an upperclassman, for the same merits.

3. **The hive on Bian** (`06-` §2, new paragraph; `11-` §1, Bian row; `species/leshii.md`). Libby's account
   and Arc's, with the dispersal policy it explains.

4. **In Loco Imperatoris** (`11-` §4). Cassie's "Explicitly not" and the reason for the exclusion, appended to a row
   that had only chs 13 and 52.

5. **The Pinnacle week** (`12-` §6, new row; `11-` §3, Pinnacle Station row; `22-`, Goddard and Arc). The
   course, the instructor, the twenty-hundred lift, the Pulsar shipped ahead, and the station's gravity against Chel's
   three-quarters.

6. **The two runs** (`07-` §2, missile pods and claws; `22-`, Ana and Rain). Twenty-seven MIRVs and one hundred
   and eight impacts; the decapitation before the computers scored it.

7. **The Riptide** (`06-` §8, item 8). Cal Madine's "only carriers that pack a Riptide are under Alu'kan captains",
   set against the *Galerius* carrying them at Bian (ch. 56).

8. **The Honor's gravitic sensors** (`12-` §4, Honorius row). Marlowe's plan, Townshend's working lunch, and
   C'rise's summons as the resident telepathy expert.

9. **The duel's result** (`12-` §6, second Janissary test row). Ch. 117 says Marlowe "beat you out in the jungle".

**What the sweep checked and corrected.**

1. **The ch. 112 duel now has an outcome.** The row recorded the chapter stopping mid-duel; ch. 117 has Arc tease
   Cassie about losing to Marlowe, so the result is recorded from the later chapter rather than left hanging.

2. **Ch. 108's five hunters against ch. 117's four.** Ch. 117's narration says "four pilots required for each test",
   which supports ch. 109's four-machine squad and leaves the earlier five unexplained. The open bullet now carries
   the third data point; no reading is adopted.

3. **The Riptide question has a split, not an answer.** `12-` §4 lists Riptides aboard Wai's flagship at Bian;
   Cal Madine says only Alu'kan-captained carriers pack them. Both are recorded, and Cal's is marked as a cadet's
   claim rather than doctrine.

4. **Libby has two cast rows.** `22-` carries the instructor twice, under the same bolded name and with overlapping
   material (lines 19 and 22). Merging them is a bigger edit than this chapter's pass, so it is noted here and left;
   no text was changed in either row.

5. **The claws row already cited ch. 117** from the initial build. The sweep verified the citation against the
   capture — the phrase is "before the computers had scored an elimination" — and added the scene rather than
   leaving the bare number.

6. **The date holds.** The chapter is stamped 1 October 2848 and its own narrative runs across the last week of
   September and the Sunday evening of the 1st; "last month" for the Bian hive is September 2848, and nothing in the
   text dates it earlier. Recorded, not corrected.

7. **No chapter piece of apparatus leaked into the body.** The Patreon and Discord blocks, the advertisement, and all
   nine dramatis-personae annotations are listed in the log's **Not added.** paragraph.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth mind on infirmary sub-level two was — `11-` §10 (carried).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (new).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried; ch. 117's four-per-test added).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried; Culverin 366 added).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried; Cal's Alu'kan-carrier rule and the *Galerius* recorded).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

## 94. Chapter 118 (Tero Goddard), checked

**What the chapter adds.** Pinnacle Station as a fortress and a working base rather than an arrival point: its three
rings, six metres of armour, eight 120 mm batteries, four ship-killer lasers and two racks of long-range missiles; its
command chain and the fact that academy cadets are detached to it; the electromagnetic catapults and why they exist;
and the officer who runs the week, **Lieutenant Tero Goddard**, a Torean with a human husband who watched Arc's duel and
bet on him. It also gives C'rise's Pulsar a home — hangar forty-nine, catapult four — and her doubts about launching a
LeShaii machine from a Kestrel deck. One date split is recorded: the chapter is headed 4 October where ch. 117 put the
lift up on 1 October, while ch. 119's first morning is 5 October.

**Where each claim sits.**

1. **Pinnacle's defences** (`11-` §3, new row). The rings, the armour layering, the batteries and their ammunition, the
   lasers, the missiles, and Arc's reading of the station's strategic weakness.

2. **The catapults** (`12-` §6, new row; `07-` §2, new row). The hundred-metre run, the stators, the acceleration, the
   cycle, the reasons, the training Kestrels.

3. **Station life and command** (`12-` §6, new row; `12-` §6, zero-g course row). The tour, the grips, three reactors,
   Kershaw, Dyre, Townshend, the detachment, and the party's size.

4. **Goddard** (`22-`, `species/torean.md`). Name, species, marriage, the bet, the match, Radecki, the "no feet"
   doctrine.

5. **C'rise's hangar** (`22-`; `12-` §8, new open). Hangar forty-nine, catapult four, the fittings doubt, the LeShaii
   having no carriers and only twenty years of 'Mech building.

6. **The Kestrel** (`12-` §8, unit-number bullet; `12-` §6, catapult row). Eighty tonnes, the 'B' loadout's racks
   carrying long-range missiles only, and unit eleven-twenty-seven.

7. **The city from above** (`11-` §3, San Teodoro row). Five bridges and the north-shore districts, recorded against
   the two river bridges the row already had.

**What the sweep checked and corrected.**

1. **Goddard is a woman; `22-` originally said "him".** Ch. 120's pass had already changed the pronoun to "her",
   and ch. 118 now supplies the name, the species and the marriage in the same row: the chapter calls her "the woman",
   gives her a husband, and has her speak in her own voice. `species/torean.md` already had her married to a human, so
   only the detail needed adding. The row's missing full stop after "Pinnacle Station" is fixed in passing.

2. **Kershaw was a name with no post.** `22-` carried "Officer who interviews C'rise | 126"; ch. 118 makes him
   Pinnacle's commanding officer, with Dyre as XO and Townshend above him. The row now carries both chapters and the
   command.

3. **Dyre was on the unplaced list.** `22-` §7 named "**Commander Dyre** (118)" among people the pass could not place.
   Ch. 118 gives him the post, so he has a row and the unplaced paragraph no longer lists him.

4. **The 120 mm guns are not the Revenant Wolf's 127 mm.** The chapter calls the batteries "roughly equivalent" to the
   commandant's weapons; `11-` records the 120 mm figure and the equivalence rather than copying the Wolf's calibre, and
   no attempt is made to stat a fixed defence from a briefing file.

5. **The B loadout is a rack fit, not a new machine.** The roster already has an FS-3 Kestrel B with two heavy lasers
   and eight LRMs; ch. 118 says the black Kestrel's *racks* carried only long-range missiles. The two are compatible and
   the doc says "racks" rather than removing the lasers.

6. **Five bridges against two.** `11-` §3 described two bridges over the river and The Pylons; ch. 118 sees five
   connecting the peninsula, the island and the outlying districts. The row records the wider count and says the chapter
   does not state whether its five include the two; neither count is overwritten.

7. **The missiles are Arc's inference.** "Arc couldn't imagine those being loaded with anything but nuclear warheads" is
   his thought while reading a file that does not say so; `11-` §3 marks it as his reading and `11-` §10 files the
   question.

8. **The date is the chapter's header, not a correction.** Ch. 118 is headed 4 October 2848 and is the arrival itself;
   ch. 119 heads its first morning 5 October and agrees with it, while ch. 117 put the lift up on Sunday 1 October. The
   log records all three and no doc chooses between them.

9. **The party is twelve pilots and forty-eight techs.** The chapter does not say "three per pilot" — twelve pilots and
   three each would be thirty-six — so the row quotes its own phrase, "each in groups of three with their own crew
   heads", and leaves the establishment arithmetic alone.

10. **The unit-number bullet is in `12-` §8, not `11-`.** The Kestrel's 1127 is recorded in the formations doc beside
    Culverin 366 and the Janissary tens, which is where the unit-number question lives.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth mind on infirmary sub-level two was — `11-` §10 (carried).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried; ch. 117's four-per-test added).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried; Culverin 366 and Kestrel 1127 added).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Pinnacle's long-range missile racks are nuclear — `11-` §10 (new).

25. Whether hangar forty-nine can launch the Pulsar at all — `12-` §8 (new).

## 95. Chapter 119 (Flight Time), checked

**What the chapter adds.** The zero-g course's first flight, from the back seat, and the machine it is flown in: a
two-person Kestrel trainer with an ejection pod that costs four batteries, thin rear armour and a second seat under
the mech's shoulders. It also puts a name and a shape to the wing Arc flies with — **Screamer Wing**, four Kestrels
in a 'v' under Lange's **Screamer Actual** — gives Pinnacle's hangar and mess-hall routine, and fills in the
*Honorius*'s particulars and the last two years' rotation. Two splits are recorded: the second teaching ship's
spelling and Nadarajah's class.

**Where each claim sits.**

1. **The trainer** (`07-` §2, new row, and the ejection-seat row extended). The pod's size, shape and angle, the
   second seat, the battery trade and the thin rear armour, the **one-twin** designation, the flight of trainers
   and the two hours on eight tons of fuel.

2. **Screamer Wing** (`12-` §3). The stub is replaced with the wing as flown: four machines, the 'v', the callsign,
   Nadarajah, formation flying and the bird.

3. **Hangar fourteen and the catapult** (`12-` §6, new row). True zero-g, the hanging frame, the gray paint, the
   three techs, the airlocks and the 250 km/h launch.

4. **The course pipeline** (`12-` §6, the Pinnacle course row extended). Three ride-alongs, two in the hot seat,
   Goddard's sims, the week at San Teodoro and the Friday solo.

5. **Pinnacle from the inside** (`11-` §3). The mess-hall rule, the traffic, the absence of pirates, the view.

6. **The Honorius** (`12-` §5). Tonnage, reactors, small-craft capacity, missiles, rail guns, lasers, anti-missile
   turrets, the third-year tour and the final year's rotation.

7. **Iceni** (`19-` §4, two rows). The blue line on the floor, and the copied sensor feed that lets Arc feel the
   flight without controlling it.

8. **Cast** (`22-`). Arc, Natalie, Nadarajah and Lange.

**What the sweep checked and corrected.**

1. **The two-person pod was a ch. 135 flash-forward, and ch. 119 is the fitting in service.** `07-` §2 carried the
   capsule only from ch. 135 and called it "the only capsule the story shows"; the new row describes it from the
   inside in ch. 119 and the ejection-seat row now cites both, without contradicting the earlier text.

2. **The Screamer Wing row was a stub from the initial build.** `12-` §3 carried "The wing Arc relieves at
   Pinnacle" with the chapters already attached; it is replaced with the chapter's account rather than duplicated.

3. **The Olly is a spelling split, not the Ollie renamed.** `12-` §5's *Ollie* row gains ch. 119's *Olly* and the
   open list carries the question; neither spelling is normalised.

4. **Nadarajah's class is now three readings.** Ch. 91 calls him a **third class**, ch. 110 a **second class** and
   ch. 119 "the third year from Zurah V". `22-` records all three and `12-` §8 files the question; no doc picks
   one.

5. **The date is the chapter's header, not its first morning.** Ch. 119 is headed 5 October 2848 and opens "the
   morning after arriving", while ch. 117 put the lift up on Sunday 1 October. The log states both and the audit
   records the gap as a date note rather than a correction to the capture.

6. **"A full flight" is four machines on the page.** The chapter says the station keeps "a full flight of the
   two-person models" and shows four Kestrels in the 'v'; the wing row records the four observed and does not
   define a flight's establishment strength.

7. **The Honorius's class is left as the docs had it.** Ch. 119 calls her a decommissioned **cruiser** in Arc's
   narration, and ch. 135 a carrier; the existing row keeps the hull's long history and adds the particulars
   without choosing between the two descriptions.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth mind on infirmary sub-level two was — `11-` §10 (carried).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (new).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried; ch. 117's four-per-test added).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried; Culverin 366 added).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried; Cal's Alu'kan-carrier rule and the *Galerius* recorded).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether the academy's second teaching ship is the **Ollie** (ch. 116) or the **Olly** (ch. 119) — `12-` §8 (new).

25. Whether **Nadarajah** is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8 (new).

## 96. Chapter 120 (The Wing), checked

**What the chapter adds.** The wing as a working unit rather than a plan: four machines, a name given on the spot,
and a training syllabus behind it. It is also the first chapter to put Arc in a Kestrel, the first to price the
Pulsar's incompatibility with imperial equipment in a concrete piece of hardware — the refuelling adapter — and the
first to say out loud that C'rise is the test case for every LeShaii pilot after her.

**Where each claim sits.**

1. **The wing** (`12-` §3, Screamer Wing and Goshawk Wing rows). Composition, call signs, the ad-hoc arrangement
   and the two and a half years Arc gives it.

2. **The syllabus** (`12-` §6, the Pinnacle zero-g course row). Two hours a day, the simulator hall, fuel
   discipline, boom refuelling, launches, landings, dogfights and re-entry.

3. **The flying boom** (`07-` §2, new row). The tube, the boom officers, the training failure rate, the doubling of
   endurance, and the approval chain for the Pulsar adapter.

4. **The Kestrel** (`07-` §2, prose). No hands, the mass of the lasers, the vectoring limbs, the wings and the
   ablative tiles against the land 'Mechs' ceramic.

5. **The cast** (`22-`). Arc's first flight, Cassie's claim and her patrol, C'rise's seat and her offer, the wing's
   other two pilots, Goddard's teaching and correction, Nadarajah's ride, Ana Va'ai's Culverin, and Bachman's row.

6. **The questions** (`12-` §8). The adapter's test, C'rise's programme, and Clarke as Cassie's fourth.

**What the sweep checked and corrected.**

1. **Goddard was recorded as a man.** `22-`'s row said "the first time the docs see him", and ch. 120's narration is
   "she" throughout — the instructor, the terminal on the catwalk, the correction on the net. Corrected to "her"
   and the chapter's teaching added.

2. **The two wing names are not interchangeable.** Arc's first call is "Screamer Wing" and Goddard corrects it to
   "Goshawk Actual" in the same breath; the rows now say which is his and which he relieved, rather than leaving
   two names with no owner.

3. **"Unit one-twin" is a third numbering form.** `12-` §8 carried the unit-number question with unit 1056, unit
   seventeen, unit twelve and Culverin 366; the chapter's spoken call sign is added as a data point without a rule,
   not as a system.

4. **The Pulsar cannot simply be replaced.** Ch. 120 has C'rise explain why the control system cannot move to a
   training Kestrel — the crystals are seeded through the chassis — which is stronger than the general "not
   designed for imperial technology" note, and is recorded in her row rather than as an open question.

5. **The cast list's annotations are not narration.** "Drew the short straw" is the dramatis personae's joke about
   Nadarajah; the fact recorded is the bolted-in spare seat and his line about his neck.

6. **The date is the chapter's opening night.** Ch. 120 is headed 5 October 2848 and opens that night, with the
   patrol "tomorrow night"; the log dates the call to the evening of the first flight and the Thursday flight to
   three days later, and records no contradiction.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth mind on infirmary sub-level two was — `11-` §10 (carried).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried; ch. 117's four-per-test added).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried; Culverin 366 and "unit one-twin" added).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried; Cal's Alu'kan-carrier rule and the *Galerius* recorded).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether the academy's second teaching ship is the **Ollie** (ch. 116) or the **Olly** (ch. 119) — `12-` §8 (carried).

25. Whether **Nadarajah** is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8 (carried).

26. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (new).

27. Whether C'rise stays in the pilot programme — `12-` §8 (new).

28. Whether Lynn Clarke becomes Cassie's fourth — `12-` §8 (new).

## 97. Chapter 121 (The Fourth Body), checked

**What the chapter adds.** The gravity-sensor test and the fourth body it finds: a mass of about ninety kilograms
whose head Jessica reads as a Protoceratops's, invisible to the eye, which Emonstone asks whether it noticed before the gravity wave opens the
infirmary from the third subbasement to the roof. It also puts Jessica's guard work on the page — the substitution
that sends Karisa out with Cassie, the Aachen Bionics suit, Team Redoubt — and kills Technician Aviz.

**Where each claim sits.**

1. **The Olly** (`12-` §5, §6). Full name *ISS Olybrius*, eight thousand tons, sixty marines and forty-eight
   missiles, one working reactor, stripped armament, a classroom.

2. **The substitution and Cassie's patrol** (`12-` §3, `22-` Karisa and Jessica). Libby's approval, Flopsy, the
   sealed file for Lyra, and the reason she wants both Cassie and Arc away from campus.

3. **Team Redoubt** (`12-` §4, `22-` Eshika and Kaia). "Celestial has left San Teodoro", the fallback point, and
   the guards and marines outside the infirmary.

4. **The suit and the pistol** (`07-` §1, `19-` Aegis). Aachen Bionics v5.3, the powered lift, the visor rating,
   the Aegis interface, and the flechette dart that veers off Vogel's head.

5. **The grav sensor** (`07-` §1, `11-` §10). The ship-grade array, the main-power trench, the coarse resolution,
   and the four masses on the third attempt.

6. **The fourth body** (`06-` §3, `11-` §10). Ninety kilograms, the skull Jessica reads as a Protoceratops's, the attention that settles on
   Jessica, and the gravity wave.

7. **The patients and casualties** (`11-` §3, `22-` Vogel, Dwyer, Cieszyński, Seung, Jastrow, Aviz). The three
   lifted through the wreckage, the rash to the foreheads, and the dead and missing in the laboratory.

8. **Cast** (`22-`). Kievit as the new Residential Advisor, Lynn's shaved head and "Nil", Vijay and Abioye leaving
   the Olly, and Isla in the laboratory.

**What the sweep checked and corrected.**

1. **`06-` §3 said the entity was "invisible to sensors".** Ch. 121's grav sensor detects a mass of about ninety
   kilograms, and the chapter is named for the body; the line now says it is invisible to the eye and ordinary
   sensors, and that a gravitic sensor finds it, with Emonstone asking whether it noticed.

2. **`11-` §10 said the *Ollie* had no full name or class.** Ch. 121 gives the *ISS Olybrius*, an eight-thousand-ton
   frigate; the open bullet is removed, `12-` §5 and §6 carry the particulars, and `12-` §8's spelling question is
   removed as settled.

3. **`07-` §1's Guard exosuit row had only ch. 111's suited detail.** Ch. 121 names the Aachen Bionics v5.3 and its
   numbers, appended without restating the ch. 111 text.

4. **`12-` §3 had no record of Cassie's October patrol.** A new row distinguishes it from Targe Squad: Cassie leads,
   Karisa replaces Jessica, and Arc is explicitly not with her.

5. **`19-`'s Aegis row was a bare voice.** The suit interface, the diagnostics, the pistol link and the force
   adjustment are now in it.

6. **`22-` had no rows for Eshika Kana or Kaia Hallik** despite `12-` §4 naming them since ch. 98. Both are added,
   with Technician Aviz.

7. **The date is not a contradiction.** Ch. 121 is headed 5 October 2848, the same day as ch. 119; its sensor test
   runs to Friday, and Cassie's patrol leaves the next day. It is a different patrol from ch. 113's Targe march —
   Arc is at Pinnacle and explicitly not with her — so the 14 September date of that march stands.

8. **The fourth body's identity is not stated.** The scan's shape invites the fourth mind of ch. 111 and Vogel's
   account of her husband; the docs record the mass, the skull and the company, and decide none of it.

9. **The chapter's own dramatis personae lists Britta Lange**, who does not appear in the chapter. It is apparatus,
   so it is named in the log's **Not added.** paragraph rather than added to the body.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on a grav sensor and
   able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10 (carried, advanced).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — `12-` §8 (carried from §96).

28. Where the three patients and the fourth body went after the gravity wave — `11-` §10 (new).

29. Whether Jessica Morrow survived, and what became of Doctor Seung and Chief Jastrow — `11-` §10 (new).

30. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (new).

## 98. Chapter 122 (Old Crook Tooth), checked

**What the chapter adds.** Cassie's first squad command, and the shape of Badger Squad: **Badger Actual** in *Lady
Ren*, two Outriders scouting, and Ana Va'ai's Culverin as **Badger Four**. It gives the squad's quarry a biography —
**Old Crook Tooth**, a thirty-five-ton spiked terror who floats in a coastal cove and has taken two fishing boats —
and the clean missile kill that ends him. It is also the chapter in which the academy infirmary is attacked with a
gravity weapon, three quarantined patients escape, and **Lucy Dwyer** and **Milla Cieszyński** take two Tyros into
the jungle. Jessica's recorded contingency file, the hidden guard detail under **Eshika Kana**, and the princess's
decision to consolidate and hit back close it. Three wording splits are recorded: Karisa's hyphen, "two sons" for
the two suns, and the Culverin's height against our own chassis band.

**Where each claim sits.**

1. **Badger Squad** (`12-` §3). Cassie as Badger Actual, Rain and Karisa in Outriders, Ana as Badger Four, Karisa's
last-minute swap for Jessica, her refusal of the lead, and the nightly coaching.

2. **Old Crook Tooth** (`13-`, the named-beast row rewritten). Thirty-five tons, the sheltered cove and its rock, the
first boat's twenty-three fishermen and million credits of crab, the twenty-seven-man *Reel Deal* and its red sail,
and the "just under forty-eight imperial standard hours" between the sinking and the order.

3. **The kill** (`07-` §2, missile pods and Culverin rows). Six hatches, "Fox two", six tracking missiles across
thirty kilometres, the machine's twenty-eight metres, and the anchors and foot claws retracting.

4. **The attack** (`11-` §3, Academy infirmary). The gravity weapon drilled top to bottom, one dead and more injured,
three escapees, the two stolen Tyros, and the southern gate.

5. **Our Lady of Mercy** (`11-` §3). Medical response teams, and Ana's count of eight casualties from the traffic.

6. **The guard** (`12-` §4; `22-`, Eshika Kana). The pre-positioned grav-truck and half the detail, the override of
local command, and the batteries, blade hilt and fuel.

7. **Jessica's file** (`22-`, Jessica Morrow). The package from Seung's records to K2-155d, the modified blueprint of
the *Honor*'s grav-sensor, and the recording.

8. **The cast** (`22-`). Cassie, Karisa, Ana, Rain, Libby, Milla, Dwyer and Isla.

9. **The stars** (`11-` §2, Vidako). "Vidako's two sons" and **K'in**, the only star name in the capture.

10. **The date** (`23-`, log). 9 October 2848, with the *Reel Deal* lost just under forty-eight hours earlier.

**What the sweep checked and corrected.**

1. **Ana Va'ai flies a Culverin, not a Janissary.** `13-`'s Old Crook Tooth row said "two Outriders spotting for Ana
Va'ai's Janissary"; ch. 117 puts her in Culverin unit three sixty-six and ch. 122 has the six missiles come from the
Culverin's racks. Corrected in the row.

2. **Badger Squad was filed as Ana's.** `12-` §3 read "Ana Va'ai's patrol squad; slow-machine jokes". Ch. 122 puts
Cassie in command as Badger Actual and Ana fourth; the row is replaced with the chapter's account, and the
slow-machine note is kept as Cassie's own remark that a Culverin is "frustratingly slow".

3. **Old Crook Tooth's ground was an estuary.** `13-` gave "Estuary"; the chapter puts him in a sheltered cove on the
coast southeast of San Teodoro, ringed by piled rock. The row now says **Coastal cove**.

4. **Lucy Dwyer was only a casualty.** `22-` said she was "injured in the academy attack". Ch. 122 has her out of
quarantine, into a stolen Tyro, through the southern gate and into the jungle; the row is extended and the hostility
recorded.

5. **The heavy chassis band is two metres short of canon.** `02-` §2.1 gives heavy 'Mechs 20–26 m; ch. 122 puts the
70-tonne Culverin at twenty-eight. The band is our construction, so the table stays and the canon height is recorded
in `07-` §2 and beside the band, rather than bending the table to one data point.

6. **Two Libby rows.** `22-cast.md` carries two Lieutenant Commander Libby entries with the same name and overlapping
careers. Ch. 122 is added to the fuller second row only; the duplication is noticed and left for a later pass rather
than merged here.

7. **Karisa's hyphen is the chapter's own inconsistency.** The narration writes "Karisa Lynstan Hanigata" once; the
chapter's cast list and every earlier chapter keep the hyphen. The docs keep **Lynstan-Hanigata** and the variant is
recorded here.

8. **"Two sons" is the chapter's spelling.** The line is "Vidako's two sons, as they dipped down toward the western
horizon"; the docs record the spelling and the star name **K'in** without normalising the phrase to "suns".

9. **The dead are not named.** Ch. 122 has "at least one dead" and no name. The cast row for Doctor Seung already
records her killed in the attack from a later chapter; the log and this section say only what ch. 122 says and do
not put her name in its mouth.

10. **Jessica is "Special Agent Morrow" to the guard.** Eshika's line matches the rank ch. 98 gives her; nothing in
the chapter contradicts it, and the cast row is unchanged on that point.

11. **The Eshika row arrived twice.** Ch. 121's sweep added an Eshika Kana row while this chapter's script was being prepared, and ch. 122's insert made a second. The two are merged into one row carrying 98, 111, 121 and 122, rather than leaving the cast list with two entries for the same guard.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10 (carried, advanced).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8 (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — `12-` §8 (carried from §96).

28. Whether Jessica Morrow survived, and what became of Doctor Seung and Chief Jastrow — Jessica is shown alive in ch. 122; Seung and Jastrow remain unaccounted — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who the third quarantine escapee is — `11-` §10 (new).

31. Who attacked the academy infirmary, and what the gravity weapon was — `11-` §10 (new).

32. Where Dwyer and Milla went with the two Tyros, and what they intend — `11-` §10 (new).

33. Whether Commandant Marlowe and Doctor Emonstone are among the dead or injured — `11-` §10 (new).

34. The callsigns of Badger Two and Three — `12-` §8 (new).

## 99. Chapter 123 (The View From Above), checked

**What the chapter adds.** The academy attack from outside the academy: the fleet's official timeline, the first
footage of the three quarantined patients coming out of the rubble, and the confirmation that the third escapee is
**Doctor Amity Vogel**. It also puts **Commander Kershaw** on the page as Pinnacle's commander, gives Marlowe a
broken leg and her command back, and closes Arc out of the operation he wants — refused a place on C'rise's
escort because he is not Kestrel-qualified. Two technical limits come with it: no personal grav devices, and a
Kestrel's atmospheric flight priced at a speed floor and about five minutes of fuel.

**Where each claim sits.**

1. **The attack** (`11-` §3). 10:17 imperial standard time, the modified grav-sensor from the *ISS Honorius*,
   Rear Admiral Townshend's approval, the wave out of the lowest subbasement, and the three patients floating out
   of the rubble in hospital gowns with the rash to their temples.

2. **The escape** (`11-` §3). Two Tyros with rifles, the gate at the end of the access road, every hangar within
   reach shot up, the burning Janissary and the wrecked Saker, and the jungle.

3. **Marlowe** (`22-`, and `11-` §10 part-answered). At the site, a broken leg treated there, checked for shock,
   Libby in charge while the medics worked, command resumed.

4. **Kershaw's briefing** (`11-` §3, `22-`). Two cadets AWOL, three targets, no other threat in-system, the closed
   elevator, marines in the concourse, the unchanged patrol schedule, and one warning before a ship is grounded by
   force.

5. **The broadcast** (`22-`, Cuevas and Belval). The single municipal traffic camera, the slowed loop, no fire,
   smoke or flash, and the retired commander ruling out missile, railgun and plasma accelerator.

6. **Personal grav devices** (`07-` §2). None without a fairly large battery, and none for civilian use.

7. **The Kestrel in atmosphere** (`07-` §2, `12-` §6). Vee's two-hundred-and-sixty-kilometre-an-hour floor against
   Natalie's "like five minutes" of fuel and the gravity well.

8. **C'rise** (`12-` §8, `22-`, `06-` §3). Townshend's question about hurting the mind, her "Maybe" and the need
   to be on the surface, and the ghost she names to Arc at the briefing.

9. **The cast** (`19-` §2, `22-`). Indira's AI Shiva, Nadarajah's line, Kershaw's naval-academy head, Goddard's
   refusal, and the wing outside the mess.

10. **The date** (`23-`, log). 9 October 2848, the morning after the attack.

**What the sweep checked and corrected.**

1. **The third escapee was still open after ch. 122.** `11-` §10 carried "who the third quarantine escapee is"
   as new; ch. 123's footage names **Vogel** by showing her floating out with Dwyer and Cieszyński, and Kershaw's
   briefing calls the fugitives three targets. The bullet is now marked settled and the fact sits in `11-` §3.

2. **Marlowe's fate was carried as an open casualty question.** `11-` §10 asked whether Marlowe and Emonstone were
   dead or injured; ch. 123 answers Marlowe — broken leg, treated on site, command resumed — and leaves Emonstone
   unaccounted for. The bullet is rewritten to ask only after Emonstone, and Marlowe's injury goes into `22-`.

3. **The infirmary row had only Libby's account.** `11-` §3 said the attack was "as Libby reports it" in ch. 122;
   ch. 123 supplies the official time, the sensor's provenance and approval, the security footage and the escape
   route. Appended to the same row, not written over the earlier account.

4. **Pinnacle's row had no briefing room.** `11-` §3 described the station's mess and chain of command but not the
   all-cadets address. Ch. 123's briefing, the scrounged flatscreen and the standing orders are added, and
   Kershaw's row in `22-` gets the same scene rather than a second entry.

5. **Cuevas was filed only as the Chel reporter.** `22-`'s row covered chs 81 and 98; ch. 123 puts her back on
   Vidako covering the bombing, and **Belval** had no row at all. Cuevas is extended and Belval is added.

6. **Nadarajah had no row despite four chapters of appearances.** He is named in Hunter Squad, the qualification's
   verdict and Screamer Wing, and ch. 123 gives him a speaking line. A row is added, with the class split — third
   class in ch. 91, second in ch. 110, "the third year" in ch. 119, and the ch. 123 cast list saying third — kept
   open rather than resolved.

7. **Indira's AI was unnamed.** The AI document's first-boot section named Iceni but not Shiva, though ch. 123 has
   Shiva carrying the text link to the academy. Added to `19-` §2 and to Indira's row.

8. **The entity's threat entry stopped at ch. 121.** `06-` §3 recorded the grav sensor and the wave but not the
   fleet's public account; ch. 123 adds the official attribution and the absence of any matching weapon.

9. **The Kestrel's atmosphere limit was unrecorded.** No doc gave a speed floor or an endurance for atmospheric
   flight; Vee's figure and Natalie's objection are added to `07-` §2 as the pilots' exchange, not as a rule, and
   `12-` §6 points at it from the course.

10. **No contradiction in the patrol arithmetic.** Kershaw's "full squad on patrol" and "at least four fully
    functional mechs" match Badger Squad's four machines in `12-` §3; the three targets match the three escapees;
    the 9 October date matches ch. 122.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10 (carried, advanced).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8 (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — `12-` §8 (carried from §96).

28. Whether Jessica Morrow survived, and what became of Doctor Seung and Chief Jastrow — Jessica is shown alive in ch. 122; Seung and Jastrow remain unaccounted — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 123's broadcast rules out the known weapons and the fleet has no match, but names neither attacker nor device — `11-` §10 (carried, advanced).

31. Where Dwyer and Milla went with the two Tyros, and what they intend — `11-` §10 (carried).

32. Whether Doctor Emonstone is among the dead or injured — Marlowe's broken leg is answered in ch. 123; Emonstone is not — `11-` §10 (carried, part-answered).

33. The callsigns of Badger Two and Three — `12-` §8 (carried).

34. Whether C'rise is sent down to the surface, and whether Arc escorts her — `12-` §8 (new).

35. Whether a Kestrel can hold atmosphere long enough to be useful — Vee's 260 km/h floor against Natalie's five minutes — `07-` §9 (new).

## 100. Chapter 124 (Mount Tlāloqueh), checked

**What the chapter adds.** Badger Squad's first field operation under Marlowe's orders: the imperial guard camp on a
creek, the resupply, the pursuit of Vogel and the two stolen Tyros, and the inference that fixes their destination at
Mount Tlāloqueh. It is also where Jessica's fate stops being an open question — a fractured skull and a
concussion, stable at Our Lady of Mercy — and where her recruitment is shown for the first time: the Maldives,
Wik Void Skimmer, the University of Tarsus and a decade of service. Cassie's dissociation, named and talked down by
Lyra, is the chapter's quiet character beat.

**Where each claim sits.**

1. **The camp** (`12-` §4, `11-` §3). The creek upstream of the estuaries, the netted tents, the fencing,
   the drone controller, the comms watch and the dozen guards.

2. **Jessica and Clarke** (`22-`, `11-` §3). Fractured skull, concussion, stable; Clarke's sprained ankle and the
   rank she pulled for the news.

3. **The Maldives flashback** (`11-` §3, `22-`). July, the wet sand, Wik's introduction, Tarsus criminology,
   the "baby face," neural lace and the decade.

4. **Jessica's family** (`22-`). Parents who met in fleet, the marine brother, the grandfather and great-uncle from
   the Singularity, and Billy at Hyperborea.

5. **Marlowe's orders** (`12-` §3). Follow the trail, do not engage, keep the Culverin back, report before
   closing, return fire if fired on.

6. **The resupply and pursuit** (`12-` §3, `22-`). Forty-five minutes to full batteries and fuel; Karisa and Rain
   ahead, Cassie with the Culverin and grav-truck, hourly calls, Rain sent back for a signal.

7. **Mount Tlāloqueh** (`11-` §3, `06-` §3). Three thousand metres, the highest point in the local
   range, one of the few named peaks, and Cassie's reading of why the stolen machines would go there.

8. **Vogel named** (`22-`, `11-` §10). Marlowe's "Vogel and those two stolen mechs," and Cassie's intent to stop
   her contacting anyone.

9. **The AI** (`19-`). Lyra's posteromedial-cortex reading and the word "dissociating."

10. **The equipment and the date** (`07-` §1, `23-`). Eshika's black skinsuit and flechette pistol; 10 October
    2848, the day after ch. 122.

**What the sweep checked and corrected.**

1. **The third escapee was already settled by ch. 123.** `11-` §10 records the security footage of **Vogel** floating out of the rubble with Dwyer and Cieszyński, and ch. 124's pursuit orders name "Vogel and those two stolen Tyros" again. The chapter does not say in as many words that she left quarantine with them, and nothing here reopens the identification.

2. **Our Lady of Mercy was credited with the guard's wounded from this chapter.** The row said "the imperial guard's
   wounded from the attack are taken to it in the same week (ch. 124)." Ch. 124 has nearly a dozen injured brought
   from the wrecked infirmary, Jessica among them, and does not say they are guards; the row now records what the
   chapter says and leaves the guard's own wounded to ch. 131.

3. **Jessica's row stopped at "nothing says whether she survives."** Ch. 121's row ended there and ch. 122's added
   only the recording. Ch. 124 supplies the injury and the hospital, so the row now carries the fractured skull,
   concussion and stable condition, and Clarke's sprained ankle.

4. **The chapter's two bearings do not agree.** It opens in the jungle **southeast of San Teodoro** but has Marlowe
   put the stolen mechs' heading as "the mountains to the west of the city." Both are recorded in `11-` §3 and
   the log; neither is treated as the correction of the other.

5. **"A sprained angle" is the capture's typo for "ankle."** The docs use the ankle and the log records the reading
   rather than quoting the error into the body.

6. **`12-`'s Badger Squad row cited ch. 124 without any of its content.** The row now carries the guard camp, the
   resupply and the pursuit orders, and the callsign note records that ch. 124 also uses only Badger Actual and
   Badger Four.

7. **`19-`'s "Monitor the host's body" row had no dissociation example.** Lyra's cortex reading and Cassie's
   breathing are added.

8. **`07-` had the guard exosuit and Jessica's pistol without the field dress.** Ch. 124's black skinsuit underlayer
   and Eshika's flechette pistol are appended to the two rows.

9. **`22-`'s Wik row lacked the recruitment scene.** The Maldives, the Panama hat and "most people see what they
   expect to see" are added.

10. **Mount Tlāloqueh had no setting row** even though the entity in `06-` §3 is the one later chapters put there. `11-` §3 now records the mountain's height, its place in the range, the inferred destination
    and the bearing split, and `06-` §3 notes that ch. 124 puts no entity on the page.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10 (carried, advanced).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8 (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — `12-` §8 (carried from §96).

28. Whether Jessica Morrow survived, and what became of Doctor Seung and Chief Jastrow — Jessica is shown alive in ch. 122; Seung and Jastrow remain unaccounted — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 123's broadcast rules out the known weapons and the fleet has no match, but names neither attacker nor device — `11-` §10 (carried, advanced).

31. Where Dwyer and Milla went with the two Tyros, and what they intend — ch. 124 has Badger Squad following their trail towards Mount Tlāloqueh under Marlowe's orders, with **Vogel** named as the third fugitive — `11-` §10 (carried, advanced).

32. Whether Doctor Emonstone is among the dead or injured — Marlowe's broken leg is answered in ch. 123; Emonstone is not — `11-` §10 (carried, part-answered).

33. The callsigns of Badger Two and Three — `12-` §8 (carried).

34. Whether C'rise is sent down to the surface, and whether Arc escorts her — `12-` §8 (new).

35. Whether a Kestrel can hold atmosphere long enough to be useful — Vee's 260 km/h floor against Natalie's five minutes — `07-` §9 (new).

36. Why Vogel is taking the stolen Tyros to Mount Tlāloqueh, and what she expects to find there — `11-` §10 (new).

37. Who Vogel is trying to contact from the mountain, and whether there is a dissident cell or infiltrators on Vidako — `11-` §10 (new).

## 101. Chapter 125 (Intel), checked

**What the chapter adds.** The summit of Mount Tlāloqueh, and the purpose of the escape: not flight but
construction. Cassie's Badger Squad finds **Amity Vogel**, **Lucy Dwyer** and **Milla Cieszyński** building a
transmitter from looted machinery and a grav-truck generator, the two cadets silent and marked with red fractal
tracery; the next morning **Commandant Marlowe** arrives with Taiwo, Iyer and Sixkiller and a broken leg, and
briefs a ground assault that must take the three alive. It closes three open fates — the third escapee, the
destination of the stolen Tyros, and Marlowe and Emonstone — and advances a fourth, Chief Jastrow's.

**Where each claim sits.**

1. **Mount Tlāloqueh** (`11-` §3, new row). Three thousand metres, the summit's bare rock and black grass, no
death root, no zombie flies, and the clearing under a hundred metres across.

2. **Badger Squad at the summit** (`12-` §3). Cassie's refusal to withdraw, Karisa's camo crawl and optical feed,
the twelve-kilometre CO-4 range, and the camp moved thirty-five metres behind ten metres of rock.

3. **The three escapees** (`11-` §3, `22-`). Vogel directing Dwyer and Cieszyński, the looted clothing, the
fractal traceries, and the silence of the two cadets.

4. **The transmitter** (`06-` §3, `11-` §3). A comm tower drawing more power than orbit needs, fed from both
Tyros, with a grav-truck generator Lyra cannot account for.

5. **The cornibus** (`13-`). An adult lying belly-up in the sun, indifferent to the women around it.

6. **Jastrow** (`11-` §3, `22-`). The pinned arm, the amputation, the hospital, the cloned replacement and the
months of therapy.

7. **The relief squad** (`12-` §3, new row; `22-`). Taiwo, Iyer and Sixkiller in an Outrider and two Janissaries,
Marlowe in the Revenant Wolf, and the overnight march.

8. **Marlowe's plan** (`12-` §3). The cordon, the coordinated ascent, rail guns only, the three women taken alive,
and "I have a plan for that" for the alien mind.

9. **The entity** (`06-` §3). Unknown origin, gravity manipulation, probably engineered mirror-bacteria, and the
doctors' theory that the infection is being used to control the two cadets.

10. **The date** (`23-`, log). 10 October 2848, with the relief arriving the next morning.

**What the sweep checked and corrected.**

1. **`11-` had no Mount Tlāloqueh row** although `06-` §3 is titled "The entity under Mount Tlāloqueh" and the
chapter is the first close look at the mountain. A row is added with the height, the summit's ground, the absence
of death root and zombie flies, and the clearing.

2. **Jastrow's row stopped at ch. 121**, half buried and not moving. Ch. 125 is the outcome: his arm was pinned
for hours and had to be amputated, and he is in hospital facing a cloned replacement and months of therapy. The
row is advanced, not rewritten.

3. **Marlowe's row stopped with the building coming down around her.** Ch. 125 confirms she survived, with a
broken leg in a fresh cast, and puts her in the field again. The row is advanced.

4. **Emonstone's fate was left open by ch. 123.** Ch. 125 has Marlowe cite "Doctors Beckford and Emonstone" as the
source of the control theory, so she survived and is well enough to consult. The row records it.

5. **`13-`'s cornibus row had no summit animal.** The belly-up indifference is added as the chapter's own
observation, with the chapter's note that it is contrary to every other encounter; the docs do not call it a
taming.

6. **Abioye Taiwo's rank is a split.** The row and ch. 57 have **Cadet Second Class** and "almost four years" at
the academy; ch. 125's dramatis personae heads him **First class cadet**. Both readings are recorded and neither
is adopted.

7. **`07-`'s CO-4 row had no ch. 125 range corroboration.** Karisa's "twelve-klick range" is added to the row,
which already carried the weapon's twelve-kilometre figure from ch. 129.

8. **No document was found to contradict ch. 125.** The three fates it answers were open by design, and the
pass records the answers rather than treating the earlier gaps as errors.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10 (carried, advanced).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8 (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — `12-` §8 (carried from §96).

28. Whether Jessica Morrow survived, and what became of Doctor Seung and Chief Jastrow — Jessica is shown alive in ch. 122; Seung and Jastrow remain unaccounted — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 123's broadcast rules out the known weapons and the fleet has no match, but names neither attacker nor device — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether C'rise is sent down to the surface, and whether Arc escorts her — `12-` §8 (new).

33. Whether a Kestrel can hold atmosphere long enough to be useful — Vee's 260 km/h floor against Natalie's five minutes — `07-` §9 (new).

34. Who Vogel is trying to contact from the mountain, and whether there is a dissident cell or infiltrators on Vidako — `11-` §10 (new).

35. What the transmitter on Mount Tlāloqueh is for, and why it draws more power than reaching a ship in orbit needs, with a grav-truck generator hooked into it — `11-` §10 (new).

36. What Commandant Marlowe's plan for the alien mind is — `11-` §10 (new).

37. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — `11-` §10 (new).

38. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether the two cadets can be saved — `11-` §10 (new).

39. Whether Amity Vogel is directing the work of her own will, and who or what she expects the transmitter to reach — `11-` §10 (new).

## 102. Chapter 126 (Insertion), checked

**What the chapter adds.** The insertion itself: C'rise is the asset Marlowe calls down to the mountain, and she
gets Arc and Vee put into her escort by arguing that LeShaii familiarity is an operational parameter rather than a
preference. It gives the Pulsar's cockpit from the inside — pak'eth fur, a resonating-crystal screen, redder light
and two hundred and thirty crystals — and the atmospheric drop pod, carried by three Kestrels and released at a
thousand metres. It ends with Milla Cieszyński shooting the pod apart at twelve kilometres.

**Where each claim sits.**

1. **Kershaw's order** (`11-` §3, `22-` Kershaw). The office, the 09:00 assault on four hostile targets, the
   communications satellite, and the order to swap Lange and Red Crest for Sandhurst and Nightjar.

2. **The insertion wing** (`12-` §3, Goshawk Wing). Goddard leading, Arc and Vee in the Kestrels, C'rise in the pod,
   Pika left on station patrol as air cover.

3. **The Pulsar's cockpit** (`species/leshii.md` §4). Pak'eth-fur cushions, the crystal screen, the ruddier light,
   the two hundred and thirty crystals, and the joining as a willing mind rather than a lace.

4. **The drop pod** (`07-` §2, new row). The ablative panels, the hand and foot fittings, the six clamps, the lack
   of cameras, the thousand-metre release, and the hit at twelve kilometres.

5. **The AI-flown descent** (`19-` §4, new row). Goddard's "Let your AIs follow mine"; the cadets have not trained
   for it manually.

6. **Arc's reading** (`22-` Arc). The cordon-and-close-combat prediction, the anti-ballistic missile load, and the
   promise to keep C'rise covered.

7. **Milla's shot** (`22-` Milla). The cerulean laser, the two Tyros below, and C'rise's identification — recorded
   as her inference.

8. **The date** (`23-`, log). 11 October 2848, the morning of the assault; ch. 122's 9 October stands.

**What the sweep checked and corrected.**

1. **The species file already had the Pulsar's fittings, and the chapter confirms them.** `species/leshii.md` §4
   carried the pak'eth cushions, the crystal screen, the redder light and the scarlet sun of Shaii'veth from the
   original build, all with ch. 126 citations. They match the chapter; the only addition is the count — **two
   hundred and thirty individual crystals**.

2. **Kershaw's row knew the interview but not what it decided.** `22-` carried him as "Officer who interviews
   C'rise", with ch. 126 already in the chapters cell. The row now records his office, his "test-case" answer and
   the order that changes the wing.

3. **The insertion wing is not the training wing.** `12-` §3's Goshawk Wing row describes the four-machine training
   formation. Ch. 126 flies it differently for the mission — Goddard leading, Pika left behind, C'rise in a pod —
   and the row now says so without treating the mission as a permanent establishment.

4. **The drop pod is not the low-altitude drop pack.** `07-` §2 already had the pack, which is thrusters bolted to a
   machine. The pod is a carried ablative shield, and it gets its own row so the two are not conflated.

5. **C'rise's identification of Milla is an inference.** The narration gives C'rise's thought — "Milla, C'rise
   thought. No one else was going to make a shot like that" — and never names the shooter in its own voice. The
   cast row records it as hers, and the second Tyro's pilot stays open.

6. **"Kestel" is the capture's typo once**, in "a Kestel wouldn't have to"; the docs keep **Kestrel** and no rule
   is built on it.

7. **The date does not contradict ch. 122.** Ch. 122 is 9 October and ends with Cassie told to hold; ch. 126 is
   11 October, the morning of the assault Marlowe has spent the interval preparing.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10 (carried, advanced).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8 (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — `12-` §8 (carried from §96).

28. Whether Jessica Morrow survived, and what became of Doctor Seung and Chief Jastrow — Jessica is shown alive in ch. 122; Seung and Jastrow remain unaccounted — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 123's broadcast rules out the known weapons and the fleet has no match, but names neither attacker nor device — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether C'rise is sent down to the surface, and whether Arc escorts her — `12-` §8 (new).

33. Whether a Kestrel can hold atmosphere long enough to be useful — Vee's 260 km/h floor against Natalie's five minutes — `07-` §9 (new).

34. Who Vogel is trying to contact from the mountain, and whether there is a dissident cell or infiltrators on Vidako — `11-` §10 (new).

35. What the transmitter on Mount Tlāloqueh is for, and why it draws more power than reaching a ship in orbit needs, with a grav-truck generator hooked into it — `11-` §10 (new).

36. What Commandant Marlowe's plan for the alien mind is — `11-` §10 (new).

37. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — `11-` §10 (new).

38. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether the two cadets can be saved — `11-` §10 (new).

39. Whether Amity Vogel is directing the work of her own will, and who or what she expects the transmitter to reach — `11-` §10 (new).

40. Whether C'rise survives the fall from twelve kilometres, and what the two Tyros do next — `11-` §10 (new).

41. Who flies the second Tyro beside Milla — `11-` §10 (new).

## 103. Chapter 127 (Fire on the Mountain), checked

**What the chapter adds.** The assault on Mount Tlāloqueh: Badger Squad in Marlowe's cordon, C'rise's drop pod shot
out of the sky, a laser that bends in flight, Milla Cieszyński's Tyro disabled rather than killed, and a chorus of
screams that breaks Cassie's link to *Lady Ren*. It also gives the day's second date reading and a cordon count that
does not agree with itself.

**Where each claim sits.**

1. **Mount Tlāloqueh** (`11-` §3). The base camp, the gorge, the slopes and the bare rock summit, dated 10 October.

2. **The assault force** (`12-` §3). One grav-truck, eight 'Mechs and as many pilots, a dozen imperial guards, and
   Badger Squad's place in it.

3. **Marlowe's cordon** (`12-` §3, §6). Waypoints, half an hour, one simultaneous ascent, a halt on any lag, weapons
   free, prisoners where practical, and the Revenant Wolf on the summit.

4. **The Pinnacle launch** (`12-` §3; `22-`). C'rise's Pulsar and three Kestrels — Goddard, Arc and Vee — with
   Goddard's "Descending" on the command channel.

5. **The drop pod** (`07-` §2). The heat shielding burned away, the twelve-kilometre fall, the roughly fifty seconds,
   and C'rise firing back with her rifle.

6. **The bent laser** (`07-` §2; `06-` §3; `19-`). The CO-4 beam bending right and scorching granite, and Lyra's
   gravity-lensing suspicion with no sensor to confirm it.

7. **The fight at the summit** (`07-` §2; `13-`; `22-`). The plasma blades, the training Tyro's armour, the cornibus
   taking an Outrider's leg, the Revenant Wolf bearing it down, and Milla's machine falling.

8. **The psychic attack** (`06-` §3; `11-` §10). The chorus of screams and the broken link to Lady Ren.

9. **The aftermath** (`11-` §3; `22-`). Jessica in hospital, Jastrow's lost arm, the two stolen Tyros, and the third
   Outrider left unnamed.

**What the sweep checked and corrected.**

1. **Mount Tlāloqueh already had a row.** The pre-126 draft of this script would have inserted a second site row. The
   existing `11-` §3 row now carries the ch. 127 assault as well, and the duplicate insertion is gone.

2. **The atmospheric drop pod already had a row from ch. 126.** The same draft would have added a second "Pulsar drop
   pod" row beside it. Ch. 127's shoot-down is appended to the existing row instead.

3. **The hangar-forty-nine question is answered.** `12-` §8 carried it from ch. 118; ch. 127 has the Pulsar scheduled
   for a catapult, so the bullet now records the answer.

4. **The ch. 121 survival question is advanced.** `11-` §10 and the cast rows had Jessica, Seung and Jastrow
   unaccounted for after the gravity wave; ch. 127 reports Jessica in hospital and Jastrow's arm lost, so the bullet
   records both and leaves Seung open.

5. **Badger Squad had no Mount Tlāloqueh operation.** `12-` §3's row stopped at the coastal hunt of ch. 122; the
   assault, Ana's hill position and the two stolen Tyros are now appended.

6. **The cornibus row had no ch. 127.** `13-` now records the animal taking an Outrider's leg off and the Revenant
   Wolf bringing it down.

7. **The CO-4 row had ch. 127 in its chapter cell without the bend.** The beam bending right and scorching granite is
   now in `07-` §2.

8. **The AstraLabs row had ch. 127 in its chapter cell without the fight.** The fourth-generation thrusters closing on
   Milla's Tyro are now in `07-` §2.

9. **The plasma blade row had no ch. 127.** Cassie drawing both blades, cutting the rifle and then the Tyro's thigh is
   now in `07-` §2.

10. **The war club row had no ch. 127.** Iyer carrying it up the slope without thrusters is now in `07-` §2.

11. **`07-` had no Tyro training-armour row.** The chapter's explanation — armour concentrated on the pilot, not
    combat endurance — is added as its own row.

12. **`06-` §3 had no ch. 127 attack.** The psychic scream and the bent laser are added as a bullet under the entity,
    with Lyra's suspicion marked as a suspicion.

13. **`19-`'s Lyra row had no ch. 127.** The gravity-lensing analysis is appended.

14. **The date is a split, not a single day.** Chs 125 and 127 both head their scenes **10 October 2848**; ch. 126 heads
    its morning **11 October 2848**. Both readings stand, and the log gives ch. 127's date while recording the
    ch. 126 reading. The first draft of this audit had called the date uncontradicted; that was wrong.

15. **The cordon's count is a split.** Ch. 127 says "eight mechs and as many pilots" and then has Marlowe keep "all
    seven mechs" together; the named machines come to seven. `12-` §8 records both rather than choosing.

16. **The third Outrider is not named.** The cordon has "the three Outriders", and only Rain is named; `12-` §8
    records the gap rather than inventing a pilot.

17. **Lucy Dwyer is the second Tyro by elimination.** Cassie first cannot tell which Tyro is hers — "Which was Milla,
    and which Lucy?" — and identifies the one that shoots C'rise as Milla; the other is therefore Lucy's, but the
    narration never labels that machine. The cast row marks the identification as an inference.

18. **Section 102 carried two questions the next two chapters had answered.** Its item 32 (whether C'rise is sent down
    and Arc escorts her) was answered by ch. 126; its item 41 (who flies the second Tyro beside Milla) is answered by
    ch. 127's elimination. Both are removed, and the carried list is 42 items after the new questions.

19. **The Discord confirmations are recorded as external notes.** §54 now carries the author's "Oh yeah should be
    noted" for ch. 78, and §75 carries the range acknowledgement for ch. 99. Neither note changes the quoted canon.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10 (carried, advanced).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8 (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — `12-` §8 (carried from §96).

28. What became of Doctor Seung, and the full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 127 reports Jessica in hospital and Jastrow's arm lost; Seung is still unaccounted for — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 127's bent laser points Lyra at gravity lensing, but no sensor confirms it and no attacker is named — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether a Kestrel can hold atmosphere long enough to be useful — Vee's 260 km/h floor against Natalie's five minutes — `07-` §9 (new).

33. Who Vogel is trying to contact from the mountain, and whether there is a dissident cell or infiltrators on Vidako — `11-` §10 (new).

34. What the transmitter on Mount Tlāloqueh is for, and why it draws more power than reaching a ship in orbit needs, with a grav-truck generator hooked into it — `11-` §10 (new).

35. What Commandant Marlowe's plan for the alien mind is — `11-` §10 (new).

36. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — `11-` §10 (new).

37. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether the two cadets can be saved — `11-` §10 (new).

38. Whether Amity Vogel is directing the work of her own will, and who or what she expects the transmitter to reach — `11-` §10 (new).

39. Whether **C'rise** survives the crash downslope after the drop-pod shoot-down — ch. 127 has her alive and firing back as she falls, then crashing; nothing after the crash is shown — `11-` §10 (carried, advanced).

40. Whether the chorus of screams was the alien mind, and whether **Milla Cieszyński** and **Lucy Dwyer** were in control of themselves — `11-` §10 (new).

41. Whether **Milla** and **Lucy** were taken alive on Mount Tlāloqueh — `11-` §10 (new).

42. Whether the cordon on Mount Tlāloqueh had **eight 'Mechs** or **seven**, and who the third Outrider was — `12-` §8 (new).

## 104. Chapter 128 (A Symphony of Screams), checked

**What the chapter adds.** The same summit fight from six points of view: Marlowe kills the cornibus and is dropped
by the scream, Rain tears a Tyro apart with her claws, Abioye loses an Outrider leg and gets the machine airborne
again, Vijay's war club never lands, Ana fires on a Tyro cockpit, and C'rise survives the crash and stands her Pulsar
back up. It confirms Nara Seung's death, repeats the seven-'Mech count, and leaves the battle unfinished.

**Where each claim sits.**

1. **The six points of view** (`23-`). Marlowe, Rain, Abioye, Vijay, Ana and C'rise, in that order.

2. **Marlowe and the cornibus** (`13-`; `07-`; `22-`). The forty-ton Outrider lifted by the leg, the claws and
   intestines, the plasma blade through the skull, and the scream that drops the Revenant Wolf.

3. **Rain's fight** (`07-`; `22-`). Her CO-5, Karisa's flank, both ultrasonic claws through a Tyro, and the
   childhood the chapter gives as her reason for not burning fuel after C'rise.

4. **Abioye's fall** (`19-`; `22-`). The leg torn off, the fifty-metre tumble, the one-legged thruster hop, Ọya, and
   the scream.

5. **Vijay and Charlotte** (`07-`; `22-`; `12-`). The two slow Janissaries, the four light lasers curving away, the
   five-ton club raised, and the scream.

6. **Ana's shot** (`22-`; `12-`). The nameless peak a thousand metres below the summit, the seven machines down, the
   two Tyros up, the reticle on a cockpit and the trigger squeezed.

7. **C'rise stands** (`22-`; `11-`). The crash, the million-mind scream, Shaii'eth, and the Pulsar standing.

8. **Seung's death** (`11-`; `22-`). The line that the menace "had already killed Nara Seung".

9. **The seven-'Mech count** (`12-` §8). "all seven mechs" and "every one of the seven mechs" against ch. 127's
   camp description of eight.

10. **The named AIs** (`19-`). Amarok with Marlowe, Whisper with Rain, and Ọya with Abioye.

**What the sweep checked and corrected.**

1. **C'rise's survival was open in §103 and is answered.** Ch. 128 has her stand her Pulsar up; the open item is
   removed and the setting bullet records the answer.

2. **Nara Seung's death is confirmed.** Ch. 128 says the menace "had already killed Nara Seung". The ch. 121 survival
   bullet now gives her as dead, and the cast row gains the chapter.

3. **The seven-vs-eight split is advanced, not resolved.** Ch. 128 uses seven for the machines on the move while
   ch. 127's camp still says eight; `12-` §8 records both, and the third Outrider remains unnamed.

4. **Abioye's row had no ch. 128.** The leg loss, the fifty-metre fall, the one-legged thruster hop and Ọya are now
   in `22-`, and Ọya is added to the named-AI table in `19-`.

5. **Rain's row had no ch. 128.** The combined Pika/Rain/Vee row now carries the CO-5, the claws, the scream and the
   childhood detail; Whisper's AI row gains the chapter.

6. **Charlotte Sixkiller's row had no ch. 128.** She is now in the second Janissary with Vijay, swinging her plasma
   accelerator onto the Tyros.

7. **Marlowe's row had no ch. 128.** The cornibus kill and the scream are appended, and the chapter's "Ameila
   Marlowe" typo is recorded rather than adopted.

8. **The war-club and plasma-blade rows had 128 in their chapter cells without the chapter's use.** Vijay's raised
   club and Marlowe's blade through the cornibus skull are now in `07-` §2.

9. **The cornibus row had no ch. 128.** The summit animal's death is appended to `13-`.

10. **The entity bullet had no ch. 128.** The six-mind attack, the "cold, dark, hateful mind" and C'rise's pushback
    are appended to `06-` §3.

11. **The Discord author notes are now in the materials.** `canon-intake.md` records the concrete notes with dates
    and provenance, and the substantive notes are wired inline across `05-`, `06-`, `07-`, `11-`, `12-`, `13-`,
    `19-`, `22-` and `species/torean.md`. They are marked as Discord commentary, not chapter text.

12. **The audit's carried list is 44 items.** Section 103's list is carried except C'rise's survival, which is
    removed as answered, and three questions are added: whether Ana's shot lands, what happened to the five dropped
    pilots, and whether C'rise's pushback breaks the attack.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10 (carried, advanced).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8 (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — `12-` §8 (carried from §96).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 128 confirms Doctor Seung was killed, Jessica is in hospital and Jastrow has lost an arm — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 128 has Vijay's lasers bend away from Vogel's machine, confirming the effect but not the attacker — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether a Kestrel can hold atmosphere long enough to be useful — Vee's 260 km/h floor against Natalie's five minutes — `07-` §9 (carried).

33. Who Vogel is trying to contact from the mountain, and whether there is a dissident cell or infiltrators on Vidako — `11-` §10 (carried).

34. What the transmitter on Mount Tlāloqueh is for, and why it draws more power than reaching a ship in orbit needs, with a grav-truck generator hooked into it — `11-` §10 (carried).

35. What Commandant Marlowe's plan for the alien mind is — `11-` §10 (carried).

36. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; no controller is shown — `11-` §10 (carried).

37. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether the two cadets can be saved — `11-` §10 (carried).

38. Whether Amity Vogel is directing the work of her own will, and who or what she expects the transmitter to reach — `11-` §10 (carried).

39. Whether C'rise's pushback breaks the psychic attack — ch. 128 ends with her Pulsar standing, and the other machines still down — `11-` §10 (new).

40. Whether the chorus of screams was the alien mind, and whether Milla Cieszyński and Lucy Dwyer were in control of themselves — ch. 128 calls it a "cold, dark, hateful mind" but does not identify it — `11-` §10 (carried, advanced).

41. Whether Milla and Lucy were taken alive on Mount Tlāloqueh — ch. 128 ends with the two Tyros upright and Ana firing — `11-` §10 (carried, advanced).

42. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 128 repeats seven for the machines on the move; ch. 127's camp description still says eight — `12-` §8 (carried, advanced).

43. Did Ana Va'ai's railgun shot hit the Tyro, and does it kill the pilot? Her reticle is over the centre torso and the chapter ends on the trigger — `11-` §10 (new).

44. What happened to Marlowe, Rain, Abioye Taiwo, Vijay Iyer and Charlotte Sixkiller after the scream dropped their machines — `11-` §10 (new).

## 105. Chapter 129 (Strafing Run), checked

**What the chapter adds.** Arc, Vee and Goddard take three Kestrels down from low orbit, strafe the summit at
14.9 kilometres, destroy both stolen Tyros and the transmitter, kill Amity Vogel, and splash down in the lake.
The transmitter gets its encoded gravity-pulse out before it is destroyed; C'rise is still fighting the mind when
the wing leaves. The chapter also gives the Kestrel's atmospheric limits and heavy-laser numbers, and confirms
Ana's railgun hit.

**Where each claim sits.**

1. **The three-Kestrel descent** (`12-`; `22-`). Goddard, Arc and Vee leave the von Kármán line; Pika stays on
   Leviathan patrol with a dozen ICBMs ready and does not fire.

2. **Atmospheric limits** (`07-` §2). Seven or eight minutes at full burn, 1,600 C outside against 21 C in the
   cockpit, a 300 km/h floor and a 288 km/h splashdown.

3. **Heavy lasers** (`07-` §2). 8.5 tons each, double a rifle's power, and a firing pass at 14.9 km.

4. **Ana's railgun** (`22-`; `11-`). The shot spins the rising Tyro and tears an arm off; Iceni reads the Culverin
   as outside the mind's range.

5. **Both Tyros destroyed** (`22-`; `11-`). Arc and Vee take one, Goddard the other; one ejection seat and parachute
   are seen, and neither pilot is confirmed alive.

6. **The gravity-pulse** (`06-`; `11-`). "Communications signal sent"; Iceni calls it an encoded gravity-pulse and has no record of anything like it she can access. The tower is destroyed before anyone replies.

7. **Vogel's death** (`11-`; `22-`; `06-`). Nothing is left where she stood; Arc recognizes her as the first person
   he has ever killed.

8. **C'rise still fighting** (`22-`; `11-`). She tells Arc not to get close, asks for the Tyros and machinery, and
   refuses extraction: "When I win, she'll be safe. If I lose, there's nothing you can do anyway."

9. **Splashdown** (`12-`; `22-`). The Kestrels touch the lake at 288 km/h; Arc settles half-submerged near the east
   end and climbs out.

10. **The two-squad count** (`12-` §8). Goddard's "two full squads of mechs down there now" against the seven named
    machines.

**What the sweep checked and corrected.**

1. **The Kestrel atmosphere row said ch. 123 gave "the only limits the capture gives".** That is no longer true.
   Ch. 129 gives seven or eight minutes at full burn, a 300 km/h floor and a 288 km/h splashdown, against ch. 123's
   five minutes and 260 km/h. `07-` §2 now records both and calls the difference a split.

2. **The Kestrel's heavy lasers had no mass or power figure.** `07-` §2 now carries ch. 129's 8.5 tons each and
   double a rifle's power draw, beside the existing ch. 120 description.

3. **Ana's shot was left on the trigger.** Ch. 129 shows the railgun spin the Tyro and tear an arm off. `22-` and
   `11-` now record the hit and leave only the pilot's survival open.

4. **The transmitter was an open question with no activation.** Ch. 129 has it send an encoded gravity-pulse, then
   be destroyed. `06-`, `11-` and the log now record the signal, and the recipient is a narrower open question.

5. **Vogel's fate was open.** Ch. 129 kills her in the strafing pass. `11-`, `22-` and `06-` now record it, with
   Arc's first kill noted as his own reaction.

6. **Goshawk Wing stopped at ch. 126.** `12-` §3 now carries the ch. 129 strike: three Kestrels, Pika's ICBM
   patrol, the 14.9 km firing pass, the two Tyros and the transmitter, and the lake landing.

7. **Arc, Vee, Pika, Goddard, Ana, Milla, Lucy, C'rise and Cassie had no ch. 129.** Their cast rows now carry it,
   and Pika's ICBM patrol is stated as the chapter gives it.

8. **The count split gained a third reading.** Ch. 129's "two full squads of mechs" reads as eight by the
   four-machine standard; `12-` §8 keeps it beside ch. 127's eight and chs 127–128's seven.

9. **The ch. 128 bullets in `11-` §10 contained literal `\n\n` escapes instead of paragraph breaks.** The escapes
   are replaced with real breaks; the wording is unchanged.

10. **The Kestrel's atmospheric entry was not in the AI file.** `19-` now records Iceni plotting the 142.86-second
    descent, taking the thrusters, identifying the railgun fire and reporting the gravity-pulse.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10 (carried, advanced).

3. What became of Daniel Brantly — `11-` §10 (carried).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8 (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — `12-` §8 (carried from §96).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 128 confirms Doctor Seung was killed, Jessica is in hospital and Jastrow has lost an arm — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 129 has Iceni relay Lyra's gravity-shielding hypothesis, but still names no attacker — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Who Vogel is trying to contact from the mountain, and whether there is a dissident cell or infiltrators on Vidako — ch. 129 has the transmitter send an encoded gravity-pulse before it is destroyed, with no recipient shown — `11-` §10 (carried, advanced).

33. What the transmitter on Mount Tlāloqueh is for, why it draws more power than reaching a ship in orbit needs, and what the encoded gravity-pulse said — ch. 129 has the signal sent before the tower is destroyed — `11-` §10 (carried, advanced).

34. What Commandant Marlowe's plan for the alien mind is — `11-` §10 (carried).

35. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; no controller is shown — `11-` §10 (carried).

36. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether the two cadets can be saved — `11-` §10 (carried).

37. Whether Amity Vogel was directing the work of her own will, and who or what she expected the transmitter to reach — ch. 129 kills her in the strafing run before any answer — `11-` §10 (carried).

38. Whether C'rise's pushback breaks the psychic attack — ch. 129 has Arc's wing leave before the fight is decided; C'rise says "When I win, she'll be safe. If I lose, there's nothing you can do anyway." — `11-` §10 (carried, advanced).

39. Whether the chorus of screams was the alien mind, and whether Milla Cieszyński and Lucy Dwyer were in control of themselves — ch. 128 calls it a "cold, dark, hateful mind" but does not identify it — `11-` §10 (carried, advanced).

40. Whether Milla and Lucy were taken alive on Mount Tlāloqueh — ch. 129 destroys both Tyros and sees one ejection seat, but confirms neither pilot — `11-` §10 (carried, advanced).

41. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard, while the named machines still come to seven — `12-` §8 (carried, advanced).

42. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

43. What happened to Marlowe, Rain, Abioye Taiwo, Vijay Iyer and Charlotte Sixkiller after the scream dropped their machines — `11-` §10 (carried).

44. Who received the transmitter's encoded gravity-pulse, and what did it trigger? — ch. 129 has the signal sent before the tower is destroyed; no recipient or reply is shown — `11-` §10 (new).

## 106. Chapter 130 (Resonance), checked

**What the chapter adds.** C'rise's side of Mount Tlāloqueh: the Kestrels' pass destroys the two Tyros, she climbs to
face the alien mind, receives its history, survives its memory-cages, puts the summit to sleep with the Pulsar's
crystals and kills the mind with the psi-rifle. The chapter gives the entity's dead home world, the first human
landing and Vogel's husband, the bacteria's purpose, the beacon's function, and Cassie's waking. It also gives the
K2-155d ruins a second account of their end.

**Where each claim sits.**

1. **The summit and the Tyros** (`06-`; `22-`). C'rise watches six blue bars dismantle the two damaged Tyros, then
   climbs through the broken mechs and the dead cornibus to the mechanism.

2. **The entity's history** (`06-` §3; `11-` §10). A high-gravity species, a black idol with a frilled head, an
   enemy fleet's mass drivers and nuclear warheads, and the entity left alone.

3. **The first human landing** (`11-`; `22-`). A young Amity Vogel and her husband; the entity's first clumsy
   psychic contact kills him.

4. **The bacteria** (`06-` §3). Designed to prepare a human mind and bridge the gap so the next contact can be
   controlled.

5. **Vogel's return and the beacon** (`06-`; `11-`). A decade later the entity whispers to Vogel in her lost
   husband's face and voice and instructs her to build a beacon to call its kind.

6. **The signal** (`06-`; `11-`). The beacon sends its pulse before the Kestrels destroy it; no reply is shown.

7. **The psionic duel** (`06-`; `22-`). Fear through the crystals, the memory-cages, the sacred syllable and the
   wave that puts the summit to sleep.

8. **The kill** (`07-`; `06-`). The purple psi-rifle beam carries psionic force as much as light, the mind vanishes,
   and the grav-field drops the fifty-ton Pulsar.

9. **The aftermath** (`22-`). Goddard takes command, orders recovery and asks for Sakers; Cassie wakes in Lady Ren
   and asks whether they won.

10. **The K2-155d split** (`11-` §2). The entity's enemy-fleet memory against ch. 93's reading that the inhabitants
    nuked themselves into extinction.

**What the sweep checked and corrected.**

1. **`11-` §2's K2-155d row called the civilization's end a self-nuclear extinction.** Ch. 130's memory shows a fleet
   of many warships breaking the continents and boiling the seas with mass drivers and nuclear warheads. The row now
   carries both accounts as a split and notes that ch. 130 does not name the world.

2. **`06-` §3 called the entity "the one enemy that cannot be fought with guns" and gave it a win condition that is
   not "destroy the target".** Ch. 130 kills it with C'rise's psi-rifle. The section now says ordinary guns cannot
   touch it and that the psychic win condition is the exception.

3. **`07-` §2's psionic-rifle row said the beam stuns sentients rather than burning armour.** Ch. 130 has the same
   weapon kill a disembodied mind; the row now distinguishes the stun from the lethal psionic force.

4. **`22-`'s Vogel row said she built a transmitter "for the pirates".** Ch. 130 shows the beacon is the entity's,
   calling its own kind. The phrase is corrected to the alien entity.

5. **`06-` §3 had ch. 130 fragments but no history or death.** The section now has the origin, the first landing, the
   bacteria, the beacon and the psi-rifle kill in one place.

6. **`11-` §2's Mount Tlāloqueh row stopped at the ch. 129 strafing run.** It now carries C'rise's climb, the
   history, the wave and the kill, and the summit's aftermath.

7. **The cast rows stopped at ch. 129.** C'rise, Cassie, Goddard, Arc, Vee and Vogel now carry ch. 130.

8. **Vogel's motive and Daniel Brantly were still open on her account alone.** `11-` §10 now carries the entity's
   memory of the first landing and the husband's death, with C'rise's reading marked and Vogel's knowledge still open.

9. **The open list still asked who Vogel was contacting and what the transmitter was for.** Ch. 130 answers both: the
   contact is the entity's species, and the transmitter is its beacon. Those items are replaced by the signal's
   receipt and the fleet it may have called.

10. **The carried list still had 44 items.** Five answered or superseded questions are removed and five new ones are
    added: the enemy species, the black ship, the beacon's receipt, the entity's species and the K2-155d split.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10 (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10 (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie leaves — `11-` §10 (carried).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8 (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — `12-` §8 (carried from §96).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 128 confirms Doctor Seung was killed, Jessica is in hospital and Jastrow has lost an arm — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 130 shows the entity's grav-field lifting a Pulsar, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. What Commandant Marlowe's plan for the alien mind is — ch. 130 has Goddard in command by default and no plan stated — `11-` §10 (carried).

33. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130 finds it dead, no controller shown — `11-` §10 (carried).

34. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether the two cadets can be saved — ch. 130's psionic wave soothes the summit but does not name them or their recovery — `11-` §10 (carried, advanced).

35. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her husband's face and voice and instruct her, but does not settle her agency — `11-` §10 (carried, advanced).

36. Whether Milla and Lucy were taken alive on Mount Tlāloqueh — ch. 129 destroys both Tyros; ch. 130 leaves both machines broken and neither pilot named awake — `11-` §10 (carried, advanced).

37. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard, while the named machines still come to seven — `12-` §8 (carried, advanced).

38. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

39. What happened to Marlowe, Rain, Abioye Taiwo, Vijay Iyer and Charlotte Sixkiller after the scream dropped their machines — ch. 130 has Cassie wake and Goddard take command, but names no other survivor — `11-` §10 (carried, advanced).

40. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not recognize — and why? — `06-` §3; `11-` §10 (new).

41. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

42. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming to Vidako? — `06-` §3 (new).

43. What is the entity's species, and did any of its kind survive the bombardment? — `06-` §3 (new).

44. Are the dead of K2-155d the entity's species, and which account of their end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet? — `11-` §2 and §10 (new).

## 107. Chapter 131 (Our Lady of Mercy), checked

**What the chapter adds.** The night after the summit: the three Kestrel pilots wait at the lake while Vee's sunken
machine settles, Arc swims her to shore, and a Saker takes them to Our Lady of Mercy because the infirmary is
wrecked. The next morning the cadets are gathered in the seventh-floor west wing; Cuevas and Belval report from a
drone over the summit; Marlowe confirms both missing cadets are in custody, Vogel is dead and the entity is
destroyed, ends the first semester early, and orders Arc, Cassie and C'rise to Auctoritas Station for an Imperial
Intelligence debrief. Jessica Morrow wakes and asks for Cassie.

**Where each claim sits.**

1. **The lake wait and Vee's rescue** (`11-`; `12-`; `22-`). Thirteen metres of water, thirty-metre Kestrels,
   supplies and two BA-50s; Vee panics, Arc swims her ashore, Goddard laughs and shares pound cake.

2. **Our Lady of Mercy and room 742** (`11-`; `19-`; `22-`). The infirmary is wrecked, so the pilots are flown
   downtown; Cassie is in room 742 for neurology tests, Iceni reaches the planetary net and Lyra, and Cassie tells
   Arc "It hurt. A lot."

3. **The waiting room and the press** (`11-`; `22-`). Cuevas and Belval narrate drone footage of the summit;
   Cassie defends a free press and C'rise compares it with LeShaii mind-touching.

4. **Both missing cadets** (`06-`; `11-`; `22-`). Marlowe confirms both are "safely in custody, and being seen to";
   the cast rows for Milla Cieszyński and Lucy Dwyer now say they are alive.

5. **The minds** (`11-`; `22-`). C'rise asks whether they have been freed; Marlowe repeats only "They're being seen
   to." The question narrows from survival to control.

6. **Vogel and the entity** (`06-`; `11-`; `22-`). Vogel "did not survive the engagement"; the entity "brought back
   from K2-155d" was destroyed "so far as any of the Honor's grav-sensors can tell."

7. **The semester** (`11-`; `12-`). Townshend ends the first semester early; current marks stand if the remote work
   is completed; the break is more than two months; cadets return in January "as normal" if nothing changes.

8. **The Auctoritas orders** (`11-`; `22-`). Arc, Cassie and C'rise are ordered to report to Auctoritas Station with
   Marlowe, Beckford and Emonstone for an Imperial Intelligence debrief; a ship is coming from Terra.

9. **Cassie's mech** (`22-`). She wants Lady Ren repaired and given digitigrade legs like Marlowe's Revenant Wolf and
   C'rise's Pulsar.

10. **Jessica Morrow** (`22-`). The guard relays that Special Agent Morrow is awake and asking for Cassie.

**What the sweep checked and corrected.**

1. **`11-` §2's K2-155d row said the chapter did not name the world.** Ch. 131 has Marlowe name K2-155d outright.
   The row now records the identification as on the page, not an inference, and the open item is corrected the same
   way.

2. **`06-` §3 cited an orbital bombardment to ch. 132.** The line is Arc's in ch. 130, before the entity's death;
   the citation is corrected to ch. 130 and the section now carries ch. 131's destruction report.

3. **The open list still asked whether Milla and Lucy were taken alive.** Ch. 131 answers it: both are in custody.
   The item is removed, and `22-`'s two cast rows now say they are alive.

4. **The open list still asked what Marlowe's plan for the alien mind was.** Ch. 131 has the operation concluded and
   the entity destroyed with no plan stated. The item is removed as moot, and `11-` §10 marks it so.

5. **The surviving-cadet item still named Marlowe and Vijay.** Ch. 131 has Marlowe on crutches and Vijay offering
   her a seat; the item is narrowed to Rain, Abioye and Charlotte.

6. **Jessica Morrow's injury item stopped at "in hospital".** Ch. 131 has her awake and asking for Cassie. `22-` and
   `11-` §10 now record the advance without claiming she is fully recovered.

7. **The Terra item was still open at "who sends".** Ch. 131 has a ship from Terra ordered to collect the witnesses
   for Auctoritas; the item is advanced, with the ship and officers still unnamed.

8. **The K2-155d end-account item treated identity and end as one question.** Ch. 131 closes the identity; the
   self-nuclear versus enemy-fleet split remains. The item is narrowed to the end account.

9. **The carried list still had 44 items.** Two are closed (Milla/Lucy alive; Marlowe's plan moot) and two are added
   (the Auctoritas debrief and "Wik"; the early semester and remote work). The list remains at 44.

10. **The chapter's cast and settings were not in the docs.** `22-` now carries Marlowe, Arc, Cassie, C'rise,
    Goddard, Vee, Milla, Lucy, Jessica and Vijay; `11-` carries Our Lady of Mercy, the academy infirmary, Mount
    Tlāloqueh and K2-155d; `12-` carries the early end of term; `19-` carries Iceni and Lyra at the hospital.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on
   a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10
   (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first
   contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10
   (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie's family meets her at Auctoritas — ch. 131 has a ship from Terra ordered to
    collect Arc, Cassie, C'rise, Marlowe, Beckford and Emonstone for debrief at Auctoritas Station; Cassie leaves
    Vidako, but the ship, its officers and any family meeting are unnamed — `11-` §10 (carried, advanced).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — `12-` §8 (carried from §96).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 131 has Jessica awake and asking for
    Cassie; Jastrow has lost an arm — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 131 confirms the entity was brought
    back from K2-155d and destroyed, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130
    finds it dead, no controller shown — `11-` §10 (carried).

33. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether their minds can be freed — ch.
    131 confirms both are alive and in custody; Marlowe says only "They're being seen to" — `11-` §10 (carried,
    advanced).

34. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her
    husband's face and voice and instruct her; ch. 131 confirms she did not survive, but does not settle her agency —
    `11-` §10 (carried, advanced).

35. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has
    Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard,
    while the named machines still come to seven — `12-` §8 (carried, advanced).

36. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the
    Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

37. What happened to Rain, Abioye Taiwo and Charlotte Sixkiller after the scream dropped their machines — ch. 131
    confirms Marlowe and Vijay alive, but does not name those three — `11-` §10 (carried, advanced).

38. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not
    recognize — and why? — `06-` §3; `11-` §10 (new).

39. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

40. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming
    to Vidako? — `06-` §3 (new).

41. What is the entity's species, and did any of its kind survive the bombardment? — ch. 131 reports this entity
    destroyed; any others remain open — `06-` §3 (new).

42. Which account of K2-155d's end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet — now that ch. 131
    names K2-155d? — `11-` §2 and §10 (new).

43. What does Imperial Intelligence want from the first-contact witnesses at Auctoritas Station, and who is "Wik"? —
    ch. 131 ends with the orders and the name, no debrief — `11-` §10 (new).

44. What does the early end of the first semester and the remote work mean for the cadets' qualifications and the
    January return? — ch. 131 sets the terms, but not how the remote work will run or what happens if the academy is
    not ready — `11-` §10; `12-` §8 (new).

## 108. Chapter 132 (Vigil), checked

**What the chapter adds.** The day after the battle: Cassie and Arc visit Jessica at Our Lady of Mercy, where her
concussion and fractured skull are spelled out and she insists on traveling to Terra; Kana takes them across the
damaged academy, confirms Lady Ren and Arc's Kestrel are intact and the Janissary is buried, and lists the threats
she expects on the road; the friends eat together; and the academy holds its memorial, where Marlowe names Delroy
Watson, Nara Seung and Technician Aviz and C'rise feels the crowd's grief.

**Where each claim sits.**

1. **Jessica's room** (`11-`; `22-`). Headache, blurry vision, vertigo, nausea, crying; a fractured skull at the
   back; "classic concussion symptoms."

2. **The transfer** (`11-`; `22-`). Jessica will go to Terra, threatens an armed extraction, and Cassie plans a
   patient transfer to Auctoritas.

3. **The hospital run** (`11-`; `22-`). The borrowed bedsheet, the drones at the entrance, fresh uniforms, and half
   the hangar bays under caution tape.

4. **Arc's machines** (`22-`). Lady Ren and the Kestrel are in intact hangars; the Janissary is buried under twenty
   tons of debris and may be functional by January; the Kestrel is being cleaned of lake-weed and mud.

5. **Kana's warning** (`11-`; `22-`). The Na'xir front, pirate attacks, the alien beacon, and the Singularity on the
   border.

6. **Dinner** (`22-`). Pika's FOMO, Rain stealing his crab, Vee on separate fights, and the semester being shot.

7. **Delroy Watson** (`11-`; `22-`). Killed in the hangar collapse, found about ten hours later, and named at the
   memorial.

8. **The casualties** (`11-`; `22-`). At least a dozen flown to hospital; Diane puts the injured at nineteen at last
   count.

9. **The eulogy** (`22-`). Marlowe on crutches between Townshend and Catalina; Watson, Seung and Aviz named; a moment
   of silence.

10. **C'rise at the memorial** (`22-`). The grief as "a great pool of deep, dark water"; she leans on Cassie.

**What the sweep checked and corrected.**

1. **The survivor item still named Rain and Abioye.** Ch. 132 has both at the memorial, alive. The item is narrowed
   to Charlotte Sixkiller, the only one of the five named in ch. 128 still unnamed.

2. **Jessica's injury item stopped at "awake".** Ch. 132 gives the symptoms and the transfer plan, but no prognosis.
   `22-` and `11-` §10 now record the advance without claiming recovery.

3. **The Terra item still had no movement after ch. 131.** Ch. 132 has Jessica say the ship is a couple of days away
   and Kana plan to carry Lady Ren, the Revenant Wolf, the Pulsar and Arc's Kestrel. The ship itself is still
   unnamed; the item remains open but advanced.

4. **Delroy Watson's row ended at ch. 14.** Ch. 132 kills him in the hangar collapse and names him at the memorial.
   The row now carries his death.

5. **Seung's and Aviz's rows did not carry the memorial.** Ch. 132 has Marlowe name both alongside Watson. The rows
   now record it.

6. **Marlowe's row stopped at ch. 131.** Ch. 132 adds the eulogy, Catalina and Townshend at her side, and the
   chapter's second "Marlow" spelling. The spelling note is corrected.

7. **Our Lady of Mercy and the academy stopped at ch. 131.** The hospital row now has Jessica's room and the transfer
   plan; the academy row has the early semester, the damaged hangars, the memorial and the casualty count.

8. **The cast rows stopped at ch. 131.** Jessica, Cassie, Arc, Kana, Diane, Natalie, Jastrow, C'rise, Catalina, Ruth,
   Rain, Pika, Abioye and Delroy now carry ch. 132.

9. **The open list was still at 44.** No item closes outright in ch. 132; the survivor item narrows to Charlotte, and
   Jessica and the Terra transfer advance. The list remains at 44.

10. **The chapter log and audit had no ch. 132 sections.** Both are added with the memorial, the hangar damage and
    Jessica's condition.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on
   a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10
   (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first
   contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10
   (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who Terra sends, and whether Cassie's family meets her at Auctoritas — ch. 132 has Jessica say the ship is a
    couple of days away and Kana plan to carry Arc's Kestrel, Lady Ren, the Revenant Wolf and the Pulsar; the ship,
    its officers and any family meeting are still unnamed — `11-` §10 (carried, advanced).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — `12-` §8 (carried from §96).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 132 gives Jessica's headache, blurry
    vision, vertigo and nausea, and her plan to travel to Terra; Jastrow's left sleeve is pinned at the memorial, but
    neither has a prognosis — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 131 confirms the entity was brought
    back from K2-155d and destroyed, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130
    finds it dead, no controller shown — `11-` §10 (carried).

33. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether their minds can be freed — ch.
    131 confirms both are alive and in custody; Marlowe says only "They're being seen to" — `11-` §10 (carried,
    advanced).

34. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her
    husband's face and voice and instruct her; ch. 131 confirms she did not survive, but does not settle her agency —
    `11-` §10 (carried, advanced).

35. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has
    Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard,
    while the named machines still come to seven — `12-` §8 (carried, advanced).

36. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the
    Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

37. What happened to Charlotte Sixkiller after the scream dropped her machine — ch. 132 has Rain Makani and Abioye
    Taiwo at the memorial, leaving Charlotte the only one of the five named in ch. 128 still unnamed — `11-` §10
    (carried, advanced).

38. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not
    recognize — and why? — `06-` §3; `11-` §10 (new).

39. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

40. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming
    to Vidako? — `06-` §3 (new).

41. What is the entity's species, and did any of its kind survive the bombardment? — ch. 131 reports this entity
    destroyed; any others remain open — `06-` §3 (new).

42. Which account of K2-155d's end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet — now that ch. 131
    names K2-155d? — `11-` §2 and §10 (new).

43. What does Imperial Intelligence want from the first-contact witnesses at Auctoritas Station, and who is "Wik"? —
    ch. 131 ends with the orders and the name, no debrief — `11-` §10 (new).

44. What does the early end of the first semester and the remote work mean for the cadets' qualifications and the
    January return? — ch. 131 sets the terms, but not how the remote work will run or what happens if the academy is
    not ready — `11-` §10; `12-` §8 (new).

## 109. Chapter 133 (The Spur Wing), checked

**What the chapter adds.** The last morning on Vidako: more than half the academy has already left, Marlowe pins the
bronze pulsar on Red Crest, Cassie, Arc and C'rise for the Snarl, and the survivors fly to Pinnacle Station for the
courier *Spur Wing*. Jessica travels in a wheelchair with Lynn Clarke; Yarborough is waiting at the gate and takes
Cassie and Arc to the captain's quarters for the run to Terra and a briefing with the director of intelligence.

**Where each claim sits.**

1. **The medal** (`11-`; `22-`). The bronze pulsar, awarded in the Imperium's name, with Libby reading the citation for
   the 21 August Snarl rescue; Red Crest, Cassie, Arc and C'rise receive it.

2. **The departures** (`11-`; `22-`). More than half the students gone by 14 October; Sloane to Proxima Virginis, Ana
   Va'ai to Proxima Centauri; the outworlders, including the Zuran cadets, wait.

3. **The Spur Wing** (`11-`; `22-`). An Imperial Intelligence courier, small next to the *Proximan Princess*, with the
   captain's quarters given to Cassie and Arc and four mechs along.

4. **Yarborough's return** (`11-`; `22-`). Waiting at gate B-24; came from Auctoritas after the 27 September report;
   promises about forty-eight hours' recovery and a briefing with the director of intelligence.

5. **Jessica and Lynn** (`11-`; `22-`). Jessica in a wheelchair, scalp covered in blonde fuzz over the silver tracery;
   Lynn Clarke beside her with a sprained ankle; still no prognosis.

6. **The retrovirus** (`22-`). Isla Emonstone returns Arc's case from the infirmary's cold storage.

7. **The four mechs** (`22-`). Natalie, Bill Tremblay and Diane Jensen are along to get Lady Ren, the Kestrel, the
   Revenant Wolf and the Pulsar fit to fight.

8. **The press and the court** (`11-`; `22-`). Cameras at the spaceport; Cassie warns Arc that her parents are on their
   side but the imperial court will be "out for blood".

9. **The ace definition** (`07-`; `21-`). The author's Discord answer, reported on 4 December 2026, defines an ace as
   **five confirmed enemy 'Mech kills**; the capture itself only uses the title.

10. **The log and audit** (`23-`; this section). Both added.

**What the sweep checked and corrected.**

1. **The Terra item still had the ship and officers unnamed.** Ch. 133 names the *Spur Wing* and puts Yarborough
   aboard; Cassie leaves. The item is narrowed to the captain and a family meeting at Auctoritas, both still unstated.

2. **`11-`'s academy row stopped at ch. 132.** It now has the 14 October departures and the January ceremony.

3. **`11-`'s Our Lady row stopped at ch. 132.** It now has Jessica leaving in a wheelchair with Lynn Clarke.

4. **`11-`'s "Wik" item said the rank, office and agenda were all unstated.** Ch. 133 gives the office — a briefing with
   the director of intelligence — but not the director's name, the questions, or who Wik is. The item is advanced.

5. **`11-`'s semester item had only "back in January".** Ch. 133 confirms the return and a second medal ceremony; the
   remote work and the qualification mechanics remain open.

6. **`22-`'s Yarborough row ended at ch. 85.** It now carries the *Spur Wing*, the 27 September report, the captain's
   quarters and the director's briefing.

7. **`22-`'s Jessica row stopped at ch. 132.** It now has the wheelchair, the shaved scalp and Lynn at the spaceport.

8. **`22-`'s Isla row stopped at ch. 125.** It now carries the retrovirus's return and her place on the flight.

9. **The ace entry had the mark but not the definition.** `07-` said the black spade marked an ace but never said what
   an ace is; it now records **five confirmed enemy 'Mech kills**, and §69 points at it.

10. **`22-`'s medal and departure rows stopped at ch. 132.** Marlowe, Arc, Cassie, C'rise, Red Crest, Natalie and Kana
    now carry the ceremony and the *Spur Wing*.

11. **The open list still had 44 items.** No whole item is removed: the Terra item is narrowed, Lynn, Jessica, the
    debrief and the January return advance. The list remains at 44.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on
   a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10
   (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first
   contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10
   (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Who captains the *Spur Wing*, and whether Cassie's family meets her at Auctoritas — ch. 133 answers who Terra sends (Yarborough) and that Cassie leaves; the captain is only "the captain", and no family meeting is shown — `11-` §10 (carried, narrowed).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — ch. 133 has her travel to Terra with Jessica, not join the detail — `12-` §8 (carried, advanced).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 132 gives Jessica's headache, blurry vision, vertigo and nausea; ch. 133 has her in a wheelchair at the spaceport, scalp shaved to fuzz, with no prognosis; Jastrow's left sleeve is pinned at the memorial — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 131 confirms the entity was brought
    back from K2-155d and destroyed, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130
    finds it dead, no controller shown — `11-` §10 (carried).

33. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether their minds can be freed — ch.
    131 confirms both are alive and in custody; Marlowe says only "They're being seen to" — `11-` §10 (carried,
    advanced).

34. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her
    husband's face and voice and instruct her; ch. 131 confirms she did not survive, but does not settle her agency —
    `11-` §10 (carried, advanced).

35. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has
    Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard,
    while the named machines still come to seven — `12-` §8 (carried, advanced).

36. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the
    Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

37. What happened to Charlotte Sixkiller after the scream dropped her machine — ch. 132 has Rain Makani and Abioye
    Taiwo at the memorial, leaving Charlotte the only one of the five named in ch. 128 still unnamed — `11-` §10
    (carried, advanced).

38. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not
    recognize — and why? — `06-` §3; `11-` §10 (new).

39. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

40. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming
    to Vidako? — `06-` §3 (new).

41. What is the entity's species, and did any of its kind survive the bombardment? — ch. 131 reports this entity
    destroyed; any others remain open — `06-` §3 (new).

42. Which account of K2-155d's end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet — now that ch. 131
    names K2-155d? — `11-` §2 and §10 (new).

43. What does Imperial Intelligence want from the first-contact witnesses at Auctoritas Station, and who is "Wik"? — ch. 133 has Yarborough say she is taking them for a briefing with the director of intelligence, but not the questions, the director's name or Wik — `11-` §10 (carried, advanced).

44. What does the early end of the first semester and the remote work mean for the cadets' qualifications? — ch. 131 sets the terms; ch. 133 confirms the January return and a second ceremony, but not how the remote work or qualifications will run — `11-` §10; `12-` §8 (carried, advanced).

## 110. Chapter 134 (In System), checked

**What the chapter adds.** The *Spur Wing* exits the Mars L2 gate on 15 October and spends three and a half days
burning to Terra; the four mechs are packed into a cargo bay with no catapult, and the techs work on them all the way
in. Cassie and Arc watch Kirste Fjellner beat Darius Ascania on Karelia, see Terra and Auctoritas from orbit, and are
called to dress whites for the cameras.

**Where each claim sits.**

1. **The Mars gate** (`11-`). The gate at Mars L2, the first emperor's tow from Terra, the two weapons platforms and
   the standing carrier group; the *Spur Wing* burns three and a half days at one g.

2. **Captain Lewry** (`22-`). Named on the intercom as the *Spur Wing*'s captain, and in the chapter's cast list as the
   man whose cabin Cassie and Arc were given.

3. **The cargo bay** (`22-`). Four mechs in a hold barely thirty-five metres across; no launch catapult; Natalie, Bill
   and Diane take over the work.

4. **The repairs** (`22-`). Kestrel ablative tiles replaced; half a dozen Pulsar crystals cracked; C'rise will ask her
   father to replace them at Auctoritas.

5. **Fjellner and Ascania** (`11-`; `22-`). The Karelia duel, the Culverin outmassed by a hundred and twenty tons, the
   Riptide into the sea and the subsurface missiles; Cassie reads it as Cressida's answer.

6. **Terra and Auctoritas** (`11-`). Earth versus Terra in local speech; the five-kilometre centre ring, the
   Manhattan-sized living area, and the Home Fleet carrier and escorts.

7. **Jessica** (`11-`; `22-`). Head still bandaged, steadier on her feet, calling Arc and Cassie to dress whites.

8. **The Bronze Pulsar** (`11-`; `21-`). The award row is added; ch. 134's author note says the bronze medal had been
   written as silver and was fixed.

9. **The log and audit** (`23-`; this section). Both added.

**What the sweep checked and corrected.**

1. **The awards table had no Bronze Pulsar.** Ch. 133 gives the medal to Red Crest, Cassie, Arc and C'rise, and ch.
   134's author note confirms it should be bronze rather than silver. The row is now in `11-` §5.

2. **`11-`'s Auctoritas row stopped at the throne room and the estate.** It now carries the five-kilometre ring, the
   Manhattan-sized living area and the Home Fleet names from ch. 134.

3. **`11-` had no Mars row.** The gate anchorage, the first emperor's tow, the weapons platforms and the carrier group
   are now recorded.

4. **The Terra item named the captain only as "the captain".** Ch. 134 names **Lewry**; the item is narrowed to the family meeting
   at Auctoritas, which is still unstated.

5. **The Jessica/Jastrow bullet stopped at ch. 132.** It now carries Jessica's shaved scalp and wheelchair in ch. 133
   and her bandaged but steadier state in ch. 134; Jastrow's prognosis is still absent.

6. **`22-`'s Lynn Clarke row stopped at ch. 124.** It now has her helping in the cargo bay with Jessica and Marlowe.

7. **`22-`'s tech and pilot rows stopped at ch. 133.** Arc, Cassie, Natalie, Diane, C'rise and Marlowe now carry the
   voyage; Diane is in the cargo bay and C'rise diagnoses the Pulsar's crystals.

8. **Kirste Fjellner's row had only her later appearances.** It now has the ch. 134 duel, and **Darius Ascania** and
   **Captain Lewry** have rows.

9. **The open list still had 44 items.** No whole item is removed; the Terra item is narrowed to the family meeting,
   and Lynn and Jessica advance. The list remains at 44.

10. **The chapter log and audit had no ch. 134 sections.** Both are added with the gate transit, the repairs and the
    Auctoritas approach.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on
   a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10
   (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first
   contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10
   (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — `11-` §10 (carried).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Whether Cassie's family meets her at Auctoritas — ch. 133 names the *Spur Wing* and Yarborough, and ch. 134 names its captain, **Lewry**; no family member has appeared — `11-` §10 (carried, narrowed).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — ch. 134 has her helping in the *Spur Wing*'s cargo bay with Jessica and Marlowe, still not joining the detail — `12-` §8 (carried, advanced).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 132 gives Jessica's headache, blurry vision, vertigo and nausea; ch. 133 has her in a wheelchair with her scalp shaved; ch. 134 has her head still bandaged but steadier on her feet; Jastrow's left sleeve is pinned at the memorial — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 131 confirms the entity was brought
    back from K2-155d and destroyed, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130
    finds it dead, no controller shown — `11-` §10 (carried).

33. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether their minds can be freed — ch.
    131 confirms both are alive and in custody; Marlowe says only "They're being seen to" — `11-` §10 (carried,
    advanced).

34. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her
    husband's face and voice and instruct her; ch. 131 confirms she did not survive, but does not settle her agency —
    `11-` §10 (carried, advanced).

35. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has
    Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard,
    while the named machines still come to seven — `12-` §8 (carried, advanced).

36. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the
    Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

37. What happened to Charlotte Sixkiller after the scream dropped her machine — ch. 132 has Rain Makani and Abioye
    Taiwo at the memorial, leaving Charlotte the only one of the five named in ch. 128 still unnamed — `11-` §10
    (carried, advanced).

38. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not
    recognize — and why? — `06-` §3; `11-` §10 (new).

39. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

40. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming
    to Vidako? — `06-` §3 (new).

41. What is the entity's species, and did any of its kind survive the bombardment? — ch. 131 reports this entity
    destroyed; any others remain open — `06-` §3 (new).

42. Which account of K2-155d's end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet — now that ch. 131
    names K2-155d? — `11-` §2 and §10 (new).

43. What does Imperial Intelligence want from the first-contact witnesses at Auctoritas Station, and who is "Wik"? — ch. 133 has Yarborough say she is taking them for a briefing with the director of intelligence, but not the questions, the director's name or Wik — `11-` §10 (carried, advanced).

44. What does the early end of the first semester and the remote work mean for the cadets' qualifications? — ch. 131 sets the terms; ch. 133 confirms the January return and a second ceremony, but not how the remote work or qualifications will run — `11-` §10; `12-` §8 (carried, advanced).

## 111. Chapter 135 (Homecoming), checked

**What the chapter adds.** The *Spur Wing* is docked at **Auctoritas Station** on 18 October, three and a half days
after the Mars gate. Cassie dresses in the captain's cabin with **Isla Emonstone**'s help and admits she has avoided
the medical bay, where **Lucy Dwyer** and **Milla Cieszyński** are in medically induced comas with what Cassie calls a bacterial
infection; Donovan is packing them for transfer off the ship. Cassie, Arc, Isla, C'rise, Marlowe and the guard detail leave
through the airlock into a media cordon: forty imperial guards in exosuits with flechette rifles, four Janissary
mechs, and the emperor and empress waiting with a reception committee of loyalists and family. Arc walks out on
Cassie's arm, meets her parents, and salutes; Marlowe is greeted as "Captain Raab" and "Commandant Marlowe." The party
leaves in armored grav-cars, and in the lead car the emperor drops the royal manner to tell Arc it is time they got to
know one another.

**Where each claim sits.**

1. **The docks and the reception** (`11-`). The *Spur Wing* at Auctoritas, the guard cordon, the media barrier, the
   forty guards and four Janissaries, and the grav-car convoy.

2. **The court** (`11-`). The emperor and empress, Nakagami, Wik, An'cet, U'ilani, Catalina, Graham Emonstone, Lee
   Ascania and Célestin; the absent Al-Jahalins, Cardonas, Kataris and Taiwos.

3. **The press** (`11-`). The three shouted questions: mid-semester return, impeachment testimony, another duel.

4. **Cassie and Arc** (`22-`). The preparation, the walk out on his arm, the introduction, and the salute.

5. **Marlowe** (`11-`; `22-`). The dress uniform, ribbons, crutch and cast; "Captain Raab," "Commandant Marlowe," the
   Revenant Wolf, Senja's Kuiper Belt, and the emperor helping her to the cars.

6. **Isla and C'rise** (`22-`). Isla's help with hair and makeup and her place with the empress; C'rise's reunion with
   her father.

7. **The detail** (`22-`). Jessica and Lynn in front, Eshika and Kaia behind, and Jessica's bandages off.

8. **The patients** (`22-`). Lucy and Milla in medically induced comas, what Cassie calls the bacterial infection, and the preparation for transfer.

9. **The court rows** (`22-`). Altair, Cordelia, Wik, Nakagami, Dorotea, Célestin and An'cet updated; Graham Emonstone
   and U'ilani added.

10. **The log and audit** (`23-`; this section). Both added with the reception, the introductions and the grav-car.

**What the sweep checked and corrected.**

1. **The family-meeting item was still open.** Ch. 135 has the emperor and empress waiting at the dock and Cassie
   introducing Arc. The item closes; its number is refilled by the absent uncommitted houses so the list remains 44.

2. **`11-` §10's Terra bullet stopped at Captain Lewry.** It now records the reception, the introduction and the
   grav-car convoy, and adds the new bullet on the uncommitted houses.

3. **`11-`'s Auctoritas row stopped at the ch. 134 scale and fleet.** It now carries the dockside homecoming and the
   convoy.

4. **`11-`'s press row stopped before the homecoming.** It now has the three questions shouted at Cassie and Arc.

5. **`11-`'s family rows had no reception.** Sabran-Solaris, Emonstone, Sabran, Katari, Taiwo, Cardona, Al-Jahalin and
   Lee Ascania now carry their ch. 135 presence or absence.

6. **`22-` stopped at ch. 134 for the returning cast.** Cassie, Arc, Marlowe, Isla, C'rise, Jessica, Lynn, Eshika,
   Kaia, Altair, Cordelia, An'cet, Dorotea, Wik, Nakagami, Célestin and Yarborough now carry ch. 135.

7. **`22-`'s patient rows stopped at ch. 131.** Lucy and Milla now carry the comas, what Cassie calls the bacterial infection and the
   preparation for transport off the *Spur Wing*.

8. **`22-` had a stray `Isla` row calling her "Cassie's makeup artist."** The prose has Isla Emonstone helping with
   makeup; the row is not in the capture and is removed.

9. **`22-` had no Graham Emonstone or Senator U'ilani.** Both now have rows.

10. **The chapter log and audit had no ch. 135 sections.** Both are added with the homecoming, the reception and the
    open list.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on
   a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10
   (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first
   contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10
   (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — ch. 135 has her and Lucy Dwyer in medically induced comas on the *Spur Wing*, being prepared for transport off the ship; Cassie calls it a **bacterial infection**, and the cause remains open — `11-` §10 (carried, advanced).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Why were the uncommitted houses absent from Cassie's homecoming — the Al-Jahalins, the Cardonas, the Kataris and the Taiwos send no one, the reception is family and loyalists only, and Cassie calls "the complete absence" remarkable — `11-` §10 (new).

13. Whose navy fields a Riptide — `06-` §8 (carried).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — ch. 135 puts her in front with Jessica as Cassie's escort at the reception, still not joining the detail — `12-` §8 (carried, advanced).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 132 gives Jessica's headache, blurry vision, vertigo and nausea; ch. 133 has her in a wheelchair with her scalp shaved; ch. 134 has her head still bandaged but steadier on her feet; ch. 135 has the bandages off, in front with Lynn, and relieved to be back among the main body; Jastrow's left sleeve is pinned at the memorial — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 131 confirms the entity was brought
    back from K2-155d and destroyed, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130
    finds it dead, no controller shown — `11-` §10 (carried).

33. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether their minds can be freed — ch. 131 confirms both are alive and in custody; ch. 135 has them in medically induced comas while what Cassie calls a bacterial infection is treated, and they are being prepared for transport off the *Spur Wing*; Marlowe says only "They're being seen to" — `11-` §10 (carried, advanced).

34. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her
    husband's face and voice and instruct her; ch. 131 confirms she did not survive, but does not settle her agency —
    `11-` §10 (carried, advanced).

35. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has
    Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard,
    while the named machines still come to seven — `12-` §8 (carried, advanced).

36. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the
    Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

37. What happened to Charlotte Sixkiller after the scream dropped her machine — ch. 132 has Rain Makani and Abioye
    Taiwo at the memorial, leaving Charlotte the only one of the five named in ch. 128 still unnamed — `11-` §10
    (carried, advanced).

38. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not
    recognize — and why? — `06-` §3; `11-` §10 (new).

39. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

40. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming
    to Vidako? — `06-` §3 (new).

41. What is the entity's species, and did any of its kind survive the bombardment? — ch. 131 reports this entity
    destroyed; any others remain open — `06-` §3 (new).

42. Which account of K2-155d's end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet — now that ch. 131
    names K2-155d? — `11-` §2 and §10 (new).

43. What does Imperial Intelligence want from the first-contact witnesses at Auctoritas Station, and who is "Wik"? — ch. 133 has Yarborough say she is taking them for a briefing with the director of intelligence; ch. 135 puts **Director Void Skimmer** at the reception but gives no briefing, questions or role — `11-` §10 (carried, advanced).

44. What does the early end of the first semester and the remote work mean for the cadets' qualifications? — ch. 131 sets the terms; ch. 133 confirms the January return and a second ceremony, but not how the remote work or qualifications will run — `11-` §10; `12-` §8 (carried, advanced).

## 112. Chapter 136 (Cressida Xingxi Xiao-Solaris), checked

**What the chapter adds.** Cressida's first POV, at the Xiao estate on Auctoritas on 18 October. She watches Cassie's
homecoming on a holo-projection with **Hataki**, **Raul Cardona**, **Amélie Lipień** and **Kirste Fjellner**; her
sister **Eris** and Fumiyo come home drunk and are cut off; **Quan** announces **Andrietta Steytler**, who invites
Cressida to send any pilot to the **DF-4 Erinyes**' debut tournament on **Shambala** and hints the fourth-generation
prototypes are for sale.

**Where each claim sits.**

1. **The Xiao estate and Cressida** (`11-`). The sitting room, the holo-projection, the coalition plan and the
   account freeze.

2. **The family** (`11-`). Caelum's full name, Xiao Kai Li, Hataki, Fumiyo, Eris and Mikaboshi.

3. **The Senate and Proxima** (`11-`). The Radecki impeachment reaching its conclusion and Lipień expecting the
   senior Proxima seat.

4. **The faction** (`11-`). Raul Cardona, Kirste Fjellner and the Karelian ducal guard.

5. **The Singularity and Shambala** (`11-`; `10-`). Sixty years without war, and the ch. 136 spelling.

6. **The cast** (`22-`). Cressida, Eris, Fumiyo, Hataki, Raul, Quan, Lipień, Kirste and Steytler.

7. **The corporation** (`09-`). Autenrieth-Fujita, Livingston-Baylies, Steytler and the DF-4 invitation.

8. **The DF-4** (`06-`). The fourth-generation prototype and its place in the Singularity's programme.

9. **The spelling splits** (`10-`). Shamballa/Shambala and Luyten's/Luyen's Star.

10. **The log and audit** (`23-`; this section). Both added with the Xiao estate, the sisters and the invitation.

**What the sweep checked and corrected.**

1. **The chapter 135 patient record was wrong.** The preceding commit changes "transferred" to "being prepared for
   transport" and attributes the bacterial infection to Cassie, who asks about it; Isla only says she has no
   breakthrough. The 135 log, cast rows and audit all carry the correction.

2. **Cressida's row was a one-line placeholder.** It now carries the Xiao estate POV, her parents, the coalition
   plan, the account freeze and Steytler's invitation.

3. **Eris, Fumiyo and Hataki were bare names.** Their rows now carry the ch. 136 appearances, the hangover and the
   frozen accounts.

4. **Raul Cardona, Quan and Amélie Lipień had no cast rows.** All three are added.

5. **Steytler had two rows in the same table.** The detailed appearance row and the invitation row are merged, with
   ch. 136 in the source list.

6. **`11-`'s court rows had the names but not the chapter.** Caelum, Xiao, Ashitomi-Solaris, Mikaboshi, Proxima,
   Karelia, Fjellner, Lipień, Radecki, Cardona, the Senate and the Singularity now carry ch. 136.

7. **The Shamballa/Shambala and Luyten's/Luyen's spelling splits were unrecorded.** `10-` and the Shamballa row now
   record them without adopting the variants.

8. **`09-`'s Autenrieth row stopped at the invitation.** It now calls the DF-4 a fourth-generation prototype and
   notes the any-pilot slot.

9. **The open list still had 44 items.** No whole item closes; the absent houses and the Riptide advance, and the
   list remains at 44.

10. **The chapter log and audit had no ch. 136 sections.** Both are added with the Xiao estate, the sisters and the
    Erinyes invitation.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on
   a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10
   (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first
   contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10
   (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — ch. 135 has her and Lucy Dwyer in medically induced comas on the *Spur Wing*, being prepared for transport off the ship; Cassie calls it a **bacterial infection**, and the cause remains open — `11-` §10 (carried, advanced).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Why were the uncommitted houses absent from Cassie's homecoming — ch. 135's reception is family and loyalists only; ch. 136 puts **Raul Cardona** in Cressida's sitting room watching the homecoming, so at least the Cardonas are with the rival court, while the Al-Jahalins, Kataris and Taiwos remain unexplained — `11-` §10 (carried, advanced).

13. Whose navy fields a Riptide — ch. 136 confirms **Kirste Fjellner** is heir to Karelia and commands her father's ducal guard, but Cal Madine's Alu'kan-carrier rule and the *Galerius* remain a split — `06-` §8 (carried, advanced).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — ch. 135 puts her in front with Jessica as Cassie's escort at the reception, still not joining the detail — `12-` §8 (carried, advanced).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 132 gives Jessica's headache, blurry vision, vertigo and nausea; ch. 133 has her in a wheelchair with her scalp shaved; ch. 134 has her head still bandaged but steadier on her feet; ch. 135 has the bandages off, in front with Lynn, and relieved to be back among the main body; Jastrow's left sleeve is pinned at the memorial — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 131 confirms the entity was brought
    back from K2-155d and destroyed, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130
    finds it dead, no controller shown — `11-` §10 (carried).

33. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether their minds can be freed — ch. 131 confirms both are alive and in custody; ch. 135 has them in medically induced comas while what Cassie calls a bacterial infection is treated, and they are being prepared for transport off the *Spur Wing*; Marlowe says only "They're being seen to" — `11-` §10 (carried, advanced).

34. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her
    husband's face and voice and instruct her; ch. 131 confirms she did not survive, but does not settle her agency —
    `11-` §10 (carried, advanced).

35. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has
    Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard,
    while the named machines still come to seven — `12-` §8 (carried, advanced).

36. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the
    Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

37. What happened to Charlotte Sixkiller after the scream dropped her machine — ch. 132 has Rain Makani and Abioye
    Taiwo at the memorial, leaving Charlotte the only one of the five named in ch. 128 still unnamed — `11-` §10
    (carried, advanced).

38. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not
    recognize — and why? — `06-` §3; `11-` §10 (new).

39. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

40. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming
    to Vidako? — `06-` §3 (new).

41. What is the entity's species, and did any of its kind survive the bombardment? — ch. 131 reports this entity
    destroyed; any others remain open — `06-` §3 (new).

42. Which account of K2-155d's end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet — now that ch. 131
    names K2-155d? — `11-` §2 and §10 (new).

43. What does Imperial Intelligence want from the first-contact witnesses at Auctoritas Station, and who is "Wik"? — ch. 133 has Yarborough say she is taking them for a briefing with the director of intelligence; ch. 135 puts **Director Void Skimmer** at the reception but gives no briefing, questions or role — `11-` §10 (carried, advanced).

44. What does the early end of the first semester and the remote work mean for the cadets' qualifications? — ch. 131 sets the terms; ch. 133 confirms the January return and a second ceremony, but not how the remote work or qualifications will run — `11-` §10; `12-` §8 (carried, advanced).

## 113. Chapter 137 (Imperium), checked

**What the chapter adds.** The imperial grav-car takes Arc, Cassie, Altair and Cordelia from the docks to the palace.
The emperor and empress test Arc: the family's duty outranks its happiness, and they need to know whether he will
crack. Cassie wins the argument to have Arc stay in her suite. The chapter gives Auctoritas's rotation, lake and
weather, the palace's armored blast door and family suites, the guard and staff offers Arc declines, the senators
waiting at the palace, and Cassie's own rooms.

**Where each claim sits.**

1. **Auctoritas** (`11-`). One kilometre of usable width, thirty-two kilometres of circumference, 0.423 rotations
   per minute, the lake, the river and the weather.

2. **The palace** (`11-`). The armored bulkhead, blast door, guard Janissaries, gardens, foyer, chapel, throne room,
   dining room, security checkpoint and family suites.

3. **The station contrast** (`11-`). Pinnacle's grav fields against Auctoritas's rotating ring, and Zurah's Lofstrom
   loop against core-system elevators.

4. **Arc and Cassie** (`22-`). The interview, the room argument, the palace tour and Cassie's suite.

5. **Altair and Cordelia** (`22-`). The family-versus-happiness speech, the guard and staff offers, the weather and
   water, and the dress.

6. **C'rise and An'cet** (`22-`). The palace meeting, the invitation to get ready, and An'cet's greeting.

7. **Dorotea and U'ilani** (`22-`). Rain, Pika's mother, and the two senators at the palace.

8. **Doctor Sänger** (`22-`). The mech repairs deferred until the machines are moved.

9. **The log** (`23-`). Added with the car, the station, the palace and the suite.

10. **The audit and open list** (`21-`; this section). Added, with all 44 items carried unchanged.

**What the sweep checked and corrected.**

1. **`11-`'s Auctoritas row had the scale but not how the ring works.** It now carries the width, circumference,
   rotation rate, ground speed, lake, river and weather.

2. **`11-` had no palace row.** The residence, blast door, gardens, foyer, family suites and Cassie's rooms are now
   recorded as their own site.

3. **`11-`'s Pinnacle and Lofstrom rows did not distinguish the technologies.** Pinnacle's grav fields and Zurah's
   loop now carry ch. 137.

4. **`22-`'s Arc, Cassie, Altair and Cordelia rows stopped at ch. 135.** They now carry the grav-car interview, the
   room argument, the offers and the suite.

5. **`22-`'s C'rise, An'cet, Dorotea and U'ilani rows stopped at ch. 135.** They now carry the palace meeting.

6. **`22-` had no Doctor Sänger.** The mech specialist and the deferred repair visit now have a row.

7. **The chapter log and audit had no ch. 137 sections.** Both are added.

8. **The open list still had 44 items.** No whole item closes and none advances; the list remains at 44.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on
   a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10
   (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first
   contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10
   (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — ch. 135 has her and Lucy Dwyer in medically induced comas on the *Spur Wing*, being prepared for transport off the ship; Cassie calls it a **bacterial infection**, and the cause remains open — `11-` §10 (carried, advanced).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Why were the uncommitted houses absent from Cassie's homecoming — ch. 135's reception is family and loyalists only; ch. 136 puts **Raul Cardona** in Cressida's sitting room watching the homecoming, so at least the Cardonas are with the rival court, while the Al-Jahalins, Kataris and Taiwos remain unexplained — `11-` §10 (carried, advanced).

13. Whose navy fields a Riptide — ch. 136 confirms **Kirste Fjellner** is heir to Karelia and commands her father's ducal guard, but Cal Madine's Alu'kan-carrier rule and the *Galerius* remain a split — `06-` §8 (carried, advanced).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — ch. 135 puts her in front with Jessica as Cassie's escort at the reception, still not joining the detail — `12-` §8 (carried, advanced).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 132 gives Jessica's headache, blurry vision, vertigo and nausea; ch. 133 has her in a wheelchair with her scalp shaved; ch. 134 has her head still bandaged but steadier on her feet; ch. 135 has the bandages off, in front with Lynn, and relieved to be back among the main body; Jastrow's left sleeve is pinned at the memorial — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 131 confirms the entity was brought
    back from K2-155d and destroyed, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130
    finds it dead, no controller shown — `11-` §10 (carried).

33. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether their minds can be freed — ch. 131 confirms both are alive and in custody; ch. 135 has them in medically induced comas while what Cassie calls a bacterial infection is treated, and they are being prepared for transport off the *Spur Wing*; Marlowe says only "They're being seen to" — `11-` §10 (carried, advanced).

34. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her
    husband's face and voice and instruct her; ch. 131 confirms she did not survive, but does not settle her agency —
    `11-` §10 (carried, advanced).

35. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has
    Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard,
    while the named machines still come to seven — `12-` §8 (carried, advanced).

36. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the
    Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

37. What happened to Charlotte Sixkiller after the scream dropped her machine — ch. 132 has Rain Makani and Abioye
    Taiwo at the memorial, leaving Charlotte the only one of the five named in ch. 128 still unnamed — `11-` §10
    (carried, advanced).

38. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not
    recognize — and why? — `06-` §3; `11-` §10 (new).

39. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

40. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming
    to Vidako? — `06-` §3 (new).

41. What is the entity's species, and did any of its kind survive the bombardment? — ch. 131 reports this entity
    destroyed; any others remain open — `06-` §3 (new).

42. Which account of K2-155d's end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet — now that ch. 131
    names K2-155d? — `11-` §2 and §10 (new).

43. What does Imperial Intelligence want from the first-contact witnesses at Auctoritas Station, and who is "Wik"? — ch. 133 has Yarborough say she is taking them for a briefing with the director of intelligence; ch. 135 puts **Director Void Skimmer** at the reception but gives no briefing, questions or role — `11-` §10 (carried, advanced).

44. What does the early end of the first semester and the remote work mean for the cadets' qualifications? — ch. 131 sets the terms; ch. 133 confirms the January return and a second ceremony, but not how the remote work or qualifications will run — `11-` §10; `12-` §8 (carried, advanced).

## 114. Chapter 138 (Cognac), checked

**What the chapter adds.** The morning after the palace arrival, Cordelia intercepts Arc in the corridor and puts the
imperial case to him: the Obligation of Espousal, the princess as a bargaining chip, the need for a Senate power
block, and the demand that Arc become the face of the war rather than merely an ace. Arc then joins Altair, Jack
Nakagami, An'cet and a Torean guest in the emperor's study for cognac and an unfiltered war briefing that ends
"The front is fucked."

**Where each claim sits.**

1. **The emperor's study** (`11-`). The carved desk, dark panelling, fish tanks, glass pillars and guest seating.

2. **Marriage and the constitution** (`11-`). The Obligation of Espousal, the emperor's approval and the bargaining
   chip.

3. **The Senate** (`11-`). Cordelia's power block against a war the Senate may abandon as the cost mounts.

4. **The imperial house** (`11-`). Altair's study, Jack's "Al", and Cordelia's direct political warning.

5. **Proxima Virginis** (`11-`). Isla's ducal support and the Emonstone influence over its senators.

6. **Bian** (`11-`). Void Skimmer's flagship and carrier group, repeated in Arc's briefing.

7. **The Imperial Fleet** (`12-`). Altair's "my damned fleet" and Jack's answer.

8. **Arc and Cassie** (`22-`). The map, the dress fitting, the corridor warning and the study.

9. **Altair, Cordelia and Jack** (`22-`). The study, the cognac, the demand and the briefing.

10. **C'rise, Isla and An'cet** (`22-`). The telepathic warning, the dress bags and the LeShaii alcohol rule.

11. **Masarik and Cree Void Skimmer** (`22-`). The destroyer at Tau Ceti and the Bian losses.

12. **The log and audit** (`23-`, `21-`). Added, with the 44 items carried unchanged.

**What the sweep checked and corrected.**

1. **`11-`'s palace row stopped at ch. 137.** It now carries the emperor's study.

2. **`11-`'s marriage and Senate rows had no ch. 138.** They now carry the Obligation, the bargaining chip and the
   power block.

3. **`11-`'s Bian row had the loss but not the chapter.** The source now includes ch. 138.

4. **`11-`'s Proxima Virginis and Sabran-Solaris rows had 138 in their sources but no chapter detail.** They now
   carry Isla's Senate influence and the private face of the imperial family.

5. **`12-`'s Imperial Fleet row had 138 in its source but no chapter detail.** It now carries "my damned fleet".

6. **`22-`'s Altair, Cordelia and Jack rows had 138 in their sources but no ch. 138 text.** They now carry the
   study, the warning and the briefing.

7. **`22-`'s Arc, Cassie, C'rise, Isla and An'cet rows stopped at ch. 137.** They now carry the morning and the
   study.

8. **`22-`'s Masarik and Cree Void Skimmer rows stopped at ch. 50.** They now carry the Tau Ceti destroyer and the
   Bian losses.

9. **The chapter log and audit had no ch. 138 sections.** Both are added.

10. **The open list still had 44 items.** No whole item closes and none advances; the list remains at 44.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on
   a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10
   (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first
   contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10
   (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — ch. 135 has her and Lucy Dwyer in medically induced comas on the *Spur Wing*, being prepared for transport off the ship; Cassie calls it a **bacterial infection**, and the cause remains open — `11-` §10 (carried, advanced).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Why were the uncommitted houses absent from Cassie's homecoming — ch. 135's reception is family and loyalists only; ch. 136 puts **Raul Cardona** in Cressida's sitting room watching the homecoming, so at least the Cardonas are with the rival court, while the Al-Jahalins, Kataris and Taiwos remain unexplained — `11-` §10 (carried, advanced).

13. Whose navy fields a Riptide — ch. 136 confirms **Kirste Fjellner** is heir to Karelia and commands her father's ducal guard, but Cal Madine's Alu'kan-carrier rule and the *Galerius* remain a split — `06-` §8 (carried, advanced).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — ch. 135 puts her in front with Jessica as Cassie's escort at the reception, still not joining the detail — `12-` §8 (carried, advanced).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 132 gives Jessica's headache, blurry vision, vertigo and nausea; ch. 133 has her in a wheelchair with her scalp shaved; ch. 134 has her head still bandaged but steadier on her feet; ch. 135 has the bandages off, in front with Lynn, and relieved to be back among the main body; Jastrow's left sleeve is pinned at the memorial — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 131 confirms the entity was brought
    back from K2-155d and destroyed, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130
    finds it dead, no controller shown — `11-` §10 (carried).

33. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether their minds can be freed — ch. 131 confirms both are alive and in custody; ch. 135 has them in medically induced comas while what Cassie calls a bacterial infection is treated, and they are being prepared for transport off the *Spur Wing*; Marlowe says only "They're being seen to" — `11-` §10 (carried, advanced).

34. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her
    husband's face and voice and instruct her; ch. 131 confirms she did not survive, but does not settle her agency —
    `11-` §10 (carried, advanced).

35. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has
    Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard,
    while the named machines still come to seven — `12-` §8 (carried, advanced).

36. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the
    Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

37. What happened to Charlotte Sixkiller after the scream dropped her machine — ch. 132 has Rain Makani and Abioye
    Taiwo at the memorial, leaving Charlotte the only one of the five named in ch. 128 still unnamed — `11-` §10
    (carried, advanced).

38. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not
    recognize — and why? — `06-` §3; `11-` §10 (new).

39. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

40. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming
    to Vidako? — `06-` §3 (new).

41. What is the entity's species, and did any of its kind survive the bombardment? — ch. 131 reports this entity
    destroyed; any others remain open — `06-` §3 (new).

42. Which account of K2-155d's end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet — now that ch. 131
    names K2-155d? — `11-` §2 and §10 (new).

43. What does Imperial Intelligence want from the first-contact witnesses at Auctoritas Station, and who is "Wik"? — ch. 133 has Yarborough say she is taking them for a briefing with the director of intelligence; ch. 135 puts **Director Void Skimmer** at the reception but gives no briefing, questions or role — `11-` §10 (carried, advanced).

44. What does the early end of the first semester and the remote work mean for the cadets' qualifications? — ch. 131 sets the terms; ch. 133 confirms the January return and a second ceremony, but not how the remote work or qualifications will run — `11-` §10; `12-` §8 (carried, advanced).

## 115. Chapter 139 (Hive Ships), checked

**What the chapter adds.** The war council continues from ch. 138. Jack Nakagami lays out the Na'xir hive ship: mass,
spinal cannon, drop pods, incubation chambers, hatching rate and terraforming. Altair plans academy expansion at Luna
and Morena; Arc proposes biological warfare against the larvae; Wik says they need egg samples and that the Na'xir
have never negotiated. An'cet says the ships are not the Na'xir's invention, and Altair says the origin is above
Arc's clearance. The chapter ends with Cassie in an armoured dress and Laree Nightjar announcing the couple at the
throne-room reception.

**Where each claim sits.**

1. **The hive-ship table** (`06-`). Already carried ch. 139: mass, spinal cannon, landing, drop pods, Hav'eth,
   growth, terraforming and disease weakness.

2. **The equipment rows** (`07-`). Already carried the spinal cannon, destroyer, drop pod and hive ship.

3. **The Na'xir summary** (`11-`). The 300,000 t hull, organic-lens cannon, 1,000 warriors, 10,000 eggs and 43-day
   growth.

4. **The Senate and the academies** (`11-`). Altair's Luna and Morena expansion request.

5. **The fleet** (`12-`). The same expansion and the five-or-six-year pilot target.

6. **Arc and Cassie** (`22-`). The biological-warfare suggestion, the cast list's "War Crimes", the armoured dress and the entrance.

7. **Altair and Jack** (`22-`). Unpreparedness, the hive-ship briefing and the academy plan.

8. **An'cet and Wik** (`22-`). The ships' origin and the egg samples.

9. **Jessica and Laree** (`22-`). The guard escort and the Lord Chamberlain's announcement.

10. **The log and audit** (`23-`, `21-`). Added, with #43 advanced and the list still at 44.

**What the sweep checked and corrected.**

1. **`06-` and `07-` needed no new rows.** Their ch. 139 tables already had the mass, spinal cannon, landing, drop
   pods, growth, terraforming, disease weakness and equipment. They are recorded as matched already.

2. **`11-`'s Na'xir row had the chapter in its source but not the ship's measure.** It now carries the 300,000 t,
   spinal cannon, 1,000 warriors, 10,000 eggs and 43-day growth.

3. **`11-`'s Senate row had no ch. 139.** It now carries the Luna and Morena expansion request.

4. **`12-`'s Imperial Fleet row had no ch. 139.** It now carries the expansion and the pilot target.

5. **`22-`'s Altair, Jack, An'cet and Wik rows stopped before ch. 139.** They now carry the war council, the
   intelligence failure and the ships' origin.

6. **`22-`'s Jessica row stopped before ch. 139.** It now carries the throne-room escort.

7. **`22-`'s Arc and Cassie rows stopped before ch. 139.** They now carry the biological-warfare proposal, the
   nickname and the reception.

8. **`22-` had no Lord Chamberlain Laree Nightjar.** He now has a row.

9. **The chapter log and audit had no ch. 139 sections.** Both are added.

10. **The open list still had 44 items.** #43 advances with Wik's war-council role; no whole item closes and the
    list remains at 44.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on
   a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10
   (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first
   contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10
   (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — ch. 135 has her and Lucy Dwyer in medically induced comas on the *Spur Wing*, being prepared for transport off the ship; Cassie calls it a **bacterial infection**, and the cause remains open — `11-` §10 (carried, advanced).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Why were the uncommitted houses absent from Cassie's homecoming — ch. 135's reception is family and loyalists only; ch. 136 puts **Raul Cardona** in Cressida's sitting room watching the homecoming, so at least the Cardonas are with the rival court, while the Al-Jahalins, Kataris and Taiwos remain unexplained — `11-` §10 (carried, advanced).

13. Whose navy fields a Riptide — ch. 136 confirms **Kirste Fjellner** is heir to Karelia and commands her father's ducal guard, but Cal Madine's Alu'kan-carrier rule and the *Galerius* remain a split — `06-` §8 (carried, advanced).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — ch. 135 puts her in front with Jessica as Cassie's escort at the reception, still not joining the detail — `12-` §8 (carried, advanced).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 132 gives Jessica's headache, blurry vision, vertigo and nausea; ch. 133 has her in a wheelchair with her scalp shaved; ch. 134 has her head still bandaged but steadier on her feet; ch. 135 has the bandages off, in front with Lynn, and relieved to be back among the main body; Jastrow's left sleeve is pinned at the memorial — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 131 confirms the entity was brought
    back from K2-155d and destroyed, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130
    finds it dead, no controller shown — `11-` §10 (carried).

33. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether their minds can be freed — ch. 131 confirms both are alive and in custody; ch. 135 has them in medically induced comas while what Cassie calls a bacterial infection is treated, and they are being prepared for transport off the *Spur Wing*; Marlowe says only "They're being seen to" — `11-` §10 (carried, advanced).

34. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her
    husband's face and voice and instruct her; ch. 131 confirms she did not survive, but does not settle her agency —
    `11-` §10 (carried, advanced).

35. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has
    Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard,
    while the named machines still come to seven — `12-` §8 (carried, advanced).

36. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the
    Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

37. What happened to Charlotte Sixkiller after the scream dropped her machine — ch. 132 has Rain Makani and Abioye
    Taiwo at the memorial, leaving Charlotte the only one of the five named in ch. 128 still unnamed — `11-` §10
    (carried, advanced).

38. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not
    recognize — and why? — `06-` §3; `11-` §10 (new).

39. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

40. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming
    to Vidako? — `06-` §3 (new).

41. What is the entity's species, and did any of its kind survive the bombardment? — ch. 131 reports this entity
    destroyed; any others remain open — `06-` §3 (new).

42. Which account of K2-155d's end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet — now that ch. 131
    names K2-155d? — `11-` §2 and §10 (new).

43. What does Imperial Intelligence want from the first-contact witnesses at Auctoritas Station, and who is "Wik"? — ch. 133 has Yarborough say she is taking them for a briefing with the director of intelligence; ch. 135 puts **Director Void Skimmer** at the reception; ch. 139 puts him in the emperor's war council, taking responsibility for the intelligence failure and suggesting egg samples, but still gives no witness briefing — `11-` §10 (carried, advanced).

44. What does the early end of the first semester and the remote work mean for the cadets' qualifications? — ch. 131 sets the terms; ch. 133 confirms the January return and a second ceremony, but not how the remote work or qualifications will run — `11-` §10; `12-` §8 (carried, advanced).

## 116. Chapter 140 (Before the Throne), checked

**What the chapter adds.** The throne-room ceremony: the Tobler throne and its graphene window, the Vidako dead
named, the Medal of the Imperium to Beckford and Isla, the silver pulsars entrusted to Marlowe, and Altair's promise
of investigations. Then the reception: Marcie Easley and Astra Labs, Mirha Al-Jahalin's warning, Célestin's
interference, Kirste Fjellner's Riptide and Shamballa remark, Carel van Itter's insult and refused challenge, and
the Autenrieth-Fujita invitation.

**Where each claim sits.**

1. **The throne room** (`11-`). Marble steps, dais, Tobler throne, graphene window and ceremony.

2. **The decorations** (`11-`). The Medal of the Imperium and the Silver Pulsar.

3. **Tau Ceti and Van Itter** (`11-`). The two-hundred-year house, the heir sent to the core and the reception.

4. **Shamballa** (`11-`). Fjellner's expectation that Arc will be there.

5. **The Sabrans and Fjellners** (`11-`). Célestin at the reception and Kirste's Riptide qualification.

6. **The Al-Jahalins** (`11-`). Mirha at the reception.

7. **The manufacturers** (`09-`). Astra Labs, its test pilot and the Autenrieth-Fujita invitation.

8. **The guard** (`12-`). Jessica and three guards escorting the couple.

9. **The imperial party** (`22-`). Altair, Arc, Cassie, Marlowe, Beckford, Isla and Laree.

10. **The dead and the reception** (`22-`). Watson, Seung, Aviz, Mirha, Célestin, Kirste, Easley and Van Itter.

11. **The log and audit** (`23-`, `21-`). Added, with #12 and #13 advanced and the list at 44.

**What the sweep checked and corrected.**

1. **`11-`'s palace row stopped at the study.** It now carries the throne room, the Tobler throne and the graphene
   window.

2. **`11-`'s Tau Ceti row had the chapter in its source but not the House.** It now carries the two-hundred-year
   Van Itter rule and the heir sent to the core.

3. **`11-`'s Shamballa row had no ch. 140; its Sabran, Fjellner, Van Itter and Al-Jahalin rows had 140 in their
   sources but not the reception detail.** They now carry the Shamballa expectation and the reception.

4. **`09-`'s Astra Labs and Autenrieth-Fujita rows had 140 in their sources but not the scene.** They now carry
   Easley, Riedel and the court invitation.

5. **`12-`'s Imperial Guard row had 140 in its source but not the escort.** It now carries Jessica and three guards.

6. **`22-`'s Altair, Arc and Cassie rows stopped at ch. 139.** They now carry the ceremony and the reception.

7. **`22-`'s Marlowe, Beckford, Isla, Laree, Watson, Seung and Aviz rows lacked the throne-room honors.** They now
   carry them.

8. **`22-`'s Kirste row had 140 in its source; Célestin's stopped at 135.** They now carry the Riptide remark and
   the interference.

9. **`22-` had no Marcie Easley, Mirha Al-Jahalin or Carel van Itter.** They now have rows.

10. **The chapter log and audit had no ch. 140 sections.** Both are added.

11. **The open list still had 44 items.** #12 advances with Mirha's presence; #13 advances with Fjellner's Riptide
    service under Wai; no whole item closes and the list remains at 44.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on
   a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10
   (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first
   contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10
   (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — ch. 135 has her and Lucy Dwyer in medically induced comas on the *Spur Wing*, being prepared for transport off the ship; Cassie calls it a **bacterial infection**, and the cause remains open — `11-` §10 (carried, advanced).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Why were the uncommitted houses absent from Cassie's homecoming — ch. 135's reception is family and loyalists only; ch. 136 puts **Raul Cardona** in Cressida's sitting room watching the homecoming, so at least the Cardonas are with the rival court. Ch. 140 puts **Mirha Al-Jahalin** in the throne-room crowd, so the Al-Jahalins were represented, while the Kataris and Taiwos remain unexplained — `11-` §10 (carried, advanced).

13. Whose navy fields a Riptide — ch. 136 confirms **Kirste Fjellner** is heir to Karelia and commands her father's ducal guard. Ch. 140 has Fjellner say she qualified with a Riptide while serving under Admiral Wai, so the Alu'kan-only rule is not absolute; Cal Madine's Alu'kan-carrier rule and the *Galerius* remain a split — `06-` §8 (carried, advanced).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — ch. 135 puts her in front with Jessica as Cassie's escort at the reception, still not joining the detail — `12-` §8 (carried, advanced).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 132 gives Jessica's headache, blurry vision, vertigo and nausea; ch. 133 has her in a wheelchair with her scalp shaved; ch. 134 has her head still bandaged but steadier on her feet; ch. 135 has the bandages off, in front with Lynn, and relieved to be back among the main body; Jastrow's left sleeve is pinned at the memorial — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 131 confirms the entity was brought
    back from K2-155d and destroyed, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130
    finds it dead, no controller shown — `11-` §10 (carried).

33. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether their minds can be freed — ch. 131 confirms both are alive and in custody; ch. 135 has them in medically induced comas while what Cassie calls a bacterial infection is treated, and they are being prepared for transport off the *Spur Wing*; Marlowe says only "They're being seen to" — `11-` §10 (carried, advanced).

34. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her
    husband's face and voice and instruct her; ch. 131 confirms she did not survive, but does not settle her agency —
    `11-` §10 (carried, advanced).

35. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has
    Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard,
    while the named machines still come to seven — `12-` §8 (carried, advanced).

36. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the
    Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

37. What happened to Charlotte Sixkiller after the scream dropped her machine — ch. 132 has Rain Makani and Abioye
    Taiwo at the memorial, leaving Charlotte the only one of the five named in ch. 128 still unnamed — `11-` §10
    (carried, advanced).

38. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not
    recognize — and why? — `06-` §3; `11-` §10 (new).

39. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

40. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming
    to Vidako? — `06-` §3 (new).

41. What is the entity's species, and did any of its kind survive the bombardment? — ch. 131 reports this entity
    destroyed; any others remain open — `06-` §3 (new).

42. Which account of K2-155d's end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet — now that ch. 131
    names K2-155d? — `11-` §2 and §10 (new).

43. What does Imperial Intelligence want from the first-contact witnesses at Auctoritas Station, and who is "Wik"? — ch. 133 has Yarborough say she is taking them for a briefing with the director of intelligence; ch. 135 puts **Director Void Skimmer** at the reception; ch. 139 puts him in the emperor's war council, taking responsibility for the intelligence failure and suggesting egg samples, but still gives no witness briefing — `11-` §10 (carried, advanced).

44. What does the early end of the first semester and the remote work mean for the cadets' qualifications? — ch. 131 sets the terms; ch. 133 confirms the January return and a second ceremony, but not how the remote work or qualifications will run — `11-` §10; `12-` §8 (carried, advanced).

## 117. Chapter 141 — Invitations

**What the chapter adds.**

- **The invitation.** Cassie stops Arc from taking the envelope; Jessica takes both. Steytler is the Regional
  Director, with custom cybernetic eyes that Lyra suspects are recording or streaming. The invitations later pass
  checks for biological agents, surveillance equipment, poison, radioactive isotopes and nanites, and use paper
  from a tree native to Ranarsalr, optically variable inks and gold nanoparticles as anti-counterfeiting markers.
- **The tournament.** Sixty-four slots, filled from the academy, ducal guards, retired soldiers, industry test
  pilots and the Interstellar Dueling Federation. Second and third place receive a fourth-generation mech system
  and retrofit expertise; the winner receives a DF-4 Erinyes. The purse is payable in imperial or Singularity
  credits. The announcement, applications and redacted specifications go on Terra's world net within the hour.
- **The marriage.** Steytler announces that Ogden Autenrieth-Fujita the Second has married Evelyn
  Livingston-Baylies, heiress to Livingston-Baylies Manufacturing, and that the combined companies will usher in a
  fourth generation of Singularity mechs. Cassie doubts the Imperium's own industry can mass-produce its
  fourth-generation hardware.
- **The *Tarnhelm*.** Seifert would send the Imperial Guard carrier with a full complement of guard mechs, marines
  and escort ships pulled from the fleet into a full-strength carrier group. Beatrix says the point is to fight
  their way out; Seifert says no power within a thousand light years would engage such a group lightly.
- **The command.** Altair insists Cassie and Arc would not be in command; an officer he trusts would have final
  authority. He would send intelligence agents and talk that part over with Wik.
- **The dinner.** Eris teases Cassie about the romance and the duel; Altair warns her about the report on The
  Jungle and the footage the lawyers bought up. Cressida calls The Jungle a dive for maintenance workers and
  spacers. The table also holds Hataki, Fumiyo, Célestin, Isla, Beckford and Uncle Archibald from Morena.
- **The strategy session.** Beatrix has watched the reception on security cameras and says she and Seifert are the
  only ones present who lived through the Singularity War. Cordelia calls the offer a baited trap and remembers
  Wolf 1069. Arc argues the Singularity's five systems make an imperial victory its interest. Altair sends for Doctor
  Sänger to review Cassie's mechs in the morning.
- **The naming split.** The chapter has **Corel Van Itter** where ch. 140 uses **Carel**, and **Shamballa** where
  ch. 136's invitation uses **Shambala**. **Uncle Archibald, from Morena** is not given a surname; the Lee Ascania
  row records the possible match without merging them. The **Interstellar Dueling Federation** is named here for
  the first time.

**Where it went.**

| Item | Where it went |
| --- | --- |
| The invitation and its security | `12-`, `22-` |
| The tournament terms and prizes | `06-`, `09-`, `11-` |
| Ogden and Evelyn's marriage | `09-`, `11-`, `22-` |
| Cressida and Fjellner | `22-` |
| The *Tarnhelm* and Seifert | `12-`, `22-` |
| The dinner and The Jungle | `11-`, `22-` |
| The strategy session and Sänger | `22-` |

**Matched already, and left alone.** `11-` already had the Singularity, Shamballa and Lee Ascania; the sweep added
the five-system estimate, the tournament terms and the unplaced Uncle Archibald. `09-` already had
Autenrieth-Fujita and Livingston-Baylies; it now carries the ch. 141 marriage announcement. `12-` already had the
Imperial Guard; it now carries Seifert and the *Tarnhelm*. `22-` already had Steytler, Cressida, Eris, Fumiyo,
Hataki, Beatrix, Ogden, Evelyn, Sänger, Célestin, Isla and Beckford; the sweep added their detail and a Seifert row.

**Open, filed where the docs keep them.** No whole item closes. #27 is carried: Lynn Clarke is in the family
strategy session with Seifert and Jessica, but still not assigned as Cassie's fourth. #43 is carried: Altair would
talk to Wik about intelligence agents, but there is still no first-contact witness briefing. #12 and #13 are
unchanged. The list remains at 44.

**New question, unnumbered.** Is Uncle Archibald the same man as Colonel Archibald Lee Ascania, and does the
Singularity's claimed fourth-generation production match what it can actually build?


**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on
   a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10
   (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first
   contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10
   (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — ch. 135 has her and Lucy Dwyer in medically induced comas on the *Spur Wing*, being prepared for transport off the ship; Cassie calls it a **bacterial infection**, and the cause remains open — `11-` §10 (carried, advanced).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Why were the uncommitted houses absent from Cassie's homecoming — ch. 135's reception is family and loyalists only; ch. 136 puts **Raul Cardona** in Cressida's sitting room watching the homecoming, so at least the Cardonas are with the rival court. Ch. 140 puts **Mirha Al-Jahalin** in the throne-room crowd, so the Al-Jahalins were represented, while the Kataris and Taiwos remain unexplained — `11-` §10 (carried, advanced).

13. Whose navy fields a Riptide — ch. 136 confirms **Kirste Fjellner** is heir to Karelia and commands her father's ducal guard. Ch. 140 has Fjellner say she qualified with a Riptide while serving under Admiral Wai, so the Alu'kan-only rule is not absolute; Cal Madine's Alu'kan-carrier rule and the *Galerius* remain a split — `06-` §8 (carried, advanced).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — ch. 135 puts her in front with Jessica as Cassie's escort at the reception, still not joining the detail — `12-` §8 (carried, advanced).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 132 gives Jessica's headache, blurry vision, vertigo and nausea; ch. 133 has her in a wheelchair with her scalp shaved; ch. 134 has her head still bandaged but steadier on her feet; ch. 135 has the bandages off, in front with Lynn, and relieved to be back among the main body; Jastrow's left sleeve is pinned at the memorial — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 131 confirms the entity was brought
    back from K2-155d and destroyed, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130
    finds it dead, no controller shown — `11-` §10 (carried).

33. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether their minds can be freed — ch. 131 confirms both are alive and in custody; ch. 135 has them in medically induced comas while what Cassie calls a bacterial infection is treated, and they are being prepared for transport off the *Spur Wing*; Marlowe says only "They're being seen to" — `11-` §10 (carried, advanced).

34. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her
    husband's face and voice and instruct her; ch. 131 confirms she did not survive, but does not settle her agency —
    `11-` §10 (carried, advanced).

35. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has
    Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard,
    while the named machines still come to seven — `12-` §8 (carried, advanced).

36. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the
    Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

37. What happened to Charlotte Sixkiller after the scream dropped her machine — ch. 132 has Rain Makani and Abioye
    Taiwo at the memorial, leaving Charlotte the only one of the five named in ch. 128 still unnamed — `11-` §10
    (carried, advanced).

38. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not
    recognize — and why? — `06-` §3; `11-` §10 (new).

39. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

40. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming
    to Vidako? — `06-` §3 (new).

41. What is the entity's species, and did any of its kind survive the bombardment? — ch. 131 reports this entity
    destroyed; any others remain open — `06-` §3 (new).

42. Which account of K2-155d's end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet — now that ch. 131
    names K2-155d? — `11-` §2 and §10 (new).

43. What does Imperial Intelligence want from the first-contact witnesses at Auctoritas Station, and who is "Wik"? — ch. 133 has Yarborough say she is taking them for a briefing with the director of intelligence; ch. 135 puts **Director Void Skimmer** at the reception; ch. 139 puts him in the emperor's war council, taking responsibility for the intelligence failure and suggesting egg samples, but still gives no witness briefing — `11-` §10 (carried, advanced).

44. What does the early end of the first semester and the remote work mean for the cadets' qualifications? — ch. 131 sets the terms; ch. 133 confirms the January return and a second ceremony, but not how the remote work or qualifications will run — `11-` §10; `12-` §8 (carried, advanced).

## 118. Chapter 142 — Jan Sänger

**What the chapter adds.**

- **The Guard bay.** The Imperial Palace's third subbasement holds a bay more than a hundred metres long and half
  as high, with a mezzanine airlock, wall cradles of catwalk, cranes, gantries and ammunition lifts, a central
  corridor wide enough for a Culverin and a catapult at the far end. The first basement is medical; the second is
  Guard barracks and training space.
- **The Guard establishment.** One squad of Janissaries and one wing of Kestrels, not counting Jessica and Lynn.
  Only one or two neural-lace guards come from each graduating class, sometimes none, and pulling a trained pilot
  from Terra costs more capability than sending one cadet to be trained.
- **Centauran Optics.** Prototype ultrashort pulse lasers are offered as replacements for the Revenant Wolf's torso
  CO-4s and Lady Ren's quad L-27s: femtosecond pulses strike before the plasma haze forms, improving armour penetration at a heavy
  power cost.
- **Astra Labs.** The fourth-generation metallic-hydrogen thrusters already fitted to Lady Ren are offered for the
  Revenant Wolf and C'rise's Pulsar.
- **The other refits.** Jessica's RD-3 is planned to mount four drones by giving up its shoulder hardpoints, with charging
  stations, adaptive camouflage, .50-calibre flechette guns and an upgraded pulse rifle. Lynn's Culverin is planned to trade
  missile capacity for ECM, an Outrider sensor suite, drone docks and upgraded cores, with four tons of EMP-hardened
  electronics and two tons of cooling; Marlowe will not let her pilot it until qualified. C'rise's Pulsar is offered
  thrusters, ablative armour, optional missile packs and new crystals, while the psi-resonating rifle is left alone.
  Cassie's digitigrade legs are deferred pending simulations because of balance, relearning and dysmorphia risk.
- **Arc's Kestrel.** Arc asks for a hand, landing capability, atmospheric combat and a machine that can duel; Sänger
  shows the Blood Hawk, Beecher Red Crest's machine, as the closest starting point, while warning that Red Crest's
  style will not fit him exactly.
- **Milla and Lucy.** Jessica says they were moved quietly to the palace medical basement once the crowds left the
  Spur Wing. Cassie plans to visit and to use Arc's retrovirus while they are on Terra.
- **The Raab slip.** Sänger starts to call Marlowe "Captain Amelia Raab" and corrects himself to Marlowe. The docs
  already carry Amelia Raab Marlowe, so this confirms the name rather than introducing a new identity.

**Where it went.**

| Item | Where it went |
| --- | --- |
| The Guard bay and sub-basements | `11-` |
| The Guard's mech establishment | `12-` |
| Sänger and the refit plan | `22-` |
| Centauran pulse lasers | `07-`, `09-` |
| Astra Labs thruster extension | `07-`, `09-` |
| Jessica's RD-3 and Lynn's Culverin | `12-`, `22-` |
| C'rise's Pulsar and Cassie's legs | `22-` |
| Arc's Kestrel and the Blood Hawk | `07-`, `22-` |
| Milla and Lucy's move | `22-` |

**Matched already, and left alone.** `07-` already had the CO-4, L-27, Astra Labs thrusters, Revenant Wolf and
Kestrel limits; the sweep added the prototype pulse laser and the Blood Hawk. `09-` already had Centauran Optics
and Astra Labs; their rows now carry the ch. 142 applications. `11-` already had the Imperial Palace; the Guard bay
is a new row. `12-` already had the Imperial Guard and RD-3 variant; both now carry the ch. 142 detail. `22-` already
had Marlowe, Jessica, Lynn, C'rise, Sänger, Beecher, Milla, Lucy, Arc and Cassie; the sweep added their detail and
expanded Sänger's row.

**Open, filed where the docs keep them.** No whole item closes. #27 is carried: Lynn is being fitted with a
Culverin, but Marlowe still treats her as a cadet and will not let her pilot it until qualified, so she is not
Cassie's fourth. #4 and #33 are carried: Milla and Lucy are now confirmed in the palace medical basement, but the
cause and the state of their minds remain open. #12 and #13 are unchanged. The list remains at 44.

**New questions, unnumbered.** Whether Cassie's digitigrade legs survive the simulations; what the Blood Hawk's
actual loadout is; and what Sänger meant by "we" when he described the Kestrel's original design.

## 119. Chapter 143 — Franken-Mech

**What the chapter adds.**

- **The Franken-Kestrel.** Sänger starts from a stock 80 t Kestrel: he needs a production base for the legs and
  considers Culverin parts, a microgravity landing claw, or Natalie's proposal to strip the Culverin legs to
  structure and artificial muscles. Arc chooses the stripped legs. The plan keeps the left arm's integrated naval
  laser, adds a right hand for a handheld rail gun and plasma blade, retains the anti-missile turret behind the
  head, and adds a plasma shield Iceni can toggle off in vacuum. The armour redesign is still to come.
- **The authorization.** Sänger says Emperor Altair personally sent him a message to get Arc's mech into fighting
  shape; if the Imperium's physics allow it, they will make it work, and if not they will kludge something together.
- **The debriefing.** Arc, Iceni, Wik Void Skimmer, Monica Yarborough, Commander Seifert and Rear Admiral Bastari
  meet in a therapist-like room on the Guard subbasement level. Wik and Yarborough run the intelligence debriefing;
  Bastari represents fleet and Seifert the Guard.
- **The memory pull.** Yarborough names the records: the Academy Hill arrival and Milla conversation on 13 August,
  the 9 September infirmary visit, and everything from the Pinnacle Station catapult launch to the 11 October
  jungle landing. Arc and Iceni consent; Iceni transfers the records. Bastari asks for the Kestrel's flight logs,
  which Seifert says were already pulled.
- **The carving.** Yarborough shows Arc a weathered carving of a roughly humanoid figure with two legs, two arms, a
  symmetrical body and a head extending into a frill. Wik calls its identification with what C'rise killed a best
  guess, refuses to give the entity's name, and says the incident is classified. Bastari objects to raising Arc's
  clearance.
- **The descent and beacon.** Arc recounts the first and second requests to descend after C'rise's drop pod was hit,
  Goddard's eventual agreement, the communications blackout, the entity's psychic attack, the attack run that
  disabled the stolen Tyros and the strike on Vogel's beacon. Wik says he would have preferred the beacon left
  running and Vogel taken alive; Bastari defends Goddard's authority and the pilots' judgement.
- **The restriction.** Wik says the entity's kind, the signal and the artifacts are above Arc's clearance, that
  K2-155d is quarantined and no further expeditions will land, and that the Mount Tlāloqueh events are restricted
  information. Arc may not discuss them with anyone who was not present without authorization.
- **The open-list closure.** #43 closes: Intelligence's wants are itemized and Wik is identified as Director Void
  Skimmer. The number is refilled with the carved humanoid's identity.

**Where it went.**

| Item | Where it went |
| --- | --- |
| The Franken-Kestrel plan | `07-`, `22-` |
| The leg and arm choices | `07-`, `22-` |
| The emperor's authorization | `22-` |
| The debriefing and memory pull | `19-`, `22-` |
| The carving | `11-`, `22-` |
| The descent and beacon | `22-` |
| The restriction and quarantine | `06-`, `11-`, `22-` |

**Matched already, and left alone.** `11-` already had K2-155d, the Guard mech bay and the palace sub-basements;
the quarantine and debriefing room are new. `06-` already had the entity from K2-155d; it now carries the quarantine.
`07-` already had the Kestrel, Culverin, rail gun and plasma shield; the Franken-Kestrel is a new planned row.
`19-` already had Iceni; it now carries the memory consent and transfer. `22-` already had Wik, Yarborough,
Seifert, Sänger, Natalie and Arc; the sweep added their detail and a Bastari row.

**The interstitial.** The capture contains a Royal Road anti-piracy line in the middle of the page. It is page
chrome, not story text, and is not added.

**What the sweep checked and corrected.** The chapter 142 refit sentences were changed from completed work to
planned or offered work in `07-`, `09-`, `12-`, `21-`, `22-` and `23-` before this chapter was swept.

**Open, filed where the docs keep them.** #43 closes and is refilled with the carved humanoid's identity; the list
remains at 44. #27 is carried: Lynn is still a cadet and not Cassie's fourth. #4 and #33 are carried: the cause and
the state of Milla's and Lucy's minds remain open. #12 and #13 are unchanged.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on
   a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10
   (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first
   contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10
   (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — ch. 135 has her and Lucy Dwyer in medically induced comas on the *Spur Wing*, being prepared for transport off the ship; Cassie calls it a **bacterial infection**, and the cause remains open — `11-` §10 (carried, advanced).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Why were the uncommitted houses absent from Cassie's homecoming — ch. 135's reception is family and loyalists only; ch. 136 puts **Raul Cardona** in Cressida's sitting room watching the homecoming, so at least the Cardonas are with the rival court. Ch. 140 puts **Mirha Al-Jahalin** in the throne-room crowd, so the Al-Jahalins were represented, while the Kataris and Taiwos remain unexplained — `11-` §10 (carried, advanced).

13. Whose navy fields a Riptide — ch. 136 confirms **Kirste Fjellner** is heir to Karelia and commands her father's ducal guard. Ch. 140 has Fjellner say she qualified with a Riptide while serving under Admiral Wai, so the Alu'kan-only rule is not absolute; Cal Madine's Alu'kan-carrier rule and the *Galerius* remain a split — `06-` §8 (carried, advanced).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — ch. 135 puts her in front with Jessica as Cassie's escort at the reception, still not joining the detail — `12-` §8 (carried, advanced).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 132 gives Jessica's headache, blurry vision, vertigo and nausea; ch. 133 has her in a wheelchair with her scalp shaved; ch. 134 has her head still bandaged but steadier on her feet; ch. 135 has the bandages off, in front with Lynn, and relieved to be back among the main body; Jastrow's left sleeve is pinned at the memorial — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 131 confirms the entity was brought
    back from K2-155d and destroyed, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130
    finds it dead, no controller shown — `11-` §10 (carried).

33. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether their minds can be freed — ch. 131 confirms both are alive and in custody; ch. 135 has them in medically induced comas while what Cassie calls a bacterial infection is treated, and they are being prepared for transport off the *Spur Wing*; Marlowe says only "They're being seen to" — `11-` §10 (carried, advanced).

34. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her
    husband's face and voice and instruct her; ch. 131 confirms she did not survive, but does not settle her agency —
    `11-` §10 (carried, advanced).

35. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has
    Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard,
    while the named machines still come to seven — `12-` §8 (carried, advanced).

36. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the
    Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

37. What happened to Charlotte Sixkiller after the scream dropped her machine — ch. 132 has Rain Makani and Abioye
    Taiwo at the memorial, leaving Charlotte the only one of the five named in ch. 128 still unnamed — `11-` §10
    (carried, advanced).

38. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not
    recognize — and why? — `06-` §3; `11-` §10 (new).

39. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

40. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming
    to Vidako? — `06-` §3 (new).

41. What is the entity's species, and did any of its kind survive the bombardment? — ch. 131 reports this entity
    destroyed; any others remain open — `06-` §3 (new).

42. Which account of K2-155d's end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet — now that ch. 131
    names K2-155d? — `11-` §2 and §10 (new).

43. What was the carved humanoid with the frill — is it the same being C'rise killed, and what does the frill signify? — ch. 143 shows the confiscated carving and has Intelligence call the match a best guess — `11-` §10 (new).

44. What does the early end of the first semester and the remote work mean for the cadets' qualifications? — ch. 131 sets the terms; ch. 133 confirms the January return and a second ceremony, but not how the remote work or qualifications will run — `11-` §10; `12-` §8 (carried, advanced).

## 120. Chapter 144 (Calico Pierce), checked

**What the chapter adds.**

- **The second round of treatment.** Arc has now taken the **Hyper Efficient Brain Flush** and the **Comprehensive
  G-Force Adaptation** together. Doctor Janet Astruc, the emperor's personal geneticist, proceeded with both at once
  during Arc's nearly three months on Auctoritas Station; Arc spends most of a week feverish and the fever breaks at
  03:42 on 27 October. The Brain Flush is meant to cut his sleep to as little as three standard hours. Cassie explains
  the difference between her embryonic modifications and Arc's cell-replacement course: his muscle work will hurt, and
  the blood-vessel reinforcement will go unfelt.
- **The IDF tournament broadcast.** The tournament announced in ch. 141 is covered as an **Interstellar Dueling
  Federation** event. Estefanía Sandoval is the number-one ranked challenger, 5-0 since leaving fleet a year and a half
  ago as a lieutenant and moving from a third-generation Leviathan to an older Black Harrier. Calico Pierce has been
  champion three years and fought ten duels. The prizes are a purse over thirty million credits, fourth-generation
  parts and an entire fourth-generation mech; the format is nine arenas, each a different environment. Kirste Fjellner
  has committed, with footage of her win over Darius Ascania, and Pierce says she will need something other than a
  Riptide. Sandoval dismisses Broadleaf Arms and Kotetsu Sonics as test pilots who have not fought a real battle in
  years.
- **The insult.** Sandoval calls the invitation to Cassie and Arc a publicity stunt and says Cassie has barely a year
  at the academy and has never been in a real fight; she reduces the Vidako battle to "a couple of cadets" against
  "some new predator". Cassie threatens to feed Sandoval her own mech parts through a tube. Pierce says Arc has talent but
  Lady Ren was not a stock Janissary, no one will bring a stock machine, and Arc loses by round two.
- **The trial and the next visit.** The interviewer corrects Pierce that Tarquin Radecki's impeachment trial has not
  concluded and a verdict is expected by the end of the year. Cassie and Arc accept Astra Labs' invitation to Luna,
  where the company has prototype pieces for the Kestrel's replacement.

**Where each claim sits.**

| Item | Where it went |
| --- | --- |
| The two retroviruses and Doctor Astruc | `08-`, `11-`, `19-`, `22-` |
| The week of illness and the 27 October date | `08-`, `11-`, `19-`, `22-` |
| Cassie's embryonic modification contrast | `08-`, `22-` |
| The IDF and its champion and challenger | `09-`, `11-`, `22-` |
| The nine arenas, purse and fourth-generation prizes | `09-`, `11-`, `22-` |
| Fjellner, Ascania and the Riptide remark | `11-`, `22-` |
| Broadleaf and Kotetsu test pilots | `09-`, `22-` |
| The insult and Cassie's reply | `22-` |
| Pierce on Arc and Lady Ren | `11-`, `22-` |
| Radecki's unfinished trial | `11-`, `22-` |
| Astra Labs on Luna | `09-`, `22-` |

**What the sweep checked and corrected.**

1. `08-rpg.md` still treated the Comprehensive G-Force Adaptation as a future summer promise. Ch. 144 shows it
   administered with the Brain Flush, so the section now carries both, the week of illness and the absence of a new
   g tolerance figure.
2. `11-` §10 still listed "Does Arc get the G-Force Adaptation" as open. The bullet is now marked settled, with the
   treatment's terms and the missing new rating stated.
3. `11-`'s Shamballa row stopped at ch. 141's announcement. It now carries the ch. 144 IDF framing, the nine arenas,
   the purse and the fourth-generation prizes.
4. `11-`'s 'Mech duels row had no professional circuit. It now identifies the Interstellar Dueling Federation, Pierce's
   three-year championship and Sandoval's 5-0 challenger record.
5. `11-`'s Radecki row said the impeachment was "reaching its conclusion". Ch. 144 has the trial still open with a
   verdict expected by the end of the year; the row now says so.
6. `11-`'s Imperial Palace row had the suite but not the convalescence. It now records Arc's week there and the
   grav-field meal cart.
7. `09-manufacturers.md` had Astra Labs' standing invitation but not its acceptance. The row now records the coming
   Luna visit and the Kestrel-replacement prototype, and the Autenrieth-Fujita, Broadleaf Arms and Kotetsu Sonics rows
   carry their ch. 144 appearances.
8. `19-ai-in-the-story.md` now records Iceni's monitoring, the 03:42 report and its remark about the unfelt
   blood-vessel reinforcement.
9. `22-cast.md` gains Doctor Janet Astruc, Calico Pierce and Estefanía Sandoval, and the existing Arc, Cassie,
   Marlowe, Beecher, Jessica, Fjellner, Ascania, Ogden and Radecki rows carry their ch. 144 detail.
10. Nothing is statted. The chapter gives a purse, a date, a sleep figure and a treatment duration, but no new mech
    loadout or g tolerance number.

**Open, filed where the docs keep them.** No whole item closes. #13 is carried and advanced: Pierce says Fjellner will
need something other than a Riptide for a nine-environment tournament, an environment argument rather than a navy one.
#27 is carried; #4 and #33 are carried; #12 is unchanged. The list remains at 44.

**Open, and where it now lives.**

1. Who the Jendai are, and whether the mind on sub-level two was one — `11-` §10 (carried).

2. What the fourth body is — a mass of about ninety kilograms whose head Jessica reads as a Protoceratops's, seen on
   a grav sensor and able to throw a gravity wave — and whether it is the fourth mind C'rise counted — `11-` §10
   (carried, advanced).

3. What became of Daniel Brantly — ch. 130's memory shows the first human landing and the entity's clumsy first
   contact killing Vogel's husband, then its later use of his face and voice; C'rise's reading is marked — `11-` §10
   (carried, advanced).

4. What Milla Cieszyński caught, with the rash across her face — ch. 135 has her and Lucy Dwyer in medically induced comas on the *Spur Wing*, being prepared for transport off the ship; Cassie calls it a **bacterial infection**, and the cause remains open — `11-` §10 (carried, advanced).

5. Whether Britta Lange is an imperial spy — `11-` §10 (carried).

6. What the psychic event on Bian did, and whether it was organised, accidental or repeatable — `11-` §10 (carried).

7. How many cadets hunted Arc on the Janissary qualification — `12-` §8 (carried).

8. How a 'Mech's unit number is assigned — `12-` §8 (carried).

9. Whether the Janissary's autocannon is the 20 mm revolving mount or the 30 mm rotary — `07-` §9 (carried).

10. Whether Cui Jia stays — `12-` §8 (carried).

11. Whether the Karelia scenario is fiction throughout — `12-` §8 (carried).

12. Why were the uncommitted houses absent from Cassie's homecoming — ch. 135's reception is family and loyalists only; ch. 136 puts **Raul Cardona** in Cressida's sitting room watching the homecoming, so at least the Cardonas are with the rival court. Ch. 140 puts **Mirha Al-Jahalin** in the throne-room crowd, so the Al-Jahalins were represented, while the Kataris and Taiwos remain unexplained — `11-` §10 (carried, advanced).

13. Whose navy fields a Riptide — ch. 136 confirms **Kirste Fjellner** is heir to Karelia and commands her father's ducal guard. Ch. 140 has Fjellner say she qualified with a Riptide while serving under Admiral Wai, so the Alu'kan-only rule is not absolute; ch. 144 has Calico Pierce say she will need something other than a Riptide for a nine-environment tournament, which is an environment argument rather than a navy one; Cal Madine's Alu'kan-carrier rule and the *Galerius* remain a split — `06-` §8 (carried, advanced).

14. Is the Culverin's railgun the 127 mm gun or a second mount — `07-` §9 (carried).

15. When de Ligne joined the Muster platoon, and who cleared her to fly — `12-` §8 (carried).

16. What the three-Outrider scouting squad was called — `12-` §8 (carried).

17. How many Culverin pilots exist — `07-` §9 (carried).

18. Is death root sentient, and does the ban hold — `06-` §8 (carried).

19. The Muster platoon's unnamed pilots — `12-` §8 (carried).

20. Whether first-years are with Salamander Squad — `12-` §8 (carried).

21. Whether the unchassised Medisynth vehicle is Medisynth Pharmaceuticals' — `07-` §9 (carried).

22. Can death root crush a sealed 'Mech — `06-` §8 (carried).

23. Whether the Harriers is the Black Raptor Fleet — `12-` §8 (carried).

24. Whether Nadarajah is a third class (ch. 91), a second class (ch. 110) or "the third year" (ch. 119) — `12-` §8
    (carried).

25. Whether the Pulsar's flying-boom adapter passes its test — `12-` §8 (carried from §96).

26. Whether C'rise stays in the pilot programme — `12-` §8 (carried from §96).

27. Whether Lynn Clarke becomes Cassie's fourth — ch. 135 puts her in front with Jessica as Cassie's escort at the reception, still not joining the detail — `12-` §8 (carried, advanced).

28. The full extent of Jessica Morrow's and Chief Jastrow's injuries — ch. 132 gives Jessica's headache, blurry vision, vertigo and nausea; ch. 133 has her in a wheelchair with her scalp shaved; ch. 134 has her head still bandaged but steadier on her feet; ch. 135 has the bandages off, in front with Lynn, and relieved to be back among the main body; Jastrow's left sleeve is pinned at the memorial — `11-` §10 (carried, advanced).

29. Whether the sensor test confirmed shadow life, or only found a mass — `11-` §10 (carried).

30. Who attacked the academy infirmary, and what the gravity weapon was — ch. 131 confirms the entity was brought
    back from K2-155d and destroyed, but still leaves the infirmary weapon unstated — `11-` §10 (carried, advanced).

31. The callsigns of Badger Two and Three — `12-` §8 (carried).

32. Whether the cornibus on Mount Tlāloqueh is being controlled, and by what — ch. 128 has Marlowe kill it; ch. 130
    finds it dead, no controller shown — `11-` §10 (carried).

33. What the red fractal tracery on Lucy Dwyer and Milla Cieszyński is, and whether their minds can be freed — ch. 131 confirms both are alive and in custody; ch. 135 has them in medically induced comas while what Cassie calls a bacterial infection is treated, and they are being prepared for transport off the *Spur Wing*; Marlowe says only "They're being seen to" — `11-` §10 (carried, advanced).

34. Whether Amity Vogel was directing the work of her own will — ch. 130 has the entity whisper to her in her
    husband's face and voice and instruct her; ch. 131 confirms she did not survive, but does not settle her agency —
    `11-` §10 (carried, advanced).

35. Whether the cordon on Mount Tlāloqueh had eight 'Mechs or seven, and who the third Outrider was — ch. 129 has
    Goddard call it "two full squads of mechs down there now", which reads as eight by the four-machine standard,
    while the named machines still come to seven — `12-` §8 (carried, advanced).

36. Did the pilot Ana Va'ai hit survive, and did either stolen-Tyro pilot eject? — ch. 129 has the railgun spin the
    Tyro and tear an arm off, and one ejection seat is seen — `11-` §10 (new).

37. What happened to Charlotte Sixkiller after the scream dropped her machine — ch. 132 has Rain Makani and Abioye
    Taiwo at the memorial, leaving Charlotte the only one of the five named in ch. 128 still unnamed — `11-` §10
    (carried, advanced).

38. Who destroyed the entity's species — the fleet of many warships and the cylindrical-tank aliens C'rise does not
    recognize — and why? — `06-` §3; `11-` §10 (new).

39. What was the black, crown-topped ship, and how did a mind without a body leave its dead world? — `06-` §3 (new).

40. Did the beacon's signal reach the entity's own kind, and are the hundreds of ships in its memory or vision coming
    to Vidako? — `06-` §3 (new).

41. What is the entity's species, and did any of its kind survive the bombardment? — ch. 131 reports this entity
    destroyed; any others remain open — `06-` §3 (new).

42. Which account of K2-155d's end is right — ch. 93's self-nuclear war or ch. 130's enemy fleet — now that ch. 131
    names K2-155d? — `11-` §2 and §10 (new).

43. What was the carved humanoid with the frill — is it the same being C'rise killed, and what does the frill signify? — ch. 143 shows the confiscated carving and has Intelligence call the match a best guess — `11-` §10 (new).

44. What does the early end of the first semester and the remote work mean for the cadets' qualifications? — ch. 131 sets the terms; ch. 133 confirms the January return and a second ceremony, but not how the remote work or qualifications will run — `11-` §10; `12-` §8 (carried, advanced).
