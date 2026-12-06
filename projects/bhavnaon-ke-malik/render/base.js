// Sections 2–17: reusable shot templates + a data-driven shot list.
// Each shot starts at the sentence containing `k` and lasts until the next shot.

let CUR = 0;
function I(sub) {
  for (let i = CUR; i < TIMING.length; i++) if (TIMING[i].text.includes(sub)) return i;
  throw new Error('sentence not found: ' + sub);
}
// time of a word within the shot's span (number = seconds after shot start)
// time of a cue; clamped so everything is on screen >= 2.2 s before the shot ends
function WT(sp, w) {
  const r = WT0(sp, w);
  return sp.end ? Math.max(sp.a + 0.2, Math.min(r, sp.end - 2.2)) : r;
}
function WT0(sp, w) {
  if (w === undefined || w === null) return sp.a + 0.4;
  if (typeof w === 'number') return sp.a + 0.2 + w;
  for (let i = sp.i0; i <= sp.i1; i++) if (TIMING[i].text.includes(w)) return W_(i, w);
  console.error('word not found in span: ' + w + ' @' + sp.i0);
  return sp.a + 0.4;
}
const CAMS = [
  [{ scale: 1.0 }, { scale: 1.07 }], [{ scale: 1.09 }, { scale: 1.0 }],
  [{ scale: 1.06, x: 45 }, { scale: 1.06, x: -45 }], [{ scale: 1.06, x: -45 }, { scale: 1.06, x: 45 }],
  [{ scale: 1.0, y: 18 }, { scale: 1.06, y: -12 }],
];
const TRANS = ['wipe', 'iris', 'diag', 'push', 'zoom', 'wipeUp', 'fade'];

function thought(parent, str, x, y, t) {
  const b = box(parent, x, y, { fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: '34px', color: OLIVE, background: CREAM,
    padding: '10px 28px 4px', borderRadius: '40px', border: `4px dashed ${INK}`, whiteSpace: 'nowrap' });
  b.innerHTML = str + `<div style="position:absolute;left:46%;bottom:-30px;width:20px;height:20px;border-radius:50%;background:${CREAM};border:4px solid ${INK}"></div>
    <div style="position:absolute;left:43%;bottom:-52px;width:12px;height:12px;border-radius:50%;background:${CREAM};border:3px solid ${INK}"></div>`;
  pop(b, t); return b;
}
function stamp(parent, str, x, y, t, size = 96) {
  const st = text(parent, str, x, y, { fontSize: size + 'px', color: RUST, border: `10px solid ${RUST}`, padding: '0 34px', borderRadius: '18px', background: 'rgba(244,234,213,.94)' });
  TL.fromTo(st, { scale: 3, rotation: -25, autoAlpha: 0 }, { scale: 1, rotation: -7, autoAlpha: 1, duration: 0.32, ease: 'power4.in' }, t);
  return st;
}
function heart(parent, x, y, size, t) { const h = text(parent, '♥', x, y, { fontSize: size + 'px', color: RUST, fontFamily: 'serif' }); pop(h, t); return h; }

function mkGuy(L, sp, p, x, y, s) {
  const g = Guy(L.cam, x, y, s, { head: p.head || 'lead' });
  if (!p.noEnter) TL.fromTo(g.g, { autoAlpha: 0, x: -70 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: 'power3.out', immediateRender: false }, sp.a + 0.15);
  for (const [w, h] of (p.heads || [])) g.headSwap(WT(sp, w), h);
  if (p.talk === true) g.say(sp.a + 0.2, sp.b);
  else if (typeof p.talk === 'string') { const i = I2(sp, p.talk); g.say(TIMING[i].start + LEAD, TIMING[i].end + LEAD); }
  return g;
}
function I2(sp, sub) { for (let i = sp.i0; i <= sp.i1; i++) if (TIMING[i].text.includes(sub)) return i; return sp.i0; }

