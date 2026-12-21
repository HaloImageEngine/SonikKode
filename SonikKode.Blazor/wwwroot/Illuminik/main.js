import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PALETTE = {
  orange: 0xff6400,
  blue: 0x139cff,
  yellow: 0xffb300,
  white: 0xfff2dc,
};
const WHITE = new THREE.Color(0xffffff);
// Far above 1.0 so the tone mapper burns the core toward white while bloom keeps a saturated halo,
// like the neon filaments in the logo.
const FILAMENT_BOOST = 3.6;
const FILAMENT_WHITE = 0;

// ---------- Setup ----------

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 500);

const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#bg'), antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NeutralToneMapping;

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.25;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.85, 0.15, 0.9);
composer.addPass(bloom);
composer.addPass(new OutputPass());
// MSAA resolves before tone mapping, so a half-covered pixel of a very bright filament still clips
// to full brightness. SMAA runs after tone mapping and smooths those edges.
composer.addPass(new SMAAPass(window.innerWidth, window.innerHeight));

// ---------- Render quality ----------

// Each level is { supersample, msaa }. Supersampling must be a whole number: the browser shrinks the
// canvas with bilinear filtering, which only averages pixels cleanly at exactly 2x. `?q=2` or `?q=1`
// pins a level; otherwise it steps down if frames get slow.
const QUALITY_LEVELS = [
  { supersample: 2, msaa: 4 },
  { supersample: 1, msaa: 8 },
];
const MAX_BUFFER_PIXELS = 3840 * 2160 * 2;
const pinnedQuality = { 2: 0, 1: 1 }[new URLSearchParams(location.search).get('q')];
let qualityIndex = pinnedQuality ?? 0;
let renderSamples = -1;

function applyQuality() {
  const maxSize = renderer.capabilities.maxTextureSize;
  const native = window.devicePixelRatio;
  const cssPixels = window.innerWidth * window.innerHeight;
  let level = QUALITY_LEVELS[qualityIndex];
  if (cssPixels * (native * level.supersample) ** 2 > MAX_BUFFER_PIXELS) level = QUALITY_LEVELS.at(-1);
  const scale = Math.min(native * level.supersample, maxSize / window.innerWidth, maxSize / window.innerHeight);
  renderer.setPixelRatio(scale);
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Post-processing targets skip the canvas's built-in antialiasing, so they need their own MSAA.
  const samples = level.msaa;
  if (samples !== renderSamples) {
    renderSamples = samples;
    composer.reset(new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples }));
  }
  composer.setPixelRatio(scale);
  composer.setSize(window.innerWidth, window.innerHeight);}

const frameTimes = [];
let lastFrameAt = 0;

function watchFrameRate() {
  const now = performance.now();
  const gap = now - lastFrameAt;
  lastFrameAt = now;
  if (pinnedQuality !== undefined || document.hidden || gap > 250 || qualityIndex === QUALITY_LEVELS.length - 1) return;
  frameTimes.push(gap);
  if (frameTimes.length < 90) return;
  const average = frameTimes.reduce((sum, time) => sum + time, 0) / frameTimes.length;
  frameTimes.length = 0;
  if (average > 25) {
    qualityIndex++;
    applyQuality();
  }
}

applyQuality();

// ---------- Background ----------

function spaceTexture() {
  const s = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = s;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#010208';
  ctx.fillRect(0, 0, s, s);

  const nebulae = [
    [0.2, 0.3, 0.5, 'rgba(30, 110, 255, 0.22)'],
    [0.8, 0.7, 0.45, 'rgba(255, 100, 20, 0.12)'],
    [0.55, 0.1, 0.3, 'rgba(255, 190, 30, 0.08)'],
  ];
  for (const [x, y, r, color] of nebulae) {
    const g = ctx.createRadialGradient(x * s, y * s, 0, x * s, y * s, r * s);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }

  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.6 + 0.1})`;
    ctx.beginPath();
    ctx.arc(Math.random() * s, Math.random() * s, Math.random() * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

scene.background = spaceTexture();
scene.add(new THREE.AmbientLight(0x6688ff, 0.15));

// ---------- Bulb parts ----------

const brass = new THREE.MeshStandardMaterial({
  color: 0xd4a548,
  metalness: 1,
  roughness: 0.28,
  side: THREE.DoubleSide,
});
const insulator = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.6 });
const supportWire = new THREE.MeshStandardMaterial({ color: 0x9a9a9a, metalness: 1, roughness: 0.4 });

// Clear glass that picks up the lamp color mostly at its edges, like the tubes in the logo.
function glassMaterial(color, rimStrength, glow) {
  const material = new THREE.MeshPhysicalMaterial({
    color: color.clone().lerp(WHITE, 0.25),
    emissive: color,
    emissiveIntensity: glow,
    roughness: 0.04,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.rimColor = { value: color };
    shader.uniforms.rimStrength = rimStrength;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 rimColor;\nuniform float rimStrength;')
      .replace(
        '#include <opaque_fragment>',
        `float rim = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.5);
        outgoingLight += rimColor * rim * rimStrength;
        diffuseColor.a = clamp(diffuseColor.a + rim * 0.5, 0.0, 1.0);
        #include <opaque_fragment>`
      );
  };
  return material;
}

