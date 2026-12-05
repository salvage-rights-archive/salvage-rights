#!/usr/bin/env python3
"""Check 22-cast.md for duplicate people.

    python cast_verify.py

Fails on:
  * two rows with the same bold label;
  * two rows whose labels resolve to the same person (same surname, same given
    name, same ordinal once titles and nicknames are stripped);
  * a bare surname label that matches another row's surname;
  * a name listed in the opening list of "Named but not yet placed" that
    already has a row.

Exits 1 if anything fails.
"""

import os
import re
import sys
import unicodedata

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = os.path.dirname(os.path.abspath(__file__))
CAST = os.path.join(ROOT, "docs", "ten-thousand-fleets", "22-cast.md")

TITLES = {
    "doctor", "senator", "ambassador", "captain", "commander", "lieutenant",
    "colonel", "cadet", "chief", "professor", "technician", "sergeant",
    "mrs", "mr", "guild", "representative", "prince", "princess", "duke",
    "duchess", "emperor", "empress", "lord", "chamberlain", "director",
    "vice", "rear", "admiral", "hospital", "corpsman", "the", "of", "and",
}

ORDINALS = {
    "first": "1", "second": "2", "third": "3", "fourth": "4",
    "ii": "2", "iii": "3", "iv": "4", "i": "1",
}

fail = []


def note(msg):
    fail.append(msg)
    print("FAIL " + msg)


def norm(text):
    text = unicodedata.normalize("NFKC", text)
    for ch in "\u2018\u2019\u201c\u201d'\"":
        text = text.replace(ch, "")
    return re.sub(r"\s+", " ", text).strip().lower()


def person(label):
    """(surname, given, ordinal) with titles and bracketed nicknames removed."""
    text = norm(label)
    text = re.sub(r"\([^)]*\)", " ", text)
    text = text.replace(",", " ")
    raw = [w for w in re.split(r"[^a-z\u00c0-\u024f-]+", text) if w]
    ordinal = ""
    for w in raw:
        if w in ORDINALS and w not in ("i",):
            ordinal = ORDINALS[w]
    words = [w for w in raw if w not in TITLES and w not in ORDINALS]
    if not words:
        return None
    surname = words[-1]
    given = words[0] if len(words) > 1 else ""
    return surname, given, ordinal


def main():
    if not os.path.exists(CAST):
        raise SystemExit("no cast at %s" % CAST)

    raw = open(CAST, encoding="utf-8").read().replace("\r\n", "\n")
    lines = raw.split("\n")

    rows = []          # (line number, label, parsed)
    unplaced_at = None
    for i, line in enumerate(lines):
        if line.startswith("## 7."):
            unplaced_at = i
        if line.startswith("| **"):
            m = re.match(r"\| \*\*(.+?)\*\* \|", line)
            if m:
                rows.append((i + 1, m.group(1), person(m.group(1))))

    print("checked %d cast rows" % len(rows))

    seen_label = {}
    for line, label, key in rows:
        if label in seen_label:
            note("duplicate label %r at lines %d and %d"
                 % (label, seen_label[label], line))
        else:
            seen_label[label] = line
        if key is None:
            continue
        surname, given, ordinal = key
        for other_line, other_label, other in rows:
            if other_line >= line or other is None:
                break
            if other[0] != surname or other[2] != ordinal:
                continue
            if given and other[1] and given == other[1]:
                note("%r and %r look like one person (lines %d, %d)"
                     % (other_label, label, other_line, line))
            elif len(norm(other_label).split()) == 1 or len(norm(label).split()) == 1:
                note("%r and %r share a surname, one is a bare surname (lines %d, %d)"
                     % (other_label, label, other_line, line))

    if unplaced_at is not None:
        # Only the opening paragraph is a list of unplaced names; later
        # paragraphs explain how names were placed and may name them.
        block = []
        for line in lines[unplaced_at + 1:]:
            if not line.strip():
                if block:
                    break
                continue
            block.append(line)
        opening = " ".join(block)
        # The section only holds a live list when it still says so; later it is a
        # historical note that names the settled entries.
        if "could not establish" in opening or "listed rather than" in opening:
            labels = {k[0] for _, _, k in rows if k}
            for name in re.findall(r"\*\*([^*]{2,60})\*\*", opening):
                key = person(name)
                if key and key[0] in labels:
                    note("%r is listed as unplaced but has a row" % name)

    print("FAILURES: %d" % len(fail))
    return 1 if fail else 0


if __name__ == "__main__":
    sys.exit(main())
