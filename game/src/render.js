// Renderer: Three.js dusk harbour — gradient sky dome, sun disc, lit skyline with
// named neon signs, sculpted multi-part skiff, instanced mines + orbs, particles.
// One lighting rig per mood; never one flat rig for all shots.
var SCREEN_TITLE = "title";
var SCREEN_PLAY = "play";
var SCREEN_PAUSED = "paused";
var SCREEN_OVER = "over";

function makeTextTexture(text, fg, bg, font) {
  var c = document.createElement("canvas");
  c.width = 512; c.height = 128;
  var g = c.getContext("2d");
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
  g.fillStyle = fg; g.font = font || "bold 56px Arial";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 256, 66);
  var t = new THREE.CanvasTexture(c);
  return t;
}

function makeWindowTexture(seed) {
  var rng = createRandom(seed);
  var c = document.createElement("canvas");
  c.width = 128; c.height = 256;
  var g = c.getContext("2d");
  g.fillStyle = "#10182c"; g.fillRect(0, 0, 128, 256);
  for (var y = 8; y < 248; y += 22) {
    for (var x = 10; x < 118; x += 20) {
      var lit = rng() < 0.55;
      g.fillStyle = lit ? (rng() < 0.5 ? "#ffd76a" : "#9fd8ff") : "#1c2740";
      g.fillRect(x, y, 12, 14);
    }
  }
  return new THREE.CanvasTexture(c);
}

function makeSkyTexture(top, horizon) {
  var c = document.createElement("canvas");
  c.width = 4; c.height = 256;
  var g = c.getContext("2d");
  var grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, top); grad.addColorStop(0.62, horizon); grad.addColorStop(1, "#1a0f2e");
  g.fillStyle = grad; g.fillRect(0, 0, 4, 256);
  return new THREE.CanvasTexture(c);
}

