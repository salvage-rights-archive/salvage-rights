# Ten Thousand Fleets — pilots and crew

Status: proposal, 2026-11-30. The tables are in `packages/family-ten-thousand-fleets/src/data/pilots.ts`; this note
records what the record has to hold and what is still waiting on David Niemitz.

## 1. What every pilot record carries

A pilot is a tabletop record, like a unit. Four things are always present, whether or not the role-playing layer is
in play:

| Field | Meaning |
| --- | --- |
| Name | What the sheet prints; blank means "Unnamed pilot" |
| Race | Which classes this pilot may fly |
| Gunnery | 1 (green) to 6 (elite); the default is 4 |
| Piloting | 1 (green) to 6 (elite); the default is 4 |

The academy's own assessment sheet is the model for the numbers behind those ratings. Ch. 45 shows one on a holo-display:
**Cardiac Health**, **Cognitive Processing Speed**, **Hand Eye Coordination**, **Reflexes**, **Spatial Intelligence** and
**Strength** as percentiles, **G-Force Tolerance (Head to Toe)** in g, then **Genetic Modifications** and
**Qualifications** in plain text. Percentiles are of the cadet cohort, not of humanity.

**External note (Discord, 18 August 2026):** the author's working rule for imperial call signs is the USAF
pattern — after mission qualification and three months at the first duty assignment. He has not fixed whether
the serial will use them, because the cast already carries too many identifiers; this is a design note, not a
chapter statement.

The optional role-playing layer adds **skills** and **edges** on top. It never replaces the base figures, so a table
that ignores the RPG and a table that uses it read the same Gunnery and Piloting numbers off the same sheet.

## 2. Races and what they may fly

Four peoples are named at the Imperial Mech Academy in the serial: Human, Torean, Alu'kan and LeShaii. The names are
canon; the class lists below are the table's reading of the roles those peoples are shown in, so correcting a list is
a data edit in one file.

| Race | Flies | Not |
| --- | --- | --- |
| Human | 'Mech, vehicle, infantry, air, spacecraft | — |
| Torean | 'Mech, air, spacecraft | Vehicles, infantry |
| Alu'kan | 'Mech, vehicle, infantry | Air, spacecraft |
| LeShaii | 'Mech (psionic interface) | Vehicles, infantry, air, spacecraft |

Toreans are bird-descended and feathered; Alu'kan are semi-aquatic and large; LeShaii are crustacean-descended
psychers whose mechs use a psionic interface, and standard neural lace has never been implanted in one of them.

