import vx,time,sys
from concurrent.futures import ThreadPoolExecutor
v=vx.VX();M='gemini-3-pro-image'
G="The background must be a perfectly flat, uniform pure chroma-key green (#00FF00) with no shadows, no gradient, no floor."
def step1(name,desc):
    p=(f"Using the character in the reference image exactly (same face, costume, colors and painterly style), paint a WAIST-UP portrait of {desc}, "
       "facing the camera straight on, symmetrical, calm neutral expression, mouth gently closed, eyes open looking at the viewer, "
       "arms folded and resting still. Centered in frame with space above the head. "+G+" No text.")
    v.img(p,f'rig/{name}_P.png',refs=[f'chars/{name}_ref.png'],model=M,aspect='1:1',size='2K')
for n,d in [('chanakya','Chanakya'),('rohan','Rohan')]:
    if len(sys.argv)>1 and sys.argv[1]=='1': step1(n,d)
if len(sys.argv)>1 and sys.argv[1]=='2':
    edits={
     'open':"Edit this image: change ONLY the mouth so the character is speaking with the mouth half open showing a little of the teeth. Keep every other pixel, the pose, framing, head position, lighting and the green background exactly identical.",
     'wide':"Edit this image: change ONLY the mouth so the character is speaking an 'aa' sound with the mouth wide open. Keep every other pixel, the pose, framing, head position, lighting and the green background exactly identical.",
     'oo':"Edit this image: change ONLY the mouth so the lips are rounded as if saying 'oo'. Keep every other pixel, the pose, framing, head position, lighting and the green background exactly identical.",
     'blink':"Edit this image: change ONLY the eyes so they are fully closed (a natural blink). Keep the mouth closed and every other pixel, pose, framing, head position, lighting and the green background exactly identical.",
     'body':"Edit this image: remove the character's head completely, leaving only the body with the neck ending in a clean rounded stump just above the collar, as a puppet body part. Keep the body, clothing, pose, framing and the green background exactly identical. Nothing above the neck except green.",
    }
    jobs=[(n,k) for n in ['chanakya','rohan'] for k in edits]
    def r(j):
        n,k=j;v.img(edits[k],f'rig/{n}_{k}.png',refs=[f'rig/{n}_P.png'],model=M,aspect='1:1',size='2K');print(n,k)
    with ThreadPoolExecutor(5) as ex: list(ex.map(r,jobs))
