// Diagrams for the Basics and Sketching categories.
(() => {
  const { scene: S, seg, lerp, wave, ease, clamp, TAU, M } = CadViz;
  const turn = (g, t, o = {}) => g.cam({ yaw: -0.9 + 0.5 * Math.sin(t * TAU), ...o });
  const bracket = [[-1.5, -1], [1.5, -1], [1.5, -.3], [-.7, -.3], [-.7, 1.2], [-1.5, 1.2]];

  S('basics/cad', (g, t) => {
    turn(g, t, { s: 70 }); g.floor();
    const h = 1.4 * seg(t, .3, .6);
    g.line3([...bracket, bracket[0]].map(p => [...p, 0]), g.C.orange, 3);
    if (h > .01) g.solid(M.prism(bracket, 0, h), g.C.blue, { edge: g.C.ink });
    if (t > .65) { g.text3('30 mm', [0, -1.5, 0], g.C.orange, 15); g.text3('14 mm', [1.9, -1, .7], g.C.orange, 15); }
    return t < .3 ? '1. Sketch an exact outline' : t < .65 ? '2. Give it depth' : '3. Every size is known and editable';
  });
  S('basics/cam', (g, t) => {
    const p = clamp(t * 1.15) * 5, row = Math.min(4, Math.floor(p)), k = p - row;
    g.rect(160, 90, 400, 220, g.C.gray + '55', g.C.ink);
    for (let i = 0; i <= row; i++) { const w = i < row ? 360 : 360 * k; g.rect(i % 2 ? 540 - w : 180, 100 + i * 42, w, 36, g.C.blue + '55', null, 0, 18); }
    const x = row % 2 ? 522 - 324 * k : 198 + 324 * k, y = 118 + row * 42;
    g.circle(x, y, 18, g.C.orange, g.C.ink); g.line(x - 12, y, x + 12, y, g.C.ink, 2);
    g.text('Stock block', 360, 60); g.text(`G1 X${(x - 160) / 4 | 0}.0 Y${(310 - y) / 4 | 0}.0 F800`, 360, 345, g.C.green, 18);
    return 'CAM plans the path a cutter follows and writes it as G-code';
  });
  S('basics/model', (g, t) => {
    const outs = ['Drawing', 'Render', 'STL / 3MF', 'Toolpaths'];
    g.cam({ cx: 190, cy: 240, s: 60, yaw: t * TAU }); g.solid(M.box(-1, -1, 0, 2, 2, 1.2), g.C.blue, { edge: g.C.ink }); g.solid(M.cyl(0, 0, 1.2, 1.8, .55), g.C.blue);
    g.text('One model', 190, 340, g.C.ink, 17, 'center', true);
    outs.forEach((n, i) => { const on = t * 5 > i + .5; g.arrow(300, 200, 450, 70 + i * 86, on ? g.C.orange : g.C.gray); g.box2(460, 45 + i * 86, 190, 52, n, g.C.orange, on); });
    return 'The model is the single source that everything else is made from';
  });
  S('basics/part', (g, t) => {
    const k = wave(t) * 1.3; g.cam({ s: 62 });
    g.solid(M.box(-1.5, -1, 0, 3, 2, .8), g.C.blue, { edge: g.C.ink });
    g.solid(M.box(-1.5, -1, .8 + k, 3, 2, .25), g.C.orange, { edge: g.C.ink });
    g.solid(M.cyl(1.1, -.6, 1.05 + k * 1.9, 1.35 + k * 1.9, .22), g.C.gray);
    g.text('Base: a part', 130, 300, g.C.blue); g.text('Lid: another part', 590, 150, g.C.orange); g.text('Screw: a third part', 590, 80, g.C.mute);
    return 'Each part is one physical piece';
  });
  S('basics/assembly', (g, t) => {
    const k = 1 - seg(t, .1, .7); g.cam({ s: 58, yaw: -.8 });
    g.floor();
    g.solid(M.box(-1.6, -1, 0, 3.2, 2, .3), g.C.blue, { edge: g.C.ink });
    g.solid(M.box(-1.6 - k * 2, -1, .3 + k, .4, 2, 1.2), g.C.green, { edge: g.C.ink });
    g.solid(M.box(1.2 + k * 2, -1, .3 + k, .4, 2, 1.2), g.C.green, { edge: g.C.ink });
    g.solid(M.box(-1.6, -1, 1.5 + k * 2.2, 3.2, 2, .25), g.C.orange, { edge: g.C.ink });
    return k > .05 ? 'Separate parts move into position...' : '...and become one assembly';
  });
  S('basics/origin', (g, t) => {
    turn(g, t, { s: 70 }); g.floor(); g.axes();
    const p = [1.8 * Math.cos(t * TAU), 1.8 * Math.sin(t * TAU), 1 + Math.sin(t * TAU * 2) * .6];
    g.line3([[0, 0, 0], [p[0], 0, 0], [p[0], p[1], 0], p], g.C.orange, 2, [6, 5]); g.dot3([0, 0, 0], g.C.ink, 7); g.dot3(p, g.C.orange, 8);
    return `Origin = (0, 0, 0).  Orange point = (${p.map(v => (v * 10).toFixed(0)).join(', ')}) mm`;
  });
  S('basics/axis', (g, t) => {
    g.cam({ s: 75, yaw: -.8 }); g.floor();
    const i = Math.floor(t * 3), k = (t * 3) % 1, off = wave(k) * 2, d = [0, 0, 0]; d[i] = off;
    g.axes(2.8); g.solid(M.box(-.35 + d[0], -.35 + d[1], d[2], .7, .7, .7), [g.C.red, g.C.green, g.C.blue][i]);
    return `Moving along the ${'XYZ'[i]} axis`;
  });
  S('basics/plane', (g, t) => {
    turn(g, t, { s: 72 }); const i = Math.floor(t * 3);
    const q = [[[-1.8, -1.8, 0], [1.8, -1.8, 0], [1.8, 1.8, 0], [-1.8, 1.8, 0]], [[-1.8, 0, -1.2], [1.8, 0, -1.2], [1.8, 0, 2], [-1.8, 0, 2]], [[0, -1.8, -1.2], [0, 1.8, -1.2], [0, 1.8, 2], [0, -1.8, 2]]];
    q.forEach((p, k) => g.poly(p.map(g.pr), k === i ? g.C.orange + '66' : g.C.blue + '18', k === i ? g.C.orange : g.C.blue, k === i ? 3 : 1));
    g.axes(2.4);
    return ['XY plane: the floor', 'XZ plane: the front', 'YZ plane: the side'][i];
  });
  S('basics/units', (g, t) => {
    const x0 = 80, in1 = 220, k = seg(t, .1, .6);
    g.rect(x0, 110, in1 * 2.5 * k, 40, g.C.blue + '55', g.C.blue);
    for (let i = 0; i <= 2.5 * 25.4; i++) { const x = x0 + i * in1 / 25.4; g.line(x, 200, x, i % 10 ? 210 : 224, g.C.ink, 1); if (i % 10 === 0) g.text(i, x, 240, g.C.mute, 12); }
    for (let i = 0; i <= 2; i++) { const x = x0 + i * in1; g.line(x, 280, x, 306, g.C.ink, 2); g.text(i + ' in', x, 325); }
    g.line(x0, 280, x0 + 2.5 * in1, 280); g.line(x0, 200, x0 + 2.5 * in1, 200); g.text('mm', 45, 215); g.text('inch', 45, 292);
    g.text(`${(2.5 * k).toFixed(2)} in  =  ${(2.5 * k * 25.4).toFixed(1)} mm`, 360, 60, g.C.ink, 24, 'center', true);
    return '1 inch = 25.4 mm exactly';
  });
  S('basics/tolerance', (g, t) => {
    const v = 20 + .35 * Math.sin(t * TAU * 3) * (1 - t * .3), ok = Math.abs(v - 20) <= .2, x = mm => 360 + (mm - 20) * 560;
    g.rect(x(19.8), 150, x(20.2) - x(19.8), 90, g.C.green + '33', g.C.green);
    g.line(60, 195, 660, 195, g.C.gray);
    [19.5, 19.8, 20, 20.2, 20.5].forEach(m => { g.line(x(m), 185, x(m), 205); g.text(m.toFixed(1), x(m), 265, g.C.mute); });
    g.poly([[x(v), 185], [x(v) - 12, 150], [x(v) + 12, 150]], ok ? g.C.green : g.C.red);
    g.text(`Measured ${v.toFixed(2)} mm`, 360, 90, ok ? g.C.green : g.C.red, 24, 'center', true);
    g.text(ok ? 'PASS' : 'FAIL', 360, 320, ok ? g.C.green : g.C.red, 22, 'center', true);
    return 'Specification: 20 mm ± 0.2 mm';
  });
  S('basics/clearance', (g, t) => {
    const gap = [0, .15, .4][Math.floor(t * 3)], k = seg((t * 3) % 1, .1, .7), pw = 120, hw = pw + gap * 90;
    g.rect(150, 200, 360 - 150 - hw / 2 + 0, 150, g.C.blue + '88', g.C.blue); g.rect(360 + hw / 2, 200, 570 - 360 - hw / 2, 150, g.C.blue + '88', g.C.blue);
    const y = gap === 0 ? Math.min(40 + k * 170, 78) : 40 + k * 170;
    g.rect(360 - pw / 2, y, pw, 130, g.C.orange + 'aa', g.C.orange);
    g.text(gap === 0 ? 'No gap: it jams' : gap === .15 ? 'Snug fit' : 'Loose fit', 600, 90, gap ? g.C.green : g.C.red, 18);
    g.text(`gap ${gap} mm per side`, 360, 375, g.C.ink, 16);
    return 'Clearance is a gap you design on purpose (drawn enlarged)';
  });
  S('basics/interference', (g, t) => {
    const k = wave(t), x = lerp(450, 300, k), over = Math.max(0, 380 - x);
    g.rect(180, 120, 200, 160, g.C.blue + '66', g.C.blue); g.rect(x, 150, 170, 100, g.C.orange + '66', g.C.orange);
    if (over) { g.rect(x, 150, over, 100, g.C.red + 'cc', g.C.red); g.text('Interference!', 360, 330, g.C.red, 22, 'center', true); }
    else g.text(`Clear gap ${((x - 380) / 10).toFixed(1)} mm`, 360, 330, g.C.green, 20);
    return 'Two solids cannot share the same space';
  });

  // ----- Sketching -----
  S('sketching/sketch', (g, t) => {
    g.grid(); const P = [[200, 300], [520, 300], [520, 230], [320, 230], [320, 90], [200, 90]];
    const n = seg(t, 0, .55) * 6;
    for (let i = 0; i < Math.ceil(n); i++) { const a = P[i], b = P[(i + 1) % 6], k = Math.min(1, n - i); g.line(...a, lerp(a[0], b[0], k), lerp(a[1], b[1], k), g.C.blue, 3); g.dot(...a); }
    if (t > .6) g.poly(P, g.C.blue + '33');
    if (t > .72) { g.dim(200, 335, 520, 335, '40'); g.dim(165, 90, 165, 300, '26'); }
    return t < .6 ? 'Draw the lines' : t < .72 ? 'The closed shape shades as a profile' : 'Add dimensions';
  });
  S('sketching/profile', (g, t) => {
    const closed = (t % .5) > .22, y = closed ? 0 : 34;
    g.path([[190, 100], [530, 100], [530, 300], [190, 300], [190, 100 + y]], g.C.blue, 4);
    if (closed) { g.poly([[190, 100], [530, 100], [530, 300], [190, 300]], g.C.blue + '33'); if (t > .5) { g.circle(360, 200, 60, g.C.bg, g.C.blue, 4); if (t > .75) g.circle(360, 200, 60, g.C.orange + '55', g.C.orange, 4); } }
    else { g.circle(190, 118, 26, null, g.C.red, 3); g.text('gap', 140, 118, g.C.red); }
    return !closed ? 'Open: no profile, cannot extrude a solid' : t > .75 ? 'The disc is a second profile you can pick' : 'Closed: a usable profile';
  });
  S('sketching/constraint', (g, t) => {
    const k = [seg(t, .1, .3), seg(t, .35, .55), seg(t, .6, .8)];
    const P = [[220, 300], [500, lerp(262, 300, k[0])], [lerp(540, 500, k[1]), lerp(100, 120, k[2])], [lerp(180, 220, k[1]), 120]];
    g.grid(); g.poly(P, g.C.blue + '22', g.C.blue, 4); P.forEach(p => g.dot(...p));
    [['Horizontal', 360, 330], ['Vertical', 580, 210], ['Parallel', 360, 85]].forEach((c, i) => k[i] > .9 && g.box2(c[1] - 55, c[2] - 15, 110, 30, c[0], g.C.green));
    return 'Constraints are rules that pull rough geometry into shape';
  });
  S('sketching/dimension', (g, t) => {
    const w = 20 + Math.round(wave(t) * 30), h = 20; const px = w * 8;
    g.grid(); g.rect(360 - px / 2, 120, px, h * 8, g.C.blue + '33', g.C.blue, 3, 0);
    g.dim(360 - px / 2, 320, 360 + px / 2, 320, w + ' mm'); g.dim(360 - px / 2 - 35, 120, 360 - px / 2 - 35, 280, h + ' mm');
    g.text(`width = ${w}`, 360, 60, g.C.ink, 22, 'center', true);
    return 'Change the number and the geometry follows';
  });
  S('sketching/fully-constrained', (g, t) => {
    const s = Math.floor(t * 4), free = s < 3, j = [30, 18, 8, 0][s] * Math.sin(t * 90);
    const col = free ? g.C.blue : g.C.ink;
    g.grid(); g.poly([[240, 120], [480 + j, 120 + j * (s < 2)], [480 + j, 280], [240, 280 - j * (s < 1)]], null, col, 4);
    g.dot(240, 280, g.C.orange, 7); g.text('origin', 215, 300, g.C.orange);
    if (s > 0) g.dim(240, 315, 480, 315, '30'); if (s > 1) g.dim(520, 120, 520, 280, '20');
    return ['Nothing fixed: it all drags', 'Width fixed: height still free', 'Both sizes: a little freedom remains', 'Fully constrained: curves turn black'][s];
  });
  S('sketching/construction-line', (g, t) => {
    const n = 6; g.circle(360, 200, 130, null, g.C.orange, 2, [10, 8]);
    g.line(180, 200, 540, 200, g.C.orange, 1.5, [10, 8]); g.line(360, 20, 360, 380, g.C.orange, 1.5, [10, 8]);
    g.circle(360, 200, 165, g.C.blue + '14', g.C.blue, 3);
    for (let i = 0; i < n; i++) if (t * 8 > i) g.circle(360 + 130 * Math.cos(i / n * TAU), 200 + 130 * Math.sin(i / n * TAU), 18, g.C.bg, g.C.blue, 3);
    return 'Dashed lines guide the holes but are not part of the profile';
  });
  S('sketching/spline', (g, t) => {
    const P = [[80, 280], [220, 90 + 120 * wave(t)], [390, 300 - 90 * wave(t)], [520, 110], [650, 230]];
    g.ctx.beginPath(); g.ctx.moveTo(...P[0]);
    for (let i = 0; i < 4; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; g.ctx.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, ...c); }
    g.ctx.strokeStyle = g.C.blue; g.ctx.lineWidth = 4; g.ctx.stroke();
    g.path(P, g.C.gray, 1, [4, 4]); P.forEach(p => g.dot(...p));
    return 'One smooth curve passes through every fit point';
  });
  S('sketching/arc', (g, t) => {
    const a = .15 + seg(t, 0, .8) * 4.6; g.circle(360, 200, 140, null, g.C.grid, 2, [5, 6]);
    g.arc(360, 200, 140, -a, 0, g.C.blue, 6); g.line(360, 200, 500, 200, g.C.mute); g.line(360, 200, 360 + 140 * Math.cos(a), 200 - 140 * Math.sin(a), g.C.mute);
    g.arc(360, 200, 36, -a, 0, g.C.orange, 3); g.dot(360, 200); g.text('center', 330, 222, g.C.mute); g.text('R 14', 430, 218, g.C.orange);
    g.text(`${(a * 180 / Math.PI).toFixed(0)}°  length ${(14 * a).toFixed(1)} mm`, 360, 375, g.C.ink, 17);
    return 'Center + radius + angle define an arc';
  });
  S('sketching/tangent', (g, t) => {
    const a = -Math.PI / 2 + Math.sin(t * TAU) * 1.1, x = 360 + 110 * Math.cos(a), y = 240 + 110 * Math.sin(a), dx = -Math.sin(a), dy = Math.cos(a);
    g.circle(360, 240, 110, g.C.blue + '22', g.C.blue, 4); g.line(x - 220 * dx, y - 220 * dy, x + 220 * dx, y + 220 * dy, g.C.orange, 4);
    g.line(360, 240, x, y, g.C.mute, 2, [6, 5]); g.dot(x, y, g.C.ink, 6);
    g.path([[x - 18 * Math.cos(a), y - 18 * Math.sin(a)], [x - 18 * Math.cos(a) + 18 * dx, y - 18 * Math.sin(a) + 18 * dy], [x + 18 * dx, y + 18 * dy]], g.C.ink, 1.5);
    return 'A tangent line touches at one point, at 90° to the radius';
  });
  S('sketching/offset', (g, t) => {
    const shape = d => M.rounded(300 - 2 * d, 200 - 2 * d, Math.max(2, 70 - d)).map(p => [p[0] + 360, p[1] + 200]);
    const d = 40 * wave(t); g.poly(shape(0), g.C.blue + '22', g.C.blue, 4); g.poly(shape(d), g.C.bg, g.C.orange, 3);
    g.dim(360, 100, 360, 100 + Math.max(d, 1), (d / 10).toFixed(1));
    return 'The copy keeps a constant distance all the way around';
  });
  S('sketching/trim', (g, t) => {
    const cut = t > .55, hov = t > .3 && !cut;
    const a = Math.acos(70 / 120);
    g.arc(290, 200, 120, a, TAU - a, g.C.blue, 4); g.arc(430, 200, 120, Math.PI + a, Math.PI - a + TAU, g.C.blue, 4);
    if (!cut) { g.arc(290, 200, 120, -a, a, hov ? g.C.red : g.C.blue, hov ? 6 : 4); g.arc(430, 200, 120, Math.PI - a, Math.PI + a, hov ? g.C.red : g.C.blue, hov ? 6 : 4); }
    if (hov) g.text('✂', 360, 200, g.C.red, 30);
    return cut ? 'Trimmed: one clean outline' : hov ? 'Hover shows the segments that will go' : 'Two overlapping circles';
  });
  S('sketching/project', (g, t) => {
    g.cam({ s: 62, yaw: -.8, cy: 290 }); const z = 3, k = seg(t, .2, .7);
    g.solid(M.box(-1.5, -1, 0, 3, 2, .6), g.C.blue, { edge: g.C.ink });
    const holes = [[-.8, 0], [.8, 0]]; holes.forEach(h => g.poly(M.circle(...h, .35).map(p => g.pr([...p, .6])), g.C.ink));
    g.poly([[-1.9, -1.4], [1.9, -1.4], [1.9, 1.4], [-1.9, 1.4]].map(p => g.pr([...p, z])), g.C.orange + '18', g.C.orange, 1);
    const zz = lerp(.6, z, k);
    [[[-1.5, -1], [1.5, -1], [1.5, 1], [-1.5, 1]], ...holes.map(h => M.circle(...h, .35))].forEach(c => g.poly(c.map(p => g.pr([...p, zz])), null, g.C.purple, 3));
    holes.forEach(h => g.line3([[...h, .6], [...h, zz]], g.C.purple, 1, [4, 4]));
    return 'Edges and holes are copied up onto the sketch plane';
  });
})();