// shared decorations available to every template
function deco(L, sp, p) {
  const C = L.cam;
  if (p.title) { const [w, s] = p.title; const e = tag(C, s, 960, 110, { fontSize: '46px', background: MUSTARD }); pop(e, WT(sp, w)); }
  if (p.badge) { const e = tag(C, p.badge, 190, 90, { fontSize: '36px', background: RUST, color: CREAM, borderColor: INK }); pop(e, sp.a + 0.3, { rot: -12 }); }
  (p.cast || []).forEach(([n, x, h, w], k) => {
    const e = person(C, n, x, 1010, h, k + 3);
    TL.fromTo(e, { x: x > 960 ? 420 : -420, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.55, ease: 'power3.out', immediateRender: false }, WT(sp, w) + k * 0.12);
    TL.set(e, { autoAlpha: 0 }, 0);
  });
  (p.props || []).forEach(([n, x, y, w, wd, mv], k) => {
    const e = img(C, n, x, y, w); const t = WT(sp, wd); pop(e, t, { rot: k % 2 ? 10 : -10 });
    if (mv) TL.to(e, { x: mv.x || 0, y: mv.y || 0, duration: 0.8, ease: 'power2.inOut' }, WT(sp, mv.at));
    else float(e, t, L.t1, 5, k + 1);
  });
  (p.tags || []).forEach(([w, s, x, y], k) => pop(tag(C, s, x, y, { fontSize: '38px' }), WT(sp, w), { rot: k % 2 ? 7 : -7 }));
  (p.bubbles || []).forEach(([w, s, x, y]) => bubble(C, s, x, y, WT(sp, w)));
  (p.thought || []).forEach(([w, s, x, y]) => thought(C, s, x, y, WT(sp, w)));
  (p.texts || []).forEach(([w, s, x, y, size, color]) => {
    const e = s === '♥' ? text(C, s, x, y, { fontSize: size + 'px', color: color || RUST, fontFamily: 'serif' })
      : s.length < 3 ? text(C, s, x, y, { fontSize: (size || 60) + 'px', color: color || INK })
      : tag(C, s, x, y, { fontSize: Math.min(size || 60, 50) + 'px', color: color || INK, boxShadow: 'none', border: `3px solid ${INK}` });
    pop(e, WT(sp, w), { rot: s.length < 3 ? 18 : 4 });
  });
  (p.checks || []).forEach(([w, x, y]) => check(C, x, y, 1.6, WT(sp, w), SAGED));
  (p.crosses || []).forEach(([w, x, y]) => cross(C, x, y, 1.6, WT(sp, w)));
  if (p.stamp) stamp(C, p.stamp[1], p.stamp[2] || 960, p.stamp[3] || 520, WT(sp, p.stamp[0]), p.stamp[4] || 96);
  if (p.loop) {
    const [w, cx, cy, labels] = p.loop; const t = WT(sp, w), r = 175;
    const ring = el('svg', C, { position: 'absolute', left: (cx - r) + 'px', top: (cy - r) + 'px', width: 2 * r + 'px', height: 2 * r + 'px', overflow: 'visible' }, { viewBox: `0 0 ${2 * r} ${2 * r}` });
    ring.innerHTML = `<circle cx="${r}" cy="${r}" r="${r - 6}" fill="none" stroke="${RUST}" stroke-width="8" stroke-dasharray="40 22"/>`;
    TL.set(ring, { autoAlpha: 0 }, 0); TL.fromTo(ring, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(2)', immediateRender: false }, t);
    HOOKS.push(tt => { if (tt > t - 0.5 && tt < L.t1 + 1) gsap.set(ring, { rotation: (tt - t) * 60 }); });
    labels.forEach((s, k) => { const an = -Math.PI / 2 + k * 2 * Math.PI / labels.length;
      pop(tag(C, s, cx + Math.cos(an) * r, cy + Math.sin(an) * r, { fontSize: '32px' }), t + 0.3 + k * 0.35); });
  }
}
function setTime(L) {}

// ---------------- templates ----------------
const T = {};
T.scene = (L, sp, p) => {
  if (p.guy !== false) mkGuy(L, sp, p, p.gx || 560, p.gy || 1010, p.gs || 1.05);
  deco(L, sp, p);
};
T.icon = (L, sp, p) => {
  if (p.title) { const e = text(L.cam, p.title, 960, 165, { fontSize: '76px' }); rise(e, sp.a + 0.1); }
  if (p.prop) { const e = img(L.cam, p.prop, p.x || 960, p.y || 490, p.w || 340); const t = WT(sp, p.at); pop(e, t); float(e, t, L.t1, 6, 2); }
  if (p.sub) { const e = tag(L.cam, p.sub[1], 960, 790, { fontSize: '48px', background: MUSTARD }); pop(e, WT(sp, p.sub[0])); }
  (p.side || []).forEach(s => (p.props = p.props || []).push(s));
  deco(L, sp, Object.assign({}, p, { title: null }));
};
T.big = (L, sp, p) => {
  if (p.bgc) el('div', L.cam, { position: 'absolute', inset: 0, background: p.bgc });
  const cx = p.prop ? 780 : 960;
  const hs = p.lines.map(l => (l[2] || 80) * 1.3);
  let y = 470 - hs.reduce((a, b) => a + b, 0) / 2;
  p.lines.forEach(([w, s, size, color], k) => {
    const e = text(L.cam, s, cx, y + hs[k] / 2, { fontSize: (size || 80) + 'px', color: color || INK });
    rise(e, WT(sp, w)); y += hs[k];
  });
  const u = inkPath(L.cam, `M${cx - 330} ${y + 20} Q${cx} ${y + 45} ${cx + 330} ${y + 12}`, {}, { color: p.bgc === INK ? MUSTARD : RUST, width: 10 });
  draw(u, WT(sp, p.lines[p.lines.length - 1][0]) + 0.3, 0.6);
  if (p.prop) { const [n, x, yy, w, wd] = p.prop; const e = img(L.cam, n, x, yy, w); pop(e, WT(sp, wd)); float(e, sp.a, L.t1, 7, 4); }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
T.list = (L, sp, p) => {
  el('div', L.cam, { position: 'absolute', inset: 0, background: p.bgc || INK });
  const tt = text(L.cam, p.title, 960, 120, { fontSize: '62px', color: MUSTARD }); rise(tt, sp.a + 0.1);
  const n = p.items.length, cw = Math.min(470, (1760 - (n - 1) * 40) / n), x0 = 960 - ((n - 1) * (cw + 40)) / 2;
  const cards = [];
  p.items.forEach(([w, label, im], k) => {
    const x = x0 + k * (cw + 40), t = k === 0 ? Math.min(WT(sp, w), sp.a + 0.5) : WT(sp, w);
    const card = box(L.cam, x, 520, { width: cw + 'px', height: '540px', background: CREAM, borderRadius: '24px', border: `6px solid ${MUSTARD}`,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '24px' });
    const pic = el('img', card, { maxWidth: (cw * 0.62) + 'px', maxHeight: '290px' }, { src: A(im) });
    el('div', card, { fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: (n > 3 ? 34 : 40) + 'px', color: INK, textAlign: 'center', padding: '0 14px', lineHeight: 1.15 }).textContent = label;
    const num = text(card, String(k + 1), 40, 40, { fontSize: '40px', color: CREAM, background: RUST, borderRadius: '50%', width: '64px', height: '64px', lineHeight: '70px', fontFamily: "'Rozha One'", fontWeight: 400 });
    TL.set(card, { autoAlpha: 0 }, 0);
    TL.fromTo(card, { rotationY: 90, autoAlpha: 0 }, { rotationY: 0, autoAlpha: 1, duration: 0.5, ease: 'back.out(1.4)', immediateRender: false }, t);
    float(pic, t, L.t1, 5, k);
    cards.forEach(c => TL.to(c, { scale: 0.93, opacity: 0.55, duration: 0.3 }, t));
    TL.fromTo(card, { scale: 1 }, { scale: 1.05, duration: 0.3, immediateRender: false }, t + 0.5);
    if (cards.length) TL.to(cards[cards.length - 1], { scale: 0.93, duration: 0.3 }, t);
    cards.push(card);
  });
  if (p.end) {
    const t = WT(sp, p.end[0]);
    TL.to(cards, { scale: 0.85, opacity: 1, y: -40, duration: 0.4 }, t);
    const e = tag(L.cam, p.end[1], 960, 880, { fontSize: '40px', background: MUSTARD }); pop(e, t + 0.2);
  }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
T.compare = (L, sp, p) => {
  const C = L.cam;
  el('div', C, { position: 'absolute', inset: 0, background: MUSTARD });
  const R = el('div', C, { position: 'absolute', left: '960px', top: 0, width: '960px', height: '1080px', background: SAGED, overflow: 'hidden' });
  const ty = p.head ? 200 : 140;
  if (p.head) { const e = tag(C, p.head[1], 960, 70, { fontSize: '42px', zIndex: 5 }); pop(e, WT(sp, p.head[0])); }
  [[p.left, 480, MUSTARD, INK, C], [p.right, 1440, SAGED, CREAM, C]].forEach(([side, x, bgc, fg, par], k) => {
    const t = k === 0 ? WT(sp, side.at !== undefined ? side.at : 0) : WT(sp, side.at !== undefined ? side.at : 0.4);
    const grp = el('div', par, { position: 'absolute', inset: 0 });
    if (k === 1) reveal(R, t - 0.2, 'inset(0 0 100% 0)', 'inset(0 0 0% 0)');
    TL.set(grp, { autoAlpha: 0 }, 0); TL.set(grp, { autoAlpha: 1 }, t);
    const ti = text(grp, side.title, x, ty, { fontSize: '58px', color: fg }); rise(ti, t);
    if (side.prop) { const e = img(grp, side.prop, x, 540, side.w || 300); pop(e, t + 0.15); float(e, t, L.t1, 6, k); }
    if (side.person) { const e = person(grp, side.person, x, 980, side.h || 560, k); rise(e, t + 0.1); }
    if (side.guy) { const g = Guy(grp, x, 1060, 0.86, { head: side.guy.head || 'lead' }); TL.fromTo(g.g, { y: 80, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out', immediateRender: false }, t + 0.1); }
    if (side.bubble) bubble(grp, side.bubble, x, ty + 110, t + 0.5, { fontSize: '32px' });
    const mt = WT(sp, side.markAt !== undefined ? side.markAt : (side.at !== undefined ? side.at : 0)) + 0.6;
    if (side.mark === 'check') check(grp, x + 300, ty + 230, 1.7, mt, k ? WOOD : SAGED);
    if (side.mark === 'cross') cross(grp, x + 300, ty + 230, 1.7, mt, k ? '#f3a64e' : RUST);
    if (side.note) { const e = tag(grp, side.note, x, 870, { fontSize: '40px', background: k ? MUSTARD : CREAM }); pop(e, mt + 0.2); }
  });
  if (p.footer) { const e = tag(C, p.footer[1], 960, 880, { fontSize: '44px', background: RUST, color: CREAM, zIndex: 5 }); pop(e, WT(sp, p.footer[0])); }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
T.step = (L, sp, p) => {
  if (p.guy !== false) mkGuy(L, sp, p, p.gx || 1480, 1010, p.gs || 1.0);
  deco(L, sp, Object.assign({}, p));
  const pan = el('div', L.cam, { position: 'absolute', left: 0, top: 0, width: '700px', height: '1080px', background: 'rgba(29,76,107,.95)', zIndex: 50 });
  TL.fromTo(pan, { x: -720 }, { x: 0, duration: 0.5, ease: 'power3.out', immediateRender: false }, sp.a + 0.1); TL.set(pan, { x: -720 }, 0);
  const ring = box(pan, 350, 360, { width: '300px', height: '300px', borderRadius: '50%', border: `10px solid ${MUSTARD}` });
  const n = text(pan, p.n, 350, 380, { fontSize: '230px', color: MUSTARD, fontFamily: "'Rozha One'", fontWeight: 400 });
  pop(ring, sp.a + 0.3); pop(n, sp.a + 0.45, { rot: -20 });
  const lb = text(pan, p.label, 350, 680, { fontSize: '58px', color: CREAM, whiteSpace: 'normal', width: '580px' }); rise(lb, sp.a + 0.6);
};
T.balance = (L, sp, p) => {
  const C = L.cam;
  if (p.title) { const e = text(C, p.title, 960, 130, { fontSize: '64px' }); rise(e, sp.a + 0.1); }
  el('div', C, { position: 'absolute', left: '948px', top: '360px', width: '24px', height: '480px', background: INK, borderRadius: '10px' });
  el('div', C, { position: 'absolute', left: '800px', top: '820px', width: '320px', height: '40px', background: INK, borderRadius: '20px 20px 6px 6px' });
  const beam = el('div', C, { position: 'absolute', left: '460px', top: '350px', width: '1000px', height: '22px', background: INK, borderRadius: '11px', transformOrigin: '50% 50%' });
  const pans = [[p.left, 0], [p.right, 1000]].map(([lab, x]) => {
    const pn = el('div', beam, { position: 'absolute', left: (x - 170) + 'px', top: '11px', width: '340px', height: '330px', transformOrigin: '50% 0%' });
    pn.innerHTML = `<svg width="340" height="200" viewBox="0 0 340 200"><path d="M170 0 L40 170 M170 0 L300 170" stroke="${INK}" stroke-width="5"/>
      <path d="M20 170 Q170 240 320 170 Z" fill="${MUSTARD}" stroke="${INK}" stroke-width="7"/></svg>`;
    const tg = tag(pn, lab, 170, 270, { fontSize: '34px', whiteSpace: 'normal', width: '330px' });
    return pn;
  });
  pop(beam, sp.a + 0.2);
  const ang = p.tiltDir === 'right' ? 10 : -10;
  if (p.tiltAt) { const t = WT(sp, p.tiltAt); TL.to(beam, { rotation: ang, duration: 0.9, ease: 'elastic.out(1,0.5)' }, t); TL.to(pans, { rotation: -ang, duration: 0.9, ease: 'elastic.out(1,0.5)' }, t); }
  if (p.balanceAt) { const t = WT(sp, p.balanceAt); TL.to(beam, { rotation: 0, duration: 0.9, ease: 'elastic.out(1,0.5)' }, t); TL.to(pans, { rotation: 0, duration: 0.9, ease: 'elastic.out(1,0.5)' }, t);
    check(C, 960, 280, 1.4, t + 0.5, SAGED); }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
T.chapter = null;

