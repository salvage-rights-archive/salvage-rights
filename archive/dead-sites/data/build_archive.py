"""Build readable extracts and manifests for archive/dead-sites.

Run from the repository root:
    python archive/dead-sites/data/build_archive.py

The raw Wayback HTML files live in archive/dead-sites/pages/<site>/.
This script writes extracted text, per-site combined text, and CSV manifests.
"""
import csv
import html
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SITES = [
    ('battletechuniverse', 'BattleTech Universe forum', 'https://www.battletechuniverse.org/',
     'locked (HTTP 401)', 'archived 2025-10-26 and 2025-11-05',
     '20+ year forum with almost 29,000 posts in its round table; site locked; Wayback copy saved.'),
    ('lordsofthebattlefield', 'Lords of the Battlefield', 'http://lordsofthebattlefield.com/',
     'parked / expired domain', 'archived 2001-2021',
     'Forum for miniatures, Mech design and tactics; news 2008-2020; domain expired; 2021 forum index and 2016 news board saved.'),
    ('classicbattletech', 'Classic BattleTech official site and forum', 'http://www.classicbattletech.com/',
     'old domain dead; now a different live site (curl HTTP 403)', 'archived 2001-2010',
     'Fan site adopted as official in 2001; forum hacked in 2011; old 2001 site, 2008 forum index and 2010 forum archive saved.'),
    ('solaris7', 'Solaris7 resource site', 'http://www.solaris7.com/',
     'old resource site gone; forum still live', 'archived 2005-2015',
     'Resource site active 1998-2016; old site gone; 2007 snapshot is the fullest; forum still live.'),
    ('battlecorps', 'BattleCorps official fiction site', 'http://www.battlecorps.com/',
     'offline since 2017', 'archived 2003-2016',
     'Official BattleTech fiction site; offline since 2017; 2003, 2004 and 2016 snapshots saved.'),
    ('bg_battletech', 'BattleTech: The Board Game official site', 'http://bg.battletech.com/',
     'dead / no response', 'archived 2011',
     'Old official board game site; replaced by battletech.com; 2011 snapshot saved.'),
    ('mechwarrior4', 'MechWarrior 4 official site', 'http://www.mechwarrior4.com/',
     'dead / no response', 'archived 2002',
     'Old official MechWarrior 4 site; only a Flash intro page was captured.'),
    ('austinnewberry', 'Austin Newberry BattleTech article', 'http://austinnewberry.com/gaming-articles/battletech/',
     'dead (HTTP 404)', 'archived 2017-01-19',
     'Old BattleTech article/blog post; dead; Wayback copy saved.'),
    ('nerdgoblin', 'NerdGoblin BattleTech article', 'http://nerdgoblin.com/battletech-game-armoured-combat/',
     'dead (HTTP 404)', 'no Wayback capture found',
     'Old BattleTech article; dead; no Wayback copy found.'),
    ('thebattletechstate', 'The BattleTech State blog', 'http://www.thebattletechstate.com/',
     'dead (no response)', 'no Wayback capture found',
     'Old BattleTech blog; dead; no Wayback copy found.'),
    ('klinktastic', 'Mechwarrior Klinktastic blog', 'http://klinktastic.blogspot.com/',
     'live, inactive (last post 2011)', 'archived 2026-02-13',
     'Old BattleTech blog; still online but quiet since 2011.'),
    ('plustentoawesome', 'Plus Ten to AWESOME! blog', 'http://plustentoawesome.blogspot.com/',
     'live, inactive (last post 2017)', 'archived 2026-01-14',
     'Old wargaming blog with BattleTech posts; still online but quiet since 2017.'),
    ('snordirregulars', 'Irregulares de Cranston Snord', 'http://snordirregulars.blogspot.com/',
     'live, inactive (last post 2011)', 'archived 2024-12-10',
     'Spanish BattleTech blog with scenarios, battle reports and downloads; still online but quiet since 2011.'),
    ('rasalhague_libre', 'Rasalhague Libre!', 'http://meditacionesdeuncaballoloco.blogspot.com/',
     'live, inactive (last post 2010)', 'archived 2016-09-09',
     'Spanish BattleTech campaign blog; still online but quiet since 2010.'),
    ('brickage', 'Brick Commander (LEGO BattleTech)', 'http://brickage.com/',
     'live, inactive (last updated 2011)', 'not archived in this pass',
     'Old LEGO BattleTech site; still online; checked but not downloaded.'),
    ('cbt_italia', 'CBT Italia', 'http://cbt-italia.50webs.com/',
     'live, old static site', 'not archived in this pass',
     'Old Italian BattleTech site; still online; checked but not downloaded.'),
    ('successorstates', 'Successor States fan club', 'http://successorstates.com/',
     'live', 'not archived in this pass',
     'Old fan club site; still online; checked but not downloaded.'),
    ('battletechmercenaries', 'BattleTech Mercenaries archive', 'http://battletechmercenaries.jcink.net/',
     'live, read-only archive', 'not archived in this pass',
     'Old forum archive; still online; checked but not downloaded.'),
    ('theinnersphere', 'The Inner Sphere', 'http://theinnersphere.net/',
     'parked / lander', 'no old content capture found',
     'Domain parked; no old content found in this pass.'),
    ('pryderockindustries', 'Pryde Rock Industries', 'http://pryderockindustries.com/',
     'dead (HTTP 404)', 'already covered in docs/archive-org-archaeology-dig.md',
     'Not repeated in this pass.'),
    ('ci_n', 'ci-n.com BattleTech mirror', 'http://ci-n.com/~jcampbel/rpgs/battletech/',
     'live mirror', 'already covered in docs/archive-org-archaeology-dig.md',
     'Not repeated in this pass.'),
]

