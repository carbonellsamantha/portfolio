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

  /* Context: Apple Pay flies in from outside the phone, passes behind its edge, the list makes room, then it lifts off with the arrow */
  S.context = st => {
    const P = phone(st), a = 183, r = 29, tl = T();
    layer(P, 's-og1');
    const clip = el('l', P.scr); Object.assign(clip.style, { top: a + 'px', height: '400px', overflow: 'hidden', background: '#fff' });
    const gap = el('l', P.scr); Object.assign(gap.style, { top: a + 'px', height: '222px', background: '#fff' });   // hides everything of the first screen below the title, also while the list overshoots
    P.scr.insertBefore(gap, clip);
    const rest = img('s-og2', clip); rest.style.top = -(a + r) + 'px';
    const og = img('s-og1', clip); og.style.top = -a + 'px';           // before: Visa is checked
    const L = lift(P, 'r-apple', a, r - 1); gsap.set(L, { x: -278, opacity: 1 });
    const edge = img('phone', P.g, 'shell bezel'), A = arrow(P, 272, 238);   // the phone's edge again, on top of the row while it slides in
    tl.to(L, { x: 0, duration: 1.15, ease: 'power3.inOut' }, .3)
      .to(clip, { keyframes: [{ y: r + 3, duration: .42, ease: 'power2.out' }, { y: r, duration: .3, ease: 'power2.inOut' }] }, .82).to(og, { opacity: 0, duration: .25, ease: 'none' }, 1.05)
      .set(edge, { autoAlpha: 0 }, 1.6);
    up(tl, L, 1.6); draw(tl, A, 1.95); tl.addLabel('still', 2.8);
    return over(tl, 4.7);
  };

  /* The iOS spinner wheel. cols = lists of labels; wheel.spin(col, position) turns one like a drum, 20 degrees a row */
  function picker(row, top, cols, widths, show) {
    const p = el('l picker', row); p.style.top = top + 'px'; p.innerHTML = '<i class="band"></i>';
    const drums = cols.map((list, c) => {
      const w = el('drum', p); w.style.width = widths[c] + 'px'; const it = list.map(t => { const e = el('', w); e.textContent = t; return e; }); let pos = 0;
      const o = { get pos() { return pos; }, set pos(v) { pos = v; if (show) show(Math.round(v)); it.forEach((e, i) => { const a = (i - v) * 20, k = a * Math.PI / 180, on = Math.abs(a) < 82; e.style.visibility = on ? '' : 'hidden'; if (on) { e.style.transform = `translateY(${(44 * Math.sin(k)).toFixed(2)}px) scaleY(${Math.cos(k).toFixed(3)})`; e.style.opacity = Math.abs(i - v) < .5 ? 1 : (.5 * Math.cos(k)).toFixed(3); } }); } };
      o.pos = 0; return o;
    });
    return { p, drums };
  }
  /* the finger flicks a drum: up for later, down for earlier */
  function flick(tl, P, o, from, to, x, y, at) {
    const X = 74 + x, Y = 37 + y, d = to > from ? 1 : -1;
    tl.set(P.dot, { x: X, y: Y + 17 * d, scale: .85 }, at).to(P.dot, { opacity: 1, duration: .14 }, at).to(P.dot, { y: Y - 19 * d, duration: .32, ease: 'power2.in' }, at + .1).to(P.dot, { opacity: 0, scale: 1.1, duration: .2 }, at + .42);
    tl.fromTo(o, { pos: from }, { pos: to, duration: 1.05, ease: 'power3.out', immediateRender: false }, at + .2); return at + 1.25;
  }
  /* a stopwatch in the top left corner, counting minutes much faster than real life */
  function stopwatch(st) {
    const w = el('watch', st); w.innerHTML = '<svg viewBox="0 0 14 16"><path d="M5.2 1h3.6M7 1v2.4M11.6 4.2l.9-.9"/><circle cx="7" cy="9.2" r="5.6"/><path class="hand" d="M7 9.2V5.8"/></svg><span><b>0:00</b><b>5–10 min</b></span>';
    const [n, end] = w.querySelectorAll('b'); let v = 0; const o = { get s() { return v; }, set s(x) { v = x; const q = Math.round(x); n.textContent = Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0'); } };
    gsap.set(end, { opacity: 0 }); return { w, n, end, o, hand: w.querySelector('.hand') };
  }

  /* Research, the user's story: the old four steps with every choice made by hand, no card on file at step 4, so Add card and its long form,
     they give up, cancel and go back to 3, switch to Pay in-store, try again, and by then the pickup time has expired */
  S.research = st => {
    const P = phone(st), tl = T();
    const W = stopwatch(st), s1 = page(P, 's-review', 41.5), D = dim(P), pop = layer(P, 's-confirm', { width: 165, left: 11, top: 96, y: 330 });
    const s3 = page(P, 's-sched', 41.5, { x: 190 }), s4 = layer(P, 's-pay0', { x: 190 }), form = page(P, 's-form', 48, { y: 405 });
    /* the wheel opens inside the row being edited, like iOS: everything from the row's bottom line down is its own strip that slides, and uncovers the wheel */
    const DATE = 170.7, TIME = 193.1, H = 100;
    const strip = (par, y, top) => { const e = el('l', par), c = el('l', e); e.style.top = top + 'px'; Object.assign(c.style, { height: '260px', overflow: 'hidden' }); img('s-sched', c).style.top = -y + 'px'; return e; };
    /* nothing is chosen yet: white patches with "Select" sit over the date, the time and the Pay now check; the green value follows the wheel */
    const blank = (par, x, y, w, h, t) => { const e = el('blank', par); Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', lineHeight: h + 'px' }); e.innerHTML = `<i>${t}</i><i></i>`; const [none, live] = e.children; gsap.set(live, { opacity: 0 }); return { e, none, live }; };
    const DAYS = ['Today', 'Thu Apr 17', 'Fri Apr 18', 'Sat Apr 19', 'Sun Apr 20', 'Mon Apr 21', 'Tue Apr 22'];
    const bDate = blank(s3.in, 112, 152, 72, 17, 'Select');
    const dates = picker(s3.in, DATE, [DAYS], [187], i => { bDate.live.textContent = i ? DAYS[i].replace(' ', ', ') : 'Today, Apr 16'; });
    const below = strip(s3.in, DATE, DATE), bTime = blank(below, 140, 174.5 - DATE, 44, 17, 'Select');
    const times = picker(below, TIME - DATE, [['2', '3', '4', '5', '6'], ['30', '45'], ['pm']], [30, 30, 30]); bTime.live.textContent = '2:30 pm';   // 2:30 is the earliest pickup time
    const last = strip(below, TIME, TIME - DATE), bPay = blank(last, 165, 243 - TIME, 20, 17, '');
    const inStore = el('l', last); Object.assign(inStore.style, { left: '165px', top: 220.7 - TIME + 'px', width: '20px', height: '17px', overflow: 'hidden' }); Object.assign(img('s-sched', inStore).style, { left: '-165px', top: '-243px' }); gsap.set(inStore, { opacity: 0 });
    /* the form's fields, placed in the screenshot's own pixels (560 wide); typing covers the placeholder */
    const u = 187 / 560, focus = el('focus', form.in);
    const field = (x, y, w, text, hide) => { const e = el('typed', form.in); Object.assign(e.style, { left: (x + 22) * u + 'px', top: (y + 8) * u + 'px', width: hide * u + 'px', opacity: 0 }); let n = 0; return { box: { left: x * u, top: y * u, width: w * u }, len: text.length, get n() { return n; }, set n(v) { n = v; e.textContent = text.slice(0, Math.round(v)); e.style.opacity = v > .4 ? 1 : 0; } }; };
    const F = [field(42, 213, 477, '4242 4242 42', 240), field(42, 348, 141, '08/2', 100)];
    const D2 = dim(P);
    const al = layer(P, 'alert', { width: 152, left: 17.5, top: 150, opacity: 0, scale: .9 });
    const cam = (y, at) => tl.to(P.g, { y, duration: .8, ease: 'power2.inOut' }, at);           // the user's pick: the whole phone moves up, the screen doesn't scroll
    cam(-52, .25); let t = tap(tl, P, 93, 379, .95);
    tl.to(D, { opacity: .5, duration: .4 }, t + .1).to(pop, { y: 0, duration: .65, ease: OUT }, t + .1);
    t = tap(tl, P, 93, 296, t + .9); tl.to(pop, { y: 330, duration: .5 }, t + .12).to(D, { opacity: 0, duration: .4 }, t + .15).to(s1, { x: -60 }, t + .25).to(s3, { x: 0 }, t + .25); cam(0, t + .25);
    const open = (e, b, at) => tl.to(e, { y: H, duration: .55 }, at).to(b.none, { opacity: 0, duration: .15 }, at + .1).to(b.live, { opacity: 1, duration: .2 }, at + .2);
    const shut = (e, b, at) => tl.to(e, { y: 0, duration: .55 }, at).to(b.e, { opacity: 0, duration: .2 }, at + .3);
    /* date first: a look through the week and back to today */
    t = tap(tl, P, 150, 160.5, t + .85); open(below, bDate, t + .08);
    const mid = DATE + H / 2;
    t = flick(tl, P, dates.drums[0], 0, 4, 93, mid, t + .65); t = flick(tl, P, dates.drums[0], 4, 0, 93, mid, t + .1);
    /* then time: its row opens as the date row closes. The wheel starts on the earliest time and most people just took it */
    t = tap(tl, P, 150, 182 + H, t); shut(below, bDate, t + .08); open(last, bTime, t + .08);
    t = tap(tl, P, 150, 182, t + 1); shut(last, bTime, t + .08);
    /* how to pay, then on to checkout. This screen is 23 taller than the phone, so it settles to its end first */
    const checkout = at => { cam(-52, at); tl.to(s3.in, { y: -23, duration: .6, ease: 'power2.inOut' }, at); return tap(tl, P, 93, 398 - 23, at + .45); };
    t = tap(tl, P, 120, 251.5, t + .5); tl.to(bPay.e, { opacity: 0, duration: .15 }, t + .05);
    t = checkout(t + .35); tl.to(s3, { x: -60 }, t + .12).to(s4, { x: 0 }, t + .12).set(s3.in, { y: 0 }, t + .9); cam(0, t + .4);
    /* step 4 without a saved card: Add card slides up, two fields in, then a look at how much is left */
    t = tap(tl, P, 35, 230, t + .85); const typing = t; tl.to(form, { y: 0, duration: .65, ease: OUT }, t + .1);
    gsap.set(focus, { ...F[0].box, opacity: 0 });
    t = tap(tl, P, 90, 249 * u, t + .75); tl.to(focus, { opacity: 1, duration: .15 }, t);
    tl.fromTo(F[0], { n: 0 }, { n: F[0].len, duration: .8, ease: 'none' }, t + .15).to(focus, { ...F[1].box, duration: .2 }, t + 1.05).fromTo(F[1], { n: 0 }, { n: F[1].len, duration: .35, ease: 'none' }, t + 1.3); t += 1.7;
    tl.to(focus, { opacity: 0, duration: .2 }, t + .15);
    const swipe = (y, at) => { tl.set(P.dot, { x: 74 + 120, y: 37 + 290, scale: .85 }, at).to(P.dot, { opacity: 1, duration: .12 }, at).to(P.dot, { y: 37 + 170, duration: .3, ease: 'power2.in' }, at + .08).to(P.dot, { opacity: 0, duration: .2 }, at + .36); tl.to(form.in, { y, duration: 1, ease: 'power3.out' }, at + .2); return at + 1; };
    t = swipe(-112, t + .2); t = swipe(-214, t);
    t = tap(tl, P, 21, 34, t + .25); tl.to(form, { y: 405, duration: .55, ease: 'power2.in' }, t + .1);
    t = tap(tl, P, 22, 31, t + .6); const back = t; tl.to(s4, { x: 190 }, t + .12).to(s3, { x: 0 }, t + .12);          // 4 back to 3
    t = tap(tl, P, 120, 229, t + .75); tl.to(bPay.e, { opacity: 1, duration: .15 }, t + .05).to(inStore, { opacity: 1, duration: .15 }, t + .05);
    t = checkout(t + .35);
    tl.to(D2, { opacity: .42, duration: .35 }, t + .3).to(al, { opacity: 1, scale: 1, duration: .5, ease: 'back.out(1.6)' }, t + .3); cam(0, t + .2);
    /* the clock runs fastest while they fill in the form */
    const stop = t + .35, run = (a, b, m) => tl.to(W.o, { s: m * 60, duration: b - a, ease: 'none' }, a).to(W.hand, { rotation: 360 * m, duration: b - a, ease: 'none', svgOrigin: '7 9.2' }, a);
    run(.45, typing, 3); run(typing, back, 8); run(back, stop, 10);
    tl.to(W.w, { scale: 1.14, duration: .22, ease: 'power2.out', yoyo: true, repeat: 1 }, stop).to(W.n, { opacity: 0, duration: .15 }, stop + .5).to(W.end, { opacity: 1, duration: .2 }, stop + .55).to(W.w, { width: 97, duration: .35, ease: OUT }, stop + .5);
    tl.addLabel('still', t + 1.4);
    return over(tl, t + 2.8);
  };

  /* the later express flow (decision 1): product page, one tap, pickup details, Apple Pay */
  function express(st, x, y, slow) {
    const P = phone(st, x, y), tl = T();
    layer(P, slow ? 's-pdpnew' : 's-pdp');
    let t = .2;
    const D = dim(P), sh = layer(P, 's-sheet', { top: 405 - 240 + 4, className: 'l sheet' });
    sh.className = 'l sheet'; gsap.set(sh, { y: 250 });
    const D2 = dim(P), ap = layer(P, 's-applepay', { top: 405 - 183 }); ap.className = 'l sheet'; gsap.set(ap, { y: 190 });
    return { P, tl, D, sh, D2, ap, t };
  }
  /* Apple Pay's own sheet as first proposed: pickup location and time are picked inside it.
     The top and bottom are the user's sheet (s-applepay), the pickup rows are drawn to match */
  const CHEV = '<svg class="cv" viewBox="0 0 5 8"><path d="m.8.8 3.2 3.2L.8 7.2"/></svg>';
  function paySheet(P) {
    const s = el('l sheet apay', P.scr), cut = (y, h) => { const c = el('cut', s); c.style.height = h + 'px'; img('s-applepay', c, '').style.top = -y + 'px'; return c; };
    cut(0, 84.5);
    const card = el('rows2', s); card.innerHTML = `<div class="r2"><small>Pickup Location</small><b>Mary Brickell Village</b><span>911 SW 1st Ave, Miami FL 33130</span>${CHEV}</div>
      <div class="r2 time"><small>Pickup Time</small><b>Today, 2:30 PM</b>${CHEV}</div>`;
    cut(94, 88.7); return s;
  }
  /* Express proposal: a Pay button flies in from outside the phone and opens Apple Pay straight away */
  S.express = st => {
    const P = phone(st, 61, -60), tl = T(); layer(P, 's-pdp');
    const f = el('l', P.scr); Object.assign(f.style, { top: '361px', height: '44px', background: '#fff', overflow: 'hidden', borderTop: '.5px solid #ccc' });
    const price = el('', f); Object.assign(price.style, { position: 'absolute', left: 0, top: 0, width: '40px', height: '44px', overflow: 'hidden' }); const pi = img('s-pdp', price); pi.style.top = '-361.5px';
    const add = el('', f); Object.assign(add.style, { position: 'absolute', left: '41px', top: '5px', width: '138px', height: '23px', borderRadius: '3.4px', background: '#2c8312', color: '#fff', font: '600 7.6px/23px Inter,system-ui,sans-serif', letterSpacing: 0, textAlign: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }); add.textContent = 'Add to order';
    const btn = (par, x, y) => { const b = el('paybtn', par); b.style.left = x + 'px'; b.style.top = y + 'px'; img('s-sheet', b, ''); return b; };
    const pay = btn(f, 103.5, 5), fly = btn(P.g, 177.5, 403.5); gsap.set(pay, { opacity: 0 }); fly.classList.add('fly'); gsap.set(fly, { x: 215 });
    img('phone', P.g, 'shell bezel');
    const D = dim(P), A = paySheet(P); gsap.set(D, { opacity: 0 }); gsap.set(A, { y: 262 });
    tl.to(fly, { x: 0, duration: 1.15 }, .3).to(add, { keyframes: [{ width: 56.5, duration: .42, ease: 'power2.out' }, { width: 59, duration: .3, ease: 'power2.inOut' }] }, .82)
      .set(pay, { opacity: 1 }, 1.46).to(fly, { opacity: 0, duration: .2, ease: 'none' }, 1.48);
    let t = tap(tl, P, 142, 377, 1.75); tl.to(pay, { scale: .95, duration: .12, yoyo: true, repeat: 1 }, t - .05);
    tl.to(D, { opacity: .5, duration: .4 }, t + .12).to(A, { y: 0, duration: .75, ease: OUT }, t + .12).addLabel('still', t + 1);
    return over(tl, t + 2.6);
  };
  /* 1 Required step: the three things Apple Pay can't collect grow one after another */
  S.k1 = st => {
    const { P, tl, D, sh, D2, ap } = express(st, 0, 0, true), top = 405 - 240 + 4;
    const rows = [[67.4, 27.6], [96.2, 27.6], [125, 27.6]].map(([y, h]) => { const e = lift(P, 's-sheet', top + y, h, y); P.g.insertBefore(e, P.ring); return e; });   // location, time, contact
    tl.to(P.g, { y: -42, duration: .7 }, .1);
    let t = tap(tl, P, 142, 377, .45);
    tl.to(D, { opacity: .5, duration: .4 }, t + .12).to(sh, { y: 0, duration: .75, ease: OUT }, t + .12);
    rows.forEach((r, i) => { up(tl, r, t + 1.15 + i * 1.15); down(tl, r, t + 2.2 + i * 1.15); });
    tl.addLabel('still', t + 2);
    t = tap(tl, P, 93, 373, t + 5.2); tl.to(D2, { opacity: .45, duration: .4 }, t + .12).to(ap, { y: 0, duration: .7, ease: OUT }, t + .12);
    return over(tl, t + 2.3);
  };

  /* Checkout redesign: the first one-click proposal, its defaults already filled in */
  S.redesign = st => {
    const P = phone(st, 61, 0), tl = T();
    layer(P, 's-one-t');
    const rows = [[87.7, 29], [117.2, 28], [145.7, 25]].map(([y, h]) => lift(P, 's-one-t', y, h, y));
    rows.forEach((r, i) => { r.style.background = '#004b2b'; up(tl, r, .3 + i * .75); down(tl, r, 1 + i * .75); });
    tl.addLabel('still', .95);
    tl.to(P.g, { y: -46, duration: .8 }, 2.8);
    const t = tap(tl, P, 93, 378, 3.4), ap = layer(P, 's-applepay', { top: 405 - 183 }); const D = dim(P); P.scr.insertBefore(D, ap); ap.className = 'l sheet'; gsap.set(ap, { y: 190 });
    tl.to(D, { opacity: .45, duration: .4 }, t + .12).to(ap, { y: 0, duration: .7, ease: OUT }, t + .12);
    return over(tl, t + 2.2);
  };

  /* 2 One pattern: one set of contents in one shell. The shell grows from a sheet to the full page and back, the same
     pieces glide to their new spots, and what only the full page has is uncovered between them. The button never leaves its place */
  S.k2 = st => {
    const P = phone(st), tl = T(); layer(P, 's-pdpnew'); const D = dim(P); gsap.set(D, { opacity: .5 });
    const u = 187 / 560, SHEET = 125, N = 56;                      // cuts below are in the screenshots' own pixels, 560 wide
    const shell = el('l', P.scr); Object.assign(shell.style, { height: '405px', overflow: 'hidden', background: '#fff' }); Object.assign(el('l', shell).style, { height: (440 + N) * u + 'px', background: GREEN }); gsap.set(shell, { y: SHEET, borderRadius: '13px 13px 0 0' });
    const cut = (y, h, par = shell, src = 's-one', srcY = y, x = 0, w = 560) => {
      const e = el('l', par); Object.assign(e.style, { left: x * u + 'px', top: y * u + 'px', width: w * u + 'px', height: h * u + 'px', overflow: 'hidden' });
      const i = img(src, e); Object.assign(i.style, { left: -x * u + 'px', top: -srcY * u + 'px', width: '187px' }); return e;
    };
    const moves = [], from = (e, dy) => { gsap.set(e, { y: -dy * u }); moves.push(e); return e; };   // dy: how much lower a piece sits on the full page than in the sheet
    /* the full page also has the Pay now toggle (N tall), so everything under the title sits that much lower there; the express sheet is always Apple Pay */
    const low = (y, h, dy) => from(cut(y + N, h, shell, 's-one', y), dy + N);
    const toggle = from(cut(190, N, shell, 's-toggle', 0), 130); from(cut(125, 60, shell, 's-one', 125, 0, 400), 98); low(205, 90, 106);
    const wallet = low(379, 80, 107); low(296, 82, 107);
    const white = from(el('l', shell), 180 + N); Object.assign(white.style, { top: (459 + N) * u + 'px', height: '405px', background: '#fff' });
    low(460, 238, 180); const tools = low(698, 50, 180), terms = low(898, 45, 222);
    low(755, 141, 222); low(964, 55, 222);
    const bar = from(el('l', shell), 386); Object.assign(bar.style, { top: 1075 * u + 'px', height: '180px', background: '#fff' });
    const line = el('l', bar); Object.assign(line.style, { height: '.5px', background: '#c4c4c4' });
    cut(12, 120, bar, 's-one', 1087); const fine = cut(103, 32, bar, 's-cart', 790);
    const xs = cut(28, 52, shell, 's-cart', 28, 490, 56), xf = cut(70, 52, shell, 's-one', 70, 14, 56);
    const extra = [toggle, wallet, tools, terms, line, xf]; gsap.set(extra, { opacity: 0 });
    const D1 = 1.15, go = (full, at) => {
      tl.to(shell, { y: full ? 0 : SHEET, borderRadius: full ? '0px 0px 0 0' : '13px 13px 0 0', duration: D1 }, at);
      moves.forEach(e => { const y = gsap.getProperty(e, 'y'); tl.fromTo(e, { y: full ? y : 0 }, { y: full ? 0 : y, duration: D1, immediateRender: false }, at); });
      tl.to(full ? [fine, xs] : extra, { opacity: 0, duration: .3, ease: 'none' }, at + (full ? .15 : .3)).to(full ? extra : [fine, xs], { opacity: 1, duration: .35, ease: 'none' }, at + (full ? .55 : .65));
    };
    go(true, .6); tl.addLabel('still', 2.4); go(false, 3.3); return tl;
  };

  /* 3 Flexible windows, new design only: the camera moves in on the pickup row, the exact time is struck out and rolls over to the window after checkout */
  S.k3 = st => {
    const P = phone(st), tl = T(), u = 187 / 560, top = 337 * u; layer(P, 's-green-t');
    const row = lift(P, 's-green-t', top, 81 * u, top); row.style.background = '#004c29';
    /* a small window over the row's first line (cut in the screenshot's pixels): the old time on top, the real new one waiting below */
    const roll = (par, y0) => {
      const w = el('roll', par); Object.assign(w.style, { left: 78 * u + 'px', top: 354 * u - y0 + 'px', width: 270 * u + 'px', height: 28.5 * u + 'px' });
      const now = el('', w), old = el('', w); const i = img('s-green-t', now, ''); Object.assign(i.style, { left: -78 * u + 'px', top: -354 * u + 'px' }); old.innerHTML = '<b>Today, 2:30 PM<i></i></b>';
      return { now, old, bar: old.querySelector('i') };
    };
    const A = roll(P.scr, 0), B = roll(row, top), all = k => [A[k], B[k]], h = 28.5 * u;
    gsap.set(all('now'), { y: h }); gsap.set(all('bar'), { scaleX: 0 }); gsap.set(P.g, { transformOrigin: '149.3px 22px' });
    tl.to(P.g, { scale: 1.55, duration: 1.3, ease: 'power2.inOut' }, .7);
    up(tl, row, 1.8); tl.to(all('bar'), { scaleX: 1, duration: .5, ease: 'power2.inOut' }, 2.7)
      .to(all('old'), { y: -h, duration: .6 }, 3.5).to(all('now'), { y: 0, duration: .6 }, 3.5).addLabel('still', 4.6);
    return over(tl, 6.6);
  };

  /* 4 Grace range: scheduling for later. The pickup time step is drawn here in the dark green theme (the user asked for it to be made up):
     the row opens, Schedule pickup, a day, then a list where every time is a 15 minute range */
  S.k4 = st => {
    const P = phone(st), tl = T(), u = 187 / 560, TOP = 337 * u, H0 = 80 * u, SOON = 76, LATER = 105, CARD = 154, NEXT = LATER + CARD + 5;
    const pg = el('l', P.scr); pg.style.height = '405px'; layer({ scr: pg }, 's-green-t');
    const s = view(P, 'Pickup time'); s.classList.add('sched');
    const BAG = '<path d="M1.5 3.5h7l.5 6H1zM3.3 3.5V2.6a1.7 1.7 0 0 1 3.4 0v.9"/>', CAL = '<path d="M1 2.2h8v7H1zM1 4.6h8M3 1v2M7 1v2"/>';
    const card = (top, ic, a, b) => { const e = el('opt', s); e.style.top = top + 'px'; e.innerHTML = `<svg viewBox="0 0 10 10.5">${ic}</svg><b>${a}</b><span>${b}</span>`; return e; };
    const soon = card(SOON, BAG, 'Earliest available', '30-45 min after checkout'), later = card(LATER, CAL, 'Schedule pickup', 'Select a time');
    const body = el('l', later);                                    // the days and times live inside the Schedule pickup card, which grows to hold them
    const chips = [['Today', 'Apr 15'], ['Tomorrow', 'Apr 16'], ['Thursday', 'Apr 17'], ['Friday', 'Apr 18']].map(([a, b], i) => { const e = el('chip', body); e.style.left = 6 + i * 44 + 'px'; e.innerHTML = `<b>${a}</b><span>${b}</span>`; return e; });
    const box = el('slots', body), ROW = 18.6;
    const list = names => { const l = el('', box); l.innerHTML = names.map(n => `<div><i></i>${n}</div>`).join(''); return l; };
    const today = list(['6:00 pm - 6:15 pm', '6:15 pm - 6:30 pm', '6:30 pm - 6:45 pm', '6:45 pm - 7:00 pm', '7:00 pm - 7:15 pm']), tomorrow = list(['12:00 pm - 12:15 pm', '12:15 pm - 12:30 pm', '12:30 pm - 12:45 pm', '12:45 pm - 1:00 pm', '1:00 pm - 1:15 pm']);
    const next = el('next', s); next.textContent = 'Next'; next.style.top = SOON + 'px'; gsap.set(next, { y: LATER + 26 + 5 - SOON });
    const slotY = LATER + 56.8 + ROW, slot = el('lift slot', P.g); Object.assign(slot.style, { left: '74px', top: 37 + slotY + 'px', width: '187px', height: ROW + 'px', paddingLeft: '36px' }); slot.innerHTML = '<i class="on"></i>12:15 pm - 12:30 pm';
    const row = lift(P, 's-green-t', TOP, H0, TOP); row.style.background = GREEN; const A = arrow(P, 270, 37 + slotY + ROW / 2);
    gsap.set(P.g, { transformOrigin: '149.3px 279px' }); gsap.set(body, { opacity: 0 }); gsap.set(tomorrow, { x: 157 });
    const LIME = '#d9ec6b', on = { borderColor: LIME, backgroundColor: '#1d6136' }, off = { borderColor: '#5c9474', backgroundColor: 'rgba(0,76,41,1)' }, onChip = { borderColor: LIME, backgroundColor: '#2f7d4b' };
    gsap.set(soon, on); gsap.set(chips[0], onChip); gsap.set([later, chips[1], chips[2], chips[3]], off);
    const pick = (a, b, at, how = on) => tl.to(a, { ...off, duration: .2 }, at).to(b, { ...how, duration: .2 }, at);
    up(tl, row, .2); let t = tap(tl, P, 150, TOP + 13, .7); down(tl, row, t + .05); tl.set(row, { opacity: 0 }, t + .5); push(tl, s, pg, t + .5);
    t = tap(tl, P, 100, LATER + 13, t + 1.75); pick(soon, later, t);
    tl.to(later, { height: CARD, duration: .7 }, t + .1).to(next, { y: NEXT - SOON, duration: .7 }, t + .1).to(body, { opacity: 1, duration: .4 }, t + .3);
    t = tap(tl, P, 79, LATER + 40, t + .95); pick(chips[0], chips[1], t, onChip); tl.to(today, { x: -157, duration: .5 }, t + .1).to(tomorrow, { x: 0, duration: .5 }, t + .1);
    tl.to(P.g, { scale: 1.32, x: -24, duration: 1.1, ease: 'power2.inOut' }, t + .5);                       // closer, so the ranges can be read
    t = tap(tl, P, 95, slotY + ROW / 2, t + 1.75); tl.to(tomorrow.children[1].firstChild, { borderColor: LIME, boxShadow: 'inset 0 0 0 1.5px #004c29, inset 0 0 0 5px ' + LIME, duration: .15 }, t);
    up(tl, slot, t + .3); draw(tl, A, t + .75); tl.addLabel('still', t + 1.8);                        // ends here, on the 15 minute range
    return over(tl, t + 3.6);
  };

  /* 5 Pay in-store: a finger drags the toggle off the top and drops it into the payment row; nothing opens */
  S.k5 = st => {
    const P = phone(st), tl = T(), u = 187 / 560, y = 184 * u, h = 56 * u, ROW = 122.5, RH = 23; layer(P, 's-green');
    /* the page under the toggle, without it; the toggle's place closes once it has been dropped */
    const gap = el('l', P.scr); Object.assign(gap.style, { top: y + 'px', height: h + 'px', background: GREEN });
    const rest = el('l', P.scr); Object.assign(rest.style, { top: y + 'px', height: '360px', overflow: 'hidden', background: GREEN }); img('s-green', rest).style.top = -y + 'px'; gsap.set(rest, { y: h });
    const tg = el('l', P.scr); Object.assign(tg.style, { top: y + 'px', height: h + 'px', overflow: 'hidden' }); img('s-toggle', tg);
    const row = lift(P, 's-green', ROW + h, RH, ROW); row.style.background = '#1d6136'; row.firstChild.style.mixBlendMode = 'lighten';   // lights up as the place to drop it
    const fly = lift(P, 's-toggle', y, h); Object.assign(fly.style, { left: 74 + 22 * u + 'px', width: 294 * u + 'px', background: GREEN }); Object.assign(fly.firstChild.style, { width: '187px', left: -22 * u + 'px' });
    P.g.insertBefore(row, P.ring); P.g.insertBefore(fly, P.ring);
    const A = arrow(P, 270, 37 + ROW + RH / 2), X = 74 + 169 * u, Y = 37 + y + h / 2, DX = 72, DY = ROW + h + RH / 2 - y - h / 2;
    /* grab */
    tl.set(P.dot, { x: X + 24, y: Y + 34, scale: 1.25 }, .4).to(P.dot, { opacity: 1, duration: .25 }, .4).to(P.dot, { x: X, y: Y, scale: 1, duration: .55, ease: 'power3.out' }, .4).to(P.dot, { scale: .78, duration: .14, ease: 'power2.in' }, .95);
    up(tl, fly, 1.05); tl.set(tg, { opacity: 0 }, 1.18);
    /* drag, on a slight curve; the row grows to take it */
    const d = 1.65, D = 1.25; tl.to([fly, P.dot], { x: i => (i ? X : 0) + DX, duration: D, ease: 'power2.inOut' }, d).to(fly, { y: DY, duration: D, ease: 'power3.inOut' }, d).to(P.dot, { y: Y + DY, duration: D, ease: 'power3.inOut' }, d);
    up(tl, row, d + .55);
    /* drop: it shrinks to fit, and sinks straight in */
    const p = d + D + .1; tl.to(fly, { scale: .66, boxShadow: '0 0 0 rgba(0,0,0,0)', duration: .4, ease: OUT }, p).to(P.dot, { scale: 1.15, opacity: 0, duration: .35 }, p + .05).addLabel('still', p + .28);
    tl.to(fly, { scale: .2, x: '-=34', opacity: 0, duration: .4, ease: 'power2.in' }, p + .3).to(row, { scale: 1.14, duration: .16, ease: 'power2.out' }, p + .6).to(row, { scale: 1.09, duration: .4, ease: OUT }, p + .76);
    /* the space it left closes, and the arrow marks where it lives now */
    tl.to(rest, { y: 0, duration: .75 }, p + .75).to(row, { y: -h - 2, duration: .75 }, p + .75); draw(tl, A, p + 1.45);
    return over(tl, p + 3.7);
  };

  /* 6 Usability testing: old and new side by side, then they merge into the accordion version */
  S.k6 = st => {
    const tl = T(), A = phone(st), B = phone(st); const o = { transformOrigin: '167px 240px' };
    gsap.set(A.g, { ...o, scale: .58, x: -44, y: -22, rotation: -3 }); gsap.set(B.g, { ...o, scale: .58, x: 82, y: 18, rotation: 3 });
    layer(A, 's-sched'); layer(B, 's-green'); const a2 = layer(A, 's-pay', { x: 190 }), acc = layer(B, 's-prefill', { opacity: 0 });
    const t0 = tap(tl, A, 93, 184, .3); const t1 = tap(tl, A, 93, 330, t0 + .7); tl.to(a2, { x: 0 }, t1 + .1);
    tap(tl, B, 140, 108, .9); const t3 = tap(tl, B, 140, 138, 1.8);
    const m = Math.max(t1, t3) + 1.1;
    tl.to(A.g, { x: 0, y: 0, rotation: 0, scale: .92, opacity: 0, duration: 1 }, m).to(B.g, { x: 0, y: 0, rotation: 0, scale: 1, duration: 1.1 }, m).to(acc, { opacity: 1, duration: .5, ease: 'none' }, m + .4); tl.addLabel('still', m + 1.4);
    const L = [70, 99.5, 128.5, 157.5].map(y => lift(B, 's-prefill', y, 28.5, y)); L.forEach((r, i) => { up(tl, r, m + 1.2 + i * .3); down(tl, r, m + 1.65 + i * .3); });
    return over(tl, m + 3.8);
  };

  /* 7 Flexible: the two tested options side by side. Left: all prefilled and closed, any section opens in any order. Right: prefilled too, but locked to Next, Next, Next, Next */
  S.k7 = st => {
    const tl = T(), u = 187 / 560;
    const phoneAt = (x, name) => { const P = phone(st); gsap.set(P.g, { transformOrigin: '0 0', scale: .74, x, y: 36 }); const c = el('optname', st); c.textContent = name; c.style.left = x + 48 + 'px'; return P; };
    /* the accordion checkout, built from cuts of the real screens; go(k) opens section k and closes the rest, -1 closes all */
    function accordion(P, locked) {
      const piece = (par, src, y, h) => { const e = el('l', par); Object.assign(e.style, { height: h * u + 'px', overflow: 'hidden' }); img(src, e).style.top = -y * u + 'px'; return e; };
      el('l', P.scr).style.cssText = 'height:405px;background:#fff'; piece(P.scr, 's-prefill', 0, 200);
      const made = (r, top, title, inner) => {   // the contact and payment sections were never exported open, so these two are drawn in the same style
        const e = el('l accopen', r); piece(e, 's-prefill', top, 74).style.width = 72 * u + 'px'; const v = piece(e, 's-step', 200, 74); Object.assign(v.style, { left: 500 * u + 'px', width: 60 * u + 'px' }); v.firstChild.style.left = -500 * u + 'px'; v.firstChild.style.width = '187px';
        e.insertAdjacentHTML('beforeend', `<h6>${title}</h6>${inner}<u>Next</u>`); return e;
      };
      const D = [[200, 85.5, 's-step2', 200, 432.5], [285.5, 87, 's-step', 632.5, 370], [372.5, 87, 's-step', 719.5, 338], [459.5, 87, 's-step', 806.5, 338], [546.5, 131, 's-step', 893.5, 0], [677.5, 237, 's-step', 1024.5, 0]];
      const rows = D.map(([y, h, g, gy, open], n) => {
        const r = el('l', P.scr); Object.assign(r.style, { overflow: 'hidden', background: '#fff' });
        const o = n === 0 ? piece(r, 's-step', 200, 432) : n === 1 ? piece(r, 's-step2', 285.5, 370)
          : n === 2 ? made(r, y, 'Pickup contact', '<p><small>First name</small>Samantha</p><p><small>Last name</small>Carbonell</p>')
          : n === 3 ? made(r, y, 'Payment', '<p class="on"><i style="background-image:url(img/r-apple.webp)"></i>Apple Pay</p><p><i style="background-image:url(img/r-visa.webp)"></i>Visa ending in 4465</p>') : null;
        return { r, o, h, open, c: piece(r, 's-prefill', y, h), g: locked ? piece(r, g, gy, Math.min(h, 1214 - gy)) : null };
      });
      const bar = piece(P.scr, 's-prefill', 914.5, 299); gsap.set(bar, { y: 914.5 * u });
      const at = k => { let y = 200; return rows.map((w, n) => { const h = n === k ? w.open : w.h, o = { y: y * u, height: h * u }; y += h; return o; }).concat({ y: y * u }); };
      const start = locked ? 0 : -1, p0 = at(start); rows.forEach((w, n) => { gsap.set(w.r, p0[n]); if (w.o) gsap.set(w.o, { opacity: n === start ? 1 : 0 }); gsap.set(w.c, { opacity: n === start ? 0 : 1 }); if (w.g) gsap.set(w.g, { opacity: n === start ? 0 : 1 }); }); gsap.set(bar, { y: p0[6].y, opacity: locked ? 0 : 1 });
      const go = (k, t) => {
        const p = at(k); rows.forEach((w, n) => {
          tl.to(w.r, { ...p[n], duration: .65 }, t); if (w.o) tl.to(w.o, { opacity: n === k ? 1 : 0, duration: .3, ease: 'none' }, t + .08);
          tl.to(w.c, { opacity: n === k ? 0 : 1, duration: .25, ease: 'none' }, t + .08); if (w.g) tl.to(w.g, { opacity: k >= 0 && n !== k ? 1 : 0, duration: .3, ease: 'none' }, t + .08);
        });
        tl.to(bar, { y: p[6].y, duration: .65 }, t); if (locked) tl.to(bar, { opacity: k < 0 ? 1 : 0, duration: .3 }, t + .2);
      };
      const dm = dim(P), ap = layer(P, 's-applepay', { top: 405 - 183 }); ap.className = 'l sheet'; gsap.set(ap, { y: 190 });
      const pay = t => { const q = tap(tl, P, 93, 324, t); tl.to(dm, { opacity: .45, duration: .4 }, q + .12).to(ap, { y: 0, duration: .7, ease: OUT }, q + .12); return q; };
      const rowY = (k, n) => at(k)[n].y + 14, nextY = k => at(k)[k].y + [382, 320, 293, 293][k] * u;
      return { go, pay, rowY, nextY };
    }
    const PA = phoneAt(-38, 'Prefilled'), PB = phoneAt(126, 'Step-locked'), A = accordion(PA, false), B = accordion(PB, true);
    /* left: payment first, then back up to the time, close it, pay */
    let t = tap(tl, PA, 120, A.rowY(-1, 3), .7); A.go(3, t + .08);
    t = tap(tl, PA, 120, A.rowY(3, 1), t + 1.15); A.go(1, t + .08);
    t = tap(tl, PA, 163, A.nextY(1), t + 1.15); A.go(-1, t + .08);
    A.pay(t + 1.1);
    /* right: every section has to be confirmed in order */
    let q = .5; for (let k = 0; k < 4; k++) { q = tap(tl, PB, 163, B.nextY(k), q); if (k === 0) tl.addLabel('still', q + 1); B.go(k < 3 ? k + 1 : -1, q + .08); q += 1.15; }
    q = B.pay(q);
    return over(tl, q + 2.3);
  };

  /* 8 Store confirmation: checkout starts with the store section open, so the store is confirmed or changed first; only then can they pay */
  S.k8 = st => {
    const P = phone(st), tl = T(), u = 187 / 560, OPEN = 347 * u; layer(P, 's-step');
    const cut = (src, y, h) => { const e = el('l', P.scr); Object.assign(e.style, { top: y * u + 'px', height: h * u + 'px', overflow: 'hidden', background: '#fff' }); img(src, e).style.top = -y * u + 'px'; return e; };
    const head = cut('s-prefill', 200, 85); gsap.set(head, { opacity: 0 });                              // the store row once it is closed
    const rest = cut('s-prefill', 285.5, 930); gsap.set(rest, { y: OPEN });                              // everything under it slides up as one piece
    const grey = el('l', rest); Object.assign(grey.style, { height: 582 * u + 'px', overflow: 'hidden', background: '#fff' }); img('s-step', grey).style.top = -632.5 * u + 'px';   // still waiting, so greyed out
    const C = lift(P, 's-step', 91.5, 61, 91.5), F = lift(P, 's-step', 153, 24, 153), A = arrow(P, 270, 160);
    up(tl, C, .6); draw(tl, A, .95); tl.addLabel('still', 1.9); undraw(tl, A, 2.7); down(tl, C, 2.7);    // confirm this store
    up(tl, F, 3); down(tl, F, 4);                                                                         // or change it
    let t = tap(tl, P, 163, 194, 4.5); const c = t + .15;
    tl.to(rest, { y: 0, duration: .85 }, c).to(head, { opacity: 1, duration: .3, ease: 'none' }, c + .1).to(grey, { opacity: 0, duration: .5, ease: 'none' }, c + .35);
    tl.to(P.g, { y: -44, duration: .8 }, c + 1.1); t = tap(tl, P, 93, 324, c + 1.8);
    const D = dim(P), ap = layer(P, 's-applepay', { top: 405 - 183 }); ap.className = 'l sheet'; gsap.set(ap, { y: 190 });
    tl.to(D, { opacity: .45, duration: .4 }, t + .12).to(ap, { y: 0, duration: .7, ease: OUT }, t + .12);
    return over(tl, t + 2.2);
  };

  function build(host) {
    const st = el('stage', host); if (!host.dataset.nohalo) img('halo', st, 'halo');
    const cast = el('cast', st), tl = S[host.dataset.scene](cast), IN = .45;
    if (tl.over) {   // a soft blink between repeats; the halftone behind the phone stays
      tl.to(cast, { opacity: 0, duration: .35, ease: 'power1.in' }, tl.over).repeatDelay(.2);
      tl.shiftChildren(IN, true).fromTo(cast, { opacity: 0 }, { opacity: 1, duration: IN, ease: 'power1.out' }, 0).time(IN);   // the very first run starts without it
    }
    return tl;
  }
  return { build };
})();
