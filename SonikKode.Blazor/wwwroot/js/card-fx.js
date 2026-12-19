// Animated project-card banners, drawn with Three.js.
// Each banner <img class="card-portrait"> whose file name has an effect below gets a WebGL canvas laid
// over it. A fragment shader redraws the picture every frame with the effect. The <img> stays in the page
// for layout and as the fallback: without WebGL, or with reduced motion requested, nothing changes.
// All coordinates in the shaders are pixels of the source image, measured from its top-left corner.

const THREE_URL = new URL("../lib/three/three-cardfx.min.js", import.meta.url).href;

const PRELUDE = /* glsl */ `
uniform sampler2D uTex; uniform float uTime; uniform vec2 uRes; varying vec2 vUv;
const float PI = 3.14159265;
vec4 T(vec2 p) { return texture2D(uTex, vec2(p.x / uRes.x, 1.0 - p.y / uRes.y)); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
float sat(vec3 c) { float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)); return mx > 0.001 ? (mx - mn) / mx : 0.0; }
// 1 between a and b, with soft edges of half-width s
float band(float x, float a, float b, float s) { return smoothstep(a - s, a + s, x) * (1.0 - smoothstep(b - s, b + s, x)); }
// a four-point star of light centred on d = 0
float star(vec2 d, float core, float arm) {
  return exp(-length(d) / core) + (exp(-abs(d.y) / (core * 0.3)) * exp(-abs(d.x) / arm) + exp(-abs(d.x) / (core * 0.3)) * exp(-abs(d.y) / arm));
}
`;

const MAIN = /* glsl */ `
void main() {
  vec4 c = effect(vec2(vUv.x, 1.0 - vUv.y) * uRes);
  c = clamp(c, 0.0, 1.0);
  c.a = max(c.a, max(c.r, max(c.g, c.b))); // keep the colour valid as premultiplied alpha
  gl_FragColor = c;
}
`;

