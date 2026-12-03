// Diagrams for the 3D Modeling and Fusion categories.
(() => {
  const { scene: S, seg, lerp, wave, ease, clamp, TAU, M } = CadViz;
  const turn = (g, t, o = {}) => g.cam({ yaw: -.8 + .45 * Math.sin(t * TAU), ...o });
  const box = (g, c, x, y, z, sx, sy, sz, extra) => ({ mesh: M.box(x, y, z, sx, sy, sz), color: c, edge: g.C.ink, ...extra });
  const ring = (g, pts, z, col, w, dash) => g.line3([...pts, pts[0]].map(p => [p[0], p[1], z]), col, w, dash);

  S('3d-modeling/body', (g, t) => {
    const k = wave(t) * 1.2; turn(g, t);
    g.solids([box(g, g.C.blue, -2 - k, -.8, 0, 2, 1.6, 1.2), { mesh: M.cyl(.9 + k, 0, 0, 1.6, .9), color: g.C.orange }]);
    return k < .15 ? 'Touching or overlapping...' : 'Two separate bodies in one design';
  });
  S('3d-modeling/component', (g, t) => {
    const items = [['Design', 360, 40, 0], ['Component: Base', 200, 140, 1], ['Component: Lid', 520, 140, 2], ['Sketches', 110, 260, 3], ['Bodies', 290, 260, 4], ['Sketches', 430, 260, 5], ['Bodies', 610, 260, 6]];
    [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].forEach(([a, b]) => g.line(items[a][1], items[a][2] + 22, items[b][1], items[b][2] - 22, g.C.gray));
    items.forEach(([n, x, y, i]) => g.box2(x - (i > 2 ? 75 : 95), y - 22, i > 2 ? 150 : 190, 44, n, i === 0 ? g.C.mute : i % 6 === 1 || i === 3 || i === 4 ? g.C.blue : g.C.orange, t * 9 > i));
    return 'Each component owns its own sketches and bodies';
  });
  S('3d-modeling/solid', (g, t) => {
    turn(g, t, { s: 75 }); const k = wave(t);
    const m = M.box(-1.2, -1.2, 0, 2.4, 2.4, 1.8); const open = k > .5;
    g.solid({ v: m.v, f: open ? m.f.filter((_, i) => i !== 5) : m.f }, g.C.blue, { edge: g.C.ink });
    if (open) ring(g, [[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]], 1.8, g.C.red, 4);
    g.text(open ? 'Open: not a solid' : 'Watertight solid: volume 10.4', 360, 45, open ? g.C.red : g.C.green, 20, 'center', true);
    return 'A solid has no openings, so inside and outside are unambiguous';
  });
  S('3d-modeling/surface', (g, t) => {
    turn(g, t, { s: 70 }); const th = .45 * seg(t, .35, .7);
    const outer = [...Array(13).keys()].map(i => { const a = Math.PI * (.1 + .8 * i / 12); return [2.2 * Math.cos(a), 2.2 * Math.sin(a) - 1]; });
    if (th < .02) for (let i = 0; i < 12; i++) g.poly([[...outer[i], 0], [...outer[i + 1], 0], [...outer[i + 1], 1.4], [...outer[i], 1.4]].map(g.pr), g.C.purple + 'aa', g.C.purple, 1);
    else { const inner = outer.map(p => [p[0] * (1 - th / 2.2), (p[1] + 1) * (1 - th / 2.2) - 1]).reverse(); g.solid(M.prism([...outer, ...inner], 0, 1.4), g.C.blue); }
    return th < .02 ? 'Surface: zero thickness, cannot be printed' : `Thickened to ${(th * 4).toFixed(1)} mm: now a solid`;
  });
  const parts = (g, t, which) => {
    turn(g, t, { s: 85 }); const m = M.box(-1.1, -1.1, 0, 2.2, 2.2, 1.8), i = Math.floor(t * 12);
    g.solid(m, g.C.gray, { edge: g.C.ink });
    if (which === 'face') { const f = [1, 2, 5][i % 3]; g.poly(m.f[f].map(k => g.pr(m.v[k])), g.C.orange, g.C.ink); }
    if (which === 'edge') { const e = [[4, 5], [5, 6], [1, 5], [6, 7], [0, 4], [2, 6]][i % 6]; g.line3(e.map(k => m.v[k]), g.C.orange, 7); }
    if (which === 'vertex') m.v.forEach((v, k) => g.dot3(v, k === i % 8 ? g.C.orange : g.C.blue, k === i % 8 ? 11 : 5));
    g.text('Box: 6 faces · 12 edges · 8 vertices', 360, 35, g.C.ink, 17);
  };
  S('3d-modeling/face', (g, t) => { parts(g, t, 'face'); return 'A face is one bounded surface of the body'; });
  S('3d-modeling/edge', (g, t) => { parts(g, t, 'edge'); return 'An edge is the line shared by two faces'; });
  S('3d-modeling/vertex', (g, t) => { parts(g, t, 'vertex'); return 'A vertex is a corner where edges meet'; });
  S('3d-modeling/feature', (g, t) => {
    const s = Math.floor(t * 3); turn(g, t, { s: 62, cy: 220 });
    const r = [.02, .02, .45][s];
    g.solid(M.prism(M.rounded(3, 2, r), 0, 1), g.C.blue);
    if (s > 0) g.poly(M.circle(0, 0, .5).map(p => g.pr([...p, 1])), g.C.ink);
    ['Extrude', 'Hole', 'Fillet'].forEach((n, i) => g.box2(190 + i * 120, 330, 100, 40, n, g.C.orange, i <= s));
    return 'Each operation is a feature, added in order';
  });
  S('3d-modeling/extrude', (g, t) => {
    const P = [[-1.5, -1], [1.5, -1], [1.5, 0], [.3, 0], [.3, 1.2], [-1.5, 1.2]]; turn(g, t); g.floor();
    const h = 2 * seg(t, .15, .75); if (h > .02) g.solid(M.prism(P, 0, h), g.C.blue, { edge: g.C.ink });
    ring(g, P, 0, g.C.orange, 4); g.line3([[2.2, 0, 0], [2.2, 0, Math.max(h, .01)]], g.C.orange, 3); g.text3(`${(h * 10).toFixed(0)} mm`, [2.8, 0, h / 2], g.C.orange, 16);
    return 'A flat profile pushed straight out';
  });
  S('3d-modeling/revolve', (g, t) => {
    const P = [[.35, 0], [1.6, 0], [1.6, .35], [.8, .6], [.8, 1.5], [1.15, 1.8], [1.15, 2.1], [.35, 2.1]]; g.cam({ s: 70, cy: 280, yaw: -.5 }); g.floor();
    const a = .02 + (TAU - .02) * seg(t, .15, .8); g.solid(M.revolve(P, a), g.C.blue);
    ring(g, P.map(p => p), 0, g.C.grid, 0); g.line3([...P, P[0]].map(p => [p[0], 0, p[1]]), g.C.orange, 3); g.line3([[0, 0, -.4], [0, 0, 2.8]], g.C.ink, 2, [8, 5]);
    return `Half cross-section spun ${(a * 180 / Math.PI).toFixed(0)}° around the axis`;
  });
  const loftSec = z => { const k = ease(z / 2.6), sq = M.rounded(2.8, 2.8, .05, 7); return sq.map(p => { const l = Math.hypot(...p); return [lerp(p[0], p[0] / l * .7, k) + .7 * (z / 2.6) ** 2, lerp(p[1], p[1] / l * .7, k), z]; }); };
  S('3d-modeling/loft', (g, t) => {
    turn(g, t, { s: 70, cy: 280 }); g.floor(); const top = 2.6 * seg(t, .15, .75);
    if (top > .05) g.solid(M.rings([...Array(17).keys()].map(i => loftSec(top * i / 16))), g.C.blue);
    [0, 1.3, 2.6].forEach(z => g.line3([...loftSec(z), loftSec(z)[0]], g.C.orange, 2));
    return 'A smooth skin blends from the square through to the circle';
  });
  S('3d-modeling/sweep', (g, t) => {
    turn(g, t, { s: 70 }); g.floor();
    const path = u => [-2.6 + 5.2 * u, 1.3 * Math.sin(u * 5.2), .7 + .9 * Math.sin(u * Math.PI)];
    const sec = u => { const p = path(u), q = path(u + .002), d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; let a = [d[1], -d[0], 0]; const al = Math.hypot(...a); a = a.map(v => v / al); let b = [-a[1] * d[2], a[0] * d[2], a[1] * d[0] - a[0] * d[1]]; const bl = Math.hypot(...b); b = b.map(v => v / bl); return [...Array(16).keys()].map(i => { const c = .4 * Math.cos(i / 16 * TAU), s = .4 * Math.sin(i / 16 * TAU); return [0, 1, 2].map(k => p[k] + a[k] * c + b[k] * s); }); };
    const top = .02 + .98 * seg(t, .15, .75); g.solid(M.rings([...Array(31).keys()].map(i => sec(top * i / 30))), g.C.blue);
    g.line3([...Array(41).keys()].map(i => path(i / 40)), g.C.ink, 2, [6, 5]); g.line3([...sec(0), sec(0)[0]], g.C.orange, 3);
    return 'One cross-section carried along a path';
  });
  const edged = (g, t, steps) => {
    turn(g, t, { s: 75 }); const r = .02 + .8 * wave(t);
    g.solid(M.prism(M.rounded(3, 2.6, r, steps), 0, 1.5), g.C.blue, { edge: steps === 1 ? g.C.ink : null });
    g.text(steps === 1 ? `Chamfer ${(r * 5).toFixed(1)} mm` : `Fillet R ${(r * 5).toFixed(1)} mm`, 360, 45, g.C.orange, 22, 'center', true);
  };
  S('3d-modeling/fillet', (g, t) => { edged(g, t, 10); return 'Sharp corners become a smooth radius'; });
  S('3d-modeling/chamfer', (g, t) => { edged(g, t, 1); return 'Sharp corners become a flat bevel'; });
  S('3d-modeling/shell', (g, t) => {
    turn(g, t, { s: 72 }); const k = seg(t, .25, .7), w = lerp(1.4, .25, k), open = t > .18;
    if (!open) g.solid(M.box(-1.7, -1.4, 0, 3.4, 2.8, 1.6), g.C.blue, { edge: g.C.ink });
    else g.solids([box(g, g.C.blue, -1.7, -1.4, 0, 3.4, 2.8, .25), box(g, g.C.blue, -1.7, -1.4, .25, w, 2.8, 1.35), box(g, g.C.blue, 1.7 - w, -1.4, .25, w, 2.8, 1.35), box(g, g.C.blue, -1.7 + w, -1.4, .25, 3.4 - 2 * w, w, 1.35), box(g, g.C.blue, -1.7 + w, 1.4 - w, .25, 3.4 - 2 * w, w, 1.35)]);
    return !open ? 'Solid block' : k < .99 ? 'Top face removed, hollowing...' : 'Even walls remain';
  });
  const section = (g, kind, t) => {
    const k = seg(t, .2, .65), top = 130, bot = 310, hw = 40;
    let left = [[130, top]];
    const d = kind === 'hole' ? 0 : 55 * k, w = hw + 45 * k;
    if (kind === 'counterbore') left.push([360 - w, top], [360 - w, top + d], [360 - hw, top + d]);
    else if (kind === 'countersink') left.push([360 - w, top], [360 - hw, top + d]);
    const depth = kind === 'hole' ? lerp(top, bot, k) : bot;
    if (kind === 'hole') { g.rect(130, top, 460, bot - top, g.C.blue + '77', g.C.blue); g.rect(320, top - 2, 80, depth - top + 2, g.C.bg, g.C.blue, 2, 0); g.dim(320, 340, 400, 340, 'Ø 3.4'); }
    else { left.push([360 - hw, bot], [130, bot]); g.poly(left, g.C.blue + '77', g.C.blue); g.poly(left.map(p => [720 - p[0], p[1]]), g.C.blue + '77', g.C.blue); }
    if (t > .7) { const y = lerp(30, top, seg(t, .72, .92)); g.rect(332, y + (kind === 'hole' ? -30 : d), 56, kind === 'hole' ? 200 : 170 - d, g.C.gray, g.C.ink);
      if (kind === 'countersink') g.poly([[360 - w + 6, y], [360 + w - 6, y], [388, y + d], [332, y + d]], g.C.orange, g.C.ink);
      else g.rect(360 - (kind === 'hole' ? 52 : w - 8), y + (kind === 'hole' ? -60 : 0), kind === 'hole' ? 104 : 2 * w - 16, kind === 'hole' ? 30 : Math.max(d, 12), g.C.orange, g.C.ink); }
    g.text('Cross-section view', 360, 375, g.C.mute);
  };
  S('3d-modeling/hole', (g, t) => { section(g, 'hole', t); return 'One feature sets diameter, depth and type'; });
  S('3d-modeling/counterbore', (g, t) => { section(g, 'counterbore', t); return 'A flat-bottomed pocket hides the screw head'; });
  S('3d-modeling/countersink', (g, t) => { section(g, 'countersink', t); return 'A cone seats a flat-head screw flush'; });
  S('3d-modeling/thread', (g, t) => {
    const x0 = 360, turnK = t * TAU * 4, y0 = lerp(40, 130, t);
    g.rect(220, 250, 280, 120, g.C.blue + '55', g.C.blue); g.rect(325, 250, 70, 120, g.C.bg, g.C.blue);
    g.rect(x0 - 28, y0, 56, 190, g.C.gray, g.C.ink); g.rect(x0 - 70, y0 - 28, 140, 28, g.C.orange, g.C.ink);
    for (let i = 0; i < 11; i++) { const y = y0 + 12 + i * 16 + ((turnK / TAU) % 1) * 16; if (y < y0 + 188) g.line(x0 - 38, y, x0 + 38, y + 8, g.C.ink, 3); }
    g.arrow(470, 90, 470, 90 + 60, g.C.orange); g.text('pitch = travel per turn', 580, 160, g.C.mute);
    return 'Each full turn advances the screw by one pitch';
  });
  S('3d-modeling/boolean-operation', (g, t) => {
    const s = Math.floor(t * 3), n = ['Join (union)', 'Cut (difference)', 'Intersect'][s];
    const A = () => { g.ctx.beginPath(); g.ctx.rect(190, 100, 220, 200); }, B = () => { g.ctx.beginPath(); g.ctx.arc(420, 200, 110, 0, TAU); };
    const x = g.ctx; x.fillStyle = g.C.blue;
    if (s === 0) { A(); x.fill(); B(); x.fill(); }
    if (s === 1) { A(); x.fill(); x.fillStyle = g.C.bg; B(); x.fill(); }
    if (s === 2) { x.save(); A(); x.clip(); B(); x.fill(); x.restore(); }
    g.rect(190, 100, 220, 200, null, g.C.ink, 1, 0); g.circle(420, 200, 110, null, g.C.ink, 1, [6, 5]);
    g.text(n, 360, 45, g.C.orange, 24, 'center', true);
    return 'Blue is what remains';
  });
  S('3d-modeling/pattern', (g, t) => {
    const circ = t > .5, k = (t % .5) * 2, n = 8; g.cam({ s: 65, yaw: -.7, pitch: .75 });
    const list = [{ mesh: circ ? M.cyl(0, 0, -.3, 0, 2.7, 40) : M.box(-2.8, -1.4, -.3, 5.6, 2.8, .3), color: g.C.gray }];
    for (let i = 0; i < n; i++) if (k * 11 > i) { const p = circ ? [2 * Math.cos(i / n * TAU), 2 * Math.sin(i / n * TAU)] : [-2 + (i % 4) * 1.33, i < 4 ? -.65 : .65]; list.push({ mesh: M.cyl(...p, 0, .55, .38), color: i ? g.C.blue : g.C.orange }); }
    g.solid(list[0].mesh, g.C.gray); g.solids(list.slice(1));
    return circ ? 'Circular pattern: copies around an axis' : 'Rectangular pattern: rows and columns';
  });
  S('3d-modeling/mirror', (g, t) => {
    const P = [[.15, -1.3], [2.4, -1], [2, .2], [1, .3], [1.3, 1.4], [.15, 1.2]], s = Math.cos(Math.PI * seg(t, .2, .75)); turn(g, t); g.floor();
    g.solids([{ mesh: M.prism(P, 0, .9), color: g.C.blue, edge: g.C.ink }, ...(t > .15 ? [{ mesh: M.prism(P.map(p => [p[0] * s, p[1]]), 0, .9), color: g.C.orange, edge: g.C.ink, alpha: .9 }] : [])]);
    g.poly([[0, -2, 0], [0, 2, 0], [0, 2, 1.8], [0, -2, 1.8]].map(g.pr), g.C.purple + '22', g.C.purple, 1.5);
    return 'The half is reflected across the mirror plane';
  });
  S('3d-modeling/draft-angle', (g, t) => {
    const a = wave(t) * 9, off = Math.tan(a * Math.PI / 180) * 160 * 1.6, lift = seg((t * 2) % 1, .45, .95) * 90 * (t > .25 ? 1 : 0);
    g.poly([[150, 150], [260, 150], [260 + off, 320], [460 - off, 320], [460, 150], [570, 150], [570, 360], [150, 360]], g.C.gray + '88', g.C.ink);
    g.poly([[264, 150 - lift], [456, 150 - lift], [456 - off, 316 - lift], [264 + off, 316 - lift]], g.C.blue + 'cc', g.C.blue);
    g.text(`Draft ${a.toFixed(1)}°`, 360, 40, g.C.orange, 22, 'center', true); g.text('mold', 190, 340, g.C.mute); g.arrow(620, 250, 620, 150, g.C.orange); g.text('pull', 650, 200);
    return a < 1 ? 'Straight walls drag against the mold' : 'Tapered walls release cleanly';
  });
  S('3d-modeling/boss', (g, t) => {
    turn(g, t, { s: 68 }); const h = 1.1 * seg(t, .15, .5);
    g.solid(M.box(-2.2, -1.6, -.3, 4.4, 3.2, .3), g.C.gray, { edge: g.C.ink });
    const pts = [[-1.4, -.9], [1.4, -.9], [1.4, .9], [-1.4, .9]];
    g.solids(pts.map(p => ({ mesh: M.cyl(...p, 0, h + .02, .42), color: g.C.blue })));
    if (t > .5) pts.forEach(p => g.poly(M.circle(...p, .17).map(q => g.pr([...q, h + .02])), g.C.ink));
    if (t > .65) g.solid(M.box(-1.8, -1.2, lerp(3, h + .05, seg(t, .65, .85)), 3.6, 2.4, .15), g.C.board, { alpha: .75 });
    return 'Bosses give screws depth and hold a board off the floor';
  });
  S('3d-modeling/rib', (g, t) => {
    const load = wave(t * 2), rib = t > .5;
    [[200, false], [520, true]].forEach(([x, r]) => {
      const bend = load * (r ? 14 : 70);
      g.rect(x - 130, 90, 24, 240, g.C.gray, g.C.ink); g.path([[x - 106, 150], [x + 100, 150 + bend]], g.C.blue, 14);
      if (r) g.poly([[x - 106, 157], [x, 157 + bend * .5], [x - 106, 260]], g.C.orange + 'cc', g.C.orange);
      g.arrow(x + 100, 70 + bend, x + 100, 135 + bend, g.C.red, 4); g.text(r ? 'With rib: stiff' : 'No rib: bends', x, 360, g.C.ink, 17);
    });
    return 'A thin triangular wall adds a great deal of stiffness';
  });
  S('3d-modeling/emboss-deboss', (g, t) => {
    const up = t < .5, k = seg((t * 2) % 1, .1, .7), d = (up ? -1 : 1) * 40 * k;
    const x = [150, 250, 250, 310, 310, 410, 410, 470, 470, 570];
    g.poly([[150, 220], [250, 220], [250, 220 + d], [310, 220 + d], [310, 220], [410, 220], [410, 220 + d], [470, 220 + d], [470, 220], [570, 220], [570, 330], [150, 330]], g.C.blue + '77', g.C.blue);
    g.text(up ? 'Emboss: raised' : 'Deboss: recessed', 360, 70, g.C.orange, 24, 'center', true); g.dim(600, 220, 600, 220 + (Math.abs(d) < 8 ? 8 : d), (Math.abs(d) / 28).toFixed(1));
    return 'Side view of artwork on a surface';
  });

  // ----- Fusion -----
  S('fusion/parametric-modeling', (g, t) => {
    const w = 1.6 + 2 * wave(t); turn(g, t, { s: 62, cy: 270 });
    g.solid(M.box(-w / 2, -1, 0, w, 2, 1), g.C.blue, { edge: g.C.ink }); g.solid(M.cyl(-w / 2 + .45, 0, 1, 1.5, .25), g.C.orange); g.solid(M.cyl(w / 2 - .45, 0, 1, 1.5, .25), g.C.orange);
    g.rect(210, 25, 300, 70, g.C.blue + '18', g.C.blue); g.text(`width = ${(w * 20).toFixed(0)} mm`, 360, 47, g.C.ink, 18, 'center', true); g.text('peg position = width/2 - 9', 360, 74, g.C.mute);
    return 'One number changes; dependent features move with it';
  });
  S('fusion/direct-modeling', (g, t) => {
    const k = wave(t), w = 2 + 1.5 * k; g.cam({ s: 65, yaw: -.7 }); const m = M.box(-1.8, -1, 0, w, 2, 1.4);
    g.solid(m, g.C.blue, { edge: g.C.ink }); g.poly(m.f[3].map(i => g.pr(m.v[i])), g.C.orange, g.C.ink);
    const p = g.pr([-1.8 + w, 0, .7]); g.arrow(p[0], p[1], p[0] + 70, p[1] + 22, g.C.ink, 3); g.text('✋ pull the face', p[0] + 90, p[1] + 50);
    return 'Grab geometry and move it; no history is recorded';
  });
  const timeline = (g, names, at, y = 320) => { const w = 600 / names.length; g.line(60, y + 22, 660, y + 22, g.C.gray, 3); names.forEach((n, i) => g.box2(62 + i * w, y, w - 8, 44, n, i <= at ? g.C.orange : g.C.gray, i <= at)); const x = 60 + (at + 1) * w - 3; g.poly([[x, y - 4], [x - 9, y - 20], [x + 9, y - 20]], g.C.ink); };
  S('fusion/timeline', (g, t) => {
    const i = Math.min(4, Math.floor(t * 6)); g.cam({ s: 58, cy: 200, yaw: -.7 });
    g.solid(M.prism(M.rounded(3, 2, i >= 3 ? .45 : .02), 0, i >= 1 ? 1 : .03), g.C.blue);
    if (i >= 2) g.poly(M.circle(-.6, 0, .35).map(p => g.pr([...p, 1])), g.C.ink); if (i >= 4) g.poly(M.circle(.6, 0, .35).map(p => g.pr([...p, 1])), g.C.ink);
    timeline(g, ['Sketch', 'Extrude', 'Hole', 'Fillet', 'Mirror'], i);
    return 'Roll the marker to replay the design step by step';
  });
  S('fusion/browser', (g, t) => {
    const rows = [['▾ Lamp v3', 0], ['▸ Origin', 1], ['▾ Bodies', 1], ['Shade', 2], ['Base', 2], ['▸ Sketches', 1]];
    const hid = t > .5; g.rect(60, 30, 270, 340, g.C.blue + '10', g.C.gray);
    rows.forEach(([n, d], i) => { const off = hid && i === 3; g.circle(86, 70 + i * 50, 9, off ? null : g.C.yellow, g.C.mute); g.text(n, 112 + d * 28, 70 + i * 50, off ? g.C.mute : g.C.ink, 17, 'left'); });
    g.cam({ cx: 520, cy: 290, s: 70, yaw: -.7 }); g.solid(M.cyl(0, 0, 0, .4, 1.1), g.C.blue); g.solid(M.cyl(0, 0, .4, 1.8, .12), g.C.gray);
    if (!hid) g.solid(M.revolve([[1.25, 1.7], [.6, 2.7], [.5, 2.65], [1.15, 1.65]]), g.C.orange);
    return hid ? 'Light bulb off: Shade is hidden, not deleted' : 'The tree lists everything in the design';
  });
  S('fusion/parameter', (g, t) => {
    const w = [1.2, 1.6, 2.4][Math.floor(t * 3)];
    g.rect(40, 70, 280, 220, null, g.C.gray); g.text('Change Parameters', 180, 95, g.C.ink, 16, 'center', true);
    [['wall', w + ' mm'], ['lip', 'wall / 2 = ' + (w / 2).toFixed(1)], ['inner', '40 - 2*wall = ' + (40 - 2 * w).toFixed(1)]].forEach((r, i) => { g.text(r[0], 70, 145 + i * 50, g.C.blue, 16, 'left', true); g.text(r[1], 135, 145 + i * 50, g.C.ink, 15, 'left'); });
    const px = w * 14; g.rect(400, 80, 260, 240, g.C.blue + 'aa', g.C.blue, 2, 0); g.rect(400 + px, 80 + px, 260 - 2 * px, 240 - 2 * px, g.C.bg, g.C.blue, 2, 0);
    g.dim(400, 350, 400 + px, 350, String(w));
    return 'Named values drive many dimensions at once';
  });
  S('fusion/construction-geometry', (g, t) => {
    turn(g, t, { s: 62, cy: 280 }); const z = 1 + 1.8 * seg(t, .15, .6);
    g.solid(M.box(-1.4, -1.4, 0, 2.8, 2.8, .7), g.C.blue, { edge: g.C.ink });
    g.poly([[-1.8, -1.8], [1.8, -1.8], [1.8, 1.8], [-1.8, 1.8]].map(p => g.pr([...p, z])), g.C.orange + '44', g.C.orange);
    g.line3([[0, 0, .7], [0, 0, z]], g.C.ink, 2, [5, 5]); g.text3('offset ' + ((z - .7) * 10).toFixed(0) + ' mm', [2.5, 0, z], g.C.orange, 15);
    if (t > .65) ring(g, M.circle(0, 0, .9), z, g.C.ink, 3);
    return 'An offset plane gives you somewhere new to sketch';
  });
  S('fusion/joint', (g, t) => {
    const a = seg(t, .35, .6) * 1.7 - seg(t, .75, .98) * 1.7, gap = 1.5 * (1 - seg(t, .05, .3));
    g.cam({ s: 65, yaw: -.5, cy: 280 }); const lid = M.box(-1.5, -2, 0, 3, 2, .22);
    lid.v = lid.v.map(([x, y, z]) => [x, 1 + y * Math.cos(-a) - z * Math.sin(-a), 1.2 + gap + y * Math.sin(-a) + z * Math.cos(-a)]);
    g.solid(M.box(-1.5, -1, 0, 3, 2, 1.2), g.C.blue, { edge: g.C.ink }); g.solid(lid, g.C.orange, { edge: g.C.ink });
    g.line3([[-2.2, 1, 1.2], [2.2, 1, 1.2]], g.C.ink, 2, [7, 5]); g.text(`Revolute joint: ${(a * 57.3).toFixed(0)}°`, 360, 45, g.C.ink, 20);
    return 'The joint snaps the parts together and allows only rotation';
  });
  S('fusion/occurrence', (g, t) => {
    const h = .8 + .8 * wave(t); g.cam({ s: 58, yaw: -.7, cy: 270 });
    g.solid(M.box(-2.8, -1.6, -.3, 5.6, 3.2, .3), g.C.gray, { edge: g.C.ink });
    g.solids([[-1.9, -.8], [1.9, -.8], [-1.9, .8], [1.9, .8]].map(p => ({ mesh: M.cyl(...p, 0, h, .35), color: g.C.orange })));
    [[-1.9, -.8], [1.9, -.8], [-1.9, .8], [1.9, .8]].forEach((p, i) => g.text3('Post:' + (i + 1), [...p, h + .45], g.C.ink, 13));
    return 'Four occurrences of one component all change together';
  });
  S('fusion/base-feature', (g, t) => {
    const i = Math.min(3, Math.floor(t * 4));
    timeline(g, ['Sketch', 'Extrude', 'Base feature', 'Fillet'], i);
    g.cam({ s: 58, cy: 220, yaw: -.7 }); if (i >= 1) g.solid(M.prism(M.rounded(2.4, 1.8, i === 3 ? .4 : .02), 0, .6), g.C.blue);
    if (i >= 2) g.solid(M.sphere(0, 0, 1.25, .65, 10, 7), g.C.purple, { edge: g.C.ink });
    return i === 2 ? 'Imported geometry sits here without a recipe' : 'Parametric steps surround it';
  });
  S('fusion/document', (g, t) => {
    const swap = t > .55;
    g.text(`Editable slots used: 10 / 10`, 360, 40, g.C.ink, 20, 'center', true);
    for (let i = 0; i < 12; i++) { const x = 70 + (i % 6) * 100, y = 90 + Math.floor(i / 6) * 140, on = swap ? i !== 2 && i !== 11 : i < 10;
      g.rect(x, y, 78, 105, on ? g.C.green + '33' : g.C.gray + '33', on ? g.C.green : g.C.gray); g.text(on ? '✎' : '🔒', x + 39, y + 45, g.C.ink, 28); g.text(on ? 'editable' : 'read only', x + 39, y + 87, g.C.mute, 11); }
    return swap ? 'Set one to Read Only to free a slot for another' : 'Read-only files still open and view';
  });
})();
