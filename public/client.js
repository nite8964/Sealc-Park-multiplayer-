// Sealc Park Multiplayer client — visual replica of Cheng's Muse Sealc Park space
// (Victoria Harbour, five glass towers, Star Ferry, members, dusk lighting).
// No data stored: everything lives in memory, resets on reload/restart.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Characters (10 presets, shuffled order each visit) ----------
  var CHARACTERS = [
    { name: '阿藍', skin: 0xf2c79b, hair: 0x222222, top: 0x2f6fb4, bottom: 0x22344a, acc: 'cap', accColor: 0xffd75e },
    { name: '小紅', skin: 0xf7d3ae, hair: 0x5a2d12, top: 0xe74c3c, bottom: 0xffffff, acc: 'bow', accColor: 0xff8fb3 },
    { name: '阿綠', skin: 0xe8b088, hair: 0x111111, top: 0x27ae60, bottom: 0x2c3e50, acc: 'phones', accColor: 0x222222 },
    { name: '紫晴', skin: 0xf7d3ae, hair: 0x6c3483, top: 0x9b59b6, bottom: 0x1b2631, acc: 'glasses', accColor: 0x111111 },
    { name: '阿橙', skin: 0xc68642, hair: 0x000000, top: 0xe67e22, bottom: 0x34495e, acc: 'cap', accColor: 0xe74c3c },
    { name: '雪兒', skin: 0xffe0bd, hair: 0xdfe6e9, top: 0xecf0f1, bottom: 0x74b9ff, acc: 'bow', accColor: 0x74b9ff },
    { name: '黑仔', skin: 0x8d5524, hair: 0x000000, top: 0x2d3436, bottom: 0x636e72, acc: 'phones', accColor: 0xffd75e },
    { name: '桃桃', skin: 0xf7d3ae, hair: 0xe84393, top: 0xfd79a8, bottom: 0xffffff, acc: 'glasses', accColor: 0xe84393 },
    { name: '阿金', skin: 0xf2c79b, hair: 0xb7950b, top: 0xf1c40f, bottom: 0x7d6608, acc: 'cap', accColor: 0x2f6fb4 },
    { name: '青嵐', skin: 0xe8b088, hair: 0x145a5a, top: 0x1abc9c, bottom: 0x0e3a3a, acc: 'phones', accColor: 0x1abc9c },
  ];
  var charOrder = CHARACTERS.map(function (_, i) { return i; });
  var selectedChar = 0;

  function drawCharPreview(cv, c) {
    var g = cv.getContext('2d');
    function hex(n) { return '#' + n.toString(16).padStart(6, '0'); }
    var grad = g.createLinearGradient(0, 0, 0, 96);
    grad.addColorStop(0, '#274a73'); grad.addColorStop(1, '#101f38');
    g.fillStyle = grad; g.fillRect(0, 0, 80, 96);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(40, 92, 20, 4, 0, 0, 7); g.fill();
    g.fillStyle = hex(c.bottom); g.fillRect(28, 66, 9, 24); g.fillRect(43, 66, 9, 24);
    g.fillStyle = '#222'; g.fillRect(26, 88, 12, 5); g.fillRect(42, 88, 12, 5);
    g.fillStyle = hex(c.top); g.fillRect(24, 40, 32, 30); g.fillRect(14, 42, 8, 24); g.fillRect(58, 42, 8, 24);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(38, 40, 4, 30);
    g.fillStyle = hex(c.skin); g.beginPath(); g.arc(40, 26, 15, 0, 7); g.fill();
    g.fillRect(14, 64, 8, 6); g.fillRect(58, 64, 8, 6);
    g.fillStyle = hex(c.hair); g.beginPath(); g.arc(40, 21, 15, Math.PI, 0); g.fill();
    g.fillStyle = hex(c.accColor);
    if (c.acc === 'cap') { g.fillRect(25, 10, 30, 7); g.fillRect(48, 15, 14, 4); }
    if (c.acc === 'bow') { g.beginPath(); g.arc(52, 12, 6, 0, 7); g.arc(62, 12, 6, 0, 7); g.fill(); }
    if (c.acc === 'phones') { g.fillRect(23, 18, 6, 14); g.fillRect(51, 18, 6, 14); g.fillRect(25, 8, 30, 5); }
    if (c.acc === 'glasses') { g.strokeStyle = hex(c.accColor); g.lineWidth = 2.5; g.strokeRect(28, 22, 10, 8); g.strokeRect(42, 22, 10, 8); }
    g.fillStyle = '#222'; g.fillRect(33, 25, 3, 4); g.fillRect(44, 25, 3, 4);
    g.strokeStyle = '#a55'; g.lineWidth = 1.6; g.beginPath(); g.arc(40, 32, 4, 0.2, Math.PI - 0.2); g.stroke();
  }

  function renderCharSelect() {
    var box = $('chars'); box.innerHTML = '';
    charOrder.forEach(function (ci) {
      var c = CHARACTERS[ci];
      var card = document.createElement('div');
      card.className = 'charCard' + (ci === selectedChar ? ' sel' : '');
      var cv = document.createElement('canvas'); cv.width = 80; cv.height = 96;
      drawCharPreview(cv, c);
      var nm = document.createElement('div'); nm.className = 'cname'; nm.textContent = c.name;
      card.appendChild(cv); card.appendChild(nm);
      card.onclick = function () { selectedChar = ci; renderCharSelect(); };
      box.appendChild(card);
    });
  }
  $('shuffleBtn').onclick = function () {
    charOrder.sort(function () { return Math.random() - 0.5; });
    renderCharSelect();
  };

  // ---------- Socket / waking screen ----------
  var socket = io({ transports: ['websocket', 'polling'] });
  var wakeTimer = setTimeout(function () {
    $('wakeText').textContent = '伺服器瞓醒緊（免費版閒置會瞓覺），第一次入要等大約 1 分鐘，唔好閂頁面住…';
  }, 3500);
  socket.on('connect', function () {
    clearTimeout(wakeTimer);
    $('waking').style.display = 'none';
    $('select').style.display = 'flex';
    renderCharSelect();
  });
  socket.on('disconnect', function () {
    $('waking').style.display = 'flex';
    $('wakeText').textContent = '同伺服器斷咗線，重新連接緊…';
  });

  // ---------- Renderer / scene (藍調黃昏 default, like the Muse space) ----------
  var renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  var maxPR = Math.min(window.devicePixelRatio || 1, 1.5), curPR = maxPR;
  renderer.setPixelRatio(curPR);
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  $('scene').appendChild(renderer.domElement);
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x35507a, 150, 420);
  var camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 900);
  var hemi = new THREE.HemisphereLight(0x9fc3ff, 0x2e4038, 0.75); scene.add(hemi);
  var sun = new THREE.DirectionalLight(0xffb36b, 1.05);
  sun.position.set(-90, 55, 70); scene.add(sun);
  var fill = new THREE.DirectionalLight(0x6f9fd8, 0.35);
  fill.position.set(70, 60, -60); scene.add(fill);
  addEventListener('resize', function () {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  // Deterministic pseudo-random so the park looks the same for every visitor
  var seed = 20261216;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  function mat(color, opts) {
    var m = new THREE.MeshLambertMaterial({ color: color });
    if (opts) for (var k in opts) m[k] = opts[k];
    return m;
  }
  function box(w, h, d, color, x, y, z, parent, material) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material || mat(color));
    m.position.set(x, y, z); (parent || scene).add(m); return m;
  }
  function canvasTex(w, h, draw) {
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(cv);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  // Sky dome gradient + sun glow + stars
  var skyUniforms = {
    topColor: { value: new THREE.Color(0x1d3a6e) },
    midColor: { value: new THREE.Color(0x4a6fa5) },
    botColor: { value: new THREE.Color(0xff9a56) },
  };
  var sky = new THREE.Mesh(
    new THREE.SphereGeometry(430, 24, 14),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 topColor; uniform vec3 midColor; uniform vec3 botColor; varying vec3 vP;' +
        'void main(){ float h = normalize(vP).y;' +
        ' vec3 c = h > 0.18 ? mix(midColor, topColor, smoothstep(0.18, 0.65, h))' +
        '                   : mix(botColor, midColor, smoothstep(-0.06, 0.18, h));' +
        ' gl_FragColor = vec4(c, 1.0); }',
    })
  );
  scene.add(sky);
  var sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: canvasTex(128, 128, function (g) {
      var gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,230,180,1)'); gr.addColorStop(0.25, 'rgba(255,170,90,.75)');
      gr.addColorStop(1, 'rgba(255,140,60,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    }), transparent: true, depthWrite: false, fog: false,
  }));
  sunGlow.scale.set(150, 150, 1); sunGlow.position.set(-330, 42, 190); scene.add(sunGlow);

  var starGeo = new THREE.BufferGeometry();
  (function () {
    var pts = [];
    for (var i = 0; i < 420; i++) {
      var a = rnd() * Math.PI * 2, e = 0.25 + rnd() * 1.25, r = 405;
      pts.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  })();
  var starMat = new THREE.PointsMaterial({ color: 0xcfe4ff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.55, fog: false });
  scene.add(new THREE.Points(starGeo, starMat));

  // Name / function tag sprite (frosted pill, like the space HUD)
  function textSprite(text, scale, bg, sub) {
    var cv = document.createElement('canvas'); cv.width = 384; cv.height = sub ? 112 : 80;
    var g = cv.getContext('2d');
    g.fillStyle = bg || 'rgba(8,24,44,0.80)';
    g.beginPath(); g.roundRect(8, 8, 368, cv.height - 16, 26); g.fill();
    g.strokeStyle = 'rgba(140,195,255,0.55)'; g.lineWidth = 3;
    g.beginPath(); g.roundRect(8, 8, 368, cv.height - 16, 26); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center';
    g.font = 'bold 40px "PingFang TC","Microsoft JhengHei",sans-serif';
    g.fillText(text, 192, sub ? 52 : 58, 350);
    if (sub) {
      g.fillStyle = '#ffd75e'; g.font = '600 30px "PingFang TC","Microsoft JhengHei",sans-serif';
      g.fillText(sub, 192, 94, 350);
    }
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(cv), transparent: true, depthTest: false,
    }));
    sp.renderOrder = 10;
    sp.scale.set(5.6 * (scale || 1), (sub ? 1.64 : 1.17) * (scale || 1), 1);
    return sp;
  }
  function blobShadow(parent, r, y) {
    var m = new THREE.Mesh(new THREE.CircleGeometry(r, 18),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = y || 0.03; parent.add(m); return m;
  }

  // ---------- Ground: promenade, plaza, road, harbour, Kowloon shore ----------
  var grassTex = canvasTex(256, 256, function (g) {
    g.fillStyle = '#4d7a44'; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 2600; i++) {
      g.fillStyle = ['#55854b', '#436f3c', '#5f9152', '#3c6536'][(rnd() * 4) | 0];
      g.fillRect(rnd() * 256, rnd() * 256, 3, 5);
    }
  });
  grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; grassTex.repeat.set(16, 9);
  var paveTex = canvasTex(256, 256, function (g) {
    g.fillStyle = '#c9bda6'; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? '#c2b49c' : '#d2c6b0'; g.fillRect(rnd() * 256, rnd() * 256, 4, 4); }
    g.strokeStyle = '#a99a80'; g.lineWidth = 3;
    for (var x = 0; x <= 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
    for (var y = 0; y <= 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  });
  paveTex.wrapS = paveTex.wrapT = THREE.RepeatWrapping; paveTex.repeat.set(14, 8);

  function groundPlane(w, d, material, x, y, z) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m); return m;
  }
  groundPlane(340, 95, new THREE.MeshLambertMaterial({ map: grassTex }), 0, -0.02, -2);   // park grass
  groundPlane(96, 62, new THREE.MeshLambertMaterial({ map: paveTex }), 0, 0.0, 7);        // plaza
  groundPlane(340, 14, new THREE.MeshLambertMaterial({ map: paveTex }), 0, 0.01, 41);     // harbour promenade
  groundPlane(340, 46, mat(0x8d979c), 0, -0.02, 130);                                     // Kowloon shore
  groundPlane(340, 12, new THREE.MeshLambertMaterial({ map: paveTex }), 0, 0.01, 110);    // TST promenade
  // Road with kerbs, lane dashes, zebra crossing
  groundPlane(150, 9, mat(0x3d454f), 0, 0.02, 26);
  box(150, 0.14, 0.5, 0xb9b2a4, 0, 0.07, 21.3); box(150, 0.14, 0.5, 0xb9b2a4, 0, 0.07, 30.7);
  for (var rx = -72; rx <= 72; rx += 7) if (Math.abs(rx) > 5) box(3.2, 0.03, 0.34, 0xf5f2e8, rx, 0.05, 26);
  for (var zx = -3.6; zx <= 3.6; zx += 1.2) box(0.8, 0.03, 7.6, 0xf5f2e8, zx, 0.05, 26);
  // Piers (Central Pier 7 south, TST north)
  function pier(z) {
    var g = new THREE.Group(); g.position.set(0, 0, z); scene.add(g);
    box(15, 0.9, 9, 0xa89a80, 0, 0.25, 0, g);
    box(12, 0.35, 7, 0x2e6e5e, 0, 3.6, 0, g);                       // pier roof
    [[-5.4, -3], [5.4, -3], [-5.4, 3], [5.4, 3]].forEach(function (p) { box(0.35, 3, 0.35, 0x6b7a72, p[0], 2, p[1], g); });
    box(11, 1.7, 0.25, 0xe8e2d2, 0, 1.7, z < 76 ? -3.2 : 3.2, g);   // pier hall wall
    var sign = textSprite(z < 76 ? '中環 7 號碼頭' : '尖沙咀碼頭', 0.85, 'rgba(16,70,58,0.88)');
    sign.position.set(0, 4.9, 0); g.add(sign);
    return g;
  }
  pier(43); pier(108);

  // Harbour water — animated shader (dusk reflections + sparkle)
  var waterUniforms = {
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(0x14406e) },
    uShallow: { value: new THREE.Color(0x2e6ea8) },
    uGlow: { value: new THREE.Color(0xff9a56) },
    uGlowAmt: { value: 0.55 },
  };
  var water = new THREE.Mesh(
    new THREE.PlaneGeometry(340, 62, 48, 10),
    new THREE.ShaderMaterial({
      uniforms: waterUniforms, fog: false,
      vertexShader: 'uniform float uTime; varying vec2 vUv; varying float vW;' +
        'void main(){ vUv = uv; vec3 p = position;' +
        ' float w = sin(p.x*0.35 + uTime*1.4) * 0.09 + cos(p.y*0.8 + uTime*1.1) * 0.07;' +
        ' p.z += w; vW = w; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0); }',
      fragmentShader: 'uniform float uTime; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uGlow; uniform float uGlowAmt;' +
        'varying vec2 vUv; varying float vW;' +
        'void main(){ vec3 c = mix(uDeep, uShallow, vUv.y);' +
        ' float sparkle = smoothstep(0.92, 1.0, sin(vUv.x*900.0 + uTime*2.2) * sin(vUv.y*260.0 - uTime*1.7));' +
        ' float path = pow(max(0.0, 1.0 - abs(vUv.x - 0.30) * 3.4), 2.0);' +
        ' c += uGlow * (path * uGlowAmt * (0.55 + vW*2.4) + sparkle * 0.35);' +
        ' c += vec3(0.25,0.35,0.5) * smoothstep(0.10, 0.16, vW);' +
        ' gl_FragColor = vec4(c, 1.0); }',
    })
  );
  water.rotation.x = -Math.PI / 2; water.position.set(0, -0.28, 76); scene.add(water);
  // Seawalls
  box(340, 1.1, 1.2, 0x7d868c, 0, -0.25, 45.2);
  box(340, 1.1, 1.2, 0x7d868c, 0, -0.25, 106.8);

  // ---------- Glass facade textures (one-way-mirror curtain wall look) ----------
  var facadeMats = [];
  function facadeTexture(top, bottom, litRatio, cols, rows, mullion) {
    return canvasTex(256, 512, function (g) {
      var gr = g.createLinearGradient(0, 0, 256, 512);
      gr.addColorStop(0, top); gr.addColorStop(0.55, bottom); gr.addColorStop(1, top);
      g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
      var cw = 256 / cols, ch = 512 / rows;
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
        var lit = rnd() < litRatio;
        g.fillStyle = lit ? (rnd() > 0.35 ? 'rgba(255,205,120,0.95)' : 'rgba(190,225,255,0.95)')
                          : 'rgba(16,34,58,' + (0.25 + rnd() * 0.4).toFixed(2) + ')';
        g.fillRect(x * cw + 2, y * ch + 2, cw - 4, ch - 4);
      }
      // diagonal sky reflection sheen
      var sheen = g.createLinearGradient(0, 0, 256, 512);
      sheen.addColorStop(0, 'rgba(255,255,255,0.20)'); sheen.addColorStop(0.4, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.75, 'rgba(255,180,110,0.14)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sheen; g.fillRect(0, 0, 256, 512);
      g.strokeStyle = mullion || 'rgba(210,228,245,0.5)'; g.lineWidth = 2;
      for (var mx = 0; mx <= cols; mx++) { g.beginPath(); g.moveTo(mx * cw, 0); g.lineTo(mx * cw, 512); g.stroke(); }
      for (var my = 0; my <= rows; my++) { g.beginPath(); g.moveTo(0, my * ch); g.lineTo(256, my * ch); g.stroke(); }
    });
  }
  function glassMaterial(tex, tint) {
    var m = new THREE.MeshLambertMaterial({
      map: tex, color: tint || 0xffffff,
      emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.34,
    });
    facadeMats.push(m);
    return m;
  }
  var skylineTexA = facadeTexture('#33506e', '#16283e', 0.42, 8, 20);
  var skylineTexB = facadeTexture('#4a5a70', '#22303f', 0.36, 7, 18);
  var skylineTexC = facadeTexture('#2c4258', '#101e2e', 0.5, 9, 24);

  // Skyline both shores (instanced, window-lit at dusk)
  function skylineRow(zBase, count, xSpan, hMin, hMax, tex, tintBase) {
    var geo = new THREE.BoxGeometry(1, 1, 1);
    var inst = new THREE.InstancedMesh(geo, glassMaterial(tex), count);
    var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
    for (var i = 0; i < count; i++) {
      var w = 6 + rnd() * 8, h = hMin + rnd() * (hMax - hMin), d = 6 + rnd() * 6;
      var x = -xSpan / 2 + (i + 0.5) * (xSpan / count) + (rnd() - 0.5) * 4;
      var z = zBase + (rnd() - 0.5) * 14;
      m4.compose(new THREE.Vector3(x, h / 2 - 0.5, z), q, new THREE.Vector3(w, h, d));
      inst.setMatrixAt(i, m4);
      col.setHSL(0.58 + rnd() * 0.06, 0.25, tintBase + rnd() * 0.22);
      inst.setColorAt(i, col);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    scene.add(inst);
    return inst;
  }
  skylineRow(-58, 34, 320, 18, 62, skylineTexA, 0.42);   // Central behind towers
  skylineRow(-78, 26, 340, 26, 84, skylineTexC, 0.34);
  skylineRow(126, 30, 320, 14, 48, skylineTexB, 0.46);   // Tsim Sha Tsui
  skylineRow(146, 24, 340, 20, 66, skylineTexA, 0.38);   // Kowloon behind

  // Hills: The Peak (south-west) + Lion Rock 獅子山 (north)
  function hill(x, z, r, h, color) {
    var m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat(color));
    m.position.set(x, h / 2 - 2, z); m.rotation.y = rnd() * 3; scene.add(m); return m;
  }
  hill(-150, -70, 85, 58, 0x2e4a3e); hill(-105, -95, 70, 46, 0x35543f);
  hill(140, -80, 80, 50, 0x2e4a3e); hill(95, -100, 65, 40, 0x39573f);
  (function lionRock() {
    var g = new THREE.Group(); g.position.set(38, 0, 196); scene.add(g);
    var rock = mat(0x4a5a52), green = mat(0x33523e);
    var base = new THREE.Mesh(new THREE.ConeGeometry(95, 62, 8), green);
    base.position.y = 26; base.scale.z = 0.55; g.add(base);
    var ridge = box(64, 13, 16, 0, -4, 62, 0, g, rock); ridge.rotation.z = 0.06;
    var head = box(17, 15, 15, 0, 26, 68, 0, g, rock); head.rotation.z = -0.18;
    box(10, 9, 12, 0, 36, 60, 0, g, rock);
    var tag = textSprite('獅子山 Lion Rock', 1.15, 'rgba(20,44,36,0.82)');
    tag.position.set(0, 86, 0); g.add(tag);
  })();

  // Cross-Harbour Tunnel entrance 紅隧 (east side) + toll booths
  (function tunnel() {
    var g = new THREE.Group(); g.position.set(74, 0, 34); g.rotation.y = -Math.PI / 2; scene.add(g);
    box(30, 13, 6, 0x5d6a72, 0, 6.5, 0, g);
    box(30, 2.2, 7, 0x46525c, 0, 14, 0, g);
    [-7, 7].forEach(function (x) {
      var arch = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 1.2, 20, 1, false, 0, Math.PI),
        mat(0x0c1218));
      arch.rotation.x = Math.PI / 2; arch.rotation.z = Math.PI / 2;
      arch.position.set(x, 4.4, 3.1); g.add(arch);
      box(9.2, 4.6, 0.6, 0x0c1218, x, 2.3, 3.05, g);
      box(10.4, 0.7, 0.8, 0xd8dee2, x, 9.4, 3.1, g);
    });
    var sign = textSprite('紅磡海底隧道', 1.3, 'rgba(12,60,40,0.9)', 'Cross-Harbour Tunnel');
    sign.position.set(0, 18.5, 2); g.add(sign);
    for (var i = 0; i < 4; i++) {
      box(2.2, 3, 2.6, 0xd9d2c2, -11 + i * 7.2, 1.5, 14, g);
      box(3, 0.35, 3.4, 0x2e6e5e, -11 + i * 7.2, 3.2, 14, g);
    }
  })();

  // Cruise ship moored in the harbour (east)
  var cruise = new THREE.Group(); cruise.position.set(56, 0, 84); cruise.rotation.y = 0.5; scene.add(cruise);
  (function buildCruise() {
    var hull = box(9, 3.4, 44, 0x24344a, 0, 1.2, 0, cruise);
    var bow = new THREE.Mesh(new THREE.ConeGeometry(4.5, 10, 4), mat(0x24344a));
    bow.rotation.x = Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.scale.y = 1;
    bow.position.set(0, 1.2, 26); bow.scale.set(1, 1, 0.38); cruise.add(bow);
    var deckTex = facadeTexture('#e8ecf0', '#c8d2dc', 0.55, 22, 3, 'rgba(90,110,130,.6)');
    var deckMat = glassMaterial(deckTex);
    [3.6, 5.6, 7.4].forEach(function (y, i) {
      var d = new THREE.Mesh(new THREE.BoxGeometry(8 - i * 0.9, 1.9, 38 - i * 4), deckMat);
      d.position.y = y; cruise.add(d);
    });
    box(3.4, 4.6, 5, 0xc0392b, 0, 10.4, -11, cruise);
    box(3.5, 0.9, 5.1, 0x22344a, 0, 12.6, -11, cruise);
    var tag = textSprite('郵輪碼頭', 0.95, 'rgba(20,44,80,0.85)');
    tag.position.set(0, 16, 0); cruise.add(tag);
  })();

  // Trees (instanced trunks + layered canopies), planters along promenade
  (function trees() {
    var spots = [];
    for (var i = 0; i < 44; i++) {
      var x = -78 + rnd() * 156, z = -44 + rnd() * 82;
      if (Math.abs(x) < 50 && z > -36 && z < 36) continue;         // keep plaza clear
      if (z > 20 && z < 32) continue;                              // road
      spots.push([x, z, 0.85 + rnd() * 0.5]);
    }
    for (var px = -72; px <= 72; px += 12) if (Math.abs(px) > 10) spots.push([px, 38.5, 0.9]);
    var trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.24, 2.4, 6), mat(0x5d4028), spots.length);
    var canopy = new THREE.InstancedMesh(new THREE.SphereGeometry(1.65, 9, 7), mat(0xffffff), spots.length * 2);
    var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
    spots.forEach(function (s, i) {
      m4.compose(new THREE.Vector3(s[0], 1.2 * s[2], s[1]), q, new THREE.Vector3(s[2], s[2], s[2]));
      trunk.setMatrixAt(i, m4);
      m4.compose(new THREE.Vector3(s[0], 3.3 * s[2], s[1]), q, new THREE.Vector3(s[2], s[2] * 1.1, s[2]));
      canopy.setMatrixAt(i * 2, m4);
      col.setHSL(0.33 + rnd() * 0.05, 0.45, 0.24 + rnd() * 0.12); canopy.setColorAt(i * 2, col);
      m4.compose(new THREE.Vector3(s[0] + 0.8 * s[2], 2.6 * s[2], s[1] + 0.4), q,
        new THREE.Vector3(s[2] * 0.65, s[2] * 0.65, s[2] * 0.65));
      canopy.setMatrixAt(i * 2 + 1, m4);
      col.setHSL(0.33 + rnd() * 0.05, 0.5, 0.3 + rnd() * 0.12); canopy.setColorAt(i * 2 + 1, col);
    });
    scene.add(trunk); scene.add(canopy);
  })();

  // Promenade railing + lamps with dusk glow
  var lampGlows = [];
  (function railingAndLamps() {
    var posts = [];
    for (var x = -82; x <= 82; x += 2.6) if (Math.abs(x) > 8.5) posts.push(x);
    var postInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 5), mat(0x9fb4c4), posts.length);
    var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
    posts.forEach(function (x, i) {
      m4.compose(new THREE.Vector3(x, 0.55, 44.4), q, one); postInst.setMatrixAt(i, m4);
    });
    scene.add(postInst);
    [-47, 47].forEach(function (cx) {
      box(70, 0.09, 0.09, 0xc7d6e2, cx, 1.12, 44.4);
      box(70, 0.07, 0.07, 0x9fb4c4, cx, 0.62, 44.4);
    });
    var glowTex = canvasTex(64, 64, function (g) {
      var gr = g.createRadialGradient(32, 32, 1, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,225,170,1)'); gr.addColorStop(0.4, 'rgba(255,190,110,.45)');
      gr.addColorStop(1, 'rgba(255,180,90,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    });
    var lampSpots = [];
    for (var lx = -72; lx <= 72; lx += 16) { if (Math.abs(lx) > 10) lampSpots.push([lx, 43.2]); lampSpots.push([lx + 8, 19.6]); }
    var poleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.1, 4.4, 6), mat(0x33424f), lampSpots.length);
    var headInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffe2ae }), lampSpots.length);
    lampSpots.forEach(function (sp, i) {
      m4.compose(new THREE.Vector3(sp[0], 2.2, sp[1]), q, one); poleInst.setMatrixAt(i, m4);
      m4.compose(new THREE.Vector3(sp[0], 4.5, sp[1]), q, one); headInst.setMatrixAt(i, m4);
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.85, depthWrite: false }));
      glow.scale.set(3.4, 3.4, 1); glow.position.set(sp[0], 4.5, sp[1]); scene.add(glow);
      lampGlows.push(glow);
    });
    scene.add(poleInst); scene.add(headInst);
    var benchX = [];
    for (var bx = -60; bx <= 60; bx += 20) if (Math.abs(bx) >= 12) benchX.push(bx);
    [[3.2,0.16,0.9,0x8a6a48,0,0.55,41.6],[3.2,0.7,0.14,0x8a6a48,0,0.95,41.15],
     [0.18,0.55,0.8,0x4a4a4a,-1.3,0.27,41.6],[0.18,0.55,0.8,0x4a4a4a,1.3,0.27,41.6]].forEach(function (part) {
      var inst = new THREE.InstancedMesh(new THREE.BoxGeometry(part[0], part[1], part[2]), mat(part[3]), benchX.length);
      benchX.forEach(function (x, i) {
        m4.compose(new THREE.Vector3(x + part[4], part[5], part[6]), q, one); inst.setMatrixAt(i, m4);
      });
      scene.add(inst);
    });
  })();

  // Plaza fountain (Statue Square style) + flag poles
  var fountainWater;
  (function fountain() {
    var g = new THREE.Group(); g.position.set(0, 0, 11); scene.add(g);
    var rim = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.7, 0.8, 24, 1, true), mat(0xb9ac92));
    rim.position.y = 0.4; g.add(rim);
    fountainWater = new THREE.Mesh(new THREE.CircleGeometry(5.25, 24),
      new THREE.MeshLambertMaterial({ color: 0x3d84c4, transparent: true, opacity: 0.88, emissive: 0x1c4a78, emissiveIntensity: 0.5 }));
    fountainWater.rotation.x = -Math.PI / 2; fountainWater.position.y = 0.62; g.add(fountainWater);
    var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 2.6, 10), mat(0xcabfa4));
    stem.position.y = 1.6; g.add(stem);
    var bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 0.7, 0.55, 16), mat(0xcabfa4));
    bowl.position.y = 3.05; g.add(bowl);
    var jet = new THREE.Mesh(new THREE.ConeGeometry(0.85, 2.6, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xbfe2ff, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }));
    jet.position.y = 4.4; jet.name = 'jet'; g.add(jet);
    g.userData.jet = jet;
    scene.userData.fountain = g;
    [-14, 14].forEach(function (x) {
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 11, 6), mat(0xd8dee2));
      pole.position.set(x, 5.5, 11); scene.add(pole);
      var flag = box(2.6, 1.7, 0.06, x < 0 ? 0xc0392b : 0x1c5fa8, x + 1.35, 10, 11);
      flag.name = 'flag';
    });
  })();

  // ---------- Five towers (same names / function tags as the Muse space) ----------
  var TOWERS = [
    { name: 'Tower 1', func: '求職申請塔', x: -38, z: -18, h: 52, w: 11, leader: 'MAHORAGA 魔虚羅', role: 'Tower 1 領袖 — 搵工申請',
      tex: function () { return facadeTexture('#7fa8cc', '#33506e', 0.4, 8, 26, 'rgba(230,242,252,.65)'); } },
    { name: 'Tower 2', func: '協調塔', x: -19, z: -24, h: 34, w: 12, leader: 'Jarvis', role: 'Tower 2 領袖 — 協調統籌',
      tex: function () { return facadeTexture('#aebfd2', '#5a6d82', 0.38, 9, 18, 'rgba(240,246,252,.7)'); } },
    { name: 'Tower 3', func: 'Threads 爆款塔', x: 0, z: -26, h: 42, w: 11, leader: 'Sung Jinwoo', role: 'Tower 3 領袖 — 爆款帖文',
      tex: function () { return facadeTexture('#2c3540', '#10161e', 0.46, 8, 22, 'rgba(190,205,220,.55)'); } },
    { name: 'Tower 4', func: '贊助塔', x: 19, z: -24, h: 46, w: 11, leader: '贊助團隊', role: 'Tower 4 — 迎新營贊助',
      tex: function () { return facadeTexture('#93b4d4', '#3d5a7c', 0.42, 8, 24, 'rgba(230,242,252,.6)'); } },
    { name: 'Tower 5', func: '交易辦公室', x: 38, z: -18, h: 40, w: 12, leader: '諸葛亮', role: 'Tower 5 首席分析師 — 美股',
      tex: function () { return facadeTexture('#33507e', '#16283e', 0.5, 9, 20, 'rgba(160,200,255,.6)'); } },
  ];
  var memberMeshes = [];
  var ledCanvas = document.createElement('canvas'); ledCanvas.width = 512; ledCanvas.height = 320;
  var ledCtx = ledCanvas.getContext('2d');
  var ledTex = new THREE.CanvasTexture(ledCanvas); ledTex.encoding = THREE.sRGBEncoding;
  var ledOffset = 0;
  function drawLED() {
    var g = ledCtx;
    g.fillStyle = '#061a3e'; g.fillRect(0, 0, 512, 320);
    g.fillStyle = '#0a2f6e'; g.fillRect(0, 0, 512, 74);
    g.fillStyle = '#fff'; g.font = 'bold 52px sans-serif'; g.textAlign = 'left';
    g.fillText('NASDAQ', 22, 56);
    g.fillStyle = '#37e08b'; g.font = 'bold 34px sans-serif'; g.textAlign = 'right';
    g.fillText('▲ 示範', 492, 52);
    // demo K-line (labelled 示範圖表, never fake live quotes — same rule as the space)
    g.strokeStyle = 'rgba(120,180,255,.35)'; g.lineWidth = 1;
    for (var gy = 100; gy < 260; gy += 40) { g.beginPath(); g.moveTo(16, gy); g.lineTo(496, gy); g.stroke(); }
    g.strokeStyle = '#37e08b'; g.lineWidth = 4; g.beginPath();
    for (var i = 0; i <= 24; i++) {
      var x = 20 + i * 19.5, y = 215 - Math.sin(i * 0.55) * 34 - i * 2.2 - ((i * 37) % 23);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    g.fillStyle = '#ffd75e'; g.font = 'bold 27px sans-serif'; g.textAlign = 'left';
    var ticker = '美股交易辦公室 · US STOCKS ONLY · 首席分析師 諸葛亮 · 示範圖表 待接駁即時報價 · ';
    var tw = g.measureText(ticker).width;
    var tx = 512 - (ledOffset % (tw + 512));
    g.fillText(ticker, tx, 302); g.fillText(ticker, tx + tw, 302);
    ledTex.needsUpdate = true;
  }
  drawLED();

  TOWERS.forEach(function (t, idx) {
    var g = new THREE.Group(); g.position.set(t.x, 0, t.z); scene.add(g);
    var glass = glassMaterial(t.tex());
    var roofMat = mat(0x2a3644);
    var body;
    if (idx === 0) { // Tower 1: Bank of China Tower 中銀大廈 — triangular sections stepping up, X-bracing, twin masts
      var segH = [0.42, 0.30, 0.18, 0.10], segW = [1.0, 0.78, 0.55, 0.34], yBase = 0;
      segH.forEach(function (frac, si) {
        var sh = t.h * frac, sw = t.w * segW[si];
        var seg = new THREE.Mesh(new THREE.CylinderGeometry(sw * 0.62, sw * 0.72, sh, 4, 1), glass);
        seg.rotation.y = Math.PI / 4;
        seg.position.set((si % 2 ? 0.7 : -0.7) * si * 0.55, yBase + sh / 2, 0);
        g.add(seg);
        // X-brace diagonals on front + back faces of each triangular section
        [-1, 1].forEach(function (face) {
          [-1, 1].forEach(function (dir) {
            var brace = box(0.3, Math.hypot(sh, sw) * 0.98, 0.3, 0xe8f2fa, seg.position.x, yBase + sh / 2, face * sw * 0.52, g);
            brace.rotation.z = dir * Math.atan2(sw * 0.9, sh);
          });
          box(sw * 1.02, 0.34, 0.3, 0xe8f2fa, seg.position.x, yBase + 0.2, face * sw * 0.52, g);
        });
        yBase += sh;
      });
      // slanted crown + twin antenna masts (BOCHK signature)
      var crown = box(t.w * 0.4, 3.2, t.w * 0.4, 0, 0.8, t.h + 1.2, 0, g, glass);
      crown.rotation.z = 0.28;
      [-1.1, 1.1].forEach(function (mx) {
        var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.22, 10.5, 6), mat(0xe8f2fa));
        mast.position.set(mx + 0.8, t.h + 6.2, 0); g.add(mast);
      });
    } else if (idx === 1) { // Tower 2: HSBC Main Building 滙豐總行 — 8 masts, 5 suspension-truss levels, open plaza, escalators, lions
      body = new THREE.Mesh(new THREE.BoxGeometry(t.w - 1.6, t.h - 4.5, t.w - 1.6), glass);
      body.position.y = 4.5 + (t.h - 4.5) / 2; g.add(body); // raised: open ground plaza beneath
      var mastMat = mat(0xd4dde4), trussMat = mat(0xb9c6d2);
      [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (c) {
        box(0.8, t.h + 2.2, 0.8, 0, c[0] * t.w / 2, (t.h + 2.2) / 2, c[1] * t.w / 2, g, mastMat);
      });
      for (var lvl = 0; lvl < 5; lvl++) { // five double-height truss bands
        var ty = 5.5 + lvl * (t.h - 6) / 4.4;
        box(t.w + 1.2, 0.85, t.w + 1.2, 0, 0, ty, 0, g, trussMat);
        [-1, 1].forEach(function (face) {
          [-1, 1].forEach(function (dir) {
            var diag = box(0.34, 4.6, 0.34, 0, dir * t.w * 0.24, ty + 2.1, face * (t.w / 2 + 0.35), g, trussMat);
            diag.rotation.z = dir * 0.72;
          });
        });
      }
      // roof maintenance crane rail + helipad ring (HSBC roof signature)
      box(t.w * 0.7, 0.5, 1.1, 0x8a97a4, 0, t.h + 2.6, 0, g);
      var heli = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.16, 6, 24),
        new THREE.MeshBasicMaterial({ color: 0xffd75e }));
      heli.rotation.x = Math.PI / 2; heli.position.y = t.h + 2.35; g.add(heli);
      // escalator wedge rising into the open plaza + bronze lions at entrance
      var esc = box(3.4, 0.5, 9.5, 0x9fb0be, 0, 2.3, t.w / 2 + 3.6, g);
      esc.rotation.x = -0.42;
      [-3.4, 3.4].forEach(function (lx) {
        box(1.1, 1.5, 2.0, 0x8a6a3e, lx, 0.95, t.w / 2 + 6.4, g);
        var lionHead = new THREE.Mesh(new THREE.SphereGeometry(0.62, 9, 7), mat(0x9a7a48));
        lionHead.position.set(lx, 2.0, t.w / 2 + 7.1); g.add(lionHead);
        box(1.4, 0.35, 2.5, 0x6e5a3e, lx, 0.18, t.w / 2 + 6.4, g);
      });
      box(t.w + 0.6, 1.1, t.w + 0.6, 0, 0, 0.55, 0, g, // subtle warm uplight under trusses (no orange stripes)
        new THREE.MeshBasicMaterial({ color: 0xffc98a }));
    } else if (idx === 2) { // Tower 3: black-glass silver-fin landmark (240 m identity from the space)
      body = new THREE.Mesh(new THREE.CylinderGeometry(t.w * 0.60, t.w * 0.72, t.h, 4, 1), glass);
      body.rotation.y = Math.PI / 4; body.position.y = t.h / 2; g.add(body);
      for (var fx = -t.w / 2; fx <= t.w / 2; fx += 1.35) { // full-height silver fins, all faces
        box(0.22, t.h, 0.55, 0xd6e2ec, fx, t.h / 2, t.w / 2 + 0.16, g);
        box(0.22, t.h, 0.55, 0xd6e2ec, fx, t.h / 2, -t.w / 2 - 0.16, g);
        box(0.55, t.h, 0.22, 0xd6e2ec, t.w / 2 + 0.16, t.h / 2, fx, g);
        box(0.55, t.h, 0.22, 0xd6e2ec, -t.w / 2 - 0.16, t.h / 2, fx, g);
      }
      for (var band = 8; band < t.h; band += 8.4) { // horizontal silver banding
        box(t.w + 0.85, 0.42, t.w + 0.85, 0xb9c9d8, 0, band, 0, g);
      }
      var finCrown = box(t.w * 0.62, 2.6, t.w * 0.62, 0, 0, t.h + 1.3, 0, g, glass);
      box(0.3, 5.5, 0.3, 0xd6e2ec, 0, t.h + 5.2, 0, g); // central fin mast
    } else if (idx === 3) { // Tower 4: Cheung Kong Center-style stepped crown
      body = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.w), glass);
      body.position.y = t.h / 2; g.add(body);
      box(t.w * 0.8, 3.4, t.w * 0.8, 0, 0, t.h + 1.7, 0, g, glass);
      box(t.w * 0.55, 3, t.w * 0.55, 0, 0, t.h + 4.8, 0, g, glass);
      var beacon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xff5544 }));
      beacon.position.y = t.h + 6.8; beacon.name = 'beacon'; g.add(beacon);
      g.userData.beacon = beacon;
    } else { // Tower 5: Nasdaq MarketSite-style curved LED screen
      body = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.w), glass);
      body.position.y = t.h / 2; g.add(body);
      var screen = new THREE.Mesh(
        new THREE.CylinderGeometry(8.6, 8.6, 19, 20, 1, true, -0.62, 1.24),
        new THREE.MeshBasicMaterial({ map: ledTex, side: THREE.DoubleSide })
      );
      screen.position.set(0, 24, -1.2); screen.rotation.y = Math.PI; g.add(screen);
      box(t.w + 0.8, 1.1, t.w + 0.8, 0x37e08b, 0, t.h + 0.55, 0, g,
        new THREE.MeshBasicMaterial({ color: 0x1d9e63 }));
    }
    // podium / lobby with warm interior glow + entrance canopy
    box(t.w + 4.5, 3.2, t.w + 4.5, 0, 0, 1.6, 0, g,
      new THREE.MeshLambertMaterial({ color: 0x8fa8bc, emissive: 0xffbe78, emissiveIntensity: 0.35 }));
    box(6.5, 0.35, 3.4, 0x33475e, 0, 3.5, t.w / 2 + 3.4, g);
    box(t.w + 5.2, 0.5, t.w + 5.2, 0xffd75e, 0, t.h + 0.25, 0, g,
      new THREE.MeshBasicMaterial({ color: idx === 4 ? 0x1d9e63 : 0xe8b93e }));
    blobShadow(g, t.w * 0.95, 0.04).scale.set(1, 1.35, 1);
    // function tag — always visible, like the space (stays in Q view there)
    var tag = textSprite(t.name, 1.35, 'rgba(8,24,44,0.82)', t.func);
    tag.position.set(0, t.h + 6.2, 0); g.add(tag);
    t.group = g;
    // member NPC at the entrance
    var npc = buildAvatar(CHARACTERS[(idx * 2 + 1) % 10], idx);
    npc.position.set(t.x + 3.5, 0, t.z + 10.5);
    scene.add(npc);
    var nameTag = textSprite(t.leader, 0.82, 'rgba(90,50,140,0.88)');
    nameTag.position.set(t.x + 3.5, 3.35, t.z + 10.5); scene.add(nameTag);
    npc.userData.member = t;
    npc.traverse(function (o) { o.userData.member = t; });
    memberMeshes.push(npc);
  });

  // ---------- Main Tower 主塔 — Marcus's command centre ----------
  // Architecture follows Hong Kong Legislative Council Complex (Tamar):
  // low-rise civic block, big slanted roof, tapered glass curtain facade,
  // cylindrical drum chamber, stone podium with steps and colonnade.
  var MARCUS = {
    name: '主塔 Main Tower', func: '總指揮中心', leader: 'Marcus',
    role: 'Tower 2 首席網站開發架構工程師 · 全園總協調員（最高權限）— 長期 debug／升級兩個 Muse space 同多人網站，保持三邊同步；用 Gemini deep research／task 轉譯程式碼，確保網站版同 Muse space 一致',
    replies: [
      '收到，我即刻開 Gemini deep research 查證，再落手改。',
      '明白，呢個我親自跟 — 三邊（兩個 space＋網站）一齊同步。',
      '好，我先 debug 定位問題，再升級，改完實測先匯報。',
      '收到，總協調員接手，唔使擔心。',
    ],
    results: [
      '完成（模擬）：已修復並同步兩個 Muse space 同多人網站，三邊一致，實測通過。',
      '完成（模擬）：Gemini 轉譯完畢，程式碼已對齊 Muse space 版本。',
      '完成（模擬）：debug 完畢，冇發現異常，繼續長期監察同升級。',
      '完成（模擬）：升級已部署，網站同 space 畫面保持一致。',
    ],
  };
  var mainTowerGroup = new THREE.Group();
  (function buildMainTower() {
    var g = mainTowerGroup; g.position.set(0, 0, -7); scene.add(g);
    var stone = mat(0xb8b0a0), stoneDark = mat(0x8f887a), bronze = mat(0x6e5a3e);
    // Stone podium + broad ceremonial steps (front, facing harbour/plaza)
    box(32, 1.1, 17, 0, 0, 0.55, 0, g, stone);
    box(33.4, 0.45, 18.4, 0, 0, 0.22, 0, g, stoneDark);
    for (var si = 0; si < 4; si++) box(15 - si * 0.7, 0.28, 1.15, 0, 0, 0.14 + si * 0.28, 9.1 - si * 0.55, g, stone);
    // Tapered glass main block (facade inclines as it rises, LegCo profile)
    var legcoTex = facadeTexture('#8fb6d8', '#3d5f82', 0.45, 16, 7, 'rgba(235,244,252,.75)');
    var glass = glassMaterial(legcoTex);
    var block = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 1.0, 9.5, 4, 1), glass);
    block.rotation.y = Math.PI / 4; block.scale.set(17.5, 1, 8.6);
    block.position.set(-2.2, 5.85, -0.6); g.add(block);
    // Stone-clad side wings framing the glass facade
    box(2.6, 10.2, 12.6, 0, -15.1, 6.1, -0.6, g, stone);
    box(2.6, 10.2, 12.6, 0, 10.7, 6.1, -0.6, g, stone);
    // Colonnade of slim pillars across the front
    for (var px = -13.5; px <= 9.5; px += 2.3) {
      var pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 9.6, 8), mat(0xd8d2c4));
      pillar.position.set(px, 5.9, 5.6); g.add(pillar);
    }
    box(26.5, 0.55, 1.1, 0, -2.2, 10.85, 5.6, g, stone); // entablature beam
    // Signature slanted roof: one huge inclined plane overhanging the facade
    var roof = box(30.5, 0.55, 16.5, 0x46525e, -2.2, 12.6, -0.4, g,
      new THREE.MeshLambertMaterial({ color: 0x54626e, emissive: 0x2c3844, emissiveIntensity: 0.35 }));
    roof.rotation.x = 0.30;
    var roofLip = box(30.5, 0.85, 0.5, 0, -2.2, 10.35, 7.55, g, bronze);
    roofLip.rotation.x = 0.30;
    var roofRidge = box(30.5, 0.7, 0.6, 0, -2.2, 14.85, -8.35, g, stoneDark);
    // Skylight strip along the slanted roof
    var skylight = box(24, 0.18, 2.6, 0, -2.2, 13.15, -2.2, g,
      new THREE.MeshBasicMaterial({ color: 0x9fd4ff }));
    skylight.rotation.x = 0.30;
    // Drum chamber (cylindrical council chamber) on the east side
    var drum = new THREE.Group(); drum.position.set(13.6, 0, 2.6); g.add(drum);
    var drumTex = facadeTexture('#a8c8e2', '#4a6d94', 0.5, 14, 6, 'rgba(240,248,255,.8)');
    var drumBody = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.9, 8.6, 22), glassMaterial(drumTex));
    drumBody.position.y = 5.4; drum.add(drumBody);
    [2.2, 5.4, 8.6].forEach(function (y) {
      var band = new THREE.Mesh(new THREE.TorusGeometry(4.72 - (y - 2.2) * 0.045, 0.14, 6, 28), bronze);
      band.rotation.x = Math.PI / 2; band.position.y = y; drum.add(band);
    });
    var drumRoof = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.9, 1.5, 22), mat(0x54626e));
    drumRoof.position.y = 10.45; drum.add(drumRoof);
    var drumCap = new THREE.Mesh(new THREE.SphereGeometry(1.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffd75e }));
    drumCap.position.y = 11.2; drum.add(drumCap);
    // Entrance: warm lobby glow, canopy, gold 主塔 plaque
    box(11, 3.4, 0.5, 0, -2.2, 2.8, 5.05, g,
      new THREE.MeshLambertMaterial({ color: 0xffe0ae, emissive: 0xffbe78, emissiveIntensity: 0.85 }));
    box(13, 0.35, 3.2, 0x33475e, -2.2, 4.75, 6.2, g);
    var plaque = textSprite('主塔 Main Tower', 1.05, 'rgba(120,84,8,0.92)', '總指揮中心 · Marcus');
    plaque.position.set(-2.2, 8.1, 6.4); g.add(plaque);
    // Debug/development screens flanking the entrance (Marcus's office displays)
    var screens = [];
    [-9.6, 5.2].forEach(function (x) {
      var scr = box(4.6, 2.9, 0.22, 0, x, 3.1, 5.9, g,
        new THREE.MeshBasicMaterial({ color: 0x0d2138 }));
      screens.push(scr);
      for (var li = 0; li < 5; li++) {
        box(1.6 + (li % 3) * 0.8, 0.16, 0.06, 0, x - 0.7 + (li % 2) * 0.5, 4.05 - li * 0.48, 6.05, g,
          new THREE.MeshBasicMaterial({ color: li % 2 ? 0x6fc3ff : 0x37e08b }));
      }
      box(0.24, 1.7, 0.24, 0x33475e, x, 0.85, 5.9, g);
    });
    scene.userData.mainScreens = screens;
    blobShadow(g, 15, 0.04).scale.set(1.15, 0.62, 1);
    // Marcus NPC on the podium steps (Cheng himself, stylised: navy blazer, glasses, laptop)
    var npc = buildAvatar(
      { name: 'Marcus', skin: 0xf2c79b, hair: 0x1a1a1a, top: 0x1c2f4a, bottom: 0x2c2c34, acc: 'glasses', accColor: 0x222222 }, 5);
    npc.position.set(2.6, 1.1, 3.4); npc.userData.baseY = 1.1; g.add(npc);
    var nameTag = textSprite('Marcus', 0.9, 'rgba(150,104,8,0.94)', '總協調員');
    nameTag.position.set(2.6, 4.6, 3.4); g.add(nameTag);
    npc.userData.member = MARCUS;
    npc.traverse(function (o) { o.userData.member = MARCUS; });
    memberMeshes.push(npc);
    g.traverse(function (o) { if (!o.userData.member) o.userData.member = MARCUS; });
  })();

  // ---------- Avatars (detailed characters; memberIdx adds leader props) ----------
  function buildAvatar(c, memberIdx) {
    var g = new THREE.Group();
    blobShadow(g, 0.62);
    // legs + shoes
    [-0.2, 0.2].forEach(function (x) {
      box(0.32, 0.8, 0.34, c.bottom, x, 0.45, 0, g);
      box(0.36, 0.16, 0.55, 0x22262c, x, 0.08, 0.08, g);
    });
    // torso: jacket with zipper + collar
    box(0.92, 1.02, 0.5, c.top, 0, 1.36, 0, g);
    box(0.14, 0.95, 0.04, 0xf2f4f6, 0, 1.36, 0.26, g);
    box(0.6, 0.18, 0.54, c.top, 0, 1.9, 0, g);
    // arms with hands (pivot at shoulder for walk swing)
    function arm(side) {
      var pivot = new THREE.Group(); pivot.position.set(side * 0.58, 1.78, 0); g.add(pivot);
      box(0.26, 0.78, 0.26, c.top, 0, -0.34, 0, pivot);
      var hand = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), mat(c.skin));
      hand.position.y = -0.8; pivot.add(hand);
      return pivot;
    }
    var armL = arm(-1), armR = arm(1);
    // head: face, eyes, smile, hair
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 11), mat(c.skin));
    head.position.y = 2.28; g.add(head);
    [-0.15, 0.15].forEach(function (x) {
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), mat(0x1a1a1a));
      eye.position.set(x, 2.32, 0.39); g.add(eye);
    });
    box(0.16, 0.035, 0.03, 0xa5564a, 0, 2.13, 0.41, g);
    var hair = new THREE.Mesh(new THREE.SphereGeometry(0.445, 14, 9, 0, Math.PI * 2, 0, Math.PI / 2.05), mat(c.hair));
    hair.position.y = 2.34; g.add(hair);
    box(0.86, 0.34, 0.2, c.hair, 0, 2.32, -0.34, g); // back hair
    if (c.acc === 'cap') {
      var capTop = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 7, 0, Math.PI * 2, 0, Math.PI / 2.4), mat(c.accColor));
      capTop.position.y = 2.42; g.add(capTop);
      box(0.62, 0.07, 0.5, c.accColor, 0, 2.5, 0.58, g);
    }
    if (c.acc === 'bow') {
      [-0.16, 0.16].forEach(function (dx) {
        var b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(c.accColor));
        b.position.set(0.34 + dx, 2.66, 0.1); b.scale.set(1.25, 0.75, 0.6); g.add(b);
      });
    }
    if (c.acc === 'phones') {
      var band = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.055, 6, 14, Math.PI), mat(c.accColor));
      band.position.y = 2.32; g.add(band);
      box(0.17, 0.44, 0.44, c.accColor, -0.45, 2.26, 0, g);
      box(0.17, 0.44, 0.44, c.accColor, 0.45, 2.26, 0, g);
    }
    if (c.acc === 'glasses') {
      [-0.17, 0.17].forEach(function (x) {
        var lens = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.028, 6, 14), mat(c.accColor));
        lens.position.set(x, 2.32, 0.41); g.add(lens);
      });
      box(0.12, 0.04, 0.04, c.accColor, 0, 2.34, 0.41, g);
    }
    // Leader props, matching the space members
    if (memberIdx === 0) { // MAHORAGA: Dharma wheel above head
      var wheel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 8, 20),
        new THREE.MeshBasicMaterial({ color: 0xffd75e }));
      wheel.position.y = 3.25; wheel.name = 'wheel'; g.add(wheel);
      for (var wi = 0; wi < 4; wi++) {
        var spoke = box(0.07, 1.02, 0.07, 0xffd75e, 0, 3.25, 0, g,
          new THREE.MeshBasicMaterial({ color: 0xffd75e }));
        spoke.rotation.z = wi * Math.PI / 4;
      }
      g.userData.wheel = wheel;
    }
    if (memberIdx === 1) { // Jarvis: arc-reactor glow
      var reactor = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16),
        new THREE.MeshBasicMaterial({ color: 0x9fe8ff }));
      reactor.position.set(0, 1.55, 0.29); g.add(reactor);
    }
    if (memberIdx === 2) { // Sung Jinwoo: dark cape + purple aura ring
      box(0.95, 1.7, 0.1, 0x14101f, 0, 1.15, -0.34, g);
      var aura = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 6, 24),
        new THREE.MeshBasicMaterial({ color: 0x9b59ff, transparent: true, opacity: 0.8 }));
      aura.rotation.x = Math.PI / 2; aura.position.y = 0.1; g.add(aura);
      g.userData.aura = aura;
    }
    if (memberIdx === 4) { // 諸葛亮: feather fan + round glasses
      var fan = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.05, 10),
        mat(0xf4ecd8));
      fan.scale.z = 0.22; fan.position.set(0.72, 1.15, 0.25); fan.rotation.z = -0.5; g.add(fan);
      [-0.17, 0.17].forEach(function (x) {
        var lens = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 6, 14), mat(0x333333));
        lens.position.set(x, 2.32, 0.41); g.add(lens);
      });
    }
    if (memberIdx === 5) { // Marcus: laptop with code screen + gold coordinator badge
      var laptop = new THREE.Group(); laptop.position.set(0, 1.18, 0.52); laptop.rotation.x = -0.35; g.add(laptop);
      box(0.78, 0.05, 0.55, 0x2a2f36, 0, 0, 0, laptop);
      var screenM = box(0.78, 0.55, 0.04, 0x0a1420, 0, 0.28, -0.26, laptop,
        new THREE.MeshBasicMaterial({ color: 0x0d2138 }));
      screenM.rotation.x = 0.5;
      for (var ci = 0; ci < 4; ci++) {
        box(0.34 + (ci % 2) * 0.22, 0.045, 0.02, 0x37e08b, -0.08, 0.42 - ci * 0.12, -0.19 + ci * 0.045, laptop,
          new THREE.MeshBasicMaterial({ color: ci % 2 ? 0x6fc3ff : 0x37e08b }));
      }
      var badge = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 5),
        new THREE.MeshBasicMaterial({ color: 0xffd75e }));
      badge.rotation.x = Math.PI / 2; badge.position.set(-0.28, 1.62, 0.28); g.add(badge);
      var halo = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.035, 6, 28),
        new THREE.MeshBasicMaterial({ color: 0xffd75e, transparent: true, opacity: 0.75 }));
      halo.rotation.x = Math.PI / 2; halo.position.y = 0.09; g.add(halo);
      g.userData.aura = halo;
    }
    g.userData.armL = armL; g.userData.armR = armR;
    return g;
  }

  // ---------- Star Ferry 天星小輪 (dark-green hull, cream decks, double-ended) ----------
  var ferryGroup = new THREE.Group(); scene.add(ferryGroup);
  var ferryWake;
  (function buildFerry() {
    var hullMat = mat(0x14503c), cream = mat(0xf2ead6), green = mat(0x1e6e52);
    box(7, 1.5, 12.4, 0, 0, 0.75, 0, ferryGroup, hullMat);
    [-1, 1].forEach(function (s) { // double-ended bows
      var bow = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 3.5, 1.5, 4, 1), hullMat);
      bow.rotation.y = Math.PI / 4; bow.scale.set(1, 1, 0.62);
      bow.position.set(0, 0.75, s * 7.4); ferryGroup.add(bow);
    });
    box(7.3, 0.35, 13.6, 0, 0, 1.65, 0, ferryGroup, green);
    var winTex = facadeTexture('#f6efdc', '#e4d9bc', 0.72, 12, 2, 'rgba(30,90,70,.8)');
    var cabinMat = glassMaterial(winTex);
    var lower = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.9, 11), cabinMat);
    lower.position.y = 2.75; ferryGroup.add(lower);
    var upper = new THREE.Mesh(new THREE.BoxGeometry(5.7, 1.8, 9.6), cabinMat);
    upper.position.y = 4.55; ferryGroup.add(upper);
    box(6.5, 0.4, 11.4, 0, 0, 5.65, 0, ferryGroup, green);
    var funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 1.9, 10), mat(0x14503c));
    funnel.position.set(0, 6.6, -2.6); ferryGroup.add(funnel);
    box(1.16, 0.5, 1.16, 0xf2ead6, 0, 7.2, -2.6, ferryGroup);
    var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4.2, 6), mat(0x6b7a72));
    mast.position.set(0, 7.6, 3.4); ferryGroup.add(mast);
    [-3.2, 3.2].forEach(function (x) { // life rings
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 7, 14), mat(0xe8641e));
      ring.position.set(x, 3.1, 2.5); ring.rotation.y = Math.PI / 2; ferryGroup.add(ring);
    });
    var ferryTag = textSprite('天星小輪', 1.0, 'rgba(16,70,58,0.88)', 'Star Ferry');
    ferryTag.position.set(0, 9.6, 0); ferryGroup.add(ferryTag);
    ferryWake = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 15),
      new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, opacity: 0, depthWrite: false }));
    ferryWake.rotation.x = -Math.PI / 2; ferryWake.position.y = -0.12; ferryGroup.add(ferryWake);
    ferryGroup.position.set(0, 0, 48);
  })();
  var ferryState = { z: 48, dir: 1, state: 'docked', timer: 6 };

  // ---------- Cars ----------
  var carMeshes = {};
  function buildCar(car) {
    var g = new THREE.Group();
    blobShadow(g, 1.9).scale.set(0.72, 1.35, 1);
    var paint = new THREE.MeshLambertMaterial({ color: car.color, emissive: car.color, emissiveIntensity: 0.14 });
    box(2.0, 0.62, 4.3, 0, 0, 0.62, 0, g, paint);
    box(1.86, 0.34, 1.1, 0, 0, 0.78, 1.95, g, paint);                    // bonnet slope block
    var cabin = box(1.78, 0.66, 2.15, 0x1a2c42, 0, 1.24, -0.18, g,
      new THREE.MeshLambertMaterial({ color: 0x1a2c42, emissive: 0x7fb4e8, emissiveIntensity: 0.22 }));
    box(1.84, 0.12, 2.2, 0, 0, 1.62, -0.18, g, paint);                  // roof
    [[-0.94, 1.38], [0.94, 1.38], [-0.94, -1.38], [0.94, -1.38]].forEach(function (w) {
      var wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.3, 12), mat(0x14161a));
      wheel.rotation.z = Math.PI / 2; wheel.position.set(w[0], 0.39, w[1]); g.add(wheel);
      var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.32, 8), mat(0xc9d2da));
      hub.rotation.z = Math.PI / 2; hub.position.copy(wheel.position); g.add(hub);
    });
    [-0.62, 0.62].forEach(function (x) { // headlights + tail lights
      var hl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
      hl.position.set(x, 0.72, 2.16); g.add(hl);
      box(0.42, 0.14, 0.06, 0xff3322, x, 0.78, -2.16, g, new THREE.MeshBasicMaterial({ color: 0xff4433 }));
    });
    if (car.color === 0xe74c3c) { // HK taxi sign
      box(0.9, 0.3, 0.34, 0xf6f2e4, 0, 1.86, -0.18, g);
      var taxiTag = textSprite('的士 TAXI', 0.42, 'rgba(160,30,30,0.9)');
      taxiTag.position.set(0, 2.45, -0.18); g.add(taxiTag);
    }
    g.position.set(car.x, 0, car.z); g.rotation.y = car.ry;
    scene.add(g);
    carMeshes[car.id] = { group: g, driver: car.driver || null, tx: car.x, tz: car.z, try_: car.ry };
  }

  // ---------- Lighting moods: 藍調黃昏 / 晴朗日間 / 璀璨夜景 ----------
  var MOODS = {
    dusk: { skyTop: 0x1d3a6e, skyMid: 0x4a6fa5, skyBot: 0xff9a56, fog: 0x35507a,
      hemiSky: 0x9fc3ff, hemiGround: 0x2e4038, hemiI: 0.75, sun: 0xffb36b, sunI: 1.05,
      deep: 0x14406e, shallow: 0x2e6ea8, glow: 0xff9a56, glowAmt: 0.55,
      facade: 0.34, lamp: 0.85, stars: 0.55, sunGlow: 1 },
    day: { skyTop: 0x2e7fd8, skyMid: 0x7fc0ee, skyBot: 0xd8ecfa, fog: 0xa8cbe8,
      hemiSky: 0xdff2ff, hemiGround: 0x5a7a52, hemiI: 1.05, sun: 0xfff4e0, sunI: 1.25,
      deep: 0x1c5f96, shallow: 0x3d94cc, glow: 0xffffff, glowAmt: 0.18,
      facade: 0.1, lamp: 0.12, stars: 0, sunGlow: 0.55 },
    night: { skyTop: 0x050d24, skyMid: 0x10264e, skyBot: 0x2c4a7c, fog: 0x0c1c38,
      hemiSky: 0x5a7ab8, hemiGround: 0x16241e, hemiI: 0.5, sun: 0x9fc0ff, sunI: 0.4,
      deep: 0x081e3e, shallow: 0x14365e, glow: 0xffb36b, glowAmt: 0.8,
      facade: 0.62, lamp: 1, stars: 1, sunGlow: 0.25 },
  };
  function setMood(name) {
    var m = MOODS[name]; if (!m) return;
    skyUniforms.topColor.value.setHex(m.skyTop);
    skyUniforms.midColor.value.setHex(m.skyMid);
    skyUniforms.botColor.value.setHex(m.skyBot);
    scene.fog.color.setHex(m.fog);
    hemi.color.setHex(m.hemiSky); hemi.groundColor.setHex(m.hemiGround); hemi.intensity = m.hemiI;
    sun.color.setHex(m.sun); sun.intensity = m.sunI;
    waterUniforms.uDeep.value.setHex(m.deep);
    waterUniforms.uShallow.value.setHex(m.shallow);
    waterUniforms.uGlow.value.setHex(m.glow);
    waterUniforms.uGlowAmt.value = m.glowAmt;
    facadeMats.forEach(function (fm) { fm.emissiveIntensity = m.facade; });
    lampGlows.forEach(function (l) { l.material.opacity = m.lamp; });
    starMat.opacity = m.stars;
    sunGlow.material.opacity = m.sunGlow;
    var btns = document.querySelectorAll('#moodBar button');
    btns.forEach(function (b) { b.classList.toggle('sel', b.dataset.mood === name); });
  }
  document.querySelectorAll('#moodBar button').forEach(function (b) {
    b.onclick = function () { setMood(b.dataset.mood); };
  });

  // ---------- Player state ----------
  var me = null, myAvatar = null, myNameTag = null;
  var mode = 'walk'; // walk | drive | ferry
  var myCarId = null, carSpeed = 0;
  var camYaw = Math.PI, camPitch = 0.32, camDist = 13;
  var remotes = {}; // id -> {group, tx, tz, try_, mode, carId, walkPhase}
  var keys = {}, joyVec = { x: 0, y: 0 };
  var walkPhase = 0;

  function addRemote(p) {
    if (remotes[p.id] || (me && p.id === me.id)) return;
    var g = buildAvatar(CHARACTERS[p.char] || CHARACTERS[0]);
    g.position.set(p.x, 0, p.z); g.rotation.y = p.ry;
    scene.add(g);
    var tag = textSprite(p.name, 0.8);
    tag.position.y = 3.2; g.add(tag);
    remotes[p.id] = { group: g, tx: p.x, tz: p.z, try_: p.ry, mode: p.mode, carId: p.carId, walkPhase: 0, px: p.x, pz: p.z };
  }
  function removeRemote(id) {
    if (remotes[id]) { scene.remove(remotes[id].group); delete remotes[id]; }
  }

  $('enterBtn').onclick = function () {
    var name = $('nameInput').value.trim() || '訪客';
    socket.emit('join', { name: name, char: selectedChar });
  };
  $('nameInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('enterBtn').click(); });

  socket.on('welcome', function (d) {
    me = d.you;
    myAvatar = buildAvatar(CHARACTERS[me.char]);
    myAvatar.position.set(me.x, 0, me.z);
    scene.add(myAvatar);
    myNameTag = textSprite(me.name, 0.8, 'rgba(160,110,10,0.88)');
    myNameTag.position.y = 3.2; myAvatar.add(myNameTag);
    d.cars.forEach(buildCar);
    ferryState = d.ferry;
    d.players.forEach(addRemote);
    $('select').style.display = 'none';
    $('hud').style.display = 'flex';
    $('hint').style.display = 'block';
    $('towerBar').style.display = 'flex';
    $('moodBar').style.display = 'flex';
    if ('ontouchstart' in window) $('joy').style.display = 'block';
    buildTowerBar();
  });
  socket.on('playerJoined', addRemote);
  socket.on('playerLeft', removeRemote);
  socket.on('count', function (n) { $('countPill').textContent = '園內訪客：' + n; });
  socket.on('playerMoved', function (d) {
    var r = remotes[d.id]; if (!r) return;
    r.tx = d.x; r.tz = d.z; r.try_ = d.ry; r.mode = d.mode; r.carId = d.carId;
    if (d.mode === 'drive' && carMeshes[d.carId]) {
      carMeshes[d.carId].tx = d.x; carMeshes[d.carId].tz = d.z; carMeshes[d.carId].try_ = d.ry;
    }
  });
  socket.on('ferry', function (f) { ferryState = f; });
  socket.on('carTaken', function (d) { if (carMeshes[d.carId]) carMeshes[d.carId].driver = d.driver; });
  socket.on('carFree', function (d) {
    var c = carMeshes[d.carId]; if (!c) return;
    c.driver = null; c.tx = d.x; c.tz = d.z; c.try_ = d.ry;
    c.group.position.set(d.x, 0, d.z); c.group.rotation.y = d.ry;
  });
  socket.on('youDrive', function (d) {
    mode = 'drive'; myCarId = d.carId; carSpeed = 0;
    myAvatar.position.set(d.x, 0, d.z); myAvatar.rotation.y = d.ry;
    myAvatar.visible = false;
  });

  // ---------- Member simulation panel ----------
  var currentMember = null;
  function buildTowerBar() {
    var bar = $('towerBar'); bar.innerHTML = '';
    var mb = document.createElement('button');
    mb.textContent = '主塔 · Marcus（總協調員）';
    mb.style.borderColor = '#ffd75e'; mb.style.color = '#ffd75e'; mb.style.fontWeight = '700';
    mb.onclick = function () { openMember(MARCUS); };
    bar.appendChild(mb);
    TOWERS.forEach(function (t) {
      var b = document.createElement('button');
      b.textContent = t.name + ' · ' + t.leader;
      b.onclick = function () { openMember(t); };
      bar.appendChild(b);
    });
  }
  function openMember(t) {
    currentMember = t;
    $('memberName').textContent = t.leader;
    $('memberRole').textContent = t.name + ' ' + t.func + ' · ' + t.role + '（模擬模式，指令唔會儲存）';
    $('memberLog').innerHTML = '<div class="sys">已連接 ' + t.leader + '（模擬）。打指令俾佢試吓。</div>';
    $('memberPanel').style.display = 'block';
  }
  $('memberClose').onclick = function () { $('memberPanel').style.display = 'none'; };
  var SIM_REPLIES = [
    '收到，開始處理。', '明白，已經排入工作清單。', '好，我而家跟進，稍後匯報。',
    '收到指令，正在執行（模擬）。', '冇問題，處理緊，唔使擔心。',
  ];
  var SIM_RESULTS = [
    '完成（模擬）：已整理好結果，等你確認下一步。',
    '完成（模擬）：掃描完畢，冇發現異常。',
    '完成（模擬）：報告已準備好，隨時可以睇。',
    '完成（模擬）：已更新狀態，繼續監察中。',
  ];
  function sendCommand() {
    var input = $('cmdInput');
    var text = input.value.trim();
    if (!text || !currentMember) return;
    input.value = '';
    var log = $('memberLog');
    log.innerHTML += '<div class="me">你：' + text.replace(/</g, '&lt;') + '</div>';
    var typing = document.createElement('div');
    typing.textContent = currentMember.leader + ' 打字中…';
    log.appendChild(typing); log.scrollTop = log.scrollHeight;
    setTimeout(function () {
      var replies = currentMember.replies || SIM_REPLIES;
      typing.textContent = currentMember.leader + '：' + replies[Math.floor(Math.random() * replies.length)];
      log.scrollTop = log.scrollHeight;
      setTimeout(function () {
        var results = currentMember.results || SIM_RESULTS;
        var done = document.createElement('div');
        done.textContent = currentMember.leader + '：' + results[Math.floor(Math.random() * results.length)];
        log.appendChild(done); log.scrollTop = log.scrollHeight;
      }, 1600 + Math.random() * 1600);
    }, 900 + Math.random() * 900);
  }
  $('cmdSend').onclick = sendCommand;
  $('cmdInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') sendCommand(); });

  // Click member NPCs
  var raycaster = new THREE.Raycaster();
  var downPos = null;
  renderer.domElement.addEventListener('pointerdown', function (e) { downPos = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', function (e) {
    if (!downPos) return;
    var moved = Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]);
    downPos = null;
    if (moved > 6 || !me) return;
    var mouse = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    raycaster.setFromCamera(mouse, camera);
    var hits = raycaster.intersectObjects(memberMeshes.concat([mainTowerGroup]), true);
    if (hits.length && hits[0].object.userData.member) openMember(hits[0].object.userData.member);
  });

  // ---------- Input: keys, drag look, joystick ----------
  addEventListener('keydown', function (e) {
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    keys[e.key.toLowerCase()] = true;
    if (e.key.toLowerCase() === 'e') doAction();
  });
  addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });

  var dragging = false, lastPX = 0, lastPY = 0;
  renderer.domElement.addEventListener('pointerdown', function (e) { dragging = true; lastPX = e.clientX; lastPY = e.clientY; });
  addEventListener('pointermove', function (e) {
    if (!dragging) return;
    camYaw -= (e.clientX - lastPX) * 0.005;
    camPitch = Math.max(0.05, Math.min(1.1, camPitch + (e.clientY - lastPY) * 0.004));
    lastPX = e.clientX; lastPY = e.clientY;
  });
  addEventListener('pointerup', function () { dragging = false; });
  addEventListener('wheel', function (e) { camDist = Math.max(6, Math.min(34, camDist + e.deltaY * 0.02)); });

  var joy = $('joy'), knob = $('joyKnob'), joyId = null;
  joy.addEventListener('pointerdown', function (e) { joyId = e.pointerId; joy.setPointerCapture(joyId); moveJoy(e); });
  joy.addEventListener('pointermove', function (e) { if (e.pointerId === joyId) moveJoy(e); });
  function endJoy(e) { if (e.pointerId === joyId) { joyId = null; joyVec = { x: 0, y: 0 }; knob.style.transform = 'translate(-50%,-50%)'; } }
  joy.addEventListener('pointerup', endJoy); joy.addEventListener('pointercancel', endJoy);
  function moveJoy(e) {
    var r = joy.getBoundingClientRect();
    var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    var len = Math.hypot(dx, dy), max = r.width / 2 - 8;
    if (len > max) { dx *= max / len; dy *= max / len; }
    knob.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
    joyVec = { x: dx / max, y: dy / max };
  }

  // ---------- Actions: car / ferry ----------
  function nearCar() {
    if (!myAvatar) return null;
    for (var id in carMeshes) {
      var c = carMeshes[id];
      if (!c.driver && myAvatar.position.distanceTo(c.group.position) < 4.5) return c;
    }
    return null;
  }
  function nearPier() {
    if (!myAvatar) return false;
    var p = myAvatar.position;
    return Math.abs(p.x) < 8 && ((p.z > 36 && p.z < 50) || (p.z > 100 && p.z < 114));
  }
  function ferryDockedHere() {
    if (ferryState.state !== 'docked' || !myAvatar) return false;
    return Math.abs(myAvatar.position.z - ferryState.z) < 14;
  }
  function doAction() {
    if (!me) return;
    if (mode === 'drive') {
      socket.emit('exitCar');
      mode = 'walk';
      var c = carMeshes[myCarId];
      if (c) myAvatar.position.set(c.group.position.x + 2.2, 0, c.group.position.z);
      myCarId = null; myAvatar.visible = true;
      return;
    }
    if (mode === 'ferry') return; // auto-exit when docked
    var car = nearCar();
    if (car) { socket.emit('enterCar', +Object.keys(carMeshes).find(function (k) { return carMeshes[k] === car; })); return; }
    if (nearPier() && ferryDockedHere()) mode = 'ferry';
  }
  $('actionBtn').onclick = doAction;

  function updateActionBtn() {
    var btn = $('actionBtn');
    var label = '';
    if (me) {
      if (mode === 'drive') label = '落車';
      else if (mode === 'ferry') label = '坐緊天星小輪…';
      else if (nearCar()) label = '上車揸';
      else if (nearPier() && ferryDockedHere()) label = '上天星小輪';
      else if (nearPier()) label = '等小輪埋岸…';
    }
    btn.textContent = label;
    btn.style.display = label ? 'block' : 'none';
  }

  // ---------- Main loop ----------
  var lastT = performance.now(), sendTimer = 0, ledTimer = 0, btnTimer = 0, fpsAcc = 0, fpsN = 0, fpsTimer = 0, lastFerryText = '', lastSent = null, camTmp = new THREE.Vector3();
  function clampPos(p) {
    p.x = Math.max(-80, Math.min(80, p.x));
    p.z = Math.max(-48, Math.min(145, p.z));
    if (mode !== 'ferry' && p.z > 47 && p.z < 105 && Math.abs(p.x) > 7) {
      p.z = p.z < 76 ? 47 : 105;
    }
  }
  function animate(now) {
    requestAnimationFrame(animate);
    var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    var t = now / 1000;

    // ambient animation: water, LED ticker, ferry bob/wake, cruise, fountain, beacon, wheel
    waterUniforms.uTime.value = t;
    ledTimer += dt;
    if (ledTimer > 0.15) { ledTimer = 0; ledOffset += 12; drawLED(); }
    cruise.position.y = Math.sin(t * 0.5) * 0.14;
    cruise.rotation.z = Math.sin(t * 0.4) * 0.006;
    if (scene.userData.fountain) {
      var jet = scene.userData.fountain.userData.jet;
      jet.scale.set(1 + Math.sin(t * 6) * 0.08, 1 + Math.sin(t * 7.3) * 0.12, 1 + Math.cos(t * 6) * 0.08);
      fountainWater.rotation.z = t * 0.15;
    }
    if (scene.userData.mainScreens) {
      scene.userData.mainScreens.forEach(function (scr, i) {
        scr.material.color.setHSL(0.58, 0.65, 0.10 + Math.sin(t * 2.2 + i * 1.7) * 0.035);
      });
    }
    if (TOWERS[3].group && TOWERS[3].group.userData.beacon) {
      TOWERS[3].group.userData.beacon.material.color.setHex(Math.sin(t * 2.4) > 0 ? 0xff5544 : 0x771f16);
    }
    memberMeshes.forEach(function (npc, i) {
      npc.position.y = (npc.userData.baseY || 0) + Math.sin(t * 1.6 + i * 1.3) * 0.045; // idle breathing
      if (npc.userData.wheel) npc.userData.wheel.rotation.z = t * 0.7;
      if (npc.userData.aura) npc.userData.aura.rotation.z = t * 1.4;
    });

    // ferry visual (smooth toward server state) + bobbing + wake
    ferryGroup.position.z += (ferryState.z - ferryGroup.position.z) * Math.min(1, dt * 6);
    ferryGroup.position.y = Math.sin(t * 1.1) * 0.09;
    ferryGroup.rotation.z = Math.sin(t * 0.9) * 0.012;
    ferryGroup.rotation.y = ferryState.dir > 0 ? 0 : Math.PI;
    if (ferryWake) {
      ferryWake.material.opacity += ((ferryState.state === 'sailing' ? 0.34 : 0) - ferryWake.material.opacity) * Math.min(1, dt * 2);
      ferryWake.position.z = -11;
      ferryWake.scale.y = 1 + Math.sin(t * 3) * 0.08;
    }
    var ferryText = ferryState.state === 'docked'
      ? '天星小輪：埋岸中（' + (ferryState.timer || 0) + '秒後開出）'
      : '天星小輪：航行中';
    if (ferryText !== lastFerryText) { lastFerryText = ferryText; $('ferryPill').textContent = ferryText; }

    if (me && myAvatar) {
      var p = myAvatar.position;
      var inputX = (keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0) + joyVec.x;
      var inputY = (keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0) + joyVec.y;
      var moving = Math.hypot(inputX, inputY) > 0.12;

      if (mode === 'walk' && moving) {
        var ang = Math.atan2(inputX, inputY) + camYaw;
        var speed = 7;
        p.x += Math.sin(ang) * speed * dt * Math.min(1, Math.hypot(inputX, inputY));
        p.z += Math.cos(ang) * speed * dt * Math.min(1, Math.hypot(inputX, inputY));
        myAvatar.rotation.y = ang;
        walkPhase += dt * 10;
      }
      if (mode === 'walk') {
        var swing = moving ? Math.sin(walkPhase) * 0.65 : 0;
        myAvatar.userData.armL.rotation.x = swing;
        myAvatar.userData.armR.rotation.x = -swing;
        p.y = moving ? Math.abs(Math.sin(walkPhase)) * 0.07 : 0;
      }
      if (mode === 'drive' && myCarId !== null && carMeshes[myCarId]) {
        var car = carMeshes[myCarId].group;
        var throttle = (keys['w'] ? 1 : 0) - (keys['s'] ? 1 : 0) - joyVec.y;
        var steer = (keys['a'] ? 1 : 0) - (keys['d'] ? 1 : 0) - joyVec.x;
        carSpeed += throttle * 16 * dt;
        carSpeed *= Math.pow(0.4, dt);
        carSpeed = Math.max(-9, Math.min(20, carSpeed));
        car.rotation.y += steer * dt * 1.5 * Math.sign(carSpeed || 1) * Math.min(1, Math.abs(carSpeed) / 5);
        car.position.x += Math.sin(car.rotation.y) * carSpeed * dt;
        car.position.z += Math.cos(car.rotation.y) * carSpeed * dt;
        clampPos(car.position);
        p.copy(car.position); myAvatar.rotation.y = car.rotation.y;
        carMeshes[myCarId].tx = car.position.x; carMeshes[myCarId].tz = car.position.z;
      }
      if (mode === 'ferry') {
        p.x = 0; p.z = ferryGroup.position.z; p.y = 5.9;
        if (ferryState.state === 'docked' && ferryState.timer <= 6) {
          mode = 'walk'; p.y = 0;
          p.z = ferryState.z < 76 ? 42 : 110;
        }
      }
      if (mode !== 'ferry') clampPos(p);

      var target = (mode === 'drive' && myCarId !== null) ? carMeshes[myCarId].group.position : p;
      var cx = target.x - Math.sin(camYaw) * Math.cos(camPitch) * camDist;
      var cz = target.z - Math.cos(camYaw) * Math.cos(camPitch) * camDist;
      var cy = target.y + Math.sin(camPitch) * camDist + 2;
      camera.position.lerp(camTmp.set(cx, cy, cz), Math.min(1, dt * 7));
      camera.lookAt(target.x, target.y + 2.2, target.z);

      sendTimer += dt;
      if (sendTimer > 0.1) {
        sendTimer = 0;
        var sx = Math.round(p.x * 100) / 100, sz = Math.round(p.z * 100) / 100,
            sry = Math.round(myAvatar.rotation.y * 100) / 100;
        if (!lastSent || lastSent.x !== sx || lastSent.z !== sz || lastSent.ry !== sry ||
            lastSent.mode !== mode || lastSent.carId !== myCarId || sendTimer > 1) {
          lastSent = { x: sx, z: sz, ry: sry, mode: mode, carId: myCarId };
          socket.emit('move', lastSent);
        }
      }
      btnTimer += dt;
      if (btnTimer > 0.15) { btnTimer = 0; updateActionBtn(); }
    } else {
      // menu orbit view — same harbour panorama as the space preset 1
      camera.position.set(Math.sin(t * 0.06) * 58, 27, 34 + Math.cos(t * 0.06) * 24);
      camera.lookAt(0, 11, -12);
    }

    // remote players interpolation + walk swing
    for (var id in remotes) {
      var r = remotes[id], g = r.group;
      var dx = r.tx - g.position.x, dz = r.tz - g.position.z;
      g.position.x += dx * Math.min(1, dt * 9);
      g.position.z += dz * Math.min(1, dt * 9);
      g.position.y = r.mode === 'ferry' ? 5.9 : 0;
      g.visible = r.mode !== 'drive';
      var dAng = r.try_ - g.rotation.y;
      while (dAng > Math.PI) dAng -= Math.PI * 2;
      while (dAng < -Math.PI) dAng += Math.PI * 2;
      g.rotation.y += dAng * Math.min(1, dt * 9);
      var spd = Math.hypot(dx, dz);
      if (spd > 0.05 && r.mode === 'walk') {
        r.walkPhase += dt * 10;
        g.userData.armL.rotation.x = Math.sin(r.walkPhase) * 0.65;
        g.userData.armR.rotation.x = -Math.sin(r.walkPhase) * 0.65;
        g.position.y = Math.abs(Math.sin(r.walkPhase)) * 0.07;
      }
    }
    for (var cid in carMeshes) {
      var cm = carMeshes[cid];
      if (cm.driver && cm.driver !== socket.id) {
        cm.group.position.x += (cm.tx - cm.group.position.x) * Math.min(1, dt * 9);
        cm.group.position.z += (cm.tz - cm.group.position.z) * Math.min(1, dt * 9);
        cm.group.rotation.y = cm.try_;
      }
    }

    // adaptive resolution: drop pixel ratio on slow devices, restore when fast
    fpsAcc += dt; fpsN++; fpsTimer += dt;
    if (fpsTimer > 2 && fpsN > 20) {
      var avgFps = fpsN / fpsAcc;
      if (avgFps < 45 && curPR > 1) { curPR = Math.max(1, curPR - 0.25); renderer.setPixelRatio(curPR); }
      else if (avgFps > 58 && curPR < maxPR) { curPR = Math.min(maxPR, curPR + 0.25); renderer.setPixelRatio(curPR); }
      fpsAcc = 0; fpsN = 0; fpsTimer = 0;
    }
    renderer.render(scene, camera);
  }
  setMood('dusk');
  requestAnimationFrame(animate);
})();
