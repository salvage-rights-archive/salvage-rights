# 19 · The simulations, and how our play compares

The academy's simulator scenes are the closest thing the serial has to a tabletop session, and they are unusually
detailed. This file records what a simulation is and is not in the story (chs. 22–88, 135), then compares it with
what `ui/PlayPage.tsx` actually does. Where we differ, it says whether that is a decision or a gap.

## 1. The room and the kit
- **Training modules.** The Tyro's first module is a level stretch of grassland with a ridge and a brook, and an Outrider's thrusters set the grass smoking (ch. 97).

- **Simulator hall, Bachman Training Center.** Two sunken bays three metres below a central catwalk, "lines of
  simulator pods extended, one after the other, to either side, every one attended by a corpsman from the
  infirmary" (ch. 23).
- **Pods** are spheres open at the back, a pilot's seat inside, five-point harness, flat screen on a stalk, control
  sticks with the left trigger on autocannons and the right on lasers (chs. 23, 24, 31).
- **Corpsman monitoring** before, during and after connection, with an emergency disconnect for irregularities
  (ch. 23); the first connection of the year is monitored as a matter of course (ch. 135). Libby tells the class
  that fewer than **one percent** of candidates have trouble connecting; Iceni, who has the records, says the true
  rate is **0.49 percent** — one cadet in two hundred (ch. 23).
- **Pods are networked.** Two cadets fight each other across pods over comms (ch. 36); a squad of four shares a
  scenario (ch. 73).
- **Booking.** An upperclassman who has tested out on both the **Tyro and the Janissary** may sign up for simulator
  time without an instructor's permission, and may extend that privilege to underclassmen — no regulation forbids it
  (ch. 36: Vijay Iyer does exactly this for Arc). Open pods are scarce, so what people get are early mornings and late
  evenings, in **two-hour blocks**.
- **The holo-tank.** Applied Tactics and Simulations is a different room and a different kind of simulation: a
  half-sphere taking up nearly a third of the war studies building, with a balcony a third of the way up the dome,
  four rows of seats and a bank of control panels. Skuld builds the scenarios from the fleet's engagement records
  since unification and from classified blueprints, plays some out as a class and hands others to cadets
  individually, and matches cadets against each other (ch. 54).

## 2. What a session looks like

1. **Brief.** The instructor or the referee AI states the mission and the forces: Skuld gives Arc "the same troops
   and equipment as the field commander was given… facing the same forces, with only the information our ground
   commanders actually had" (ch. 55). Kekoa: "Each squad will be deployed to a simulated island. Your goal will be
   to protect the designated facility… I've removed the standard long-range missiles from your designated enemy"
   (ch. 73).
2. **Countdown.** "Thirty seconds until the scenario begins… Your task is to defend the landing strip, repair and
   refuel facilities" — with the objective marked on the map (ch. 73).
3. **Play.** Fully immersed: the cadet sees from the 'Mech's optics, with a wireframe damage display, battery
   percentage, ammunition counts, a targeting reticule and an overhead map at the edges of vision (chs. 24, 31, 48).
4. **The first session's course**, in the order the training programme sets it: flat meadow with a waypoint, then
   uphill and downhill, then boulders, then a lakeshore where the sand gives way under the feet (ch. 24). The
   training Tyro carries **no weapons at all**, shoulder hardpoints included, and the cadet's first task is to stand
   up. Falling damages armour by location — the story's example is a fall that ruins **6 percent** of the right arm's
   RSiNC plating for **3 percent** of effective torso armour and **4 percent** on the right leg — and the programme
   resets the machine once the damage stops it walking (ch. 24).
5. **Debrief and score.** Skuld appears at the end and gives the score immediately (ch. 80). Objectives decide it, not
   kills: Arc says of the Na'xir probe, "we didn't destroy the hive, but that wasn't the point… we did that. We beat
   the initial scouting patrol, then beat the response team, and got eyes on both the hive and the oxygen generating
   vines" (ch. 56).

