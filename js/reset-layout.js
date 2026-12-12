/* Reset case study — layout for reset.html.

   1. Snapping sections. The page never scrolls. Sections (.reset-slide) fill the window and sit side
      by side; one gesture (wheel / trackpad swipe, touch swipe, arrow / page keys) moves to the next
      stop. A new section slides in from the right edge and pushes the previous one off to the left.
      Carousels are stops too: on mobile (≤ 640px) Tasks → Challenges is two stops, and on tablet and
      mobile (≤ 899px) section 2's three cards are three stops. So on mobile it takes two snaps to
      reach the next section. Section 3's three concepts are stops at every size.
      A section taller than the window (very short windows) scrolls inside itself first; the snap
      happens once it is at its top or bottom edge.
      Events: dispatches "reset:slide" { index, card } when the section (or section 3's concept)
      changes, so js/reset-narration.js switches clips; listens for "reset:group" { slide, index }
      from the narration and moves that section's carousel to the card being read, and for
      "reset:goto" { card } (a section 3 tab) to change section 3's concept.

   2. Phone frame (section 1). The Ester animation (reset-phone.html) runs in an iframe that is much
      bigger than the phone, so she never meets the frame's edge when she bursts out:
        desktop         the frame covers the whole section;
        tablet, mobile  it fills the top panel, whose bottom edge is a designed cut.
      The empty .reset-phone box marks where the phone goes; its position is posted to the frame.

   3. Section 2 visual. The layered stage is drawn at Figma size and scaled to fit (--s). */
