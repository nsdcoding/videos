"""Generate all images in parallel. genall.py [names...]  (skips existing files)"""
import sys, os, runpy, concurrent.futures as cf
m = runpy.run_path("/home/user/videos/skills/motion-video-style/scripts/vertex_assets.py")
vx = m["Vertex"]()
STYLE = open("style.txt").read().strip()
MAG = "Centered and isolated with generous empty space around it, on a perfectly flat solid magenta #FF00FF background, no shadow, no floor, nothing else."
J = []  # (name, prompt, aspect, refs)
def char(n, d, refs=()): J.append((n, f"{STYLE}. {d} Entire figure from head to feet visible. {MAG}", "9:16", refs))
def prop(n, d): J.append((n, f"{STYLE}. A single object: {d}. {MAG}", "1:1", ()))
def bg(n, d): J.append((n, f"{STYLE}. Wide background scene for an animated video, empty of people, eye-level view: {d}. Full-bleed illustration that fills the whole frame edge to edge, no border, no frame, no margin. Leave the lower middle area fairly open so characters can stand in front. No text.", "16:9", ()))
exec(open('tools/jobs.py').read())
import base64, time
# Quota-friendly: one region, one request at a time, exponential backoff on 429/5xx.
LOC = "us-central1"
def gen(prompt, out, aspect, refs):
    parts = [{"inlineData": {"mimeType": "image/png", "data": base64.b64encode(open(r, "rb").read()).decode()}} for r in refs]
    parts.append({"text": prompt})
    body = {"contents": [{"role": "user", "parts": parts}],
            "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": aspect}}}
    url = f"https://{LOC}-aiplatform.googleapis.com/v1/projects/{vx.project}/locations/{LOC}/publishers/google/models/gemini-2.5-flash-image:generateContent"
    wait = 30
    for attempt in range(6):
        if not vx.creds.valid: vx.creds.refresh(vx.Request())
        r = vx.requests.post(url, json=body, timeout=200, headers={"Authorization": f"Bearer {vx.creds.token}"})
        if r.status_code == 200:
            d = [p["inlineData"] for p in r.json()["candidates"][0]["content"].get("parts", []) if "inlineData" in p]
            if d: open(out, "wb").write(base64.b64decode(d[0]["data"])); return LOC
        elif r.status_code not in (429, 500, 503):
            raise RuntimeError(f"{r.status_code} {r.text[:200]}")
        time.sleep(wait); wait = min(wait * 2, 600)
    raise RuntimeError("gave up " + out)
only = set(sys.argv[1:])
def run(j):
    n, p, a, r = j
    out = f"raw/{n}.png"
    if os.path.exists(out) or (only and n not in only): return
    try: print("ok", n, gen(p, out, a, list(r)), flush=True)
    except Exception as e: print("ERR", n, str(e)[:200], flush=True)
    time.sleep(6)
J.sort(key=lambda j: not j[0].startswith("bg_"))
J = [j for j in J if j[0] != "bg_paper"]
for j in J: run(j)