const EFFECTS = {
  // Illuminik: every bulb letter dims and glows back up on its own timer.
  "illuminik-wide.png": /* glsl */ `
    const vec2 SEG[10] = vec2[10](vec2(141,281), vec2(305,407), vec2(428,527), vec2(547,791), vec2(800,1135),
                                  vec2(1145,1236), vec2(1252,1486), vec2(1502,1600), vec2(1619,1708), vec2(1708,1889));
    const float PER[10] = float[10](4.3, 5.7, 3.6, 6.1, 4.9, 3.9, 5.3, 4.6, 6.6, 3.4);
    const float OFF[10] = float[10](0.0, 2.1, 3.7, 1.2, 4.4, 0.6, 2.9, 5.1, 1.8, 3.2);
    vec2 bulb(int i, float t) { // x: brightness, y: extra glow while warming back up
      float ph = fract((t + OFF[i]) / PER[i]);
      float dim = smoothstep(0.0, 0.06, ph) * (1.0 - smoothstep(0.16, 0.34, ph));
      float glow = smoothstep(0.26, 0.36, ph) * (1.0 - smoothstep(0.36, 0.62, ph));
      float flicker = 0.8 + 0.2 * noise(vec2(t * 18.0, float(i) * 7.0));
      return vec2(1.0 - 0.82 * dim * flicker, glow);
    }
    vec4 effect(vec2 p) {
      vec4 c = T(p);
      float rows = band(p.y, 72.0, 735.0, 8.0); // inside the glass frame, reflections included
      float F = 1.0, G = 0.0;
      for (int i = 0; i < 10; i++) {
        float w = band(p.x, SEG[i].x, SEG[i].y, 8.0) * rows;
        if (w > 0.0) { vec2 b = bulb(i, uTime); F = mix(F, b.x, w); G += b.y * w; }
      }
      float lit = smoothstep(0.10, 0.55, luma(c.rgb));
      c.rgb *= mix(1.0, F, lit);
      if (G > 0.0) {
        vec3 halo = vec3(0.0);
        for (int k = 0; k < 8; k++) {
          float a = float(k) * PI / 4.0;
          halo += T(p + vec2(cos(a), sin(a)) * 22.0).rgb + T(p + vec2(cos(a + 0.4), sin(a + 0.4)) * 44.0).rgb;
        }
        halo /= 16.0;
        c.rgb += G * (0.35 * c.rgb * lit + 0.7 * halo * halo);
      }
      return c;
    }`,

  // Family Music Bingo: the letters dim and light back up one after another, left to right.
  "family-music-bingo-wide.png": /* glsl */ `
    const vec2 L[16] = vec2[16](vec2(84,105), vec2(107,131), vec2(139,172), vec2(175,184), vec2(188,205), vec2(206,229),
                                vec2(245,278), vec2(283,305), vec2(310,335), vec2(338,347), vec2(353,377),
                                vec2(390,415), vec2(421,426), vec2(433,458), vec2(464,487), vec2(494,517));
    vec4 effect(vec2 p) {
      vec4 c = T(p);
      float t = mod(uTime, 6.0);
      float rows = band(p.y, 62.0, 182.0, 4.0); // letters and their reflections, not the frame
      float F = 1.0;
      for (int i = 0; i < 16; i++) {
        float s = 0.3 + float(i) * 0.17;
        float dim = smoothstep(s, s + 0.07, t) * (1.0 - smoothstep(s + 0.22, s + 0.5, t));
        float glow = smoothstep(s + 0.3, s + 0.45, t) * (1.0 - smoothstep(s + 0.45, s + 0.8, t));
        F = mix(F, 1.0 - 0.85 * dim + 0.2 * glow, band(p.x, L[i].x, L[i].y, 2.5) * rows);
      }
      float bulb = band(p.x, 24.0, 78.0, 3.0) * band(p.y, 45.0, 140.0, 4.0);
      F = mix(F, 0.92 + 0.16 * sin(uTime * 2.4), bulb);
      c.rgb *= mix(1.0, F, smoothstep(0.12, 0.5, luma(c.rgb) / max(c.a, 0.001)));
      return c;
    }`,

  // SonikGamez: the dragon flaps its wings. Each column above the wing hinge (y = 150) is squashed
  // toward it, the wing tip lagging the shoulder, and the body bobs against the stroke.
  "sonikgamez-dragon.webp": /* glsl */ `
    vec4 effect(vec2 p) {
      float f = 1.15, x = p.x;
      float w = x < 560.0 ? 1.0 : (x < 700.0 ? mix(1.0, 0.35, smoothstep(560.0, 700.0, x))
                                              : mix(0.35, 0.0, smoothstep(800.0, 850.0, x)));
      float lag = 1.3 * clamp((650.0 - x) / 630.0, 0.0, 1.0);
      float cs = cos(2.0 * PI * f * uTime - lag);
      float s = mix(1.0, 0.66 + 0.36 * sign(cs) * pow(abs(cs), 0.75), w);
      float y = p.y - 2.0 * sin(2.0 * PI * f * uTime + 0.6);
      const float hinge = 150.0;
      vec2 q = vec2(x, y < hinge ? hinge + (y - hinge) / s : y);
      if (q.y < 0.0 || q.y > uRes.y) return vec4(0.0);
      vec4 c = T(q);
      c.rgb *= mix(1.0, 0.72 + 0.28 * s, w * smoothstep(0.0, 40.0, hinge - q.y)); // shade the wing as it turns away
      return c;
    }`,

  // RENO: a flickering spotlight with drifting rays, and fog rolling across the floor.
  "reno.jpg": /* glsl */ `
    vec4 effect(vec2 p) {
      vec4 c = T(p);
      float t = uTime;
      vec2 d = p - vec2(480.0, -60.0);
      float ang = atan(d.x, d.y);
      float cone = 1.0 - smoothstep(0.16, 0.42, abs(ang));
      float rays = (0.5 + 0.5 * fbm(vec2(ang * 9.0 + t * 0.15, t * 0.25))) * (0.75 + 0.25 * sin(ang * 38.0 + t * 0.8 + sin(t * 0.5) * 3.0));
      float pulse = 0.78 + 0.22 * sin(t * 1.1) + 0.07 * sin(t * 7.3) * sin(t * 2.1);
      vec3 beam = vec3(0.25, 0.55, 1.0) * cone * rays * exp(-length(d) / 330.0) * pulse * 0.6;
      c.rgb *= 1.0 + 0.18 * (pulse - 0.78) * cone;
      c.rgb = 1.0 - (1.0 - c.rgb) * (1.0 - beam);

      vec2 fp = p * vec2(0.0045, 0.009);
      float f1 = fbm(fp + vec2(t * 0.05, 0.0));
      float f2 = fbm(fp * 1.7 + vec2(-t * 0.07, t * 0.01) + 5.2);
      float fog = smoothstep(0.35, 0.85, 0.6 * (f1 + f2));
      float where = smoothstep(170.0, 380.0, p.y) * (0.45 + 0.55 * smoothstep(120.0, 420.0, abs(p.x - 480.0)))
                  + 0.5 * smoothstep(360.0, 520.0, p.y);
      where *= 1.0 - 0.75 * band(p.x, 290.0, 670.0, 25.0) * band(p.y, 392.0, 500.0, 15.0); // keep the title clear
      c.rgb = 1.0 - (1.0 - c.rgb) * (1.0 - vec3(0.22, 0.45, 0.95) * fog * where * 0.5);
      return c;
    }`,

  // VeeJump: a shine runs along the white swoosh, leaving a glow, and sparkles off its tip.
  "veejump-banner.png": /* glsl */ `
    vec4 effect(vec2 p) {
      vec4 c = T(p);
      float t = uTime;
      float yc = 125.0 - 0.39 * (p.x - 50.0); // centre line of the swoosh
      float along = (1.0 - smoothstep(22.0, 32.0, abs(p.y - yc))) * band(p.x, 44.0, 292.0, 4.0);
      float white = along * smoothstep(0.35, 0.65, luma(c.rgb)) * (1.0 - smoothstep(0.22, 0.42, sat(c.rgb)));
      float cyc = mod(t, 3.4);
      float k = clamp(cyc / 1.2, 0.0, 1.0); k = k * k * (3.0 - 2.0 * k);
      float pos = mix(10.0, 330.0, k), on = step(cyc, 1.35);
      float u = p.x - (p.y - yc) * 0.4;
      float shine = exp(-pow((u - pos) / 12.0, 2.0));
      float trail = step(u, pos) * exp(-(pos - u) / 60.0) * 0.35;
      c.rgb += vec3(1.0, 0.97, 0.92) * white * (on * (0.95 * shine + trail) + 0.06 * sin(p.x * 0.09 - t * 5.0));
      c.rgb += vec3(1.0, 0.5, 0.35) * along * exp(-pow((u - pos) / 30.0, 2.0)) * on * 0.22;
      float tip = smoothstep(1.0, 1.15, cyc) * (1.0 - smoothstep(1.15, 1.6, cyc));
      c.rgb += vec3(1.0, 0.95, 0.9) * star(p - vec2(283.0, 33.0), 4.0, 16.0) * tip;
      return c;
    }`,

  // DJ Gogi: the hand scratches the record back and forth while the record spins under it.
  "djgogi-portrait.png": /* glsl */ `
    mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
    float scratch(float t) {
      float cyc = mod(t, 3.6);
      return sin(cyc * 2.0 * PI * 1.6) * smoothstep(0.0, 0.25, cyc) * (1.0 - smoothstep(2.0, 2.4, cyc));
    }
    // the hand: palm, index finger and forearm, fading out toward the shoulder
    float handAt(vec2 p) {
      float palm = 1.0 - smoothstep(0.75, 1.25, length((p - vec2(121.0, 221.0)) / vec2(31.0, 17.0)));
      vec2 pa = p - vec2(104.0, 220.0), ba = vec2(-8.0, 24.0);
      float finger = 1.0 - smoothstep(5.0, 9.0, length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)));
      float arm = band(p.y, 180.0, 214.0, 6.0) * smoothstep(135.0, 150.0, p.x) * mix(0.8, 0.15, smoothstep(150.0, 200.0, p.x));
      return max(max(palm, finger), arm);
    }
    vec4 effect(vec2 p) {
      float t = uTime, s = scratch(t);
      float H = handAt(p);
      vec4 hand = T(p - (vec2(6.0, 1.2) * s + vec2(0.0, 0.8 * sin(t * 3.1))) * H);
      // the record, turned in the ellipse it is seen as
      vec2 C = vec2(90.0, 241.0), R = vec2(59.0, 20.5);
      vec2 q = (p - C) / R;
      float rr = length(q);
      vec2 qs = rot(1.9 * t + 0.9 * s) * q;
      // where the turned record would pick up the hand, take the other side of the record instead
      vec4 rec = mix(T(C + qs * R), T(C - qs * R), handAt(C + qs * R));
      float a = atan(qs.y, qs.x);
      rec.rgb += vec3(0.85, 0.8, 1.0) * pow(max(0.0, cos(2.0 * a)), 14.0) * band(rr, 0.38, 0.9, 0.05) * 0.22;
      // the head rocks with the scratch, tilting about the neck and dipping on each beat; the
      // tilt fades out toward the shoulders and leaves the microphone alone
      float head = 1.0 - smoothstep(0.8, 1.15, length((p - vec2(112.0, 85.0)) / vec2(70.0, 75.0)));
      head *= 1.0 - smoothstep(-6.0, 6.0, min(p.x - 140.0, p.y - 138.0));
      vec2 neck = vec2(110.0, 168.0);
      vec2 hp = neck + rot(-0.075 * s * head) * (p - neck) - vec2(0.0, 1.8 * abs(s) * head);
      vec4 c = mix(T(hp), rec, 1.0 - smoothstep(0.9, 0.98, rr));
      return mix(c, hand, H);
    }`,

  // ITechJump: the rocket's exhaust flame licks and flickers.
  "itechjump-wide.png": /* glsl */ `
    vec4 effect(vec2 p) {
      vec4 c = T(p);
      float t = uTime;
      vec2 O = vec2(455.0, 240.0), dir = normalize(vec2(-115.0, 82.0)), nrm = vec2(-dir.y, dir.x);
      vec2 d = p - O;
      float al = dot(d, dir), pe = dot(d, nrm);
      const float L = 150.0;
      float wd = 16.0 + al * 0.42;
      float m = smoothstep(-20.0, 10.0, al) * (1.0 - smoothstep(L * 0.8, L * 1.15, al)) * (1.0 - smoothstep(wd * 0.6, wd, abs(pe)));
      if (m <= 0.0) return c;
      float k = clamp(al / L, 0.0, 1.0);
      float n = noise(vec2(al * 0.05 - t * 14.0, pe * 0.06 + t * 2.0)) - 0.5;
      float n2 = noise(vec2(al * 0.02 - t * 7.0, 3.7)) - 0.5;
      float stretch = 1.0 - 0.18 * (0.5 + 0.5 * sin(t * 23.0)) + 0.12 * n2;
      vec4 r = mix(c, T(O + dir * (al * stretch) + nrm * (pe + n * 24.0 * k)), m);
      float f = fbm(vec2(al * 0.025 - t * 5.5, pe * 0.05));
      float tongue = m * (1.0 - k) * smoothstep(0.35, 0.75, f + 0.25 * (1.0 - abs(pe) / wd));
      vec3 col = mix(vec3(1.0, 0.2, 0.85), vec3(1.0, 0.95, 1.0), smoothstep(0.6, 0.9, f) * (1.0 - k));
      r.rgb += col * tongue * 0.8 * (0.85 + 0.15 * sin(t * 31.0) + 0.1 * n2);
      return r;
    }`,

  // SonikInvest, one 5-second loop: a gleam runs along the letters' white edges, then a bright green
  // pulse climbs the zig-zag arrow to its head, which flashes and sends up a "$$".
  "sonikinvest-wide.png": {
    extras: THREE => ({ uDollar: { value: textTexture(THREE, "$$") } }),
    glsl: /* glsl */ `
    uniform sampler2D uDollar;
    const vec2 PATH[9] = vec2[9](vec2(1010,480), vec2(1240,450), vec2(1375,280), vec2(1510,370), vec2(1690,255),
                                 vec2(1785,310), vec2(1900,225), vec2(1980,278), vec2(2150,145));
    const vec2 SPARK[5] = vec2[5](vec2(205,172), vec2(782,250), vec2(1100,262), vec2(1520,318), vec2(2040,282));
    // distance to the arrow's centre line (x) and how far along the line the nearest point is (y)
    vec2 onPath(vec2 p) {
      float best = 1e9, at = 0.0, run = 0.0;
      for (int i = 0; i < 8; i++) {
        vec2 a = PATH[i], ab = PATH[i + 1] - a;
        float len = length(ab), h = clamp(dot(p - a, ab) / (len * len), 0.0, 1.0);
        float d = length(p - a - ab * h);
        if (d < best) { best = d; at = run + h * len; }
        run += len;
      }
      return vec2(best, at);
    }
    float whiteEdge(vec4 c) {
      vec3 s = c.rgb / max(c.a, 0.001);
      return smoothstep(0.72, 0.9, luma(s)) * (1.0 - smoothstep(0.15, 0.3, sat(s))) * c.a;
    }
    vec4 effect(vec2 p) {
      vec4 c = T(p);
      float t = mod(uTime, 5.0);

      // 1. gleam on the white edges, with a soft halo and a few sparkles
      float pos = mix(-300.0, 2500.0, clamp(t / 1.5, 0.0, 1.0));
      float u = p.x + (p.y - 357.0) * 0.5;
      float gleam = exp(-pow((u - pos) / 110.0, 2.0)) * step(t, 1.6);
      if (gleam > 0.01) {
        float edge = whiteEdge(c), near = 0.0;
        for (int k = 0; k < 8; k++) {
          float a = float(k) * PI / 4.0;
          near += whiteEdge(T(p + vec2(cos(a), sin(a)) * 9.0)) + whiteEdge(T(p + vec2(cos(a + 0.4), sin(a + 0.4)) * 20.0));
        }
        near /= 16.0;
        c.rgb += gleam * (vec3(0.75, 0.95, 1.0) * near * 0.9 + c.rgb * edge * 0.4 + vec3(0.1, 0.25, 0.5) * c.a * 0.5);
        for (int k = 0; k < 5; k++) {
          float su = SPARK[k].x + (SPARK[k].y - 357.0) * 0.5;
          c.rgb += vec3(0.85, 0.95, 1.0) * star(p - SPARK[k], 9.0, 55.0) * exp(-pow((su - pos) / 120.0, 2.0)) * step(t, 1.6);
        }
      }

      // 2. a bright green pulse climbs the arrow; the head flashes when it arrives
      vec2 pp = onPath(p);
      const float LEN = 1390.0; // length of PATH
      float head = mix(-100.0, LEN, clamp((t - 1.1) / 1.4, 0.0, 1.0));
      float green = smoothstep(0.08, 0.25, c.g - max(c.r, c.b)) * c.a;
      float pulse = exp(-pow((pp.y - head) / 70.0, 2.0)) + 0.35 * step(pp.y, head) * exp(-(head - pp.y) / 260.0);
      pulse *= step(t, 2.6) * (1.0 - smoothstep(26.0, 40.0, pp.x));
      float flash = smoothstep(2.4, 2.55, t) * (1.0 - smoothstep(2.55, 3.2, t)) * (1.0 - smoothstep(30.0, 110.0, length(p - vec2(2105.0, 185.0))));
      c.rgb += vec3(0.7, 1.0, 0.45) * green * (pulse + flash) * 0.9;
      c.rgb += vec3(0.95, 1.0, 0.85) * green * pow(pulse, 3.0) * 0.5;

      // 3. "$$" pops up above the arrowhead, floats a little, then fades
      float pop = smoothstep(2.5, 2.8, t) * (1.0 - smoothstep(4.1, 4.6, t));
      if (pop > 0.0) {
        float scale = 0.6 + 0.4 * smoothstep(2.5, 2.85, t) + 0.06 * sin(clamp((t - 2.5) * 9.0, 0.0, PI));
        vec2 centre = vec2(2000.0, 86.0 - 14.0 * smoothstep(2.8, 4.6, t));
        vec2 local = (p - centre) / (vec2(165.0, 82.0) * scale) * 0.5 + 0.5;
        if (all(greaterThanEqual(local, vec2(0.0))) && all(lessThanEqual(local, vec2(1.0)))) {
          vec4 o = texture2D(uDollar, vec2(local.x, 1.0 - local.y)) * pop;
          c = o + c * (1.0 - o.a);
        }
      }
      return c;
    }`,
  },

  // SonikKode logo (header and footer): a gleam slides across the glass every few seconds and the
  // glass frame catches a sparkle as it leaves.
  "logo-wide.webp": /* glsl */ `
    vec4 effect(vec2 p) {
      vec4 c = T(p);
      float cyc = mod(uTime, 6.0), on = step(cyc, 1.5);
      float pos = mix(-150.0, 1080.0, clamp(cyc / 1.4, 0.0, 1.0));
      float u = p.x + (p.y - 150.0) * 0.45;
      float sh = (exp(-pow((u - pos) / 38.0, 2.0)) + 0.5 * exp(-pow((u - pos + 85.0) / 14.0, 2.0))) * on;
      vec3 s = c.rgb / max(c.a, 0.001);
      c.rgb += vec3(0.8, 0.92, 1.0) * sh * c.a * (0.35 + 0.9 * luma(s));
      float tip = smoothstep(1.2, 1.35, cyc) * (1.0 - smoothstep(1.35, 1.8, cyc));
      c.rgb += vec3(0.85, 0.95, 1.0) * star(p - vec2(842.0, 78.0), 6.0, 40.0) * tip;
      return c;
    }`,

  // The big KK icon on the home page, an 8-second loop: a gleam sweeps across the letters, lighting up
  // their highlighted edges, and the letter tips sparkle as it passes. The glass frame catches a little of it.
  // After a rest, both letters spin once, mirrored.
  "hero.webp": /* glsl */ `
    const vec2 TIPS[6] = vec2[6](vec2(150,245), vec2(380,240), vec2(460,240), vec2(690,245), vec2(150,575), vec2(690,575));
    float hi(vec4 c) {
      vec3 s = c.rgb / max(c.a, 0.001);
      return smoothstep(0.55, 0.85, luma(s)) * c.a;
    }
    // the dark glass behind the letters: the darkest colour along the row (every row has gaps between strokes)
    vec4 plate(vec2 p) {
      vec4 best = vec4(1.0);
      for (int i = 0; i < 24; i++) {
        vec4 s = T(vec2(130.0 + float(i) * 25.0, p.y));
        if (luma(s.rgb) < luma(best.rgb)) best = s;
      }
      return best;
    }
    // One letter turned by th about its own upright centre line, drawn as a solid slab 2*DEPTH thick:
    // slices from the back face to the front face, the ones between forming its glass side walls.
    // mixIn eases the turned letter in and out at the start and end of the spin.
    vec4 spun(vec2 p, float th, float x0, float x1, float mixIn) {
      const int N = 32;
      const float DEPTH = 26.0;
      float cx = (x0 + x1) * 0.5, c = cos(th), s = sin(th);
      float facing = c >= 0.0 ? 1.0 : -1.0;
      float cc = facing * max(abs(c), 0.02);
      vec4 back = plate(p), col = back;
      for (int k = 0; k < N; k++) {
        float z = mix(-DEPTH, DEPTH, float(k) / float(N - 1)) * facing; // back to front
        float sx = cx + (p.x - cx - z * s) / cc;
        float sy = 412.0 + (p.y - 412.0) * (1.0 + s * (sx - cx) * 0.0007);
        // only what the letter adds to the glass behind it, so its box does not show
        vec4 d = max(T(vec2(sx, sy)) - back, 0.0) * band(sx, x0, x1, 3.0) * band(sy, 215.0, 610.0, 3.0);
        float m = smoothstep(0.04, 0.16, luma(d.rgb));
        vec4 layer = (k == 0 || k == N - 1)
          ? back + d * (0.55 + 0.45 * abs(c))                                        // a face
          : back + vec4(vec3(0.05, 0.28, 0.68) * (0.35 + 0.55 * abs(s))             // the side wall: plain blue glass,
                        * (0.65 + 0.35 * float(k) / float(N - 1)), 0.0);         // darker toward the back
        col = mix(col, layer, m);
      }
      col = mix(T(p), col, mixIn);
      // fade into the untouched picture at the edges of the letter area
      float edge = band(p.x, 112.0, 728.0, 12.0) * band(p.y, 212.0, 613.0, 12.0);
      return mix(T(p), col, edge);
    }
    vec4 effect(vec2 p) {
      vec4 c = T(p);
      float cyc = mod(uTime, 8.0), on = step(cyc, 1.7);
      // seconds 5-8: both letters make one full turn, mirrored, so halfway round their tips face each other
      if (cyc > 5.0 && p.y > 200.0 && p.y < 625.0) {
        float th = 2.0 * PI * smoothstep(5.0, 8.0, cyc);
        float mixIn = smoothstep(5.0, 5.2, cyc) * (1.0 - smoothstep(7.8, 8.0, cyc));
        if (p.x >= 100.0 && p.x < 420.0) return spun(p, th, 125.0, 420.0, mixIn);
        if (p.x >= 420.0 && p.x <= 740.0) return spun(p, -th, 420.0, 715.0, mixIn);
      }
      float pos = mix(-150.0, 1250.0, clamp(cyc / 1.6, 0.0, 1.0));
      float u = p.x + (p.y - 420.0) * 0.55;
      float g = (exp(-pow((u - pos) / 85.0, 2.0)) + 0.5 * exp(-pow((u - pos + 170.0) / 28.0, 2.0))) * on;
      if (g < 0.01) return c;
      float letters = band(p.x, 125.0, 715.0, 15.0) * band(p.y, 225.0, 600.0, 15.0);
      float near = 0.0;
      for (int k = 0; k < 8; k++) {
        float a = float(k) * PI / 4.0;
        near += hi(T(p + vec2(cos(a), sin(a)) * 8.0)) + hi(T(p + vec2(cos(a + 0.4), sin(a + 0.4)) * 18.0));
      }
      near /= 16.0;
      c.rgb += g * letters * (vec3(0.75, 0.93, 1.0) * near * 1.8 + c.rgb * hi(c) * 0.9 + vec3(0.25, 0.45, 0.85) * c.a * 0.45);
      c.rgb += g * (1.0 - letters) * (c.rgb * 0.45 + vec3(0.6, 0.8, 1.0) * c.a * 0.12);
      for (int k = 0; k < 6; k++) {
        float tu = TIPS[k].x + (TIPS[k].y - 420.0) * 0.55;
        c.rgb += vec3(0.85, 0.95, 1.0) * star(p - TIPS[k], 7.0, 60.0) * exp(-pow((tu - pos) / 90.0, 2.0)) * on;
      }
      return c;
    }`,

  // LottoJump: a reflection sweeps across the crown, then the letters, and the jewels glint as it passes.
  "lottojump-wide.png": /* glsl */ `
    const vec2 GEM[5] = vec2[5](vec2(135,250), vec2(358,155), vec2(592,250), vec2(358,333), vec2(357,465));
    vec4 effect(vec2 p) {
      vec4 c = T(p);
      float cyc = mod(uTime, 5.0), on = step(cyc, 2.7);
      float pos = mix(-250.0, 2450.0, clamp(cyc / 2.6, 0.0, 1.0));
      float u = p.x + (p.y - 362.0) * 0.38;
      float sh = (exp(-pow((u - pos) / 70.0, 2.0)) + 0.5 * exp(-pow((u - pos + 150.0) / 26.0, 2.0))) * on;
      c.rgb += sh * c.a * (0.5 + 0.8 * luma(c.rgb) / max(c.a, 0.001));
      for (int i = 0; i < 5; i++) {
        float gu = GEM[i].x + (GEM[i].y - 362.0) * 0.38;
        float g = exp(-pow((gu - pos) / 70.0, 2.0)) * on;
        if (g > 0.01) c.rgb += vec3(1.0, 0.85, 0.9) * star(p - GEM[i], 14.0, 70.0) * g;
      }
      return c;
    }`,
};

