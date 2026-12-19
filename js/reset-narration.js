/* Reset case study — auto narration with words bolding in sync.
   One clip per section, "Smashley" voice (ElevenLabs, eleven_v4):
     section 1  audio/reset-narration.mp3
     section 2  audio/reset-narration-2.mp3
     section 3  audio/reset-narration-3a/3b/3c.mp3, one per concept (cut from one generation)
     section 4  audio/reset-narration-4.mp3, the vote prompt
   TRACKS holds the word timings ElevenLabs returned with each clip, in section order (the same
   order as the .narration-audio elements and the [data-narration-root] blocks in reset.html). If you
   regenerate a clip, replace both the file and its list.

   Every [data-narrate] element in a section's "Narrarate this" block is read in document order. Its
   words are matched to that clip's timings one by one. While a line is being read, each word turns
   bold as it is spoken; when the next line starts, the previous one returns to regular. Headings go
   to ExtraBold; the handwritten note (Gochi Hand has no bold) gets a heavier stroke, see
   css/reset.css. A line marked data-bold="false" would be read but never bolded.

   Sections: the clip of the section on screen plays. Moving to another section (js/reset-layout.js
   dispatches "reset:slide") stops the current clip. A section's clip plays the first time the
   section comes on screen (unless narration is muted, which carries over). Once it has been heard,
   in full or in part, coming back does not replay it: the section shows its finished state
   (data-narration="done" on its .reset-slide, which js/reset-cues.js reads) and the control offers
   "Replay". The narration never moves to another section on its own; within a section it asks
   js/reset-layout.js to show the card being read ("reset:group").

   Section 3: each concept is its own narrated part ([data-narration-root data-concept]) and its own
   stop. Its tab label is read first (data-narrate-for="<concept id>" on the label). When a concept's clip ends the page stays on that concept; the visitor moves on. A heard
   concept is marked data-narration="done" on its own block.

   Narration control (Figma 2160:647): plays on load; click to mute, click again to resume.
   Browsers block sound until the visitor interacts with the page, so if autoplay is refused the
   narration starts on the first click, tap or key press anywhere. */
