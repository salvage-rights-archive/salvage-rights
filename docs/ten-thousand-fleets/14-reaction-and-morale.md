# Reaction and morale

Status: **built, 2026-11-30.** Code: `packages/family-ten-thousand-fleets/src/rules/morale.ts` and its test;
`rules/encounter.ts` for the RPG, `data/counters.ts` and the Play page for Tacticalis.

## Why one procedure

`13-flora-and-fauna.md` recorded the gap plainly: every creature fought to the last Wound, and a reaction
roll would suit the herd animals first. Tacticalis had the same hole from the other direction. Suppression
already asked for a morale check at 8 + damage, the Na'xir and the Singularity's remote frames were written
as never checking, and nothing resolved either. Nerve now has one table and one check, and the two games
use them at their own scale.

## Reaction

Roll 2D6 + modifiers before the first shot. The result says how the other side opens; it does not decide for
the table.

| Total | Band     | What it does                                            |
| ----- | -------- | ------------------------------------------------------- |
| 2–3   | Hostile  | They mean to fight. Roll initiative; there is no parley. |
| 4–5   | Closes   | They come on, testing you, but do not strike this turn.  |
| 6–8   | Watches  | They hold and wait for you to move first.               |
| 9–10  | Withdraws| They give ground and look for a way out.                |
| 11–12 | Ignores  | They have no interest in you and go about their business.|

Modifiers: green −1, regular 0, veteran +1, elite +2; outnumbered −2; already wounded −1; a parley +2.

- **Tacticalis.** The Play page rolls first contact for the opposing force and prints the band. A party that
  was watching, withdrawing or ignoring is provoked by the first shot; the tracker records the stance and
  the shot turns it hostile.
- **RPG.** `rollEncounterReaction` stores the roll and stance on the encounter. A watching, withdrawing or
  ignoring group does not strike back until the player attacks. When the band is withdraws or ignores, the
  campaign offers **Let them go**, which settles the scene on its success outcome without a fight.

## Morale

A check is **2D6 + quality against 8 + pressure**. Quality is the unit's own: green −1, regular 0,
veteran +1, elite +2.

| Pressure            | Value |
| ------------------- | ----- |
| Suppression weapon  | its damage |
| --- | --- |
| First casualty      | 0 |
| Half the group down | +2 |
| A bad turn          | +1 |

| State   | Effect                                                                 |
| ------- | ---------------------------------------------------------------------- |
| Steady  | Holds its ground and fires normally.                                    |
| Shaken  | One less on attacks, may not advance; a later success rallies it.      |
| Broken  | Quits the field and does not rally this game; remove it from the fight.|

A success steadies a shaken unit. A failure by 1 or 2 shakes it; a failure by 3 or more breaks it. A broken
unit stays broken for the rest of the game, however well it later rolls. In the RPG, a shaken creature takes
one less on its attacks (the character's target number rises by 1) and a broken one is marked **fled**: it is
neither a target nor a threat, and the encounter is won when nothing is left standing or willing to fight.

The Na'xir, the Singularity's remote frames, the death root and the pale lichen do not check. A threat trait
`no-morale` says so in the data; the bestiary's flora and xeno entries carry a large positive morale modifier
instead, because a colony that cannot leave the ground has nothing to run to.

### Creature modifiers

Added to the reaction roll and to the first-casualty morale check respectively.

| Creature        | Reaction | Morale | Why |
| --------------- | -------- | ------ | --- |
| Death root      | −4       | +4     | Rooted colony; no reaction to give, nothing to break |
| Spiked terror   | +3       | +2     | Apex predator; stands while it can |
| Vidakan tree cat | +2      | +2     | Ambush predator; drops from the canopy and stands |
| Zombie flies    | +2       | +3     | A swarm with one appetite |
| Leatherback     | −2       | −1     | Herd animal; spooks and goes |
| Old Crook Tooth | +2       | +2     | Named estuary predator; does not give ground |
| Pale lichen     | −4       | +4     | Not an actor |
| Shadow-life     | 0        | +3     | Alien hazard; no fear to break |
| Coral fish      | −3       | −2     | Shoal fish; flees |
| Snarl vine      | −3       | +3     | Plant; no reaction, nothing to break |
| Calle Infierno ganger | 0  | 0      | Street crew; holds while the numbers are with it |
| Rival cadet     | 0        | 0      | Fights for rank, not for a kill |

The numbers are ours; the behaviour is the capture's. `13-flora-and-fauna.md` and each bestiary entry carry
the chapter citations. There is no mole-rat entry: "mole rat" is the academy's slang for a first-year cadet
whose head is shaved for the neural lace (chs 17, 29, 89), and the only literal one in the serial is a novelty toy
(ch. 46). The city modifiers cover Calle Infierno gangers and cadet fights, not fauna.

## Where it shows

- **Play page** (`/ten-thousand-fleets/tacticalis/play`): a phase stepper (Command, Movement, Attack, End),
  a 2D6 tray, first contact, morale pressure, and a per-unit nerve badge with a check button. Nerve is saved
  with the play record; a record saved before this change loads as steady.
- **RPG campaign** (`/rpg/campaign`): reaction roll and stance in the fight, fled and shaken markers on the
  creatures, and **Let them go** when the other side is already leaving.
- **Bestiary** (`/rpg/bestiary`): reaction and morale modifiers printed on every entry.
- **Rules pages**: the tables and procedures on `/tacticalis/rules` and `/rpg/rules`.

## Not modelled

- Command radius, supply, and the morale of a formation beyond its own unit.
- Vehicle crew shock separate from the unit's nerve; a tank and its crew share one state.
- Political morale: a house's willingness to keep a contract is a scenario matter, not a die.
- Rallying a broken unit inside the same game. It is a deliberate one-way door.
