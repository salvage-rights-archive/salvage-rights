"""Build the recovered-unit catalogue and the Mordel check table.

Run from the folder with the downloaded raw pages and mordel_units.json:
    python build_units.py
"""
import os, re, glob, html, json, io, csv

ROOT = 'C:/repo/salvage-rights/archive/geocities'

mordel = json.load(io.open('mordel_units.json', encoding='utf-8'))

def norm(s):
    return re.sub(r'[^a-z0-9]', '', (s or '').lower())

by_full, by_model, by_name = {}, {}, {}
for x in mordel:
    np = x.get('name_parts') or {}
    nm = np.get('name') or ''
    mo = np.get('model') or ''
    alt = np.get('alternate_name') or ''
    by_full.setdefault(norm(x.get('name')), []).append(x)
    if mo:
        by_model.setdefault(norm(mo), []).append(x)
    for n in (nm, alt):
        if n:
            by_name.setdefault(norm(n), []).append(x)


def text_of(fn):
    s = open(fn, encoding='utf-8', errors='replace').read()
    s = re.sub(r'<(script|style|head)[^>]*>.*?</\1>', '', s, flags=re.S | re.I)
    s = re.sub(r'<br\s*/?>', ' ', s, flags=re.I)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s).replace('\xa0', ' ')
    return ' '.join(s.split())


units = []

def add(site, unit, model, claimed, tons, tech, source, stats, notes=''):
    units.append(dict(site=site, unit=unit, model=model, claimed=claimed,
                      tons=str(tons) if tons not in (None, '') else '',
                      tech=tech or '', source=source, stats=stats, notes=notes))

# ---------- Krystopher Destraa / bofh_tk ----------
for f in sorted(glob.glob('bofh_*.htm*')):
    if 'index' in f:
        continue
    raw = open(f, encoding='utf-8', errors='replace').read()
    txt = text_of(f)
    def g(pat):
        m = re.search(pat, txt)
        return m.group(1).strip() if m else ''
    tm = g(r'Type/Model:\s*(.*?)\s+Tech:')
    if not tm:
        continue
    base = '(base)' in tm
    tm2 = re.sub(r'\s*\(base\)', '', tm).strip()
    toks = tm2.split()
    model = ''
    if toks and re.search(r'\d', toks[-1]) and '-' in toks[-1]:
        model = toks[-1]
        unit = ' '.join(toks[:-1])
    else:
        unit = tm2
    tech = g(r'Tech:\s*(.*?)\s+Config:')
    config = g(r'Config:\s*(.*?)\s+Rules:')
    mass = g(r'Mass:\s*(.*?)\s+Chassis:')
    arm = g(r'Armament:\s*(.*?)\s+Manufacturer:')
    bv = g(r'Battle Value:?\s*([\d,]+)')
    claimed = 'BattleMech (OmniMech)' if 'OmniMech' in config else 'BattleMech'
    stats = f'{mass}; {tech}; {config}; armament: {arm}'
    if bv:
        stats += f'; BV {bv}'
    notes = ('Base OmniMech configuration; Alt configs on page. ' if base else '') + 'TRO-style fluff (Overview/Capabilities/Deployment/Variants) on page.'
    add('bofh_tk', unit, model, claimed, mass.split()[0] if mass else '', tech, 'pages/bofh_tk/' + f, stats, notes)

