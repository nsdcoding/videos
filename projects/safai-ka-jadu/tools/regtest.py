import runpy, sys
m = runpy.run_path("/home/user/videos/skills/motion-video-style/scripts/vertex_assets.py")
vx = m["Vertex"]()
if not vx.creds.valid: vx.creds.refresh(vx.Request())
M = sys.argv[1]
for loc in sys.argv[2:]:
    host = "aiplatform.googleapis.com" if loc == "global" else f"{loc}-aiplatform.googleapis.com"
    url = f"https://{host}/v1/projects/{vx.project}/locations/{loc}/publishers/google/models/{M}:generateContent"
    r = vx.requests.post(url, json={"contents":[{"role":"user","parts":[{"text":"a small red dot on white"}]}],"generationConfig":{"responseModalities":["IMAGE"]}}, headers={"Authorization": f"Bearer {vx.creds.token}"}, timeout=120)
    print(loc, r.status_code, r.text[:120].replace("\n"," ") if r.status_code!=200 else "OK")
