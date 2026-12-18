"""Translate archived foreign-language extracts to English.

Run from the repository root after build_archive.py:
    python archive/dead-sites/data/translate_en.py
    python archive/dead-sites/data/translate_en.py --partial-only
    python archive/dead-sites/data/translate_en.py --missing

Backends:
  nllb   (default) Offline neural machine translation with the multilingual
         facebook/nllb-200-distilled-600M model. Uses CUDA when available.
  google Google Translate public endpoint (gtx). May be rate-limited (HTTP 429).

Writes one English text per item under extracted/translations/en/ and
data/translations_en.csv. The full extracted text is translated (no length cap).
--partial-only retranslates only rows marked partial.
--missing translates only manifest rows that have no row in the CSV yet.
--sites a,b limits the work to those site slugs.
"""
import argparse
import concurrent.futures
import csv
import json
import os
import re
import time

import requests

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAX_CHARS = None  # no cap: translate the full extracted text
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
    'puntonadir': 'es',
    'snordirregulars': 'es',
    'rasalhague_libre': 'es',
    'battletechesp': 'es',
    'classicbattletech_es': 'es',
    'classicbattletech_freeforums': 'es',
}
LANGUAGE_NAMES = {'ja': 'Japanese', 'de': 'German', 'ru': 'Russian', 'pt': 'Portuguese', 'fr': 'French', 'es': 'Spanish'}

NLLB_MODEL = 'facebook/nllb-200-distilled-600M'
NLLB_LANG = {
    'ja': ('jpn_Jpan', 'eng_Latn'),
    'de': ('deu_Latn', 'eng_Latn'),
    'ru': ('rus_Cyrl', 'eng_Latn'),
    'fr': ('fra_Latn', 'eng_Latn'),
    'es': ('spa_Latn', 'eng_Latn'),
    'pt': ('por_Latn', 'eng_Latn'),
}
# character budget per chunk (model input limit is 512 tokens)
LOCAL_CHUNK = {'ja': 600}


class LocalTranslator:
    """Loads NLLB-200 and translates chunks on a GPU when available."""

    def __init__(self, batch_size=32, beams=1):
        import torch
        from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
        self.torch = torch
        self.AutoTokenizer = AutoTokenizer
        self.AutoModelForSeq2SeqLM = AutoModelForSeq2SeqLM
        self.device = 'cuda' if torch.cuda.is_available() else 'cpu'
        self.batch_size = batch_size
        self.beams = beams
        self.tok = None
        self.model = None
        self.eng_id = None

    def load(self):
        if self.model is None:
            print(f'loading local model {NLLB_MODEL} on {self.device}', flush=True)
            self.tok = self.AutoTokenizer.from_pretrained(NLLB_MODEL, src_lang='eng_Latn')
            dtype = self.torch.bfloat16 if self.device == 'cuda' else self.torch.float32
            self.model = self.AutoModelForSeq2SeqLM.from_pretrained(NLLB_MODEL, dtype=dtype).to(self.device).eval()
            self.eng_id = self.tok.convert_tokens_to_ids('eng_Latn')
        return self.tok, self.model

    def translate_chunks(self, chunks, src):
        tok, model = self.load()
        tok.src_lang = NLLB_LANG[src][0]
        out = []
        for i in range(0, len(chunks), self.batch_size):
            batch = chunks[i:i + self.batch_size]
            enc = tok(batch, return_tensors='pt', padding=True, truncation=True, max_length=512)
            enc = {k: v.to(self.device) for k, v in enc.items()}
            with self.torch.inference_mode():
                gen = model.generate(**enc, forced_bos_token_id=self.eng_id, num_beams=self.beams,
                                     no_repeat_ngram_size=3, max_new_tokens=512)
            out.extend(tok.batch_decode(gen, skip_special_tokens=True))
        return out


