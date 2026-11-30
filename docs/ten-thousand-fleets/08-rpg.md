# Ten Thousand Fleets — roleplaying game

Status: **first build, 2026-11-30**. The roleplaying game is a second game in the Ten Thousand Fleets
family, published beside Tacticalis in the same tile (`/ten-thousand-fleets/rpg/…`). The code is
`packages/family-ten-thousand-fleets/src/data/rpg.ts` with the pages in `src/ui/Rpg*Page.tsx`; this
note is the design record behind those numbers. Every figure here is **proposal** and awaits playtest.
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

## 2. The human baseline

| Characteristic | Human | Covers |
| --- | --- | --- |
| Fitness | 3 | Wind, strength, and the ability to take a hit |
| Agility | 3 | Balance, reflexes, and fine control |
| Intellect | 3 | Memory, analysis, and technical work |
| Presence | 3 | Command, persuasion, and force of personality |
| Resolve | 3 | Nerve, focus, and resistance to fear |
| Perception | 3 | Awareness, senses, and reading a situation |

With no training a check averages 10, which clears a routine task (8) more often than not. That is
deliberate: a starting character should feel competent at ordinary work and stretched at hard work.

## 3. Racial modifiers

| People | Fitness | Agility | Intellect | Presence | Resolve | Perception | Why |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Human | — | — | — | — | — | — | Baseline; +1 skill point instead |
| Torean | −1 | +2 | — | — | — | — | Light-boned, fast, born to fly; canon gives them reflexes and spatial sense ahead of a human's |
| Alu'kan | +2 | −1 | — | — | — | — | Large, powerful, semi-aquatic; canon has them flying mechs and ground vehicles, not aircraft |
| LeShaii | −1 | — | — | +1 | — | +1 | A mind that touches yours is hard to ignore; the shell is not built for a human fight |

Each non-human people is one point up overall, which is small enough that a bad roll still decides a
scene. The LeShaii Presence bonus is the one that needs watching in playtest: it feeds Psi.

## 4. Derived figures

Computed from the characteristics, never stored, so a sheet cannot disagree with itself.

| Figure | Formula | Human |
| --- | --- | --- |
| Wounds | 6 + Fitness × 2 | 12 |
| Composure | 4 + Resolve × 2 | 10 |
| Initiative | Agility + Perception | 6 |
| Move | 3 + Agility hexes | 6 |
| Defence | 8 + Agility | 11 |
| Load | Fitness × 10 kg | 30 |
| Psi | Presence + Resolve (LeShaii only) | — |

Wounds and Composure are two tracks on purpose: a character can be talked out of a fight before being
shot out of one, which suits a setting where boarding actions and bridge confrontations matter as much
as mech duels.

## 5. Creation

- **Characteristics.** 4 points to spend, no characteristic above 6, none below the people's base.
- **Skills.** 4 points (5 for a human), no skill above 2 at the start, plus the background's skill at 1
  for free. Skill ratings run 0–3 after advancement.
- **Backgrounds.** Academy cadet (Pilot), Marine (Shooting), Corpsman (Medicine), Technician (Tech),
  Fleet officer (Command), Scout (Survival), Imperial noble (Persuade).
- **Racial edges.** The same proposal traits the tabletop pilots carry — Torean Light Frame and
  Water-shy, Alu'kan Amphibious and Bulk, LeShaii Mindlink and Psionic Interface, human Improviser and
  Cross-trained — appear on the character card unchanged.

## 6. Skills

| Skill | Characteristic | Skill | Characteristic |
| --- | --- | --- | --- |
| Athletics | Fitness | Medicine | Intellect |
| Melee | Fitness | Command | Presence |
| Stealth | Agility | Persuade | Presence |
| Shooting | Agility | Insight | Perception |
| Pilot | Agility | Survival | Perception |
| Tech | Intellect | Willpower | Resolve |

## 7. Psychics

Every LeShaii is a psycher: a Psi figure (Presence + Resolve) and one power per game. The three
provisional powers in Tacticalis — Telekinesis, Foresight, and Mindlink — are the starting list. Humans have no
psychic characteristic; a human Navigator is a scenario role and an exception, not a normal character.
Psi spending is the least-tested part of this draft.

## 8. What is not built yet

- **Advancement.** Intended: a few points at the end of a session, spent on a skill or a
  characteristic, with the derived figures moving on their own.
- **Saving a roster.** The creator builds and prints one character at a time; persistence is next.
- **Combat detail.** Wounds, Composure, and Psi need their own section once playtest says how lethal
  the tabletop conversion should be.
- **Gear.** [`07-equipment.md`](07-equipment.md) lists what exists in the story; none of it is priced
  for characters yet.

## 9. Open questions for David

1. Does he want the RPG to sit this close to Tacticalis, or as a separate game with its own book?
2. Are the four peoples' modifiers right — especially Torean Agility +2 and LeShaii Presence +1?
3. Should psychics spend from Composure, Psi, or a separate pool per scene?
4. Is a human Navigator a valid player character, or only an NPC post?
