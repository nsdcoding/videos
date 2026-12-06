"""Synthesize the like/subscribe sound track: soft clicks + bell dings, 5 s, 48 kHz stereo."""
import numpy as np, wave
SR = 48000
def bell(f0=1320, dur=1.6, amp=0.32):
    t = np.arange(int(SR * dur)) / SR
    s = sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * d) for r, a, d in [(1, 1, 3.2), (2.0, .45, 4.5), (2.76, .35, 6), (5.4, .18, 9), (8.93, .08, 12)])
    s *= np.minimum(1, t / 0.003)
    return amp * s / np.abs(s).max()
def click(amp=0.25):
    t = np.arange(int(SR * 0.03)) / SR
    return amp * np.random.default_rng(1).normal(size=t.size) * np.exp(-t * 300)
out = np.zeros(SR * 5)
def add(x, at): i = int(at * SR); out[i:i + len(x)] += x[:len(out) - i]
for at in (1.15, 2.05, 2.95): add(click(), at)
add(bell(1320), 1.2)              # like
add(bell(1568), 2.1)              # subscribe
for k in range(4): add(bell(1760, 1.2, 0.22), 3.0 + k * 0.12)   # bell icon rings
out = np.clip(out, -1, 1)
st = (np.stack([out, out], 1) * 32767).astype(np.int16)
w = wave.open("extras/likesub_sfx.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