def chunks_from(text, chunk_size=CHUNK):
    text = text.replace('\r\n', '\n').replace('\r', '\n')
    text = re.sub(r'\n{3,}', '\n\n', text).strip()
    lines = text.split('\n')
    out = []
    cur = ''
    for line in lines:
        while len(line) > chunk_size:
            if cur:
                out.append(cur); cur = ''
            cut = line.rfind('. ', 0, chunk_size)
            if cut < chunk_size // 2:
                cut = line.rfind(' ', 0, chunk_size)
            if cut < chunk_size // 2:
                cut = chunk_size
            out.append(line[:cut + 1])
            line = line[cut + 1:]
        if len(cur) + len(line) + 1 > chunk_size and cur:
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
    ap = argparse.ArgumentParser()
    ap.add_argument('--backend', choices=['nllb', 'google'], default='nllb')
    ap.add_argument('--partial-only', action='store_true')
    ap.add_argument('--missing', action='store_true')
    ap.add_argument('--sites', default='')
    ap.add_argument('--limit', type=int, default=0, help='debug: stop after N items')
    args = ap.parse_args()

    with open(os.path.join(ROOT, 'data', 'manifest_pages.csv'), encoding='utf-8', newline='') as f:
        pages = list(csv.DictReader(f))
    csv_path = os.path.join(ROOT, 'data', 'translations_en.csv')
    fields = ['site', 'language', 'local_path', 'title', 'source_url', 'extracted_text',
              'translation_path', 'chars_total', 'chars_translated', 'partial', 'method']
    existing = []
    existing_by_key = {}
    if os.path.exists(csv_path):
        with open(csv_path, encoding='utf-8', newline='') as f:
            existing = list(csv.DictReader(f))
        existing_by_key = {(r['site'], r['local_path']): r for r in existing}

    site_filter = {s for s in args.sites.split(',') if s}
    targets = [p for p in pages if p['site'] in LANGUAGES and (not site_filter or p['site'] in site_filter)]
    if args.partial_only or args.missing:
        def selected(p):
            old = existing_by_key.get((p['site'], p['local_path']))
            if args.partial_only and old and old.get('partial') == 'yes':
                return True
            if args.missing and old is None:
                return True
            return False
        targets = [p for p in targets if selected(p)]
    print(f'{len(targets)} manifest rows for foreign-language sites' + (f' (sites: {args.sites})' if site_filter else ''), flush=True)

    tasks = []
    skipped = []
    languages = set()
    for p in targets:
        ext = os.path.join(ROOT, p['extracted_text'])
        if not os.path.exists(ext):
            skipped.append((p, 'missing extract'))
            continue
        raw = open(ext, encoding='utf-8', errors='replace').read()
        text = re.sub(r'\s+\n', '\n', raw).strip()
        placeholder = bool(re.match(r'^(RAR archive|7Z archive|Comic book RAR|PNG image|JPEG image|GIF image|WebP image|EPUB|MOBI|PDF file|XLS)', text))
        if len(text) < 120 or placeholder:
            skipped.append((p, 'no readable text'))
            continue
        tasks.append((p, text))
        languages.add(LANGUAGES[p['site']])
    if args.limit:
        tasks = tasks[:args.limit]
    print(f'{len(tasks)} translatable, {len(skipped)} skipped; languages {sorted(languages)}', flush=True)

    local = LocalTranslator() if args.backend == 'nllb' else None
    method = 'nllb-200-local' if args.backend == 'nllb' else 'google-translate-gtx'
    method_note = ('Local neural machine translation (facebook/nllb-200-distilled-600M model), offline.'
                   if args.backend == 'nllb'
                   else 'Google Translate public endpoint (gtx), machine translation.')

    def work(item):
        p, text = item
        src = LANGUAGES[p['site']]
        total = len(text)
        piece = text if MAX_CHARS is None else text[:MAX_CHARS]
        partial = MAX_CHARS is not None and total > MAX_CHARS
        if local:
            pieces = chunks_from(piece, LOCAL_CHUNK.get(src, 1200))
            translated = '\n\n'.join(x.strip('\n') for x in local.translate_chunks(pieces, src))
        else:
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
            f'Method: {method_note}\n'
            f'Coverage: full extracted text ({total} characters)\n'
            'Translation date: 2026-12-18\n'
            '---\n'
        )
        with open(out_path, 'w', encoding='utf-8', newline='\n') as f:
            f.write(header + translated.strip() + '\n')
        return {
            'site': p['site'], 'language': src, 'local_path': p['local_path'], 'title': p['title'],
            'source_url': p['source_url'], 'extracted_text': p['extracted_text'],
            'translation_path': rel_path, 'chars_total': total, 'chars_translated': len(piece),
            'partial': 'yes' if partial else 'no', 'method': method,
        }

    results = []
    failed = 0
    done = 0
    for p, text in sorted(tasks, key=lambda t: (LANGUAGES[t[0]['site']], t[0]['site'], t[0]['local_path'])):
        try:
            t0 = time.time()
            row = work((p, text))
            results.append(row)
            done += 1
            print(f'[{done}/{len(tasks)}] {p["site"]} {os.path.basename(p["local_path"])} '
                  f'{len(text)} chars in {time.time()-t0:.1f}s', flush=True)
        except Exception as e:
            failed += 1
            old = existing_by_key.get((p['site'], p['local_path']))
            if old:
                results.append(old)
            print('FAIL', p['site'], os.path.basename(p['local_path']), repr(e)[:160], flush=True)

    if args.partial_only or args.missing:
        done_keys = {(r['site'], r['local_path']) for r in results}
        for r in existing:
            if (r['site'], r['local_path']) not in done_keys:
                results.append(r)
    results.sort(key=lambda r: (r['site'], r['local_path']))
    with open(csv_path, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(results)
    remaining_partial = sum(1 for r in results if r.get('partial') == 'yes')
    print(f'wrote {len(results)} translations to {csv_path}; skipped {len(skipped)}; failed {failed}; still partial {remaining_partial}', flush=True)


if __name__ == '__main__':
    main()
