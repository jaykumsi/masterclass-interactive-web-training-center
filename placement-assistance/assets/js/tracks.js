/* =============================================================================
   SOFT-SKILLS TRACKS: track-bar progress + animated canvas background
     body.pa-track-comm  red     "voice ripples"   dotted circles pulse out like speech
     body.pa-track-job   yellow  "honeycomb"       hexagons light up as a wave builds
     body.pa-track-int   green   "prism field"     a low-poly triangle surface lit by the cursor
     overview (no track)         "constellation"   all three shapes drifting together
   Respects prefers-reduced-motion (draws one still frame) and pauses in hidden tabs.
   ============================================================================= */
(function () {
  'use strict';
  const body = document.body;

  /* ---------- track bar: progress rings + finished steps ---------- */
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const planDone = spec => {
    const [slug, n] = spec.split(':');
    const saved = read('pa-plan:' + slug) || [];
    return [Math.min(saved.filter(Boolean).length, +n), +n];
  };
  function refresh() {
    document.querySelectorAll('.trk-tab[data-plans]').forEach(tab => {
      let done = 0, total = 0;
      tab.dataset.plans.split(',').filter(Boolean).forEach(s => { const [d, t] = planDone(s); done += d; total += t; });
      const pct = total ? Math.round(done / total * 100) : 0;
      tab.style.setProperty('--p', pct);
      const em = tab.querySelector('.trk-pct em');
      if (em) em.textContent = pct + '%';
      tab.setAttribute('aria-label', `${tab.querySelector('b').textContent}: ${pct}% of action-plan steps done`);
    });
    document.querySelectorAll('.trk-step[data-plan]').forEach(a => {
      const [d, t] = planDone(a.dataset.plan);
      a.classList.toggle('done', t > 0 && d >= t && !a.classList.contains('on'));
    });
  }
  refresh();
  document.addEventListener('change', e => { if (e.target.closest && e.target.closest('.pa-check')) setTimeout(refresh, 0); });
  const cur = document.querySelector('.trk-step.on');
  if (cur) { const strip = cur.closest('.trk-steps'); strip.scrollLeft = cur.offsetLeft - strip.clientWidth / 2 + cur.clientWidth / 2; }

  /* ---------- canvas ---------- */
  const cv = document.querySelector('canvas.trk-bg');
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dark = body.classList.contains('se-glass');
  const mode = ['comm', 'job', 'int'].find(m => body.classList.contains('pa-track-' + m)) || 'all';
  const RGB = { comm: '220,38,38', comm2: '244,63,94', job: '202,138,4', job2: '250,204,21', int: '22,163,74', int2: '74,222,128', all: '249,115,22' };
  const boost = dark ? 1.6 : 1;      // the dark glass page needs brighter strokes
  const TAU = Math.PI * 2;
  let W = 0, H = 0;
  const ptr = { x: -9999, y: -9999, on: false };
  const rgba = (c, a) => `rgba(${c},${Math.max(0, Math.min(1, a * boost)).toFixed(3)})`;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* --- Communication: voice ripples (dotted circles) --- */
  function commScene() {
    let emit = [], rings = [], lastPtr = 0;
    function dotted(x, y, r, col, a, rot, gap, size) {
      if (r <= 0 || a <= 0.004) return;
      const n = Math.max(6, Math.floor(TAU * r / gap));
      ctx.fillStyle = rgba(col, a);
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const ang = rot + i / n * TAU, px = x + Math.cos(ang) * r, py = y + Math.sin(ang) * r;
        ctx.moveTo(px + size, py); ctx.arc(px, py, size, 0, TAU);
      }
      ctx.fill();
    }
    const spawn = (x, y, max, speed, r0 = 4) => rings.push({ x, y, r: r0, max, speed, col: Math.random() < .55 ? RGB.comm : RGB.comm2, rot: rand(0, TAU), gap: rand(11, 16) });
    return {
      init() {
        const pts = [[.08, .2], [.93, .16], [.88, .84], [.12, .8], [.52, .55]];
        emit = pts.map(([x, y], i) => ({ bx: x * W, by: y * H, x: x * W, y: y * H, ph: i * 1.7, next: i * .6 }));
        rings = [];
      },
      tap(x, y) { for (let k = 0; k < 3; k++) spawn(x, y, 260, 120, -k * 26); },
      frame(t, dt) {
        ctx.clearRect(0, 0, W, H);
        const maxR = Math.max(W, H) * .36;
        emit.forEach(e => {
          e.x = e.bx + Math.sin(t * .3 + e.ph) * 34; e.y = e.by + Math.cos(t * .24 + e.ph) * 26;
          if (t > e.next) { spawn(e.x, e.y, maxR, 44); e.next = t + rand(2.2, 3.4); }
          dotted(e.x, e.y, 16, RGB.comm, .38, t * .7, 6, 1.6);
          dotted(e.x, e.y, 30, RGB.comm2, .24, -t * .45, 8, 1.6);
          ctx.fillStyle = rgba(RGB.comm, .45); ctx.beginPath(); ctx.arc(e.x, e.y, 3.2, 0, TAU); ctx.fill();
        });
        if (ptr.on && t - lastPtr > .45) { spawn(ptr.x, ptr.y, 150, 80); lastPtr = t; }
        rings = rings.filter(r => r.r < r.max);
        rings.forEach(r => {
          r.r += r.speed * dt;
          const life = 1 - r.r / r.max;
          dotted(r.x, r.y, r.r, r.col, life * .5, r.rot + t * .06, r.gap, 1.1 + life * 1.5);
        });
      }
    };
  }

  /* --- Job Readiness: honeycomb that lights up --- */
  function jobScene() {
    const S = 30;
    let cells = [], grid = null;
    function hex(p, x, y, s) {
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 3 * i - Math.PI / 6, px = x + s * Math.cos(a), py = y + s * Math.sin(a);
        i ? p.lineTo(px, py) : p.moveTo(px, py);
      }
      p.closePath();
    }
    return {
      init() {
        const w = Math.sqrt(3) * S, h = 1.5 * S;
        cells = []; grid = new Path2D();
        for (let row = -1; row * h < H + S * 2; row++) {
          for (let x = (row & 1 ? w / 2 : 0) - w; x < W + w; x += w) {
            const y = row * h;
            cells.push({ x, y, e: 0 });
            hex(grid, x, y, S - 1.5);
          }
        }
      },
      tap(x, y) {
        cells.forEach(c => { const d = Math.hypot(c.x - x, c.y - y); if (d < 220) c.boom = d / 600; });
      },
      frame(t, dt) {
        ctx.clearRect(0, 0, W, H);
        ctx.lineWidth = 1; ctx.strokeStyle = rgba(RGB.job, .13); ctx.stroke(grid);
        const span = W + H * .6 + 500, band = (t * 170) % span - 250;
        const decay = Math.pow(.3, dt);
        if (Math.random() < dt * 7 && cells.length) cells[(Math.random() * cells.length) | 0].e = 1;
        for (const c of cells) {
          const d = c.x + c.y * .6 - band;
          if (d > -30 && d < 30) c.e = Math.max(c.e, .7);
          if (c.boom !== undefined) { c.boom -= dt; if (c.boom <= 0) { c.e = 1; c.boom = undefined; } }
          if (ptr.on) {
            const dx = c.x - ptr.x, dy = c.y - ptr.y, dd = dx * dx + dy * dy;
            if (dd < 150 * 150) c.e = Math.max(c.e, 1 - Math.sqrt(dd) / 150);
          }
          c.e *= decay;
          if (c.e < .03) continue;
          const p = new Path2D();
          hex(p, c.x, c.y, (S - 5) * (.55 + .45 * c.e));
          ctx.fillStyle = rgba(RGB.job2, c.e * .32); ctx.fill(p);
          ctx.lineWidth = 1.6; ctx.strokeStyle = rgba(RGB.job, c.e * .75); ctx.stroke(p);
        }
      }
    };
  }

  /* --- Interview Prep: low-poly prism field + floating triangles --- */
  function intScene() {
    const G = 92;
    let verts = [], tris = [], cols = 0, floaters = [];
    return {
      init() {
        cols = Math.ceil(W / G) + 3; const rows = Math.ceil(H / (G * .866)) + 3;
        verts = []; tris = [];
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          verts.push({ bx: (c - 1) * G + (r & 1 ? G / 2 : 0) + rand(-16, 16), by: (r - 1) * G * .866 + rand(-12, 12), ph: rand(0, TAU), x: 0, y: 0, z: 0 });
        }
        const id = (r, c) => r * cols + c;
        for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
          if (r & 1) { tris.push([id(r, c), id(r + 1, c + 1), id(r + 1, c)], [id(r, c), id(r, c + 1), id(r + 1, c + 1)]); }
          else { tris.push([id(r, c), id(r, c + 1), id(r + 1, c)], [id(r, c + 1), id(r + 1, c + 1), id(r + 1, c)]); }
        }
        floaters = Array.from({ length: Math.round(W * H / 90000) + 6 }, () => ({ x: rand(0, W), y: rand(0, H), s: rand(8, 30), rot: rand(0, TAU), vr: rand(-.5, .5), vy: rand(8, 22) }));
      },
      tap(x, y) { for (let k = 0; k < 6; k++) floaters.push({ x, y, s: rand(8, 20), rot: rand(0, TAU), vr: rand(-2, 2), vy: rand(40, 90), vx: rand(-60, 60), life: 2.2 }); },
      frame(t, dt) {
        ctx.clearRect(0, 0, W, H);
        for (const v of verts) {
          v.x = v.bx + Math.sin(t * .5 + v.ph) * 8;
          v.y = v.by + Math.cos(t * .42 + v.ph * 1.3) * 8;
          v.z = Math.sin(v.bx * .006 + t * .6) * Math.cos(v.by * .008 - t * .45) * 46;
        }
        const lx = ptr.on ? ptr.x : W * (.5 + .38 * Math.cos(t * .17)), ly = ptr.on ? ptr.y : H * (.45 + .3 * Math.sin(t * .23)), lz = 260;
        const edges = new Path2D();
        for (const [a, b, c] of tris) {
          const A = verts[a], B = verts[b], C = verts[c];
          const ux = B.x - A.x, uy = B.y - A.y, uz = B.z - A.z, vx = C.x - A.x, vy = C.y - A.y, vz = C.z - A.z;
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
          if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const nl = Math.hypot(nx, ny, nz) || 1;
          const cx = (A.x + B.x + C.x) / 3, cy = (A.y + B.y + C.y) / 3, cz = (A.z + B.z + C.z) / 3;
          const dx = lx - cx, dy = ly - cy, dz = lz - cz, dl = Math.hypot(dx, dy, dz);
          const lam = Math.max(0, (nx * dx + ny * dy + nz * dz) / (nl * dl));
          const fall = 1 / (1 + (dx * dx + dy * dy) / (420 * 420));
          const a1 = .025 + .26 * Math.pow(lam, 6) * fall;
          ctx.fillStyle = rgba(lam > .985 && fall > .6 ? RGB.int2 : RGB.int, a1);
          ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.closePath(); ctx.fill();
          edges.moveTo(A.x, A.y); edges.lineTo(B.x, B.y); edges.lineTo(C.x, C.y); edges.closePath();
        }
        ctx.lineWidth = 1; ctx.strokeStyle = rgba(RGB.int, .09); ctx.stroke(edges);
        floaters = floaters.filter(f => f.life === undefined || f.life > 0);
        for (const f of floaters) {
          f.y -= f.vy * dt; f.x += (f.vx || 0) * dt; f.rot += f.vr * dt;
          if (f.life !== undefined) f.life -= dt;
          if (f.y < -40) { f.y = H + 40; f.x = rand(0, W); }
          const a = f.life !== undefined ? Math.min(1, f.life) * .55 : .28;
          ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
          ctx.beginPath(); ctx.moveTo(0, -f.s); ctx.lineTo(f.s * .866, f.s * .5); ctx.lineTo(-f.s * .866, f.s * .5); ctx.closePath();
          ctx.lineWidth = 1.5; ctx.strokeStyle = rgba(RGB.int, a); ctx.stroke();
          ctx.restore();
        }
      }
    };
  }

  /* --- Overview: constellation of all three shapes --- */
  function allScene() {
    let items = [];
    const cols = [RGB.comm, RGB.job, RGB.int];
    function shape(it, a) {
      ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot);
      ctx.strokeStyle = ctx.fillStyle = rgba(cols[it.k], a); ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (it.k === 0) { const n = Math.floor(TAU * it.s / 7); for (let i = 0; i < n; i++) { const g = i / n * TAU; ctx.moveTo(Math.cos(g) * it.s + 1.4, Math.sin(g) * it.s); ctx.arc(Math.cos(g) * it.s, Math.sin(g) * it.s, 1.4, 0, TAU); } ctx.fill(); }
      else if (it.k === 1) { for (let i = 0; i < 6; i++) { const g = Math.PI / 3 * i; i ? ctx.lineTo(Math.cos(g) * it.s, Math.sin(g) * it.s) : ctx.moveTo(it.s, 0); } ctx.closePath(); ctx.stroke(); }
      else { ctx.moveTo(0, -it.s); ctx.lineTo(it.s * .866, it.s * .5); ctx.lineTo(-it.s * .866, it.s * .5); ctx.closePath(); ctx.stroke(); }
      ctx.restore();
    }
    return {
      init() {
        items = Array.from({ length: Math.round(W * H / 26000) + 10 }, (_, i) => ({ k: i % 3, x: rand(0, W), y: rand(0, H), vx: rand(-14, 14), vy: rand(-14, 14), s: rand(10, 26), rot: rand(0, TAU), vr: rand(-.4, .4) }));
      },
      tap(x, y) { items.forEach(it => { const dx = it.x - x, dy = it.y - y, d = Math.hypot(dx, dy) || 1; if (d < 260) { it.vx += dx / d * 120; it.vy += dy / d * 120; } }); },
      frame(t, dt) {
        ctx.clearRect(0, 0, W, H);
        for (const it of items) {
          if (ptr.on) { const dx = it.x - ptr.x, dy = it.y - ptr.y, d2 = dx * dx + dy * dy; if (d2 < 140 * 140) { const d = Math.sqrt(d2) || 1; it.vx += dx / d * 40 * dt; it.vy += dy / d * 40 * dt; } }
          const sp = Math.hypot(it.vx, it.vy); if (sp > 18) { it.vx *= .985; it.vy *= .985; }
          it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
          if (it.x < -30) it.x = W + 30; if (it.x > W + 30) it.x = -30; if (it.y < -30) it.y = H + 30; if (it.y > H + 30) it.y = -30;
        }
        ctx.lineWidth = 1;
        for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
          const a = items[i], b = items[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 150) { ctx.strokeStyle = rgba(RGB.all, (1 - d / 150) * .14); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        items.forEach(it => shape(it, .38));
      }
    };
  }

  const scene = { comm: commScene, job: jobScene, int: intScene, all: allScene }[mode]();

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scene.init();
    if (reduce) { for (let i = 0; i < 120; i++) scene.frame(i / 30, 1 / 30); }
  }
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
  resize();
  if (reduce) return;

  window.addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = e.pointerType === 'mouse'; }, { passive: true });
  document.addEventListener('pointerleave', () => { ptr.on = false; });
  window.addEventListener('blur', () => { ptr.on = false; });
  window.addEventListener('pointerdown', e => { if (scene.tap && !e.target.closest('a,button,input,label,select,textarea,summary')) scene.tap(e.clientX, e.clientY); }, { passive: true });

  let raf = 0, last = performance.now(), t = 0;
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    scene.frame(t, dt);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); }
  });
})();
