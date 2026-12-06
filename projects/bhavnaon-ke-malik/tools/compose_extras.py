"""Add the promo (inserted at a chapter break), green-screen banner (4x) and like/subscribe card (4x) to the final video."""
import subprocess, sys
SRC, OUT = "out/bhavnaon_ke_malik_1080p.mp4", "out/bhavnaon_ke_malik_final.mp4"
PROMO_AT = 66.0                           # 1:06, after chapter 1, before chapter 2 title card (narration pause)
BANNERS = [150, 400, 690, 950]            # 14 s each, lower-left, raised above the subtitles
LIKESUB = [40, 300, 620, 1040]            # 5 s each, top-right, with click + bell sounds
args = ["ffmpeg", "-y", "-loglevel", "error", "-stats", "-i", SRC, "-i", "extras/promo.mp4"]
for t in BANNERS: args += ["-itsoffset", str(t), "-i", "extras/banner_green.mp4"]
for t in LIKESUB: args += ["-itsoffset", str(t), "-i", "extras/likesub.mov"]
f = []; v = "[0:v]"; n = 2
for k, t in enumerate(BANNERS):
    f.append(f"[{n}:v]chromakey=0x00FE00:0.16:0.06,format=yuva420p[b{k}]")
    f.append(f"{v}[b{k}]overlay=0:-110:eof_action=pass:enable='between(t,{t},{t + 14})'[v{k}]"); v = f"[v{k}]"; n += 1
la = []
for k, t in enumerate(LIKESUB):
    f.append(f"{v}[{n}:v]overlay=W-w-10:10:eof_action=pass:enable='between(t,{t},{t + 5})'[w{k}]"); v = f"[w{k}]"
    f.append(f"[{n}:a]aresample=48000,adelay={int(t * 1000)}|{int(t * 1000)}[s{k}]"); la.append(f"[s{k}]"); n += 1
f.append("[0:a]aresample=48000,aformat=channel_layouts=stereo[ma]")
f.append(f"[ma]{''.join(la)}amix=inputs={1 + len(la)}:normalize=0:duration=first[amain]")
f.append(f"{v}split[va][vb]; [amain]asplit[aa][ab]")
f.append(f"[va]trim=0:{PROMO_AT},setpts=PTS-STARTPTS[v1]; [aa]atrim=0:{PROMO_AT},asetpts=PTS-STARTPTS[a1]")
f.append(f"[vb]trim=start={PROMO_AT},setpts=PTS-STARTPTS[v2]; [ab]atrim=start={PROMO_AT},asetpts=PTS-STARTPTS[a2]")
f.append("[1:v]fps=30,scale=1920:1080,setsar=1,format=yuv420p[pv]; [1:a]aresample=48000,aformat=channel_layouts=stereo[pa]")
f.append("[v1][a1][pv][pa][v2][a2]concat=n=3:v=1:a=1[vo][ao]")
args += ["-filter_complex", ";\n".join(f), "-map", "[vo]", "-map", "[ao]", "-c:v", "libx264", "-preset", "medium", "-crf", "21",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT]
sys.exit(subprocess.call(args))
