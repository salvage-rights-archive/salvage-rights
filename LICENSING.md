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
| Third-party material | wherever it is recorded | its own license | its own author |

### The games

Each game is a separate app, built in its own repository under its own license. The site places its finished build in a folder beside the wrapper. The
two share no code and are not linked together: the wrapper reads a description file and opens the game's address. The license in that file is shown on
the Modules page.

| Game | Repository | License |
| --- | --- | --- |
| BattleTech | `salvage-rights-archive/salvage-rights-battletech` | GPL-3.0-or-later; its `LICENSING.md` and `NOTICE` have the terms on BattleTech's intellectual property |

## 3. Builds and license compatibility

A build must not mix licenses in a way that removes a component's protections. Everything built into the wrapper must be compatible with Apache-2.0
(`packages/host/vite/notices-plugin.ts` stops the build otherwise). Code under the GPL belongs in a game's own repository.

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
   - **CC BY-NC:** only in a non-commercial build.
   - **CC BY-ND:** only unmodified; it cannot go into a build that modifies it.
   - **GPL / AGPL:** only in a GPL-compatible build.
4. Do not strip a license or notice to make material fit. If the license does not fit, ask the author for
   permission or do not use it.

## 5. Adding a component

A new component needs:

- its own `LICENSE` file and `package.json` `license` field;
- an entry in this table;
- an entry in the root README table;
- third-party notices in `THIRD_PARTY.md`, if it carries any.

## 6. What the wrapper license does not do

- It does not cover the games, or override the terms of any game's own license.
- It does not grant rights to any CC-licensed or other third-party work.