const VERTEX = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";

let threePromise;
const running = new Set();

function effectFor(img) {
  const name = (img.getAttribute("src") || "").split(/[?#]/)[0].split("/").pop();
  return EFFECTS[name];
}

// Text drawn on a canvas, for shaders that show a word or symbol.
function textTexture(THREE, text) {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 256;
  const g = cv.getContext("2d");
  g.font = "900 200px 'Arial Black', Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.shadowColor = "#7dff4a";
  g.shadowBlur = 28;
  g.lineWidth = 16;
  g.strokeStyle = "#063d10";
  g.strokeText(text, 256, 136);
  g.shadowBlur = 0;
  const fill = g.createLinearGradient(0, 40, 0, 230);
  fill.addColorStop(0, "#e9ffc9");
  fill.addColorStop(0.45, "#8dff4f");
  fill.addColorStop(1, "#22b52a");
  g.fillStyle = fill;
  g.fillText(text, 256, 136);
  const tex = new THREE.Texture(cv);
  tex.premultiplyAlpha = true;
  tex.needsUpdate = true;
  return tex;
}

async function attach(img, effect) {
  const { glsl, extras } = typeof effect === "string" ? { glsl: effect } : effect;
  if (!img.complete || !img.naturalWidth) await new Promise(r => img.addEventListener("load", r, { once: true }));
  const THREE = await (threePromise ??= import(THREE_URL));

  const canvas = document.createElement("canvas");
  canvas.className = "card-fx";
  canvas.setAttribute("aria-hidden", "true");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  } catch {
    return; // no WebGL: the plain image stays
  }
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));

  // Copy the picture at its own size: given the <img> itself, three.js sizes the texture's mipmap
  // levels from the displayed size, and the upload fails when the banner is shown larger than the file.
  const src = document.createElement("canvas");
  src.width = img.naturalWidth;
  src.height = img.naturalHeight;
  src.getContext("2d").drawImage(img, 0, 0);
  const tex = new THREE.Texture(src);
  tex.premultiplyAlpha = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;

  const uniforms = {
    uTex: { value: tex },
    uTime: { value: 0 },
    uRes: { value: [img.naturalWidth, img.naturalHeight] },
    ...extras?.(THREE),
  };
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERTEX, fragmentShader: PRELUDE + glsl + MAIN,
    blending: THREE.NoBlending, depthTest: false, depthWrite: false,
  });
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const fx = { renderer, scene, camera, uniforms, visible: false };

  const place = () => {
    const w = img.offsetWidth, h = img.offsetHeight;
    if (!w || !h) return;
    Object.assign(canvas.style, { left: img.offsetLeft + "px", top: img.offsetTop + "px", width: w + "px", height: h + "px" });
    renderer.setSize(w, h, false);
    draw(fx, performance.now());
  };

  let failed = false;
  renderer.debug.onShaderError = (gl, program, vs, fs) => {
    failed = true;
    console.warn("card-fx: shader for", img.getAttribute("src"), "did not compile:", gl.getShaderInfoLog(fs));
  };

  img.after(canvas); // before the status badge, so the badge stays on top
  place();
  if (failed) { // keep the plain image
    canvas.remove();
    renderer.dispose();
    return;
  }
  img.classList.add("fx-on");
  new ResizeObserver(place).observe(img);
  new IntersectionObserver(([e]) => { fx.visible = e.isIntersecting; }).observe(canvas);
  running.add(fx);
  if (running.size === 1) requestAnimationFrame(loop);
}

function draw(fx, now) {
  fx.uniforms.uTime.value = now / 1000;
  fx.renderer.render(fx.scene, fx.camera);
}

function loop(now) {
  if (!document.hidden) for (const fx of running) if (fx.visible) draw(fx, now);
  requestAnimationFrame(loop);
}

function scan() {
  for (const img of document.querySelectorAll("img.card-portrait:not([data-fx]), .brand img:not([data-fx]), .hero-art img:not([data-fx])")) {
    const glsl = effectFor(img);
    img.dataset.fx = glsl ? "on" : "none";
    if (glsl) attach(img, glsl).catch(err => console.warn("card-fx:", err));
  }
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
}
