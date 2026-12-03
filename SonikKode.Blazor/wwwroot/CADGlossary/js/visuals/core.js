// Animated HTML5 canvas diagrams used by every term page.
// Usage in markup:   <cad-visual scene="electronics/schematic"></cad-visual>
// Each scene is a function (g, t) that draws one frame. t runs from 0 to 1 and loops.
// The function returns the caption shown under the drawing.
(() => {
  const W = 720, H = 400, TAU = Math.PI * 2;
  const scenes = {};

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const seg = (t, a, b) => ease((t - a) / (b - a));           // 0..1 progress between times a and b
  const lerp = (a, b, k) => a + (b - a) * k;
  const wave = t => 0.5 - 0.5 * Math.cos(t * TAU);            // 0 -> 1 -> 0

  const light = { bg: '#f8fafc', ink: '#1c2330', mute: '#7a8499', grid: '#e3e8f0', blue: '#2f7fd8', orange: '#f08a24',
    green: '#2e9e5b', red: '#d64545', purple: '#8a5cc2', yellow: '#e2b714', gray: '#aab3c2', copper: '#c7803a', board: '#1f7a4d' };
  const dark = { ...light, bg: '#141922', ink: '#e8ecf4', mute: '#98a3b8', grid: '#252d3b', blue: '#5aa5f5', gray: '#657089' };

  // ---------- mesh builders (z is up) ----------
  const M = {
    rings(rs, caps = true) {
      const n = rs[0].length, v = rs.flat(), f = [];
      for (let i = 0; i < rs.length - 1; i++)
        for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; f.push([a, b, b + n, a + n]); }
      if (caps) { f.push([...Array(n).keys()].reverse()); f.push([...Array(n).keys()].map(k => k + (rs.length - 1) * n)); }
      return { v, f };
    },
    prism(poly, z0, z1) { return M.rings([poly.map(p => [p[0], p[1], z0]), poly.map(p => [p[0], p[1], z1])]); },
    box(x, y, z, sx, sy, sz) { return M.prism([[x, y], [x + sx, y], [x + sx, y + sy], [x, y + sy]], z, z + sz); },
    circle(x, y, r, n = 32) { return [...Array(n).keys()].map(i => [x + r * Math.cos(i / n * TAU), y + r * Math.sin(i / n * TAU)]); },
    cyl(x, y, z0, z1, r, n = 28) { return M.prism(M.circle(x, y, r, n), z0, z1); },
    revolve(profile, sweep = TAU, n = 36) {                    // profile = [[radius, height], ...]
      const rs = [];
      for (let i = 0; i <= n; i++) { const a = sweep * i / n; rs.push(profile.map(p => [p[0] * Math.cos(a), p[0] * Math.sin(a), p[1]])); }
      return M.rings(rs, sweep < TAU - 0.01);
    },
    sphere(x, y, z, r, nu = 18, nv = 12) {
      const rs = [];
      for (let j = 0; j <= nv; j++) {
        const b = -Math.PI / 2 + Math.PI * (0.001 + 0.998 * j / nv);
        rs.push([...Array(nu).keys()].map(i => [x + r * Math.cos(b) * Math.cos(i / nu * TAU), y + r * Math.cos(b) * Math.sin(i / nu * TAU), z + r * Math.sin(b)]));
      }
      return M.rings(rs);
    },
    // rectangle outline with rounded (or, with steps = 1, chamfered) corners
    rounded(w, d, r, steps = 6) {
      const out = [], c = [[w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, 1], [-w / 2 + r, -d / 2 + r, 2], [w / 2 - r, -d / 2 + r, 3]];
      for (const [x, y, q] of c) for (let i = 0; i <= steps; i++) { const a = (q + i / steps) * Math.PI / 2; out.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
      return out;
    }
  };

  // ---------- drawing helpers ----------
  function makeG(ctx, C) {
    const g = { ctx, C, W, H, M };
    const style = (fill, stroke, w, dash) => {
      ctx.setLineDash(dash || []); ctx.lineWidth = w || 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
      ctx.setLineDash([]);
    };
    g.path = (pts, stroke = C.ink, w = 2, dash) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); style(null, stroke, w, dash); };
    g.line = (a, b, c, d, col, w, dash) => g.path([[a, b], [c, d]], col, w, dash);
    g.poly = (pts, fill, stroke, w, dash) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); style(fill, stroke, w, dash); };
    g.rect = (x, y, w, h, fill, stroke, lw, r = 4) => { ctx.beginPath(); ctx.roundRect(x, y, Math.max(0, w), Math.max(0, h), r); style(fill, stroke, lw); };
    g.circle = (x, y, r, fill, stroke, w, dash) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); style(fill, stroke, w, dash); };
    g.arc = (x, y, r, a0, a1, col, w, dash) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), a0, a1); style(null, col, w, dash); };
    g.dot = (x, y, col = C.orange, r = 5) => g.circle(x, y, r, col);
    g.text = (s, x, y, col = C.ink, size = 15, align = 'center', bold) => {
      ctx.fillStyle = col; ctx.font = `${bold ? '600 ' : ''}${size}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
    };
    g.arrow = (a, b, c, d, col = C.ink, w = 2) => {
      g.line(a, b, c, d, col, w);
      const an = Math.atan2(d - b, c - a);
      g.poly([[c, d], [c - 11 * Math.cos(an - .45), d - 11 * Math.sin(an - .45)], [c - 11 * Math.cos(an + .45), d - 11 * Math.sin(an + .45)]], col);
    };
    g.dim = (a, b, c, d, label, col = C.orange) => {
      g.arrow(a, b, c, d, col, 1.5); g.arrow(c, d, a, b, col, 1.5);
      const mx = (a + c) / 2, my = (b + d) / 2; ctx.font = '600 14px "Segoe UI"';
      const w = ctx.measureText(label).width + 12; g.rect(mx - w / 2, my - 11, w, 22, C.bg); g.text(label, mx, my, col, 14, 'center', true);
    };
    g.grid = (step = 40) => { for (let x = step; x < W; x += step) g.line(x, 0, x, H, C.grid, 1); for (let y = step; y < H; y += step) g.line(0, y, W, y, C.grid, 1); };
    g.box2 = (x, y, w, h, label, col = C.blue, on = true) => { g.rect(x, y, w, h, on ? col + '33' : null, on ? col : C.gray, 2, 8); g.text(label, x + w / 2, y + h / 2, C.ink, 14, 'center', true); };

    // ---------- tiny 3D renderer (orthographic, flat shaded, painter's order) ----------
    g.view = { yaw: -0.7, pitch: 0.55, s: 60, cx: W / 2, cy: H / 2 + 40 };
    g.cam = o => Object.assign(g.view, o);
    g.pr = ([x, y, z]) => {
      const { yaw, pitch, s, cx, cy } = g.view;
      const X = x * Math.cos(yaw) - y * Math.sin(yaw), Y = x * Math.sin(yaw) + y * Math.cos(yaw);
      return [cx + X * s, cy - (z * Math.cos(pitch) + Y * Math.sin(pitch)) * s, Y * Math.cos(pitch) - z * Math.sin(pitch)];
    };
    const shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(clamp(parseInt(hex.substr(i, 2), 16) * k, 0, 255)).toString(16).padStart(2, '0')).join('');
    // list = [{mesh, color, edge, alpha, wire}]
    g.solids = list => {
      const faces = [];
      for (const it of list) {
        const p = it.mesh.v.map(g.pr);
        const mid = it.mesh.v.reduce((a, v) => [a[0] + v[0], a[1] + v[1], a[2] + v[2]], [0, 0, 0]).map(v => v / it.mesh.v.length);
        for (const f of it.mesh.f) {
          const [a, b, c] = [it.mesh.v[f[0]], it.mesh.v[f[1]], it.mesh.v[f[2]]];
          const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
          const len = Math.hypot(...n) || 1; n = n.map(v => v / len);
          if (n[0] * (a[0] - mid[0]) + n[1] * (a[1] - mid[1]) + n[2] * (a[2] - mid[2]) < 0) n = n.map(v => -v);
          const lit = 0.72 + 0.38 * Math.abs(n[0] * 0.35 + n[1] * -0.5 + n[2] * 0.79);
          faces.push({ pts: f.map(i => p[i]), d: f.reduce((s, i) => s + p[i][2], 0) / f.length, it, lit });
        }
      }
      faces.sort((a, b) => b.d - a.d);
      for (const f of faces) {
        ctx.globalAlpha = f.it.alpha ?? 1;
        const col = shade(f.it.color || C.blue, f.lit);
        if (f.it.wire) g.poly(f.pts, null, f.it.color || C.blue, 1);
        else g.poly(f.pts, col, f.it.edge || col, f.it.edge ? 1.2 : 0.8);
        ctx.globalAlpha = 1;
      }
    };
    g.solid = (mesh, color, extra) => g.solids([{ mesh, color, ...extra }]);
    g.line3 = (pts, col, w, dash) => g.path(pts.map(g.pr), col, w, dash);
    g.dot3 = (p, col, r) => { const q = g.pr(p); g.dot(q[0], q[1], col, r); };
    g.text3 = (s, p, col, size) => { const q = g.pr(p); g.text(s, q[0], q[1], col, size, 'center', true); };
    g.floor = (n = 3, step = 1) => { for (let i = -n; i <= n; i += step) { g.line3([[i, -n, 0], [i, n, 0]], C.grid, 1); g.line3([[-n, i, 0], [n, i, 0]], C.grid, 1); } };
    g.axes = (len = 2.5) => [[[len, 0, 0], C.red, 'X'], [[0, len, 0], C.green, 'Y'], [[0, 0, len], C.blue, 'Z']].forEach(([p, c, n]) => { g.line3([[0, 0, 0], p], c, 3); g.text3(n, p.map(v => v * 1.15), c, 16); });
    return g;
  }

  // ---------- the custom element ----------
  class CadVisual extends HTMLElement {
    static observedAttributes = ['scene'];
    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open' });   // shadow DOM survives Blazor's page patching
      root.innerHTML = `<style>
        :host{display:block}
        canvas{width:100%;aspect-ratio:${W}/${H};display:block;border-radius:10px;border:1px solid var(--line);background:var(--card)}
        .bar{display:flex;gap:10px;align-items:center;margin-top:8px}
        button{font:inherit;padding:4px 14px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--text);cursor:pointer;min-width:84px}
        input{flex:1;accent-color:var(--accent)}
        p{margin:6px 0 0;color:var(--muted);min-height:1.5em}
      </style><canvas></canvas><div class="bar"><button type="button"></button><input type="range" min="0" max="1000" value="0" aria-label="Scrub through the animation"></div><p aria-live="off"></p>`;
      this.canvas = root.querySelector('canvas'); this.button = root.querySelector('button');
      this.slider = root.querySelector('input'); this.caption = root.querySelector('p');
      this.button.onclick = () => { this.playing = !this.playing; this.label(); };
      this.slider.oninput = () => { this.playing = false; this.t = this.slider.value / 1000; this.label(); this.draw(); };
    }
    connectedCallback() {
      this.t = 0; this.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!this.playing) this.t = 0.8;
      this.label(); this.last = performance.now();
      const tick = now => {
        if (!this.isConnected) return;
        if (this.playing) { this.t = (this.t + Math.min(now - this.last, 100) / 8000) % 1; this.slider.value = this.t * 1000; this.draw(); }
        this.last = now; this.raf = requestAnimationFrame(tick);
      };
      this.draw(); this.raf = requestAnimationFrame(tick);
    }
    disconnectedCallback() { cancelAnimationFrame(this.raf); }
    attributeChangedCallback() { if (this.isConnected) { this.t = 0; this.draw(); } }
    label() { this.button.textContent = this.playing ? 'Pause' : 'Play'; }
    draw() {
      const C = matchMedia('(prefers-color-scheme: dark)').matches ? dark : light;
      const dpr = window.devicePixelRatio || 1;
      if (this.canvas.width !== W * dpr) { this.canvas.width = W * dpr; this.canvas.height = H * dpr; }
      const ctx = this.canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      const scene = scenes[this.getAttribute('scene')];
      const g = makeG(ctx, C);
      if (!scene) { g.text('No diagram for this term yet', W / 2, H / 2, C.mute); return; }
      ctx.save();
      try { const text = scene(g, this.t) || ''; if (this.caption.textContent !== text) this.caption.textContent = text; }
      catch (e) { console.error(this.getAttribute('scene'), e); this.caption.textContent = 'Diagram error: ' + e.message; }
      ctx.restore();
    }
  }

  window.CadViz = {
    scene: (name, fn) => { scenes[name] = fn; },
    names: () => Object.keys(scenes),
    clamp, ease, seg, lerp, wave, TAU, M,
    // called once, after every scene file has loaded
    start: () => customElements.define('cad-visual', CadVisual)
  };
})();
