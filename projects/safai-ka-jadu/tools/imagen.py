"""imagen.py model loc prompt out aspect"""
import runpy, sys, base64
m = runpy.run_path("/home/user/videos/skills/motion-video-style/scripts/vertex_assets.py")
vx = m["Vertex"]()
if not vx.creds.valid: vx.creds.refresh(vx.Request())
M, loc, prompt, out, asp = sys.argv[1:6]
url = f"https://{loc}-aiplatform.googleapis.com/v1/projects/{vx.project}/locations/{loc}/publishers/google/models/{M}:predict"
r = vx.requests.post(url, json={"instances": [{"prompt": prompt}], "parameters": {"sampleCount": 1, "aspectRatio": asp}}, headers={"Authorization": f"Bearer {vx.creds.token}"}, timeout=200)
if r.status_code != 200: print(r.status_code, r.text[:200]); sys.exit(1)
open(out, "wb").write(base64.b64decode(r.json()["predictions"][0]["bytesBase64Encoded"])); print("ok", out)