PAGES = [
    # site, local filename, source URL, capture timestamp, title, note
    ('battletechuniverse', 'btu_main_20251026.html', 'http://www.battletechuniverse.org/', '20251026042811',
     'Battletech Universe - HPG uplink', 'Forum index; locked live site.'),
    ('battletechuniverse', 'btu_roundtable_20251105.html',
     'https://www.battletechuniverse.org/viewforum.php?sid=ba2b9e707337bf67fc8d7506879c2d30&f=1',
     '20251105174024', 'The Battletech Roundtable - Battletech Universe', 'General discussion board.'),
    ('battletechuniverse', 'btu_comstar_20251105.html',
     'https://www.battletechuniverse.org/viewforum.php?sid=ba2b9e707337bf67fc8d7506879c2d30&f=104',
     '20251105165001', 'Battletech Universe - COMSTAR HPG UPLINK', 'ComStar HPG uplink board.'),
    ('battletechuniverse', 'btu_newsdesk_20251105.html',
     'https://www.battletechuniverse.org/viewforum.php?sid=fe800d63aab8ee4c2cf6c383fdbeb035&f=72',
     '20251105164415', 'ComStar NewsDesk Discussions - Battletech Universe', 'News discussion board.'),
    ('battletechuniverse', 'btu_2003_body.html', 'http://www.battletechuniverse.org:80/bodyframe.htm',
     '20030204141646', 'Welcome to BattletechUniverse.org', 'Early 2003 forum front page body.'),

    ('lordsofthebattlefield', 'lotb_index_20210714.html', 'http://www.lordsofthebattlefield.com/forum/index.php',
     '20210714023902', 'Lords of the Battlefield - Index page', 'Forum index before domain expiry.'),
    ('lordsofthebattlefield', 'lotb_news_20160119.html',
     'http://www.lordsofthebattlefield.com/forum/viewforum.php?f=44',
     '20160119122746', 'Lords of the Battlefield - View forum - News and Announcements', 'News and announcements board.'),
    ('lordsofthebattlefield', 'lotb_lander_20120106.html', 'http://www.lordsofthebattlefield.com/',
     '20120106025435', 'Lords of the Battlefield - Battletech', 'Root page redirecting to the forum.'),
    ('lordsofthebattlefield', 'lotb_index_20010201.html', 'http://www.lordsofthebattlefield.com:80/',
     '20010201090200', 'Lords of the Battlefield - Battletech - Index', 'Early 2001 forum index.'),

    ('classicbattletech', 'cbt_main_20011026.html', 'http://www.classicbattletech.com/',
     '20011026004212', "Fantasy Production's Official Classic Battletech Site", 'Old official site front page.'),
    ('classicbattletech', 'cbt_forums_20080311.html', 'http://www.classicbattletech.com:80/forums/',
     '20080311143754', 'CLASSICBATTLETECH.COM - Index', 'Old official forum index.'),
    ('classicbattletech', 'cbt_forumarchive_20101012.html', 'http://www.classicbattletech.com:80/forumarchive/',
     '20101012180351', 'CLASSICBATTLETECH.COM - Index', 'Old forum archive index.'),

    ('solaris7', 's7_main_20071011.html', 'http://solaris7.com/',
     '20071011163217', 'Solaris7 - Classic Battletech Community', 'Main page; fullest old snapshot.'),
    ('solaris7', 's7_new_additions_20150419.html', 'http://www.solaris7.com:80/NewAdditions.asp',
     '20150419012903', 'New Additions', 'Recent additions page.'),
    ('solaris7', 's7_projects_20090228.html', 'http://www.solaris7.com:80/Projects/ProjectList.asp',
     '20090228192156', 'Project List', 'Project list page.'),
    ('solaris7', 's7_armory_20050128.html', 'http://solaris7.com:80/Armory/ArmoryInfo.asp?ID=59',
     '20050128214253', 'Solaris7 Things And Stuff Armory', 'Example armory page.'),

    ('battlecorps', 'bc_main_20031020.html', 'http://www.battlecorps.com/',
     '20031020184810', 'BattleCorps', 'Early BattleCorps front page.'),
    ('battlecorps', 'bc2_main_20040806.html', 'http://www.battlecorps.com/BC2/',
     '20040806025039', 'BattleCorps:/', 'BattleCorps BC2 front page.'),
    ('battlecorps', 'bc2_main_20161120.html', 'http://www.battlecorps.com:80/BC2/',
     '20161120183641', 'BattleCorps:/', 'Late BattleCorps front page before shutdown.'),

    ('bg_battletech', 'bg_main_20111029.html', 'http://bg.battletech.com/',
     '20111029035901', 'BattleTech: The Board Game', 'Old official board game site front page.'),

    ('mechwarrior4', 'mw4_intro_20030212.html', 'http://mechwarrior4.com:80/',
     '20030212170141', 'intro', 'Flash intro page only; no HTML content.'),

    ('austinnewberry', 'austin_battletech_20170119.html', 'https://austinnewberry.com/gaming-articles/battletech/',
     '20170119205209', 'Battletech | Austin Newberry', 'Dead BattleTech article; Wayback copy.'),

    ('klinktastic', 'klink_main_20260213.html', 'http://klinktastic.blogspot.com/',
     '20260213192146', 'Mechwarrior Klinktastic - A Blog about Battletech', 'Old blog; still online, quiet since 2011.'),
    ('plustentoawesome', 'plus10_main_20260114.html', 'https://plustentoawesome.blogspot.com/',
     '20260114054509', 'Plus Ten to AWESOME!', 'Old blog; still online, quiet since 2017.'),
    ('snordirregulars', 'snord_main_20241210.html', 'https://snordirregulars.blogspot.com/',
     '20241210082047', 'IRREGULARES DE CRANSTON SNORD', 'Spanish blog; still online, quiet since 2011.'),
    ('rasalhague_libre', 'rasal_main_20160909.html', 'http://meditacionesdeuncaballoloco.blogspot.com/',
     '20160909080014', 'Rasalhague Libre!', 'Spanish campaign blog; still online, quiet since 2010.'),
]

