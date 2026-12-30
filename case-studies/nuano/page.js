/* Case study page behaviour: scale, scenes, scroll-opened decisions, ruler, tenders, tooltip, cursor, music */
/* a case study always opens at its top, from any link, the back button or a reload: the browser must not bring back an old scroll spot */
try { history.scrollRestoration = 'manual'; } catch (_) {}
{ const top = () => scrollTo({ top: 0, left: 0, behavior: 'instant' }); top(); let moved = false; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, () => moved = true, { once: true, passive: true })); addEventListener('load', () => moved || top()); addEventListener('pageshow', e => e.persisted && top()); }
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
root.classList.add('js');
let U = 1;                                   // one design pixel on this screen
const narrow = () => innerWidth <= 900;

/* ---------- "Want to see more work?" leads to Accelerated Checkout until the visitor has seen it, then to the next study they haven't seen (user, 2026-12-28) ----------
   Seen = scrolled through the first quarter. Kept in this browser only ('riso-seen'); if storage is blocked, for as long as the home stays open. All seen: the card written in the page. */
{ const L = {   // in the homepage's order, with the homepage's titles
    checkout: ['checkout<br>conversions<br>2 min faster', 'Accelerated Checkout', 'The redesigned checkout playing on a phone'],
    nuano: ['concept to<br>beta launch<br>in 3 months', 'Nuano', 'The Nuano website playing on a phone'],
    size: ['Simplified<br>Size Selection', 'Simplified Size Selection', 'The catering menu and its size picker playing on a phone'] }, K = Object.keys(L);
  const me = location.pathname.split('/').slice(-2)[0], held = () => { try { return parent.risoSeen = parent.risoSeen || {}; } catch (_) { return {}; } };
  const seen = () => { let s = {}; try { s = JSON.parse(localStorage.getItem('riso-seen')) || {}; } catch (_) {} return { ...held(), ...s }; };
  const mark = () => { const s = seen(); s[me] = 1; try { held()[me] = 1; } catch (_) {} try { localStorage.setItem('riso-seen', JSON.stringify(s)); } catch (_) {} };
  const at = K.indexOf(me), s = seen(), next = at < 0 ? '' : ['checkout', ...K.slice(at + 1), ...K.slice(0, at)].find(k => k !== me && !s[k]), go = $('#more .nx .btn');
  if (next && go.getAttribute('href') !== `../${next}/index.html`) {
    const [title, name, label] = L[next], v = $('#more video'); $('#more .nx h3').innerHTML = title; go.setAttribute('href', `../${next}/index.html`); go.removeAttribute('data-soon'); $('.sr', go).textContent = ` the ${name} case study`;
    $('#more .phone').setAttribute('aria-label', label); v.poster = `../${next}/img/demo-${next}.webp`; v.src = `../${next}/media/demo-${next}.mp4`; }
  window.risoNext = (go.getAttribute('href').match(/^\.\.\/(\w+)\//) || [])[1] || '';   // the home fetches its first scene early
  if (at >= 0) { const look = () => { if (scrollY > (root.scrollHeight - innerHeight) * .25) { mark(); removeEventListener('scroll', look); } }; addEventListener('scroll', look, { passive: true }); } }

/* ---------- scenes play only while they are on screen ---------- */
const TL = new Map();
$$('.vis').forEach(v => { const tl = SCENES.build(v); TL.set(v, tl); if (reduce) tl.pause('still'); });
const playing = new Set();
/* each visual tells its story twice, then rests on its last picture; pointing at it or tapping it plays it once more */
TL.forEach((tl, v) => {
  if (reduce) return; const end = tl.over ? tl.over + .44 : tl.labels.still; let pass = 0; tl.rest = false;
  tl.eventCallback('onRepeat', () => pass++).eventCallback('onUpdate', () => { if (pass && !tl.rest && tl.time() >= end) { tl.rest = true; tl.pause(end); } });
  const again = () => { if (tl.rest && playing.has(v)) { tl.rest = false; pass = 0; tl.play(); } }; v.addEventListener('pointerenter', again); v.addEventListener('click', again);
});
function run(v, on) { if (reduce) return; const tl = TL.get(v); if (on && !playing.has(v)) { playing.add(v); if (!tl.rest) tl.play(); } else if (!on && playing.has(v)) { playing.delete(v); tl.pause(); } }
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
  const list = $('.rows', K.move); K.rowsX = list.offsetLeft; K.rowsY = list.offsetTop + 1; K.visX = $('.vis', K.rows[0]).offsetLeft; K.visY = K.rows.map(r => $('.vis', r).offsetTop);   // where the layers lie inside the list, for their depth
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
$$('[data-mark]:not(li)').forEach(e => {   // numbered points in a list get no tick (user, 2026-12-28)
  const big = !e.dataset.sub, a = document.createElement('a'); a.href = '#' + (e.id || ''); a.className = big ? 'big' : ''; a.innerHTML = `<i></i><span class="sr">${e.dataset.mark}</span>`;
  a.dataset.tip = e.dataset.mark; ruler.appendChild(a); const m = { e, a, row: K.rows.indexOf(e), y: 0 }; R.push(m);
  a.addEventListener('click', ev => { ev.preventDefault(); go(m.y + 2); });
});
function rLayout() { R.forEach(m => { m.y = m.row >= 0 ? kGoto(m.row) : m.e.id === 'hero' ? 0 : m.e.id === 'kdd' ? K.top - 40 * U : m.e.getBoundingClientRect().top + scrollY - (m.e.dataset.sub ? 220 : 130) * U; }); const max = root.scrollHeight - innerHeight; R.forEach(m => m.y = Math.min(m.y, max - 4)); }
let rCur = -1;
function rTick() { let c = 0; R.forEach((m, i) => { if (scrollY >= m.y - (m.row >= 0 ? K.seg * .3 : innerHeight * .22)) c = i; }); if (c === rCur) return; rCur = c; R.forEach((m, i) => { m.a.classList.toggle('on', i === c); m.a.classList.toggle('seen', i < c); if (i === c) m.a.setAttribute('aria-current', 'true'); else m.a.removeAttribute('aria-current'); }); }

/* ---------- full-width sections: the ticks and the nav take the color that reads best on whatever is behind them (user, 2026-12-30) ----------
   Works on any part of any study that has a color of its own and is as wide as the window; nothing to set by hand */
const BAND = { els: [], hit: false, t: 0, veil: $('#nav .veil'), tint: null, items: [] };
BAND.veil.after(BAND.tint = Object.assign(document.createElement('div'), { className: 'veil tint' }));   // the same fade in the band's own color, so the nav stays clear of what passes under it
const lumOf = c => { const m = (c.match(/[\d.]+/g) || []).map(Number); if (m.length < 3 || (m.length > 3 && m[3] < .5)) return null; const [r, g, b] = m.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
function bandFind() {
  const own = e => lumOf(getComputedStyle(e).backgroundColor) !== null;
  const all = $$('main *').filter(e => e.offsetWidth >= innerWidth * .9 && e.offsetHeight > 40 && e.getBoundingClientRect().width >= innerWidth * .9 && !e.closest('.phone') && !e.closest('#nav,#ruler,#foot') && (own(e) || (e.children.length > 1 && [...e.children].every(own))));
  BAND.els = all.filter(e => !all.some(o => o !== e && o.contains(e))); BAND.items = [...R.map(m => m.a.firstElementChild), ...$$('#nav .back span,#nav .r a,#nav .snd')];
}
function bandStep(now) {
  if (!BAND.els.length) return; const v = BAND.veil, H = v.offsetHeight, low = Math.max(H, ruler.offsetHeight ? ruler.offsetTop + ruler.offsetHeight + 40 : 0);
  const on = BAND.els.map(e => { const q = e.getBoundingClientRect(); return { e, top: q.top, bottom: q.bottom }; }).filter(b => b.top < low && b.bottom > 0), b = on.find(b => b.top < H);
  /* the cream fade behind the nav stops exactly where the band begins, so it never turns gray on it */
  let clip = '', tint = 'inset(100% 0 0 0)', col = null;
  if (b) {
    const x0 = v.offsetLeft - innerWidth / 2, x1 = x0 + v.offsetWidth, line = y => { const p = EDGE.at(0, y), q = EDGE.at(innerWidth, y), k = (q[1] - p[1]) / (q[0] - p[0]); return [x0, x1].map(x => (p[1] + (x - p[0]) * k).toFixed(1)); };
    const up = b.top > 0, [l, r] = line(up ? b.top : b.bottom); clip = up ? `polygon(0 -140px,100% -140px,100% ${r}px,0 ${l}px)` : b.bottom < H ? `polygon(0 ${l}px,100% ${r}px,100% 110%,0 110%)` : 'inset(100% 0 0 0)';
    const bg = getComputedStyle(b.e).backgroundColor; if ((col = lumOf(bg)) !== null) { v.nextSibling.style.backgroundColor = bg; tint = up ? `polygon(0 ${l}px,100% ${r}px,100% 110%,0 110%)` : b.bottom < H ? `polygon(0 -140px,100% -140px,100% ${r}px,0 ${l}px)` : 'none'; }
  }
  if (clip !== BAND.clip) v.style.clipPath = BAND.clip = clip; if (tint !== BAND.cut) BAND.tint.style.clipPath = BAND.cut = tint;
  if (!on.length) { if (BAND.hit) { BAND.hit = false; ruler.classList.remove('over'); BAND.items.forEach(e => e.classList.remove('band', 'light')); } return; }
  if (now - BAND.t < 90) return; BAND.t = now; if (!BAND.hit) { BAND.hit = true; ruler.classList.add('over'); }
  const see = BAND.items.map(e => {
    const q = e.getBoundingClientRect(), x = q.left + Math.min(q.width / 2, 40), y = q.top + q.height / 2; if (!q.width || !on.some(b => y > b.top && y < b.bottom)) return null;
    if (col !== null && y > b.top && y < b.bottom && e.closest('#nav')) return col;
    for (const h of document.elementsFromPoint(x, y)) { if (h.closest('#nav,#ruler,#cur,#tip,#edges')) continue; const l = lumOf(getComputedStyle(h).backgroundColor); if (l !== null) return l; } return null;
  });
  BAND.items.forEach((e, i) => { e.classList.toggle('band', see[i] !== null); e.classList.toggle('light', see[i] !== null && .92 / (see[i] + .05) > (see[i] + .05) / .125); });   // cream or purple, whichever stands out more
}

/* ---------- the pictures between two sections (tenders, flashcards, ...): an endless strip drifting left to right, some of them spinning, pushed aside by the mouse ---------- */
const TD = window.STRIP ? STRIP.td : [["03",40.6,254.1,330.7,176.9],["04",414.5,154.8,196,157.5],["05",142.7,326,224.6,200.3],["06",317.7,275.7,286.6,206],["07",-43,40.2,330.1,330.6],["10",589,247.1,139,219],["12",828,244.1,323,151],["14",700,135.1,241,175],["15",1090,155.1,165,264],["16w",1213,338,290,162],["18w",1351,209.1,138,164]];
const LAP = window.STRIP && STRIP.lap || 1452, SPEED = 34, SPIN = window.STRIP ? STRIP.spin : { '04': 15, '10': -19, '15': -16, '18w': 20 }, TILT = window.STRIP && STRIP.tilt || {}, CALM = window.STRIP && STRIP.calm || 1;   // design px between repeats, px a second, seconds for one full turn, resting angle
const LAPS = [0, -LAP, LAP], tBox = $('#tenders'), tn = LAPS.flatMap(lap => TD.map((d, i) => [d[0], d[1] + lap, ...d.slice(2), i])).map(([n, x, y, w, h, i]) => {   // the strip repeats, so wide windows and the tilt never reach its end
  const e = new Image(); e.src = `img/${window.STRIP ? n : 't' + n}.webp`; e.alt = ''; e.loading = 'lazy'; e.draggable = false; Object.assign(e.style, { left: x / 10 + 'rem', top: y / 10 + 'rem', width: w / 10 + 'rem', height: h / 10 + 'rem' }); tBox.appendChild(e);
  return { e, i, x0: x + w / 2, x: x + w / 2, spin: SPIN[n] ? 360 / SPIN[n] : 0, rest: TILT[n] || 0, half: (h * Math.cos((TILT[n] || 0) * Math.PI / 180) + w * Math.abs(Math.sin((TILT[n] || 0) * Math.PI / 180))) / 2, y: y + h / 2, r: Math.max(w, h) / 2, d: (i % 2 ? 1 : -1) * (14 + (i * 7) % 18), t: (i % 3 - 1) * 3.2, px: 0, py: 0, a: 0, vx: 0, vy: 0, va: 0 };
});
/* the band is exactly as tall as its pictures (a spinning one counts as its circle), so the same space above and below it puts it halfway between two sections */
{ const hs = tn.map(t => t.spin ? t.r * .92 : t.half), top = Math.min(...tn.map((t, n) => t.y - hs[n])), end = Math.max(...tn.map((t, n) => t.y + hs[n]));
  tBox.style.height = (end - top) / 10 + 'rem'; tn.forEach(t => { t.y -= top; t.e.style.top = parseFloat(t.e.style.top) - top / 10 + 'rem'; }); }
let tShift = 0;
const M = { x: -9e3, y: -9e3, vx: 0, vy: 0 };
function tenders(dt) {
  const b = tBox.getBoundingClientRect(); if (b.bottom < -80 || b.top > innerHeight + 80) return;
  const p = clamp((innerHeight - b.top) / (innerHeight + b.height)) - .5, [mx, my] = unproject(ZL.find(l => l.e === tBox), EDGE.out(M.x, M.y) ? -9e3 : M.x, M.y).map(v => v / U), reach = innerWidth / U * (narrow() ? 1.2 : .72); dt = Math.min(dt, .04);
  if (!reduce) tShift = (tShift + SPEED * dt) % (LAP * 3); const now = performance.now() / 1000;
  for (const t of tn) {
    t.x = (t.x0 + tShift + LAP) % (LAP * 3) - LAP; const go = t.x - t.x0, bob = reduce ? 0 : Math.sin(now * .5 + t.i * 1.9) * (t.spin ? 9 : 5) * CALM, turn = reduce ? t.rest : t.spin ? now * t.spin % 360 : t.rest + Math.sin(now * .37 + t.i * 2.3) * 5 * CALM;
    const off = Math.abs(t.x - 720) - t.r > reach; if (off !== t.off) { t.off = off; t.e.style.display = off ? 'none' : ''; } if (off) continue;
    if (!reduce) {
      const dx = t.x + t.px - mx, dy = t.y + t.py - my, q = Math.hypot(dx, dy) / (t.r + 34);
      if (q < 1) { const f = (1 - q) * 26; t.vx += (M.vx * f * .55 + dx * f * .5) * dt; t.vy += (M.vy * f * .55 + dy * f * .5) * dt; t.va += (M.vx * Math.sign(-dy || 1) + M.vy * Math.sign(dx || 1)) * f * dt * .16; }
      t.vx += (-34 * t.px - 6.2 * t.vx) * dt; t.vy += (-34 * t.py - 6.2 * t.vy) * dt; t.va += (-30 * t.a - 5.6 * t.va) * dt;
      t.px += t.vx * dt; t.py += t.vy * dt; t.a = clamp(t.a + t.va * dt, -16, 16);
    }
    const y = reduce ? 0 : p * t.d * 3.2 * CALM + bob;
    t.e.style.transform = `translate3d(${((go + t.px) * U).toFixed(2)}px,${((y + t.py) * U).toFixed(2)}px,0) rotate(${(turn + t.a).toFixed(2)}deg)`;
  }
  M.vx *= .86; M.vy *= .86;
}

/* ---------- the phones to try: an arrow draws in at the thing to tap, right when the phone comes into view, and again whenever someone has stopped for a while (user, 2026-12-28) ----------
   proto.js gives every phone a next(): what to tap now, or nothing. The arrow is the user's own from Figma, tip at 0,0. */
const TAP = { first: 900, idle: 4500, again: 9000 }; let tapped = -1e9;   // milliseconds: after it comes into view, after the last tap or scroll in the phone, before an untouched arrow draws once more
$$('.dev').forEach((dev, n) => {
  if (!dev.next) return; const app = $('.app', dev), a = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); a.setAttribute('class', 'tapa' + (/^(page|express)$/.test(dev.dataset.proto) ? '' : ' dk')); a.setAttribute('aria-hidden', 'true');
  const d = ['M41.6-45.3C71.6-34.8 45.1 0 0 0', 'M0 0 9.5-10', 'M0 0 11.5 9.5'], g = c => `<g class="${c}">${d.map((p, i) => `<path class="${i ? 'h' : 's'}" pathLength="100" d="${p}"/>`).join('')}</g>`; a.innerHTML = g('o') + g('i'); $('.in', dev).appendChild(a);
  let on = null, since = 0, last = 0, seen = false, used = false, auto = 0;
  const hide = () => { on = null; a.classList.remove('on'); }, act = () => { last = tapped = performance.now(); used = true; hide(); };
  const where = el => { const A = app.getBoundingClientRect(), k = 375 / A.width; let r = el.getBoundingClientRect(), x = r.right, y = r.top + r.height / 2; if (el.ownerDocument !== document) { const f = $('iframe', app).getBoundingClientRect(), q = f.width / 393; x = f.left + x * q; y = f.top + y * q; } return [(x - A.left) * k, (y - A.top) * k, r.width]; };
  const put = el => { const [x, y, w] = where(el), c = el.matches('.cv'); a.style.left = x - (c ? w * .4 : 5) + 'px'; a.style.top = y + 'px'; };
  const draw = el => { a.classList.remove('on'); put(el); void a.getBoundingClientRect(); a.classList.add('on'); on = el; since = performance.now(); };
  dev.addEventListener('pointerdown', act); dev.addEventListener('keydown', act); app.addEventListener('scroll', () => { const t = performance.now(); if (t < auto) return; last = t; hide(); }, { capture: true, passive: true });
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) last = performance.now() + n * 700; seen = e.isIntersecting; if (!seen) hide(); }, { threshold: .45 }).observe(dev);
  setInterval(() => {
    if (!seen || document.hidden) return; const t = performance.now(), el = dev.next();
    if (on) { if (el !== on) { hide(); last = t; } else if (t - since > TAP.again && t - tapped > TAP.again && !reduce) draw(el); else put(el); return; }
    if (!el || t < auto || t - last < (used ? TAP.idle : TAP.first)) return;
    /* first bring it into the phone's own view, never moving the page */
    const [x, y] = where(el), sc = el.closest('.sc'), row = el.closest('.circ2'), how = reduce ? 'auto' : 'smooth';
    if (row && x > 380) { auto = t + 800; row.scrollTo({ left: 1e4, behavior: how }); return; }
    if (sc && (y < 70 || y > 712)) { auto = t + 800; sc.scrollTo({ top: sc.scrollTop + y - 400, behavior: how }); if (Math.abs(sc.scrollTop - Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, sc.scrollTop + y - 400))) > 2) return; }
    draw(el);
  }, 200);
});