const RIM = 1.6;

// A lamp is one glowing color: its filament and glass brighten and dim together.
function makeLamp(color, { glow = 0.4 } = {}) {
  const base = new THREE.Color(color);
  const rimStrength = { value: RIM };
  const lamp = {
    color: base,
    filament: new THREE.MeshBasicMaterial({ color: base.clone().lerp(WHITE, FILAMENT_WHITE).multiplyScalar(FILAMENT_BOOST) }),
    glass: glassMaterial(base, rimStrength, glow),
    setLevel(level) {
      lamp.filament.color.copy(lamp.color).lerp(WHITE, FILAMENT_WHITE).multiplyScalar(FILAMENT_BOOST * level);
      lamp.glass.emissive.copy(lamp.color);
      lamp.glass.emissiveIntensity = glow * level;
      rimStrength.value = RIM * (0.35 + 0.65 * level);
    },
  };
  return lamp;
}

const P = (x, y, z = 0) => new THREE.Vector3(x, y, z);

function seg(x0, y0, x1, y1, n = 6) {
  return Array.from({ length: n + 1 }, (_, i) => P(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n));
}

function arc(cx, cy, r, a0, a1, n = 20) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return P(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  });
}

function path(...parts) {
  const out = [];
  for (const part of parts) {
    for (const p of part) if (!out.length || out.at(-1).distanceTo(p) > 1e-4) out.push(p);
  }
  return out;
}

// Wraps a coil of the given radius around any curve.
function coilAround(curve, radius, turns, samples) {
  const frames = curve.computeFrenetFrames(samples, false);
  const points = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const a = u * turns * Math.PI * 2;
    points.push(
      curve
        .getPointAt(u)
        .addScaledVector(frames.normals[i], Math.cos(a) * radius)
        .addScaledVector(frames.binormals[i], Math.sin(a) * radius)
    );
  }
  return new THREE.CatmullRomCurve3(points);
}

// Edison screw base. Top sits at y = 0 and it hangs downward.
function edisonBase(r) {
  const group = new THREE.Group();
  const collar = r * 0.25;
  const threads = r * 0.85;
  const h = collar + threads;
  const profile = [new THREE.Vector2(r * 0.9, r * 0.05), new THREE.Vector2(r * 1.02, 0), new THREE.Vector2(r * 1.02, -collar)];
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    profile.push(new THREE.Vector2(r * (0.95 + 0.07 * Math.sin(t * Math.PI * 6)), -collar - t * threads));
  }
  profile.push(new THREE.Vector2(r * 0.72, -h - r * 0.08));

  const tip = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.66, r * 0.42, r * 0.22, 24), insulator);
  tip.position.y = -h - r * 0.16;
  const contact = new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 16, 8), brass);
  contact.position.y = -h - r * 0.3;

  group.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 72), brass), tip, contact);
  return group;
}

// Shallow brass cup that the rounded end of a letter tube sits in. Top rim at y = 0.
function cupBase(r) {
  const profile = [
    new THREE.Vector2(r * 0.88, r * 0.12),
    new THREE.Vector2(r * 1.06, 0),
    new THREE.Vector2(r * 1.06, -r * 0.55),
    new THREE.Vector2(r * 0.92, -r * 0.85),
    new THREE.Vector2(r * 0.4, -r * 0.95),
    new THREE.Vector2(0.001, -r * 0.97),
  ];
  return new THREE.Mesh(new THREE.LatheGeometry(profile, 64), brass);
}

// A bent neon-style glass tube following `points`, with a glowing filament inside.
function glassStroke(points, lamp, { radius = 0.3, filament = 'line' } = {}) {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const length = curve.getLength();
  const segments = Math.max(16, Math.ceil(length * 24));

  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, segments, radius, 48, false), lamp.glass));
  const cap = new THREE.SphereGeometry(radius, 48, 24);
  for (const end of [points[0], points.at(-1)]) {
    const mesh = new THREE.Mesh(cap, lamp.glass);
    mesh.position.copy(end);
    group.add(mesh);
  }

  if (filament === 'helix') {
    const coil = coilAround(curve, radius * 0.55, length / 0.55, Math.ceil(length * 120));
    group.add(new THREE.Mesh(new THREE.TubeGeometry(coil, Math.ceil(length * 160), radius * 0.09, 10, false), lamp.filament));
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, segments, radius * 0.05, 10, false), supportWire));
  } else {
    group.add(new THREE.Mesh(new THREE.TubeGeometry(hairpin(curve, radius * 0.38, 240), segments * 4, radius * 0.08, 10, true), lamp.filament));
  }

  for (const [u, dir] of [
    [0, 1],
    [1, -1],
  ]) {
    const mount = new THREE.Mesh(mountGeometry, stemGlass);
    mount.scale.setScalar(radius);
    mount.position.copy(curve.getPointAt(u));
    mount.quaternion.setFromUnitVectors(UP, curve.getTangentAt(u).multiplyScalar(dir));
    group.add(mount);
  }
  return group;
}

