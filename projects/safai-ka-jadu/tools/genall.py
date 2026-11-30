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
L = ("raw/lead.png",)
SAME = "The exact same woman as in the reference image (same face, bun, sage green kurta, oatmeal trousers, sandals, same art style),"
char("lead_joy", f"{SAME} standing front view, hugging a neatly folded coral t-shirt to her chest with both arms, eyes closed, blissful happy smile.", L)
char("lead_tired", f"{SAME} standing front view, tired and overwhelmed, shoulders slumped, one hand on her forehead, frowning slightly.", L)
char("lead_think", f"{SAME} standing front view, thoughtful, one finger on her chin, looking up and to the side, curious.", L)
char("lead_floor", f"{SAME} sitting cross-legged on the floor, three-quarter view, holding a pastel blouse up in both hands and looking at it carefully.", L)
char("lead_thanks", f"{SAME} standing, bowing her head slightly with gratitude, holding an old mustard yellow shirt gently in both hands in front of her, soft smile.", L)
char("lead_box", f"{SAME} standing front view, carrying an open cardboard box full of clothes and books with both arms, cheerful.", L)
char("lead_happy", f"{SAME} standing front view, arms open wide, big joyful smile, relaxed and light.", L)
char("lead_sad", f"{SAME} standing front view, holding an old photo in both hands, looking down at it with a wistful nostalgic expression.", L)
char("husband", "Character design: full-body front view of a friendly Indian man around 32, short black hair, light stubble, wearing an oatmeal beige half-sleeve shirt and lavender grey trousers, standing relaxed with arms at sides, calm smile.")
char("kid", "Character design: full-body front view of a cheerful Indian girl around 7 years old, two short pigtails, wearing a coral frock and white sandals, standing.")
char("elder", "Character design: full-body front view of a kind elderly Indian grandmother with grey hair in a bun and round glasses, wearing a lavender grey saree, standing with a gentle smile.")
char("friend", "Character design: full-body front view of a young Indian woman around 28 with shoulder-length wavy hair, wearing a lavender top and light blue jeans, standing, friendly smile.")
char("consultant", "Character design: full-body front view of a neat Japanese woman around 30 with a short dark bob haircut, wearing a white blouse and a grey knee-length skirt, holding a small clipboard, gentle polite smile.")
P = dict(
 clothes_pile="a big messy mountain pile of assorted clothes in pastel colors with one coral item",
 shirt_coral="a coral t-shirt neatly folded into a small compact rectangle standing upright on its edge",
 shirt_stack="a tall flat stack of folded shirts piled on top of each other, the bottom shirt squashed and creased",
 drawer_neat="an open light maple wood drawer seen from above, folded clothes standing upright in neat rows like files, one coral",
 drawer_messy="an open light maple wood drawer seen from above, stuffed with messy jumbled clothes",
 shirt_gift="a mustard yellow shirt on a hanger with a small gift tag ribbon",
 chair_clothes="a wooden chair with a heap of clothes thrown over it",
 books_stack="a stack of six hardcover books in pastel colors",
 book_open="an open book",
 book_half="a closed book with a bookmark sticking out of the middle",
 bookshelf="a tall light wood bookshelf full of books",
 papers_pile="a messy tall pile of papers, envelopes and bills",
 bill="a single long paper receipt",
 manual="an appliance instruction manual booklet with a simple TV drawing on the cover",
 idcard="an identity card with a simple face photo",
 tax_folder="a grey document folder with papers sticking out",
 cables="a tangled bunch of old charger cables and wires",
 jar_coins="a glass jar filled with coins and buttons",
 medicine="a few medicine bottles and tablet strips",
 sample="three small free shampoo sample sachets",
 shoebox="an open empty cardboard shoe box with its lid beside it",
 keys="a set of house keys on a ring",
 pens="four pens and pencils",
 storage_boxes="a stack of colorful plastic storage boxes and organizers with lids",
 photo_album="an open photo album with small photos",
 letters="a bundle of old letters tied with string",
 teddy="a worn old child's teddy bear",
 diary="an old leather diary",
 photo_frame="a wooden photo frame with a picture of a smiling family",
 scale="a bathroom weighing scale",
 calendar="a wall calendar page",
 trash_bag="a full tied grey garbage bag",
 donate_box="an open cardboard box with clothes and books inside, ready to give away",
 joy="a glowing coral heart with small sparkles around it",
 brain="a cute simple brain",
 dumbbell="a small dumbbell",
 hourglass="an hourglass",
 key_hook="a small wooden wall key holder with keys hanging on hooks",
 weight="a heavy dark iron weight with a chain",
 feather="a light white feather",
 mirror="a standing oval mirror with a wooden frame",
 briefcase="a briefcase",
 magnifier="a magnifying glass",
 gift_box="a wrapped gift box with a coral ribbon",
 house="a small cozy house",
 lightbulb="a glowing light bulb",
 tv="a flat screen television",
 phone="a smartphone",
 wardrobe="a tall light wood wardrobe with open doors, clothes stuffed and spilling out",
 shirt_gift_folded="a mustard yellow shirt folded neatly",
 sakura="a small branch of pink cherry blossoms",
 laptop="an open laptop",
)
for k, v in P.items(): prop(k, v)
bg("bg_messy", "a cluttered Indian apartment living room: clothes heaped on a chair, papers piled on the coffee table, boxes in the corner, shoes scattered, a sofa, window with soft daylight")
bg("bg_tidy", "the same kind of Indian apartment living room but perfectly tidy, airy and calm: clear coffee table, neat shelf, plant, sofa, window with soft daylight")
bg("bg_bedroom", "a calm tidy bedroom with a light wood wardrobe, a bed with white sheets and a window")
bg("bg_bedroom_messy", "a messy bedroom with an overflowing wardrobe and clothes all over the bed and floor")
bg("bg_study", "a study room with a big light wood bookshelf full of books and a small desk with a lamp")
bg("bg_desk", "a close view of a desk buried under piles of papers, envelopes and folders, a mug and a lamp")
bg("bg_floor", "an empty clean room with a light maple wood floor and a plain off-white wall, a window on one side, lots of open floor space")
bg("bg_hall", "a small apartment entrance hallway with a door, a shoe rack and a wooden key holder on the wall")
bg("bg_tokyo", "a quiet Tokyo residential street with small houses, overhead power lines, a vending machine and a cherry blossom tree")
bg("bg_paper", "just a plain off-white paper texture with very subtle grain and a faint soft vignette, completely empty")
bg("bg_kitchen", "a small bright kitchen with light wood cabinets and drawers, a window and a plant")
bg("bg_store", "a shop aisle with shelves full of colorful plastic storage boxes, baskets and organizers")
bg("bg_night", "a cozy bedroom at night lit by a warm bedside lamp, a window with moonlight")
bg("bg_sunrise", "a bright minimal room with a large window showing a soft sunrise, a plant and light curtains")
bg("bg_univ", "a university campus courtyard with a calm old building and trees")
bg("bg_wardrobe", "the inside of a large open light wood wardrobe: hanging clothes on the rail, shelves with boxes, drawers below")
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
