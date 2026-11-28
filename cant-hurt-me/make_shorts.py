"""Make the eight Shorts: images, videos, thumbnails and the upload kit.

  python3 make_shorts.py images            # generate missing 9:16 images (reruns skip finished ones)
  python3 make_shorts.py render [slug ...] # video + thumbnail per Short
  python3 make_shorts.py kit               # short/SHORTS_KIT.md
"""
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

import shortlib
from shorts_specs import ALL, BASE_TAGS, FULL_VIDEO, LINK

HERE = os.path.dirname(os.path.abspath(__file__))


def images():
    jobs = []
    for spec in ALL:
        d = os.path.join(HERE, "short", spec.SLUG)
        os.makedirs(d, exist_ok=True)
        for name, prompt in spec.IMAGES.items():
            out = os.path.join(d, f"{name}.png")
            if not os.path.exists(out):
                jobs.append((f"{prompt} {shortlib.STYLE}", out))

    def gen(job):
        prompt, out = job
        r = subprocess.run([sys.executable, os.path.join(HERE, "..", "gen.py"), "image", prompt, out,
                            "--aspect", "9:16", "--ref", os.path.join(HERE, "assets", "cover.png")],
                           capture_output=True, text=True)
        print(("ok   " if os.path.exists(out) else "FAIL ") + os.path.relpath(out, HERE)
              + ("" if os.path.exists(out) else "  " + r.stderr.strip().splitlines()[-1][:200]), flush=True)

    with ThreadPoolExecutor(3) as ex:
        list(ex.map(gen, jobs))
    missing = sum(not os.path.exists(o) for _, o in jobs)
    print(f"{len(jobs) - missing}/{len(jobs)} generated")


def render(slugs):
    out_dir = os.path.join(HERE, "short", "out")
    os.makedirs(out_dir, exist_ok=True)
    for spec in ALL:
        if slugs and spec.SLUG not in slugs:
            continue
        s = shortlib.Short(spec)
        s.thumbnail(os.path.join(out_dir, f"{spec.SLUG}_thumbnail.jpg"))
        s.render(os.path.join(out_dir, f"{spec.SLUG}.mp4"))
        print(f"{spec.SLUG}: {s.end + 7:.1f}s", flush=True)


def kit():
    lines = ["# YouTube Shorts upload kit: Can't Hurt Me series", ""]
    for n, spec in enumerate(ALL, 1):
        m = spec.META
        tags = ", ".join(m["tags"] + BASE_TAGS)
        lines += [f"## {n}. {spec.SLUG}", "",
                  f"Video: `out/{spec.SLUG}.mp4` · Thumbnail: `out/{spec.SLUG}_thumbnail.jpg`", "",
                  f"**Title:** {m['title']}", "",
                  "Alternatives: " + " · ".join(m["alts"]), "",
                  "**Description**", "", "```", m["description"], "", FULL_VIDEO, "", LINK, "",
                  m["hashtags"], "```", "",
                  "**Tags**", "", "```", tags, "```", ""]
    with open(os.path.join(HERE, "short", "SHORTS_KIT.md"), "w") as f:
        f.write("\n".join(lines))


if __name__ == "__main__":
    {"images": lambda: images(), "render": lambda: render(sys.argv[2:]), "kit": lambda: kit()}[sys.argv[1]]()
