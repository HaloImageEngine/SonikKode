// Diagrams for the File Formats and 3D Printing categories.
(() => {
  const { scene: S, seg, lerp, wave, ease, clamp, TAU, M } = CadViz;
  const bed = (g, y = 340) => g.rect(90, y, 540, 18, g.C.gray, g.C.ink);
  const nozzle = (g, x, y, col = g.C.copper) => { g.rect(x - 26, y - 58, 52, 30, g.C.gray, g.C.ink); g.poly([[x - 20, y - 28], [x + 20, y - 28], [x + 5, y - 4], [x - 5, y - 4]], col, g.C.ink); };
  const contents = (g, t, name, rows) => {
    g.rect(70, 110, 170, 190, g.C.blue + '22', g.C.blue, 3, 10); g.text('📄', 155, 180, g.C.ink, 48); g.text(name, 155, 260, g.C.ink, 22, 'center', true);
    rows.forEach(([n, yes], i) => { const on = t * (rows.length + 2) > i; if (!on) return; g.arrow(250, 205, 330, 50 + i * 52, yes ? g.C.green : g.C.gray); g.rect(340, 30 + i * 52, 320, 40, (yes ? g.C.green : g.C.red) + '22', yes ? g.C.green : g.C.red); g.text((yes ? '✓  ' : '✗  ') + n, 360, 50 + i * 52, g.C.ink, 15, 'left'); });
  };

  S('file-formats/f3d', (g, t) => { contents(g, t, '.f3d', [['Timeline history', true], ['Sketches and parameters', true], ['Bodies and components', true], ['Linked external designs', false], ['Opens in any CAD program', false]]); return 'A portable, still-editable copy of one Fusion design'; });
  S('file-formats/f3z', (g, t) => {
    const k = seg(t, .2, .65);
    g.rect(430, 90, 220, 240, g.C.orange + '22', g.C.orange, 3, 12); g.text('assembly.f3z', 540, 118, g.C.ink, 18, 'center', true);
    ['Frame design', 'Panel design', 'Bracket design'].forEach((n, i) => g.box2(lerp(70, 455, k), lerp(70 + i * 100, 150 + i * 56, k), 170, 44, n));
    if (k < .1) { g.path([[240, 92], [280, 192], [240, 292]], g.C.mute, 2, [5, 5]); g.text('linked', 320, 192, g.C.mute); }
    return 'Linked designs are bundled so the links survive';
  });
  const circleCompare = (g, t) => {
    const n = Math.round(lerp(6, 40, wave(t)));
    g.circle(200, 210, 120, g.C.blue + '33', g.C.blue, 3);
    const P = [...Array(n).keys()].map(i => [520 + 120 * Math.cos(i / n * TAU), 210 + 120 * Math.sin(i / n * TAU)]);
    g.poly(P, g.C.orange + '33', g.C.orange, 2); P.forEach(p => g.line(520, 210, ...p, g.C.orange, 1));
    return n;
  };
  S('file-formats/step', (g, t) => { contents(g, t, '.step', [['Exact curves and surfaces', true], ['Solid bodies', true], ['Assembly structure', true], ['Fusion timeline history', false], ['Editable in most CAD', true]]); return 'The neutral format for sharing exact solids'; });
  S('file-formats/stl', (g, t) => { const n = circleCompare(g, t); g.text('CAD: a true circle', 200, 360); g.text(`STL: ${n} triangles`, 520, 360, g.C.orange); g.text('no units · no color', 520, 50, g.C.mute); return 'More triangles look rounder but make bigger files'; });
  S('file-formats/3mf', (g, t) => { contents(g, t, '.3mf', [['Triangle mesh', true], ['Real units', true], ['Colors and materials', true], ['Several objects and plates', true], ['Fusion timeline history', false]]); return 'A modern print package that keeps more information than STL'; });
  S('file-formats/dxf', (g, t) => {
    const P = [[180, 100], [540, 100], [540, 300], [180, 300], [180, 100]], n = seg(t, .05, .75) * 4, i = Math.min(3, Math.floor(n)), k = n - i;
    g.grid(); g.path(P, g.C.gray, 1, [5, 5]);
    const x = lerp(P[i][0], P[i + 1][0], k), y = lerp(P[i][1], P[i + 1][1], k);
    g.path([...P.slice(0, i + 1), [x, y]], g.C.red, 4); g.circle(x, y, 9, g.C.yellow, g.C.red);
    [[240, 150], [480, 150], [240, 250], [480, 250]].forEach((p, j) => t > .78 + j * .04 && g.circle(...p, 20, null, g.C.red, 3));
    g.text('laser cutter following 2D lines', 360, 355);
    return 'DXF carries flat lines and arcs';
  });
  S('file-formats/obj', (g, t) => {
    const lines = ['v 0 0 0', 'v 1 0 0', 'v 1 1 0', 'v 0 1 0', 'vt 0 0', 'usemtl blue', 'f 1 2 3 4'], i = Math.min(6, Math.floor(t * 8));
    g.rect(60, 50, 250, 300, '#1d1f23', g.C.gray); lines.forEach((s, k) => g.text(s, 90, 85 + k * 38, k === i ? '#ffcf66' : k < i ? '#d7dde8' : '#555d6b', 17, 'left'));
    const P = [[420, 300], [620, 300], [620, 100], [420, 100]];
    if (i >= 6) g.poly(P, g.C.blue + '99', g.C.blue, 3);
    P.forEach((p, k) => { if (k <= i) { g.dot(...p, g.C.orange, 8); g.text(k + 1, p[0] + (k % 3 ? 20 : -20), p[1], g.C.ink, 16); } });
    return i < 4 ? 'v lines list vertex positions' : i < 6 ? 'vt = texture coordinate, usemtl = material' : 'f joins vertices into a face';
  });
  S('file-formats/mesh', (g, t) => {
    g.cam({ s: 110, yaw: t * TAU, cy: 220 }); const lv = Math.floor(t * 3);
    g.solid(M.sphere(0, 0, 0, 1.4, [8, 14, 26][lv], [5, 9, 16][lv]), g.C.blue, { edge: g.C.ink });
    g.text(['Coarse: 80 faces', 'Medium: 250 faces', 'Fine: 830 faces'][lv], 360, 35, g.C.ink, 20, 'center', true);
    return 'Flat polygons approximate a curved shape';
  });

  S('3d-printing/fdm-fff', (g, t) => {
    bed(g); const layers = 9, p = t * layers, n = Math.floor(p), k = p - n, dir = n % 2;
    for (let i = 0; i < n; i++) g.rect(230, 322 - i * 18, 260, 17, g.C.orange, g.C.copper, 1, 8);
    const x = dir ? 490 - 260 * k : 230 + 260 * k, y = 322 - n * 18;
    g.rect(dir ? x : 230, y, dir ? 490 - x : x - 230, 17, g.C.orange, g.C.copper, 1, 8); nozzle(g, x, y);
    g.path([[x, y - 58], [x + 40, 40], [610, 50]], g.C.orange, 4); g.circle(640, 60, 38, null, g.C.orange, 12); g.text('spool', 640, 120, g.C.mute);
    return `Layer ${n + 1}: melted filament laid on the layer below`;
  });
  S('3d-printing/slicer', (g, t) => {
    const k = seg(t, .25, .65), n = 14;
    for (let i = 0; i < n; i++) { const y = 330 - i * 19, w = 240 - Math.abs(i - 4) * 14, x = 200 - w / 2; g.rect(x, y - i * k * 0, w, 19 - 6 * k, g.C.blue + 'aa', k > .05 ? g.C.blue : null, 1, 0);
      if (t > .7 && (t - .7) / .3 * n > i) { g.rect(520 - w / 2, y, w, 13, g.C.orange + '66', g.C.orange, 2, 6); } }
    g.arrow(340, 200, 390, 200, g.C.ink, 3); g.text('model', 200, 370); g.text('toolpaths', 520, 370, g.C.orange);
    return 'The slicer cuts the model into printable layers';
  });
  S('3d-printing/g-code', (g, t) => {
    const cmds = [['G28            ; home all axes', 470, 300], ['G1 X20 Y20 Z0.2  ; to start', 470, 280], ['G1 X60 E2.0      ; print', 640, 280], ['G1 Y60 E4.0      ; print', 640, 110], ['G1 X20 E6.0      ; print', 470, 110], ['G1 Y20 E8.0      ; print', 470, 280]];
    const p = t * 6, i = Math.min(5, Math.floor(p)), k = p - i;
    g.rect(30, 70, 350, 260, '#1d1f23', g.C.gray); cmds.forEach((c, j) => g.text(c[0], 48, 105 + j * 40, j === i ? '#ffcf66' : '#aab4c6', 14, 'left'));
    const prev = i ? cmds[i - 1] : [0, 560, 200]; const x = lerp(prev[1], cmds[i][1], k), y = lerp(prev[2], cmds[i][2], k);
    const done = cmds.slice(1, Math.max(1, i)).map(c => [c[1], c[2]]); if (i >= 2) g.path([...done, [x, y]], g.C.orange, 7);
    g.circle(x, y, 10, g.C.blue, g.C.ink); g.text('top view', 555, 350, g.C.mute);
    return 'One text line, one machine action';
  });
  S('3d-printing/build-plate', (g, t) => {
    g.cam({ s: 1.35, yaw: -.55, pitch: .8, cy: 320, cx: 330 });
    g.solid(M.box(-128, -128, -6, 256, 256, 6), g.C.copper, { edge: g.C.ink });
    for (let i = -128; i <= 128; i += 32) { g.line3([[i, -128, 0], [i, 128, 0]], g.C.grid, 1); g.line3([[-128, i, 0], [128, i, 0]], g.C.grid, 1); }
    const parts = [[-110, -100, 90, 60], [10, -100, 100, 100], [-110, 10, 100, 80], [20, 30, 70, 70]];
    parts.forEach((p, i) => t * 5 > i && g.solid(M.box(p[0], p[1], lerp(90, 0, clamp(t * 5 - i)), p[2], p[3], 22), g.C.blue, { edge: g.C.ink }));
    g.text('256 × 256 mm', 360, 30, g.C.ink, 22, 'center', true);
    return 'Everything must fit inside the printable area';
  });
  S('3d-printing/layer-height', (g, t) => {
    const lh = [32, 16, 8][Math.floor(t * 3)], label = ['0.28 mm: fast, visible steps', '0.16 mm: balanced', '0.08 mm: smooth, slow'][Math.floor(t * 3)];
    for (let y = 340 - lh; y >= 80; y -= lh) { const h = (340 - y - lh / 2) / 260, w = 460 * Math.sqrt(Math.max(0, 1 - h * h * .92)); g.rect(360 - w / 2, y, w, lh - 1, g.C.orange + 'cc', g.C.copper, 1, lh / 2.5); }
    g.path([...Array(41).keys()].map(i => { const h = i / 40, w = 230 * Math.sqrt(1 - h * h * .92); return [360 + w, 340 - h * 260]; }), g.C.blue, 2, [6, 5]);
    g.text(label, 360, 40, g.C.ink, 21, 'center', true); bed(g, 342);
    return `${Math.round(260 / lh)} layers to build the same dome`;
  });
  S('3d-printing/nozzle', (g, t) => {
    const d = [.2, .4, .8][Math.floor(t * 3)], w = d * 150, k = (t * 3) % 1;
    g.poly([[260, 60], [460, 60], [460, 170], [360 + w / 2 + 18, 250], [360 - w / 2 - 18, 250], [260, 170]], g.C.copper, g.C.ink); g.rect(335, 20, 50, 70, g.C.orange);
    g.rect(360 - w / 2, 90, w, 160, g.C.orange, null, 0, 0); g.rect(120, 252, 240 + 240 * k + w / 2, 26 * d / .4 + 4, g.C.orange, g.C.copper, 1, 10);
    g.dim(360 - w / 2, 225, 360 + w / 2, 225, d + ' mm'); bed(g, 252 + 26 * d / .4 + 6);
    return ['Fine detail, slow', 'The everyday size', 'Fast and strong, coarse'][Math.floor(t * 3)];
  });
  const cross = (g, walls, density) => {
    g.rect(210, 55, 300, 300, g.C.bg, g.C.ink);
    g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(210 + walls * 14, 55 + walls * 14, 300 - walls * 28, 300 - walls * 28); g.ctx.clip();
    if (density > 0) { const s = 560 / density; for (let i = -400; i < 800; i += s) { g.line(210 + i, 55, 210 + i + 300, 355, g.C.orange, 5); g.line(510 - i, 55, 210 - i, 355, g.C.orange, 5); } }
    g.ctx.restore();
    for (let w = 0; w < walls; w++) g.rect(217 + w * 14, 62 + w * 14, 286 - w * 28, 286 - w * 28, null, g.C.blue, 11, 8);
  };
  S('3d-printing/perimeter', (g, t) => { const n = 1 + Math.floor(t * 4); cross(g, n, 12); g.text(`${n} wall loop${n > 1 ? 's' : ''} ≈ ${(n * .42).toFixed(2)} mm`, 360, 28, g.C.blue, 20, 'center', true); return 'Blue loops are walls; orange is infill'; });
  S('3d-printing/infill', (g, t) => { const d = [0, 10, 20, 40, 70][Math.floor(t * 5)]; cross(g, 2, d); g.text(`${d}% infill`, 360, 28, g.C.orange, 22, 'center', true); return 'Higher density uses more plastic and time'; });
  S('3d-printing/overhang', (g, t) => {
    const a = Math.round(lerp(0, 80, wave(t))), bad = a > 45, dx = Math.tan(a * Math.PI / 180) * 15;
    bed(g);
    for (let i = 0; i < 15; i++) { const sag = bad ? (a - 45) / 35 * i * 1.6 : 0; g.rect(180 + Math.min(dx, 34) * i, 322 - i * 17 + sag, 110, 16, bad && i > 6 ? g.C.red : g.C.orange, g.C.copper, 1, 8); }
    g.text(`${a}° from vertical`, 150, 50, bad ? g.C.red : g.C.green, 22, 'left', true);
    return bad ? 'Too steep: beads sag without support' : 'Each layer rests enough on the one below';
  });
  S('3d-printing/support', (g, t) => {
    const k = seg(t, 0, .55), off = seg(t, .7, .95), h = Math.floor(k * 14);
    bed(g);
    for (let i = 0; i < Math.min(h, 11); i++) g.rect(330, 322 - i * 17, 60, 16, g.C.orange, g.C.copper, 1, 4);
    for (let i = 11; i < h; i++) g.rect(180, 322 - i * 17, 360, 16, g.C.orange, g.C.copper, 1, 4);
    [200, 250, 440, 490].forEach((x, j) => { const dx = (j < 2 ? -1 : 1) * off * 180; for (let i = 0; i < Math.min(h, 11); i++) g.path([[x + dx, 337 - i * 17 + off * 20], [x + 18 + dx, 322 - i * 17 + off * 20], [x + 36 + dx, 337 - i * 17 + off * 20]], g.C.blue, 3); });
    return off > .05 ? 'Supports are peeled away afterward' : 'Blue support holds up the arms of the T';
  });
  S('3d-printing/bridging', (g, t) => {
    bed(g); g.rect(170, 170, 70, 170, g.C.orange, g.C.copper); g.rect(480, 170, 70, 170, g.C.orange, g.C.copper);
    const p = seg(t, .1, .7), x = 240 + 240 * p, sag = Math.sin(Math.PI * p) * 7 * (t < .75 ? 1 : .3);
    g.path([...Array(21).keys()].map(i => { const u = i / 20; return [240 + (x - 240) * u, 164 + Math.sin(Math.PI * u) * sag]; }), g.C.orange, 11);
    if (t < .75) nozzle(g, x, 160); g.dim(240, 300, 480, 300, '30 mm span');
    return 'Filament stretched across a gap, held at both ends';
  });
  const footprint = (g, kind, t) => {
    const k = seg(t, .15, .6);
    g.text('Top view', 190, 30, g.C.mute); g.text('Side view', 540, 30, g.C.mute);
    if (kind === 'brim') { for (let i = 1; i <= Math.round(k * 7); i++) g.rect(130 - i * 9, 140 - i * 9, 120 + i * 18, 120 + i * 18, null, g.C.blue, 6, 10 + i * 8); }
    else { g.rect(80, 90, 220 * Math.max(k, .01), 220, g.C.blue + '55', g.C.blue); for (let x = 90; x < 80 + 220 * k; x += 22) g.line(x, 92, x, 308, g.C.blue, 7); }
    g.rect(130, 140, 120, 120, g.C.orange, g.C.copper);
    g.rect(420, 330, 260, 14, g.C.gray);
    if (kind === 'brim') { g.rect(510 - 63 * k, 320, 80 + 126 * k, 10, g.C.blue); g.rect(510, 130, 80, 200, g.C.orange, g.C.copper); }
    else { g.rect(470, 300, 160, 30, g.C.blue + 'aa', g.C.blue); g.rect(510, 100, 80, 190, g.C.orange, g.C.copper); g.text('air gap', 665, 295, g.C.mute, 12); }
  };
  S('3d-printing/brim', (g, t) => { footprint(g, 'brim', t); return 'Brim: one thin layer of loops around the part'; });
  S('3d-printing/raft', (g, t) => { footprint(g, 'raft', t); return 'Raft: a thick base printed under the whole part'; });
  S('3d-printing/warping', (g, t) => {
    const w = seg(t, .15, .8) * 34; bed(g, 270);
    const top = [...Array(21).keys()].map(i => { const u = i / 10 - 1; return [360 + u * 240, 200 - w * u ** 4]; });
    g.poly([...top, ...top.map(p => [p[0], p[1] + 68]).reverse()], g.C.orange, g.C.copper);
    g.arrow(180, 150 - w, 300, 150 - w * .3, g.C.blue, 4); g.arrow(540, 150 - w, 420, 150 - w * .3, g.C.blue, 4); g.text('cooling plastic shrinks inward', 360, 90, g.C.blue);
    if (w > 15) { g.text('lifted!', 110, 285, g.C.red, 18); g.text('lifted!', 610, 285, g.C.red, 18); }
    return 'Shrinking upper layers peel the corners off the bed';
  });
  S('3d-printing/print-orientation', (g, t) => {
    const f = seg(t % .5 * 2, .55, .95), pull = (t % .5) * 2;
    [[200, false, 'Layers across the load: snaps'], [520, true, 'Layers along the load: holds']].forEach(([x, good, label]) => {
      const gap = good ? 0 : f * 36;
      g.rect(x - 40, 90 - gap, 80, 110, g.C.orange, g.C.copper); g.rect(x - 40, 200 + gap, 80, 110, g.C.orange, g.C.copper);
      for (let i = 1; i < 8; i++) { if (good) g.line(x - 40 + i * 10, 92, x - 40 + i * 10, 308, g.C.copper, 1); else g.line(x - 40, 90 + i * 28 + (i < 4 ? -gap : i > 4 ? gap : 0), x + 40, 90 + i * 28 + (i < 4 ? -gap : i > 4 ? gap : 0), g.C.copper, 1.5); }
      g.arrow(x, 80 - gap, x, 80 - gap - 20 - pull * 30, g.C.red, 4); g.arrow(x, 320 + gap, x, 340 + gap + pull * 20, g.C.red, 4); g.text(label, x, 385, good ? g.C.green : g.C.red, 15);
    });
    return 'FDM parts are weakest between layers';
  });
  S('3d-printing/multi-material', (g, t) => {
    bed(g); const cols = [g.C.blue, g.C.blue, g.C.blue, g.C.orange, g.C.orange, g.C.ink === '#1c2330' ? '#20242e' : '#e8ecf4'], n = Math.floor(t * 12);
    for (let i = 0; i < n; i++) g.rect(240, 318 - i * 20, 240, 19, cols[Math.floor(i / 2)], null, 0, 8);
    const x = 240 + 240 * ((t * 12) % 1); nozzle(g, x, 318 - n * 20, cols[Math.floor(n / 2)]);
    cols.filter((c, i) => i % 2 === 0 || i === 3 || i === 5).slice(0, 3);
    [g.C.blue, g.C.orange, cols[5]].forEach((c, i) => { g.circle(90, 90 + i * 85, 30, null, c, 14); if (Math.min(2, Math.floor(n / 4)) === i) g.text('▶', 140, 90 + i * 85, c, 18); });
    return 'Filament swaps at chosen layers to change color';
  });
  S('3d-printing/ams', (g, t) => {
    const cols = [g.C.blue, g.C.orange, g.C.green, g.C.red], s = Math.floor(t * 4);
    g.rect(40, 40, 400, 150, g.C.gray + '22', g.C.ink, 3, 14); g.text('AMS (4 slots)', 240, 215, g.C.mute);
    cols.forEach((c, i) => { g.circle(95 + i * 97, 115, 38, null, c, 16); g.ctx.save(); g.ctx.translate(95 + i * 97, 115); g.ctx.rotate(i === s ? t * 40 : 0); g.line(-30, 0, 30, 0, g.C.ink, 2); g.ctx.restore(); g.path([[95 + i * 97, 160], [240, 245]], c, i === s ? 6 : 1.5); });
    g.path([[240, 245], [380, 300], [560, 240]], cols[s], 6); nozzle(g, 560, 300, cols[s]); bed(g);
    g.rect(525, 302, 70, 36, cols[s], g.C.ink);
    return `Slot ${s + 1} is feeding the toolhead`;
  });
  const filament = (g, t, name, col, vals) => {
    g.circle(150, 200, 105, null, col, 44); g.circle(150, 200, 40, g.C.gray + '55', g.C.ink); g.text(name, 150, 200, g.C.ink, 18, 'center', true);
    ['Ease of printing', 'Heat resistance', 'Toughness', 'Stiffness', 'Flexibility'].forEach((n, i) => { const y = 70 + i * 62; g.text(n, 310, y - 14, g.C.ink, 14, 'left'); g.rect(310, y, 340, 18, g.C.grid, null, 0, 9); g.rect(310, y, Math.max(18, 340 * vals[i] / 5 * seg(t, i * .08, .35 + i * .08)), 18, col, null, 0, 9); });
    return 'Rough relative ratings out of five; check your spool’s data sheet';
  };
  S('3d-printing/pla', (g, t) => filament(g, t, 'PLA', g.C.green, [5, 1, 2, 5, 1]));
  S('3d-printing/petg', (g, t) => filament(g, t, 'PETG', g.C.blue, [4, 3, 4, 3, 2]));
  S('3d-printing/tpu', (g, t) => filament(g, t, 'TPU', g.C.purple, [2, 2, 5, 1, 5]));
  S('3d-printing/abs-asa', (g, t) => filament(g, t, 'ABS/ASA', g.C.orange, [2, 5, 4, 4, 2]));
})();
