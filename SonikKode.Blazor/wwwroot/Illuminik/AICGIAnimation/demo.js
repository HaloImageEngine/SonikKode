/* Three.js demo with an offline fallback.
   Classic script (not type=module) so it also runs from file:// in Chrome;
   Three.js itself is pulled with dynamic import() from jsDelivr (sends CORS headers). */
(function () {
  var THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
  var canvas = document.getElementById("demoCanvas");
  var statusEl = document.getElementById("demoStatus");
  var pauseBtn = document.getElementById("demoPause");
  var wireBtn = document.getElementById("demoWire");
  if (!canvas) return;

  var paused = false, wire = false;
  var onPause = function () {}, onWire = function () {};
  pauseBtn.addEventListener("click", function () { paused = !paused; pauseBtn.textContent = paused ? "Play" : "Pause"; onPause(paused); });
  wireBtn.addEventListener("click", function () { wire = !wire; onWire(wire); });

  function setStatus(txt, cls) { statusEl.textContent = txt; statusEl.className = "demostatus " + (cls || ""); }

  function sizeCanvas() {
    var w = canvas.clientWidth || 800, h = Math.round(w * 0.52);
    return { w: w, h: h };
  }

  /* ---------- Three.js version ---------- */
  function startThree(THREE) {
    var s = sizeCanvas();
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(s.w, s.h, false);
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x14181f);
    var camera = new THREE.PerspectiveCamera(40, s.w / s.h, 1, 5000);   // units: mm
    camera.position.set(260, 220, 320); camera.lookAt(0, 40, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x444466, 1.2));
    var sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.position.set(200, 400, 150); scene.add(sun);

    // 256 x 256 mm "print bed": plate + 16 mm grid
    var plate = new THREE.Mesh(new THREE.BoxGeometry(256, 4, 256),
      new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.8, metalness: 0.2 }));
    plate.position.y = -2; scene.add(plate);
    var grid = new THREE.GridHelper(256, 16, 0x5b8cff, 0x3a4252); grid.position.y = 0.2; scene.add(grid);

    var mat = new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.45, metalness: 0.1 });
    var part = new THREE.Mesh(new THREE.TorusKnotGeometry(40, 13, 160, 20), mat);
    part.position.y = 70; scene.add(part);

    // small orbiting "nozzle" marker
    var nozzle = new THREE.Mesh(new THREE.ConeGeometry(8, 20, 16), new THREE.MeshStandardMaterial({ color: 0xcfd6e4, metalness: 0.7, roughness: 0.3 }));
    nozzle.rotation.x = Math.PI; scene.add(nozzle);

    var t0 = performance.now(), acc = 0, last = t0;
    onPause = function () {};
    onWire = function (on) { mat.wireframe = on; };
    renderer.setAnimationLoop(function (now) {
      var dt = now - last; last = now;
      if (!paused) acc += dt;
      var t = acc / 1000;
      part.rotation.y = t * 0.9; part.rotation.x = Math.sin(t * 0.6) * 0.25;
      part.position.y = 70 + Math.sin(t * 1.4) * 6;
      nozzle.position.set(Math.cos(t * 0.7) * 100, 150, Math.sin(t * 0.7) * 100);
      renderer.render(scene, camera);
    });
    window.addEventListener("resize", function () {
      var s2 = sizeCanvas(); renderer.setSize(s2.w, s2.h, false);
      camera.aspect = s2.w / s2.h; camera.updateProjectionMatrix();
    });
    setStatus("Three.js r" + THREE.REVISION + " running (loaded from CDN)", "ok");
    window.__demoMode = "three";
  }

  /* ---------- Offline fallback: plain canvas 2D wireframe ---------- */
  function startFallback(reason) {
    var ctx = canvas.getContext("2d");
    if (!ctx) { setStatus("Demo unavailable: Three.js could not load and this canvas has no 2D context" + (reason ? " (" + reason + ")" : ""), "warn"); return; }
    var s = sizeCanvas(); canvas.width = s.w; canvas.height = s.h;
    // icosahedron vertices/edges
    var p = (1 + Math.sqrt(5)) / 2;
    var V = [[-1,p,0],[1,p,0],[-1,-p,0],[1,-p,0],[0,-1,p],[0,1,p],[0,-1,-p],[0,1,-p],[p,0,-1],[p,0,1],[-p,0,-1],[-p,0,1]];
    var E = [];
    for (var i = 0; i < V.length; i++) for (var j = i + 1; j < V.length; j++) {
      var dx = V[i][0]-V[j][0], dy = V[i][1]-V[j][1], dz = V[i][2]-V[j][2];
      if (Math.abs(dx*dx+dy*dy+dz*dz - 4) < 0.01) E.push([i, j]);
    }
    var acc = 0, last = performance.now();
    onWire = function () {};
    function frame(now) {
      var dt = now - last; last = now; if (!paused) acc += dt;
      var t = acc / 1000, w = canvas.width, h = canvas.height;
      ctx.fillStyle = "#14181f"; ctx.fillRect(0, 0, w, h);
      // bed grid (simple perspective)
      ctx.strokeStyle = "#3a4252"; ctx.lineWidth = 1;
      for (var k = -8; k <= 8; k++) {
        var a = proj([k * 16, 0, -128]), b = proj([k * 16, 0, 128]);
        line(a, b); a = proj([-128, 0, k * 16]); b = proj([128, 0, k * 16]); line(a, b);
      }
      var cy = Math.cos(t * 0.9), sy = Math.sin(t * 0.9), cx = Math.cos(0.4), sx = Math.sin(0.4);
      var P = V.map(function (v) {
        var x = v[0]*cy + v[2]*sy, z = -v[0]*sy + v[2]*cy, y = v[1];
        var y2 = y*cx - z*sx, z2 = y*sx + z*cx;
        return proj([x * 32, 75 + y2 * 32 + Math.sin(t*1.4)*6, z2 * 32]);
      });
      ctx.strokeStyle = wire ? "#ffd27a" : "#ff7a1a"; ctx.lineWidth = 2;
      E.forEach(function (e) { line(P[e[0]], P[e[1]]); });
      if (window.__demoRunning !== false) requestAnimationFrame(frame);
    }
    function proj(q) { // camera at (260,220,320) looking toward origin, approx
      var x = q[0], y = q[1] - 40, z = q[2];
      var ang = Math.atan2(260, 320), ca = Math.cos(ang), sa = Math.sin(ang);
      var X = x*ca - z*sa, Z = x*sa + z*ca;
      var tilt = 0.55, ct = Math.cos(tilt), st = Math.sin(tilt);
      var Y = y*ct - Z*st, Z2 = y*st + Z*ct;
      var d = 470 - Z2, f = canvas.height * 1.25;
      return [canvas.width/2 + X * f / d, canvas.height*0.55 - Y * f / d];
    }
    function line(a, b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    requestAnimationFrame(frame);
    setStatus("Offline fallback (canvas 2D): Three.js could not load" + (reason ? " - " + reason : ""), "warn");
    window.__demoMode = "fallback";
  }

  var done = false;
  var timer = setTimeout(function () { if (!done) { done = true; startFallback("timed out"); } }, 8000);
  try {
    import(THREE_URL).then(function (THREE) {
      if (done) return; done = true; clearTimeout(timer);
      try { startThree(THREE); } catch (e) { startFallback("WebGL unavailable"); }
    }).catch(function () {
      if (done) return; done = true; clearTimeout(timer); startFallback("no network");
    });
  } catch (e) {
    done = true; clearTimeout(timer); startFallback("dynamic import unsupported");
  }
})();