# ---------- Koichi Ishitandai / Kioshii ----------
koj = [
 ('q2_mechs__com-ac.htm', 'COM-AC (Bulldog Holdout / Funshi)', 'COM-AC', 100, '2820 (Inner Sphere)', 'Assault', '14.5t armour; Nissan 200 engine; ambush role', 'Mech page + fluff; no record sheet archived'),
 ('q2_mechs__cplt-c1.htm', 'Catapult', 'CPLT-C1', 65, '2561 (Inner Sphere)', 'Heavy', '10t armour; Magna 260; 2 LRM-15, 4 ML; fire support', 'Preferred Mech of the 4th NSDA; no record sheet archived'),
 ('q2_mechs__doka-1.htm', 'Doka', 'DOKA-1', 100, '2569 (Inner Sphere)', 'Assault', '19t (304) armour; Kagoshima 300; incendiary role', 'Mech page + fluff; BV 1314; no record sheet archived'),
 ('q2_mechs__eta-1.htm', 'Denzaemon', 'ETA-1', 100, '3050 (Inner Sphere)', 'Assault', '16.5t (264) armour; 300 XL; 2 Gauss, 2 Light Gauss', 'Mech page + fluff; no record sheet archived'),
 ('q2_mechs__gumo-m.htm', 'Mizu-Gumo 2', 'GUMO-M', 100, '3050 (Inner Sphere)', 'Assault', '20t (320) armour; LTV 400 XL; ambush/defence', 'Mech page + fluff; BV 1844; no record sheet archived'),
 ('q2_mechs__han-q.htm', 'Shinobi Han-Kyu', 'HAN-Q', 55, '3050 (Inner Sphere)', 'Medium', '6t ferro-fibrous (108); 385 XL; 76 kph; mobile artillery/recon', 'Mech page + fluff; BV 714; no record sheet archived'),
 ('q2_mechs__herc-2.htm', 'Heracles', 'HERC-2', 100, '2575 (Inner Sphere)', 'Assault', '17t armour; Vlar 300; spearhead/fire support', 'Mech page + fluff; no record sheet archived'),
 ('q2_mechs__kowai.htm', 'Kowai', '', 90, 'Level 2', 'Assault', '17t (272) armour; Hermes 360XL; MRM-40; 43.2 kph, jump 90m', 'Mech page + fluff; BV 1661; FASA-style record sheet'),
 ('q2_mechs__monolith.htm', 'Monolith', '', 100, 'Level 2', 'Assault', '19.5t (312) armour; 400XL; 2 ERPPC, 2 ERLL, 2 ERML, 3 MPL; 20 DHS', 'Mech page + fluff; FASA-style record sheet'),
 ('q2_mechs__mzg-1.htm', 'Mizu-Gumo', 'MZG-1', 100, '3025', 'Assault', '20t (320) armour; LTV 400 XL; 26 heat sinks; quad defence', 'Mech page + fluff; BV 1654; no record sheet archived'),
 ('q2_mechs__nda-2k.htm', 'No-Dachi II (Shi-Tenshi)', 'NDA-2K', 75, '3058', 'Heavy', '14.5t (231) armour; 375 XL; 54 kph, jump 150m; systematic elimination', 'Mech page + fluff; FASA-style record sheet'),
 ('q2_mechs__nin-kx1.htm', 'Ninja-to', 'NIN-KX1', 85, '3050', 'Heavy (Assault)', '16t (256) armour; Strand 255 XL; 3/5/3; command; Gauss ammo', 'Mech page + fluff; FASA-style record sheet'),
 ('q2_mechs__sentry1.htm', 'Sentry I', '', 100, '3057', 'Assault', '19.5t (307) armour; 400 XL; 4/6/4; defensive prototype', 'Mech page + fluff; FASA-style record sheet'),
 ('q2_mechs__striker2.htm', 'Striker II', '', 75, '3057', 'Heavy', '14.5t (231) armour; 375 XL; 5/8/5; 2 ER PPC, 5 ML, TSM', 'Mech page + fluff; FASA-style record sheet'),
 ('q2_mechs__striker3.htm', 'Striker III', '', 75, '3057', 'Heavy', '14.5t (231) armour; 375 XL; prototype', 'Mech page + fluff; FASA-style record sheet'),
 ('q2_mechs__striker4.htm', 'Striker IV', '', 75, '3057', 'Heavy', '14.5t (231) armour; 375 XL; prototype', 'Mech page + fluff; FASA-style record sheet'),
 ('q2_mechs__udm-1a.htm', 'Urban Defender', 'UDM-1A', 100, '2569', 'Assault', '19.5t (307) armour; Nissan 200; urban assault', 'Mech page + fluff; BV 1443; no record sheet archived'),
 ('q2_mechs__udm-2a.htm', 'Hellstorm', 'UDM-2A', 100, '2571', 'Assault', '19.5t (307) armour; Nissan 200', 'Mech page + fluff; BV 1276; no record sheet archived'),
 ('q2_mechs__udm-6a.htm', 'Six-Shooter (Jigai)', 'UDM-6A', 100, '2790', 'Assault', '16.5t (264) armour; Vlar 300; 28 heat sinks; urban assault', 'Mech page + fluff; BV 1395; no record sheet archived'),
 ('q2_mechs__udm-6h.htm', 'Six-Slasher (Kanshi)', 'UDM-6H', 100, '2790', 'Assault', '16.5t (264) armour; Vlar 300; 20 heat sinks; swords/urban assault', 'Mech page + fluff; no record sheet archived'),
 ('q2_mechs__udm-6s.htm', 'Six-Slicer (page Name: Six-Shooter)', 'UDM-6S', 100, '2790', 'Assault', '16.5t (264) armour; Vlar 300; 4 SRM-6, 6 MG, dual swords', 'Mech page + fluff; no record sheet archived'),
 ('q2_mechs__udm-9a.htm', 'Rainmaker', 'UDM-9A', 95, '2571', 'Assault', '14t (224) armour; DAV 190; 2/3; fire support/sniper', 'Mech page + fluff; no record sheet archived'),
 ('q2_mechs__udm-9g.htm', 'Rainmaker', 'UDM-9G', 95, '2575/3045', 'Assault', '14.5t (224) armour; IMW 190; endo steel; 10 (20) heat sinks', 'Mech page + fluff; no record sheet archived'),
 ('q2_mechs__udm-9m.htm', 'Rainmaker', 'UDM-9M', 95, '2572', 'Assault', '14t (224) armour; DAV 190; 2/3; fire support/sniper', 'Mech page + fluff; no record sheet archived'),
 ('q2_mechs__water_spider.htm', 'Water Spider', '', 100, 'Clan', 'Assault', '20t (320) armour; 400 XL; 22 (44) heat sinks; ambush/defence', 'Mech page + fluff; BV 2574; no record sheet archived'),
]
for fn, unit, model, tons, tech, cls, stats, notes in koj:
    add('kioshii', unit, model, 'BattleMech', tons, tech, 'pages/kioshii/' + fn, f'{cls} BattleMech; {stats}', notes)

