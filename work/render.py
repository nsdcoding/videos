import os, sys, math, json, subprocess, random
import numpy as np, cv2
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont
import gfx
from gfx import W, H, text_sprite, blend, scaled, rr_cached, ease, ease_out, ease_back, dev
import timeline as TL
import plan
import rig as RIG

FPS = 30
WD = '/home/user/videos/work/'
cv2.setNumThreads(1)

SHOTS = TL.build_shots()
SUBS = TL.sub_chunks()
TD = TL.TD
CH_TITLE = {c['n']: c['title'] for c in TL.chapters}

# ---------------- audio envelope -----------------
def audio_env():
    p = WD + 'env.npy'
    if os.path.exists(p):
        return np.load(p)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', WD + 'narr.mp3', '-ac', '1', '-ar', '24000', '-f', 's16le', '-'],
                         capture_output=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    hop = 24000 // FPS
    n = len(a) // hop
    rms = np.sqrt((a[:n * hop].reshape(n, hop) ** 2).mean(1))
    rms = rms / np.percentile(rms, 95)
    rms = np.convolve(rms, np.ones(3) / 3, 'same')
    np.save(p, rms)
    return rms
ENV = audio_env()

def lvl(t):
    i = int(t * FPS)
    return float(ENV[i]) if 0 <= i < len(ENV) else 0.0

