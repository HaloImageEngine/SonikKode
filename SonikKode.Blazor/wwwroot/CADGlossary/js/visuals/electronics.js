// Diagrams for the Fit and Assembly and Electronics categories.
(() => {
  const { scene: S, seg, lerp, wave, ease, clamp, TAU, M } = CadViz;
  const A = (g, pts, col = g.C.blue) => g.poly(pts, col + '88', col);
  const B = (g, pts) => g.poly(pts, g.C.orange + '88', g.C.orange);
  const slide = t => 90 * (1 - seg(t, .1, .65));

  S('fit-and-assembly/lap-joint', (g, t) => { const d = slide(t); A(g, [[90 - d, 150], [420 - d, 150], [420 - d, 200], [300 - d, 200], [300 - d, 250], [90 - d, 250]]); B(g, [[300 + d, 200], [420 + d, 200], [420 + d, 150], [630 + d, 150], [630 + d, 250], [300 + d, 250]]); if (!d) g.dim(300, 285, 420, 285, 'overlap'); return 'Overlapping steps give a large shared surface'; });
  S('fit-and-assembly/butt-joint', (g, t) => { const d = slide(t), bend = t > .75 ? seg(t, .75, .95) * 40 : 0; A(g, [[90 - d, 150], [360 - d, 150], [360 - d, 250], [90 - d, 250]]); B(g, [[360 + d + bend * .3, 150 + bend * .2], [630 + d, 150 + bend], [630 + d, 250 + bend], [360 + d, 250]]); if (t > .75) { g.arrow(610, 60, 610, 140 + bend, g.C.red, 5); g.text('weak under bending', 360, 330, g.C.red); } return 'End face to end face: simple, but little holding area'; });
  S('fit-and-assembly/tongue-and-groove', (g, t) => { const d = slide(t) * 1.4; A(g, [[90 - d, 130], [330 - d, 130], [330 - d, 175], [415 - d, 180], [420 - d, 190], [420 - d, 210], [415 - d, 220], [330 - d, 225], [330 - d, 270], [90 - d, 270]]); B(g, [[330 + d, 130], [630 + d, 130], [630 + d, 270], [330 + d, 270], [330 + d, 230], [428 + d, 230], [428 + d, 170], [330 + d, 170]]); g.text('tongue', 200 - d, 310, g.C.blue); g.text('groove', 520 + d, 310, g.C.orange); return 'The ridge locates the parts and adds glue area'; });
  S('fit-and-assembly/snap-fit', (g, t) => {
    const k = seg(t, .1, .7), x = lerp(60, 250, k), flex = Math.sin(Math.PI * clamp((k - .45) / .5)) * 26;
    B(g, [[390, 90], [640, 90], [640, 180], [470, 180], [470, 155], [430, 155], [430, 180], [390, 180]]); B(g, [[390, 250], [640, 250], [640, 320], [390, 320]]);
    A(g, [[x - 40, 188], [x + 180, 188 + flex], [x + 183, 162 + flex + (k > .97 ? 0 : 0)], [x + 214, 188 + flex], [x + 214, 208 + flex], [x - 40, 214]]);
    return k > .97 ? 'Click: the hook drops into the window' : flex > 2 ? 'The beam bends...' : 'Pushing the hook in';
  });
  S('fit-and-assembly/press-fit', (g, t) => {
    const k = seg(t, .1, .7), y = lerp(30, 190, k), stretch = k > .45 ? 7 : 0;
    A(g, [[180, 190], [300 - stretch, 190], [300 - stretch, 330], [180, 330]]); A(g, [[420 + stretch, 190], [540, 190], [540, 330], [420 + stretch, 330]]);
    g.poly([[310, y], [410, y], [424, y + 18], [424, y + 130], [296, y + 130], [296, y + 18]].map(p => p), g.C.orange + 'aa', g.C.orange);
    if (stretch) { g.arrow(300, 260, 250, 260, g.C.red, 4); g.arrow(420, 260, 470, 260, g.C.red, 4); g.text('friction holds it', 360, 370, g.C.red); }
    return 'A slightly oversize pin is squeezed in';
  });
  const screw = (g, t, kind) => {
    const k = seg(t, .1, .7), y = lerp(5, 100, k), top = kind === 'clear' ? 46 : 52;
    A(g, [[170, 150], [360 - top, 150], [360 - top, 220], [170, 220]]); A(g, [[360 + top, 150], [550, 150], [550, 220], [360 + top, 220]]);
    const low = 30;
    B(g, [[170, 222], [360 - low, 222], [360 - low, 370], [170, 370]]); B(g, [[360 + low, 222], [550, 222], [550, 370], [360 + low, 370]]);
    g.rect(325, y + 30, 70, 210, g.C.gray + 'ee', g.C.ink); g.rect(290, y, 140, 32, g.C.gray, g.C.ink);
    for (let i = y + 120; i < y + 236; i += 14) g.line(320, i, 400, i + 7, g.C.ink, 2);
    g.text('clearance hole', 100, 185, g.C.blue, 14); g.text('pilot hole', 100, 300, g.C.orange, 14);
    if (k > .97) { g.arrow(610, 160, 610, 215, g.C.green, 4); g.arrow(610, 290, 610, 235, g.C.green, 4); g.text('clamped', 660, 226, g.C.green, 14); }
  };
  S('fit-and-assembly/clearance-hole', (g, t) => { screw(g, t, 'clear'); return 'The screw passes freely through the top part and pulls it down'; });
  S('fit-and-assembly/pilot-hole', (g, t) => { screw(g, t, 'pilot'); return 'The smaller lower hole lets the threads bite into the plastic'; });
  S('fit-and-assembly/heat-set-insert', (g, t) => {
    const k = seg(t, .2, .65), y = lerp(110, 195, k), away = seg(t, .72, .92) * 150;
    A(g, [[170, 195], [318, 195], [322, 200], [322, 340], [170, 340]]); A(g, [[550, 195], [402, 195], [398, 200], [398, 340], [550, 340]]); g.rect(322, 340, 76, 20, g.C.blue + '88');
    if (k > .1) { g.circle(318, y + 60, 12, g.C.red + '55'); g.circle(402, y + 60, 12, g.C.red + '55'); }
    g.rect(315, y, 90, 100, g.C.yellow, g.C.ink); for (let i = 320; i < 402; i += 11) g.line(i, y + 4, i + 6, y + 96, g.C.copper, 2); g.rect(343, y, 34, 100, g.C.bg);
    g.rect(340, y - 80 - away, 40, 82, g.C.red, g.C.ink); g.rect(310, y - 190 - away, 100, 115, g.C.gray, g.C.ink); g.text('iron', 360, y - 135 - away);
    return away > 5 ? 'Cooled plastic grips the knurls' : 'Heat softens the hole as the brass insert sinks in';
  });
  S('fit-and-assembly/mating-surface', (g, t) => {
    const d = slide(t) * 1.2, flash = !d && Math.sin(t * 60) > 0;
    g.cam({ s: 60, yaw: -.6, cy: 290 });
    g.solid(M.box(-1.8, -1, 0, 3.6, 2, .9), g.C.blue, { edge: g.C.ink });
    g.solid(M.box(-1.8, -1, .9 + d / 55, 3.6, 2, .7), g.C.orange, { edge: g.C.ink, alpha: .85 });
    g.poly([[-1.8, -1, .9], [1.8, -1, .9], [1.8, 1, .9], [-1.8, 1, .9]].map(g.pr), (flash ? g.C.yellow : g.C.green) + '88', g.C.green, 3);
    return 'The highlighted faces touch: keep them flat and accurate';
  });

  // ----- Electronics -----
  const pcb = (g, x = 80, y = 50, w = 560, h = 300) => g.rect(x, y, w, h, g.C.board, '#0d4a2d', 3, 12);
  const pad = (g, x, y, r = 15) => { g.circle(x, y, r, '#d9b35a'); g.circle(x, y, r * .4, '#222'); };
  const flow = (g, pts, t, col = '#ffe37a') => { const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), total = L.reduce((a, b) => a + b, 0); for (let n = 0; n < 6; n++) { let d = ((t * 3 + n / 6) % 1) * total, i = 0; while (d > L[i] && i < L.length - 1) d -= L[i++]; g.dot(lerp(pts[i][0], pts[i + 1][0], d / L[i]), lerp(pts[i][1], pts[i + 1][1], d / L[i]), col, 4); } };

  S('electronics/pcb', (g, t) => {
    const s = Math.floor(t * 4); pcb(g); [[110, 80], [610, 80], [110, 320], [610, 320]].forEach(p => g.circle(...p, 12, g.C.bg, '#d9b35a', 4));
    const tr = [[[180, 140], [300, 140], [340, 180], [420, 180]], [[180, 260], [320, 260], [360, 240], [420, 240]], [[500, 210], [560, 210], [560, 140]]];
    if (s >= 1) tr.forEach(p => { g.path(p, g.C.copper, 8); flow(g, p, t); });
    if (s >= 2) [[180, 140], [180, 260], [560, 140]].forEach(p => pad(g, ...p));
    if (s >= 3) { g.rect(420, 160, 80, 100, '#1c1e22'); g.text('U1', 460, 210, '#fff'); g.text('R1', 180, 105, '#fff'); g.text('GND', 180, 295, '#fff'); }
    return ['The insulating board', '+ copper traces', '+ solder pads', '+ components and silkscreen labels'][s];
  });
  S('electronics/trace', (g, t) => {
    pcb(g);
    [[130, 6, '0.25 mm: signal'], [220, 18, '1 mm: about 1–2 A'], [310, 40, '2.5 mm: heavier power']].forEach(([y, w, n], i) => { const p = [[130, y], [430, y]]; g.path(p, g.C.copper, w); flow(g, p, t * (i + 1) * .7 % 1); g.text(n, 535, y, '#fff', 14); });
    return 'Wider copper carries more current with less heating (typical 1 oz copper)';
  });
  S('electronics/pad', (g, t) => {
    const feed = seg(t, .3, .65), away = seg(t, .72, .92);
    g.rect(130, 290, 460, 40, g.C.board); g.rect(290, 276, 140, 14, '#d9b35a');
    g.rect(352, 100, 16, 200, g.C.gray, g.C.ink);
    if (feed > 0) { const w = 68 * feed; g.poly([[360 - w, 276], [352, 276 - 62 * feed], [368, 276 - 62 * feed], [360 + w, 276]], '#c9ced8', g.C.ink); }
    g.path([[430 + away * 150, 262 - away * 150], [600 + away * 90, 120 - away * 90]], g.C.copper, 16);
    if (away < .5) g.path([[285 - (1 - feed) * 30, 255], [160, 150]], '#c9ced8', 5);
    g.text('pad', 250, 350, g.C.ink); g.text('component lead', 360, 75); g.text('iron', 640, 90, g.C.copper); g.text('solder', 140, 130, g.C.mute);
    return feed < .05 ? 'Heat pad and lead together' : away < .1 ? 'Feed solder into the joint' : 'A good joint: shiny and concave';
  });
  S('electronics/via', (g, t) => {
    g.rect(80, 150, 560, 110, g.C.board, '#0d4a2d'); g.text('FR-4 board (side section)', 360, 330);
    const p = [[100, 144], [360, 144], [360, 266], [620, 266]];
    g.path([[100, 144], [348, 144]], g.C.copper, 12); g.path([[372, 266], [620, 266]], g.C.copper, 12);
    g.rect(340, 144, 40, 122, '#d9b35a'); g.rect(352, 140, 16, 130, g.C.bg);
    g.path([[420, 144], [620, 144]], g.C.gray, 12); flow(g, p, t, '#fff2a8');
    g.text('top layer', 180, 115); g.text('via', 360, 100, g.C.orange, 18); g.text('bottom layer', 540, 295); g.text('another trace', 530, 115, g.C.mute);
    return 'Current dives through the plated hole to the other side';
  });
  S('electronics/schematic', (g, t) => {
    const closed = t > .35, col = closed ? g.C.orange : g.C.ink;
    g.path([[160, 150], [160, 90], [250, 90]], col, 3); g.path([[330, 90], [420, 90]], col, 3); g.path([[480, 90], [560, 90], [560, 180]], col, 3);
    g.path([[560, 240], [560, 320], [160, 320], [160, 210]], col, 3);
    g.line(130, 155, 190, 155, g.C.ink, 4); g.line(143, 172, 177, 172, g.C.ink, 7); g.line(130, 190, 190, 190, g.C.ink, 4); g.line(160, 190, 160, 210, col, 3); g.text('BT1 5 V', 85, 175);
    g.line(250, 90, closed ? 330 : 315, closed ? 90 : 45, g.C.ink, 4); g.dot(250, 90, g.C.ink); g.dot(330, 90, g.C.ink); g.text('SW1', 290, 125);
    g.path([[420, 90], [425, 75], [435, 105], [445, 75], [455, 105], [465, 75], [475, 105], [480, 90]], g.C.ink, 3); g.text('R1 330 Ω', 450, 45);
    if (closed) g.circle(560, 210, 55, g.C.yellow + '55');
    g.poly([[535, 185], [585, 185], [560, 230]], closed ? g.C.yellow : g.C.bg, g.C.ink, 3); g.line(535, 232, 585, 232, g.C.ink, 4); g.line(560, 180, 560, 185); g.line(560, 232, 560, 240);
    g.arrow(592, 200, 625, 180, g.C.ink); g.arrow(592, 222, 625, 202, g.C.ink); g.text('D1 LED', 650, 235);
    g.line(335, 320, 385, 320, g.C.ink, 3); g.line(360, 320, 360, 345, col, 3); g.line(335, 345, 385, 345, g.C.ink, 4); g.line(345, 355, 375, 355, g.C.ink, 4); g.line(354, 365, 366, 365, g.C.ink, 4); g.text('GND', 415, 355);
    if (closed) flow(g, [[160, 150], [160, 90], [560, 90], [560, 320], [160, 320], [160, 210]], t, g.C.red);
    return closed ? 'Switch closed: about 9 mA flows and the LED lights' : 'Switch open: no complete path, LED off';
  });
  S('electronics/footprint', (g, t) => {
    const y = lerp(-110, 0, seg(t, .15, .65));
    pcb(g, 200, 70, 320, 290);
    for (let i = 0; i < 4; i++) { pad(g, 285, 130 + i * 56); pad(g, 435, 130 + i * 56); }
    g.rect(310, 105, 100, 220, null, '#fff', 2); g.circle(262, 112, 5, '#fff'); g.text('pin 1', 232, 98, '#fff', 12);
    g.ctx.globalAlpha = .92; g.rect(305, 105 + y, 110, 220, '#1c1e22', g.C.gray); for (let i = 0; i < 4; i++) { g.rect(276, 124 + i * 56 + y, 32, 12, g.C.gray); g.rect(412, 124 + i * 56 + y, 32, 12, g.C.gray); } g.circle(325, 125 + y, 7, '#888'); g.ctx.globalAlpha = 1;
    return y < -3 ? 'The part lowers onto its footprint' : 'Pads, spacing and pin 1 all match';
  });
  S('electronics/header', (g, t) => {
    const n = 8, gap = lerp(110, 0, seg(t, .15, .65));
    g.rect(130, 270, 460, 46, g.C.board); g.rect(150, 240, 420, 30, '#1c1e22');
    g.rect(150, 90 - gap + 40, 420, 70, '#33373f', g.C.ink);
    for (let i = 0; i < n; i++) { const x = 176 + i * 52; g.rect(x - 5, 170, 10, 70, '#d9b35a'); g.rect(x - 5, 316, 10, 28, '#d9b35a'); g.rect(x - 8, 200 - gap, 16, 6, g.C.bg); g.text(i + 1, x, 365, g.C.mute, 13); }
    g.dim(176, 75 - gap * .3, 228, 75 - gap * .3, '2.54 mm');
    return gap > 3 ? 'A socket lines up with the pins' : 'Connected: 8 contacts, 7 × 2.54 = 17.8 mm end to end';
  });
  S('electronics/wire-channel', (g, t) => {
    pcb(g, 110, 40, 500, 330);
    const routes = [[[150, 110], [330, 110], [330, 250], [560, 250]], [[150, 180], [260, 180], [260, 320], [560, 320]], [[150, 300], [200, 300], [200, 70], [560, 70]]];
    routes.forEach(p => g.path(p, '#0b3d26', 24));
    [g.C.red, '#20242a', g.C.yellow].forEach((c, i) => { const k = clamp(t * 3.4 - i) * 3, p = routes[i], pts = [p[0]]; for (let s = 0; s < 3 && s < k; s++) { const u = Math.min(1, k - s); pts.push([lerp(p[s][0], p[s + 1][0], u), lerp(p[s][1], p[s + 1][1], u)]); } if (pts.length > 1) g.path(pts, c, 11); });
    [[135, 55], [585, 55], [135, 355], [585, 355]].forEach(p => g.circle(...p, 8, g.C.bg, '#fff', 2));
    return 'Each wire is guided along its own groove without crossing';
  });
  const word = 'HELLO';
  const font = { H: '101101111101101', E: '111100111100111', L: '100100100100111', O: '111101101101111' };
  const lit = (c, r) => { const i = Math.floor(c / 4), col = c % 4; return c >= 0 && i < word.length && r >= 0 && r < 5 && col < 3 && font[word[i]][r * 3 + col] === '1'; };
  S('electronics/hub75', (g, t) => {
    const row = Math.floor((t * 80) % 8), shift = Math.floor(t * 44) - 22;
    g.rect(40, 90, 110, 200, g.C.gray + '55', g.C.ink); g.text('ESP32', 95, 190, g.C.ink, 18, 'center', true);
    ['R1 G1 B1', 'R2 G2 B2', 'A B C D E', 'CLK LAT OE'].forEach((n, i) => { g.line(150, 125 + i * 45, 250, 125 + i * 45, [g.C.red, g.C.green, g.C.blue, g.C.orange][i], 4); g.text(n, 200, 112 + i * 45, g.C.ink, 11); });
    g.rect(250, 70, 440, 244, '#0b0d10', g.C.ink);
    for (let c = 0; c < 24; c++) for (let r = 0; r < 13; r++) { const on = lit(c + shift, r - 4); g.circle(265 + c * 18, 90 + r * 17, 6, on ? (r % 8 === row ? '#ffd27a' : '#e0671a') : r % 8 === row ? '#323a48' : '#181c22'); }
    g.text(`address lines select row pair ${row}`, 470, 345, g.C.mute);
    return 'Rows are refreshed in turn so fast that the picture looks steady';
  });
  S('electronics/pixel-pitch', (g, t) => {
    const i = Math.floor(t * 3), p = [2, 2.5, 3][i], s = p * 15;
    g.rect(60, 70, 64 * p * 1.5, 150, '#0b0d10', g.C.ink);
    const cell = 64 * p * 1.5 / 16;                    // one dot stands for a block of 4 x 4 LEDs
    for (let x = 60 + cell / 2; x < 60 + 64 * p * 1.5; x += cell) for (let y = 70 + cell / 2; y < 220 - cell / 3; y += cell) g.circle(x, y, cell * .3, '#e0671a');
    g.dim(60, 250, 60 + 64 * p * 1.5, 250, `64 px = ${64 * p} mm`);
    g.text(`P${p}`, 520, 110, g.C.orange, 40, 'center', true); g.text(`4 panels wide: ${256 * p} mm`, 520, 170, g.C.ink, 17);
    g.circle(280, 310, 9, '#e0671a'); g.circle(280 + s * 3, 310, 9, '#e0671a'); g.dim(280, 340, 280 + s * 3, 340, p + ' mm'); g.text('LED center to center (enlarged); each panel dot above = 4 × 4 LEDs', 360, 378, g.C.mute, 13);
    return 'A larger pitch makes the same pixel count physically bigger';
  });
})();
