/* Case study page behaviour: scale, scenes, scroll-opened decisions, ruler, tenders, tooltip, cursor, music */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
root.classList.add('js');
let U = 1;                                   // one design pixel on this screen
const narrow = () => innerWidth <= 900;

/* ---------- scenes play only while they are on screen ---------- */
const TL = new Map();
$$('.vis').forEach(v => { const tl = SCENES.build(v); TL.set(v, tl); if (reduce) tl.pause('still'); });
const playing = new Set();
function run(v, on) { if (reduce) return; const tl = TL.get(v); if (on && !playing.has(v)) { playing.add(v); tl.play(); } else if (!on && playing.has(v)) { playing.delete(v); tl.pause(); } }
const io = new IntersectionObserver(es => es.forEach(e => run(e.target, e.isIntersecting)), { threshold: .35 });
$$('.vis').forEach(v => { if (!v.closest('.row')) io.observe(v); });
const rise = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rise').forEach(e => rise.observe(e));

/* ---------- key design decisions: scroll opens one, closes the last ----------
   The list never stops: it rises slowly while the page scrolls, and rows trade places. */
const K = { box: $('#kdd'), move: $('#kdd .move'), rows: $$('.row'), seg: 440, top: 0, span: 0, travel: 0, o: [], openH: [], closed: 91, cur: -1 };
const smooth = t => t * t * t * (t * (6 * t - 15) + 10);
function kLayout() {
  const n = K.rows.length; K.closed = (narrow() ? 78 : 91) * U; K.seg = narrow() ? 420 * U : 440 * U;
  K.rows.forEach((r, i) => {
    const tx = $('.tx', r), vis = $('.vis', r), d = $('.d', r); K.txH = K.txH || []; K.titleH = K.titleH || [];
    K.titleH[i] = $('h3', r).offsetHeight; const full = tx.offsetHeight;
    if (narrow()) { K.openH[i] = 38 * U + full + 328 * U; vis.style.top = 38 * U + full + 'px'; K.txH[i] = 16 * U; }
    else { K.openH[i] = Math.max(400 * U, full + 64 * U); vis.style.top = (K.openH[i] - 400 * U) + 'px'; K.txH[i] = (K.openH[i] - full) / 2; }
  });
  K.maxOpen = Math.max(...K.openH);
  /* The browser holds the list in place (position: sticky) and the script only raises it slowly, so it never fights the scroll itself */
  const head = K.move.firstElementChild.offsetHeight + 24 * U, step = K.closed + 1, pad = parseFloat(getComputedStyle(K.box).paddingTop), padB = parseFloat(getComputedStyle(K.box).paddingBottom);
  let P, listH; K.plan = null;
  if (narrow()) {                                               // phones: an open decision scrolls past until its last line has been on screen, only then the next one opens
    const H = svh(), top = 92 * U, low = H - 28 * U; P = top; let S = 0, B = 0; K.plan = [];
    K.openH.forEach((h, i) => {
      const at = head + i * step + P; let A = 0;                // at = where this row sits while the ones above it are closed
      if (i) { A = Math.max(at - top - step, Math.min(B, at - top)); S += 340 * U; }
      const rise = Math.max(at - A + h - low, 0) + 90 * U, read = Math.max(rise / .8, 340 * U);
      B = A + rise; K.plan.push({ S, E: S + read, A, B }); S += read;
    });
    K.span = S; K.travel = B; listH = head + (n - 1) * step + K.openH[n - 1] + 2;
  } else {
    P = Math.max(96 * U, Math.min(150 * U, (innerHeight - head - K.maxOpen) * .42)) + 35 * U; listH = head + (n - 1) * K.closed + K.maxOpen + n + 1;
    K.travel = (n - 1) * step + 70 * U; K.span = (n - .35) * K.seg;   // how far the list itself rises, and how much scrolling that takes
  }
  K.move.style.top = P + 'px'; K.move.style.height = listH + 'px';
  K.box.style.height = listH + K.span + pad + padB + 'px'; K.box.style.marginBottom = -K.travel + 'px';
  K.top = K.box.getBoundingClientRect().top + scrollY + pad - P; K.ks = clamp(scrollY - K.top, 0, K.span); kPlace(K.ks);
}
function svh() { const d = document.createElement('div'); d.style.cssText = 'position:fixed;top:0;height:100svh;visibility:hidden'; document.body.appendChild(d); const h = d.offsetHeight; d.remove(); return h || innerHeight; }   // the screen with the browser's bars showing
const ease = t => t * t * (3 - 2 * t);
function kPlace(at) {                                           // raises the list for a scroll position; returns the open row (1.4 = between the 2nd and 3rd)
  let off = at * K.travel / K.span, q = at / K.seg;
  if (K.plan) { let i = K.plan.length - 1; while (i && at < K.plan[i].S) i--; const p = K.plan[i], x = K.plan[i + 1];
    if (at <= p.E || !x) { off = p.A + (p.B - p.A) * clamp((at - p.S) / (p.E - p.S)); q = i; } else { const k = ease((at - p.E) / (x.S - p.E)); off = p.B + (x.A - p.B) * k; q = i + k; } }
  K.shift = clamp(scrollY - K.top, 0, K.span) - off; K.move.style.translate = `0 ${-off.toFixed(2)}px`; return q;
}
function kOpen(q) {                                             // openness of every row for a position 0..n-1
  const n = K.rows.length, i = clamp(Math.floor(q), 0, n - 1), f = q - i, k = i < n - 1 ? smooth(clamp((f - .5) / .5)) : 0;
  return K.rows.map((_, j) => j === i ? 1 - k : j === i + 1 ? k : 0);
}
let kq = 0;
function kdd(dt) {
  const s = clamp(scrollY - K.top, 0, K.span);
  if (K.plan) { K.ks += (s - K.ks) * (reduce || dt > .25 ? 1 : 1 - Math.exp(-dt * 18)); if (Math.abs(s - K.ks) < .3) K.ks = s; kq = kPlace(K.ks); }   // phones: one softened position moves the list and opens the rows
  else {
    const q = kPlace(s); kq += (q - kq) * (reduce || dt > .25 ? 1 : 1 - Math.exp(-dt * 11)); if (Math.abs(q - kq) < .0005) kq = q;   // the gentle settle
    if (Math.abs(q - kq) > 1.2) kq = q - Math.sign(q - kq) * 1.2;
  }
  const o = K.plan ? K.rows.map((_, j) => clamp(1 - Math.abs(j - kq))) : kOpen(kq), cur = o.indexOf(Math.max(...o)), inView = K.box.getBoundingClientRect().bottom > 0 && K.box.getBoundingClientRect().top < innerHeight;
  K.rows.forEach((r, i) => {
    const v = o[i], key = v.toFixed(4) + (i < cur); if (K.o[i] !== key || K.dirty) {
      K.o[i] = key; r.style.height = K.closed + (K.openH[i] - K.closed) * v + 'px'; r.classList.toggle('near', v > .002);
      const c = (K.closed - K.titleH[i]) / 2; $('.tx', r).style.transform = `translate3d(0,${(c + (K.txH[i] - c) * v).toFixed(2)}px,0)`;
      $('.d', r).style.opacity = clamp((v - .35) / .5); $('.vis', r).style.opacity = clamp((v - .12) / .5);
      $('h3', r).style.opacity = i < cur ? 1 - .42 * (1 - v) : 1;
      $('h3 button', r).setAttribute('aria-expanded', i === cur);
    }
    run($('.vis', r), inView && v > .55);
  });
  K.dirty = false; if (cur !== K.cur) K.cur = cur;
}
const kGoto = i => K.top + (K.plan ? K.plan[i].S + 4 : (i + (i ? .16 : .02)) * K.seg);
K.rows.forEach((r, i) => $('h3 button', r).addEventListener('click', () => go(kGoto(i))));
const go = y => scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });

/* ---------- ruler: long ticks are sections, short ones what is inside them ---------- */
const ruler = $('#ruler'), R = [];
$$('[data-mark]').forEach(e => {
  const big = !e.dataset.sub, a = document.createElement('a'); a.href = '#' + (e.id || ''); a.className = big ? 'big' : ''; a.innerHTML = `<i></i><span class="sr">${e.dataset.mark}</span>`;
  a.dataset.tip = e.dataset.mark; ruler.appendChild(a); const m = { e, a, row: K.rows.indexOf(e), y: 0 }; R.push(m);
  a.addEventListener('click', ev => { ev.preventDefault(); go(m.y + 2); });
});
function rLayout() { R.forEach(m => { m.y = m.row >= 0 ? kGoto(m.row) : m.e.id === 'hero' ? 0 : m.e.id === 'kdd' ? K.top - 40 * U : m.e.getBoundingClientRect().top + scrollY - (m.e.dataset.sub ? 220 : 130) * U; }); const max = root.scrollHeight - innerHeight; R.forEach(m => m.y = Math.min(m.y, max - 4)); }
let rCur = -1;
function rTick() { let c = 0; R.forEach((m, i) => { if (scrollY >= m.y - (m.row >= 0 ? K.seg * .3 : innerHeight * .22)) c = i; }); if (c === rCur) return; rCur = c; R.forEach((m, i) => { m.a.classList.toggle('on', i === c); m.a.classList.toggle('seen', i < c); if (i === c) m.a.setAttribute('aria-current', 'true'); else m.a.removeAttribute('aria-current'); }); }

