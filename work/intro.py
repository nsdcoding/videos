# 4.5 s cold open: extreme close-up on the cover's lotus-chakra, zoom out to reveal the book cover.
import numpy as np, cv2, math, subprocess, sys
import gfx
from gfx import W, H, blend, text_sprite, ease, ease_out
WD = '/home/user/videos/work/'
FPS = 30; D = 4.5
cover = cv2.imread(WD + 'cover.jpg')[..., ::-1].astype(np.float32) / 255
ch, cw = cover.shape[:2]
bg = cv2.imread(WD + 'img/env_study.png')[..., ::-1]
bg = cv2.resize(bg, (W, H), interpolation=cv2.INTER_AREA)
bg = cv2.GaussianBlur(bg, (0, 0), 9).astype(np.float32) / 255 * 0.45
# rounded card alpha + shadow for the cover
ca = np.ones((ch, cw), np.float32)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
RAD = np.hypot(XX - W / 2, YY - H / 2) / math.hypot(W / 2, H / 2)
VIG = (1 - 0.5 * np.clip(RAD - 0.3, 0, 1) * 1.4)[..., None]
rng = np.random.RandomState(5)
NP = 120
P0 = rng.rand(NP, 2) * [W, H]; PV = (rng.rand(NP, 2) - 0.5) * 60; PS = rng.rand(NP) * 3 + 1

def frame(t):
    u = t / D
    fr = bg.copy()
    # cover height on screen goes from huge (emblem fills screen) to 900 px
    e = ease_out(min(t / 3.3, 1))
    final_h = 900
    hs = final_h * (5.2 * (1 - e) + 1.0 * e) * (1 + 0.03 * u)
    s = hs / ch
    # focus point on emblem moves to cover centre
    fx = 588 * (1 - e) + cw / 2 * e
    fy = 1248 * (1 - e) + ch / 2 * e
    rot = 4 * (1 - e) + 0.6 * math.sin(t * 0.8)
    M = cv2.getRotationMatrix2D((fx, fy), rot, s)
    M[0, 2] += W / 2 - fx; M[1, 2] += H / 2 - fy + 10 * math.sin(t)
    img = cv2.warpAffine(cover, M, (W, H), flags=cv2.INTER_LINEAR)
    al = cv2.warpAffine(ca, M, (W, H), flags=cv2.INTER_LINEAR)[..., None]
    sh = cv2.GaussianBlur(al[..., 0], (0, 0), 30)[..., None] * 0.7
    fr = fr * (1 - sh)
    fr = fr * (1 - al) + img * al
    # gold light sweep across the cover
    sweep = (XX - (-400 + 2800 * ease((t - 1.6) / 1.6))) / 140
    fr += (np.exp(-sweep ** 2) * 0.22)[..., None] * np.array([1, 0.8, 0.45], np.float32) * al
    for i in range(NP):
        x = (P0[i, 0] + PV[i, 0] * t) % W; y = (P0[i, 1] + PV[i, 1] * t - 30 * t) % H
        cv2.circle(fr, (int(x), int(y)), int(PS[i]), (1.0, 0.82, 0.45), -1, cv2.LINE_AA)
    fr *= VIG
    fade_in = ease(t / 0.4); fade_out = 1 - ease((t - (D - 0.45)) / 0.45)
    fr *= min(fade_in, fade_out)
    return np.clip(fr * 255, 0, 255).astype(np.uint8)

out = WD + 'intro.mp4'
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                      '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-shortest',
                      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', out],
                     stdin=subprocess.PIPE)
for f in range(int(D * FPS)):
    p.stdin.write(frame(f / FPS).tobytes())
p.stdin.close(); p.wait()
for t in (0.3, 1.5, 3.8):
    cv2.imwrite(WD + f'probe/intro_{t}.jpg', cv2.resize(frame(t)[..., ::-1], (960, 540)))