**The ch. 36 duel, as a worked example.** Two pods, one cadet each, two hundred metres apart in native Vidakan jungle:
canopy overhead, a ravine with a river in it, death root spilling over the edge, tree cats thrown in and spiked
terrors held back for a later run. Cassie's Tyro drops off Iceni's radar entirely when she uses the riverbed as a
trench — canopy degrades radar and the ravine takes her out of it — and she finishes with a plasma blade driven into
the centre torso. Cassie asked for a blade for each of them, and Iyer approved it. The lesson the chapter draws is not
tactical: Arc can read what she is doing and still cannot move the machine fast enough to answer it, which is the gap
between years of practice and none.

**A cadet-run match** (ch. 57). No instructor: two upperclassman-free pods, a third cadet at the flat-screen fixed between them setting the terrain — "I'll set you up for the lunar surface" — and counting the match down, and the opponent's voice coming over the comm between pods to ask whether he is ready. The simulator asks "Preferred loadout?" once the pilot is in the seat, and the answer is expected to be close to the real machine. Arc keeps to a **Tyro** on purpose, with Natalie's thruster modification and anti-missile turrets in place of the autocannons, until the *Honorius* has left orbit — because the hall is a public room and he does not want Radecki learning that Cassie has offered him a Kestrel.

## 3. What a simulation can do

| Capability | Evidence | Chapter |
| --- | --- | --- |
| Full sensory substitution — the 'Mech's body becomes yours | "he was a pounding heartbeat… thirty-five tons of electronics"; disconnecting is "just as jarring" | 24, 135 |
| Change terrain mid-scenario | "the simulation shimmered. Wide, sweeping plains… faded out of existence, to be replaced by the thick trunks of native Vidakan trees" | 36 |
| Run historical scenarios with only the information the commander had | Admiral Wai's ground-probe; "only the information our ground commanders actually had" | 55 |
| Freeze, rewind, slow motion, fast forward | "Freeze simulation… Back up and play that again for me at one-tenth speed"; "fast forward this simulation to the first point of contact" | 55, 56 |
| Reset and retry, unlimited between classes | "you may also reset from the beginning as many times as you would like, between now and the end of the class" | 55 |
| Score each attempt and compare times | "the score earned in your single attempt will stand"; Kievit "had a much faster time… as fast as any time I'm aware of, counting fleet war-games" | 80, 56 |
| Accommodate a custom machine and fudged physics | a Culverin given a Kestrel's missile load and "unlimited ammunition"; "while it's useful for a simulation to obey the laws of physics, it isn't strictly speaking necessary" | 48 |
| Test a loadout before touching the hangar | "a lot less time consuming to test out a different weapons loadout in a sim… before ever picking a wrench up" | 48 |
| Oppose cadets with cadets, or with scripted enemies | "Pairs or teams of cadets were set against simulated opponents, or even against each other" | 62 |
| Throw any threat the Imperium might meet | New combat data from the **LeShaii front** arrives "seemingly every week or two", and DeVault and Skuld run the class against **Singularity mechs, xenobeasts, pirates with jury-rigged guns on out-of-date mechs, and a rebellious duke's personal guard** — the duke left deliberately vague, his machines painted in colours matching no existing noble family Ch. 99 is Kievit asking for the next thing to be modelled — "We need to see if Skuld can start modelling LeShaii mechs in our sims" — on the reasoning that a telepathic comms net is "like an entire comm network that isn't vulnerable to EMPs", with Arc's "When we get back" as the only answer the chapter gives. Ch. 107 fills in the menu for the year's practicum: pirates, **Singularity remote mechs and control ships**, the Na'xir again, and one scenario whose answer is "an entire squad of Culverins loaded with ground to air missile defense systems" against a fictional **Commander Frost** nuking cities — every run ending in a debrief where the class says what worked and what did not, with Arc and Kievit usually at the top and not always | 79, 99, 107 |
| Score a scenario by the civilians saved, not the units kept | The applied-tactics final (ch. 80) converts the percentage of New Toledo's population evacuated straight into the grade — 6,700 people to the point, 435,500 for the lowest pass — and awards nothing for the city or the force. Arc spends every mech and two hundred and fifty soldiers to reach 92 per cent, and the exam calls it a 92 | 80 |
| Referee the rules | Skuld refuses a loadout change that would give an unfair advantage; grants it once the default scenario is beaten | 56 |
| End itself on a condition | "The simulation has determined that we are taking on water… Simulation ending" | 73 |
| Zero-g, low-g and drop scenarios | Chel at "just under one sixth of a g"; simulated air drops with detachable thruster packs | 48, 58 |
| Adjudicate a live test in training mode | Ch. 109: paint shells and low-power lasers, a plasma accelerator "completely simulated", damage scored as systems shutting down — "one of his four shoulder-mounted lasers grayed out" — a defeated machine switching off "until the end of the test", and the feed edited twice, the green paint first and then the simulated wreck | 109 |