// Two parallel glowing lines that follow a stroke and loop around at both ends.
function hairpin(curve, offset, samples = 120) {
  const left = [];
  const right = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u);
    const side = P(-t.y, t.x, 0).normalize();
    const pinch = Math.max(0.2, Math.min(1, u / 0.05, (1 - u) / 0.05));
    left.push(p.clone().addScaledVector(side, offset * pinch));
    right.unshift(p.clone().addScaledVector(side, -offset * pinch));
  }
  return new THREE.CatmullRomCurve3([...left, ...right], true, 'centripetal');
}

const UP = new THREE.Vector3(0, 1, 0);
const stemGlass = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  roughness: 0.1,
  transparent: true,
  opacity: 0.14,
  depthWrite: false,
});
// Small glass stem the filament hangs from, pointing into the tube from each end.
const mountGeometry = new THREE.CylinderGeometry(0.05, 0.16, 0.55, 10).translate(0, 0.275, 0);

// The capital I: a wider vintage tube with a slight barrel bulge and a tall hexagonal filament
// around a center rod, so it reads differently from the l's.
function vintageI(lamp, height, { radius = 0.42, bulge = 0.14 } = {}) {
  const group = new THREE.Group();
  const bottom = -radius * 0.7;
  const bodyStart = bottom + radius;
  const bodyEnd = height - radius;

  const profile = [];
  for (let i = 0; i <= 12; i++) {
    const a = -PI / 2 + (i / 12) * (PI / 2);
    profile.push(new THREE.Vector2(Math.max(Math.cos(a) * radius, 0.001), bodyStart + Math.sin(a) * radius));
  }
  for (let i = 1; i < 40; i++) {
    const s = i / 40;
    profile.push(new THREE.Vector2(radius * (1 + bulge * Math.sin(PI * s)), bodyStart + s * (bodyEnd - bodyStart)));
  }
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * (PI / 2);
    profile.push(new THREE.Vector2(Math.max(Math.cos(a) * radius, 0.001), bodyEnd + Math.sin(a) * radius));
  }
  group.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 72), lamp.glass));

  const w = radius * 0.72;
  const top = height - radius * 1.5;
  const outline = [
    P(-0.06, 0.3),
    P(-w, 0.95),
    P(-w, top - 0.55),
    P(-0.14, top),
    P(0.14, top),
    P(w, top - 0.55),
    P(w, 0.95),
    P(0.06, 0.3),
  ];
  const hexagon = new THREE.CurvePath();
  for (let i = 0; i < outline.length - 1; i++) hexagon.add(new THREE.LineCurve3(outline[i], outline[i + 1]));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(hexagon, 240, 0.04, 10, false), lamp.filament));

  const rod = new THREE.CatmullRomCurve3(seg(0, 0.3, 0, top - 0.35));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(rod, 12, 0.035, 6, false), lamp.filament));

  const mount = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 16), lamp.glass);
  mount.position.y = top + 0.25;
  mount.rotation.x = PI;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.45, 12), lamp.glass);
  stem.position.y = 0.1;
  group.add(mount, stem);
  return group;
}

// Round "G" bulb with a horizontal coiled filament, like the dots on the i's.
function globeBulb(radius, lamp, { base = true } = {}) {
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), lamp.glass));

  const coilLine = new THREE.CatmullRomCurve3(seg(-radius * 0.55, 0, radius * 0.55, 0));
  group.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(coilAround(coilLine, radius * 0.22, 6, 240), 240, radius * 0.035, 6, false),
      lamp.filament
    )
  );

  if (base) {
    for (const side of [-1, 1]) {
      const wire = new THREE.CatmullRomCurve3([P(side * radius * 0.55, 0), P(side * radius * 0.18, -radius * 0.9)]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(wire, 4, radius * 0.015, 4, false), supportWire));
    }
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.5, radius * 0.38, radius * 0.45, 32), lamp.glass);
    neck.position.y = -radius * 0.97;
    const screw = edisonBase(radius * 0.38);
    screw.position.y = -radius * 1.18;
    group.add(neck, screw);
  }
  return group;
}

