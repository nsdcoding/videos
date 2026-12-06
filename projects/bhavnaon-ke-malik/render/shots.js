// Bhavnaon ke Malik (Master Your Emotions) — templates + shot list. Base templates live in base.js.
const PAPERBG = 'radial-gradient(ellipse at 50% 45%, #f8f0de 0%, #f1e5cb 70%, #e8d8b8 100%)';
const MUKTA = { fontFamily: "'Mukta'", fontWeight: 600 };

function chapterCard(i, num, trans = 'wipe') {
  const s = S(i);
  const L = layer(s.a - 0.3, s.next, trans);
  el('div', L.cam, { position: 'absolute', inset: 0, background: BLUE });
  const stripe = el('div', L.cam, { position: 'absolute', inset: 0, background: WOOD, clipPath: 'polygon(0 0, 44% 0, 32% 100%, 0 100%)' });
  TL.fromTo(stripe, { x: -900 }, { x: 0, duration: 0.6, ease: 'power3.out' }, s.a - 0.3);
  const n = text(L.cam, num, 300, 380, { fontSize: '280px', color: INK, fontFamily: "'Rozha One'", fontWeight: 400 });
  pop(n, s.a - 0.1, { rot: -12 });
  const wv = img(L.cam, 'wave', 300, 700, 230); pop(wv, s.a + 0.2, { rot: 14 }); float(wv, s.a, s.next, 6, +num);
  const hd = text(L.cam, s.text, 1290, 540, { fontSize: s.text.length > 22 ? '76px' : '88px', color: PAPER, whiteSpace: 'normal', width: '980px' });
  rise(hd, s.a);
  const u = inkPath(L.cam, 'M880 720 Q1290 742 1700 710', {}, { color: WOOD, width: 9 });
  draw(u, s.a + 0.3, 0.7);
  const lab = text(L.cam, 'अध्याय ' + (+num), 1290, 340, { fontSize: '34px', color: WOOD, fontFamily: "'Mukta'", fontWeight: 700 });
  rise(lab, s.a + 0.15, { from: 20 });
  camMove(L, { scale: 1.0 }, { scale: 1.06 });
  return L;
}

// ---------- helpers ----------
function card(parent, x, y, w, h, css = {}) {
  return box(parent, x, y, Object.assign({ width: w + 'px', height: h + 'px', background: '#fbf5e8', borderRadius: '18px',
    border: `3px solid ${INK}`, boxShadow: '10px 12px 0 rgba(31,52,71,.13)' }, css));
}
function hand(parent, s, x, y, t, css = {}) {    // handwritten-style line that writes itself left to right
  const e = el('div', parent, Object.assign({ position: 'absolute', left: x + 'px', top: y + 'px', whiteSpace: 'nowrap', fontSize: '36px', color: INK, lineHeight: 1.2 }, MUKTA, css));
  e.textContent = s;
  reveal(e, t, 'inset(0 100% 0 0)', 'inset(0 0% 0 0)', Math.min(1.2, 0.25 + s.length * 0.03), 'none');
  return e;
}
function shown(e, t) { TL.set(e, { autoAlpha: 0 }, 0); TL.set(e, { autoAlpha: 1 }, t); }
function bookCover(parent, x, y, sc = 1) {
  const c = box(parent, x, y, { width: '420px', height: '640px', background: PAPER, borderRadius: '6px', overflow: 'hidden',
    boxShadow: '16px 20px 0 rgba(31,52,71,.16), 0 0 0 2px rgba(31,52,71,.15)' });
  gsap.set(c, { scale: sc });
  el('img', c, { position: 'absolute', left: '10px', top: '-10px', width: '400px' }, { src: A('wave') });
  el('div', c, { position: 'absolute', left: 0, right: 0, top: '380px', bottom: 0, background: WOOD });
  el('img', c, { position: 'absolute', left: '190px', top: '250px', height: '150px' }, { src: A('lead') });
  const t = el('div', c, { position: 'absolute', left: '28px', top: '415px', width: '370px', fontSize: '44px', lineHeight: 1.05, color: INK }); Object.assign(t.style, MUKTA);
  t.innerHTML = 'अपनी भावनाओं के<br>मालिक बनिए';
  const a = el('div', c, { position: 'absolute', left: '28px', top: '525px', fontSize: '26px', color: BLUED }); Object.assign(a.style, MUKTA);
  a.textContent = 'टीबो म्यूरिस';
  const h = el('div', c, { position: 'absolute', right: '22px', bottom: '18px', fontFamily: "'Mukta'", fontSize: '18px', color: INK });
  h.textContent = 'हिंदी सारांश';
  return c;
}
T.book = (L, sp, p) => {
  const c = bookCover(L.cam, p.x || 700, 520, p.sc || 1); pop(c, sp.a + 0.2, { rot: -10 }); float(c, sp.a, L.t1, 5, 3);
  deco(L, sp, Object.assign({}, p, { title: null }));
};

// numbered step card that slides in over the start of a scene, then slides away
function stepPanel(L, sp, p) {
  const pan = el('div', L.cam, { position: 'absolute', left: 0, top: 0, width: '700px', height: '1080px', background: 'rgba(29,76,107,.96)', zIndex: 60 });
  TL.set(pan, { x: -720 }, 0);
  TL.fromTo(pan, { x: -720 }, { x: 0, duration: 0.5, ease: 'power3.out', immediateRender: false }, sp.a + 0.05);
  const tOut = Math.max(sp.a + 2.6, Math.min(sp.a + 3.4, sp.end - 1.2));
  TL.to(pan, { x: -720, duration: 0.5, ease: 'power3.in' }, tOut);
  const ring = box(pan, 350, 360, { width: '300px', height: '300px', borderRadius: '50%', border: `10px solid ${WOOD}` });
  const n = text(pan, p.n, 350, 380, { fontSize: '230px', color: WOOD, fontFamily: "'Rozha One'", fontWeight: 400 });
  pop(ring, sp.a + 0.25); pop(n, sp.a + 0.4, { rot: -20 });
  const lb = text(pan, p.label, 350, 680, { fontSize: '58px', color: PAPER, whiteSpace: 'normal', width: '580px' }); rise(lb, sp.a + 0.55);
}

