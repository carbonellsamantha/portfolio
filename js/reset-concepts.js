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
  var startTimer = 0;   // the new front phone's prototype starts once it has landed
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
  var SIDE = 'translate(345px, 40px) rotate(9deg) scale(0.7)'; // where a phone swings out to: the right, away from the copy
  var SWAP_MS = 1000;
  function slotOf(idea, c) { return ((idea - c) % 3 + 3) % 3; }

  function placeStack(c, animate) {
    phones.forEach(function (ph) {
      var idea = +ph.getAttribute('data-idea');
      var from = ph.hasAttribute('data-slot') ? +ph.getAttribute('data-slot') : null;
      var to = slotOf(idea, c);
      ph.setAttribute('data-slot', to);
      if (!animate || from == null || from === to || !ph.animate) return;
      var OUT = 'cubic-bezier(0.3, 0, 0.2, 1)', IN = 'cubic-bezier(0.32, 0.72, 0, 1)';
      if (from === 0 && to === 2) {
        // going forward: the front phone stays on top while it slides out to the side, clear of
        // the stack; only then does it drop behind and tuck in at the back
        ph.animate([
          { transform: SLOTS[0].t, zIndex: 5, easing: OUT },
          { transform: SIDE, zIndex: 5, offset: 0.45 },
          { transform: SIDE, zIndex: 0, offset: 0.46, easing: IN },
          { transform: SLOTS[2].t, zIndex: 0 }
        ], { duration: SWAP_MS * 1.3 });
      } else if (from === 2 && to === 0) {
        // going back: the back phone slides out behind the stack, then comes round on top to the front
        ph.animate([
          { transform: SLOTS[2].t, zIndex: 0, easing: OUT },
          { transform: SIDE, zIndex: 0, offset: 0.45 },
          { transform: SIDE, zIndex: 5, offset: 0.46, easing: IN },
          { transform: SLOTS[0].t, zIndex: 5 }
        ], { duration: SWAP_MS * 1.3 });
      } else {
        // the others step up (or down) one place once the swapping phone is out of the way
        ph.animate([
          { transform: SLOTS[from].t, zIndex: SLOTS[from].z },
          { transform: SLOTS[from].t, zIndex: SLOTS[from].z, offset: 0.4, easing: IN },
          { transform: SLOTS[to].t, zIndex: SLOTS[from].z }
        ], { duration: SWAP_MS * 1.3 });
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
    stopTalk();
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

  // Idea 2: Ester talks while the captions play, like the Ester call prototype. On every syllable the
  // head tips up from its back corner (the mouth opening off the legs) and the nose swells and pushes
  // out; each word starts with a small nod and the nose hops. Timed to the same caption schedule.
  var talkRaf = 0;
  var talkParts = null;
  function syllables(w) {
    var m = w.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '').match(/[aeiouy]+/g);
    return Math.max(1, m ? m.length : 1);
  }
  function stopTalk() {
    cancelAnimationFrame(talkRaf); talkRaf = 0;
    if (talkParts) { talkParts.head.style.transform = ''; talkParts.nose.style.transform = ''; talkParts = null; }
  }
  function talk(screen, ms) {
    stopTalk();
    var head = q(screen, '.r3-e-head'), nose = q(screen, '.r3-e-nose');
    if (!head || !nose || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    talkParts = { head: head, nose: nose };
    // word list with start times and lengths: each caption gets an equal slot, split by word length
    var words = [], slot = ms / CAPTIONS.length;
    CAPTIONS.forEach(function (c, i) {
      var ws = c[0].split(' '), total = 0;
      ws.forEach(function (w) { total += w.length + 2; });
      var t = i * slot;
      ws.forEach(function (w, k) {
        var d = slot * 0.92 * (w.length + 2) / total;
        words.push({ t: t, d: d, n: syllables(w), big: c[1] === 'l' ? 1.2 : c[1] === 'm' ? 1 : 0.8, seed: i * 7 + k });
        t += d;
      });
    });
    var t0 = performance.now(), mouth = 0;
    (function frame(now) {
      var el = now - t0, m = 0, nod = 0, hop = 0;
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (el < w.t) break;
        var since = el - w.t;
        if (since < 420) { nod = Math.max(nod, Math.exp(-since / 140) * w.big); hop = Math.max(hop, Math.sin(Math.PI * Math.min(1, since / 300)) * w.big); }
        var p = since / (w.d * 0.9);
        if (p >= 0 && p < 1) {
          var x = p * w.n, f = x - Math.floor(x);
          var amp = 0.6 + 0.4 * Math.abs(Math.sin((Math.floor(x) + 1) * 12.9898 + w.seed * 78.233));
          m = Math.pow(Math.sin(Math.PI * f), 0.55) * amp * w.big;
        }
      }
      mouth += (m - mouth) * 0.55;                        // a touch of smoothing so it reads as clay, not a flicker
      head.style.transform = 'rotate(' + (-(mouth * 13 + nod * 2.5)).toFixed(2) + 'deg)';
      nose.style.transform = 'translate(' + (mouth * 6).toFixed(2) + 'px,' + (-mouth * 3 - hop * 5).toFixed(2) + 'px) scale(' + (1 + mouth * 0.32).toFixed(3) + ')';
      if (el < ms + 400) talkRaf = requestAnimationFrame(frame);
      else { head.style.transform = ''; nose.style.transform = ''; talkRaf = 0; }
    })(t0);
  }
  function clock(el) {
    var t = 1;
    el.textContent = '0:01';
    clearInterval(clockTimer);
    clockTimer = setInterval(function () { t++; el.textContent = '0:' + (t < 10 ? '0' : '') + t; }, 1000);
  }


  // Idea 1: picking "Swap". The chosen option lifts with a light ring, the other one fades back,
  // and its button fills green and shows a check (GSAP, transforms and opacity only).
  var pickTl = null;
  var PICK_PARTS = '.r3-option, .r3-option--pick, .r3-swap--pick, .r3-swap-a, .r3-swap-b, .r3-swap-b .r3-ic';
  function resetPick(s) {
    if (pickTl) { pickTl.kill(); pickTl = null; }
    if (window.gsap) {
      gsap.set(s.querySelectorAll(PICK_PARTS), { clearProps: 'all' });
      s.querySelector('.r3-option--pick').style.removeProperty('--ring');
    }
  }
  function pick(s) {
    var g = window.gsap;
    var card = q(s, '.r3-option--pick'), btn = q(s, '.r3-swap--pick');
    var other = Array.prototype.filter.call(s.querySelectorAll('.r3-option'), function (o) { return o !== card; });
    if (!g || !card || !btn) return;
    if (pickTl) pickTl.kill();
    pickTl = g.timeline({ defaults: { ease: 'power3.out' } })
      .to(btn, { scale: 0.88, duration: 0.12, ease: 'power2.in' })
      .to(btn, { scale: 1, duration: 0.5, ease: 'back.out(3)' })
      .to(btn, { backgroundColor: '#2e9e5b', borderColor: '#2e9e5b', duration: 0.25 }, '<')
      .to(q(s, '.r3-swap-a'), { yPercent: -120, opacity: 0, duration: 0.25 }, '<')
      .fromTo(q(s, '.r3-swap-b'), { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.35 }, '<0.05')
      .fromTo(q(s, '.r3-swap-b .r3-ic'), { scale: 0, rotation: -45 }, { scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(4)' }, '<0.1')
      .to(card, { scale: 1.04, backgroundColor: 'rgba(255, 255, 255, 0.18)', duration: 0.45 }, 0.1)
      .fromTo(card, { '--ring': 0 }, { '--ring': 1, duration: 0.3 }, 0.1)
      .to(other, { opacity: 0.3, scale: 0.97, duration: 0.45 }, 0.1)
      .to(card, { scale: 1.02, duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: 1 }, '>');
  }

  // Each idea's first frame, and its loop.
  var IDEAS = [
    { // 1 — Ask Ester from any screen
      reset: function (s) { setStep(s, 'bar'); resetPick(s); prepType(q(s, '.r3-p-talk .r3-transcript')); prepWave(q(s, '.r3-p-talk .r3-wave')); },
      loop: 15500,
      run: function (s) {
        later(1200, function () { tap(s, '.r3-strip .r3-logo'); });
        later(1500, function () { setStep(s, 'open'); });
        later(3700, function () { tap(s, '.r3-orb-btn'); });
        later(4000, function () { setStep(s, 'talk'); wave(q(s, '.r3-p-talk .r3-wave'), true); });
        later(4400, function () { type(q(s, '.r3-p-talk .r3-transcript'), 2200); });
        later(7000, function () { tap(s, '.r3-orb-btn'); });
        later(7300, function () { setStep(s, 'answer'); wave(q(s, '.r3-p-talk .r3-wave'), false); });
        later(9400, function () { tap(s, '[data-tap="swap"]'); pick(s); }); // the choice, made very clear
        later(11300, function () { setStep(s, 'done'); });          // 5. shrink to the snackbar
        later(13900, function () { setStep(s, 'bar'); });           // 6. back to the thin bar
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
        later(1900, function () { captions(q(s, '.r3-captions'), 4300); talk(s, 4300); });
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
      var moving = animate && prev >= 0 && !reduce.matches;
      placeStack(c, moving);
      // the phone leaving the front keeps its frame until it has swung round, then rewinds; the new
      // front phone starts its prototype once it has landed
      if (prev >= 0) setTimeout(function () { var ps = screenOf(prev); if (ps && prev !== active) IDEAS[prev].reset(ps); }, moving ? SWAP_MS * 1.3 : 0);
      stopAll();
      var s0 = screenOf(c); if (s0) IDEAS[c].reset(s0);
      clearTimeout(startTimer);
      if (on) startTimer = setTimeout(function () { if (active === c && running) play(c); }, moving ? SWAP_MS * 1.2 : 0);
    }
    if (on !== running) {
      running = on;
      if (on) { play(active); if (!barFrame) barFrame = requestAnimationFrame(drawBars); }
      else { clearTimeout(startTimer); stopAll(); resetAll(); }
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
