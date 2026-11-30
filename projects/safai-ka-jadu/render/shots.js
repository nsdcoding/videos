// Safai ka Jadu — new templates + shot list. Templates in base.js come from the Nice Guy project.
const PAPERBG = 'radial-gradient(ellipse at 50% 45%, #f7f8fa 0%, #eceef2 70%, #e2e5ea 100%)';
const SHADES = [GREY, SAGE, OAT, '#c9c4cf', '#d9cdb8', SAGE, CORAL, GREY, OAT, '#c3cdb8'];

function chapterCard(i, num, trans = 'wipe') {
  const s = S(i);
  const L = layer(s.a - 0.3, s.next, trans);
  el('div', L.cam, { position: 'absolute', inset: 0, background: INK });
  const stripe = el('div', L.cam, { position: 'absolute', inset: 0, background: WOOD, clipPath: 'polygon(0 0, 44% 0, 32% 100%, 0 100%)' });
  TL.fromTo(stripe, { x: -900 }, { x: 0, duration: 0.6, ease: 'power3.out' }, s.a - 0.3);
  const n = text(L.cam, num, 300, 380, { fontSize: '280px', color: INK, fontFamily: "'Rozha One'", fontWeight: 400 });
  pop(n, s.a - 0.1, { rot: -12 });
  const sh = img(L.cam, 'shirt_coral', 300, 690, 150); pop(sh, s.a + 0.2, { rot: 14 }); float(sh, s.a, s.next, 6, +num);
  const hd = text(L.cam, s.text, 1290, 540, { fontSize: s.text.length > 30 ? '70px' : '84px', color: PAPER, whiteSpace: 'normal', width: '980px' });
  rise(hd, s.a);
  const u = inkPath(L.cam, 'M880 720 Q1290 742 1700 710', {}, { color: CORAL, width: 9 });
  draw(u, s.a + 0.3, 0.7);
  const lab = text(L.cam, 'अध्याय ' + num, 1290, 340, { fontSize: '34px', color: WOOD, fontFamily: "'Mukta'", fontWeight: 700 });
  rise(lab, s.a + 0.15, { from: 20 });
  camMove(L, { scale: 1.0 }, { scale: 1.06 });
  return L;
}

