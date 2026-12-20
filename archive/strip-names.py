"""Show the people of the old Solaris7 site by their initials in the archive's text files.

  python archive/strip-names.py          list what is left, change nothing (exit code 1 if any)
  python archive/strip-names.py --apply  replace each name with its "User J.B."

Some players of the old site signed with what looks like a full name. The app shows those as
initials, and so do these copies. Handles stay as they were. Run it after any rebuild of the Solaris7
pages: the raw files kept outside git still hold the names.

Which name became which initials is in .superpowers/armory-harvest/names-PRIVATE.json, which git
ignores. Never commit that file. Without it this script does nothing.

In the tables that cover every site, only the lines about Solaris7 are changed: those that name it, and
the rows of a Markdown table that such a line introduces.
"""
import html
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
PRIVATE = ROOT + '.superpowers/armory-harvest/names-PRIVATE.json'
SITE = 'archive/dead-sites/'
PATHS = [SITE + 'pages/solaris7*', SITE + 'extracted/pages/solaris7*', SITE + 'extracted/solaris7*', SITE + 'data', SITE + 'README.md', 'docs/*.md']
PICTURES = re.compile(r'\.(?:png|jpe?g|gif|webp|pdf|zip|ico|svg|py)$', re.I)
SOLARIS = re.compile(rb'solaris ?7', re.I)
NOT_NAMES = {'Planetary Location:'}  # a label of the old form, not a person
GAP = rb'(?:\s|&nbsp;|\+|%20|\\[nrt])+'


def letters(text):
    """A word as bytes, in any of the ways the files write it: UTF-8, Windows-1252, HTML, JSON, CSV or a web address."""
    ways = {text, html.escape(text), html.escape(text, quote=False), json.dumps(text)[1:-1], text.replace('"', '""'), text.replace("'", '%27'), text.replace('"', '%22'),
            ''.join(c if ord(c) < 128 else f'&#{ord(c)};' for c in text)}
    out = {w.encode('utf8') for w in ways}
    try:
        out.add(text.encode('cp1252'))
    except UnicodeEncodeError:
        pass
    return out


def patterns():
    with open(PRIVATE, encoding='utf8') as i:
        people = json.load(i)
    found = []
    for name in sorted(people, key=len, reverse=True):  # the longest first: one name can be part of another
        if name in NOT_NAMES or len(name) < 4:
            continue
        words = name.split()
        body = GAP.join(b'(?:' + b'|'.join(re.escape(w) for w in sorted(letters(word), key=len, reverse=True)) + b')' for word in words)
        # Plain ASCII words tell at once that a file does not have the name.
        keys = [w.lower().encode() for w in words if w.isascii() and w.isalpha()]
        found.append((keys, re.compile(rb'(?<![A-Za-z0-9_])' + body + rb'(?![A-Za-z0-9_])', re.I if len(words) > 1 else 0), people[name].encode()))
    return found


def strip(data, found):
    """The bytes with every name replaced, and how many there were."""
    total, low = 0, data.lower()
    for keys, pattern, short in found:
        if all(k in low for k in keys):
            data, n = pattern.subn(lambda m: short.replace(b' ', b'+') if b'+' in m[0] else short.replace(b' ', b'%20') if b'%20' in m[0] else short, data)
            total += n
    return data, total


def about_solaris(lines):
    """The numbers of the lines that are about Solaris7, in a file that covers every site."""
    table = False  # whether the last line of text above named the site
    for k, line in enumerate(lines):
        names_it, row = bool(SOLARIS.search(line)), line.startswith(b'|')
        if names_it or (row and table):
            yield k
        if line.strip() and not row:
            table = names_it


def main():
    if not os.path.exists(PRIVATE):
        sys.exit('The private list of names is not here: nothing done.')
    apply = '--apply' in sys.argv
    found = patterns()
    r = subprocess.run(['git', '-C', ROOT, 'ls-files', '-z', '--', *PATHS], capture_output=True, check=True)
    changed, total = [], 0
    for f in r.stdout.decode('utf8').split('\0'):
        if not f or PICTURES.search(f):
            continue
        with open(ROOT + f, 'rb') as i:
            old = i.read()
        if re.search(r'solaris7', f, re.I):
            new, n = strip(old, found)
        else:
            lines, n = old.splitlines(keepends=True), 0
            for k in about_solaris(lines):
                lines[k], c = strip(lines[k], found)
                n += c
            new = b''.join(lines)
        if n == 0:
            continue
        if f.endswith('.json'):
            json.loads(new.decode('utf-8-sig'))
        changed.append((n, f))
        total += n
        if apply:
            with open(ROOT + f, 'wb') as o:
                o.write(new)
    print(f'{total} names in {len(changed)} files' + (' replaced' if apply else ''))
    for n, f in sorted(changed, reverse=True)[:25]:
        print(f'  {n:6} {f}')
    if not apply and changed:
        sys.exit(1)


if __name__ == '__main__':
    main()
