"""Sentence timing: headings anchored to the long pause after each spoken heading,
sentences inside a section placed on pauses by a length-proportional DP."""
import re, json, subprocess, math
import numpy as np
md = open("script.md").read().split("\n---\n", 1)[1]
secs = []
for line in md.split("\n"):
    line = line.strip()
    if not line or line.startswith("`"): continue
    m = re.match(r"##\s*\d+\.\s*(.+)", line)
    if m: secs.append({"head": m.group(1).strip(), "sents": []}); continue
    for s in re.split(r"(?<=[।?!])\s+", line):
        if s.strip(): secs[-1]["sents"].append(s.strip())
out = subprocess.run(["ffmpeg", "-i", "narration.mp3", "-af", "silencedetect=noise=-35dB:d=0.2", "-f", "null", "-"], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "narration.mp3"]))
sil = list(zip(st, en))
MARK = [0, 62, 119, 181, 240, 297, 356, 408, 463, 530, 582, 663, 733, 807, 859, 930, 982, 1031]
# heading pause: the longest pause (>0.85s) within 8s after the section mark
hp = []
for k, t in enumerate(MARK):
    c = [(b - a, a, b) for a, b in sil if t - 1 <= a <= t + 8 and b - a > 0.7]
    hp.append(max(c)[1:] if c else None)
    assert hp[-1], (k, t)
def L(s): return len(re.sub(r"\s", "", s)) + 3 * s.count(",")
sents = []
for k, sec in enumerate(secs):
    h0 = 0.38 if k == 0 else max(b for a, b in sil if b <= hp[k][0] - 0.6)
    sents.append({"text": sec["head"], "head": True, "sec": k + 1, "start": round(h0, 2), "end": round(hp[k][0], 2)})
    t0 = hp[k][1]
    t1 = (max(a for a, b in sil if b <= hp[k + 1][0] - 0.6)) if k + 1 < len(secs) else dur
    B = [(a, b) for a, b in sil if t0 + 0.3 < a < t1 - 0.3] + [(t1, t1)]
    S = sec["sents"]; n, m = len(S), len(B)
    speech = (t1 - t0) - sum(b - a for a, b in B)
    rate = speech / sum(L(s) for s in S)
    INF = 1e18; dp = np.full((n, m), INF); bk = np.zeros((n, m), int)
    def cost(i, ts, j):
        d = B[j][0] - ts; e = rate * L(S[i]); p = B[j][1] - B[j][0]
        return ((d - e) / math.sqrt(e + 1)) ** 2 - 6 * min(p, 1.2)
    for j in range(m): dp[0][j] = cost(0, t0, j)
    for i in range(1, n):
        for j in range(m):
            for q in range(max(0, j - 30), j):
                if dp[i - 1][q] >= INF: continue
                c = dp[i - 1][q] + cost(i, B[q][1], j)
                if c < dp[i][j]: dp[i][j] = c; bk[i][j] = q
    j = m - 1; ends = [0] * n
    for i in range(n - 1, -1, -1): ends[i] = j; j = bk[i][j]
    t = t0
    for i, s in enumerate(S):
        sents.append({"text": s, "head": False, "sec": k + 1, "start": round(t, 2), "end": round(B[ends[i]][0], 2)}); t = B[ends[i]][1]
json.dump(sents, open("timing.json", "w"), ensure_ascii=False, indent=1)
print(len(sents), "sentences")
for s in sents:
    if s["head"]: print(s["start"], s["end"], s["text"])
