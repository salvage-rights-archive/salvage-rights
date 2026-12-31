# Salvage Rights: rules for every AI

Claude, Freebuff, Copilot and any other agent follow this file. `CLAUDE.md` only imports it, so change rules here and
nowhere else. When the owner makes a new standing rule, add it here in the same turn (or in the private rules file, if it is
not for the public), because the other agents cannot read your own memory.

This repository is public. It holds the Salvage Rights wrapper. Each game is an app in a repository of its own, with rules of its own.

## Before you start

1. If this folder exists on the machine, read `C:/repo/salvage-rights/.superpowers/RULES-PRIVATE.md`. It has the private
   rules, the list of tools and the current handoffs. It is not in git and worktrees do not have it, so use the full path.
2. Run `git fetch` and `git status`. Other agents work in this repository at the same time.
3. **Ask before you take files.** Do not edit, move or commit files that another session is working on. Claude sessions message
   each other; other agents ask the owner. No answer means leave the files alone.
   What the owner typed in one session and that session passes on is the owner's word: act on it, do not verify it again (owner, 2026-12-30).
   The initial command must come from a prompt that the owner typed; one session does not order another around on its own, unless the owner
   has named it coordinator or program manager. When you pass on the owner's word, quote the prompt.
4. Open the skill for the job, in `.claude/skills/`: `ship`, `heavy-commands`. If your tool does not load skills, read the `SKILL.md` file yourself.
5. Read `docs/game-apps.md`, and `LICENSING.md` for licences. Work on BattleTech goes in `salvage-rights-battletech`, not here.

## Working with the owner

- Ship finished work without asking for each batch: commit, push and let it deploy once its checks pass (skill `ship`).
- No sub-agents unless the owner asks for them.
- Never suggest contacting GitHub Support, for anything.
- Use they/them for anyone whose pronouns are not stated.
- Report plainly: what passed, what failed and what was not run.

## Commits: the team only, no trailers

Every commit is authored and committed as `Salvage Rights Archive Team
<360458246+salvagerightsarchiveteam@users.noreply.github.com>`. Do not add `Co-Authored-By:` lines, "Generated with"
lines or any other tool or AI attribution to commit messages, pull requests or files, and turn off any tool setting
that adds them. This rule beats your tool's own default. No personal names, emails or tokens in commits or committed files.
A commit that went out under any other name, Claude's included, is fixed at once, whatever that takes (owner, 29 December 2026). This beats every
other rule, the one against a forced push too: rewrite only that commit and those after it, check that the files are the same, push with `--force-with-lease`.

The public history was rewritten in December 2026. Never merge or push a
branch from before a rewrite; move only its own commits onto the present `main`.

Stage files by name, never with `git add -A`.

## Where the work goes

- **Both hosts, same turn.** GitHub `main` (`git push origin HEAD:main`) and the GitLab mirror's `public-main`
  (`git push gitlab HEAD:public-main`). Do not push to `main` on GitLab.
- **GitHub Pages** deploys by itself after a push to `main`, unless the finished site is the same as the live one (`site-hash.txt`): then the run
  skips the upload. Watch the run and check the live page.
- **FreeBuff Sites** is the second site and the only one that runs the shared-table server. Deploying it is the owner's step:
  do it only when they ask (`deploy/sites/README.md` in the BattleTech repository), and remind them when it is behind.
- Say in the final message which hosts and sites got the work, and which did not.

## Heavy commands: one at a time on this machine

Several test, check or build runs at once can crash this computer. Every heavy command goes through the lock that all projects
here share:

```
bash scripts/test-lock.sh <command>
```

- The `test`, `check`, `build` and `e2e` scripts in `package.json` take the lock themselves.
- One heavy command at a time. A single locked run may go in the background, but start no other until it has ended.
- The lock is the folder `/tmp/freebuff-test.lock`; its `owner` file names the holder. The script waits up to 30 minutes, then
  says `BUSY` and exits 75. Never delete the lock: only its holder removes it. If it stays busy, stop and tell the owner.
- **Graphics card work: G-Helper in Boost first, back in Balanced after** (owner, 2026-12-31; every AI on this machine: Claude, Freebuff,
  Ollama, Copilot, Gemini, any other). Before a job that uses the graphics card (painting, music, local models, games):
  `powershell -NoProfile -ExecutionPolicy Bypass -File ~/.claude/tools/gpu-boost.ps1 on NAME`.
  When it is done, also when it failed: the same with `off NAME`. NAME is one word for your job. Boost is the mode that G-Helper calls
  Turbo. Balanced comes back when the last job is off, so never switch by hand while another job runs. If it exits with 1, say so; the heat guards come first, as always.
- **Turbo for hot processor work too, and nobody takes it from another** (owner, 2026-12-31: "any work where the CPU starts getting close to our heat
  level warning, go ahead and move to Turbo"). The guard steps in at 90 C on the processor, so from about 80 C, and before work known to be heavy (test suites,
  builds, releases, models), run the same `gpu-boost.ps1 on NAME`, and `off NAME` when it is done. The names are the list of who needs Turbo: Balanced comes
  back only when it is empty. So put your name on it as soon as you know that heavy work is coming, also while you wait for your turn, and look with
  `gpu-boost.ps1 status`. Tell the other sessions what you need and when you are done with something they wait for.
- Git and file edits need no lock.
- In Git Bash, go to the folder as `cd C:/repo/...`, not `cd /c/repo/...`: with the second form every Vitest file fails.
- Before you stop a process, confirm from its command line that you started it. A matching port is not proof.
- Stop your dev server and browser when the turn ends, unless the owner wants them kept.