# ---------------- caches -----------------
_img_cache = {}
def load_img(path, blur=0):
    key = (path, blur)
    if key in _img_cache:
        return _img_cache[key]
    if len(_img_cache) > 6:
        _img_cache.pop(next(iter(_img_cache)))
    im = cv2.imread(WD + path) if os.path.exists(WD + path) else None
    if im is None:
        raise RuntimeError('missing image ' + path)
    # trim flat borders/frames the model sometimes paints
    g = im.astype(np.float32).mean(2)
    def flat(v): return v.std() < 6 and (v.mean() > 225 or v.mean() < 18)
    t0 = 0
    while t0 < im.shape[0] // 6 and flat(g[t0]): t0 += 1
    b0 = im.shape[0]
    while b0 > im.shape[0] * 5 // 6 and flat(g[b0 - 1]): b0 -= 1
    l0 = 0
    while l0 < im.shape[1] // 6 and flat(g[:, l0]): l0 += 1
    r0 = im.shape[1]
    while r0 > im.shape[1] * 5 // 6 and flat(g[:, r0 - 1]): r0 -= 1
    if t0 or l0 or b0 < im.shape[0] or r0 < im.shape[1]:
        m = 6
        im = im[t0 + m:b0 - m, l0 + m:r0 - m]
        # restore 16:9 by centre crop
        h, w = im.shape[:2]
        if w / h > 16 / 9: nw = int(h * 16 / 9); im = im[:, (w - nw) // 2:(w - nw) // 2 + nw]
        else: nh = int(w * 9 / 16); im = im[(h - nh) // 2:(h - nh) // 2 + nh]
        im = cv2.resize(im, (2752, 1536), interpolation=cv2.INTER_CUBIC)
    if im.shape[1] != 2752:
        im = cv2.resize(im, (2752, 1536), interpolation=cv2.INTER_CUBIC)
    im = im[..., ::-1]
    if blur:
        sm = cv2.resize(im, (688, 384), interpolation=cv2.INTER_AREA)
        sm = cv2.GaussianBlur(sm, (0, 0), blur)
        im = cv2.resize(sm, (2752, 1536), interpolation=cv2.INTER_LINEAR)
    im = np.ascontiguousarray(im)
    _img_cache[key] = im
    return im

def warp(src, s, cx, cy, rot, dx=0.0, dy=0.0):
    sh, sw = src.shape[:2]
    s = max(s, 1.0)
    k = W / sw
    m = 0.5 / s + 0.004 + abs(rot) * 0.012
    cx = min(max(cx, m), 1 - m)
    cy = min(max(cy, m), 1 - m)
    r = math.radians(rot)
    a, b = s * k * math.cos(r), s * k * math.sin(r)
    px, py = cx * sw, cy * sh
    M = np.array([[a, -b, W / 2 - (a * px - b * py) + dx], [b, a, H / 2 - (b * px + a * py) + dy]], np.float32)
    out = cv2.warpAffine(src, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return out

# ---------------- camera -----------------
def cam(kind, u, seed, t):
    e = 0.6 * ease(u) + 0.4 * u
    fx = 0.42 + 0.16 * ((seed * 7.3) % 1)
    fy = 0.38 + 0.16 * ((seed * 3.1) % 1)
    s, cx, cy = 1.1, 0.5, 0.5
    if kind == 'in':
        s = 1.04 + 0.5 * e; cx = 0.5 + (fx - 0.5) * e; cy = 0.5 + (fy - 0.5) * e
    elif kind == 'out':
        s = 1.58 - 0.53 * e; cx = fx + (0.5 - fx) * e; cy = fy + (0.5 - fy) * e
    elif kind == 'L':
        s = 1.3 + 0.1 * u; cx = 0.63 - 0.26 * e; cy = 0.5
    elif kind == 'R':
        s = 1.3 + 0.1 * u; cx = 0.37 + 0.26 * e; cy = 0.5
    elif kind == 'up':
        s = 1.32 + 0.12 * u; cx = 0.5; cy = 0.64 - 0.26 * e
    elif kind == 'dn':
        s = 1.32 + 0.12 * u; cx = 0.5; cy = 0.36 + 0.26 * e
    elif kind == 'punch':
        s = 1.5 + 0.45 * e; cx, cy = fx, fy
    elif kind == 'reveal':
        s = 2.0 - 0.92 * e; cx = fx + (0.5 - fx) * e; cy = fy + (0.5 - fy) * e
    # continuous drift so the camera never stops
    cx += 0.012 * math.sin(2 * math.pi * 0.07 * t + seed * 6)
    cy += 0.009 * math.sin(2 * math.pi * 0.05 * t + seed * 3)
    rot = 0.45 * math.sin(2 * math.pi * 0.045 * t + seed * 5)
    return s, cx, cy, rot

# ---------------- rigs -----------------
_rigs = {}
def get_rig(who):
    if who not in _rigs:
        z = np.load(WD + f'rig/{who}_rig.npz')
        r = {k: z[k][..., [2, 1, 0, 3]].astype(np.float32) / 255 for k in z.files if k.startswith('h_') or k == 'body'}
        r['pivot'] = tuple(z['pivot']); r['top'] = float(z['top'])
        # eye patch from blink head (eyes only) so blinking never fights the mouth
        c = RIG.CFG[who]; x0, y0, x1, y1 = [int(v * RIG.SC) for v in c['eyes']]
        pad = 12
        m = np.zeros(r['h_P'].shape[:2], np.float32)
        cv2.ellipse(m, ((x0 + x1) // 2, (y0 + y1) // 2), ((x1 - x0) // 2 + pad, (y1 - y0) // 2 + pad // 2), 0, 0, 360, 1, -1)
        m = cv2.GaussianBlur(m, (0, 0), 6)
        r['eyem'] = m[..., None]
        sh = cv2.GaussianBlur(r['body'][..., 3], (0, 0), 25)
        r['shadow'] = sh
        _rigs[who] = r
    return _rigs[who]

def rig_sprite(who, t, seed):
    r = get_rig(who)
    v = lvl(t)
    q = int(t * 15)  # mouth updates at 15 fps like hand-made lip sync
    vq = lvl(q / 15)
    if vq < 0.16: st = 'P'
    elif vq < 0.42: st = 'oo' if (q * 7919) % 5 == 0 else 'open'
    else: st = 'wide' if (q * 104729) % 4 else 'open'
    head = r['h_' + st].copy()
    blink = ((t + seed * 7) / 3.7) % 1 < 0.036
    if blink:
        m = r['eyem']
        head[..., :3] = head[..., :3] * (1 - m) + r['h_blink'][..., :3] * m
    rot = 1.6 * math.sin(2 * math.pi * t / 4.3 + seed * 4) + 2.2 * (v - 0.35) * math.sin(2 * math.pi * t / 1.9)
    dy = -4 * min(v, 1.2) + 1.5 * math.sin(2 * math.pi * t / 3.1)
    px, py = r['pivot']
    M = cv2.getRotationMatrix2D((px, py), rot, 1.0); M[1, 2] += dy
    hs = cv2.warpAffine(head, M, (head.shape[1], head.shape[0]), flags=cv2.INTER_LINEAR)
    body = r['body']
    br = 1 + 0.006 * math.sin(2 * math.pi * t / 3.6 + seed)
    if abs(br - 1) > 1e-4:
        hh = body.shape[0]
        Mb = np.array([[1, 0, 0], [0, br, hh * (1 - br)]], np.float32)
        body = cv2.warpAffine(body, Mb, (body.shape[1], hh), flags=cv2.INTER_LINEAR)
        hs = cv2.warpAffine(hs, Mb, (body.shape[1], hh), flags=cv2.INTER_LINEAR)
    a = hs[..., 3:4]
    rgb = body[..., :3] * body[..., 3:4] * (1 - a) + hs[..., :3] * a
    al = body[..., 3:4] * (1 - a) + a
    rgb = rgb / np.maximum(al, 1e-4)
    return np.dstack([rgb, al]), r['shadow']

# ---------------- overlay pieces -----------------
def kw_sprite(text, size=66):
    return text_sprite(text, 'kw', size, 'gold', 1100, 'left', 1.2, True)

@lru_cache(maxsize=512)
def kw_panel(text, align):
    spr = kw_sprite(text)
    h, w = spr.shape[:2]
    pad = 60
    pw, ph = w + 2 * pad, h + 2 * pad
    m = np.zeros((ph, pw), np.float32)
    cv2.rectangle(m, (pad + 10, pad + 10), (pw - pad - 10, ph - pad - 10), 1, -1)
    m = cv2.GaussianBlur(m, (0, 0), 22) * 0.62
    out = np.zeros((ph, pw, 4), np.float32)
    out[..., :3] = np.array([10, 10, 30], np.float32) / 255
    out[..., 3] = m
    blend(out, spr, pad, pad)
    cv2.line(out, (pad + 20, ph - pad + 2), (pw - pad - 20, ph - pad + 2), (0.85, 0.68, 0.3, 1), 3, cv2.LINE_AA)
    return out

def draw_kw(frame, text, tl, dur, side, seed):
    spr = kw_panel(text, side)
    h, w = spr.shape[:2]
    a_in = ease_out((tl - 0.45) / 0.5)
    a_out = 1 - ease((tl - (dur - 0.45)) / 0.35)
    a = min(a_in, a_out)
    if a <= 0: return
    # reveal mask sweep
    reveal = ease_out((tl - 0.45) / 0.7)
    cut = int(w * reveal)
    spr2 = spr.copy()
    if cut < w:
        ramp = np.clip((cut - np.arange(w)) / 40, 0, 1)
        spr2[..., 3] *= ramp[None, :]
    y = 50 + 20 * (1 - a_in) + 4 * math.sin(tl * 1.3 + seed * 5)
    x = 10 if side == 'L' else W - 10 - w
    blend(frame, spr2, x, y, a)

@lru_cache(maxsize=256)
def card_sprite(big, small):
    b = text_sprite(big, 'kw', 54, 'gold', 360, 'center', 1.15, True)
    s = text_sprite(small, 'sub', 30, 'cream', 360, 'center', 1.15, True) if small else None
    w = max(b.shape[1], s.shape[1] if s is not None else 0) + 50
    w = max(w, 230)
    h = b.shape[0] + (s.shape[0] - 18 if s is not None else 0) + 20
    bg = rr_cached(int(w), int(h), 22, (18, 20, 52), 0.82, (214, 172, 86), 3).copy()
    blend(bg, b, (w - b.shape[1]) / 2, 8)
    if s is not None:
        blend(bg, s, (w - s.shape[1]) / 2, b.shape[0] - 10)
    return bg

FLOWS = {
    'saam': [('साम', 'समझाना'), ('दाम', 'कुछ देना'), ('दंड', 'दबाव'), ('भेद', 'बाँटना')],
    'ages': [('०–५ वर्ष', 'दुलार'), ('५–१५ वर्ष', 'अनुशासन'), ('१६ के बाद', 'मित्र')],
}

def draw_flow(frame, name, tl, dur):
    items = FLOWS[name]
    sprs = [card_sprite(a, b) for a, b in items]
    gap = 70
    tw = sum(s.shape[1] for s in sprs) + gap * (len(sprs) - 1)
    x = (W - tw) / 2
    y = 120
    n = len(items)
    a_out = 1 - ease((tl - (dur - 0.4)) / 0.35)
    for i, s in enumerate(sprs):
        t0 = 0.5 + i * (dur - 1.6) / n
        p = ease_back((tl - t0) / 0.45)
        if p > 0:
            sc = 0.6 + 0.4 * p
            ss = scaled(s, sc)
            blend(frame, ss, x + (s.shape[1] - ss.shape[1]) / 2, y + (s.shape[0] - ss.shape[0]) / 2, min(1, p) * a_out)
            if i > 0:
                # arrow from previous card
                ax0 = x - gap + 12; ax1 = x - 12; ay = int(y + s.shape[0] / 2)
                cv2.arrowedLine(frame, (int(ax0), ay), (int(ax0 + (ax1 - ax0) * min(1, p)), ay), (0.85, 0.68, 0.3), 4, cv2.LINE_AA, tipLength=0.35)
        x += s.shape[1] + gap

def draw_counter(frame, tl, dur):
    p = ease_out((tl - 0.3) / 1.6)
    n = int(round(2300 * p / 10) * 10)
    big = text_sprite(dev(n), 'kw', 190, 'gold', 1200, 'center', 1.1, True)
    sm = text_sprite('वर्ष पहले · तक्षशिला', 'sub', 52, 'cream', 1200, 'center', 1.1, True)
    a = min(ease_out((tl - 0.2) / 0.4), 1 - ease((tl - (dur - 0.4)) / 0.35))
    sc = 0.85 + 0.15 * ease_back((tl - 0.2) / 0.6)
    b2 = scaled(big, sc)
    blend(frame, b2, (W - b2.shape[1]) / 2, 150, a)
    blend(frame, sm, (W - sm.shape[1]) / 2, 150 + b2.shape[0] - 25, a * ease((tl - 0.8) / 0.4))

@lru_cache(maxsize=128)
def talk_card(text):
    spr = text_sprite(text, 'kw', 76, 'gold', 620, 'center', 1.2, True)
    h, w = spr.shape[:2]
    pw, ph = max(w + 90, 520), h + 70
    bg = rr_cached(pw, ph, 30, (16, 18, 48), 0.80, (214, 172, 86), 3).copy()
    # inner thin border
    in2 = rr_cached(pw - 24, ph - 24, 22, (0, 0, 0), 0.0, (214, 172, 86), 1)
    blend(bg, in2, 12, 12)
    blend(bg, spr, (pw - w) / 2, (ph - h) / 2)
    return bg

# ---------------- shot renderers -----------------
def render_img(shot, t, mul=1.0, dx=0.0):
    dur = shot['end'] - shot['start'] + TD
    tl = t - shot['start'] + TD / 2
    u = min(max(tl / dur, 0), 1)
    s, cx, cy, rot = cam(shot['cam'], u, shot['seed'], t)
    src = load_img(shot['img'])
    fr = warp(src, s * mul, cx, cy, rot, dx).astype(np.float32) / 255
    fx = shot.get('fx')
    if fx == 'counter2300':
        dark = np.linspace(0.55, 1, H)[:, None, None]
        fr *= dark
        draw_counter(fr, tl, dur)
    elif fx in FLOWS:
        fr[:420] *= np.linspace(0.5, 1, 420)[:, None, None]
        draw_flow(fr, fx, tl, dur)
    elif shot.get('kw') and not shot.get('kw2'):
        side = 'L' if (shot.get('step') or shot['seed'] < 0.5) else 'R'
        draw_kw(fr, shot['kw'], tl, dur, side, shot['seed'])
    return fr

def render_talk(shot, t, mul=1.0, dx=0.0):
    dur = shot['end'] - shot['start'] + TD
    tl = t - shot['start'] + TD / 2
    u = min(max(tl / dur, 0), 1)
    e = 0.6 * ease(u) + 0.4 * u
    side = shot['side']
    s = 1.07 + 0.16 * e
    cx = 0.5 + (0.05 if side == 'L' else -0.05) * e + 0.01 * math.sin(t * 0.4 + shot['seed'] * 6)
    cy = 0.5 + 0.008 * math.sin(t * 0.31)
    rot = 0.3 * math.sin(2 * math.pi * 0.045 * t + shot['seed'] * 5)
    src = load_img(shot['env'], blur=2.2)
    fr = warp(src, s * mul, cx, cy, rot, dx).astype(np.float32) / 255
    # warm haze to separate planes
    fr = fr * 0.86 + np.array([0.06, 0.04, 0.02], np.float32)
    spr, shadow = rig_sprite(shot['who'], t, shot['seed'])
    cz = (1.0 + 0.9 * (s - 1.07)) * mul
    sp = scaled(spr, cz)
    shd = scaled(shadow, cz)
    ch_cx = (0.27 if side == 'L' else 0.73) * W + dx
    # enter slide
    if shot.get('enter', True):
        p = ease_out((tl - 0.1) / 0.75)
        ch_cx += (1 - p) * (-700 if side == 'L' else 700)
    else:
        p = 1
    ch_cx += 14 * math.sin(t * 0.5 + shot['seed'])
    x = ch_cx - sp.shape[1] / 2
    y = H - sp.shape[0] + 70 * cz
    # contact shadow
    shs = np.dstack([np.zeros(shd.shape + (3,), np.float32), shd[..., None] * 0.45])
    blend(fr, shs, x + 30, y + 20, p)
    blend(fr, sp, x, y, min(1, p * 1.5))
    # key word card on the other side
    if shot.get('kw'):
        card = talk_card(shot['kw'])
        pc = ease_back((tl - 0.6) / 0.5)
        if pc > 0:
            a = min(1, pc) * (1 - ease((tl - (dur - 0.45)) / 0.35))
            cs = scaled(card, 0.75 + 0.25 * pc)
            ccx = (0.69 if side == 'L' else 0.31) * W + dx
            ccy = 0.40 * H + 8 * math.sin(tl * 1.1)
            blend(fr, cs, ccx - cs.shape[1] / 2, ccy - cs.shape[0] / 2, a)
    return fr

EMB = np.load(WD + 'emblem.npy')
@lru_cache(maxsize=32)
def title_sprite(txt):
    size = 110
    f = gfx.font('title', size)
    while f.getlength(txt) > 1700 and size > 80:
        size -= 4; f = gfx.font('title', size)
    if f.getlength(txt) <= 1700:
        return text_sprite(txt, 'title', size, 'gold', 1800, 'center', 1.25, True)
    # balanced two lines
    ws = txt.split(' '); best = None
    for i in range(1, len(ws)):
        a, b = ' '.join(ws[:i]), ' '.join(ws[i:])
        d = abs(f.getlength(a) - f.getlength(b))
        if best is None or d < best[0]: best = (d, a + '\n' + b)
    return text_sprite(best[1], 'title', size, 'gold', 1800, 'center', 1.25, True)
def render_title(shot, t, mul=1.0, dx=0.0):
    dur = shot['end'] - shot['start'] + TD
    tl = t - shot['start'] + TD / 2
    u = min(max(tl / dur, 0), 1)
    src = load_img(shot['bg'], blur=5)
    s = 1.35 - 0.25 * ease(u)
    fr = warp(src, s * mul, 0.5 + 0.01 * math.sin(t), 0.5, 0.3 * math.sin(t * 0.3), dx).astype(np.float32) / 255
    fr = fr * 0.38 + np.array([0.035, 0.035, 0.09], np.float32)
    # rotating emblem
    es = 760 / EMB.shape[0] * (1.08 - 0.08 * ease(u)) * mul
    M = cv2.getRotationMatrix2D((EMB.shape[1] / 2, EMB.shape[0] / 2), tl * 6, es)
    sz = int(EMB.shape[0] * es) + 2
    M[0, 2] += sz / 2 - EMB.shape[1] / 2; M[1, 2] += sz / 2 - EMB.shape[0] / 2
    em = cv2.warpAffine(EMB, M, (sz, sz), flags=cv2.INTER_LINEAR)
    blend(fr, em, W / 2 - sz / 2 + dx, H / 2 - sz / 2 - 10, 0.22 * ease_out(tl / 0.6))
    n = shot['ch']
    lab = text_sprite(f'अध्याय {dev(n)}', 'ui', 44, 'gold', 800, 'center', 1.1, True)
    a1 = ease_out((tl - 0.1) / 0.4)
    blend(fr, lab, W / 2 - lab.shape[1] / 2 + dx, 330 - 20 * (1 - a1), a1)
    # ornament lines growing
    L = int(260 * ease_out((tl - 0.2) / 0.6))
    if L > 2:
        y = 330 + lab.shape[0] / 2 + 4
        cv2.line(fr, (int(W / 2 - lab.shape[1] / 2 - 20 - L + dx), int(y)), (int(W / 2 - lab.shape[1] / 2 - 20 + dx), int(y)), (0.84, 0.67, 0.34), 2, cv2.LINE_AA)
        cv2.line(fr, (int(W / 2 + lab.shape[1] / 2 + 20 + dx), int(y)), (int(W / 2 + lab.shape[1] / 2 + 20 + L + dx), int(y)), (0.84, 0.67, 0.34), 2, cv2.LINE_AA)
    tt = title_sprite(shot['title'])
    rv = ease_out((tl - 0.25) / 0.7)
    tw = tt.shape[1]
    t2 = tt.copy()
    ramp = np.clip((rv * (tw + 120) - np.arange(tw)) / 120, 0, 1)
    t2[..., 3] *= ramp[None, :]
    sc = 1.06 - 0.06 * ease_out((tl - 0.25) / 1.2)
    t2 = scaled(t2, sc * mul)
    blend(fr, t2, W / 2 - t2.shape[1] / 2 + dx, 420 + (tt.shape[0] - t2.shape[0]) / 2)
    return fr

def render_shot(shot, t, mul=1.0, dx=0.0):
    k = shot['kind']
    if k == 'img': return render_img(shot, t, mul, dx)
    if k == 'talk': return render_talk(shot, t, mul, dx)
    return render_title(shot, t, mul, dx)

# ---------------- transitions -----------------
rng = np.random.RandomState(3)
_n = cv2.resize(rng.rand(9, 16).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
_n2 = cv2.resize(rng.rand(54, 96).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
INK = cv2.GaussianBlur(0.7 * _n + 0.3 * _n2, (0, 0), 3)
INK = (INK - INK.min()) / (INK.max() - INK.min())
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
RAD = np.hypot(XX - W / 2, YY - H / 2) / math.hypot(W / 2, H / 2)
DIAG = (XX / W * 0.75 + YY / H * 0.25)
GOLD = np.array([0.88, 0.70, 0.36], np.float32)

def transition(kind, A_fn, B_fn, p):
    pe = ease(p)
    if kind == 'fade':
        return A_fn(1, 0) * (1 - pe) + B_fn(1, 0) * pe
    if kind == 'zoomthru':
        A = A_fn(1 + 0.9 * pe * pe, 0); B = B_fn(1.35 - 0.35 * pe, 0)
        out = A * (1 - pe) + B * pe
        flash = math.sin(math.pi * p) * 0.18
        return out + flash
    if kind in ('slide', 'whip'):
        A = A_fn(1, -W * pe); B = B_fn(1, W * (1 - pe))
        # positions: A moves left, B comes from right; combine by x-split
        split = int(W * (1 - pe))
        out = B.copy(); out[:, :split] = A[:, :split]
        if kind == 'whip':
            k = int(1 + 90 * math.sin(math.pi * p))
            if k > 2: out = cv2.blur(out, (k, 1))
        return out
    if kind == 'wipe':
        edge = pe * 1.25 - 0.12
        m = np.clip((edge - DIAG) / 0.04 + 0.5, 0, 1)[..., None]
        out = A_fn(1, 0) * (1 - m) + B_fn(1, 0) * m
        line = np.exp(-((DIAG - edge) / 0.006) ** 2)[..., None] * math.sin(math.pi * p)
        return out * (1 - line) + GOLD * line
    if kind == 'iris':
        r = pe * 1.05
        m = np.clip((r - RAD) / 0.03 + 0.5, 0, 1)[..., None]
        out = A_fn(1, 0) * (1 - m) + B_fn(1, 0) * m
        ring = np.exp(-((RAD - r) / 0.008) ** 2)[..., None] * math.sin(math.pi * p)
        return out * (1 - ring) + GOLD * ring
    if kind == 'ink':
        th = pe * 1.3 - 0.15
        m = np.clip((th - INK) / 0.07, 0, 1)[..., None]
        out = A_fn(1, 0) * (1 - m) + B_fn(1, 0) * m
        edge = np.exp(-((INK - th) / 0.02) ** 2)[..., None] * 0.5 * math.sin(math.pi * p)
        return out * (1 - edge) + GOLD * 0.6 * edge
    return B_fn(1, 0)

# ---------------- global overlays -----------------
VIG = (1 - 0.42 * np.clip(RAD - 0.35, 0, 1) ** 1.6 * 1.6)[..., None].astype(np.float32)
GRAIN = [(np.random.RandomState(i).randn(H // 2, W // 2).astype(np.float32) * 0.018) for i in range(6)]
GRAIN = [cv2.resize(g, (W, H), interpolation=cv2.INTER_NEAREST)[..., None] for g in GRAIN]
PRNG = np.random.RandomState(11)
NP = 46
P0 = PRNG.rand(NP, 2) * [W, H]
PV = (PRNG.rand(NP, 2) - [0.5, 0.8]) * [30, 26]
PS = PRNG.rand(NP) * 3 + 1.5
PPH = PRNG.rand(NP) * 6.28
def dot(r):
    s = int(r * 4) | 1
    yy, xx = np.mgrid[0:s, 0:s] - s // 2
    return np.exp(-(xx ** 2 + yy ** 2) / (2 * (r * 0.7) ** 2)).astype(np.float32)
DOTS = {i: dot(i) for i in range(1, 6)}

def particles(fr, t):
    for i in range(NP):
        x = (P0[i, 0] + PV[i, 0] * t + 25 * math.sin(t * 0.3 + PPH[i])) % W
        y = (P0[i, 1] + PV[i, 1] * t) % H
        d = DOTS[int(PS[i])]
        a = 0.25 + 0.2 * math.sin(t * 1.7 + PPH[i])
        s = d.shape[0]; x0, y0 = int(x) - s // 2, int(y) - s // 2
        if x0 < 0 or y0 < 0 or x0 + s > W or y0 + s > H: continue
        fr[y0:y0 + s, x0:x0 + s] += d[..., None] * a * np.array([1.0, 0.85, 0.55], np.float32)

@lru_cache(maxsize=64)
def chapter_tag(n):
    t = text_sprite(f'अध्याय {dev(n)}  ·  {CH_TITLE[n]}', 'sub', 28, 'cream', 1200, 'left', 1.1, False)
    h, w = t.shape[:2]
    bg = rr_cached(w + 10, h - 6, (h - 6) // 2, (16, 16, 44), 0.58, (200, 160, 80), 1).copy()
    blend(bg, t, 5, -3)
    return bg

@lru_cache(maxsize=256)
def step_pill(label, num, state):
    col = {'done': ((196, 150, 64), 0.92), 'cur': ((240, 200, 110), 1.0), 'todo': ((16, 16, 44), 0.6)}[state]
    tcol = 'indigo' if state != 'todo' else 'cream'
    t = text_sprite(f'{dev(num)}  {label}', 'ui', 26, tcol, 600, 'left', 1.05, False)
    h, w = t.shape[:2]
    bg = rr_cached(w + 6, h - 10, (h - 10) // 2, col[0], col[1], (214, 172, 86), 2).copy()
    blend(bg, t, 3, -5)
    return bg

def draw_steps(fr, lst, idx, a, t):
    items = plan.LISTS[lst]
    sprs = [step_pill(lab, i + 1, 'done' if i < idx else ('cur' if i == idx else 'todo')) for i, lab in enumerate(items)]
    gap = 10
    tw = sum(s.shape[1] for s in sprs) + gap * (len(sprs) - 1)
    x = W - 60 - tw; y = 40
    for i, s in enumerate(sprs):
        if i == idx:
            sc = 1.0 + 0.06 * (0.5 + 0.5 * math.sin(t * 5))
            ss = scaled(s, sc)
            blend(fr, ss, x - (ss.shape[1] - s.shape[1]) / 2, y - (ss.shape[0] - s.shape[0]) / 2, a)
        else:
            blend(fr, s, x, y, a * (0.85 if i < idx else 0.7))
        x += s.shape[1] + gap

@lru_cache(maxsize=1024)
def sub_sprite(text):
    t = text_sprite(text, 'sub', 44, 'white', 1500, 'center', 1.18, True)
    h, w = t.shape[:2]
    bg = rr_cached(w + 30, h - 10, 18, (8, 8, 20), 0.55, None, 1).copy()
    blend(bg, t, 15, -6)
    return bg

# banner + subscribe
BAN = np.load(WD + 'banner_rgba.npy', mmap_mode='r')
BX, BY = map(int, open(WD + 'banner_pos.txt').read().split())

EMOJI = WD + 'emoji.ttf'
def emoji(ch, size):
    f = ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf', 109)
    im = Image.new('RGBA', (160, 160), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((10, 10), ch, font=f, embedded_color=True)
    im = im.crop(im.getbbox()).resize((size, size), Image.LANCZOS)
    return np.asarray(im, np.float32) / 255

@lru_cache(maxsize=16)
def button(kind, state):
    if kind == 'like':
        col = (62, 166, 255) if state else (39, 39, 39)
        b = rr_cached(230, 84, 42, col, 1.0, None, 1).copy()
        e = emoji('👍', 50); blend(b, e, 26, 17)
        t = text_sprite('LIKE', 'en', 32, 'white', 400, 'left', 1.0, False)
        blend(b, t, 88, (84 - t.shape[0]) / 2 + 3)
        return b
    if kind == 'sub':
        col = (70, 70, 70) if state else (230, 33, 23)
        txt = 'SUBSCRIBED' if state else 'SUBSCRIBE'
        t = text_sprite(txt, 'en', 32, 'white', 600, 'left', 1.0, False)
        b = rr_cached(t.shape[1] + 50, 84, 42, col, 1.0, None, 1).copy()
        blend(b, t, 25, (84 - t.shape[0]) / 2 + 3)
        return b
    if kind == 'bell':
        b = rr_cached(84, 84, 42, (39, 39, 39) if not state else (255, 200, 60), 1.0, None, 1).copy()
        e = emoji('🔔', 50); blend(b, e, 17, 17)
        return b

def cursor_sprite():
    im = Image.new('RGBA', (60, 80), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    pts = [(4, 4), (4, 60), (18, 47), (28, 70), (37, 66), (27, 44), (46, 44)]
    d.polygon(pts, fill=(255, 255, 255, 255), outline=(0, 0, 0, 255))
    d.line(pts + [pts[0]], fill=(0, 0, 0, 255), width=3)
    return np.asarray(im, np.float32) / 255
CURSOR = cursor_sprite()

def draw_subscribe(fr, u):
    # u: local seconds 0..SUB_DUR
    D = TL.SUB_DUR
    pin = ease_back(u / 0.45)
    pout = ease((u - (D - 0.45)) / 0.45)
    if pin <= 0: return
    liked = u > 1.25; subbed = u > 2.3; bell = u > 3.05
    bl = button('like', liked); bs = button('sub', subbed); bb = button('bell', bell)
    gap = 22
    tw = bl.shape[1] + bs.shape[1] + bb.shape[1] + 2 * gap
    x0 = W / 2 - tw / 2
    yc = 975 + 140 * pout
    a = min(1, pin) * (1 - pout)
    pos = {}
    x = x0
    for name, b in (('like', bl), ('sub', bs), ('bell', bb)):
        sc = 0.5 + 0.5 * pin
        # click pulses
        for tc, nm in ((1.25, 'like'), (2.3, 'sub'), (3.05, 'bell')):
            if nm == name and 0 < u - tc < 0.3:
                sc *= 1 + 0.15 * math.sin(math.pi * (u - tc) / 0.3)
        bsp = b
        if name == 'bell' and bell:
            ang = 22 * math.exp(-(u - 3.05) * 2.5) * math.sin((u - 3.05) * 30)
            M = cv2.getRotationMatrix2D((b.shape[1] / 2, 8), ang, 1)
            bsp = cv2.warpAffine(b, M, (b.shape[1], b.shape[0]))
        ss = scaled(bsp, sc)
        cx = x + b.shape[1] / 2
        pos[name] = (cx, yc)
        # drop shadow
        blend(fr, np.dstack([np.zeros(ss.shape[:2] + (3,), np.float32), cv2.GaussianBlur(ss[..., 3], (0, 0), 8) * 0.5]),
              cx - ss.shape[1] / 2 + 4, yc - ss.shape[0] / 2 + 6, a)
        blend(fr, ss, cx - ss.shape[1] / 2, yc - ss.shape[0] / 2, a)
        x += b.shape[1] + gap
    # burst on like
    if 1.25 < u < 1.9:
        q = (u - 1.25) / 0.65
        cx, cy = pos['like']
        for k in range(12):
            ang = k * math.pi / 6
            r = 40 + 90 * ease_out(q)
            px, py = int(cx + r * math.cos(ang)), int(cy + r * math.sin(ang) * 0.7)
            cv2.circle(fr, (px, py), max(1, int(6 * (1 - q))), (1.0, 0.82, 0.35), -1, cv2.LINE_AA)
    # cursor path
    keys = [(0.55, (W / 2 + 420, 1090)), (1.15, pos['like']), (1.6, pos['like']), (2.2, pos['sub']), (2.6, pos['sub']), (2.95, pos['bell']), (3.6, pos['bell']), (4.0, (W / 2 + 500, 1110))]
    if keys[0][0] < u < keys[-1][0]:
        for (t0, p0), (t1, p1) in zip(keys, keys[1:]):
            if t0 <= u <= t1:
                q = ease((u - t0) / (t1 - t0))
                cx = p0[0] + (p1[0] - p0[0]) * q + 10; cy = p0[1] + (p1[1] - p0[1]) * q + 10
                break
        click = any(0 < u - tc < 0.15 for tc in (1.2, 2.25, 3.0))
        c = scaled(CURSOR, 0.85 if click else 1.0)
        blend(fr, c, cx, cy, a)

def bottom_state(t):
    """returns (banner frame idx or None, subscribe local time or None, subtitle y lift 0..1)"""
    bi = None; su = None; lift = 0.0; lift2 = 0.0
    for b0 in TL.BANNERS:
        if b0 - 0.5 <= t < b0 + TL.BAN_DUR + 0.5:
            if b0 <= t < b0 + TL.BAN_DUR: bi = int((t - b0) * FPS)
            lift = max(lift, min(ease((t - (b0 - 0.5)) / 0.5), 1 - ease((t - (b0 + TL.BAN_DUR)) / 0.5)))
    for s0 in TL.SUBSCRIBE:
        if s0 - 0.4 <= t < s0 + TL.SUB_DUR + 0.4:
            if s0 <= t < s0 + TL.SUB_DUR: su = t - s0
            lift2 = max(lift2, min(ease((t - (s0 - 0.4)) / 0.4), 1 - ease((t - (s0 + TL.SUB_DUR)) / 0.4)))
    return bi, su, lift, lift2

# ---------------- frame -----------------
starts = np.array([s['start'] for s in SHOTS])
def shot_index(t):
    i = int(np.searchsorted(starts, t, 'right') - 1)
    return max(0, min(i, len(SHOTS) - 1))

def frame_at(t):
    i = shot_index(t)
    S = SHOTS[i]
    fr = None
    # transition into S?
    if i > 0 and S['trans'] != 'none' and t < S['start'] + TD / 2:
        P = SHOTS[i - 1]
        p = (t - (S['start'] - TD / 2)) / TD
        fr = transition(S['trans'], lambda m, d: render_shot(P, t, m, d), lambda m, d: render_shot(S, t, m, d), p)
    elif i + 1 < len(SHOTS) and SHOTS[i + 1]['trans'] != 'none' and t >= SHOTS[i + 1]['start'] - TD / 2:
        N = SHOTS[i + 1]
        p = (t - (N['start'] - TD / 2)) / TD
        fr = transition(N['trans'], lambda m, d: render_shot(S, t, m, d), lambda m, d: render_shot(N, t, m, d), p)
    else:
        fr = render_shot(S, t)
    fr = np.ascontiguousarray(fr, np.float32)
    particles(fr, t)
    # chapter tag + step tracker (not on title cards)
    if S['kind'] != 'title':
        # fade in shortly after the title card
        ts = S['start']
        j = i
        while j > 0 and SHOTS[j]['kind'] != 'title': j -= 1
        a = ease((t - SHOTS[j]['end'] - 0.3) / 0.6) if SHOTS[j]['kind'] == 'title' else 1
        tag = chapter_tag(S['ch'])
        blend(fr, tag, 40, 34, a * 0.95)
        if S.get('step'):
            lst, idx = S['step']
            # fade in if previous shot had no step from same list
            prev = SHOTS[i - 1].get('step') if i > 0 else None
            nxt = SHOTS[i + 1].get('step') if i + 1 < len(SHOTS) else None
            ai = 1 if prev and prev[0] == lst else ease((t - S['start']) / 0.5)
            ao = 1 if nxt and nxt[0] == lst else 1 - ease((t - (S['end'] - 0.4)) / 0.4)
            draw_steps(fr, lst, idx, min(ai, ao), t)
    fr *= VIG
    bi, su, lift, lift2 = bottom_state(t)
    # subtitles
    for k, c in enumerate(SUBS):
        if c['title']: continue
        end = c['end']
        if k + 1 < len(SUBS) and SUBS[k + 1]['start'] - end < 0.6: end = SUBS[k + 1]['start']
        if c['start'] <= t < end:
            sp = sub_sprite(c['text'])
            a = min(ease((t - c['start']) / 0.15), 1 - ease((t - (end - 0.12)) / 0.12))
            bottom = 1048 - 205 * lift - 120 * lift2
            blend(fr, sp, W / 2 - sp.shape[1] / 2, bottom - sp.shape[0], a)
            break
    if bi is not None and bi < len(BAN):
        b = BAN[bi].astype(np.float32) / 255
        blend(fr, b, BX, BY)
    if su is not None:
        draw_subscribe(fr, su)
    fr += GRAIN[int(t * FPS) % len(GRAIN)]
    return np.clip(fr * 255, 0, 255).astype(np.uint8)

# ---------------- driver -----------------
def render_range(args):
    f0, f1, out = args
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                          '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out + '.tmp.mp4'],
                         stdin=subprocess.PIPE)
    for f in range(f0, f1):
        p.stdin.write(frame_at(f / FPS).tobytes())
        if (f - f0) % 300 == 0:
            print(out, f - f0, '/', f1 - f0, flush=True)
    p.stdin.close(); p.wait()
    os.replace(out + '.tmp.mp4', out)
    return out

if __name__ == '__main__':
    if sys.argv[1] == 'still':
        for ts in sys.argv[2:]:
            t = float(ts)
            cv2.imwrite(WD + f'probe/f_{ts}.jpg', frame_at(t)[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 88])
    elif sys.argv[1] == 'range':
        a, b, out = float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
        render_range((int(a * FPS), int(b * FPS), out))
    elif sys.argv[1] == 'full':
        from multiprocessing import Pool
        nproc = int(sys.argv[2]) if len(sys.argv) > 2 else 4
        total = int(TL.TOTAL * FPS) + 1
        os.makedirs(WD + 'seg', exist_ok=True)
        nseg = 24
        bounds = np.linspace(0, total, nseg + 1).astype(int)
        jobs = [(int(bounds[i]), int(bounds[i + 1]), WD + f'seg/s{i:02d}.mp4') for i in range(nseg)]
        jobs = [j for j in jobs if not os.path.exists(j[2])]
        with Pool(nproc) as pool:
            for r in pool.imap_unordered(render_range, jobs):
                print('done', r, flush=True)
