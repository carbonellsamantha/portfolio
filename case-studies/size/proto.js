/* The clickable final design on Order ahead, Product size, Nuano and Reset: one phone, one engine, a small script per study.
   (Checkout has its own proto.js, built from real fields.) A page only needs <div class="dev" data-proto="order|size|nuano|reset">.
   Everything inside .app is in the app's own pixels, a 375 x 812 screen. Source: riso-case-study-template/src/proto-studies.js */
(() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, OUT = 'cubic-bezier(.16,1,.3,1)', focus = e => e && e.focus({ preventScroll: true });
  const el = (cls, par, html = '', css = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; if (css) e.style.cssText = css; if (par) par.appendChild(e); return e; };
  const box = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  /* an invisible button over a picture of a screen */
  const spot = (par, label, x, y, w, h, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'spot ' + cls; b.setAttribute('aria-label', label); b.style.cssText = box(x, y, w, h); b.addEventListener('click', fn); par.appendChild(b); return b; };
  const pic = (par, src, css = '') => { const i = new Image(); i.src = `img/${src}.webp`; i.alt = ''; i.draggable = false; i.loading = 'lazy'; if (css) i.style.cssText = css; par.appendChild(i); return i; };
  /* scroll only the app's own list, never the page */
  const glide = (sc, to, ms = 700) => { cancelAnimationFrame(sc._g); if (still) { sc.scrollTop = to; return; } const from = sc.scrollTop, t0 = performance.now(), f = t => { const p = Math.min(1, Math.max(0, (t - t0) / ms)); sc.scrollTop = from + (to - from) * (1 - Math.pow(1 - p, 4)); if (p < 1) sc._g = requestAnimationFrame(f); }; sc._g = requestAnimationFrame(f); };
  const free = sc => ['wheel', 'touchstart', 'pointerdown'].forEach(e => sc.addEventListener(e, () => cancelAnimationFrame(sc._g), { passive: true }));

  /* a screen: a long picture that scrolls, the bar that stays on top of it, and buttons over both */
  function screen(par, src, bars = [], back) {
    const v = el('pview', par), sc = el('sc', v), page = el('pg', sc); if (src) pic(page, src, 'width:375px;display:block'); free(sc);
    bars = bars.map(([s, h, from, to = 1e9]) => { const b = el('stick', v, '', `height:${h}px`); pic(b, s, 'width:375px;display:block'); return { b, from, to }; });
    if (bars.length) { const put = () => bars.forEach(o => o.b.classList.toggle('on', sc.scrollTop > o.from && sc.scrollTop <= o.to)); sc.addEventListener('scroll', put, { passive: true }); put(); }
    if (back) spot(v, 'Back', 6, 42, 48, 44, back, 'bk');
    return { v, sc, page };
  }
  /* screens slide the way iPhone screens do; only the top one can be used */
  function stack(root, first) {
    const path = [first]; first.v.classList.add('on');
    const move = (a, b, dir, done) => { if (still) return done(); const o = { duration: 460, easing: OUT, fill: 'both' }; a.v.style.zIndex = dir > 0 ? 1 : 2; b.v.style.zIndex = dir > 0 ? 2 : 1; a.v.animate([{ transform: 'none' }, { transform: `translateX(${dir > 0 ? -28 : 100}%)` }], o); b.v.animate([{ transform: `translateX(${dir > 0 ? 100 : -28}%)` }, { transform: 'none' }], o).finished.then(done).catch(done); };
    const swap = (a, b, dir) => { b.v.classList.add('on'); a.v.inert = true; b.v.inert = false; move(a, b, dir, () => { if (path[path.length - 1] === a) return; a.v.classList.remove('on'); [a, b].forEach(s => s.v.getAnimations().forEach(n => n.cancel())); }); };
    return {
      get top() { return path[path.length - 1]; },
      go(to, from) { const a = path[path.length - 1]; if (a === to) return; a.last = from; to.sc.scrollTop = 0; path.push(to); swap(a, to, 1); focus(to.v.querySelector('.bk')); },
      back() { if (path.length < 2) return; const a = path.pop(), b = path[path.length - 1]; swap(a, b, -1); focus(b.last); }
    };
  }

  const MAKE = {
    /* Order ahead: the three levels of the new menu, on the real screens */
    order(app, dev) {
      const back = () => nav.back();
      const home = screen(app, 'n-home', [['n-homebar', 91, 24, 368], ['n-homebar', 138.6, 368]]), plat = screen(app, 'n-plat', [['n-platbar', 89.7, 40]], back), wich = screen(app, 'l2-plat', [], back), subs = screen(app, 'l2', [], back), deli = screen(app, 'n-deli', [['n-delibar', 89.7, 40, 900], ['n-delibar', 143.3, 900]], back);
      const nav = stack(app, home); pic(app, 'n-tab', 'position:absolute;left:0;top:733px;width:375px;z-index:4;pointer-events:none');
      const been = new Set(), mark = b => { b.addEventListener('click', () => been.add(b)); return b; };
      const bSubs = spot(home.page, 'Subs & wraps', 15, 701, 345, 85, e => nav.go(subs, e.currentTarget));
      const bDeli = spot(home.page, 'Deli meats', 15, 792, 345, 86, e => { nav.go(deli, e.currentTarget); circ.scrollLeft = 0; });
      const bPlat = spot(home.page, 'Platters & boxes', 15, 976, 345, 86, e => nav.go(plat, e.currentTarget));
      const bSand = spot(plat.page, 'Sandwich platters', 20, 230, 158, 200, e => nav.go(wich, e.currentTarget)); spot(plat.page, 'View all sandwich platters', 292, 912, 70, 44, e => nav.go(wich, e.currentTarget));
      /* the round pictures jump down the same page */
      const circ = el('circ2', deli.page, '', 'top:170px;height:134.4px'), row = el('', circ, '', 'position:relative;width:642px;height:134px'); pic(row, 'n-circ', 'height:134.4px;width:auto;max-width:none;display:block');
      spot(row, 'Jump to ham', 14, 0, 98, 134, () => glide(deli.sc, 446)); const bBol = spot(row, 'Jump to bologna', 560, 0, 82, 134, () => glide(deli.sc, 972));
      const list = el('jump', subs.page, '', 'top:321px;height:412px'); pic(list, 'l2b', 'width:375px;display:block;margin-top:14px'); list.inert = true;
      const bTen = spot(subs.page, 'Jump to chicken tenders', 14, 178, 100, 124, () => list.classList.toggle('on'));
      const go = nav.go; nav.go = (to, from) => { list.classList.remove('on'); go(to, from); };
      /* what to tap now: one new thing on each level, then back up to the next part of the menu */
      [bPlat, bDeli, bSubs, bSand, bBol, bTen].forEach(mark); const bk = s => s.v.querySelector('.bk');
      dev.next = () => { const s = nav.top; if (s === home) return [bPlat, bDeli, bSubs].find(b => !been.has(b)) || null; const b = s === plat ? bSand : s === deli ? bBol : s === subs ? bTen : null; return b && !been.has(b) ? b : bk(s); };
      return () => glide(home.sc, 392, 1100);
    },

    /* Product size: one card for the platter, the three sizes on its page */
    size(app, dev) {
      const S = [['s', 'Serves 10', 'Small platter', '$29.99', '2080 Cal - 4640 Cal/Platter'], ['m', 'Serves 18', 'Medium platter', '$49.99', '3120 Cal - 6720 Cal/Platter'], ['l', 'Serves 28', 'Large platter', '$69.99', '']];
      const wrap = el('px393', app), list = screen(wrap, 'q-list', [['q-bar', 95, 60]]), AT = 583; list.v.classList.add('on');
      const dimmer = el('dimmer', wrap), sheet = el('psheet', wrap, `<div class="hero2">${S.map(s => `<img src="img/q-${s[0]}.webp" alt="" draggable="false">`).join('')}</div><b class="pr" aria-live="polite"></b><span class="cal"></span><div class="szs" role="radiogroup" aria-label="Size">${S.map((s, i) => `<button type="button" role="radio" data-i="${i}"><img src="img/q-t${s[0]}.webp" alt=""><b>${s[1]}</b><span>${s[2]}</span><i>${s[3]}</i></button>`).join('')}</div><button type="button" class="add"></button>`);
      sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Publix Deli Sub Selections'); sheet.inert = true; const opt = [...sheet.querySelectorAll('[role=radio]')], im = [...sheet.querySelectorAll('.hero2 img')]; let from;
      const pick = i => { opt.forEach((b, n) => { b.setAttribute('aria-checked', n === i); b.tabIndex = n === i ? 0 : -1; im[n].classList.toggle('on', n === i); }); sheet.querySelector('.pr').textContent = S[i][3]; sheet.querySelector('.cal').textContent = S[i][4]; sheet.querySelector('.add').textContent = `Add to order • ${S[i][3]}`; };
      const open = e => { from = e.currentTarget; pick(0); wrap.classList.add('open'); sheet.inert = false; list.v.inert = true; focus(x); }, shut = () => { wrap.classList.remove('open'); sheet.inert = true; list.v.inert = false; focus(from); };
      const x = spot(sheet, 'Close', 8, 0, 44, 44, shut, 'rd'); opt.forEach((b, i) => b.addEventListener('click', () => pick(i))); sheet.querySelector('.add').addEventListener('click', shut);
      sheet.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } else if (/^Arrow/.test(e.key) && e.target.matches('[role=radio]')) { e.preventDefault(); const n = (opt.indexOf(e.target) + (/Down|Right/.test(e.key) ? 1 : 2)) % 3; pick(n); focus(opt[n]); } });
      const card = spot(list.page, 'Publix Deli Sub Selections, 3 size options', 0, 858, 393, 172, open), been = new Set([0]); opt.forEach((b, i) => b.addEventListener('click', () => been.add(i)));
      dev.next = () => (!wrap.classList.contains('open') ? (been.size > 1 ? null : card) : opt[[1, 2].find(i => !been.has(i))] || null);   // what to tap now: the platter, then the other sizes; never Add to order (user, 2026-12-28)
      /* only this platter has a product page: the other cards lead to it */
      [[230, 197], [428, 172], [602, 172], [1031, 172], [1205, 172]].forEach(([y, h]) => { const b = spot(list.page, 'Show the platter you can open', 0, y, 393, h, () => { glide(list.sc, AT); dev.classList.remove('used'); }); b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); });
      pick(0); return () => glide(list.sc, AT, 1100);
    },

    /* Nuano: first launch, one review of three sentences with sound, then the word's own page */
    /* Nuano: the real app's own code with five words of its own content, in its own page inside the phone (made by src/nuano/real-app) */
    nuano(app, dev) {
      app.classList.add('dk');
      let f = null, was = false; const w = () => f && f.contentWindow, call = on => { try { w().EMBED && w().EMBED(on); } catch (_) {} };
      new IntersectionObserver(([e]) => { if (!e.isIntersecting || f) return; f = document.createElement('iframe'); f.title = 'Nuano, the working app'; f.allow = 'autoplay'; f.src = 'proto/app.html'; f.addEventListener('load', () => { f.classList.add('on'); call(was); try { ['pointermove', 'pointerdown', 'pointerup'].forEach(t => w().addEventListener(t, p => { if (t === 'pointerdown') dev.classList.add('used'); const r = f.getBoundingClientRect(); f.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerType: p.pointerType, clientX: r.left + p.clientX * r.width / 393, clientY: r.top + p.clientY * r.height / 852 })); }, { passive: true })); } catch (_) {} }); app.appendChild(f); }, { rootMargin: '900px 0px' }).observe(dev);
      /* what to tap now: the app says it itself */
      dev.next = () => { try { return w().NEXT(); } catch (_) { return null; } };
      new IntersectionObserver(([e]) => { if (e.isIntersecting !== was) { was = e.isIntersecting; call(was); } }).observe(dev);
      return null;
    },

    /* Reset: the working app itself, in its own page inside the phone. It loads when the phone is near and rests when it is out of sight */
    reset(app, dev) {
      app.classList.add('dk');
      let f = null, up = false; const w = () => f && f.contentWindow, call = on => { try { w().EMBED && w().EMBED(on); } catch (_) {} };
      new IntersectionObserver(([e]) => { if (!e.isIntersecting || f) return; f = document.createElement('iframe'); f.title = 'Ester, the voice coach, working prototype'; f.allow = 'autoplay'; f.src = 'proto/app.html'; f.addEventListener('load', () => { f.classList.add('on'); setTimeout(() => { up = true; }, 3400); try { ['pointermove', 'pointerdown', 'pointerup'].forEach(t => w().addEventListener(t, p => { if (t === 'pointerdown') dev.classList.add('used'); const r = f.getBoundingClientRect(); f.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerType: p.pointerType, clientX: r.left + p.clientX * r.width / 393, clientY: r.top + p.clientY * r.height / 852 })); }, { passive: true })); } catch (_) {} }); app.appendChild(f); }, { rootMargin: '900px 0px' }).observe(dev);
      /* what to tap now: Ester's message, then the microphone and send. Nothing while Ester talks or thinks */
      dev.next = () => { if (!up) return null; try { const D = w().document, s = D.querySelector('#screen'), v = s.dataset.view, c = [...D.querySelectorAll('.composer .cbtn')].find(b => b.getBoundingClientRect().width); if (v === 'home') return D.querySelector('#hmsg'); if (v !== 'call') return null; if (s.dataset.state === 'ready') return D.querySelector('#hint'); return c && (s.dataset.state === 'listening' || (s.dataset.state === 'idle' && c.closest('.composer').dataset.busy === 'false')) ? c : null; } catch (_) { return null; } };
      let was = false; new IntersectionObserver(([e]) => { if (e.isIntersecting !== was) { was = e.isIntersecting; call(was); } }).observe(dev);
      return null;
    }
  };

  document.querySelectorAll('[data-proto]').forEach(dev => {
    dev.innerHTML = '<img class="halo2" src="img/halo.webp" alt="" loading="lazy"><div class="in"><img class="shell" src="img/phone.webp" alt=""><div class="app"></div></div>';
    const app = dev.querySelector('.app'), seen = MAKE[dev.dataset.proto](app, dev);
    app.addEventListener('click', e => { if (e.target.closest('button')) dev.classList.add('used'); }, true);
    new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); dev.classList.add('see'); if (seen && !dev.classList.contains('used')) setTimeout(() => { if (!dev.classList.contains('used')) seen(); }, still ? 0 : 500); }, { threshold: .6 }).observe(dev);
  });
})();
