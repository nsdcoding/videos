import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from functools import lru_cache

W, H = 1920, 1080
FD = '/home/user/videos/work/fonts/'
FONTS = {
    'title': FD + 'YatraOne-Regular.ttf',
    'kw': FD + 'RozhaOne-Regular.ttf',
    'sub': FD + 'Hind-SemiBold.ttf',
    'ui': FD + 'Hind-Bold.ttf',
    'en': FD + 'Poppins-Bold.ttf',
}
GOLD_TOP = np.array([250, 226, 160], np.float32)   # RGB
GOLD_BOT = np.array([200, 145, 55], np.float32)
CREAM = (250, 240, 215)
INDIGO = (24, 26, 64)


@lru_cache(maxsize=64)
def font(kind, size):
    return ImageFont.truetype(FONTS[kind], size, layout_engine=ImageFont.Layout.RAQM)


def wrap(text, kind, size, maxw):
    f = font(kind, size)
    if '\n' in text:
        return [l for p in text.split('\n') for l in wrap(p, kind, size, maxw)]
    words = text.split(' ')
    lines, cur = [], ''
    for w_ in words:
        t = (cur + ' ' + w_).strip()
        if f.getlength(t) <= maxw or not cur:
            cur = t
        else:
            lines.append(cur); cur = w_
    if cur: lines.append(cur)
    return lines


@lru_cache(maxsize=4096)
def text_sprite(text, kind, size, style='white', maxw=1600, align='center', lh=1.25, shadow=True):
    """Return RGBA float32 premultiplied-free array (H,W,4) 0..1"""
    f = font(kind, size)
    lines = wrap(text, kind, size, maxw)
    asc, desc = f.getmetrics()
    lhpx = int((asc + desc) * lh)
    widths = [int(f.getlength(l)) for l in lines]
    tw = max(widths) + 40
    th = lhpx * len(lines) + 40
    mask = Image.new('L', (tw, th), 0)
    d = ImageDraw.Draw(mask)
    for i, l in enumerate(lines):
        x = 20 + {'center': (tw - 40 - widths[i]) // 2, 'left': 0, 'right': tw - 40 - widths[i]}[align]
        d.text((x, 20 + i * lhpx), l, font=f, fill=255)
    m = np.asarray(mask, np.float32) / 255
    if style == 'gold':
        g = np.linspace(0, 1, th)[:, None, None]
        # per-line gradient
        g = ((np.arange(th) - 20) % lhpx) / lhpx
        g = np.clip(g, 0, 1)[:, None, None]
        rgb = GOLD_TOP * (1 - g) + GOLD_BOT * g
        rgb = np.broadcast_to(rgb, (th, tw, 3)) / 255
    elif style == 'cream':
        rgb = np.broadcast_to(np.array(CREAM, np.float32) / 255, (th, tw, 3))
    elif style == 'indigo':
        rgb = np.broadcast_to(np.array(INDIGO, np.float32) / 255, (th, tw, 3))
    else:
        rgb = np.ones((th, tw, 3), np.float32)
    out = np.dstack([rgb, m]).astype(np.float32)
    if shadow:
        sh = cv2.GaussianBlur(m, (0, 0), max(2, size / 14))
        sh = np.roll(np.roll(sh, 3, 0), 2, 1) * 0.85
        a = m + sh * (1 - m)
        col = (rgb * m[..., None]) / np.maximum(a, 1e-4)[..., None]
        out = np.dstack([col, a]).astype(np.float32)
    return out


def blend(dst, spr, x, y, alpha=1.0):
    """alpha-blend RGBA float sprite (0..1) onto float dst (0..1 RGB) at top-left (x,y)."""
    x, y = int(round(x)), int(round(y))
    h, w = spr.shape[:2]
    x0, y0 = max(x, 0), max(y, 0)
    x1, y1 = min(x + w, dst.shape[1]), min(y + h, dst.shape[0])
    if x1 <= x0 or y1 <= y0 or alpha <= 0.001:
        return
    s = spr[y0 - y:y1 - y, x0 - x:x1 - x]
    a = s[..., 3:4] * alpha
    if dst.shape[2] == 4:
        d = dst[y0:y1, x0:x1]
        da = d[..., 3:4]
        na = a + da * (1 - a)
        rgb = (s[..., :3] * a + d[..., :3] * da * (1 - a)) / np.maximum(na, 1e-5)
        dst[y0:y1, x0:x1] = np.concatenate([rgb, na], 2)
        return
    dst[y0:y1, x0:x1] = dst[y0:y1, x0:x1] * (1 - a) + s[..., :3] * a


def scaled(spr, s):
    if abs(s - 1) < 0.01:
        return spr
    return cv2.resize(spr, None, fx=s, fy=s, interpolation=cv2.INTER_LINEAR)


def rounded_rect(w, h, r, fill, alpha, border=None, bw=3):
    """RGBA float sprite of a rounded rectangle; fill RGB 0..255"""
    w, h = int(w), int(h)
    sc = 2
    im = Image.new('RGBA', (w * sc, h * sc), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w * sc - 1, h * sc - 1], r * sc, fill=tuple(fill) + (int(alpha * 255),),
                        outline=(tuple(border) + (255,)) if border else None, width=bw * sc)
    im = im.resize((w, h), Image.LANCZOS)
    a = np.asarray(im, np.float32) / 255
    return a


@lru_cache(maxsize=256)
def rr_cached(w, h, r, fill, alpha, border=None, bw=3):
    return rounded_rect(w, h, r, fill, alpha, border, bw)


def ease(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3


def ease_back(x):
    x = min(max(x, 0.0), 1.0)
    c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


DEV = '०१२३४५६७८९'
def dev(n):
    return ''.join(DEV[int(c)] for c in str(n))