Each people has its own reference note: [Human](species/human.md), [Torean](species/torean.md),
[Alu'kan](species/alukan.md) and [LeShaii](species/leshii.md).

### Racial traits (proposal)

Each people carries one or two traits, printed on the sheet and stored in `pilots.ts`. They are ours, not the
setting's, and they are the first thing to change if playtest disagrees.

| Race | Trait | Effect |
| --- | --- | --- |
| Human | Improviser | Once per game, ignore one point of cover or target-movement modifier on an attack. |
| Human | Cross-trained | Flies every class, and may crew a captured unit of another people without a re-qualification check. |
| Torean | Light Frame | +1 hex of movement when jumping, flying, or changing altitude. |
| Torean | Water-shy | -1 Piloting in deep water or flooded terrain; no deep water without a scenario rule. |
| Alu'kan | Amphibious | No movement or Piloting penalty in water; can stay submerged for a whole scenario. |
| Alu'kan | Bulk | No human-built cockpit or vehicle without a refit; +1 on melee and grapple checks. |
| LeShaii | Mindlink | Shares a sensor lock with one allied unit without a comms check, if the two have fought together. |
| LeShaii | Psionic Interface | No cybernetics or neural lace; psionic-interface mechs only. |

### The Navigator exception

Human Navigators are the one case that breaks "psychic or cybernetic, never both". A Navigator is a Guild bridge
officer who is psychic by nature, and she does not take the neural lace a mech pilot needs, because she is not a mech
pilot: she is crew. The record models this with a `navigator` flag. A Navigator keeps one power, loses any implant,
and is refused a seat by `canPilot`. Marked proposal; it is the smallest change that keeps the rule true to the
story.

The sheet warns when a pilot is seated in a class their race does not fly. It does not refuse the record: a scenario
may put a captured pilot in the wrong cockpit, and the table should be able to write that down.

## 3. Psychics and cybernetics

These are mutually exclusive, because the setting's psychics do not take AI cybernetics.

**External note (Discord, 3 July 2026):** the author says "only C'rise gets newtype visions!" — a limit on
the psychic plot, not a general pilot power.

- **A psychic** has **one power per game**, chosen from the power list. A power is a table action with a stated
  effect, not a points buy. Provisional powers: Telekinesis, Foresight, Mindlink.
- **A cybernetic** adds to a base skill: a targeting eye is +1 Gunnery, a reaction suite is +1 Piloting, a neural jack
  is +1 Gunnery with a sensor lock. The base figure stays on the sheet and the effective figure is shown beside it.
- Choosing a psychic power clears any implant; choosing an implant clears any power. The model enforces this, so an
  illegal combination cannot be saved.
- **Telepathy reaches past a network block, and a jammer stops it.** Ch. 74 is the worked case: the academy has blocked "all messages carried through the school network to your AI", and C'rise reaches Arc anyway — "faintly, as if from a great distance, echoing like voices bouncing in a cavern", some of the echoes in a language Arc does not know, and the effort of focusing "almost hurt". Her instruction is not to fight it: "Just try to let it happen without fighting, and that will make things easier." Against that, a **charged crystal** forces observers away (ch. 74; `07-equipment.md` §1), and it hurts the psychic at the far end. For a game that is a **range band and  Ch. 75 is the bill for the same device, paid by the psychic: C'rise comes out of the women's bathroom with **a paper towel held to her nose**, a nosebleed and a headache, and says "I didn't think anyone here would have the right technology to be able to do that" before asking for "a very dark, very quiet room." So a jammer does not merely block a mindlink; it hurts the mind on the other side, which is a **damage or stress cost** in play, not just a denied action. a jammer** — a mindlink that works across a blocked channel but not into a warded room — and not a line-of-sight power.

Cybernetics are common; psychics are rare. The sheet does not roll for either. If a campaign wants rarity, the RPG
layer is where it belongs.

## 4. The optional role-playing layer

Offered as a full optional integration, not a separate game:

```ts
interface PilotRpg {
  skills: { id: string; name: string; level: number }[];
  edges: string[];
}
```

- **Skills** are named competences (Mech piloting, gunnery, tech, negotiation) with a level. They roll as
  `2D6 + level` against a target the scenario sets; they do not replace Gunnery and Piloting.
- **Edges** are one-line permissions or re-rolls, written on the sheet and spent like a psychic power.
- **Off by default.** A record with no `rpg` key is a legal, complete record. The sheet prints base skills and any
  talent, and nothing about the RPG.

This keeps the tabletop game playable with no RPG book, while letting a campaign use the same sheet when it wants to.

## 5. What the app does now

- The builder saves a design; the record sheet's pilot block edits name, race, Gunnery, Piloting, one psychic power
  and one implant, and saves them with the unit.
- The sheet prints base skills and the effective figure after an implant, plus a warning if the race cannot fly the
  class.
- The play tracker shows the unit and its counters; pilot skill is read from the sheet when a table rolls an attack.

Not built: crew rosters for multi-crew units (a warship's 800 crew are a number on the record, not 800 pilot
records), experience and advancement, and a skill roll interface.

## 6. Open questions for David

1. Do the class lists match his intent? The four names are canon; the class lists are the table's reading of them.
2. What are the setting's psychic powers, and are they one per game or one per turn?
3. Which cybernetics exist, and do any of them have a cost beyond the skill bonus (strain, upkeep, social effect)?
4. Is the RPG integration wanted as a full skill system, or only as named pilots with edges?

**Settled from the capture since this list was written.** Among the Imperium's member races, psychics are the **LeShaii's**: ch. 88 has Cassie say "You're the first race of psychers to ever join the imperium", and the same scene notes nobody is sure "how psychers interact with neural lace". Whether an individual human or Torean ever tests as psychic is not shown.
