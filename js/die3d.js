/* ==========================================================================
   LIGHTERS & LOTTERY — the House die
   A tiny canvas-rendered dodecahedron with twenty outcomes.
   No dependencies. No respect for geometry. The House is not liable.
   ========================================================================== */
(function () {
  'use strict';

  const PHI = (1 + Math.sqrt(5)) / 2;
  const INV_PHI = 1 / PHI;
  const SIGNS = [-1, 1];

  /* ------------------------------------------------------------------ */
  /*  Vector chores                                                      */
  /* ------------------------------------------------------------------ */
  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function sub(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }

  function vscale(v, n) {
    return [v[0] * n, v[1] * n, v[2] * n];
  }

  function norm(v) {
    const len = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / len, v[1] / len, v[2] / len];
  }

  /* ------------------------------------------------------------------ */
  /*  A dodecahedron: 20 vertices, 12 pentagonal faces.                  */
  /* ------------------------------------------------------------------ */
  const rawVerts = [];
  SIGNS.forEach((a) => SIGNS.forEach((b) => SIGNS.forEach((c) => {
    rawVerts.push([a, b, c]);
  })));
  SIGNS.forEach((a) => SIGNS.forEach((b) => {
    rawVerts.push([0, a * INV_PHI, b * PHI]);
    rawVerts.push([a * INV_PHI, b * PHI, 0]);
    rawVerts.push([a * PHI, 0, b * INV_PHI]);
  }));
  const VERTS = rawVerts.map(norm);

  /* Face normals are the twelve vertices of an icosahedron. */
  const rawNormals = [];
  SIGNS.forEach((a) => SIGNS.forEach((b) => {
    rawNormals.push([0, a, b * PHI]);
    rawNormals.push([a, b * PHI, 0]);
    rawNormals.push([a * PHI, 0, b]);
  }));
  const NORMALS = rawNormals.map(norm);

  const FACES = NORMALS.map((normal) => {
    const chosen = VERTS.map((v, i) => ({ i: i, d: dot(v, normal) }))
      .sort((a, b) => b.d - a.d)
      .slice(0, 5);

    const first = VERTS[chosen[0].i];
    const u = norm(sub(first, vscale(normal, dot(first, normal))));
    const w = cross(normal, u);

    chosen.sort((a, b) => {
      const va = sub(VERTS[a.i], vscale(normal, dot(VERTS[a.i], normal)));
      const vb = sub(VERTS[b.i], vscale(normal, dot(VERTS[b.i], normal)));
      return Math.atan2(dot(va, w), dot(va, u)) - Math.atan2(dot(vb, w), dot(vb, u));
    });

    const indices = chosen.map((item) => item.i);
    const a = VERTS[indices[0]];
    const b = VERTS[indices[1]];
    const c = VERTS[indices[2]];
    const faceNormal = cross(sub(b, a), sub(c, a));
    if (dot(faceNormal, normal) < 0) indices.reverse();

    return { normal: normal, indices: indices };
  });

  /* ------------------------------------------------------------------ */
  /*  Canvas plumbing                                                    */
  /* ------------------------------------------------------------------ */
  const controllers = new WeakMap();

  function makeLabels() {
    const pool = [];
    for (let i = 1; i <= 20; i++) pool.push(i);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    return pool.slice(0, FACES.length);
  }

  function fit(canvas) {
    let ctrl = controllers.get(canvas);
    if (!ctrl) {
      ctrl = {
        canvas: canvas,
        ctx: canvas.getContext('2d'),
        w: 0,
        h: 0,
        dpr: 0,
        labels: makeLabels(),
        raf: 0
      };
      controllers.set(canvas, ctrl);
    }

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    if (ctrl.w !== w || ctrl.h !== h || ctrl.dpr !== dpr) {
      ctrl.w = w;
      ctrl.h = h;
      ctrl.dpr = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (ctrl.ctx) ctrl.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return ctrl;
  }

  function stop(ctrl) {
    if (ctrl && ctrl.raf) {
      window.cancelAnimationFrame(ctrl.raf);
      ctrl.raf = 0;
    }
  }

  function prefersReduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function frontIndex(rx, ry, rz) {
    let best = 0;
    let bestZ = -2;
    FACES.forEach((face, index) => {
      const n = rotate(face.normal, rx, ry, rz);
      if (n[2] > bestZ) {
        bestZ = n[2];
        best = index;
      }
    });
    return best;
  }

  function rotate(v, rx, ry, rz) {
    const cx = Math.cos(rx);
    const sx = Math.sin(rx);
    const cy = Math.cos(ry);
    const sy = Math.sin(ry);
    const cz = Math.cos(rz);
    const sz = Math.sin(rz);

    const y1 = v[1] * cx - v[2] * sx;
    const z1 = v[1] * sx + v[2] * cx;
    const x2 = v[0] * cy + z1 * sy;
    const z2 = -v[0] * sy + z1 * cy;
    return [
      x2 * cz - y1 * sz,
      x2 * sz + y1 * cz,
      z2
    ];
  }

  /* ------------------------------------------------------------------ */
  /*  Draw one frame                                                     */
  /* ------------------------------------------------------------------ */
  function render(canvas, view) {
    const ctrl = fit(canvas);
    const ctx = ctrl.ctx;
    if (!ctx) return;

    const w = ctrl.w;
    const h = ctrl.h;
    ctx.clearRect(0, 0, w, h);

    const glow = view.mode === 'settle' ? '255, 200, 61'
      : view.mode === 'spin' ? '38, 224, 255'
        : '255, 46, 136';

    const bg = ctx.createRadialGradient(w / 2, h * 0.5, w * 0.03, w / 2, h * 0.5, w * 0.54);
    bg.addColorStop(0, 'rgba(' + glow + ', 0.16)');
    bg.addColorStop(0.55, 'rgba(' + glow + ', 0.045)');
    bg.addColorStop(1, 'rgba(' + glow + ', 0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const centerX = w / 2;
    const centerY = h / 2;
    const radius = Math.min(w, h) * 0.34;
    const camera = 3.4;
    const light = norm([-0.42, 0.55, 1]);

    const points = VERTS.map((v) => {
      const p = rotate(v, view.rx, view.ry, view.rz);
      const persp = camera / (camera - p[2]);
      return {
        x: centerX + p[0] * persp * radius,
        y: centerY - p[1] * persp * radius,
        z: p[2]
      };
    });

    const visible = [];
    FACES.forEach((face, index) => {
      const n = rotate(face.normal, view.rx, view.ry, view.rz);
      if (n[2] <= 0.015) return;
      const pts = face.indices.map((i) => points[i]);
      const z = pts.reduce((sum, p) => sum + p.z, 0) / pts.length;
      visible.push({ face: face, index: index, n: n, pts: pts, z: z });
    });
    visible.sort((a, b) => a.z - b.z);
    if (!visible.length) return;

    let front = visible[0];
    visible.forEach((item) => {
      if (item.n[2] > front.n[2]) front = item;
    });

    visible.forEach((item) => {
      const lambert = Math.max(0, dot(item.n, light));
      const lit = 0.24 + 0.76 * lambert;
      const isFront = item === front;

      const r = Math.round(48 + 72 * lit);
      const g = Math.round(20 + 42 * lit);
      const b = Math.round(74 + 118 * lit);

      ctx.beginPath();
      item.pts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
      ctx.fill();

      ctx.save();
      ctx.shadowColor = isFront ? 'rgba(255, 200, 61, 0.9)' : 'rgba(255, 46, 136, 0.55)';
      ctx.shadowBlur = isFront ? 16 : 7;
      ctx.lineWidth = isFront ? 2.2 : 1;
      ctx.strokeStyle = isFront ? 'rgba(255, 216, 107, 0.95)' : 'rgba(255, 46, 136, 0.72)';
      ctx.stroke();
      ctx.restore();
    });

    visible.forEach((item) => {
      const label = view.labels[item.index];
      if (label == null) return;

      let tx = 0;
      let ty = 0;
      item.pts.forEach((p) => {
        tx += p.x;
        ty += p.y;
      });
      tx /= item.pts.length;
      ty /= item.pts.length;

      let spread = 0;
      item.pts.forEach((p) => {
        spread += Math.hypot(p.x - tx, p.y - ty);
      });
      spread /= item.pts.length;

      const size = Math.max(7, Math.min(17, spread * 0.5));
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '400 ' + size + 'px Bungee, "Arial Black", sans-serif';
      ctx.globalAlpha = item === front ? 0.55 : 0.3;
      ctx.fillStyle = 'rgba(255, 239, 210, 0.9)';
      ctx.fillText(String(label), tx, ty);
      ctx.restore();
    });

    drawBadge(ctx, w, h, view);
  }

  function drawBadge(ctx, w, h, view) {
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) * 0.195;
    const idle = view.mode === 'idle';
    const accent = view.mode === 'settle' ? '255, 200, 61'
      : view.mode === 'spin' ? '38, 224, 255'
        : '255, 46, 136';

    ctx.save();
    ctx.shadowColor = 'rgba(' + accent + ', 0.85)';
    ctx.shadowBlur = idle ? 10 : 20;

    const disc = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.08, cx, cy, r);
    disc.addColorStop(0, 'rgba(42, 18, 66, 0.96)');
    disc.addColorStop(1, 'rgba(9, 3, 16, 0.94)');
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = disc;
    ctx.fill();

    ctx.lineWidth = Math.max(1.4, r * 0.07);
    ctx.strokeStyle = 'rgba(' + accent + ', ' + (idle ? 0.55 : 0.95) + ')';
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let size = idle ? r * 0.95 : r * 1.15;
    const font = (px) => '400 ' + px + 'px Bungee, "Arial Black", sans-serif';
    ctx.font = font(size);
    const text = String(view.display);
    const maxWidth = r * 1.45;
    const width = ctx.measureText(text).width;
    if (width > maxWidth) {
      size = size * (maxWidth / width);
      ctx.font = font(size);
    }
    ctx.fillStyle = idle ? 'rgba(255, 225, 154, 0.62)' : '#ffe19a';
    ctx.shadowColor = 'rgba(255, 200, 61, 0.95)';
    ctx.shadowBlur = idle ? 6 : 16;
    ctx.fillText(text, cx, cy + r * 0.04);
    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /*  Public moves                                                       */
  /* ------------------------------------------------------------------ */
  function idle(canvas) {
    if (!canvas) return;
    const ctrl = fit(canvas);
    stop(ctrl);
    ctrl.labels = makeLabels();

    if (prefersReduced()) {
      render(canvas, {
        rx: 0.4,
        ry: 0.6,
        rz: -0.1,
        display: '?',
        labels: ctrl.labels,
        mode: 'idle'
      });
      return;
    }

    const start = window.performance.now();
    function frame(now) {
      if (!canvas.isConnected) {
        ctrl.raf = 0;
        return;
      }
      const t = (now - start) / 1000;
      render(canvas, {
        rx: 0.4 + Math.sin(t * 0.7) * 0.12,
        ry: 0.45 + t * 0.35,
        rz: -0.1 + Math.sin(t * 0.45) * 0.08,
        display: '?',
        labels: ctrl.labels,
        mode: 'idle'
      });
      ctrl.raf = window.requestAnimationFrame(frame);
    }
    ctrl.raf = window.requestAnimationFrame(frame);
  }

  function spin(canvas, target, options) {
    if (!canvas) return Promise.resolve();
    const ctrl = fit(canvas);
    stop(ctrl);
    ctrl.labels = makeLabels();

    const opts = options || {};
    const duration = prefersReduced() ? 0 : Math.max(160, opts.duration || 940);
    const start = window.performance.now();

    const startRx = 0.35 + Math.random() * 0.3;
    const startRy = 0.4 + Math.random() * 0.4;
    const spinX = 5.5 + Math.random() * 2.5;
    const spinY = 8 + Math.random() * 3;
    const spinZ = 1.5 + Math.random() * 1.5;

    return new Promise((resolve) => {
      function frame(now) {
        if (!canvas.isConnected) {
          ctrl.raf = 0;
          resolve();
          return;
        }

        const raw = duration <= 0 ? 1 : Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - raw, 3);
        const flash = 1 + (Math.floor(now / 72) % 20);

        render(canvas, {
          rx: startRx + spinX * eased,
          ry: startRy + spinY * eased,
          rz: spinZ * eased,
          display: raw > 0.82 ? target : flash,
          labels: ctrl.labels,
          mode: raw >= 1 ? 'settle' : 'spin'
        });

        if (raw < 1) {
          ctrl.raf = window.requestAnimationFrame(frame);
        } else {
          ctrl.raf = 0;
          resolve();
        }
      }
      ctrl.raf = window.requestAnimationFrame(frame);
    });
  }

  function settle(canvas, value) {
    if (!canvas) return;
    const ctrl = fit(canvas);
    stop(ctrl);
    ctrl.labels = makeLabels();
    const rx = 0.32;
    const ry = 0.55;
    const rz = -0.06;
    ctrl.labels[frontIndex(rx, ry, rz)] = value;
    render(canvas, {
      rx: rx,
      ry: ry,
      rz: rz,
      display: value,
      labels: ctrl.labels,
      mode: 'settle'
    });
  }

  window.Die3D = {
    idle: idle,
    spin: spin,
    settle: settle
  };
})();
