# Canon intake — December 2026

**Status:** working note. Uncommitted, not part of the reading order. It records where canon came from and what
it changes, so an update pass has one place to start.

## Where the canon actually lives

Not in the Discord history. The 10,000 Fleets material the setting owner has released came by email.

| Source | Where | What it holds |
| --- | --- | --- |
| Email thread "10KF Battletech port" | `david.niemitz@gmail.com` ↔ `ngcfells@gmail.com`, 23–30 November 2026 | The mech powerscaling rules, verbatim, plus the licence position |
| Guild Mage Discord, Ten Thousand Fleets category | guild `1347634042430029854` | Reader discussion, author answers, one commissioned art preview |
| ↳ `royal-road-discussion` | channel `1509188207466512384` | **10 messages**, all 1 December; author answers in passing ("142&143 are all about upgrades", FTL "first … from Arc's pov in book 3") |
| ↳ `Mech Designs` thread | thread `1560991966102159380` | **8 messages**; design suggestions from readers, not canon |
| ↳ `art` | channel `1490713343525392595` | 11 messages; one image, a commissioned pinup preview |
| ↳ `rr-mistake-and-typos` | channel `1511415300678225940` | **10 messages**, 13 November – 1 December; errata reports |
| ↳ `fan-art` | channel `1522984020173000864` | **2 messages**, 5 July 2026; fan work — out of scope by instruction |
| ↳ `#general` | channel `1347634043071627266` | **10 messages**, 29–30 November: personal chat, a furniture delivery, writing progress. No canon, no licence news |

The Discord has no pinned canon, no canon channel, and no rulebook. Every channel in the category has now been
opened and counted — 10, 8, 11, 10 and 2 messages, plus 10 in `#general` — so the whole server holds roughly
forty messages, most of them social. Nothing there is authoritative except the author's own replies, and those
are fragments. The serial itself (Royal Road, to chapter 143) is the canon; the Discord is commentary on it.

This was checked twice, a day apart, with the page confirmed visible and focused (`document.hidden: false`,
`hasFocus: true`) as well as in the background, so the counts are the server's content and not a loading
artefact.

## Can a machine fight with no pilot in it?

Asked and checked on 1 December. The answer is no, with one documented exception.

- **Canon has AI, and it is always paired.** Iceni (Arc), Lyra (Cassie), Amarok (Marlowe), Aegis (the Imperial
  Guard), Skuld (the academy) and Egeria — who is **Ogden Autenrieth-Fujita's** shackled AI, not a Singularity
  programme (chs. 19, 42, 59; ch. 59 has her named in his character block). Every one of them rides with a human.
  None is cited operating a 'Mech on its own. *This corrects an entry in `11-setting-reference.md`, which had Egeria
  as "the Singularity's control-ship programme" — a guess that the text does not support.*
- **The exception is a control link, and it is canon.** "Singularity remote mechs and control ships" appear together
  in ch. 135; ch. 36 refers to Admiral Nakagami's assault on the Singularity Control Ship *Leyding*; ch. 23 has the
  war turn only "when Admiral Nakagami began targeting Singularity control ships, and eliminating their pilots".
  The pilots are in the ships, which is exactly why killing them matters. A remote mech is therefore not an
  abandoned one. Our *tactical* rule for it (ignores crew criticals, drops 1 AP when the ship dies) stays labelled a
  proposal in `06-threats.md`, but the existence of the machine is not our invention.
- **Everything else is inert.** A 'Mech whose crew has ejected does not move and does not fire. It stays on the
  table as a wreck to be shot at, boarded or recovered. There is no cited instance of a 'Mech picking itself up
  and carrying on, and no AI in the story that inhabits an empty cockpit. The words *unmanned*, *pilotless*,
  *autopilot*, *autonomous* and *lattice* appear **zero times** in chapters 1–140; the vocabulary is neural lace,
  shackled AI, and (ch. 88) an **automated eject system**.

## Two things the same read confirmed

- **The cockpit is in the centre torso.** Ch. 135: "Ana Va'ai dropped her targeting reticule across the center torso
  of a Tyro, directly over the cockpit, and squeezed her trigger." This is the sentence behind David's email rule,
  and it is now cited rather than taken on trust.
- **The sensors are in the head.** Same chapter: a claw "ripped through the head of the Tyro, sending shredded and
  broken pieces of optical sensors, radar equipment, and microphones scattering in every direction."
- **Ejection is hardware, not invention.** Ch. 135 has ejection seats, a cockpit "ejection seat", a Kestrel's
  two-person "ejection pod", and armour blowing off the back of a 'Mech as "an ejection" fires; ch. 88's duel rules
  end a bout when "the automated eject systems in one of your mechs activate".

## What he said — 23 November 2026, verbatim