function makeGlowTexture() {
  var c = document.createElement("canvas");
  c.width = 64; c.height = 64;
  var g = c.getContext("2d");
  var grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.4, "rgba(255,220,120,0.55)");
  grad.addColorStop(1, "rgba(255,220,120,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function createRenderer(canvas) {
  var cfg = LUMEN_CONFIG;
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x2b1e4e, 55, 130);
  var camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 400);
  camera.position.set(0, 9.5, 13.5);
  camera.lookAt(0, 0, -30);

  var hemi = new THREE.HemisphereLight(0xffc98a, 0x14324e, 0.85);
  var sun = new THREE.DirectionalLight(0xffb066, 1.5);
  sun.position.set(-18, 14, -40);
  var moon = new THREE.DirectionalLight(0x9db8ff, 0);
  moon.position.set(12, 22, -30);
  scene.add(hemi); scene.add(sun); scene.add(moon);

  // Sky dome + sun disc + clouds.
  var skyMat = new THREE.MeshBasicMaterial({ map: makeSkyTexture("#2b1e63", "#ff9a3c"), side: THREE.BackSide, fog: false });
  var sky = new THREE.Mesh(new THREE.SphereGeometry(180, 24, 16), skyMat);
  scene.add(sky);
  var sunDisc = new THREE.Mesh(new THREE.CircleGeometry(9, 32),
    new THREE.MeshBasicMaterial({ color: 0xffd76a, fog: false }));
  sunDisc.position.set(-26, 9, -120);
  scene.add(sunDisc);
  var glowTex = makeGlowTexture();
  var sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffb02e, transparent: true, opacity: 0.85, fog: false, depthWrite: false }));
  sunGlow.scale.set(46, 46, 1);
  sunGlow.position.copy(sunDisc.position);
  scene.add(sunGlow);
  var cloudMat = new THREE.MeshBasicMaterial({ color: 0xffd9b0, transparent: true, opacity: 0.75, fog: false });
  var clouds = [];
  var crng = createRandom(99);
  for (var ci = 0; ci < 7; ci++) {
    var cl = new THREE.Mesh(new THREE.PlaneGeometry(26 + crng() * 22, 4 + crng() * 3), cloudMat);
    cl.position.set(-70 + crng() * 140, 26 + crng() * 16, -110 - crng() * 30);
    scene.add(cl); clouds.push(cl);
  }

  // Sea plane + channel edge glow strips.
  var sea = new THREE.Mesh(new THREE.PlaneGeometry(320, 260),
    new THREE.MeshLambertMaterial({ color: cfg.COLOURS.seaDusk }));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, -0.6, -60);
  scene.add(sea);
  var edgeMat = new THREE.MeshBasicMaterial({ color: 0x37c8ff, transparent: true, opacity: 0.5 });
  [-11.5, 11.5].forEach(function (x) {
    var strip = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 220), edgeMat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(x, -0.4, -55);
    scene.add(strip);
  });

  // Harbour skyline: lit buildings + named neon signs on both banks.
  var winTex = makeWindowTexture(7);
  var bldgMat = new THREE.MeshLambertMaterial({ map: winTex });
  var brng = createRandom(7);
  var signs = [];
  for (var side = -1; side <= 1; side += 2) {
    for (var bi = 0; bi < 9; bi++) {
      var w = 6 + brng() * 6, h = 8 + brng() * 16, d = 6 + brng() * 4;
      var b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bldgMat);
      b.position.set(side * (17 + brng() * 6), h / 2 - 0.6, -14 - bi * 11 - brng() * 4);
      scene.add(b);
      if (bi >= 2 && bi % 2 === 0) {
        var sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2),
          new THREE.MeshBasicMaterial({ map: makeTextTexture(cfg.HARBOUR_SIGNS[(bi + (side > 0 ? 4 : 0)) % cfg.HARBOUR_SIGNS.length], "#ffd76a", "#0b1026"), transparent: true }));
        sign.position.set(side * 16.5, h * 0.72, -14 - bi * 11 + d / 2 + 0.2);
        scene.add(sign); signs.push(sign);
      }
    }
  }
  // Pier posts along the channel, instanced.
  var postGeo = new THREE.CylinderGeometry(0.28, 0.34, 2.4, 8);
  var postMat = new THREE.MeshLambertMaterial({ color: 0x5a4632 });
  var posts = new THREE.InstancedMesh(postGeo, postMat, 24);
  var m4 = new THREE.Matrix4();
  for (var pi = 0; pi < 24; pi++) {
    var px = (pi % 2 === 0 ? -12.6 : 12.6);
    m4.makeTranslation(px, 0.6, -8 - Math.floor(pi / 2) * 8);
    posts.setMatrixAt(pi, m4);
  }
  scene.add(posts);

  // Hero skiff "MSV Lumen": sculpted multi-part — hull, sloped bow, canopy,
  // fins, engine pods, headlight streaks. Never a single box.
  var skiff = new THREE.Group();
  var hullMat = new THREE.MeshLambertMaterial({ color: cfg.COLOURS.skiffHull });
  var trimMat = new THREE.MeshLambertMaterial({ color: cfg.COLOURS.skiffTrim, emissive: 0x664400 });
  var hull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 4.4), hullMat);
  hull.position.y = 0.35; skiff.add(hull);
  var bow = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.6, 4), hullMat);
  bow.rotation.x = -Math.PI / 2; bow.rotation.y = Math.PI / 4;
  bow.scale.set(1.15, 1, 0.9); bow.position.set(0, 0.35, -2.9); skiff.add(bow);
  var canopy = new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 14), new THREE.MeshLambertMaterial({ color: cfg.COLOURS.skiffCanopy, emissive: 0x1a3a55 }));
  canopy.scale.set(1, 0.55, 1.5); canopy.position.set(0, 0.72, 0.4); skiff.add(canopy);
  [-1, 1].forEach(function (s) {
    var fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, 1.8), trimMat);
    fin.position.set(s * 1.45, 0.5, 1.4); fin.rotation.z = s * -0.35; skiff.add(fin);
    var pod = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 1.1, 10), hullMat);
    pod.rotation.x = Math.PI / 2; pod.position.set(s * 1.05, 0.3, 2.2); skiff.add(pod);
    var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x37c8ff, transparent: true, opacity: 0.9, depthWrite: false }));
    glow.scale.set(1.6, 1.6, 1); glow.position.set(s * 1.05, 0.3, 2.85); skiff.add(glow);
  });
  var streakMat = new THREE.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  [-0.8, 0.8].forEach(function (x) {
    var streak = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 8), streakMat);
    streak.rotation.x = -Math.PI / 2; streak.position.set(x, -0.2, -6); skiff.add(streak);
  });
  var skiffLight = new THREE.PointLight(0x37c8ff, 0.9, 18);
  skiffLight.position.set(0, 1.5, 1); skiff.add(skiffLight);
  skiff.position.set(0, 0, 0);
  scene.add(skiff);

  // Instanced mines (core + spikes) and orbs.
  var MAX_INST = 64;
  var mineCore = new THREE.InstancedMesh(new THREE.SphereGeometry(0.85, 14, 10),
    new THREE.MeshLambertMaterial({ color: cfg.COLOURS.mine, emissive: 0x330000 }), MAX_INST);
  var mineSpike = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.9, 6),
    new THREE.MeshLambertMaterial({ color: cfg.COLOURS.mineSpike }), MAX_INST * 8);
  var orbMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.55, 14, 10),
    new THREE.MeshLambertMaterial({ color: cfg.COLOURS.orb, emissive: 0xaa7700 }), MAX_INST);
  var orbGlow = new THREE.InstancedMesh(new THREE.SphereGeometry(0.95, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }), MAX_INST);
  scene.add(mineCore); scene.add(mineSpike); scene.add(orbMesh); scene.add(orbGlow);

  // Particles (pickup bursts, hit flash) + night rain.
  var P_MAX = 240;
  var pGeo = new THREE.BufferGeometry();
  var pPos = new Float32Array(P_MAX * 3);
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  var points = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xffe066, size: 0.55, transparent: true, opacity: 0.95 }));
  points.frustumCulled = false;
  scene.add(points);
  var parts = [];
  for (var p = 0; p < P_MAX; p++) { parts.push({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, life: 0 }); pPos[p * 3 + 1] = -99; }
  var R_MAX = 500;
  var rGeo = new THREE.BufferGeometry();
  var rPos = new Float32Array(R_MAX * 3);
  var rrng = createRandom(31);
  for (var r = 0; r < R_MAX; r++) {
    rPos[r * 3] = -14 + rrng() * 28;
    rPos[r * 3 + 1] = rrng() * 24;
    rPos[r * 3 + 2] = -100 + rrng() * 105;
  }
  rGeo.setAttribute("position", new THREE.BufferAttribute(rPos, 3));
  var rain = new THREE.Points(rGeo, new THREE.PointsMaterial({ color: 0x9db8ff, size: 0.22, transparent: true, opacity: 0.55 }));
  rain.visible = false; rain.frustumCulled = false;
  scene.add(rain);

  var mood = "dusk";
  var dummy = new THREE.Object3D();
  var q = new THREE.Quaternion();
  var up = new THREE.Vector3(0, 1, 0);

  function applyMood(m) {
    mood = m;
    if (m === "night") {
      skyMat.map = makeSkyTexture("#050914", "#1d2f57");
      skyMat.needsUpdate = true;
      hemi.intensity = 0.35; hemi.color.set(0x5a6ea8); hemi.groundColor.set(0x081426);
      sun.intensity = 0; moon.intensity = 0.9;
      sea.material.color.set(cfg.COLOURS.seaNight);
      scene.fog.color.set(0x0a1428);
      sunDisc.visible = false; sunGlow.visible = false;
      cloudMat.color.set(0x33415e); cloudMat.opacity = 0.5;
      rain.visible = true;
    } else {
      skyMat.map = makeSkyTexture("#2b1e63", "#ff9a3c");
      skyMat.needsUpdate = true;
      hemi.intensity = 0.85; hemi.color.set(0xffc98a); hemi.groundColor.set(0x14324e);
      sun.intensity = 1.5; moon.intensity = 0;
      sea.material.color.set(cfg.COLOURS.seaDusk);
      scene.fog.color.set(0x2b1e4e);
      sunDisc.visible = true; sunGlow.visible = true;
      cloudMat.color.set(0xffd9b0); cloudMat.opacity = 0.75;
      rain.visible = false;
    }
  }

  function burst(x, z, color, count) {
    var made = 0;
    for (var i = 0; i < P_MAX && made < count; i++) {
      if (parts[i].life <= 0) {
        parts[i].x = x; parts[i].y = 0.6; parts[i].z = z;
        parts[i].vx = (Math.random() - 0.5) * 9;
        parts[i].vy = 2 + Math.random() * 6;
        parts[i].vz = (Math.random() - 0.5) * 9;
        parts[i].life = 0.7;
        made++;
      }
    }
    points.material.color.set(color);
  }

  function resize() {
    var w = canvas.clientWidth || window.innerWidth;
    var h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  function draw(state, screen, timeMs) {
    var t = timeMs / 1000;
    // Skiff follows the state; tilt into the steer, bob on the swell.
    skiff.position.x = state.skiffX;
    skiff.position.y = 0.15 + Math.sin(t * 2.4) * 0.08;
    skiff.rotation.z = -state.skiffVX * 0.02;
    skiff.rotation.y = -state.skiffVX * 0.012;
    var blink = state.invuln > 0 && Math.floor(t * 12) % 2 === 0;
    skiff.visible = !blink;
    if (state.shake > 0) {
      camera.position.x = (Math.random() - 0.5) * state.shake * 1.6;
      camera.position.y = 9.5 + (Math.random() - 0.5) * state.shake * 1.2;
    } else {
      camera.position.x = 0; camera.position.y = 9.5;
    }
    camera.lookAt(0, 0, -30);
    // Mines: core + 8 spikes each, spinning slowly.
    var mi = 0, si = 0;
    for (var i = 0; i < state.mines.length && mi < MAX_INST; i++) {
      var mn = state.mines[i];
      var bob = Math.sin(t * 2 + i) * 0.12;
      dummy.position.set(mn.x, 0.35 + bob, mn.z);
      dummy.rotation.set(0, t * 0.7 + i, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mineCore.setMatrixAt(mi, dummy.matrix);
      for (var s = 0; s < 8; s++) {
        var ang = (s / 8) * Math.PI * 2;
        var tilt = s % 2 === 0 ? 0 : Math.PI / 3;
        dummy.position.set(mn.x + Math.cos(ang) * 0.8, 0.35 + bob + Math.sin(tilt) * 0.5, mn.z + Math.sin(ang) * 0.8);
        dummy.rotation.set(0, 0, 0);
        dummy.lookAt(mn.x + Math.cos(ang) * 2, 0.35 + bob + Math.sin(tilt) * 1.4, mn.z + Math.sin(ang) * 2);
        dummy.updateMatrix();
        mineSpike.setMatrixAt(si++, dummy.matrix);
      }
      mi++;
    }
    mineCore.count = mi;
    mineSpike.count = si;
    mineCore.instanceMatrix.needsUpdate = true;
    mineSpike.instanceMatrix.needsUpdate = true;
    // Orbs: pulsing gold, glow halo.
    var oi = 0;
    for (var j = 0; j < state.orbs.length && oi < MAX_INST; j++) {
      var o = state.orbs[j];
      var pulse = 1 + Math.sin(t * 5 + j) * 0.15;
      dummy.position.set(o.x, 0.7 + Math.sin(t * 3 + j) * 0.15, o.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(pulse, pulse, pulse);
      dummy.updateMatrix();
      orbMesh.setMatrixAt(oi, dummy.matrix);
      dummy.scale.set(pulse * 1.4, pulse * 1.4, pulse * 1.4);
      dummy.updateMatrix();
      orbGlow.setMatrixAt(oi, dummy.matrix);
      oi++;
    }
    orbMesh.count = oi;
    orbGlow.count = oi;
    orbMesh.instanceMatrix.needsUpdate = true;
    orbGlow.instanceMatrix.needsUpdate = true;
    // Particles.
    for (var p = 0; p < P_MAX; p++) {
      if (parts[p].life > 0) {
        parts[p].life -= 1 / 60;
        parts[p].x += parts[p].vx / 60;
        parts[p].y += parts[p].vy / 60;
        parts[p].z += parts[p].vz / 60;
        parts[p].vy -= 12 / 60;
      } else { parts[p].y = -99; }
      pPos[p * 3] = parts[p].x;
      pPos[p * 3 + 1] = parts[p].y;
      pPos[p * 3 + 2] = parts[p].z;
    }
    pGeo.attributes.position.needsUpdate = true;
    // Rain falls in the night mood; lightning flickers the moon light.
    if (mood === "night") {
      for (var r = 0; r < R_MAX; r++) {
        rPos[r * 3 + 1] -= 0.55;
        if (rPos[r * 3 + 1] < 0) rPos[r * 3 + 1] = 24;
      }
      rGeo.attributes.position.needsUpdate = true;
      moon.intensity = 0.9 + Math.max(0, Math.sin(t * 0.9)) * 0.9 * (Math.sin(t * 7.3) > 0.86 ? 1 : 0);
    }
    // Clouds drift slowly.
    for (var c = 0; c < clouds.length; c++) {
      clouds[c].position.x += 0.008;
      if (clouds[c].position.x > 90) clouds[c].position.x = -90;
    }
    renderer.render(scene, camera);
  }

  return { draw: draw, applyMood: applyMood, burst: burst, resize: resize };
}
