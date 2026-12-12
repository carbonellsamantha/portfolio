/* reset.html — section 3, the three design concepts.

   js/reset-layout.js decides which concept is showing (each concept is a stop; it sets
   data-concept on the section) and js/reset-narration.js plays each concept's clip and asks for
   the next concept when one ends. This file draws the rest:

   1. Tabs. Clicking a tab asks the layout to jump there ("reset:goto"). Only the active tab's bar
      fills, as its clip plays (full once heard, or with narration off).
   2. The phone stack. Slot 0 is the front. When the concept changes, the phones keep still except
      for the swap: going forward, the front phone swings out to the side and tucks in at the back
      while the others step up; going back, the back phone swings out and comes round to the front.
   3. The prototypes. The front phone plays its idea as a loop of steps (data-step on .r3-screen,
      which css/reset.css turns into the screens), with a tap mark, live transcripts and waveforms.
      Only the front phone plays, and only while section 3 is on screen; the others hold their
      first frame. */
(function () {
  var slide = document.querySelector('.reset3-slide');
  if (!slide) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var tabs = Array.prototype.slice.call(slide.querySelectorAll('.reset3-tab'));
  var concepts = Array.prototype.slice.call(slide.querySelectorAll('.reset3-concept'));
  var phones = Array.prototype.slice.call(slide.querySelectorAll('.r3-phone'));
  var control = document.querySelector('.narration-control');
  var allRoots = Array.prototype.slice.call(document.querySelectorAll('[data-narration-root]'));
  var allAudios = Array.prototype.slice.call(document.querySelectorAll('.narration-audio'));
  var audioFor = concepts.map(function (c) { return allAudios[allRoots.indexOf(c)] || null; });

  var active = -1;      // concept showing
  var running = false;  // section 3 on screen

  // ── 1. Tabs ──
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      var e;
      try { e = new CustomEvent('reset:goto', { detail: { card: i } }); } catch (err) { return; }
      document.dispatchEvent(e);
    });
  });

  // Only the concept showing has a filled bar: it fills as its clip plays, and stays full once
  // heard (or with narration off). The others go back to the light track.
  var barFrame = 0;
  function drawBars() {
    barFrame = 0;
    var muted = control && control.getAttribute('data-state') === 'muted';
    tabs.forEach(function (tab, i) {
      var p = 0;
      if (i === active) {
        var a = audioFor[i];
        var done = concepts[i].getAttribute('data-narration') === 'done';
        if (a && !a.paused && a.duration) p = a.currentTime / a.duration;
        else if (done || muted) p = 1;
        else if (a && a.duration) p = a.currentTime / a.duration;
      }
      tab.querySelector('.reset3-bar i').style.setProperty('--p', Math.min(1, p).toFixed(4));
    });
    if (running) barFrame = requestAnimationFrame(drawBars);
  }

  // ── 2. The phone stack (slots match css/reset.css) ──
  var SLOTS = [
    { t: 'translate(67px, 33px) scale(0.715013)', z: 3 },
    { t: 'translate(100px, 44px) scale(0.689567)', z: 2 },
    { t: 'translate(132px, 55px) scale(0.664122)', z: 1 }
  ];
  var SIDE = 'translate(-150px, 70px) rotate(-9deg) scale(0.69)'; // where a phone swings out to
  function slotOf(idea, c) { return ((idea - c) % 3 + 3) % 3; }

  function placeStack(c, animate) {
    phones.forEach(function (ph) {
      var idea = +ph.getAttribute('data-idea');
      var from = ph.hasAttribute('data-slot') ? +ph.getAttribute('data-slot') : null;
      var to = slotOf(idea, c);
      ph.setAttribute('data-slot', to);
      if (!animate || from == null || from === to || !ph.animate) return;
      if ((from === 0 && to === 2) || (from === 2 && to === 0)) {
        // the swap: out to the side, then in. Going forward, the old front phone drops behind the
        // stack straight away, so only the new front phone is ever in front.
        var startZ = from === 0 ? 0 : SLOTS[from].z;
        ph.animate([
          { transform: SLOTS[from].t, zIndex: startZ },
          { transform: SIDE, zIndex: 0, offset: 0.45 },
          { transform: SIDE, zIndex: SLOTS[to].z, offset: 0.5 },
          { transform: SLOTS[to].t, zIndex: SLOTS[to].z }
        ], { duration: 1000, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' });
      } else {
        // a step up or down the stack, after the swapping phone has cleared
        ph.animate([
          { transform: SLOTS[from].t, zIndex: SLOTS[from].z },
          { transform: SLOTS[from].t, zIndex: SLOTS[from].z, offset: 0.35 },
          { transform: SLOTS[to].t, zIndex: SLOTS[to].z }
        ], { duration: 1000, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
      }
    });
  }

  // ── 3. Prototypes ──
  var timers = [];
  var waveTimer = 0;
  var liveWaves = [];
  var clockTimer = 0;

  function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function stopAll() {
    timers.forEach(clearTimeout); timers = [];
    clearInterval(waveTimer); waveTimer = 0; liveWaves = [];
    clearInterval(clockTimer); clockTimer = 0;
  }

  function q(screen, sel) { return screen.querySelector(sel); }
  function setStep(screen, name) { screen.setAttribute('data-step', name); }

  // The tap mark, centred on a control, and the control pressing in.
  function tap(screen, sel, hold) {
    var el = q(screen, sel);
    var ui = q(screen, '.r3-ui');
    var mark = q(screen, '.r3-tap');
    if (!el || !ui || !mark) return;
    var u = ui.getBoundingClientRect(), r = el.getBoundingClientRect();
    var k = u.width / 402 || 1;
    mark.style.left = ((r.left + r.width / 2 - u.left) / k).toFixed(1) + 'px';
    mark.style.top = ((r.top + r.height / 2 - u.top) / k).toFixed(1) + 'px';
    mark.classList.remove('is-on'); void mark.offsetWidth; mark.classList.add('is-on');
    el.classList.add('is-pressed');
    if (!hold) later(180, function () { el.classList.remove('is-pressed'); });
  }

  // Transcript words appear as if spoken.
  function prepType(el) {
    if (!el) return;
    if (!el.firstChild) {
      el.getAttribute('data-type').split(' ').forEach(function (w, i) {
        if (i) el.appendChild(document.createTextNode(' '));
        var s = document.createElement('span');
        s.className = 'w3';
        s.textContent = w;
        el.appendChild(s);
      });
    }
    Array.prototype.forEach.call(el.children, function (s) { s.classList.remove('is-in'); });
  }
  function type(el, ms) {
    if (!el) return;
    var words = Array.prototype.slice.call(el.children);
    words.forEach(function (s, i) { later(ms * i / words.length, function () { s.classList.add('is-in'); }); });
  }

  // Waveforms: bars sized to their row; they move while someone is talking.
  function prepWave(el) {
    if (!el || el.children.length) return;
    var n = Math.max(8, Math.floor((el.clientWidth || 200) / 4.5));
    for (var i = 0; i < n; i++) el.appendChild(document.createElement('b'));
  }
  function wave(el, on) {
    if (!el) return;
    prepWave(el);
    if (on) liveWaves.push(el);
    else {
      liveWaves = liveWaves.filter(function (w) { return w !== el; });
      Array.prototype.forEach.call(el.children, function (b) { b.style.height = ''; });
    }
    if (liveWaves.length && !waveTimer) {
      waveTimer = setInterval(function () {
        liveWaves.forEach(function (w) {
          var max = w.clientHeight || 32;
          Array.prototype.forEach.call(w.children, function (b, i) {
            var env = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.45 + performance.now() / 260));
            b.style.height = Math.max(2, Math.round(max * 0.8 * env * Math.random())) + 'px';
          });
        });
      }, 110);
    }
  }

  // Idea 2: Ester's words, set large and small like kinetic captions.
  var CAPTIONS = [
    ['Your week’s looking', 's'], ['really solid,', 'm'], ['you hit your', 's'], ['protein goal', 'm'],
    ['four days', 'l'], ['in a row!', 'm'], ['Did that feel like', 's'], ['you were pushing', 'm'], ['for it?', 'l']
  ];
  function captions(box, ms) {
    box.innerHTML = '';
    CAPTIONS.forEach(function (c, i) {
      later(ms * i / CAPTIONS.length, function () {
        Array.prototype.forEach.call(box.children, function (old) { old.classList.add('old'); });
        while (box.children.length >= 4) box.removeChild(box.firstChild);
        var s = document.createElement('span');
        s.className = c[1];
        s.textContent = c[0];
        box.appendChild(s);
      });
    });
  }
  function clock(el) {
    var t = 1;
    el.textContent = '0:01';
    clearInterval(clockTimer);
    clockTimer = setInterval(function () { t++; el.textContent = '0:' + (t < 10 ? '0' : '') + t; }, 1000);
  }

  // Each idea's first frame, and its loop.
  var IDEAS = [
    { // 1 — Ask Ester from any screen
      reset: function (s) { setStep(s, 'bar'); prepType(q(s, '.r3-p-talk .r3-transcript')); prepWave(q(s, '.r3-p-talk .r3-wave')); },
      loop: 12800,
      run: function (s) {
        later(1200, function () { tap(s, '.r3-strip .r3-logo'); });
        later(1500, function () { setStep(s, 'open'); });
        later(3700, function () { tap(s, '.r3-orb-btn'); });
        later(4000, function () { setStep(s, 'talk'); wave(q(s, '.r3-p-talk .r3-wave'), true); });
        later(4400, function () { type(q(s, '.r3-p-talk .r3-transcript'), 2200); });
        later(7000, function () { tap(s, '.r3-orb-btn'); });
        later(7300, function () { setStep(s, 'answer'); wave(q(s, '.r3-p-talk .r3-wave'), false); });
        later(9600, function () { tap(s, '[data-tap="swap"]'); });
        later(10000, function () { setStep(s, 'done'); });
      }
    },
    { // 2 — A voicemail that opens into a call
      reset: function (s) {
        setStep(s, 'home');
        q(s, '.r3-captions').innerHTML = '';
        q(s, '.r3-timer').textContent = '0:01';
        prepType(q(s, '.r3-recorder .r3-transcript'));
        prepWave(q(s, '.r3-recorder .r3-wave'));
      },
      loop: 12600,
      run: function (s) {
        later(1000, function () { tap(s, '[data-tap="play"]'); });
        later(1300, function () { setStep(s, 'call'); clock(q(s, '.r3-timer')); });
        later(1900, function () { captions(q(s, '.r3-captions'), 4300); });
        later(6600, function () { setStep(s, 'answer'); wave(q(s, '.r3-recorder .r3-wave'), true); });
        later(6900, function () { type(q(s, '.r3-recorder .r3-transcript'), 2200); });
        later(9300, function () { tap(s, '[data-tap="send"]'); });
        later(9600, function () { setStep(s, 'read'); wave(q(s, '.r3-recorder .r3-wave'), false); });
      }
    },
    { // 3 — Small questions, answered by voice
      reset: function (s) {
        setStep(s, 'home');
        s.removeAttribute('data-added');
        var rec = q(s, '[data-tap="record"]'); if (rec) rec.classList.remove('is-pressed');
        prepType(q(s, '.r3-holdbubble .r3-transcript'));
        prepWave(q(s, '.r3-holdbubble .r3-wave'));
      },
      loop: 11000,
      run: function (s) {
        later(1300, function () { tap(s, '[data-tap="record"]', true); });
        later(1600, function () { setStep(s, 'hold'); wave(q(s, '.r3-holdbubble .r3-wave'), true); });
        later(2000, function () { type(q(s, '.r3-holdbubble .r3-transcript'), 2600); });
        later(5600, function () { tap(s, '.r3-held'); });
        later(5900, function () {
          setStep(s, 'sent');
          q(s, '[data-tap="record"]').classList.remove('is-pressed');
          wave(q(s, '.r3-holdbubble .r3-wave'), false);
        });
      }
    }
  ];

  function screenOf(i) { return phones[i] && phones[i].querySelector('.r3-screen'); }
  function resetAll() { IDEAS.forEach(function (idea, i) { var s = screenOf(i); if (s) idea.reset(s); }); }

  function play(i) {
    stopAll();
    var s = screenOf(i);
    var idea = IDEAS[i];
    if (!s || !idea) return;
    idea.reset(s);
    if (reduce.matches) return; // reduced motion: the first frame only
    (function cycle() {
      idea.run(s);
      later(idea.loop, function () {
        timers = []; // the old timers have all fired
        idea.reset(s);
        later(400, cycle);
      });
    })();
  }

  // ── Keep in step with the layout ──
  function sync(animate) {
    var c = +slide.getAttribute('data-concept') || 0;
    var on = slide.classList.contains('is-current') && !document.hidden;
    if (c !== active) {
      var prev = active;
      active = c;
      tabs.forEach(function (t, i) { t.setAttribute('aria-selected', i === c ? 'true' : 'false'); t.tabIndex = i === c ? 0 : -1; });
      placeStack(c, animate && prev >= 0 && !reduce.matches);
      // the phone leaving the front keeps its frame until it has swung round, then rewinds
      if (prev >= 0) setTimeout(function () { var ps = screenOf(prev); if (ps && prev !== active) IDEAS[prev].reset(ps); }, reduce.matches ? 0 : 1000);
      if (on) play(c);
    }
    if (on !== running) {
      running = on;
      if (on) { play(active); if (!barFrame) barFrame = requestAnimationFrame(drawBars); }
      else { stopAll(); resetAll(); }
    }
    if (!on) drawBars();
  }

  // Arrow keys move between the tabs (standard tablist behaviour).
  slide.querySelector('.reset3-tabs').addEventListener('keydown', function (e) {
    var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    var i = Math.max(0, Math.min(tabs.length - 1, active + d));
    e.preventDefault();
    e.stopPropagation();
    tabs[i].focus();
    tabs[i].click();
  });

  resetAll();
  new MutationObserver(function () { sync(true); }).observe(slide, { attributes: true, attributeFilter: ['data-concept', 'class'] });
  document.addEventListener('visibilitychange', function () { sync(false); });
  // the concept's narration ended or was muted: redraw the bars once
  if (control) new MutationObserver(function () { if (!barFrame) drawBars(); }).observe(control, { attributes: true, attributeFilter: ['data-state'] });
  sync(false);
})();