for unit, model, tons, tech, stats, notes in [
 ('Derailer', '', 75, 'Level 2', 'Record sheet: Gauss rifle in each arm (CASE); BV 2535 (from MechWyrks catalogue)', 'Record sheet only; detail/fluff page not archived'),
 ('Kazan Prime', '', '', 'Clan OmniMech', 'FASA-style record sheet (endo steel, ER small laser etc.); BV 1849 (from OmniMech page)', 'OmniMech configuration; detail page absent; record sheet archived'),
 ('Kazan (Alt. A)', '', '', 'Clan OmniMech', 'FASA-style record sheet; BV 1891', 'OmniMech configuration; record sheet archived'),
 ('Kazan (Alt. B)', '', '', 'Clan OmniMech', 'FASA-style record sheet; BV 1789', 'OmniMech configuration; record sheet archived'),
 ('Kazan (Alt. C)', '', '', 'Clan OmniMech', 'FASA-style record sheet; BV 1847', 'OmniMech configuration; record sheet archived'),
 ('Kazan (Fixed)', '', '', 'Clan OmniMech', 'FASA-style record sheet (corrected version)', 'OmniMech configuration; record sheet archived'),
 ('Karai Prime', '', '', 'Clan OmniMech', 'Mentioned on OmniMech page; BV 1878-1911 range; record sheet link not archived', 'Listed only; no stats page/record sheet captured'),
 ('Karai (Alt. A)', '', '', 'Clan OmniMech', 'Mentioned on OmniMech page; no archived record sheet', 'Listed only'),
 ('Karai (Alt. B)', '', '', 'Clan OmniMech', 'Mentioned on OmniMech page; no archived record sheet', 'Listed only'),
 ('Karai (Alt. C)', '', '', 'Clan OmniMech', 'Mentioned on OmniMech page; no archived record sheet', 'Listed only'),
]:
    add('kioshii', unit, model, 'OmniMech' if 'Omni' in tech else 'BattleMech', tons, tech, 'pages/kioshii/q2_omni.html' if 'Kazan' in unit or 'Karai' in unit else 'pages/kioshii/q2_rs__derailerrs.html', stats, notes)

