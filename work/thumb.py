from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
WD = '/home/user/videos/work/'
F = lambda n, s: ImageFont.truetype(WD + 'fonts/' + n, s, layout_engine=ImageFont.Layout.RAQM)
W, H = 1280, 720
art = Image.open(WD + 'img/thumb_art.png').convert('RGB').resize((W, H), Image.LANCZOS)
# left darkening gradient for text legibility
g = np.linspace(1, 0, W)[None, :] ** 1.3
g = np.clip(g * 1.25, 0, 1) * 0.78
dark = (np.asarray(art, np.float32) * (1 - g[..., None]) + np.array([12, 12, 36]) * g[..., None]).astype(np.uint8)
im = Image.fromarray(dark).convert('RGBA')

def gold_text(img, xy, text, font, stroke=8):
    # shadow
    sh = Image.new('RGBA', img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((xy[0] + 6, xy[1] + 8), text, font=font, fill=(0, 0, 0, 230), stroke_width=stroke, stroke_fill=(0, 0, 0, 230))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d = ImageDraw.Draw(img)
    d.text(xy, text, font=font, fill=(0, 0, 0, 0), stroke_width=stroke, stroke_fill=(20, 14, 40, 255))
    mask = Image.new('L', img.size, 0)
    ImageDraw.Draw(mask).text(xy, text, font=font, fill=255)
    bbox = mask.getbbox()
    grad = Image.new('RGBA', img.size)
    arr = np.zeros((img.size[1], img.size[0], 4), np.uint8)
    y0, y1 = bbox[1], bbox[3]
    t = np.clip((np.arange(img.size[1]) - y0) / max(1, y1 - y0), 0, 1)[:, None]
    top = np.array([255, 236, 170]); bot = np.array([214, 150, 50])
    arr[..., :3] = (top * (1 - t) + bot * t)[:, None, :].repeat(img.size[0], 1).reshape(img.size[1], img.size[0], 3)
    arr[..., 3] = 255
    grad = Image.fromarray(arr)
    img.paste(grad, (0, 0), mask)

gold_text(im, (48, 40), 'चाणक्य', F('YatraOne-Regular.ttf', 190))
gold_text(im, (60, 245), 'नीति', F('YatraOne-Regular.ttf', 190))
d = ImageDraw.Draw(im)
# saffron strip
f2 = F('Hind-Bold.ttf', 50)
txt = '17 मिनट में पूरी किताब'
tw = d.textlength(txt, font=f2)
d.rounded_rectangle([48, 492, 48 + tw + 44, 572], 16, fill=(236, 128, 28, 255))
d.text((70, 500), txt, font=f2, fill=(24, 18, 50, 255))
# badge
f3 = F('Hind-Bold.ttf', 34)
b = 'हिंदी सारांश · ऑडियोबुक'
bw = d.textlength(b, font=f3)
d.rounded_rectangle([48, 600, 48 + bw + 36, 656], 28, outline=(230, 190, 110, 255), width=3, fill=(16, 16, 44, 210))
d.text((66, 604), b, font=f3, fill=(250, 236, 205, 255))
# pustika app icon from banner
ban = np.load(WD + 'banner_rgba.npy', mmap_mode='r')
bx, by = map(int, open(WD + 'banner_pos.txt').read().split())
fr = np.array(ban[200])
icon = Image.fromarray(fr[873 - by:1012 - by, 84 - bx:224 - bx]).resize((96, 96), Image.LANCZOS)
im.alpha_composite(icon, (W - 120, H - 118))
im.convert('RGB').save(WD + 'thumbnail.jpg', quality=93)
print('thumb ok')