/* ---------- chicken tenders: an endless strip drifting left to right, some of them spinning, pushed aside by the mouse ---------- */
const TD = window.STRIP ? STRIP.td : [["03",40.6,254.1,330.7,176.9],["04",414.5,154.8,196,157.5],["05",142.7,326,224.6,200.3],["06",317.7,275.7,286.6,206],["07",-43,40.2,330.1,330.6],["10",589,247.1,139,219],["12",828,244.1,323,151],["14",700,135.1,241,175],["15",1090,155.1,165,264],["16w",1213,338,290,162],["18w",1351,209.1,138,164]];
const LAP = 1452, SPEED = 34, SPIN = window.STRIP ? STRIP.spin : { '04': 15, '10': -19, '15': -16, '18w': 20 };   // design px between repeats, px a second, seconds for one full turn
const LAPS = [0, -LAP, LAP], tBox = $('#tenders'), tn = LAPS.flatMap(lap => TD.map((d, i) => [d[0], d[1] + lap, ...d.slice(2), i])).map(([n, x, y, w, h, i]) => {   // the strip repeats, so wide windows and the tilt never reach its end
  const e = new Image(); e.src = `img/${window.STRIP ? n : 't' + n}.webp`; e.alt = ''; e.loading = 'lazy'; e.draggable = false; Object.assign(e.style, { left: x / 10 + 'rem', top: y / 10 + 'rem', width: w / 10 + 'rem', height: h / 10 + 'rem' }); tBox.appendChild(e);
  return { e, i, x0: x + w / 2, x: x + w / 2, spin: SPIN[n] ? 360 / SPIN[n] : 0, y: y + h / 2, r: Math.max(w, h) / 2, d: (i % 2 ? 1 : -1) * (14 + (i * 7) % 18), t: (i % 3 - 1) * 3.2, px: 0, py: 0, a: 0, vx: 0, vy: 0, va: 0 };
});
let tShift = 0;
const M = { x: -9e3, y: -9e3, vx: 0, vy: 0 };
function tenders(dt) {
  const b = tBox.getBoundingClientRect(); if (b.bottom < -80 || b.top > innerHeight + 80) return;
  const p = clamp((innerHeight - b.top) / (innerHeight + b.height)) - .5, [mx, my] = unproject(ZL.find(l => l.e === tBox), M.x, M.y).map(v => v / U), reach = innerWidth / U * (narrow() ? 1.2 : .72); dt = Math.min(dt, .04);
  if (!reduce) tShift = (tShift + SPEED * dt) % (LAP * 3); const now = performance.now() / 1000;
  for (const t of tn) {
    t.x = (t.x0 + tShift + LAP) % (LAP * 3) - LAP; const go = t.x - t.x0, bob = reduce ? 0 : Math.sin(now * .5 + t.i * 1.9) * (t.spin ? 9 : 5), turn = reduce ? 0 : t.spin ? now * t.spin % 360 : Math.sin(now * .37 + t.i * 2.3) * 5;
    const off = Math.abs(t.x - 720) - t.r > reach; if (off !== t.off) { t.off = off; t.e.style.display = off ? 'none' : ''; } if (off) continue;
    if (!reduce) {
      const dx = t.x + t.px - mx, dy = t.y + t.py - my, q = Math.hypot(dx, dy) / (t.r + 34);
      if (q < 1) { const f = (1 - q) * 26; t.vx += (M.vx * f * .55 + dx * f * .5) * dt; t.vy += (M.vy * f * .55 + dy * f * .5) * dt; t.va += (M.vx * Math.sign(-dy || 1) + M.vy * Math.sign(dx || 1)) * f * dt * .16; }
      t.vx += (-34 * t.px - 6.2 * t.vx) * dt; t.vy += (-34 * t.py - 6.2 * t.vy) * dt; t.va += (-30 * t.a - 5.6 * t.va) * dt;
      t.px += t.vx * dt; t.py += t.vy * dt; t.a = clamp(t.a + t.va * dt, -16, 16);
    }
    const y = reduce ? 0 : p * t.d * 3.2 + bob;
    t.e.style.transform = `translate3d(${((go + t.px) * U).toFixed(2)}px,${((y + t.py) * U).toFixed(2)}px,0) rotate(${(turn + t.a).toFixed(2)}deg)`;
  }
  M.vx *= .86; M.vy *= .86;
}