# catalogue-only Koichi units
cat_extra = [
 ('Aiguchi', ''), ('CHI-1 Chikujo', 'CHI-1'), ('DOKU-1 Doku', 'DOKU-1'), ('DOKU-JA Hana Dryad', 'DOKU-JA'),
 ('DOKU-Y Dokuyaku', 'DOKU-Y'), ('ETA-2 Hinin', 'ETA-2'),
 ('GEN-1 Genbaku', 'GEN-1'), ('GEN-2 Genbatsu', 'GEN-2'), ('GEN-3 Genju', 'GEN-3'), ('GEN-4 Genki', 'GEN-4'),
 ('GEN-5 Genko', 'GEN-5'), ('GEN-6 Genkoohan', 'GEN-6'), ('GEN-7 Genmitsu', 'GEN-7'), ('GEN-8 Genshi', 'GEN-8'),
 ('GEN-9 Genshuku-na', 'GEN-9'), ('GEN-0 Genkotsu', 'GEN-0'),
 ('HAN-Q1 Shinobi Han-Kyu', 'HAN-Q1'), ('HAN-Q3X Shinobi Han-Kyu', 'HAN-Q3X'), ('HAN-QS Shinobi Han-Kyu', 'HAN-QS'),
 ('HAYA-1 Hayagake', 'HAYA-1'), ('Colossus', ''), ('Daiichi-ni', ''), ('Jeremiad', ''), ('Jericoh', ''),
 ('Megalith', ''), ('Menhir', ''), ('Monument', ''), ('Obelisk', ''), ('Tatsumaki', ''),
 ('Geragera warau', ''), ('Kakomi', ''), ('Kamisori', ''), ('KANI-1 Kani', 'KANI-1'),
 ('KIGO-1 Kirisute-Gomen', 'KIGO-1'), ('NITO-1 Ni-To', 'NITO-1'), ('OKU-1 Okuden', 'OKU-1'),
 ('ONI-1 Oni', 'ONI-1'), ('ONO-1 Ono', 'ONO-1'), ('Rikishi', ''), ('SEGA-1 Segaki', 'SEGA-1'),
 ('TATSU Tatsujin', 'TATSU'), ('TOGA-1 Togari-ya', 'TOGA-1'), ('TORA-1 Tora', 'TORA-1'), ('YUKI-6 Fubuki', 'YUKI-6'),
]
for unit, model in cat_extra:
    base_name = re.sub(r'^([A-Z0-9-]+)\s+', '', unit) if model and unit.startswith(model + ' ') else unit
    if model and unit.startswith(model + ' '):
        u_name, m_name = base_name, model
    else:
        u_name, m_name = unit, model
    # keep full display for non-model names; split model prefix like GEN-1 Genbaku
    add('kioshii', u_name, m_name, 'BattleMech', '', 'Ishitandai MechWyrks catalogue', 'pages/kioshii/k_mechwyrks.htm',
        'Catalogue entry only (name/model; no detail page or record sheet captured)', 'Listed in Ishitandai MechWyrks catalogue')

# ---------- The Great Slayer of Gelatinous Cubes ----------
base_tons = {'Commando': 25, 'Falcon': 30, 'Firefly': 30, 'Firestarter': 35, 'Hermes': 30, 'Hermes II': 40,
             'Hussar': 30, 'Javelin': 30, 'Jenner': 35, 'Locust': 20, 'Mercury': 20, 'Mirage/Firestarter': 35,
             'Mongoose': 25, 'Panther': 35, 'Spider': 30, 'Stinger': 20, 'Thorn': 20, 'Urbanmech': 30,
             'Valkyrie': 30, 'Wasp': 20, 'Wolfhound': 35}
