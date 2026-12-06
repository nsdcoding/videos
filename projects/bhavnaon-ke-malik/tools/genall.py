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
import base64, time, threading, itertools
LOCS = ["us-central1", "europe-west4", "us-west1", "europe-west1", "global", "us-east4", "us-south1", "europe-west9", "europe-north1", "us-east1"]
_rr = itertools.count()
def gen(prompt, out, aspect, refs):
    parts = [{"inlineData": {"mimeType": "image/png", "data": base64.b64encode(open(r, "rb").read()).decode()}} for r in refs]
    parts.append({"text": prompt})
    body = {"contents": [{"role": "user", "parts": parts}],
            "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": aspect}}}
    for attempt in range(400):
        loc = LOCS[next(_rr) % len(LOCS)]
        host = "aiplatform.googleapis.com" if loc == "global" else f"{loc}-aiplatform.googleapis.com"
        url = f"https://{host}/v1/projects/{vx.project}/locations/{loc}/publishers/google/models/gemini-2.5-flash-image:generateContent"
        if not vx.creds.valid: vx.creds.refresh(vx.Request())
        try:
            r = vx.requests.post(url, json=body, timeout=200, headers={"Authorization": f"Bearer {vx.creds.token}"})
        except Exception as e:
            print("  net", loc, e, flush=True); time.sleep(3); continue
        if r.status_code == 200:
            ps = r.json()["candidates"][0]["content"].get("parts", [])
            d = [p["inlineData"] for p in ps if "inlineData" in p]
            if d: open(out, "wb").write(base64.b64decode(d[0]["data"])); return loc
            print("  nomedia", out, flush=True)
        elif r.status_code not in (429, 500, 503, 404):
            print("  ERR", r.status_code, r.text[:200], flush=True)
        time.sleep(4)
    raise RuntimeError("gave up " + out)
only = set(sys.argv[1:])
def run(j):
    n, p, a, r = j
    out = f"raw/{n}.png"
    if os.path.exists(out) or (only and n not in only): return
    for k in range(8):
        try: loc = gen(p, out, a, list(r)); print("ok", n, loc, flush=True); return
        except BaseException as e: print("ERR", n, str(e)[:200], flush=True); __import__("time").sleep(40 + 20 * k)
J.sort(key=lambda j: not j[0].startswith("bg_"))
J = [j for j in J if j[0] != "bg_paper"]
with cf.ThreadPoolExecutor(4) as ex: list(ex.map(run, J))