// Straight vintage "T" tube bulb standing on its base (base top at y = 0).
function tubeBulb({ length, radius, lamp, filament = 'cage' }) {
  const group = new THREE.Group();

  const glass = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 8, 32), lamp.glass);
  glass.position.y = length / 2 + radius * 0.6;
  group.add(glass);

  const y0 = radius * 0.9;
  const y1 = length + radius;
  let wire;
  if (filament === 'cage') {
    const cage = new THREE.CurvePath();
    const strands = 8;
    const ring = radius * 0.45;
    for (let i = 0; i < strands; i++) {
      const a0 = (i / strands) * Math.PI * 2;
      const a1 = ((i + 1) / strands) * Math.PI * 2;
      cage.add(
        new THREE.LineCurve3(
          P(Math.cos(a0) * ring, i % 2 ? y1 : y0, Math.sin(a0) * ring),
          P(Math.cos(a1) * ring, i % 2 ? y0 : y1, Math.sin(a1) * ring)
        )
      );
    }
    wire = new THREE.TubeGeometry(cage, strands * 24, radius * 0.03, 6, false);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.08, radius * 0.2, y1 - y0, 12), lamp.glass);
    stem.position.y = (y0 + y1) / 2;
    group.add(stem);
  } else {
    const core = new THREE.CatmullRomCurve3(seg(0, y0, 0, y1));
    wire = new THREE.TubeGeometry(coilAround(core, radius * 0.35, (y1 - y0) / 0.18, 200), 260, radius * 0.06, 6, false);
  }
  group.add(new THREE.Mesh(wire, lamp.filament));
  group.add(edisonBase(radius * 0.95));
  return group;
}

// ---------- Illuminik wordmark (replaces the torus) ----------

const X_HEIGHT = 2.6;
const ASCENDER = 4.2;
const PI = Math.PI;

const GLYPHS = [
  { w: 0, strokes: [], custom: { build: vintageI, color: 'orange' }, bases: [0], screw: true, baseRadius: 0.42 },
  { w: 0, strokes: [{ pts: seg(0, 0, 0, ASCENDER), color: 'blue', filament: 'helix' }], bases: [0], screw: true },
  { w: 0, strokes: [{ pts: seg(0, 0, 0, ASCENDER), color: 'blue', filament: 'helix' }], bases: [0], screw: true },
  {
    w: 1.6,
    strokes: [
      {
        pts: path(seg(0, X_HEIGHT, 0, 0.8), arc(0.8, 0.8, 0.8, PI, 2 * PI), seg(1.6, 0.8, 1.6, X_HEIGHT)),
        color: 'yellow',
      },
    ],
    bases: [],
  },
  {
    w: 2.8,
    strokes: [
      {
        pts: path(seg(0, 0, 0, X_HEIGHT - 0.7), arc(0.7, X_HEIGHT - 0.7, 0.7, PI, 0), seg(1.4, X_HEIGHT - 0.7, 1.4, 0)),
        color: 'orange',
      },
      { pts: path(arc(2.1, X_HEIGHT - 0.7, 0.7, PI, 0), seg(2.8, X_HEIGHT - 0.7, 2.8, 0)), color: 'orange' },
    ],
    bases: [0, 1.4, 2.8],
  },
  { w: 0, strokes: [{ pts: seg(0, 0, 0, X_HEIGHT), color: 'white' }], bases: [0], dot: 'blue' },
  {
    w: 1.6,
    strokes: [
      {
        pts: path(seg(0, 0, 0, X_HEIGHT - 0.8), arc(0.8, X_HEIGHT - 0.8, 0.8, PI, 0), seg(1.6, X_HEIGHT - 0.8, 1.6, 0)),
        color: 'blue',
        filament: 'helix',
      },
    ],
    bases: [0, 1.6],
  },
  { w: 0, strokes: [{ pts: seg(0, 0, 0, X_HEIGHT), color: 'yellow' }], bases: [0], dot: 'orange' },
  {
    w: 1.6,
    strokes: [
      { pts: seg(0, 0, 0, ASCENDER), color: 'white' },
      { pts: seg(0.3, 1.25, 1.55, X_HEIGHT), color: 'orange' },
      { pts: seg(0.62, 1.6, 1.65, 0.05), color: 'orange' },
    ],
    bases: [0],
  },
];

function buildWordmark() {
  const group = new THREE.Group();
  const letters = [];
  const gap = 0.95;
  let x = 0;

  GLYPHS.forEach((glyph) => {
    const letter = new THREE.Group();
    letter.position.x = x;

    const lamps = new Map();
    const lampFor = (name) => {
      if (!lamps.has(name)) lamps.set(name, makeLamp(PALETTE[name]));
      return lamps.get(name);
    };

    if (glyph.custom) letter.add(glyph.custom.build(lampFor(glyph.custom.color), ASCENDER));
    for (const stroke of glyph.strokes) letter.add(glassStroke(stroke.pts, lampFor(stroke.color), stroke));
    for (const bx of glyph.bases) {
      const base = glyph.screw ? edisonBase(glyph.baseRadius ?? 0.34) : cupBase(0.32);
      base.position.set(bx, glyph.screw ? -0.12 : 0.02, 0);
      letter.add(base);
    }
    if (glyph.dot) {
      const dot = globeBulb(0.55, lampFor(glyph.dot), { base: false });
      dot.position.set(0, X_HEIGHT + 1.15, 0);
      letter.add(dot);
    }

    group.add(letter);
    letters.push({ lamps: [...lamps.values()], center: x + glyph.w / 2, onAt: Infinity, flickerUntil: 0 });
    x += glyph.w + gap;
  });

  const width = x - gap;
  for (const letter of group.children) letter.position.x -= width / 2;
  for (const letter of letters) letter.center -= width / 2;
  return { group, letters };
}