ai_files = {
 'COM-2Z': ('Commando', 'tg_commandoai.html'), 'FS9-H2': ('Firestarter', 'tg_firestarterai.html'),
 'HER-1F': ('Hermes', 'tg_hermesai.html'), 'HER-2X': ('Hermes II', 'tg_hermes2ai.html'),
 'HSR-300-X': ('Hussar', 'tg_hussarai.html'), 'JVN-6N': ('Javelin', 'tg_javelinai.html'),
 'LCT-1A': ('Locust', 'tg_locustai.html'), 'SDR-5K-2A': ('Spider', 'tg_spiderai.html'),
 'UM-R35-10Z': ('Urbanmech', 'tg_urbanmechai.html'), 'VLK-QA-2': ('Valkyrie', 'tg_valkyrieai.html'),
 'WSP-1Z': ('Wasp', 'tg_waspai.html'),
}
ai_changes = {
 'COM-2Z': 'Replaces SRM-6 with second medium laser, +1 heat sink and 3 small-calibre autocannon infantry rifles in left arm.',
 'FS9-H2': 'Removes both medium lasers; adds flamers in right and left arms.',
 'HER-1F': 'Replaces HER-1A left-arm medium laser with a flamer.',
 'HER-2X': 'Medium laser and 3 machine guns (RA) -> PPC (RT); AC/5 and ammo removed; MG ammo added.',
 'HSR-300-X': 'Hussar anti-infantry refit (changes on detail page).',
 'JVN-6N': 'Downgrades both SRM-6 launchers to SRM-4 with more ammunition.',
 'LCT-1A': 'Locust anti-infantry variant used in the first three Succession Wars.',
 'SDR-5K-2A': 'Kurita anti-infantry Spider variant.',
 'UM-R35-10Z': 'Capellan anti-infantry Urbanmech refit.',
 'VLK-QA-2': 'LRM-10 -> 2 LRM-5, 2 machine guns in right arm, extra LRM-5 and MG ammo.',
 'WSP-1Z': 'SRM-2 and ammo removed; two machine guns in left torso, MG ammo in head.',
}
s = open('tg_3025customlights.html', encoding='utf-8', errors='replace').read()
t = text_of('tg_3025customlights.html')
seg = t[t.find('Included Mechs:'): t.find('5/16/03')]
found = re.findall(r'([A-Z][A-Za-z/ .-]+?)\s*\(([A-Z0-9-]+)\)', seg)
seen_models = set()
for name, model in found:
    name = name.strip()
    if model in seen_models:
        continue
    seen_models.add(model)
    tons = base_tons.get(name, '')
    if model in ai_files:
        base, fn = ai_files[model]
        add('tgsofgc', base, model, 'BattleMech', tons, 'Inner Sphere, 3025 level 1 (per page)', 'pages/tgsofgc/' + fn,
            f'Anti-infantry variant of {base}; ' + ai_changes[model],
            'Detail page with fluff and change list recovered; Drawing Board .zip not archived')
    else:
        add('tgsofgc', name, model, 'BattleMech', tons, 'Inner Sphere, 3025 level 1 (per page)', 'pages/tgsofgc/tg_3025customlights.html',
            'Variant listed in 3025 Custom Lights catalogue; stats file not archived', 'Listing only; 3025CustomLights.zip not archived')

for unit, tons, tech, stats, notes, src in [
 ('Foster', 8, 'Clan Coyote, 8 tons ProtoMech', 'Walk 4, Run 6, Jump 4; ATM-3 main gun, 1 ton ammo (20 shots); 43 armour; safer motor-signal EI analogue',
  'Detail page with lore and stats; BV not given', 'pages/tgsofgc/tg_fosterpmech.html'),
 ('Vapor Raven', 5, 'Clan Snow Raven, 5 tons ProtoMech', 'Walk 7, Run 11, Jump 7; ER Small Laser (arm mounted); 23 armour; max jump for a light battle armour unit',
  'Detail page with lore and stats; BV not given', 'pages/tgsofgc/tg_vaporrpmech.html'),
 ('Scale', 9, 'Clan Star Adder, 9 tons ProtoMech', 'Listed as "Scale - 9 tons (Clan Star Adder)" only', 'Listed only; detail page not archived', 'pages/tgsofgc/tg_newprotomechs.html'),
]:
    add('tgsofgc', unit, '', 'ProtoMech', tons, tech, src, stats, notes)

# LordJim13 Mk 1 OmniMechs
for unit in ['Nova (Mk 1)', 'Stormcrow (Mk 1)', 'Mad Dog (Mk 1)', 'Hellbringer (Mk 1)', 'Summoner (Mk 1)',
             'Timber Wolf (Mk 1)', 'Gargoyle (Mk 1)', 'Warhawk (Mk 1)', 'Executioner (Mk 1)']:
    add('lordjim13', unit, '', 'BattleMech (OmniMech)', '', 'Clan', 'pages/lordjim13/lj_mk1tro.html',
        'Mk 1 original OmniMech variant notes only (differences from released 3050 Mk 2); full chart/design sheets not archived',
        'House variant / restoration project; base chassis is a canon Clan OmniMech')