CHECKS = [
    ('battletechuniverse.org', 'https://www.battletechuniverse.org/', '401', 'locked', 'Forum locked; Wayback copy saved.'),
    ('lordsofthebattlefield.com', 'http://lordsofthebattlefield.com/', '200', 'parked lander', 'Domain expired; old forum only in Wayback.'),
    ('classicbattletech.com', 'http://www.classicbattletech.com/', '403', 'different live site', 'Old domain now serves a different independent site; old forum only in Wayback.'),
    ('solaris7.com', 'http://solaris7.com/', '200', 'live forum', 'Old resource site gone; forum still live.'),
    ('battlecorps.com', 'http://www.battlecorps.com/', '000', 'no response', 'Offline since 2017.'),
    ('bg.battletech.com', 'http://bg.battletech.com/', '000', 'no response', 'Old official site dead.'),
    ('mechwarrior4.com', 'http://www.mechwarrior4.com/', '000', 'no response', 'Old official game site dead.'),
    ('theinnersphere.net', 'http://theinnersphere.net/', '200', 'parked lander', 'No old content found.'),
    ('austinnewberry.com/gaming-articles/battletech/', 'http://austinnewberry.com/gaming-articles/battletech/', '404', 'dead', 'Wayback copy saved.'),
    ('nerdgoblin.com/battletech-game-armoured-combat/', 'http://nerdgoblin.com/battletech-game-armoured-combat/', '404', 'dead', 'No Wayback copy found.'),
    ('thebattletechstate.com', 'http://www.thebattletechstate.com/', '000', 'no response', 'No Wayback copy found.'),
    ('klinktastic.blogspot.com', 'http://klinktastic.blogspot.com/', '200', 'live, inactive', 'Quiet since 2011.'),
    ('plustentoawesome.blogspot.com', 'http://plustentoawesome.blogspot.com/', '200', 'live, inactive', 'Quiet since 2017.'),
    ('snordirregulars.blogspot.com', 'http://snordirregulars.blogspot.com/', '200', 'live, inactive', 'Quiet since 2011.'),
    ('meditacionesdeuncaballoloco.blogspot.com', 'http://meditacionesdeuncaballoloco.blogspot.com/', '200', 'live, inactive', 'Quiet since 2010.'),
    ('btengineer.blogspot.com', 'http://btengineer.blogspot.com/', '200', 'live, active', 'Rare posts; not archived in this pass.'),
    ('panther6actual.blogspot.com', 'http://panther6actual.blogspot.com/', '200', 'live, active', 'Active wargaming blog; not archived in this pass.'),
    ('battletechreader.blogspot.com', 'http://battletechreader.blogspot.com/', '200', 'live, active', 'Active BattleTech blog; not archived in this pass.'),
    ('brickage.com', 'http://brickage.com/', '200', 'live, inactive', 'Last updated 2011; not archived in this pass.'),
    ('cbt-italia.50webs.com', 'http://cbt-italia.50webs.com/', '200', 'live, old static site', 'Not archived in this pass.'),
    ('successorstates.com', 'http://successorstates.com/', '200', 'live', 'Old fan club; not archived in this pass.'),
    ('battletechmercenaries.jcink.net', 'http://battletechmercenaries.jcink.net/', '200', 'live, read-only archive', 'Not archived in this pass.'),
    ('battletech-mercenaries.com', 'http://battletech-mercenaries.com/', '200', 'live login page', 'Not archived in this pass.'),
    ('pryderockindustries.com', 'http://pryderockindustries.com/', '404', 'dead', 'Already covered in docs/archive-org-archaeology-dig.md.'),
    ('ci-n.com/~jcampbel/rpgs/battletech/', 'http://ci-n.com/~jcampbel/rpgs/battletech/', '200', 'live mirror', 'Already covered in docs/archive-org-archaeology-dig.md.'),
    ('mechwarrior3.org', 'http://mechwarrior3.org/', '200', 'live WordPress', 'Not archived in this pass.'),
]


