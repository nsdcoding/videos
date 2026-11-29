import vx,sys,time
from concurrent.futures import ThreadPoolExecutor
v=vx.VX()
M='gemini-3-pro-image'
STYLE=("Rich hand-painted digital illustration in the style of a premium animated feature film concept art, "
 "inspired by Indian miniature painting but with modern cinematic lighting, warm saffron, ochre, deep indigo navy and antique gold palette, "
 "visible painterly brushstrokes, soft rim light, highly detailed, no text, no letters, no watermark, no border.")
jobs={
 'chanakya_ref':("Full-body character design of CHANAKYA, an ancient Indian strategist and teacher around 55 years old: lean wiry build, sharp intelligent dark eyes, "
  "strong hooked nose, clean-shaven face with deep lines, fully shaved head with a single long tied tuft of black-grey hair (shikha) at the back of the crown, "
  "three horizontal white sandalwood tilak lines with a red dot on the forehead, a rudraksha bead necklace, a cream white dhoti, and a deep saffron-orange angavastram shawl draped over the left shoulder, "
  "bare feet, wooden sandals. Standing calmly, arms folded across the chest. Plain warm cream paper background. "+STYLE,'3:4'),
 'chandragupta_ref':("Full-body character design of CHANDRAGUPTA MAURYA as a young man around 20: athletic, confident, long wavy black hair tied partly back, thin moustache, "
  "golden circlet band on forehead, indigo-blue silk upper garment with gold borders, white dhoti, gold armbands, a sword at his waist. Standing tall, arms relaxed at his sides. Plain warm cream paper background. "+STYLE,'3:4'),
 'rohan_ref':("Full-body character design of ROHAN, a modern Indian man around 28: friendly expressive face, short neat black hair, light stubble, "
  "wearing a mustard-yellow kurta over dark blue jeans and brown loafers, a smartwatch on wrist. Standing relaxed, arms at his sides. Plain warm cream paper background. "+STYLE,'3:4'),
 'nanda_ref':("Full-body character design of the arrogant ancient Indian king DHANA NANDA: heavy-set, thick black moustache, haughty sneer, ornate tall gold crown with rubies, "
  "rich crimson and gold royal robes, many gold necklaces. Standing proudly. Plain warm cream paper background. "+STYLE,'3:4'),
}
def run(k):
    p,a=jobs[k]
    t=time.time();v.img(p,f'chars/{k}.png',model=M,aspect=a,size='2K');print(k,round(time.time()-t))
with ThreadPoolExecutor(4) as ex: list(ex.map(run,jobs))