const wordmark = buildWordmark();
scene.add(wordmark.group);

for (const [color, x] of [
  [PALETTE.orange, -6],
  [PALETTE.blue, 0],
  [PALETTE.yellow, 6],
]) {
  // Kept low: strong colored fill tints every tube the same pink instead of its own color.
  const light = new THREE.PointLight(color, 3);
  light.position.set(x, 2, 3);
  scene.add(light);
}

// ---------- Giant globe bulb (replaces the moon) ----------

const globeLamp = makeLamp(PALETTE.blue, { glow: 0.4 });
const globe = globeBulb(3.2, globeLamp);
globe.position.set(9, 5, -22);
const globeLight = new THREE.PointLight(PALETTE.blue, 40);
globeLight.position.z = 4;
globe.add(globeLight);
scene.add(globe);

// ---------- Giant vintage tube bulb (replaces the avatar cube) ----------

const tubeLamp = makeLamp(PALETTE.orange, { glow: 0.4 });
const tube = tubeBulb({ length: 7, radius: 1.1, lamp: tubeLamp, filament: 'cage' });
tube.position.set(-13, -3, -44);
tube.rotation.z = 0.25;
const tubeLight = new THREE.PointLight(PALETTE.orange, 40);
tubeLight.position.set(0, 4, 3);
tube.add(tubeLight);
scene.add(tube);

// ---------- WLED ring of 16 bulbs (finale) ----------

const RING_BULBS = 16;
const ring = new THREE.Group();
ring.position.set(0, 2.5, -90);
const ringLamps = [];
for (let i = 0; i < RING_BULBS; i++) {
  const lamp = makeLamp(0xffffff);
  const holder = new THREE.Group();
  holder.rotation.z = (i / RING_BULBS) * Math.PI * 2 - Math.PI / 2;
  const bulb = tubeBulb({ length: 1.6, radius: 0.32, lamp, filament: 'helix' });
  bulb.position.y = 5.2;
  holder.add(bulb);
  ring.add(holder);
  ringLamps.push(lamp);
}
ring.add(
  new THREE.Mesh(
    new THREE.TorusGeometry(4.6, 0.35, 16, 96),
    new THREE.MeshStandardMaterial({ color: 0x0b0d12, metalness: 0.6, roughness: 0.4 })
  )
);
const ringLight = new THREE.PointLight(0xffffff, 120);
ring.add(ringLight);
scene.add(ring);

// ---------- Floating mini bulbs (replace the stars) ----------

// Soft additive lens flares (bright core, faint halo, thin horizontal streak). They fade out near the
// camera so none of them turns into a big disc over the wordmark.
const SPARK_COUNT = 450;
const sparkColors = Object.values(PALETTE).map((c) => new THREE.Color(c));
const sparkPositions = new Float32Array(SPARK_COUNT * 3);
const sparkTints = new Float32Array(SPARK_COUNT * 3);
const sparkSizes = new Float32Array(SPARK_COUNT);
const sparkTwinkles = new Float32Array(SPARK_COUNT * 2);
for (let i = 0; i < SPARK_COUNT; i++) {
  sparkPositions.set(
    [THREE.MathUtils.randFloatSpread(140), THREE.MathUtils.randFloat(-25, 40), THREE.MathUtils.randFloat(-130, 40)],
    i * 3
  );
  sparkColors[i % sparkColors.length].toArray(sparkTints, i * 3);
  sparkSizes[i] = THREE.MathUtils.randFloat(0.5, 1.4);
  sparkTwinkles.set([THREE.MathUtils.randFloat(0.5, 2.5), Math.random() * PI * 2], i * 2);
}

const sparkGeometry = new THREE.BufferGeometry();
sparkGeometry.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
sparkGeometry.setAttribute('tint', new THREE.BufferAttribute(sparkTints, 3));
sparkGeometry.setAttribute('size', new THREE.BufferAttribute(sparkSizes, 1));
sparkGeometry.setAttribute('twinkle', new THREE.BufferAttribute(sparkTwinkles, 2));

