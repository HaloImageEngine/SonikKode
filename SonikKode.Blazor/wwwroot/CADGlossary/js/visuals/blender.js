// Diagrams for the Blender category (the pages also show real Blender screenshots).
(() => {
  const { scene: S, seg, lerp, wave, ease, clamp, TAU, M } = CadViz;
  const turn = (g, t, o = {}) => g.cam({ yaw: -.8 + .45 * Math.sin(t * TAU), ...o });
  const cube = (g, x = 0, y = 0, z = 0, s = 2, color = g.C.gray) => ({ mesh: M.box(x - s / 2, y - s / 2, z, s, s, s), color, edge: g.C.ink });
  const keys = (g, s, x = 360, y = 40) => { g.rect(x - 130, y - 20, 260, 40, g.C.ink, null, 0, 8); g.text(s, x, y, g.C.bg, 17, 'center', true); };
  const layout = (g, hi) => {                                   // simplified default Blender window
    const A = { top: [20, 20, 680, 30, 'Menus and workspaces'], view: [20, 54, 500, 266, '3D Viewport'], out: [524, 54, 176, 80, 'Outliner'], props: [524, 138, 176, 182, 'Properties'], time: [20, 324, 680, 56, 'Timeline'] };
    for (const [k, [x, y, w, h, n]] of Object.entries(A)) { g.rect(x, y, w, h, k === hi ? g.C.orange + '44' : g.C.gray + '22', k === hi ? g.C.orange : g.C.gray, k === hi ? 3 : 1); g.text(n, x + w / 2, y + h / 2, k === hi ? g.C.ink : g.C.mute, 14, 'center', k === hi); }
  };
  const tree = (g, rows, x, y) => rows.forEach(([n, d, on = true, hi], i) => { if (hi) g.rect(x - 8, y + i * 34 - 15, 260, 30, g.C.blue + '44'); g.text(n, x + d * 24, y + i * 34, on ? g.C.ink : g.C.mute, 15, 'left'); g.text(on ? '👁' : '–', x + 232, y + i * 34, g.C.ink, 13); });

  S('blender/blend', (g, t) => {
    const items = ['Objects', 'Meshes', 'Materials', 'Cameras + lights', 'Animation', 'Scripts', 'Screen layout'];
    g.rect(420, 60, 230, 300, g.C.blue + '22', g.C.blue, 3, 12); g.text('project.blend', 535, 90, g.C.ink, 18, 'center', true);
    items.forEach((n, i) => { const k = seg(t, i * .1, i * .1 + .2); g.box2(lerp(60, 440, k), lerp(30 + i * 52, 115 + i * 34, k), 190, lerp(40, 28, k), n, g.C.orange); });
    return 'One file stores the whole project';
  });
  S('blender/viewport', (g, t) => {
    const mode = Math.floor(t * 4); g.cam({ s: 80, yaw: t * TAU }); g.floor();
    const m = M.revolve([[.05, 0], [1.2, .1], [.8, .9], [1, 1.7], [.05, 1.9]], TAU, 14);
    g.solid(m, [g.C.blue, g.C.gray, g.C.orange, g.C.copper][mode], mode === 0 ? { wire: true } : { edge: mode === 1 ? g.C.ink : null });
    g.text(['Wireframe', 'Solid', 'Material Preview', 'Rendered'][mode], 360, 35, g.C.ink, 22, 'center', true);
    return 'Same scene, four shading modes (press Z)';
  });
  S('blender/outliner', (g, t) => {
    const i = Math.floor(t * 4); g.rect(70, 40, 290, 320, null, g.C.gray);
    tree(g, [['▾ Scene Collection', 0], ['▾ Collection', 1], ['Camera', 2], [i > 1 ? 'Base' : 'Cube', 2, i < 3, i > 0], ['Light', 2]], 90, 90);
    g.cam({ cx: 540, cy: 280, s: 70, yaw: -.7 }); if (i < 3) g.solid(M.box(-1, -1, 0, 2, 2, 2), i > 0 ? g.C.orange : g.C.gray, { edge: g.C.ink });
    return ['The tree lists everything', 'Click a row to select', 'Double-click to rename', 'Click the eye to hide'][i];
  });
  S('blender/properties-editor', (g, t) => {
    const tabs = ['Render', 'Output', 'Scene', 'World', 'Object', 'Modifiers', 'Data', 'Material'], i = Math.floor(t * 8);
    const body = ['Engine, samples', 'Resolution, file format', 'Units, gravity', 'Background and sky', 'Location, rotation, scale', 'Add Modifier stack', 'Mesh data, shape keys', 'Surface color and shine'];
    tabs.forEach((n, k) => g.box2(150, 28 + k * 44, 130, 38, n, k === i ? g.C.orange : g.C.gray, k === i));
    g.rect(290, 28, 330, 346, g.C.gray + '18', g.C.gray); g.text(tabs[i], 455, 90, g.C.ink, 24, 'center', true); g.text(body[i], 455, 140, g.C.mute, 16);
    for (let r = 0; r < 4; r++) g.rect(330, 180 + r * 40, 250, 28, g.C.blue + '33', g.C.blue, 1);
    return 'Each tab shows a different group of settings';
  });
  S('blender/object', (g, t) => {
    turn(g, t, { s: 60 }); g.floor(4);
    const b = Math.sin(t * TAU * 2) * .5;
    g.solids([cube(g, -2.5, 0, 0, 1.4), { mesh: M.sphere(0, 0, 1 + b, .8), color: g.C.orange }, { mesh: M.revolve([[.8, 0], [.02, 1.7], [0, 0]], TAU, 20), color: g.C.blue }].map((o, i) => { if (i === 2) o.mesh.v = o.mesh.v.map(v => [v[0] + 2.5, v[1], v[2]]); return o; }));
    return 'Each object has its own location, rotation and scale';
  });
  S('blender/collection', (g, t) => {
    const h = t > .5;
    g.rect(80, 70, 250, 260, g.C.blue + '18', g.C.blue, 2, 14); g.text('Hardware', 205, 98, g.C.blue, 18, 'center', true);
    g.rect(390, 70, 250, 260, g.C.orange + '18', g.C.orange, 2, 14); g.text('Printed Parts', 515, 98, g.C.orange, 18, 'center', true);
    for (let i = 0; i < 4; i++) { g.circle(140 + (i % 2) * 130, 170 + Math.floor(i / 2) * 100, 30, h ? null : g.C.blue + '99', g.C.blue); g.rect(425 + (i % 2) * 130, 145 + Math.floor(i / 2) * 100, 55, 55, g.C.orange + '99', g.C.orange); }
    return h ? 'One click hides a whole collection' : 'Objects grouped into folders';
  });
  S('blender/object-mode', (g, t) => {
    g.cam({ s: 60, yaw: -.7 }); g.floor(); const x = Math.sin(t * TAU) * 1.8;
    g.solid(M.box(x - .8, -.8, 0, 1.6, 1.6, 1.6), g.C.gray, { edge: g.C.orange }); g.dot3([x, 0, .8], g.C.orange, 5);
    keys(g, 'Object Mode  ⇄ Tab ⇄  Edit Mode');
    return 'The whole object moves as one item';
  });
  S('blender/edit-mode', (g, t) => {
    g.cam({ s: 70, yaw: -.7, cy: 280 }); g.floor(); const k = wave(t) * 1.2;
    const m = M.box(-1, -1, 0, 2, 2, 1.5); m.v[6] = [1, 1, 1.5 + k]; m.v[5] = [1, -1, 1.5 + k * .3];
    g.solid(m, g.C.gray, { edge: g.C.ink }); m.v.forEach((v, i) => g.dot3(v, i === 6 ? g.C.orange : g.C.ink, i === 6 ? 9 : 5));
    keys(g, 'Edit Mode: 1 vert · 2 edge · 3 face');
    return 'Only the picked vertices move; the mesh reshapes';
  });
  S('blender/sculpt-mode', (g, t) => {
    const bx = 220 + 280 * wave(t), pts = [];
    for (let i = 0; i <= 120; i++) { const x = 100 + i * 4.33, passed = x < bx || t > .5; pts.push([x, 270 - (passed ? 90 * Math.exp(-(((x - 340) / 80) ** 2)) : 0) - 8 * Math.sin(i / 9)]); }
    g.poly([...pts, [620, 350], [100, 350]], g.C.copper + '99', g.C.copper);
    const y = pts[Math.round((bx - 100) / 4.33)][1]; g.circle(bx, y, 45, g.C.orange + '22', g.C.orange, 3); g.arrow(bx, y - 110, bx, y - 50, g.C.ink, 3);
    keys(g, 'F size · Shift smooth · Ctrl invert');
    return 'A brush pushes many vertices at once, like clay';
  });
  S('blender/move-rotate-scale', (g, t) => {
    const s = Math.floor(t * 3), k = seg((t * 3) % 1, .1, .75); g.cam({ s: 62, yaw: -.7 }); g.floor(); g.axes();
    const x = s === 0 ? 1.8 * k : 0, a = s === 1 ? k * Math.PI / 2 : 0, z = s === 2 ? 1 + k : 1;
    const m = M.box(-.6, -.35, 0, 1.2, .7, .7); m.v = m.v.map(([X, Y, Z]) => [x + z * (X * Math.cos(a) - Y * Math.sin(a)), z * (X * Math.sin(a) + Y * Math.cos(a)), z * Z]);
    g.solid(m, g.C.orange, { edge: g.C.ink }); keys(g, ['G  X  3  Enter', 'R  Z  90  Enter', 'S  2  Enter'][s]);
    return ['Move along X', 'Rotate around Z', 'Scale uniformly'][s];
  });
  S('blender/apply-transforms', (g, t) => {
    const done = t > .55, w = lerp(100, 300, seg(t, .1, .4));
    g.rect(360 - w / 2, 130, w, 100, g.C.blue + '66', g.C.blue); g.rect(360 - w / 2 + (done ? 14 : 14 * w / 100), 144, w - (done ? 28 : 28 * w / 100), 72, g.C.bg, g.C.blue);
    g.text(`Scale X: ${done ? '1.000' : (w / 100).toFixed(3)}`, 360, 290, done ? g.C.green : g.C.orange, 22, 'center', true);
    keys(g, 'Ctrl+A  →  Scale');
    g.text(done ? 'Even border after applying' : 'Unapplied: tools stretch unevenly', 360, 335);
    return 'Same shape; applying resets the numbers to 1';
  });
  S('blender/object-origin', (g, t) => {
    const mid = t > .5, a = (t % .5) * 2 * TAU, ox = mid ? 360 : 250, oy = 220;
    g.ctx.translate(ox, oy); g.ctx.rotate(a); g.rect(mid ? -90 : 20, -40, 180, 80, g.C.gray + 'aa', g.C.ink); g.ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    g.dot(ox, oy, g.C.orange, 9); g.text('origin', ox, oy + 24, g.C.orange);
    return mid ? 'Origin at the center: spins in place' : 'Origin off the mesh: the object swings around it';
  });
  S('blender/3d-cursor', (g, t) => {
    g.cam({ s: 62, yaw: -.7 }); g.floor(); const P = [[0, 0, 0], [2, 1, 0], [-1.8, -1.2, 0]], i = Math.floor(t * 3), p = g.pr(P[i]);
    for (let k = 1; k <= i; k++) g.solid(M.sphere(P[k][0], P[k][1], .55, .55), g.C.gray);
    g.circle(p[0], p[1], 20, null, g.C.red, 4, [8, 8]); g.line(p[0] - 32, p[1], p[0] + 32, p[1], g.C.ink, 1); g.line(p[0], p[1] - 32, p[0], p[1] + 32, g.C.ink, 1);
    keys(g, i ? 'Shift+A adds at the cursor' : 'Shift+Right-click places it');
    return 'New objects appear wherever the cursor is';
  });
  S('blender/pivot-point', (g, t) => {
    const ind = t > .5, a = (t % .5) * 2 * Math.PI / 2;
    [[260, 220], [460, 180]].forEach(([x, y]) => { const c = ind ? [x, y] : [360, 200], dx = x - c[0], dy = y - c[1]; g.ctx.save(); g.ctx.translate(c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)); g.ctx.rotate(a); g.rect(-50, -25, 100, 50, g.C.gray + 'aa', g.C.orange, 3); g.ctx.restore(); if (ind) g.dot(x, y); });
    if (!ind) g.dot(360, 200, g.C.orange, 8);
    g.text(ind ? 'Individual Origins' : 'Median Point', 360, 45, g.C.ink, 22, 'center', true);
    return 'Orange dots mark what each rotation turns around';
  });
  S('blender/gizmo', (g, t) => {
    const s = Math.floor(t * 2), c = [360, 230]; g.cam({ s: 70, yaw: -.7, cy: 280 });
    const k = wave(t * 2); g.solid(M.box(-.8, -.8 + (s ? 0 : 0), s ? 0 : k, 1.6, 1.6, 1.6), g.C.gray, { edge: g.C.orange });
    if (!s) { g.arrow(...c, 520, 270, g.C.red, 6); g.arrow(...c, 480, 150, g.C.green, 6); g.arrow(...c, 360, 60 - k * 30, g.C.blue, k > .1 ? 9 : 6); }
    else { [[150, 50, g.C.blue], [50, 150, g.C.red], [120, 120, g.C.green]].forEach(([rx, ry, col], i) => { g.ctx.beginPath(); g.ctx.ellipse(...c, rx, ry, i === 2 ? .7 : 0, 0, TAU); g.ctx.strokeStyle = col; g.ctx.lineWidth = i ? 3 : 6; g.ctx.stroke(); }); }
    return s ? 'Rotate gizmo: drag a colored ring' : 'Move gizmo: drag a colored arrow';
  });
  S('blender/snapping', (g, t) => {
    const k = seg(t, .1, .8); let x = lerp(520, 330, k), y = lerp(40, 118, k); const snap = k > .82; if (snap) { x = 330; y = 130; }
    g.rect(190, 230, 140, 100, g.C.gray + '88', g.C.ink); g.rect(x, y, 100, 100, g.C.blue + '88', g.C.blue); g.dot(x, y + 100, g.C.blue, 7); g.dot(330, 230, g.C.orange, 8);
    if (snap) g.circle(330, 230, 22, null, g.C.orange, 3);
    keys(g, 'Shift+Tab: magnet on/off');
    return snap ? 'Snapped: the vertices meet exactly' : 'Dragging toward the target vertex';
  });
  S('blender/parenting', (g, t) => {
    const a = t * TAU, p = [360 + Math.sin(a) * 120, 220];
    const c = [p[0] + 130 * Math.cos(a), p[1] + 90 * Math.sin(a) * .6];
    g.line(...p, ...c, g.C.ink, 1.5, [6, 6]); g.rect(p[0] - 50, p[1] - 50, 100, 100, g.C.blue + 'aa', g.C.blue); g.circle(...c, 28, g.C.orange);
    g.text('parent', p[0], p[1], g.C.ink, 15, 'center', true); g.text('child', c[0], c[1], g.C.ink, 13);
    keys(g, 'Select child, then parent: Ctrl+P');
    return 'The child travels with its parent';
  });
  S('blender/empty', (g, t) => {
    g.cam({ s: 58, yaw: -.7 }); g.floor(); const a = t * TAU;
    g.solids([0, 1, 2].map(i => { const q = a + i * TAU / 3; return cube(g, 2 * Math.cos(q), 2 * Math.sin(q), 0, .8, g.C.blue); }));
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((v, i) => { g.line3([[0, 0, 0], v.map((q, k) => k < 2 ? 1.2 * (k ? v[0] * Math.sin(a) + v[1] * Math.cos(a) : v[0] * Math.cos(a) - v[1] * Math.sin(a)) : q * 1.6)], g.C.ink, 3); });
    g.text3('Empty (no geometry)', [0, 0, 2.2], g.C.orange, 15);
    return 'Rotating the invisible empty swings its children';
  });
  S('blender/extrude-region', (g, t) => {
    g.cam({ s: 62, yaw: -.7, cy: 300 }); g.floor(); const h = 1.6 * seg(t, .2, .55), s = lerp(1, .55, seg(t, .65, .9));
    g.solid(M.box(-1, -1, 0, 2, 2, 1.5), g.C.gray, { edge: g.C.ink });
    const top = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    if (h > .02) g.solid(M.rings([top.map(p => [...p, 1.5]), top.map(p => [p[0] * s, p[1] * s, 1.5 + h])]), g.C.gray, { edge: g.C.ink });
    g.poly(top.map(p => g.pr([p[0] * s, p[1] * s, 1.5 + h])), g.C.orange + 'cc', g.C.ink);
    keys(g, t < .6 ? 'E  (then move)' : 'S  to scale the new face');
    return 'New side faces connect the pulled face back to the mesh';
  });
  S('blender/inset', (g, t) => {
    const k = seg(t, .15, .5), d = 80 * k, push = seg(t, .6, .9);
    g.rect(210, 80, 300, 260, g.C.gray + '88', g.C.ink, 2, 0);
    g.rect(210 + d, 80 + d, 300 - 2 * d, 260 - 2 * d, push ? `rgba(40,50,70,${.55 * push})` : g.C.orange + 'aa', g.C.ink, 2, 0);
    [[210, 80, 1, 1], [510, 80, -1, 1], [210, 340, 1, -1], [510, 340, -1, -1]].forEach(([x, y, a, b]) => g.line(x, y, x + a * d, y + b * d));
    keys(g, push ? 'E  -0.5 sinks a recess' : 'I  insets the face');
    return 'A smaller face appears, joined by a ring of faces';
  });
  S('blender/loop-cut', (g, t) => {
    g.cam({ s: 72, yaw: -.7 + t * .6, cy: 300 }); g.floor(); g.solid(M.box(-1, -1, 0, 2, 2, 2.4), g.C.gray, { edge: g.C.ink });
    const n = t < .35 ? 1 : t < .65 ? 2 : 3;
    for (let i = 1; i <= n; i++) { const z = 2.4 * i / (n + 1); g.line3([[-1, -1, z], [1, -1, z], [1, 1, z]], g.C.yellow, 4); }
    keys(g, `Ctrl+R · scroll: ${n} cut${n > 1 ? 's' : ''}`);
    return 'A ring of new edges travels all the way around';
  });
  S('blender/bevel', (g, t) => {
    const n = [1, 2, 4, 8][Math.floor(t * 4)], r = .1 + .6 * seg((t * 4) % 1, 0, .8);
    g.cam({ s: 80, yaw: -.7 }); g.solid(M.prism(M.rounded(2.6, 2.4, r, n), 0, 1.4), g.C.gray, { edge: g.C.ink });
    keys(g, `Ctrl+B · segments: ${n}`);
    return n === 1 ? 'One segment is a flat chamfer' : 'More segments approach a round fillet';
  });
  S('blender/topology', (g, t) => {
    const good = t < .5; g.text(good ? 'Even quad flow' : 'Messy triangles and poles', 360, 35, good ? g.C.green : g.C.red, 20, 'center', true);
    const P = (i, j) => [180 + i * 60 + (good ? 0 : 28 * Math.sin(i * 7 + j * 3)), 80 + j * 55 + 18 * Math.sin(i / 6 * Math.PI) * (j - 2.5) / 2 + (good ? 0 : 22 * Math.cos(i * 5 + j * 11))];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; g.poly(q, g.C.blue + '22', g.C.blue, 1.5); if (!good) g.line(...q[(i + j) % 2], ...q[(i + j) % 2 + 2], g.C.blue, 1.5); }
    return 'Topology is how the mesh is wired, not just its shape';
  });
  S('blender/tri-quad-n-gon', (g, t) => {
    const split = t > .55;
    [[130, 3, 'Triangle'], [360, 4, 'Quad'], [590, 7, 'N-gon']].forEach(([x, n, name], k) => {
      const P = [...Array(n).keys()].map(i => [x + 90 * Math.cos(i / n * TAU - Math.PI / (n === 4 ? 4 : 2)), 200 + 90 * Math.sin(i / n * TAU - Math.PI / (n === 4 ? 4 : 2))]);
      g.poly(P, [g.C.green, g.C.blue, g.C.orange][k] + '55', g.C.ink); P.forEach(p => g.dot(...p, g.C.ink, 4));
      if (split) for (let i = 2; i < n - 1; i++) g.line(...P[0], ...P[i], g.C.ink, 1.5, [5, 5]);
      g.text(`${name}: ${n} sides`, x, 330, g.C.ink, 16);
    });
    return split ? 'On export every face becomes triangles' : 'Faces are named by their number of sides';
  });
  S('blender/normal', (g, t) => {
    const bad = t > .5; g.circle(360, 200, 100, g.C.blue + '22', g.C.blue, 3);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, f = bad && i % 5 === 2, c = Math.cos(a), s = Math.sin(a), r = f ? 45 : 160; g.arrow(360 + 100 * c, 200 + 100 * s, 360 + r * c, 200 + r * s, f ? g.C.red : g.C.green, 3); }
    keys(g, bad ? 'Shift+N recalculates outward' : 'All normals point out');
    return bad ? 'Red arrows are flipped faces' : 'The normal tells which side of a face is outside';
  });
  S('blender/manifold-non-manifold', (g, t) => {
    const s = Math.floor(t * 3); g.cam({ s: 75, yaw: -.8 + t, cy: 280 }); const m = M.box(-1.2, -1.2, 0, 2.4, 2.4, 1.8);
    g.solid({ v: m.v, f: s === 1 ? m.f.filter((_, i) => i !== 5) : m.f }, g.C.gray, { edge: g.C.ink });
    if (s === 1) g.line3([m.v[4], m.v[5], m.v[6], m.v[7], m.v[4]], g.C.red, 5);
    if (s === 2) { g.poly([[1.2, 1.2, 1.8], [-1.2, -1.2, 1.8], [-1.2, -1.2, 3], [1.2, 1.2, 3]].map(g.pr), g.C.red + '88', g.C.red); }
    return ['Manifold: every edge joins exactly two faces', 'Non-manifold: boundary edges around a hole', 'Non-manifold: a stray internal or extra face'][s];
  });
  S('blender/smooth-flat-shading', (g, t) => {
    g.cam({ s: 80, yaw: t * TAU, cx: 200 }); g.solid(M.sphere(0, 0, .5, 1.5, 14, 9), g.C.gray, { edge: g.C.ink });
    const gr = g.ctx.createRadialGradient(480, 165, 10, 520, 205, 125); gr.addColorStop(0, '#f0f2f6'); gr.addColorStop(1, '#4c5566'); g.circle(520, 205, 120, gr);
    g.text('Flat', 200, 370, g.C.ink, 18); g.text('Smooth', 520, 370, g.C.ink, 18);
    return 'Only the lighting differs; the geometry is the same';
  });
  S('blender/modifier', (g, t) => {
    const i = Math.floor(t * 4);
    ['Mesh (cube)', 'Array × 3', 'Bevel', 'Subdivision'].forEach((n, k) => g.box2(40, 70 + k * 68, 180, 46, n, k ? g.C.orange : g.C.blue, k <= i));
    for (let k = 0; k < 3; k++) g.arrow(130, 117 + k * 68, 130, 137 + k * 68);
    g.cam({ cx: 480, cy: 260, s: 55, yaw: -.6 });
    const xs = i >= 1 ? [-1.8, 0, 1.8] : [0];
    g.solids(xs.map(x => { const m = M.prism(M.rounded(1.3, 1.3, i >= 3 ? .5 : i >= 2 ? .2 : .01, i >= 3 ? 6 : 2), 0, 1.3); m.v = m.v.map(v => [v[0] + x, v[1], v[2]]); return { mesh: m, color: g.C.gray, edge: g.C.ink }; }));
    return 'The stack is evaluated from top to bottom';
  });
  S('blender/subdivision-surface', (g, t) => {
    const lv = Math.floor(t * 4); let P = [[220, 60], [500, 60], [500, 340], [220, 340]]; const base = P;
    for (let l = 0; l < lv; l++) { const n = P.length, Q = []; P.forEach((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n]; Q.push([(a[0] + 6 * p[0] + b[0]) / 8, (a[1] + 6 * p[1] + b[1]) / 8], [(p[0] + b[0]) / 2, (p[1] + b[1]) / 2]); }); P = Q; }
    g.poly(base, null, g.C.gray, 1.5, [6, 6]); g.poly(P, g.C.blue + '44', g.C.blue, 3); P.forEach(p => g.dot(...p, g.C.orange, 4));
    keys(g, `Level ${lv} · ${P.length} points`, 360, 378);
    return 'Each level splits edges and relaxes the shape';
  });
  S('blender/mirror-modifier', (g, t) => {
    const x = 70 * wave(t), half = [[360, 90], [450 + x, 120], [430, 220], [500 + x, 300], [360, 330]];
    g.poly(half, g.C.blue + '66', g.C.blue, 3); g.poly(half.map(p => [720 - p[0], p[1]]), g.C.orange + '33', g.C.orange, 3);
    g.line(360, 40, 360, 370, g.C.purple, 2, [10, 6]); g.dot(450 + x, 120, g.C.blue, 8); g.dot(270 - x, 120, g.C.orange, 8);
    g.text('generated', 200, 370, g.C.orange); g.text('you edit', 530, 370, g.C.blue);
    return 'Move a point on one side; its twin follows live';
  });
  S('blender/array-modifier', (g, t) => {
    const n = 1 + Math.floor(wave(t) * 5.99), off = 1.1; g.cam({ s: 55, yaw: -.6 }); g.floor(4);
    g.solids([...Array(n).keys()].map(i => cube(g, -3 + i * off * 1.1, 0, 0, .9, i ? g.C.blue : g.C.orange)));
    keys(g, `Array · Count ${n}`);
    return 'One real object, repeated at a constant offset';
  });
  S('blender/solidify', (g, t) => {
    const th = 4 + 46 * wave(t), arc = r => [...Array(33).keys()].map(i => { const a = Math.PI + i / 32 * Math.PI; return [360 + r * Math.cos(a), 310 + r * Math.sin(a)]; });
    g.poly([...arc(200), ...arc(200 - th).reverse()], g.C.blue + '88', g.C.blue); g.dim(360, 110, 360, 110 + th, (th / 20).toFixed(1));
    return 'A paper-thin surface gains a real wall thickness (side section)';
  });
  S('blender/boolean-modifier', (g, t) => {
    const x = lerp(170, 550, wave(t));
    g.rect(240, 120, 240, 180, g.C.gray, g.C.ink); g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(240, 120, 240, 180); g.ctx.clip(); g.circle(x, 130, 70, g.C.bg, g.C.ink); g.ctx.restore();
    g.circle(x, 130, 70, null, g.C.orange, 2, [6, 5]); g.text('cutter (wire)', x, 40, g.C.orange);
    return 'The hole follows the cutter until you apply';
  });
  const mesh2d = (g, n, jitter) => { const P = (i, j) => { const a = i / n * TAU, r = 150 * j / 5 * (1 + .22 * Math.sin(3 * a)); return [360 + r * Math.cos(a + jitter * j), 205 + r * Math.sin(a + jitter * j) * .85]; }; for (let i = 0; i < n; i++) for (let j = 1; j <= 5; j++) g.poly([P(i, j - 1), P(i, j), P(i + 1, j), P(i + 1, j - 1)], g.C.blue + '18', g.C.blue, 1); };
  S('blender/remesh', (g, t) => {
    const done = t > .5, size = [40, 28, 18, 12][Math.floor((t - .5) * 8)] || 40;
    if (!done) mesh2d(g, 9, .13);
    else for (let x = 160; x < 560; x += size) for (let y = 40; y < 370; y += size) { const dx = x + size / 2 - 360, dy = (y + size / 2 - 205) / .85, a = Math.atan2(dy, dx); if (Math.hypot(dx, dy) < 150 * (1 + .22 * Math.sin(3 * a))) g.rect(x, y, size, size, g.C.green + '33', g.C.green, 1, 0); }
    return done ? `Voxel remesh: even new cells (size ${size / 100})` : 'Original: uneven, stretched faces';
  });
  S('blender/decimate', (g, t) => {
    const n = Math.round(lerp(60, 7, seg(t, .15, .8))); mesh2d(g, n, 0);
    keys(g, `Faces: ${n * 5 * 40}`);
    return 'Fewer faces, roughly the same outline, until you go too far';
  });
  const nodes = (g, t, list) => { list.forEach(([n, x, y, col], i) => { if (i) { const [, px, py] = list[i - 1]; const on = t * (list.length) > i; g.ctx.beginPath(); g.ctx.moveTo(px + 140, py + 35); g.ctx.bezierCurveTo(px + 190, py + 35, x - 50, y + 35, x, y + 35); g.ctx.strokeStyle = on ? col : g.C.gray; g.ctx.lineWidth = 3; g.ctx.stroke(); if (on) { const k = (t * 8) % 1; g.dot(lerp(px + 140, x, k), lerp(py + 35, y + 35, ease(k)), col, 4); } } }); list.forEach(([n, x, y, col]) => { g.rect(x, y, 140, 70, g.C.bg, col, 2, 8); g.rect(x, y, 140, 22, col + '88'); g.text(n, x + 70, y + 11, g.C.ink, 12, 'center', true); g.dot(x, y + 45, col, 5); g.dot(x + 140, y + 45, col, 5); }); };
  S('blender/geometry-nodes', (g, t) => {
    nodes(g, t, [['Group Input', 20, 230, g.C.green], ['Subdivide', 200, 280, g.C.green], ['Transform', 380, 220, g.C.green], ['Group Output', 560, 270, g.C.green]]);
    g.cam({ cx: 360, cy: 150, s: 50, yaw: t * TAU }); const s = Math.min(3, Math.floor(t * 4));
    g.solid(M.prism(M.rounded(1.8 + (s > 1), 1.8 + (s > 1), s > 0 ? .6 : .02, s > 0 ? 4 : 1), 0, 1), g.C.blue, { edge: g.C.ink });
    return 'Geometry flows left to right through each node';
  });
  const ball = (g, x, y, r, base, rough, metal) => { const gr = g.ctx.createRadialGradient(x - r * .35, y - r * .4, 1, x, y, r); gr.addColorStop(0, rough < .4 ? '#ffffff' : base); gr.addColorStop(rough < .4 ? .18 : .6, base); gr.addColorStop(1, metal ? '#20160a' : '#10131a'); g.circle(x, y, r, gr); };
  S('blender/material', (g, t) => {
    [['Glossy plastic', '#2f7fd8', .1, false], ['Matte rubber', '#4a505c', .9, false], ['Brass', '#c99a3c', .2, true], ['Red paint', '#c83a3a', .3, false]].forEach(([n, c, r, m], i) => { const on = Math.floor(t * 4) === i; ball(g, 110 + i * 167, 190, on ? 82 : 66, c, r, m); g.text(n, 110 + i * 167, 310, on ? g.C.orange : g.C.ink, 15, 'center', on); });
    return 'Same shape, different materials';
  });
  S('blender/shader', (g, t) => {
    const rough = wave(t), x = 360, y = 300;
    g.rect(100, y, 520, 40, g.C.gray + '88', g.C.ink); g.arrow(150, 80, x - 8, y - 6, g.C.yellow, 5); g.text('light in', 160, 60);
    for (let i = -4; i <= 4; i++) { const a = -Math.PI / 4 + i * rough * .22, len = 250 - Math.abs(i) * rough * 20; g.arrow(x, y, x + len * Math.cos(a), y + len * Math.sin(a), g.C.yellow, 2 + 3 * (i === 0) * (1 - rough)); if (rough < .05) break; }
    g.text(`Roughness ${rough.toFixed(2)}`, 590, 60, g.C.orange, 20, 'center', true);
    return rough < .3 ? 'Smooth surface: a sharp mirror reflection' : 'Rough surface: light scatters widely';
  });
  S('blender/node-editor', (g, t) => { nodes(g, t, [['Texture Coord', 20, 90, g.C.purple], ['Checker', 200, 190, g.C.yellow], ['Principled', 380, 110, g.C.green], ['Output', 560, 200, g.C.green]]); g.text('Drag from socket to socket to connect', 360, 350, g.C.mute); return 'Data travels along the wires'; });
  const checker = (g, x, y, w, n, a, b) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.rect(x + i * w / n, y + j * w / n, w / n + .5, w / n + .5, (i + j) % 2 ? a : b, null, 0, 0); };
  S('blender/texture', (g, t) => {
    const n = [4, 8, 16][Math.floor(t * 3)]; checker(g, 90, 80, 240, n, g.C.blue, '#e8eef8'); g.arrow(350, 200, 420, 200, g.C.orange, 4);
    // an isometric cube: each visible face gets the same checker, darkened to suggest lighting
    const face = (o, u, v, shade) => {
      const P = (a, b) => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b], m = Math.max(2, n / 2);
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) g.poly([P(i / m, j / m), P((i + 1) / m, j / m), P((i + 1) / m, (j + 1) / m), P(i / m, (j + 1) / m)], (i + j) % 2 ? g.C.blue : '#e8eef8');
      g.poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], `rgba(0,0,0,${shade})`, g.C.ink, 1.5);
    };
    face([450, 140], [90, -50], [90, 50], 0); face([450, 140], [90, 50], [0, 115], .22); face([540, 190], [90, -50], [0, 115], .42);
    return `A pattern image wraps the surface (scale ${n})`;
  });
  S('blender/uv-map', (g, t) => {
    const k = seg(t, .15, .7), s = 70, cross = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];
    cross.forEach(([i, j], n) => { const fx = lerp(325 + (n % 3 - 1) * 14, 220 + i * s, k), fy = lerp(165 + Math.floor(n / 3) * 14, 90 + j * s, k); g.rect(fx, fy, s, s, [g.C.blue, g.C.orange, g.C.green, g.C.purple, g.C.red, g.C.yellow][n] + '88', g.C.ink, 2, 0); });
    g.text('U →', 360, 355); g.text('V ↑', 150, 200);
    return k < .05 ? 'Six cube faces stacked in 3D' : k < .99 ? 'Unfolding...' : 'Flat UV layout: the texture is painted here';
  });
  S('blender/camera', (g, t) => {
    const lens = lerp(24, 85, wave(t)), half = Math.atan(18 / lens);
    g.rect(70, 175, 70, 50, g.C.gray, g.C.ink); g.poly([[140, 188], [170, 172], [170, 228], [140, 212]], g.C.gray, g.C.ink);
    const x = 430, h = Math.tan(half) * (x - 170);
    g.poly([[170, 200], [x, 200 - h], [x, 200 + h]], g.C.orange + '22', g.C.orange); g.circle(x - 40, 200, 28, g.C.blue);
    g.rect(500, 100, 190, 200, null, g.C.ink, 2); g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(500, 100, 190, 200); g.ctx.clip(); g.circle(595, 200, 28 * 95 / h, g.C.blue); g.ctx.restore();
    g.text(`${lens.toFixed(0)} mm lens`, 300, 40, g.C.ink, 20, 'center', true); g.text('what it sees', 595, 325);
    return 'Longer lens = narrower view = subject looks bigger';
  });
  S('blender/render', (g, t) => {
    const done = Math.floor(t * 1.15 * 96);
    for (let i = 0; i < 96; i++) { const x = 168 + (i % 12) * 32, y = 40 + Math.floor(i / 12) * 38; if (i >= done) { g.rect(x, y, 31, 37, null, g.C.grid, 1, 0); continue; } const d = Math.hypot(x + 16 - 360, y + 19 - 190), shadow = Math.hypot((x - 390) / 2.2, y - 290) < 50; g.rect(x, y, 32, 38, d < 90 ? `rgb(${240 - d * 1.5},${150 - d},50)` : y > 250 ? (shadow ? '#4a5263' : '#8c95a8') : '#c5d4ea', null, 0, 0); }
    keys(g, `F12 · ${Math.min(100, done / .96).toFixed(0)}%`, 360, 372);
    return 'The image is computed tile by tile from camera, lights and materials';
  });
  const rays = (g, t, many) => {
    g.rect(80, 330, 560, 25, g.C.gray); g.circle(360, 260, 65, g.C.copper); g.circle(570, 70, 30, g.C.yellow); g.rect(60, 150, 40, 60, g.C.gray, g.C.ink);
    const n = many ? 1 + Math.floor(t * 14) : 3;
    for (let i = 0; i < n; i++) { const a = -2.2 + (i * 7 % 14) / 14 * 1.8, hit = [360 + 65 * Math.cos(a), 260 + 65 * Math.sin(a)]; g.path([[100, 180], hit, ...(many ? [[360 + 220 * Math.cos(a * 1.5 + i), 328], [570, 70]] : [[570, 70]])], i === n - 1 ? g.C.orange : g.C.yellow + '88', i === n - 1 ? 3 : 1.5); }
    return n;
  };
  S('blender/eevee', (g, t) => { rays(g, t, false); g.text('EEVEE: direct light and fast approximations', 360, 30, g.C.ink, 18, 'center', true); return 'Very quick: ideal for previews and animation'; });
  S('blender/cycles', (g, t) => { const n = rays(g, t, true); g.text(`Cycles: tracing bounced paths · samples ${n * 16}`, 360, 30, g.C.ink, 18, 'center', true); for (let i = 0; i < 160 * (1 - t); i++) g.rect(120 + (i * 97) % 480, 60 + (i * 53) % 270, 3, 3, g.C.mute); return 'Noise clears as samples accumulate'; });
  S('blender/keyframe', (g, t) => {
    const K = [[0, 100, 280], [.5, 360, 100], [1, 620, 280]], i = t < .5 ? 0 : 1, k = ease((t - K[i][0]) * 2);
    g.path([...Array(41).keys()].map(n => { const u = n / 40, j = u < .5 ? 0 : 1, q = ease((u - K[j][0]) * 2); return [lerp(K[j][1], K[j + 1][1], q), lerp(K[j][2], K[j + 1][2], q)]; }), g.C.gray, 2, [5, 6]);
    g.circle(lerp(K[i][1], K[i + 1][1], k), lerp(K[i][2], K[i + 1][2], k), 26, g.C.orange);
    g.line(100, 350, 620, 350, g.C.gray, 3); K.forEach(([u, x, y], n) => { g.poly([[x, 340], [x + 10, 350], [x, 360], [x - 10, 350]], g.C.yellow, g.C.ink); g.circle(x, y, 26, null, g.C.mute, 1.5); g.text('frame ' + [1, 60, 120][n], x, 385, g.C.mute, 12); });
    g.line(100 + 520 * t, 330, 100 + 520 * t, 370, g.C.blue, 3);
    return `Frame ${1 + Math.round(t * 119)}: Blender fills in the motion between keys`;
  });
  S('blender/armature', (g, t) => {
    const a = -1.2 + .5 * Math.sin(t * TAU), b = a + 1.1 * Math.sin(t * TAU + 1), p0 = [220, 340], p1 = [p0[0] + 150 * Math.cos(a), p0[1] + 150 * Math.sin(a)], p2 = [p1[0] + 140 * Math.cos(b), p1[1] + 140 * Math.sin(b)];
    g.path([p0, p1, p2], g.C.blue + '44', 56);
    [[p0, p1], [p1, p2]].forEach(([u, v]) => { const an = Math.atan2(v[1] - u[1], v[0] - u[0]), m = [lerp(u[0], v[0], .15), lerp(u[1], v[1], .15)], ox = -Math.sin(an) * 16, oy = Math.cos(an) * 16; g.poly([u, [m[0] + ox, m[1] + oy], v, [m[0] - ox, m[1] - oy]], g.C.gray, g.C.ink); g.dot(...u, g.C.orange, 8); }); g.dot(...p2, g.C.orange, 8);
    return 'Posing the bones bends the mesh around them';
  });
  S('blender/add-on-extension', (g, t) => {
    const on = t > .5; g.rect(50, 70, 330, 260, null, g.C.gray); g.text('Preferences › Add-ons', 215, 95, g.C.ink, 16, 'center', true);
    ['Node Wrangler', '3D-Print Toolbox', 'Rigify'].forEach((n, i) => { const c = i === 1 && on; g.rect(75, 130 + i * 55, 22, 22, c ? g.C.blue : null, g.C.ink); if (c) g.text('✓', 86, 141 + i * 55, '#ffffff', 16); g.text(n, 115, 141 + i * 55, g.C.ink, 16, 'left'); });
    g.rect(440, 70, 230, 260, g.C.gray + '22', g.C.gray); g.text('Sidebar (N)', 555, 95, g.C.mute);
    if (on) ['Volume', 'Non-manifold', 'Thin walls', 'Check All'].forEach((n, i) => g.box2(465, 120 + i * 50, 180, 36, n, g.C.orange));
    return on ? 'Enabling it adds new panels and tools' : 'Tick a box to enable an add-on';
  });
  S('blender/bpy', (g, t) => {
    const n = Math.floor(seg(t, .15, .85) * 5.99);
    g.rect(30, 70, 330, 260, '#1d1f23', g.C.gray);
    ['import bpy', '', 'for i in range(5):', '    bpy.ops.mesh.', '      primitive_cube_add(', '        location=(i*1.5, 0, 0))'].forEach((s, i) => g.text(s.replace(/^ +/, m => ' '.repeat(m.length)), 52, 105 + i * 32, i === 2 && n < 5 ? '#ffcf66' : '#d7dde8', 15, 'left'));
    g.cam({ cx: 540, cy: 230, s: 38, yaw: -.5 }); g.solids([...Array(n).keys()].map(i => cube(g, -3 + i * 1.5, 0, 0, .9, g.C.orange)));
    keys(g, 'Alt+P runs the script');
    return `Loop pass ${n} of 5: code does what clicks would`;
  });
})();