(function () {
  var deck = document.querySelector('.reset-deck');
  if (!deck) return;
  var slideEls = Array.prototype.slice.call(deck.querySelectorAll('.reset-slide'));
  var mobile = window.matchMedia('(max-width: 640px)');
  var stacked = window.matchMedia('(max-width: 899px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var MOVE_MS = 800; // .reset-slide transition

  // Each section's carousel cards, and when they act as separate stops.
  var always = { matches: true };
  var slides = slideEls.map(function (el, i) {
    var concepts = el.classList.contains('reset3-slide');
    var cards = Array.prototype.slice.call(el.querySelectorAll(concepts ? '.reset3-concept' : '.reset-group, .reset2-card'));
    var root = el.querySelector('[data-narration-root]');
    return {
      el: el,
      root: root,
      cards: cards,
      concepts: concepts, // section 3: its concepts are stops at every size
      query: concepts ? always : i === 0 ? mobile : stacked, // section 1 carousel ≤ 640, section 2 ≤ 899
      card: 0
    };
  });
  function isCarousel(s) { return s.cards.length > 1 && s.query.matches; }

  // ── 1. Stops ──
  var current = 0;

  function stops() {
    var list = [];
    slides.forEach(function (s, i) {
      if (isCarousel(s)) s.cards.forEach(function (c, j) { list.push({ slide: i, card: j }); });
      else list.push({ slide: i, card: -1 });
    });
    return list;
  }
  function stopIndex() {
    var list = stops();
    for (var k = 0; k < list.length; k++) {
      var st = list[k];
      if (st.slide === current && (st.card === -1 || st.card === slides[current].card)) return k;
    }
    return 0;
  }

  function goTo(slideIndex, card) {
    var changed = slideIndex !== current;
    var s = slides[slideIndex];
    // In section 3 every concept is narrated on its own, so a concept change counts as a move too.
    if (!changed && s.concepts && card != null && card >= 0 && card !== s.card) changed = true;
    current = slideIndex;
    if (card != null && card >= 0) s.card = card;
    // Arriving from the left starts at the first card, from the right at the last.
    slideEls.forEach(function (el, i) {
      var offset = i < current ? -1 : i > current ? 1 : 0;
      el.style.setProperty('--offset', offset);
      el.classList.toggle('is-current', offset === 0);
      if (offset === 0) { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); }
      else { el.setAttribute('inert', ''); el.setAttribute('aria-hidden', 'true'); }
    });
    slides.forEach(placeCards);
    if (changed) {
      lockUntil = performance.now() + (reduce.matches ? 0 : MOVE_MS);
      var e;
      try { e = new CustomEvent('reset:slide', { detail: { index: current, card: s.concepts ? s.card : -1 } }); } catch (err) { e = null; }
      if (e) document.dispatchEvent(e);
      requestAnimationFrame(update);
    }
  }

  function step(dir) {
    var list = stops();
    var k = stopIndex() + dir;
    if (k < 0 || k >= list.length) return false;
    var st = list[k];
    if (st.slide !== current && st.card !== -1) {
      // entering a carousel section: the first card going forward, the last going back
      st = { slide: st.slide, card: dir > 0 ? 0 : slides[st.slide].cards.length - 1 };
    }
    goTo(st.slide, st.card);
    return true;
  }

  // Carousel: slide the cards so the active one sits at the left edge (the last one may stop short
  // so the row never runs past its end). The card in view is full, the others dim (CSS).
  function placeCards(s) {
    if (s.concepts) { // section 3: one concept shows at a time; js/reset-concepts.js turns the phone stack
      s.el.setAttribute('data-concept', s.card);
      s.cards.forEach(function (c, j) { c.classList.toggle('is-active', j === s.card); });
      return;
    }
    if (!isCarousel(s)) {
      s.cards.forEach(function (c) { c.style.transform = ''; c.classList.remove('is-active'); });
      if (s.cards.length && s.el.querySelector('.reset-group')) s.cards[0].classList.add('is-active');
      return;
    }
    var row = s.cards[0].parentElement;
    var cs = getComputedStyle(row);
    var inner = row.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var first = s.cards[0], last = s.cards[s.cards.length - 1];
    var max = Math.max(0, last.offsetLeft + last.offsetWidth - first.offsetLeft - inner);
    var x = Math.min(max, s.cards[s.card].offsetLeft - first.offsetLeft);
    s.cards.forEach(function (c, j) {
      c.style.transform = 'translateX(' + (-x).toFixed(2) + 'px)';
      c.classList.toggle('is-active', j === s.card);
    });
  }

  // The narration moved on to another card: show it, if that section is on screen.
  document.addEventListener('reset:group', function (e) {
    var d = e.detail || {};
    var s = slides[d.slide];
    if (!s || d.slide !== current || !isCarousel(s) || d.index === s.card) return;
    goTo(current, d.index);
  });

  // Section 3: a concept tab was clicked.
  document.addEventListener('reset:goto', function (e) {
    var d = e.detail || {};
    var s = slides[current];
    if (!s.concepts || d.card == null || d.card === s.card) return;
    goTo(current, d.card);
  });

  // ── Gestures ──
  var lockUntil = 0;   // no new snap before the last move has finished…
  var lastWheel = 0;
  var wheelLocked = false; // …and a trackpad's momentum has died down (a pause between events)

  function canScroll(el, dir) {
    if (el.scrollHeight - el.clientHeight < 2) return false;
    return dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0;
  }

  deck.addEventListener('wheel', function (e) {
    var vertical = Math.abs(e.deltaY) >= Math.abs(e.deltaX);
    var d = vertical ? e.deltaY : e.deltaX;
    if (vertical && canScroll(slideEls[current], d > 0 ? 1 : -1)) return; // let a tall section scroll
    e.preventDefault();
    var now = performance.now();
    var gap = now - lastWheel;
    lastWheel = now;
    if (wheelLocked) {
      if (gap > 180 && now > lockUntil) wheelLocked = false;
      else return;
    }
    if (Math.abs(d) < 4) return;
    if (step(d > 0 ? 1 : -1)) {
      wheelLocked = true;
      lockUntil = Math.max(lockUntil, now + (reduce.matches ? 250 : 600));
    }
  }, { passive: false });

  var touch = null;
  deck.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { touch = null; return; }
    var t = e.touches[0];
    touch = { x: t.clientX, y: t.clientY, top: slideEls[current].scrollTop };
  }, { passive: true });
  deck.addEventListener('touchmove', function (e) {
    // no native scrolling (or rubber-banding) unless the section is taller than the window
    if (touch && !canScroll(slideEls[current], 1) && !canScroll(slideEls[current], -1)) e.preventDefault();
  }, { passive: false });
  deck.addEventListener('touchend', function (e) {
    if (!touch) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - touch.x, dy = t.clientY - touch.y;
    var start = touch;
    touch = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 40) return;
    if (performance.now() < lockUntil) return;
    if (Math.abs(dy) > Math.abs(dx)) {
      var dir = dy < 0 ? 1 : -1; // swipe up = next
      var el = slideEls[current];
      if (el.scrollTop !== start.top || canScroll(el, dir)) return; // the section scrolled instead
      step(dir);
    } else {
      step(dx < 0 ? 1 : -1); // swipe left = next
    }
  }, { passive: true });

  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    var tag = (e.target && e.target.tagName) || '';
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
    var next = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (e.key === ' ' && !/^(BUTTON|A)$/.test(tag)) next = e.shiftKey ? -1 : 1;
    if (!next) return;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && canScroll(slideEls[current], next)) return;
    e.preventDefault();
    if (performance.now() < lockUntil) return;
    step(next);
  });

  // ── 2. Phone frame (section 1) ──
  var s1 = slideEls[0];
  var visual = s1 && s1.querySelector('.reset-visual');
  var slot = s1 && s1.querySelector('.reset-phone');
  var frame = s1 && s1.querySelector('.reset-phone-frame');

  function placePhone() {
    if (!visual || !slot || !frame) return;
    var vr = visual.getBoundingClientRect();
    var left = 0, top = 0, width = vr.width, height = vr.height;
    if (!stacked.matches) {
      // the whole section, measured from the visual column's corner (works while the section is
      // pushed aside too, since both rects move together)
      var sr0 = s1.getBoundingClientRect();
      left = -(vr.left - sr0.left);
      top = -(vr.top - sr0.top) - s1.scrollTop;
      width = s1.clientWidth;
      height = Math.max(s1.scrollHeight, s1.clientHeight);
    }
    frame.style.left = left + 'px';
    frame.style.top = top + 'px';
    frame.style.width = width + 'px';
    frame.style.height = height + 'px';
    var sr = slot.getBoundingClientRect();
    post({ type: 'ester-stage', x: sr.left - vr.left - left, y: sr.top - vr.top - top, w: sr.width });
  }
  var lastMsg = null;
  function post(msg) {
    lastMsg = msg;
    if (frame.contentWindow) frame.contentWindow.postMessage(msg, '*');
  }
  if (frame) frame.addEventListener('load', function () { if (lastMsg) post(lastMsg); });

  // ── 3. Section 2 stage ──
  var v2 = document.querySelector('.reset2-visual');
  var v3 = document.querySelector('.reset3-visual');
  function scaleStage() {
    if (!v2) return;
    var w = v2.clientWidth, h = v2.clientHeight;
    var s = stacked.matches ? Math.min(w / 393, h / 206) : Math.min(w / 505, h / 644);
    if (!stacked.matches) s = Math.min(s, 1); // never bigger than the Figma frame on desktop
    v2.style.setProperty('--s', (s > 0 ? s : 1).toFixed(4));
  }
  // Section 3 stage: Figma Frame 9, 409×676; never bigger than Figma.
  function scaleStage3() {
    if (!v3) return;
    var s = Math.min(v3.clientWidth / 409, v3.clientHeight / 676, 1);
    v3.style.setProperty('--s', (s > 0 ? s : 1).toFixed(4));
  }

  // ── Keep everything in step ──
  var queued = false;
  function update() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      // a breakpoint change can turn a carousel on or off: keep the card in range
      slides.forEach(function (s) { if (!isCarousel(s)) s.card = 0; });
      slides.forEach(placeCards);
      placePhone();
      scaleStage();
      scaleStage3();
    });
  }
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(update);
    slideEls.forEach(function (el) { ro.observe(el); });
    if (v2) ro.observe(v2);
    if (v3) ro.observe(v3);
    slides.forEach(function (s) { if (s.root) ro.observe(s.root); });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
  goTo(0, 0);
  update();
})();
