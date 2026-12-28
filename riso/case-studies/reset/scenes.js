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
  /* ---------- Reset. The app screens are the user's own coded prototypes from reset.html, cloned from <template>s; a step is one data-step value and the CSS does the rest ---------- */
  const html = (cls, parent, h, st) => { const e = el(cls, parent); e.innerHTML = h; if (st) Object.assign(e.style, st); return e; };
  const px = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? v + 'px' : v]));
  const UI = 187 / 402;   // the prototypes are drawn 402 wide
  /* a phone at any size: k is its scale and x, y the top left corner of its SCREEN */
  function handset(st, x, y, k = 1) { const P = phone(st, x - 74 * k, y - 37 * k); gsap.set(P.g, { scale: k, transformOrigin: '0 0' }); return P; }
  const foot = (st, tl, t, at) => { const f = html('foot', st, t); gsap.set(f, { opacity: 0, y: 14 }); tl.to(f, { opacity: 1, y: 0, duration: .4, ease: OUT }, at); return f; };

  /* one prototype inside a phone */
  function proto(P, n) {
    const w = el('pz', P.scr); w.appendChild(document.getElementById('r3-' + n).content.cloneNode(true)); const s = w.firstElementChild, q = c => s.querySelector(c); s.setAttribute('data-snap', '0');
    s.querySelectorAll('[data-type]').forEach(e => words(e, e.getAttribute('data-type'))); s.querySelectorAll('.r3-wave').forEach(e => { for (let i = 0; i < 46; i++) { const b = document.createElement('b'); b.style.height = bar(i, 1) + 'px'; e.appendChild(b); } });
    return { w, s, q, P, first: s.getAttribute('data-step') };
  }
  const bar = (i, t) => Math.max(3, 26 * (.35 + .65 * Math.abs(Math.sin(i * .45 + t * 4))) * Math.abs(Math.sin(i * 12.99 + Math.floor(t * 9) * 78.2)));
  const words = (e, t) => { e.innerHTML = t.split(' ').map(w => `<span class="w3">${w}</span>`).join(' '); };
  const step = (tl, p, name, at) => tl.set(p.s, { attr: { 'data-step': name } }, at);
  const press = (tl, p, x, y, at) => tap(tl, p.P, x * UI, y * UI, at);
  const type = (tl, e, at, d) => { const w = e.querySelectorAll('.w3'); tl.to(w, { opacity: 1, duration: .16, ease: 'none', stagger: d / w.length }, at); };
  const wave = (tl, p, c, at, d) => { const b = [...p.q(c).children], o = { t: 0 }; tl.to(o, { t: d, duration: d, ease: 'none', onUpdate: () => b.forEach((e, i) => e.style.height = bar(i, o.t) + 'px') }, at); };
  /* the end of a story with prototypes in it: once it has faded out they jump back to their first screen, without their own transitions */
  const done = (tl, at, ...ps) => { ps.forEach(p => tl.set(p.s, { attr: { 'data-step': p.first, 'data-snap': '1' } }, at + .36)); return over(tl, at); };

  /* Ester's words, big and small, and the talking head: same timing as on the Reset page */
  const CAP = [['Your week’s looking', 'cs'], ['really solid,', 'cm'], ['you hit your', 'cs'], ['protein goal', 'cm'], ['four days', 'cl'], ['in a row!', 'cm'], ['Did that feel like', 'cs'], ['you were pushing', 'cm'], ['for it?', 'cl']];
  function speak(tl, p, at, d) {
    const box = p.q('.r3-captions'), sp = CAP.map(([t, c]) => { const s = document.createElement('span'); s.className = c; s.textContent = t; s.hidden = true; box.appendChild(s); return s; }); let cur = -2;
    const show = i => { if (i === cur) return; cur = i; sp.forEach((s, j) => { s.hidden = j > i || j < i - 3; s.classList.toggle('old', j < i); }); };
    const head = p.q('.r3-e-head'), nose = p.q('.r3-e-nose'), ck = p.q('.r3-timer'), W = [], slot = d / CAP.length; p.show = show;
    CAP.forEach(([c, z], i) => { const ws = c.split(' '), all = ws.reduce((a, w) => a + w.length + 2, 0); let t = i * slot; ws.forEach((w, k) => { const l = slot * .92 * (w.length + 2) / all; W.push({ t, l, n: Math.max(1, (w.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '').match(/[aeiouy]+/g) || []).length), big: z === 'cl' ? 1.2 : z === 'cm' ? 1 : .8, seed: i * 7 + k }); t += l; }); });
    const o = { t: 0 }; let mouth = 0; tl.call(() => { show(-1); ck.textContent = '0:01'; }, [], at - .55);
    tl.to(o, { t: d + .4, duration: d + .4, ease: 'none', onUpdate() {
      const t = o.t; let m = 0, nod = 0, hop = 0; show(Math.min(CAP.length - 1, Math.floor(t / slot))); ck.textContent = '0:0' + (1 + Math.floor(t));
      for (const w of W) { if (t < w.t) break; const s = t - w.t; if (s < .42) { nod = Math.max(nod, Math.exp(-s / .14) * w.big); hop = Math.max(hop, Math.sin(Math.PI * Math.min(1, s / .3)) * w.big); } const q = s / (w.l * .9); if (q < 1) { const x = q * w.n, f = x % 1; m = Math.pow(Math.sin(Math.PI * f), .55) * (.6 + .4 * Math.abs(Math.sin((Math.floor(x) + 1) * 12.9898 + w.seed * 78.233))) * w.big; } }
      if (t > d + .3) m = nod = hop = 0; mouth += (m - mouth) * .55; head.style.transform = `rotate(${-(mouth * 13 + nod * 2.5)}deg)`; nose.style.transform = `translate(${mouth * 6}px,${-mouth * 3 - hop * 5}px) scale(${1 + mouth * .32})`;
    } }, at);
  }

  /* a piece of the finished app, filmed from the user's own hi-fi prototype. The story's clock leads, the video follows, so a story can pause, rest and start over at any point */
  const REEL = [];
  function reel(P, name) { const v = el('l', P.scr, 'video'); Object.assign(v, { src: `media/${name}.mp4`, poster: `img/${name}.webp`, muted: true, playsInline: true, preload: 'none' }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.style.cssText = `width:187px;height:405.4px;object-fit:fill;background:#361416 url(img/${name}.webp) 0 0/100% 100%`; v.seen = -1e9; v.want = 0; REEL.push(v);
    const near = new IntersectionObserver(([n]) => { if (n.isIntersecting) { near.disconnect(); v.preload = 'auto'; } }, { rootMargin: '200% 0px' }); near.observe(P.scr); return v; }   // fetched two screens ahead, not when the page opens
  const seek = (v, t) => { v.want = t; if (Math.abs(v.currentTime - t) > .02) v.currentTime = t; };
  gsap.ticker.add(() => { const now = performance.now(); REEL.forEach(v => { if (!v.paused && now - v.seen > 180) { v.pause(); seek(v, v.want); } else if (v.paused && v.readyState > 1 && !v.seeking && now - v.seen > 180) seek(v, v.want); }); });
  function roll(tl, v, at, from, to) {
    const o = { t: from }, back = { t: 0 }; tl.to(back, { t: 1, duration: .02, onUpdate: () => { if (tl.time() < at + .5) { o.t = from; v.want = from; } } }, 0);
    tl.to(o, { t: to, duration: to - from, ease: 'none', onUpdate() { v.want = o.t; const live = !tl.paused() && o.t < to - .05; if (!live) return; v.seen = performance.now(); if (v.paused) v.play().catch(() => {}); if (Math.abs(v.currentTime - o.t) > .3) v.currentTime = o.t; } }, at); return at + to - from;
  }
  const pic = (P, name) => { const i = img(name, P.scr); i.style.cssText = 'width:187px;height:405.4px'; return i; };

  /* Context: three months, a new brand, and an app that was already being built */
  S.clash = st => {
    const tl = T(), k = .74, P = handset(st, (336 - 187 * k) / 2, 84, k), o = pic(P, 'old-home'), n = pic(P, 'h-home'); gsap.set(n, { opacity: 0 });
    const B = html('run', st, '<span>3 months</span><b>Launch</b><u><i></i></u>'), f = B.querySelector('i'), go = B.querySelector('b'), END = 5;
    tl.fromTo(f, { scaleX: 0 }, { scaleX: 1, duration: END, ease: 'none' }, .3);
    /* the agency's own cards, one per persona */
    const C = [[14, 118, -9], [254, 104, 8], [6, 226, 5], [262, 214, -6], [132, 296, 3]].map(([x, y, r], i) => { const e = el('ag', st, 'img'); e.src = `img/ag${i + 1}.webp`; e.alt = ''; Object.assign(e.style, px({ left: x, top: y })); e.cx = 168 - x - 34; e.cy = 232 - y - 51; gsap.set(e, { rotation: r }); tl.fromTo(e, i === 4 ? { y: 150, opacity: 0 } : { x: x < 160 ? -120 : 120, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: .6, ease: 'back.out(1.4)' }, .9 + i * .18); return e; });
    C.forEach((e, i) => tl.to(e, { x: e.cx, y: e.cy, rotation: 0, scale: .3, duration: .5, ease: 'power2.in' }, 2.95 + i * .07).to(e, { opacity: 0, duration: .1 }, 3.37 + i * .07));
    tl.to(P.g, { scaleX: 0, x: '+=' + 168 * k, duration: .32, ease: 'power2.in' }, 3.66).set(o, { opacity: 0 }, 3.98).set(n, { opacity: 1 }, 3.98).to(P.g, { scaleX: k, x: P.x, duration: .5, ease: 'back.out(1.3)' }, 3.99);
    tl.to(go, { backgroundColor: '#750776', color: '#fff', keyframes: [{ scale: 1.14, duration: .18 }, { scale: 1, duration: .3 }] }, END + .3).addLabel('still', END + .9); return over(tl, END + 2.4);
  };

  /* The old chat: Ester behind a button, and then a chat like every other chat */
  S.before = st => {
    const tl = T(), k = .74, x = (336 - 187 * k) / 2, L = handset(st, x, 40, k), R = handset(st, x, 40, k), P = handset(st, x, 40, k); [[L, 'old-green'], [R, 'old-green2']].forEach(([Q, n]) => { pic(Q, n); gsap.set(Q.g, { opacity: 0 }); });
    pic(P, 'old-home'); const c = pic(P, 'old-chat'); gsap.set(c, { y: 410 });
    const t = tap(tl, P, 93.5, 375.500, .5); tl.to(c, { y: 0, duration: .6, ease: OUT }, t + .1);
    const at = t + 1.6; [[L, -1], [R, 1]].forEach(([Q, d]) => tl.set(Q.g, { opacity: 1 }, at - .02).to(Q.g, { x: Q.x + d * 84 + 24, y: Q.y + 34, scale: k * .86, duration: .8, ease: OUT }, at)); tl.to(P.g, { y: P.y - 12, duration: .8, ease: OUT }, at);
    foot(st, tl, 'Looks like every other AI chat', at + .5); tl.addLabel('still', at + 1.2); return over(tl, at + 3);
  };

  /* Concept 1, always within reach */
  S.c1 = st => {
    const tl = T(), P = handset(st, 82, 9, .92), p = proto(P, 1), tr = p.q('.r3-p-talk .r3-transcript'); let t = press(tl, p, 201, 842, .5); step(tl, p, 'open', t + .1); t = press(tl, p, 201, 786, 2.3); step(tl, p, 'talk', t + .1); wave(tl, p, '.r3-p-talk .r3-wave', t + .1, 2.6); type(tl, tr, t + .4, 1.7); t = press(tl, p, 201, 786, 4.9); step(tl, p, 'answer', t + .1);
    const at = press(tl, p, 335, 483, 7), card = p.q('.r3-option--pick'), btn = p.q('.r3-swap--pick'), other = [...p.s.querySelectorAll('.r3-option')].filter(o => o !== card);
    tl.to(btn, { backgroundColor: '#2e9e5b', borderColor: '#2e9e5b', duration: .25 }, at).to(p.q('.r3-swap-a'), { yPercent: -120, opacity: 0, duration: .25 }, at).fromTo(p.q('.r3-swap-b'), { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .35, ease: OUT }, at + .05).fromTo(p.q('.r3-swap-b .r3-ic'), { scale: 0, rotation: -45 }, { scale: 1, rotation: 0, duration: .45, ease: 'back.out(4)' }, at + .15)
      .to(card, { scale: 1.04, backgroundColor: 'rgba(255,255,255,.18)', duration: .45, ease: OUT }, at + .1).fromTo(card, { '--ring': 0 }, { '--ring': 1, duration: .3 }, at + .1).to(other, { opacity: .3, scale: .97, duration: .45 }, at + .1);
    step(tl, p, 'done', at + 1.7); tl.addLabel('still', at + 2.6); return done(tl, at + 4.2, p);
  };

  /* Concept 2, a voicemail that opens into a call */
  S.c2 = st => {
    const tl = T(), P = handset(st, 82, 9, .92), p = proto(P, 2); let t = press(tl, p, 350, 314, .5); step(tl, p, 'call', t + .1); speak(tl, p, t + .7, 4.1); const a = t + 5.1; step(tl, p, 'answer', a); wave(tl, p, '.r3-recorder .r3-wave', a, 2.7); type(tl, p.q('.r3-recorder .r3-transcript'), a + .3, 1.9); t = press(tl, p, 336, 777, a + 2.2); step(tl, p, 'read', t + .1); tl.addLabel('still', t + 1.1); return done(tl, t + 3, p);
  };

  /* Concept 3, a question on the home screen, answered while holding a button */
  S.c3 = st => {
    const tl = T(), P = handset(st, 82, 9, .92), p = proto(P, 3); let t = press(tl, p, 201, 388, .6); step(tl, p, 'hold', t + .1); wave(tl, p, '.r3-holdbubble .r3-wave', t + .1, 3); type(tl, p.q('.r3-holdbubble .r3-transcript'), t + .5, 2); t = press(tl, p, 352, 804, t + 2.6); step(tl, p, 'sent', t + .1); tl.addLabel('still', t + 1.2); return done(tl, t + 3.8, p);
  };

  /* The prompt: four days with the protein goal, and that is what Ester asks about */
  S.prompt = st => {
    const tl = T(), k = .84, P = handset(st, (336 - 187 * k) / 2, 82, k), Z = 187 / 786, at = 2.2, UP = 289 * Z; el('l h-bg', P.scr);
    const piece = (n, x, y, w, to = P.scr) => { const i = el('hp', to, 'img'); i.src = `img/${n}.webp`; i.alt = ''; Object.assign(i.style, px({ left: x, top: y, width: w })); return i; };
    const low = piece('h-low', 0, 579 * Z, 187), top = el('hp', P.scr); Object.assign(top.style, px({ left: 0, top: 0, width: 187, height: 68 }), { overflow: 'hidden' }); const i = el('l', top, 'img'); i.src = 'img/h-home.webp'; i.alt = ''; i.style.cssText = 'width:187px;height:405.4px'; el('h-fade', P.scr); piece('h-nav', 34, 359, 119);
    gsap.set(low, { y: -UP });
    const D = html('days', st, '<b>Protein goal</b>' + '<i><svg viewBox="0 0 12 12"><path d="M2.5 6.4 5 8.9 9.7 3.4"/></svg></i>'.repeat(4)); D.querySelectorAll('i').forEach((e, i) => { tl.to(e, { backgroundColor: '#750776', borderColor: '#750776', keyframes: [{ scale: 1.25, duration: .14 }, { scale: 1, duration: .25 }] }, .4 + i * .32).fromTo(e.querySelector('path'), { strokeDashoffset: 12 }, { strokeDashoffset: 0, duration: .22, ease: 'none' }, .46 + i * .32); });
    /* the message comes from outside the phone, the page makes room for it */
    const M = piece('h-msg', 7.4, 70.7, 172, el('out', P.g)); gsap.set(M, { transformOrigin: '50% 60%' });
    tl.to(low, { y: 0, duration: .6 }, at).fromTo(M, { x: 420 }, { x: 0, duration: .75, ease: OUT }, at + .1).to(M, { scale: 1.18, filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.45))', duration: .5, ease: 'back.out(1.6)' }, at + .95); tl.addLabel('still', at + 1.8); return over(tl, at + 4);
  };

  /* The reply: speak, read or type */
  S.reply = st => {
    const tl = T(), k = .82, P = handset(st, (336 - 187 * k) / 2, 56, k), v = reel(P, 'c-reply'), L = html('lev', st, '<i></i><span>Speak</span><span>Read</span><span>Type</span>'), bar = L.firstChild, sp = L.querySelectorAll('span');
    gsap.set(sp[0], { color: '#fff' }); const to = (i, at) => { tl.to(bar, { x: 100 * i, duration: .5 }, at).to(sp[i - 1], { color: '#444', duration: .25 }, at + .1).to(sp[i], { color: '#fff', duration: .25 }, at + .15); };
    const end = roll(tl, v, .2, 0, 13.400); to(1, 8.200); to(2, 10.300); tl.addLabel('still', end); return over(tl, end + 1.2);
  };

  /* Two ways in: Ester asks, or you ask */
  S.two = st => {
    const tl = T(), k = .73, L = handset(st, 21, 74, k), R = handset(st, 179, 74, k), a = reel(L, 'c-ask'), b = reel(R, 'c-you');
    [['Ester asks', 21], ['You ask', 179]].map(([t, x], i) => { const c = html('who', st, t, px({ left: x, width: 136 })); tl.fromTo(c, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: .4, ease: OUT, immediateRender: true }, .1 + i * 2.8); });
    roll(tl, a, .2, 0, 9.800); const end = roll(tl, b, 3.1, 0, 6.850); tl.addLabel('still', end); return over(tl, end + 1.6);
  };

  /* The brand: colours that can carry text, then the parts made from them */
  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0), ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  /* the scales are the user's "ADA Compliant Color Scale" in the Reset Figma file, 050 to 950; n is the brand's own step */
  const ADA = [
    [8, 'fdfcfb faf5f3 f5ede9 d6b5a5 cea694 c99c88 ba8167 a8603f a45937 5a311e 2f1910'], [5, 'fdfcf9 faf6ea f5efd9 d6b960 ceab3e c8a128 ab8a22 8a6f1c 846a1a 493a0f 251e07'], [7, 'fcfcfb f5f6f3 eeefea b7bfa8 a9b297 a0aa8b 87936c 6b784f 66724c 383f2a 1d2015'], [4, 'fbfcfd f3f7f8 e9f0f2 a4c1c8 92b4bd 8babb4 77939a 60767c 5c7177 323e41 1a2021'], [5, 'fcfcfd f6f6f7 f0eef1 bfb9c6 b3acbb aba3b3 928b9a 76707c 716b77 3e3b41 201e21']].map(([n, c]) => ({ n, c: c.split(' ').map(x => '#' + x) }));
  S.brand = st => {
    const tl = T(), AT = 1.900;
    ADA.forEach(({ n, c }, i) => {
      const x = 18 + i * 60.6, bg = c[n], fg = ratio(bg, '#fafdfe') > ratio(bg, '#361416') ? '#fafdfe' : '#361416', r = ratio(bg, fg), g = el('ag b', st, 'img'); g.src = `img/ag${i + 1}.webp`; g.alt = ''; Object.assign(g.style, px({ left: x, top: 40 }));
      const e = html('sw', st, '<b>Aa</b><em></em><u></u>', { ...px({ left: x }), background: bg, color: fg }), m = e.querySelector('em'), u = e.querySelector('u'), o = { n: 1 }; m.textContent = '1.0'; c.forEach(h => { const q = document.createElement('i'); q.style.background = h; u.appendChild(q); });
      const t = AT + i * .1; tl.fromTo(g, { y: -150, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'back.out(1.2)' }, .2 + i * .12).to(g, { scaleX: 0, duration: .22, ease: 'power2.in' }, t).fromTo(e, { scaleX: 0 }, { scaleX: 1, duration: .32, ease: 'back.out(1.4)' }, t + .22);
      tl.fromTo(u.children, { scaleY: 0 }, { scaleY: 1, duration: .25, stagger: .03, ease: OUT }, t + .45).to(o, { n: r, duration: .7, ease: OUT, onUpdate: () => m.textContent = o.n.toFixed(1) }, t + .5).set(m, { textContent: r.toFixed(1) }, t + 1.25);
    });
    const lab = html('lab2', st, 'Contrast of the text on each color'); tl.fromTo(lab, { opacity: 0 }, { opacity: 1, duration: .3 }, AT + .6);
    const K = el('kit', st), it = [['p-msg', 0, 4, 300], ['p-toast', 0, 98, 300], ['p-comp', 0, 156, 176], ['h-nav', 186, 150, 114]].map(([n, x, y, w]) => { const e = el('kp', K, 'img'); e.src = `img/${n}.webp`; e.alt = ''; Object.assign(e.style, px({ left: x, top: y, width: w })); return e; });
    it.forEach((e, i) => tl.fromTo(e, { y: 110, scale: .6, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .6, ease: 'back.out(1.25)' }, AT + 1.500 + i * .2));
    tl.addLabel('still', AT + 3.100); return over(tl, AT + 5);
  };

  /* What to test: the three questions, each on the part of the app it is about */
  S.ask = st => {
    const tl = T(), k = .82, P = handset(st, (336 - 187 * k) / 2, 56, k), a = pic(P, 'h-home'), b = pic(P, 'h-turn'), c = reel(P, 'c-done'), L = html('lev', st, '<i></i><span>Why now?</span><span>My turn?</span><span>Did it help?</span>'), bar = L.firstChild, sp = L.querySelectorAll('span'), F = el('trace', P.scr); gsap.set([b, c], { x: 190 }); gsap.set(sp[0], { color: '#fff' });
    const U = 187 / 393, box = (x, y, w, h, r) => ({ left: x * U, top: y * U, width: w * U, height: h * U, borderRadius: r }), on = (v, at) => tl.set(F, { ...v, borderColor: '#fff', opacity: 0, scale: 1.12 }, at).to(F, { opacity: 1, scale: 1, duration: .4, ease: OUT }, at + .01), off = at => tl.to(F, { opacity: 0, duration: .2 }, at), to = (i, at) => tl.to(bar, { x: 100 * i, duration: .5 }, at).to(sp[i - 1], { color: '#444', duration: .25 }, at + .1).to(sp[i], { color: '#fff', duration: .25 }, at + .15), next = (p, q, at) => tl.to(q, { x: 0, duration: .5, ease: OUT }, at).to(p, { x: -50, duration: .5, ease: OUT }, at);
    gsap.set(F, { opacity: 0 }); on(box(7, 141, 379, 138, 14), .5); off(2.3); to(1, 2.4); next(a, b, 2.4); on(box(8, 732, 377, 80, 20), 3.2); off(5); to(2, 5.1); next(b, c, 5.1); const end = roll(tl, c, 5.500, 0, 5.900); on(box(4, 5, 385, 68, 18), 9.2); tl.addLabel('still', end); return over(tl, end + 1.2);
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
