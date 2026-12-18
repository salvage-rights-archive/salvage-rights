"""Translate archived foreign-language extracts to English with the Google Translate public endpoint.

Run from the repository root after build_archive.py:
    python archive/dead-sites/data/translate_en.py

Writes one English text per item under extracted/translations/en/ and
data/translations_en.csv. Long texts are translated up to MAX_CHARS and marked partial.
"""
import concurrent.futures
import csv
import json
import os
import re
import time

import requests

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAX_CHARS = 12000
CHUNK = 3800
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36'}

# site slug -> source language code
LANGUAGES = {
    'battletech_atwiki_jp': 'ja',
    'clanwolf_net': 'de',
    'hpgstation_de': 'de',
    'btbooks_ru': 'ru',
    'btkurgan': 'ru',
    'samlib_ru': 'ru',
    'conclave_aventura': 'pt',
    'campbthist': 'pt',
    'fevrierdorian': 'fr',
    'papertech': 'fr',
    'classicbattletech_fr': 'fr',
    'cargad_com': 'es',
    'bt_rising_hispania': 'es',
}
LANGUAGE_NAMES = {'ja': 'Japanese', 'de': 'German', 'ru': 'Russian', 'pt': 'Portuguese', 'fr': 'French', 'es': 'Spanish'}


def chunks_from(text):
    text = text.replace('\r\n', '\n').replace('\r', '\n')
    text = re.sub(r'\n{3,}', '\n\n', text).strip()
    lines = text.split('\n')
    out = []
    cur = ''
    for line in lines:
        while len(line) > CHUNK:
            if cur:
                out.append(cur); cur = ''
            # split overlong line at sentence or space boundary
            cut = line.rfind('. ', 0, CHUNK)
            if cut < CHUNK // 2:
                cut = line.rfind(' ', 0, CHUNK)
            if cut < CHUNK // 2:
                cut = CHUNK
            out.append(line[:cut + 1])
            line = line[cut + 1:]
        if len(cur) + len(line) + 1 > CHUNK and cur:
            out.append(cur)
            cur = line
        else:
            cur = cur + '\n' + line if cur else line
    if cur.strip():
        out.append(cur)
    return [c for c in out if c.strip()]


def translate_chunk(chunk, src):
    last = None
    for attempt in range(5):
        try:
            r = requests.post('https://translate.googleapis.com/translate_a/single',
                              data={'client': 'gtx', 'sl': src, 'tl': 'en', 'dt': 't', 'q': chunk},
                              headers=UA, timeout=40)
            if r.status_code == 200:
                data = r.json()
                parts = []
                for seg in data[0]:
                    if seg and seg[0]:
                        parts.append(seg[0])
                return ''.join(parts)
            last = f'HTTP {r.status_code}'
        except Exception as e:
            last = repr(e)
        time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f'translate failed: {last}')


def translate_text(text, src):
    pieces = chunks_from(text)
    translated = [translate_chunk(c, src) for c in pieces]
    return '\n\n'.join(p.strip('\n') for p in translated)


def main():
    with open(os.path.join(ROOT, 'data', 'manifest_pages.csv'), encoding='utf-8', newline='') as f:
        pages = list(csv.DictReader(f))
    targets = [p for p in pages if p['site'] in LANGUAGES]
    print(f'{len(targets)} manifest rows for foreign-language sites', flush=True)
    tasks = []
    skipped = []
    for p in targets:
        ext = os.path.join(ROOT, p['extracted_text'])
        if not os.path.exists(ext):
            skipped.append((p, 'missing extract'))
            continue
        raw = open(ext, encoding='utf-8', errors='replace').read()
        text = re.sub(r'\s+\n', '\n', raw).strip()
        placeholder = bool(re.match(r'^(RAR archive|7Z archive|Comic book RAR|PNG image|JPEG image|GIF image|WebP image|EPUB|MOBI)', text))
        if len(text) < 120 or placeholder:
            skipped.append((p, 'no readable text'))
            continue
        tasks.append((p, text, ext))
    print(f'{len(tasks)} translatable, {len(skipped)} skipped', flush=True)

    def work(item):
        p, text, ext = item
        src = LANGUAGES[p['site']]
        total = len(text)
        piece = text[:MAX_CHARS]
        partial = total > MAX_CHARS
        translated = translate_text(piece, src)
        rel = os.path.splitext(p['extracted_text'])[0]
        rel_path = rel.replace('extracted/pages/', 'extracted/translations/en/', 1) + '.txt'
        out_path = os.path.join(ROOT, rel_path)
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        header = (
            '# English translation (machine translation)\n'
            f'Source file: {p["local_path"]}\n'
            f'Title: {p["title"]}\n'
            f'Source URL: {p["source_url"]}\n'
            f'Source language: {LANGUAGE_NAMES.get(src, src)} ({src})\n'
            'Method: Google Translate public endpoint (gtx), machine translation.\n'
            f'Coverage: {"first " + str(len(piece)) + " of " + str(total) + " characters (partial)" if partial else "full extracted text (" + str(total) + " characters)"}\n'
            'Translation date: 2026-12-18\n'
            '---\n'
        )
        with open(out_path, 'w', encoding='utf-8', newline='\n') as f:
            f.write(header + translated.strip() + '\n')
        return {
            'site': p['site'], 'language': src, 'local_path': p['local_path'], 'title': p['title'],
            'source_url': p['source_url'], 'extracted_text': p['extracted_text'],
            'translation_path': rel_path, 'chars_total': total, 'chars_translated': len(piece),
            'partial': 'yes' if partial else 'no', 'method': 'google-translate-gtx',
        }

    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        futs = {ex.submit(work, t): t for t in tasks}
        done = 0
        for fut in concurrent.futures.as_completed(futs):
            p = futs[fut][0]
            try:
                row = fut.result()
                results.append(row)
                done += 1
                if done % 20 == 0 or done == len(tasks):
                    print(f'translated {done}/{len(tasks)}', flush=True)
            except Exception as e:
                print('FAIL', p['site'], os.path.basename(p['local_path']), repr(e)[:120], flush=True)
    results.sort(key=lambda r: (r['site'], r['local_path']))
    csv_path = os.path.join(ROOT, 'data', 'translations_en.csv')
    with open(csv_path, 'w', encoding='utf-8', newline='') as f:
        fields = ['site', 'language', 'local_path', 'title', 'source_url', 'extracted_text',
                  'translation_path', 'chars_total', 'chars_translated', 'partial', 'method']
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(results)
    print(f'wrote {len(results)} translations to {csv_path}; skipped {len(skipped)}', flush=True)


if __name__ == '__main__':
    main()
