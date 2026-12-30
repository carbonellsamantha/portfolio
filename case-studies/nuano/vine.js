/* The riso home's vine: every leaf is its own piece on a spring. A soft breeze travels along it, the cursor and the scroll
   stir the leaves they pass, a click sends a puff outward, and arriving at the section sends one big gust through.
   Same numbers as riso-gl/src/template.html (vineStep) and the same dot printer as its gl.js (printDots). */
const VINES = (() => {
  const VINE = {"W":3091,"H":932,"leaves":[{"a":[0,748,239,205],"x":2629,"y":11,"p":[2750,201],"c":[2733,126],"s":21361},{"a":[362,955,143,122],"x":123,"y":44,"p":[254,59],"c":[196,109],"s":5018},{"a":[1841,748,195,164],"x":900,"y":84,"p":[1029,234],"c":[995,178],"s":11584},{"a":[783,504,223,233],"x":1283,"y":113,"p":[1372,337],"c":[1391,244],"s":29079},{"a":[1288,0,196,280],"x":0,"y":123,"p":[154,216],"c":[84,259],"s":27508},{"a":[450,748,216,201],"x":2481,"y":149,"p":[2608,336],"c":[2589,259],"s":21941},{"a":[1637,748,202,169],"x":2264,"y":230,"p":[2431,368],"c":[2373,313],"s":16813},{"a":[542,504,239,234],"x":126,"y":247,"p":[357,379],"c":[256,355],"s":26092},{"a":[242,955,118,123],"x":1190,"y":282,"p":[1270,392],"c":[1240,347],"s":4440},{"a":[0,504,314,242],"x":1420,"y":222,"p":[1507,456],"c":[1572,346],"s":38377},{"a":[1391,748,244,172],"x":807,"y":285,"p":[1039,386],"c":[941,368],"s":18773},{"a":[675,0,293,444],"x":2798,"y":91,"p":[2809,494],"c":[2957,299],"s":73042},{"a":[1577,504,241,223],"x":2082,"y":296,"p":[2161,507],"c":[2207,422],"s":22431},{"a":[970,0,316,368],"x":1689,"y":158,"p":[1889,520],"c":[1841,346],"s":39220},{"a":[0,0,426,502],"x":469,"y":62,"p":[887,284],"c":[644,318],"s":90320},{"a":[782,748,204,193],"x":1908,"y":427,"p":[1967,608],"c":[2002,534],"s":16900},{"a":[1231,748,158,179],"x":1720,"y":447,"p":[1820,606],"c":[1796,543],"s":14571},{"a":[1259,504,125,227],"x":0,"y":426,"p":[124,504],"c":[52,527],"s":17421},{"a":[507,955,106,92],"x":418,"y":492,"p":[512,509],"c":[469,537],"s":3379},{"a":[316,504,224,237],"x":701,"y":417,"p":[922,532],"c":[829,539],"s":24359},{"a":[1008,504,249,231],"x":1269,"y":388,"p":[1493,510],"c":[1383,518],"s":27427},{"a":[1386,504,189,226],"x":1055,"y":464,"p":[1241,535],"c":[1147,567],"s":25609},{"a":[1486,0,318,269],"x":2250,"y":407,"p":[2537,474],"c":[2415,549],"s":42999},{"a":[988,748,241,189],"x":2537,"y":508,"p":[2566,562],"c":[2660,613],"s":23165},{"a":[0,955,240,160],"x":1219,"y":559,"p":[1455,617],"c":[1317,643],"s":18786},{"a":[241,748,207,204],"x":2103,"y":584,"p":[2125,655],"c":[2200,695],"s":25431},{"a":[1806,0,203,263],"x":1443,"y":555,"p":[1516,562],"c":[1548,704],"s":23143},{"a":[668,748,112,196],"x":1981,"y":682,"p":[2015,691],"c":[2037,769],"s":11825},{"a":[428,0,245,456],"x":2846,"y":469,"p":[2954,533],"c":[2987,710],"s":66782},{"a":[0,1118,244,203],"x":2838,"y":91,"p":[2870,218],"c":[2949,184],"s":30880,"whole":1},{"a":[246,1118,143,287],"x":2820,"y":224,"p":[2880,312],"c":[2886,383],"s":20309,"whole":1},{"a":[392,1118,238,238],"x":2845,"y":690,"p":[2977,713],"c":[2957,797],"s":37564,"whole":1},{"a":[632,1118,203,233],"x":0,"y":123,"p":[125,338],"c":[103,250],"s":26484,"whole":1},{"a":[838,1118,233,259],"x":2958,"y":414,"p":[3108,464],"c":[3076,533],"s":25764,"whole":1},{"a":[1074,1118,175,196],"x":2936,"y":262,"p":[2990,387],"c":[3030,351],"s":10740,"whole":1}],"pairs":[[1,6],[1,12],[4,10],[5,8],[7,13],[10,14],[11,20],[12,29],[13,23],[14,16],[14,17],[15,20],[21,25],[21,27],[23,24],[25,27]]};
  const box = $('#more .vine'), W = VINE.W, H = VINE.H, ART = 1857, ZOOM = 1.3;      // ART: the strip's width on the 1440 design; ZOOM: print the dots a little finer
  const UV = () => narrow() ? U * 320 / 560 : U;                                      // phones: the vine is 320 high in the user's layout, not 560
  const PITCH = 381.8 * 10.45 / 800 * 1.03 * W / ART;                                // the riso home's one dot size, in strip pixels
  const rand = (a, b) => a + Math.random() * (b - a), ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const V = { on: false, vis: false, hist: [], sweeps: [], lr: null, vs: 0, lsy: scrollY, art: {}, w: 0, still: false };
  const cv = document.createElement('canvas'), x = cv.getContext('2d');
  V.leaves = VINE.leaves.map(L => {
    const dx = L.c[0] - L.p[0], dy = L.c[1] - L.p[1], len = Math.max(30, Math.hypot(dx, dy)), K = rand(24, 34) * Math.sqrt(140 / Math.max(70, len));
    return { ...L, ux: dx / len, uy: dy / len, phi: Math.atan2(dy, dx), K, C: 2 * .24 * Math.sqrt(K), g: clamp(Math.sqrt(26000 / L.s), .55, 1.5) * rand(.85, 1.15), th: 0, w: 0, ph: rand(0, 6.28), ph2: rand(0, 6.28) };
  });
  const shown = V.leaves.filter(L => L.whole || (L.x > 1 && L.x + L.a[2] < W - 1));  // leaves sliced by the artwork's edge are left out; whole ones cover the join

  /* smooth shades in, round ink dots out: orange at 45 degrees, purple at 15 */
  let G;
  function print(im, turn) {
    if (!G) {
      const c = document.createElement('canvas'), gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) return null;
      const S = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
      gl.attachShader(p, S(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main(){ v=vec2(a.x,1.-a.y); gl_Position=vec4(a*2.-1.,0.,1.); }'));
      gl.attachShader(p, S(gl.FRAGMENT_SHADER, `precision highp float; varying vec2 v; uniform sampler2D t; uniform vec2 uS; uniform float uP,uR; uniform vec3 uC;
        void main(){ float c=texture2D(t,v).a, q=min(c,.97), k=min(q,1.-q), m=k*(1.57-1.14*k); m=q<.5?m:1.-m;
          float s=sin(uR), o=cos(uR); vec2 g=mat2(o,-s,s,o)*(v*uS)*6.28318/uP; float peak=.5+.25*(cos(g.x)+cos(g.y)), aa=1.7/uP;
          float d=max(smoothstep(-aa,aa,m-(1.-peak))*smoothstep(.01,.05,c),smoothstep(.96,.99,c)); gl_FragColor=vec4(uC*d,d); }`));
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      G = { c, gl, u: n => gl.getUniformLocation(p, n) };
    }
    const { c, gl, u } = G, w = c.width = Math.round(im.naturalWidth * 2 * ZOOM), h = c.height = Math.round(im.naturalHeight * 2 * ZOOM), t = gl.createTexture();
    gl.viewport(0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    gl.uniform2f(u('uS'), w, h); gl.uniform1f(u('uP'), PITCH * ZOOM); gl.uniform1f(u('uR'), turn * Math.PI / 180); gl.uniform3f(u('uC'), ...(turn === 45 ? [.976, .341, .110] : [.459, .027, .463]));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(c, 0, 0); gl.deleteTexture(t); return o;
  }
  /* the shades load when the page gets near its end. Only when they can't be printed (no WebGL) is the flat picture of the vine fetched */
  const flat = () => box.classList.add('flat');
  function load() {
    Promise.all(['stem', 'leaves'].flatMap(n => ['orange', 'purple'].map(k => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok([n + k, im, k]); im.onerror = no; im.src = `img/tone-vine-${n}-${k}.webp`; }))))
      .then(all => { for (const [n, im, k] of all) if (!(V.art[n] = print(im, k === 'orange' ? 45 : 15))) return flat(); G.gl.getExtension('WEBGL_lose_context')?.loseContext(); G = null; box.appendChild(cv); V.on = true; draw(); box.classList.add('live'); }).catch(flat);
  }
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load(); } }, { rootMargin: '1800px' }); near.observe(box);
  new IntersectionObserver(([e]) => { V.vis = e.isIntersecting; }, { rootMargin: '60px' }).observe($('#more'));

  function size() {   // a bit wider than the window, so the tilt never reaches an end; centred like the flat print
    const w = innerWidth * 1.36, k = Math.min(Math.min(2, devicePixelRatio || 1), 4096 / w), cw = Math.round(w * k), ch = Math.round(560 * UV() * k);
    if (cv.width === cw && cv.height === ch) return; cv.width = cw; cv.height = ch; Object.assign(cv.style, { width: w + 'px', height: 560 * UV() + 'px', marginLeft: -w / 2 + 'px' }); V.s = ART * UV() * k / W; V.half = w / 2 / UV() * W / ART;
  }
  function draw() {
    size(); const s = V.s, L0 = W / 2 - V.half, R0 = W / 2 + V.half, laps = []; for (let o = Math.floor(L0 / W); o * W < R0; o++) laps.push(o * W);
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
    ['orange', 'purple'].forEach((ink, ci) => {
      const st = V.art['stem' + ink], A = V.art['leaves' + ink];
      for (const o of laps) { x.setTransform(s, 0, 0, s, (o - L0) * s, 0); x.drawImage(st, 0, 0, W, H); }
      for (const o of laps) for (const L of shown) {
        const [ax, ay, aw, ah] = L.a; if (L.x + o > R0 + 60 || L.x + aw + o < L0 - 60) continue;
        x.setTransform(s, 0, 0, s, (o - L0 + L.p[0]) * s, L.p[1] * s); x.rotate(L.th + (ci ? L.w * .012 : 0) + L.phi); x.scale(1, 1 - Math.min(.12, Math.abs(L.th) * .8)); x.rotate(-L.phi);   // a leaf catching the wind gets a little narrower
        x.drawImage(A, ax * ZOOM, ay * ZOOM, aw * ZOOM, ah * ZOOM, L.x - L.p[0], L.y - L.p[1], aw, ah);
      }
    });
  }
  /* where the cursor is on the strip; the strip repeats, so a leaf looks at the nearest copy of it */
  const layer = () => ZL.find(l => l.e === box);
  function local(X, Y) { const [a, b] = narrow() || reduce ? (r => [X - r.left, Y - r.top])(box.getBoundingClientRect()) : unproject(layer(), X, Y); return [(a - box.offsetWidth / 2) / UV() * W / ART + W / 2, b / UV() * W / ART]; }
  const wrap = d => d - W * Math.round(d / W);

  function burst(X, Y) {
    if (!V.on || !V.vis || reduce) return; const [px, py] = local(X, Y);
    for (const L of V.leaves) { const dx = wrap(L.c[0] - px), dy = L.c[1] - py, d = Math.hypot(dx, dy); if (d > 520) continue; const f = (1 - d / 520) ** 2; L.w += (L.ux * dy - L.uy * dx) / (d || 1) * f * L.g * 2.4; }
  }
  addEventListener('pointerdown', e => EDGE.out(e.clientX, e.clientY) || burst(e.clientX, e.clientY), { passive: true });

  function step(dt, now) {
    if (!V.on || !V.vis) { V.lsy = scrollY; return; } if (reduce) { if (V.w !== innerWidth) { V.w = innerWidth; draw(); } return; }
    dt = Math.min(dt, .033); const t = now / 1000, h = V.hist;
    if (P.inside && M.x > -8e3 && !EDGE.out(M.x, M.y)) {   // the cursor's path, so its gust reaches far leaves a moment later
      const [px, py] = local(M.x, M.y), l = h[h.length - 1];
      if (!l || now - l.t > 8) { let vx = 0, vy = 0; if (l) { const q = (now - l.t) / 1000; vx = l.vx + ((px - l.x) / q - l.vx) * .5; vy = l.vy + ((py - l.y) / q - l.vy) * .5; } h.push({ t: now, x: px, y: py, vx, vy }); while (h.length && now - h[0].t > 600) h.shift(); }
    } else h.length = 0;
    const sv = (scrollY - V.lsy) / Math.max(dt, 1e-3); V.lsy = scrollY; V.vs += (clamp(sv, -4000, 4000) - V.vs) * .12;   // scrolling moves air too
    const gust = .65 + .35 * Math.sin(t * .21) + .2 * Math.sin(t * .53 + 1.3), r = $('#more').getBoundingClientRect().top / innerHeight;
    if (V.lr !== null && (V.lr - .55) * (r - .55) < 0) V.sweeps.push({ t0: now, dir: r < V.lr ? 1 : -1 }); V.lr = r;
    const SW = W + 900, DUR = 1900; V.sweeps = V.sweeps.filter(w => now - w.t0 < DUR + 1800);
    const l = h[h.length - 1];
    for (const L of V.leaves) {
      const base = (.013 * Math.sin(t * .85 - L.c[0] * .0024 + L.ph) + .007 * Math.sin(t * 1.9 - L.c[0] * .004 + L.ph2)) * gust;
      let F = -L.K * (L.th - base) - L.C * L.w;
      if (l) {
        const d0 = Math.hypot(wrap(L.c[0] - l.x), L.c[1] - l.y);
        if (d0 < 760) { const tt = now - d0 / 2.4; let s = l; for (let i = h.length - 1; i >= 0; i--) if (h[i].t <= tt) { s = h[i]; break; } const d = Math.hypot(wrap(L.c[0] - s.x), L.c[1] - s.y); if (d < 600) F += (L.ux * s.vy - L.uy * s.vx) * .0066 * (1 - d / 600) ** 2 * L.g; }
      }
      F += L.ux * V.vs * .0011 * L.g;
      for (const w of V.sweeps) {
        const e = ease(clamp((now - w.t0) / DUR)), front = w.dir > 0 ? -450 + e * SW : W + 450 - e * SW, ahead = (L.c[0] - front) * w.dir, band = Math.exp(-((ahead / 420) ** 2));
        const behind = ahead < 0 ? Math.exp(ahead / 1100) * Math.max(0, 1 - (now - w.t0 - DUR * .4) / (DUR + 1400)) : 0, S = 10 * L.g * (band + behind * .35 * (.6 + .4 * Math.sin(t * 8 + L.ph)));
        F += L.ux * -.35 * S - L.uy * w.dir * S;
      }
      L.w += F * dt;
    }
    const pairs = VINE.pairs.map(([a, b]) => [V.leaves[a - 1], V.leaves[b - 1]]).filter(([a, b]) => a && b);
    for (const [A, B] of pairs) { const c = (B.th - A.th) * 30 * dt; A.w += c; B.w -= c; }
    for (const L of V.leaves) L.th = clamp(L.th + L.w * dt, -.28, .28);
    for (const [A, B] of pairs) { const d = B.th - A.th; if (Math.abs(d) > .021) { const c = (Math.abs(d) - .021) / 2 * Math.sign(d); A.th += c; B.th -= c; const m = (A.w + B.w) / 2; A.w += (m - A.w) * .5; B.w += (m - B.w) * .5; } }   // leaves that touch never pull apart
    draw();
  }
  return { step, V };
})();