# TimesSquare custom Mechs
for unit, model, note in [
 ('Hunchback (custom)', 'Hbk-6tnk', 'Greg Hansen campaign custom; MechWorks .zip (Hbk-6tnk.zip) not archived (Wayback 410)'),
 ('Shadow Hawk (custom)', 'Shd-gh', 'Greg Hansen campaign custom; Shd-gh.zip not archived (Wayback 410)'),
 ('Centurion (custom)', 'Cn9-zp', 'Greg Hansen campaign custom; Cn9-zp.zip not archived (Wayback 410)'),
 ('Dwarf (original design)', 'Dwr-kk2', 'Original design; Dwr-kk2.zip not archived (Wayback 410)'),
 ('Komodo (custom)', 'Kim-2gh', 'Greg Hansen campaign custom; Kim-2gh.zip not archived (Wayback 410)'),
]:
    add('timesquare_7105', unit, model, 'BattleMech', '', 'Inner Sphere campaign, 3055 setting', 'pages/timesquare_7105/ts_battletech.html',
        'Name shown as downloadable MechWorks archive only; no stats recovered', note)


def check_unit(u):
    unit = u['unit']
    model = u['model']
    clean_unit = re.sub(r'\s*\([^)]*\)', '', unit).strip()
    hits = []
    match_kind = ''
    model_collision = []
    if model:
        for cand in (clean_unit + ' ' + model, unit + ' ' + model):
            k = norm(cand)
            if k in by_full:
                hits = by_full[k]
                match_kind = 'name+model'
                break
        if not hits:
            model_collision = by_model.get(norm(model), [])
    else:
        k = norm(unit)
        if k in by_name:
            hits = by_name[k]
            match_kind = 'name'
    expected = 'BattleMech' if u['claimed'].startswith('BattleMech') else u['claimed']
    if hits:
        chits = [h for h in hits if h.get('canon')]
        pick = chits[0] if chits else hits[0]
        canon_word = 'canon' if chits else 'non-canon'
        if model or match_kind == 'name+model':
            res = 'On Mordel - ' + canon_word
        else:
            res = ('On Mordel (name match only) - canon' if chits else
                   'On Mordel (name match only) - non-canon (identity unconfirmed)')
        mname = pick.get('name', '')
        mtype = pick.get('unit_type', '')
        mcanon = 'yes' if pick.get('canon') else 'no'
        mid = str(pick.get('id', ''))
        murl = pick.get('url', '')
        if expected and mtype and expected != mtype:
            tchk = f'TYPE MISMATCH: Mordel lists {mtype}; page claims {u["claimed"]}'
        else:
            tchk = f'Type OK ({mtype})'
        extras = [h for h in hits if h is not pick]
        if extras:
            tchk += '; also: ' + '; '.join(f"{h.get('name')} [{h.get('unit_type')}, {'canon' if h.get('canon') else 'non-canon'}]" for h in extras[:3])
            if len(extras) > 3:
                tchk += f' (+{len(extras)-3} more)'
        if tchk:
            tchk = tchk[:600]
        notes = []
        if not model:
            notes.append('Name-only match: Koichi catalogue has no model/stats, so identity with this record is not confirmed.')
        if pick.get('tons') and u['tons'] and str(pick.get('tons')) != str(u['tons']):
            notes.append(f"Mordel tons {pick.get('tons')} vs page {u['tons']}")
        if pick.get('year') and u['tech'] and str(pick.get('year')) not in u['tech']:
            notes.append(f"Mordel year {pick.get('year')} vs page tech/era {u['tech']}")
    else:
        res = 'Not on Mordel'
        mname = mtype = mcanon = mid = murl = ''
        tchk = f'No Mordel record; page claims {u["claimed"]}'
        notes = []
        if model_collision:
            notes.append('Model code used on Mordel by: ' + '; '.join(f"{h.get('name')} [{h.get('unit_type')}, {'canon' if h.get('canon') else 'non-canon'}]" for h in model_collision[:3]))
        # base chassis note
        base = re.sub(r'\s*\([^)]*\)', '', unit).split('/')[-1].strip()
        base = re.sub(r'\s+(Mk 1)$', '', base).strip()
        bh = by_name.get(norm(base), [])
        if base and bh:
            cb = [h for h in bh if h.get('canon')]
            bpick = cb[0] if cb else bh[0]
            notes.append(f"Base chassis '{base}' is on Mordel: {bpick.get('name')} ({bpick.get('unit_type')}, {'canon' if bpick.get('canon') else 'non-canon'})")
    out = dict(u)
    out.update(dict(mordel_result=res, mordel_match=mname, mordel_unit_type=mtype, mordel_canon=mcanon,
                    mordel_id=mid, mordel_url=murl, type_check=tchk,
                    notes=' '.join([u['notes']] + notes).strip()))
    return out