// ---------- new templates ----------
// flow of cards joined by + / → with an optional result card; p.fix replaces labels with remedies
T.flow = (L, sp, p) => {
  const C = L.cam;
  if (p.title) { const e = text(C, p.title, 960, 140, { fontSize: '60px' }); rise(e, sp.a + 0.1); }
  const all = p.items.concat(p.res ? [p.res] : []);
  const n = all.length, gap = 420, x0 = 960 - (n - 1) * gap / 2;
  const t0 = Math.min(WT(sp, p.at), sp.a + 0.5);
  all.forEach(([lab, im], k) => {
    const isRes = p.res && k === n - 1;
    const x = x0 + k * gap, t = isRes ? WT(sp, p.resAt !== undefined ? p.resAt : p.at) + (p.resAt !== undefined ? 0 : n * 0.45) : t0 + k * 0.45;
    const c = card(C, x, 520, 310, 380, { background: isRes ? BLUE : '#fbf5e8', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '18px' });
    el('img', c, { maxWidth: '200px', maxHeight: '200px' }, { src: A(im) });
    const lb = el('div', c, { fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: '44px', color: isRes ? PAPER : INK });
    lb.textContent = lab;
    TL.set(c, { autoAlpha: 0 }, 0);
    TL.fromTo(c, { y: 80, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: 'back.out(1.6)', immediateRender: false }, t);
    if (k > 0) { const op = text(C, isRes ? '=' : (p.op || '+'), x - gap / 2, 520, { fontSize: '90px', color: CORAL, fontFamily: "'Rozha One'", fontWeight: 400 }); pop(op, t - 0.1); }
    if (p.hi === k) { TL.to(c, { scale: 1.12, duration: 0.4, ease: 'back.out(3)' }, t + 0.6); TL.to(c, { borderColor: CORAL, borderWidth: '6px', duration: 0.2 }, t + 0.6); }
    if (p.fix && p.fix[k]) {
      const [w, s] = p.fix[k], tf = WT(sp, w);
      const tg = tag(C, s, x, 790, { fontSize: '36px', background: SAGE }); pop(tg, tf);
      check(C, x + 120, 360, 1.0, tf + 0.2, SAGED);
    }
  });
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// one event, several meanings branching out
T.split = (L, sp, p) => {
  const C = L.cam;
  const ev = card(C, 430, 520, 460, 340, { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px' });
  if (p.img) el('img', ev, { maxWidth: '200px', maxHeight: '170px' }, { src: A(p.img) });
  const et = el('div', ev, { fontSize: '42px', color: INK, textAlign: 'center', padding: '0 20px' }); Object.assign(et.style, MUKTA); et.textContent = p.event;
  pop(ev, sp.a + 0.2, { rot: -4 });
  const ys = [270, 520, 770];
  p.items.forEach(([w, s], k) => {
    const t = WT(sp, w);
    arrow(C, 680, 520, 1040, ys[k], t - 0.4, { color: GREY, width: 7, dur: 0.35, bend: (k - 1) * -0.08 });
    const e = tag(C, s, 1390, ys[k], { fontSize: '40px', background: k === 1 ? WOOD : k === 2 ? SAGE : PAPER }); pop(e, t);
  });
  if (p.end) { const e = stamp(C, p.end[1], 960, 120, WT(sp, p.end[0]), 64); }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// a footpath that gets deeper with every repetition
T.path = (L, sp, p) => {
  const C = L.cam;
  const d = 'M200 980 C 600 900, 520 640, 900 600 S 1400 420, 1760 300';
  const base = inkPath(C, d, {}, { color: '#c9b48a', width: 6 }); draw(base, sp.a + 0.2, 1.0);
  const widths = [22, 44, 72], cols = ['#c9a25e', '#b8894a', '#9c7038'];
  (p.at || []).forEach((w, k) => {
    const t = WT(sp, w);
    const pp = inkPath(C, d, {}, { color: cols[k], width: widths[k] }); draw(pp, t, 1.0);
    const e = tag(C, ['×1', '×10', '×100'][k], 360 + k * 420, 220 + k * 0, { fontSize: '46px', background: k === 2 ? CORAL : PAPER, color: k === 2 ? PAPER : INK }); pop(e, t + 0.4);
  });
  if (p.label) { const e = tag(C, p.label[1], 1350, 760, { fontSize: '42px', background: WOOD }); pop(e, WT(sp, p.label[0])); }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// two-column page: what a camera saw vs the story I added
T.twocol = (L, sp, p) => {
  const C = L.cam;
  const pg = card(C, 960, 500, 1360, 700, { background: '#fffaf0', overflow: 'hidden' });
  const R = el('div', pg, { position: 'absolute', left: '680px', top: 0, width: '680px', height: '700px', background: 'rgba(208,130,42,0)' });
  el('div', pg, { position: 'absolute', left: '678px', top: '30px', width: '4px', height: '640px', background: INK });
  const pre = p.pre ? sp.a + 0.15 : null;
  const t0 = pre || sp.a + 0.2;
  pop(pg, sp.a + 0.1, { rot: 0 });
  const h1 = el('div', pg, { position: 'absolute', left: '40px', top: '30px', fontSize: '40px', color: BLUE }); Object.assign(h1.style, MUKTA); h1.textContent = 'जो हुआ (कैमरा)';
  const h2 = el('div', pg, { position: 'absolute', left: '720px', top: '30px', fontSize: '40px', color: CORAL }); Object.assign(h2.style, MUKTA); h2.textContent = 'जो मैंने जोड़ा';
  el('img', pg, { position: 'absolute', left: '540px', top: '18px', width: '100px' }, { src: A('camera') });
  el('img', pg, { position: 'absolute', left: '1230px', top: '18px', width: '100px' }, { src: A('brain') });
  const tl = (w, k) => pre ? pre + k * 0.12 : (w === null ? t0 : WT(sp, w));
  (p.left || []).forEach(([w, s], k) => hand(pg, s, 40, 130 + k * 82, tl(w, k), { fontSize: '38px' }));
  (p.right || []).forEach(([w, s], k) => {
    const e = hand(pg, s, 720, 130 + k * 82, tl(w, k + 2), { fontSize: '38px', color: '#8a4f12' });
    if (p.ask) { const q = text(pg, '?', 1320, 160 + k * 82, { fontSize: '54px', color: CORAL }); pop(q, WT(sp, p.ask) + k * 0.2); }
  });
  if (p.grow) {
    const tg = WT(sp, p.grow);
    for (let k = 0; k < 6; k++) {
      const y = 400 + k * 50, len = 420 + rnd(k + 5) * 160;
      const s = inkPath(pg, `M720 ${y} q ${len / 6} -10 ${len / 3} 0 t ${len / 3} 0 t ${len / 3} 0`, {}, { color: '#b77a3a', width: 4 });
      draw(s, tg + k * 0.18, 0.4);
    }
    const a = tag(C, 'दो पंक्तियाँ', 620, 900, { fontSize: '36px', background: SAGE }); pop(a, tg - 0.6);
    const b = tag(C, 'आधा पन्ना!', 1300, 900, { fontSize: '36px', background: WOOD }); pop(b, tg + 0.4);
  }
  if (p.hiR) { const t = WT(sp, p.hiR); TL.to(R, { backgroundColor: 'rgba(208,130,42,.18)', duration: 0.5 }, t);
    const st = img(C, 'storm', 1450, 150, 190); pop(st, t + 0.2); float(st, t, L.t1, 6, 2); }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// breathing circle: short inhale, long exhale
T.breath = (L, sp, p) => {
  const C = L.cam;
  mkGuy(L, sp, Object.assign({ head: 'lead_calm' }, p), 470, 1010, 1.0);
  const ring = box(C, 1250, 480, { width: '560px', height: '560px', borderRadius: '50%', background: 'radial-gradient(circle, #cfe2ec 0%, #a7c7d8 70%, #8db6cc 100%)', border: `6px solid ${BLUE}` });
  const lab = text(C, '', 1250, 480, Object.assign({ fontSize: '56px', color: BLUED }, MUKTA));
  pop(ring, sp.a + 0.2);
  const IN = 3, OUT = 5, t0 = sp.a + 0.5;
  HOOKS.push(t => { if (t < sp.a - 1 || t > L.t1 + 1) return;
    const k = ((t - t0) % (IN + OUT) + (IN + OUT)) % (IN + OUT);
    const v = k < IN ? 0.55 + 0.45 * Math.sin(k / IN * Math.PI / 2) : 1 - 0.45 * (1 - Math.cos((k - IN) / OUT * Math.PI)) / 2 * 1;
    gsap.set(ring, { scale: v });
    const s = t < t0 ? '' : k < IN ? 'साँस लें…' : 'धीरे… छोड़ें';
    if (lab.textContent !== s) lab.textContent = s; });
  deco(L, sp, Object.assign({}, p, { title: null, head: null }));
};
// countdown ring
T.clock = (L, sp, p) => {
  const C = L.cam;
  const cx = p.cx || 1220, cy = 470, r = 230;
  const sv = el('svg', C, { position: 'absolute', left: (cx - r - 20) + 'px', top: (cy - r - 20) + 'px', width: (2 * r + 40) + 'px', height: (2 * r + 40) + 'px', overflow: 'visible' }, { viewBox: `0 0 ${2 * r + 40} ${2 * r + 40}` });
  sv.innerHTML = `<circle cx="${r + 20}" cy="${r + 20}" r="${r}" fill="#fbf5e8" stroke="${INK}" stroke-width="6"/>
    <circle cx="${r + 20}" cy="${r + 20}" r="${r - 26}" fill="none" stroke="${CORAL}" stroke-width="30" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" transform="rotate(-90 ${r + 20} ${r + 20})"/>`;
  const arc = sv.lastElementChild;
  pop(sv, sp.a + 0.2, { rot: 0 });
  const num = text(C, '20:00', cx, cy, { fontSize: '110px', color: INK, fontFamily: "'Rozha One'", fontWeight: 400 });
  pop(num, sp.a + 0.3);
  const t0 = sp.a + 0.6, t1 = L.t1;
  HOOKS.push(t => { if (t < sp.a - 1 || t > L.t1 + 1) return;
    const k = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
    arc.setAttribute('stroke-dashoffset', String(k));
    const m = 20 * (1 - k), mm = Math.floor(m), ss = Math.floor((m - mm) * 60);
    const s = `${mm}:${String(ss).padStart(2, '0')}`; if (num.textContent !== s) num.textContent = s; });
  if (p.label) { const e = tag(C, p.label[1], cx, 810, { fontSize: '42px', background: WOOD }); pop(e, WT(sp, p.label[0])); }
  if (p.gx) mkGuy(L, sp, p, p.gx, 1010, 1.0);
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// emotion spreading in rings to the people around
T.ripple = (L, sp, p) => {
  const C = L.cam;
  const cx = 960, cy = 640;
  const rings = [0, 1, 2].map(k => box(C, cx, cy, { width: '300px', height: '300px', borderRadius: '50%', border: `8px solid ${CORAL}` }));
  const t0 = WT(sp, p.at);
  HOOKS.push(t => { if (t < sp.a - 1 || t > L.t1 + 1) return;
    rings.forEach((r, k) => { const ph = ((t - t0) / 2.4 + k / 3) % 1;
      gsap.set(r, { scale: t < t0 ? 0 : 0.5 + ph * 4.2, opacity: t < t0 ? 0 : (1 - ph) * 0.8 }); }); });
  const g = Guy(C, cx, 1010, 0.95, { head: p.center || 'lead_angry' });
  TL.fromTo(g.g, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.5, immediateRender: false }, sp.a + 0.2);
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// 30-day plan: four week cards, one highlighted, details below
const WEEKS = [['निगरानी', 'clipboard'], ['तथ्य बनाम कहानी', 'twocol'], ['नींव', 'bed'], ['नरमी और छोड़ना', 'heart']];
T.weeks = (L, sp, p) => {
  const C = L.cam;
  const ttl = text(C, 'तीस दिन का ख़ाका', 960, 95, { fontSize: '54px' }); rise(ttl, sp.a + 0.1);
  WEEKS.forEach(([lab, im], k) => {
    const x = 300 + k * 440, on = p.cur === k;
    const c = card(C, x, 330, 380, 300, { background: on ? '#fbf5e8' : '#e9dfca', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', borderColor: on ? CORAL : INK, borderWidth: on ? '6px' : '3px' });
    el('img', c, { maxWidth: '130px', maxHeight: '120px', opacity: on ? 1 : 0.45 }, { src: A(im) });
    const a = el('div', c, { fontSize: '28px', color: on ? CORAL : GREY }); Object.assign(a.style, MUKTA); a.textContent = 'हफ़्ता ' + (k + 1);
    const b = el('div', c, { fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: '36px', color: on ? INK : GREY, textAlign: 'center', lineHeight: 1.1 }); b.textContent = lab;
    TL.set(c, { autoAlpha: 0 }, 0);
    TL.fromTo(c, { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: 'back.out(1.6)', immediateRender: false }, sp.a + 0.2 + k * 0.12);
    if (on) { TL.to(c, { scale: 1.1, duration: 0.4, ease: 'back.out(3)' }, sp.a + 0.9); float(c, sp.a + 1.3, L.t1, 4, k); }
  });
  (p.details || []).forEach(([w, s], k) => { const e = tag(C, s, 960, 600 + k * 95, { fontSize: '38px', background: k % 2 ? SAGE : WOOD }); pop(e, WT(sp, w), { rot: k % 2 ? 4 : -4 }); });
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// iceberg: anger above the water, other feelings beneath
T.layers = (L, sp, p) => {
  const C = L.cam;
  const sea = el('div', C, { position: 'absolute', left: 0, right: 0, top: '470px', bottom: 0, background: 'linear-gradient(#2c6a8e, #1d4c6b)' });
  const wl = inkPath(C, 'M0 470 Q240 450 480 470 T960 470 T1440 470 T1920 470', {}, { color: PAPER, width: 6 }); draw(wl, sp.a + 0.1, 0.8);
  const top = card(C, 960, 290, 380, 240, { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', background: '#fbf5e8' });
  el('img', top, { width: '110px' }, { src: A('fire') });
  const tt = el('div', top, { fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: '56px', color: CORAL }); tt.textContent = 'गुस्सा';
  pop(top, sp.a + 0.2);
  p.items.forEach(([w, s], k) => {
    const e = tag(C, s, 330 + k * 420, 700, { fontSize: '44px', background: SAGE }); pop(e, WT(sp, w));
    float(e, WT(sp, w), L.t1, 5, k);
  });
  if (p.shield) { const t = WT(sp, p.shield); const sh = img(C, 'shield', 700, 290, 200); pop(sh, t);
    const e = tag(C, 'कवच', 1300, 290, { fontSize: '44px', background: WOOD }); pop(e, t + 0.3); }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// circle of control: inner (mine) vs outer ring (let go)
T.circle = (L, sp, p) => {
  const C = L.cam;
  const cx = 960, cy = 500;
  const outer = box(C, cx, cy, { width: '820px', height: '820px', borderRadius: '50%', background: '#ece0c6', border: `4px dashed ${GREY}` });
  const inner = box(C, cx, cy, { width: '440px', height: '440px', borderRadius: '50%', background: SAGE, border: `6px solid ${BLUE}` });
  pop(outer, sp.a + 0.2); pop(inner, sp.a + 0.4);
  const it = text(C, p.innerTitle || 'मेरे हाथ में', cx, cy - 150, Object.assign({ fontSize: '38px', color: BLUED }, MUKTA)); rise(it, sp.a + 0.5);
  const ot = text(C, p.outerTitle || 'मेरे हाथ में नहीं', cx, cy - 355, Object.assign({ fontSize: '34px', color: GREY }, MUKTA)); rise(ot, sp.a + 0.6);
  (p.inner || []).forEach(([w, s], k) => { const e = tag(C, s, cx, cy - 60 + k * 80, { fontSize: '36px', background: PAPER }); pop(e, WT(sp, w)); });
  const pos = [[cx - 330, cy - 60], [cx + 330, cy - 60], [cx - 300, cy + 200], [cx + 300, cy + 200]];
  (p.outer || []).forEach(([w, s], k) => { const [x, y] = pos[k]; const e = tag(C, s, x, y, { fontSize: '32px', background: '#e9dfca', color: GREY }); pop(e, WT(sp, w));
    if (p.letgo) TL.to(e, { y: 60, autoAlpha: 0.35, duration: 0.8 }, WT(sp, p.letgo) + k * 0.1); });
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// identity on one pillar vs many
T.pillars = (L, sp, p) => {
  const C = L.cam;
  const mk = (x, labels, pose, t, shaky) => {
    const g = el('div', C, { position: 'absolute', left: (x - 240) + 'px', top: '120px', width: '480px', height: '760px', transformOrigin: '50% 100%' });
    const plat = el('div', g, { position: 'absolute', left: '20px', top: '290px', width: '440px', height: '30px', background: WOODD, border: `3px solid ${INK}`, borderRadius: '8px', transformOrigin: '50% 100%' });
    const fig = el('img', plat, { position: 'absolute', left: '170px', bottom: '30px', height: '270px' }, { src: A(pose) });
    const n = labels.length, pw = n === 1 ? 110 : 70, span = n === 1 ? 0 : 360;
    labels.forEach((s, k) => {
      const px = 240 + (n === 1 ? 0 : -span / 2 + k * span / (n - 1));
      const pl = el('div', g, { position: 'absolute', left: (px - pw / 2) + 'px', top: '325px', width: pw + 'px', height: '420px', background: '#fbf5e8', border: `3px solid ${INK}`, borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' });
      const lb = el('div', pl, { transform: 'rotate(-90deg)', whiteSpace: 'nowrap', fontSize: '32px', color: INK }); Object.assign(lb.style, MUKTA); lb.textContent = s;
      TL.set(pl, { autoAlpha: 0 }, 0); TL.fromTo(pl, { scaleY: 0, autoAlpha: 1 }, { scaleY: 1, duration: 0.4, ease: 'back.out(1.5)', immediateRender: false }, t + k * 0.12);
      pl.style.transformOrigin = '50% 100%';
    });
    pop(plat, t + 0.5, { rot: 0 });
    return plat;
  };
  const a = mk(520, ['काम'], 'lead_happy', sp.a + 0.2), b = mk(1400, ['काम', 'परिवार', 'दोस्त', 'शौक़', 'सेहत'], 'lead_calm', WT(sp, p.manyAt || 0.8));
  if (p.shake) { const t = WT(sp, p.shake);
    TL.to(a, { rotation: 14, x: 40, duration: 0.8, ease: 'elastic.out(1,0.4)' }, t);
    cross(C, 520, 980 - 80, 1.2, t + 0.4); check(C, 1400, 900, 1.2, t + 0.6, SAGED);
    const e = stamp(C, 'हर झटका = अस्तित्व का झटका', 520, 160, t + 0.3, 40); }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// notebook with lines appearing
T.jot = (L, sp, p) => {
  const C = L.cam;
  const nx = p.gx ? 1180 : 960;
  const nb = card(C, nx, 480, 780, 640, { background: 'repeating-linear-gradient(#fffaf0 0 62px, #c9d8e2 62px 64px)', borderLeft: `14px solid ${CORAL}` });
  pop(nb, sp.a + 0.15, { rot: -3 });
  if (p.title) { const e = el('div', nb, { position: 'absolute', left: '40px', top: '18px', fontSize: '40px', color: BLUE }); Object.assign(e.style, MUKTA); e.textContent = p.title; }
  (p.items || []).forEach(([w, s], k) => hand(nb, s, 50, 100 + k * 64 * 1.5, WT(sp, w), { fontSize: '38px' }));
  if (p.gx) mkGuy(L, sp, p, p.gx, 1010, 1.0);
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// an emotion and the message it carries
T.msg = (L, sp, p) => {
  const C = L.cam;
  const fig = person(C, p.pose, 380, 1000, 600, 2); rise(fig, sp.a + 0.15);
  const et = tag(C, p.emo, 380, 200, { fontSize: '56px', background: CORAL, color: PAPER }); pop(et, sp.a + 0.3);
  const env = img(C, 'envelope', 640, 520, 150);
  const t = Math.min(WT(sp, p.at), sp.a + 0.6);
  TL.set(env, { autoAlpha: 0 }, 0);
  TL.fromTo(env, { x: 0, autoAlpha: 1, rotation: -10 }, { x: 360, rotation: 8, duration: 0.8, ease: 'power2.inOut', immediateRender: false }, t);
  TL.to(env, { autoAlpha: 0, scale: 0.5, duration: 0.2 }, t + 0.8);
  const c = card(C, 1380, 500, 760, 420, { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px' });
  if (p.icon) el('img', c, { maxWidth: '170px', maxHeight: '150px' }, { src: A(p.icon) });
  const mt = el('div', c, { fontSize: '48px', color: INK, textAlign: 'center', padding: '0 40px', lineHeight: 1.2 }); Object.assign(mt.style, MUKTA); mt.textContent = p.meaning;
  const lab = text(C, 'संदेश:', 1380, 240, Object.assign({ fontSize: '38px', color: BLUE }, MUKTA));
  shown(lab, t + 0.7); pop(c, t + 0.8, { rot: 3 });
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// before → after background swap
T.flip = (L, sp, p) => {
  const C = L.cam;
  const b2 = el('img', C, { position: 'absolute', left: '-4%', top: '-4%', width: '108%', height: '108%', objectFit: 'cover' }, { src: A(p.bg2) });
  const t = WT(sp, p.at);
  reveal(b2, t, 'circle(0% at 50% 55%)', 'circle(85% at 50% 55%)', 1.0);
  if (p.before) { const e = tag(C, p.before, 960, 110, { fontSize: '38px', background: GREY }); pop(e, sp.a + 0.3); TL.to(e, { autoAlpha: 0, duration: 0.2 }, t); }
  if (p.after) { const e = tag(C, p.after, 960, 110, { fontSize: '38px', background: SAGE }); pop(e, t + 0.6); }
  if (p.guy !== false && p.gx) mkGuy(L, sp, p, p.gx, 1010, p.gs || 1.05);
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// horizontal meter: fills from p.from to p.to (0..1) at p.at
T.meter = (L, sp, p) => {
  const C = L.cam;
  const ttl = text(C, p.title, 960, 300, { fontSize: '66px' }); rise(ttl, sp.a + 0.1);
  const fr = box(C, 960, 520, { width: '1000px', height: '110px', borderRadius: '55px', border: `5px solid ${INK}`, background: '#fbf5e8', overflow: 'hidden' });
  const fill = el('div', fr, { position: 'absolute', left: 0, top: 0, bottom: 0, width: (p.from * 100) + '%', background: p.color || (p.to < p.from ? CORAL : BLUE) });
  pop(fr, sp.a + 0.2);
  TL.to(fill, { width: (p.to * 100) + '%', duration: p.dur || 1.6, ease: 'power2.inOut' }, WT(sp, p.at));
  if (p.icon) { const e = img(C, p.icon, 300, 520, 200); pop(e, sp.a + 0.3); float(e, sp.a, L.t1, 5, 2); }
  if (p.sub) { const e = tag(C, p.sub[1], 960, 720, { fontSize: '42px', background: WOOD }); pop(e, WT(sp, p.sub[0])); }
  deco(L, sp, Object.assign({}, p, { title: null }));
};
// big number that counts up
T.counter = (L, sp, p) => {
  const C = L.cam;
  const n = text(C, '0', 960, 450, { fontSize: '260px', color: CORAL, fontFamily: "'Rozha One'", fontWeight: 400 });
  pop(n, sp.a + 0.2);
  const t0 = sp.a + 0.3, t1 = t0 + (p.dur || 2.6);
  HOOKS.push(t => { if (t < t0 - 0.5 || t > L.t1 + 1) return; const k = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
    const s = (p.pre || '') + Math.round(p.to * (1 - Math.pow(1 - k, 3))).toLocaleString('en-IN') + (k >= 1 && p.plus !== false ? '+' : '');
    if (n.textContent !== s) n.textContent = s; });
  const lb = text(C, p.label, 960, 700, { fontSize: '56px' }); rise(lb, sp.a + 0.6);
  (p.icons || []).forEach((im, k) => { const e = img(C, im, 300 + k * 1320, 480, 200); pop(e, sp.a + 0.5 + k * 0.2); float(e, sp.a, L.t1, 6, k); });
  deco(L, sp, Object.assign({}, p, { title: null }));
};

// ---------- shot list ----------
// k: substring of the sentence the shot starts on. Words (w) are spoken cues inside the shot's span (numbers = seconds after start).
const SHOTS = [
  // 1 — emotions don't come from outside
  { k: 'भावनाएँ बाहर से नहीं आतीं', ch: '01' },
  { k: 'हम मानकर चलते', t: 'scene', bg: 'bg_home', p: { gx: 560, thought: [[0.3, 'भावनाएँ बस हो जाती हैं…', 1260, 240]], heads: [['गुस्सा', 'lead_angry'], ['दुख', 'lead_sad']], props: [['bubble_angry', 1150, 520, 220, 'कहा'], ['heart_broken', 1450, 520, 220, 'दुख'], ['storm', 1300, 780, 300, 'बारिश']] } },
  { k: 'पूरा तर्क इसके', t: 'book', p: { x: 640, tags: [['ख़िलाफ़', 'पर किताब कहती है: नहीं!', 1350, 560]], texts: [[0.2, 'टीबो म्यूरिस', 1350, 400, 64, CORAL]] } },
  { k: 'घटना और भावना के बीच', t: 'flow', p: { title: 'बीच में हमेशा कुछ है', at: 'घटना', op: '→', items: [['घटना', 'lightning'], ['व्याख्या', 'magnifier'], ['भावना', 'wave']], hi: 1 } },
  { k: 'वही घटना दो लोगों', t: 'compare', p: { head: [0, 'एक ही घटना'], left: { title: 'पहला व्यक्ति', guy: { head: 'lead_angry' }, note: 'गुस्सा' }, right: { title: 'दूसरा व्यक्ति', person: 'friend', h: 540, at: 'दोनों', note: 'शांत' }, footer: ['अर्थ', 'अलग अर्थ → अलग भावना'] } },
  { k: 'यह बात कठोर', t: 'scene', bg: 'bg_home', p: { gx: 560, head: 'lead_hurt', thought: [[0.4, 'तो क्या ग़लती मेरी है?', 1250, 300]] } },
  { k: 'दुख नक़ली है', t: 'big', p: { lines: [[0, 'आपका दुख नक़ली नहीं', 84, INK], ['ग़लती', 'आपकी ग़लती भी नहीं', 84, BLUE]], prop: ['heart', 1600, 520, 220, 0.3] } },
  { k: 'उस दुख के बनने में', t: 'scene', bg: 'bg_morning', p: { gx: 560, head: 'lead_calm', tags: [['हिस्सा', 'एक हिस्सा आपके भीतर है', 1300, 260], ['काम', 'उस पर काम हो सकता है', 1300, 720]], props: [['key', 1300, 490, 220, 'भीतर']] } },
  { k: 'किताब छोटी है', t: 'icon', p: { prop: 'notebook', x: 700, w: 360, title: 'छोटी किताब', side: [['clipboard', 1300, 500, 280, 'व्यावहारिक']], sub: ['अभ्यासों', 'ज़ोर: व्यावहारिक अभ्यास'] } },
  { k: 'उनका दावा भी विनम्र', t: 'compare', p: { left: { title: 'पूरा नियंत्रण', prop: 'crown', w: 260, mark: 'cross', markAt: 'नियंत्रण' }, right: { title: 'भावनाओं से नया रिश्ता', prop: 'heart', w: 240, at: 'रिश्ता', mark: 'check' }, footer: ['काफ़ी', 'और वही काफ़ी है'] } },

  // 2 — how an emotion forms
  { k: 'भावना बनती कैसे है', ch: '02' },
  { k: 'सादा सूत्र', t: 'flow', p: { title: 'म्यूरिस का सूत्र', at: 'तीन', items: [['व्याख्या', 'magnifier'], ['पहचान', 'mirror'], ['दोहराव', 'rewind']], res: ['भावना', 'wave'] } },
  { k: 'पहली, व्याख्या', t: 'step', bg: 'bg_street', p: { n: '1', label: 'व्याख्या', gx: 1450, head: 'lead_think' } },
  { k: 'कोई घटना घटती', t: 'scene', bg: 'bg_street', p: { gx: 560, cast: [['friend', 1420, 620, 0.1]], thought: [['अर्थ', 'इसका मतलब…?', 1000, 260]] } },
  { k: 'नमस्ते नहीं की', t: 'split', p: { event: 'किसी ने नमस्ते नहीं की', img: 'friend', items: [['देखा', 'उसने देखा नहीं'], ['नाराज़', 'वह नाराज़ है'], ['लायक़', 'मैं उसके लायक़ नहीं']], end: ['अर्थ तीन', 'घटना एक, अर्थ तीन'] } },
  { k: 'दूसरी, पहचान', t: 'step', bg: 'bg_home', p: { n: '2', label: 'पहचान', gx: 1450, head: 'lead_hurt' } },
  { k: 'अर्थ को अपने साथ', t: 'scene', bg: 'bg_home', p: { gx: 560, head: 'lead_sad', props: [['mirror', 1320, 520, 300, 0.2]], tags: [['विचार', 'सिर्फ़ एक विचार?', 1320, 200], ['आपके बारे', '"मैं ही ऐसा हूँ"', 1320, 820]] } },
  { k: 'तीसरी, दोहराव', t: 'step', bg: 'bg_field', p: { n: '3', label: 'दोहराव', gx: 1450, head: 'lead_think' } },
  { k: 'विचार को बार-बार', t: 'path', bg: 'bg_field', p: { at: ['बार-बार', 'गहरा', 'पगडंडी'], label: ['पगडंडी', 'रास्ता गहरा होता जाता है'] } },
  { k: 'इन तीनों का जोड़', t: 'flow', p: { title: 'तीनों का जोड़', at: 0, items: [['व्याख्या', 'magnifier'], ['पहचान', 'mirror'], ['दोहराव', 'rewind']], res: ['मज़बूत भावना', 'storm'], resAt: 'मज़बूत', tags: [['अपने आप', 'फिर अपने आप उठती है', 960, 860]] } },
  { k: 'यहीं इलाज भी', t: 'big', p: { lines: [[0, 'और यहीं', 90, INK], [0.4, 'इलाज भी छिपा है', 110, BLUE]], prop: ['key', 1560, 500, 220, 0.6] } },
  { k: 'तीनों जगहों पर', t: 'flow', p: { title: 'तीनों जगह दख़ल', at: 0, items: [['व्याख्या', 'magnifier'], ['पहचान', 'mirror'], ['दोहराव', 'rewind']], fix: [['बदली', 'बदलिए'], ['अलग', 'अलग हो जाइए'], ['रोका', 'रोकिए']] } },

  // 3 — emotion vs mood
  { k: 'भावना और मनोदशा में', ch: '03' },
  { k: 'एक ज़रूरी भेद', t: 'compare', p: { head: [0, 'एक ज़रूरी भेद'], left: { title: 'भावना', prop: 'lightning', w: 220, at: 'घटना', note: 'घटना पर, कुछ पल' }, right: { title: 'मनोदशा', prop: 'cloud', w: 300, at: 'पृष्ठभूमि', note: 'घंटों या दिनों तक' } } },
  { k: 'हर घटना का रंग', t: 'icon', p: { prop: 'glasses', w: 460, title: 'मनोदशा = रंगीन चश्मा', sub: ['रंग', 'हर घटना का रंग बदल देती है'] } },
  { k: 'वही टिप्पणी अपमान', t: 'compare', p: { head: [0, 'वही टिप्पणी'], left: { title: 'ख़राब मनोदशा', guy: { head: 'lead_hurt' }, note: 'अपमान!', mark: 'cross' }, right: { title: 'अच्छी मनोदशा', guy: { head: 'lead_happy' }, at: 'अच्छी', note: 'मज़ाक', mark: 'check' } } },
  { k: 'मनोदशा अक्सर शरीर', t: 'big', p: { lines: [[0, 'मनोदशा अक्सर', 80, INK], ['शरीर', 'शरीर से आती है', 110, BLUE], ['विचारों', 'विचारों से नहीं', 60, GREY]], prop: ['battery_low', 1580, 500, 240, 'शरीर'] } },
  { k: 'नींद की कमी', t: 'list', p: { title: 'शरीर के कारण', items: [['नींद', 'नींद की कमी', 'bed'], ['भूख', 'भूख', 'plate'], ['थकान', 'थकान', 'battery_low'], ['बैठे', 'बहुत देर बैठे रहना', 'screen']] } },
  { k: 'कारण भीतर ढूँढ़ते', t: 'scene', bg: 'bg_room_dark', p: { gx: 560, head: 'lead_think', thought: [['कहानी', 'ज़रूर मुझमें ही कुछ गड़बड़ है…', 1240, 280]], stamp: ['बाहर', 'कारण बाहर था!', 1250, 620, 70] } },
  { k: 'सादा नियम देते', t: 'icon', p: { prop: 'clipboard', w: 300, title: 'सादा नियम', sub: ['भारी', 'मन भारी? पहले चार चीज़ें जाँचिए'], checks: [['चार', 1230, 420]] } },
  { k: 'कितना सोए', t: 'list', p: { title: 'चार जाँच', items: [['सोए', 'कितना सोए?', 'bed'], ['खाया', 'कब खाया?', 'plate'], ['चले', 'कितना चले?', 'shoes'], ['स्क्रीन', 'स्क्रीन पर कितनी देर?', 'phone_social']] } },
  { k: 'इनमें से कोई एक ठीक', t: 'flip', bg: 'bg_room_dark', p: { bg2: 'bg_room_bright', at: 'बदल', gx: 560, head: 'lead_sad', heads: [['बदल', 'lead_happy']], before: 'भारी मन', after: 'मनोदशा बदली', tags: [['ग़ायब', 'बड़ी समस्या… ग़ायब!', 1300, 300]] } },

  // 4 — negativity bias
  { k: 'दिमाग़ का नकारात्मक', ch: '04' },
  { k: 'ज़िंदा रहने के लिए', t: 'compare', p: { head: [0, 'दिमाग़ बना है…'], left: { title: 'ख़ुश रहने के लिए', prop: 'heart', w: 220, mark: 'cross' }, right: { title: 'ज़िंदा रहने के लिए', prop: 'shield', w: 260, at: 'ज़िंदा', mark: 'check' } } },
  { k: 'बराबर वज़न नहीं', t: 'balance', p: { title: 'बराबर वज़न नहीं', left: '10 तारीफ़ें', right: '1 आलोचना', tiltAt: 'याद', tiltDir: 'right' } },
  { k: 'व्यक्तिगत कमज़ोरी नहीं', t: 'icon', p: { prop: 'brain', x: 700, w: 300, title: 'कमज़ोरी नहीं — पुराना सुरक्षा-तंत्र', side: [['shield', 1250, 490, 240, 'सुरक्षा']], sub: ['जानलेवा', 'ख़तरा भूलना = जानलेवा'] } },
  { k: 'ख़तरे की कहानियाँ', t: 'scene', bg: 'bg_night', p: { gx: 560, head: 'lead_anxious', thought: [[0.3, 'अगर नौकरी चली गई तो…?', 1250, 250], ['चाहे', 'अगर कोई बीमार हुआ तो…?', 1300, 430]], props: [['storm', 1300, 680, 260, 'कहानियाँ']] } },
  { k: 'ज़्यादातर चिंताएँ', t: 'meter', p: { title: 'चिंताएँ जो सच हुईं', from: 0, to: 0.08, at: 0.4, icon: 'hourglass', color: BLUE, sub: ['तकलीफ़', 'पर तकलीफ़ पूरी!'] } },
  { k: 'संतुलित करने के दो', t: 'step', bg: 'bg_park', p: { n: '1', label: 'अच्छे पल पर जानबूझकर रुकिए', gx: 1450, head: 'lead_calm' } },
  { k: 'जब कुछ अच्छा हो', t: 'scene', bg: 'bg_morning', p: { gx: 560, head: 'lead_calm', props: [['tea', 1250, 600, 220, 0.3], ['sun', 1500, 300, 220, 'महसूस']], tags: [['महसूस', 'कुछ पल महसूस कीजिए', 1300, 820]], texts: [['दर्ज', '♥', 1050, 380, 100]] } },
  { k: 'दूसरा, कृतज्ञता का', t: 'step', bg: 'bg_desk', p: { n: '2', label: 'कृतज्ञता का अभ्यास', gx: 1450, head: 'lead_write' } },
  { k: 'रोज़ रात तीन', t: 'jot', p: { title: 'आज क्या ठीक रहा?', gx: 420, head: 'lead_write', items: [['तीन', '1. सुबह की चाय', ], ['ठोस', '2. दोस्त का फ़ोन'], ['ठीक', '3. काम समय पर पूरा']] } },
  { k: 'भावुक बात नहीं', t: 'icon', p: { prop: 'compass', w: 320, title: 'ध्यान की दिशा उलटिए', sub: ['मापा', 'कई अध्ययनों में मापा गया'], checks: [['मापा', 1260, 420]] } },

  // 5 — emotion is a messenger
  { k: 'भावना एक संदेशवाहक', ch: '05' },
  { k: 'दुश्मन नहीं मानते', t: 'compare', p: { left: { title: 'दुश्मन', prop: 'fire', w: 200, mark: 'cross' }, right: { title: 'जानकारी', prop: 'pigeon', w: 280, at: 'जानकारी', mark: 'check' } } },
  { k: 'कुछ बता रही होती', t: 'scene', bg: 'bg_home', p: { gx: 560, props: [['pigeon', 1250, 400, 260, 0.3], ['envelope', 1500, 640, 150, 'सुने']], tags: [['दबा', 'दबाया → और मज़बूत', 1300, 820]] } },
  { k: 'गुस्सा आमतौर', t: 'msg', p: { pose: 'lead_angry', emo: 'गुस्सा', at: 'बताता', icon: 'fence', meaning: 'कोई सीमा लाँघी गई, या अन्याय हुआ' } },
  { k: 'डर यह बताता', t: 'msg', p: { pose: 'lead_anxious', emo: 'डर', at: 'बताता', icon: 'shield', meaning: 'कुछ मूल्यवान ख़तरे में है' } },
  { k: 'दुख यह बताता', t: 'msg', p: { pose: 'lead_sad', emo: 'दुख', at: 'बताता', icon: 'hourglass', meaning: 'कुछ खो गया है — समय चाहिए' } },
  { k: 'ईर्ष्या, जो सबसे', t: 'msg', p: { pose: 'lead_jealous', emo: 'ईर्ष्या', at: 'उपयोगी', icon: 'compass', meaning: 'आप असल में क्या चाहते हैं' } },
  { k: 'अपराधबोध', t: 'msg', p: { pose: 'lead_hurt', emo: 'अपराधबोध', at: 'बताता', icon: 'scale', meaning: 'कर्म और मूल्यों में अंतर आ गया' } },
  { k: 'एक सवाल पूछिए', t: 'big', p: { lines: [[0, 'हर तीव्र भावना से पूछिए:', 60, GREY], ['मुझे', 'यह मुझे किस बारे में', 84, INK], ['बता', 'बता रही है?', 100, BLUE]], prop: ['envelope', 1600, 520, 220, 'सवाल'] } },
  { k: 'कार्रवाई कीजिए।', t: 'scene', bg: 'bg_park', p: { gx: 760, head: 'lead_walk', tags: [['कार्रवाई', 'काम की बात → कार्रवाई', 1350, 250]], checks: [['कार्रवाई', 1700, 250]] } },
  { k: 'भावना का काम पूरा', t: 'meter', p: { title: 'भावना की तीव्रता', from: 0.9, to: 0.18, at: 'पूरा', icon: 'feather', sub: ['हल्की', 'अपने आप हल्की'] } },

  // 6 — story vs fact
  { k: 'कहानी बनाम तथ्य', ch: '06' },
  { k: 'एक बहुत उपयोगी अभ्यास', t: 'compare', p: { head: [0, 'अलग-अलग लिखिए'], left: { title: 'जो हुआ', prop: 'camera', w: 260 }, right: { title: 'जो मैंने जोड़ा', prop: 'brain', w: 240, at: 'जोड़ा' } } },
  { k: 'दो ख़ाने बनाइए', t: 'twocol', p: { left: [['संदेश', 'उसने संदेश का जवाब नहीं दिया।'], ['बैठक', 'बैठक में मेरी बात के बाद'], ['बोला', 'कोई कुछ नहीं बोला।']], right: [['नाराज़', 'वह मुझसे नाराज़ है।'], ['बेवक़ूफ़ी', 'सबको मेरी बात बेवक़ूफ़ी लगी।'], ['गंभीरता', 'मुझे कोई गंभीरता से नहीं लेता।']] } },
  { k: 'पहला ख़ाना आमतौर', t: 'twocol', p: { pre: true, grow: 'आधे', left: [[null, 'उसने संदेश का जवाब नहीं दिया।'], [null, 'बैठक में मेरी बात के बाद'], [null, 'कोई कुछ नहीं बोला।']], right: [[null, 'वह मुझसे नाराज़ है।'], [null, 'सबको मेरी बात बेवक़ूफ़ी लगी।'], [null, 'मुझे कोई गंभीरता से नहीं लेता।']] } },
  { k: 'सारी तकलीफ़ दूसरे', t: 'twocol', p: { pre: true, hiR: 'तकलीफ़', left: [[null, 'उसने संदेश का जवाब नहीं दिया।'], [null, 'बैठक में मेरी बात के बाद'], [null, 'कोई कुछ नहीं बोला।']], right: [[null, 'वह मुझसे नाराज़ है।'], [null, 'सबको मेरी बात बेवक़ूफ़ी लगी।'], [null, 'मुझे कोई गंभीरता से नहीं लेता।']] } },
  { k: 'तीसरा क़दम', t: 'twocol', p: { pre: true, ask: 'पंक्ति', left: [[null, 'उसने संदेश का जवाब नहीं दिया।'], [null, 'बैठक में मेरी बात के बाद'], [null, 'कोई कुछ नहीं बोला।']], right: [[null, 'वह मुझसे नाराज़ है।'], [null, 'सबको मेरी बात बेवक़ूफ़ी लगी।'], [null, 'मुझे कोई गंभीरता से नहीं लेता।']], stamp: ['सौ', '100% सच?', 960, 900, 56] } },
  { k: 'किसी दोस्त के साथ हुई', t: 'scene', bg: 'bg_park', p: { gx: 560, head: 'lead_think', cast: [['friend', 1400, 640, 0.1]], bubbles: [['कहता', 'शायद वह व्यस्त था, यार!', 1050, 240]] } },
  { k: 'कम आँकते', t: 'scene', bg: 'bg_desk', p: { gx: 560, head: 'lead_write', tags: [[0.2, 'सादा अभ्यास', 1300, 220], ['धीमा', 'लिखने से विचार धीमा', 1300, 380]], props: [['magnifier', 1300, 640, 240, 'कमज़ोरी']] } },

  // 7 — changing the interpretation
  { k: 'व्याख्या बदलने का', ch: '07' },
  { k: 'सबसे बड़ा औज़ार', t: 'icon', p: { prop: 'key', w: 320, title: 'सबसे बड़ा औज़ार', sub: ['बदलना', 'व्याख्या बदलना'] } },
  { k: 'झूठी सकारात्मकता', t: 'big', p: { lines: [[0, 'मतलब यह नहीं:', 64, GREY], ['झूठी', '"सब बढ़िया है!"', 110, CORAL]], prop: ['mask', 1600, 500, 240, 'झूठी'], crosses: [['सकारात्मकता', 780, 470]] } },
  { k: 'तीन सवाल देते', t: 'step', bg: 'bg_street', p: { n: '1', label: 'और कौन-सी व्याख्या संभव है?', gx: 1450, head: 'lead_think' } },
  { k: 'और भी कारण हो सकते', t: 'compare', p: { left: { title: 'और कारण भी हो सकते हैं?', prop: 'magnifier', w: 240, mark: 'check' }, right: { title: '"सब ठीक है!"', prop: 'mask', w: 240, at: 'सब ठीक', mark: 'cross' }, footer: ['अलग', 'दोनों अलग बातें हैं'] } },
  { k: 'मेरे नियंत्रण में क्या', t: 'step', bg: 'bg_office', p: { n: '2', label: 'मेरे नियंत्रण में क्या है?', gx: 1450, head: 'lead_stop' } },
  { k: 'जो नियंत्रण में है', t: 'circle', p: { inner: [['काम', 'मेरी कोशिश'], ['काम', 'मेरा जवाब']], outer: [[0.4, 'दूसरों की राय'], [0.6, 'मौसम'], [0.8, 'बीता कल'], [1.0, 'भाग्य']], letgo: 'छोड़' } },
  { k: 'पाँच साल बाद', t: 'step', bg: 'bg_mountain', p: { n: '3', label: 'पाँच साल बाद इसका क्या महत्व?', gx: 1450, head: 'lead_think' } },
  { k: 'जवाब कुछ नहीं होता', t: 'meter', p: { title: 'भावना की तीव्रता', from: 0.85, to: 0.22, at: 'घटा', icon: 'telescope', sub: ['कुछ नहीं', 'जवाब: लगभग कुछ नहीं'] } },
  { k: 'चौथा सवाल', t: 'step', bg: 'bg_desk', p: { n: '4', label: 'इसमें से मैं क्या सीख सकता हूँ?', gx: 1450, head: 'lead_write' } },
  { k: 'जायज़ ठहराना नहीं', t: 'compare', p: { left: { title: 'घटना को जायज़ ठहराना', prop: 'scale', w: 240, mark: 'cross' }, right: { title: 'उससे कुछ निकाल लेना', prop: 'sprout', w: 240, at: 'निकाल', mark: 'check' }, footer: ['बेकार', 'ताकि वह बेकार न जाए'] } },

  // 8 — ego and comparison
  { k: 'अहंकार और तुलना', ch: '08' },
  { k: 'जिसे वह अहंकार', t: 'scene', bg: 'bg_home', p: { gx: 560, props: [['mirror', 1250, 520, 280, 'छवि'], ['crown', 1250, 290, 150, 'छवि'], ['battery_low', 1580, 640, 180, 'ऊर्जा']], tags: [['अहंकार', 'अहंकार = अपनी बनाई छवि', 1300, 820]] } },
  { k: 'सबसे साफ़ रूप तुलना', t: 'scene', bg: 'bg_office', p: { gx: 560, head: 'lead_jealous', cast: [['colleague', 1420, 640, 0.1]], tags: [[0.2, 'तुलना', 960, 180]], props: [['scale', 1000, 640, 200, 'दूसरों']] } },
  { k: 'कल संतोष दे रही', t: 'scene', bg: 'bg_office', p: { gx: 560, head: 'lead_happy', heads: [['कम लगने', 'lead_sad']], props: [['trophy', 900, 560, 150, 0.2], ['trophy', 1500, 470, 300, 'आगे']], tags: [['संतोष', 'कल: संतोष', 900, 360], ['आगे', 'आज: कम लगता है', 1500, 220]] } },
  { k: 'सोशल मीडिया', t: 'compare', p: { head: [0, 'सोशल मीडिया'], left: { title: 'मेरा साधारण दिन', prop: 'desk_messy', w: 300 }, right: { title: 'उनका सबसे अच्छा पल', prop: 'phone_social', w: 260, at: 'चुने' }, footer: ['औद्योगिक', 'तुलना: औद्योगिक पैमाने पर'] } },
  { k: 'तुलना बंद करना नहीं', t: 'big', p: { bgc: INK, lines: [[0, 'तुलना बंद करना?', 90, PAPER], ['मुमकिन', 'मुमकिन नहीं', 120, WOOD]] } },
  { k: 'दिशा बदल दीजिए', t: 'compare', p: { left: { title: 'पिछले साल का मैं', guy: { head: 'lead_tired' } }, right: { title: 'आज का मैं', guy: { head: 'lead_happy' }, at: 'पिछले', mark: 'check' }, footer: ['पिछले साल', 'तुलना: ख़ुद से'] } },
  { k: 'पहचान को किसी एक', t: 'pillars', p: { manyAt: 'एक चीज़', shake: 'झटका' } },

  // 9 — letting go of the past
  { k: 'जो बीत गया उसे', ch: '09' },
  { k: 'पुरानी घटना को दोहराने', t: 'scene', bg: 'bg_room_dark', p: { gx: 560, head: 'lead_hurt', props: [['rewind', 1300, 560, 260, 'दोहराने']], thought: [[0.4, 'उस दिन उसने कहा था…', 1250, 260]] } },
  { k: 'बहुत काम की बात', t: 'scene', bg: 'bg_room_dark', p: { gx: 560, head: 'lead_anxious', props: [['rewind', 1150, 420, 200, 'दोबारा'], ['lightning', 1450, 420, 160, 'तनाव']], tags: [['तनाव', 'दोहराना = वही तनाव दोबारा', 1300, 700]] } },
  { k: 'सैकड़ों बार', t: 'counter', p: { to: 100, pre: '×', label: 'एक अपमान — सैकड़ों बार भुगता', icons: ['rewind', 'heart_broken'], texts: [['एक बार', 'असल में: सिर्फ़ एक बार', 960, 860, 40]] } },
  { k: 'भूल जाना नहीं', t: 'big', p: { lines: [[0, 'छोड़ना ≠ भूल जाना', 90, INK], ['ठीक', 'छोड़ना ≠ "जो हुआ ठीक था"', 76, BLUE]], prop: ['feather', 1620, 500, 200, 0.5] } },
  { k: 'दोहराना बंद करना', t: 'scene', bg: 'bg_home', p: { gx: 560, head: 'lead_stop', props: [['rewind', 1250, 460, 220, 0.3], ['weight', 1550, 640, 220, 'क़ीमत']], crosses: [['बंद', 1250, 460]], tags: [['क़ीमत', 'क़ीमत आप चुका रहे हैं', 1300, 820]] } },
  { k: 'व्यावहारिक तरीक़े तीन', t: 'step', bg: 'bg_desk', p: { n: '1', label: 'एक बार पूरा लिखिए, फिर रख दीजिए', gx: 1450, head: 'lead_write' } },
  { k: 'चक्र टूटता', t: 'scene', bg: 'bg_desk', p: { gx: 1500, head: 'lead_write', loop: [0.2, 640, 470, ['याद', 'दोहराव', 'डर']], stamp: ['टूटता', 'चक्र टूटा!', 640, 470, 70] } },
  { k: 'दूसरा, समय तय', t: 'clock', p: { cx: 1250, gx: 520, head: 'lead_think', label: ['बीस', 'उस बात के लिए: 20 मिनट'], tags: [['बाक़ी', '"इसका समय तय है"', 1250, 140]] } },
  { k: 'कोई अर्थ निकालिए', t: 'step', bg: 'bg_field', p: { n: '3', label: 'उससे कोई अर्थ निकालिए', gx: 1450, head: 'lead_think' } },
  { k: 'उपयोग निकल आता', t: 'scene', bg: 'bg_morning', p: { gx: 560, head: 'lead_calm', props: [['sprout', 1300, 560, 240, 'उपयोग']], tags: [['कम', 'दोहराव कम', 1300, 280]] } },

  // 10 — kindness to yourself
  { k: 'अपने साथ नरमी', ch: '10' },
  { k: 'कैसा बर्ताव करते', t: 'scene', bg: 'bg_home', p: { gx: 560, props: [['mirror', 1300, 520, 300, 0.4]], thought: [['बर्ताव', 'मैं अपने साथ कैसा हूँ?', 1300, 230]] } },
  { k: 'भीतर एक आवाज़', t: 'scene', bg: 'bg_room_dark', p: { gx: 560, head: 'lead_sad', props: [['megaphone', 1050, 320, 220, 'आवाज़']], bubbles: [['बात', 'तुम किसी काम के नहीं!', 1400, 240], ['दुश्मन', 'फिर गड़बड़ कर दी!', 1450, 440]] } },
  { k: 'सख़्ती उन्हें बेहतर', t: 'scene', bg: 'bg_room_dark', p: { gx: 560, head: 'lead_think', thought: [[0.2, 'सख़्ती से ही सुधरूँगा…', 1250, 300]] } },
  { k: 'शोध इसका उलटा', t: 'big', p: { bgc: INK, lines: [[0, 'शोध कहता है:', 80, PAPER], [0.5, 'उलटा!', 160, WOOD]] } },
  { k: 'नाकामी के बाद', t: 'compare', p: { left: { title: 'ख़ुद को कोसना', guy: { head: 'lead_sad' }, note: 'और ज़्यादा टालना', mark: 'cross', markAt: 'टालते' }, right: { title: 'अपने साथ नरमी', guy: { head: 'lead_kind' }, at: 'नरम', note: 'जल्दी लौटना, देर तक टिकना', mark: 'check' } } },
  { k: 'सादा अभ्यास यह है', t: 'scene', bg: 'bg_park', p: { gx: 560, head: 'lead_think', cast: [['friend', 1420, 640, 'दोस्त']], thought: [['दोस्त', 'दोस्त से मैं क्या कहता?', 1050, 250]] } },
  { k: 'वही अपने आप से कहिए', t: 'scene', bg: 'bg_morning', p: { gx: 560, head: 'lead_kind', bubbles: [[0.2, 'कोई बात नहीं, अगली बार बेहतर!', 1250, 300]], props: [['heart', 1300, 600, 200, 0.5]] } },
  { k: 'नक़ली लगता', t: 'meter', p: { title: 'भीतरी आवाज़ का लहजा', from: 0.12, to: 0.88, at: 'हफ़्तों', icon: 'megaphone', sub: ['असली', 'यही असली बदलाव'], tags: [[0.2, 'पहले: नक़ली लगेगा', 960, 160]] } },

  // 11 — fear and worry
  { k: 'डर और चिंता से', ch: '11' },
  { k: 'भविष्य में रहती', t: 'scene', bg: 'bg_night', p: { gx: 560, head: 'lead_anxious', props: [['telescope', 1350, 560, 260, 'भविष्य']], thought: [['अभी नहीं', 'कल क्या होगा?', 1250, 250]], tags: [['असली', 'शरीर इसे असली मानता है', 1300, 820]] } },
  { k: 'सादा क्रम देते', t: 'list', p: { title: 'चिंता से निपटने का क्रम', items: [[0.2, 'ठोस बनाइए', 'notebook'], [0.6, 'संभावना पूछिए', 'scale'], [1.0, 'तैयारी कीजिए', 'umbrella'], [1.4, 'कार्रवाई', 'shoes'], [1.8, 'शरीर से शुरू', 'feather']] } },
  { k: 'चिंता को ठोस बनाइए', t: 'step', bg: 'bg_desk', p: { n: '1', label: 'चिंता को ठोस बनाइए', gx: 1450, head: 'lead_write' } },
  { k: 'अस्पष्ट चिंता', t: 'jot', p: { title: 'ठीक-ठीक लिखिए', gx: 420, head: 'lead_anxious', heads: [['लिखिए', 'lead_write']], items: [['डर', 'मुझे किस बात का डर है?'], ['सबसे बुरा', 'सबसे बुरा क्या हो सकता है?']], props: [['storm', 1500, 170, 200, 0.2]] } },
  { k: 'अक्सर लिखते ही', t: 'compare', p: { left: { title: 'काग़ज़ पर', prop: 'notebook', w: 220, note: 'छोटी, सीमित', mark: 'check' }, right: { title: 'सिर के भीतर', prop: 'storm', w: 320, at: 'सिर', note: 'बिना सीमा के' } } },
  { k: 'दूसरा, संभावना पूछिए', t: 'step', bg: 'bg_office', p: { n: '2', label: 'संभावना पूछिए', gx: 1450, head: 'lead_think' } },
  { k: 'सचमुच होने की', t: 'meter', p: { title: 'पिछले डर जो सच निकले', from: 0, to: 0.06, at: 'पिछली', icon: 'scale', color: BLUE, sub: ['कभी नहीं', 'ईमानदार जवाब: लगभग कभी नहीं'] } },
  { k: 'तीसरा, तैयारी', t: 'scene', bg: 'bg_desk', p: { gx: 560, head: 'lead_write', props: [['umbrella', 1300, 520, 280, 'करूँगा']], thought: [['अगर', 'अगर यह हो ही जाए तो…?', 1250, 220]], tags: [['करूँगा', 'मेरा प्लान', 1300, 780]] } },
  { k: 'जवाब लिख लेने', t: 'compare', p: { head: [0, 'जवाब लिखते ही डर घटता है'], left: { title: 'अनिश्चितता', prop: 'storm', w: 300, note: 'सबसे असहज', mark: 'cross', markAt: 'अनिश्चितता' }, right: { title: 'नुक़सान', prop: 'umbrella', w: 260, at: 'नुक़सान', note: 'संभाला जा सकता है' } } },
  { k: 'चौथा, कार्रवाई', t: 'step', bg: 'bg_park', p: { n: '4', label: 'कार्रवाई कीजिए', gx: 1450, head: 'lead_walk' } },
  { k: 'चिंता और तैयारी में', t: 'compare', p: { left: { title: 'चिंता', prop: 'rewind', w: 240, note: 'सिर्फ़ दोहराव', mark: 'cross', markAt: 'दोहराव' }, right: { title: 'तैयारी', prop: 'shoes', w: 260, at: 'तैयारी में', note: 'एक क़दम', mark: 'check' } } },
  { k: 'पाँचवाँ, शरीर से', t: 'step', bg: 'bg_room_bright', p: { n: '5', label: 'शरीर से शुरू कीजिए', gx: 1450, head: 'lead_calm' } },
  { k: 'घबराहट में साँस', t: 'scene', bg: 'bg_room_dark', p: { gx: 560, head: 'lead_anxious', tags: [['तेज़', 'साँस: तेज़ और ऊपरी', 1300, 300]], props: [['lightning', 1300, 560, 200, 'ऊपरी']] } },
  { k: 'धीमी और लंबी साँस', t: 'breath', bg: 'bg_room_bright', p: { tags: [['छोड़ने', 'छोड़ना लंबा', 1250, 860]] } },

  // 12 — anger
  { k: 'गुस्से के साथ क्या', ch: '12' },
  { k: 'सबसे महँगी भावना', t: 'scene', bg: 'bg_kitchen', p: { gx: 560, head: 'lead_angry', cast: [['wife', 1420, 640, 'दूसरों']], props: [['bubble_angry', 1000, 260, 260, 0.3]], tags: [['महँगी', 'सबसे तेज़, सबसे महँगी', 960, 120]] } },
  { k: 'गुस्से के नीचे', t: 'layers', p: { items: [['चोट', 'चोट'], ['डर', 'डर'], ['अपमान', 'अपमान'], ['बेबसी', 'बेबसी']], shield: 'कवच' } },
  { k: 'लोकप्रिय सलाह', t: 'big', p: { lines: [[0, '"गुस्सा निकाल दो"?', 90, INK], ['ग़लत', 'ग़लत सलाह', 120, CORAL]], prop: ['pillow', 1600, 520, 220, 0.5] } },
  { k: 'चीख़ने, तोड़ने', t: 'meter', p: { title: 'गुस्सा', from: 0.5, to: 0.95, at: 'बढ़ता', icon: 'pillow', color: CORAL, sub: ['बढ़ता', 'घटता नहीं — बढ़ता है'], tags: [['प्रयोगों', 'प्रयोगों में बार-बार दिखा', 960, 840]] } },
  { k: 'वह समय है', t: 'clock', p: { cx: 1250, gx: 520, head: 'lead_calm', label: ['रसायन', 'रसायन घटने में ~20 मिनट'] } },
  { k: 'सबसे बुद्धिमान क़दम', t: 'scene', bg: 'bg_home', p: { gx: 560, head: 'lead_stop', props: [['phone_msg', 1200, 520, 220, 'संदेश'], ['clipboard', 1550, 520, 200, 'फ़ैसला']], crosses: [['फ़ैसला', 1550, 520], ['संदेश', 1200, 520]], tags: [['फ़ैसला', 'अभी कोई फ़ैसला नहीं', 1380, 800]] } },
  { k: 'बाद में उस पर लौटिए', t: 'scene', bg: 'bg_park', p: { gx: 560, head: 'lead_calm', tags: [[0.3, 'बाद में लौटिए', 1300, 300], ['दबा', 'दबाइए भी मत', 1300, 460]], props: [['hourglass', 1300, 680, 180, 0.4]] } },
  { k: 'शांत होने पर', t: 'compare', p: { head: [0, 'शांत होकर कहिए'], left: { title: 'आरोप', guy: { head: 'lead_angry' }, bubble: 'तुम हमेशा ऐसा करते हो!', mark: 'cross', markAt: 'आरोप' }, right: { title: 'अपना अनुभव', guy: { head: 'lead_calm' }, at: 'अनुभव', bubble: 'जब यह हुआ, मुझे ऐसा लगा', mark: 'check' } } },
  { k: 'जब यह हुआ तो मुझे', t: 'scene', bg: 'bg_kitchen', p: { gx: 560, head: 'lead_calm', cast: [['wife', 1420, 640, 0.1]], bubbles: [[0.2, 'जब यह हुआ, तो मुझे ऐसा लगा…', 1000, 220]], tags: [['आगे', 'बात आगे बढ़ती है', 1000, 400]], checks: [['आगे', 1300, 400]] } },

  // 13 — emotions and relationships
  { k: 'भावनाएँ और रिश्ते', ch: '13' },
  { k: 'दूसरों तक कैसे', t: 'icon', p: { prop: 'ripple', w: 420, title: 'भावनाएँ दूसरों तक कैसे पहुँचती हैं?' } },
  { k: 'छूत की तरह', t: 'ripple', p: { at: 'छूत', center: 'lead_anxious', cast: [['wife', 330, 560, 0.4], ['colleague', 1600, 560, 0.6]], tags: [['फैलती', 'छूत की तरह फैलती हैं', 960, 130]] } },
  { k: 'तनाव लेकर घुसता', t: 'scene', bg: 'bg_home', p: { gx: 560, head: 'lead_angry', cast: [['wife', 1420, 640, 0.3]], props: [['storm', 960, 220, 300, 'मिनटों']], tags: [['कहा', 'कुछ कहे बिना ही', 1300, 220]] } },
  { k: 'दफ़्तर पर भी', t: 'ripple', bg: 'bg_office', p: { at: 0, center: 'lead_angry', cast: [['colleague', 360, 560, 0.2], ['boss', 1580, 560, 0.4]] } },
  { k: 'उड़ेल देते हैं', t: 'compare', p: { left: { title: 'जहाँ से बनी', person: 'boss', h: 520, note: 'दफ़्तर' }, right: { title: 'जिस पर निकली', person: 'wife', h: 520, at: 'सुरक्षित', note: 'घर', mark: 'cross' } } },
  { k: 'दफ़्तर की झुँझलाहट', t: 'scene', bg: 'bg_home', p: { gx: 560, head: 'lead_hurt', props: [['briefcase', 1250, 620, 180, 0.2], ['fire', 1250, 400, 160, 'झुँझलाहट']], tags: [['पहचान', 'पहचानना = आधा इलाज', 1300, 820]] } },
  { k: 'दूसरों की भावनाओं को ठीक', t: 'compare', p: { left: { title: 'दूसरों की भावना ठीक करने का बोझ', prop: 'weight', w: 220, mark: 'cross' }, right: { title: 'अपनी भावना का बोझ दूसरों पर', prop: 'weight', w: 220, at: 'अपनी', mark: 'cross' }, footer: ['सिक्के', 'एक ही सिक्के के दो पहलू'] } },
  { k: 'जब कोई दुखी हो', t: 'scene', bg: 'bg_park', p: { gx: 1350, head: 'lead_calm', cast: [['wife', 560, 640, 0]], tags: [['सुनना', 'सुनना और साथ रहना काफ़ी', 960, 160]], texts: [['साथ', '♥', 960, 420, 110]] } },
  { k: 'चौथी बात, सीमाएँ', t: 'meter', p: { title: 'सीमाएँ: मन की बैटरी', from: 0.85, to: 0.1, at: 'थका', icon: 'fence', sub: ['कठोरता', 'दूरी बनाना कठोरता नहीं'] } },
  { k: 'पहले सीमा बताइए', t: 'scene', bg: 'bg_home', p: { gx: 560, head: 'lead_stop', cast: [['friend', 1420, 640, 0.1]], bubbles: [['साफ़', 'मुझे यह ठीक नहीं लगता।', 1050, 230]], tags: [['दूरी', 'बार-बार? तो दूरी बढ़ाइए', 1050, 420]] } },
  { k: 'मन की शांति की रक्षा', t: 'compare', p: { left: { title: 'शरीर की रक्षा', prop: 'shield', w: 220, mark: 'check' }, right: { title: 'मन की रक्षा', prop: 'heart', w: 220, at: 'जितना', mark: 'check' }, footer: ['जायज़', 'दोनों उतने ही जायज़'] } },

  // 14 — daily tools
  { k: 'रोज़ के औज़ार', ch: '14' },
  { k: 'ठोस अभ्यास देते', t: 'list', p: { title: 'रोज़ के औज़ार', items: [[0.2, 'सुबह का लेखन', 'notebook'], [0.6, 'कृतज्ञता', 'heart'], [1.0, 'शांत बैठना', 'lead_meditate'], [1.4, 'भावना का नाम', 'sticky'], [1.8, 'शरीर', 'shoes']], end: ['ज़रूरत', 'रोज़ — ज़रूरत पड़ने पर नहीं'] } },
  { k: 'सुबह का लेखन', t: 'step', bg: 'bg_morning', p: { n: '1', label: 'सुबह का लेखन: 5 मिनट, बिना सोचे', gx: 1450, head: 'lead_write' } },
  { k: 'मन की मेज़', t: 'flip', bg: 'bg_room_dark', p: { bg2: 'bg_room_bright', at: 'ख़ाली', guy: false, before: 'भरा हुआ मन', after: 'मन की मेज़ ख़ाली' } },
  { k: 'कृतज्ञता की तीन पंक्तियाँ', t: 'step', bg: 'bg_night', p: { n: '2', label: 'रात को: कृतज्ञता की तीन पंक्तियाँ', gx: 1450, head: 'lead_write' } },
  { k: 'दस मिनट का शांत', t: 'step', bg: 'bg_room_bright', p: { n: '3', label: 'दस मिनट शांत बैठना', gx: 1400, head: 'lead_meditate' } },
  { k: 'विचार रोकना नहीं', t: 'scene', bg: 'bg_room_bright', p: { gx: 960, head: 'lead_meditate', props: [['cloud', 520, 300, 220, 0.3, { x: -500, at: 'अभ्यास' }], ['cloud', 1400, 260, 200, 0.8, { x: 600, at: 'अलग' }]], tags: [['अलग', 'विचार ≠ आप', 960, 140]] } },
  { k: 'भावना का नामकरण', t: 'step', bg: 'bg_office', p: { n: '4', label: 'भावना का नामकरण', gx: 1450, head: 'lead_write' } },
  { k: 'तीन बार रुककर', t: 'jot', p: { title: 'एक शब्द में', gx: 420, head: 'lead_write', items: [['तीन बार', '10 बजे: झुँझलाहट'], ['शब्द', '2 बजे: बेचैनी'], ['महसूस', '7 बजे: सुकून']], tags: [['अच्छा', '"अच्छा / बुरा" कोई नाम नहीं', 1180, 870]] } },
  { k: 'पाँचवाँ, शरीर', t: 'list', p: { title: 'शरीर — भावनाओं की नींव', items: [['नींद', 'तय समय पर नींद', 'bed'], ['चाल', 'रोज़ की एक चाल', 'shoes'], ['खाने', 'खाने में स्थिरता', 'plate']], end: ['नींव', 'अलग विषय नहीं'] } },

  // 15 — environment shapes emotion
  { k: 'माहौल भी भावना', ch: '15' },
  { k: 'आख़िरी व्यावहारिक बात', t: 'scene', bg: 'bg_home', p: { gx: 560, head: 'lead_think', thought: [['इलाज', 'इलाज भी भीतर ही होगा…', 1250, 280]] } },
  { k: 'मनोदशा माहौल से', t: 'big', p: { lines: [[0, 'बहुत सारी मनोदशा', 80, INK], ['माहौल', 'माहौल से बनती है', 110, BLUE]], prop: ['window_sun', 1600, 500, 280, 0.5] } },
  { k: 'जो आप देखते और सुनते', t: 'step', bg: 'bg_sofa_night', p: { n: '1', label: 'जो आप देखते-सुनते हैं', gx: 1450, head: 'lead_phone' } },
  { k: 'तीन घंटे डरावनी', t: 'scene', bg: 'bg_sofa_night', p: { gx: 560, head: 'lead_phone', heads: [['चिड़चिड़ा', 'lead_angry']], props: [['tv_angry', 1300, 460, 340, 0.2]], texts: [[0.6, '3 घंटे', 1300, 230, 70, CORAL]], tags: [['चिड़चिड़ा', 'शाम को: बिना कारण चिड़चिड़ा', 1300, 760]] } },
  { k: 'जिन लोगों के बीच', t: 'step', bg: 'bg_office', p: { n: '2', label: 'आसपास के लोग', gx: 1450, head: 'lead_think' } },
  { k: 'लगातार शिकायत', t: 'scene', bg: 'bg_office', p: { gx: 560, head: 'lead_hurt', cast: [['colleague', 1200, 600, 0.1], ['boss', 1600, 640, 0.3]], bubbles: [[0.4, 'सब बेकार है!', 1250, 220], ['आदत', 'उफ़्फ़!', 1650, 300]], tags: [['अनजाने', 'अनजाने में आदत', 960, 120]] } },
  { k: 'तीसरा, जगह', t: 'flip', bg: 'bg_room_dark', p: { bg2: 'bg_room_bright', at: 'रोशनी', gx: 560, head: 'lead_tired', heads: [['रोशनी', 'lead_happy']], before: 'बिखरी मेज़, अँधेरा, बंद खिड़की', after: 'रोशनी, हवा, थोड़ी व्यवस्था' } },
  { k: 'चौथा, धूप', t: 'step', bg: 'bg_park', p: { n: '4', label: 'धूप और बाहर का समय', gx: 1450, head: 'lead_happy' } },
  { k: 'सुबह की रोशनी', t: 'scene', bg: 'bg_morning', p: { gx: 560, head: 'lead_calm', props: [['sun', 1300, 300, 240, 0.2], ['stopwatch', 1300, 600, 200, 'घड़ी']], tags: [['घड़ी', 'शरीर की घड़ी सेट', 1300, 800]] } },
  { k: 'बार-बार लौटकर आ रही', t: 'scene', bg: 'bg_home', p: { gx: 560, head: 'lead_think', props: [['magnifier', 1300, 520, 260, 'आसपास']], tags: [['आसपास', 'उसके आसपास क्या है?', 1300, 260]] } },
  { k: 'भीतर के लिए किया', t: 'big', p: { lines: [[0, 'भीतर के लिए सबसे अच्छा काम', 66, INK], ['बाहर', 'बाहर बदलना', 120, BLUE]], prop: ['window_sun', 1600, 520, 260, 0.6] } },

  // 16 — when help is needed
  { k: 'जब मदद ज़रूरी', ch: '16' },
  { k: 'साफ़ सीमा खींचनी', t: 'icon', p: { prop: 'fence', w: 420, title: 'एक साफ़ सीमा', sub: ['ग़लत', 'हर तकलीफ़ नज़रिए की समस्या नहीं'] } },
  { k: 'दुख होना सामान्य', t: 'list', p: { title: 'यह सामान्य है', items: [['दुख', 'दुख होना', 'heart_broken'], ['हफ़्तों', 'नुक़सान के बाद हफ़्तों बुरा लगना', 'hourglass'], ['परीक्षा', 'परीक्षा से पहले घबराहट', 'clipboard']] } },
  { k: 'कुछ संकेत ऐसे', t: 'scene', bg: 'bg_clinic', p: { gx: 560, cast: [['doctor', 1420, 660, 'मनोचिकित्सक']], tags: [['योग्य', 'योग्य मनोचिकित्सक / मनोवैज्ञानिक', 960, 140]] } },
  { k: 'जब उदासी दो हफ़्तों', t: 'list', p: { bgc: BLUED, title: 'मदद के संकेत', items: [['उदासी', '2 हफ़्ते से ज़्यादा उदासी', 'lead_sad'], ['नींद', 'नींद-भूख गड़बड़', 'bed'], ['रोज़ के काम', 'रोज़ के काम रुकना', 'calendar'], ['घबराहट', 'घबराहट के दौरे', 'lead_anxious'], ['नुक़सान', 'ख़ुद को नुक़सान के विचार', 'heart_broken']], end: ['नुक़सान', 'तुरंत मदद लीजिए'] } },
  { k: 'अभ्यास काफ़ी नहीं', t: 'scene', bg: 'bg_clinic', p: { gx: 560, head: 'lead_calm', cast: [['doctor', 1420, 660, 0]], tags: [['काफ़ी', 'ऐसे में अभ्यास काफ़ी नहीं', 960, 140]] } },
  { k: 'मदद लेना कमज़ोरी', t: 'big', p: { lines: [[0, 'मदद लेना कमज़ोरी नहीं', 84, INK], ['समझदार', 'सबसे समझदार क़दम', 110, BLUE]], prop: ['heart', 1600, 500, 220, 'समझदार'] } },

  // 17 — 30-day plan
  { k: 'तीस दिन का ख़ाका', ch: '17' },
  { k: 'पहला हफ़्ता, निगरानी', t: 'weeks', p: { cur: 0, details: [['तीन बार', 'दिन में तीन बार: भावना का नाम'], ['शाम', 'शाम को: नींद, खाना, हलचल'], ['बदलिए', 'कुछ बदलिए मत']] } },
  { k: 'दूसरा हफ़्ता, तथ्य', t: 'weeks', p: { cur: 1, details: [['दो ख़ानों', 'दो ख़ानों वाला अभ्यास'], ['सवाल', 'और तीनों सवाल']] } },
  { k: 'तीसरा हफ़्ता, नींव', t: 'weeks', p: { cur: 2, details: [['नींद', 'नींद का तय समय'], ['चाल', 'रोज़ 20 मिनट की चाल'], ['कृतज्ञता', 'रात: तीन कृतज्ञता पंक्तियाँ']] } },
  { k: 'चौथा हफ़्ता, नरमी', t: 'weeks', p: { cur: 3, details: [['दोस्त', 'दोस्त वाला सवाल'], ['पुरानी', 'एक पुरानी बात: लिखिए, छोड़िए']] } },
  { k: 'महीने के आख़िर', t: 'scene', bg: 'bg_desk', p: { gx: 560, head: 'lead_write', props: [['calendar', 1300, 480, 300, 0.2]], tags: [['नोट', 'अपने नोट पढ़िए', 1300, 760]] } },
  { k: 'ज़्यादातर लोग पाते', t: 'scene', bg: 'bg_morning', p: { gx: 560, head: 'lead_happy', props: [['magnifier', 1150, 500, 200, 'स्थितियों'], ['bulb', 1500, 420, 200, 'आधा']], tags: [['स्थितियों', 'कुछ ही स्थितियाँ, कुछ ही समय', 1300, 220], ['आधा', 'जान लेना = आधा हल', 1300, 760]] } },

  // 18 — last word
  { k: 'आख़िरी बात', ch: '18' },
  { k: 'सबसे बड़ा उपहार', t: 'compare', p: { left: { title: 'भावनाओं के दर्शक', prop: 'screen', w: 260, mark: 'cross', markAt: 'दर्शक' }, right: { title: 'उनके निर्माण में शामिल', guy: { head: 'lead_happy' }, at: 'निर्माण', mark: 'check' } } },
  { k: 'सबसे बड़ा ख़तरा', t: 'scene', bg: 'bg_beach', p: { gx: 560, head: 'lead_think', tags: [['ख़तरा', 'ग़लत समझा तो ख़तरा', 1300, 160], ['ग़लती', '"दुखी होना मेरी ग़लती"', 1300, 360], ['सही सोचने', '"सही सोच = हर दुख ख़त्म"', 1300, 540]], crosses: [['ग़लती', 1700, 360], ['मिट', 1700, 540]] } },
  { k: 'सचमुच बुरी होती', t: 'scene', bg: 'bg_storm', p: { gx: 760, head: 'lead_sad', tags: [['दुख होना', 'उन पर दुख होना ही चाहिए', 1350, 220]] } },
  { k: 'सही समझ बीच में', t: 'circle', p: { innerTitle: 'आपके हाथ में', outerTitle: 'आपके बस में नहीं', outer: [['घटना', 'घटना']], inner: [['व्याख्या', 'व्याख्या'], ['दोहराव', 'दोहराव'], ['बर्ताव', 'अपना बर्ताव']] } },
  { k: 'थोड़ा-सा हिस्सा', t: 'scene', bg: 'bg_beach', p: { gx: 960, head: 'lead_calm', tags: [[0.2, 'थोड़ा-सा हिस्सा…', 520, 260], ['फ़र्क़', '…बहुत बड़ा फ़र्क़', 1400, 260]] } },
  { k: 'स्वतंत्र हिंदी सारांश', t: 'book', p: { x: 640, sc: 0.95, texts: [[0.4, 'टीबो म्यूरिस की किताब पर आधारित', 1320, 380, 42], [1.4, 'स्वतंत्र हिंदी सारांश', 1320, 500, 42]], tags: [['अनुवाद', 'मूल पुस्तक का अनुवाद नहीं', 1320, 640], ['उपचार', 'उपचार का विकल्प नहीं', 1320, 780]] } },
];

function build() {
  // ---------------- INTRO (title, like the cover) ----------------
  {
    const L = layer(0, LEAD + 0.4, 'cut');
    el('div', L.cam, { position: 'absolute', inset: 0, background: PAPERBG });
    const sand = el('div', L.cam, { position: 'absolute', left: 0, right: 0, top: '780px', bottom: 0, background: WOOD });
    TL.fromTo(sand, { y: 320 }, { y: 0, duration: 0.7, ease: 'power3.out' }, 0.05);
    camMove(L, { scale: 1.06 }, { scale: 1.0 }, 'power2.out');
    const wv = img(L.cam, 'wave', 1380, 420, 820);
    TL.fromTo(wv, { x: 500, rotation: 20, autoAlpha: 0 }, { x: 0, rotation: 0, autoAlpha: 1, duration: 1.0, ease: 'power3.out' }, 0.1);
    const fig = person(L.cam, 'lead', 1330, 800, 330, 1);
    TL.fromTo(fig, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.6, immediateRender: false }, 0.8); TL.set(fig, { autoAlpha: 0 }, 0);
    const en = text(L.cam, 'MASTER YOUR EMOTIONS', 560, 400, { fontSize: '36px', color: BLUE, fontFamily: "'Mukta'", fontWeight: 700 });
    rise(en, 1.0, { from: 15 });
    const t1 = text(L.cam, 'अपनी भावनाओं के', 560, 520, { fontSize: '96px', fontFamily: "'Mukta'", fontWeight: 600 });
    const t2 = text(L.cam, 'मालिक बनिए', 560, 640, { fontSize: '110px', fontFamily: "'Mukta'", fontWeight: 700, color: BLUED });
    rise(t1, 0.4); rise(t2, 0.6);
    const au = text(L.cam, 'टीबो म्यूरिस', 560, 860, { fontSize: '48px', color: INK, fontFamily: "'Mukta'", fontWeight: 700 });
    rise(au, 1.1, { from: 20 });
    const sub = text(L.cam, 'हिंदी सारांश', 560, 950, { fontSize: '32px', color: BLUED, fontFamily: "'Mukta'" });
    rise(sub, 1.4, { from: 15 });
  }
  CUR = 0;
  let resolved = SHOTS.map(s => { const i = I(s.k); CUR = i; return Object.assign({ i }, s); });
  // keep every scene on screen long enough: a short shot absorbs the following shot(s);
  // a short shot right before a chapter card is dropped so the previous shot carries on
  const MIN = 3.4;
  const startOf = n => n < resolved.length ? TIMING[resolved[n].i].start : TIMING[TIMING.length - 1].end + 0.6;
  const before = resolved.map(s => s.k);
  for (let n = 0; n < resolved.length; n++) {
    const s = resolved[n], nx = resolved[n + 1], pv = resolved[n - 1];
    if (s.ch || startOf(n + 1) - startOf(n) >= (s.t === 'step' ? 4.5 : MIN)) continue;
    if (s.t === 'step' && nx && !nx.ch) {            // number card slides over the start of the next scene
      nx.i = s.i; nx.stepPanel = s.p; resolved.splice(n, 1); n--; continue; }
    if (pv && !pv.ch) { resolved.splice(n, 1); n -= 2; if (n < -1) n = -1; continue; }   // previous scene stays up longer
    while (nx && resolved[n + 1] && !resolved[n + 1].ch && startOf(n + 1) - startOf(n) < MIN) {
      const q = resolved[n + 1]; if (q.stepPanel) s.stepPanel = q.stepPanel; resolved.splice(n + 1, 1); }
  }
  const kept = new Set(resolved.map(s => s.k)); window.DROPPED = before.filter(k => !kept.has(k));
  resolved.forEach((s, n) => {
    const nx = resolved[n + 1];
    const i1 = nx ? nx.i - 1 : TIMING.length - 1;
    if (s.ch) { chapterCard(s.i, s.ch, n % 2 ? 'wipe' : 'diag'); return; }
    const t0 = TIMING[s.i].start + LEAD - 0.2;
    const t1 = nx ? TIMING[nx.i].start + LEAD - 0.2 : TIMING[i1].end + LEAD + 0.6;
    const bg = s.bg || null;
    const L = layer(t0, t1, s.tr || TRANS[n % TRANS.length], bg);
    if (!bg && !(s.p && s.p.bgc)) el('div', L.cam, { position: 'absolute', inset: 0, background: PAPERBG });
    const sp = { a: t0 + 0.2, b: TIMING[i1].end + LEAD, i0: s.i, i1, end: t1 };
    const cm = CAMS[n % CAMS.length];
    camMove(L, Object.assign({}, cm[0]), Object.assign({}, cm[1]));
    if (bg) bgDrift(L, n % 2 ? -40 : 40);
    T[s.t](L, sp, s.p || {});
    if (s.stepPanel) stepPanel(L, sp, s.stepPanel);
  });
  // outro
  const last = TIMING[TIMING.length - 1];
  const o0 = last.end + LEAD + 0.6;
  const L = layer(o0, o0 + 5, 'iris');
  el('div', L.cam, { position: 'absolute', inset: 0, background: PAPERBG });
  const sand = el('div', L.cam, { position: 'absolute', left: 0, right: 0, top: '800px', bottom: 0, background: WOOD });
  camMove(L, { scale: 1.06 }, { scale: 1.0 });
  const wv = img(L.cam, 'wave', 1400, 420, 720); pop(wv, o0 + 0.2, { rot: 0 });
  const fig = person(L.cam, 'lead_calm', 1360, 820, 320, 2); TL.set(fig, { autoAlpha: 0 }, 0); TL.to(fig, { autoAlpha: 1, duration: 0.5 }, o0 + 0.6);
  const t1 = text(L.cam, 'घटना पर बस नहीं,', 620, 420, { fontSize: '90px', fontFamily: "'Mukta'", fontWeight: 600 }); rise(t1, o0 + 0.4);
  const t2 = text(L.cam, 'व्याख्या आपके हाथ में', 620, 560, { fontSize: '90px', color: BLUE, fontFamily: "'Mukta'", fontWeight: 700 }); rise(t2, o0 + 0.8);
  const t3 = text(L.cam, 'धन्यवाद', 620, 720, { fontSize: '60px', color: BLUED, fontFamily: "'Mukta'" }); rise(t3, o0 + 1.4);
  window.VIDEO_END = o0 + 5;
  buildSubs(1e9);
}
