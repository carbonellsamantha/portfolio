/* reset.html — section 4, a just-for-fun poll on the three concepts.

   1. Phones. Each column gets a copy of the section 3 phone for its concept, held on the screen
      that shows the idea best (Ask Ester's answer, the voicemail call, the sent answer card), and
      scaled to the column (--k).
   2. Voting. One vote per browser (localStorage). Votes are counted by a free public counter,
      countapi.mileshilliard.com: no account, no key; "hit" adds one, "get" reads a total (an
      unknown key is a 404, i.e. 0). If the counter can't be reached, the vote is still remembered
      here and the totals are left out.
   3. The moment. On voting (GSAP, transforms and opacity): the button presses, the buttons give
      way to the totals, which count up, and the visitor's column gets a ring and "Your pick".
      Coming back shows the result straight away. Reduced motion: no tweens. */
(function () {
  var slide = document.querySelector('.reset4-slide');
  if (!slide) return;
  var grid = slide.querySelector('.reset4-grid');
  var cols = Array.prototype.slice.call(slide.querySelectorAll('.reset4-col'));
  var status = slide.querySelector('.reset4-status');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var API = 'https://countapi.mileshilliard.com/api/v1/';
  var KEYS = ['rst26-concept-vote-1', 'rst26-concept-vote-2', 'rst26-concept-vote-3'];
  var STORE = 'reset-concept-vote';

  // ── 1. Phones ──
  var KEY_STEP = ['answer', 'call', 'sent'];
  cols.forEach(function (col, i) {
    var src = document.querySelector('.r3-phone[data-idea="' + i + '"] .r2-device');
    var box = col.querySelector('.reset4-phone');
    if (!src || !box) return;
    var dev = src.cloneNode(true);
    Array.prototype.forEach.call(dev.querySelectorAll('[id]'), function (el) { el.removeAttribute('id'); });
    var screen = dev.querySelector('.r3-screen');
    screen.setAttribute('data-step', KEY_STEP[i]);
    // a finished frame: transcripts written out, waveforms still, captions in place
    Array.prototype.forEach.call(dev.querySelectorAll('.r3-transcript'), function (t) {
      t.textContent = t.getAttribute('data-type') || '';
    });
    Array.prototype.forEach.call(dev.querySelectorAll('.r3-wave'), function (w) {
      w.innerHTML = '';
      for (var k = 0; k < 40; k++) {
        var b = document.createElement('b');
        b.style.height = Math.round(4 + 22 * Math.abs(Math.sin(k * 0.7) * Math.cos(k * 0.23))) + 'px';
        w.appendChild(b);
      }
    });
    var cap = dev.querySelector('.r3-captions');
    if (cap) cap.innerHTML = '<span class="s old">you hit your</span><span class="m old">protein goal</span><span class="l">four days</span><span class="m">in a row!</span>';
    Array.prototype.forEach.call(dev.querySelectorAll('.r3-tap'), function (t) { t.remove(); });
    // no tabbing into the copies, no motion inside them
    Array.prototype.forEach.call(dev.querySelectorAll('*'), function (el) { el.style.transition = 'none'; el.style.animation = 'none'; });
    box.appendChild(dev);
  });
  function fit() {
    cols.forEach(function (col) {
      var box = col.querySelector('.reset4-phone');
      if (!box || !box.clientHeight) return;
      var k = Math.min(box.clientHeight / 852, box.clientWidth / 393);
      box.style.setProperty('--k', k.toFixed(4));
    });
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(grid);
  window.addEventListener('resize', fit);
  fit();

  // ── 1b. Arriving from section 3 ──
  // The three phones leave the section 3 stack and fly into their columns while the deck slides,
  // so the vote reads as the same phones laid out side by side. Fixed-position stand-ins do the
  // flying (GSAP, transforms only); the real phones on both sides hide until they land.
  var slide4 = grid.closest('.reset-slide');
  var stackPhones = [0, 1, 2].map(function (i) { return document.querySelector('.r3-phone[data-idea="' + i + '"]'); });
  var slide3 = stackPhones[0] && stackPhones[0].closest('.reset-slide');
  var lastSlide = null, flight = null;
  function currentSlide() { return document.querySelector('.reset-slide.is-current'); }
  function land() {
    if (!flight) return;
    flight.tl.kill();
    flight.layer.remove();
    flight.hidden.forEach(function (el) { el.style.visibility = ''; });
    flight = null;
  }
  // back: true flies the other way, from the vote columns into the stack, as section 3 slides back in
  function fly(back) {
    land();
    if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var r3 = slide3.getBoundingClientRect(), r4 = slide4.getBoundingClientRect();
    var layer = document.createElement('div');
    layer.className = 'reset4-flight';
    layer.setAttribute('aria-hidden', 'true');
    var tl = gsap.timeline({ onComplete: land }), hidden = [];
    cols.forEach(function (col, i) {
      var stackPhone = stackPhones[i], colDev = col.querySelector('.reset4-phone .r2-device');
      if (!stackPhone || !colDev) return;
      var stackDev = stackPhone.querySelector('.r2-device');
      var a = stackDev.getBoundingClientRect(), b = colDev.getBoundingClientRect();
      if (!a.width || !b.width) return;
      var w = colDev.offsetWidth, h = colDev.offsetHeight;
      var ghost = colDev.cloneNode(true);
      ghost.style.cssText = 'position:absolute;left:0;top:0;margin:0;width:' + w + 'px;height:' + h + 'px;transform-origin:0 0;';
      ghost.style.zIndex = String(3 - (parseInt(stackPhone.getAttribute('data-slot'), 10) || 0));
      layer.appendChild(ghost);
      // each end measured where it will be once the slide has finished (the arriving section lands where the leaving one is now)
      var stack = back ? { x: a.left - r3.left + r4.left, y: a.top - r3.top + r4.top } : { x: a.left, y: a.top };
      var column = back ? { x: b.left, y: b.top } : { x: b.left - r4.left + r3.left, y: b.top - r4.top + r3.top };
      var from = back ? column : stack, to = back ? stack : column;
      var fromS = (back ? b.width : a.width) / w, toS = (back ? a.width : b.width) / w;
      tl.fromTo(ghost,
        { x: from.x, y: from.y, scale: fromS },
        { x: to.x, y: to.y, scale: toS, duration: 1.05, ease: 'power3.inOut' }, (back ? 2 - i : i) * 0.07);
      hidden.push(stackPhone, colDev);
    });
    if (!hidden.length) return;
    hidden.forEach(function (el) { el.style.visibility = 'hidden'; });
    document.body.appendChild(layer);
    flight = { tl: tl, layer: layer, hidden: hidden };
  }
  document.addEventListener('reset:slide', function () {
    var now = currentSlide();
    if (slide3 && slide4 && now === slide4 && lastSlide === slide3) fly(false);
    else if (slide3 && slide4 && now === slide3 && lastSlide === slide4) fly(true);
    else land();
    lastSlide = now;
  });
  lastSlide = currentSlide();

  // ── 2. Counting ──
  function call(path) {
    return fetch(API + path, { cache: 'no-store' }).then(function (r) {
      if (r.status === 404) return { value: 0 };
      if (!r.ok) throw new Error('counter ' + r.status);
      return r.json();
    }).then(function (d) { return +d.value || 0; });
  }
  function totals(pick, hit) {
    return Promise.all(KEYS.map(function (key, i) {
      return call((hit && i === pick ? 'hit/' : 'get/') + key);
    }));
  }
  function saved() { try { var v = localStorage.getItem(STORE); return v == null ? null : +v; } catch (e) { return null; } }
  function remember(i) { try { localStorage.setItem(STORE, String(i)); } catch (e) {} }

  // ── 3. The moment ──
  function show(pick, counts, animate) {
    var g = window.gsap;
    cols.forEach(function (col, i) {
      col.classList.toggle('is-mine', i === pick);
      col.querySelector('.reset4-vote').disabled = true;
    });
    if (!counts) {
      grid.setAttribute('data-state', 'saved');
      status.textContent = 'Vote submitted, thanks! The totals couldn’t load just now.';
      return;
    }
    cols.forEach(function (col, i) {
      col.querySelector('.reset4-unit').textContent = counts[i] === 1 ? 'vote' : 'votes';
    });
    grid.setAttribute('data-state', 'voted');
    status.textContent = 'Vote submitted, thanks for playing along!';
    var nums = cols.map(function (col) { return col.querySelector('.reset4-count'); });
    if (!animate || !g || reduce.matches) {
      nums.forEach(function (n, i) { n.textContent = counts[i]; });
      return;
    }
    var results = cols.map(function (col) { return col.querySelector('.reset4-result'); });
    var mine = cols[pick];
    var tl = g.timeline({ defaults: { ease: 'power3.out' } });
    tl.fromTo(results, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.08 })
      .fromTo(status, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 0);
    nums.forEach(function (n, i) {
      var o = { v: 0 };
      tl.to(o, { v: counts[i], duration: 1.1, ease: 'power2.out', onUpdate: function () { n.textContent = Math.round(o.v); } }, 0.1);
    });
    tl.fromTo(mine, { '--ring': 0 }, { '--ring': 1, duration: 0.35 }, 0)
      .fromTo(mine, { scale: 1 }, { scale: 1.02, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
      .fromTo(mine.querySelector('.reset4-mine'), { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'back.out(3)' }, 0.35)
      .set(mine, { clearProps: 'transform' });
  }

  cols.forEach(function (col, i) {
    var btn = col.querySelector('.reset4-vote');
    btn.addEventListener('click', function () {
      if (saved() != null) return;
      cols.forEach(function (c) { c.querySelector('.reset4-vote').disabled = true; });
      remember(i);
      grid.setAttribute('data-state', 'sending');
      status.textContent = 'Counting your vote…';
      if (window.gsap && !reduce.matches) gsap.fromTo(btn, { scale: 0.92 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
      totals(i, true).then(function (counts) { show(i, counts, true); }, function () { show(i, null, true); });
    });
  });

  // Already voted in this browser: show the result as it stands.
  var prev = saved();
  if (prev != null && prev >= 0 && prev < cols.length) {
    show(prev, null, false);
    status.textContent = '';
    totals(prev, false).then(function (counts) { show(prev, counts, false); status.textContent = 'You voted. Here’s how everyone else voted.'; }, function () {});
  }
})();