> So I proceeded from a couple of different assumptions. This is me pulling back the curtain a bit on how I
> powerscale mechs.
>
> 1) I didn't want to deal with tracking points of armor or internal structure while writing. Way too much
> work. Instead I give every weapon an Armor Penetration value (AP) and every piece of armor an Armor Value
> (AV). That way I can simply compare the two values to see whether a given attack will blow through a mech's
> armor, or inflict surface damage. I assume that shots which do not penetrate decrease the AV of armor in that
> location by 0.1 AV with each hit, so repeated bombardment of smaller weapons can eventually wear heavier armor
> away.
>
> 2) Battery is my heat. Not literally, but its the thing that fills the role of ammo for energy weapons and
> other systems. Mechs tend to carry a number of batteries equal to one tenth their weight.
>
> 3) Cockpits are in the center torso, while heads have sensor systems.
>
> 4) Ranges and ammo counts are modelled on real-world examples or extrapolated from them. They're geared to a
> story, not a tabletop game, so the ranges are all way longer than anything in battletech.

## What the 10KF rules already match

| Canon | Our code | Verdict |
| --- | --- | --- |
| Batteries = one tenth of weight | `construction.ts`: `Math.round(design.mass / 10)` | Matches |
| A weapon that fails to penetrate still damages the armour | `combat.ts`: a miss "stresses the armour, lowering that facing's rating" | Matches in kind |
| Energy weapons draw from a battery pool rather than ammunition bins | `contact/cockpit.ts` tracks `batteries.total` against `counters.battery` | Matches |

## What was changed, 1 December 2026

His four rules are now the code's rules, and the repo's own `01-game-design.md` §3 already said so — the
implementation was the outlier.

| Canon | Change | Where |
| --- | --- | --- |
| Non-penetrating hit costs **0.1 AV** in that location | New `ARMOUR_WEAR` constant and `wearArmour()`; a miss now subtracts 0.1, rounded to one decimal so repeated hits cannot drift, and cannot go below zero | `rules/combat.ts`, `rules/mines.ts` |
| **AP** vs **AV**, compared directly | `Weapon.rating` → `Weapon.ap`, `Defence.rating` → `Defence.av`, `effectiveRating` → `effectiveAp`, `totalRating` → `totalAv`, armour caps `maxRating`/`massPerRating` → `maxAv`/`massPerAv`; every WR/DR label in the UI and docs now reads AP/AV | 30 files across `rules/`, `contact/`, `ui/` |
| Cockpit in the **centre torso**, head carries **sensors** | New `rules/locations.ts` maps the cockpit to the centre torso and the sensor suite to the head; a crew critical reports `criticalLocation: "centreTorso"` and a sensor critical `"head"` on both `AttackResult` and `MineTriggerResult` | `rules/locations.ts`, `rules/combat.ts`, `rules/mines.ts` |
| Batteries equal to **one tenth of weight** | Unchanged — already `Math.round(design.mass / 10)` | `rules/construction.ts` |
| Ranges extrapolated from real-world weapons | Not touched in this pass | — |

Two consequences worth knowing:

- **`hitsToOpen` changed shape.** It used to be `AV − AP` because a hit took a whole point. It is now ten times
  that gap, capped at zero: a light laser (AP 4) against a Tyro's front (AV 5) needs ten wearing hits before the
  eleventh gets through, where it used to need one. `hitsToKill` for that facing moves from 4 to 13. The playtest
  table in `RulesPage` reads from the same function, so it moved with it.
