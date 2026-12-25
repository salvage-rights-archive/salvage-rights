---
name: heavy-commands
description: Use before running tests, type checks, builds, Playwright or a dev server in salvage-rights, or when a command prints BUSY or every Vitest file fails. Covers the shared test lock.
---

# Heavy commands

Several heavy commands at once can crash the owner's computer. All projects and agents there share one lock.

1. See who holds it: `cat /tmp/freebuff-test.lock/owner` (Git Bash). No such file means it is free.
2. Go to the folder with a capital drive letter: `cd C:/repo/salvage-rights`, not `/c/repo/...`.
3. Run through the lock: `bash scripts/test-lock.sh <command>`. The npm scripts for test, check, build and e2e take it
   themselves. For some unit tests: `bash scripts/test-lock.sh node scripts/vitest.mjs run PATHS`.
4. Start nothing else heavy until it ends, not even in another repository.

| What you see | What to do |
| --- | --- |
| `BUSY`, exit 75 | The lock was held for 30 minutes. Stop and tell the owner. Never delete it |
| Every test file fails with "reading 'config'" or "failed to find the runner" | You went in by `/c/repo/...`. Use `C:/repo/...` |
| A port is taken | Another agent's server. Pick another port; do not stop theirs |
| A heat warning for the memory or processor | Start nothing heavy until it has cooled |

Stop your own dev server and browser when the turn ends.
