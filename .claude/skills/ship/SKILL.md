---
name: ship
description: Use when work in salvage-rights is ready to commit, push or deploy, or when asked whether something is live. Covers the checks, the privacy scan, new versions of the games, both git hosts and the deploy check.
---

# Ship a change

The owner wants finished work shipped as it becomes ready, without asking for each batch.

1. Run the tests for what you touched, then one browser page if you changed a page.
2. Ask the other sessions that work in this repository before you take the test lock. On the owner's machine, the private rules
   file (`C:/repo/salvage-rights/.superpowers/RULES-PRIVATE.md`) names the scripts that do steps 3 to 8.
3. Run `npm run check:ship`, and nothing else on top of it. It runs the quick check for an ordinary change, a release included, and
   everything only for a major one. Add `npm run e2e:changed` only when the change alters how a page looks or works; the nightly run
   has the rest. Set `BASE_REF` to the commit before your change if you already pushed, or the check compares `main` with itself and
   tests nothing. Read the exit code itself: a pipe into `tail` hides it. Do not edit the worktree while it runs.
4. Stage files by name. Read `git diff --cached` for names, e-mail addresses, tokens, home-folder paths, source files (PDF, zip)
   and text of live sites. Any hit stops the ship.
5. When a game has a new version, change its version and commit in `site.config.json` and run `npm run games -- pages` before the check.
6. Commit as the team, with no trailer. Check `git log -1 --format='%an <%ae>%n%B'`.
7. `git fetch`. If `main` moved, rebase your own commits onto it and check again.
8. `git push origin HEAD:main`, then `git push gitlab HEAD:public-main`. Never force a push.
9. Watch the deploy (`gh run watch`) and look at the live page.
10. Report the commit, which hosts and sites have it, and that FreeBuff Sites waits for the owner. Update the handoff.

A failed or unrun check holds the ship. Say so with its output.
