"""Download one file of an archive.org item. usage: ia_get.py ID FILE KIND GAME CUSTOM NOTE"""
import sys, os, shutil, urllib.request, urllib.parse, time, ssl
sys.path.insert(0, os.path.dirname(__file__))
from lib import *

ident, fname, kind, game, custom, note = sys.argv[1:7]
url = "https://archive.org/download/%s/%s" % (ident, urllib.parse.quote(fname))
d = os.path.join(ROOT, "pages", "archive.org", ident)
os.makedirs(d, exist_ok=True)
dest = os.path.join(d, os.path.basename(fname))
time.sleep(1.5)
for i in range(4):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        ctx = ssl._create_unverified_context() if i >= 1 else None  # some archive.org nodes serve an expired certificate
        with urllib.request.urlopen(req, timeout=120, context=ctx) as r, open(dest, "wb") as f:
            shutil.copyfileobj(r, f, 1 << 20)
        break
    except urllib.error.HTTPError as e:
        print("HTTP", e.code)
        if e.code == 429:
            time.sleep(15 * 2 ** i); continue
        sys.exit(1)
    except Exception as e:
        print("ERR", e); time.sleep(5)
n = os.path.getsize(dest)
add_manifest(url, "", n, "pages/archive.org/%s/%s" % (ident, os.path.basename(fname)), kind, game, custom, note)
print("saved", dest, n)