## 4. What a simulation cannot do

| Limit | Evidence | Chapter |
| --- | --- | --- |
| Replace the real machine | "There was a weight to the Tyro that any computer, no matter how good, couldn't entirely fake"; the sim "just didn't do justice to an actual mech" | 76, 62 |
| Let the AI fight | the fire prohibition holds inside the sim too — "An AI cannot make the decision to fire a weapon" | 31 |
| Give an exam attempt twice | "You will run the simulation once, and once only. The score earned in your single attempt will stand" | 80 |
| Let the AI help in an exam | "I am explicitly forbidden from offering you any aid during your examinations" | 80 |
| Model everything about a pilot | C'rise's pod adds "points of interaction to the default scenario… It isn't quite the same as real life" | 73 |
| Work without concessions for the unmodified | "The basic sims automate a lot of things for people who don't have neural lace… Balance, for one thing" | 23 |
| Kill anyone | "It was a simulation, and none of these soldiers were real" | 56 |

## 5. Tacticalis is canon, and it is the game we are building

Ch. 54, the first session of DeVault's **Applied Tactics and Simulations** practicum in the war studies holo-tank: tactical simulations "are widely considered to have been invented almost
eleven-hundred years ago, in the long defunct nation-state of Prussia… Some of the earliest iterations used grids of
squares, and later hexagons or rulers. There might be a referee, for double blind rules, or dice to simulate random
chance. Many of you may even be familiar with **Tacticalis, the wargame sponsored by the emperor himself**. We have
two tournament winners with us here this morning."

So the tabletop game in the setting is hex-based, diced, refereed, and played for score. That is what `PlayPage`
implements.

**And DeVault then rejects it.** "This, however, is not Tacticalis. That is a game. A very useful game, as both a
propaganda piece and a manner of identifying talented minds, but a game nevertheless." The practicum will not
"abstract the capabilities of our troops and our war machines into easily-digestible bites", and cadets will not
"memorize a list of terrain modifiers and penalties, or manipulate the morale systems" — the line that makes Arc
wince, because it is the game he won. Canon therefore holds both positions at once: the emperor's game is how talent
is found and the public is sold the war, and it is not how officers are trained. Our `PlayPage` is Tacticalis, by
design, which is the thing DeVault is arguing against in the fiction. Worth knowing before anyone calls the tabletop
"the academy simulator": they are different instruments with different jobs.

**The competitive scene, as ch. 94 shows it.** Tacticalis is played for standing, not just for marks: that year's
tournament was won by **Charles Zhèng**, who took it with "that new Na'xir army list - mostly cause everyone else
didn't know how to deal with it", and went on to the fleet academy on Luna. At Vidako the game is a small, fierce
circle — Kievit Red Crest sets a map table up in a study room and loans armies to anyone who arrives without one,
and with Christina Fortin out of the practicum she reckons Arc is her only competition "besides Skuld and DeVault".
The academy will not let an AI run the game for them: her request to hook Skuld into the holoprojectors was turned
down. For a table, that is the useful shape — a public game with a ranking, played in rooms, refereed by people.

