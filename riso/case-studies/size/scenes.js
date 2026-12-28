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
  /* ---------- Simplified Size Selection. Product cards are redrawn from the user's own screens at app size (390 wide) and scaled; photos are cut from those screens ---------- */
  const V = 187 / 390, html = (cls, parent, h, st) => { const e = el(cls, parent); e.innerHTML = h; if (st) Object.assign(e.style, st); return e; };
  const px = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? v + 'px' : v]));
  function lines(parent, w, h, ds, cls = 'ln') { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', cls); s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.innerHTML = ds.map(d => `<path pathLength="100" d="${d}"/>`).join(''); parent.appendChild(s); const p = [...s.children]; gsap.set(p, { strokeDasharray: '100 110', strokeDashoffset: 102, opacity: 0 }); return p; }
  const stroke = (tl, p, at, d = .5) => tl.set(p, { opacity: 1 }, at).to(p, { strokeDashoffset: 0, duration: d, ease: 'power2.inOut' }, at);
  /* one product card: k is its scale, rows are [class, top, html]; every row is placed on its own so it can move */
  function pcard(parent, k, h, pic, rows, x = 0, y = 0) {
    const g = el('pcw', parent), c = el('pc', g); gsap.set(g, { x, y }); Object.assign(g.style, px({ width: 390 * k, height: h * k })); c.style.transform = `scale(${k})`; c.style.height = h + 'px';
    if (pic) [].concat(pic).forEach(([n, w, cx = 63, cy = 65]) => { const i = img(n, c, 'pic'); Object.assign(i.style, px({ width: w, left: cx, top: cy })); });
    g.c = c; g.r = {}; rows.forEach(([n, top, t]) => { g.r[n[0]] = html('pr ' + n, c, t, px({ top })); }); return g;
  }
  const DESC = 'Mix and match your wrap, meat, and cheese to<br>create a platter of your choice', WRAP = 'Publix Deli Wrap Variety', ORDER = 'Order';
  const basic = (name, serves, price, save, was) => [['t', 18, name], ['ds', 42, DESC], ['s', 78, serves], ...(save ? [['v', 104, save]] : []), ['p', save ? 127 : 103, price + (was ? ` <s>${was}</s>` : '')], ['o', save ? 155 : 131, ORDER]];
  const swap = (tl, a, b, at) => tl.to(a, { opacity: 0, duration: .25, ease: 'none' }, at).fromTo(b, { opacity: 0 }, { opacity: 1, duration: .35, ease: 'none' }, at + .15);

  /* Context: the three size cards leave the list, come together from both sides, and their numbers join up in one card that goes back into the list */
  S.merge = st => {
    const tl = T(), P = phone(st), L = el('l list', P.scr), B = 216 * V, K = .66, X = (336 - 390 * K) / 2, Z = V / K;
    const pz = (n, sv, p) => [['t', 18, `Publix Deli Pizza Roll-Up Platter,<br>${n}`], ['ds', 65, 'Tasty flatbread with tomato spread and pizza<br>sauce, topped with cheese and pepperoni.'], ['s', 101, 'Serves ' + sv], ['p', 127, p], ['o', 155, ORDER]];
    const Z1 = pcard(L, V, 194, [['z-pz', 66]], pz('Small', 10, '$16.99')), Z2 = pcard(L, V, 194, [['z-pz', 66]], pz('Medium', 18, '$22.99')); gsap.set(Z1, { y: B + 534 * V }); gsap.set(Z2, { y: B + 728 * V });
    const hd = html('l', P.scr, '<div class="hdbg"></div>'), h = img('z-head', hd, ''); Object.assign(h.style, px({ position: 'absolute', left: 0, top: 24.7, width: 187 })); const n1 = html('cnt', hd, '24 products<b>Filter</b>'), n2 = html('cnt', hd, '22 products<b>Filter</b>'); gsap.set(n2, { opacity: 0 });
    img('z-tab', P.scr, 'tabbar'); const D = dim(P);
    const serves = n => `Serves <b class="nn">${n}</b>`, C = [['Small', 10, '$28.99', 170, ['z-s', 66]], ['Medium', 18, '$47.99', 194, ['z-m', 72, 63, 68]], ['Large', 28, '$69.99', 170, ['z-l', 85, 63, 72]]].map(([n, sv, p, hh, pic], i) => {
      const c = pcard(st, K, hh, [pic], basic(`${WRAP}<span class="sz">, ${n}</span>`, serves(sv), p, i === 1 && 'Save $2.00 on medium', i === 1 && '$49.99')); c.classList.add('fly'); c.style.zIndex = 9 - i; gsap.set(c, { x: 74, y: 37 + B + [0, 170, 364][i] * V, scale: Z, transformOrigin: '0 0', boxShadow: '0 0 0 rgba(0,0,0,0)' }); return c; });
    const [A] = C, open = [12, 134, 272], mid = 144;
    tl.to(D, { opacity: .5, duration: .5 }, .7).to(C, { x: X, y: i => open[i], scale: 1, borderRadius: 8, boxShadow: '0 6px 18px rgba(0,0,0,.26)', duration: .85, stagger: .07 }, .7);   // out of the list, one by one
    tl.to([Z1, Z2], { y: i => B + (170 + i * 194) * V, duration: .9, ease: 'power3.inOut' }, 1.05);   // the next products close the gap, so the list is never empty
    tl.to(C.map(c => c.r.t.querySelector('.sz')), { color: '#111', fontWeight: 700, duration: .3, stagger: .12 }, 1.6);
    /* the numbers fly on top of everything, from each card to their place in the shared line */
    const NX = [264.1, 279.8, 295.4], ny = 86.5 * K - 8.5, at = (y, x) => ({ x: X + x * K, y: y + ny }), N = C.map((c, i) => { const e = html('flyn', st, String([10, 18, 28][i])); gsap.set(e, { ...at(open[i], 158.4), scale: K, opacity: 0 }); return e; }), nn = C.map(c => c.r.s.querySelector('.nn'));
    tl.set(N, { opacity: 1 }, 2.1).set(nn, { opacity: 0 }, 2.1).to(N, { color: '#111', fontWeight: 700, scale: K * 1.65, duration: .35, stagger: .12 }, 2.1);
    /* from above and below into one stack: first three edges, then one card */
    const fan = [[-7, -10], [0, 0], [7, 10]]; tl.to(C, { x: i => X + fan[i][0], y: i => mid + fan[i][1], duration: .95, ease: 'power3.inOut' }, 2.8).to(N, { x: i => X + NX[i] * K, y: mid - 10 + ny, scale: K * 1.15, duration: .95 }, 2.8);
    const go = 4.05; tl.to(C, { x: X, y: mid, duration: .4, ease: 'power3.in' }, go).to(N, { x: i => X + NX[i] * K, y: mid + ny, scale: K, duration: .4, ease: 'power3.in' }, go).set(C.slice(1), { opacity: 0 }, go + .4).to(A, { keyframes: [{ scale: 1.06, x: X - 390 * K * .03, y: mid - 170 * K * .03, duration: .14, ease: 'power2.out' }, { scale: 1, x: X, y: mid, duration: .4, ease: 'power2.inOut' }] }, go + .4);
    const line = html('pr s', A.c, 'Available in 3 sizes. Serves', px({ top: 78 })), sl = [275.8, 291.3].map(x => html('pr s', A.c, '/', px({ top: 78, left: x }))), end = [10, 18, 28].map((n, i) => html('pr s', A.c, n, px({ top: 78, left: NX[i] }))), p2 = html('pr p', A.c, 'Starts at $28.99', px({ top: 103 })); gsap.set([line, sl, end, p2], { opacity: 0 });
    tl.to(A.r.t.querySelector('.sz'), { opacity: 0, duration: .25 }, go - .35).to(A.r.s, { opacity: 0, duration: .2 }, go - .35).to(line, { opacity: 1, duration: .3 }, go - .1).to(sl, { opacity: 1, duration: .25 }, go + .3); swap(tl, A.r.p, p2, go - .1);
    tl.addLabel('still', go + 1.2).set(end, { opacity: 1 }, go + 1.35).to(N, { opacity: 0, duration: .3 }, go + 1.35);
    /* back into the list, which now has one row where three used to be */
    const back = go + 1.9; tl.to(D, { opacity: 0, duration: .7 }, back).to(A, { x: 74, y: 37 + B, scale: Z, borderRadius: 0, boxShadow: '0 0 0 rgba(0,0,0,0)', duration: .85 }, back); swap(tl, n1, n2, back + .4);
    return over(tl, back + 2.4);
  };

  /* Research 1: 10/18/28 is really three different groups of people */
  S.groups = st => {
    const tl = T(), Y = [92, 186, 280], N = [10, 18, 28], W = [58, 72, 88];
    const chip = html('gchip', st, '<span>Serves</span>'), sl = [205, 239].map(x => html('gn sl', st, '/', px({ left: x, top: 24, width: 10 }))), num = N.map((n, i) => html('gn', st, n, px({ left: 176 + i * 34, top: 24 })));
    const rows = N.map((n, i) => {
      const r = html('grow', st, '', px({ top: Y[i] })), p = img('pl03', r, ''); Object.assign(p.style, px({ width: W[i], left: 52 - W[i] / 2, top: 42 - W[i] * .512 }));
      const d = el('ppl', r); for (let j = 0; j < n; j++) html('', d, '<svg viewBox="0 0 10 12"><circle cx="5" cy="2.8" r="2.6"/><path d="M0 12C0 8.300 2 6.500 5 6.500S10 8.300 10 12Z"/></svg>', {}); return { r, p, d };
    });
    gsap.set(rows.map(r => r.r), { opacity: 0, y: 14 }); gsap.set(rows.flatMap(r => [...r.d.children]), { scale: 0, opacity: 0 });
    tl.to(sl, { color: '#111', fontWeight: 700, scale: 1.4, duration: .35, stagger: .1 }, .6).to(sl, { opacity: 0, duration: .3 }, 1.35).to(chip, { left: 0, width: 336, duration: .8 }, 1.5);
    rows.forEach((r, i) => { const t = 1.45 + i * .75; tl.to(num[i], { left: 118, top: Y[i] + 27, duration: .75 }, t).to(r.r, { opacity: 1, y: 0, duration: .5, ease: OUT }, t + .25).fromTo(r.p, { scale: .5 }, { scale: 1, duration: .6, ease: OUT }, t + .25).to([...r.d.children], { scale: 1, opacity: 1, duration: .25, ease: 'back.out(1.6)', stagger: .55 / N[i] }, t + .6); });
    tl.addLabel('still', 4.3); return over(tl, 6.2);
  };

  /* Research 2: Medium and Large lose their identifiers, and everything that pointed at them breaks */
  const IDS = [['Small', 'RIO-PLT-104866'], ['Medium', 'RIO-PLT-104893'], ['Large', 'RIO-PLT-104906']];
  S.broke = st => {
    const tl = T(), Y = [70, 168, 266], D = [['Marketing links', 'Broken'], ['Indexed pages', 'Lost'], ['Size-level tracking', 'Lost'], ['Internal tools', 'Disrupted']], DY = i => 40 + i * 84;
    const pt = []; [1, 2].forEach(a => D.forEach((_, b) => { const y1 = Y[a] + 31, y2 = DY(b) + 30; pt.push(`M144 ${y1}C168 ${y1} 168 ${y2} 192 ${y2}`); }));
    const ln = lines(st, 336, 400, pt); const C = IDS.map(([n, id], i) => html('idc', st, `<b>${n}</b><i>${id}</i>`, px({ left: 14, top: Y[i] }))).reverse(); C.forEach(c => st.appendChild(c)); const [Lg, Md, Sm] = C;
    const E = D.map(([a, b], i) => { const e = html('dest', st, `<b>${a}</b><em>${b}</em>`, px({ left: 192, top: DY(i) })); gsap.set(e.querySelector('em'), { opacity: 0, y: 6 }); return e; });
    stroke(tl, ln, .2, .7); tl.to([Md, Lg], { top: Y[0], duration: 1.05, stagger: .12 }, 1.9).to(Sm, { boxShadow: '0 6px 18px rgba(0,0,0,.24)', duration: .4 }, 1.8).set([Md, Lg], { opacity: 0 }, 3.1);
    ln.forEach((p, i) => tl.to(p, { strokeDashoffset: -102, duration: .5, ease: 'power2.in' }, 1.95 + (i % 4) * .1));
    E.forEach((e, i) => { const t = 2.45 + i * .3; tl.to(e, { keyframes: [{ x: 5, duration: .07 }, { x: -4, duration: .09 }, { x: 0, duration: .08 }] }, t).to(e, { backgroundColor: '#2a2a28', color: '#fdf6ec', borderColor: '#2a2a28', duration: .3 }, t).to(e.querySelector('b'), { y: -9, duration: .35, ease: OUT }, t).to(e.querySelector('em'), { opacity: 1, y: 0, duration: .35, ease: OUT }, t + .1); });
    const cp = html('onecap', st, 'Single ProductID', px({ left: 14, top: Y[0] + 72 })); gsap.set(cp, { opacity: 0, y: -8 }); tl.to(cp, { opacity: 1, y: 0, duration: .4, ease: OUT }, 3);
    tl.addLabel('still', 4.3); return over(tl, 6);
  };

  /* Solution: the same catalog data shown as a single card or as multiple cards */
  S.flex = st => {
    const tl = T(), sw = html('seg', st, '<i></i><span>Single card</span><span>Multiple cards</span>'), K = .74, X = (336 - 390 * K) / 2, NAME = 'Publix Deli Sub Selections';
    const pr = ['$29.99', '$49.99', '$69.99'], sv = [10, 18, 28], w = [56, 66, 78], many = IDS.map(([n], i) => pcard(st, K, 96, [['pl03', w[i], 63, 48]], [['t', 12, `${NAME}, ${n}`], ['s', 36, 'Serves ' + sv[i]], ['p', 58, pr[i]]], X, 62));
    const one = pcard(st, K, 170, [['pl03', 78, 63, 72]], [['t', 24, NAME], ['s', 49, 'Available in 3 sizes.<br>Serves 10, 18, or 28'], ['p', 92, 'Starts at $29.99'], ['o', 124, ORDER]], X, 98); [...many, one].forEach(c => c.classList.add('solo')); many.forEach(c => c.classList.add('tight'));
    const g = html('grp', st, `<b>Sub Selections Platter</b><div>${IDS.map(([n, id]) => `<span><u>${n}</u><i>${id.slice(-6)}</i></span>`).join('')}</div>`), ch = g.querySelectorAll('span');
    gsap.set(many, { y: 125, scale: .96, opacity: 0 }); const th = sw.querySelector('i'), lb = sw.querySelectorAll('span'); gsap.set(lb[0], { color: '#fff' });
    const to = (k, at) => { tl.to(th, { x: k ? 150 : 0, duration: .45 }, at).to(lb[k], { color: '#fff', duration: .3 }, at + .1).to(lb[1 - k], { color: '#444', duration: .3 }, at + .1).fromTo(ch, { scale: 1 }, { scale: 1.07, duration: .22, stagger: .08, yoyo: true, repeat: 1, ease: 'power1.inOut', immediateRender: false }, at + .15); };
    to(1, 1.6); tl.to(one, { opacity: 0, duration: .3, ease: 'none' }, 1.75).set(many, { opacity: 1 }, 1.72).to(many, { y: i => 62 + i * 78, scale: 1, duration: .85, ease: OUT }, 1.75).addLabel('still', 3);
    to(0, 4.4); tl.to(many, { y: 125, scale: .96, duration: .7 }, 4.5).to(one, { opacity: 1, duration: .3, ease: 'none' }, 5).set(many, { opacity: 0 }, 5.35); return tl.repeatDelay(1.2);
  };

  /* Decision 1: the live card gets clearer, one line at a time */
  S.k1 = st => {
    const tl = T(), K = .8, c = pcard(st, K, 170, [['z-s', 66]], [['t', 18, WRAP], ['ds', 42, DESC], ['p', 103, 'Starts at $28.99'], ['o', 131, ORDER]], 12, 118); c.classList.add('solo', 'big');
    const a = html('pr s', c.c, 'Available in 3 sizes.', px({ top: 78 })), b = html('pr s', c.c, '<span>Serves</span><b>10</b><i>/</i><b>18</b><i>/</i><b>28</b><em>,</em><em>, or</em>', px({ top: 78, left: 226 })), q = s => [...b.querySelectorAll(s)], n = q('b'), sl = q('i'), cm = q('em');
    [40.5, 58, 75.3].forEach((x, i) => gsap.set(n[i], { left: x })); [53.2, 70.6].forEach((x, i) => gsap.set(sl[i], { left: x })); gsap.set(cm[0], { left: 52.8 }); gsap.set(cm[1], { left: 71.6 }); gsap.set(cm, { opacity: 0 });
    const v = html('pr v', c.c, 'Save $2.00 on Medium', px({ top: 121 })); gsap.set(v, { x: 290 });
    const hi = (e, at) => tl.to(e, { scale: 1.16, duration: .35, ease: OUT }, at).to(e, { scale: 1, duration: .4 }, at + .75);
    const H = (h, y, at) => tl.to(c, { height: h * K, y, duration: .65 }, at).to(c.c, { height: h, duration: .65 }, at);
    tl.to(sl, { color: '#111', fontWeight: 700, scale: 1.7, duration: .35, stagger: .1 }, .7);
    H(187, 111, 1.7); tl.to(b, { left: 119, top: 95, duration: .65 }, 1.7).to(c.r.p, { top: 120, duration: .65 }, 1.7).to(c.r.o, { top: 148, duration: .65 }, 1.7); hi(a, 2.2);
    tl.to(sl, { opacity: 0, duration: .25 }, 2.9).to(n[1], { left: 59.2, duration: .4 }, 2.9).to(n[2], { left: 92, duration: .4 }, 2.9).to(cm, { opacity: 1, duration: .3 }, 3.1); hi(b, 3.05);
    H(211, 101, 4.1); tl.to(c.r.p, { top: 144, duration: .65 }, 4.1).to(c.r.o, { top: 172, duration: .65 }, 4.1).to(v, { x: 0, duration: .8, ease: OUT }, 4.25); hi(v, 5); tl.addLabel('still', 6.3);
    return over(tl, 7.6);
  };

  /* Decision 2: a board of 24 real product card explorations; the camera moves over a few, pulls back to all, three are picked and tested, one ships */
  const IM = (n, w, st = '') => `<img src="img/z-${n}.webp" alt="" draggable="false" style="width:${w}px;${st}">`, BT = (t = ORDER, c = '') => `<b class="bt ${c}">${t}</b>`, HD = (d = 1) => `<h6>${WRAP}</h6>${d ? '<p>Mix and match your wrap, meat, and cheese</p>' : ''}`, CV = '<svg viewBox="0 0 12 8"><path d="M1 1.500 6 6.500 11 1.500"/></svg>';
  const PP = n => `<svg class="pp" viewBox="0 0 14 18" style="opacity:${n}"><circle cx="7" cy="4.500" r="3.700"/><path d="M0 18c0-5 3-8 7-8s7 3 7 8z"/></svg>`, SZ = [['Small', 10, '$28.99'], ['Medium', 18, '$49.99'], ['Large', 28, '$69.99']];
  const row = (pic, body, c = '') => `<div class="rw ${c}"><div class="im">${pic}</div><div class="bd">${body}</div></div>`;
  const EXPLORE = [
    row(IM('s', 78), HD() + `<div class="sg"><i class="on">Small</i><i>Medium</i><i>Large</i></div><em>$28.99</em>` + BT()),
    `<div class="wide">${IM('l', 190)}</div><div class="pd">${HD(0)}<p>3 sizes, serves 10 to 28</p><em>From $28.99</em>${BT(ORDER, 'full')}</div>`,
    row(IM('m', 84), HD(0) + `<div class="ch"><i class="on">S</i><i>M</i><i>L</i></div><p>Serves 10</p><em>$28.99</em>` + BT()),
    `<div class="pd">${HD(0)}<div class="tr">${SZ.map(([n, v, p], i) => `<span>${IM('sml'[i], 58 + i * 17)}<b>${n}</b>${p}</span>`).join('')}</div>${BT(ORDER, 'full')}</div>`,
    'A',
    row(IM('s', 78), HD(0) + `<div class="dd">Small, serves 10${CV}</div><em>$28.99</em>` + BT()),
    row(IM('l', 92), HD(0) + SZ.map(([n, v, p], i) => `<div class="rd${i ? '' : ' on'}"><u></u>${n}, serves ${v}<b>${p}</b></div>`).join('') + BT()),
    row(IM('m', 88), HD() + '<p class="gr">Small, Medium, Large</p><em>$28.99 - $69.99</em>' + BT(), 'rev'),
    `<div class="pd">${HD(0)}<table>${SZ.map(([n, v, p]) => `<tr><td>${n}<td>Serves ${v}<td><b>${p}</b>`).join('')}</table>${BT('Choose a size', 'full')}</div>`,
    'B',
    row(`<div class="st">${IM('l', 92)}${IM('m', 74)}${IM('s', 58)}</div>`, HD(0) + '<p>Available in 3 sizes</p><em>From $28.99</em>' + BT()),
    row(IM('l', 92), HD(0) + `<div class="pe">${[1, 1, .3, .3, .3].map(PP).join('')}</div><p>Feeds 10 to 28 people</p><em>$28.99 - $69.99</em>` + BT()),
    `<div class="one">${IM('s', 62)}<div><h6>${WRAP}</h6><p>3 sizes from $28.99</p></div><b class="pl">+</b></div>`,
    row(IM('l', 150), HD(0) + '<p>Small, Medium, Large</p><em>$28.99+</em>' + BT(), 'tint'),
    `<div class="pd">${HD(0)}<p>How many people are you feeding?</p><div class="sl"><u></u><i></i><span>10</span><span>18</span><span>28</span></div><div class="ft"><em>$49.99</em>${BT()}</div></div>`,
    `<div class="tb"><i class="on">Small</i><i>Medium</i><i>Large</i></div>` + row(IM('s', 78), HD() + '<p>Serves 10</p><em>$28.99</em>' + BT()),
    'C',
    row(IM('l', 96) + `<div class="th"><i>${IM('s', 24)}</i><i>${IM('m', 26)}</i><i class="on">${IM('l', 28)}</i></div>`, HD() + '<p>Large, serves 28</p><em>$69.99</em>' + BT()),
    `<div class="bn">Save $2.00 on medium</div>` + row(IM('m', 84), HD(0) + '<p>3 sizes, serves 10, 18, or 28</p><em>Starts at $28.99</em>' + BT()),
    `<div class="pd ce">${IM('m', 104)}${HD(0)}<div class="tri">${SZ.map(([n, v, p]) => `<i>${n}<b>${p}</b></i>`).join('')}</div></div>`,
    row(IM('s', 78), HD(0) + `<div class="sp"><i>−</i>Medium, serves 18<i>+</i></div><em>$49.99</em>` + BT()),
    row(IM('m', 84), HD() + `<em>$28.99 - $69.99</em><p class="lk">View 3 sizes${CV}</p>`),
    `<div class="pd">${HD()}<div class="ft"><span><p>10 / 18 / 28 people</p><em>From $28.99</em></span>${BT('See sizes', 'ol')}</div></div>`,
    row(IM('l', 118, 'border-radius:50%'), HD(0) + '<p>Small 10, Medium 18, Large 28</p><em>From $28.99</em>' + BT(ORDER, 'rn')),
  ];
  S.k2 = st => {
    const tl = T(), K = .8;
    const DA = [248, [['z-l', 72, 72, 52], ['z-s', 66, 44, 84]], [['t', 18, WRAP], ['ds', 42, DESC + '<br>Ready as soon as tomorrow'], ['a', 101, '<b>Small <strong>$28.99</strong></b>Serves 10<b>Medium <strong>$49.99</strong></b>Serves 18<b>Large <strong>$69.99</strong></b>Serves 28'], ['o', 212, ORDER]]];
    const DB = [162, [['z-s', 66]], [['t', 18, WRAP], ['ds', 42, 'Ready as soon as tomorrow'], ['g', 66, '3 size options'], ['p', 83, '$28.99 - $69.99'], ['s', 104, 'Serves 10, 18, or 28'], ['o', 127, ORDER]]];
    const DC = [187, [['z-s', 66]], [['t', 18, WRAP], ['ds', 42, DESC], ['s', 78, 'Available in 3 sizes.<br>Serves 10, 18, or 28'], ['p', 120, 'Starts at $28.99'], ['o', 148, ORDER]]], D = { A: DA, B: DB, C: DC };
    /* the board: cards at app size, always into the shortest of 4 columns */
    const board = el('board', st), G = 44, col = [0, 0, 0, 0], pick = {}, M = EXPLORE.map((h, i) => {
      let m; if (D[h]) { m = pcard(board, 1, ...D[h]); m.classList.add('solo'); pick[h] = m; } else m = html('xc', board, h);
      const c = col.indexOf(Math.min(...col)), H = D[h] ? D[h][0] : m.offsetHeight; m.at = [c * (390 + G), col[c], H]; gsap.set(m, { x: m.at[0], y: m.at[1] }); col[c] += H + G; return m; });
    const BW = 4 * 390 + 3 * G, BH = Math.max(Math.max(...col) - G, 336 * BW / 314), s = Math.min(314 / BW, 378 / BH), all = { x: (336 - BW * s) / 2, y: (400 - BH * s) / 2, scale: s }, z = .52, cam = (x, y) => ({ x: -x * z, y: -y * z, scale: z });
    [0, 1, 2, 3].forEach(c => { const L = M.filter(m => m.at[0] === c * (390 + G)), add = (BH - col[c] + G) / (L.length - 1); L.forEach((m, i) => { m.at[1] += add * i; gsap.set(m, { y: m.at[1] }); }); });   // every column ends on the same line
    gsap.set(board, { transformOrigin: '0 0', ...cam(-40, -40) }); const first = M.filter(m => m.at[0] < 700 && m.at[1] < 780), rest = M.filter(m => !first.includes(m));
    gsap.set(M, { opacity: 0 }); tl.to(first, { opacity: 1, duration: .3, ease: 'none', stagger: .07 }, .05).to(rest, { opacity: 1, duration: .3, ease: 'none' }, .6).to(board, { ...cam(420, 560), duration: 2, ease: 'power1.inOut' }, .5).to(board, { ...all, duration: 1.3, ease: 'power3.inOut' }, 2.4);
    /* three are picked, the rest step back, and A grows out of its own place on the board */
    const P3 = [pick.A, pick.B, pick.C]; tl.to(P3, { boxShadow: `0 0 0 ${2.4 / s}px #7c3b85`, duration: .3, stagger: .14 }, 4.1).to(M.filter(m => !P3.includes(m)), { opacity: .22, duration: .4 }, 4.5);
    const [A, B, C] = 'ABC'.split('').map(n => pcard(st, K, ...D[n])), Q = [A, B, C], hh = [248, 162, 187], o = 2.3; Q.forEach((c, i) => { c.classList.add('solo', 'big'); html('badge', c, 'ABC'[i]); gsap.set(c, { transformOrigin: '0 0', x: 460, y: 200 - hh[i] * K / 2, opacity: i ? 1 : 0 }); });
    const pa = pick.A.at; tl.set(A, { x: all.x + pa[0] * s, y: all.y + pa[1] * s, scale: s / K }, 5.2).set(A, { opacity: 1 }, 5.21).to(A, { x: 12, y: 200 - 124 * K, scale: 1, duration: .7, ease: 'power3.inOut' }, 5.22).to(board, { opacity: 0, duration: .45, ease: 'none' }, 5.25);
    tl.to(A, { x: -340, duration: .7 }, 4.7 + o).to(B, { x: 12, duration: .7 }, 4.7 + o).to(B, { x: -340, duration: .7 }, 6.4 + o).to(C, { x: 12, duration: .7 }, 6.4 + o);
    const f = .49, fin = [[10, 116], [173, 78], [173, 196]]; tl.set(A, { x: -200, y: fin[0][1], scale: f }, 5.6 + o).set(B, { x: 460, y: fin[1][1], scale: f }, 7.3 + o).to(C, { x: fin[2][0], y: fin[2][1], scale: f, duration: .75 }, 8.1 + o).to(A, { x: fin[0][0], duration: .75, ease: OUT }, 8.2 + o).to(B, { x: fin[1][0], duration: .75, ease: OUT }, 8.3 + o);
    const t1 = html('vtag', st, 'Preferred', px({ left: 10, top: 222 })), t2 = html('vtag on', st, 'Shipped', px({ left: 173, top: 278 })); gsap.set([t1, t2], { opacity: 0, y: -8 }); tl.to(t1, { opacity: 1, y: 0, duration: .4, ease: OUT }, 9.2 + o).to(t2, { opacity: 1, y: 0, duration: .4, ease: OUT }, 9.7 + o).to(C, { boxShadow: '0 0 0 4px #7c3b85, 0 8px 20px rgba(0,0,0,.2)', duration: .4 }, 9.7 + o).addLabel('still', 10.3 + o);
    return over(tl, 11.8 + o);
  };

  /* Decision 3: three loose products get one parent and keep their own ids */
  S.k3 = st => {
    const tl = T(), Y = i => 74 + i * 88, ln = lines(st, 336, 400, [0, 1, 2].map(i => `M146 ${Y(i) + 35}C164 ${Y(i) + 35} 160 ${i === 1 ? 197 : 197} 180 197`), 'ln green');
    const C = IDS.map(([n, id], i) => html('prod', st, `<small>PRODUCT</small><b>Sub Selections<br>Platter ${n}</b>`, px({ left: 10, top: Y(i) })));
    const g = html('par', st, `<small>PARENT PRODUCT GROUP</small><b>Sub Selections Platter</b><code>RIO-PLT-104</code><div>${IDS.map(([n]) => `<p>${n}</p>`).join('')}</div>`), dot = html('pdot', st, '');
    const chips = IDS.map(([, id], i) => html('idk', st, id, px({ left: 18, top: Y(i) + 48 }))), keep = IDS.map(([, id], i) => html('idk', st, id, px({ left: 18, top: Y(i) + 48 }))); keep.forEach(k => st.insertBefore(k, chips[0]));
    gsap.set(g, { x: 260 }); gsap.set(dot, { scale: 0 }); tl.to(g, { x: 0, duration: .8, ease: OUT }, .9); stroke(tl, ln, 1.7, .75); tl.to(dot, { scale: 1, duration: .3, ease: 'back.out(2)' }, 2.35);
    chips.forEach((c, i) => tl.to(c, { left: 233, top: 209.500 + i * 27, duration: .85 }, 2.7 + i * .35)); tl.addLabel('still', 4.6); return over(tl, 6.6);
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
