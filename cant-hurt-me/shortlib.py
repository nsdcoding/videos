"""Build a vertical YouTube Short from a small spec: narration ranges, images, beats.

The world is one tall column of 9:16 panels in the order they are first used; the camera
rises from panel to panel (or dives into a panel nested inside another), and every move is
timed to the narration. Labels live on their panel and leave with it. The promo is appended.

A spec module defines:
  SLUG, RANGES = [(first_sentence, last_sentence), ...]
  IMAGES = {name: prompt}           # generated into short/<SLUG>/<name>.png (9:16)
  BEATS = [Beat(sentence, image, ...), ...]
  THUMB = dict(image=..., lines=[(text, "red"|"ink", px), ...])
  META = dict(title=..., alts=[...], description=..., hashtags=..., tags=...)
"""
import json
import os
import subprocess
from dataclasses import dataclass, field

os.environ["FORMAT"] = "short"

import cairo  # noqa: E402

from engine import (H, INK, RED, W, Camera, Counter, Film, Panel, Stroke, Text, ramp,  # noqa: E402
                    split_sub, text_image, to_surface)

HERE = os.path.dirname(os.path.abspath(__file__))
LIGHT = (0.97, 0.95, 0.9)
RATIO = 1344 / 768
PW = 1000          # panel width in world units
FULL = 985         # view width that shows a whole panel
GAP = 0.35         # silence between narration stretches
LEAD = 0.4         # silence before the first word
OUTRO = 2.6        # closing pull-back after the last word
timing = json.load(open(os.path.join(HERE, "build/timing.json")))

STYLE = ("Screen-printed poster illustration matching the style of the reference image: warm light-grey "
         "textured paper with speckles, flat solid black ink silhouettes, deep crimson red as the only "
         "colour accent, rough grainy print edges, bold minimal shapes. Tall vertical 9:16 composition: "
         "keep the top third of the picture as empty paper. Absolutely no text, no letters, no words, "
         "no numbers, no title, no border.")


def T(i, k=0):
    parts = timing[i]["parts"]
    return parts[min(k, len(parts) - 1)][0]


def TE(i):
    return timing[i]["end"]


# ---------------------------------------------------------------- spec vocabulary
@dataclass
class L:
    """A label on the beat's panel: text at (u, v), dt seconds after the beat starts."""
    text: str
    v: float = 0.14
    dt: float = 0.3
    u: float = 0.5
    s: float = 1.0
    red: bool = False
    big: bool = False
    stamp: bool = False
    light: bool = False
    strike: float = None  # draw a red line through it this many seconds after it appears


@dataclass
class C:
    """A number that counts up on the panel."""
    v0: float
    v1: float
    fmt: str
    v: float = 0.2
    dt: float = 0.4
    dur: float = 1.8
    s: float = 1.0
    red: bool = True


@dataclass
class X:
    """A red X drawn over part of the panel."""
    u: float
    v: float
    dt: float = 1.0
    size: float = 0.1


@dataclass
class Grid:
    """Marks crossed off a grid (a calendar) one by one."""
    u0: float
    u1: float
    v0: float
    v1: float
    cols: int
    rows: int
    n: int
    dt: float = 0.5
    step: float = 0.13


@dataclass
class Beat:
    sentence: int
    image: str
    part: int = 0
    dt: float = 0.0          # start this many seconds after the sentence (part) starts
    w: float = 1.0           # view width as a share of the whole panel
    u: float = 0.5
    v: float = 0.5
    dive: tuple = None       # (u, v, width share): this image sits inside the previous panel there
    labels: list = field(default_factory=list)


