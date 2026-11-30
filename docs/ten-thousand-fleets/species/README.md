# Species notes — provenance and licence

**Internal design reference. Not for publication. Do not copy into the app, the public site, a build, a release, a
press kit, or any chat or service that keeps what it is sent.**

This folder holds four reference notes on the peoples of *Ten Thousand Fleets*: [Human](human.md),
[Torean](torean.md), [Alu'kan](alukan.md) and [LeShaii](leshii.md). They exist so the rules team can look up a
detail of the setting while writing rules, and so a claim in the rules can be traced to where the setting says it.

## Where the material comes from

- **The setting and all of its content are David Niemitz's.** *Ten Thousand Fleets* — its peoples, worlds, names,
  designs, faiths, languages, story and artwork — is his work, and copyright in it is his. Nothing in this folder
  gives anyone a licence to it.
- **The notes are summaries**, written by the Salvage Rights Archive Team from the serial capture held in the
  private text archive (`10KF/story`, chapters 1–139, captured 2026-11-28), plus the author's chapter notes that
  appear in that capture. The capture itself is not in this repository and must not be added to it.
- **No serial prose is reproduced here.** The notes paraphrase, and cite chapter numbers so a statement can be
  checked against the capture. Names, languages and one- or two-word terms are quoted because a summary cannot
  rename them; whole sentences and paragraphs are not copied.
- **Interpretation is marked.** Each note separates what the story states from what the table inferred. Where the
  text is ambiguous, the note says so rather than inventing an answer.

## The rules of use

1. **Internal only.** These notes may inform rules, data tables and design discussion. They must not be shipped in
   the app bundle, printed in a rulebook, posted on the site, or handed to anyone outside the team.
2. **Do not paste them into shipped code or docs.** In particular, do not move their text into
   `packages/family-ten-thousand-fleets/content/`, the public pages, or any file that the build copies to `dist/`.
   A chapter citation in a comment is fine; a paragraph of setting description is not.
3. **The private archive's rules travel with the material.** It is a private archive: nothing leaves it, extracts
   are not pasted into other repositories, and access is by invitation. These notes are the team's own words, but
   they are derived from that material and inherit the same handling.
4. **Do not treat a note as canon.** It is a reading of chapters 1–139 of a serial that is still being written.
   David may contradict it, and the story after chapter 139 has not been read. Ask him before relying on anything
   marked as an open question.
5. **Keep proposals separate.** Statements marked *proposal* are ours and await playtest; they are not the
   setting's rules and must not be presented as such.

## Licence

The setting, its names and all related material: **© 2026 David Niemitz. All rights reserved.**

These notes as compiled text: **© 2026 Salvage Rights Archive Team, led by Chris Fells. All rights reserved.**
They are not open source and carry no permission to copy, modify, distribute, sublicense or use commercially.
They sit under the same proprietary terms as the Ten Thousand Fleets package (`UNLICENSED`), not the repository
wrapper's Apache-2.0 licence.

If any of these notes is ever to be published, quoted, or shown to David as a deliverable, that is a decision for
him and for Chris Fells in writing, and the text should be rewritten as our own game material first — not lifted
from here.

## What each note covers

| File | Covers |
| --- | --- |
| [human.md](human.md) | Baseline body, genetic engineering, neural lace and AI, Navigators, imperial politics, faith, craft |
| [torean.md](torean.md) | Avian body and crest language, syrinx and tonal speech, fleet surnames, the ark-fleets, food |
| [alukan.md](alukan.md) | Orca-derived colouring and bulk, water, pods and matriarchs, ringworld engineering, the Riptide |
| [leshii.md](leshii.md) | Shell skull, telepathy and its limits, psionic interface and the Pulsar, worlds and refugees |

Each note ends with a chapter index. The pilot traits derived from them are in
`packages/family-ten-thousand-fleets/src/data/pilots.ts` and are listed in
[`../../../packages/family-ten-thousand-fleets/RULES.md`](../../../packages/family-ten-thousand-fleets/RULES.md) §8, all
marked as proposals.