// ---------- new templates ----------
function card(parent, x, y, w, h, css = {}) {
  return box(parent, x, y, Object.assign({ width: w + 'px', height: h + 'px', background: '#f7f8fa', borderRadius: '18px',
    border: `3px solid ${INK}`, boxShadow: '10px 12px 0 rgba(63,65,70,.13)' }, css));
}
function bookCover(parent, x, y, sc = 1) {
  const c = box(parent, x, y, { width: '420px', height: '620px', background: '#f3f4f6', borderRadius: '6px', overflow: 'hidden',
    boxShadow: '16px 20px 0 rgba(63,65,70,.14), 0 0 0 2px rgba(63,65,70,.15)' });
  gsap.set(c, { scale: sc });
  el('img', c, { position: 'absolute', left: '95px', top: '-40px', width: '380px' }, { src: A('drawer_neat') });
  const sh = el('img', c, { position: 'absolute', left: '250px', top: '330px', width: '70px', transform: 'rotate(-25deg)' }, { src: A('shirt_coral') });
  const t = el('div', c, { position: 'absolute', left: '34px', top: '400px', width: '360px', fontFamily: "'Mukta'", fontWeight: 600, fontSize: '40px', lineHeight: 1.08, color: INK });
  t.innerHTML = 'सफ़ाई का जीवन<br>बदलने वाला जादू';
  const a = el('div', c, { position: 'absolute', left: '34px', top: '512px', fontFamily: "'Mukta'", fontWeight: 600, fontSize: '22px', color: CORAL });
  a.textContent = 'मारी कोंडो';
  const h = el('div', c, { position: 'absolute', right: '26px', bottom: '22px', fontFamily: "'Mukta'", fontSize: '16px', color: GREY });
  h.textContent = 'हिंदी सारांश';
  return c;
}
T.book = (L, sp, p) => {
  const c = bookCover(L.cam, p.x || 700, 520, p.sc || 1); pop(c, sp.a + 0.2, { rot: -10 }); float(c, sp.a, L.t1, 5, 3);
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// shelf slots; items scatter at p.mess then snap back at p.back
T.snap = (L, sp, p) => {
  const C = L.cam;
  if (p.title) { const e = text(C, p.title[1], 960, 140, { fontSize: '62px' }); rise(e, WT(sp, p.title[0])); }
  el('div', C, { position: 'absolute', left: '360px', top: '700px', width: '1200px', height: '26px', background: WOOD, borderRadius: '6px', border: `3px solid ${INK}` });
  const items = p.items.map((n, k) => {
    const x = 500 + k * 307, e = img(C, n, x, 590, 210);
    const sl = box(C, x, 590, { width: '230px', height: '210px', border: `3px dashed ${GREY}`, borderRadius: '16px' });
    TL.set(sl, { autoAlpha: 0 }, 0); TL.to(sl, { autoAlpha: 1, duration: 0.3 }, WT(sp, p.mess) + 0.3);
    pop(e, sp.a + 0.2 + k * 0.12); return e;
  });
  const tm = WT(sp, p.mess), tb = WT(sp, p.back);
  items.forEach((e, k) => {
    TL.to(e, { x: (rnd(k + 3) - 0.5) * 700, y: 180 + rnd(k + 9) * 120, rotation: (rnd(k) - 0.5) * 120, duration: 0.7, ease: 'power2.out' }, tm + k * 0.08);
    TL.to(e, { x: 0, y: 0, rotation: 0, duration: 0.7, ease: 'back.out(1.6)' }, tb + k * 0.12);
  });
  check(C, 1640, 560, 1.4, tb + 0.8, SAGED);
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// tidiness over the week: up at the weekend, then the rebound
T.rebound = (L, sp, p) => {
  const C = L.cam;
  const ttl = text(C, p.title || 'घर कितना साफ़?', 960, 120, { fontSize: '56px' }); rise(ttl, sp.a + 0.1);
  const ax = inkPath(C, 'M300 220 L300 820 L1640 820', {}, { width: 6 }); draw(ax, sp.a + 0.2, 0.6);
  const days = ['शनि', 'रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र'];
  days.forEach((d, k) => { const e = text(C, d, 420 + k * 190, 870, { fontSize: '34px', fontFamily: "'Mukta'", fontWeight: 600, color: SAGED }); rise(e, sp.a + 0.3 + k * 0.05, { from: 20 }); });
  const pts = [[330, 760], [420, 640], [610, 330], [800, 300], [990, 450], [1180, 580], [1370, 700], [1560, 760]];
  const d = 'M' + pts.map(q => q.join(' ')).join(' L');
  const ln = inkPath(C, d, {}, { color: CORAL, width: 10 });
  const tUp = WT(sp, p.up), tDown = WT(sp, p.down);
  TL.to(ln, { strokeDashoffset: 0.62, duration: 1.2, ease: 'power2.out' }, tUp);
  TL.to(ln, { strokeDashoffset: 0, duration: 2.2, ease: 'power1.inOut' }, tDown);
  const pk = tag(C, 'सोमवार: शानदार!', 800, 230, { fontSize: '34px', background: SAGE }); pop(pk, tUp + 1.0);
  if (p.label) { const e = stamp(C, 'रिबाउंड प्रभाव', 1250, 330, WT(sp, p.label), 70); }
  if (p.diet) { const t = WT(sp, p.diet); const e = img(C, 'scale', 1600, 520, 220); pop(e, t);
    const tg = tag(C, 'डाइट के बाद वज़न', 1600, 680, { fontSize: '30px' }); pop(tg, t + 0.2); }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// before/after: the layer bg, then a second bg wipes in at p.at
T.flip = (L, sp, p) => {
  const C = L.cam;
  const b2 = el('img', C, { position: 'absolute', left: '-4%', top: '-4%', width: '108%', height: '108%', objectFit: 'cover' }, { src: A(p.bg2) });
  const t = WT(sp, p.at);
  reveal(b2, t, 'circle(0% at 50% 55%)', 'circle(85% at 50% 55%)', 1.0);
  if (p.before) { const e = tag(C, p.before, 300, 110, { fontSize: '36px', background: GREY }); pop(e, sp.a + 0.3); TL.to(e, { autoAlpha: 0, duration: 0.2 }, t); }
  if (p.after) { const e = tag(C, p.after, 300, 110, { fontSize: '36px', background: SAGE }); pop(e, t + 0.6); }
  if (p.guy !== false && p.gx) mkGuy(L, sp, p, p.gx, 1010, p.gs || 1.05);
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// horizontal meter: fills from p.from to p.to (0..1) at p.at
T.meter = (L, sp, p) => {
  const C = L.cam;
  const ttl = text(C, p.title, 960, 300, { fontSize: '66px' }); rise(ttl, sp.a + 0.1);
  const fr = box(C, 960, 520, { width: '1000px', height: '110px', borderRadius: '55px', border: `5px solid ${INK}`, background: '#f7f8fa', overflow: 'hidden' });
  const fill = el('div', fr, { position: 'absolute', left: 0, top: 0, bottom: 0, width: (p.from * 100) + '%', background: p.to < p.from ? CORAL : SAGE });
  pop(fr, sp.a + 0.2);
  TL.to(fill, { width: (p.to * 100) + '%', duration: p.dur || 1.6, ease: 'power2.inOut' }, WT(sp, p.at));
  if (p.icon) { const e = img(C, p.icon, 300, 520, 200); pop(e, sp.a + 0.3); float(e, sp.a, L.t1, 5, 2); }
  if (p.sub) { const e = tag(C, p.sub[1], 960, 720, { fontSize: '42px', background: p.to < p.from ? WOOD : SAGE }); pop(e, WT(sp, p.sub[0])); }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// things fly in from every side into one central pile that grows
T.gather = (L, sp, p) => {
  const C = L.cam;
  const pile = img(C, p.pile || 'clothes_pile', 960, 700, 520, { transformOrigin: '50% 90%' });
  TL.fromTo(pile, { scale: 0.25, autoAlpha: 0 }, { scale: 0.45, autoAlpha: 1, duration: 0.4, ease: 'back.out(2)', immediateRender: false }, sp.a + 0.2); TL.set(pile, { autoAlpha: 0 }, 0);
  const from = [[-200, 200], [2120, 300], [300, -200], [1700, -200], [-200, 800], [2120, 900], [960, -250], [600, 1300]];
  const items = p.items || ['shirt_coral', 'shirt_gift', 'chair_clothes', 'shirt_stack', 'shirt_coral', 'shirt_gift'];
  const t0 = WT(sp, p.at);
  items.forEach((n, k) => {
    const [fx, fy] = from[k % from.length]; const e = img(C, n, fx, fy, 200);
    const tt = t0 + k * 0.35;
    TL.set(e, { autoAlpha: 0 }, 0); TL.set(e, { autoAlpha: 1 }, tt);
    TL.to(e, { x: 960 - fx, y: 640 - fy, rotation: 200, scale: 0.4, duration: 0.7, ease: 'power2.in' }, tt);
    TL.set(e, { autoAlpha: 0 }, tt + 0.7);
    TL.to(pile, { scale: 0.45 + (k + 1) * 0.55 / items.length, duration: 0.25, ease: 'back.out(3)' }, tt + 0.68);
  });
  if (p.guy !== false && p.gx) mkGuy(L, sp, p, p.gx, 1010, p.gs || 1.0);
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// the five-category order as cards with arrows; p.at = words per card, p.cur = highlighted index
const ORDER = [['कपड़े', 'clothes_pile'], ['किताबें', 'books_stack'], ['कागज़ात', 'papers_pile'], ['विविध वस्तुएं', 'cables'], ['यादें', 'photo_album']];
T.order = (L, sp, p) => {
  const C = L.cam;
  const ttl = text(C, p.title || 'छांटने का क्रम', 960, 150, { fontSize: '60px' }); rise(ttl, sp.a + 0.1);
  ORDER.forEach(([lab, im], k) => {
    const x = 250 + k * 355, t = p.at ? WT(sp, p.at[k]) : sp.a + 0.3 + k * 0.18;
    const on = p.cur === undefined || p.cur === k;
    const c = card(C, x, 540, 290, 360, { background: on ? '#f7f8fa' : '#e4e6ea', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '18px' });
    el('img', c, { maxWidth: '200px', maxHeight: '190px', opacity: on ? 1 : 0.45 }, { src: A(im) });
    el('div', c, { fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: '38px', color: on ? INK : GREY }).textContent = lab;
    const nb = text(c, String(k + 1), 28, 28, { fontSize: '34px', color: PAPER, background: on ? CORAL : GREY, borderRadius: '50%', width: '58px', height: '58px', lineHeight: '64px', fontFamily: "'Rozha One'", fontWeight: 400 });
    TL.set(c, { autoAlpha: 0 }, 0);
    TL.fromTo(c, { y: 80, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: 'back.out(1.6)', immediateRender: false }, t);
    if (k < 4) arrow(C, x + 150, 760, x + 205, 760, t + 0.2, { width: 6, dur: 0.25, color: GREY });
    if (p.cur === k) { TL.to(c, { scale: 1.12, y: -20, duration: 0.4, ease: 'back.out(3)' }, sp.a + 1.2); float(c, sp.a + 1.6, L.t1, 4, k); }
  });
  if (p.sub) { const e = tag(C, p.sub[1], 960, 870, { fontSize: '42px', background: WOOD }); pop(e, WT(sp, p.sub[0])); }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// keep vs thank-and-let-go bins
T.sort = (L, sp, p) => {
  const C = L.cam;
  const kb = img(C, 'drawer_neat', 470, 700, 420), db = img(C, 'donate_box', 1450, 700, 360);
  pop(kb, sp.a + 0.2); pop(db, sp.a + 0.35);
  const kt = tag(C, p.keepLabel || 'रखें', 470, 430, { fontSize: '44px', background: SAGE }); pop(kt, sp.a + 0.4);
  const dt = tag(C, p.goLabel || 'धन्यवाद, विदा', 1450, 430, { fontSize: '44px', background: WOOD }); pop(dt, sp.a + 0.5);
  (p.items || []).forEach(([n, w, side], k) => {
    const t = WT(sp, w); const e = img(C, n, 960, 300, 180);
    pop(e, t - 0.1);
    const tx = side === 'keep' ? 470 : 1450;
    TL.to(e, { x: tx - 960, y: 360, scale: 0.6, rotation: side === 'keep' ? -20 : 20, duration: 0.8, ease: 'power2.in' }, t + 0.7);
    TL.to(e, { autoAlpha: 0, duration: 0.15 }, t + 1.5);
    if (side === 'keep') { const h = text(C, '♥', 470, 330, { fontSize: '90px', color: CORAL, fontFamily: 'serif' }); pop(h, t + 1.5); }
    else check(C, 1450, 330, 1.2, t + 1.5, SAGED);
  });
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// folded shirts piled flat: build, press, topple, hidden
T.stack = (L, sp, p) => {
  const C = L.cam;
  const n = 8, base = 900, hh = 52, x = 760;
  const sh = [];
  for (let k = 0; k < n; k++) {
    const e = box(C, x, base - hh / 2 - k * hh, { width: '400px', height: (hh - 4) + 'px', borderRadius: '14px', background: SHADES[k], border: `3px solid ${INK}`, transformOrigin: '50% 100%' });
    el('div', e, { position: 'absolute', left: '150px', top: '6px', width: '100px', height: '14px', borderRadius: '0 0 50px 50px', borderBottom: `3px solid ${INK}` });
    TL.set(e, { autoAlpha: 0 }, 0);
    TL.fromTo(e, { y: -400, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, ease: 'bounce.out', immediateRender: false }, sp.a + 0.2 + k * 0.18);
    sh.push(e);
  }
  const ttl = tag(C, 'एक के ऊपर एक', 1420, 250, { fontSize: '42px' }); pop(ttl, sp.a + 0.6);
  const tp = WT(sp, p.press);
  TL.to(sh[0], { scaleY: 0.45, duration: 0.6, ease: 'power2.in' }, tp);
  sh.slice(1).forEach((e, k) => TL.to(e, { y: hh * 0.55, duration: 0.6, ease: 'power2.in' }, tp));
  [-130, 0, 130].forEach((dx, k) => arrow(C, x + dx, 380 - k * 0, x + dx, 470, tp + k * 0.1, { color: CORAL, width: 8, dur: 0.3 }));
  const pt = tag(C, 'दबाव', 1420, 420, { fontSize: '44px', background: CORAL, color: PAPER }); pop(pt, tp + 0.4);
  if (p.dull) { const e = tag(C, 'चमक ख़राब', 1420, 560, { fontSize: '38px', background: GREY }); pop(e, WT(sp, p.dull)); }
  const tf = WT(sp, p.fall);
  TL.to(sh[0], { x: 520, duration: 0.45, ease: 'power3.in' }, tf);
  sh.slice(1).forEach((e, k) => TL.to(e, { x: (k % 2 ? 1 : -1) * (60 + k * 40), y: 140 + k * 10, rotation: (k % 2 ? 1 : -1) * (25 + k * 9), duration: 0.7, ease: 'power2.in' }, tf + 0.2 + k * 0.04));
  const ft = stamp(C, 'धड़ाम!', 1420, 640, tf + 0.5, 70);
  if (p.hide) {
    const th = WT(sp, p.hide);
    const q = text(C, '?', 760, 640, { fontSize: '260px', color: CORAL }); pop(q, th);
  }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// drawer seen from above, folded clothes standing in rows
T.drawer = (L, sp, p) => {
  const C = L.cam;
  const dw = box(C, 960, 560, { width: '1180px', height: '560px', background: '#f1e2c8', border: `14px solid ${WOOD}`, outline: `3px solid ${INK}`, borderRadius: '10px', boxShadow: 'inset 0 10px 30px rgba(0,0,0,.12)' });
  pop(dw, sp.a + 0.1, { rot: 0 });
  const t0 = WT(sp, p.at);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 11; k++) {
    const i = r * 11 + k;
    const e = el('div', dw, { position: 'absolute', left: (24 + k * 102) + 'px', top: (24 + r * 262) + 'px', width: '88px', height: '238px', borderRadius: '16px',
      background: i === 15 ? CORAL : SHADES[(i * 3) % 6], border: `3px solid ${INK}`, transformOrigin: '50% 100%' });
    el('div', e, { position: 'absolute', left: '10px', right: '10px', top: '14px', height: '2px', background: 'rgba(63,65,70,.35)' });
    TL.set(e, { autoAlpha: 0 }, 0);
    TL.fromTo(e, { y: -60, scaleY: 0.3, autoAlpha: 0 }, { y: 0, scaleY: 1, autoAlpha: 1, duration: 0.3, ease: 'back.out(2)', immediateRender: false }, t0 + i * 0.09);
  }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// the KonMari fold: sides to centre, then halves/thirds, then it stands
T.fold = (L, sp, p) => {
  const C = L.cam;
  const cx = 960, cy = 560, W3 = 130, H = 440;
  const g = el('div', C, { position: 'absolute', left: (cx - 1.5 * W3) + 'px', top: (cy - H / 2) + 'px', width: 3 * W3 + 'px', height: H + 'px' });
  const part = (x, css) => el('div', g, Object.assign({ position: 'absolute', left: x + 'px', top: 0, width: W3 + 'px', height: H + 'px', background: CORAL, border: `3px solid ${INK}` }, css));
  const Lp = part(0, { borderRadius: '10px 0 0 10px', transformOrigin: '100% 50%' });
  const M = part(W3, { zIndex: 1, borderLeft: 'none', borderRight: 'none' });
  const Rp = part(2 * W3, { borderRadius: '0 10px 10px 0', transformOrigin: '0% 50%' });
  const sleeve = (par, left, rot) => el('div', par, { position: 'absolute', left: left + 'px', top: '-6px', width: '120px', height: '90px', background: CORAL, border: `3px solid ${INK}`, borderRadius: '12px', transform: `rotate(${rot}deg)`, transformOrigin: left < 0 ? '100% 0' : '0 0' });
  sleeve(Lp, -110, -28); sleeve(Rp, 120, 28);
  el('div', M, { position: 'absolute', left: '20px', top: '-3px', width: '90px', height: '34px', borderRadius: '0 0 50px 50px', border: `3px solid ${INK}`, borderTop: 'none', background: '#d9654d' });
  pop(g, sp.a + 0.2, { rot: 0 });
  const t1 = WT(sp, p.sides), t2 = WT(sp, p.halves);
  TL.to(Lp, { scaleX: -1, duration: 0.7, ease: 'power2.inOut' }, t1);
  TL.to(Rp, { scaleX: -1, duration: 0.7, ease: 'power2.inOut' }, t1 + 0.5);
  TL.to(Lp, { filter: 'brightness(0.86)', duration: 0.2 }, t1 + 0.35); TL.to(Rp, { filter: 'brightness(0.86)', duration: 0.2 }, t1 + 0.85);
  const s1 = tag(C, 'किनारे बीच में', 1500, 300, { fontSize: '40px' }); pop(s1, t1 + 0.4);
  // packet that replaces the strip and folds itself into thirds
  const pk = el('div', C, { position: 'absolute', left: (cx - W3 / 2) + 'px', top: (cy - H / 2) + 'px', width: W3 + 'px', height: H + 'px', visibility: 'hidden' });
  const third = (k, css) => el('div', pk, Object.assign({ position: 'absolute', left: 0, top: (k * H / 3) + 'px', width: W3 + 'px', height: (H / 3) + 'px', background: '#d9654d', border: `3px solid ${INK}` }, css));
  const a = third(0, { transformOrigin: '50% 100%', zIndex: 2, borderRadius: '10px 10px 0 0' }), b = third(1, {}), c = third(2, { transformOrigin: '50% 0%', zIndex: 2, borderRadius: '0 0 10px 10px' });
  TL.set(pk, { visibility: 'visible' }, t2 - 0.05); TL.set(g, { visibility: 'hidden' }, t2);
  TL.to(a, { scaleY: -1, duration: 0.6, ease: 'power2.inOut' }, t2 + 0.1);
  TL.to(c, { scaleY: -1, duration: 0.6, ease: 'power2.inOut' }, t2 + 0.8);
  TL.to(pk, { y: 40, duration: 0.6 }, t2 + 0.2);
  const s2 = tag(C, 'आधा या तिहाई', 1500, 420, { fontSize: '40px' }); pop(s2, t2 + 0.3);
  const ts = t2 + 1.8;
  TL.to(pk, { rotation: -90, scale: 1.25, duration: 0.6, ease: 'back.out(2)' }, ts);
  const s3 = tag(C, 'अपने आप खड़ा!', 1500, 540, { fontSize: '44px', background: SAGE }); pop(s3, ts + 0.5);
  check(C, 1250, 520, 1.3, ts + 0.7, SAGED);
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// big number that counts up
T.counter = (L, sp, p) => {
  const C = L.cam;
  const n = text(C, '0', 960, 470, { fontSize: '260px', color: CORAL, fontFamily: "'Rozha One'", fontWeight: 400 });
  pop(n, sp.a + 0.2);
  const t0 = sp.a + 0.3, t1 = t0 + (p.dur || 2.6);
  HOOKS.push(t => { if (t < t0 - 0.5 || t > L.t1 + 1) return; const k = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
    n.textContent = Math.round(p.to * (1 - Math.pow(1 - k, 3))).toLocaleString('en-IN') + (k >= 1 ? '+' : ''); });
  const lb = text(C, p.label, 960, 700, { fontSize: '56px' }); rise(lb, sp.a + 0.6);
  (p.icons || []).forEach((im, k) => { const e = img(C, im, 300 + k * 1320, 520, 200); pop(e, sp.a + 0.5 + k * 0.2); float(e, sp.a, L.t1, 6, k); });
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// keys hop from place to place
T.keys = (L, sp, p) => {
  const C = L.cam;
  const k = img(C, 'keys', 800, 560, 110); pop(k, sp.a + 0.3);
  const spots = p.spots || [];
  spots.forEach(([w, x, y, label]) => {
    const t = WT(sp, w);
    TL.to(k, { x: x - 800, y: y - 560, duration: 0.6, ease: 'power2.inOut' }, t);
    TL.to(k, { rotation: '+=360', duration: 0.6 }, t);
    const tg = tag(C, label, x, y - 110, { fontSize: '34px' }); pop(tg, t + 0.5); TL.to(tg, { autoAlpha: 0, duration: 0.2 }, t + 2.2);
  });
  if (p.gx) mkGuy(L, sp, p, p.gx, 1010, p.gs || 1.0);
  deco(L, sp, Object.assign({}, p, { title: null }));
};

// ---------- shot list ----------
// k: substring of the sentence the shot starts on. Words (w) are spoken cues inside the shot's span.
const SHOTS = [
  // 1 — before we begin
  { k: 'शुरू करने से पहले', ch: '01' },
  { k: 'कोनमरी तरीक़ा', t: 'scene', bg: 'bg_floor', p: { gx: 520, heads: [['ख़ुशी', 'lead_joy']], props: [['clothes_pile', 1180, 800, 420, 0.4]], tags: [['प्रकार', 'चीज़ें: प्रकार के हिसाब से', 1300, 260]], texts: [['ख़ुशी', 'रखें सिर्फ़ वही, जो ख़ुशी दे', 1300, 400, 46, CORAL]] } },
  { k: 'की किताब "सफ़ाई', t: 'book', p: { x: 640, tags: [['हिंदी', 'हिंदी सारांश', 1350, 520]], texts: [[0.4, 'मारी कोंडो', 1350, 380, 64, CORAL]] } },
  { k: 'टोक्यो से हैं', t: 'scene', bg: 'bg_tokyo', p: { guy: false, tags: [[0.3, 'टोक्यो, जापान', 420, 160]], props: [['sakura', 1600, 300, 240, 0.5], ['house', 960, 640, 260, 'बचपन']], texts: [['शौक़', 'बचपन से सफ़ाई का शौक़', 960, 860, 46]] } },
  { k: 'उन्नीस साल', t: 'scene', bg: 'bg_univ', p: { guy: false, cast: [['consultant', 1360, 700, 0.3]], texts: [[0.2, '19', 520, 360, 200, CORAL]], tags: [['उम्र', 'साल की उम्र', 520, 520], ['समाजशास्त्र', 'समाजशास्त्र की पढ़ाई', 520, 640]], props: [['house', 900, 760, 200, 'संवारने']] } },
  { k: 'इन्हीं ग्राहकों', t: 'scene', bg: 'bg_tidy', p: { gx: 620, heads: [['अनुभव', 'lead_happy']], cast: [['consultant', 1320, 700, 0.2]], tags: [['ग्राहकों', 'ग्राहकों के साथ लंबा अनुभव', 960, 180]], checks: [['आधार', 1600, 330]] } },
  { k: 'इस सारांश में', t: 'big', p: { lines: [[0, 'सफ़ाई = सिर्फ़ एक काम?', 84, GREY], ['मनोवैज्ञानिक', 'एक गहरा मनोवैज्ञानिक अनुभव', 84, CORAL]], prop: ['brain', 1560, 520, 280, 'मनोवैज्ञानिक'] } },
  { k: 'ठोस तरीक़ों', t: 'list', p: { title: 'हम इन पर बात करेंगे', items: [['कपड़ों', 'कपड़े', 'clothes_pile'], ['किताबों', 'किताबें', 'books_stack'], ['कागज़ों', 'पुराने कागज़', 'papers_pile']] } },
  { k: 'सोचने का नज़रिया', t: 'scene', bg: 'bg_sunrise', p: { gx: 700, head: 'lead_happy', props: [['lightbulb', 1300, 380, 220, 0.3]], tags: [['नज़रिया', 'सोचने का नज़रिया बदलेगा', 1300, 640]] } },

  // 2 — the question the book starts with
  { k: 'वह सवाल जिससे', ch: '02' },
  { k: 'ज़रा एक ऐसे घर', t: 'scene', bg: 'bg_tidy', p: { gx: 520, head: 'lead_think', thought: [[0.4, 'हर चीज़ अपनी सही जगह पर…', 1200, 280]] } },
  { k: 'एक बार सही तरीक़े', t: 'icon', p: { prop: 'house', title: 'बस एक बार, सही तरीक़े से', sub: ['दोबारा', 'फिर कभी बड़ा अभियान नहीं'], checks: [['अभियान', 1230, 430]] } },
  { k: 'ख़ासकर बच्चों', t: 'scene', bg: 'bg_messy', p: { gx: 560, cast: [['kid', 1250, 440, 'बच्चों']], props: [['teddy', 1500, 880, 150, 'अव्यवस्था']], tags: [['थोड़ी', 'थोड़ी अव्यवस्था स्वाभाविक है', 1150, 200]] } },
  { k: 'ख़ुद लेखिका भी', t: 'icon', p: { prop: 'house', title: 'लेखिका का घर भी…', texts: [['परफेक्ट', 'हमेशा परफेक्ट नहीं', 960, 800, 50, CORAL]] } },
  { k: 'आदर्श सिस्टम', t: 'snap', p: { title: [0, 'बिखरें… और तुरंत वापस'], items: ['books_stack', 'keys', 'shirt_coral', 'pens'], mess: 'बिखरने', back: 'वापस' } },
  { k: 'असंभव सपने', t: 'scene', bg: 'bg_night', p: { gx: 1300, head: 'lead_think', thought: [[0.2, 'काश…', 800, 300]], stamp: ['असंभव', 'असंभव सपना?', 760, 560, 72] } },
  { k: 'पूरे सप्ताहांत', t: 'scene', bg: 'bg_tidy', p: { gx: 560, head: 'lead_box', props: [['calendar', 1350, 400, 220, 0.3]], tags: [['सप्ताहांत', 'पूरा सप्ताहांत: सफ़ाई', 1350, 620], ['सोमवार', 'सोमवार: सब बढ़िया!', 1350, 740]], checks: [['अच्छा', 1640, 740]] } },
  { k: 'हफ़्ता आगे बढ़ता', t: 'flip', bg: 'bg_tidy', p: { bg2: 'bg_messy', at: 'हफ़्ता', props: [['papers_pile', 760, 700, 200, 'मेज़'], ['chair_clothes', 1350, 720, 260, 'कुर्सी']], tags: [['पुरानी', 'फिर वही पुरानी हालत', 960, 200]] } },
  { k: 'रिबाउंड प्रभाव कहते', t: 'rebound', p: { up: 0, down: 0.8, label: 'रिबाउंड', diet: 'डाइट' } },
  { k: 'आदतें ख़राब', t: 'scene', bg: 'bg_messy', p: { gx: 560, head: 'lead_tired', thought: [[0.2, 'मेरी आदतें ख़राब हैं?', 1250, 250], ['समय', 'या समय ही नहीं है?', 1300, 420]] } },
  { k: 'असली वजह कुछ और', t: 'icon', p: { prop: 'magnifier', title: 'असली वजह कुछ और है' } },
  { k: 'उठाकर दूसरी जगह', t: 'scene', bg: 'bg_bedroom_messy', p: { guy: false, props: [['clothes_pile', 520, 720, 340, 0.2, { x: 900, at: 'दूसरी' }]], tags: [['छिपा', 'सिर्फ़ जगह बदली, चीज़ें वहीं', 960, 200]] } },
  { k: 'स्टोरेज बॉक्स और', t: 'scene', bg: 'bg_store', p: { gx: 1500, head: 'lead_think', props: [['storage_boxes', 760, 640, 360, 0.3]], stamp: ['भ्रम', 'भ्रम', 760, 360, 110] } },
  { k: 'सुंदर डिब्बे', t: 'scene', bg: 'bg_wardrobe', p: { gx: 1450, head: 'lead_happy', props: [['clothes_pile', 600, 760, 260, 0, { y: 300, at: 'बंद' }], ['storage_boxes', 600, 640, 300, 'डिब्बे']], thought: [['साफ़', 'वाह, घर साफ़!', 1100, 300]] } },
  { k: 'नज़रों से दूर', t: 'compare', p: { left: { title: 'जो दिखता है', prop: 'storage_boxes', w: 300, mark: 'check' }, right: { title: 'जो असल में है', prop: 'clothes_pile', w: 320, at: 'असल', mark: 'cross' }, footer: ['दूर', 'अव्यवस्था बस नज़रों से दूर'] } },
  { k: 'छिपी हुई अव्यवस्था', t: 'scene', bg: 'bg_store', p: { gx: 500, head: 'lead_think', props: [['storage_boxes', 1050, 760, 240, 0.2], ['storage_boxes', 1300, 700, 280, 'बढ़ती'], ['storage_boxes', 1560, 650, 320, 'याद']], thought: [['क्या-क्या', 'मेरे पास क्या-क्या है?', 1150, 230]], tags: [['ख़रीदते', 'और नई ख़रीदारी…', 1300, 380]] } },
  { k: 'बाहर नहीं निकालते', t: 'scene', bg: 'bg_hall', p: { gx: 640, head: 'lead_box', props: [['trash_bag', 1200, 840, 200, 'बाहर'], ['donate_box', 1460, 850, 220, 'ज़रूरत']], tags: [['स्टोरेज', 'पहले निकालिए, फिर सजाइए', 1250, 260]] } },
  { k: 'बुनियादी समस्या', t: 'icon', p: { prop: 'lightbulb', title: 'असली जड़ का हल', sub: ['पक्का', 'एक पक्का तरीक़ा'], checks: [['पक्का', 1230, 430]] } },

  // 3 — not about minimalism
  { k: 'यह किताब मिनिमलिज़्म', ch: '03' },
  { k: 'पॉप कल्चर', t: 'icon', p: { prop: 'phone', x: 700, side: [['tv', 1250, 470, 340, 0.3]], title: 'इंटरनेट और पॉप कल्चर', stamp: ['ग़लतफ़हमी', 'ग़लतफ़हमी', 960, 760, 80] } },
  { k: 'सारा सामान फेंकने', t: 'scene', bg: 'bg_tidy', p: { gx: 560, head: 'lead_think', cast: [['husband', 1450, 730, 0.1]], bubbles: [[0.3, 'सब कुछ फेंक दोगी?!', 1050, 240]], props: [['trash_bag', 960, 860, 180, 'फेंकने']] } },
  { k: 'मिनिमलिज़्म का ही एक रूप', t: 'scene', bg: 'bg_floor', p: { guy: false, props: [['book_open', 960, 760, 200, 'कम से कम']], tags: [[0.2, 'मिनिमलिज़्म?', 960, 220], ['जीना', 'कम से कम चीज़ों के साथ जीना', 960, 380]] } },
  { k: 'तीस किताबें', t: 'icon', p: { prop: 'books_stack', x: 700, texts: [['तीस', '30', 1250, 470, 260, CORAL]], title: 'सिर्फ़ तीस किताबें?' } },
  { k: 'पूरी तरह से ग़लत', t: 'big', p: { bgc: INK, lines: [[0, 'यह पूरी तरह', 100, PAPER], [0.4, 'ग़लत है', 150, CORAL]] } },
  { k: 'गिनती कम करने', t: 'icon', p: { title: 'गिनती कम करना?', texts: [[0.3, '500 → 30', 960, 480, 150, GREY]], crosses: [['गिनती', 960, 480]] } },
  { k: 'एकमात्र उसूल', t: 'scene', bg: 'bg_tidy', p: { gx: 560, head: 'lead_joy', props: [['joy', 1300, 420, 260, 'ख़ुशी']], tags: [['उसूल', 'एकमात्र उसूल', 1300, 660]] } },
  { k: 'पाँच सौ किताबें', t: 'scene', bg: 'bg_study', p: { gx: 1450, head: 'lead_happy', texts: [[0.2, '500', 640, 300, 180, CORAL], ['हर एक', '♥', 420, 520, 90], ['हर एक', '♥', 860, 520, 90]], tags: [['सभी', 'तो सभी रखिए!', 640, 700]], checks: [['सभी', 900, 700]] } },
  { k: 'निजी पसंद', t: 'compare', p: { left: { title: 'लेखिका की निजी पसंद', prop: 'books_stack', w: 260, mark: 'check' }, right: { title: 'सख़्त नियम', prop: 'idcard', w: 260, at: 'सख़्त', mark: 'cross' } } },
  { k: 'चीज़ें कम होनी', t: 'compare', p: { left: { title: 'मिनिमलिज़्म', prop: 'book_open', w: 220, note: 'चीज़ें कम हों' }, right: { title: 'कोनमरी', prop: 'joy', w: 240, at: 'जबकि', note: 'चीज़ों से रिश्ता', mark: 'check', markAt: 'रिश्ता' } } },
  { k: 'घर को खाली करना', t: 'scene', bg: 'bg_tidy', p: { gx: 960, head: 'lead_happy', crosses: [['खाली', 520, 330]], tags: [[0.1, 'खाली घर', 520, 460]], props: [['books_stack', 1350, 380, 160, 'पसंदीदा'], ['shirt_coral', 1560, 520, 130, 'पसंदीदा'], ['photo_frame', 1400, 640, 150, 'भरना']], texts: [['भरना', '♥', 1600, 300, 90]] } },

  // 4 — all at once
  { k: 'एक बार में और पूरी', ch: '04' },
  { k: 'सबसे आम सलाह', t: 'scene', bg: 'bg_bedroom', p: { gx: 560, head: 'lead_think', cast: [['elder', 1450, 700, 0.1]], bubbles: [[0.3, 'रोज़ थोड़ा-थोड़ा करो!', 1050, 230]] } },
  { k: 'आज एक कमरा', t: 'list', p: { title: 'रोज़ थोड़ा-थोड़ा…', items: [['आज', 'आज: एक कमरा', 'bg_bedroom'], ['कल', 'कल: एक अलमारी', 'wardrobe']] } },
  { k: 'कभी काम नहीं करता', t: 'big', p: { lines: [[0, 'यह कभी', 90, INK], [0.3, 'काम नहीं करता', 120, CORAL]], stamp: [0.6, '✗', 1550, 460, 120] } },
  { k: 'बड़े बदलाव को', t: 'scene', bg: 'bg_messy', p: { gx: 560, head: 'lead_tired', thought: [['महसूस', 'कुछ बदला ही नहीं…', 1250, 300]] } },
  { k: 'अभी भी बिखरा', t: 'scene', bg: 'bg_bedroom_messy', p: { guy: false, props: [['magnifier', 1000, 540, 320, 0.2, { x: 300, y: 80, at: 'बिखरा' }]], tags: [['नज़र', 'नज़र वहीं जाती है', 600, 200]] } },
  { k: 'मोटिवेशन', t: 'meter', p: { title: 'मोटिवेशन', from: 0.85, to: 0.08, at: 0.3, icon: 'hourglass', sub: ['ख़त्म', 'बहुत जल्दी ख़त्म'] } },
  { k: 'विशेष आयोजन', t: 'icon', p: { prop: 'calendar', title: 'सफ़ाई = एक विशेष आयोजन', side: [['gift_box', 1350, 520, 200, 'आयोजन']], texts: [['आयोजन', '♥', 600, 420, 90]] } },
  { k: 'एक झटके में', t: 'big', p: { lines: [[0, 'एक बार में', 90, INK], ['पूरी', 'पूरी तरह से', 90, SAGED], ['झटके', 'एक झटके में', 110, CORAL]] } },
  { k: 'माहौल अचानक', t: 'flip', bg: 'bg_messy', p: { bg2: 'bg_tidy', at: 'अचानक', before: 'पहले', after: 'अब' } },
  { k: 'माइंडसेट', t: 'icon', p: { prop: 'brain', title: 'माइंडसेट पर गहरा असर', side: [['joy', 1320, 420, 160, 'गहरा']] } },
  { k: 'इंकार कर देता', t: 'compare', p: { left: { title: 'साफ़ जगह का अनुभव', prop: 'house', w: 280, mark: 'check' }, right: { title: 'पुरानी अव्यवस्था', prop: 'clothes_pile', w: 300, at: 'पुरानी', mark: 'cross', markAt: 'इंकार' } } },
  { k: 'बड़े प्रोजेक्ट', t: 'scene', bg: 'bg_floor', p: { gx: 560, head: 'lead_box', tags: [[0.3, 'एक बड़ा प्रोजेक्ट', 1300, 260], ['लौटते', 'पुरानी आदतों में वापसी नहीं', 1300, 420]], checks: [['लौटते', 1650, 420]] } },
  { k: 'स्थायी बदलाव', t: 'big', p: { lines: [[0, 'सिर्फ़ घर की सफ़ाई नहीं', 70, GREY], ['स्थायी', 'सोच का स्थायी बदलाव', 96, CORAL]], prop: ['lightbulb', 1600, 500, 220, 'स्थायी'] } },

  // 5 — by category, not by room
  { k: 'कमरे के हिसाब से नहीं', ch: '05' },
  { k: 'जगह के हिसाब से', t: 'list', p: { title: 'जगह के हिसाब से सफ़ाई', items: [[0.2, 'बेडरूम', 'bg_bedroom'], ['लिविंग', 'लिविंग रूम', 'bg_tidy']], end: ['ग़लतियों', 'सबसे बड़ी ग़लती!'] } },
  { k: 'अलग-अलग कमरों', t: 'list', p: { title: 'एक ही चीज़, कई जगह', items: [[0.5, 'अलमारी में', 'wardrobe'], ['कुर्सी', 'कुर्सी पर', 'chair_clothes'], ['बक्से', 'दूसरे कमरे के बक्से में', 'shoebox']] } },
  { k: 'उस कमरे के कपड़े', t: 'scene', bg: 'bg_bedroom', p: { gx: 760, head: 'lead_floor', tags: [[0.4, 'सिर्फ़ इस कमरे के कपड़े', 1350, 260]] } },
  { k: 'कुल कितने', t: 'icon', p: { prop: 'clothes_pile', w: 420, title: 'कुल कितने कपड़े?', texts: [['कितने', '?', 1350, 420, 220, CORAL], ['कितने', '?', 560, 380, 160, CORAL]] } },
  { k: 'ज़रूरत से ज़्यादा', t: 'scene', bg: 'bg_wardrobe', p: { guy: false, props: [['chair_clothes', 560, 740, 320, 0.2], ['shirt_stack', 1400, 700, 260, 'ज़्यादा']], stamp: ['सहेज', 'ज़रूरत से ज़्यादा', 960, 300, 70] } },
  { k: 'श्रेणी के हिसाब से काम', t: 'big', p: { lines: [[0, 'जगह नहीं', 100, GREY], ['श्रेणी', 'श्रेणी के हिसाब से', 110, CORAL]], prop: ['clothes_pile', 1600, 500, 260, 'श्रेणी'] } },
  { k: 'हर कोने से', t: 'gather', bg: 'bg_floor', p: { at: 'हर कोने', tags: [['एक जगह', 'सारे कपड़े, एक जगह', 960, 180]] } },
  { k: 'असली मात्रा', t: 'scene', bg: 'bg_floor', p: { gx: 520, head: 'lead_tired', props: [['clothes_pile', 1250, 760, 640, 0.1]], texts: [['असली', '!', 1550, 300, 200, CORAL]], tags: [['मात्रा', 'असली मात्रा', 1150, 220]] } },
  { k: 'तय क्रम होता', t: 'order', p: { at: [0.2, 'कपड़े', 'किताबें', 'कागज़ात', 'यादों'], sub: ['ज़रूरी', 'इसी क्रम में आगे बढ़ें'] } },
  { k: 'मनोवैज्ञानिक कारण', t: 'icon', p: { prop: 'brain', title: 'क्रम का मनोवैज्ञानिक कारण' } },
  { k: 'यह पहचान सकें', t: 'scene', bg: 'bg_floor', p: { gx: 560, head: 'lead_floor', thought: [[0.2, 'क्या यह ख़ुशी देती है?', 1250, 260]], props: [['joy', 1350, 560, 200, 'ख़ुशी']] } },
  { k: 'पहचानना बहुत मुश्किल', t: 'scene', bg: 'bg_floor', p: { gx: 760, head: 'lead_think', texts: [[0.3, '?', 1250, 320, 180, CORAL], ['मुश्किल', '?', 1450, 420, 130, GREY]], tags: [['मुश्किल', 'शुरुआत में मुश्किल', 1350, 640]] } },
  { k: 'मांसपेशी', t: 'meter', p: { title: 'निर्णय की मांसपेशी', from: 0.15, to: 0.9, at: 'मज़बूत', dur: 2.4, icon: 'dumbbell', sub: ['धीरे', 'धीरे-धीरे मज़बूत'] } },
  { k: 'कपड़े छांटना सबसे आसान', t: 'order', p: { cur: 0, title: 'शुरुआत: कपड़े', sub: ['सीधा', 'सबसे आसान, जुड़ाव सीधा'] } },
  { k: 'प्रशिक्षित', t: 'scene', bg: 'bg_bedroom', p: { gx: 560, head: 'lead_joy', props: [['joy', 1250, 420, 200, 'ख़ुशी']], tags: [['प्रशिक्षित', 'ख़ुशी पहचानने का अभ्यास', 1250, 640]] } },
  { k: 'रफ़्तार और समझ', t: 'meter', p: { title: 'फ़ैसले की रफ़्तार', from: 0.2, to: 0.95, at: 'आगे', dur: 3, icon: 'books_stack', sub: ['तेज़', 'रफ़्तार और समझ तेज़'], props: [['papers_pile', 1640, 520, 180, 'कागज़ों']] } },
  { k: 'तस्वीरों को छांटने', t: 'scene', bg: 'bg_night', p: { gx: 560, head: 'lead_sad', props: [['photo_album', 1200, 760, 260, 'तस्वीरों'], ['diary', 1480, 800, 160, 'भावनाओं']], stamp: ['रुक', 'प्रक्रिया रुकी!', 1300, 380, 70] } },
  { k: 'सख़्ती से पालन', t: 'order', p: { title: 'सफलता का रहस्य: यह क्रम', sub: ['रहस्य', 'सख़्ती से पालन करें'] } },

  // 6 — does it spark joy
  { k: 'क्या यह आपको ख़ुशी देता', ch: '06' },
  { k: 'किसे रखा जाए', t: 'compare', p: { head: [0, 'सबसे बड़ा सवाल'], left: { title: 'रखें?', prop: 'shirt_coral', w: 200 }, right: { title: 'निकालें?', prop: 'shirt_gift', w: 220, at: 'निकाला' } } },
  { k: 'चीज़ काम की है', t: 'scene', bg: 'bg_bedroom', p: { gx: 560, head: 'lead_think', thought: [[0.1, 'क्या यह काम की है?', 1250, 250], ['अगले साल', 'अगले साल पहनूंगी?', 1300, 430]] } },
  { k: 'तर्क पर आधारित', t: 'icon', p: { prop: 'brain', x: 620, title: 'तर्क', side: [['storage_boxes', 1380, 500, 300, 'जमा']], texts: [['जमा', '→', 1000, 480, 140, CORAL]], sub: ['जमा', 'तर्क = सब जमा करना'] } },
  { k: 'सौ बहाने', t: 'scene', bg: 'bg_bedroom', p: { gx: 1500, head: 'lead_think', texts: [[0.2, '100', 450, 220, 120, CORAL]], tags: [[0.4, 'शायद काम आए', 520, 420], [0.9, 'महंगा था', 960, 330], [1.4, 'तोहफ़ा है', 880, 540], [1.9, 'कभी तो पहनूंगी', 520, 660]] } },
  { k: 'नियम बहुत सीधा', t: 'big', p: { bgc: INK, lines: [[0, 'नियम बहुत सीधा है', 110, WOOD]] } },
  { k: 'अपने हाथों में लें', t: 'step', bg: 'bg_bedroom', p: { n: '1', label: 'हर चीज़ हाथ में लें', gx: 1300, head: 'lead_floor' } },
  { k: 'छुएं और महसूस', t: 'step', bg: 'bg_bedroom', p: { n: '2', label: 'छुएं, महसूस करें', gx: 1300, head: 'lead_floor', props: [['feather', 1600, 300, 120, 0.4]] } },
  { k: 'पकड़ने से मुझे', t: 'step', bg: 'bg_bedroom', p: { n: '3', label: 'पूछें: ख़ुशी मिलती है?', gx: 1300, head: 'lead_joy', props: [['joy', 1650, 300, 160, 'ख़ुशी']] } },
  { k: 'अलग तरह की ऊर्जा', t: 'scene', bg: 'bg_sunrise', p: { gx: 960, head: 'lead_joy', props: [['joy', 520, 380, 180, 'ऊर्जा'], ['joy', 1400, 340, 140, 'ऊर्जा']], tags: [['ऊर्जा', 'शरीर में नई ऊर्जा', 960, 160]] } },
  { k: 'हल्कापन लगता', t: 'compare', p: { left: { title: 'ख़ुशी = हल्कापन', prop: 'feather', w: 220, mark: 'check' }, right: { title: 'नहीं = भारीपन', prop: 'weight', w: 240, at: 'और जब', mark: 'cross', markAt: 'भारीपन' } } },
  { k: 'सिर्फ़ उसे देखकर', t: 'compare', p: { left: { title: 'सिर्फ़ देखना', prop: 'magnifier', w: 240, mark: 'cross' }, right: { title: 'हाथ में पकड़ना', person: 'lead_floor', h: 460, at: 'पकड़ना', mark: 'check' } } },
  { k: 'जवाब हाँ', t: 'sort', p: { items: [['shirt_coral', 0, 'keep'], ['shirt_gift_folded', 'ना है', 'go']] } },
  { k: 'एकमात्र पैमाना', t: 'icon', p: { prop: 'joy', w: 360, title: 'क्या यह ख़ुशी देता है?', sub: ['पैमाना', 'एकमात्र पैमाना, जो ग़लत नहीं होता'] } },

  // 7 — thanking objects
  { k: 'बेजान चीज़ों को धन्यवाद देना', ch: '07' },
  { k: 'ठीक हालत में', t: 'scene', bg: 'bg_bedroom', p: { gx: 560, head: 'lead_think', props: [['shirt_gift', 1300, 560, 260, 0.3]], thought: [['अजीब', 'यह तो अभी भी ठीक है…', 1300, 250]] } },
  { k: 'अपराधबोध', t: 'scene', bg: 'bg_bedroom', p: { gx: 1300, head: 'lead_tired', props: [['weight', 640, 640, 300, 0.3]], tags: [['अपराधबोध', 'अपराधबोध', 640, 360]] } },
  { k: 'तोहफ़े में दी हो', t: 'list', p: { title: 'खासकर जब…', items: [['तोहफ़े', 'तोहफ़े में मिली हो', 'gift_box'], ['पैसे', 'बहुत महंगी हो', 'bill']] } },
  { k: 'स्वार्थी', t: 'scene', bg: 'bg_bedroom', p: { gx: 560, head: 'lead_sad', thought: [[0.2, 'फेंकना… स्वार्थ होगा?', 1250, 280]] } },
  { k: 'धन्यवाद देने का तरीक़ा', t: 'big', p: { lines: [[0, 'बेजान चीज़ों को', 80, GREY], [0.5, 'धन्यवाद', 170, CORAL]], prop: ['joy', 1580, 460, 220, 'धन्यवाद'] } },
  { k: 'जापानी संस्कृति', t: 'scene', bg: 'bg_tokyo', p: { guy: false, props: [['sakura', 520, 300, 260, 0.2]], tags: [[0.3, 'जापानी संस्कृति', 1350, 220], ['मक़सद', 'हर वस्तु का एक मक़सद', 1350, 360]] } },
  { k: 'आज़ाद कर देना', t: 'icon', p: { prop: 'feather', title: 'मक़सद पूरा → आज़ाद', props: [['feather', 960, 490, 200, 'आज़ाद', { y: -260, x: 200, at: 'आज़ाद' }]], prop: null, side: [], texts: [['मक़सद', '✓', 600, 470, 120, SAGED]] } },
  { k: 'शर्ट तोहफ़े में', t: 'scene', bg: 'bg_tidy', p: { gx: 560, head: 'lead_happy', cast: [['friend', 1450, 720, 0.1]], props: [['shirt_gift', 1050, 560, 200, 0.4]], bubbles: [[0.4, 'तुम्हारे लिए!', 1400, 240]], tags: [['भावना', 'मक़सद: भावना पहुँचाना', 960, 160]], texts: [['भावना', '♥', 1050, 360, 100]] } },
  { k: 'उसी दिन पूरा', t: 'icon', p: { prop: 'calendar', title: 'मक़सद उसी दिन पूरा', checks: [['पूरा', 1230, 440]] } },
  { k: 'उस शर्ट को धन्यवाद', t: 'scene', bg: 'bg_bedroom', p: { gx: 620, head: 'lead_thanks', talk: true, bubbles: [[0.3, 'धन्यवाद!', 1000, 260]], tags: [['रंग', 'सीख: यह रंग मुझे पसंद नहीं', 1350, 460]] } },
  { k: 'भावनात्मक जुड़ाव टूट', t: 'scene', bg: 'bg_hall', p: { gx: 520, head: 'lead_happy', props: [['donate_box', 1350, 830, 280, 0.2], ['shirt_gift_folded', 960, 420, 170, 0.4, { x: 390, y: 380, at: 'विदा' }]], tags: [['आसान', 'छोड़ना आसान', 1350, 300]], checks: [['आसान', 1620, 300]] } },

  // 8 — clothes
  { k: 'कपड़ों को रखने का नया', ch: '08' },
  { k: 'शुरुआत यहीं से', t: 'order', p: { cur: 0, title: 'सबसे पहले: कपड़े' } },
  { k: 'बड़ा ढेर बना', t: 'gather', bg: 'bg_floor', p: { at: 0.3, tags: [['ढेर', 'ज़मीन पर एक बड़ा ढेर', 960, 180]] } },
  { k: 'झटका', t: 'scene', bg: 'bg_floor', p: { gx: 520, head: 'lead_tired', props: [['clothes_pile', 1250, 740, 700, 0.1]], texts: [['झटका', '!', 1600, 280, 220, CORAL]], tags: [['ज़रूरी', 'यह झटका ज़रूरी है', 1100, 200]] } },
  { k: 'एक-एक करके', t: 'scene', bg: 'bg_floor', p: { gx: 600, head: 'lead_floor', props: [['clothes_pile', 1300, 800, 360, 0.1], ['joy', 1000, 320, 140, 'ख़ुशी']], tags: [['एक-एक', 'एक-एक करके', 1350, 300]] } },
  { k: 'वापस रखने की बारी', t: 'scene', bg: 'bg_bedroom', p: { gx: 560, head: 'lead_box', props: [['wardrobe', 1350, 600, 380, 'वापस']], tags: [['बारी', 'अब: वापस रखना', 1350, 200]] } },
  { k: 'सबसे बड़ी ग़लती करते', t: 'big', p: { lines: [[0, 'यहीं होती है', 80, GREY], [0.4, 'सबसे बड़ी ग़लती', 120, CORAL]] } },
  { k: 'मोड़कर एक के ऊपर', t: 'stack', p: { press: 'दबाव', dull: 'चमक', fall: 'गिर जाता', hide: 'नहीं दिखता' } },
  { k: 'अपने आप सीधे खड़े', t: 'drawer', p: { at: 0.3, tags: [['आयत', 'छोटा आयत, सीधा खड़ा', 960, 140]] } },
  { k: 'स्वीट स्पॉट', t: 'icon', p: { prop: 'shirt_coral', w: 260, title: '"स्वीट स्पॉट" ढूँढिए', tags: [['आकार', 'आकार अलग', 560, 620], ['मोटाई', 'मोटाई अलग', 1360, 620]], sub: ['संतुलन', 'संतुलन बिंदु'] } },
  { k: 'किनारों को बीच', t: 'fold', p: { sides: 'किनारों', halves: 'आधे' } },
  { k: 'ठोस और हल्के', t: 'scene', bg: 'bg_bedroom', p: { gx: 640, head: 'lead_joy', tags: [['ठोस', 'ठोस', 1300, 300], ['हल्के', 'और हल्का', 1500, 420]], props: [['shirt_coral', 1350, 640, 160, 'पैकेट']] } },
  { k: 'सम्मान देने', t: 'icon', p: { prop: 'shirt_coral', w: 280, title: 'जगह बचाना नहीं…', sub: ['सम्मान', 'कपड़ों का सम्मान'], texts: [['सम्मान', '♥', 1250, 380, 110]] } },
  { k: 'दराज खोलते ही', t: 'icon', p: { prop: 'drawer_neat', w: 620, title: 'सब कुछ एक नज़र में', side: [['magnifier', 1500, 600, 220, 'नज़र']], checks: [['देख', 1560, 330]] } },

  // 9 — books
  { k: 'किताबों से अपनापन', ch: '09' },
  { k: 'किताबों का नंबर', t: 'order', p: { cur: 1, title: 'अब: किताबें' } },
  { k: 'भावनात्मक रूप से', t: 'scene', bg: 'bg_study', p: { gx: 560, head: 'lead_happy', texts: [['भावनात्मक', '♥', 1200, 300, 90], ['भावनात्मक', '♥', 1450, 380, 70], ['जुड़', '♥', 1300, 520, 80]] } },
  { k: 'किसी दिन ज़रूर', t: 'scene', bg: 'bg_study', p: { gx: 560, head: 'lead_think', thought: [[0.2, 'किसी दिन ज़रूर पढ़ूंगी', 1250, 280]], props: [['book_half', 1300, 620, 180, 0.4]] } },
  { k: 'कभी नहीं आता', t: 'icon', p: { prop: 'calendar', title: 'वह "किसी दिन"…', stamp: ['कभी नहीं', 'कभी नहीं आता', 960, 560, 80] } },
  { k: 'एक महीने तक', t: 'meter', p: { title: 'पढ़ने की संभावना', from: 0.9, to: 0.1, at: 'संभावना', icon: 'book_half', sub: ['महीने', '1 महीने तक नहीं पढ़ी?'] } },
  { k: 'उन्हें ख़रीदते हैं', t: 'scene', bg: 'bg_study', p: { gx: 560, head: 'lead_joy', props: [['books_stack', 1300, 620, 240, 0.3]], tags: [['अहम', 'सबसे अहम पल: ख़रीदना', 1300, 260], ['उत्साहित', 'सबसे ज़्यादा उत्साह', 1300, 380]] } },
  { k: 'उत्साह ख़त्म', t: 'icon', p: { prop: 'book_open', title: 'उत्साह ख़त्म = मक़सद पूरा', checks: [['पूरा', 1250, 440]] } },
  { k: 'आधी पढ़ी', t: 'icon', p: { prop: 'book_half', title: 'आधी पढ़ी किताबें', tags: [['वहीं तक', 'मक़सद: वहीं तक पढ़ाना', 960, 720]], texts: [['पूरा करेंगे', 'बाद में पूरी करूंगी?', 1400, 420, 40]], crosses: [['पूरा करेंगे', 1400, 420]] } },
  { k: 'तुरंत ख़ुशी', t: 'scene', bg: 'bg_study', p: { gx: 1450, head: 'lead_joy', props: [['bookshelf', 640, 600, 380, 0.2]], texts: [['ख़ुशी', '♥', 640, 260, 100]], tags: [['गर्व', 'गर्व से सजाइए', 640, 860]] } },
  { k: 'किसी और के लिए', t: 'scene', bg: 'bg_hall', p: { gx: 560, head: 'lead_box', props: [['donate_box', 1350, 830, 280, 0.3]], tags: [['धन्यवाद', 'धन्यवाद, और विदा', 1350, 280]] } },

  // 10 — papers
  { k: 'कागज़ात और दस्तावेज़', ch: '10' },
  { k: 'सबसे कड़ा और', t: 'big', p: { lines: [[0, 'सबसे कड़ा नियम', 100, INK], ['आसान', '…और सबसे आसान', 80, SAGED]], prop: ['papers_pile', 1600, 520, 260, 0.3] } },
  { k: 'लगभग सारे कागज़', t: 'icon', p: { title: 'लगभग सब बाहर', props: [['papers_pile', 760, 480, 300, 0.1, { x: 500, y: 120, at: 'फेंक' }], ['trash_bag', 1300, 600, 260, 0.2]] } },
  { k: 'काम बढ़ाते', t: 'compare', p: { left: { title: 'ख़ुशी?', prop: 'papers_pile', w: 260, mark: 'cross' }, right: { title: 'सिर्फ़ काम', prop: 'tax_folder', w: 260, at: 'काम', note: 'काम बढ़ता है' } } },
  { k: 'पुराने बिल', t: 'list', p: { title: 'सालों से सहेजे कागज़', items: [['बिल', 'पुराने बिल', 'bill'], ['बैंक', 'बैंक के दस्तावेज़', 'tax_folder'], ['मैनुअल', 'गैजेट्स के मैनुअल', 'manual']] } },
  { k: 'ज़रूरत पड़ सकती', t: 'scene', bg: 'bg_desk', p: { gx: 560, head: 'lead_think', thought: [[0.1, 'कभी ज़रूरत पड़ी तो?', 1250, 260]], stamp: ['डर', 'सिर्फ़ डर', 1300, 560, 80] } },
  { k: 'ऑनलाइन मिल', t: 'icon', p: { prop: 'laptop', x: 700, title: 'सब कुछ ऑनलाइन', side: [['manual', 1300, 520, 220, 'मैनुअल']], texts: [['इंटरनेट', 'इंटरनेट पर मौजूद', 1300, 760, 44, SAGED]] } },
  { k: 'डिजिटल होता', t: 'icon', p: { prop: 'phone', x: 1200, title: 'लेन-देन डिजिटल', side: [['bill', 620, 500, 200, 0.2]], crosses: [['ज़रूरत', 620, 500]] } },
  { k: 'एक बोझ की तरह', t: 'scene', bg: 'bg_desk', p: { gx: 560, head: 'lead_tired', props: [['weight', 1300, 380, 220, 'बोझ']], thought: [['अधूरा', 'कुछ अधूरा है…', 1300, 620]] } },
  { k: 'तीन तरह के कागज़', t: 'list', p: { title: 'सिर्फ़ 3 तरह के कागज़', items: [['तुरंत', 'जिन पर तुरंत काम है', 'bill'], ['टैक्स', 'कुछ समय: जैसे टैक्स', 'tax_folder'], ['पहचान', 'हमेशा: पहचान पत्र', 'idcard']], end: ['बाक़ी', 'बाक़ी सब बाहर'] } },

  // 11 — komono
  { k: 'कोमोनो यानी', ch: '11' },
  { k: 'जापानी शब्द', t: 'big', p: { lines: [[0, 'कोमोनो', 170, CORAL], ['छोटी', 'छोटी-छोटी विविध वस्तुएं', 70, INK]], prop: ['sakura', 1600, 400, 240, 0.2] } },
  { k: 'ख़ास श्रेणी', t: 'scene', bg: 'bg_kitchen', p: { guy: false, props: [['drawer_messy', 960, 620, 520, 0.2]], tags: [['श्रेणी', 'किसी ख़ास श्रेणी में नहीं', 960, 200]] } },
  { k: 'सिक्के, बटन', t: 'list', p: { title: 'कोमोनो', items: [['सिक्के', 'सिक्के, बटन', 'jar_coins'], ['चार्जर', 'पुराने चार्जर', 'cables'], ['दवाइयां', 'दवाइयां', 'medicine'], ['सैंपल', 'मुफ़्त सैंपल', 'sample']] } },
  { k: 'शायद कभी इनकी', t: 'scene', bg: 'bg_kitchen', p: { gx: 560, head: 'lead_think', thought: [[0.2, 'शायद कभी काम आए…', 1250, 260]], props: [['jar_coins', 1300, 620, 200, 'ज़रूरत']] } },
  { k: 'अनजान तार', t: 'scene', bg: 'bg_kitchen', p: { guy: false, props: [['drawer_messy', 960, 700, 460, 0.1], ['cables', 960, 250, 220, 0.3, { y: 400, at: 'दराज' }]], tags: [['बिना', 'बिना सोचे-समझे…', 960, 150]] } },
  { k: 'सबसे ज़्यादा अव्यवस्था फैलाती', t: 'icon', p: { prop: 'drawer_messy', w: 520, title: 'छोटी चीज़ें, बड़ी अव्यवस्था', stamp: ['सबसे', 'सबसे ज़्यादा!', 960, 760, 70] } },
  { k: 'वही ख़ुशी वाला नियम', t: 'scene', bg: 'bg_kitchen', p: { gx: 560, head: 'lead_think', props: [['cables', 1150, 480, 200, 'चार्जर'], ['sample', 1550, 480, 180, 'शैम्पू']], crosses: [['चार्जर', 1150, 480], ['इस्तेमाल', 1550, 480]], tags: [[0.2, 'वही ख़ुशी वाला नियम', 1350, 200]] } },
  { k: 'अज्ञात तारों', t: 'scene', bg: 'bg_kitchen', p: { guy: false, props: [['cables', 700, 440, 260, 0.1, { x: 560, y: 260, at: 'फेंक' }], ['trash_bag', 1300, 760, 260, 0.2]], tags: [['मशीन', 'किस मशीन का? पता नहीं', 760, 760]], crosses: [['इस्तेमाल', 760, 640]] } },
  { k: 'दराजों को इन', t: 'flip', bg: 'bg_kitchen', p: { bg2: 'bg_kitchen', at: 0, props: [['drawer_messy', 960, 600, 520, 0, { y: 900, at: 'खाली' }], ['drawer_neat', 960, 600, 520, 'खाली']], tags: [['फालतू', 'फालतू चीज़ों से खाली', 960, 170]] } },
  { k: 'रोज़मर्रा की ज़िंदगी में इस्तेमाल', t: 'scene', bg: 'bg_kitchen', p: { gx: 560, head: 'lead_happy', props: [['keys', 1150, 420, 150, 'रोज़मर्रा'], ['pens', 1450, 420, 160, 'इस्तेमाल'], ['phone', 1300, 640, 140, 'आसान']], checks: [['आसान', 1600, 640]] } },

  // 12 — sentimental items
  { k: 'यादों से जुड़ी चीज़ें', ch: '12' },
  { k: 'तस्वीरें, पुरानी चिट्ठियां', t: 'list', p: { title: 'यादों से जुड़ी चीज़ें', items: [['तस्वीरें', 'तस्वीरें', 'photo_album'], ['चिट्ठियां', 'पुरानी चिट्ठियां', 'letters'], ['खिलौने', 'बचपन के खिलौने', 'teddy']] } },
  { k: 'सबसे अंत में रखा', t: 'order', p: { cur: 4, title: 'सबसे आख़िर में: यादें', sub: ['गहरी', 'सबसे गहरा जुड़ाव'] } },
  { k: 'पुरानी डायरी', t: 'scene', bg: 'bg_night', p: { gx: 560, head: 'lead_sad', props: [['diary', 1250, 640, 200, 'डायरी'], ['hourglass', 1550, 420, 180, 'पूरा दिन']], stamp: ['रुक', 'सफ़ाई रुकी', 1300, 260, 70] } },
  { k: 'अंत तक आते', t: 'meter', p: { title: 'फ़ैसले लेने की क्षमता', from: 0.25, to: 0.95, at: 0.2, icon: 'dumbbell', sub: ['तेज़', 'अंत तक: तेज़!'] } },
  { k: 'याद भी मिट', t: 'scene', bg: 'bg_night', p: { gx: 560, head: 'lead_sad', thought: [[0.4, 'फेंका तो याद भी चली जाएगी?', 1250, 280]] } },
  { k: 'यादें आपके अंदर', t: 'big', p: { lines: [[0, 'यादें आपके अंदर हैं', 96, CORAL], ['बेजान', 'चीज़ों में नहीं', 80, GREY]], prop: ['joy', 1600, 480, 220, 0.3] } },
  { k: 'आज में जी', t: 'compare', p: { left: { title: 'बीता हुआ कल', prop: 'photo_album', w: 280 }, right: { title: 'आज और कल', prop: 'lightbulb', w: 220, at: 'वर्तमान', mark: 'check' }, footer: ['ज़्यादा', 'वर्तमान ज़्यादा ज़रूरी'] } },
  { k: 'मुस्कुराने पर', t: 'scene', bg: 'bg_tidy', p: { gx: 560, head: 'lead_joy', props: [['photo_frame', 1300, 500, 240, 0.3]], texts: [['मुस्कुराने', '♥', 1500, 300, 100]], tags: [['मुस्कुराने', 'जो आज भी मुस्कान लाए', 1300, 740]] } },
  { k: 'चिट्ठियों को धन्यवाद', t: 'scene', bg: 'bg_night', p: { gx: 620, head: 'lead_thanks', talk: true, props: [['letters', 1350, 620, 220, 0.2]], bubbles: [[0.2, 'धन्यवाद', 1000, 260]], tags: [['मिली', 'तब ख़ुशी दी थी', 1350, 360]] } },
  { k: 'जाने देने का वक़्त', t: 'scene', bg: 'bg_sunrise', p: { gx: 960, head: 'lead_happy', tags: [['जगह', 'वर्तमान के लिए जगह', 960, 180]], props: [['feather', 1450, 400, 140, 'जाने', { y: -200, x: 150, at: 'जाने' }]] } },

  // 13 — past and future
  { k: 'अतीत का मोह और', ch: '13' },
  { k: 'सोचने के तरीक़े का सामना', t: 'scene', bg: 'bg_bedroom', p: { gx: 1350, head: 'lead_think', props: [['mirror', 680, 580, 300, 0.3]], tags: [['सामना', 'अपनी सोच का सामना', 680, 220]] } },
  { k: 'मनोविज्ञान के बारे', t: 'icon', p: { prop: 'brain', title: 'हर अटकी चीज़ कुछ कहती है', side: [['magnifier', 1350, 520, 220, 'मनोविज्ञान']] } },
  { k: 'दो वजहों', t: 'compare', p: { head: [0, 'पकड़कर रखने की 2 वजहें'], left: { title: 'अतीत का मोह', prop: 'photo_album', w: 280, at: 'अतीत' }, right: { title: 'भविष्य का डर', prop: 'cables', w: 260, at: 'भविष्य' } } },
  { k: 'पुराने स्वरूप', t: 'scene', bg: 'bg_night', p: { gx: 560, head: 'lead_sad', props: [['hourglass', 1300, 560, 220, 0.3]], thought: [['वापस', 'वो पुराने दिन…', 1300, 260]] } },
  { k: 'भविष्य के प्रति', t: 'scene', bg: 'bg_desk', p: { gx: 560, head: 'lead_tired', props: [['cables', 1150, 640, 200, 'तारों'], ['papers_pile', 1450, 660, 220, 'कागज़ों']], thought: [['कमी', 'कल कमी हो गई तो?', 1300, 260]] } },
  { k: 'सिर्फ़ सफ़ाई नहीं है।', t: 'big', p: { bgc: INK, lines: [[0, 'सिर्फ़ सफ़ाई नहीं…', 80, PAPER], ['डरों', 'अपने डरों का सामना', 100, WOOD]] } },
  { k: 'अतीत के बोझ', t: 'scene', bg: 'bg_sunrise', p: { gx: 960, head: 'lead_happy', props: [['weight', 520, 420, 220, 0.2, { y: 700, at: 'कम' }], ['feather', 1450, 420, 160, 'कम']], tags: [['बोझ', 'अतीत का बोझ', 520, 220], ['एंग्ज़ायटी', 'भविष्य की एंग्ज़ायटी', 1400, 220]] } },

  // 14 — a home for everything
  { k: 'हर चीज़ का अपना घर', ch: '14' },
  { k: 'पहला चरण था', t: 'list', p: { title: 'सफ़ाई के दो चरण', items: [['पहला', 'बेकार चीज़ें बाहर', 'trash_bag'], ['दूसरा', 'बची चीज़ें सही जगह पर', 'drawer_neat']], end: ['तय घर', 'हर चीज़ का एक तय घर'] } },
  { k: 'निश्चित जगह नहीं', t: 'scene', bg: 'bg_messy', p: { guy: false, tags: [[0.2, 'तय जगह नहीं = अव्यवस्था', 960, 200]], props: [['keys', 700, 800, 110, 0.6], ['pens', 1300, 760, 140, 0.9]], texts: [['जगह', '?', 700, 640, 140, CORAL], ['जगह', '?', 1300, 600, 140, CORAL]] } },
  { k: 'चाबियाँ कहाँ', t: 'keys', bg: 'bg_messy', p: { gx: 1600, head: 'lead_think', spots: [['मेज़', 800, 680, 'मेज़ पर?'], ['सोफ़े', 1050, 560, 'सोफ़े पर?']], thought: [[0.4, 'चाबियाँ कहाँ हैं?', 1250, 220]] } },
  { k: 'सबसे बड़ा नियम यह', t: 'big', p: { lines: [[0, 'एक श्रेणी', 110, INK], ['एक ही जगह', '= एक ही जगह', 110, CORAL]], prop: ['shoebox', 1600, 520, 240, 'एक ही जगह'] } },
  { k: 'वहाँ रखने की ग़लती', t: 'list', p: { title: 'पेन कहाँ-कहाँ?', items: [['स्टडी', 'स्टडी टेबल', 'bg_study'], ['किचन', 'किचन', 'bg_kitchen'], ['लिविंग', 'लिविंग रूम', 'bg_tidy']], end: ['नए', 'कितने हैं? पता नहीं… नए ख़रीदो!'] } },
  { k: 'सारे पेन एक ही', t: 'icon', p: { title: 'सारे पेन, एक जगह', props: [['shoebox', 960, 600, 360, 0.1], ['pens', 600, 300, 160, 0.3, { x: 360, y: 280, at: 'एक ही' }]], checks: [['जगह', 1300, 520]] } },
  { k: 'बिना सोचे वापस', t: 'scene', bg: 'bg_hall', p: { gx: 560, head: 'lead_happy', props: [['key_hook', 1300, 360, 260, 0.3], ['keys', 1600, 700, 110, 'वापस', { x: -300, y: -300, at: 'वापस' }]], tags: [['हैबिट', 'अपने आप आदत', 1300, 640]], checks: [['फ़ोकस', 1550, 640]] } },
  { k: 'स्टोरेज को बहुत सामान्य', t: 'compare', p: { left: { title: 'महंगे बक्से', prop: 'storage_boxes', w: 300, at: 'महंगे', mark: 'cross' }, right: { title: 'जूतों के खाली डिब्बे', prop: 'shoebox', w: 300, at: 'जूतों', mark: 'check' } } },
  { k: 'आसानी से दिखाई', t: 'icon', p: { prop: 'drawer_neat', w: 600, title: 'सब आसानी से दिखे', checks: [['दिखाई', 1350, 330]] } },
  { k: 'दोबारा सफ़ाई के बड़े', t: 'flip', bg: 'bg_messy', p: { bg2: 'bg_tidy', at: 0.1, gx: 640, head: 'lead_happy', after: 'हमेशा व्यवस्थित', tags: [['अभियान', 'दोबारा बड़ा अभियान नहीं', 1300, 300]], checks: [['व्यवस्थित', 1650, 300]] } },

  // 15 — clarity in life
  { k: 'आने वाली स्पष्टता', ch: '15' },
  { k: 'घर तक सीमित', t: 'scene', bg: 'bg_sunrise', p: { gx: 640, head: 'lead_happy', props: [['house', 1300, 600, 240, 0.2], ['lightbulb', 1450, 320, 180, 'स्पष्टता']], tags: [['स्पष्टता', 'ज़िंदगी में नई स्पष्टता', 1250, 820]] } },
  { k: 'हज़ारों बार', t: 'counter', p: { to: 1000, label: 'ख़ुशी या नहीं? हज़ारों फ़ैसले', icons: ['shirt_coral', 'books_stack'] } },
  { k: 'लगातार अभ्यास', t: 'meter', p: { title: 'निर्णय लेने की क्षमता', from: 0.3, to: 1, at: 0.2, icon: 'dumbbell', sub: ['तेज़', 'बहुत तेज़!'] } },
  { k: 'असल में क्या पसंद', t: 'scene', bg: 'bg_tidy', p: { gx: 560, head: 'lead_joy', props: [['joy', 1300, 440, 260, 0.3]], tags: [['पसंद', 'मुझे असल में क्या पसंद है', 1300, 700]] } },
  { k: 'करियर और रिश्तों', t: 'list', p: { title: 'असर दिखता है…', items: [['करियर', 'करियर में', 'briefcase'], ['रिश्तों', 'रिश्तों में', 'joy']] } },
  { k: 'काम में भी', t: 'scene', bg: 'bg_study', p: { gx: 520, head: 'lead_think', props: [['laptop', 1150, 640, 260, 0.2], ['briefcase', 1500, 660, 200, 'प्रोजेक्ट']], tags: [['फ़ोकस', 'काम में फ़ोकस', 1300, 260]], checks: [['सही', 1300, 420]], crosses: [['नहीं', 1500, 420]] } },
  { k: 'मेंटल हेल्थ', t: 'scene', bg: 'bg_sunrise', p: { gx: 960, head: 'lead_happy', props: [['brain', 1450, 380, 200, 'मेंटल']], tags: [['आसानी', 'जो अच्छा नहीं, उसे छोड़ना आसान', 960, 160]] } },
  { k: 'आदी हो जाता', t: 'scene', bg: 'bg_bedroom', p: { gx: 640, head: 'lead_floor', thought: [[0.4, 'क्या यह मुझे ख़ुशी देता है?', 1300, 260]], props: [['brain', 1450, 600, 200, 'आदी']], tags: [['हफ़्तों', 'हफ़्तों तक, हर चीज़', 1300, 820]] } },
  { k: 'अवचेतन मन', t: 'list', p: { title: 'यह पैमाना हर जगह', items: [['नौकरी', 'नौकरी', 'briefcase'], ['दोस्तों', 'दोस्त', 'friend'], ['रोज़मर्रा', 'रोज़ के फ़ैसले', 'calendar']] } },
  { k: 'बर्दाश्त करना बंद', t: 'compare', p: { left: { title: 'घर में', prop: 'clothes_pile', w: 260, note: 'बिना ख़ुशी वाली चीज़ें', mark: 'cross' }, right: { title: 'जीवन में', prop: 'weight', w: 220, at: 'जीवन', note: 'नकारात्मक हालात', mark: 'cross' } } },
  { k: 'आदर्श जीवन', t: 'scene', bg: 'bg_tidy', p: { gx: 960, head: 'lead_joy', tags: [['आदर्श', 'आपके आदर्श जीवन का हिस्सा', 960, 170]], props: [['books_stack', 500, 640, 180, 'आस-पास'], ['shirt_coral', 1420, 560, 130, 'चीज़ों'], ['photo_frame', 1550, 700, 150, 'आदर्श']] } },
  { k: 'सोच का आईना', t: 'icon', p: { prop: 'mirror', w: 320, title: 'घर = आपकी सोच का आईना', texts: [['आईना', '♥', 1250, 420, 110]] } },

  // 16 — last word
  { k: 'आख़िरी बात', ch: '16' },
  { k: 'सज़ा नहीं', t: 'big', p: { lines: [[0, 'सफ़ाई', 120, INK], ['सज़ा', 'सज़ा नहीं है', 110, CORAL]], crosses: [['सज़ा', 1550, 460]] } },
  { k: 'घेरने का एक मौक़ा', t: 'scene', bg: 'bg_tidy', p: { gx: 960, head: 'lead_joy', props: [['books_stack', 480, 420, 170, 'घेरने'], ['shirt_coral', 640, 700, 130, 'घेरने'], ['photo_frame', 1420, 400, 160, 'चीज़ों'], ['sakura', 1560, 680, 180, 'सच्ची']], texts: [['सच्ची', '♥', 960, 160, 100]] } },
  { k: 'ठहराव', t: 'scene', bg: 'bg_tidy', p: { gx: 640, head: 'lead_happy', tags: [['ठहराव', 'ज़िंदगी में ठहराव', 1300, 260]], props: [['house', 1300, 560, 240, 'भरा']] } },
  { k: 'बाहर की दुनिया', t: 'compare', p: { left: { title: 'बाहर की दुनिया', prop: 'phone', w: 200 }, right: { title: 'घर में सुकून', prop: 'house', w: 280, at: 'घर में', mark: 'check' } } },
  { k: 'कैसा दिखता है', t: 'scene', bg: 'bg_sunrise', p: { gx: 640, head: 'lead_think', thought: [[0.3, 'मेरा ख़ुशी भरा जीवन…?', 1300, 300]] } },
  { k: 'छोटा सा काम करें', t: 'icon', p: { prop: 'calendar', x: 640, title: 'इस हफ़्ते: एक छोटा काम', side: [['drawer_messy', 1320, 520, 380, 'दराज']], sub: ['दराज', 'सिर्फ़ एक दराज'] } },
  { k: 'ज़मीन पर निकालें', t: 'step', bg: 'bg_floor', p: { n: '1', label: 'सारा सामान ज़मीन पर', gx: 1350, head: 'lead_floor' } },
  { k: 'अपने हाथ में लें और', t: 'step', bg: 'bg_floor', p: { n: '2', label: 'हाथ में लें, पूछें: ख़ुशी?', gx: 1350, head: 'lead_joy' } },
  { k: 'उन्हें धन्यवाद दें और बाहर', t: 'step', bg: 'bg_hall', p: { n: '3', label: 'धन्यवाद, और विदा', gx: 1350, head: 'lead_thanks' } },
  { k: 'कितनी शांति', t: 'scene', bg: 'bg_sunrise', p: { gx: 960, head: 'lead_joy', tags: [['शांति', 'मन की शांति', 960, 170]], props: [['feather', 1450, 400, 150, 0.6], ['joy', 480, 420, 170, 'शांति']] } },
  { k: 'स्वतंत्र हिंदी सारांश', t: 'book', p: { x: 700, sc: 0.95, texts: [[0.5, 'मारी कोंडो की किताब पर आधारित', 1340, 420, 44], [1.5, 'स्वतंत्र हिंदी सारांश', 1340, 540, 44]], tags: [['अनुवाद', 'मूल पुस्तक का अनुवाद नहीं', 1340, 680]] } },
];

function build() {
  // ---------------- INTRO (title, like the cover) ----------------
  {
    const L = layer(0, LEAD + 0.4, 'cut');
    el('div', L.cam, { position: 'absolute', inset: 0, background: PAPERBG });
    camMove(L, { scale: 1.06 }, { scale: 1.0 }, 'power2.out');
    const dr = img(L.cam, 'drawer_neat', 1350, 360, 760);
    TL.fromTo(dr, { y: -700 }, { y: 0, duration: 0.9, ease: 'power3.out' }, 0.1);
    const sh = img(L.cam, 'shirt_coral', 1420, 820, 170);
    TL.fromTo(sh, { y: -600, rotation: 120, autoAlpha: 0 }, { y: 0, rotation: -24, autoAlpha: 1, duration: 0.9, ease: 'bounce.out' }, 0.7);
    const t1 = text(L.cam, 'सफ़ाई का जीवन', 560, 600, { fontSize: '96px', fontFamily: "'Mukta'", fontWeight: 600 });
    const t2 = text(L.cam, 'बदलने वाला जादू', 560, 720, { fontSize: '96px', fontFamily: "'Mukta'", fontWeight: 600 });
    rise(t1, 0.4); rise(t2, 0.6);
    const au = text(L.cam, 'मारी कोंडो', 420, 850, { fontSize: '44px', color: CORAL, fontFamily: "'Mukta'", fontWeight: 600 });
    rise(au, 1.1, { from: 20 });
    const sub = text(L.cam, 'हिंदी सारांश', 1560, 1000, { fontSize: '30px', color: GREY, fontFamily: "'Mukta'" });
    rise(sub, 1.4, { from: 15 });
    const en = text(L.cam, 'The Life-Changing Magic of Tidying Up', 560, 480, { fontSize: '34px', color: GREY, fontFamily: "'Mukta'", fontWeight: 400 });
    rise(en, 1.0, { from: 15 });
  }
  CUR = 0;
  const resolved = SHOTS.map(s => { const i = I(s.k); CUR = i; return Object.assign({ i }, s); });
  resolved.forEach((s, n) => {
    const nx = resolved[n + 1];
    const i1 = nx ? nx.i - 1 : TIMING.length - 1;
    if (s.ch) { chapterCard(s.i, s.ch, n % 2 ? 'wipe' : 'diag'); return; }
    const t0 = TIMING[s.i].start + LEAD - 0.2;
    const t1 = nx ? TIMING[nx.i].start + LEAD - 0.2 : TIMING[i1].end + LEAD + 0.6;
    const bg = s.bg || null;
    const L = layer(t0, t1, s.tr || TRANS[n % TRANS.length], bg);
    if (!bg && !(s.p && s.p.bgc)) el('div', L.cam, { position: 'absolute', inset: 0, background: PAPERBG });
    const sp = { a: t0 + 0.2, b: TIMING[i1].end + LEAD, i0: s.i, i1 };
    const cm = CAMS[n % CAMS.length];
    camMove(L, Object.assign({}, cm[0]), Object.assign({}, cm[1]));
    if (bg) bgDrift(L, n % 2 ? -40 : 40);
    T[s.t](L, sp, s.p || {});
  });
  // outro
  const last = TIMING[TIMING.length - 1];
  const o0 = last.end + LEAD + 0.6;
  const L = layer(o0, o0 + 5, 'iris');
  el('div', L.cam, { position: 'absolute', inset: 0, background: PAPERBG });
  camMove(L, { scale: 1.06 }, { scale: 1.0 });
  const dr = img(L.cam, 'drawer_neat', 1350, 420, 640); pop(dr, o0 + 0.2, { rot: 0 });
  const sh = img(L.cam, 'shirt_coral', 1400, 820, 150);
  TL.fromTo(sh, { y: -500, rotation: 90 }, { y: 0, rotation: -20, duration: 0.9, ease: 'bounce.out', immediateRender: false }, o0 + 0.5); TL.set(sh, { y: -500 }, 0);
  const t1 = text(L.cam, 'जो ख़ुशी दे,', 600, 440, { fontSize: '110px', fontFamily: "'Mukta'", fontWeight: 600 }); rise(t1, o0 + 0.4);
  const t2 = text(L.cam, 'वही रखिए', 600, 580, { fontSize: '120px', color: CORAL, fontFamily: "'Mukta'", fontWeight: 600 }); rise(t2, o0 + 0.8);
  const t3 = text(L.cam, 'धन्यवाद', 600, 760, { fontSize: '60px', color: GREY, fontFamily: "'Mukta'" }); rise(t3, o0 + 1.4);
  window.VIDEO_END = o0 + 5;
  buildSubs(1e9);
}
