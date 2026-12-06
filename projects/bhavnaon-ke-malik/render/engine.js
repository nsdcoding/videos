// Deterministic motion engine: one paused GSAP timeline + per-frame hooks.
// window.renderFrame(t) seeks everything to time t (seconds of video).
const W = 1920, H = 1080, FPS = 30;
const LEAD = 4.0;                       // intro seconds before narration starts
// palette from the book cover: warm cream paper, deep ocean blue, ochre sand, navy ink
const INK = '#1f3447', PAPER = '#f4ead5', WOOD = '#e8c27a', WOODD = '#c99a4e', GREY = '#8fa3b0', SAGE = '#a7c7d8', SAGED = '#2c6a8e',
  OAT = '#ecdcbc', CORAL = '#d0822a', SKIN = '#ec9873', BLUE = '#2c6a8e', BLUED = '#1d4c6b';
const MUSTARD = WOOD, CREAM = PAPER, OLIVE = SAGED, RUST = CORAL;
const TL = gsap.timeline({ paused: true });
const HOOKS = [];
const ALIAS = {};
const A = n => `../assets/${ALIAS[n] || n}.png`;
let ENV = [], TIMING = [];

// ---------- small utils ----------
function el(tag, parent, css = {}, attrs = {}) {
  const e = tag === 'svg' ? document.createElementNS('http://www.w3.org/2000/svg', 'svg') : document.createElement(tag);
  Object.assign(e.style, css);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function rnd(seed) { const x = Math.sin(seed * 12.9898) * 43758.5453; return x - Math.floor(x); }
function envAt(t) { const i = Math.floor((t - LEAD) * FPS); return i >= 0 && i < ENV.length ? ENV[i] : 0; }

// image placed by centre (x,y) with width w
function img(parent, name, x, y, w, css = {}) {
  const e = el('img', parent, Object.assign({ position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px' }, css),
    { src: name.includes('/') ? name : A(name) });
  gsap.set(e, { xPercent: -50, yPercent: -50 });
  return e;
}
function box(parent, x, y, css = {}) {
  const e = el('div', parent, Object.assign({ position: 'absolute', left: x + 'px', top: y + 'px' }, css));
  gsap.set(e, { xPercent: -50, yPercent: -50 });
  return e;
}
function text(parent, str, x, y, css = {}) {
  const e = box(parent, x, y, Object.assign({ fontFamily: "'Baloo 2'", fontWeight: 800, color: INK, fontSize: '64px',
    whiteSpace: 'nowrap', lineHeight: 1.15, textAlign: 'center' }, css));
  e.innerHTML = str;
  return e;
}
function tag(parent, str, x, y, css = {}) {
  return text(parent, str, x, y, Object.assign({ fontSize: '40px', background: CREAM, color: INK, padding: '6px 26px 2px',
    borderRadius: '14px', border: `4px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}` }, css));
}
// svg overlay with a path that draws on (stroke-dashoffset with pathLength=1)
function inkPath(parent, d, css = {}, opts = {}) {
  const s = el('svg', parent, Object.assign({ position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px', overflow: 'visible', pointerEvents: 'none' }, css));
  s.setAttribute('viewBox', `0 0 ${W} ${H}`);
  s.innerHTML = `<path d="${d}" pathLength="1" fill="${opts.fill || 'none'}" stroke="${opts.color || INK}" stroke-width="${opts.width || 9}"
     stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1" stroke-dashoffset="1"/>`;
  return s.firstChild;
}
function draw(path, t, dur = 0.6) { TL.to(path, { strokeDashoffset: 0, duration: dur, ease: 'power2.inOut' }, t); }
function pop(e, t, opts = {}) {
  TL.fromTo(e, { scale: 0, rotation: opts.rot || -8, autoAlpha: 0 },
    { scale: 1, rotation: 0, autoAlpha: 1, duration: opts.dur || 0.5, ease: 'back.out(2)' }, t);
}
function rise(e, t, opts = {}) {
  TL.fromTo(e, { y: opts.from || 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: opts.dur || 0.6, ease: 'power3.out' }, t);
}
function out(e, t, dur = 0.3) { TL.to(e, { autoAlpha: 0, scale: 0.8, duration: dur, ease: 'power2.in' }, t); }
function check(parent, x, y, s, t, color = INK) {
  const p = inkPath(parent, `M${x - 30 * s} ${y} L${x - 8 * s} ${y + 24 * s} L${x + 36 * s} ${y - 30 * s}`, {}, { color, width: 12 * s });
  draw(p, t, 0.35); return p;
}
function cross(parent, x, y, s, t, color = RUST) {
  const a = inkPath(parent, `M${x - 30 * s} ${y - 30 * s} L${x + 30 * s} ${y + 30 * s}`, {}, { color, width: 12 * s });
  const b = inkPath(parent, `M${x + 30 * s} ${y - 30 * s} L${x - 30 * s} ${y + 30 * s}`, {}, { color, width: 12 * s });
  draw(a, t, 0.2); draw(b, t + 0.15, 0.2);
}
function arrow(parent, x1, y1, x2, y2, t, opts = {}) {
  const bend = opts.bend || 0;
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const ang = Math.atan2(y2 - my, x2 - mx), L = 28;
  const p = inkPath(parent, `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, {}, opts);
  const h = inkPath(parent, `M${x2 - L * Math.cos(ang - 0.5)} ${y2 - L * Math.sin(ang - 0.5)} L${x2} ${y2} L${x2 - L * Math.cos(ang + 0.5)} ${y2 - L * Math.sin(ang + 0.5)}`, {}, opts);
  draw(p, t, opts.dur || 0.5); draw(h, t + (opts.dur || 0.5) - 0.05, 0.2);
}
// clip-path reveal that stays fully hidden before it starts
function reveal(e, t, from, to, dur = 0.6, ease = 'power3.inOut') {
  TL.set(e, { visibility: 'hidden' }, 0);
  TL.set(e, { visibility: 'inherit' }, t);
  TL.fromTo(e, { clipPath: from }, { clipPath: to, duration: dur, ease, immediateRender: false }, t);
}
// subtle continuous wobble so held objects never freeze
function float(e, t0, t1, amp = 8, seed = 1) {
  HOOKS.push(t => { if (t < t0 - 1 || t > t1 + 1) return;
    gsap.set(e, { y: Math.sin((t + seed) * 1.7) * amp, rotation: Math.sin((t + seed * 2) * 1.1) * amp * 0.25 }); });
}

// ---------- shots / layers ----------
const world = () => document.getElementById('world');
let prevLayer = null;
function layer(t0, t1, trans = 'fade', bg = null) {
  const L = el('div', world(), { position: 'absolute', inset: 0, overflow: 'hidden', visibility: 'hidden' });
  const cam = el('div', L, { position: 'absolute', inset: 0, transformOrigin: '50% 50%' });
  if (bg) { const b = el('img', cam, { position: 'absolute', left: '-4%', top: '-4%', width: '108%', height: '108%', objectFit: 'cover' }, { src: A(bg) }); cam.bgImg = b; }
  const d = 0.6;
  TL.set(L, { visibility: 'visible', zIndex: Math.round(t0 * 10) }, t0);
  const fx = {
    fade: () => TL.fromTo(L, { opacity: 0 }, { opacity: 1, duration: d, ease: 'none' }, t0),
    wipe: () => TL.fromTo(L, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: d, ease: 'power3.inOut' }, t0),
    wipeUp: () => TL.fromTo(L, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: d, ease: 'power3.inOut' }, t0),
    iris: () => TL.fromTo(L, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(80% at 50% 50%)', duration: d + 0.2, ease: 'power2.in' }, t0),
    diag: () => TL.fromTo(L, { clipPath: 'polygon(0% 0%, 0% 0%, 0% 0%, 0% 0%)' }, { clipPath: 'polygon(0% 0%, 200% 0%, 0% 200%, 0% 100%)', duration: d + 0.1, ease: 'power2.inOut' }, t0),
    push: () => TL.fromTo(L, { x: W }, { x: 0, duration: d, ease: 'power3.inOut' }, t0),
    zoom: () => TL.fromTo(L, { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: d, ease: 'power2.out' }, t0),
    cut: () => {},
  };
  (fx[trans] || fx.fade)();
  if (prevLayer) TL.set(prevLayer, { visibility: 'hidden' }, t0 + 1.0);
  prevLayer = L;
  L.cam = cam; L.t0 = t0; L.t1 = t1;
  return L;
}
// camera move over the shot
function camMove(L, from, to, ease = 'sine.inOut') {
  TL.fromTo(L.cam, from, Object.assign({ duration: L.t1 - L.t0 + 1, ease }, to), L.t0);
}
// parallax background drift
function bgDrift(L, dx = -40, dy = 0) {
  if (L.cam.bgImg) TL.fromTo(L.cam.bgImg, { x: 0, y: 0 }, { x: dx, y: dy, duration: L.t1 - L.t0 + 1, ease: 'none' }, L.t0);
}

// ---------- puppet ----------
// Lead character: one keyed full-body image (assets/lead.png, 321x1086) split into
// body + head (clip-path) so the head can bob; vector lids blink, a vector mouth lip-syncs.
// (x,y) = feet centre on stage, s = scale (s=1 -> 700px tall). Other poses are whole-figure swaps.
const LW = 352, LH = 1117, LK = 700 / LH;
const POSE = { lead: [352, 1117] };   // filled by build() from image sizes
function openMouth(o, round) {   // o: 0..1 openness, drawn in a 60x40 box centred at (30,20)
  const rx = round ? 9 + 3 * o : 16 - 2 * o, ry = 2.5 + 9 * o;
  return `<ellipse cx="30" cy="20" rx="22" ry="12" fill="${SKIN}"/>
   <ellipse cx="30" cy="20" rx="${rx}" ry="${ry}" fill="#5a2a22" stroke="${INK}" stroke-width="2.6"/>
   <ellipse cx="30" cy="${20 + ry * 0.55}" rx="${rx * 0.6}" ry="${ry * 0.35}" fill="#c0605a"/>`;
}
let GUYN = 0;
function Guy(parent, x, y, s, opts = {}) {
  const id = ++GUYN;
  const g = el('div', parent, { position: 'absolute', left: (x - LW / 2) + 'px', top: (y - LH) + 'px', width: LW + 'px', height: LH + 'px', transformOrigin: '50% 100%' });
  gsap.set(g, { scale: s * LK });
  const rig = el('div', g, { position: 'absolute', inset: 0 });
  const body = el('img', rig, { position: 'absolute', left: 0, top: 0, width: LW + 'px', clipPath: 'inset(172px 0 0 0)', transformOrigin: '50% 100%' }, { src: A('lead') });
  const headPivot = el('div', rig, { position: 'absolute', left: 0, top: 0, width: LW + 'px', height: LH + 'px', transformOrigin: '176px 178px' });
  const head = el('img', headPivot, { position: 'absolute', left: 0, top: 0, width: LW + 'px', clipPath: 'inset(0 0 931px 0)' }, { src: A('lead') });
  const mouth = el('svg', headPivot, { position: 'absolute', left: '144.5px', top: '122.5px', width: '60px', height: '40px', overflow: 'visible' }, { viewBox: '0 0 60 40' });
  const lids = el('svg', headPivot, { position: 'absolute', left: 0, top: 0, width: LW + 'px', height: '200px', overflow: 'visible', visibility: 'hidden' }, { viewBox: `0 0 ${LW} 200` });
  lids.innerHTML = [[148, 100], [204, 100]].map(([cx, cy]) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="15" ry="8" fill="${SKIN}"/><path d="M${cx - 13} ${cy + 1} Q${cx} ${cy + 6} ${cx + 13} ${cy + 1}" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join('');
  const alt = el('img', g, { position: 'absolute', left: '50%', bottom: 0, visibility: 'hidden', transformOrigin: '50% 100%' }, { src: A('lead') });
  const guy = { g, headPivot, head, mouth, lids, body, alt, talks: [], poses: [[0, opts.head || 'lead']], lastM: '', lastP: '' };
  guy.say = (t0, t1) => guy.talks.push([t0, t1]);
  guy.face = () => {};
  guy.headSwap = (t, n) => { guy.poses.push([t, n === 'head' ? 'lead' : n]); guy.poses.sort((a, b) => a[0] - b[0]); };
  guy.pose = () => {};
  guy.walk = (t0, t1, fromX) => {
    TL.fromTo(g, { x: fromX - x }, { x: 0, duration: t1 - t0, ease: 'power1.out' }, t0);
    HOOKS.push(t => { if (t < t0 || t > t1) return; const p = (t - t0) * 9; gsap.set(rig, { y: -Math.abs(Math.sin(p)) * 18 }); });
  };
  HOOKS.push(t => {
    let p = guy.poses[0][1];
    for (const [tt, pp] of guy.poses) if (t >= tt) p = pp;
    if (p !== guy.lastP) {
      guy.lastP = p;
      if (p === 'lead') { rig.style.visibility = 'inherit'; alt.style.visibility = 'hidden'; }
      else { rig.style.visibility = 'hidden'; alt.style.visibility = 'inherit'; alt.src = A(p);
        const [w, h] = POSE[p] || [LW, LH]; const sc = (LH * (POSE_H[p] || 1)) / h;
        alt.style.width = (w * sc) + 'px'; alt.style.marginLeft = (-w * sc / 2) + 'px'; }
    }
    const ph = t + id * 1.3;
    const breath = 1 + Math.sin(ph * 2.2) * 0.006;
    gsap.set(body, { scaleY: breath });
    gsap.set(alt, { scaleY: breath });
    gsap.set(headPivot, { rotation: Math.sin(ph * 0.9) * 1.6, y: Math.sin(ph * 2.2) * -2 });
    const cyc = 3.1 + rnd(id) * 1.2, k = (t + id) % cyc;
    lids.style.visibility = (k < 0.13 && p === 'lead') ? 'visible' : 'hidden';
    let html = '';
    for (const [a, b] of guy.talks) if (t >= a && t <= b) {
      const e = envAt(t);
      html = e > 0.12 ? openMouth(Math.min(1, e * 0.9), Math.floor(t * 7 + id) % 5 === 0) : '';
    }
    if (html !== guy.lastM) { mouth.innerHTML = html; guy.lastM = html; }
  });
  return guy;
}
// relative heights of whole-figure poses (1 = same as standing lead); sitting poses are shorter
const POSE_H = { lead_meditate: 0.55 };
// static cast member with idle sway
function person(parent, name, x, y, h, seed = 1) {
  const e = el('img', parent, { position: 'absolute', left: x + 'px', top: (y - h) + 'px', height: h + 'px', transformOrigin: '50% 100%' }, { src: A(name) });
  gsap.set(e, { xPercent: -50 });
  HOOKS.push(t => gsap.set(e, { rotation: Math.sin(t * 1.3 + seed) * 1.2, scaleY: 1 + Math.sin(t * 2 + seed) * 0.006 }));
  return e;
}
function bubble(parent, str, x, y, t, css = {}) {
  const b = box(parent, x, y, Object.assign({ fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: '36px', color: INK, background: CREAM,
    padding: '10px 28px 4px', borderRadius: '30px', border: `4px solid ${INK}`, whiteSpace: 'nowrap' }, css));
  b.innerHTML = str + `<div style="position:absolute;left:30px;bottom:-22px;width:0;height:0;border-left:14px solid transparent;border-right:14px solid transparent;border-top:22px solid ${INK}"></div>`;
  pop(b, t); return b;
}

// ---------- sentence timing ----------
function S(i) { const s = TIMING[i]; const nx = TIMING[i + 1]; return { a: s.start + LEAD, b: s.end + LEAD, next: (nx ? nx.start : s.end + 0.6) + LEAD, text: s.text }; }
// approx time a word is spoken inside sentence i (by character position)
function W_(i, word, frac = 0) {
  const s = TIMING[i]; const idx = s.text.indexOf(word);
  const p = idx < 0 ? frac : idx / s.text.length;
  return s.start + LEAD + p * (s.end - s.start);
}

// ---------- subtitles ----------
function buildSubs(maxT) {
  const box_ = document.getElementById('subs');
  TIMING.forEach((s, i) => {
    if (s.start + LEAD > maxT) return;
    if (s.head) return;   // headings are shown as big cards
    const parts = []; let cur = '';
    for (const w of s.text.split(' ')) {
      if ((cur + ' ' + w).trim().length > 58 && cur) { parts.push(cur.trim()); cur = ''; }
      cur += ' ' + w;
      if (/[,،]$/.test(w) && cur.length > 30) { parts.push(cur.trim()); cur = ''; }
    }
    if (cur.trim()) parts.push(cur.trim());
    const total = parts.reduce((a, p) => a + p.length, 0);
    let t = s.start + LEAD; const dur = s.end - s.start;
    parts.forEach((p, k) => {
      const d = dur * p.length / total;
      const e = el('div', box_, { position: 'absolute', left: '50%', bottom: '0', transform: 'translateX(-50%)', whiteSpace: 'nowrap', visibility: 'hidden' });
      e.textContent = p;
      TL.set(e, { visibility: 'visible' }, t);
      const end = k === parts.length - 1 ? (TIMING[i + 1] ? Math.min(TIMING[i + 1].start + LEAD, s.end + LEAD + 0.5) : s.end + LEAD + 0.5) : t + d;
      TL.set(e, { visibility: 'hidden' }, end);
      t += d;
    });
  });
}

window.renderFrame = function (t) {
  TL.seek(t, false);
  for (const h of HOOKS) h(t);
  // print "boil": shift grain every 2 frames
  const f = Math.floor(t * FPS / 3);
  gsap.set('#grain', { backgroundPosition: `${Math.floor(rnd(f) * 400)}px ${Math.floor(rnd(f + 7) * 400)}px` });
};
