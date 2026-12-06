"""raw/ -> assets/: key characters and props off magenta, copy backgrounds; write render/sizes.json"""
import os, sys, json, subprocess
from PIL import Image
os.makedirs("assets", exist_ok=True)
sizes = {}
import numpy as np
def unframe(im):
    """Some backgrounds come back as a framed picture on white: crop the frame off and refill 16:9."""
    a = np.asarray(im.convert("L")).astype(float)
    def edge(rows):
        n = 0
        for r in rows:
            if r.std() < 6 and r.mean() > 225: n += 1
            else: break
        return n
    t, b, l, r = edge(a), edge(a[::-1]), edge(a.T), edge(a.T[::-1])
    if min(t, b, l, r) < 20: return im
    W, H = im.size
    im = im.crop((l + 6, t + 6, W - r - 6, H - b - 6))
    w, h = im.size; tw = min(w, h * 16 / 9); th = tw * 9 / 16
    im = im.crop(((w - tw) / 2, (h - th) / 2, (w + tw) / 2, (h + th) / 2))
    return im.resize((1344, 768), Image.LANCZOS)
for f in sorted(os.listdir("raw")):
    n, ext = os.path.splitext(f)
    if ext != ".png": continue
    src, dst = f"raw/{f}", f"assets/{f}"
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        if n.startswith("bg_"):
            im = Image.open(src).convert("RGB"); im = unframe(im); im.save(dst)
        else:
            subprocess.run([sys.executable, "tools/key.py", src, f"assets/{n}", "--single"], check=True, capture_output=True)
    if not n.startswith("bg_"): sizes[n] = list(Image.open(dst).size)
names = []
_c = lambda n, *a, **k: names.append(n)
exec(open("tools/jobs.py").read(), {"char": _c, "prop": _c, "bg": _c, "dict": dict})
names += ["briefcase"]
have = {os.path.splitext(f)[0] for f in os.listdir("assets")}
anybg = sorted(h for h in have if h.startswith("bg_"))
alias = {}
for n in names:
    if n in have: continue
    alias[n] = (anybg[0] if anybg else "lead") if n.startswith("bg_") else "lead" if n.startswith("lead") else ("heart" if "heart" in have else "lead")
json.dump({"sizes": sizes, "alias": alias}, open("render/sizes.json", "w"))
print("aliased:", alias)
print(len(sizes), "keyed")
