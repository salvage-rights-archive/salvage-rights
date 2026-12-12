#!/usr/bin/env bash
# One heavy command at a time on this machine.
#
# Several npm test or build runs at once crash the computer, and bash `flock` does not exist on Windows, so the lock is a
# directory: `mkdir` fails when the directory is there. Take the lock, run the command, remove the lock, and keep the
# command's own exit status. A command that is already under the lock runs straight away, so `npm run check` can call
# `npm test` and `npm run build:free` without waiting on itself.
#
# Usage: bash scripts/test-lock.sh <command> [args...]
set -u

LOCK=/tmp/freebuff-test.lock
WAIT_SECONDS=5
WAIT_TRIES=360

# An inner command of a locked run: do not take the lock again.
if [ "${FREEBUFF_TEST_LOCK_HELD:-}" = "1" ]; then
  exec "$@"
fi

tries=0
until mkdir "$LOCK" 2>/dev/null; do
  tries=$((tries + 1))
  if [ "$tries" -gt "$WAIT_TRIES" ]; then
    echo "BUSY: the test lock is still held by $(cat "$LOCK/owner" 2>/dev/null)" >&2
    exit 75
  fi
  sleep "$WAIT_SECONDS"
done
echo "pid $$ since $(date)" > "$LOCK/owner"

release() {
  rm -rf "$LOCK"
}
trap release EXIT INT TERM HUP

FREEBUFF_TEST_LOCK_HELD=1 "$@"
status=$?
exit "$status"