- **Documentation that claimed a point per hit was corrected**, including the worked example in
  `16-first-person.md` (`four bursts` of rifle fire taking a Tyro's front from 5 to 1 is now forty) and the
  squad-weapons note in `07-equipment.md`.

## Author notes from Discord (June–October 2026)

The `#royal-road-discussion` channel was captured on 4 December 2026: 2,961 posts from 26 authors, 1 June to
3 October. The author posted 138 times. These are **commentary, not chapter canon**. Where a note settles a design
point it is also wired into the reference and marked **External note (Discord, date)**; the quotations are his
Discord text, not story prose.

| Date | Author's note | Where wired |
| --- | --- | --- |
| 2 June | Four-legged 'Mechs are possible, but "would have increased tendency to causing problems with body dysmorphia" | `12-` |
| 3 June | The AS-3 Leviathan is "if the Kestrel is a fighter, this is a bomber… a zero-g fire support/ship killer", the largest 'Mech, playing the Culverin's role in space | `12-` |
| 10 June | "about seven villains", all but one already mentioned | `06-` |
| 22 June | Arc and Teo "had been playing for years"; a discarded alternate chapter one opened on them playing when news of his sister's ship arrived | `22-` |
| 26 June | Chassis code: a role letter (A/D/F/R/T/S/Y) plus generation; the R-2 Skiritai was replaced by the R-3 Outrider; the first generation was built during the Singularity War, the second after it | `12-` |
| 26 June | The Singularity and the Imperium split sixty years ago and share the history before that | `12-` |
| 26 June | A full battery runs "240 hours, theoretically, or 10 imperial standard days" on an infinite plane | `07-` |
| 26 June and 9 September | Singularity combat cybernetics; an AI could "take over a security guard's body and pilot it after they lost consciousness" | `19-`; `06-` |
| 3 July | "only C'rise gets newtype visions!" | `05-` |
| 18 August | Imperial call signs follow the USAF pattern — after mission qualification and three months on station; the author has not fixed whether the story will use them | `05-` |
| 19 August | He wants a scene using Vidakan wildlife against an enemy | `13-` |
| 28 August | Toreans have a cloaca; males have penises, "like some species of duck"; possibly progenitor DNA manipulation | `species/torean.md` |
| 8 September | Only the emperor may hold an unaltered Solaris name; two generations of his descendants may hyphenate; once the name is gone the line is ineligible for election unless someone in it is elected | `11-` |
| 11 September | Quad 'Mechs: "there's a lot to be said for quad mechs… I think it would be fun to have one at some point" | `12-` |
| 21 September | He should adjust Milla's line and may need to state total marine numbers; "recruiting an additional half a million marines" implies several million already in service | Recorded here only |

**Ace designation, reported 4 December 2026.** The author's Discord answer defines an ace as **five confirmed
enemy 'Mech kills**. The capture uses the title but never states the threshold; the definition is wired into
`07-` §10 and `21-` §69.

**Not treated as setting:** the writing-process posts (Patreon lead, chapter schedules, naming worries, reader
replies), the personal posts, and the design suggestions from readers in the separate `Mech Designs` thread.

## Still outstanding

1. **AP and AV values.** He has them: "I've got the publicly available mech files and they have everything but
   AP and AV, which I keep separate." Our request for "the AP/AV values, even as a spreadsheet, notes, or a
   sample of a few units" (30 November) is unanswered. Without them the mechanic can be modelled but no unit
   can be statted.
2. **Licence.** His answer, 30 November: "Anything involving licenses is going to be a conversation with my
   agent. Good news is I was going to talk to him today anyway!" Nothing since. `THIRD_PARTY.md` still records
   no licence for the fiction, only the HYG star catalogue.
3. **Art.** Nothing he drew himself is posted in the server. The single image in `#art` is his own post of a
   **cropped pinup preview** described as "the first piece of Jessica Morrow we have. Art by u/eroticrex, who
   will be doing a total of three pieces for us" — commissioned third-party work, adult in nature. It was not
   downloaded, and must not enter this repository: the artist holds the copyright, not the setting owner, there
   is no licence row we could honestly write, and the content is unsuitable for a public repo that ships to
   schools.
4. **Older history in the Ten Thousand Fleets channels.** Reachable content is only the tail: ten messages in
   `#royal-road-discussion`, all from 1 December, and ten in `#rr-mistake-and-typos` from 13 November. What was
   tried, and what each did: wheel input times out in the browser panel in both directions; PageUp, Home and
   ArrowUp return success but usually do not move the list; setting `scrollTop` to the top does move it but the
   client never fetches older messages. On Guild Mage's own `#royal-road-discussion` the view held 10 messages,
   oldest 15 July, before the tab was brought to the front and PageUp pressed, and 31 messages, oldest 20 June,
   when it was read afterwards. Whether the key press or the reveal caused that reload was not established, so
   no claim is made here about PageUp loading history. Anything before 13 November may need asking for, the same
   way the canon itself was.

   Channel IDs date the category: `#royal-road-discussion` 27 May 2026, `#rr-mistake-and-typos` 2 June 2026,
   `#fan-art` 4 July 2026, `#art` 6 April 2026, the `Mech Designs` thread 17 October 2026. Ten messages in a
   channel that has existed since May means either the server owner clears history or the fetch is refused
   server-side — it does not mean the community said nothing for six months. `READ_MESSAGE_HISTORY` is granted to
   the archive account (permission bit 15), so this is not a missing-permission problem on our side.

## Errata — `rr-mistake-and-typos`, 13 November to 1 December

Readers reporting typos is the most useful canon signal in the server: it shows what the text actually says.
The ten messages currently reachable:

| Chapter | Reported |
| --- | --- |
| 128 | "teeth barred" → "bared" |
| 133 | "walked he and Cassie into" → "walked him into" |
| 134 | "Bu the time we do" → "By" |
| 135 | "her Island was immediately set upon" → "Isla"; plus a fuller rewrite suggestion for the paragraph |
| 138 | "has had political calculus … drilled into her head" → "had had"; "as of August you were Shaii'veth personally" → "were at Shaii'veth" |
| 139 | "they just part the damned things in orbit" → "park" |
| 141 | "either imperial, or Imperium" — disputed: "Shouldn't be Imperium, the full name is Imperium Stellarum, unless it's being treated like 'United States'?" |

Setting facts visible in those corrections, which our docs should agree with:

- The empire's full name is **Imperium Stellarum**; "Imperium" is the short form, used like "the United States".
- Mechs are counted in **generations** — "front-line fourth-generation mechs" is the phrase from chapter 141.
- Cassie's mother is **Cordelia Anne Sabran-Solaris**, wife of **Altair**; Cassie and Orion are siblings; **Isla**
  is a sister, and **Célestin**, **Uncle Jack** and **Uncle Lee** are family. **Marlowe** is a separate thread.
- **Shaii'veth** is a title held personally.

## Reader suggestions, for completeness

The `Mech Designs` thread contains proposals from readers — a mine-laying backpack for Outriders, and
mech-to-mech docking ports for space-capable mechs to share power or life support in an emergency. These are
fan suggestions, not canon. Do not present them as setting material.
