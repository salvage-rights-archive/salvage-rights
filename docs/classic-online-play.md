# Online Classic BattleTech: where the servers went, and what hosting one takes

Written 11 December 2026. This is a plan, not code. It records what is true now, what hosting costs, and what this
repository should and should not build. Every claim below has a source at the end.

## 1. What is actually gone

The gap is narrower than "MegaMek's servers are gone". Two different services are meant, and they are in different
states.

- **Drop-in battle servers.** A MegaMek host with nobody playing, open to anyone. The MegaMek team runs four
  (`sldf`, `hells-horses`, `blackhearts`, `wolverines` at `.megamek.games`). The outgoing project lead announced on
  10 December 2026 that these four are **closing**, because he paid for them himself. Community hosts are still
  listed: `raliasraiders.ca` (many ports) and `megamek.lynxx-it.de`.
- **Persistent campaign servers.** The MekWars/MegaMekNET layer: player accounts, hangars of damaged units, repair
  and reload, factories, a market, a map of planets, and a pool of hosts that hand a match to two players. This is
  what has effectively died. MekWars' own tracker page was empty on 17 October 2026, and the MekWars 3025 site still
  asks players to install **Java 8** and hands out a client zip, which reads as unmaintained rather than retired.
  There is one active successor: **MekWars: Havoc** (`havoc.mekwars.club`), a FedCom-era campaign promoted in
  December 2026 with bots, 2v2, pilot levels and a training faction.

So the opening is: **the campaign layer plus a public host that people trust**. That is the thing to host, not
another client.

## 2. How MegaMek online play works

This decides what we would be taking on.

- One program is both client and host. "One player hosts a game and the rest connect over TCP/IP." Default port
  **2346**. A dedicated server is the same server class run without a player attached:
  `java -Xmx####m -jar MegaMek.jar -dedicated -port XXXX -password somepass`.
- The server holds the match. Clients send **intent** (a movement path, a weapon declaration); the server resolves
  fire and changes the phase. The client keeps its own copy of the game and is updated by the server.
  **There is no anti-cheat and no per-action authentication**; the only secret is a server password. Treat it as a
  trusted-client model. Do not describe it as server-authoritative.
- The server is **version-locked** to its players: a client/server hash mismatch refuses the match. A host must pin
  one MegaMek version and players must install that version.
- State is **in memory plus `.sav` files**. There is no database. The server autosaves at the start of each round.
  The team's own backup script publishes saves at `/backup/`, which means a double-blind game's hidden units are
  visible while it is being played. That is a privacy decision to make deliberately, not a default to copy.
- Running one is cheap. The official guide's reference host is a **1 vCPU, 1 GB RAM, 25 GB disk** machine — their
  example is a **$6/month DigitalOcean droplet** with `-Xmx768m`. Java **21** is the minimum for 0.51.00+. Docker
  images are published at `ghcr.io/megamek/megamek`, pinned by tag. The official images send crash reports to Sentry
  unless we build our own.
- Bandwidth is not documented anywhere. Expect it to be small (turn-based packets), but measure it before promising
  a number.

## 3. Three ways to host "full Classic play"

### A. Host MegaMek dedicated servers, and let our app be the door

We run one to three dedicated servers on a small VPS, pin a version each, publish a page that says who is where, and
link players to the correct client version. Our app does not need to speak MegaMek's protocol to list a game.

- Cost: about **$6–12 a month per 2–4 matches**, plus an hour of setup and a weekly restart script. This is the
  cheapest credible answer and it can be done in a day.
- Limit: we would be a landlord, not a rules engine. The game stays MegaMek's.
- Licence: running unmodified MegaMek is ordinary GPL use. If we patch or ship a build, GPLv3 applies and the source
  must travel with it. We must not bundle its data, and we must not charge for a service built on its CC-BY-NC-SA
  data.

### B. A campaign layer of our own, using MegaMek as the match engine

Accounts, factions, hangars, repair, a market and a star map, with a match handed to a MegaMek host and the result
written back. This is exactly what MekWars was, and it is the interesting gap. It is also a real service: accounts,
a database, moderation, a schedule, and a promise to keep it up.

- Cost: hosting stays small; **the software is the cost**. MekWars itself is GPLv2 and still on SourceForge, so the
  cheap route is to run it and improve it, not to write a rival.
- Our existing table server (D1 + Worker) is a good shape for a campaign store, and our game data (eras, factions,
  unit records, BV) is what such a layer needs.

### C. Our own Classic match server

A server that owns the board: hex map, initiative, movement, line of sight, fire, heat, criticals, end phase, for
two players in a browser. Our rules package already has those pieces (`rules/movement.ts`, `los.ts`, `combat.ts`,
`critical.ts`, `heat`), so this is not research, it is product work.

- Cost: months, and it competes with MegaMek on fidelity. It is the only option that needs no MegaMek at all, and
  the only one that fits the app's "play in the browser" promise.
- Recommendation: keep it as the long-term aim, and only after A or B has players.

## 4. What this repository should do next

1. **A "find a game" page** in the BattleTech family: the servers we know, their version, their port, and a copy
   button for the connection string. Data in one table, so a new host is one row. This is small and it uses the
   server-discovery work we just added for shared tables.
2. **Host one dedicated server ourselves** when there is a reason to (a scheduled game night, or a campaign test).
   Pin a version, keep the password off the page, publish the version players must install, and decide the save
   exposure before anyone plays a hidden-unit game.
3. **Do not build C yet.** Do not build a second MekWars either. If the campaign idea pulls, run MekWars (GPLv2) and
   feed it our unit data, then judge.

## 5. Licence and notice rules for anything hosted

- MegaMek since 0.50.07: **code GPLv3**, **data CC-BY-NC-SA-4.0**. Hosting an unmodified server is fine. Distributing
  a modified server means publishing its source.
- CC-BY-NC-SA forbids **commercial** use of the data, and the MegaMek team says plainly that monetised services built
  on its data will not be permitted. If this project ever takes money, no MegaMek data may sit under it.
- BattleTech names and the universe belong to Topps; electronic BattleTech rights sit with Microsoft. Keep the
  existing unofficial, unaffiliated notice on every page and on every server page.

## 6. Sources

- MegaMek, "Stepping Down" (10 December 2026, the four dedicated servers closing):
  <https://megamek.org/announcements/2026/12/10/Stepping-Down.html>
- Dedicated server list: <https://megamek.org/dedicated-servers/>
- Private server install and sizing: <https://megamek.org/dedicated-servers/install.html>
- Docker guide and scripts: <https://megamek.org/dedicated-servers/docker.html>,
  <https://github.com/MegaMek/megamek-docker-image>
- How to play, port 2346: <https://megamek.org/play.html>, <https://megamek.org/faq.html>
- Server class and game manager: <https://megamek.org/megamek/megamek/server/Server.html>,
  <https://megamek.org/megamek/megamek/server/totalWarfare/TWGameManager.html>
- Licence change: <https://megamek.org/announcements/licensing/2025/05/25/Important-Update-MegaMek-License-Changes-Coming-with-Version-0.50.07.html>,
  <https://github.com/MegaMek/megamek/blob/main/LICENSE>
- MekWars tracker (empty): <https://mekwars.org/mwtracker.html>; MekWars 3025: <https://mekwars.org/>
- MekWars engine (GPLv2, SourceForge): <https://sourceforge.net/projects/mekwars/>; Sarna summary:
  <https://www.sarna.net/wiki/MekWars>
- MekWars: Havoc: <https://havoc.mekwars.club/>
