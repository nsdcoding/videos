import json, re, random, numpy as np
import plan

units = json.load(open('/home/user/videos/work/units.json'))
chapters = json.load(open('/home/user/videos/work/chapters.json'))
sil = [tuple(map(float, l.split())) for l in open('/home/user/videos/work/silences.txt')]
silmid = np.array([e - d / 2 for e, d in sil])
TOTAL = 1025.88
TD = 0.6  # transition length

TRANS = ['ink', 'zoomthru', 'wipe', 'fade', 'slide', 'iris', 'ink', 'zoomthru', 'whip']


def first_bg(n):
    lst = plan.PLAN[n]
    for i, e in enumerate(lst):
        es = e if isinstance(e, list) else [e]
        for j, x in enumerate(es):
            if x['kind'] == 'img':
                return f'img/c{n:02d}_{i:02d}{"abc"[j]}.png'


ALT = {'in': 'reveal', 'out': 'punch', 'L': 'punch', 'R': 'punch', 'up': 'reveal', 'dn': 'punch'}


def build_shots():
    rng = random.Random(7)
    shots = []
    talk_side = 0
    for u in units:
        n, k = u['ch'], u['idx']
        if k == -1:
            shots.append(dict(kind='title', ch=n, start=u['start'], end=u['end'], bg=first_bg(n),
                              title=u['text']))
            continue
        e = plan.PLAN[n][k]
        es = e if isinstance(e, list) else [e]
        d = (u['end'] - u['start']) / len(es)
        for j, x in enumerate(es):
            s0 = u['start'] + j * d
            s1 = s0 + d
            base = dict(ch=n, start=s0, end=s1, kw=x.get('kw'), step=x.get('step'))
            if x['kind'] == 'img':
                img = f'img/c{n:02d}_{k:02d}{"abc"[j]}.png'
                fx = x.get('fx')
                if s1 - s0 > 7.5 and not fx:
                    m = (s0 + s1) / 2
                    # snap mid to a pause if one is close
                    near = silmid[(silmid > m - 1.2) & (silmid < m + 1.2)]
                    if len(near): m = float(near[np.argmin(abs(near - m))])
                    shots.append(dict(base, kind='img', img=img, cam=x['cam'], end=m, seed=rng.random()))
                    shots.append(dict(base, kind='img', img=img, cam=ALT[x['cam']], start=m, seed=rng.random(),
                                      kw2=True))
                else:
                    shots.append(dict(base, kind='img', img=img, cam=x['cam'], fx=fx, seed=rng.random()))
            else:
                side = x.get('side')
                if side is None:
                    side = 'L' if talk_side % 2 == 0 else 'R'
                    talk_side += 1
                shots.append(dict(base, kind='talk', who=x['who'], env=f'img/env_{x["env"]}.png', side=side,
                                  seed=rng.random()))
    # transitions
    ti = 0
    for i, s in enumerate(shots):
        if i == 0:
            s['trans'] = 'fade'; continue
        p = shots[i - 1]
        if s['kind'] == 'title' or p['kind'] == 'title':
            s['trans'] = 'ink' if s['ch'] % 2 else 'iris'
        elif s.get('kw2'):
            s['trans'] = 'zoomthru'
        elif s['kind'] == 'talk' and p['kind'] == 'talk' and s['who'] == p['who'] and s['env'] == p['env']:
            s['trans'] = 'none'
        else:
            s['trans'] = TRANS[ti % len(TRANS)]; ti += 1
    # same talk continuing: mark so character does not re-enter
    for i, s in enumerate(shots):
        s['enter'] = not (i > 0 and s['trans'] == 'none')
    return shots


def sub_chunks():
    """subtitle chunks with times"""
    out = []
    for u in units:
        text = u['text']
        a, b = u['start'], u['end']
        # trim leading/trailing pause guess
        parts = [text]
        if len(text) > 62:
            # split at commas into pieces <= ~62 chars
            segs = re.split(r'(?<=,)\s+', text)
            parts, cur = [], ''
            for sg in segs:
                if cur and len(cur) + len(sg) > 62:
                    parts.append(cur); cur = sg
                else:
                    cur = (cur + ' ' + sg).strip()
            if cur: parts.append(cur)
            # still too long -> split by words
            p2 = []
            for p in parts:
                if len(p) > 80:
                    ws = p.split(' '); h = len(ws) // 2
                    p2 += [' '.join(ws[:h]), ' '.join(ws[h:])]
                else:
                    p2.append(p)
            parts = p2
        L = np.array([len(p) + 2 for p in parts], float)
        cum = np.concatenate([[0], np.cumsum(L) / L.sum()])
        ts = a + (b - a) * cum
        for i in range(1, len(parts)):
            near = silmid[(silmid > ts[i] - 0.7) & (silmid < ts[i] + 0.7)]
            if len(near): ts[i] = float(near[np.argmin(abs(near - ts[i]))])
        for i, p in enumerate(parts):
            out.append(dict(text=p, start=float(ts[i]), end=float(ts[i + 1]), title=(u['idx'] == -1)))
    return out


# overlay schedule (narration time)
BANNERS = [148.0, 492.0, 884.0]          # 14 s each
SUBSCRIBE = [33.0, 236.0, 405.0, 668.0, 812.0, 990.0]   # 4.6 s each
SUB_DUR = 4.6
BAN_DUR = 14.0

if __name__ == '__main__':
    sh = build_shots()
    print(len(sh), 'shots', sum(1 for s in sh if s['kind'] == 'talk'), 'talk')
    d = [s['end'] - s['start'] for s in sh]
    print('avg', np.mean(d), 'max', max(d))
    c = sub_chunks()
    print(len(c), 'subs', max(len(x['text']) for x in c))
    for s in sh[:8]: print(s)