/* ---------- depth tilt, the riso home's camera: 1700 deep, 10 degrees sideways, 4 up and down ----------
   Every [data-z] layer turns around the middle of the window; deeper layers travel further. At rest nothing moves. */
const CAM = { x: 0, y: 0, k: 0 }, P = { x: 0, y: 0, inside: false, last: 0 }, ORBIT = { persp: 1700, x: 4, y: 10 }, NAV_Z = -8, RULER_Z = -20,   // the ruler's depth, the same in every section
  zs = l => l.zm !== null && narrow() ? l.zm : l.z * (narrow() ? .68 : 1),   // phones: two thirds of the desktop depth, like the riso home; data-zm sets a phone depth of its own
  touch = () => fine && !narrow() ? 1 : .85;
/* every section title sits at -100 and what shares its block keeps the block's own depth. The wavy lines float at 8 */
$$('section h2').forEach(h => { const t = h.parentNode; if (!t.dataset.z || t.matches('.move')) return; [...t.children].forEach(c => { c.dataset.z = c === h ? -100 : t.dataset.z; }); t.removeAttribute('data-z'); });
$('#more h2').dataset.z = -100;
$$('.wave').forEach(w => { w.dataset.z = -100; });
$$('#hero .intro').forEach(e => { e.dataset.z = -100; }); $$('#hero .tags').forEach(e => { e.dataset.z = -180; });
/* two cards side by side: the pictures of both cards at -180, their titles at -80 and their words at -60 */
$$('.pair').forEach(p => {
  [...p.children].forEach(b => { [...b.children].forEach(c => { c.dataset.z = c.matches('h3') ? -80 : c.matches('.t') ? -60 : -180; }); b.removeAttribute('data-z'); });
});
const ZL = $$('[data-z]').map(e => ({ e, z: +e.dataset.z, zm: e.dataset.zm ? +e.dataset.zm : null, amp: e.closest('#hero,#more,#foot') ? 1 : .7, on: null })), halos = $$('.halo').map(e => ({ e, v: e.closest('.vis'), w: e.closest('.wide') ? 6 : 12 }));
/* the wide soft shadow under the hero layers, which shows as they turn */
['#hero h1 em', '#hero h1 span'].filter(s => $(s)).forEach(s => { const e = $(s), l = ZL.find(l => l.e === (e.closest('[data-z]'))), c = e.cloneNode(true); c.classList.add('shade'); c.removeAttribute('data-z'); c.setAttribute('aria-hidden', 'true'); const b = l.e; b.parentNode.insertBefore(c, b); const m = { e: c, z: l.z - 70, zm: null, amp: 1, on: null, shade: true, of: e, base: b }; ZL.push(m); c.dataset.z = m.z; });
function zLayout() {
  for (const l of ZL) if (l.shade) { const o = l.of, x = o.offsetLeft, y = o.offsetTop; Object.assign(l.e.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' }); }
  for (const l of ZL) { const b = l.e.getBoundingClientRect(); l.x = b.left; l.y = b.top + scrollY - (l.e === K.move ? K.shift || 0 : 0); l.h = b.height; l.q = +getComputedStyle(l.e).zoom || 1; l.on = null; }
}
const camera = amp => { const r = Math.PI / 180, ay = -CAM.x * ORBIT.y * amp, ax = CAM.y * ORBIT.x * amp; return { ax, ay, sx: Math.sin(ax * r), cx: Math.cos(ax * r), sy: Math.sin(ay * r), cy: Math.cos(ay * r) }; };
const zTop = l => l.y - scrollY + (l.e === K.move ? K.shift : 0);
/* where a point of the window lands on a tilted layer, in that layer's own pixels */
function unproject(l, X, Y) {
  const c = camera(l.amp * touch()), Q = ORBIT.persp * U, z = zs(l) * U, k = (Q - z) / Q, u = X - innerWidth / 2, v = Y - innerHeight / 2;
  const a = k * (Q * c.cy - u * c.cx * c.sy), b = k * u * c.sx, e = u * Q - z * (Q * c.sy + u * c.cx * c.cy);
  const d = k * (Q * c.sx * c.sy - v * c.cx * c.sy), f = k * (Q * c.cx + v * c.sx), g = v * Q - z * (-Q * c.sx * c.cy + v * c.cx * c.cy), D = a * f - b * d;
  return [(e * f - b * g) / D + innerWidth / 2 - l.x, (a * g - e * d) / D + innerHeight / 2 - zTop(l)];
}
/* Key design decisions: the list is one plane at -60 (its lines) and the rows clip what is inside them, so a deeper layer cannot simply get
   its own depth. Each one gets the flat matrix that lands it on the window exactly where a layer of that depth would be. */
const KZ = { h2: -100, words: -80, vis: -180 }, KL = { l: ZL.find(l => l.e === K.move), h2: $('h2', K.move), rows: K.rows.map(r => ({ h3: $('h3', r), d: $('.d', r), vis: $('.vis', r) })) };
if (!reduce) K.rows.forEach(r => { r.style.overflow = 'visible'; r.style.contain = 'layout'; r.style.clipPath = 'inset(0 -40px)'; });   // room at the sides, so a picture that slides is not cut off
/* window point = plane(z) x point on the layer, both measured from the middle of the window */
function plane(z, c) { const Q = ORBIT.persp * U, k = (Q - z) / Q, m = [k * c.cy, 0, z * c.sy, k * c.sx * c.sy, k * c.cx, -z * c.sx * c.cy]; return [...m, k * c.cx * c.sy / Q, -k * c.sx / Q, 1 - z * c.cx * c.cy / Q]; }
function kDepth(cx, cy) {
  const l = KL.l; if (!l.on) return;
  const c = camera(l.amp * touch()), s = narrow() ? .68 : 1, [a, b, d, e, f, g, h, i, j] = plane(zs(l) * U, c), x0 = cx - l.x, y0 = cy - zTop(l);
  const V = [f * j - g * i, d * i - b * j, b * g - d * f, g * h - e * j, a * j - d * h, d * e - a * g, e * i - f * h, b * h - a * i, a * f - b * e];   // the way back from the window to the list's own plane
  const to = z => { const m = plane(z * s * U, c), H = [0, 1, 2].flatMap(r => [0, 1, 2].map(q => V[r * 3] * m[q] + V[r * 3 + 1] * m[q + 3] + V[r * 3 + 2] * m[q + 6])).map((v, _, A) => v / A[8]), n = v => +v.toFixed(8); return `matrix3d(${[H[0], H[3], 0, H[6], H[1], H[4], 0, H[7], 0, 0, 1, 0, H[2], H[5], 0, 1].map(n)})`; };
  const put = (e, x, y, m) => { e.style.transformOrigin = `${(x0 - x).toFixed(1)}px ${(y0 - y).toFixed(1)}px`; e.style.transform = m; };
  const m3 = to(KZ.words), mv = to(KZ.vis); put(KL.h2, KL.h2.offsetLeft, KL.h2.offsetTop, to(KZ.h2));
  let y = K.rowsY; KL.rows.forEach((r, n) => { const v = +K.o[n].split(/true|false/)[0] || 0, t = (K.closed - K.titleH[n]) / 2; const top = y + t + (K.txH[n] - t) * v; put(r.h3, K.rowsX, top, m3); if (v > .002) { put(r.d, K.rowsX, top + r.d.offsetTop, m3); put(r.vis, K.rowsX + K.visX, y + K.visY[n], mv); } y += K.closed + (K.openH[n] - K.closed) * v + 1; });
}
/* ----- edges: made by riso-footer/footer.py from edges.js ----- */
/* The sheet's side edges (user, 2026-12-30): on wide screens the paper is narrower than the window and lies on the footer's cream.
   Everything is printed on the sheet, only the purple frame is not. The last piece of edge, with the corners, belongs to the footer's rip. */
const EDGE = (() => {
  const TH = 1600, HALF = 740, OUT = 44, INN = 20, TILE = 480, root = document.documentElement, mk = (p, c) => { const e = document.createElement('div'); e.className = c; p.append(e); return e; };
  const S = { on: false, t: 1, half: innerWidth / 2 }; let box, sheet, table, run, foot, tear, ends, cam = null, W = 0, H = 0, hid = null, m = 0;
  function make() {
    foot = document.getElementById('foot'); tear = foot.querySelector('.ft-tear');
    box = mk(document.body, ''); box.id = 'edges'; box.setAttribute('aria-hidden', 'true'); sheet = mk(box, 'es');
    table = ['l', 'r'].map(k => mk(mk(sheet, 'tb ' + k), 'tx')); run = mk(sheet, 'rn');
    for (const k of ['l', 'r']) { for (const n of [1, 2]) mk(run, 'pc ' + k).style.top = `calc(${-TH * n}*var(--et))`; mk(tear, 'pc end ' + k); }
    ends = [...tear.querySelectorAll('.pc.end')];
  }
  S.fit = () => {
    W = innerWidth; H = innerHeight; S.t = Math.max(.8, Math.min(W / 1440, H / 900)); const on = W >= 1800 && W / 2 - HALF * S.t >= 56;   // laptops and phones: the sheet fills the window, as before
    S.half = on ? HALF * S.t : W / 2; if (on !== S.on) { S.on = on; root.classList.toggle('edges', on); } if (!on) return;
    if (!box) make(); root.style.setProperty('--et', S.t + 'px'); hid = null;
    const w = Math.ceil(W / 2 - S.half + W * .16), gap = (OUT - 10) * S.t; m = parseFloat(getComputedStyle(foot).marginTop) * -1 - 60 * S.t;   // the footer's --m
    table.forEach((e, i) => { const b = e.parentNode.style; b.width = w + 'px'; b[i ? 'left' : 'right'] = `calc(50% + ${S.half + gap}px)`; const x = i ? S.half + gap : -S.half - gap - w; e.style.backgroundPosition = `${-TILE / 2 - x}px 0`; });
  };
  const lens = (ax, ay, p, py) => { const r = Math.PI / 180, u = ax * r, v = ay * r; return { py, p, sx: Math.sin(u), cx: Math.cos(u), sy: Math.sin(v), cy: Math.cos(v) }; };
  /* ax, ay: the camera in degrees; p: its distance; far: the last section's calmer camera { py, amp }, met on the way to the corners */
  S.step = (ax, ay, p, far) => {
    if (W !== innerWidth || H !== innerHeight) S.fit(); if (!S.on) { cam = lens(ax, ay, p, H / 2); return; }
    const Y = foot.getBoundingClientRect().top; let py = H / 2, a = 1;
    if (far) { let q = Math.min(1, Math.max(0, (1.8 * H - Y) / (.6 * H))); q = q * q * (3 - 2 * q); py += (far.py - py) * q; a += (far.amp - 1) * q; }
    sheet.style.transformOrigin = `50% ${py.toFixed(1)}px`; sheet.style.transform = ax || ay ? `perspective(${p.toFixed(1)}px) rotateX(${(ax * a).toFixed(3)}deg) rotateY(${(ay * a).toFixed(3)}deg)` : 'none';
    cam = lens(ax * a, ay * a, p, py);
    const th = TH * S.t, far1 = 1.2 * H, y = Y > far1 ? far1 + (Y - far1) % th : Y, own = Y < H + 100;   // near the end the footer carries the edge itself, so the corners never lag behind the scroll
    if (own !== hid) { hid = own; run.style.visibility = own ? 'hidden' : ''; for (const e of ends) e.style.visibility = own ? '' : 'hidden'; }   // only ever one of the two
    if (!own) run.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
    const ph = (((Y + 74 * S.t + m) % TILE) + TILE) % TILE; for (const e of table) e.style.transform = `translate3d(0,${ph.toFixed(1)}px,0)`;
  };
  /* is this point of the window past the paper's side edge? Notes and hovers stop there (user, 2026-12-30) */
  S.out = (x, y) => S.on && !!cam && Math.abs(S.at(x, y)[0]) > S.half;
  S.at = (x, y) => {   // a point of the window, put back onto the tilted sheet: [from the middle of the window, from its top]
    if (!cam) return [x - W / 2, y]; const { p, sx, cx, sy, cy } = cam, dx = x - W / 2, dy = y - cam.py;
    const A = cy * p - dx * sy * cx, B = dx * sx, C = sy * sx * p - dy * sy * cx, D = cx * p + dy * sx, k = A * D - B * C; return [(dx * p * D - B * dy * p) / k, cam.py + (A * dy * p - C * dx * p) / k];
  };
  S.right = () => S.on ? W / 2 + S.half : innerWidth;   // notes turn to the left before they would hang over the edge
  return S;
})();
/* ----- end edges ----- */
function tilt(dt, now) {
  if (reduce) return EDGE.step(0, 0, 1);
  phoneTilt(); let ax = P.x, ay = P.y;   // mouse, tilt or a finger only: the page never drifts by itself (user, 2026-12-28)
  if (fine && !P.inside) ax = ay = 0;
  if (CAM.k < 1) { if (now > 1500) CAM.k = Math.min(1, CAM.k + dt * .72); const c = CAM.k * CAM.k * (3 - 2 * CAM.k); ax *= c; ay *= c; }   // still while the hero prints
  const s = 1 - Math.exp(-dt * (P.tilt ? 5.2 : 3.4)); CAM.x += (ax - CAM.x) * s; CAM.y += (ay - CAM.y) * s;
  const cx = innerWidth / 2, cy = innerHeight / 2, Q = ORBIT.persp, tk = touch(), mag = clamp(Math.hypot(CAM.x, CAM.y) * 1.4 * tk);
  const T = (z, amp, u = U) => { const c = camera(amp * tk); return `perspective(${(Q * u).toFixed(1)}px) rotateX(${c.ax.toFixed(3)}deg) rotateY(${c.ay.toFixed(3)}deg) translateZ(${(z * u).toFixed(2)}px) scale(${((Q - z) / Q).toFixed(4)})`; };
  for (const l of ZL) {
    const y = zTop(l), on = y < innerHeight + 260 && y + l.h > -260; if (!on) { if (l.on !== false) { l.on = false; l.e.style.transform = 'none'; } continue; } l.on = true;
    l.e.style.transformOrigin = `${((cx - l.x) / l.q).toFixed(1)}px ${((cy - y) / l.q).toFixed(1)}px`; l.e.style.transform = T(zs(l), l.amp, U / l.q);   // l.q: the tenders are zoomed out on phones
    if (l.shade) l.e.style.opacity = ((.07 + .1 * mag) * CAM.k).toFixed(3);
  }
  kDepth(cx, cy);
  { const c = camera(tk); EDGE.step(c.ax, c.ay, Q * U, null); if (P.inside && performance.now() > tipT && EDGE.out(M.x, M.y)) showTip(''); }   // the sheet's side edges
  const n = $('#nav').style, r = ruler.style, t = T(NAV_Z, 1); n.transformOrigin = `${cx}px ${cy}px`; n.transform = t; r.transformOrigin = `${(cx - ruler.offsetLeft).toFixed(1)}px ${(cy - ruler.offsetTop).toFixed(1)}px`; r.transform = T(RULER_Z, 1);
  for (const h of halos) if (playing.has(h.v)) h.e.style.translate = `${(CAM.x * h.w).toFixed(2)}px ${(CAM.y * 5).toFixed(2)}px`;   // the halftone sits a little deeper than the phone, inside its box
}
/* phone tilt, the same code on the home and in every case study (user, 2026-12-30: "barely noticeable" on phones). About 11 degrees is a full turn, measured from
   the way the phone is being held, not from a fixed angle. The resting angle follows only while the hand really moves, so nothing drifts by itself */
const LEAN=window.LEAN={x:0,y:0,t:0,full:11,bx:null,by:0,lx:0,ly:0};
function readTilt(e){
  if(e.beta==null||e.gamma==null) return false; const r=Math.PI/180, b=e.beta*r, g=e.gamma*r, a=((screen.orientation&&screen.orientation.angle)||window.orientation||0)+360, T=LEAN;
  let gx=Math.cos(b)*Math.sin(g), gy=-Math.sin(b), q=Math.round(a/90)%4; const gz=-Math.cos(b)*Math.cos(g);   // which way is down, as the screen sees it (also sideways)
  if(q===1) [gx,gy]=[-gy,gx]; else if(q===2) [gx,gy]=[-gx,-gy]; else if(q===3) [gx,gy]=[gy,-gx];
  const X=Math.atan2(gx,Math.hypot(gz,.4))/r, Y=Math.atan2(-gy,-gz)/r, turn=d=>((d+540)%360)-180, lim=v=>Math.max(-1,Math.min(1,v));
  if(T.bx===null||T.q!==q){ T.bx=T.lx=X; T.by=T.ly=Y; T.q=q; }
  const k=Math.min(1,Math.max(0,Math.abs(X-T.lx)+Math.abs(turn(Y-T.ly))-.25)*.03); T.lx=X; T.ly=Y; T.bx+=(X-T.bx)*k; T.by+=turn(Y-T.by)*k;
  let dx=X-T.bx, dy=turn(Y-T.by); const far=T.full*1.4; if(Math.abs(dx)>far){ T.bx=X-Math.sign(dx)*far; dx=X-T.bx; } if(Math.abs(dy)>far){ T.by=Y-Math.sign(dy)*far; dy=turn(Y-T.by); }
  T.x=lim(dx/T.full); T.y=lim(dy/T.full); T.t=Date.now(); return true; }
try { addEventListener('deviceorientation', readTilt); } catch (_) {}
/* inside the home, the home's own reading is used, so opening a study never changes the resting angle */
function phoneTilt() { let T = LEAN; if (window.__cs) try { if (parent.LEAN && parent.LEAN.t >= T.t) T = parent.LEAN; } catch (_) {} if (Date.now() - T.t < 1000) { P.x = T.x; P.y = T.y; P.tilt = true; } }
/* an iPhone asks for permission to read its tilt on a tap; a first touch that was a scroll cannot ask, so the next one tries again */
let tiltAsk=false; addEventListener('touchend',()=>{ if(tiltAsk||reduce) return; tiltAsk=true;
  try{ if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(()=>{ tiltAsk=false; }); }catch(_){} },{passive:true});

/* ---------- tooltip and cursor ---------- */
const tip = $('#tip'), tb = $('#tip .b'), cur = $('#cur'), fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
let tipT = 0; const C = { x: 0, y: 0, rx: 0, ry: 0 };
function showTip(text) { if (text) { if (tb.textContent !== text) tb.textContent = text; tip.classList.add('on'); } else tip.classList.remove('on'); }
function placeTip() { const w = tb.offsetWidth, h = tb.offsetHeight; let x = M.x + 14, y = M.y + 14; if (x + w > EDGE.right() - 20) x = M.x - w - 14; if (y + h > innerHeight - 20) y = M.y - h - 14; tip.style.transform = `translate3d(${x}px,${y}px,0)`; }
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return; M.vx = clamp(e.clientX - M.x, -60, 60) || 0; M.vy = clamp(e.clientY - M.y, -60, 60) || 0; M.x = e.clientX; M.y = e.clientY; P.x = e.clientX / innerWidth * 2 - 1; P.y = e.clientY / innerHeight * 2 - 1; P.inside = true; P.last = performance.now();
  if (fine) { root.classList.add('mouse'); cur.classList.add('vis2'); const go = e.target.closest('#more .phone'), l = !!e.target.closest('a,button,#more .nx h3'); cur.classList.toggle('link', l); cur.classList.toggle('cs', !!go && !$('#more .nx .btn').dataset.soon); }
  if (performance.now() > tipT) hoverTip(e.target); placeTip();
}, { passive: true });
function hoverTip(t) { if (EDGE.out(M.x, M.y)) return showTip(''); const a = t.closest && t.closest('[data-tip]'); if (a) return showTip(a.dataset.tip); const v = $('#more .vine').getBoundingClientRect(); showTip(t.closest && t.closest('#more') && M.y > v.top + 90 * U && !t.closest('.phone,.nx,h2') ? 'I’m a huge plant lover,\nI have 20+ plants...' : ''); }
root.addEventListener('mouseleave', () => { P.inside = false; M.x = M.y = -9e3; cur.classList.remove('vis2'); showTip(''); });
$$('[data-soon]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); const r = b.getBoundingClientRect(); if (!e.clientX) { M.x = r.left + r.width / 2; M.y = r.bottom - 8; } showTip(b.dataset.soon); placeTip(); tipT = performance.now() + 1800; setTimeout(() => showTip(''), 1900); }));

addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') cur.classList.add('down'); }); addEventListener('pointerup', () => cur.classList.remove('down'));
if (fine) $('.snd').dataset.tip = 'Chill beats are how I find my flow.\nPress play and join me.';   // the home's note on the music bars

/* ---------- click sound, the same as the riso home: every link and button clicks, only while the sound is on ----------
   inside the home, the home plays it (caseClick), on its own; opened alone, the page plays media/click.mp3 itself. Not inside app screens or the video player */
const SFX = { vol: .16, ctx: null, buf: null };
async function sfxClick() {
  if (window.__cs) { try { parent.caseClick(); } catch (_) {} return; }
  if (!MUS.on) return; try { SFX.ctx = SFX.ctx || new (window.AudioContext || window.webkitAudioContext)(); const c = SFX.ctx; c.resume(); if (!SFX.buf) SFX.buf = await c.decodeAudioData(await (await fetch('media/click.mp3')).arrayBuffer()); const s = c.createBufferSource(), g = c.createGain(); s.buffer = SFX.buf; g.gain.value = SFX.vol; s.connect(g); g.connect(c.destination); s.start(); } catch (_) {}
}
let clickOff = false;   // so turning the sound off still clicks, as on the home
addEventListener('click', e => { if (e.target.closest('.snd')) clickOff = MUS.on; }, true);
addEventListener('click', e => { const t = e.target.closest && e.target.closest('a,button'); if (!t || t.closest('.app,.play,#film')) return; if (clickOff && !MUS.on) { clickOff = false; MUS.on = true; sfxClick(); MUS.on = false; return; } sfxClick(); });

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
/* a video far down the page is fetched when the visitor is about two screens away from it, not when the page opens (user, 2026-12-28) */
const soon = (e, go) => { const o = new IntersectionObserver(([n]) => { if (n.isIntersecting) { o.disconnect(); go(); } }, { rootMargin: '200% 0px' }); o.observe(e); };
$$('#more .phone video').forEach(v => soon(v.closest('.phone'), () => { v.preload = 'auto'; }));
$$('#tldr video,.phone video').forEach(v => { v.muted = true; if (!reduce) new IntersectionObserver(([e]) => e.isIntersecting ? v.play().catch(() => {}) : v.pause(), { rootMargin: '80px' }).observe(v.closest('.phone') || v); });

/* ---------- layout and the one frame loop ---------- */
function layout() { U = parseFloat(getComputedStyle(root).fontSize) / 10; root.style.setProperty('--k', U); $$('.phone').forEach(p => p.style.setProperty('--s', p.offsetWidth / 1000)); root.classList.add('flat'); K.dirty = true; kLayout(); rLayout(); bandFind(); zLayout(); root.classList.remove('flat'); }
layout(); let lw = innerWidth; addEventListener('resize', () => { if (narrow() && innerWidth === lw) return; lw = innerWidth; layout(); });   // a phone's address bar sliding away is not a new layout
 addEventListener('load', layout); document.fonts && document.fonts.ready.then(layout);
let last = performance.now();
function frame(now) {
  const dt = (now - last) / 1000; last = now; kdd(dt); rTick(); tilt(Math.min(dt, .1), now); tenders(dt); if (typeof VINES !== 'undefined') VINES.step(dt, now); bandStep(now); $('#nav').classList.toggle('scrolled', scrollY > innerHeight * .12);
  if (fine) { const k = 1 - Math.exp(-dt * 16); C.rx += (M.x - C.rx) * k; C.ry += (M.y - C.ry) * k; $('#cur .rg').style.translate = `${C.rx}px ${C.ry}px`; $('#cur .dt').style.translate = `${M.x}px ${M.y}px`; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* the end card's phone and title open the next study too, like on the riso home */
/* the next study's title: each line gets the riso home's hover, a pale orange Libre Bodoni echo that slides in behind it (style.css, .nx .ln) */
{ const h = $('#more .nx h3'); if (h) h.innerHTML = h.innerHTML.split(/<br[^>]*>/).map(t => `<span class="ln" data-t="${t.trim()}">${t.trim()} </span>`).join(''); }
{ const go = $('#more .nx .btn'); if (go) $$('#more .phone, #more .nx h3').forEach(e => { e.style.cursor = 'pointer'; e.addEventListener('click', () => go.click()); }); }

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
