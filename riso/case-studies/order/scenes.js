/* The moving app screens. Each scene is one GSAP timeline that loops: a story blinks between repeats, a back and forth just pauses 1 second.
   All numbers are design pixels inside a 336 x 400 box; the phone's screen is 187 x 405 at 74,37. */
const SCENES = (() => {
  const EASE = 'power3.inOut', OUT = 'power3.out', SOFT = 'expo.out';
  const el = (cls, parent, tag = 'div') => { const e = document.createElement(tag); e.className = cls; parent.appendChild(e); return e; };
  const img = (src, parent, cls = 'l') => { const e = el(cls, parent, 'img'); e.src = `img/${src}.webp`; e.alt = ''; e.decoding = 'sync'; e.draggable = false; return e; };

  /* a phone with a screen, a tap dot and helpers */
  function phone(stage, x = 0, y = 0) {
    const g = el('ph', stage); gsap.set(g, { x, y });
    img('phone', g, 'shell');
    const scr = el('scr', g), ring = el('ring', g), dot = el('dot', g);
    return { g, scr, ring, dot, x, y };
  }
  const layer = (P, src, vars = {}) => { const i = img(src, P.scr); gsap.set(i, vars); return i; };
  const dim = P => el('dim', P.scr);
  /* a screen that can scroll under its own title bar: move .in up, the bar stays */
  function page(P, src, bar, vars = {}) {
    const w = el('l', P.scr); w.style.height = '405px'; w.style.overflow = 'hidden'; w.in = el('l', w); img(src, w.in);
    const h = el('l', w); Object.assign(h.style, { height: bar + 'px', overflow: 'hidden' }); img(src, h); gsap.set(w, vars); return w;
  }
  /* a row that lifts off the screen: a strip of a screenshot, y and h in screen pixels */
  function lift(P, src, y, h, srcY = 0, w = 187) {
    const e = el('lift', P.g); Object.assign(e.style, { left: '74px', top: 37 + y + 'px', width: w + 'px', height: h + 'px' });
    const i = img(src, e, ''); i.style.top = -srcY + 'px'; return e;
  }
  /* the user's curved arrow, its tip at x,y; dir 1 points left */
  function arrow(P, x, y, flip = 1, rot = 0) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'arw'); s.setAttribute('width', 30); s.setAttribute('height', 46);
    s.style.left = x + 'px'; s.style.top = y - 6 + 'px'; s.style.transform = `scaleX(${flip}) rotate(${rot}deg)`; s.style.transformOrigin = '0 6px';
    s.innerHTML = '<path pathLength="100" d="M15 46C27 28 25 12 1.5 6"/><path pathLength="100" d="M1.5 6 10 .5"/><path pathLength="100" d="M1.5 6 7.5 14.5"/>'; P.g.appendChild(s);
    const p = s.querySelectorAll('path'); gsap.set(p, { strokeDasharray: '100 110', strokeDashoffset: 102, opacity: 0 }); return p;
  }
  /* timeline verbs */
  /* the user's rule: arrows always draw in, from the stem to the tip; the two short lines then open from the tip */
  const draw = (tl, a, at) => { tl.set(a[0], { opacity: 1 }, at).to(a[0], { strokeDashoffset: 0, duration: .65, ease: 'power2.inOut' }, at).set([a[1], a[2]], { opacity: 1 }, '>-.04').to([a[1], a[2]], { strokeDashoffset: 0, duration: .22, ease: 'power2.out' }, '<'); };
  const undraw = (tl, a, at) => tl.to(a, { opacity: 0, duration: .3 }, at);
  const up = (tl, e, at, x = 0) => tl.to(e, { opacity: 1, duration: .12, ease: 'none' }, at).to(e, { scale: 1.09, x, y: -2, duration: .7, ease: SOFT }, at);
  const down = (tl, e, at) => tl.to(e, { scale: 1, x: 0, y: 0, duration: .45, ease: EASE }, at).to(e, { opacity: 0, duration: .12, ease: 'none' }, '>-.05');
  /* the finger glides to x,y (screen pixels), presses and lifts */
  function tap(tl, P, x, y, at, from) {
    const X = 74 + x, Y = 37 + y, f = from || [26, 34];
    tl.set(P.dot, { x: X + f[0], y: Y + f[1], scale: 1.25 }, at).to(P.dot, { opacity: 1, duration: .25 }, at).to(P.dot, { x: X, y: Y, scale: 1, duration: .5, ease: 'power3.out' }, at)
      .to(P.dot, { scale: .72, duration: .13, ease: 'power2.in' }, '>').set(P.ring, { x: X, y: Y, scale: .8, opacity: .9 }, '>')
      .addLabel('t' + at).to(P.ring, { scale: 2.5, opacity: 0, duration: .6, ease: 'power2.out' }, '<').to(P.dot, { scale: 1.1, opacity: 0, duration: .32 }, '<.06');
    return at + .63;   // the moment of the press
  }
  /* the dark green concept: a row with a right arrow opens a new view that slides in from the right, over the page; going back slides it out again */
  const GREEN = '#004c29';
  function view(P, title) {
    const v = el('l view', P.scr); v.innerHTML = `<svg viewBox="0 0 10 10"><path d="M9.2 5H.9M4.6 1.1.8 5l3.8 3.9"/></svg><b>${title}</b>`; gsap.set(v, { x: 200 }); gsap.set(P.scr.firstChild, { filter: 'brightness(1)' }); return v;
  }
  const push = (tl, v, page, at) => tl.to(v, { x: 0, duration: .65, ease: OUT }, at).to(page, { x: -56, filter: 'brightness(.7)', duration: .65, ease: OUT }, at);
  const pop = (tl, v, page, at) => tl.to(v, { x: 200, duration: .6 }, at).to(page, { x: 0, filter: 'brightness(1)', duration: .6 }, at);
  const T = () => gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1, defaults: { duration: .6, ease: EASE } });
  /* the end of a story: the last step stays, then build() blinks the phone out and back in on the first step */
  const over = (tl, at) => { tl.over = at; return tl; };

  const S = {};
  /* ---------- Order ahead menu. Every app screen comes from the user's own videos and pictures; screens are 187 x 405 ---------- */
  const html = (cls, parent, h, st) => { const e = el(cls, parent); e.innerHTML = h; if (st) Object.assign(e.style, st); return e; };
  const px = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? v + 'px' : v]));
  const wide = (P, parent = P.scr) => src => { const i = img(src, parent); return i; };
  /* a phone at any size: k is its scale and x, y the top left corner of its SCREEN */
  function handset(st, x, y, k = 1) { const P = phone(st, x - 74 * k, y - 37 * k); gsap.set(P.g, { scale: k, transformOrigin: '0 0' }); P.pill = el('isl', P.scr); return P; }
  /* a screen that comes in from the right over the one before; the old one steps back a little */
  const scr = (P, src, vars = {}) => { const v = el('l full', P.scr); P.scr.insertBefore(v, P.pill); if (src) img(src, v); gsap.set(v, vars); return v; };
  const next = (tl, v, old, at) => tl.set(v, { opacity: 1 }, at).fromTo(v, { x: 190 }, { x: 0, duration: .5, ease: OUT, immediateRender: false }, at).to(old, { x: -50, filter: 'brightness(.8)', duration: .5, ease: OUT }, at);
  /* a long page: its content moves under a bar that shows up once the page has moved */
  function long(P, src, bar, vars = {}) { const v = scr(P, null, vars); v.in = el('l', v); img(src, v.in); v.bar = img(bar, v); gsap.set(v.bar, { opacity: 0 }); const t = img('n-tab', v); t.style.top = '365.700px'; return v; }
  const roll = (tl, v, y, at, d = .9) => tl.to(v.in, { y: -y, duration: d, ease: 'power2.inOut' }, at).to(v.bar, { opacity: 1, duration: .25, ease: 'none' }, at + d * .3);
  /* a row turns grey under the finger, like in the app */
  function row(tl, v, y, h, at, x = 0, w = 187) { const r = html('press', v, '', px({ top: y, height: h, left: x, width: w })); tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: .1, immediateRender: true }, at); return r; }
  const pill = (st, h, s = { left: 10, top: 10 }) => html('note', st, h, px(s));
  const tap1 = e => e.nextSibling.tagName === 'S' ? ' tap' : 'tap';
  const count = (tl, e, list) => list.forEach(([t, at], i) => tl.set(e, { textContent: t }, at).set(e.nextSibling, { textContent: t === 1 ? tap1(e) : tap1(e) + 's' }, at).fromTo(e, { scale: 1 }, { scale: 1.35, duration: .14, yoyo: true, repeat: 1, ease: 'power1.out', immediateRender: false }, at));

  /* Context: the web got better, the app only on the homescreen; what if every category did */
  const TILES = ['ultimate', 'deli', 'fruit', 'cake', 'cupcakes', 'fried', 'ham', 'sandwich', 'hot', 'mday'];
  S.gap = st => {
    const tl = T(), W = html('panel', st, '<b>Web</b>', px({ top: 20, height: 138 })), A = html('panel', st, '<b>App</b><i>Homescreen only</i>', px({ top: 174, height: 206 }));
    const bars = [['Add to cart', 6], ['Conversion', 5]].map(([n, v], i) => { const r = html('barr', W, `<span>${n}</span><u></u><em>+<q>0</q>%</em>`, px({ top: 50 + i * 40 })); return { u: r.querySelector('u'), q: r.querySelector('q'), v }; });
    const tiles = TILES.map((n, i) => html('tile', A, `<img src="img/ft-${n}.webp" alt="" draggable="false">`, px({ left: 14 + (i % 5) * 55.5, top: 52 + Math.floor(i / 5) * 70 })));
    gsap.set(tiles.map(t => t.firstChild), { filter: 'grayscale(1)', opacity: .28 });
    bars.forEach((b, i) => { const o = { n: 0 }, at = .35 + i * .3; tl.fromTo(b.u, { scaleX: 0 }, { scaleX: b.v / 6, duration: .9, ease: OUT }, at).fromTo(o, { n: 0 }, { n: b.v, duration: .9, ease: OUT, onUpdate: () => b.q.textContent = Math.round(o.n) }, at); });
    const lit = (t, at) => tl.to(t.firstChild, { filter: 'grayscale(0)', opacity: 1, duration: .35 }, at).to(t, { keyframes: [{ scale: 1.14, duration: .18 }, { scale: 1, duration: .3 }], boxShadow: '0 0 0 2px #7c3b85, 0 3px 10px rgba(0,0,0,.12)' }, at);
    lit(tiles[0], 1.5); const l1 = A.querySelector('i'), l2 = html('lab', A, 'Every category'); gsap.set(l2, { opacity: 0, y: 8 });
    tl.to(l1, { opacity: 0, y: -8, duration: .3 }, 3).to(l2, { opacity: 1, y: 0, duration: .35, ease: OUT }, 3.15); tiles.slice(1).forEach((t, i) => lit(t, 3.2 + i * .13));
    tl.addLabel('still', 5); return over(tl, 6.6);
  };

  /* Research 1: four taps through plain lists before the first product shows */
  S.drill = st => {
    const tl = T(), P = handset(st, 92, 40), a = scr(P, 'o-shop'), b = scr(P, 'o-list', { opacity: 0 }), c = scr(P, 'o-meat', { opacity: 0 }), d = scr(P, 'o-sliced', { opacity: 0 }), e = scr(P, 'o-prod', { opacity: 0 });
    const n = pill(st, '<b>0</b><span>taps</span>', { left: 12, top: 14 }), q = n.firstChild, step = [];
    [[a, b, 115, 50, 60, 8, 172], [b, c, 153, 23, 60], [c, d, 118, 23, 50], [d, e, 164.500, 23, 60]].forEach(([v, w, y, h, x, l, wd], i) => { const at = .35 + i * 1.32, t = tap(tl, P, x, y, at, [20, 30]); row(tl, v, y - h / 2, h, t, l, wd); step.push([i + 1, t]); next(tl, w, v, t + .14); });
    count(tl, q, step); const end = 5.7, f = html('foot', st, 'First products appear'); gsap.set(f, { opacity: 0, y: 14 }); tl.to(f, { opacity: 1, y: 0, duration: .4, ease: OUT }, end).addLabel('still', end + .6); return over(tl, end + 2.4);
  };

  /* Research 2: promotions want to get into the Shop Online tab, and there is no slot for them */
  S.noroom = st => {
    const tl = T(), P = handset(st, 16, 40); scr(P, 'o-list'); const B = [['z-turk', 150, 70, -5], ['z-grad', 150, 160, 4], ['z-help', 150, 246, -3]].map(([n, w, y, r]) => { const b = html('promo', st, `<img src="img/${n}.webp" alt="" draggable="false">`, px({ width: w, top: y })); gsap.set(b, { x: 350, rotation: r }); b.r0 = r; return b; });
    B.forEach((b, i) => { const at = .3 + i * 1.25; tl.to(b, { x: 206, rotation: 0, duration: .5, ease: 'power2.in' }, at).to(P.g, { x: P.x - 5, duration: .08, ease: 'power2.out' }, at + .5).to(P.g, { x: P.x, duration: .45, ease: 'elastic.out(1,.5)' }, at + .58).to(b, { x: 232, rotation: b.r0, duration: .55, ease: OUT }, at + .5); });
    const f = html('foot', st, 'No place for promotions'); gsap.set(f, { opacity: 0, y: 14 }); tl.to(f, { opacity: 1, y: 0, duration: .4, ease: OUT }, 4.2).addLabel('still', 4.8); return over(tl, 6.6);
  };

  /* Research 3: a quick sub and a party platter get exactly the same layout */
  S.same = st => {
    const tl = T(), k = .8, L = handset(st, 12, 74, k), R = handset(st, 174, 74, k); scr(L, 'o-subs'); const v = scr(R, 'o-subs'), hd = img('o-plathead', v); hd.style.top = 0;
    html('cover', v, '<small>PLATTERS</small>', px({ top: 107, height: 24 })); html('cover pc0', v, '379 PRODUCTS', px({ top: 165, height: 15 }));
    [['ft-sandwich', 'Boar’s Head Sub Selections, Large', '$79.99', 181, 60], ['s-cuban', 'Publix Deli Cubanitos Platter', '$39.99', 262.500, 60], ['ft-fried', 'Fried Chicken Platter', '', 344, 21]].forEach(([p, n, pr, y, h]) => html('cover op', v, `<img src="img/${p}.webp" alt=""><small>Deli</small><b>${n}</b><p>Serves 28<br>24 hours advance notice required</p><strong>${pr}</strong>`, px({ top: y, height: h })));
    const chips = [['Quick lunch', 12, L], ['Party for 28', 174, R]].map(([t, x]) => { const c = html('who', st, t, px({ left: x, width: 150 })); gsap.set(c, { opacity: 0, y: -8 }); return c; }); tl.to(chips, { opacity: 1, y: 0, duration: .4, stagger: .12, ease: OUT }, .3);
    /* the same outline travels down both screens at the same time */
    const F = [L, R].map(P => el('trace', P.scr)), Z = [[6, 137, 144, 19], [5, 184, 36, 36], [43, 190, 140, 32], [43, 226, 70, 13], [43, 243, 27, 12]];
    gsap.set(F, { left: 4, top: 104, width: 179, height: 24, opacity: 0 }); tl.to(F, { opacity: 1, duration: .3 }, .9); Z.forEach(([l, t, w, h], i) => tl.to(F, { left: l - 2, top: t - 2, width: w + 4, height: h + 4, duration: .42 }, 1.2 + i * .62));
    const f = html('foot', st, 'One layout for everything'); gsap.set(f, { opacity: 0, y: 14 }); tl.to(F, { left: 2, top: 104, width: 183, height: 230, duration: .6 }, 4.4).to(f, { opacity: 1, y: 0, duration: .4, ease: OUT }, 4.7).addLabel('still', 5.3); return over(tl, 7);
  };

  /* Solution: from the menu to a big category to its items, one level at a time */
  S.levels = st => {
    const tl = T(), P = handset(st, 74.500, 56), a = long(P, 'n-home', 'n-homebar'), b = long(P, 'n-plat', 'n-platbar', { opacity: 0 }), c = scr(P, 'l2-plat', { opacity: 0 });
    const bar = html('lev', st, '<i></i>' + ['Level 0', 'Level 1', 'Level 2'].map(t => `<span>${t}</span>`).join('')), th = bar.firstChild, s = [...bar.querySelectorAll('span')]; gsap.set(s[0], { color: '#fff' });
    const to = (k, at) => tl.to(th, { x: k * 100, duration: .45 }, at).to(s[k], { color: '#fff', duration: .3 }, at + .1).to(s[k - 1], { color: '#444', duration: .3 }, at + .1);
    roll(tl, a, 236, .5, 1.1); let t = tap(tl, P, 62, 272, 1.7, [24, 34]); row(tl, a, 251, 41, t, 7.500, 172); next(tl, b, a, t + .16); to(1, t + .16);
    roll(tl, b, 226, 3.5, .8); roll(tl, b, 0, 4.5, .7).to(b.bar, { opacity: 0, duration: .2 }, 4.95); t = tap(tl, P, 48, 155, 5.2, [24, 34]); row(tl, b, 116, 100, t, 12, 74); next(tl, c, b, t + .16); to(2, t + .16);
    tl.addLabel('still', t + 1); return over(tl, t + 3);
  };

  /* Decision 1: 49 items in one list, sorted by people into groups, which become the circles at the top of the page */
  S.k1 = st => {
    const tl = T(), G = [['Chicken tenders', ['s-tender', 's-chick', 's-honey']], ['Boars Head', ['s-boar']], ['Classics', ['s-meat', 's-ult', 's-meat']]], X = i => 10 + i * 108, W = 100;
    const hd = html('khead', st, '<b>Subs &amp; Wraps</b><span>49 items</span>'), cols = G.map(([n], i) => { const c = html('kcol', st, `<b>${n}</b>`, px({ left: X(i), width: W })); gsap.set(c, { opacity: 0, y: 12 }); return c; });
    const n = [0, 0, 0], tiles = Array.from({ length: 49 }, (_, i) => { const g = Math.floor((i * 19 + 4) % 49 / 16.4), src = G[g][1][n[g] % G[g][1].length], e = html('ktile', st, `<img src="img/${src}.webp" alt="" draggable="false">`); const m = n[g]++; if (m % 2) e.firstChild.style.transform = 'scaleX(-1)'; gsap.set(e, { x: 12 + (i % 7) * 45, y: 62 + Math.floor(i / 7) * 47, transformOrigin: '0 0' }); return { e, g, m }; });
    tl.to(cols, { opacity: 1, y: 0, duration: .4, stagger: .08, ease: OUT }, 1.5).to(hd.lastChild, { opacity: 0, duration: .3 }, 1.4);
    tiles.forEach((t, i) => tl.to(t.e, { x: X(t.g) + 7 + (t.m % 4) * 22, y: 168 + Math.floor(t.m / 4) * 23, scale: 20 / 41, duration: .6 }, 1.55 + (i * 29 % 49) * .034));
    const C = G.map((_, i) => { const c = img('c-' + i, st, 'kcir'); gsap.set(c, { x: X(i) + 20, y: 76, scale: 0 }); return c; }); tl.to(C, { scale: 1, duration: .45, ease: 'back.out(1.5)', stagger: .12 }, 3.7);
    /* the page comes up from below and the three circles take their places in it */
    const P = handset(st, 74.500, 470); scr(P, 'l2'); st.appendChild(C[0]); st.appendChild(C[1]); st.appendChild(C[2]); const at = 5.1, py = 24;
    tl.to(P.g, { y: py - 37, duration: .9, ease: 'power3.out' }, at).to([hd, cols, tiles.map(t => t.e)].flat(), { opacity: 0, duration: .3, ease: 'none' }, at).to(C, { x: i => 74.500 + [30.4, 84.6, 138.8][i] - 30, y: py + 113 - 30, scale: 47.600 / 60, duration: .9, ease: 'power3.inOut' }, at).to(C, { keyframes: [{ scale: .92, duration: .18 }, { scale: 47.600 / 60, duration: .3 }], stagger: .1 }, at + 1);
    tl.addLabel('still', at + 1.9); return over(tl, at + 3.3);
  };

  /* Decision 2: empty zones with names; merchandising fills them, and swaps them for a new season */
  S.k2 = st => {
    const tl = T(), P = handset(st, 74.500, 26), v = scr(P, null); v.style.background = '#fff'; const tab = img('n-tab', v); tab.style.top = '365.700px'; tab.style.zIndex = 5;
    const Z = [['Large format feature', 0, 0, 187, 150], ['Category banners', 8, 160, 171, 41.500], ['', 8, 206, 171, 41.500], ['Category bubbles', 0, 256, 187, 66], ['Content banner', 8, 330, 171, 66]];
    Z.forEach(([n, x, y, w, h]) => html('zone', v, n, px({ left: x + 3, top: y + (y ? 0 : 3), width: w - 6, height: h - (y ? 0 : 3) }))); v.appendChild(tab);
    /* every piece flies in from outside the phone, over its edge, into its own zone */
    const piece = (src, i, off = 0) => { const [, x, y, w, h] = Z[i], e = html('piece', st, `<img src="img/${src}.webp" alt="" draggable="false" style="top:${off}px">`, px({ left: 74.500 + x, top: 26 + y, width: w, height: h })); if (!y) e.classList.add('top'); return e; };
    const A = [piece('z-feat', 0, -34), piece('z-turk', 1), piece('z-grad', 2), piece('z-bub', 3), piece('z-help', 4)], B = [piece('l0', 0, -36), piece('z-new', 1)];
    const side = [1, -1, 1, -1, 1]; A.forEach((e, i) => { gsap.set(e, { x: side[i] * 340 }); tl.to(e, { x: 0, duration: .7, ease: OUT }, .9 + i * .42); }); gsap.set(B, { x: 340 });
    const f = html('foot', st, 'Set zones and clear guidelines'), g = html('foot', st, 'New season, same zones'); gsap.set([f, g], { opacity: 0, y: 14 }); tl.to(f, { opacity: 1, y: 0, duration: .4, ease: OUT }, 3.3);
    tl.to(f, { opacity: 0, y: -10, duration: .3 }, 4.9).to(g, { opacity: 1, y: 0, duration: .4, ease: OUT }, 5.1); [0, 1].forEach(i => tl.to(A[i], { x: -340, duration: .6, ease: 'power2.in' }, 4.9 + i * .3).to(B[i], { x: 0, duration: .7, ease: OUT }, 5.35 + i * .3));
    st.appendChild(P.top = html('islt', st, '', px({ left: 74.500 + 63, top: 26 + 5 }))); const tb = img('n-tab', st, 'tabt'); Object.assign(tb.style, px({ left: 74.500, top: 26 + 365.700 })); tl.addLabel('still', 6.7); return over(tl, 8.2);
  };

  /* Decision 3: three templates; the hard one waits, the two that earn the most go first, and lose what is not needed yet */
  S.k3 = st => {
    const tl = T(), k = .5, X = [14, 121.500, 229], Q = [0, 1, 2].map(i => { const P = handset(st, X[i], 96, k); P.v = scr(P, i < 2 ? 'l' + i : null); return P; }), v = Q[2].v; v.style.background = '#fff';
    const cut = (y, h) => { const c = html('cutr', v, '<img src="img/l2.webp" alt="" draggable="false">', px({ top: y, height: h })); c.firstChild.style.top = -y + 'px'; return c; }, top = cut(0, 160), promo = cut(160, 76), again = cut(236, 132), list = html('cutr', v, '<img src="img/l2b.webp" alt="" draggable="false">', px({ top: 168, height: 198 })), tab = cut(366, 39);
    const T0 = [0, 1, 2].map(i => html('who sm', st, 'Level ' + i, px({ left: X[i], width: 93.500 })));
    /* Level 1 steps back and down, the other two take the room */
    const x2 = [16, 177], K = 143 / 187, at = 1.7; tl.set(T0[1], { textContent: 'Later' }, 1.05).fromTo(T0[1], { scale: 1 }, { scale: 1.12, duration: .16, yoyo: true, repeat: 1, immediateRender: false }, 1.05); tl.to(Q[1].g, { y: '+=330', opacity: .5, duration: .8, ease: 'power2.in' }, at).to(T0[1], { y: 330, opacity: 0, duration: .8, ease: 'power2.in' }, at);
    [0, 2].forEach((i, j) => tl.to(Q[i].g, { x: x2[j] - 74 * K, y: 62 - 37 * K, scale: K, duration: .85 }, at + .45).to(T0[i], { left: x2[j], width: 143, top: 22, duration: .85 }, at + .45));
    /* the promo and the badges leave the phone, the list moves up */
    const go = 3.5, cl = html('promo out', st, '<img src="img/l2.webp" alt="" draggable="false">', px({ left: x2[1] + 6 * K, top: 62 + 164 * K, width: 175 * K, height: 68 * K })); Object.assign(cl.firstChild.style, px({ width: 187 * K, left: -6 * K, top: -164 * K })); gsap.set(cl, { opacity: 0 }); gsap.set(list, { y: 240 });
    tl.set(cl, { opacity: 1 }, go).set(promo, { opacity: 0 }, go).to(cl, { scale: 1.08, duration: .3, ease: OUT }, go).to(cl, { x: 210, rotation: 7, duration: .6, ease: 'power2.in' }, go + .35).to(again, { x: 190, duration: .5, ease: 'power2.in' }, go + .55).to(list, { y: 0, duration: .75, ease: OUT }, go + 1);
    const f = html('foot', st, 'Ship these two first'); gsap.set(f, { opacity: 0, y: 14 }); tl.to(f, { opacity: 1, y: 0, duration: .4, ease: OUT }, go + 1.6).addLabel('still', go + 2.2); return over(tl, go + 3.8);
  };

  /* Impact: the same errand in the old and in the new menu, side by side */
  S.race = st => {
    const tl = T(), k = .78, y0 = 84, L = handset(st, 14, y0, k), R = handset(st, 176, y0, k), a = scr(L, 'o-shop'), b = scr(L, 'o-list', { opacity: 0 }), c = scr(L, 'o-meat', { opacity: 0 }), d = scr(L, 'o-sliced', { opacity: 0 }), e = scr(L, 'o-prod', { opacity: 0 });
    const h = long(R, 'n-home', 'n-homebar'), m = long(R, 'n-deli', 'n-delibar', { opacity: 0 }), circ = html('circ', m.in, '<img src="img/n-circ.webp" alt="" draggable="false">'), H = [['Before', 14], ['After', 176]].map(([t, x]) => html('vs', st, `<span>${t}</span><b><q>0</q><s> taps</s></b>`, px({ left: x, width: 146 })));
    const old = []; [[a, b, 115, 50, 60, 8, 172], [b, c, 153, 23, 60], [c, d, 118, 23, 50], [d, e, 164.500, 23, 60]].forEach(([v, w, y, hh, x, l, wd], i) => { const at = .5 + i * 1.3, t = tap(tl, L, x, y, at, [20, 30]); row(tl, v, y - hh / 2, hh, t, l, wd); old.push([i + 1, t]); next(tl, w, v, t + .14); }); count(tl, H[0].querySelector('q'), old);
    const nw = []; roll(tl, h, 236, .4, .8); let t = tap(tl, R, 60, 180, 1.1, [24, 34]); nw.push([1, t]); row(tl, h, 159.500, 41, t, 7.500, 172); next(tl, m, h, t + .14);
    tl.to(circ.firstChild, { x: -146, duration: .7, ease: 'power2.inOut' }, 2.5); t = tap(tl, R, 157, 113, 2.95, [16, 34]); nw.push([2, t]); roll(tl, m, 484, t + .15, .8); count(tl, H[1].querySelector('q'), nw);
    const g = html('foot', st, 'Bologna in half the taps'); gsap.set(g, { opacity: 0, y: 14 }); tl.to(H[1], { backgroundColor: '#7c3b85', color: '#fff', duration: .35 }, t + .95).to(g, { opacity: 1, y: 0, duration: .4, ease: OUT }, 5.7).addLabel('still', 6.3); return over(tl, 8);
  };
  function build(host) {
    const st = el('stage', host); if (!host.dataset.nohalo) img('halo', st, 'halo');
    const cast = el('cast', st), tl = S[host.dataset.scene](cast), IN = .45;
    host.classList.toggle('bare', !cast.querySelector('.ph'));   // no phone in the box: the halftone goes faint, so the words on top stay easy to read
    if (tl.over) {   // a soft blink between repeats; the halftone behind the phone stays
      tl.to(cast, { opacity: 0, duration: .35, ease: 'power1.in' }, tl.over).repeatDelay(.2);
      tl.shiftChildren(IN, true).fromTo(cast, { opacity: 0 }, { opacity: 1, duration: IN, ease: 'power1.out' }, 0).time(IN);   // the very first run starts without it
    }
    return tl;
  }
  return { build };
})();