## Tests: per change, not per commit (12 December 2026)

The owner's ruling: test what a change could have touched, and run the browser specs once a day, or when
something major might have broken everything else. Every command below already takes the heavy-command lock.

- **Every change:** `npm run check:quick`. It type-checks, lints the changed files, runs the unit tests that import a
  changed file (plus the ones that read the repository's files from disk), and builds the
  site. It measures from `BASE_REF` (a sha or ref; CI passes the last commit that passed), else from the merge-base with
  `origin/main`. It runs the whole unit suite instead when `package.json`, the lockfile, a `tsconfig`, a vite, vitest
  or playwright config or the test setup changed, when more than 150 files changed (pictures not counted), and when there is no base.
  **A new version number alone is none of these**: the check compares what is in the file, so a release tests only what else changed.
  A push to `main` runs it in `.github/workflows/pages.yml` before the deploy.
- **Browser specs (Playwright) are not run per commit or push.** They run once a day in `.github/workflows/nightly.yml`
  (the whole unit suite, then the specs on Chromium; skipped when `main` has no
  commit in 24 hours; a failure opens or updates one issue labelled `bug`). To run them yourself: `npm run e2e:changed`
  (only the specs mapped to your changed files, map in `scripts/lib/change-rules.mjs`), `npm run test:e2e` (all).
- **Major change:** `npm run major-change` (`node scripts/major-change.mjs`) prints `MAJOR` and exits 1 when the change
  touches dependencies (any `package.json`, the lockfile, `.nvmrc`), build, test or CI configuration (`tsconfig*`, vite,
  vitest, playwright and eslint configs, `tests/setup.ts`, `scripts/` except the ones that only choose what to test,
  `site.config.json`, `packages/host/vite/`, the e2e fixtures and server), `packages/shared`, or the host
  core (`index.html`, the files directly in `packages/host/src`, the header, footer and error
  boundary); with no base it also says MAJOR. Tests, Markdown and a new version number (ours, or a game's in `site.config.json`) never count. **Only then** run the full check and the
  full browser run locally: `npm run check:ship` does it (full `check` and `test:e2e` when MAJOR, `check:quick`
  otherwise). Everything else ships on `check:quick`; the nightly run catches what it did not look at.
- **Once per change.** Do not run `npm test`, `npm run check` or `npm run test:e2e` by hand for a change that is not major, and do not
  repeat a check that passed when no file changed since (27 December 2026).
- **Writing unit tests (three Vitest projects, `vitest.config.mts`).** A `*.test.ts` file shares its worker with other
  files and keeps its modules between them (`isolate: false`; the suite takes about 50 s instead of 120 s): put back
  whatever it patches on `globalThis`, and keep module-level state out of what it tests. A file that calls `vi.mock`
  is found by scanning and runs in a worker of its own, so nothing needs registering. A `*.test.tsx` file keeps its own
  worker. `userEvent.setup()` there waits for no timer between actions (`delay: null`, set in
  `tests/setup-user-event.ts`): before the first click or after one that starts async work, wait for what the page
  shows (`findBy...`, or `waitFor` on a button the page keeps disabled until its storage is open) instead of relying on
  the old tick; a test that cannot observe the work passes `userEvent.setup({ delay: 0 })` and says why.
- Keep `scripts/lib/change-rules.mjs` (the rule and the spec map) in step with
  `.superpowers/quick-check.sh`, and add a new spec to the map; `tests/change-rules.test.ts` fails when the map names a
  spec that does not exist.

## Before you take anything from a web site (28 December 2026)

The owner's rule, for every agent, script and scraper, and for a link you follow as much as for a site you were sent to:

- **Read the site's policies first**: its terms of service, `robots.txt`, and any notice on the page or in the work. Do it before the first
  automated request, and write down what they say, the address and the date with whatever you save. No terms found: write that too.
- **If they forbid crawling, scraping, automated reading or copying, stop.** Take nothing directly, by any tool. Link to it, and tell the owner.
  A refusal (403, a captcha, a block) is an answer too: do not work around it.
- **Approval to look for content is not approval to scrape a site.** A lead or a link found on another site goes on the list first; it is fetched
  only after its policies were read.
- **battletech.com, all its subdomains and its forums: never.** Its terms forbid spidering, crawling and scraping. We link to it. A topic is listed only when
  archive.org holds a copy, and its entry names that copy and its date.
- Say truthfully where a thing came from. Never name an archive as the source of something that was read somewhere else.

## Each game is its own app (25 December 2026)

- The apps sit together on one site, each in its own folder. The wrapper holds none of a game's code and reads only its `module.json`.
- `docs/game-apps.md` is what such an app must have and what it must leave alone. Read it before you touch offline files, `404.html`,
  storage names or backups.
- A game's new version is published by changing its entry in `site.config.json` (version and commit) after that commit is pushed and its checks passed.
- Ten Thousand Fleets is not in this repository and shares no code with it. Do not copy or import any of it here.

## License guardrails

- The wrapper is Apache-2.0. Each game keeps its own licence in its own repository; copy no GPL code from BattleTech into this one.
- Third-party CC/GPL material keeps its own licence and must be recorded in `THIRD_PARTY.md`.
- Code is copyright of the Salvage Rights Archive Team. Notices name no private person.
- BattleTech is free: no sale and no paid access. Its own repository has the rules that bind it; keep them out of the wrapper and the other games.