def read_html(path):
    data = open(path, 'rb').read()
    try:
        return data.decode('utf-8')
    except UnicodeDecodeError:
        return data.decode('cp1252', errors='replace')


def html_text(s):
    s = re.sub(r'<(script|style|head|noscript)[^>]*>.*?</\1>', ' ', s, flags=re.S | re.I)
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'</t[dh]>', ' | ', s, flags=re.I)
    s = re.sub(r'<br\s*/?>', '\n', s, flags=re.I)
    s = re.sub(r'</(p|div|tr|li|h[1-6]|table|blockquote|pre|dt|dd|title)>', '\n', s, flags=re.I)
    s = re.sub(r'<(p|div|tr|li|h[1-6]|table|blockquote|pre|dt|dd|title)[^>]*>', '\n', s, flags=re.I)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s)
    lines = []
    for line in s.splitlines():
        line = re.sub(r'[ \t\r\f\v]+', ' ', line).strip()
        if line:
            lines.append(line)
    return '\n'.join(lines)


def main():
    os.makedirs(os.path.join(ROOT, 'extracted', 'pages'), exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)

    manifest = []
    by_site = {}
    for site, filename, source_url, ts, title, note in PAGES:
        raw_path = os.path.join(ROOT, 'pages', site, filename)
        if not os.path.exists(raw_path):
            raise SystemExit('Missing raw page: ' + raw_path)
        raw = read_html(raw_path)
        text = html_text(raw)
        ext_rel = f'extracted/pages/{site}/{filename}.txt'
        ext_path = os.path.join(ROOT, ext_rel)
        os.makedirs(os.path.dirname(ext_path), exist_ok=True)
        header = (
            f'SOURCE: {source_url}\n'
            f'WAYBACK CAPTURE: {ts}\n'
            f'FILE: pages/{site}/{filename}\n'
            f'TITLE: {title}\n\n'
        )
        with open(ext_path, 'w', encoding='utf-8', newline='\n') as f:
            f.write(header + text + '\n')
        by_site.setdefault(site, []).append((filename, title, source_url, ts, text))
        manifest.append({
            'site': site,
            'kind': 'html',
            'local_path': f'pages/{site}/{filename}',
            'source_url': source_url,
            'capture_timestamp': ts,
            'bytes': os.path.getsize(raw_path),
            'extracted_text': ext_rel,
            'title': title,
            'note': note,
        })

    for site, pages in by_site.items():
        site_title = next(s[1] for s in SITES if s[0] == site)
        md_path = os.path.join(ROOT, 'extracted', site + '.md')
        with open(md_path, 'w', encoding='utf-8', newline='\n') as f:
            f.write(f'# {site_title} ({site})\n\n')
            for filename, title, source_url, ts, text in pages:
                f.write(f'## {title}\n\n')
                f.write(f'- Local file: `pages/{site}/{filename}`\n')
                f.write(f'- Source: {source_url}\n')
                f.write(f'- Wayback capture: {ts}\n\n')
                f.write(text + '\n\n')

    with open(os.path.join(ROOT, 'data', 'manifest_pages.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['site', 'kind', 'local_path', 'source_url', 'capture_timestamp',
                                          'bytes', 'extracted_text', 'title', 'note'])
        w.writeheader()
        w.writerows(manifest)

    with open(os.path.join(ROOT, 'data', 'sites.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f)
        w.writerow(['site', 'slug', 'url', 'status', 'archive_status', 'notes'])
        for row in SITES:
            w.writerow([row[1], row[0], row[2], row[3], row[4], row[5]])

    with open(os.path.join(ROOT, 'data', 'checks.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f)
        w.writerow(['site', 'url', 'http_status', 'result', 'notes'])
        for row in CHECKS:
            w.writerow(row)

    print(f'Wrote {len(manifest)} pages, {len(by_site)} site extracts, {len(SITES)} site rows, {len(CHECKS)} check rows.')


if __name__ == '__main__':
    main()
