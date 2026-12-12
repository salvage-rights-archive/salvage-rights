# Licensing map

Salvage Rights is a wrapper repository with separately licensed components. The wrapper is Apache-2.0;
each package, game, ruleset, and content collection keeps its own license. This file is the map. It is a
project policy, not legal advice.

## 1. The wrapper

The **repository wrapper** is the top-level build, configuration, and repository plumbing that is not part
of a package or another documented component. It is licensed under the **Apache License, Version 2.0**.

Copyright © 2026 **Salvage Rights Archive Team**.

See `LICENSE` (the Apache text) and `NOTICE` (the wrapper attribution).

The wrapper license does **not** relicense any component. Where a file carries its own notice, or lives in
a component with its own `LICENSE`, that component license governs. The wrapper license also does not
grant rights in any third-party material.

## 2. Components

| Component | Path | License | Rights holder |
| --- | --- | --- | --- |
| Host app | `packages/host` | Apache-2.0 | Salvage Rights Archive Team |
| Shared shell | `packages/shared` | Apache-2.0 | Salvage Rights Archive Team |
| Example family | `packages/family-example` | Apache-2.0 | Salvage Rights Archive Team |
| BattleTech family | `packages/family-battletech` | GPL-3.0-or-later | Salvage Rights Archive Team (code). BattleTech intellectual property belongs to its owners; see that package's `NOTICE` |
| Ten Thousand Fleets | `packages/family-ten-thousand-fleets` | Proprietary, all rights reserved (`UNLICENSED`) | David Niemitz (setting and related material); Salvage Rights Archive Team (code, original rules, documentation) |
| Ten Thousand Fleets design docs | `docs/ten-thousand-fleets` | Proprietary, all rights reserved | as above |
| Third-party material | wherever it is recorded | its own license | its own author |

The Ten Thousand Fleets package is **not** Apache-2.0. See
`packages/family-ten-thousand-fleets/LICENSE` and `content/NOTICE.md`. It stays proprietary until David
Niemitz authorises an open release in writing.

### The BattleTech family: free, non-commercial, and Microsoft's Game Content Usage Rules

The BattleTech family is free and non-commercial. It is not sold, it has no paid access or paywalled feature, and
it carries no advertising. Its `NOTICE` names the owners of BattleTech's intellectual property and says it is
unofficial and not affiliated with, endorsed by or licensed by them, Microsoft among them.

As project policy the team follows the conditions of Microsoft's Game Content Usage Rules
(<https://www.xbox.com/en-US/developers/rules>): no selling, no paid access, no advertising, and no use of
Microsoft's logos or names to suggest endorsement. The family does **not** claim to be made under those Rules,
because it uses no Microsoft game assets (no game files, art, audio or logos), so it carries none of the notice the
Rules ask for.

## 3. Builds and license compatibility

A build must not mix licenses in a way that removes a component's protections.

- The public `free` edition carries the GPL BattleTech family and the proprietary Ten Thousand Fleets
  family. Each family keeps its own license; the free build does not relicense 10KF. 10KF appears there
  as its coming-soon tile until its interface ships.
- The `ten-thousand-fleets` edition is the standalone proprietary 10KF build and contains no GPL family.
- The `dev` edition includes both for local development only; it is not published.

If a new component is added, put its license in its own `package.json` and `LICENSE`, and add it to the
edition allow-lists only if that edition can carry it.

## 4. Third-party material

We may use material released under another license, including Creative Commons variants, but it keeps its
own license and attribution. The wrapper and the containing package do not relicense it.

Before adding third-party material:

1. Record the title, author, source URL, license and version or date, the files it affects, and any changes
   we make.
2. Keep the original license text and attribution next to the material, and record it in the root
   `THIRD_PARTY.md` or the component's own `THIRD_PARTY.md`.
3. Check compatibility with the build that will carry it:
   - **CC0 / public domain:** use freely; attribution is still good practice.
   - **CC BY:** use with attribution.
   - **CC BY-SA:** use with attribution and share-alike for adaptations of that material.
   - **CC BY-NC:** only in a non-commercial build; it cannot go into a build David may monetise.
   - **CC BY-ND:** only unmodified; it cannot go into a build that modifies it.
   - **GPL / AGPL:** only in a GPL-compatible build, never in the proprietary 10KF build.
4. Do not strip a license or notice to make material fit. If the license does not fit, ask the author for
   permission or do not use it.

## 5. Adding a component

A new component needs:

- its own `LICENSE` file and `package.json` `license` field;
- an entry in this table;
- an entry in the root README table;
- an edition allow-list entry only where the license is compatible;
- third-party notices in `THIRD_PARTY.md`, if it carries any.

## 6. What the wrapper license does not do

- It does not make the Ten Thousand Fleets package open source.
- It does not override GPL obligations in the BattleTech family.
- It does not grant rights to David Niemitz's setting, names, designs, artwork, or story.
- It does not grant rights to any CC-licensed or other third-party work.