/* ---------- depth tilt, the riso home's camera: 1700 deep, 10 degrees sideways, 4 up and down ----------
   Every [data-z] layer turns around the middle of the window; deeper layers travel further. At rest nothing moves. */
const CAM = { x: 0, y: 0, k: 0 }, P = { x: 0, y: 0, inside: false, last: 0 }, ORBIT = { persp: 1700, x: 4, y: 10 }, NAV_Z = -20;
const ZL = $$('[data-z]').map(e => ({ e, z: +e.dataset.z, amp: e.closest('#hero,#more') ? 1 : .7, on: null })), halos = $$('.halo').map(e => ({ e, v: e.closest('.vis'), w: e.closest('.wide') ? 6 : 12 }));
/* the wide soft shadow under the hero layers, which shows as they turn */
['#hero h1 em', '#hero h1 span'].filter(s => $(s)).forEach(s => { const e = $(s), l = ZL.find(l => l.e === (e.closest('[data-z]'))), c = e.cloneNode(true); c.classList.add('shade'); c.removeAttribute('data-z'); c.setAttribute('aria-hidden', 'true'); const b = l.e; b.parentNode.insertBefore(c, b); const m = { e: c, z: l.z - 70, amp: 1, on: null, shade: true, of: e, base: b }; ZL.push(m); c.dataset.z = m.z; });
function zLayout() {
  for (const l of ZL) if (l.shade) { const o = l.of, x = o.offsetLeft, y = o.offsetTop; Object.assign(l.e.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' }); }
  for (const l of ZL) { const b = l.e.getBoundingClientRect(); l.x = b.left; l.y = b.top + scrollY - (l.e === K.move ? K.shift || 0 : 0); l.h = b.height; l.on = null; }
}
const camera = amp => { const r = Math.PI / 180, ay = -CAM.x * ORBIT.y * amp, ax = CAM.y * ORBIT.x * amp; return { ax, ay, sx: Math.sin(ax * r), cx: Math.cos(ax * r), sy: Math.sin(ay * r), cy: Math.cos(ay * r) }; };
const zTop = l => l.y - scrollY + (l.e === K.move ? K.shift : 0);
/* where a point of the window lands on a tilted layer, in that layer's own pixels */
function unproject(l, X, Y) {
  const c = camera(l.amp), Q = ORBIT.persp * U, z = l.z * U, k = (Q - z) / Q, u = X - innerWidth / 2, v = Y - innerHeight / 2;
  const a = k * (Q * c.cy - u * c.cx * c.sy), b = k * u * c.sx, e = u * Q - z * (Q * c.sy + u * c.cx * c.cy);
  const d = k * (Q * c.sx * c.sy - v * c.cx * c.sy), f = k * (Q * c.cx + v * c.sx), g = v * Q - z * (-Q * c.sx * c.cy + v * c.cx * c.cy), D = a * f - b * d;
  return [(e * f - b * g) / D + innerWidth / 2 - l.x, (a * g - e * d) / D + innerHeight / 2 - zTop(l)];
}
function tilt(dt, now) {
  if (reduce || narrow()) return;
  let ax = P.x, ay = P.y; const idle = now - P.last;
  if (!fine && idle > 2600) { const k = Math.min(1, (idle - 2600) / 2500), t = now / 1000; ax = P.x * (1 - k) + Math.sin(t * .31) * .6 * k; ay = P.y * (1 - k) + Math.sin(t * .43 + 1) * .45 * k; }
  if (fine && !P.inside) ax = ay = 0;
  if (CAM.k < 1) { if (now > 1500) CAM.k = Math.min(1, CAM.k + dt * .72); const c = CAM.k * CAM.k * (3 - 2 * CAM.k); ax *= c; ay *= c; }   // still while the hero prints
  const s = 1 - Math.exp(-dt * 3.4); CAM.x += (ax - CAM.x) * s; CAM.y += (ay - CAM.y) * s;
  const cx = innerWidth / 2, cy = innerHeight / 2, Q = ORBIT.persp, touch = fine ? 1 : .6, mag = clamp(Math.hypot(CAM.x, CAM.y) * 1.4 * touch);
  const T = (z, amp) => { const c = camera(amp * touch); return `perspective(${(Q * U).toFixed(1)}px) rotateX(${c.ax.toFixed(3)}deg) rotateY(${c.ay.toFixed(3)}deg) translateZ(${(z * U).toFixed(2)}px) scale(${((Q - z) / Q).toFixed(4)})`; };
  for (const l of ZL) {
    const y = zTop(l), on = y < innerHeight + 260 && y + l.h > -260; if (!on) { if (l.on !== false) { l.on = false; l.e.style.transform = 'none'; } continue; } l.on = true;
    l.e.style.transformOrigin = `${(cx - l.x).toFixed(1)}px ${(cy - y).toFixed(1)}px`; l.e.style.transform = T(l.z, l.amp);
    if (l.shade) l.e.style.opacity = ((.07 + .1 * mag) * CAM.k).toFixed(3);
  }
  const n = $('#nav').style, r = ruler.style, t = T(NAV_Z, 1); n.transformOrigin = `${cx}px ${cy}px`; n.transform = t; r.transformOrigin = `${(cx - ruler.offsetLeft).toFixed(1)}px ${(cy - ruler.offsetTop).toFixed(1)}px`; r.transform = t;
  for (const h of halos) if (playing.has(h.v)) h.e.style.translate = `${(CAM.x * h.w).toFixed(2)}px ${(CAM.y * 5).toFixed(2)}px`;   // the halftone sits a little deeper than the phone, inside its box
}
try { addEventListener('deviceorientation', e => { if (e.gamma == null) return; P.x = clamp(e.gamma / 22, -1, 1); P.y = clamp((e.beta - 45) / 22, -1, 1); P.last = performance.now(); }); } catch (_) {}

/* ---------- tooltip and cursor ---------- */
const tip = $('#tip'), tb = $('#tip .b'), cur = $('#cur'), fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
let tipT = 0; const C = { x: 0, y: 0, rx: 0, ry: 0 };
function showTip(text) { if (text) { if (tb.textContent !== text) tb.textContent = text; tip.classList.add('on'); } else tip.classList.remove('on'); }
function placeTip() { const w = tb.offsetWidth, h = tb.offsetHeight; let x = M.x + 14, y = M.y + 14; if (x + w > innerWidth - 20) x = M.x - w - 14; if (y + h > innerHeight - 20) y = M.y - h - 14; tip.style.transform = `translate3d(${x}px,${y}px,0)`; }
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return; M.vx = clamp(e.clientX - M.x, -60, 60) || 0; M.vy = clamp(e.clientY - M.y, -60, 60) || 0; M.x = e.clientX; M.y = e.clientY; P.x = e.clientX / innerWidth * 2 - 1; P.y = e.clientY / innerHeight * 2 - 1; P.inside = true; P.last = performance.now();
  if (fine) { root.classList.add('mouse'); cur.classList.add('vis2'); cur.classList.toggle('link', !!e.target.closest('a,button')); }
  if (performance.now() > tipT) hoverTip(e.target); placeTip();
}, { passive: true });
function hoverTip(t) { const a = t.closest && t.closest('[data-tip]'); if (a) return showTip(a.dataset.tip); const v = $('#more .vine').getBoundingClientRect(); showTip(t.closest && t.closest('#more') && M.y > v.top + 90 * U && !t.closest('.phone,.nx,h2') ? 'I’m a huge plant lover,\nI have 20+ plants...' : ''); }
root.addEventListener('mouseleave', () => { P.inside = false; M.x = M.y = -9e3; cur.classList.remove('vis2'); showTip(''); });
$$('[data-soon]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); const r = b.getBoundingClientRect(); if (!e.clientX) { M.x = r.left + r.width / 2; M.y = r.bottom - 8; } showTip(b.dataset.soon); placeTip(); tipT = performance.now() + 1800; setTimeout(() => showTip(''), 1900); }));

/* ---------- music, the same faint loop as the riso home ---------- */
const MUS = { on: false, a: null, f: 0 };
function fade(to, ms, done) { clearInterval(MUS.f); const v = MUS.a.volume, t0 = performance.now(); MUS.f = setInterval(() => { const k = clamp((performance.now() - t0) / ms); MUS.a.volume = v + (to - v) * k; if (k === 1) { clearInterval(MUS.f); done && done(); } }, 40); }
$('.snd').addEventListener('click', e => { MUS.on = !MUS.on; if (!MUS.a) { MUS.a = new Audio('media/bg-music-loop.mp4'); MUS.a.loop = true; MUS.a.volume = 0; } $('#nav').classList.toggle('music', MUS.on); e.currentTarget.setAttribute('aria-pressed', MUS.on); if (MUS.on) { MUS.a.play().catch(() => {}); fade(1, 2500); } else fade(0, 700, () => MUS.a.pause()); });
/* ---------- the TL;DR video: opens over the page with its own voice and music, so the page's music steps aside; it closes itself at the end ---------- */
if ($('#film')) { const F = $('#film'), V = $('video', F), S = $('input', F), P = $('.pp', F), T = $('.tm', F), E = $('.te', F); let held = []; let drag = false, was = false;
  const time = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const show = () => { const k = V.duration ? V.currentTime / V.duration : 0; if (!drag) S.value = k * 1000; S.style.setProperty('--v', `calc(.9rem + ${S.value / 1000} * (100% - 1.8rem))`); T.textContent = time(V.currentTime); S.setAttribute('aria-valuetext', time(V.currentTime)); };
  const loop = () => { if (!F.open) return; show(); requestAnimationFrame(loop); };
  const toggle = () => V.paused ? V.play().catch(() => {}) : V.pause();
  const skip = d => { V.currentTime = clamp(V.currentTime + d, 0, V.duration ? V.duration - .05 : 0); show(); };
  const close = () => { if (!F.classList.contains('on')) return; held.forEach(v => v.play().catch(() => {})); held = []; F.classList.remove('on'); V.pause(); root.style.overflow = ''; if (MUS.a && MUS.on) { MUS.a.play().catch(() => {}); fade(1, 1500); } setTimeout(() => { F.close(); V.currentTime = 0; }, reduce ? 0 : 450); };
  $('#tldr').addEventListener('click', () => { if (F.open) return; held = $$('video').filter(v => v !== V && !v.paused); held.forEach(v => v.pause()); /* the page's own demos rest behind the blur */ F.showModal(); root.style.overflow = 'hidden'; void F.offsetWidth; F.classList.add('on'); if (MUS.a && MUS.on) fade(0, 400, () => MUS.a.pause()); V.play().catch(() => {}); loop(); });
  ['play', 'pause'].forEach(n => V.addEventListener(n, () => { F.classList.toggle('paused', V.paused); P.setAttribute('aria-label', V.paused ? 'Play' : 'Pause'); }));
  V.addEventListener('loadedmetadata', () => { E.textContent = time(V.duration); }); $('.rw', F).addEventListener('click', () => skip(-10)); $('.fw', F).addEventListener('click', () => skip(10));
  P.addEventListener('click', toggle); V.addEventListener('click', toggle); V.addEventListener('ended', () => { if (!drag) close(); }); $('.x', F).addEventListener('click', close);
  S.addEventListener('pointerdown', () => { drag = true; was = !V.paused; V.pause(); }); S.addEventListener('input', () => { if (V.duration) V.currentTime = Math.min(S.value / 1000 * V.duration, V.duration - .05); });
  const drop = () => { if (!drag) return; drag = false; if (was) V.play().catch(() => {}); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  F.addEventListener('cancel', e => { e.preventDefault(); close(); }); F.addEventListener('click', e => { if (e.target === F) close(); });
}
document.addEventListener('visibilitychange', () => { if ($('#film')?.open) return; if (MUS.a && MUS.on) document.hidden ? MUS.a.pause() : MUS.a.play().catch(() => {}); });

/* the TL;DR button and the phones play their silent loops while they are on screen */
$$('#tldr video,.phone video').forEach(v => { v.muted = true; if (!reduce) new IntersectionObserver(([e]) => e.isIntersecting ? v.play().catch(() => {}) : v.pause(), { rootMargin: '80px' }).observe(v.closest('.phone') || v); });

/* ---------- layout and the one frame loop ---------- */
function layout() { U = parseFloat(getComputedStyle(root).fontSize) / 10; root.style.setProperty('--k', U); $$('.phone').forEach(p => p.style.setProperty('--s', p.offsetWidth / 1000)); root.classList.add('flat'); K.dirty = true; kLayout(); rLayout(); zLayout(); root.classList.remove('flat'); }
layout(); let lw = innerWidth; addEventListener('resize', () => { if (narrow() && innerWidth === lw) return; lw = innerWidth; layout(); });   // a phone's address bar sliding away is not a new layout
 addEventListener('load', layout); document.fonts && document.fonts.ready.then(layout);
let last = performance.now();
function frame(now) {
  const dt = (now - last) / 1000; last = now; kdd(dt); rTick(); tilt(Math.min(dt, .1), now); tenders(dt); if (typeof VINES !== 'undefined') VINES.step(dt, now); $('#nav').classList.toggle('scrolled', scrollY > innerHeight * .12);
  if (fine) { const k = 1 - Math.exp(-dt * 16); C.rx += (M.x - C.rx) * k; C.ry += (M.y - C.ry) * k; $('#cur .rg').style.translate = `${C.rx}px ${C.ry}px`; $('#cur .dt').style.translate = `${M.x}px ${M.y}px`; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* the end card's phone and title open the next study too, like on the riso home */
{ const go = $('#more .nx .btn'); if (go && !go.dataset.soon) $$('#more .phone, #more .nx h3').forEach(e => { e.style.cursor = 'pointer'; e.addEventListener('click', () => go.click()); }); }

/* ---------- hero prints in: orange, then purple, then the phone settles ---------- */
[['.sub .o', .15, '26rem', 0], ['.sub .p', .4, '-14rem', 0], ['.phone', .35, 0, '60rem'], ['h1', .1, 0, '18rem'], ['.intro', .19, 0, '18rem'], ['.tags', .28, 0, '18rem']].forEach(([s, d, x, y]) => { const e = $('#hero ' + s), r = v => v ? parseFloat(v) / 10 + 'rem' : '0px'; if (!reduce) { e.classList.add('print'); e.style.setProperty('--d', d + 's'); e.style.setProperty('--fx', r(x)); e.style.setProperty('--fy', r(y)); } });
window.__page = { tn, K, TL, layout, CAM, ZL, unproject, shift: v => { tShift = v; } };

/* Nuano only: the results count up once, and the review card can be tried */
$$('[data-count]').forEach(b => { if (reduce) return; const n = +b.dataset.count; new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now(); (function f(t) { const k = clamp((t - t0) / 1300); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(f); })(t0); }, { threshold: .6 }).observe(b); });
{ const box = $('.trybox'), v = $('.vis', box), b = $('.try', box); let off = null;
  const close = () => { if (!off) return; off(); off = null; $('.play', box).remove(); box.classList.remove('on'); v.classList.remove('off'); if (MUS.on && MUS.a) fade(1, 800); if (window.__cs) parent.postMessage('riso-film-end', '*'); b.focus({ preventScroll: true }); };
  b.addEventListener('click', () => { if (off) return; const p = document.createElement('div'); p.className = 'play vis wide line'; p.setAttribute('role', 'group'); p.setAttribute('aria-label', 'A Nuano review you can try'); box.appendChild(p); box.classList.add('on'); v.classList.add('off'); if (MUS.on && MUS.a) fade(.15, 400); if (window.__cs) parent.postMessage('riso-film', '*');   /* inside the home its music pauses while the card is open */
  off = SCENES.play(p, close); });
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && off) { e.stopPropagation(); close(); } }); }
