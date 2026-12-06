"""sheet.py out.jpg img... -> 3-column contact sheet"""
import sys
from PIL import Image, ImageDraw
out, fs = sys.argv[1], sys.argv[2:]
w, h = 640, 360; cols = 3; rows = (len(fs) + cols - 1) // cols
S = Image.new("RGB", (cols * w, rows * h), "white"); d = ImageDraw.Draw(S)
for k, f in enumerate(fs):
    im = Image.open(f).convert("RGB").resize((w, h)); x, y = (k % cols) * w, (k // cols) * h
    S.paste(im, (x, y)); d.text((x + 6, y + 4), f.split("/")[-1], fill="red")
S.save(out, quality=85)
