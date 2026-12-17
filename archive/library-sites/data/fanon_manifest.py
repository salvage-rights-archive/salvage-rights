import csv, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

rows = list(csv.DictReader(open(os.path.join(ROOT, "data", "fanon_pages_index.csv"), encoding="utf-8")))
RULES = [
    (r"^(BattleMechs|Clan BattleMechs|OmniMechs|IndustrialMechs)", "unit"),
    (r"Custom$|Combat Vehicles|WarShips|DropShips|AeroSpace|Battle Armor|Support Vehicles|JumpShips|Small Craft|Vehicles$", "unit"),
    (r"Weapons|Weapon$|Equipment", "equipment"),
    (r"House Rules|Rule Books|Rules", "rules"),
    (r"Scenario", "scenario"),
    (r"Fan Source Books|Record Sheets|Fan Mercenary", "other"),
]
n = 0
kinds = {}
for r in rows:
    cats = [c.strip() for c in r["categories"].split(";") if c.strip()]
    kind = None
    for c in cats:
        if re.search(r"Chapters|Works by|Fan Fiction|Short Stories", c):
            continue
        for pat, k in RULES:
            if re.search(pat, c):
                kind = k
                break
        if kind:
            break
    if not kind:
        continue
    gm = "classic"
    custom = "custom (fan wiki; canon-derived pieces possible)"
    note = "Battletech Fanon Wiki page, categories: " + "; ".join(cats[:4])
    add_manifest("https://battletechfanonwiki.miraheze.org/wiki/" + r["title"].replace(" ", "_"), "20260702", os.path.getsize(os.path.join(ROOT, r["path"])), r["path"], kind, gm, custom, note)
    kinds[kind] = kinds.get(kind, 0) + 1
    n += 1
print(n, kinds)