# ---------------------------------------------------------------- building
class Short:
    def __init__(self, spec):
        self.spec = spec
        self.slug = spec.SLUG
        self.dir = os.path.join(HERE, "short", self.slug)
        self.ranges = [(T(a) - 0.1, TE(b) + 0.15) for a, b in spec.RANGES]
        self.offsets, acc = [], LEAD
        for a, b in self.ranges:
            self.offsets.append(acc)
            acc += (b - a) + GAP
        self.voice_end = acc - GAP
        self.end = self.voice_end + OUTRO
        self.items, self.P, self.parent = [], {}, {}
        self._build()

    # narration time -> short time
    def S(self, orig):
        for (a, b), off in zip(self.ranges, self.offsets):
            if a - 0.6 <= orig <= b + 0.6:
                return off + orig - a
        raise ValueError(f"{orig} is outside the short's narration")

    def at(self, name, u=0.5, v=0.5):
        cx, cy, w = self.P[name]
        return cx + (u - 0.5) * w, cy + (v - 0.5) * w * RATIO

    def _times(self):
        ts = []
        for b in self.spec.BEATS:
            ts.append(self.S(T(b.sentence, b.part)) + b.dt)
        return ts

    def _build(self):
        spec = self.spec
        self.cur = None
        # place panels in order of first use (dives nest into the panel on screen before them)
        for b in spec.BEATS:
            if b.image not in self.P:
                self._place_one(b)
            self.cur = b.image
        ts = self._times()
        beats = spec.BEATS
        # each beat's labels clear when the next beat starts, so new words never land on old ones
        leave = [ts[n + 1] + 0.3 for n in range(len(beats) - 1)] + [self.voice_end + 0.2]
        for n, b in enumerate(beats):
            for lab in b.labels:
                self._label(b.image, ts[n], leave[n], lab)
        self._camera(ts)
        subs = []
        for r in timing:
            for t0, t1, text in r["parts"]:
                if any(a - 0.05 <= t0 and t1 <= bb + 0.05 for a, bb in self.ranges):
                    subs.append((self.S(t0), self.S(t1), text))
        self.subs = split_sub(subs)
        self.film = _ShortFilm(self.items, Camera(self.keys, breath=0.008), self.subs, self.voice_end)

    def _place_one(self, b):
        path = os.path.join("short", self.slug, f"{b.image}.png")
        if b.dive:
            par = self.cur
            u, v, ws = b.dive
            cx, cy = self.at(par, u, v)
            w = ws * self.P[par][2]
            self.P[b.image] = (cx, cy, w)
            self.parent[b.image] = par
            self.items.append(Panel(path, cx, cy, w, mask="ellipse", feather=0.2,
                                    reveal=(self.P[par][2] * 0.6, w * 1.6), z=2))
            return
        k = sum(1 for n in self.P if n not in self.parent)
        xs = [0, 180, -180, 120, -120, 200, -200, 60, -60, 160, -160, 100, -100]
        cx, cy = xs[k % len(xs)], -k * 1720
        self.P[b.image] = (cx, cy, PW)
        self.items.append(Panel(path, cx, cy, PW, feather=0.06))

    def _label(self, panel, t, t1, lab):
        pw = self.P[panel][2]
        k = pw / PW  # labels on a nested panel scale with it
        if isinstance(lab, L):
            x, y = self.at(panel, lab.u, lab.v)
            h = (90 if lab.big else 66) * lab.s * k
            color = LIGHT if lab.light else RED if lab.red else INK
            tx = Text(lab.text, x, y, h, t + lab.dt, t1=t1, kind="title" if lab.big else "label", color=color,
                      anim="stamp" if lab.stamp else "rise")
            self.items.append(tx)
            if lab.strike is not None:
                y2 = y + h * 0.05
                self.items.append(Stroke(t + lab.dt + lab.strike, 0.4, pts=[(x - tx.ww * 0.45, y2), (x + tx.ww * 0.45, y2)],
                                         width=h * 0.12, t1=t1))
        elif isinstance(lab, C):
            x, y = self.at(panel, 0.5, lab.v)
            self.items.append(Counter(x, y, 130 * lab.s * k, t + lab.dt, t + lab.dt + lab.dur, lab.v0, lab.v1,
                                      fmt=lab.fmt, color=RED if lab.red else INK, t_out=t1))
        elif isinstance(lab, X):
            x, y = self.at(panel, lab.u, lab.v)
            s, wd = lab.size * pw, 0.018 * pw
            self.items.append(Stroke(t + lab.dt, 0.3, pts=[(x - s, y - s), (x + s, y + s)], width=wd, t1=t1))
            self.items.append(Stroke(t + lab.dt + 0.18, 0.3, pts=[(x + s, y - s), (x - s, y + s)], width=wd, t1=t1))
        elif isinstance(lab, Grid):
            cw, rh = (lab.u1 - lab.u0) / lab.cols, (lab.v1 - lab.v0) / lab.rows
            for j in range(lab.n):
                c, r = j % lab.cols, j // lab.cols
                self._label(panel, t + lab.dt + j * lab.step, t1,
                            X(lab.u0 + cw * (c + 0.5), lab.v0 + rh * (r + 0.5), 0.0, cw * 0.3))

    def _camera(self, ts):
        beats = self.spec.BEATS
        first = beats[0]
        x, y = self.at(first.image, first.u, first.v + 0.08)
        keys = [(0.0, x, y, FULL * first.w * 0.78)]
        prev, prev_push = keys[0], 0.94
        last_img = None
        for n, (b, t) in enumerate(zip(beats, ts)):
            pw = self.P[b.image][2]
            if b.dive:
                x, y = self.at(b.image, 0.5, 0.5)
                w, mode, move = pw * 1.02 * b.w, "log", 1.6
            else:
                x, y = self.at(b.image, b.u, b.v)
                w = FULL * b.w * pw / PW
                same = b.image == last_img
                mode, move = ("log", 0.9) if same else ("vw", 1.3)
                if last_img and self.parent.get(last_img) == b.image:
                    mode, move = "vw", 1.4  # coming back out of a dive
            arrive = t + 0.25 if n else max(t + 0.25, 0.6)
            if n == 0:
                keys.append((arrive + 0.6, x, y, w, "log"))
                prev, last_img = keys[-1], b.image
                continue
            depart = max(prev[0] + 0.35, arrive - move)
            if arrive <= depart + 0.2:
                arrive = depart + 0.5
            keys.append((depart, prev[1], prev[2], prev[3] * prev_push, "hold"))
            keys.append((arrive, x, y, w, mode))
            prev, last_img = keys[-1], b.image
            prev_push = 0.93 if n % 4 else 1.05
        # the closing pull-back: the whole column, bottom to top
        tops = [(cy, w) for n, (cx, cy, w) in self.P.items() if n not in self.parent]
        y0 = min(cy for cy, _ in tops) - PW * RATIO / 2
        y1 = max(cy for cy, _ in tops) + PW * RATIO / 2
        wv = (y1 - y0) * 9 / 16 * 1.04
        keys.append((max(prev[0] + 0.35, self.voice_end - 0.2), prev[1], prev[2], prev[3] * prev_push, "hold"))
        keys.append((self.voice_end + 1.9, 0, (y0 + y1) / 2, wv, "vw"))
        keys.append((self.end + 0.5, 0, (y0 + y1) / 2, wv * 1.03, "hold"))
        self.keys = keys

    # ------------------------------------------------------------ outputs
    def cut_audio(self, out):
        n = len(self.ranges)
        f = f"anullsrc=r=48000:cl=mono,atrim=0:{LEAD}[lead];"
        f += f"anullsrc=r=48000:cl=mono,atrim=0:{GAP},asplit={max(n - 1, 1)}" + "".join(
            f"[g{i}]" for i in range(max(n - 1, 1))) + ";"
        f += "".join(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000[a{i}];"
                     for i, (a, b) in enumerate(self.ranges))
        chain = "[lead]" + "".join(f"[a{i}]" + (f"[g{i}]" if i < n - 1 else "") for i in range(n))
        segs = 1 + n + (n - 1)
        if n == 1:
            f += "[g0]anullsink;"
        f += chain + f"concat=n={segs}:v=0:a=1[v]"
        subprocess.check_call(["ffmpeg", "-loglevel", "error", "-y", "-i", os.path.join(HERE, "narration.mp3"),
                               "-filter_complex", f, "-map", "[v]", out])

    def render(self, out):
        os.makedirs(os.path.join(HERE, "build", "shorts"), exist_ok=True)
        vid = os.path.join(HERE, "build", "shorts", f"{self.slug}_video.mp4")
        wav = os.path.join(HERE, "build", "shorts", f"{self.slug}_voice.wav")
        self.film.render(vid, 0, self.end)
        self.cut_audio(wav)
        promo = os.path.join(HERE, "short", "promo.mp4")
        subprocess.check_call([
            "ffmpeg", "-loglevel", "error", "-y", "-i", vid, "-i", wav, "-i", promo, "-filter_complex",
            f"[1:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:{self.end}[na];"
            "[0:v]fps=30,format=yuv420p,setsar=1[v0];"
            "[2:v]scale=1080:1920,fps=30,format=yuv420p,setsar=1[v1];"
            "[2:a]aresample=48000,aformat=channel_layouts=stereo[pa];"
            "[v0][na][v1][pa]concat=n=2:v=1:a=1[v][a]",
            "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out])

    def thumbnail(self, out):
        from PIL import Image, ImageDraw, ImageFont
        import numpy as np
        th = self.spec.THUMB
        paper = (208, 203, 195)
        s = Image.open(os.path.join(self.dir, f"{th['image']}.png")).convert("RGB")
        a = np.asarray(s, np.float32)
        lum = a.mean(2)
        pc = np.median(a[lum > np.percentile(lum, 70)], axis=0)
        s = Image.fromarray(np.clip(a * np.array(paper) / pc, 0, 255).astype(np.uint8))
        s = s.resize((1080, int(1080 * s.height / s.width)))
        bg = Image.new("RGB", (1080, 1920), paper)
        bg.paste(s, (0, (1920 - s.height) // 2 + 150))  # sit lower, under the headline
        d = ImageDraw.Draw(bg)
        y = 150
        for text, color, px in th["lines"]:
            ascii_ = text.isascii()
            f = ImageFont.truetype(os.path.join(HERE, "fonts", "NotoSans-ExtraCondensedBlack.ttf" if ascii_
                                                else "NotoSansDevanagari-ExtraCondensedBlack.ttf"), px)
            fill = (155, 22, 32) if color == "red" else (20, 20, 20)
            l, t, r, b = d.textbbox((0, 0), text, font=f)
            d.text((70 - l, y - t), text, font=f, fill=fill)
            y += (b - t) + int(px * 0.28)
        tag = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", 54)
        d.rounded_rectangle((70, 1730, 620, 1830), radius=14, fill=(20, 20, 20))
        d.text((345, 1780), "David Goggins", font=tag, fill=(240, 236, 228), anchor="mm")
        bg.save(out, quality=92)


def banner(text, color, px):
    im = text_image(text, "title", color, px)
    return to_surface(im), im.width, im.height


CTA = None


class _ShortFilm(Film):
    def __init__(self, items, camera, subs, voice_end):
        super().__init__(items, camera, subs)
        self.voice_end = voice_end

    def frame(self, t, surf=None):
        global CTA
        surf = super().frame(t, surf)
        a = ramp(t, self.voice_end - 0.4, 0.4)
        if a > 0:
            if CTA is None:
                CTA = banner("पूरी कहानी: चैनल पर पूरा वीडियो", (240, 236, 228), 54)
            ctx = cairo.Context(surf)
            s, sw, sh = CTA
            ctx.set_source_rgba(*RED, 0.92 * a)
            ctx.rectangle((W - sw) / 2 - 20, H * 0.80, sw + 40, sh)
            ctx.fill()
            ctx.set_source_surface(s, (W - sw) / 2, H * 0.80)
            ctx.paint_with_alpha(a)
        return surf
