/* Reset case study — section 2 visual follows the narration.

   The clip's clock (audio/reset-narration-2.mp3) drives a "camera" over the visual: it pans and
   zooms to parts of the phones, lights them up (the rest of that screen dims) and draws on
   circles and arrows, each at the moment its words are spoken. Times below come from the word
   timings in js/reset-narration.js (section 2).

   State at any moment is worked out from the cue list, so seeking, muting and Replay all land in the
   right place. Once the section's narration has been heard (js/reset-narration.js marks the section
   data-narration="done"), the visual shows its finished state: the last cue, the wide shot.

   Each cue is a whole state: when the next one starts, whatever the last one lit, drew or dimmed
   goes away. Cue fields:
     fit   parts to frame: 'wide' (the whole stage) or a list of phones / [data-cue] / [data-mark]
           names; names missing from a stage are skipped
     zoom  most the camera may zoom for this framing   pad  room around the framed parts (stage px)
     lit   [data-cue] parts to spotlight               dim / lift  phone to step back / bring forward
     draw  [data-mark] marks to draw on */
(function () {
  var CUES = [
    { at: 0,    fit: 'wide' },
    // "confined": zoom to the Ester tab and circle it
    { at: 3.4,  fit: ['ester-tab'], pad: 70, zoom: 2.6, draw: ['circle'] },
    // "to a standalone chat interface": the chat it opened
    { at: 4.6,  fit: ['ester-tab', 'b'], pad: 24, zoom: 1.6, dim: 'a', lift: 'b', draw: ['connector'] },
    // "with little differentiation": the stock greeting
    { at: 6.2,  fit: ['greeting'], pad: 40, zoom: 2.4, lit: ['greeting'], dim: 'a' },
    // "from other AI assistants": the stock composer and keyboard
    { at: 7.6,  fit: ['composer', 'keyboard'], pad: 18, zoom: 2, lit: ['composer', 'keyboard'], dim: 'a' },
    // "Yet the effectiveness…": wide shot, hold
    { at: 9.6,  fit: 'wide' },
    // "bring chat into the broader app experience": back to the Ester tab, circled
    { at: 16.3, fit: ['ester-tab'], pad: 70, zoom: 2.6, draw: ['circle'] },
    // "Goals for the new experience"
    { at: 22.3, fit: 'wide' },
    // "Initiate conversations…": today Ester only waits, "Ask me anything"
    { at: 24.2, fit: ['greeting'], pad: 40, zoom: 2.8, lit: ['greeting'], dim: 'a' },
    // "Make speaking the primary interaction": typing is the primary interaction today
    { at: 27.4, fit: ['composer', 'keyboard'], pad: 18, zoom: 2.4, lit: ['composer', 'keyboard'], dim: 'a' },
    // end
    { at: 30.3, fit: 'wide' }
  ];
  var SECTION = 1; // index of section 2 among the .reset-slide sections and .narration-audio clips

  var slide = document.querySelectorAll('.reset-slide')[SECTION];
  var audio = document.querySelectorAll('.narration-audio')[SECTION];
  var visual = slide && slide.querySelector('.reset2-visual');
  if (!slide || !audio || !visual) return;
  var stages = Array.prototype.slice.call(visual.querySelectorAll('.reset2-stage'));

  // The mobile stage gets copies of the desktop phones (one set of markup to maintain).
  var desktop = visual.querySelector('.reset2-stage--desktop');
  Array.prototype.forEach.call(visual.querySelectorAll('[data-copy-of]'), function (slot) {
    var src = desktop.querySelector('.r2-phone[data-phone="' + slot.getAttribute('data-copy-of') + '"]');
    if (src) slot.innerHTML = src.innerHTML;
  });

  // ── State at time t ──
  function stateAt(t) {
    var c = { fit: 'wide' };
    for (var i = 0; i < CUES.length && CUES[i].at <= t; i++) c = CUES[i];
    return { fit: c.fit, pad: c.pad || 0, zoom: c.zoom || 1, lit: c.lit || [], dim: c.dim || null, lift: c.lift || null, draw: c.draw || [] };
  }

  function find(stage, name) {
    if (name === 'a' || name === 'b') return stage.querySelector('.r2-phone[data-phone="' + name + '"]');
    return stage.querySelector('[data-cue="' + name + '"], [data-mark="' + name + '"]');
  }

  // Frame the named parts: their bounds, measured in stage coordinates whatever the camera is doing.
  function camera(stage, st) {
    var cam = stage.querySelector('.r2-cam');
    var W = stage.offsetWidth, H = stage.offsetHeight;
    if (st.fit === 'wide') { cam.style.transform = 'translate(0px, 0px) scale(1)'; return; }
    var cr = cam.getBoundingClientRect();
    var unit = cr.width / W; // screen px per stage px, camera zoom included
    if (!unit) return;
    var box = null;
    st.fit.forEach(function (name) {
      var el = find(stage, name);
      if (!el) return;
      var r = el.getBoundingClientRect();
      var b = { l: (r.left - cr.left) / unit, t: (r.top - cr.top) / unit, r: (r.right - cr.left) / unit, b: (r.bottom - cr.top) / unit };
      box = box ? { l: Math.min(box.l, b.l), t: Math.min(box.t, b.t), r: Math.max(box.r, b.r), b: Math.max(box.b, b.b) } : b;
    });
    if (!box) { cam.style.transform = 'translate(0px, 0px) scale(1)'; return; }
    var w = box.r - box.l + st.pad * 2, h = box.b - box.t + st.pad * 2;
    var k = Math.max(1, Math.min(st.zoom, W / w, H / h));
    var cx = (box.l + box.r) / 2, cy = (box.t + box.b) / 2;
    // keep the stage edges from coming into view
    var tx = Math.min(0, Math.max(W - W * k, W / 2 - cx * k));
    var ty = Math.min(0, Math.max(H - H * k, H / 2 - cy * k));
    cam.style.transform = 'translate(' + tx.toFixed(2) + 'px, ' + ty.toFixed(2) + 'px) scale(' + k.toFixed(4) + ')';
  }

  function apply(st) {
    stages.forEach(function (stage) {
      Array.prototype.forEach.call(stage.querySelectorAll('[data-cue]'), function (el) {
        el.classList.toggle('is-lit', st.lit.indexOf(el.getAttribute('data-cue')) !== -1);
      });
      Array.prototype.forEach.call(stage.querySelectorAll('.r2-screen'), function (scr) {
        scr.classList.toggle('has-lit', !!scr.querySelector('[data-cue].is-lit'));
      });
      Array.prototype.forEach.call(stage.querySelectorAll('.r2-phone'), function (ph) {
        var id = ph.getAttribute('data-phone');
        ph.classList.toggle('is-dim', st.dim === id);
        ph.classList.toggle('is-lift', st.lift === id);
      });
      Array.prototype.forEach.call(stage.querySelectorAll('[data-mark]'), function (m) {
        m.classList.toggle('is-drawn', st.draw.indexOf(m.getAttribute('data-mark')) !== -1);
      });
      if (stage.offsetParent !== null) camera(stage, st); // only the stage on show
    });
  }

  // ── Follow the clip ──
  var lastKey = '';
  var raf = 0;
  function now() {
    if (slide.getAttribute('data-narration') === 'done') return Infinity;
    return audio.currentTime || 0;
  }
  function tick(force) {
    var t = now();
    var key = '';
    for (var i = 0; i < CUES.length; i++) if (CUES[i].at <= t) key = i;
    key += '|' + (t === Infinity ? 'done' : '');
    if (force === true || key !== lastKey) { lastKey = key; apply(stateAt(t)); }
  }
  function loop() {
    tick();
    raf = !audio.paused ? requestAnimationFrame(loop) : 0;
  }
  function start() { if (!raf) raf = requestAnimationFrame(loop); }
  audio.addEventListener('play', start);
  audio.addEventListener('playing', start);
  ['pause', 'seeked', 'ended', 'emptied'].forEach(function (n) { audio.addEventListener(n, function () { tick(); }); });
  if (window.MutationObserver) {
    new MutationObserver(function () { tick(); }).observe(slide, { attributes: true, attributeFilter: ['data-narration'] });
  }
  // a new layout (resize, breakpoint) needs the framing measured again
  var queued = false;
  function reframe() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; tick(true); });
  }
  window.addEventListener('resize', reframe);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reframe);
  tick(true);
})();