(function () {
  var TRACKS = [
    // Section 1 — audio/reset-narration.mp3
    [
      ['Tasks.', 0, 0.56],
      ['Apply', 0.76, 1.36], ['new', 1.44, 1.6], ['branding', 1.68, 2.08], ['to', 2.16, 2.24],
      ['the', 2.28, 2.32], ['design', 2.52, 2.72], ['system.', 2.8, 3.28],
      ['Flesh', 3.68, 3.92], ['out', 4, 4.16], ['incomplete', 4.24, 4.8], ['features.', 4.88, 5.64],
      ['This', 5.84, 6], ['case', 6.08, 6.24], ['study', 6.4, 6.56], ['will', 6.64, 6.72],
      ['cover', 6.8, 6.96], ['the', 7.04, 7.2], ['AI', 7.28, 7.52], ['chat', 7.6, 7.84],
      ['feature', 7.92, 8.24], ['only.', 8.32, 9],
      ['Challenges.', 9.28, 10],
      ['Fixed', 10.4, 10.72], ['launch', 10.8, 11.12], ['in', 11.2, 11.28], ['three', 11.36, 11.6],
      ['months.', 11.68, 12.36],
      ['Most', 12.56, 12.8], ['screens', 12.88, 13.36], ['mid', 13.44, 13.6], ['development.', 13.68, 14.56]
    ],
    // Section 2 — audio/reset-narration-2.mp3
    [
      ['Ester,', 0, 0.48], ['Reset’s', 0.8, 1.44], ['AI', 1.52, 1.76], ['weight', 1.84, 2], ['loss', 2.08, 2.24],
      ['coach,', 2.32, 2.88], ['was', 2.96, 3.04], ['originally', 3.12, 3.6], ['confined', 3.76, 4.16], ['to', 4.2, 4.24],
      ['a', 4.32, 4.4], ['standalone', 4.56, 4.96], ['chat', 5.04, 5.28], ['interface,', 5.6, 6.16], ['with', 6.24, 6.32],
      ['little', 6.4, 6.56], ['differentiation', 6.64, 7.52], ['from', 7.6, 7.76], ['other', 7.88, 8], ['AI', 8.08, 8.32],
      ['assistants.', 8.52, 9.52], ['Yet', 9.64, 9.76], ['the', 9.84, 9.92], ['effectiveness', 10.12, 10.64], ['of', 10.68, 10.72],
      ['its', 10.8, 10.88], ['coaching', 10.96, 11.44], ['depended', 11.52, 11.84], ['on', 11.92, 12.08], ['how', 12.16, 12.24],
      ['frequently', 12.4, 12.88], ['users', 12.96, 13.28], ['interacted', 13.4, 13.84], ['with', 13.92, 14], ['it.', 14.08, 14.64],
      ['The', 14.72, 14.8], ['challenge', 15.04, 15.28], ['was', 15.36, 15.44], ['to', 15.52, 15.6], ['bring', 15.68, 15.84],
      ['chat', 15.92, 16.24], ['into', 16.36, 16.48], ['the', 16.56, 16.64], ['broader', 16.72, 16.96], ['app', 17.04, 17.2],
      ['experience,', 17.28, 18.24], ['creating', 18.44, 18.64], ['more', 18.72, 18.8], ['opportunities', 18.88, 19.52], ['for', 19.6, 19.68],
      ['Ester', 19.76, 20.08], ['to', 20.16, 20.24], ['learn', 20.32, 20.48], ['about', 20.56, 20.8], ['each', 20.88, 20.96],
      ['user.', 21.04, 21.96], ['Goals', 22.48, 22.56], ['for', 22.64, 22.68], ['the', 22.72, 22.8], ['new', 22.88, 22.96],
      ['experience:', 23.68, 24.24], ['Initiate', 24.48, 24.8], ['conversations', 24.96, 25.64], ['to', 25.68, 25.76], ['gain', 26, 26.08],
      ['user', 26.32, 26.4], ['insights.', 26.64, 27.52], ['Make', 27.68, 27.76], ['speaking', 28, 28.4], ['the', 28.48, 28.56],
      ['primary', 29.04, 29.4], ['interaction.', 29.76, 30.08]
    ],
    // Section 3: each clip is the tab label ("Concept N", from a separate take) + 0.45s + that
    // concept's part of the main take.
    // Section 3, concept 1 — audio/reset-narration-3a.mp3
    [
      ['Concept', 0, 0.446], ['1', 0.48, 0.96], ['Always', 1.5, 1.98], ['within', 2.14, 2.3], ['reach.', 2.38, 3.02],
      ['Make', 3.26, 3.42], ['Ester', 3.5, 3.82], ['accessible', 4.14, 4.46], ['from', 4.54, 4.78], ['any', 4.86, 5.02],
      ['screen', 5.1, 5.5], ['through', 5.66, 5.82], ['an', 5.86, 5.9], ['expandable', 6.1, 6.46], ['voice', 6.54, 6.78],
      ['interface', 6.86, 7.42], ['that', 7.5, 7.58], ['preserves', 7.66, 8.06], ['the', 8.14, 8.22], ['user’s', 8.3, 8.7],
      ['current', 8.86, 9.02], ['context.', 9.34, 10.14]
    ],
    // Section 3, concept 2 — audio/reset-narration-3b.mp3
    [
      ['Concept', 0.17, 0.42], ['2', 0.44, 0.98], ['Ester', 1.63, 1.91], ['voicemails.', 1.99, 3.11], ['Have', 3.23, 3.35],
      ['Ester', 3.43, 3.67], ['initiate', 3.75, 4.23], ['conversations', 4.31, 5.03], ['through', 5.11, 5.27], ['personalized', 5.51, 5.99],
      ['voice', 6.11, 6.23], ['messages,', 6.31, 7.11], ['turning', 7.19, 7.43], ['traditional', 7.63, 7.83], ['chat', 7.99, 8.31],
      ['into', 8.39, 8.55], ['a', 8.63, 8.71], ['call-like', 8.79, 9.19], ['experience.', 9.55, 10.39]
    ],
    // Section 3, concept 3 — audio/reset-narration-3c.mp3
    [
      ['Concept', 0.05, 0.45], ['3', 0.61, 1.14], ['Small', 1.75, 1.99], ['questions,', 2.07, 2.87], ['easy', 2.95, 3.19],
      ['answers.', 3.27, 4.23], ['Surface', 4.31, 4.63], ['contextual', 4.71, 5.27], ['questions', 5.35, 5.83], ['throughout', 5.95, 6.15],
      ['the', 6.23, 6.31], ['app,', 6.47, 6.87], ['capturing', 6.95, 7.43], ['insights', 7.55, 7.83], ['about', 7.91, 8.07],
      ['users', 8.15, 8.63], ['through', 8.75, 8.87], ['quick', 8.99, 9.11], ['voice', 9.19, 9.35], ['responses.', 9.43, 10.31]
    ],
    // Section 4, the vote prompt — audio/reset-narration-4.mp3
    [
      ['Just', 0, 0.24], ['for', 0.32, 0.4], ['fun,', 0.48, 1.12], ['which', 1.2, 1.44], ['concept', 1.64, 1.84],
      ['would', 1.92, 2], ['you', 2.08, 2.16], ['have', 2.24, 2.32], ['picked?', 2.48, 3.12], ['Cast', 3.28, 3.44],
      ['your', 3.48, 3.52], ['vote,', 3.6, 4], ['and', 4.12, 4.24], ['see', 4.32, 4.4], ['how', 4.52, 4.64],
      ['other', 4.72, 4.8], ['visitors', 4.88, 5.28], ['voted.', 5.36, 6]
    ]
  ];

  var roots = Array.prototype.slice.call(document.querySelectorAll('[data-narration-root]'));
  var audios = Array.prototype.slice.call(document.querySelectorAll('.narration-audio'));
  var button = document.querySelector('.narration-control');
  if (!roots.length || !audios.length || !button) return;
  var label = button.querySelector('.narration-label');
  var GROUPS = '.reset-group, .reset2-card'; // the cards a mobile carousel can show

  // ── Per section: split each narrated line into word spans and attach timings ──
  var sections = roots.map(function (root, si) {
    var words = TRACKS[si] || [];
    var wi = 0;
    var groups = Array.prototype.slice.call(root.querySelectorAll(GROUPS));
    var lines = [];
    // Lines read before the block's own: elements elsewhere that point at it (section 3's tab labels).
    var before = root.id ? Array.prototype.slice.call(document.querySelectorAll('[data-narrate-for="' + root.id + '"]')) : [];
    before.concat(Array.prototype.slice.call(root.querySelectorAll('[data-narrate]'))).forEach(function (el) {
      var line = { el: el, words: [], bold: el.getAttribute('data-bold') !== 'false', group: el.closest(GROUPS) };
      wrapWords(el);
      lines.push(line);
      function wrapWords(node0) {
        Array.prototype.slice.call(node0.childNodes).forEach(function (node) {
          if (node.nodeType === 1) { wrapWords(node); return; }
          if (node.nodeType !== 3 || !node.nodeValue.trim()) return;
          var frag = document.createDocumentFragment();
          node.nodeValue.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var span = document.createElement('span');
            span.className = 'w';
            span.textContent = part;
            var t = words[wi++] || [part, Infinity, Infinity];
            line.words.push({ el: span, start: t[1], end: t[2] });
            frag.appendChild(span);
          });
          node.parentNode.replaceChild(frag, node);
        });
      }
    });
    lines.forEach(function (line, i) {
      var first = line.words[0];
      var next = lines[i + 1] && lines[i + 1].words[0];
      line.start = first ? first.start : 0;
      line.end = next ? next.start : Infinity; // a line stays "current" until the next one begins
    });
    // A narrated part is a whole section, or one of section 3's concepts (data-concept).
    var concept = root.hasAttribute('data-concept') ? +root.getAttribute('data-concept') : null;
    var slide = root.closest('.reset-slide');
    return { index: si, root: root, audio: audios[si], lines: lines, groups: groups, group: groups[0] || null,
             slide: slide, concept: concept, doneEl: concept == null ? slide : root, heard: false };
  });
  var slideEls = Array.prototype.slice.call(document.querySelectorAll('.reset-slide'));

  var sec = sections[0]; // the section on screen

  // ── Sync loop: bold spoken words of the current line ──
  var currentLine = null;
  var raf = 0;

  function render() {
    var t = sec.audio ? sec.audio.currentTime : 0;
    var live = state === 'narrating';
    var line = null;
    if (live) {
      for (var i = 0; i < sec.lines.length; i++) {
        if (t >= sec.lines[i].start && t < sec.lines[i].end) { line = sec.lines[i]; break; }
      }
    }
    if (currentLine && currentLine !== line) setBold(currentLine, -1);
    if (line && line.bold) setBold(line, t);
    currentLine = line;
    if (line && line.group && line.group !== sec.group) showGroup(sec, line.group);
  }
  function setBold(line, t) {
    line.words.forEach(function (w) { w.el.classList.toggle('is-spoken', t >= w.start); });
  }
  function loop() {
    render();
    raf = state === 'narrating' ? requestAnimationFrame(loop) : 0;
  }

  // ── The card being read: on mobile js/reset-layout.js slides the carousel to it ──
  function showGroup(s, group) {
    s.group = group;
    var e;
    try { e = new CustomEvent('reset:group', { detail: { slide: s.index, index: s.groups.indexOf(group) } }); }
    catch (err) { return; }
    document.dispatchEvent(e);
  }

  // ── Narration control states ──
  // narrating: playing (bars loop) · muted: "Narration off" · waiting: autoplay blocked, starts on first interaction
  // ended: finished, click to hear it again
  var state = 'narrating';
  function setState(s) {
    state = s;
    button.setAttribute('data-state', s === 'muted' ? 'muted' : s === 'narrating' ? 'narrating' : 'idle');
    label.textContent = s === 'muted' ? 'Narration off' : s === 'ended' ? 'Replay' : 'Narrating';
    button.setAttribute('aria-label',
      s === 'muted' ? 'Turn narration on' :
      s === 'ended' ? 'Replay narration' :
      s === 'waiting' ? 'Start narration' : 'Mute narration');
    if (s === 'narrating') { if (!raf) raf = requestAnimationFrame(loop); }
    else render(); // clears bolding
  }

  // Heard sections show their finished state until Replay.
  function markHeard(s, heard) {
    s.heard = heard;
    if (!s.doneEl) return;
    if (heard) s.doneEl.setAttribute('data-narration', 'done');
    else s.doneEl.removeAttribute('data-narration');
  }

  // A section's clip starts a moment after it slides in (the slide takes 0.8s in css/reset.css),
  // so the voice doesn't cut in while the page is still moving.
  var START_DELAY = 1400;
  var startTimer = 0;
  var CONCEPT_DELAY = 1000; // a concept change within section 3 (the phone stack turns, 0.9s)
  function playSoon(ms) {
    clearTimeout(startTimer);
    startTimer = setTimeout(function () { startTimer = 0; if (state !== 'muted') play(); }, ms);
  }

  function play() {
    clearTimeout(startTimer); startTimer = 0;
    if (!sec.audio) return;
    if (sec.heard) { sec.audio.currentTime = 0; markHeard(sec, false); } // Replay
    var p = sec.audio.play();
    if (p && p.catch) {
      var playing = sec;
      p.then(function () { if (playing === sec) setState('narrating'); })
       .catch(function (err) {
         if (playing !== sec || (err && err.name === 'AbortError')) return; // replaced by another section's clip
         setState('waiting'); armFirstGesture();
       });
    } else {
      setState('narrating');
    }
  }

  var armed = false;
  function armFirstGesture() {
    if (armed) return;
    armed = true;
    var events = ['pointerdown', 'keydown', 'touchend'];
    function start(e) {
      events.forEach(function (n) { document.removeEventListener(n, start, true); });
      armed = false;
      if (state !== 'waiting') return;
      if (e.target && e.target.closest && e.target.closest('.narration-control')) return; // the button handles it
      play();
    }
    events.forEach(function (n) { document.addEventListener(n, start, true); });
  }

  button.addEventListener('click', function () {
    if (state === 'narrating') { clearTimeout(startTimer); startTimer = 0; sec.audio.pause(); setState('muted'); }
    else if (state === 'ended') { sec.audio.currentTime = 0; play(); }
    else { play(); } // muted or waiting → resume where it left off
  });

  sections.forEach(function (s) {
    if (!s.audio) return;
    s.audio.addEventListener('ended', function () {
      if (s !== sec) return;
      markHeard(s, true);
      setState('ended');
      if (s.groups[0]) showGroup(s, s.groups[0]);
    });
  });

  // ── Another section (or another of section 3's concepts) came on screen ──
  // First visit: its clip plays from the start (unless muted). Already heard: no replay; it shows
  // its finished state and the control offers "Replay".
  document.addEventListener('reset:slide', function (e) {
    var d = e.detail || {};
    var slideEl = slideEls[d.index];
    var next = null;
    sections.forEach(function (s) {
      if (s.slide === slideEl && (s.concept == null || s.concept === (d.card > 0 ? d.card : 0))) next = next || s;
    });
    if (!next || next === sec) return;
    var sameSlide = next.slide === sec.slide;
    clearTimeout(startTimer); startTimer = 0;
    if (sec.audio) {
      if (sec.audio.currentTime > 0 || state === 'ended') markHeard(sec, true); // left mid-clip counts as heard
      sec.audio.pause();
      sec.audio.currentTime = 0;
    }
    if (currentLine) { setBold(currentLine, -1); currentLine = null; }
    sec = next;
    sec.group = null; // the first line read moves the carousel to its card
    if (state === 'muted') { render(); return; } // stays muted; clicking plays this section's clip
    if (sec.heard) { setState('ended'); return; }
    playSoon(sameSlide ? CONCEPT_DELAY : START_DELAY);
  });

  play();
})();
