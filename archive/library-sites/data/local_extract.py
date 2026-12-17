import gzip, os, re, zipfile, mailbox, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
# btech22 zip listing
z = zipfile.ZipFile("pages/archive.org/btech22/btech22.zip")
print([(i.filename, i.file_size) for i in z.infolist()])
os.makedirs("extracted/pages/archive.org/btech22", exist_ok=True)
z.extractall("extracted/pages/archive.org/btech22")
# mbox scan
for fn in ["rec.games.mecha.20140831.mbox.gz", "rec.games.mecha.20140428.mbox.gz"]:
    raw = gzip.open("pages/archive.org/usenet-rec.games/" + fn).read()
    print(fn, len(raw))
    msgs = raw.split(b"\nFrom ")
    print(" messages ~", len(msgs))
    bt = [m for m in msgs if re.search(rb"battle ?tech|btech|mechwarrior", m, re.I)]
    print(" battletech messages", len(bt))
    open("extracted/pages/archive.org/_" + fn + ".bt-only.txt", "wb").write(b"\nFrom ".join(bt))
    custom = [m for m in bt if re.search(rb"custom|house rule|design|\.mtf|\.blk|variant|scenario", m, re.I)]
    print(" with design/custom words", len(custom))
