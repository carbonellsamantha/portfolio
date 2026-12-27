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
  /* ---------- Nuano. App screens are the user's own (390 x 844, drawn 187 wide), everything else is drawn here with the user's own words and numbers ---------- */
  const V = 187 / 390, html = (cls, parent, h, st) => { const e = el(cls, parent); e.innerHTML = h; if (st) Object.assign(e.style, st); return e; };
  const px = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? v + 'px' : v]));
  /* plain svg lines inside a box; every path gets length 100 so it can draw itself */
  function lines(parent, w, h, ds, cls = 'ln') { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', cls); s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.innerHTML = ds.map(d => `<path pathLength="100" d="${d}"/>`).join(''); parent.appendChild(s); const p = [...s.children]; gsap.set(p, { strokeDasharray: '100 110', strokeDashoffset: 102, opacity: 0 }); return p; }
  const stroke = (tl, p, at, d = .5) => tl.set(p, { opacity: 1 }, at).to(p, { strokeDashoffset: 0, duration: d, ease: 'power2.inOut' }, at);
  const bars = (parent, n, seed = 1) => { const w = el('wavebars', parent); for (let i = 0; i < n; i++) { const b = el('', w, 'i'); b.style.height = 18 + 82 * Math.abs(Math.sin(i * 1.7 * seed) * Math.cos(i * .61 + seed)) + '%'; } return w; };
  const speak = (tl, w, at, d) => tl.fromTo(w.children, { opacity: .28 }, { opacity: 1, duration: .12, ease: 'none', stagger: d / w.children.length }, at).fromTo(w.children, { scaleY: .45 }, { scaleY: 1, duration: .16, ease: 'power1.out', yoyo: true, repeat: 1, stagger: d / w.children.length }, at);

  /* Context 1: one English word, two sentences, two meanings */
  S.take = st => {
    const tl = T(), mk = (y, a, b) => { const c = html('take', st, `<p>${a}</p><span>${b}</span>`, px({ top: y })); return c; };
    const A = mk(66, '“I’ll <b>take<i></i></b> this one, please.”', 'choosing or accepting something'), B = mk(214, '“What’s your <b>take<i></i></b> on that?”', 'asking for an opinion');
    gsap.set(B, { y: 330 }); gsap.set(A, { y: 74 }); gsap.set([A, B].map(c => c.querySelector('i')), { scaleX: 0 }); gsap.set([A, B].map(c => c.querySelector('span')), { opacity: 0, y: -10 });
    const say = (c, t) => { tl.to(c.querySelector('i'), { scaleX: 1, duration: .45, ease: 'power2.inOut' }, t).to(c.querySelector('span'), { opacity: 1, y: 0, duration: .45, ease: OUT }, t + .35); };
    say(A, .7); tl.to(A, { y: 0, duration: .8 }, 2.2).to(B, { y: 0, duration: .95, ease: OUT }, 2.3); say(B, 3.3); tl.addLabel('still', 4.6);
    return over(tl, 6.4);
  };

  /* Context 2: the same word is easy to know on paper and hard to catch by ear */
  S.ear = st => {
    const tl = T(), R = html('hear', st, '<h6>Written</h6><p class="jp">かける</p><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11"/><path pathLength="100" d="M7 12.4l3.6 3.6L17.4 9"/></svg>', px({ top: 62 })), L = html('hear dark', st, '<h6>Spoken</h6><div class="w"></div><p class="jp sm"><span>トムは</span><span>コートを</span><span>クローゼットに</span><b>かけました</b></p>', px({ top: 206 }));
    const ok = R.querySelector('svg'), tick = ok.querySelector('path'), W = bars(L.querySelector('.w'), 34, 1.3), words = [...L.querySelectorAll('.sm>*')];
    gsap.set(ok, { scale: 0 }); gsap.set(tick, { strokeDasharray: '100 110', strokeDashoffset: 102 }); gsap.set(L, { y: 300 }); gsap.set(words, { opacity: 0, filter: 'blur(5px)' });
    tl.to(ok, { scale: 1, duration: .45, ease: 'back.out(1.8)' }, .6).to(tick, { strokeDashoffset: 0, duration: .35, ease: 'power2.out' }, .85).to(L, { y: 0, duration: .9, ease: OUT }, 1.5);
    const say = at => { speak(tl, W, at, 1.5); words.forEach((w, i) => { const t = at + i * .36; tl.to(w, { opacity: .8, duration: .14 }, t); if (i < 3) tl.to(w, { opacity: .16, duration: .3 }, t + .3); }); };
    say(2.6); tl.addLabel('still', 4.3).to(words[3], { filter: 'blur(5px)', opacity: .55, duration: .3 }, 4.2).to(L, { keyframes: [{ x: -4, duration: .07 }, { x: 4, duration: .09 }, { x: 0, duration: .08 }] }, 4.35);
    tl.to(words, { filter: 'blur(0px)', opacity: 1, duration: .6, stagger: .06, ease: 'power2.out' }, 5.4).to(words[3], { color: '#ec8460', duration: .3 }, 6.1);
    return over(tl, 7.6);
  };

  /* Research: the three market leaders one after another; what I learned from each grows */
  S.apps = st => {
    const tl = T(), Z = .72, X = i => 84.5 + i * 196, k = 232;
    const D = [['anki', 'Anki', '3 variations of “correct”', [[68, 353, 46, 49], [119, 353, 46, 51], [171, 353, 46, 51]]], ['wani', 'WaniKani', 'mastery level groupings', [[2, 240, 228, 29], [2, 273, 228, 29], [2, 306, 228, 29], [2, 339, 228, 29], [2, 372, 228, 29]]], ['bun', 'Bunpro', 'vocabulary reviews in context', [[16, 74, 200, 176]]]];
    const C = D.map(([id, name, note, cuts], i) => {
      const g = el('app', st); gsap.set(g, { x: X(i), y: 47, scale: i ? Z * .9 : Z, opacity: i ? .45 : 1 });
      const c = el('card', g); img('n-' + id, c, ''); const h = html('appname', g, `<img src="img/i-${id}.webp" alt="">${name}`);
      const L = cuts.map(([x, y, w, hh]) => { const e = el('cutl', g); Object.assign(e.style, px({ left: x, top: y, width: w, height: hh })); const m = img('n-' + id, e, ''); Object.assign(m.style, px({ left: -x, top: -y, width: k })); return e; });
      return { g, L, note: html('appnote', st, note) };
    });
    gsap.set(C.map(c => c.note), { opacity: 0, y: 8 });
    const blank = html('fill', C[2].L[0], 'いえ'), type = el('patch', C[2].g); gsap.set(blank, { opacity: 0, y: 14 }); C[2].g.insertBefore(type, C[2].L[0]);
    let t = .5; const at = [];
    C.forEach((c, i) => {
      at.push(t); tl.to(c.note, { opacity: 1, y: 0, duration: .4, ease: OUT }, t);
      c.L.forEach((e, n) => { const s = t + .1 + n * (i === 1 ? .3 : .42); tl.to(e, { opacity: 1, duration: .1, ease: 'none' }, s).to(e, { scale: i === 1 ? 1.08 : i === 2 ? 1.06 : 1.2, duration: .5, ease: SOFT }, s); if (i === 1) tl.to(e, { scale: 1, duration: .35 }, s + .5); });
      if (i === 2) tl.to(blank, { opacity: 1, y: 0, duration: .45, ease: OUT }, t + .75);
      t += 2.7;
      if (i < 2) { tl.to(c.note, { opacity: 0, y: -8, duration: .25 }, t - .2).to(c.L, { scale: 1, duration: .3 }, t - .3).to(c.L, { opacity: 0, duration: .1 }, t); C.forEach((d, n) => tl.to(d.g, { x: X(n - i - 1), scale: n === i + 1 ? Z : Z * .9, opacity: n === i + 1 ? 1 : .45, duration: .85 }, t)); t += .85; }
    });
    tl.addLabel('still', 2.2); return over(tl, t);
  };

  /* Research 2: the four dimensions of vocabulary mastery, around one word */
  S.dims = st => {
    const tl = T(), w = html('jpcard', st, 'かける', px({ left: 113, top: 166, width: 110, height: 62 }));
    const D = [['Meaning', '<b>to hang up</b>', 14, 44], ['Form', '<b class="jp">かけた</b><small>Past tense</small>', 176, 44], ['Sound', '<div class="w"></div>', 14, 262], ['Usage', '<b class="jp s">壁に絵をかけた。</b><small>I hung a picture on the wall.</small>', 176, 262]];
    const P = lines(st, 336, 400, ['M146 166C146 148 104 150 104 138', 'M190 166C190 148 232 150 232 138', 'M146 228C146 246 104 244 104 262', 'M190 228C190 246 232 244 232 262']);
    const E = D.map(([t, b, x, y]) => html('dim4', st, `<h6>${t}</h6>${b}`, px({ left: x, top: y }))), W = bars(E[2].querySelector('.w'), 20, .8);
    gsap.set(E, { opacity: 0, scale: .86 }); tl.fromTo(w, { scale: 1 }, { scale: 1.06, duration: .3, yoyo: true, repeat: 1 }, .3);
    E.forEach((e, i) => { const t = .8 + i * .85; stroke(tl, P[i], t, .45); tl.to(e, { opacity: 1, scale: 1, duration: .55, ease: 'back.out(1.5)' }, t + .3); });
    speak(tl, W, 3, 1.2); tl.addLabel('still', 4.6); return over(tl, 6.2);
  };

  /* the review answer: the user's card with its text taken out, and one of two sentences set on it again; "n" picks which */
  const REV = [
    ['A', 'to hang up; to let hang', '<s>ぬ</s>トムはコートを脱いで<br>クローゼットに<b>かけまし</b><br><b>た</b>。', 'Tom took off his coat and <b>hung</b> it in the<br>closet.', 157.3],
    ['E', 'to spend (time, money); to expend; to use', 'この仕事にはかなり<br>時間を<b>かけた</b>。', 'I <b>spent</b> quite a lot of time on this<br>work.', 138.1]];
  function review(par, n) {
    const g = el('l rev', par); g.style.height = '405px'; img('n-back', g); const [k, m, jp, en, y] = REV[n];
    html('rp jpx', g, jp); html('rp enx', g, en, px({ top: y })); html('rp abc', g, k); html('rp mean', g, m); if (n) html('rp dots', g, '<i class="on"></i><i class="now"></i><i></i><i></i>');
    return g;
  }
  /* a piece of a screen, x y w h in its own pixels, that can move on its own: the screen is drawn again inside it */
  function piece(par, cls, make, x, y, w, h) { const e = el(cls, par); Object.assign(e.style, px({ left: x * V, top: y * V, width: w * V, height: h * V })); const r = make(e); Object.assign(r.style, px({ left: -x * V, top: -y * V, width: 187 })); return e; }
  function liftOn(P, make, y, h, x = 8, w = 374) { const e = piece(P.g, 'lift', make, x, y, w, h); e.style.left = 74 + x * V + 'px'; e.style.top = 37 + y * V + 'px'; P.g.insertBefore(e, P.ring); return e; }

  /* Solution 1: the same word comes back in a new sentence, with another meaning; then its page tracks both sides */
  S.context2 = st => {
    const P = phone(st, 61, 0), tl = T(), b = review(P.scr, 1), a = review(P.scr, 0), c = piece(P.scr, 'l cardx', e => review(e, 0), 8, 108, 374, 559), w = layer(P, 'n-word', { x: 190 }); gsap.set(c, { opacity: 0 });
    const show = (n, t) => { const r = e => review(e, n), S1 = liftOn(P, r, 180, n ? 158 : 200), M = liftOn(P, r, 516, 66); up(tl, S1, t); down(tl, S1, t + 1.35); up(tl, M, t + 1.15); down(tl, M, t + 2.5); return t + 2.8; };
    let t = show(0, .4); tl.addLabel('still', 1.2);
    tl.to(P.g, { y: -52, duration: .6, ease: 'power2.inOut' }, t - .15); t = tap(tl, P, 114.6, 366.8, t + .1);
    /* rated: the top card leaves, the next one of the stack is already there */
    tl.set(c, { opacity: 1 }, t + .1).set(a, { opacity: 0 }, t + .1).to(c, { x: -235, rotation: -9, duration: .7, ease: 'power2.in' }, t + .12).to(P.g, { y: 0, duration: .7, ease: 'power2.inOut' }, t + .4);
    t = show(1, t + 1.05); t = tap(tl, P, 78, 124.7, t + .05); tl.to(b, { x: -60 }, t + .12).to(w, { x: 0 }, t + .12);
    [24, 199].forEach((x, i) => { const e = liftOn(P, k => img('n-word', k, ''), 345, 82, x, 167); e.classList.add('dk'); up(tl, e, t + .95 + i * .45); tl.to(e, { scale: 1.2, duration: .7, ease: SOFT }, t + .95 + i * .45); });
    return over(tl, t + 3.3);
  };

  /* Solution 2: ears first. Press play, only sound; Reveal flips the card */
  S.listen = st => {
    const P = phone(st, 61, 0), tl = T(), f = layer(P, 'n-front'), b = review(P.scr, 0), pulse = el('pulse', P.scr), hide = html('rp showtext', P.scr, ''), W = bars(hide, 30, 1.1), under = html('l cardx under', P.scr, '', px({ left: 8 * V, top: 108 * V, width: 374 * V, height: 559 * V }));
    const F = piece(P.scr, 'l cardx', e => { const g = el('l rev', e); g.style.height = '405px'; img('n-front', g); html('rp showtext', g, ''); return g; }, 8, 108, 374, 569), B = piece(P.scr, 'l cardx', e => review(e, 0), 8, 108, 374, 559);
    gsap.set([b, hide, under, F, B], { opacity: 0 }); gsap.set([F, B], { transformPerspective: 620 }); gsap.set(B, { rotationY: -90 });
    let t = tap(tl, P, 93.5, 178.8, .4);
    tl.fromTo(pulse, { scale: 1, opacity: .5 }, { scale: 2, opacity: 0, duration: 1, ease: 'power2.out', repeat: 1 }, t).to(hide, { opacity: 1, duration: .2 }, t); speak(tl, W, t + .1, 2.2); tl.addLabel('still', t + 1.6);
    tl.to(P.g, { y: -52, duration: .6, ease: 'power2.inOut' }, t + 2.1); t = tap(tl, P, 93.5, 369, t + 2.35);
    tl.to(hide, { opacity: 0, duration: .1 }, t).set(pulse, { opacity: 0 }, t).set([under, F], { opacity: 1 }, t + .1).to(b, { opacity: 1, duration: .25, ease: 'none' }, t + .12).to(F, { rotationY: 90, duration: .3, ease: 'power2.in' }, t + .12).set(F, { opacity: 0 }, t + .42).set(B, { opacity: 1 }, t + .42).to(B, { rotationY: 0, duration: .5, ease: 'power3.out' }, t + .42).set([under, B], { opacity: 0 }, t + .95).to(P.g, { y: 0, duration: .7, ease: 'power2.inOut' }, t + .75);
    const L = liftOn(P, e => review(e, 0), 180, 200); up(tl, L, t + 1.35); return over(tl, t + 3.6);
  };

  /* Roadmap: the app's new intro, five screens, close enough to read. The phone moves up before every tap */
  S.intro = st => {
    const Z = 1.15, P = phone(st), tl = T(), TOP = -14, LOW = -131; gsap.set(P.g, { x: 168 - 167.5 * Z, y: TOP, scale: Z, transformOrigin: '0 0' });
    const I = [1, 2, 3, 5, 6].map((n, i) => { const g = el('l rev', P.scr); g.style.height = '405px'; img('in' + (n === 6 ? '6b' : n), g); gsap.set(g, { y: i ? 405 : 0 }); return g; });
    /* the four meanings arrive one by one on screen 3, the tanuki changes at the last one */
    const line = (y, h) => { const e = piece(I[2], 'l', k => img('in4', k), 0, y, 390, h); e.style.overflow = 'hidden'; gsap.set(e, { opacity: 0 }); return e; }, M = [[501, 60], [561, 60], [621, 64]].map(a => line(...a)), first = line(441, 60), top = line(90, 322);
    const chart = el('l', I[4]); chart.style.height = '405px'; img('in6', chart); const y0 = 214 * V, y1 = 340 * V; gsap.set(chart, { clipPath: `inset(${y1}px 0 ${405 - y1}px 0)` });
    const cam = (y, t, d = .7) => tl.to(P.g, { y, duration: d, ease: 'power2.inOut' }, t), next = (i, x, y, t) => { cam(LOW, t, .6); const p = tap(tl, P, x * V, y * V, t + .3); tl.to(I[i], { y: -405, duration: .8 }, p + .1).to(I[i + 1], { y: 0, duration: .8 }, p + .1); cam(TOP, p + .15, .8); return p + .95; };
    let t = next(0, 195, 710, 1.3); tl.addLabel('still', t + .5); t = next(1, 194, 770, t + 2);
    cam(-62, t + .2); M.forEach((e, i) => tl.fromTo(e, { y: 8 }, { opacity: 1, y: 0, duration: .45, ease: OUT }, t + .55 + i * .6)); tl.to(first, { opacity: 1, duration: .3 }, t + .5).to(top, { opacity: 1, duration: .3 }, t + 1.75);
    t = next(2, 194, 770, t + 3); t = next(3, 194, 770, t + 2.1);
    tl.to(chart, { clipPath: `inset(${y0}px 0 ${405 - y1}px 0)`, duration: 1.3, ease: 'power2.out' }, t + .1); return over(tl, t + 3.6);
  };

  /* 1 Mastery per meaning and per form: every row has its own meter, and each review only fills the two it tested */
  S.k1 = st => {
    const tl = T(), Y = i => 150 + i * 42, L = ['to hang up; to let hang', 'to cover; to lay; to spread', 'to put on; to wear', 'to make (a call)', 'to spend (time, money)'], F = [['かける', 'Present'], ['かけた', 'Past'], ['かけない', 'Negative'], ['かけます', 'Polite'], ['かけよう', 'Volitional']], LV = [[3, 1, 2, 0, 1], [4, 2, 0, 3, 0]];
    html('mono hd', st, 'MEANINGS', px({ left: 10, top: 134 })); html('mono hd', st, 'FORMS', px({ right: 10, top: 134 })); html('jpcard', st, 'かける', px({ left: 113, top: 40, width: 110, height: 54 }));
    const P = lines(st, 336, 400, ['M113 67H86V128', 'M223 67H250V128'], 'ln grey'); P.forEach(p => stroke(tl, p, .2, .5));
    const meter = l => '<em>' + [0, 1, 2, 3, 4].map(i => `<u${i < l ? ' class="on"' : ''}></u>`).join('') + '</em>';
    const A = L.map((t, i) => html('mrow', st, `<p><i>${'ABCDE'[i]}</i>${t}</p>${meter(LV[0][i])}`, px({ left: 10, top: Y(i) }))), B = F.map(([a, b], i) => html('mrow', st, `<p class="jp">${a}<s>${b}</s></p>${meter(LV[1][i])}`, px({ left: 174, top: Y(i) })));
    gsap.set(A, { x: -190 }); gsap.set(B, { x: 190 }); A.forEach((e, i) => tl.to([e, B[i]], { x: 0, duration: .7, ease: OUT }, .35 + i * .09));
    let t = 1.7; [[0, 1], [4, 1], [1, 3], [4, 2]].forEach(([m, f], n) => { [[A[m], 0, m], [B[f], 1, f]].forEach(([e, s, i]) => { const d = e.querySelectorAll('u')[LV[s][i]++]; tl.to(e, { borderColor: '#723b7d', scale: 1.05, duration: .35, ease: SOFT }, t); if (d) tl.to(d, { backgroundColor: '#ec8460', scale: 1.5, duration: .2 }, t + .3).to(d, { scale: 1, duration: .25 }, t + .5); tl.to(e, { borderColor: '#cfcbc4', scale: 1, duration: .3 }, t + 1); }); if (n === 1) tl.addLabel('still', t + .8); t += 1.3; });
    html('tiny', st, 'Simplified for illustration purposes'); return over(tl, t + 1);
  };

  /* 2 Two pools with the same sentence in both become one shared pool */
  S.k2 = st => {
    const tl = T(), pool = (t, y) => html('pool', st, `<svg viewBox="0 0 90 84"><path d="M1 13v58c0 7 20 12 44 12s44-5 44-12V13"/><ellipse cx="45" cy="13" rx="44" ry="12"/></svg><span>${t}</span>`, px({ top: y }));
    const card = (id, a, b, y) => html('sent', st, `<i></i><i></i><p><s>${id}</s><span>トム は ${a} を ${b} 。</span></p>`, px({ top: y }));
    const tag = html('mono state', st, '<span>BEFORE</span><span>AFTER</span>'), A = pool('<b>word A’s</b><br>sentence<br>pool', 38), B = pool('<b>word B’s</b><br>sentence<br>pool', 306), N = pool('<b>shared</b><br>sentence<br>pool', 88);
    const a = card('s012', '<b>コート</b>', 'かけた', 158), b = card('s004', 'コート', '<b>かけた</b>', 222), n = card('s083497', '<u>コート</u>', '<u>かけた</u>', 208); n.classList.add('one');
    const ar = lines(st, 336, 400, ['M168 126V148', 'M168 148l-5 -6', 'M168 148l5 -6', 'M168 302V282', 'M168 282l-5 6', 'M168 282l5 6', 'M168 176V198', 'M168 198l-5 -6', 'M168 198l5 -6', 'M147 240V250H188V240M168 250V272', 'M206 240V250H247V240M229 250V272']);
    const wa = html('mono wd', st, 'word A', px({ left: 142, top: 274 })), wb = html('mono wd', st, 'word B', px({ left: 203, top: 274 })), no = html('mono nodup', st, 'no more duplicates');
    gsap.set(tag.children[1], { opacity: 0 }); gsap.set([N, n], { opacity: 0 }); gsap.set([a, b], { opacity: 0, scale: .7 }); gsap.set(a, { y: -60 }); gsap.set(b, { y: 60 }); gsap.set([wa, wb, no], { opacity: 0, y: 8 });
    stroke(tl, ar[0], .3, .3); stroke(tl, ar.slice(1, 3), .55, .15); stroke(tl, ar[3], .3, .3); stroke(tl, ar.slice(4, 6), .55, .15);
    tl.to([a, b], { opacity: 1, scale: 1, y: 0, duration: .7, ease: OUT }, .6).to([a, b], { scale: 1.05, duration: .4, ease: SOFT, stagger: .35 }, 1.7).to([a, b], { scale: 1, duration: .3 }, 2.7);
    const t = 3.1; tl.to(ar.slice(0, 6), { opacity: 0, duration: .2 }, t).to(tag.children[0], { opacity: 0, duration: .3 }, t + .3).to(tag.children[1], { opacity: 1, duration: .3 }, t + .5)
      .to(A, { y: 50, duration: .9 }, t).to(B, { y: 88 - 306, duration: .9 }, t).to(a, { y: 50, duration: .9 }, t).to(b, { y: -14, duration: .9 }, t).set([N, n], { opacity: 1 }, t + .9).to([A, B, a, b], { opacity: 0, duration: .15 }, t + .92).fromTo([N, n], { scale: 1.08 }, { scale: 1, duration: .5, ease: OUT }, t + .9);
    stroke(tl, ar[6], t + 1.3, .3); stroke(tl, ar.slice(7, 9), t + 1.55, .15); stroke(tl, ar[9], t + 1.9, .4); tl.to(wa, { opacity: 1, y: 0, duration: .35, ease: OUT }, t + 2.15); stroke(tl, ar[10], t + 2.4, .4); tl.to(wb, { opacity: 1, y: 0, duration: .35, ease: OUT }, t + 2.65).to(no, { opacity: 1, y: 0, duration: .4, ease: OUT }, t + 3.1).addLabel('still', t + 3.6);
    return over(tl, t + 5);
  };

  /* 3 Beyond the interface: each piece of the screen gets its data source, id and attribute named */
  S.k3 = st => {
    const P = phone(st, 52, 0), tl = T(); layer(P, 'n-word'); const ox = 52 + 74, at = (x, y) => [ox + x * V, 37 + y * V];
    /* label, its own spot, the thing it names (screen px of the 390 design) */
    const D = [['pos', 1, 64, 38, 153], ['v1', 1, 42, 95, 153], ['vt', 1, 20, 171, 153], ['', 1, 108, 14, 209], ['kanji', 1, 140, 179, 222], ['sense 1', 1, 320, 22, 607], ['kakeru-a#0', 0, 345, 33, 692], ['kakeru-a#0.en', 0, 371, 33, 713]];
    const paths = [], T0 = D.map(([t, j, y, x, yy]) => { const g = html('jm', st, j ? `<i>JMdict</i> 1207610${t ? ' · ' + t : ''}` : t, px({ left: 8, top: y })); const [tx, ty] = at(x, yy), w = 14 + (j ? 14 + (t ? 3 + t.length : 0) : t.length) * 4.95; paths.push(Math.abs(ty - y - 8) < 3 ? `M${8 + w} ${ty}H${tx}` : ['pos', 'v1', 'vt', 'kanji'].includes(t) ? `M${8 + w} ${y + 8}H${tx}V${ty}` : `M${8 + w} ${y + 8}H${Math.max(8 + w + 4, tx - 6)}V${ty}H${tx}`); return g; });
    const L = lines(st, 336, 400, paths, 'ln lit'), dots = D.map(([, , , x, y]) => { const [a, b] = at(x, y); return html('jd', st, '', px({ left: a, top: b })); }); gsap.set(T0, { opacity: 0, x: -30 }); gsap.set(dots, { scale: 0 });
    D.forEach((_, i) => { const t = .5 + i * .62; tl.to(dots[i], { scale: 1, duration: .3, ease: 'back.out(2)' }, t).to(T0[i], { opacity: 1, x: 0, duration: .4, ease: OUT }, t + .05); stroke(tl, L[i], t + .25, .35); }); tl.addLabel('still', 6); return over(tl, 7.6);
  };

  /* 4 AI-generated against natural sources, with the user's four numbers */
  S.k4 = st => {
    const tl = T(), R = [['80%', 'Natural', 100, v => Math.round(v) + '%', 'Natural', 80], ['6.5<small>sec</small>', 'To write &amp; check each sentence', .2, v => v.toFixed(1) + '<small>sec</small>', 'To match each sentence to a word', 6.5], ['$0.04', 'Per sentence', .001, v => v <= .0011 ? '&lt;$0.001' : '$' + v.toFixed(3), 'Per sentence', .04], ['52,263', 'Sentences', 247587, v => Math.round(v).toLocaleString('en-US'), 'Sentences', 52263]];
    html('mono hd', st, 'AI-GENERATED', px({ left: 18, top: 34 })); html('mono hd', st, 'NATURAL SOURCES', px({ right: 18, top: 34 }));
    R.forEach(([a, la, to, f, lb, from], i) => {
      const r = html('num4', st, `<div><b>${a}</b><span>${la}</span></div><div class="r"><b>${f(to)}</b><span>${lb}</span></div><hr>`, px({ top: 52 + i * 80 })), [l, n] = r.children, h = r.children[2], b = n.firstChild, o = { get v() { return this._; }, set v(x) { this._ = x; b.innerHTML = f(x); }, _: to };
      const A = lines(r, 300, 60, ['M139 21H161', 'M161 21l-6 -5.5', 'M161 21l-6 5.5']), t = .3 + i * .22, u = 1.5 + i * 1.05; gsap.set(l, { opacity: 0, x: -24 }); gsap.set(n, { opacity: 0 }); gsap.set(h, { clipPath: 'inset(0 100% 0 0)' });
      tl.to(l, { opacity: 1, x: 0, duration: .5, ease: OUT }, t); stroke(tl, A[0], u, .3); stroke(tl, [A[1], A[2]], u + .27, .15); tl.to(h, { clipPath: 'inset(0 0% 0 0)', duration: .7 }, u).to(n, { opacity: 1, duration: .25 }, u + .2).fromTo(o, { v: from }, { v: to, duration: .85, ease: 'power2.out' }, u + .2);
    });
    tl.addLabel('still', 5.8); return over(tl, 7.4);
  };

  /* 5 Adaptive difficulty: every sentence gets a chance of being understood, the one nearest 75% is reviewed, and each answer moves the hidden level (a miss a bit more) with the audio speed on the same rail */
  const picker5 = st => {
    const tl = T(), X = 18, W = 300, Y = i => 112 + i * 62;
    const rail = (t, a, b, y) => { const r = html('rail', st, `<h6 class="mono">${t}</h6><i></i><b></b><span class="mono">${a}</span><span class="mono r">${b}</span>`, px({ top: y })); return r; };
    const R = [rail('Hidden level', 'lower', 'higher', 16), rail('Audio speed', 'slower', 'faster', 53)], knobs = R.map(r => r.querySelector('b'));
    const D = [['壁に絵を<b>かけた</b>。', 'no new words · short'], ['今は<u>電話</u>を<b>かけません</b>。', '1 new word · short'], ['この<u>仕事</u>には<u>かなり</u>時間を<b>かけた</b>。', '2 new words · long']], C = D.map(([a, b], i) => html('cand', st, `<p class="jp">${a}</p><small class="mono">${b}</small><strong></strong>`, px({ left: X, top: Y(i) }))), N = C.map(c => c.querySelector('strong'));
    html('mono hd', st, 'Chance of understanding', px({ right: 18, top: 97 })); const LV = [.42, .62, .36], CH = [[94, 75, 52], [98, 88, 74], [92, 73, 47]], PICK = [1, 2, 1], v = CH[0].map((_, i) => ({ _: 0, get v() { return this._; }, set v(x) { this._ = x; N[i].textContent = Math.round(x) + '%'; } })); v.forEach(o => { o.v = 0; });
    const rate = html('rate', st, ['Again', 'Hard', 'Knew it', 'Easy'].map(t => `<span>${t}</span>`).join(''), px({ left: X, top: 306 })), B = [...rate.children];
    gsap.set(knobs, { x: LV[0] * 190 }); gsap.set(C, { opacity: 0, y: 16 }); gsap.set(rate, { opacity: 0, y: 14 });
    const score = (n, t) => v.forEach((o, i) => tl.to(o, { v: CH[n][i], duration: .7, ease: 'power2.out' }, t + i * .06));
    const pick = (n, t) => { C.forEach((c, i) => tl.to(c, i === PICK[n] ? { borderColor: '#723b7d', scale: 1.05, opacity: 1, duration: .45, ease: SOFT } : { opacity: .42, duration: .35 }, t)); tl.to(N[PICK[n]], { color: '#723b7d', scale: 1.18, duration: .4, ease: SOFT }, t); };
    const free = t => { tl.to(C, { borderColor: '#cfcbc4', scale: 1, opacity: 1, duration: .35 }, t).to(N, { color: '#333', scale: 1, duration: .3 }, t); };
    const answer = (b, n, t) => { tl.set(B, { zIndex: 0 }, t).set(B[b], { zIndex: 2 }, t).to(B[b], { scale: 1.14, duration: .22, ease: 'power2.out' }, t).to(B.filter((_, i) => i !== b), { opacity: .4, duration: .2 }, t).to(B[b], { scale: 1, duration: .3 }, t + .5).to(B, { opacity: 1, duration: .3 }, t + .8); tl.to(knobs, { x: LV[n] * 190, duration: .8, ease: 'power3.inOut', stagger: .12 }, t + .35); };
    tl.to(C, { opacity: 1, y: 0, duration: .5, ease: OUT, stagger: .1 }, .1); score(0, .5); pick(0, 1.5); tl.to(rate, { opacity: 1, y: 0, duration: .4, ease: OUT }, 1.9).addLabel('still', 2.4);
    let t = 2.8; answer(2, 1, t); free(t + 1); score(1, t + 1.1); pick(1, t + 2);
    t += 3.2; answer(0, 2, t); free(t + 1); score(2, t + 1.1); pick(2, t + 2);
    html('tiny', st, 'Simplified for illustration purposes'); return over(tl, t + 3.8);
  };

  /* Building with AI: explore, implement, evaluate, and round again */
  S.process = st => {
    const tl = T(), I = ['<path d="M9 6h22a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4zM5 14h30M14 14v20M19 22h11M19 28h7"/>', '<path d="M13 12 5 20l8 8M27 12l8 8-8 8M23 8l-6 24"/>', '<path d="M35 20a15 15 0 1 1-30 0 15 15 0 0 1 30 0zM13 20.500l5 5 9-10"/>'], D = [['Figma exploration', 'Map the flows and mock every screen with real components', '#b9cde8'], ['AI implementation', 'Hand the mocks to AI to build the working code', '#f3dc8d'], ['Working product', 'Use it for real, test it and spot what is missing', '#aed97c']];
    const Y = i => 36 + i * 108, E = D.map(([a, b, c], i) => html('step3', st, `<i style="background:${c}"><svg viewBox="0 0 40 40">${I[i]}</svg></i><div><small>STEP 0${i + 1}</small><b>${a}</b><span>${b}</span></div>`, px({ top: Y(i) })));
    const P = lines(st, 336, 400, ['M98 105V136', 'M98 136l-5 -6', 'M98 136l5 -6', 'M98 213V244', 'M98 244l-5 -6', 'M98 244l5 -6', 'M66 286C14 270 14 84 64 70', 'M64 70l-8 -2.500', 'M64 70l-5 7']), pill = html('again', st, '<svg viewBox="0 0 16 16"><path d="M13.500 8a5.500 5.500 0 1 1-1.600-3.900M12.500 1.500v3h-3"/></svg>Refine the requirements, then iterate');
    gsap.set(E.slice(1), { opacity: .28 }); gsap.set(pill, { opacity: 0, y: 8 }); const on = (i, t) => tl.to(E[i], { opacity: 1, duration: .3 }, t).fromTo(E[i].firstChild, { scale: 1 }, { scale: 1.13, duration: .28, yoyo: true, repeat: 1 }, t);
    on(0, .3); stroke(tl, P[0], 1.2, .4); stroke(tl, P.slice(1, 3), 1.55, .15); on(1, 1.6); stroke(tl, P[3], 2.5, .4); stroke(tl, P.slice(4, 6), 2.85, .15); on(2, 2.9);
    tl.to(pill, { opacity: 1, y: 0, duration: .4, ease: OUT }, 3.8); stroke(tl, P[6], 3.9, .9); stroke(tl, P.slice(7), 4.75, .15); on(0, 4.8); tl.addLabel('still', 5.2); return over(tl, 6.4);
  };

  /* Nuano HQ: the backlog, then closer in on one idea that waits for an answer */
  S.hq = st => {
    const tl = T(), w = el('hqw', st), c = el('hqin', w); img('n-hq', c, ''); const Q = 417 / 1200;
    const pill = (x, y, t, cls) => html('hqp ' + cls, c, t, px({ left: x * Q, top: y * Q })), cover = html('hqc', c, '', px({ left: 962 * Q, top: 390 * Q, width: 206 * Q, height: 36 * Q }));
    const n1 = pill(968, 396, 'Needs you', 'y'), n2 = pill(968, 396, 'With Claude', ''), p1 = pill(1084, 396, 'Proposed', ''), p2 = pill(1084, 396, 'Approved', 'g'); gsap.set([n2, p2], { opacity: 0 });
    const row = html('hqr', c, '', px({ left: 226 * Q, top: 384 * Q, width: 952 * Q, height: 44 * Q })), menu = html('hqm', c, '<span>Approve</span><span>Reject</span><span>Later</span>', px({ left: 1072 * Q, top: 430 * Q })), cur = html('hqcur', c, '<svg viewBox="0 0 14 18"><path d="M1 1v13.200l3.500-3.100 2.300 5.300 2.300-1-2.300-5.200h4.700z"/></svg>'); gsap.set(row, { opacity: 0 }); gsap.set(menu, { opacity: 0, scale: .9 }); gsap.set(cur, { x: 300, y: 250 }); gsap.set(c, { transformOrigin: `${417}px ${405 * Q}px` });
    tl.to(c, { scale: 2.35, x: 0, duration: 1.4, ease: 'power2.inOut' }, .8).to(row, { opacity: 1, duration: .3 }, 1.9).fromTo(n1, { scale: 1 }, { scale: 1.12, duration: .3, yoyo: true, repeat: 1 }, 2.2);
    tl.to(cur, { x: 1112 * Q, y: 410 * Q, duration: .7, ease: OUT }, 2.7).to(cur, { scale: .82, duration: .1, yoyo: true, repeat: 1 }, 3.4).to(menu, { opacity: 1, scale: 1, duration: .3, ease: OUT }, 3.5).to(cur, { x: 1104 * Q, y: 449 * Q, duration: .45, ease: OUT }, 4.1).to(menu.children[0], { backgroundColor: '#aed97c', duration: .15 }, 4.4).to(cur, { scale: .82, duration: .1, yoyo: true, repeat: 1 }, 4.65)
      .to(menu, { opacity: 0, duration: .2 }, 4.85).to(p1, { opacity: 0, duration: .15 }, 4.9).to(p2, { opacity: 1, duration: .15 }, 4.9).fromTo(p2, { scale: .8 }, { scale: 1, duration: .4, ease: 'back.out(2)' }, 4.9).to(n1, { opacity: 0, duration: .15 }, 5.3).to(n2, { opacity: 1, duration: .15 }, 5.3).fromTo(n2, { scale: .8 }, { scale: 1, duration: .4, ease: 'back.out(2)' }, 5.3).addLabel('still', 5.9);
    return over(tl, 7.4);
  };

  /* the value and effort matrix: the lines draw, each idea lands where it belongs, the quick wins stand out */
  S.matrix = st => {
    const tl = T(), P = lines(st, 457, 400, ['M228 372V34', 'M228 34l-8 10', 'M228 34l8 10', 'M34 204H424', 'M424 204l-10 -8', 'M424 204l-10 8'], 'ln thick'); [['high value', 240, 28], ['low value', 240, 358], ['low effort', 34, 212], ['high effort', 364, 212]].forEach(([t, x, y]) => html('axis', st, t, px({ left: x, top: y })));
    const N = [['Undo on snackbars', '#ffe58a', 62, 62, 4], ['Audio prefetch', '#ffc9d9', 142, 92, -3], ['Video lessons', '#bfe0ff', 262, 58, -3], ['Sentence factory', '#ffe58a', 342, 100, 4], ['Icon polish', '#cdefb4', 96, 252, -3], ['Extra themes', '#ffc9d9', 306, 258, 3]].map(([t, c, x, y, r]) => { const e = html('note', st, t, { ...px({ left: x, top: y }), background: c }); gsap.set(e, { rotation: r, x: 500 - x, y: 330 - y }); return e; });
    stroke(tl, P[0], .2, .6); stroke(tl, P.slice(1, 3), .75, .15); stroke(tl, P[3], .4, .6); stroke(tl, P.slice(4), .95, .15);
    N.forEach((e, i) => tl.to(e, { x: 0, y: 0, duration: .8, ease: OUT }, 1.2 + i * .42)); tl.to(N.slice(2), { opacity: .35, duration: .4 }, 4.6).to(N.slice(0, 2), { scale: 1.14, duration: .5, ease: SOFT, stagger: .12 }, 4.6).addLabel('still', 5.4); return over(tl, 6.8);
  };


  /* 5, first part: what my own reviews showed. The share rated easy falls with how well the word is still remembered; then the picker above */
  S.k5 = st => {
    const D = [['95% or more', 51], ['under 80%', 0]], box = el('part', st), tl = picker5(box), LEN = 5.4; tl.shiftChildren(LEN, true); tl.over += LEN;
    const g = html('part ease', st, '<h6>Reviews that felt easy</h6><p class="mono">by the chance I still remembered the word</p>'), H = 170;
    gsap.set(box, { opacity: 0 });
    D.forEach(([l, n], i) => {
      const c = html('col', g, `<strong>0%</strong><i></i><span class="mono">${l}</span>`, px({ left: 48 + i * 134 })), b = c.children[0], o = { get v() { return this._; }, set v(x) { this._ = x; b.textContent = Math.round(x) + '%'; }, _: 0 }, t = .5 + i * 1.1, h = Math.max(3, n / 51 * H);
      gsap.set(c.children[1], { height: h, scaleY: 0, transformOrigin: '50% 100%' }); gsap.set(b, { y: h });
      tl.to(c.children[1], { scaleY: 1, duration: .8, ease: 'power2.out' }, t).to(b, { y: 0, duration: .8, ease: 'power2.out' }, t).fromTo(o, { v: 0 }, { v: n, duration: .8, ease: 'power2.out' }, t);
      if (!n) tl.to(b, { color: '#c9532c', scale: 1.35, duration: .45, ease: SOFT }, t + .7);
    });
    const n = html('note0', g, '<b>0 of 61</b> late reviews felt easy'); gsap.set(n, { opacity: 0, y: 8 }); tl.to(n, { opacity: 1, y: 0, duration: .4, ease: OUT }, 2.9).to(g, { opacity: 0, duration: .35 }, LEN - .4).to(box, { opacity: 1, duration: .4 }, LEN - .1);
    return tl;
  };

  /* Research 3: I looked for what argues against the idea as well, and what the product does about it */
  S.against = st => {
    const tl = T(), mk = (c, t, b, x, y, h) => html('ev ' + c, st, `<b>${t}</b>${b ? `<span>${b}</span>` : ''}`, px({ left: x, top: y, height: h }));
    html('mono hd', st, 'FOR THE IDEA', px({ left: 14, top: 32 })); html('mono hd', st, 'AGAINST IT', px({ left: 174, top: 32 }));
    const A = [['Varied sentences', 'build a broader sense of a word'], ['Recalling a word', 'beats studying it again'], ['Spacing reviews', 'makes words last']].map(([a, b], i) => mk('', a, b, 14, 52 + i * 108, 98));
    const B = [['Flashcards work', 'for linking a word to its meaning', 52], ['Listening is harder', 'than reading for picking up words', 214]].map(([a, b, y]) => mk('no', a, b, 174, y, 78)), R = [['Lessons teach the meaning first', 142], ['The text is always one tap away', 304]].map(([a, y]) => mk('re', a, '', 174, y, 60));
    const L = lines(st, 336, 400, ['M248 130V142', 'M248 292V304']);
    gsap.set(A, { x: -190 }); gsap.set(B, { x: 190 }); gsap.set(R, { opacity: 0, y: -10 });
    A.forEach((e, i) => tl.to(e, { x: 0, duration: .7, ease: OUT }, .3 + i * .28)); B.forEach((e, i) => { const t = 1.7 + i * 1.6; tl.to(e, { x: 0, duration: .7, ease: OUT }, t); stroke(tl, L[i], t + .75, .2); tl.to(R[i], { opacity: 1, y: 0, duration: .45, ease: OUT }, t + .85); });
    tl.addLabel('still', 5); return over(tl, 7);
  };

  /* Design system: one variable changes, and the website, the app and the email follow; below, the check that stops a value that isn't in the system */
  S.system = st => {
    const tl = T(), C = ['#ec8460', '#aed97c', '#f9d85c', '#ec8460'], tok = html('tok', st, '<i></i><span class="mono">bg/primary</span>', {}), cur = html('hqcur big', st, '<svg viewBox="0 0 14 18"><path d="M1 1v13.200l3.500-3.100 2.300 5.300 2.300-1-2.300-5.200h4.700z"/></svg>');
    const L = lines(st, 336, 400, ['M130 52V64H76V80', 'M206 52V64H270V104', 'M150 52V72H164V204'], 'ln grey');
    const web = html('srf web', st, '<u></u><div><i></i><img src="img/sys-web.webp" alt=""></div>'), mail = html('srf mail', st, '<div><i></i><img src="img/sys-mail.webp" alt=""></div>'), app = html('srf appx', st, '<i></i><img src="img/sys-app.webp" alt="">');
    const F = [web, app, mail].map(e => e.querySelector('div>i') || e.querySelector('i')), sw = tok.firstChild; gsap.set([sw, ...F], { backgroundColor: C[0] }); gsap.set(cur, { x: 250, y: 90 });
    const G = html('guard mono', st, '<span>padding:</span><b><em>13px</em><em>space/12</em></b><strong><em>Check failed</em><em>Check passed</em></strong>'), [v1, v2] = G.querySelectorAll('b em'), [c1, c2] = G.querySelectorAll('strong em'); gsap.set(G, { y: 70 }); gsap.set([v2, c1, c2], { opacity: 0 });
    L.forEach(p => stroke(tl, p, .2, .5)); tl.to(cur, { x: 118, y: 36, duration: .7, ease: OUT }, .5);
    const flip = (n, t) => { tl.to(cur, { scale: .82, duration: .1, yoyo: true, repeat: 1 }, t).to(sw, { backgroundColor: C[n], duration: .25 }, t + .12).fromTo(sw, { scale: 1 }, { scale: 1.25, duration: .2, yoyo: true, repeat: 1, immediateRender: false }, t + .12); F.forEach((f, i) => { const k = t + .35 + i * .18, e = [web, app, mail][i]; tl.to(f, { backgroundColor: C[n], duration: .45, ease: 'power1.inOut' }, k).to(e, { scale: 1.03, duration: .3, ease: 'power2.out' }, k).to(e, { scale: 1, duration: .4 }, k + .3); }); };
    flip(1, 1.3); flip(2, 3); flip(3, 4.7); tl.addLabel('still', 2.5).to(cur, { opacity: 0, duration: .3 }, 5.6);
    tl.to(G, { y: 0, duration: .6, ease: OUT }, 5.9).to(c1, { opacity: 1, duration: .2 }, 6.8).to(G, { borderColor: '#c9532c', duration: .2 }, 6.8).to(G, { keyframes: [{ x: -4, duration: .07 }, { x: 4, duration: .09 }, { x: 0, duration: .08 }] }, 6.8)
      .to([v1, c1], { opacity: 0, duration: .25 }, 8).to([v2, c2], { opacity: 1, duration: .25 }, 8.2).to(G, { borderColor: '#5f8f2e', duration: .3 }, 8.2);
    return over(tl, 9.8);
  };

  /* Token grid 1: the names stay, the values behind them change with the mode (values from Nuano's figma-tokens.css) */
  S.tokens = st => {
    const tl = T(), M = html('modes', st, '<i></i><span>Zinc</span><span>Black</span><span>Peach</span><span>Blue</span>'), pill = M.firstChild, tabs = [...M.querySelectorAll('span')], card = html('mini', st, '<b lang="ja">かける</b><span>to hang up</span><em>Reveal</em>'), [w, m, bt] = card.children;
    const V4 = [['bg/primary', ['zinc/100', '#F1E7C5'], ['zinc/900', '#1B1916'], ['peach/400', '#EC8460'], ['blue/300', '#B9CDE8']], ['text/primary', ['zinc/950', '#10100D'], ['zinc/100', '#F1E7C5'], ['peach/950', '#180D09'], ['blue/950', '#0B0F14']], ['text/secondary', ['zinc/600', '#656153'], ['zinc/400', '#A7A088'], ['peach/800', '#3C1F15'], ['blue/700', '#2E4361']], ['bg/inverted', ['zinc/950', '#10100D'], ['zinc/100', '#F1E7C5'], ['peach/950', '#180D09'], ['blue/950', '#0B0F14']]], INV = ['#F1E7C5', '#10100D', '#FDF1ED', '#DFE8F4'];
    const R = V4.map((v, i) => html('trow mono', st, `<span>${v[0]}</span><i></i>` + v.slice(1).map(x => `<em>${x[0]}</em>`).join(''), px({ top: 160 + i * 37 }))), sw = R.map(r => r.querySelector('i')), em = R.map(r => [...r.querySelectorAll('em')]);
    const put = [[card, 'backgroundColor'], [w, 'color'], [m, 'color'], [bt, 'backgroundColor']]; put.forEach(([e, k], i) => gsap.set(e, { [k]: V4[i][1][1] })); sw.forEach((e, i) => gsap.set(e, { backgroundColor: V4[i][1][1] })); gsap.set(bt, { color: INV[0] }); em.forEach(e => gsap.set(e.slice(1), { opacity: 0 })); gsap.set(tabs[0], { color: '#fff' });
    const go = (n, at) => { const p = (n + 3) % 4; tl.to(pill, { x: n * 75, duration: .4, ease: OUT }, at).to(tabs[p], { color: '#444', duration: .2 }, at).to(tabs[n], { color: '#fff', duration: .2 }, at + .1);
      R.forEach((r, i) => { const t = at + .25 + i * .12; tl.to(sw[i], { backgroundColor: V4[i][n + 1][1], duration: .25 }, t).fromTo(sw[i], { scale: 1 }, { scale: 1.3, duration: .18, yoyo: true, repeat: 1, immediateRender: false }, t).to(em[i][p], { opacity: 0, duration: .15 }, t).to(em[i][n], { opacity: 1, duration: .2 }, t + .12).to(put[i][0], { [put[i][1]]: V4[i][n + 1][1], duration: .3 }, t + .05); }); tl.to(bt, { color: INV[n], duration: .3 }, at + .66); };
    go(1, 1.3); go(2, 3.6); go(3, 5.9); tl.addLabel('still', 5.2); return over(tl, 8.2);
  };
  /* Token grid 2: every dot runs at its token's real speed, with the app's own curves */
  const bez = (x1, y1, x2, y2) => { const f = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3; return x => { if (x <= 0) return 0; if (x >= 1) return 1; let a = 0, b = 1; for (let i = 0; i < 22; i++) { const c = (a + b) / 2; f(x1, x2, c) < x ? a = c : b = c; } return f(y1, y2, (a + b) / 2); }; };
  S.motion = st => {
    const tl = T(), D = [['quick/150', .15], ['default/300', .3], ['moderate/500', .5], ['dramatic/800', .8], ['ambient/1500', 1.5]], std = bez(.2, .8, .2, 1);
    const K = D.map((d, i) => html('trk mono', st, `<span>${d[0]}</span><u></u><i></i>`, px({ top: 20 + i * 33 })).querySelector('i'));
    [.7, 2.7, 4.7, 6.7].forEach((t, n) => K.forEach((k, i) => tl.to(k, { x: n % 2 ? 0 : 156, duration: D[i][1], ease: std }, t)));
    [['standard', .2, .8, .2, 1], ['morph', .65, 0, .25, 1], ['spring-soft', .3, 1.25, .45, 1]].forEach((c, i) => { const X = p => 15 + p * 60, Y = p => 68 - p * 48, e = bez(...c.slice(1)), b = html('crv', st, `<svg viewBox="0 0 90 82"><path pathLength="100" d="M${X(0)} ${Y(0)}C${X(c[1])} ${Y(c[2])} ${X(c[3])} ${Y(c[4])} ${X(1)} ${Y(1)}"/><circle r="4.500"/></svg><span class="mono">${c[0]}</span>`, px({ left: 18 + i * 104 })), p = b.querySelector('path'), dot = b.querySelector('circle'), o = { p: 0 }, put = () => { dot.setAttribute('cx', X(o.p)); dot.setAttribute('cy', Y(e(o.p))); };
      put(); gsap.set(p, { strokeDasharray: '100 110', strokeDashoffset: 102 }); tl.to(p, { strokeDashoffset: 0, duration: .7, ease: 'power2.inOut' }, .5 + i * .2); [2.7, 4.7, 6.7].forEach(t => tl.fromTo(o, { p: 0 }, { p: 1, duration: 1.2, ease: 'none', immediateRender: false, onUpdate: put }, t)); });
    tl.addLabel('still', 5); return over(tl, 8.6);
  };
  /* Token grid 3: the app's real snackbar, measured (docs: radius 8, padding 12 / 16, Undo fully round) */
  S.space = st => {
    const tl = T(), B = html('snk', st, '<p>Added to your list</p><b>Undo</b>'), pad = o => { const e = html('pad', B, '', px(o)); gsap.set(e, { opacity: 0 }); return e; };
    const P12 = [pad({ left: 0, top: 0, width: 300, height: 12 }), pad({ left: 0, top: 50, width: 300, height: 12 })], P16 = [pad({ left: 0, top: 0, width: 16, height: 62 }), pad({ left: 284, top: 0, width: 16, height: 62 })]; P12[0].style.borderRadius = '8px 8px 0 0'; P12[1].style.borderRadius = '0 0 8px 8px'; P16[0].style.borderRadius = '8px 0 0 8px'; P16[1].style.borderRadius = '0 8px 8px 0';
    const c8 = html('cor', B, '', px({ left: -1.5, top: -1.5, width: 303, height: 65, borderRadius: 9.5 })), cf = html('cor', B, '', px({ left: 200.5, top: 8.5, width: 87, height: 45, borderRadius: 23 })), tag = (t, l, y) => { const e = html('tg mono', st, t, px({ left: l, top: y })); gsap.set(e, { opacity: 0, y: 6 }); return e; }; gsap.set([c8, cf], { opacity: 0 });
    const N = [1, 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 32, 40, 48, 64, 96], sc = html('scl mono', st, N.map((n, i) => `<i style="left:${i * 19.2}px;height:${Math.max(1.5, n * .78)}px"></i><span style="left:${i * 19.2 - 4}px">${n}</span>`).join('')), bar = n => sc.querySelectorAll('i')[N.indexOf(n)];
    const show = (els, t, at, hot) => { tl.to(els, { opacity: 1, duration: .25 }, at).to(t, { opacity: 1, y: 0, duration: .35, ease: OUT }, at + .1); if (hot) tl.to(bar(hot), { backgroundColor: '#ec8460', duration: .25 }, at + .1).fromTo(bar(hot), { scaleY: 1 }, { scaleY: 1.7, transformOrigin: '50% 100%', duration: .22, yoyo: true, repeat: 1, immediateRender: false }, at + .1); tl.to([].concat(els, t), { opacity: 0, duration: .25 }, at + 1.55); if (hot) tl.to(bar(hot), { backgroundColor: '#cdbdd1', duration: .25 }, at + 1.55); };
    show(P12, tag('space/12', 130, 134), .8, 12); show(P16, tag('space/16', 18, 134), 2.6, 16); show([c8], tag('radius/8', 18, 24), 4.4, 0); show([cf], tag('radius/full', 210, 134), 6.2, 0);
    tl.addLabel('still', 3.4); return over(tl, 8.3);
  };

  /* Results: one confirmed report turns into a rule, and the next sentences have to pass it */
  S.quality = st => {
    const tl = T(), card = (jp, en, y, c = '') => html('qc ' + c, st, `<p class="jp">${jp}</p><small>${en}</small><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11"/><path d=""/></svg>`, px({ top: y }));
    const A = card('優しく<b>怒る</b>。', 'to scold gently', 26, 'top'), pill = html('qp', A, 'Report an issue'), st1 = html('qp gone', A, 'Retired'), cut = html('cutline', A, ''), R = html('rule', st, '<h6 class="mono">New rule</h6><p>Scolding is never gentle, so <b class="jp">優しく怒る</b> is out.</p>', px({ top: 132 }));
    const N = [card('母に<b>怒られた</b>。', 'I got scolded by my mom.', 240), card('優しく<b>怒った</b>。', 'I scolded them gently.', 288), card('先生に<b>怒られた</b>。', 'I got scolded by the teacher.', 336)], OK = 'M7 12.4l3.600 3.600L17.400 9', NO = 'M8 8l8 8M16 8l-8 8';
    N.forEach((c, i) => { c.querySelector('path').setAttribute('d', i === 1 ? NO : OK); c.classList.toggle('bad', i === 1); }); const dot = el('dot', st), ring = el('ring', st);
    const L = lines(st, 336, 400, ['M168 96V128', 'M168 128l-5 -6', 'M168 128l5 -6', 'M168 202V234', 'M168 234l-5 -6', 'M168 234l5 -6']);
    gsap.set([st1, cut], { opacity: 0 }); gsap.set(cut, { scaleX: 0 }); gsap.set(R, { opacity: 0, y: 12 }); gsap.set(N, { opacity: 0, y: 14 }); gsap.set(N.map(c => c.querySelector('svg')), { scale: 0 }); gsap.set(dot, { x: 290, y: 110, opacity: 0 });
    tl.to(dot, { opacity: 1, duration: .25 }, .5).to(dot, { x: 259, y: 61, duration: .55, ease: OUT }, .5).to(dot, { scale: .72, duration: .13 }, 1.05).set(ring, { x: 259, y: 61, scale: .8, opacity: .9 }, 1.18).to(ring, { scale: 2.5, opacity: 0, duration: .6, ease: 'power2.out' }, 1.18).to(dot, { opacity: 0, duration: .3 }, 1.25);
    tl.to(pill, { opacity: 0, duration: .2 }, 1.3).to(st1, { opacity: 1, duration: .2 }, 1.45).set(cut, { opacity: 1 }, 1.3).to(cut, { scaleX: 1, duration: .45, ease: 'power2.inOut' }, 1.3).to(A, { opacity: .6, duration: .4 }, 1.9);
    stroke(tl, L[0], 2, .35); stroke(tl, L.slice(1, 3), 2.3, .15); tl.to(R, { opacity: 1, y: 0, duration: .5, ease: OUT }, 2.4); stroke(tl, L[3], 3.7, .35); stroke(tl, L.slice(4), 4, .15);
    N.forEach((c, i) => { const t = 4.1 + i * .7; tl.to(c, { opacity: 1, y: 0, duration: .45, ease: OUT }, t).to(c.querySelector('svg'), { scale: 1, duration: .4, ease: 'back.out(1.8)' }, t + .4); if (i === 1) tl.to(c, { opacity: .5, duration: .3 }, t + .9); });
    tl.addLabel('still', 6.6); return over(tl, 8.2);
  };

  /* the review card a visitor can use: listen, guess, reveal, rate; the same word comes back in a new sentence */
  const PLAY = [['hang', 'to hang up; to let hang', '壁に絵を<b>かけた</b>。', 'I <b>hung</b> a picture on the wall.', 118.9, 'A'], ['spend', 'to spend (time, money); to expend; to use', 'この仕事にはかなり<br>時間を<b>かけた</b>。', 'I <b>spent</b> quite a lot of time on this<br>work.', 138.1, 'E'], ['call', 'to make (a call)', '昨日の夜、友達に<br>電話を<b>かけた</b>。', 'I <b>called</b> my friend last night.', 138.1, 'D']];
  function play(host, done) {
    const st = el('stage', host); img('halo', st, 'halo'); const cast = el('cast', st), P = phone(cast, 61, -52); P.ring.remove(); P.dot.remove();
    const btn = (par, label, x, y, w, h, fn, cls = '') => { const b = el('hit ' + cls, par, 'button'); b.type = 'button'; b.setAttribute('aria-label', label); Object.assign(b.style, px({ left: x, top: y, width: w, height: h })); b.addEventListener('click', fn); return b; };
    let n = 0, snd = null, W; const stop = () => { if (snd) { snd.pause(); snd = null; } };
    const clip = () => { stop(); snd = new Audio(`media/${PLAY[n][0]}.mp3`); if (W) { gsap.killTweensOf(W.children); gsap.to(W.children, { scaleY: 1, opacity: 1, duration: .16, yoyo: true, repeat: 1, stagger: 2.3 / W.children.length }); } snd.play().catch(() => {}); };
    const exit = () => { stop(); done(); }, front = () => {
      const g = el('l rev', P.scr); g.style.height = '405px'; img('n-front', g); W = null;
      html('rp ask', g, n ? 'The same word is back.<br>What does <b>かける</b> mean now?' : 'Listen for <b>かける</b> (kakeru).<br>What do you think it means?'); const w = html('rp showtext', g, ''); W = bars(w, 30, 1.1); gsap.set(W.children, { scaleY: .3, opacity: .35 });
      let heard = false; const p = btn(g, 'Play the sentence', 74, 159, 39, 39, () => { clip(); if (!heard) { heard = true; p.classList.remove('beat'); setTimeout(() => r.classList.add('beat'), 2200); } }, 'round beat'), r = btn(g, 'Reveal the answer', 8, 356, 171, 27, () => back(g)); btn(g, 'Close the demo', 158, 21, 27, 27, exit, 'round'); return g;
    };
    const back = f => {
      const [, m, jp, en, y, k] = PLAY[n], g = el('l rev', P.scr); g.style.height = '405px'; img('n-back', g); html('rp jpx', g, jp).lang = 'ja'; html('rp enx', g, en, px({ top: y })); html('rp abc', g, k); html('rp mean', g, m); html('rp dots', g, [0, 1, 2, 3].map(i => `<i class="${i < n ? 'on' : i === n ? 'now' : ''}"></i>`).join(''));
      btn(g, 'Play the sentence again', 157, 219, 24, 24, clip, 'round'); btn(g, 'Close the demo', 158, 21, 27, 27, exit, 'round');
      ['Again', 'Hard', 'Knew it', 'Easy'].forEach((t, i) => btn(g, t, 8 + i * 42.75, 351, 42.75, 32, () => leave(g), i === 0 ? 'lft' : i === 3 ? 'rgt' : ''));
      gsap.set(g, { opacity: 0 }); gsap.timeline().set([f, g], { transformPerspective: 620 }).to(f, { rotationY: 90, duration: .28, ease: 'power2.in' }).set(f, { opacity: 0 }).set(g, { opacity: 1, rotationY: -90 }).to(g, { rotationY: 0, duration: .45, ease: 'power3.out' }).add(() => { f.remove(); g.querySelector('.lft').focus({ preventScroll: true }); }); clip();
    };
    const leave = g => { stop(); g.style.pointerEvents = 'none'; n++; const next = n < PLAY.length ? front() : end(); P.scr.insertBefore(next, g); gsap.to(g, { x: -235, rotation: -9, duration: .6, ease: 'power2.in', onComplete: () => { g.remove(); (next.querySelector('.beat') || next.querySelector('button')).focus({ preventScroll: true }); } }); };
    const end = () => { const g = el('l rev fin', P.scr); g.style.height = '405px'; img('n-front', g); html('rp fintx', g, '<h6>One word,<br>three meanings</h6><p><b lang="ja">かけた</b> hung</p><p><b lang="ja">かけた</b> spent</p><p><b lang="ja">かけた</b> called</p>'); const b = btn(g, 'Play again', 8, 356, 171, 27, () => { n = 0; const x = front(); P.scr.insertBefore(x, g); gsap.to(g, { opacity: 0, duration: .3, onComplete: () => g.remove() }); x.querySelector('.beat').focus({ preventScroll: true }); }, 'lab'); b.textContent = 'Play again'; btn(g, 'Close the demo', 158, 21, 27, 27, exit, 'round'); return g; };
    const g = front(); gsap.from(cast, { opacity: 0, duration: .35 }); g.querySelector('.beat').focus({ preventScroll: true }); return () => { stop(); st.remove(); };
  }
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
  return { build, play };
})();
