"""raw/ -> assets/: key characters and props off magenta, copy backgrounds; write render/sizes.json"""
import os, sys, json, subprocess
from PIL import Image
os.makedirs("assets", exist_ok=True)
sizes = {}
for f in sorted(os.listdir("raw")):
    n, ext = os.path.splitext(f)
    if ext != ".png": continue
    src, dst = f"raw/{f}", f"assets/{f}"
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        if n.startswith("bg_"):
            Image.open(src).convert("RGB").save(dst)
        else:
            subprocess.run([sys.executable, "tools/key.py", src, f"assets/{n}", "--single"], check=True, capture_output=True)
    if not n.startswith("bg_"): sizes[n] = list(Image.open(dst).size)
ALIAS = {"bg_messy": "bg_bedroom_messy", "bg_wardrobe": "bg_bedroom", "bg_univ": "bg_tokyo", "bg_store": "bg_wardrobe", "bg_night": "bg_bedroom", "bg_bedroom_messy": "bg_messy",
         "bg_sunrise": "bg_tidy", "shirt_gift_folded": "shirt_gift", "tv": "manual", "laptop": "phone", "wardrobe": "bg_wardrobe",
         "dumbbell": "brain", "weight": "trash_bag", "briefcase": "tax_folder", "sakura": "joy", "lightbulb": "joy", "magnifier": "calendar", "phone": "idcard"}
have = {os.path.splitext(f)[0] for f in os.listdir("assets")}
alias = {}
for k, v in ALIAS.items():
    while k not in have and v not in have and v in ALIAS: v = ALIAS[v]
    if k not in have: alias[k] = v
json.dump({"sizes": sizes, "alias": alias}, open("render/sizes.json", "w"))
print("aliased:", alias)
print(len(sizes), "keyed")
