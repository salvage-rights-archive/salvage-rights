# Third-party notices

This register is for **creative content** — art, text, rules, data, maps, and similar material — that we
use under someone else's license. Third-party code packages are listed in the build's generated
`third-party-notices.txt`; this file does not replace that.

## Register

| Component | Path | Material | Author | License | Source | Changes |
| --- | --- | --- | --- | --- | --- | --- |
| Pleiades Mechworks homebrew | `packages/family-battletech/src/data/pleiades-mechworks.ts`, `pleiades-designs.ts`, `pleiades-suits.ts`, `pleiades-books.ts`; the fluff is `site/pleiades.json` in [the Dig Digests](https://github.com/salvage-rights-archive/salvage-rights-dig-digests) | Equipment figures and ready-made designs from the r/NormalBattletech posts by u/PleiadesMechworks: improved lasers, PPC and autocannons, the Autocannon/12 and its ammunition, the vehicle-mounted recoilless rifle, the "Personal" ECM suite, the Advanced Ammunition Feed, the Blue Saviour Dispersion Field, the Alcyone Targeting System, boosted autocannon rounds, Spitfire and Beehive LRMs, the Recon Drone, the Light and Rotary Autocannons, the pilot suit cockpit, and 37 'Mechs, 6 vehicles and 2 battle armor suits as record-sheet designs | PleiadesMechworks (Reddit), with the Salvage Rights Archive Team for the rules work and any figure a post leaves out | CC BY-NC 4.0 | <https://www.reddit.com/r/NormalBattletech/> | Game figures, and the author's fluff quoted word for word with a link to each post's data format, one source per post at page 1; undated items carry an inferred year; no art copied. Designs keep each sheet's printed figures and carry a note where a construction check fails. Credit and licence text in `packages/family-battletech/src/data/NOTICE.md`. Non-commercial: stays in the BattleTech family only. |

## Adding an entry

Record:

- the component and the exact path where the material lives;
- the title and author;
- the license and version or date (for example, "CC BY-SA 4.0");
- the source URL;
- what we changed, if anything.

Keep the original license text and attribution beside the material, or in the component's own
`THIRD_PARTY.md`. Do not relicense the material under the wrapper or the component license.

Before adding it, check the compatibility rules in [`LICENSING.md`](LICENSING.md). In particular:

- CC BY-ND material cannot go into a build that modifies it.
- A ShareAlike license applies to adaptations of that material, not to unrelated code.
