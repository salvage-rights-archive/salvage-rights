import csv, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s = open("lib.py", encoding="utf-8", newline="").read()
a = s.index("def get(")
b = s.index("def log_search")
new = '''def get(url, timeout=60, tries=4, binary=True):
    """One request at a time, 1.5 s apart, backoff on 429/5xx. Uses curl (system cert store). Returns (status, bytes)."""
    import subprocess
    global FETCHES, LAST
    for i in range(tries):
        wait = 1.5 - (time.time() - LAST)
        if wait > 0:
            time.sleep(wait)
        LAST = time.time()
        FETCHES += 1
        p = subprocess.run(["curl", "-s", "-L", "-m", str(timeout), "-A", UA, "-w", "\\n%{http_code}", url],
                           capture_output=True)
        out = p.stdout
        i2 = out.rfind(b"\\n")
        body, code = out[:i2], out[i2 + 1:]
        try:
            code = int(code)
        except ValueError:
            code = 0
        if code in (429, 503, 502, 504, 0):
            time.sleep(10 * (2 ** i))
            continue
        return code, body
    return 0, b""


'''
open("lib.py", "w", encoding="utf-8", newline="").write(s[:a] + new + s[b:])
rows = list(csv.reader(open("searches.csv", encoding="utf-8")))
rows = [r for r in rows if r[0] not in ("zenodo", "commons.wikimedia.org", "arquivo.pt", "osf.io")]
csv.writer(open("searches.csv", "w", newline="", encoding="utf-8"), lineterminator="\n").writerows(rows)
print(len(rows))
o = open("other_search.py", encoding="utf-8").read().replace("size=50&q=", "size=25&q=")
open("other_search.py", "w", encoding="utf-8", newline="").write(o)