const sparkMaterial = new THREE.ShaderMaterial({
  uniforms: {
    time: { value: 0 },
    twinkleAmount: { value: reducedMotion ? 0 : 1 },
    projectionScale: { value: 1 },
    maxSize: { value: 64 },
  },
  vertexShader: /* glsl */ `
    attribute vec3 tint;
    attribute float size;
    attribute vec2 twinkle;
    uniform float time;
    uniform float twinkleAmount;
    uniform float projectionScale;
    uniform float maxSize;
    varying vec3 vColor;
    varying float vFade;

    void main() {
      vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
      float depth = -viewPosition.z;
      float k = mix(0.6, 0.5 + 0.5 * sin(time * twinkle.x + twinkle.y), twinkleAmount);
      vColor = tint * (0.3 + 1.6 * k);
      vFade = smoothstep(3.0, 14.0, depth);
      gl_PointSize = min(size * projectionScale / depth, maxSize);
      gl_Position = projectionMatrix * viewPosition;
    }
  `,
  fragmentShader: /* glsl */ `
    varying vec3 vColor;
    varying float vFade;

    void main() {
      vec2 p = gl_PointCoord * 2.0 - 1.0;
      float r2 = dot(p, p);
      float core = exp(-r2 * 40.0);
      float halo = exp(-r2 * 6.0) * 0.25;
      float streak = exp(-abs(p.y) * 30.0) * (1.0 - smoothstep(0.0, 1.0, abs(p.x))) * 0.5;
      float glow = (core + halo + streak) * vFade;
      if (glow < 0.002) discard;
      gl_FragColor = vec4(vColor * glow, 1.0);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});

const sparks = new THREE.Points(sparkGeometry, sparkMaterial);
scene.add(sparks);

// ---------- Scroll-driven camera ----------

const camPath = new THREE.CatmullRomCurve3(
  [P(0, 2.5, 26), P(2, 7, 10), P(-3, 9, -8), P(-2, 5, -28), P(3, 3.5, -50), P(0, 2.5, -66)],
  false,
  'centripetal'
);
const WORD_TARGET = P(0, 1.4, 0);
const ahead = new THREE.Vector3();
const target = new THREE.Vector3();
const pointer = new THREE.Vector2();
const smoothPointer = new THREE.Vector2();

const smoothstep = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);

// While each window is active the camera turns toward that bulb; otherwise it looks along the path.
// `yaw` turns the camera left afterwards so the bulb sits right of the text panels.
const tubeCenter = new THREE.Vector3();
const FOCUS = [
  { point: WORD_TARGET, in: [-1, -1], out: [0.08, 0.22], yaw: 0 },
  { point: globe.position, in: [0.2, 0.3], out: [0.42, 0.5], yaw: 0.12 },
  { point: tubeCenter, in: [0.5, 0.58], out: [0.66, 0.72], yaw: 0.3 },
  { point: ring.position, in: [0.7, 0.85], out: [2, 2], yaw: 0 },
];

// ---------- Intro flyby: sweep past every letter from k to I, then hold on the I ----------

const FLYBY_DELAY = 0.4;
const FLYBY_SECONDS = 8;
// The pull-back starts before the flyby has fully eased onto the I, so there is no pause.
const FLYBY_PULLBACK_AT = FLYBY_SECONDS - 1.2;
const FLYBY_PULLBACK = 2.6;
const flyby = { start: FLYBY_DELAY, active: !reducedMotion, curve: null, pullback: reducedMotion ? 1 : 0 };
const flybyPos = new THREE.Vector3();
const flybyTarget = new THREE.Vector3();
const xI = wordmark.letters[0].center;
const xK = wordmark.letters.at(-1).center;
let revealBlend = 0;

// Points are in wordmark units, so the flyby scales with the wordmark on narrow screens.
function buildFlyby() {
  const s = wordmark.group.scale.x;
  flyby.curve = new THREE.CatmullRomCurve3(
    [P(xK + 9, 4, 11), P(xK + 1.5, 2.6, 5.2), P((xK + xI) / 2, 2.2, 4.6), P(xI + 2.5, 2, 5.6), P(xI + 1.4, 1.4, 8.6)].map(
      (v) => v.multiplyScalar(s)
    ),
    false,
    'centripetal'
  );
}

function updateFlyby(t) {
  let u = 1;
  if (flyby.active) {
    const k = THREE.MathUtils.clamp((t - flyby.start) / FLYBY_SECONDS, 0, 1);
    u = (1 - Math.cos(PI * k)) / 2;
    if (k >= 1) flyby.active = false;
  }
  // As the flyby reaches the I, ease back out to the full word.
  if (!reducedMotion) {
    const since = t - flyby.start - FLYBY_PULLBACK_AT;
    flyby.pullback = (1 - Math.cos(PI * THREE.MathUtils.clamp(since / FLYBY_PULLBACK, 0, 1))) / 2;
  }

  const s = wordmark.group.scale.x;
  flyby.curve.getPointAt(u, flybyPos);
  const settle = smoothstep(0.7, 1, u);
  flybyTarget.set(
    THREE.MathUtils.lerp(flybyPos.x - 2.2 * s, (xI + 0.7) * s, settle),
    THREE.MathUtils.lerp(1.9, 0.7, settle) * s,
    0
  );

  const camX = flybyPos.x / s;
  for (const letter of wordmark.letters) {
    if (letter.onAt === Infinity && (!flyby.active || camX < letter.center + 2.5)) letter.onAt = t;
  }
}

function replayFlyby() {
  if (reducedMotion) return;
  flyby.start = clock.elapsedTime + FLYBY_DELAY;
  flyby.active = true;
  for (const letter of wordmark.letters) letter.onAt = Infinity;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateCamera(p) {
  p = THREE.MathUtils.clamp(p, 0, 1);
  tubeCenter.set(0, 4.5, 0).applyMatrix4(tube.matrixWorld);
  camPath.getPointAt(p, camera.position);
  camPath.getPointAt(Math.min(p + 0.08, 1), ahead);

  target.set(0, 0, 0);
  let total = 0;
  let yaw = 0;
  for (const focus of FOCUS) {
    const w = smoothstep(focus.in[0], focus.in[1], p) * (1 - smoothstep(focus.out[0], focus.out[1], p));
    target.addScaledVector(focus.point, w);
    total += w;
    yaw += focus.yaw * w;
  }
  if (total < 1) target.addScaledVector(ahead, 1 - total);
  target.divideScalar(Math.max(total, 1));

  // At the top of the page the camera follows the flyby; its pull-back (or scrolling) reveals the full word.
  revealBlend = Math.max(smoothstep(0, 0.12, p), flyby.pullback);
  camera.position.lerpVectors(flybyPos, camera.position, revealBlend);
  target.lerpVectors(flybyTarget, target, revealBlend);
  camera.position.x += smoothPointer.x * 0.8;
  camera.position.y -= smoothPointer.y * 0.5;
  camera.lookAt(target);
  if (camera.aspect > 1) camera.rotateY(yaw);
}

const progressBar = document.getElementById('progress-bar');
let scrollProgress = 0;
let cameraProgress = 0;

function readScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress = max > 0 ? THREE.MathUtils.clamp(window.scrollY / max, 0, 1) : 0;
  progressBar.style.width = `${scrollProgress * 100}%`;
}

document.addEventListener('scroll', readScroll, { passive: true });
window.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
});

document.documentElement.addEventListener('mouseleave', () => pointer.set(0, 0));

// ---------- Mouse turns the wordmark ----------

// The word turns to face the mouse. It pivots on whatever the camera is looking at (the I at the
// top of the page, the middle of the word once pulled back) so it stays framed while it turns.
const TURN_YAW = 0.55;
const TURN_PITCH = 0.22;
const turnPivot = new THREE.Vector3();
const turnedPivot = new THREE.Vector3();

function turnWordmark(t) {
  const group = wordmark.group;
  const sway = reducedMotion ? 0 : Math.sin(t * 0.4) * 0.06;
  group.rotation.set(smoothPointer.y * TURN_PITCH, smoothPointer.x * TURN_YAW + sway, 0);

  turnPivot.lerpVectors(flybyTarget, WORD_TARGET, revealBlend);
  turnedPivot.copy(turnPivot).applyEuler(group.rotation);
  group.position.subVectors(turnPivot, turnedPivot);
}

// ---------- Animation ----------

// The big bulbs sit behind the wordmark, so they power up only as the camera flies toward them.
const REVEALS = [
  { object: globe, light: globeLight, intensity: 40, from: 0.12, to: 0.3 },
  { object: tube, light: tubeLight, intensity: 40, from: 0.35, to: 0.52 },
  { object: ring, light: ringLight, intensity: 120, from: 0.55, to: 0.75 },
];

function revealAlongPath(p) {
  for (const { object, light, intensity, from, to } of REVEALS) {
    const k = smoothstep(from, to, p);
    object.visible = k > 0.001;
    object.scale.setScalar(Math.max(k, 0.001));
    light.intensity = intensity * k;
  }
}

function updateWordmark(t, dt) {
  for (const letter of wordmark.letters) {
    let level = 1;
    if (!reducedMotion) {
      if (t < letter.onAt) {
        level = 0.05;
      } else if (t < letter.onAt + 0.35) {
        level = Math.random() < 0.5 ? 1 : 0.15;
      } else {
        if (t > letter.flickerUntil && Math.random() < dt * 0.04) {
          letter.flickerUntil = t + 0.2 + Math.random() * 0.3;
        }
        level = t < letter.flickerUntil ? (Math.random() < 0.6 ? 1 : 0.2) : 1 + Math.sin(t * 3 + letter.onAt * 10) * 0.04;
      }
    }
    for (const lamp of letter.lamps) lamp.setLevel(level);
  }

  turnWordmark(t);
}

function updateRing(t) {
  for (let i = 0; i < RING_BULBS; i++) {
    const lamp = ringLamps[i];
    const hue = (i / RING_BULBS + t * 0.12) % 1;
    lamp.color.setHSL(hue, 1, 0.55);
    const chase = reducedMotion ? 1 : 0.35 + 0.65 * Math.max(0, Math.sin(t * 3 - (i / RING_BULBS) * PI * 4)) ** 2;
    lamp.setLevel(chase);
  }
  ringLight.color.setHSL((t * 0.12) % 1, 1, 0.6);
  if (!reducedMotion) ring.rotation.z = t * 0.08;
}

function updateSparks(t) {
  const { uniforms } = sparkMaterial;
  uniforms.time.value = t;
  // Converts a flare's world size to pixels at distance 1 for the current canvas resolution.
  uniforms.projectionScale.value = renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  uniforms.maxSize.value = 40 * renderer.getPixelRatio();
  if (!reducedMotion) sparks.rotation.y = Math.sin(t * 0.05) * 0.05;
}

const clock = new THREE.Clock();

function animate() {
  watchFrameRate();
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 4);
  cameraProgress += (scrollProgress - cameraProgress) * ease;
  smoothPointer.lerp(pointer, ease * 0.5);
  updateFlyby(t);
  updateCamera(cameraProgress);
  revealAlongPath(cameraProgress);

  updateWordmark(t, dt);
  updateRing(t);
  updateSparks(t);

  if (!reducedMotion) {
    globe.rotation.y += dt * 0.35;
    globe.position.y = 6 + Math.sin(t * 0.8) * 0.4;
    tube.position.y = -3 + Math.sin(t * 0.6 + 1) * 0.3;
    tube.rotation.y += dt * 0.4;
  }
  const hum = 1 + Math.sin(t * 7) * 0.03;
  globeLamp.setLevel(hum);
  tubeLamp.setLevel(hum);

  composer.render();
}

// ---------- Resize ----------

function fitWordmark() {
  wordmark.group.scale.setScalar(1.5 * Math.min(1, camera.aspect / 1.6));
  buildFlyby();
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  applyQuality();
  fitWordmark();
  readScroll();
}

window.addEventListener('resize', onResize);
onResize();
renderer.setAnimationLoop(animate);

// ---------- Page UI ----------

const PARTS = [
  ['ESP32 DevKit V1 board (30-pin, ESP32-WROOM-32)', '1 board', '$7–$10', 'ESP32+DevKit+V1+30+pin'],
  ['USB data cable (micro-USB on most DevKit V1 boards)', '1 cable', '$5–$8', 'micro+USB+data+cable'],
  ['5 mm LED assortment (red, yellow, green, white…)', '~100+ LEDs', '$6–$9', '5mm+LED+assortment+kit'],
  ['Resistor assortment kit (includes 220 Ω)', '~500+ resistors', '$7–$10', 'resistor+assortment+kit'],
  ['Tactile push buttons, 6×6 mm', '~50+ buttons', '$5–$8', 'tactile+push+button+switch+6x6'],
  ['10 kΩ potentiometer, breadboard-friendly', '~10 pack', '$6–$9', '10k+potentiometer+breadboard'],
  ['WS2812B NeoPixel ring, 16 LEDs', '1–2 rings', '$7–$11', 'WS2812B+16+LED+ring'],
  ['Breadboard, 830-point', 'often a 3-pack', '$6–$10', '830+point+breadboard'],
  ['Jumper wire kit (M-M, M-F, F-F)', '~120 wires', '$6–$9', 'dupont+jumper+wires+kit'],
  ['Passive buzzer module (not active!)', '~5–10 pack', '$5–$8', 'passive+buzzer+module'],
  ['DHT22 / AM2302 temp & humidity sensor (3-pin module)', '1–2 sensors', '$8–$12', 'DHT22+AM2302+module'],
  ['16×2 LCD with I2C backpack (LCD1602 + PCF8574)', 'often a 2-pack', '$9–$13', 'LCD1602+I2C+module'],
  ['DFPlayer Mini MP3 module', 'often a 3–5 pack', '$6–$10', 'DFPlayer+Mini+MP3+module'],
  ['Speaker, 3 W, 4–8 Ω (40 mm / 2 in)', '2–4 pack', '$6–$9', '3W+4+ohm+small+speaker'],
  ['microSD card, 32 GB or smaller', '1 card', '$5–$8', '32GB+micro+SD+card'],
];

const partsBody = document.getElementById('parts');
for (const [item, qty, price, query] of PARTS) {
  const row = document.createElement('tr');
  const name = document.createElement('td');
  name.textContent = item;
  const small = document.createElement('small');
  small.textContent = qty;
  name.append(small);

  const cost = document.createElement('td');
  cost.textContent = price;

  const buy = document.createElement('td');
  const link = document.createElement('a');
  link.href = `https://www.amazon.com/s?k=${query}`;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Search Amazon ↗';
  buy.append(link);

  row.append(name, cost, buy);
  partsBody.append(row);
}
readScroll();

document.getElementById('year').textContent = new Date().getFullYear();
document.getElementById('replay').addEventListener('click', replayFlyby);
if (reducedMotion) document.getElementById('replay').hidden = true;

requestAnimationFrame(() => document.getElementById('loader').classList.add('hidden'));
