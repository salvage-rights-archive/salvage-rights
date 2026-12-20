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
--sites a,b limits the work to those site slugs (retranslates their rows).
The classicbattletech_freeforums pages are translated line by line with phpBB
label normalization, English date conversion and symbol-noise cleanup.
"""
import argparse
import concurrent.futures
import csv
import json
import os
import re
import time
import unicodedata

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
    'battletech_zh_huiji': 'zh',
    'battletech_zh_gcores': 'zh',
    'battletech_zh_bilibili': 'zh',
    'battletech_ko_naver': 'ko',
    'battletech_ko_github': 'ko',
    'battletech_ko_dcinside': 'ko',
    'battletech_pt_tribogamer': 'pt',
    'fondationdraco': 'fr',
    'edgepedia_hi': 'hi',
    'edgepedia_ar': 'ar',
    'btbr_club': 'pt',
    'ziprpg': 'pt',
    'forum_adrenaline': 'pt',
    'cabattletech': 'es',
    'cbtenargentina': 'es',
    'btchile': 'es',
    'arpenteurs': 'fr',
    'ephemere': 'fr',
    'warmania': 'fr',
    'mechkrieger': 'de',
    'mechworld': 'de',
    'strategiespielefreunde': 'de',
    'battlepod': 'de',
    'battletech_eu_info': 'de',
    'goblins': 'it',
    'associazioneala': 'it',
    'cofradiadragon': 'es',
    'habemusludum': 'es',
    'barrilungos': 'es',
    'battletech_eu': 'nl',
    'amsterdam6shooters': 'nl',
    'battlefieldpilsen': 'cs',
    'powerfist': 'da',
    'jedynai': 'pl',
    'psbwar': 'pl',
    'czakiczaki': 'pl',
    'portbelisario': 'es',
    'losplumasrojas': 'es',
    'hastaelultimocartucho': 'es',
    'chtulhusworkshop': 'es',
}
LANGUAGE_NAMES = {'ja': 'Japanese', 'de': 'German', 'ru': 'Russian', 'pt': 'Portuguese', 'fr': 'French', 'es': 'Spanish', 'nl': 'Dutch', 'it': 'Italian', 'cs': 'Czech', 'da': 'Danish', 'pl': 'Polish', 'zh': 'Chinese', 'ko': 'Korean', 'hi': 'Hindi', 'ar': 'Arabic'}

NLLB_MODEL = 'facebook/nllb-200-distilled-600M'
NLLB_LANG = {
    'ja': ('jpn_Jpan', 'eng_Latn'),
    'de': ('deu_Latn', 'eng_Latn'),
    'ru': ('rus_Cyrl', 'eng_Latn'),
    'fr': ('fra_Latn', 'eng_Latn'),
    'es': ('spa_Latn', 'eng_Latn'),
    'pt': ('por_Latn', 'eng_Latn'),
    'zh': ('zho_Hans', 'eng_Latn'),
    'ko': ('kor_Hang', 'eng_Latn'),
    'hi': ('hin_Deva', 'eng_Latn'),
    'ar': ('arb_Arab', 'eng_Latn'),
    'nl': ('nld_Latn', 'eng_Latn'),
    'it': ('ita_Latn', 'eng_Latn'),
    'cs': ('ces_Latn', 'eng_Latn'),
    'da': ('dan_Latn', 'eng_Latn'),
    'pl': ('pol_Latn', 'eng_Latn'),
}
# character budget per chunk (model input limit is 512 tokens)
LOCAL_CHUNK = {'ja': 600, 'zh': 350, 'ko': 500, 'hi': 1000, 'ar': 900}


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


# --- ClassicBattletech.es FreeForum cleanup ---------------------------------
# phpBB pages have many short navigation labels and table cells. Translating
# them as one blob makes NLLB merge every line and emit emoji/arrow noise.
# For this site the text is translated line by line, known phpBB labels are
# normalized, dates are converted to English abbreviations and symbol noise is
# removed from the output.

FORUM_SITE = 'classicbattletech_freeforums'

FORUM_EN = {
    # phpBB navigation, buttons and labels
    'Portal': 'Portal', 'Arcade': 'Arcade', 'Calendar': 'Calendar', 'Chat': 'Chat',
    'FAQ': 'FAQ', 'Search': 'Search', 'Register': 'Register', 'Welcome': 'Welcome',
    'Identificarse': 'Log in', 'Topics': 'Topics', 'Author': 'Author', 'Message': 'Message',
    'Replies': 'Replies', 'Views': 'Views', 'Last post': 'Last post', 'Top': 'Top',
    'Forum': 'Forum', 'Posts': 'Posts', 'Off Topics': 'Off Topic', 'Arsenal': 'Arsenal',
    'Workshop': 'Workshop', 'ClassicBattletech': 'ClassicBattletech',
    'Board index': 'Board index', 'Legal': 'Legal', 'Privacy': 'Privacy',
    'Terms of Use': 'Terms of Use', 'Legal / TOS': 'Legal / Terms of Use',
    'Donate Now': 'Donate Now', 'Switch to mobile style': 'Switch to mobile style',
    'Jump to:': 'Jump to:', 'Select a forum': 'Select a forum',
    'Who is online': 'Who is online', 'Search for:': 'Search for:',
    'Page 1 of 1': 'Page 1 of 1', 'Página 1 de 1': 'Page 1 of 1',
    'View unanswered posts | View active topics': 'View unanswered posts | View active topics',
    'View unanswered posts': 'View unanswered posts', 'View active topics': 'View active topics',
    'Previous topic | Next topic': 'Previous topic | Next topic',
    'Tema previo | Siguiente tema': 'Previous topic | Next topic',
    'Tema previo': 'Previous topic', 'Siguiente tema': 'Next topic',
    'Imprimir vista': 'Print view',
    'Contact Us | All times are UTC': 'Contact Us | All times are UTC',
    'Contact Us | All times are UTC + 1 hour': 'Contact Us | All times are UTC + 1 hour',
    'Contact Us | All times are UTC + 1 hour [ DST ]': 'Contact Us | All times are UTC + 1 hour [ DST ]',
    'Contact Us': 'Contact Us', 'All times are UTC': 'All times are UTC',
    'All times are UTC + 1 hour': 'All times are UTC + 1 hour',
    'All times are UTC + 1 hour [ DST ]': 'All times are UTC + 1 hour [ DST ]',
    # board names and forum sections
    'Noticias': 'News', 'Presentaciones': 'Introductions', 'Reglamento': 'Rules',
    'Consultorio': 'Help Desk', 'Programas': 'Software', 'Juegos': 'Games',
    'Videos': 'Videos', 'Propuestas': 'Suggestions', 'Traducciones': 'Translations',
    'Miniaturas': 'Miniatures', 'Discusión general': 'General Discussion',
    'Mundo Battletech': 'BattleTech World', 'Salón de oficiales': "Officers' Lounge",
    'El zoco persa': 'The Persian Bazaar', "Moe's bar": "Moe's Bar",
    'Mechs Esfera Interior': 'Inner Sphere Mechs', 'Mechs clanes': 'Clan Mechs',
    'Mechs de los clanes': 'Clan Mechs',
    'Vehículos Esfera Interior': 'Inner Sphere Vehicles',
    'Vehiculos Esfera Interior': 'Inner Sphere Vehicles',
    'Vehículos clanes': 'Clan Vehicles', 'Vehículos de los clanes': 'Clan Vehicles',
    'Cazas Esfera Interior': 'Inner Sphere Aerospace Fighters',
    'Cazas clanes': 'Clan Aerospace Fighters',
    'Taller de pintura': 'Painting Workshop', 'Donde jugar': 'Where to Play',
    'Roleos y partidas': 'Roleplaying and Games',
    'Partidas Quedadas y Torneos': 'Games, Meetups and Tournaments',
    'Tambores de Guerra': 'Drums of War', 'Liga NBT': 'NBT League',
    'Otras unidades': 'Other Units', 'Classicbattletech.es TRO': 'ClassicBattletech.es TRO',
    'TRO 2010': 'TRO 2010', 'TRO 2011': 'TRO 2011', 'TRO 2012': 'TRO 2012',
    # ranks
    'Veterano': 'Veteran', 'Novato': 'Newbie', 'Elite': 'Elite', 'Regular': 'Regular',
    'Site Admin': 'Site Admin',
    # common post labels and signatures
    'Adjunto:': 'Attachment:', 'Attachments:': 'Attachments:', 'Citar:': 'Quote:',
    'Quote:': 'Quote:', 'Code:': 'Code:', 'Components:': 'Components:',
    'Clanes:': 'Clans:', 'Horarios:': 'Schedule:', 'Mechs:': 'Mechs:',
    'Protomechs:': 'ProtoMechs:', 'Vehiculos/Elementales:': 'Vehicles/Elementals:',
    'Armament:': 'Armament:', 'Explicaciones:': 'Explanations:', 'Reputación': 'Reputation',
    'Estadísticas': 'Statistics', 'Anuncio': 'Announcement', 'Anuncios': 'Announcements',
    'Fijo': 'Sticky', 'Recortables': 'Papercraft', 'Deteriorado': 'Damaged',
    'Balísticas': 'Ballistics', 'Energía': 'Energy', 'Misiles': 'Missiles',
    'Sufijos': 'Suffixes', 'Vacaciones': 'Holidays', 'Normas.': 'Rules.',
    'PROBLEMAS': 'PROBLEMS', 'Montamos?': 'Shall we play?', 'dice': 'says',
    'VENDO:': 'FOR SALE:', 'ROL:': 'RPG:', 'MINIATURAS:': 'MINIATURES:',
    'PARCHES:': 'PATCHES:', 'presentandome': 'Introducing myself',
    'Bienvenido!': 'Welcome!', 'Bienvenido': 'Welcome', 'Bienvenido.': 'Welcome.',
    'Bienvenido,': 'Welcome,', 'Bienvenida!': 'Welcome!', '¡Bienvenido!': 'Welcome!',
    'Bienvenido...': 'Welcome...',
    'Bienvenido a ClassicBattletech.es': 'Welcome to ClassicBattletech.es',
    'Bienvenido al foro!': 'Welcome to the forum!',
    'Hola': 'Hello', 'Hola.': 'Hello.', 'Buenas': 'Hello', 'Chao!!': 'Bye!!',
    'Saludos': 'Regards', 'saludos': 'Regards', 'saludos.': 'Regards.',
    'Gracias!': 'Thanks!', 'Gracias.': 'Thanks.', 'Gracias': 'Thanks',
    '¡Gracias!': 'Thanks!', '¡Enhorabuena!': 'Congratulations!', 'Genial!!!': 'Great!!!',
    'interesante...': 'interesting...',
    'Agente de Battletech 346.': 'Battletech Agent 346.',
    'No se vive celebrando victorias, sino superando derrotas.': 'One does not live by celebrating victories, but by overcoming defeats.',
    'Hoy me he levantado revolucionario': 'Today I woke up a revolutionary',
    'Imperialista Davion sin complejos.': 'Unapologetic Davion imperialist.',
    "Por, ella, origen y solución de todos los problemas del hombre. ¿Quien no ha querido tomarse una Duff en el bar de Moe?": "For her, the origin and solution of all man's problems. Who hasn't wanted to have a Duff at Moe's bar?",
    'Desconecto la eyeccion automatica.': 'Automatic ejection disconnected.',
    'Desconecto la eyección automática.': 'Automatic ejection disconnected.',
    'Blog de mechispania ‹ classicbattletech.es': 'mechispania blog ‹ classicbattletech.es',
}

SPANISH_WORDS = set('''
    de del la el los las un una unos unas y o que en por para con sin sobre entre
    hasta desde al se su sus mi mis tu tus te me nos le les lo es son fue era ser
    estar está están hay han ha he has hemos yo él ella ellos ellas nosotros
    vosotros este esta estos estas ese esa esos esas esto eso como cómo más mas
    pero muy ya sí si no ni cuando cuándo donde dónde quien quién cual cuál todo
    toda todos todas tiene tengo tienes tienen puede puedo puedes pueden hacer
    hace hacen ver visto tema temas mensaje mensajes foro usuario usuarios página
    páginas vista hola gracias saludos bueno buena buenos buenas día días hoy ayer
    mañana noche tarde aquí ahí allí porque pues bien mucho mucha muchos muchas poco
    poca también tampoco siempre nunca ahora entonces luego después antes mientras
    aunque sino solo sólo cada otro otra otros otras mismo misma nuevo nueva nuevos
    nuevas gran grande grandes mejor peor primero primera segundo segunda último
    última juego juegos partida partidas mech mechs clan clanes guerra batalla
    batallas unidad unidades pregunta preguntas respuesta respuestas cita citar
    imagen imágenes foto fotos enlace enlaces reglas reglamento ejército ejercito
    mundo taller
'''.split())

FORUM_SKIP_RE = re.compile(
    r'^(?:Page \d+ of \d+|Go to page\b|\[ \d+ (?:posts|topics|mensajes|temas) \]|'
    r'Joined\s*:|Posts\s*:|Reputation\s*:|Highscores\s*:|Has thanked\s*:|Have thanks\s*:|'
    r'Location\s*:|Last edited by\b|Last visit was\s*:|It is currently\b|'
    r'Contact Us\b|Powered by phpBB\b|Hosted by\b|©|About FreeForums\b|About FreeForms\b|'
    r'Advertising Opportunities\b|A member of the Crowdgather\b|A Member of the Crowdgather\b|'
    r'Contact FreeForums\.org\b|Donate Now\b|Report Violation\b|Switch to mobile style\b|'
    r'View unanswered posts\b|Search for\s*:|Jump to\s*:|Select a forum\b|Who is online\b|'
    r'Users browsing this forum\s*:|You cannot\b|You can not\b|You do not have\b|'
    r'Board index\b|Post subject\s*:|Posted\s*:|Welcome\b|TRO \d{4}\b|'
    r'Classicbattletech\.es TRO\b|Create a free forum\b|Off Topics\b)'
)

WEEKDAY_ES = {'lun': 'Mon', 'mar': 'Tue', 'mié': 'Wed', 'mie': 'Wed', 'jue': 'Thu',
              'vie': 'Fri', 'sáb': 'Sat', 'sab': 'Sat', 'dom': 'Sun'}
MONTH_ES = {'ene': 'Jan', 'feb': 'Feb', 'mar': 'Mar', 'abr': 'Apr', 'may': 'May',
            'jun': 'Jun', 'jul': 'Jul', 'ago': 'Aug', 'sep': 'Sep', 'set': 'Sep',
            'oct': 'Oct', 'nov': 'Nov', 'dic': 'Dec'}
ALLOWED_SYMBOLS = set('©®™°•·–—…“”‘’«»‹›¿¡€£¥')
ALLOWED_MARKS = set('\u0300\u0301\u0302\u0303\u0308\u0327')


def normalize_dates(s):
    """Convert Spanish weekday and month abbreviations in forum dates."""
    def fix(m):
        wd, mon, rest = m.group(1), m.group(2), m.group(3)
        wd_en = WEEKDAY_ES.get(wd.lower(), wd)
        mon_en = MONTH_ES.get(mon.lower(), mon)
        return f'{wd_en} {mon_en}{rest}'
    return re.sub(r'\b(Lun|Mar|Mié|Jue|Vie|Sáb|Sab|Dom)\s+([A-Za-z]{3})\b(.*)', fix, s)


def strip_symbol_noise(text):
    """Remove emoji, arrows, modifiers and other symbols NLLB emits."""
    out = []
    for ch in text:
        if ch in '\n\t' or ord(ch) < 128 or ch in ALLOWED_SYMBOLS:
            out.append(ch)
            continue
        cat = unicodedata.category(ch)
        if cat[0] in 'LNP' or cat == 'Sc':
            out.append(ch)
            continue
        if cat == 'Mn':
            if ch in ALLOWED_MARKS and out and out[-1][-1:].isalpha():
                out.append(ch)
        # all other symbols (So, Sk, Sm, Cf, Cc, Cs, Co ...) are dropped
    s = ''.join(out)
    s = re.sub(r'[ \t\u00a0]+', ' ', s)
    s = re.sub(r'\s+([,.;:!?])', r'\1', s)
    s = re.sub(r"(?<=[A-Za-z]) '(?=[a-z])", "'", s)
    s = re.sub(r'\(\s+', '(', s)
    s = re.sub(r'\s+\)', ')', s)
    return s.strip()


def spanish_like(s):
    if any(ch in 'áéíóúüñÁÉÍÓÚÜÑ¿¡' for ch in s):
        return True
    words = re.findall(r'[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+', s.lower())
    return any(word in SPANISH_WORDS for word in words)


def forum_post_edit(s):
    s = strip_symbol_noise(s)
    s = normalize_dates(s)
    s = re.sub(r'^Posted by (?=(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b)', 'Posted: ', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return s


def prepare_forum(text):
    raw_lines = text.replace('\xa0', ' ').split('\n')
    i = 0
    head = []
    while i < len(raw_lines):
        s = re.sub(r'\s+', ' ', raw_lines[i]).strip()
        if not head and not s:
            i += 1
            continue
        if s and re.match(r'^(SOURCE|WAYBACK CAPTURE|LIVE FETCH|COMMON CRAWL CAPTURE|FILE|TITLE):', s):
            head.append(s)
            i += 1
            continue
        break
    while i < len(raw_lines) and not raw_lines[i].strip():
        i += 1
    pending = []
    pending_pos = {}

    def seg(s):
        s = s.strip()
        if not s:
            return ('lit', '')
        if s in FORUM_EN:
            return ('lit', FORUM_EN[s])
        if not re.search(r'[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]', s):
            return ('lit', s)
        if s.startswith(('http://', 'https://', 'www.')) or ' ' not in s:
            return ('lit', s)
        if FORUM_SKIP_RE.match(s):
            return ('lit', normalize_dates(strip_symbol_noise(s)))
        if not spanish_like(s):
            return ('lit', normalize_dates(strip_symbol_noise(s)))
        if s not in pending_pos:
            pending_pos[s] = len(pending)
            pending.append(s)
        return ('tr', pending_pos[s])

    def line_parts(s):
        if not s:
            return [('lit', '')]
        if s in FORUM_EN:
            return [('lit', FORUM_EN[s])]
        if re.fullmatch(r'[\s_\-=]+', s):
            return [('lit', s)]
        m = re.match(r'^(Post subject|Asunto)\s*:\s*(.*)$', s, re.I)
        if m:
            rest = m.group(2).strip()
            if rest:
                return [('lit', 'Post subject: '), seg(rest)]
            return [('lit', 'Post subject:')]
        m = re.match(r'^(Posted|Publicado|Joined|Registrado)\s*:\s*(.*)$', s, re.I)
        if m:
            label = 'Posted' if m.group(1).lower() in ('posted', 'publicado') else 'Joined'
            rest = normalize_dates(m.group(2).strip())
            return [('lit', f'{label}: {rest}'.strip())]
        m = re.match(r'^(Location|Ubicación)\s*:\s*(.*)$', s, re.I)
        if m:
            return [('lit', 'Location: ' + strip_symbol_noise(m.group(2).strip()))]
        if '»' in s:
            parts = []
            for idx, crumb in enumerate(s.split('»')):
                if idx:
                    parts.append(('lit', ' » '))
                parts.append(seg(crumb))
            return parts
        if ' | ' in s:
            parts = []
            for idx, cell in enumerate(s.split(' | ')):
                if idx:
                    parts.append(('lit', ' | '))
                parts.append(seg(cell))
            return parts
        return [seg(s)]

    out_lines = [[('lit', h)] for h in head] + [[('lit', '')]]
    for raw_line in raw_lines[i:]:
        s = re.sub(r'\s+', ' ', raw_line.replace('\xa0', ' ')).strip()
        s = re.sub(r'\s*\|\s*', ' | ', s)
        s = re.sub(r'^(?:\s*\|\s*)+', '', s)
        s = re.sub(r'(?:\s*\|\s*)+$', '', s).strip()
        if not s:
            continue
        out_lines.append(line_parts(s))
    return out_lines, pending


def translate_forum_text(text, local, src):
    out_lines, pending = prepare_forum(text)
    chunks = []
    owners = []
    for idx, s in enumerate(pending):
        src_norm = normalize_dates(s)
        pieces = chunks_from(src_norm, 1200) or [src_norm]
        for piece in pieces:
            chunks.append(piece)
            owners.append(idx)
    piece_lists = [[] for _ in pending]
    if chunks:
        translated = local.translate_chunks(chunks, src)
        for idx, piece in zip(owners, translated):
            piece_lists[idx].append(forum_post_edit(piece))
    rendered = []
    for item in out_lines:
        buf = ''
        for kind, val in item:
            if kind == 'lit':
                buf += val
            else:
                buf += ' '.join(x for x in piece_lists[val] if x)
        buf = re.sub(r'[ \t]+', ' ', buf).strip()
        buf = normalize_dates(buf)
        buf = re.sub(r'\s*»\s*', ' » ', buf)
        buf = re.sub(r'\s*\|\s*', ' | ', buf)
        rendered.append(buf.strip())
    while rendered and not rendered[-1]:
        rendered.pop()
    return '\n'.join(rendered)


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
        body = piece
        meta = re.match(r'^(?:(?:SOURCE|LIVE FETCH|WAYBACK CAPTURE|COMMON CRAWL CAPTURE|FILE|TITLE):[^\n]*\n)+\n?', piece)
        if meta and p['site'] != FORUM_SITE:
            body = piece[meta.end():]
        if local:
            if p['site'] == FORUM_SITE:
                translated = translate_forum_text(piece, local, src)
            else:
                pieces = chunks_from(body, LOCAL_CHUNK.get(src, 1200))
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
            f'Translation date: {time.strftime("%Y-%m-%d", time.gmtime())}\n'
            '---\n'
        )
        with open(out_path, 'w', encoding='utf-8', newline='\n') as f:
            f.write(header + translated.strip() + '\n')
        return {
            'site': p['site'], 'language': src, 'local_path': p['local_path'], 'title': p['title'],
            'source_url': p['source_url'], 'extracted_text': p['extracted_text'],
            'translation_path': rel_path, 'chars_total': total, 'chars_translated': len(piece) if partial else total,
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