**The table itself, as ch. 107 shows it.** This is the only chapter in the sweep with a game played on the page, and
it separates the two instruments cleanly: DeVault's practicum runs in **holo tanks**, and Kievit's is painted
figures on a map table. Arc brings the two miniatures he owns — **Beecher Red Crest's Blood Hawk** and
**Commandant Marlowe's Revenant Wolf** — and fills the rest of his force from her collection of **Pronghorn**
marines, while she builds "the nastiest Na'xir swarm she could" out of the newly released models. Two details
matter for a table. Fliers stand on "short poles of clear plastic, holding them up about two inches off their
bases", which is an exact and cheap answer to altitude. And the swarm's air arrives under a rule called **Deep
Strike**: the unit is held off the table and placed on a later turn, "probably right in the middle of Arc's
formation", which Kievit does not deny — "These things drop down out of the sky in like giant seed pods or
something. I'm going to be as brutal with it as I can be." Vee's objection is that this is not fair, and the answer
is that it is not meant to be. The game is also the social occasion ch. 94 implies: the RA's room, snacks from the
commissary or take-out from down in The Valley, friends around the table, and Natalie's judgement that two
tournament winners head to head "could probably post this somewhere and get about a billion views."

## 6. How our play compares

| Canon feature | Ours | Status |
| --- | --- | --- |
| Hexes and rulers | Hex grid, `rules/hex.ts`, ranges in hexes | **Match** |
| Dice for chance | `rules/dice.ts`, one roll per attack, morale and critical | **Match** |
| A referee | none; the table referees itself | **Gap** (deliberate: no software adjudicator) |
| Double-blind rules | line of sight and cover only; both sides visible on one screen | **Gap** |
| A stated mission and objectives | scenario brief: budget, deployment, objectives list | **Match** |
| A turn limit, and a call when time is up | `scenario.turnLimit`; "Time is up. Check the objectives and call the winner." | **Match** |
| A score after the attempt | **added 1 December**: a debrief line under the objectives — objectives met, turns spent, hulls lost, and the verdict | **Match, new** |
| Speed as the tiebreak | turns spent are reported against the limit; nothing ranks two runs | **Partial** |
| Survivors as the measure | hulls lost are counted (destroyed or abandoned); no civilian or objective-value conversion | **Partial** |
| Freeze, rewind, slow motion | none — a table cannot rewind | **N/A** |
| Reset and retry | none; the log records one run | **Gap** (a deliberate one: our log is the record) |
| Custom loadouts, fudged physics | the builder and the scenario budget already allow custom machines | **Match** |
| AI refusing to fire | the AI is a tracker, not a combatant; every shot is a human decision at the table | **Match in spirit** |
| Squad call signs and comms | none, though canon fixes the shape: **Mole Rat Actual** for every cadet taking the qualification trial (chs 29, 76) and **Sparrow Hawk Actual** for the patrol covering the course, whose orders the testing cadet follows in an emergency (ch. 76) | **Gap** (deliberate: a table has no comms net) |

The one behaviour we now share with canon that we did not before is the **debrief**: `rules/debrief.ts` reads the
result off the table the way Skuld does — objectives first, then turns, then losses — and prints one line, with the
same refusal to soften a result once the attempt is over.

## 7. Deliberate differences

Two canonical behaviours are left out on purpose, and it is worth writing down why:

- **No reset.** Canon's classroom lets a cadet run a scenario twenty times; its exams allow one attempt. We cannot
  tell which a given table is doing, and a reset button on a live battle log invites erasing a real game. If a group
  wants the exam rule, the debrief line already says the score stands.
- **No referee AI.** Skuld is a character, not a rule. Putting adjudication in the app would mean the app overruling
  the table on line of sight, cover or a disputed arc — exactly the arguments the game is for.

If either should change, it needs a decision from the setting's owner about what a tournament game is scored on —
the serial gives the shape (objectives, time, survivors) but never a points table.