rows = [check_unit(u) for u in units]
fields = ['site', 'unit', 'model', 'claimed_type', 'tons', 'tech', 'source_page', 'stats_recovered',
          'mordel_result', 'mordel_match', 'mordel_unit_type', 'mordel_canon', 'mordel_id', 'mordel_url',
          'type_check', 'notes']
with open(ROOT + '/data/mordel-check.csv', 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=fields)
    w.writeheader()
    for r in rows:
        r = dict(r, claimed_type=r.get('claimed', ''), source_page=r.get('source', ''), stats_recovered=r.get('stats', ''))
        w.writerow({k: r.get(k, '') for k in fields})

# referenced canon chassis in campaigns/rosters
refs = [
 ('evermore_campaign', 'Crimson Legion roster Command Lance', 'Marauder', 75),
 ('evermore_campaign', 'Crimson Legion roster Command Lance', 'Lineholder', 55),
 ('evermore_campaign', 'Crimson Legion roster Command Lance', 'Victor', 80),
 ('evermore_campaign', 'Crimson Legion roster Command Lance', 'Enfield', 50),
 ('evermore_campaign', 'Crimson Legion roster Strike Lance', 'Penetrator', 75),
 ('evermore_campaign', 'Crimson Legion roster Strike Lance', 'Awesome', 80),
 ('evermore_campaign', 'Crimson Legion roster Strike Lance', 'Orion', 75),
 ('evermore_campaign', 'Crimson Legion roster Strike Lance', 'Fafnir', 100),
 ('evermore_campaign', 'Crimson Legion roster Scout Lance', 'Hitman', 30),
 ('evermore_campaign', 'Crimson Legion roster Scout Lance', 'Raptor', 25),
 ('evermore_campaign', 'Crimson Legion roster Scout Lance', 'Stiletto', 35),
 ('evermore_campaign', 'Crimson Legion roster Scout Lance', 'Chimera', 40),
 ('lordjim13', 'Mk 1 OmniMech base chassis', 'Nova', ''),
 ('lordjim13', 'Mk 1 OmniMech base chassis', 'Stormcrow', ''),
 ('lordjim13', 'Mk 1 OmniMech base chassis', 'Mad Dog', ''),
 ('lordjim13', 'Mk 1 OmniMech base chassis', 'Hellbringer', ''),
 ('lordjim13', 'Mk 1 OmniMech base chassis', 'Summoner', ''),
 ('lordjim13', 'Mk 1 OmniMech base chassis', 'Timber Wolf', ''),
 ('lordjim13', 'Mk 1 OmniMech base chassis', 'Gargoyle', ''),
 ('lordjim13', 'Mk 1 OmniMech base chassis', 'Warhawk', ''),
 ('lordjim13', 'Mk 1 OmniMech base chassis', 'Executioner', ''),
]
ref_rows = []
for site, where, name, tons in refs:
    hits = by_name.get(norm(name), [])
    c = [h for h in hits if h.get('canon')]
    if hits:
        ch = c[0] if c else hits[0]
        ref_rows.append(dict(site=site, where=where, unit=name, page_tons=tons,
                             mordel_result='On Mordel - ' + ('canon' if c else 'non-canon'),
                             mordel_examples='; '.join(f"{h.get('name')} [{h.get('unit_type')}]" for h in (c or hits)[:3]),
                             mordel_canon='yes' if c else 'no'))
    else:
        ref_rows.append(dict(site=site, where=where, unit=name, page_tons=tons, mordel_result='Not on Mordel',
                             mordel_examples='', mordel_canon=''))
with open(ROOT + '/data/mordel-check-referenced.csv', 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=['site', 'where', 'unit', 'page_tons', 'mordel_result', 'mordel_examples', 'mordel_canon'])
    w.writeheader()
    w.writerows(ref_rows)

from collections import Counter
print('unit rows', len(rows))
print('by site', Counter(r['site'] for r in rows))
print('mordel', Counter(r['mordel_result'] for r in rows))
print('type mismatches', [r['unit'] for r in rows if 'MISMATCH' in r['type_check']])
print('on mordel:', [(r['site'], r['unit'], r['model'], r['mordel_result'], r['type_check']) for r in rows if r['mordel_result'].startswith('On')])
print('referenced', len(ref_rows))
