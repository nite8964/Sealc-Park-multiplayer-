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
    // anime face: big eyes with iris+highlight, lashes, blush, spiky fringe
    [33, 47].forEach(function (cx) {
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx, 27, 4.5, 6, 0, 0, 7); g.fill();
      g.fillStyle = '#2a4a8a'; g.beginPath(); g.ellipse(cx, 28, 3, 4.5, 0, 0, 7); g.fill();
      g.fillStyle = '#14141c'; g.beginPath(); g.ellipse(cx, 28, 1.5, 2.6, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(cx - 1.2, 25, 1.3, 0, 7); g.fill();
      g.strokeStyle = '#1a1a22'; g.lineWidth = 2; g.beginPath(); g.arc(cx, 26, 5, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    });
    g.fillStyle = 'rgba(255,168,184,.85)';
    g.beginPath(); g.ellipse(28, 33, 4, 2, 0, 0, 7); g.ellipse(52, 33, 4, 2, 0, 0, 7); g.fill();
    g.fillStyle = hex(c.hair);
    [27, 34, 40, 46, 53].forEach(function (x, i) {
      g.beginPath(); g.moveTo(x - 4, 16); g.lineTo(x + 4, 16); g.lineTo(x, 24 - (i % 2) * 3); g.fill();
    });
    g.strokeStyle = hex(c.hair); g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(42, 9); g.quadraticCurveTo(48, 2, 54, 6); g.stroke();
    g.strokeStyle = '#c05a6a'; g.lineWidth = 1.6; g.beginPath(); g.arc(40, 34, 3.4, 0.2, Math.PI - 0.2); g.stroke();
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
    if (me) { $('countPill').textContent = '離線模式（重新連接緊）'; return; }
    $('waking').style.display = 'flex';
    $('wakeText').textContent = '同伺服器斷咗線，重新連接緊…';
  });
  // Timeout fallback (repair 16 Dec): never spin forever — after 12s let the
  // visitor enter solo offline; socket keeps retrying in the background.
  var offlineMode = false;
  setTimeout(function () {
    if (!socket.connected && !me) {
      offlineMode = true;
      $('waking').style.display = 'none';
      $('select').style.display = 'flex';
      renderCharSelect();
      var sub = document.querySelector('#select .sub');
      if (sub) sub.textContent = '伺服器未回應 — 可以先離線入園（單人模式），連到線會自動變多人。揀角色再寫名。';
    }
  }, 12000);

  // ---------- Renderer / scene (藍調黃昏 default, like the Muse space) ----------
  var isMobile = ('ontouchstart' in window) || Math.min(innerWidth, innerHeight) < 700;
  var renderer = new THREE.WebGLRenderer({ antialias: !isMobile, powerPreference: 'high-performance' });
  var maxPR = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5), curPR = maxPR;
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
  // GG OASA optimization (Gemini research 17 Dec): merge many coloured boxes
  // into ONE mesh with vertex colours = 1 draw call instead of N.
  // parts: [w,h,d,color,x,y,z,rx,ry,rz]
  function mergedBoxes(parts, material) {
    var pos = [], nor = [], col = [], c = new THREE.Color();
    parts.forEach(function (p) {
      var geo = new THREE.BoxGeometry(p[0], p[1], p[2]).toNonIndexed();
      var m4 = new THREE.Matrix4().makeRotationFromEuler(
        new THREE.Euler(p[7] || 0, p[8] || 0, p[9] || 0));
      m4.setPosition(p[4], p[5], p[6]);
      geo.applyMatrix4(m4);
      var pa = geo.attributes.position, na = geo.attributes.normal;
      c.setHex(p[3]);
      for (var i = 0; i < pa.count; i++) {
        pos.push(pa.getX(i), pa.getY(i), pa.getZ(i));
        nor.push(na.getX(i), na.getY(i), na.getZ(i));
        col.push(c.r, c.g, c.b);
      }
      geo.dispose();
    });
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeBoundingSphere();
    return new THREE.Mesh(g, material ||
      new THREE.MeshLambertMaterial({ vertexColors: true }));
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
  var labelSprites = []; // declutter registry (repair round 16 Dec: labels overlapped)
  function textSprite(text, scale, bg, sub) {
    var cv = document.createElement('canvas'); cv.width = 768; cv.height = sub ? 224 : 160; g.scale(2,2);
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
      map: (function(){var tx=new THREE.CanvasTexture(cv);tx.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tx;})(), transparent: true, depthTest: false,
    }));
    sp.renderOrder = 10;
    sp.scale.set(5.6 * (scale || 1), (sub ? 1.64 : 1.17) * (scale || 1), 1);
    sp.userData.labelScale = scale || 1;
    labelSprites.push(sp);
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
  // GG OASA optimization 17 Dec 10:27 (Gemini gg-oasa-round-2026-12-17-1027):
  // kerbs + lane dashes + zebra were ~29 separate box meshes; merged into
  // ONE vertex-colour mesh, same sizes/colours/positions = -28 draws, which
  // offsets the TST cultural cluster added this round (net draws DOWN).
  var roadParts = [
    [150, 0.14, 0.5, 0xb9b2a4, 0, 0.07, 21.3], [150, 0.14, 0.5, 0xb9b2a4, 0, 0.07, 30.7]
  ];
  for (var rx = -72; rx <= 72; rx += 7) if (Math.abs(rx) > 5) roadParts.push([3.2, 0.03, 0.34, 0xf5f2e8, rx, 0.05, 26]);
  for (var zx = -3.6; zx <= 3.6; zx += 1.2) roadParts.push([0.8, 0.03, 7.6, 0xf5f2e8, zx, 0.05, 26]);
  var roadMarkings = mergedBoxes(roadParts); roadMarkings.matrixAutoUpdate = false; scene.add(roadMarkings);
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
    var tex = canvasTex(512, 1024, function (g) {
      g.scale(2, 2); // 2x canvas, same drawing coords: sharper windows, same draw calls
      var gr = g.createLinearGradient(0, 0, 256, 512);
      gr.addColorStop(0, top); gr.addColorStop(0.55, bottom); gr.addColorStop(1, top);
      g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
      var cw = 256 / cols, ch = 512 / rows;
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
        var lit = rnd() < litRatio;
        g.fillStyle = lit ? (rnd() > 0.35 ? 'rgba(255,205,120,0.45)' : 'rgba(190,225,255,0.40)')
                          : 'rgba(16,34,58,' + (0.18 + rnd() * 0.18).toFixed(2) + ')';
        g.fillRect(x * cw + 2, y * ch + 2, cw - 4, ch - 4);
      }
      // diagonal sky reflection sheen
      var sheen = g.createLinearGradient(0, 0, 256, 512);
      sheen.addColorStop(0, 'rgba(255,255,255,0.10)'); sheen.addColorStop(0.4, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.75, 'rgba(255,180,110,0.06)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sheen; g.fillRect(0, 0, 256, 512);
      g.strokeStyle = mullion || 'rgba(130,155,175,0.55)'; g.lineWidth = 2;
      for (var mx = 0; mx <= cols; mx++) { g.beginPath(); g.moveTo(mx * cw, 0); g.lineTo(mx * cw, 512); g.stroke(); }
      for (var my = 0; my <= rows; my++) { g.beginPath(); g.moveTo(0, my * ch); g.lineTo(256, my * ch); g.stroke(); }
    });
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); tex.minFilter = THREE.LinearMipmapLinearFilter;
    return tex;
  }
  function glassMaterial(tex, tint) {
    var m = new THREE.MeshLambertMaterial({
      map: tex, color: tint || 0xffffff,
      emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.06,
    });
    facadeMats.push(m);
    return m;
  }
  var skylineTexA = facadeTexture('#3a5a78', '#1c324c', 0.07, 8, 20);
  var skylineTexB = facadeTexture('#54687e', '#2a3c4e', 0.06, 7, 18);
  var skylineTexC = facadeTexture('#35526e', '#16283e', 0.08, 9, 24);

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
  // GG OASA 11:47 (Gemini gg-oasa-round-2026-12-17-1147): vertex-colour
  // ramp + noise on existing cone, flat shading — fixes flat dark-green
  // polygon mountains from Cheng 11:21 photo, zero new draws.
  var hillMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  function hillGeo(r, h, baseHex) {
    var geo = new THREE.ConeGeometry(r, h, 9, 3);
    var pos = geo.attributes.position, cols = [], c = new THREE.Color(), lo = new THREE.Color(baseHex);
    var mid = lo.clone().offsetHSL(0.01, 0.05, 0.09), hi = new THREE.Color(0x6d7a6e);
    for (var i = 0; i < pos.count; i++) {
      var t = (pos.getY(i) + h / 2) / h, n = (rnd() - 0.5) * 0.07;
      if (t > 0.82) c.copy(mid).lerp(hi, (t - 0.82) / 0.18);
      else c.copy(lo).lerp(mid, t / 0.82);
      cols.push(Math.max(0, c.r + n), Math.max(0, c.g + n), Math.max(0, c.b + n));
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    return geo;
  }
  function hill(x, z, r, h, color) {
    var m = new THREE.Mesh(hillGeo(r, h, color), hillMat);
    m.position.set(x, h / 2 - 2, z); m.rotation.y = rnd() * 3; m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); return m;
  }
  hill(-150, -70, 85, 58, 0x2e4a3e); hill(-105, -95, 70, 46, 0x35543f);
  hill(140, -80, 80, 50, 0x2e4a3e); hill(95, -100, 65, 40, 0x39573f);
  (function lionRock() {
    var g = new THREE.Group(); g.position.set(38, 0, 196); scene.add(g);
    var rock = mat(0x4a5a52), green = mat(0x33523e);
    var base = new THREE.Mesh(hillGeo(95, 62, 0x33523e), hillMat); // GG OASA 11:47 vertex ramp
    base.position.y = 26; base.scale.z = 0.55; g.add(base);
    // GG OASA 10:17: ridge/head/snout merged 4 boxes -> 1 draw (-3)
    g.add(mergedBoxes([[64,13,16,0x4a5a52,-4,62,0,0,0,0.06],[17,15,15,0x4a5a52,26,68,0,0,0,-0.18],[10,9,12,0x4a5a52,36,60,0,0,0,0]]));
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
    // HKeToll free-flow gantries (17 Dec 09:27 sync from dynamic; Gemini
    // gg-oasa-round-2026-12-17-0927): old toll booths removed, two overhead
    // gantries with sensor/camera boxes merged into ONE vertex-colour mesh
    // (8 booth meshes -> 1 draw). No stopping, lanes stay passable.
    var GP = [];
    function GB(w,h,d,c,x,y,z){ GP.push([w,h,d,c,x,y,z,0,0,0]); }
    [11, 17].forEach(function (gz) {
      GB(0.55, 7.5, 0.55, 0x8a97a3, -13, 3.75, gz); GB(0.55, 7.5, 0.55, 0x8a97a3, 13, 3.75, gz);
      GB(27, 0.7, 0.7, 0x708090, 0, 7.6, gz);
      GB(27, 0.35, 0.35, 0x9fb4c4, 0, 6.7, gz);
      for (var lx = -9; lx <= 9; lx += 6) {
        GB(1.5, 0.55, 0.8, 0x22344a, lx, 6.25, gz);      // sensor unit per lane
        GB(0.5, 0.5, 0.5, 0xf2c230, lx, 5.8, gz);        // camera/tag reader
      }
      GB(10, 1.5, 0.3, 0x0e5a3c, 0, 8.8, gz);            // HKeToll sign board
      GB(10, 0.4, 0.34, 0xffffff, 0, 8.35, gz);
    });
    var gantries = mergedBoxes(GP); gantries.matrixAutoUpdate = false; g.add(gantries);
    var tollTag = textSprite('易通行 HKeToll', 0.75, 'rgba(14,90,60,0.92)', '不停車繳費');
    tollTag.position.set(0, 11.5, 14); g.add(tollTag);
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
    if (idx === 0) { // Tower 1: Bank of China Tower 中銀大廈 (367m, I.M. Pei) — four triangular
      // quarter-sections stepping up, bold X-bracing on ALL faces, twin masts.
      // GG OASA optimization (Gemini research 17 Dec 01:47): every brace/band/column/mast
      // merged into ONE vertex-colour mesh (was 26 separate meshes = 26 draws -> 1).
      var segH = [0.42, 0.30, 0.18, 0.10], segW = [1.0, 0.78, 0.55, 0.34], yBase = 0;
      var braceParts = [];
      segH.forEach(function (frac, si) {
        var sh = t.h * frac, sw = t.w * segW[si];
        var seg = new THREE.Mesh(new THREE.CylinderGeometry(sw * 0.62, sw * 0.72, sh, 4, 1), glass);
        seg.rotation.y = Math.PI / 4;
        seg.position.set((si % 2 ? 0.7 : -0.7) * si * 0.55, yBase + sh / 2, 0);
        seg.matrixAutoUpdate = false; seg.updateMatrix();
        g.add(seg);
        var cx = seg.position.x, cy = yBase + sh / 2, diag = Math.hypot(sh, sw) * 0.98;
        var ang = Math.atan2(sw * 0.9, sh);
        // bold X-braces on all four faces (front/back rotate z, sides rotate x)
        [-1, 1].forEach(function (face) {
          [-1, 1].forEach(function (dir) {
            braceParts.push([0.48, diag, 0.48, 0xf2f8ff, cx, cy, face * sw * 0.52, 0, 0, dir * ang]);
            braceParts.push([0.48, diag, 0.48, 0xf2f8ff, cx + face * sw * 0.52, cy, 0, dir * ang, 0, 0]);
          });
          braceParts.push([sw * 1.04, 0.5, 0.48, 0xf2f8ff, cx, yBase + 0.25, face * sw * 0.52]);
          braceParts.push([0.48, 0.5, sw * 1.04, 0xf2f8ff, cx + face * sw * 0.52, yBase + 0.25, 0]);
        });
        // corner columns frame each triangular section
        [-1, 1].forEach(function (sx) {
          [-1, 1].forEach(function (sz) {
            braceParts.push([0.55, sh, 0.55, 0xdcecf8, cx + sx * sw * 0.5, cy, sz * sw * 0.5]);
          });
        });
        yBase += sh;
      });
      // twin antenna masts + mast crossbar (BOCHK signature), merged too
      [-1.1, 1.1].forEach(function (mx) {
        braceParts.push([0.3, 11.5, 0.3, 0xf2f8ff, mx + 0.8, t.h + 6.6, 0]);
        braceParts.push([0.16, 2.6, 0.16, 0xffd75e, mx + 0.8, t.h + 13.2, 0]);
      });
      braceParts.push([2.6, 0.3, 0.3, 0xf2f8ff, 0.8, t.h + 9.4, 0]);
      // entrance steps + red BOCHK sign board at podium front
      braceParts.push([7.5, 0.35, 2.6, 0xcfd8e0, 0, 0.18, t.w / 2 + 3.4]);
      braceParts.push([6.2, 0.35, 1.9, 0xb9c6d2, 0, 0.52, t.w / 2 + 3.1]);
      braceParts.push([5.6, 1.15, 0.3, 0xb01e24, 0, 4.6, t.w / 2 + 2.35]);
      var braces = mergedBoxes(braceParts);
      braces.matrixAutoUpdate = false; g.add(braces);
      g.userData.bocBraceParts = braceParts.length;
      // slanted crown (glass, kept separate for the facade texture)
      var crown = box(t.w * 0.4, 3.2, t.w * 0.4, 0, 0.8, t.h + 1.2, 0, g, glass);
      crown.rotation.z = 0.28;
      var bocTag = textSprite('中銀大廈', 1.0, 'rgba(120,16,22,0.92)', 'Bank of China Tower');
      bocTag.position.set(0, t.h * 0.62, t.w * 0.85);
      bocTag.userData.labelPriority = 1;
      g.add(bocTag);
    } else if (idx === 1) { // Tower 2: HSBC Main Building 滙豐總行 — 8 masts, 5 suspension-truss levels, open plaza, escalators, lions
      body = new THREE.Mesh(new THREE.BoxGeometry(t.w - 1.6, t.h - 4.5, t.w - 1.6), glass);
      body.position.y = 4.5 + (t.h - 4.5) / 2; g.add(body); // raised: open ground plaza beneath
      // GG OASA optimization (Gemini gg-oasa-round-2026-12-17-1007): the
      // 8 masts + 5 truss bands + 20 diagonals + crane + escalator + lion
      // bodies/pedestals were ~37 separate box meshes; all merge into ONE
      // vertex-colour mesh (same sizes/positions/colours, look unchanged).
      // Glass body, helipad ring, lion heads and uplight stay separate.
      var hsbcParts = [];
      [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (c) {
        hsbcParts.push([0.8, t.h + 2.2, 0.8, 0xd4dde4, c[0] * t.w / 2, (t.h + 2.2) / 2, c[1] * t.w / 2]);
      });
      for (var lvl = 0; lvl < 5; lvl++) { // five double-height truss bands
        var ty = 5.5 + lvl * (t.h - 6) / 4.4;
        hsbcParts.push([t.w + 1.2, 0.85, t.w + 1.2, 0xb9c6d2, 0, ty, 0]);
        [-1, 1].forEach(function (face) {
          [-1, 1].forEach(function (dir) {
            hsbcParts.push([0.34, 4.6, 0.34, 0xb9c6d2, dir * t.w * 0.24, ty + 2.1, face * (t.w / 2 + 0.35), 0, 0, dir * 0.72]);
          });
        });
      }
      // roof maintenance crane rail (HSBC roof signature), merged too
      hsbcParts.push([t.w * 0.7, 0.5, 1.1, 0x8a97a4, 0, t.h + 2.6, 0]);
      var heli = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.16, 6, 24),
        new THREE.MeshBasicMaterial({ color: 0xffd75e }));
      heli.rotation.x = Math.PI / 2; heli.position.y = t.h + 2.35; g.add(heli);
      // escalator wedge rising into the open plaza + bronze lions at entrance
      hsbcParts.push([3.4, 0.5, 9.5, 0x9fb0be, 0, 2.3, t.w / 2 + 3.6, -0.42, 0, 0]); // escalator wedge
      [-3.4, 3.4].forEach(function (lx) { // bronze lions at entrance
        hsbcParts.push([1.1, 1.5, 2.0, 0x8a6a3e, lx, 0.95, t.w / 2 + 6.4]);
        var lionHead = new THREE.Mesh(new THREE.SphereGeometry(0.62, 9, 7), mat(0x9a7a48));
        lionHead.position.set(lx, 2.0, t.w / 2 + 7.1); g.add(lionHead);
        hsbcParts.push([1.4, 0.35, 2.5, 0x6e5a3e, lx, 0.18, t.w / 2 + 6.4]);
      });
      var hsbcFrame = mergedBoxes(hsbcParts);
      hsbcFrame.matrixAutoUpdate = false; g.add(hsbcFrame);
      g.userData.hsbcMergedParts = hsbcParts.length;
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
    role: 'Tower 2 首席網站開發架構工程師 · 全園總協調員（最高權限）— 批判思維把關：先質疑假設、查證再落手；設計構思源源不絕。長期 debug／升級兩個 Muse space 同多人網站，保持三邊同步；用 Gemini deep research／task 轉譯程式碼，確保網站版同 Muse space 一致',
    ideas: ['設計構思：維港夜景燈光秀同步五塔幕牆', '設計構思：電車叮叮聲＋站牌即時到站牌', '設計構思：街市／茶餐廳街景還原香港日常', '設計構思：颱風／落雨天氣系統同濕地反光', '設計構思：節慶模式——聖誕燈飾、農曆新年花市', '批判檢查：先驗證假設同數據，先至改版，唔盲目加功能'],
    replies: [
      '收到。先批判咁諗：問題根源係咩？有冇更簡單解法？我開 Gemini deep research 查證，再落手改。',
      '明白，呢個我親自跟 — 三邊（兩個 space＋網站）一齊同步。',
      '好，我先 debug 定位、質疑每個假設，再升級，改完實測先匯報。順手記低幾個新設計構思俾你揀。',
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

  // ---------- GG OASA 優化辦公室 + Marcus 無人機巡邏 (17 Dec round) ----------
  // Cheng: GG OASA same tier as Marcus, visible office in Main Tower, field
  // inspection + dispatch optimization; Marcus patrols all versions by drone.
  // GG OASA optimization: whole office+figure = 3 merged meshes (3 draws),
  // drone = 2 merged meshes; labels join the declutter registry.
  var GG_OASA = {
    name: 'GG OASA', func: '優化與除錯主管', leader: 'GG OASA',
    role: '與 Marcus 同級、Main Tower 最高負責人之一 — 巡查三邊介面同道路、派優化工作俾部門同事；用 Gemini deep research 研究點優化介面、模擬器同內部程式碼，目標 draws <80、手機快速入園',
    ideas: ['優化構思：合併幾何＋vertex colours，一件物件一個 draw call', '優化構思：標籤距離剔除＋螢幕去重疊', '優化構思：手機漸進載入＋逾時後備入園'],
    replies: ['收到，我去現場巡查嗰個介面，再派同事優化，改完量 FPS/draws 先匯報。'],
    results: ['完成（模擬）：已優化並量度，draws 保持 <80 目標內。'],
  };
  var marcusDrone = null, droneCurve = null, droneLight = null;
  (function buildGGOasaAndDrone() {
    var g = mainTowerGroup;
    // Glass office pod on the podium, west of Marcus (visible working inside)
    var ox = -8.8, oy = 1.1, oz = 3.1;
    var office = mergedBoxes([
      [5.6, 0.18, 3.4, 0x33475e, ox, oy + 3.35, oz],            // roof slab
      [0.16, 3.3, 0.16, 0x9fb4c4, ox - 2.7, oy + 1.65, oz + 1.6],
      [0.16, 3.3, 0.16, 0x9fb4c4, ox + 2.7, oy + 1.65, oz + 1.6],
      [0.16, 3.3, 0.16, 0x9fb4c4, ox - 2.7, oy + 1.65, oz - 1.6],
      [0.16, 3.3, 0.16, 0x9fb4c4, ox + 2.7, oy + 1.65, oz - 1.6],
      [3.4, 0.14, 1.1, 0x6e5a3e, ox, oy + 0.95, oz + 0.55],      // desk
      [0.14, 0.95, 0.9, 0x55452e, ox - 1.55, oy + 0.48, oz + 0.55],
      [0.14, 0.95, 0.9, 0x55452e, ox + 1.55, oy + 0.48, oz + 0.55],
      [1.5, 0.08, 0.5, 0x22262c, ox, oy + 1.06, oz + 0.62],      // keyboard
      [0.9, 0.7, 0.9, 0x1c2f4a, ox, oy + 0.35, oz - 0.35],       // chair base
    ]);
    office.matrixAutoUpdate = false; g.add(office);
    var glassPane = mergedBoxes([
      [5.5, 3.2, 0.06, 0x9fd4ff, ox, oy + 1.65, oz + 1.62],
      [0.06, 3.2, 3.3, 0x9fd4ff, ox - 2.72, oy + 1.65, oz],
      [0.06, 3.2, 3.3, 0x9fd4ff, ox + 2.72, oy + 1.65, oz],
    ], new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.16, depthWrite: false }));
    glassPane.matrixAutoUpdate = false; g.add(glassPane);
    // Dual monitors: FPS / draws bars (merged, basic material = always readable)
    var screens = mergedBoxes([
      [1.45, 0.95, 0.08, 0x0d2138, ox - 0.85, oy + 1.75, oz + 0.95, -0.12, 0.28, 0],
      [1.45, 0.95, 0.08, 0x0d2138, ox + 0.85, oy + 1.75, oz + 0.95, -0.12, -0.28, 0],
      [1.1, 0.14, 0.03, 0x37e08b, ox - 0.85, oy + 1.95, oz + 1.02, -0.12, 0.28, 0],
      [0.8, 0.14, 0.03, 0x6fc3ff, ox - 0.98, oy + 1.68, oz + 1.04, -0.12, 0.28, 0],
      [0.55, 0.14, 0.03, 0xffd75e, ox - 1.1, oy + 1.42, oz + 1.05, -0.12, 0.28, 0],
      [1.1, 0.14, 0.03, 0x37e08b, ox + 0.85, oy + 1.95, oz + 1.02, -0.12, -0.28, 0],
      [0.7, 0.14, 0.03, 0xff8a5e, ox + 1.02, oy + 1.68, oz + 1.04, -0.12, -0.28, 0],
      [0.95, 0.14, 0.03, 0x6fc3ff, ox + 0.92, oy + 1.42, oz + 1.05, -0.12, -0.28, 0],
    ], new THREE.MeshBasicMaterial({ vertexColors: true }));
    screens.matrixAutoUpdate = false; g.add(screens);
    // GG OASA anime figure (merged = 1 draw): teal hoodie, headphones, typing
    var gg = new THREE.Group(); gg.position.set(ox, oy, oz - 0.3); g.add(gg);
    var figure = mergedBoxes([
      [0.34, 0.75, 0.36, 0x2c2c34, -0.22, 0.42, 0.1], [0.34, 0.75, 0.36, 0x2c2c34, 0.22, 0.42, 0.1],
      [0.38, 0.16, 0.58, 0x22262c, -0.22, 0.08, 0.2], [0.38, 0.16, 0.58, 0x22262c, 0.22, 0.08, 0.2],
      [0.98, 1.05, 0.52, 0x0e7c86, 0, 1.32, 0],                       // teal hoodie
      [0.16, 0.95, 0.05, 0xf2f4f6, 0, 1.32, 0.27],
      [0.28, 0.8, 0.28, 0x0e7c86, -0.6, 1.25, 0.32, -0.85, 0, 0.25],   // arms to keyboard
      [0.28, 0.8, 0.28, 0x0e7c86, 0.6, 1.25, 0.32, -0.85, 0, -0.25],
      [0.24, 0.24, 0.24, 0xf2c79b, -0.42, 1.02, 0.72], [0.24, 0.24, 0.24, 0xf2c79b, 0.42, 1.02, 0.72],
      [0.82, 0.82, 0.72, 0xf2c79b, 0, 2.3, 0],                         // big anime head
      [0.9, 0.34, 0.8, 0x14324a, 0, 2.72, -0.04],                      // hair top
      [0.22, 0.55, 0.3, 0x14324a, -0.34, 2.55, 0.3, 0, 0, 0.35],       // hair spikes
      [0.22, 0.55, 0.3, 0x14324a, 0.34, 2.55, 0.3, 0, 0, -0.35],
      [0.22, 0.5, 0.3, 0x14324a, 0, 2.62, 0.34, 0.3, 0, 0],
      [0.11, 0.2, 0.04, 0x1a1a1a, -0.17, 2.32, 0.37], [0.11, 0.2, 0.04, 0x1a1a1a, 0.17, 2.32, 0.37],
      [0.18, 0.05, 0.04, 0xa5564a, 0, 2.08, 0.37],
      [0.95, 0.14, 0.2, 0x37e08b, 0, 2.86, 0],                         // headphone band
      [0.18, 0.46, 0.46, 0x37e08b, -0.48, 2.32, 0], [0.18, 0.46, 0.46, 0x37e08b, 0.48, 2.32, 0],
      [0.2, 0.2, 0.05, 0xffd75e, -0.3, 1.6, 0.28],                     // gold badge (same tier)
    ]);
    gg.add(figure);
    var ggTag = textSprite('GG OASA', 0.9, 'rgba(10,90,80,0.94)', '優化與除錯主管');
    ggTag.position.set(ox, oy + 4.15, oz); ggTag.userData.labelPriority = 2; g.add(ggTag);
    var officeSign = textSprite('GG OASA 優化辦公室', 0.72, 'rgba(10,90,80,0.9)');
    officeSign.position.set(ox, oy + 3.85, oz + 1.7); g.add(officeSign);
    gg.userData.baseY = oy; gg.userData.member = GG_OASA;
    gg.traverse(function (o) { o.userData.member = GG_OASA; });
    office.userData.member = GG_OASA; screens.userData.member = GG_OASA;
    memberMeshes.push(gg);
    // Marcus drone: merged body+arms (1 draw) + translucent rotor discs (1 draw)
    marcusDrone = new THREE.Group(); scene.add(marcusDrone);
    var droneBody = mergedBoxes([
      [1.15, 0.34, 1.15, 0x2a2f36, 0, 0, 0],
      [0.7, 0.22, 0.7, 0xffd75e, 0, 0.26, 0],
      [2.5, 0.13, 0.24, 0x3a414c, 0, 0.08, 0, 0, Math.PI / 4, 0],
      [2.5, 0.13, 0.24, 0x3a414c, 0, 0.08, 0, 0, -Math.PI / 4, 0],
      [0.3, 0.3, 0.3, 0x1a1e24, 0, -0.34, 0.18],                        // camera gimbal
      [0.16, 0.16, 0.06, 0x6fc3ff, 0, -0.34, 0.36],
      [0.12, 0.5, 0.12, 0x3a414c, -0.4, -0.4, -0.4], [0.12, 0.5, 0.12, 0x3a414c, 0.4, -0.4, -0.4],
    ]);
    marcusDrone.add(droneBody);
    var rotors = mergedBoxes([
      [1.25, 0.05, 1.25, 0xdfe9f2, -0.88, 0.22, -0.88], [1.25, 0.05, 1.25, 0xdfe9f2, 0.88, 0.22, -0.88],
      [1.25, 0.05, 1.25, 0xdfe9f2, -0.88, 0.22, 0.88], [1.25, 0.05, 1.25, 0xdfe9f2, 0.88, 0.22, 0.88],
    ], new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.35, depthWrite: false }));
    marcusDrone.add(rotors);
    droneLight = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xff5544 }));
    droneLight.position.y = 0.48; marcusDrone.add(droneLight);
    var droneTag = textSprite('Marcus 無人機巡邏', 0.66, 'rgba(150,104,8,0.92)');
    droneTag.position.y = 1.35; droneTag.userData.labelPriority = 1;
    marcusDrone.add(droneTag);
    // Patrol loop: Main Tower -> five towers -> harbour -> Clock Tower side
    droneCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 24, -7), new THREE.Vector3(-38, 34, -18),
      new THREE.Vector3(-19, 26, -24), new THREE.Vector3(0, 32, -26),
      new THREE.Vector3(19, 30, -24), new THREE.Vector3(38, 28, -18),
      new THREE.Vector3(30, 20, 40), new THREE.Vector3(0, 18, 62),
      new THREE.Vector3(-30, 20, 40),
    ], true, 'catmullrom', 0.6);
  })();


  // ---------- 城大 CityUHK + 又一城 + 時光隧道 (17 Dec 01:17 round) ----------
  // Marcus addition (port to website; dynamic/showcase same round):
  // AC1 stepped brick-red terraces, AC2, AC3 taller, AC4, Run Run Shaw
  // Library, dormitory slim towers, CMC white faceted crystal, Festival
  // Walk rounded mall + skylight, covered time-tunnel walkway linking them.
  // GG OASA optimization (Gemini research gg-oasa-round-2026-12-17-0117):
  // ~180 boxes merged into 2 meshes (solid + glass) = 2 draws total,
  // vertex colours, matrixAutoUpdate=false, 3 decluttered labels only,
  // whole cluster culled beyond 300 units (saves both draws when far).
  var cityuCluster = null;
  (function buildCityU() {
    var g = new THREE.Group(); g.position.set(-104, 0, -6); scene.add(g);
    cityuCluster = g;
    var P = [], G = []; // solid parts, glass parts
    function B(w, h, d, c, x, y, z, rx, ry, rz) { P.push([w, h, d, c, x, y, z, rx || 0, ry || 0, rz || 0]); }
    function GL(w, h, d, c, x, y, z, rx, ry, rz) { G.push([w, h, d, c, x, y, z, rx || 0, ry || 0, rz || 0]); }
    function floors(w, d, x, z, n, fh, y0, c) { // window bands, front (+z) face
      for (var i = 0; i < n; i++) B(w - 1.2, fh * 0.42, 0.14, c, x, y0 + i * fh + fh * 0.55, z + d / 2 + 0.08);
    }
    // Ground slab + connecting road (passable route plaza -> Festival Walk -> CityU)
    B(86, 0.22, 40, 0xb9ac94, 18, 0.11, 0);
    B(86, 0.1, 5.5, 0x3d454f, 18, 0.26, 15.5);
    for (var rx = -20; rx <= 56; rx += 6) B(2.6, 0.06, 0.32, 0xf5f2e8, rx, 0.33, 15.5);
    B(5.5, 0.1, 34, 0x3d454f, 30, 0.26, -2);
    // 又一城 Festival Walk: rounded-feel mall, cream shell, glass front, skylight
    B(28, 7.5, 17, 0xe6dcc4, -8, 3.75, -4);
    B(28.6, 1.1, 17.6, 0x2e7d6b, -8, 7.9, -4);                 // green fascia band
    GL(26, 4.6, 0.3, 0x9fd4e8, -8, 3.4, 4.65);                 // glass front
    B(28, 0.8, 3.2, 0xd8cdb2, -8, 0.4, 6.2);                   // entrance steps
    B(20, 0.35, 9, 0xcfe4ee, -8, 9.6, -4, 0, 0, 0.32);         // skylight slopes
    B(20, 0.35, 9, 0xbcd6e6, -8, 9.6, -4, 0, 0, -0.32);
    B(21, 0.5, 1.2, 0x8a9aa8, -8, 11.1, -4);                   // skylight ridge
    B(10, 2.2, 0.4, 0x14532d, -8, 6.4, 4.85);                  // Festival Walk sign board
    floors(28, 17, -8, -4, 3, 2.2, 1.2, 0x33506e);
    // 時光隧道 covered walkway: enclosed tube, window band, pillars, slight rise
    var tx = 13, tz = -1, tlen = 20, tang = -0.1;
    B(tlen, 0.5, 3.4, 0xd9d2c2, tx, 5.9, tz, 0, tang, 0.045);  // roof
    B(tlen, 0.45, 3.4, 0xb9ac94, tx, 3.1, tz, 0, tang, 0.045); // deck
    GL(tlen, 2.2, 0.16, 0xa8d8f0, tx, 4.55, tz + 1.62, 0, tang, 0.045);
    GL(tlen, 2.2, 0.16, 0xa8d8f0, tx, 4.55, tz - 1.62, 0, tang, 0.045);
    for (var pi = 0; pi < 5; pi++) B(0.55, 3.1, 0.55, 0x8d979c, tx - 8 + pi * 4, 1.55, tz + (pi - 2) * -0.4);
    B(3.6, 3.4, 4.2, 0xe6dcc4, 3.5, 1.7, 0);                   // MTR-side portal
    // AC1 楊建文學術樓: stepped brick-red terraces + atrium glass
    B(24, 4.5, 15, 0xa8543c, 36, 2.25, -10);
    B(20, 4.5, 13, 0xb25a40, 36, 6.75, -10.6);
    B(16, 4.5, 11, 0xa8543c, 36, 11.25, -11.2);
    B(12, 3.6, 9, 0x9c4c36, 36, 15.3, -11.8);
    GL(9, 12.5, 0.3, 0x9fd4e8, 36, 6.6, -2.35);                // atrium glass front
    floors(24, 15, 36, -10, 2, 2.1, 0.4, 0x2c2c34);
    B(24.6, 0.7, 15.6, 0x7c3a28, 36, 4.7, -10);                 // terrace lips
    B(20.6, 0.7, 13.6, 0x7c3a28, 36, 9.2, -10.6);
    // 邵逸夫圖書館 Run Run Shaw Library: low platform in front of AC1
    B(17, 3.2, 8, 0xc8b498, 36, 1.6, 1.5);
    GL(15.5, 2.0, 0.25, 0x8fc8e8, 36, 1.7, 5.6);
    B(17.6, 0.55, 8.6, 0x8a6a4a, 36, 3.45, 1.5);
    // AC2 / AC3 / AC4
    B(13, 11, 10, 0xd3d8dc, 24, 5.5, 8); floors(13, 10, 24, 8, 5, 2.1, 0.4, 0x33506e);
    B(13.6, 0.8, 10.6, 0x9aa6ae, 24, 11.3, 8);
    B(13, 16, 10, 0xc4ccd2, 39, 8, 8.5); floors(13, 10, 39, 8.5, 7, 2.15, 0.4, 0x2c4258);
    B(13.6, 0.8, 10.6, 0x8a96a0, 39, 16.3, 8.5);
    GL(4.5, 15, 0.25, 0x9fd4e8, 39, 8, 13.65);                 // AC3 glass spine
    B(12, 9, 10, 0xf2f0ea, 52, 4.5, -10); floors(12, 10, 52, -10, 4, 2.1, 0.4, 0x4a6a84);
    B(12.6, 0.8, 10.6, 0xb8c0c6, 52, 9.3, -10);
    // 學生宿舍 dormitories: three slim cream towers
    [-14, -4, 6].forEach(function (dz, i) {
      var dx = 62, dh = 17 - i * 2;
      B(7, dh, 7, 0xf5ecd8, dx, dh / 2, dz);
      floors(7, 7, dx, dz, Math.floor(dh / 2.1), 2.1, 0.4, 0x5a4a3a);
      B(7.6, 0.7, 7.6, 0xa8543c, dx, dh + 0.3, dz);
    });
    // CMC 創意媒體中心: white irregular faceted crystal
    B(9, 13, 9, 0xf4f6f8, 16, 6.5, 9, 0, 0.5, 0.1);
    B(7, 10, 7, 0xe8edf2, 19.5, 5, 7, 0.12, -0.4, -0.14);
    B(5.5, 7, 5.5, 0xffffff, 14, 15.5, 10, 0, 0.9, 0.22);
    GL(6, 9, 0.25, 0xa8d8f0, 16.5, 6, 13.4, 0, 0.5, 0.1);
    // Campus trees (box canopies, merged) + lamp posts along road
    for (var ti = 0; ti < 14; ti++) {
      var gx = -18 + ti * 6.2, gz = ti % 2 ? 11.5 : -16.5;
      B(0.35, 1.8, 0.35, 0x5d4028, gx, 0.9, gz);
      B(2.1, 2.1, 2.1, ti % 3 ? 0x3f7040 : 0x4d854b, gx, 2.9, gz, 0, ti * 0.4, 0);
    }
    for (var li2 = 0; li2 < 7; li2++) B(0.18, 3.4, 0.18, 0x9fb4c4, -16 + li2 * 12, 1.7, 12.4);
    // --- 07:27 round: Festival Walk + time tunnel realism (Marcus) ---
    // Gemini research gg-oasa-round-2026-12-17-0727: limestone facade,
    // Glacier rink, MTR Exit C pillar, tunnel steel ribs + ribbon windows.
    // GG OASA optimization: ALL parts join existing P/G merged arrays =
    // ZERO new draw calls; cluster LOD cull >300 unchanged.
    // Glacier ice rink visible through glass front: white-blue oval slab,
    // blue boards, centre circle, skaters as tiny coloured figures
    B(13, 0.35, 6.5, 0xf0f8ff, -8, 1.15, 1.2);
    B(13.4, 0.7, 0.3, 0x2a6db0, -8, 1.5, 4.55); B(13.4, 0.7, 0.3, 0x2a6db0, -8, 1.5, -2.15);
    B(0.3, 0.7, 6.5, 0x2a6db0, -14.7, 1.5, 1.2); B(0.3, 0.7, 6.5, 0x2a6db0, -1.3, 1.5, 1.2);
    B(2.6, 0.1, 2.6, 0x7ec8e8, -8, 1.36, 1.2, 0, 0.785, 0);
    [[-11,0.2,0xd94f4f],[-6,2.2,0x2a6db0],[-9.5,3,0xf2c14e],[-4.5,0.4,0x7a4fd9]].forEach(function(sk){
      B(0.32,0.85,0.32,sk[2],sk[0],1.85,sk[1]); B(0.34,0.34,0.34,0xf2c79b,sk[0],2.45,sk[1]); });
    // Atrium skylight trusses (red-grey) + curved Tat Chee front segments
    for (var ai=0; ai<6; ai++) B(0.28,0.28,10.5,0x9a4a42,-16.5+ai*3.4,10.15,-4,0.32,0,0);
    for (var ci=0; ci<5; ci++){ var ca=(ci-2)*0.16;
      GL(5.4,4.4,0.22,0x8fc8b8,-8+Math.sin(ca)*15,3.4,4.9+Math.cos(ca)*0.9-Math.abs(ci-2)*0.55,0,-ca,0); }
    B(28.8,0.55,1.4,0xcfc2a4,-8,5.9,5.1);               // entrance canopy
    // MTR Kowloon Tong Exit C pillar + yellow sign + escalator glass bank
    B(1.1,5.2,1.1,0xd8d8d8,7.5,2.6,7.5); B(1.5,1.1,1.5,0xf2c14e,7.5,5.6,7.5);
    B(1.2,0.8,0.2,0x14532d,7.5,4.4,8.12);
    GL(4.5,2.6,3,0x9fd4e8,4.6,1.6,7.5,0,0,-0.18);
    // Time tunnel ribs: repeated steel rings + roof light strip + end portals
    for (var ri=0; ri<9; ri++){ var rxx=tx-9+ri*2.25, rzz=tz+(ri-4)*0.225, ryy=4.55+(ri-4)*0.1;
      B(0.32,3.1,0.32,0x708090,rxx,ryy,rzz+1.68,0,tang,0);
      B(0.32,3.1,0.32,0x708090,rxx,ryy,rzz-1.68,0,tang,0);
      B(0.32,0.32,3.7,0x708090,rxx,ryy+1.55,rzz,0,tang,0); }
    B(tlen,0.18,0.7,0xfff2c8,tx,6.25,tz,0,tang,0.045);  // roof light strip
    B(0.5,3.6,4.4,0x2e7d6b,tx-10.2,4.6,tz+0.9,0,tang,0); // FW-end portal frame
    B(0.5,3.6,4.4,0xa8543c,tx+10.2,5.4,tz-0.9,0,tang,0); // CityU-end portal frame
    var solid = mergedBoxes(P); solid.matrixAutoUpdate = false; g.add(solid);
    var glass = mergedBoxes(G, new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false }));
    glass.matrixAutoUpdate = false; g.add(glass);
    g.userData.parts = P.length + G.length;
    var t1 = textSprite('香港城市大學', 1.05, 'rgba(124,44,28,0.92)', 'CityUHK · AC1-AC4');
    t1.position.set(36, 20.5, -8); g.add(t1);
    var t2 = textSprite('又一城', 0.95, 'rgba(20,83,45,0.92)', 'Festival Walk');
    t2.position.set(-8, 14.5, -4); g.add(t2);
    var t3 = textSprite('時光隧道', 0.7, 'rgba(16,70,58,0.9)', '往城大');
    t3.position.set(13, 8.6, -1); g.add(t3);
  })();


  // ---------- 竹棚 Bamboo scaffolding renovation tower (17 Dec 02:27 round) ----------
  // Marcus addition: static/showcase bamboo scaffolding ported to website
  // (Cheng: best parts move across versions) — HK signature green netting,
  // bamboo pole cage, diagonal braces, hoarding, renovation sign.
  // GG OASA optimization (Gemini gg-oasa-round-2026-12-17-0227): all poles/
  // braces/hoarding merged vertex-colour = 1 draw; netting = 1 alphaTest
  // textured box (no depth-sort glitches); building = 1 draw; total 3 draws
  // + 1 decluttered label; whole group culled beyond 320 units.
  var scaffoldGroup = null;
  (function buildBambooScaffold() {
    var g = new THREE.Group(); g.position.set(60, 0, -24); scene.add(g);
    scaffoldGroup = g;
    var core = new THREE.Mesh(new THREE.BoxGeometry(13, 30, 11),
      glassMaterial(facadeTexture('#9db4c4', '#33506e', 0.12, 7, 16, 'rgba(230,242,252,.6)')));
    core.position.y = 15; core.matrixAutoUpdate = false; g.add(core);
    var netTex = canvasTex(128, 128, function (c) {
      c.clearRect(0, 0, 128, 128);
      c.strokeStyle = 'rgba(52,96,72,0.85)'; c.lineWidth = 3;
      for (var i = 0; i <= 128; i += 16) {
        c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.stroke();
        c.beginPath(); c.moveTo(0, i); c.lineTo(128, i); c.stroke();
      }
      c.fillStyle = 'rgba(70,110,88,0.16)'; c.fillRect(0, 0, 128, 128);
    });
    netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping; netTex.repeat.set(10, 18);
    var net = new THREE.Mesh(new THREE.BoxGeometry(15.4, 31.5, 13.4),
      new THREE.MeshBasicMaterial({ map: netTex, transparent: true, alphaTest: 0.18,
        side: THREE.DoubleSide, depthWrite: false }));
    net.position.y = 15.75; net.matrixAutoUpdate = false; g.add(net);
    var P = [];
    function B(w,h,d,c,x,y,z,rx,ry,rz){ P.push([w,h,d,c,x,y,z,rx||0,ry||0,rz||0]); }
    var bamboo = [0xc9a86a, 0xbfa05e, 0xd4b878, 0xa8905a];
    // vertical poles around cage perimeter
    for (var x = -7.7; x <= 7.71; x += 2.2) {
      B(0.22, 32, 0.22, bamboo[Math.abs(Math.round(x*10)) % 4], x, 16, 6.7);
      B(0.22, 32, 0.22, bamboo[Math.abs(Math.round(x*10)+1) % 4], x, 16, -6.7);
    }
    for (var z = -4.5; z <= 4.51; z += 2.25) {
      B(0.22, 32, 0.22, 0xc9a86a, 7.7, 16, z);
      B(0.22, 32, 0.22, 0xbfa05e, -7.7, 16, z);
    }
    // horizontal ledgers every 3.2 + diagonal braces front/back/sides
    for (var y = 1.6; y <= 32; y += 3.2) {
      B(15.6, 0.2, 0.2, 0xbfa05e, 0, y, 6.7); B(15.6, 0.2, 0.2, 0xc9a86a, 0, y, -6.7);
      B(0.2, 0.2, 13.6, 0xd4b878, 7.7, y, 0); B(0.2, 0.2, 13.6, 0xa8905a, -7.7, y, 0);
    }
    for (var bx = -6.6; bx < 6.6; bx += 4.4) for (var by = 3.2; by < 30; by += 6.4) {
      B(5.6, 0.18, 0.18, 0xa8905a, bx + 2.2, by + 1.6, 6.75, 0, 0, 0.62);
      B(5.6, 0.18, 0.18, 0xc9a86a, bx + 2.2, by + 1.6, -6.75, 0, 0, -0.62);
    }
    // work platforms + hoarding + warning stripes + sign board
    for (var py = 6.4; py <= 28.8; py += 6.4) B(15.8, 0.22, 1.1, 0x8a6a48, 0, py, 7.1);
    B(17, 2.6, 0.3, 0x2e6e5e, 0, 1.3, 8.2);
    for (var hx = -8; hx <= 8; hx += 2) B(1, 0.5, 0.34, hx % 4 === 0 ? 0xf2c230 : 0x222222, hx, 2.85, 8.2);
    B(9, 2.4, 0.35, 0xf5f2e8, 0, 20, 6.95);
    B(9, 0.7, 0.38, 0xc0392b, 0, 21.5, 6.95);
    var poles = mergedBoxes(P); poles.matrixAutoUpdate = false; g.add(poles);
    g.userData.parts = P.length;
    var tag = textSprite('竹棚大廈', 0.9, 'rgba(20,83,45,0.92)', '維修中 · Bamboo Scaffold');
    tag.position.set(0, 35.5, 0); g.add(tag);
  })();

  // ---------- 會展 HKCEC (17 Dec 09:27 round, sync from dynamic) ----------
  // Marcus addition: Wan Chai waterfront HKCEC — bird-wing curved roof,
  // glass curtain walls floors 1-5, HKTDC booth massing inside, date-aware
  // LED (offline snapshot drawn once, never a live feed).
  // GG OASA optimization (Gemini gg-oasa-round-2026-12-17-0927): roof/floors
  // merged vertex-colour = 1 draw, glass = 1, booths InstancedMesh = 1,
  // LED canvas = 1, label = 1 (5 total); HKeToll merge above saves 7, so
  // net scene draws go DOWN this round. Group culled beyond 320 units.
  var hkcecGroup = null;
  (function buildHKCEC() {
    var g = new THREE.Group(); g.position.set(54, 0, 12); g.rotation.y = -0.12;
    scene.add(g); hkcecGroup = g;
    var P = [], G = [];
    function B(w,h,d,c,x,y,z,rx,ry,rz){ P.push([w,h,d,c,x,y,z,rx||0,ry||0,rz||0]); }
    function GL(w,h,d,c,x,y,z,rx,ry,rz){ G.push([w,h,d,c,x,y,z,rx||0,ry||0,rz||0]); }
    B(34, 0.5, 20, 0xb9ac94, 0, 0.25, 0);                       // podium slab
    for (var f = 0; f < 5; f++) {                               // floors 1-5
      var fy = 1.6 + f * 2.6;
      B(30 - f * 0.8, 0.45, 15 - f * 0.5, 0xd8dee2, 0, fy - 1.15, 0); // floor plate
      GL(29.4 - f * 0.8, 2.1, 0.25, 0x7fb8d8, 0, fy, 7.35 - f * 0.25); // harbour glass
      GL(29.4 - f * 0.8, 2.1, 0.25, 0x6aa8cc, 0, fy, -7.35 + f * 0.25);
      GL(0.25, 2.1, 14.4 - f * 0.5, 0x8fc4e0, -14.7 + f * 0.4, fy, 0);
      GL(0.25, 2.1, 14.4 - f * 0.5, 0x8fc4e0, 14.7 - f * 0.4, fy, 0);
    }
    // Bird-wing roof: segmented curved slabs sweeping up to harbour side,
    // aluminium grey with lighter ridge, wing tips at both ends
    for (var s = 0; s < 9; s++) {
      var sx = -16 + s * 4, lift = Math.sin((s / 8) * Math.PI) * 2.6;
      B(4.3, 0.5, 19, s % 2 ? 0xc8d2da : 0xd6dee6, sx, 15.6 + lift, 0.6, -0.16, 0, (s - 4) * -0.045);
    }
    B(35, 0.6, 1.2, 0xeef3f7, 0, 18.9, -2.2, -0.16, 0, 0);      // ridge
    B(6, 0.45, 15, 0xc8d2da, -19.5, 16.4, 0.4, -0.16, 0, 0.34);  // west wing tip
    B(6, 0.45, 15, 0xc8d2da, 19.5, 16.4, 0.4, -0.16, 0, -0.34);  // east wing tip
    for (var cx = -14; cx <= 14; cx += 4) B(0.5, 14.5, 0.5, 0x9fb4c4, cx, 7.6, 7.6); // mullions
    B(12, 2.4, 0.4, 0x0e3a5c, 0, 3.4, 7.85);                     // entrance sign band
    B(16, 0.7, 3, 0xd8cdb2, 0, 0.55, 8.8);                       // entrance steps
    var solid = mergedBoxes(P); solid.matrixAutoUpdate = false; g.add(solid);
    var glass = mergedBoxes(G, new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.38, depthWrite: false }));
    glass.matrixAutoUpdate = false; g.add(glass);
    // HKTDC booth massing: one InstancedMesh, per-instance colours (1 draw)
    var boothGeo = new THREE.BoxGeometry(1.9, 1.5, 1.4);
    var booths = new THREE.InstancedMesh(boothGeo,
      new THREE.MeshBasicMaterial({ vertexColors: false }), 60);
    var m4 = new THREE.Matrix4(), col = new THREE.Color(), bi = 0;
    var boothCols = [0xd94f4f, 0x2a6db0, 0xf2c14e, 0x2e9e6b, 0x7a4fd9, 0xf5f2e8];
    for (var bf = 0; bf < 3 && bi < 60; bf++)
      for (var bx2 = -12; bx2 <= 12 && bi < 60; bx2 += 3)
        for (var bz2 = -4.5; bz2 <= 4.5 && bi < 60; bz2 += 4.5) {
          m4.makeTranslation(bx2, 2.2 + bf * 2.6, bz2);
          booths.setMatrixAt(bi, m4);
          booths.setColorAt(bi, col.setHex(boothCols[bi % boothCols.length]));
          bi++;
        }
    booths.count = bi; booths.matrixAutoUpdate = false; g.add(booths);
    // Date-aware LED: drawn ONCE from today's date (offline snapshot)
    var ledTex = canvasTex(512, 96, function (c) {
      c.fillStyle = '#061a3e'; c.fillRect(0, 0, 512, 96);
      c.fillStyle = '#ffd94d'; c.font = 'bold 40px sans-serif';
      c.fillText('香港會議展覽中心', 18, 44);
      c.fillStyle = '#9fd4ff'; c.font = '28px sans-serif';
      var d = new Date();
      c.fillText('HKCEC · ' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() +
        ' · 貿發局展覽', 18, 82);
    });
    var led = new THREE.Mesh(new THREE.PlaneGeometry(13, 2.4),
      new THREE.MeshBasicMaterial({ map: ledTex }));
    led.position.set(0, 12.6, 7.15); led.matrixAutoUpdate = false; g.add(led);
    var tag = textSprite('會展中心', 1.0, 'rgba(14,58,92,0.92)', 'HKCEC · 灣仔');
    tag.position.set(0, 22.5, 0); tag.userData.labelPriority = 1; g.add(tag);
    g.userData.parts = P.length + G.length + bi;
  })();

  // ---------- 立法會會議廳 LegCo 90-seat chamber (17 Dec 09:57 round) ----------
  // Marcus addition: glass-walled chamber annex east of Main Tower drum —
  // 90 member seats in 5 hemicycle arcs (12+15+18+21+24) facing the
  // president podium, wood desks, green carpet, twin screens, stone podium.
  // GG OASA optimization (Gemini gg-oasa-round-2026-12-17-0957): seat+desk
  // combo geometry in ONE InstancedMesh (90 seats = 1 draw), all solid parts
  // merged vertex-colour = 1, glass walls merged = 1, label = 1 (4 total,
  // 0 beyond 320 LOD cull); matrixAutoUpdate=false throughout.
  var chamberGroup = null;
  (function buildLegCoChamber() {
    var g = new THREE.Group(); g.position.set(24, 0, 2); scene.add(g);
    chamberGroup = g;
    var P = [], G = [];
    function B(w,h,d,c,x,y,z,rx,ry,rz){ P.push([w,h,d,c,x,y,z,rx||0,ry||0,rz||0]); }
    function GL(w,h,d,c,x,y,z,rx,ry,rz){ G.push([w,h,d,c,x,y,z,rx||0,ry||0,rz||0]); }
    B(17, 0.6, 13, 0xb8b0a0, 0, 0.3, 0);                        // stone podium
    B(15.4, 0.18, 11.4, 0x1e5c3a, 0, 0.69, 0.4);                // green carpet
    B(17.6, 0.5, 13.6, 0x46525e, 0, 7.6, 0, 0.06, 0, 0);       // slanted roof echo
    B(17.6, 0.35, 0.4, 0x6e5a3e, 0, 7.15, 6.7);                 // bronze lip
    for (var px = -8; px <= 8; px += 2) {                       // colonnade posts
      B(0.28, 6.8, 0.28, 0xd8d2c4, px, 4.0, 6.2);
      B(0.28, 6.8, 0.28, 0xd8d2c4, px, 4.0, -6.2);
    }
    GL(16.4, 6.4, 0.18, 0x8fc4e0, 0, 4.0, 6.2);                 // harbour glass
    GL(16.4, 6.4, 0.18, 0x7fb8d8, 0, 4.0, -6.2);
    GL(0.18, 6.4, 12.2, 0x8fc4e0, -8.2, 4.0, 0);
    GL(0.18, 6.4, 12.2, 0x7fb8d8, 8.2, 4.0, 0);
    // President podium + officials bench + twin screens (north end)
    B(4.6, 1.15, 1.1, 0x6b4a2f, 0, 1.35, -4.7);
    B(5.2, 0.22, 1.5, 0x8a6238, 0, 2.02, -4.7);
    B(9.5, 0.95, 0.9, 0x7a5636, 0, 1.25, -3.4);
    B(3.4, 2.0, 0.18, 0x0d2138, -5.6, 3.6, -5.9);
    B(3.4, 2.0, 0.18, 0x0d2138, 5.6, 3.6, -5.9);
    B(2.8, 0.3, 0.06, 0x37e08b, -5.6, 4.1, -5.78);
    B(2.8, 0.3, 0.06, 0x6fc3ff, 5.6, 4.1, -5.78);
    B(1.1, 2.6, 0.16, 0xc8102e, 0, 4.4, -6.0);                  // emblem banner
    var solid = mergedBoxes(P); solid.matrixAutoUpdate = false; g.add(solid);
    var glass = mergedBoxes(G, new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.30, depthWrite: false }));
    glass.matrixAutoUpdate = false; g.add(glass);
    // 90 seats: combo seat+desk geometry, one InstancedMesh = 1 draw
    var seatGeo = mergedBoxes([
      [0.62, 0.14, 0.58, 0x274b73, 0, 0.55, 0.28],              // seat cushion
      [0.62, 0.78, 0.13, 0x1d3a5c, 0, 0.95, 0.58],              // seat back
      [0.5, 0.5, 0.44, 0x3a3f46, 0, 0.25, 0.3],                 // pedestal
      [0.95, 0.1, 0.5, 0x8a6238, 0, 0.92, -0.32],               // wood desk top
      [0.85, 0.72, 0.1, 0x6b4a2f, 0, 0.5, -0.52],               // desk front
      [0.3, 0.2, 0.04, 0x9fd4ff, 0, 1.1, -0.4, -0.35, 0, 0],    // desk screen
    ]).geometry;
    var seats = new THREE.InstancedMesh(seatGeo,
      new THREE.MeshLambertMaterial({ vertexColors: true }), 90);
    var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(),
        e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    var rows = [12, 15, 18, 21, 24], si = 0;
    rows.forEach(function (n, r) {
      var radius = 2.6 + r * 1.05, y = 0.78 + r * 0.34;
      for (var i = 0; i < n; i++) {
        var a = Math.PI * (0.14 + 0.72 * (n === 1 ? 0.5 : i / (n - 1)));
        var x = Math.cos(a) * radius * 1.45, z = -2.2 + Math.sin(a) * radius;
        e.set(0, Math.atan2(-x, -2.2 - z) + Math.PI, 0); q.setFromEuler(e);
        v.set(x, y, z); m4.compose(v, q, sc); seats.setMatrixAt(si++, m4);
      }
    });
    seats.count = si; seats.matrixAutoUpdate = false; g.add(seats);
    var tag = textSprite('立法會會議廳', 0.9, 'rgba(90,60,10,0.92)', 'LegCo Chamber · 90席');
    tag.position.set(0, 9.6, 0); tag.userData.labelPriority = 1; g.add(tag);
    g.userData.seatCount = si;
  })();

  // ---------- 中環雙塔 Two IFC + 怡和大廈 Jardine House (17 Dec 10:07 round) ----------
  // Marcus addition: Central skyline pair completing the four-tower set
  // (BOC Tower 1 + HSBC Tower 2 + Cheung Kong Tower 4 already in park).
  // Two IFC: tapered square shaft, stepped crown shards, harbour podium.
  // Jardine House: aluminium slab with its famous round porthole windows.
  // GG OASA optimization (Gemini gg-oasa-round-2026-12-17-1007): IFC glass
  // shaft 1 + merged solid 1 + label 1; Jardine merged slab 1 + portholes
  // ONE InstancedMesh (936 round windows = 1 draw) + label 1. Pair = 6
  // draws, culled beyond 320; HSBC merge above saves ~37, net draws DOWN.
  // Footprints x 63..77, z -15..19: road (z 21.5..30.5), tram (z 33.6) and
  // tunnel gantries stay clear; solids added to clampPos below.
  var centralGroup = null;
  (function buildCentralPair() {
    var g = new THREE.Group(); scene.add(g); centralGroup = g;
    // --- Two IFC 國際金融中心二期 at (70,-8), tallest in park (h 58) ---
    var ifc = new THREE.Group(); ifc.position.set(70, 0, -8); g.add(ifc);
    var ifcTex = facadeTexture('#8fb8d8', '#3a5a7c', 0.42, 10, 34, 'rgba(235,244,252,.7)');
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 6.4, 52, 4, 1), glassMaterial(ifcTex));
    shaft.rotation.y = Math.PI / 4; shaft.position.y = 27; shaft.matrixAutoUpdate = false;
    shaft.updateMatrix(); ifc.add(shaft);
    var P = [];
    function B(w,h,d,c,x,y,z,rx,ry,rz){ P.push([w,h,d,c,x,y,z,rx||0,ry||0,rz||0]); }
    B(15, 1.0, 15, 0xb9ac94, 0, 0.5, 0);                       // harbour podium
    B(13, 2.2, 13, 0x8fa8bc, 0, 2.0, 0);                       // mall podium block
    for (var mx = -4.5; mx <= 4.5; mx += 1.5) {                // vertical fins, harbour face
      B(0.28, 50, 0.28, 0xdcecf8, mx * 0.92, 27, 4.55 - Math.abs(mx) * 0.06);
      B(0.28, 50, 0.28, 0xc8d8e8, mx * 0.92, 27, -4.55 + Math.abs(mx) * 0.06);
    }
    // stepped crown: three shrinking shards + notch (IFC signature)
    B(7.6, 2.6, 7.6, 0xa8c4dc, 0, 54.2, 0);
    B(5.6, 2.4, 5.6, 0xbcd2e6, 0.7, 56.6, 0);
    B(3.4, 2.2, 3.4, 0xd6e6f2, 1.3, 58.8, 0);
    B(0.35, 4.5, 0.35, 0xf2f8ff, 1.3, 62, 0);                  // crown mast
    B(6.5, 1.0, 0.3, 0x0e3a5c, 0, 4.6, 6.65);                  // entrance sign band
    B(10, 0.6, 3, 0xd8cdb2, 0, 0.3, 8.2);                      // entrance steps
    var ifcSolid = mergedBoxes(P); ifcSolid.matrixAutoUpdate = false; ifc.add(ifcSolid);
    var ifcTag = textSprite('國際金融中心', 1.0, 'rgba(14,58,92,0.92)', 'Two IFC · 415m');
    ifcTag.position.set(0, 66, 0); ifcTag.userData.labelPriority = 1; ifc.add(ifcTag);
    // --- Jardine House 怡和大廈 at (70,13), round porthole windows ---
    var jar = new THREE.Group(); jar.position.set(70, 0, 13); g.add(jar);
    var J = [];
    function JB(w,h,d,c,x,y,z){ J.push([w,h,d,c,x,y,z,0,0,0]); }
    JB(13, 0.8, 13, 0xb9ac94, 0, 0.4, 0);                      // podium slab
    JB(11, 34, 11, 0xc9d2d8, 0, 17.8, 0);                      // aluminium slab
    for (var fy2 = 0; fy2 < 26; fy2++)                         // floor bands between portholes
      JB(11.15, 0.16, 11.15, 0xaebac2, 0, 2.6 + fy2 * 1.24, 0);
    JB(11.6, 1.1, 11.6, 0x8a97a4, 0, 35.3, 0);                 // roof parapet
    JB(5.5, 0.9, 0.3, 0x14532d, 0, 3.2, 5.65);                 // entrance sign band
    var jarSolid = mergedBoxes(J); jarSolid.matrixAutoUpdate = false; jar.add(jarSolid);
    // Portholes: 26 rows x 9 cols x 4 faces = 936 instances, ONE draw
    var portGeo = new THREE.CircleGeometry(0.34, 12);
    var ports = new THREE.InstancedMesh(portGeo,
      new THREE.MeshBasicMaterial({ color: 0x1d3a52 }), 936);
    var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(),
        e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    var pi2 = 0;
    for (var face = 0; face < 4; face++) {
      var ry = face * Math.PI / 2;
      e.set(0, ry, 0); q.setFromEuler(e);
      for (var row = 0; row < 26; row++)
        for (var colI = 0; colI < 9; colI++) {
          var off = -4.4 + colI * 1.1, py = 3.2 + row * 1.24;
          if (face === 0) v.set(off, py, 5.56);
          else if (face === 1) v.set(5.56, py, -off);
          else if (face === 2) v.set(-off, py, -5.56);
          else v.set(-5.56, py, off);
          m4.compose(v, q, sc); ports.setMatrixAt(pi2++, m4);
        }
    }
    ports.count = pi2; ports.matrixAutoUpdate = false; jar.add(ports);
    var jarTag = textSprite('怡和大廈', 0.9, 'rgba(20,83,45,0.92)', 'Jardine House · 圓窗');
    jarTag.position.set(0, 39.5, 0); jarTag.userData.labelPriority = 1; jar.add(jarTag);
    g.userData.portholeCount = pi2;
  })();


  // ---------- 山頂纜車 + 凌霄閣 Peak Tram & Peak Tower (17 Dec 10:17 round) ----------
  // Marcus addition: wok-shaped Peak Tower on The Peak (south-west hill),
  // inclined tram track with two burgundy counterbalanced cars + stations.
  // GG OASA optimization (Gemini gg-oasa-round-2026-12-17-1017): whole
  // group = merged solid 1 + wok glass 1 + merged tram cars 1 + label 1
  // = 4 draws, LOD culled beyond 340; Lion Rock merge above saves 3, net +1.
  // Footprint x -104..-78, z -46..-18: outside walk/drive clamp (x>=-80 for
  // z<-34), so no road/route clipping by construction.
  var peakGroup = null;
  (function buildPeakTram() {
    var g = new THREE.Group(); scene.add(g); peakGroup = g;
    var P = [];
    function B(w,h,d,c,x,y,z,rz){ P.push([w,h,d,c,x,y,z,0,0,rz||0]); }
    // Peak Tower at (-96,-40): stem, wok rim supports, viewing deck, mast
    B(7,14,7,0x8a7a68,-96,24,-40); B(10,2,10,0x6e5f4e,-96,31.5,-40);
    B(16,1.2,12,0x3a4a56,-96,38.6,-40); B(14,0.8,10,0xd8cdb2,-96,39.6,-40);
    B(0.4,5,0.4,0xf2f8ff,-96,42.5,-40);
    B(12,3,9,0x7a6a58,-96,15.5,-40); // base podium / upper terminus
    // Tram track: inclined strip from (-90,16,-36) down to (-79,2,-20)
    var ang = Math.atan2(14, 19.6);
    B(24,0.5,2.6,0x4a4a4a,-84.5,9,-28,0); // track bed (rotated below via rz on x-axis approx)
    P[P.length-1][7] = 0; P[P.length-1][9] = ang; P[P.length-1][8] = -0.65;
    for (var i=0;i<12;i++){ var f=i/11; B(0.5,0.35,3.0,0x6e5a44,-90+f*11,16-f*14+0.3,-36+f*16); }
    // Lower terminus canopy at (-78,-19), upper canopy
    B(6,0.6,5,0x5a1f24,-78,5.2,-19); B(0.5,5,0.5,0x8a7a68,-80,2.5,-21); B(0.5,5,0.5,0x8a7a68,-76,2.5,-17);
    B(7,0.6,5,0x5a1f24,-90,19.5,-36);
    var solid = mergedBoxes(P); solid.matrixAutoUpdate=false; g.add(solid);
    // Wok: wide tapered glass bowl (signature profile)
    var wokTex = facadeTexture('#9fc8dc','#3a5a7c',0.5,12,3,'rgba(235,244,252,.7)');
    var wok = new THREE.Mesh(new THREE.CylinderGeometry(9.5,4.2,6,18,1), glassMaterial(wokTex));
    wok.position.set(-96,35.2,-40); wok.matrixAutoUpdate=false; wok.updateMatrix(); g.add(wok);
    // Two burgundy tram cars merged into ONE draw (counterbalanced pair)
    var C=[];
    function car(x,y,z){ C.push([4.6,2.2,2.4,0x6e1420,x,y,z,0,-0.65,0.62]);
      C.push([4.2,1.1,2.5,0xf2e8d8,x,y+1.5,z,0,-0.65,0.62]);
      C.push([4.8,0.4,2.6,0x2a2a2a,x,y+2.25,z,0,-0.65,0.62]); }
    car(-87.5,13.2,-32.5); car(-81.5,5.4,-23.5);
    var cars = mergedBoxes(C); cars.matrixAutoUpdate=false; g.add(cars);
    var tag = textSprite('凌霄閣 · 山頂纜車', 0.95, 'rgba(90,31,36,0.92)', 'Peak Tower · Peak Tram');
    tag.position.set(-96,47,-40); tag.userData.labelPriority=1; g.add(tag);
  })();

  // ---------- 尖沙咀海濱文化群 TST Cultural Cluster (17 Dec 10:27 round) ----------
  // Marcus addition east of Clock Tower / Star Ferry pier, as in reality:
  // Hong Kong Cultural Centre (opened 1989, pinkish tiles, signature roof
  // sloping down toward the harbour), Hong Kong Space Museum (white
  // egg-shaped dome), Hong Kong Museum of Art (harbourfront block).
  // GG OASA optimization (Gemini gg-oasa-round-2026-12-17-1027): whole
  // cluster = merged solid 1 + egg dome 1 + merged glass 1 + label 1
  // = 4 draws, LOD culled beyond 340; road-markings merge above saves ~28,
  // net scene draws DOWN ~24. Footprint x 16..70, z 117..132: behind the
  // TST promenade (z 104..116) so promenade/pier routes stay clear;
  // footprints added to clampPos solids below.
  var tstCultureGroup = null;
  (function buildTstCulture() {
    var g = new THREE.Group(); scene.add(g); tstCultureGroup = g;
    var P = [];
    function B(w,h,d,c,x,y,z,rx){ P.push([w,h,d,c,x,y,z,rx||0,0,0]); }
    // Cultural Centre (30,124): pink-tile block, foyer steps, sloping roof
    B(26,9,14,0xc9a08e,30,4.5,124); B(26,1.2,15,0xb58a76,30,0.6,124);
    B(24,0.5,3,0xd8c8b8,30,0.25,115.8); // harbour steps (promenade edge)
    B(28,0.9,19,0xa87a68,30,11.4,124,-0.32); // roof sloping down to harbour (-z edge low)
    B(28,0.5,2.2,0x8a5f4e,30,8.35,115.6); // low roof lip over foyer
    for (var i=0;i<7;i++) B(0.7,7.5,0.7,0xe2d2c2,19+i*3.7,3.75,116.55); // foyer columns
    B(10,3,10,0xbb927e,21,10.2,127); // fly tower block behind roof
    // Space Museum (48,124): plinth + annex blocks (egg dome separate below)
    B(13,2.2,13,0xd9d4c8,48,1.1,124); B(9,4.5,9,0xe6e1d4,48,4.4,126);
    B(4,3,6,0xcfc8b8,41.5,1.5,120);
    // Museum of Art (62,124): stepped harbourfront block + podium
    B(15,11,13,0xb9b2a4,62,5.5,124); B(15,1,14,0x9a9284,62,0.5,124);
    B(11,3.5,10,0xcac2b2,62,12.7,125); B(16,0.6,14,0x8a8478,62,11.2,124);
    var solid = mergedBoxes(P); solid.matrixAutoUpdate=false; g.add(solid);
    // Space Museum egg: scaled sphere, white shell (signature silhouette)
    var egg = new THREE.Mesh(new THREE.SphereGeometry(6.2, 20, 14),
      mat(0xf2eee4));
    egg.position.set(48, 7.2, 122); egg.scale.set(1, 0.88, 1);
    egg.matrixAutoUpdate=false; egg.updateMatrix(); g.add(egg);
    // Merged glass: CC foyer glazing + HKMoA harbour band, one draw
    // (vertex-colour basic material: mergedBoxes geometry has no UVs)
    var G = [[24,6.5,0.4,0x7fb2c9,30,3.6,117.05],[13,4,0.4,0x6f9fbc,62,8.6,117.45]];
    var glass = mergedBoxes(G, new THREE.MeshBasicMaterial({ vertexColors: true }));
    glass.matrixAutoUpdate=false; g.add(glass);
    var tag = textSprite('文化中心 · 太空館', 0.95, 'rgba(122,74,52,0.92)', 'Cultural Centre · Space Museum');
    tag.position.set(42, 19, 124); tag.userData.labelPriority=1; g.add(tag);
  })();


  // ---------- 西九文化區 West Kowloon Cultural District (17 Dec 10:47) ----------
  // Marcus addition west of Clock Tower, as in reality: M+ (opened 2021,
  // inverted-T: horizontal podium + vertical tower slab, LED facade to the
  // harbour), Hong Kong Palace Museum (opened 2022, trapezoidal stacked
  // volumes, bronze tones), Xiqu Centre (opened 2019, curved metallic fin
  // facade with moon-gate opening). GG OASA optimization (Gemini
  // gg-oasa-round-2026-12-17-1047): cluster = merged solid 1 + merged
  // glass/LED 1 + merged fins 1 + label 1 = 4 draws, LOD culled >340;
  // junk-boat static merge below saves ~9, net draws DOWN. Footprint
  // x -70..-26, z 118..135 behind promenade; solids in clampPos below.
  var wkcdGroup = null;
  (function buildWkcd() {
    var g = new THREE.Group(); scene.add(g); wkcdGroup = g;
    var P = [];
    function B(w,h,d,c,x,y,z,rx,ry){ P.push([w,h,d,c,x,y,z,rx||0,ry||0,0]); }
    // M+ (-58,127): podium slab + tower slab (inverted T), dark ceramic
    B(20,5,13,0x3c4148,-58,2.5,127); B(20,0.8,14,0x2e3238,-58,5.4,127);
    B(7,26,4.5,0x454b54,-58,18,129.5); B(7.6,0.8,5,0x2e3238,-58,31.4,129.5);
    for (var i=0;i<6;i++) B(20,0.35,0.3,0x565e68,-58,0.9+i*0.85,120.35); // podium fins
    // Palace Museum (-42,127): trapezoidal stacked volumes, bronze/gold
    B(14,4,12,0x8a6a42,-42,2,127); B(12,4,10.5,0x9a7848,-42,6,127);
    B(10,4,9,0xaa8652,-42,10,127); B(15,0.7,13,0x6e5434,-42,0.35,127);
    B(10.6,0.6,9.6,0x7a5e3a,-42,12.3,127);
    for (var j=0;j<5;j++) B(0.5,11,0.5,0xc9a45c,-47.5+j*2.75,6,121.2); // gold fins
    // Xiqu Centre (-29,125): curved block (angled slabs) + moon gate ring
    B(11,8,10,0x9aa0a4,-29,4,125,0,0.12); B(11.6,0.7,10.6,0x7c8288,-29,8.35,125,0,0.12);
    B(3.2,3.2,0.5,0x565c62,-29,3.4,119.9); // moon-gate recess (dark)
    var solid = mergedBoxes(P); solid.matrixAutoUpdate=false; g.add(solid);
    // Merged glass/LED: M+ harbour LED face (offline pattern, NOT live feed)
    // + podium glazing + Palace atrium band + Xiqu gate glow = 1 draw
    var G = [[6.4,24,0.35,0x7fd4e8,-58,18,127.1],[18,3.4,0.35,0x6f9fbc,-58,2.4,120.45],
             [11,2.6,0.35,0xd8b878,-42,9.8,122.4],[2.4,2.4,0.3,0xffe2ae,-29,3.4,119.6]];
    var glass = mergedBoxes(G, new THREE.MeshBasicMaterial({ vertexColors: true }));
    glass.matrixAutoUpdate=false; g.add(glass);
    // Xiqu metallic fins: angled thin boxes merged = 1 draw
    var F = [];
    for (var k=0;k<9;k++) F.push([0.28,7.6,0.28,0xc8ccd0,-33.6+k*1.15,3.9,119.95,0,0,0.18]);
    var fins = mergedBoxes(F); fins.matrixAutoUpdate=false; g.add(fins);
    var tag = textSprite('西九文化區 · M+', 0.95, 'rgba(44,52,64,0.92)', 'West Kowloon · Palace Museum · Xiqu');
    tag.position.set(-44, 36, 127); tag.userData.labelPriority=1; g.add(tag);
  })();

  // ---------- Avatars (ANIME characters, Cheng: most important) ----------
  // Marcus addition 17 Dec 08:47: big head, spiky fringe + side locks + ahoge,
  // big eyes (white/iris/pupil/highlight/lash), blush, hood/scarf/belt details.
  // GG OASA optimization (Gemini research gg-oasa-round-2026-12-17-0847):
  // every static part merges into ONE vertex-colour mesh; only head sphere,
  // hair sphere, 2 arm pivots (walk swing) and blob shadow stay separate.
  // Base avatar ~20 meshes -> 6 draws. Leader props merged likewise.
  function buildAvatar(c, memberIdx) {
    var g = new THREE.Group();
    blobShadow(g, 0.62);
    var P = []; // [w,h,d,color,x,y,z,rx,ry,rz]
    function B(w,h,d,col,x,y,z,rx,ry,rz){ P.push([w,h,d,col,x,y,z,rx||0,ry||0,rz||0]); }
    var eyeCol = c.eye || 0x2a4a8a;
    // legs + shoes with white stripe
    [-0.2, 0.2].forEach(function (x) {
      B(0.32, 0.8, 0.34, c.bottom, x, 0.45, 0);
      B(0.36, 0.16, 0.55, 0x22262c, x, 0.08, 0.08);
      B(0.37, 0.05, 0.56, 0xf2f4f6, x, 0.17, 0.08);
    });
    // torso: jacket, zipper, collar/hood, belt, pocket, scarf knot
    B(0.92, 1.02, 0.5, c.top, 0, 1.36, 0);
    B(0.14, 0.95, 0.04, 0xf2f4f6, 0, 1.36, 0.26);
    B(0.66, 0.2, 0.56, c.top, 0, 1.92, -0.02);
    B(0.94, 0.12, 0.52, 0x2c2c34, 0, 0.9, 0);
    B(0.2, 0.1, 0.03, 0xffd75e, 0, 0.9, 0.27);
    B(0.3, 0.22, 0.03, c.accColor, -0.26, 1.12, 0.26);
    B(0.7, 0.16, 0.54, c.accColor, 0, 1.84, 0.02); // scarf band
    B(0.18, 0.34, 0.05, c.accColor, 0.24, 1.62, 0.27, 0, 0, 0.12); // scarf tail
    // anime face (merged): big eyes, lashes, brows, blush, mouth
    [-0.17, 0.17].forEach(function (x) {
      B(0.17, 0.26, 0.04, 0xffffff, x, 2.3, 0.44);
      B(0.12, 0.2, 0.045, eyeCol, x, 2.29, 0.455);
      B(0.06, 0.11, 0.05, 0x14141c, x, 2.28, 0.465);
      B(0.045, 0.045, 0.052, 0xffffff, x - 0.03, 2.36, 0.47);
      B(0.2, 0.045, 0.05, 0x1a1a22, x, 2.45, 0.44, 0, 0, x < 0 ? -0.1 : 0.1);
      B(0.16, 0.035, 0.04, c.hair, x, 2.56, 0.42, 0, 0, x < 0 ? 0.12 : -0.12);
      B(0.15, 0.06, 0.03, 0xffa8b8, x * 1.9, 2.14, 0.4);
    });
    B(0.13, 0.04, 0.03, 0xc05a6a, 0, 2.1, 0.47);
    // anime hair (merged spikes/locks over the hair sphere): fringe, sides, back, ahoge
    [-0.3, -0.15, 0, 0.15, 0.3].forEach(function (x, i) {
      B(0.17, 0.34 - (i % 2) * 0.08, 0.12, c.hair, x, 2.62, 0.38, 0.25, 0, x * 0.7);
    });
    [-1, 1].forEach(function (sd) {
      B(0.16, 0.62, 0.2, c.hair, sd * 0.47, 2.28, 0.08, 0, 0, sd * 0.08); // side locks
      B(0.14, 0.4, 0.16, c.hair, sd * 0.44, 2.62, -0.18, -0.2, 0, sd * 0.35); // back spikes
    });
    B(0.9, 0.55, 0.18, c.hair, 0, 2.3, -0.4); // back hair
    B(0.06, 0.34, 0.06, c.hair, 0.08, 2.92, 0, 0, 0, -0.55); // ahoge
    B(0.06, 0.2, 0.06, c.hair, 0.2, 3.02, 0, 0, 0, -1.15);
    // accessories (merged boxes, no extra draws)
    if (c.acc === 'cap') {
      B(0.8, 0.22, 0.8, c.accColor, 0, 2.78, 0);
      B(0.62, 0.07, 0.5, c.accColor, 0, 2.68, 0.6);
      B(0.16, 0.1, 0.16, 0xffffff, 0, 2.92, 0);
    }
    if (c.acc === 'bow') {
      B(0.34, 0.2, 0.1, c.accColor, 0.24, 2.82, 0.18, 0, 0, 0.5);
      B(0.34, 0.2, 0.1, c.accColor, 0.56, 2.82, 0.18, 0, 0, -0.5);
      B(0.14, 0.14, 0.12, 0xffffff, 0.4, 2.82, 0.2);
    }
    if (c.acc === 'phones') {
      B(0.9, 0.1, 0.14, c.accColor, 0, 2.84, 0);
      B(0.12, 0.3, 0.14, c.accColor, -0.46, 2.66, 0);
      B(0.12, 0.3, 0.14, c.accColor, 0.46, 2.66, 0);
      B(0.18, 0.46, 0.46, c.accColor, -0.52, 2.3, 0);
      B(0.18, 0.46, 0.46, c.accColor, 0.52, 2.3, 0);
      B(0.05, 0.3, 0.3, 0xffffff, -0.62, 2.3, 0);
      B(0.05, 0.3, 0.3, 0xffffff, 0.62, 2.3, 0);
    }
    if (c.acc === 'glasses' || memberIdx === 4) {
      var gc = c.acc === 'glasses' ? c.accColor : 0x333333;
      [-0.17, 0.17].forEach(function (x) {
        B(0.3, 0.045, 0.04, gc, x, 2.46, 0.48);
        B(0.3, 0.045, 0.04, gc, x, 2.16, 0.48);
        B(0.045, 0.34, 0.04, gc, x - 0.15, 2.31, 0.48);
        B(0.045, 0.34, 0.04, gc, x + 0.15, 2.31, 0.48);
      });
      B(0.14, 0.04, 0.04, gc, 0, 2.4, 0.48);
    }
    if (memberIdx === 2) B(0.98, 1.75, 0.1, 0x14101f, 0, 1.12, -0.36); // Jinwoo cape
    if (memberIdx === 5) B(0.2, 0.2, 0.05, 0xffd75e, -0.3, 1.6, 0.27, 0, 0, 0.78); // Marcus badge
    var body = mergedBoxes(P); g.add(body);
    // round anime head + hair cap (2 spheres, kept for silhouette)
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12), mat(c.skin));
    head.position.y = 2.32; head.scale.y = 0.96; g.add(head);
    var hair = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 10, 0, Math.PI * 2, 0, Math.PI / 1.9), mat(c.hair));
    hair.position.y = 2.42; hair.scale.y = 0.92; g.add(hair);
    // arms: pivot at shoulder, sleeve+cuff+hand merged = 1 mesh each
    function arm(side) {
      var pivot = new THREE.Group(); pivot.position.set(side * 0.58, 1.78, 0); g.add(pivot);
      pivot.add(mergedBoxes([
        [0.26, 0.72, 0.26, c.top, 0, -0.32, 0],
        [0.28, 0.14, 0.28, c.accColor, 0, -0.66, 0],
        [0.2, 0.22, 0.2, c.skin, 0, -0.84, 0],
      ]));
      return pivot;
    }
    var armL = arm(-1), armR = arm(1);
    // Leader props, matching the space members (merged where possible)
    if (memberIdx === 0) { // MAHORAGA: Dharma wheel above head (rotates as one)
      var wheel = new THREE.Group(); wheel.position.y = 3.45; g.add(wheel);
      wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 8, 20),
        new THREE.MeshBasicMaterial({ color: 0xffd75e })));
      var spokes = [];
      for (var wi = 0; wi < 4; wi++) spokes.push([0.07, 1.02, 0.07, 0xffd75e, 0, 0, 0, 0, 0, wi * Math.PI / 4]);
      wheel.add(mergedBoxes(spokes, new THREE.MeshBasicMaterial({ vertexColors: true })));
      g.userData.wheel = wheel;
    }
    if (memberIdx === 1) { // Jarvis: arc-reactor glow
      var reactor = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16),
        new THREE.MeshBasicMaterial({ color: 0x9fe8ff }));
      reactor.position.set(0, 1.55, 0.29); g.add(reactor);
    }
    if (memberIdx === 2) { // Sung Jinwoo: purple aura ring (cape merged above)
      var aura = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 6, 24),
        new THREE.MeshBasicMaterial({ color: 0x9b59ff, transparent: true, opacity: 0.8 }));
      aura.rotation.x = Math.PI / 2; aura.position.y = 0.1; g.add(aura);
      g.userData.aura = aura;
    }
    if (memberIdx === 4) { // 諸葛亮: feather fan (glasses merged above)
      var fan = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.05, 10), mat(0xf4ecd8));
      fan.scale.z = 0.22; fan.position.set(0.72, 1.15, 0.25); fan.rotation.z = -0.5; g.add(fan);
    }
    if (memberIdx === 5) { // Marcus: laptop (1 merged mesh) + gold halo
      var laptop = mergedBoxes([
        [0.78, 0.05, 0.55, 0x2a2f36, 0, 0, 0],
        [0.78, 0.55, 0.04, 0x0d2138, 0, 0.3, -0.28, 0.5, 0, 0],
        [0.34, 0.045, 0.02, 0x37e08b, -0.1, 0.44, -0.2, 0.5, 0, 0],
        [0.56, 0.045, 0.02, 0x6fc3ff, 0.02, 0.34, -0.24, 0.5, 0, 0],
        [0.34, 0.045, 0.02, 0x37e08b, -0.1, 0.24, -0.28, 0.5, 0, 0],
        [0.56, 0.045, 0.02, 0x6fc3ff, 0.02, 0.14, -0.32, 0.5, 0, 0],
      ]);
      laptop.position.set(0, 1.18, 0.52); laptop.rotation.x = -0.35; g.add(laptop);
      var halo = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.035, 6, 28),
        new THREE.MeshBasicMaterial({ color: 0xffd75e, transparent: true, opacity: 0.75 }));
      halo.rotation.x = Math.PI / 2; halo.position.y = 0.09; g.add(halo);
      g.userData.aura = halo;
    }
    g.userData.armL = armL; g.userData.armR = armR;
    g.userData.animeParts = P.length;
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
    // Realistic HK detailing: grille, bumpers, mirrors, door seams, plates, exhaust
    box(1.5, 0.3, 0.08, 0x22262c, 0, 0.62, 2.18, g);                       // grille
    box(2.06, 0.3, 0.22, 0x2c343c, 0, 0.34, 2.18, g);                      // front bumper
    box(2.06, 0.3, 0.22, 0x2c343c, 0, 0.34, -2.18, g);                     // rear bumper
    [-1, 1].forEach(function (s) {
      box(0.34, 0.2, 0.1, 0x22262c, s * 1.06, 1.28, 0.82, g);              // mirrors
      box(0.05, 0.62, 0.05, 0x14181e, s * 1.01, 0.78, 0.55, g);            // door seams
      box(0.05, 0.62, 0.05, 0x14181e, s * 1.01, 0.78, -0.85, g);
      box(0.04, 0.07, 0.42, 0xd8dee2, s * 1.02, 0.98, 0.28, g);            // door handles
      box(0.04, 0.07, 0.42, 0xd8dee2, s * 1.02, 0.98, -1.1, g);
      var archF = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.09, 6, 12, Math.PI), mat(0x22262c));
      archF.position.set(s * 0.98, 0.42, 1.38); archF.rotation.y = Math.PI / 2; g.add(archF);
      var archR = archF.clone(); archR.position.z = -1.38; g.add(archR);
    });
    var plateNo = ['AB 1234', 'CD 5678', 'EF 9012', 'GH 3456'][car.id % 4];
    [[2.31, 0], [-2.31, Math.PI]].forEach(function (pl) {                  // HK licence plates (white front / yellow rear)
      var plate = tcSign(0.92, 0.3, pl[0] > 0 ? '#f6f2e4' : '#f2c618', '#14161a', [plateNo], '#14161a');
      plate.position.set(0, 0.52, pl[0]); plate.rotation.y = pl[1]; g.add(plate);
    });
    var exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 8), mat(0x8a97a4));
    exhaust.rotation.x = Math.PI / 2; exhaust.position.set(0.68, 0.24, -2.28); g.add(exhaust);
    if (car.color === 0xe74c3c) { // HK urban red taxi: silver roof, roof sign, door livery
      box(1.9, 0.14, 2.26, 0xd8dee2, 0, 1.7, -0.18, g);                    // silver roof
      box(0.95, 0.34, 0.4, 0xf6f2e4, 0, 1.95, -0.18, g,
        new THREE.MeshLambertMaterial({ color: 0xf6f2e4, emissive: 0xffe9b0, emissiveIntensity: 0.55 }));
      var taxiTag = textSprite('的士 TAXI', 0.42, 'rgba(160,30,30,0.9)');
      taxiTag.position.set(0, 2.55, -0.18); g.add(taxiTag);
      [-1, 1].forEach(function (s) {
        var doorSign = tcSign(1.5, 0.62, '#f6f2e4', '#a81e1e', ['的士', 'TAXI · 5座']);
        doorSign.position.set(s * 1.03, 0.82, -0.15); doorSign.rotation.y = s * Math.PI / 2; g.add(doorSign);
        box(0.04, 0.2, 4.0, 0xf6f2e4, s * 1.02, 0.42, 0, g);               // white side stripe
      });
    }
    g.position.set(car.x, 0, car.z); g.rotation.y = car.ry;
    scene.add(g);
    carMeshes[car.id] = { group: g, driver: car.driver || null, tx: car.x, tz: car.z, try_: car.ry };
  }


  // ---------- Realism upgrade: Hong Kong streetscape ----------
  // Marcus design note: style over size — every prop is a recognisable HK cue
  // (red taxis, green minibuses, tram, tactile paving, TC signage, banyans).
  var crowdParts = null, crowdWalkers = [], trafficVehicles = [], tramGroup = null,
      trafficLights = [], birds = [], clouds = [], junkBoat = null, buoys = [],
      scaffoldLights = [], daiPaiFlames = [], steamPuffs = [], chefArms = [],
      softeeNotes = [], softeeVan = null, clockHands = [],
      winterBulbs = [], winterBeams = [], winterSnow = null,
      winterStar = null, winterSantaArm = null,
      tramStops = [], tramBell = null, tramAudio = null, tramBoardTimer = 0;

  function signPlane(w, h, draw) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: canvasTex(256, Math.round(256 * h / w), draw), side: THREE.DoubleSide }));
    return m;
  }
  function tcSign(w, h, bg, fg, lines, border) {
    return signPlane(w, h, function (g, W, H) {
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      if (border) { g.strokeStyle = border; g.lineWidth = 8; g.strokeRect(5, 5, W - 10, H - 10); }
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      var fs = Math.min(H / (lines.length + 0.35), W / Math.max.apply(null, lines.map(function (s) { return s.length; })) * 1.55);
      g.font = 'bold ' + fs + 'px "PingFang TC","Microsoft JhengHei",sans-serif';
      lines.forEach(function (s, i) { g.fillText(s, W / 2, H * (i + 0.62) / (lines.length + 0.24), W - 18); });
    });
  }

  (function hkStreets() {
    // Asphalt texture overlay + HK road markings （雙黃線， 慢駛， 巴士站）
    var asphaltTex = canvasTex(256, 256, function (g) {
      g.fillStyle = '#363d45'; g.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 5200; i++) {
        g.fillStyle = ['#3d454f', '#31383f', '#454f59', '#2c333a'][(rnd() * 4) | 0];
        g.fillRect(rnd() * 256, rnd() * 256, 2, 2);
      }
      g.strokeStyle = 'rgba(20,24,28,.5)'; g.lineWidth = 2;
      for (var c = 0; c < 7; c++) { g.beginPath(); g.moveTo(rnd() * 256, rnd() * 256); g.lineTo(rnd() * 256, rnd() * 256); g.stroke(); }
    });
    asphaltTex.wrapS = asphaltTex.wrapT = THREE.RepeatWrapping; asphaltTex.repeat.set(30, 2);
    groundPlane(170, 9.4, new THREE.MeshLambertMaterial({ map: asphaltTex }), 0, 0.035, 26);
    // double yellow lines both kerbs (HK no-waiting)
    [22.1, 22.55, 29.45, 29.9].forEach(function (z) { box(170, 0.02, 0.18, 0xf2c618, 0, 0.06, z); });
    // painted road words 慢駛 SLOW + direction arrows (left-hand traffic)
    [-46, -18, 20, 48].forEach(function (x) {
      var slow = tcSign(5.4, 2.2, 'rgba(0,0,0,0)', 'rgba(245,242,232,.92)', ['慢駛 SLOW']);
      slow.material.transparent = true;
      slow.rotation.x = -Math.PI / 2; slow.rotation.z = Math.PI / 2;
      slow.position.set(x, 0.07, 23.9); scene.add(slow);
      var arrow = signPlane(2.2, 3.4, function (g, W, H) {
        g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(245,242,232,.92)';
        g.beginPath(); g.moveTo(W/2, 8); g.lineTo(W*0.82, H*0.42); g.lineTo(W*0.62, H*0.42);
        g.lineTo(W*0.62, H-8); g.lineTo(W*0.38, H-8); g.lineTo(W*0.38, H*0.42); g.lineTo(W*0.18, H*0.42);
        g.closePath(); g.fill();
      });
      arrow.material.transparent = true;
      arrow.rotation.x = -Math.PI / 2; arrow.rotation.z = Math.PI / 2;
      arrow.position.set(x + 7, 0.07, 28.1); scene.add(arrow);
    });
    // extra zebra crossings + tactile paving （盲人引路徑） yellow studded strips
    [-34, 34].forEach(function (cx) {
      for (var zx = -3.6; zx <= 3.6; zx += 1.2) box(0.8, 0.03, 7.6, 0xf5f2e8, cx + zx, 0.055, 26);
    });
    var tactileTex = canvasTex(128, 128, function (g) {
      g.fillStyle = '#e8b81e'; g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#c99a12';
      for (var y = 10; y < 128; y += 22) for (var x = 10; x < 128; x += 22) {
        g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
      }
    });
    tactileTex.wrapS = tactileTex.wrapT = THREE.RepeatWrapping; tactileTex.repeat.set(40, 1);
    groundPlane(150, 0.85, new THREE.MeshLambertMaterial({ map: tactileTex }), 0, 0.045, 36.4);
    groundPlane(150, 0.85, new THREE.MeshLambertMaterial({ map: tactileTex }), 0, 0.045, 18.6);
    // manhole covers + drainage grates
    for (var mx = -70; mx <= 70; mx += 17.5) {
      var mh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 14), mat(0x2c333a));
      mh.rotation.x = -Math.PI / 2; mh.position.set(mx, 0.06, 25 + (mx % 3)); scene.add(mh);
      box(1.6, 0.03, 0.5, 0x22282e, mx + 6, 0.06, 21.9);
    }
    // Green directional gantry signs (TC + English), HK highway style
    function gantry(x, lines) {
      var g = new THREE.Group(); g.position.set(x, 0, 26); scene.add(g);
      [-6.4, 6.4].forEach(function (px) {
        var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 7.6, 8), mat(0x8a97a4));
        pole.position.set(px, 3.8, 0); g.add(pole);
      });
      box(14.6, 0.35, 0.35, 0x8a97a4, 0, 7.5, 0, g);
      var sign = tcSign(10.5, 2.9, '#0a6e46', '#ffffff', lines, '#ffffff');
      sign.position.set(0, 5.9, 0.25); g.add(sign);
      var back = tcSign(10.5, 2.9, '#0a6e46', '#ffffff', lines.slice().reverse(), '#ffffff');
      back.position.set(0, 5.9, -0.25); back.rotation.y = Math.PI; g.add(back);
    }
    gantry(-26, ['中環  Central', '干諾道中  Connaught Rd C.']);
    gantry(27, ['尖沙咀  Tsim Sha Tsui', '紅磡海底隧道  Cross-Harbour Tunnel →']);
    // Street name plates (HK blue/white) on poles
    [['干諾道中', 'Connaught Road Central', -12, 20.6], ['民光街', 'Man Kwong Street', 12, 20.6],
     ['海濱長廊', 'Harbourfront Promenade', -20, 35.2], ['中環碼頭', 'Central Piers', 16, 35.2]].forEach(function (s) {
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.1, 6), mat(0x5a6a76));
      pole.position.set(s[2], 1.55, s[3]); scene.add(pole);
      var plate = tcSign(3.6, 1.05, '#14509e', '#ffffff', [s[0], s[1]], '#ffffff');
      plate.position.set(s[2], 2.9, s[3]); scene.add(plate);
    });
    // Traffic lights at main crossing (vehicle + pedestrian 綠公仔/紅公仔 style)
    [[-6.2, 21.2, 0], [6.2, 30.8, Math.PI], [-40.2, 21.2, 0], [40.2, 30.8, Math.PI]].forEach(function (p) {
      var g = new THREE.Group(); g.position.set(p[0], 0, p[1]); g.rotation.y = p[2]; scene.add(g);
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.6, 7), mat(0x2c343c));
      pole.position.y = 2.3; g.add(pole);
      box(2.6, 0.18, 0.18, 0x2c343c, 1.25, 4.55, 0, g);
      box(0.52, 1.35, 0.42, 0x16191d, 2.45, 3.85, 0, g);
      var lamps = {};
      [['red', 0xff2a1e, 4.28], ['amber', 0xffb400, 3.85], ['green', 0x22dd66, 3.42]].forEach(function (L) {
        var lamp = new THREE.Mesh(new THREE.CircleGeometry(0.155, 12),
          new THREE.MeshBasicMaterial({ color: 0x222222 }));
        lamp.position.set(2.45, L[2], 0.22); g.add(lamp);
        lamps[L[0]] = { mesh: lamp, on: L[1] };
      });
      // pedestrian signal box
      box(0.55, 0.8, 0.3, 0x16191d, 0, 2.7, 0.3, g);
      var ped = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.62),
        new THREE.MeshBasicMaterial({ color: 0xff2a1e }));
      ped.position.set(0, 2.7, 0.47); g.add(ped);
      trafficLights.push({ lamps: lamps, ped: ped });
    });
    // Bus stop + taxi stand
    function stopPole(x, z, title, sub, color) {
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.4, 6), mat(0x8a97a4));
      pole.position.set(x, 1.7, z); scene.add(pole);
      var sign = tcSign(1.9, 1.5, color, '#ffffff', [title, sub], '#ffffff');
      sign.position.set(x, 3.15, z); scene.add(sign);
    }
    stopPole(-16, 31.6, '巴士站', 'BUS STOP 15 · 25', '#c8102e');
    stopPole(18, 20.4, '巴士站', 'BUS STOP 4 · 7', '#c8102e');
    stopPole(-8, 20.4, '的士站', 'TAXI STAND', '#14509e');
    box(7, 0.04, 2.6, 0xf2c618, -16, 0.05, 29.6); // bus stop cage marking
    var cage = tcSign(6.4, 1.6, 'rgba(0,0,0,0)', 'rgba(242,198,24,.95)', ['巴士站 BUS STOP']);
    cage.material.transparent = true; cage.rotation.x = -Math.PI / 2; cage.rotation.z = Math.PI / 2;
    cage.position.set(-16, 0.08, 29.6); scene.add(cage);
    // MTR entrance 中環站 with red logo totem
    (function mtr() {
      var g = new THREE.Group(); g.position.set(-27, 0, 14); g.rotation.y = 0.35; scene.add(g);
      box(7.5, 0.4, 4.6, 0x3a4652, 0, 3.1, 0, g);
      [-3.4, 3.4].forEach(function (x) { box(0.4, 3.1, 0.4, 0x8a97a4, x, 1.55, 1.9, g); });
      box(7.5, 3, 0.35, 0x222e3a, 0, 1.5, -2.1, g);
      var sign = tcSign(6.8, 1.25, '#1a1a1a', '#ffffff', ['港鐵  中環站  Central Station'], '#e60012');
      sign.position.set(0, 3.95, 1.2); g.add(sign);
      var totem = box(0.9, 4.6, 0.9, 0xe60012, 5.2, 2.3, 1.6, g,
        new THREE.MeshLambertMaterial({ color: 0xe60012, emissive: 0xe60012, emissiveIntensity: 0.35 }));
      var mtrTxt = tcSign(0.85, 2.6, '#e60012', '#ffffff', ['港', '鐵']);
      mtrTxt.position.set(5.2, 2.7, 2.08); g.add(mtrTxt);
      for (var si = 0; si < 4; si++) box(5.6, 0.22, 0.8, 0x9aa6ae, 0, 0.12 + si * 0.24, 1.6 - si * 0.7, g);
    })();
    // Shopfronts with TC neon signs along tower podiums
    var shops = [['咖啡店', '#7a4a21'], ['便利店', '#0a7a4a'], ['書店', '#274a8f'], ['麵包店', '#c46a1e'],
                 ['藥房', '#0e7a8a'], ['茶餐廳', '#a81e3c'], ['花店', '#7a2a7a'], ['文具店', '#3c5a2a']];
    shops.forEach(function (s, i) {
      var x = -44 + i * 12.5, z = -2.5;
      if (Math.abs(x) < 17) return; // keep Main Tower frontage clear
      box(8.5, 3.4, 0.5, 0x2a3644, x, 1.7, z);
      var win = box(7.6, 2.1, 0.14, 0xffd9a0, x, 1.45, z + 0.3, scene,
        new THREE.MeshLambertMaterial({ color: 0xffe2ae, emissive: 0xffbe78, emissiveIntensity: 0.75 }));
      var sign = tcSign(5.6, 1.15, s[1], '#ffffff', [s[0]], '#ffd75e');
      sign.position.set(x, 3.95, z + 0.35); scene.add(sign);
      var awn = box(8.2, 0.14, 1.9, 0, x, 2.75, z + 1.1, scene, mat(i % 2 ? 0x1e6e52 : 0xa81e3c));
      awn.rotation.x = 0.32;
    });
    // Vertical neon signs on skyline edges (HK streetscape glow)
    [['酒店', 0xff4a7a, -58, -46], ['酒樓', 0xffb400, 57, -46], ['金行', 0xffd75e, -64, 118], ['藥房', 0x37e0c8, 62, 118]].forEach(function (s) {
      var sign = tcSign(2.2, 6.5, '#141a22', '#' + s[1].toString(16).padStart(6, '0'), s[0].split(''), '#ffd75e');
      sign.position.set(s[2], 13, s[3]); scene.add(sign);
    });
    // Street furniture: HK litter bins, recycling bins, bollards, bike rack + bicycles
    var binSpots = [];
    for (var bx = -66; bx <= 66; bx += 13.2) { if (Math.abs(bx) > 9) binSpots.push([bx, 37.6]); }
    var binInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.36, 1.05, 10), mat(0x3f6e4e), binSpots.length);
    var m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
    binSpots.forEach(function (p, i) { m4.compose(new THREE.Vector3(p[0], 0.53, p[1]), q0, one); binInst.setMatrixAt(i, m4); });
    scene.add(binInst);
    [[-30, 16.5], [30, 16.5]].forEach(function (p) {
      [0x2a6ec9, 0xf2c618, 0x8a5a2a].forEach(function (c, i) {
        box(0.85, 1.1, 0.85, c, p[0] + i * 1.05, 0.55, p[1]);
      });
      var rs = tcSign(3.2, 0.8, '#14532e', '#ffffff', ['回收箱 Recycling']);
      rs.position.set(p[0] + 1.05, 1.65, p[1] + 0.5); scene.add(rs);
    });
    var bolSpots = [];
    for (var ox = -60; ox <= 60; ox += 6) if (Math.abs(ox) > 8) bolSpots.push(ox);
    var bolInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.16, 0.85, 8), mat(0x33424f), bolSpots.length);
    bolSpots.forEach(function (x, i) { m4.compose(new THREE.Vector3(x, 0.43, 33.9), q0, one); bolInst.setMatrixAt(i, m4); });
    scene.add(bolInst);
    for (var bi = 0; bi < 4; bi++) { // bicycles at rack
      var bg = new THREE.Group(); bg.position.set(24 + bi * 1.15, 0, 15.5); bg.rotation.y = 0.12 * bi; scene.add(bg);
      [-0.55, 0.55].forEach(function (wx) {
        var wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 6, 16), mat(0x22262c));
        wheel.position.set(wx, 0.42, 0); bg.add(wheel);
      });
      var frame = box(1.15, 0.07, 0.07, [0xc0392b, 0x2470b4, 0x27ae60, 0xe67e22][bi], 0, 0.72, 0, bg);
      frame.rotation.z = 0.1;
      box(0.07, 0.55, 0.07, 0x8a97a4, 0.55, 0.75, 0, bg);
      box(0.5, 0.06, 0.06, 0x22262c, 0.55, 1.05, 0, bg);
      box(0.34, 0.07, 0.24, 0x22262c, -0.42, 0.98, 0, bg);
    }
  })();

  // Tramway 電車軌 + double-decker tram (ding ding) along the waterfront
  (function tramway() {
    groundPlane(170, 3.4, mat(0x4a5058), 0, 0.04, 33.6);
    [-0.75, 0.75].forEach(function (dz) { box(170, 0.07, 0.12, 0xc9d2da, 0, 0.09, 33.6 + dz); });
    for (var sx = -80; sx <= 80; sx += 4) box(0.5, 0.04, 2.2, 0x5d4a33, sx, 0.06, 33.6);
    for (var px = -72; px <= 72; px += 18) { // overhead wire poles + wires
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 6.4, 7), mat(0x2e6e4e));
      pole.position.set(px, 3.2, 31.6); scene.add(pole);
      box(0.14, 0.14, 2.6, 0x2e6e4e, px, 6.25, 32.8);
    }
    box(170, 0.035, 0.035, 0x22262c, 0, 6.18, 33.6);
    var tram = new THREE.Group(); scene.add(tram); tramGroup = tram;
    var tramGreen = mat(0x1e7a4a), creamM = mat(0xf2ead6);
    box(9.5, 1.5, 2.3, 0, 0, 1.25, 0, tram, tramGreen);
    var tramWin = glassMaterial(facadeTexture('#f6efdc', '#e4d9bc', 0.8, 10, 2, 'rgba(20,90,60,.85)'));
    var lower = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.45, 2.3), tramWin);
    lower.position.y = 2.7; tram.add(lower);
    var upper = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.4, 2.3), tramWin);
    upper.position.y = 4.15; tram.add(upper);
    box(9.9, 0.35, 2.6, 0, 0, 5.0, 0, tram, creamM);
    box(9.9, 0.5, 2.5, 0, 0, 0.42, 0, tram, mat(0x243028));
    var dest = tcSign(3.4, 0.85, '#10161e', '#ffd75e', ['跑馬地 Happy Valley']);
    dest.position.set(4.82, 3.45, 0); dest.rotation.y = Math.PI / 2; tram.add(dest);
    var dest2 = dest.clone(); dest2.position.x = -4.82; dest2.rotation.y = -Math.PI / 2; tram.add(dest2);
    var ad = tcSign(6.4, 1.15, '#a81e3c', '#ffffff', ['Sealc Park · 維港海濱']);
    ad.position.set(0, 1.3, 1.18); tram.add(ad);
    var ad2 = ad.clone(); ad2.position.z = -1.18; ad2.rotation.y = Math.PI; tram.add(ad2);
    [-3.2, 3.2].forEach(function (wx) {
      [-0.75, 0.75].forEach(function (wz) {
        var wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 12), mat(0x14161a));
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.42, wz); tram.add(wheel);
      });
    });
    var pant = box(0.1, 1.5, 0.1, 0x22262c, -1.5, 5.85, 0, tram); pant.rotation.z = 0.5;
    tram.position.set(-40, 0, 33.6);
    tram.userData = { x: -40, dir: 1, speed: 6.5, dwell: 0, atStop: '' };
    tramBell = textSprite('叮叮 Ding Ding', 0.72, 'rgba(14,107,58,0.92)');
    tramBell.position.set(0, 7.1, 0); tramBell.visible = false; tramBell.userData.noDeclutter = true; tram.add(tramBell);
    // Ding-ding bell: two metallic strikes, only after a user gesture (autoplay-safe)
    document.addEventListener('pointerdown', function unlockTramAudio() {
      try {
        if (!tramAudio) tramAudio = new (window.AudioContext || window.webkitAudioContext)();
        if (tramAudio.state === 'suspended') tramAudio.resume();
      } catch (e) { /* audio is decorative; never break the park */ }
    });
    // Island tram stops (HK style: narrow island, green shelter, green-white sign).
    // West->east geography matches the real Island line: Sai Ying Pun, Central, Causeway Bay.
    [{ x: -44, zh: '西營盤', en: 'Sai Ying Pun', no: '29W' },
     { x: 16, zh: '中環', en: 'Central', no: '47E' },
     { x: 56, zh: '銅鑼灣', en: 'Causeway Bay', no: '73E' }].forEach(function (s) {
      var g = new THREE.Group(); g.position.set(s.x, 0, 36.3); scene.add(g);
      box(9.5, 0.24, 2.3, 0xb9b2a4, 0, 0.12, 0, g);                 // raised island
      box(9.5, 0.06, 0.38, 0xe8b81e, 0, 0.27, -0.88, g);            // tactile yellow edge
      box(9.5, 0.05, 0.14, 0xf5f2e8, 0, 0.27, -0.55, g);            // white safety line
      [-4.2, -1.4, 1.4, 4.2].forEach(function (px) {
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.0, 7), mat(0x2e6e4e));
        post.position.set(px, 1.7, 0.85); g.add(post);
      });
      box(9.8, 0.16, 2.5, 0x1e7a4a, 0, 3.28, 0.15, g);              // green shelter roof
      box(9.8, 0.3, 0.1, 0xf2ead6, 0, 3.05, -1.05, g);              // cream fascia
      box(4.6, 0.12, 0.55, 0x8a6a44, -1.8, 0.78, 0.72, g);          // bench
      box(4.6, 0.5, 0.1, 0x8a6a44, -1.8, 0.5, 0.95, g);
      var sign = tcSign(3.9, 1.15, '#0e6b3a', '#ffffff',
        ['電車站 TRAM STOP ' + s.no, s.zh + ' ' + s.en]);
      sign.position.set(3.1, 2.45, 0.9); g.add(sign);
      // Live arrival board (canvas texture, redrawn from the tram's real position)
      var cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
      var tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
      var boardMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
      var board = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.75), boardMat);
      board.position.set(-3.4, 2.05, 0.92); g.add(board);
      box(3.66, 1.9, 0.08, 0x14202c, -3.4, 2.05, 0.88, g);
      tramStops.push({ x: s.x, zh: s.zh, en: s.en, cv: cv, tex: tex });
    });
    drawTramBoards();
  })();

  // Next-tram ETA from the tram's actual simulated position/direction (labelled 約).
  function tramEta(stopX) {
    if (!tramGroup) return { secs: 0, dir: 1, here: false };
    var tu = tramGroup.userData, END = 78;
    if (tu.dwell > 0 && Math.abs(tu.x - stopX) < 0.6) return { secs: 0, dir: tu.dir, here: true };
    var dist, arriveDir = tu.dir;
    if (tu.dir > 0) {
      if (stopX >= tu.x) dist = stopX - tu.x;
      else { dist = (END - tu.x) + (END - stopX); arriveDir = -1; }
    } else {
      if (stopX <= tu.x) dist = tu.x - stopX;
      else { dist = (tu.x + END) + (stopX + END); arriveDir = 1; }
    }
    return { secs: Math.max(1, Math.round(dist / tu.speed)), dir: arriveDir, here: false };
  }
  function drawTramBoards() {
    tramStops.forEach(function (s) {
      var g = s.cv.getContext('2d'), eta = tramEta(s.x);
      g.fillStyle = '#0b1a12'; g.fillRect(0, 0, 512, 256);
      g.strokeStyle = '#2fae62'; g.lineWidth = 6; g.strokeRect(4, 4, 504, 248);
      g.textAlign = 'center'; g.fillStyle = '#ffffff';
      g.font = 'bold 44px "PingFang TC","Microsoft JhengHei",sans-serif';
      g.fillText(s.zh + ' ' + s.en, 256, 58);
      g.fillStyle = '#ffd75e';
      g.font = 'bold 52px "PingFang TC","Microsoft JhengHei",sans-serif';
      g.fillText(eta.here ? '電車已到站' : '下班電車 約 ' + eta.secs + ' 秒', 256, 132);
      g.fillStyle = '#bfe8cf';
      g.font = '600 34px "PingFang TC","Microsoft JhengHei",sans-serif';
      g.fillText(eta.dir > 0 ? '東行往筲箕灣' : '西行往堅尼地城', 256, 188);
      g.fillStyle = '#8fd0a8';
      g.font = '600 28px "PingFang TC","Microsoft JhengHei",sans-serif';
      g.fillText('後門上車 · 前門落車付款 HK$3.30', 256, 232);
      s.tex.needsUpdate = true;
    });
  }
  function ringTramBell() {
    if (!tramAudio || tramAudio.state !== 'running') return;
    [0, 0.3].forEach(function (off) {
      [1567, 2093].forEach(function (freq, i) {
        var o = tramAudio.createOscillator(), gn = tramAudio.createGain();
        o.type = 'triangle'; o.frequency.value = freq;
        var t0 = tramAudio.currentTime + off;
        gn.gain.setValueAtTime(i ? 0.05 : 0.14, t0);
        gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
        o.connect(gn); gn.connect(tramAudio.destination);
        o.start(t0); o.stop(t0 + 0.6);
      });
    });
  }

  // Moving HK traffic: red taxis, green minibus, double-decker bus (left-hand traffic)
  function trafficVehicle(kind, color, laneZ, dir, x0, speed) {
    var g = new THREE.Group(); scene.add(g);
    var paint = new THREE.MeshLambertMaterial({ color: color, emissive: color, emissiveIntensity: 0.16 });
    var L = kind === 'bus' ? 10.5 : kind === 'minibus' ? 6.4 : 4.4;
    var H = kind === 'bus' ? 4.3 : kind === 'minibus' ? 2.7 : 1.55;
    box(L, H * 0.62, 2.25, 0, 0, 0.55 + H * 0.31, 0, g, paint);
    var winMat = new THREE.MeshLambertMaterial({ color: 0x1a2c42, emissive: 0x9fd0f2, emissiveIntensity: 0.4 });
    if (kind === 'taxi') {
      box(2.3, 0.68, 2.05, 0, -0.15, 1.62, 0, g, winMat);
      box(2.4, 0.13, 2.1, 0, -0.15, 2.02, 0, g, paint);
      box(0.95, 0.32, 0.4, 0xf6f2e4, -0.15, 2.26, 0, g);
      var tsign = tcSign(1.5, 0.55, '#a81e1e', '#ffffff', ['的士 TAXI']);
      tsign.position.set(-0.15, 2.72, 0); g.add(tsign);
      [-1.14, 1.14].forEach(function (z) { box(L * 0.92, 0.34, 0.04, 0xf6f2e4, 0, 0.95, z, g); });
    } else {
      var decks = kind === 'bus' ? 2 : 1;
      for (var d = 0; d < decks; d++) {
        box(L * 0.94, H * 0.26, 2.3, 0, 0, 1.35 + d * (H * 0.42), 0, g, winMat);
      }
      box(L * 0.98, 0.22, 2.35, 0, 0, 0.55 + H * 0.93, 0, g, mat(0xf2f4f6));
      var route = tcSign(2.6, 0.8, '#10161e', '#ffb400',
        [kind === 'bus' ? '15 中環' : '綠色小巴 專線']);
      route.position.set(L / 2 + 0.06, 1.9, 0); route.rotation.y = Math.PI / 2; g.add(route);
      var sideAd = tcSign(L * 0.62, 0.95, kind === 'bus' ? '#14509e' : '#0a7a4a', '#ffffff',
        [kind === 'bus' ? 'Sealc Park 維港專線' : '專線小巴 · 有落唔該']);
      sideAd.position.set(0, 1.05, 1.16); g.add(sideAd);
    }
    var wheels = [];
    [-L / 2 + 1, L / 2 - 1].forEach(function (wx) {
      [-1.02, 1.02].forEach(function (wz) {
        var wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.28, 12), mat(0x14161a));
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.46, wz); g.add(wheel);
        wheels.push(wheel);
      });
    });
    [-0.72, 0.72].forEach(function (z) {
      var hl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
      hl.position.set(L / 2 + 0.05, 0.95, z); g.add(hl);
      box(0.06, 0.2, 0.5, 0xff3322, -L / 2 - 0.03, 1.0, z, g, new THREE.MeshBasicMaterial({ color: 0xff4433 }));
    });
    // HK livery + realism details
    var plateTxt = kind === 'bus' ? 'NW 8888' : kind === 'minibus' ? 'MB 2026' : 'TX 1688';
    [[L / 2 + 0.08, Math.PI / 2, '#f6f2e4'], [-L / 2 - 0.08, -Math.PI / 2, '#f2c618']].forEach(function (pl) {
      var plate = tcSign(1.05, 0.34, pl[2], '#14161a', [plateTxt], '#14161a');
      plate.position.set(pl[0], 0.62, 0); plate.rotation.y = pl[1]; g.add(plate);
    });
    [-1, 1].forEach(function (s) {
      box(0.12, 0.5, 0.3, 0x22262c, L / 2 - 0.25, 2.15, s * 1.32, g);      // mirrors on arms
      box(0.5, 0.08, 0.08, 0x22262c, L / 2 - 0.45, 2.38, s * 1.18, g);
    });
    if (kind === 'minibus') { // HK green minibus: cream body, green roof + skirt, red stripe
      box(L * 0.99, 0.34, 2.32, 0x0a7a4a, 0, 2.62, 0, g);
      box(L * 0.99, 0.5, 2.32, 0x0a7a4a, 0, 0.72, 0, g);
      [-1.17, 1.17].forEach(function (z) { box(L * 0.96, 0.16, 0.04, 0xc8102e, 0, 1.28, z, g); });
      var mbSign = tcSign(2.2, 0.7, '#0a7a4a', '#ffffff', ['專線小巴', 'PUBLIC LIGHT BUS']);
      mbSign.position.set(0, 2.05, 1.18); g.add(mbSign);
    }
    if (kind === 'bus') { // Enviro500: window pillars both decks, doors, skirt, dest box (merged=1 draw)
      var bp=[];
      for(var px=-L/2+0.8;px<L/2-0.4;px+=1.15){[-1.16,1.16].forEach(function(z){bp.push([0.14,1.05,0.05,color,px,1.55,z]);bp.push([0.14,1.05,0.05,color,px,3.35,z]);});}
      bp.push([L*0.99,0.55,2.32,0x22262c,0,0.42,0]);            // black skirt
      bp.push([1.25,2.15,0.07,0x141c28,L/2-1.0,1.45,1.17]);     // front entrance door (glass)
      bp.push([0.06,2.15,0.09,0xf2f4f6,L/2-1.0,1.45,1.18]);    // door centre split
      bp.push([1.15,2.15,0.07,0x141c28,-L/2+1.6,1.45,1.17]);    // exit door
      bp.push([0.07,0.95,2.0,0x10161e,L/2+0.02,3.5,0]);         // upper front dest/window band
      bp.push([0.07,0.8,2.05,0x1a2c42,L/2+0.02,1.95,0]);        // windscreen
      g.add(mergedBoxes(bp));
      var destB=tcSign(2.4,0.62,'#10161e','#ffb400',['15 中環碼頭 Central Pier']);
      destB.position.set(L/2+0.09,2.75,0); destB.rotation.y=Math.PI/2; g.add(destB);
      // double-decker: staircase window, fleet stripe, upper-deck front window
      box(1.5, 2.9, 0.06, 0x1a2c42, L / 2 - 1.15, 2.35, 1.16, g,
        new THREE.MeshLambertMaterial({ color: 0x1a2c42, emissive: 0x9fd0f2, emissiveIntensity: 0.35 }));
      [-1.17, 1.17].forEach(function (z) { box(L * 0.97, 0.3, 0.04, 0x14509e, 0, 0.78, z, g); });
      var fleet = tcSign(3.4, 0.8, '#10161e', '#ffffff', ['城巴 Citybus · 15']);
      fleet.position.set(-L / 2 + 2.2, 3.35, 1.18); g.add(fleet);
    }
    if (kind === 'taxi') {
      box(2.3, 0.14, 2.12, 0xd8dee2, -0.15, 2.14, 0, g);
      [-1.16, 1.16].forEach(function (z) {
        var doorSign = tcSign(1.6, 0.66, '#f6f2e4', '#a81e1e', ['的士 TAXI', '5座']);
        doorSign.position.set(-0.15, 0.95, z); doorSign.rotation.y = z > 0 ? 0 : Math.PI; g.add(doorSign);
      });
    }
    g.position.set(x0, 0, laneZ);
    g.rotation.y = dir > 0 ? 0 : Math.PI;
    var idm = kind==='bus'?{a:0.8,b:1.5,T:1.6}:{a:2.2,b:2.5,T:1.0};
    trafficVehicles.push({ group:g, dir:dir, speed:speed, wheels:wheels, x:x0, kind:kind, L:L, laneZ:laneZ, v:speed*0.55, v0:speed, a:idm.a, b:idm.b, T:idm.T });
  }
  trafficVehicle('taxi', 0xd8261c, 28.2, 1, -60, 11);
  trafficVehicle('taxi', 0xd8261c, 23.8, -1, 30, 10);
  trafficVehicle('taxi', 0xd8261c, 28.2, 1, 55, 12.5);
  trafficVehicle('minibus', 0xf2f4f6, 23.8, -1, -25, 13);
  trafficVehicle('bus', 0xf2b705, 28.2, 1, -5, 8.5);
  trafficVehicle('bus', 0xd8261c, 23.8, -1, 68, 8);

  // Realistic trees: banyans with aerial roots, palms, planters, hedges, flower beds
  (function hkGreenery() {
    var trunkMat = mat(0x5d4a38), leafMats = [mat(0x2e6e3e), mat(0x38804a), mat(0x27603a)];
    function banyan(x, z, s) {
      var g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
      var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * s, 0.68 * s, 3.4 * s, 8), trunkMat);
      trunk.position.y = 1.7 * s; g.add(trunk);
      for (var r = 0; r < 7; r++) { // aerial roots
        var a = r / 7 * Math.PI * 2;
        var root = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.08 * s, 3.1 * s, 5), mat(0x6e5a44));
        root.position.set(Math.cos(a) * 1.5 * s, 1.55 * s, Math.sin(a) * 1.5 * s);
        root.rotation.z = Math.cos(a) * 0.16; root.rotation.x = -Math.sin(a) * 0.16;
        g.add(root);
      }
      for (var c = 0; c < 6; c++) {
        var blob = new THREE.Mesh(new THREE.SphereGeometry((1.7 + rnd() * 0.9) * s, 9, 7), leafMats[c % 3]);
        var ca = c / 6 * Math.PI * 2;
        blob.position.set(Math.cos(ca) * 1.7 * s, (4.1 + rnd() * 0.9) * s, Math.sin(ca) * 1.7 * s);
        blob.scale.y = 0.72; g.add(blob);
      }
      var top = new THREE.Mesh(new THREE.SphereGeometry(2.3 * s, 10, 8), leafMats[1]);
      top.position.y = 5.1 * s; top.scale.y = 0.68; g.add(top);
      blobShadow(g, 3.4 * s);
    }
    banyan(-52, 12, 1.15); banyan(52, 12, 1.05); banyan(-58, -12, 1.25); banyan(58, -12, 1.2);
    banyan(-24, 40.5, 0.9); banyan(24, 40.5, 0.95);
    function palm(x, z, lean) {
      var g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
      var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.26, 5.6, 7), mat(0x8a7a5e));
      trunk.position.y = 2.8; trunk.rotation.z = lean; g.add(trunk);
      var topX = -Math.sin(lean) * 5.6;
      for (var f = 0; f < 9; f++) {
        var a = f / 9 * Math.PI * 2;
        var frond = box(3.1, 0.07, 0.55, 0, topX + Math.cos(a) * 1.45, 5.75, Math.sin(a) * 1.45, g, leafMats[f % 3]);
        frond.rotation.y = -a; frond.rotation.z = Math.cos(a) * -0.42; frond.rotation.x = Math.sin(a) * 0.42;
      }
      for (var cn = 0; cn < 4; cn++) {
        var nut = new THREE.Mesh(new THREE.SphereGeometry(0.17, 7, 6), mat(0x6e5a2e));
        nut.position.set(topX + (rnd() - 0.5) * 0.6, 5.45, (rnd() - 0.5) * 0.6); g.add(nut);
      }
    }
    for (var px2 = -66; px2 <= 66; px2 += 16.5) if (Math.abs(px2) > 11) palm(px2, 41.8, (rnd() - 0.5) * 0.14);
    // planters with shrubs + flower beds (instanced)
    var planterSpots = [];
    for (var qx = -60; qx <= 60; qx += 15) if (Math.abs(qx) > 13) planterSpots.push([qx, 16.8]);
    var planterInst = new THREE.InstancedMesh(new THREE.BoxGeometry(4.6, 0.85, 1.5), mat(0x9a8d78), planterSpots.length);
    var shrubInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.72, 8, 6), mat(0xffffff), planterSpots.length * 4);
    var flowerInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 6, 5), mat(0xffffff), planterSpots.length * 14);
    var m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), col = new THREE.Color();
    planterSpots.forEach(function (p, i) {
      m4.compose(new THREE.Vector3(p[0], 0.43, p[1]), q0, new THREE.Vector3(1, 1, 1));
      planterInst.setMatrixAt(i, m4);
      for (var s2 = 0; s2 < 4; s2++) {
        m4.compose(new THREE.Vector3(p[0] - 1.65 + s2 * 1.1, 1.12, p[1] + (rnd() - 0.5) * 0.4), q0,
          new THREE.Vector3(1, 0.78, 1));
        shrubInst.setMatrixAt(i * 4 + s2, m4);
        col.setHSL(0.34, 0.5, 0.24 + rnd() * 0.14); shrubInst.setColorAt(i * 4 + s2, col);
      }
      for (var f2 = 0; f2 < 14; f2++) {
        m4.compose(new THREE.Vector3(p[0] - 2 + rnd() * 4, 1.35 + rnd() * 0.3, p[1] + (rnd() - 0.5) * 0.9), q0,
          new THREE.Vector3(1, 1, 1));
        flowerInst.setMatrixAt(i * 14 + f2, m4);
        col.setHSL([0.96, 0.13, 0.78, 0.0][f2 % 4], 0.85, 0.62); flowerInst.setColorAt(i * 14 + f2, col);
      }
    });
    scene.add(planterInst); scene.add(shrubInst); scene.add(flowerInst);
    // trimmed hedges flanking plaza paths
    [-9.5, 9.5].forEach(function (x) {
      for (var hz = -2; hz <= 18; hz += 5.2) {
        var hedge = box(1.5, 1.05, 4.6, 0, x, 0.53, hz, scene, leafMats[0]);
        var htop = box(1.62, 0.3, 4.7, 0, x, 1.12, hz, scene, leafMats[1]);
      }
    });
  })();

  // Crowd: instanced HK pedestrians strolling promenade/plaza (varied clothes, bobbing)
  (function crowd() {
    var N = 40;
    var partDefs = [
      { geo: new THREE.BoxGeometry(0.78, 1.0, 0.44), y: 1.32 },        // torso
      { geo: new THREE.SphereGeometry(0.37, 10, 8), y: 2.18 },          // head
      { geo: new THREE.SphereGeometry(0.39, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), y: 2.26 }, // hair
      { geo: new THREE.BoxGeometry(0.62, 0.85, 0.4), y: 0.44 },         // legs
      { geo: new THREE.BoxGeometry(1.18, 0.72, 0.24), y: 1.34 },        // arms bar
    ];
    crowdParts = partDefs.map(function (d) {
      var inst = new THREE.InstancedMesh(d.geo, mat(0xffffff), N);
      inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(inst);
      return { inst: inst, y: d.y };
    });
    var tops = [0x2f6fb4, 0xe74c3c, 0x27ae60, 0xf2f4f6, 0x2d3436, 0xe67e22, 0x9b59b6, 0x1abc9c, 0xf1c40f, 0xfd79a8];
    var skins = [0xf2c79b, 0xf7d3ae, 0xe8b088, 0xc68642, 0xffe0bd];
    var hairs = [0x1a1a1a, 0x2c1c10, 0x4a2c14, 0x111111, 0x6e5a44];
    var col = new THREE.Color();
    for (var i = 0; i < N; i++) {
      var lane = i % 3;
      var w = {
        x: -72 + rnd() * 144,
        z: lane === 0 ? 39.6 + rnd() * 2.4 : lane === 1 ? 13 + rnd() * 4 : -3 + rnd() * 6,
        dir: rnd() > 0.5 ? 1 : -1,
        speed: 1.1 + rnd() * 1.3,
        phase: rnd() * 6.28,
        scale: 0.92 + rnd() * 0.16,
        still: i % 9 === 0, cross: i >= 32, crossX: (i%2?34:0)+(rnd()-0.5)*3, side: i%2?1:-1, wait: rnd()*4,
      };
      if (w.still) { w.z = 42.6; w.dir = 0; } if (w.cross) { w.x=w.crossX; w.z=w.side>0?32.6:19.4; w.dir=0; w.still=false; }
      crowdWalkers.push(w);
      col.setHex(tops[i % tops.length]); crowdParts[0].inst.setColorAt(i, col);
      col.setHex(skins[i % skins.length]); crowdParts[1].inst.setColorAt(i, col);
      col.setHex(hairs[i % hairs.length]); crowdParts[2].inst.setColorAt(i, col);
      col.setHSL(0.6, 0.25, 0.14 + rnd() * 0.3); crowdParts[3].inst.setColorAt(i, col);
      col.setHex(tops[i % tops.length]); crowdParts[4].inst.setColorAt(i, col);
    }
    crowdParts.forEach(function (p) { if (p.inst.instanceColor) p.inst.instanceColor.needsUpdate = true; });
  })();

  // Harbour life: junk boat 紅帆船， buoys, reflection streaks under towers
  (function harbourLife() {
    var junk = new THREE.Group(); junk.position.set(-34, 0, 88); junk.rotation.y = 0.7;
    scene.add(junk); junkBoat = junk;
    // GG OASA 10:47: junk static boxes merged (hull/cabin/battens 10 -> 1)
    var junkParts = [[3.6,1.1,11,0x5d3a22,0,0.55,0,0,0,0],[3.0,1.1,4.2,0x7a4a2a,0,1.55,-2.6,0,0,0]];
    [-1.6, 2.2].forEach(function (mz, mi) {
      var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 8.5, 6), mat(0x4a3421));
      mast.position.set(0, 5.2, mz); junk.add(mast);
      var sail = new THREE.Mesh(new THREE.CircleGeometry(3.1, 3),
        new THREE.MeshLambertMaterial({ color: 0xb81e2e, side: THREE.DoubleSide, emissive: 0x5e0f18, emissiveIntensity: 0.4 }));
      sail.position.set(0.15, 5.6, mz + 1.15); sail.rotation.y = Math.PI / 2; sail.rotation.z = 0.5;
      sail.scale.set(1, 1.25, 1); junk.add(sail);
      for (var bat = 0; bat < 4; bat++) {
        junkParts.push([0.05, 0.07, 4.4 - bat * 0.8, 0x3a2818, 0.18, 3.6 + bat * 1.35, mz + 1.15, 0, 0, 0]);
      }
    });
    junk.add(mergedBoxes(junkParts));
    var junkTag = textSprite('紅帆船', 0.8, 'rgba(120,20,30,0.88)');
    junkTag.position.set(0, 10.6, 0); junk.add(junkTag);
    for (var bi = 0; bi < 6; bi++) {
      var buoy = new THREE.Group();
      buoy.position.set(-62 + bi * 24, 0, 58 + (bi % 2) * 34);
      var bb = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 0.9, 9), mat(bi % 2 ? 0xe8641e : 0x1e9e52));
      bb.position.y = 0.25; buoy.add(bb);
      var bl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe2ae }));
      bl.position.y = 0.95; buoy.add(bl);
      scene.add(buoy); buoys.push(buoy);
    }
    // shimmering reflection streaks (additive) under towers + Main Tower
    var reflTex = canvasTex(64, 256, function (g) {
      var gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, 'rgba(255,210,150,.85)'); gr.addColorStop(1, 'rgba(255,210,150,0)');
      g.fillStyle = gr;
      for (var i = 0; i < 130; i++) g.fillRect(6 + rnd() * 52, rnd() * 256, 2 + rnd() * 9, 3);
    });
    [-38, -19, 0, 19, 38].forEach(function (x) {
      var refl = new THREE.Mesh(new THREE.PlaneGeometry(7, 34),
        new THREE.MeshBasicMaterial({ map: reflTex, transparent: true, opacity: 0.34,
          blending: THREE.AdditiveBlending, depthWrite: false }));
      refl.rotation.x = -Math.PI / 2; refl.position.set(x, -0.16, 62); scene.add(refl);
    });
  })();

  // Bamboo scaffolding 竹棚 + green safety netting — Hong Kong's signature
  // construction look: lashed bamboo poles, diagonal braces, work platforms,
  // hoarding with bilingual site boards, blinking amber warning lights.
  (function bambooScaffolding() {
    var netTex = canvasTex(128, 128, function (g) {
      g.clearRect(0, 0, 128, 128);
      g.strokeStyle = 'rgba(52,96,72,.85)'; g.lineWidth = 3;
      for (var i = 0; i <= 128; i += 16) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke();
        g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke();
      }
      g.fillStyle = 'rgba(70,110,88,.16)'; g.fillRect(0, 0, 128, 128);
    });
    netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping;
    function scaffoldBuilding(cx, cz, w, d, h, faceDir, label) {
      var g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
      // building behind the scaffold (weathered facade, some lit windows)
      var body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
        new THREE.MeshLambertMaterial({ map: facadeTexture('#8d99a4', '#5c686f', 0.10, 7, 16, 'rgba(220,228,235,.5)') }));
      body.position.y = h / 2; g.add(body);
      box(w + 0.5, 0.7, d + 0.5, 0x6d777d, 0, h + 0.3, 0, g); // parapet
      // bamboo poles: instanced thin boxes (verticals, ledgers, diagonals)
      var poles = [];
      var fx = w / 2 + 1.1, fz = faceDir * (d / 2 + 1.1), step = 2.2, lift = 2.6;
      for (var x = -fx; x <= fx + 0.01; x += step)
        poles.push([x, h / 2, fz, 0, 0, 0, h]);                       // front verticals
      for (var z = -d / 2; z <= d / 2 + 0.01; z += step) {
        poles.push([-fx, h / 2, z, 0, 0, 0, h]);                      // side verticals
        poles.push([fx, h / 2, z, 0, 0, 0, h]);
      }
      for (var y = lift; y <= h + 0.01; y += lift) {
        poles.push([0, y, fz, 0, 0, Math.PI / 2, w + 2.2]);          // front ledgers
        poles.push([-fx, y, 0, Math.PI / 2, 0, 0, d + 2.2]);         // side ledgers
        poles.push([fx, y, 0, Math.PI / 2, 0, 0, d + 2.2]);
      }
      for (var bx = -fx; bx < fx - step; bx += step * 2)             // diagonal braces
        for (var by = lift; by < h - lift; by += lift * 2)
          poles.push([bx + step, by + lift, fz, 0, 0, Math.atan2(step * 2, lift * 2),
            Math.sqrt(step * step * 4 + lift * lift * 4)]);
      var inst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 1, 0.14),
        mat(0xc8a86a), poles.length);
      var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(),
          e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
      poles.forEach(function (p, i) {
        e.set(p[3], p[4], p[5]); q.setFromEuler(e);
        v.set(p[0], p[1], p[2]); s.set(1, p[6], 1);
        m4.compose(v, q, s); inst.setMatrixAt(i, m4);
      });
      g.add(inst);
      // green safety netting on front + sides (semi-transparent mesh)
      function net(nw, nh, nx, ny, nz, ry) {
        var t = netTex.clone(); t.needsUpdate = true;
        t.repeat.set(Math.round(nw / 2), Math.round(nh / 2));
        var m = new THREE.Mesh(new THREE.PlaneGeometry(nw, nh),
          new THREE.MeshLambertMaterial({ map: t, transparent: true, opacity: 0.62,
            side: THREE.DoubleSide, depthWrite: false }));
        m.position.set(nx, ny, nz); m.rotation.y = ry; g.add(m);
      }
      net(w + 2.2, h, 0, h / 2, fz + faceDir * 0.16, faceDir > 0 ? 0 : Math.PI);
      net(d + 2.2, h, -fx - 0.16, h / 2, 0, -Math.PI / 2);
      net(d + 2.2, h, fx + 0.16, h / 2, 0, Math.PI / 2);
      // work platforms + two workers in hard hats / hi-vis
      [0.38, 0.68].forEach(function (frac, pi) {
        var py = h * frac;
        box(w + 2.0, 0.14, 1.0, 0xa8895c, 0, py, fz - faceDir * 0.4, g);
        var wx = (pi ? 1 : -1) * w * 0.26, wz = fz - faceDir * 0.4;
        box(0.52, 0.85, 0.34, 0xd8e021, wx, py + 0.95, wz, g);       // hi-vis torso
        box(0.44, 0.62, 0.3, 0x33404e, wx, py + 0.38, wz, g);        // legs
        var head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mat(0xe8b48c));
        head.position.set(wx, py + 1.58, wz); g.add(head);
        var hat = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
          mat(0xf2c618));
        hat.position.set(wx, py + 1.64, wz); g.add(hat);             // yellow hard hat
      });
      // site hoarding + bilingual boards + amber warning lights
      var hz = faceDir * (d / 2 + 3.4);
      box(w + 6, 2.4, 0.18, 0x1d5c46, 0, 1.2, hz, g);
      [-1, 1].forEach(function (sd) { box(0.18, 2.4, 3.4, 0x1d5c46, sd * (w / 2 + 3), 1.2, hz - faceDir * 1.7, g); });
      var board = tcSign(7.5, 1.7, '#f4f6f4', '#14532d',
        ['工程進行中', 'Construction in Progress'], '#14532d');
      board.position.set(-w * 0.18, 1.25, hz + faceDir * 0.12);
      if (faceDir < 0) board.rotation.y = Math.PI;
      g.add(board);
      var permit = tcSign(4.6, 1.7, '#ffffff', '#22262c',
        [label, '承建商 Contractor: Sealc Construction'], '#c8102e');
      permit.position.set(w * 0.3, 1.25, hz + faceDir * 0.12);
      if (faceDir < 0) permit.rotation.y = Math.PI;
      g.add(permit);
      for (var lx = -w / 2 - 2; lx <= w / 2 + 2; lx += 4.4) {
        var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xffa018 }));
        lamp.position.set(lx, 2.62, hz); g.add(lamp);
        scaffoldLights.push(lamp);
      }
    }
    scaffoldBuilding(-72, -42, 16, 12, 31, 1, '中環大廈外牆維修');
    scaffoldBuilding(74, 120, 15, 11, 27, -1, '尖沙咀大廈翻新工程');
  })();

  // Dai pai dong 大牌檔 strip (Stanley Street, Central style) — reference:
  // green-painted steel kitchen (1950s Urban Council green), foldable panels,
  // canvas cover on stands, folding tables + red plastic stools spilling into
  // the street, wok over open flame （鑊氣）, handwritten menu strips, shared
  // tables. Sources: en.wikipedia.org/wiki/Dai_pai_dong; cantoneseguy.com
  // dai pai dong history (green tin roof, folding frame, plastic stools).
  (function daiPaiDong() {
    var steamTex = canvasTex(64, 64, function (g) {
      var gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      gr.addColorStop(0, 'rgba(255,255,255,.85)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    });
    var awningTex = canvasTex(128, 128, function (g) {
      for (var i = 0; i < 8; i++) {
        g.fillStyle = i % 2 ? '#e8e2d2' : '#1e6e52';
        g.fillRect(i * 16, 0, 16, 128);
      }
      g.fillStyle = 'rgba(90,80,60,.18)'; g.fillRect(0, 90, 128, 38); // grime
    });
    awningTex.wrapS = awningTex.wrapT = THREE.RepeatWrapping;
    var GREEN = 0x17573c, GREEN_D = 0x0f4029, RED = 0xd8261c;
    function stool(parent, x, z, ry) {
      var s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry || 0;
      parent.add(s);
      box(0.46, 0.07, 0.46, RED, 0, 0.47, 0, s);
      [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(function (p) {
        box(0.07, 0.47, 0.07, 0xb01e16, p[0], 0.23, p[1], s);
      });
      return s;
    }
    function diner(parent, x, z, ry, shirt) {
      var d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = ry;
      parent.add(d);
      stool(d, 0, 0, 0);
      box(0.44, 0.62, 0.3, shirt, 0, 0.86, -0.04, d);              // torso
      var head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), mat(0xe8b48c));
      head.position.set(0, 1.38, 0); d.add(head);
      box(0.4, 0.14, 0.42, 0x2c2c30, 0, 1.52, -0.03, d);           // hair
      [-0.13, 0.13].forEach(function (lx) {
        box(0.15, 0.15, 0.5, 0x3a4450, lx, 0.52, 0.28, d);         // thighs
        box(0.14, 0.48, 0.14, 0x3a4450, lx, 0.26, 0.5, d);         // shins
        var arm = box(0.12, 0.12, 0.52, shirt, lx * 2.1, 0.98, 0.3, d);
        arm.rotation.x = 0.35;                                     // reaching to table
      });
    }
    function tableSet(parent, x, z, seedOff) {
      var t = new THREE.Group(); t.position.set(x, 0, z); parent.add(t);
      var top = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.06, 18),
        mat(0xe9e4d6));
      top.position.y = 0.78; t.add(top);                           // folding round table
      [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(function (p) {
        var leg = box(0.06, 0.8, 0.06, 0x6a737c, p[0], 0.39, p[1], t);
        leg.rotation.z = p[0] > 0 ? 0.18 : -0.18;
      });
      for (var bi = 0; bi < 4; bi++) {                             // enamel bowls + dishes
        var ba = bi * 1.7 + seedOff;
        var bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.09, 10),
          mat(bi % 2 ? 0xf4f1e8 : 0x2a5a9e));
        bowl.position.set(Math.cos(ba) * 0.48, 0.86, Math.sin(ba) * 0.48); t.add(bowl);
      }
      var plate = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.05, 14),
        mat(0xf4f1e8));
      plate.position.y = 0.84; t.add(plate);                       // shared 小炒 plate
      box(0.42, 0.09, 0.42, 0x8a5a2a, 0, 0.9, 0, t);               // stir-fry mound
      [-0.62, 0.58].forEach(function (bx) {                        // green beer bottles
        var bot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.34, 8),
          mat(0x1e6e3c, { emissive: 0x0a3018, emissiveIntensity: 0.5 }));
        bot.position.set(bx, 0.98, 0.3); t.add(bot);
        var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.14, 8),
          mat(0x1e6e3c));
        neck.position.set(bx, 1.2, 0.3); t.add(neck);
      });
      var shirts = [0xd8d3c8, 0x3c5a7a, 0x7a3c3c, 0x4a6e4a];
      for (var di = 0; di < 3; di++) {
        var da = di * 2.15 + seedOff;
        diner(t, Math.cos(da) * 1.25, Math.sin(da) * 1.25,
          Math.atan2(-Math.cos(da), -Math.sin(da)), shirts[(di + seedOff) % 4]);
      }
      stool(t, 1.35, 0.9, 0.6);                                    // spare stool
    }
    function stall(zc, name, dishes, seedOff) {
      var g = new THREE.Group();
      g.position.set(47, 0, zc); g.rotation.y = -Math.PI / 2;     // front faces -x street
      scene.add(g);
      // green tin kitchen body + sloped corrugated roof
      box(5.0, 2.5, 2.6, GREEN, 0, 1.25, 0, g);
      box(5.0, 0.9, 0.12, GREEN_D, 0, 0.45, 1.32, g);              // lower front panel
      var roof = box(5.5, 0.14, 3.3, 0, 0, 2.72, 0.25, g,
        new THREE.MeshLambertMaterial({ map: awningTex }));
      roof.rotation.x = 0.16;
      [-1, 1].forEach(function (sd) {                              // foldable side panels, open
        var panel = box(0.1, 2.3, 1.7, GREEN_D, sd * 2.85, 1.2, 1.5, g);
        panel.rotation.y = sd * 0.7;
      });
      // open kitchen counter with wok station + soup pot
      box(4.6, 0.12, 0.9, 0x8a97a4, 0, 1.06, 1.55, g);            // steel counter
      var burner = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.6, 0.95, 12),
        mat(0x3a3f45));
      burner.position.set(-1.3, 0.55, 1.9); g.add(burner);
      var wok = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.34, 0.3, 16),
        mat(0x1c1e22));
      wok.position.set(-1.3, 1.22, 1.9); g.add(wok);
      box(0.7, 0.06, 0.09, 0x1c1e22, -0.62, 1.3, 1.9, g);          // wok handle
      var flame = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.85, 12),
        new THREE.MeshBasicMaterial({ color: 0xff7a18, transparent: true, opacity: 0.75 }));
      flame.position.set(-1.3, 1.05, 1.9); g.add(flame);
      var flameIn = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 10),
        new THREE.MeshBasicMaterial({ color: 0xffd23e, transparent: true, opacity: 0.85 }));
      flameIn.position.set(-1.3, 1.02, 1.9); g.add(flameIn);
      daiPaiFlames.push({ outer: flame, inner: flameIn, phase: seedOff * 2.3 });
      var pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.8, 14),
        mat(0xb8c0c8));
      pot.position.set(1.15, 1.5, 1.55); g.add(pot);               // big soup pot
      var lid = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.08, 14),
        mat(0x9aa6ae));
      lid.position.set(1.15, 1.94, 1.55); lid.rotation.z = 0.14; g.add(lid);
      g.updateMatrixWorld(true);
      // steam puffs over wok + pot (world-space sprites, animated)
      [[-1.3, 1.9], [1.15, 1.55]].forEach(function (sp) {
        for (var pi = 0; pi < 3; pi++) {
          var puff = new THREE.Sprite(new THREE.SpriteMaterial({
            map: steamTex, transparent: true, opacity: 0.4, depthWrite: false }));
          puff.scale.set(0.9, 0.9, 1);
          var wp = new THREE.Vector3(sp[0], 1.7, sp[1]);
          g.localToWorld(wp);
          puff.position.copy(wp);
          scene.add(puff);
          steamPuffs.push({ sprite: puff, base: wp.clone(), phase: pi / 3 + seedOff * 0.37 });
        }
      });
      // chef in white vest tossing the wok
      var chef = new THREE.Group(); chef.position.set(-1.3, 0, 0.95); g.add(chef);
      box(0.46, 0.68, 0.32, 0xf0ece2, 0, 1.05, 0, chef);
      box(0.48, 0.5, 0.06, 0xd8d3c8, 0, 0.95, 0.19, chef);         // apron
      var chead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat(0xe8b48c));
      chead.position.y = 1.62; chef.add(chead);
      box(0.42, 0.16, 0.42, 0xf4f1e8, 0, 1.8, 0, chef);            // chef cap
      box(0.44, 0.75, 0.34, 0x2e343c, 0, 0.38, 0, chef);
      var armR = new THREE.Group(); armR.position.set(0.3, 1.3, 0.1); chef.add(armR);
      box(0.13, 0.13, 0.62, 0xe8b48c, 0, -0.05, 0.3, armR);
      chefArms.push({ arm: armR, phase: seedOff * 1.9 });
      var armL = box(0.13, 0.13, 0.55, 0xe8b48c, -0.34, 1.18, 0.32, chef);
      armL.rotation.x = 0.3;
      // gas cylinders, crates, stacked stools, bucket
      [-2.15, -1.72].forEach(function (gx) {
        var cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.85, 10),
          mat(0x5a6e62));
        cyl.position.set(gx, 0.43, 2.15); g.add(cyl);
        box(0.12, 0.14, 0.12, 0xc8a83a, gx, 0.93, 2.15, g);
      });
      [0x2a6ec9, 0xd86a1e, 0x2a6ec9].forEach(function (cc, ci) {
        box(0.72, 0.34, 0.52, cc, 2.25, 0.18 + ci * 0.36, 2.0, g);
      });
      for (var si2 = 0; si2 < 4; si2++)
        box(0.46, 0.09, 0.46, RED, 2.3, 0.5 + si2 * 0.13, 1.15, g); // stacked red stools
      var bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.45, 10),
        mat(0xc0392b));
      bucket.position.set(0.2, 0.23, 2.25); g.add(bucket);
      // name board + big-licence plaque + handwritten menu strips
      var board = tcSign(4.4, 1.0, '#0f4029', '#ffd75e', [name], '#ffd75e');
      board.position.set(0, 3.35, 1.05); g.add(board);
      var plaque = tcSign(1.15, 1.45, '#f4f1e8', '#22262c',
        ['大牌檔', '牌照', 'No.' + (17 + seedOff)], '#c8102e');
      plaque.position.set(2.05, 1.85, 1.38); g.add(plaque);
      var menu = signPlane(1.7, 2.0, function (c, W, H) {
        c.fillStyle = '#f6efdc'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#22262c'; c.textAlign = 'left'; c.textBaseline = 'middle';
        c.font = 'bold ' + Math.round(H / 9) + 'px "PingFang TC","Microsoft JhengHei",sans-serif';
        dishes.forEach(function (dish, di2) {
          c.fillText(dish, 14, H * (di2 + 0.7) / (dishes.length + 0.4), W - 24);
        });
      });
      menu.position.set(-2.0, 1.8, 1.38); g.add(menu);
      // canvas awning on four poles over the tables + bare bulbs
      var awn = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.6),
        new THREE.MeshLambertMaterial({ map: awningTex, side: THREE.DoubleSide }));
      awn.rotation.x = -Math.PI / 2 + 0.22;
      awn.position.set(0, 3.05, 3.6); g.add(awn);
      [[-2.6, 2.1], [2.6, 2.1], [-2.6, 5.2], [2.6, 5.2]].forEach(function (pp) {
        var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 6),
          mat(0x6a737c));
        pole.position.set(pp[0], 1.5, pp[1]); g.add(pole);
      });
      box(5.2, 0.03, 0.03, 0x22262c, 0, 2.78, 5.15, g);            // bulb wire
      for (var bu = -2.2; bu <= 2.2; bu += 1.1) {
        var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
        bulb.position.set(bu, 2.66, 5.15); g.add(bulb);
      }
      // folding tables spilling toward the street, shared by strangers
      tableSet(g, -1.55, 4.1, seedOff);
      tableSet(g, 1.65, 4.35, seedOff + 2);
    }
    stall(5, '榮記大排檔', ['干炒牛河 $58', '椒鹽鮮魷 $88', '豉汁炒蜆 $78', '小炒皇 $72'], 0);
    stall(11, '昌記小炒', ['咕嚕肉 $68', '椒鹽豬扒 $72', '蒜蓉炒菜心 $48', '老火湯 $28'], 1);
    stall(17, '明記粉麵', ['雲吞麵 $42', '牛腩撈麵 $52', '及第粥 $38', '凍檸茶 $18'], 2);
    // Stanley Street plate at the strip entrance
    var spPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 6),
      mat(0x5a6a76));
    spPole.position.set(41.8, 1.6, 1.6); scene.add(spPole);
    var spPlate = tcSign(4.1, 1.15, '#14509e', '#ffffff',
      ['士丹利街', 'Stanley Street'], '#ffffff');
    spPlate.position.set(41.8, 3.0, 1.6); spPlate.rotation.y = -Math.PI / 2;
    scene.add(spPlate);
  })();

  // ---------- Mobile Softee 富豪雪糕車 (parked by the Star Ferry pier) ----------
  // Reference: Localiiz/Wikipedia/SCMP — blue crown, red nose, boxy white body,
  // 「每日新鮮為你製造」, only four products, plays The Blue Danube, 14 vans since
  // 1970, usually spotted at Central/TST Star Ferry piers.
  (function mobileSoftee() {
    var g = new THREE.Group();
    g.position.set(-16, 0, 38.6); g.rotation.y = 0.06; scene.add(g);
    softeeVan = g;
    var WHITE = 0xf6f3ec, RED = 0xd8261c, BLUE = 0x1d4f9e;
    // boxy white body + blue crown roof band + red nose cab
    box(5.6, 2.3, 2.3, WHITE, -0.7, 1.75, 0, g);                    // serving body
    box(5.7, 0.55, 2.4, BLUE, -0.7, 3.05, 0, g);                     // blue crown
    box(5.7, 0.28, 2.42, RED, -0.7, 0.72, 0, g);                     // red skirt stripe
    box(1.7, 1.25, 2.2, RED, 2.85, 1.15, 0, g);                      // red nose / bonnet
    box(1.5, 0.95, 2.15, WHITE, 2.75, 2.2, 0, g);                    // cab upper
    box(0.08, 0.8, 1.9, 0x2a3d4d, 3.52, 2.25, 0, g);                 // windscreen
    box(1.3, 0.7, 0.06, 0x2a3d4d, 2.75, 2.25, 1.1, g);               // cab side glass
    box(0.25, 0.35, 2.3, 0xc9ced4, 3.78, 0.55, 0, g);                // chrome bumper
    [-0.72, 0.72].forEach(function (hz) {                            // round headlights
      var hl = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 12),
        new THREE.MeshBasicMaterial({ color: 0xffe9b0 }));
      hl.rotation.z = Math.PI / 2; hl.position.set(3.72, 1.25, hz); g.add(hl);
    });
    // wheels with white hubcaps
    [[-2.6, 1.12], [-2.6, -1.12], [2.7, 1.12], [2.7, -1.12]].forEach(function (wp) {
      var wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.3, 16), mat(0x1c1f24));
      wheel.rotation.x = Math.PI / 2; wheel.position.set(wp[0], 0.52, wp[1]); g.add(wheel);
      var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.32, 12), mat(0xe8e4da));
      hub.rotation.x = Math.PI / 2; hub.position.set(wp[0], 0.52, wp[1]); g.add(hub);
    });
    // serving hatch (harbour side, +z): dark opening, counter, soft-serve machine
    box(3.4, 1.25, 0.1, 0x24303c, -1.1, 2.05, 1.16, g);
    box(3.6, 0.12, 0.55, 0xd8dde2, -1.1, 1.38, 1.35, g);             // stainless counter
    box(0.85, 1.05, 0.5, 0xb9c2ca, -2.15, 2.0, 1.05, g);             // soft-serve machine
    box(0.6, 0.35, 0.08, 0x8fa0ae, -2.15, 2.42, 1.32, g);
    [-2.32, -2.15, -1.98].forEach(function (tx) {                     // three taps
      box(0.09, 0.22, 0.12, 0x3a4652, tx, 1.78, 1.32, g);
    });
    // cone stack + cup stack on the counter
    for (var ci = 0; ci < 5; ci++) {
      var cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8), mat(0xd9a45c));
      cone.rotation.x = Math.PI; cone.position.set(-0.9, 1.62 + ci * 0.09, 1.38); g.add(cone);
    }
    for (var ui = 0; ui < 4; ui++)
      box(0.24, 0.16, 0.24, ui % 2 ? 0xffffff : 0xf2c618, -0.35, 1.53 + ui * 0.15, 1.38, g);
    // vendor in white uniform + blue cap behind the hatch
    var vendor = new THREE.Group(); vendor.position.set(-0.2, 0, 0.55); g.add(vendor);
    box(0.52, 0.85, 0.34, 0xffffff, 0, 1.75, 0, vendor);
    box(0.34, 0.38, 0.34, 0xe8b48c, 0, 2.42, 0, vendor);
    box(0.42, 0.14, 0.42, BLUE, 0, 2.66, 0, vendor);
    box(0.42, 0.05, 0.3, BLUE, 0, 2.6, 0.32, vendor);
    var vArm = box(0.13, 0.13, 0.6, 0xe8b48c, 0.34, 1.95, 0.42, vendor);
    vArm.rotation.x = -0.35;
    // giant soft-serve cone on the blue crown (the landmark silhouette)
    var bigCone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.5, 12), mat(0xd9a45c));
    bigCone.rotation.x = Math.PI; bigCone.position.set(-2.6, 3.95, 0); g.add(bigCone);
    [[0.62, 4.72], [0.47, 5.08], [0.3, 5.38]].forEach(function (sw) {
      var swirl = new THREE.Mesh(new THREE.SphereGeometry(sw[0], 12, 10), mat(0xfff6e6));
      swirl.scale.y = 0.72; swirl.position.set(-2.6, sw[1], 0); g.add(swirl);
    });
    // roof speaker horn (Blue Danube) + music notes
    var horn = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.6, 10), mat(0xe8e4da));
    horn.rotation.z = -Math.PI / 2.4; horn.position.set(0.6, 3.55, 0); g.add(horn);
    var noteTex = canvasTex(64, 64, function (c2) {
      c2.clearRect(0, 0, 64, 64);
      c2.fillStyle = '#ffd75e'; c2.font = 'bold 46px sans-serif';
      c2.textAlign = 'center'; c2.textBaseline = 'middle';
      c2.fillText('\u266A', 32, 34);
    });
    for (var ni = 0; ni < 6; ni++) {
      var note = new THREE.Sprite(new THREE.SpriteMaterial({
        map: noteTex, transparent: true, opacity: 0, depthWrite: false }));
      note.position.set(0.9, 3.8, 0); g.add(note);
      softeeNotes.push({ sprite: note, base: new THREE.Vector3(0.9, 3.8, 0), phase: ni / 6 });
    }
    // side livery: 每日新鮮為你製造 + four-product menu board
    var livery = signPlane(4.6, 0.85, function (c3, W, H) {
      c3.fillStyle = '#f6f3ec'; c3.fillRect(0, 0, W, H);
      c3.fillStyle = '#d8261c'; c3.textAlign = 'center'; c3.textBaseline = 'middle';
      c3.font = 'bold ' + Math.round(H * 0.52) + 'px "PingFang TC","Microsoft JhengHei",sans-serif';
      c3.fillText('\u6BCF\u65E5\u65B0\u9BAE\u70BA\u4F60\u88FD\u9020', W / 2, H * 0.38, W - 16);
      c3.fillStyle = '#1d4f9e';
      c3.font = 'bold ' + Math.round(H * 0.3) + 'px sans-serif';
      c3.fillText('MOBILE SOFTEE', W / 2, H * 0.78, W - 16);
    });
    livery.position.set(-0.7, 1.05, 1.22); g.add(livery);
    var menuB = tcSign(1.35, 1.7, '#fdfaf2', '#24303c',
      ['\u9999\u6E2F\u96EA\u7CD5 $13', '\u9CF3\u867F\u9EA5\u5F53\u5E03 $16',
       '\u84EE\u82B1\u676F $10', '\u5927\u6876\u6A59\u5B50 $10'], '#d8261c');
    menuB.position.set(1.35, 1.95, 1.22); g.add(menuB);
    // queue of kids + parent on the promenade, cones in hand
    var kidCols = [0xe84a6f, 0x2a9ec9, 0xf2a618, 0x3fae6a];
    kidCols.forEach(function (kc, ki) {
      var kid = new THREE.Group();
      kid.position.set(-1.9 + ki * 0.85, 0, 3.1 + (ki % 2) * 0.35);
      kid.rotation.y = Math.PI + (ki - 1.5) * 0.14; g.add(kid);
      var kh = ki === 3 ? 1.55 : 1.05 + ki * 0.09;                  // last one is the parent
      box(0.36, kh * 0.52, 0.26, kc, 0, kh * 0.62, 0, kid);
      box(0.3, 0.32, 0.3, 0xe8b48c, 0, kh * 0.62 + kh * 0.26 + 0.17, 0, kid);
      box(0.32, 0.14, 0.32, 0x2c2c34, 0, kh * 0.62 + kh * 0.26 + 0.36, 0, kid);
      [-0.11, 0.11].forEach(function (lx) {
        box(0.13, kh * 0.38, 0.16, 0x3a4a63, lx, kh * 0.19, 0, kid);
      });
      if (ki < 2) {                                                  // first two already got cones
        var kc2 = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 8), mat(0xd9a45c));
        kc2.rotation.x = Math.PI; kc2.position.set(0.3, kh * 0.78, 0.22); kid.add(kc2);
        var scoop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), mat(0xfff6e6));
        scoop.position.set(0.3, kh * 0.78 + 0.2, 0.22); kid.add(scoop);
      }
    });
    blobShadow(g, 4.6, 0.04);
  })();

  // ---------- Tsim Sha Tsui Clock Tower 尖沙咀鐘樓 (TST waterfront) ----------
  // Reference: Avenue of Stars / Antiquities and Monuments Office + Wikipedia —
  // Former Kowloon-Canton Railway Clock Tower, completed 1915, red brick and
  // granite, Edwardian Classical Revival, 44 m + 7 m lightning rod, octagonal
  // domed belfry, white classical columns/cornices/scroll buttresses, declared
  // monument since 1990, beside the Star Ferry pier. Clock faces show real
  // Hong Kong time (hands driven in updateRealism).
  (function clockTower() {
    var g = new THREE.Group();
    g.position.set(-21, 0, 111); scene.add(g);
    var GRANITE = 0x9a958c, STONE = 0xe8e0cc, DARK = 0x2c343c;
    var brickTex = canvasTex(256, 256, function (c) {
      c.fillStyle = '#8e3b2c'; c.fillRect(0, 0, 256, 256);
      var bh = 16, bw = 52;
      for (var row = 0; row < 256 / bh; row++) {
        for (var colI = -1; colI < 256 / bw + 1; colI++) {
          var off = (row % 2) * bw / 2;
          c.fillStyle = ['#a04430', '#96402e', '#aa4a34', '#8a3828'][(row * 7 + colI + 8) % 4];
          c.fillRect(colI * bw + off + 2, row * bh + 2, bw - 4, bh - 4);
        }
      }
      c.fillStyle = 'rgba(232,224,204,.85)';
      for (var y2 = 0; y2 <= 256; y2 += bh) c.fillRect(0, y2 - 1, 256, 2);
    });
    brickTex.wrapS = brickTex.wrapT = THREE.RepeatWrapping;
    brickTex.repeat.set(2.2, 5);
    var brickMat = new THREE.MeshLambertMaterial({ map: brickTex });
    // stepped granite plinth + plaza
    box(11, 0.5, 11, 0xb9ac92, 0, 0.25, 0, g);
    box(8.6, 0.9, 8.6, GRANITE, 0, 0.85, 0, g);
    box(7.2, 1.6, 7.2, 0x8a857c, 0, 1.9, 0, g);                    // granite lower courses
    // red-brick square shaft (six storeys in reality, compressed to scene scale)
    box(5.4, 15.5, 5.4, 0, 0, 10.4, 0, g, brickMat);
    // white stone string courses + corner quoins + scroll buttresses
    [4.4, 8.2, 12.0, 15.6, 18.05].forEach(function (y) { box(5.85, 0.42, 5.85, STONE, 0, y, 0, g); });
    [[-2.72, -2.72], [2.72, -2.72], [-2.72, 2.72], [2.72, 2.72]].forEach(function (p) {
      box(0.55, 15.5, 0.55, STONE, p[0], 10.4, p[1], g);
      var but = box(0.8, 4.6, 0.8, STONE, p[0] * 1.28, 3.4, p[1] * 1.28, g);
      but.rotation.y = Math.PI / 4;
      var scroll = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.2, 7, 12), mat(STONE));
      scroll.position.set(p[0] * 1.3, 5.9, p[1] * 1.3); g.add(scroll);
    });
    // arched windows up the shaft, all four faces (warm lit at dusk)
    var winMat = new THREE.MeshLambertMaterial({ color: 0xffd9a0, emissive: 0xffbe78, emissiveIntensity: 0.8 });
    for (var f = 0; f < 4; f++) {
      var face = new THREE.Group(); face.rotation.y = f * Math.PI / 2; g.add(face);
      [5.9, 9.7, 13.5].forEach(function (y) {
        box(1.15, 2.3, 0.14, STONE, 0, y, 2.72, face);
        box(0.85, 2.0, 0.16, 0, 0, y, 2.74, face, winMat);
        var arch = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.14, 12, 1, false, 0, Math.PI), mat(STONE));
        arch.rotation.x = Math.PI / 2; arch.rotation.z = 0;
        arch.position.set(0, y + 1.15, 2.72); face.add(arch);
      });
      // arched doorway at base (harbour face gets the plaque below)
      box(1.7, 3.0, 0.16, STONE, 0, 3.6, 2.72, face);
      box(1.3, 2.7, 0.18, 0x3a2c20, 0, 3.45, 2.74, face);
    }
    // clock stage: wider stone-framed block, four working clock faces
    box(6.3, 3.4, 6.3, 0, 0, 19.9, 0, g, brickMat);
    box(6.9, 0.5, 6.9, STONE, 0, 21.85, 0, g);                     // cornice
    box(6.9, 0.45, 6.9, STONE, 0, 18.05, 0, g);
    var dialTex = canvasTex(256, 256, function (c) {
      c.fillStyle = '#f4ecd8'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill();
      c.strokeStyle = '#2c343c'; c.lineWidth = 10;
      c.beginPath(); c.arc(128, 128, 116, 0, 7); c.stroke();
      for (var i = 0; i < 60; i++) {
        var a = i / 60 * Math.PI * 2, big = i % 5 === 0;
        c.strokeStyle = '#2c343c'; c.lineWidth = big ? 9 : 3;
        c.beginPath();
        c.moveTo(128 + Math.sin(a) * (big ? 88 : 98), 128 - Math.cos(a) * (big ? 88 : 98));
        c.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108);
        c.stroke();
      }
    });
    for (var cf = 0; cf < 4; cf++) {
      var cface = new THREE.Group();
      cface.rotation.y = cf * Math.PI / 2; g.add(cface);
      var dial = new THREE.Mesh(new THREE.CircleGeometry(1.85, 28),
        new THREE.MeshBasicMaterial({ map: dialTex }));
      dial.position.set(0, 19.9, 3.18); cface.add(dial);
      var rim = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.14, 8, 28), mat(STONE));
      rim.position.set(0, 19.9, 3.18); cface.add(rim);
      var hourPivot = new THREE.Group(); hourPivot.position.set(0, 19.9, 3.3); cface.add(hourPivot);
      box(0.2, 1.05, 0.06, DARK, 0, 0.42, 0, hourPivot);
      var minPivot = new THREE.Group(); minPivot.position.set(0, 19.9, 3.36); cface.add(minPivot);
      box(0.13, 1.55, 0.06, DARK, 0, 0.62, 0, minPivot);
      var secPivot = new THREE.Group(); secPivot.position.set(0, 19.9, 3.42); cface.add(secPivot);
      box(0.05, 1.65, 0.04, 0xc0392b, 0, 0.55, 0, secPivot);
      var pin = new THREE.Mesh(new THREE.CircleGeometry(0.17, 12), mat(DARK));
      pin.position.set(0, 19.9, 3.46); cface.add(pin);
      clockHands.push({ hour: hourPivot, min: minPivot, sec: secPivot });
    }
    // octagonal domed belfry + lightning rod (7 m in reality)
    var belfry = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.85, 3.0, 8), brickMat);
    belfry.position.y = 23.6; belfry.rotation.y = Math.PI / 8; g.add(belfry);
    for (var bf = 0; bf < 8; bf++) {
      var ba = bf / 8 * Math.PI * 2 + Math.PI / 8;
      var bwin = box(0.7, 1.9, 0.12, 0, Math.sin(ba) * 2.62, 23.6, Math.cos(ba) * 2.62, g, winMat);
      bwin.rotation.y = ba;
      var colm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.0, 7), mat(STONE));
      colm.position.set(Math.sin(ba + Math.PI / 8) * 2.78, 23.6, Math.cos(ba + Math.PI / 8) * 2.78);
      g.add(colm);
    }
    box(6.0, 0.45, 6.0, STONE, 0, 25.3, 0, g);
    var dome = new THREE.Mesh(new THREE.SphereGeometry(2.7, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      mat(0x6e7a72));
    dome.position.y = 25.5; dome.scale.y = 0.95; g.add(dome);
    var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.07, 4.4, 6), mat(0xd8dee2));
    rod.position.y = 30.2; g.add(rod);
    var rodTip = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xffe2ae }));
    rodTip.position.y = 32.45; g.add(rodTip);
    // heritage plaque + name tag facing the harbour (-z)
    var plaque = tcSign(4.6, 1.5, '#24303c', '#f4ecd8',
      ['前九廣鐵路鐘樓', '1915 · 法定古蹟 Declared Monument'], '#c9a84c');
    plaque.position.set(0, 1.55, -4.42); plaque.rotation.y = Math.PI; g.add(plaque);
    var tag = textSprite('尖沙咀鐘樓', 0.95, 'rgba(120,44,28,0.9)', 'Clock Tower · 1915');
    tag.position.set(0, 34.6, 0); g.add(tag);
    // uplights at the plinth corners (mood-controlled glow)
    [[-4.6, -4.6], [4.6, -4.6], [-4.6, 4.6], [4.6, 4.6]].forEach(function (p) {
      box(0.5, 0.4, 0.5, DARK, p[0], 0.7, p[1], g);
      var up = new THREE.Mesh(new THREE.CircleGeometry(0.18, 10),
        new THREE.MeshBasicMaterial({ color: 0xffe2ae }));
      up.rotation.x = -Math.PI / 2; up.position.set(p[0], 0.92, p[1]); g.add(up);
    });
    // tourists on the plaza taking photos of the tower / harbour skyline
    [[-6.5, -7.5, 0xe84a6f], [5.8, -8.2, 0x2a9ec9], [-3.2, -9.0, 0xf2a618], [7.6, 5.5, 0x3fae6a]].forEach(function (tp) {
      var person = new THREE.Group();
      person.position.set(tp[0], 0, tp[1]);
      person.rotation.y = Math.atan2(-tp[0], -tp[1]);
      g.add(person);
      box(0.52, 0.85, 0.34, tp[2], 0, 1.05, 0, person);
      box(0.34, 0.38, 0.34, 0xe8b48c, 0, 1.72, 0, person);
      box(0.36, 0.16, 0.36, 0x2c2c34, 0, 1.96, 0, person);
      [-0.14, 0.14].forEach(function (lx) { box(0.17, 0.65, 0.2, 0x3a4a63, lx, 0.33, 0, person); });
      var armL = box(0.13, 0.13, 0.62, 0xe8b48c, -0.3, 1.5, 0.34, person); armL.rotation.x = -0.5;
      var armR = box(0.13, 0.13, 0.62, 0xe8b48c, 0.3, 1.5, 0.34, person); armR.rotation.x = -0.5;
      box(0.42, 0.26, 0.05, 0x16191d, 0, 1.68, 0.66, person);       // phone held up
    });
    blobShadow(g, 7.5, 0.04);
  })();

  // ---------- 香港冬日小鎮·中環 (Winter Town Central) ----------
  // Reference (verified 16 Dec 2026): HKTB「香港繽紛冬日巡禮」18 Nov 2026 –
  // 5 Jan 2027 — Statue Square north: 22 m outdoor Christmas tree (tallest
  // ever, colour-changing lights synced to the show), Santa post office;
  // south: European-style hot-air-balloon train station, 12 m classic steam
  // train puffing steam in time with the show; market wooden cabins,
  // 聖誕寄願站 postcards; nine Central landmarks (BOCHK, HSBC, Court of Final
  // Appeal, City Hall…) run a multimedia light show 19:00–23:00 every
  // 30 min, tree + town decorations change colour in sync. 幻彩詠香江 ended
  // 18 Nov 2026 after 22 years — this 光影巡禮 format replaces it, so the
  // park follows the current real show, not the retired one.
  (function winterTown() {
    var RED = 0xb81f24, CREAM = 0xf6ecd8, WOOD = 0x7a5230, WOOD_D = 0x5d3d22,
        PINE = 0x14532e, GOLD = 0xffd75e;
    var bulbPalette = [0xffd75e, 0xff5a5a, 0x6fc3ff, 0x7dffb0, 0xff9ae2];
    function bulbGroup() {
      var m = new THREE.MeshBasicMaterial({ color: 0xffd75e });
      winterBulbs.push({ material: m, phase: winterBulbs.length });
      return m;
    }
    // --- 22 m Christmas tree (west plaza = Statue Square north) ---
    var tree = new THREE.Group(); tree.position.set(-34, 0, 7); scene.add(tree);
    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 3.2, 10), mat(WOOD_D));
    trunk.position.y = 1.6; tree.add(trunk);
    box(7.6, 0.5, 7.6, 0x8f887a, 0, 0.25, 0, tree);                    // stone plinth
    var tiers = [[5.6, 6.4, 5.4], [4.7, 5.8, 8.6], [3.8, 5.2, 11.6], [2.9, 4.6, 14.4], [1.9, 4.0, 16.9]];
    tiers.forEach(function (tr, i) {
      var cone = new THREE.Mesh(new THREE.ConeGeometry(tr[0], tr[1], 18),
        mat(i % 2 ? 0x175c34 : PINE, { emissive: 0x0a2e18, emissiveIntensity: 0.55 }));
      cone.position.y = tr[2]; tree.add(cone);
    });
    // spiral garland bulbs (instanced, 5 colour groups cycling in sync)
    var bulbGeo = new THREE.SphereGeometry(0.17, 8, 6);
    for (var gi = 0; gi < 5; gi++) {
      var pts = [];
      for (var bi = gi; bi < 340; bi += 5) {
        var f = bi / 340, ang = f * Math.PI * 2 * 9;
        var r = 5.7 * (1 - f * 0.82), y = 2.9 + f * 16.4;
        pts.push([Math.cos(ang) * r, y, Math.sin(ang) * r]);
      }
      var inst = new THREE.InstancedMesh(bulbGeo, bulbGroup(), pts.length);
      var m4 = new THREE.Matrix4();
      pts.forEach(function (p, i) { m4.makeTranslation(p[0], p[1], p[2]); inst.setMatrixAt(i, m4); });
      tree.add(inst);
    }
    // ornaments + gold star topper (tree top = 22 m incl. star)
    for (var oi = 0; oi < 46; oi++) {
      var of = rnd(), oa = rnd() * Math.PI * 2, orad = 5.5 * (1 - of * 0.8);
      var orn = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8),
        mat([0xd8261c, 0xffd75e, 0xc0c8d0, 0x2a6ec9][oi % 4],
          { emissive: [0xd8261c, 0xffd75e, 0xc0c8d0, 0x2a6ec9][oi % 4], emissiveIntensity: 0.45 }));
      orn.position.set(Math.cos(oa) * orad, 3.4 + of * 15.2, Math.sin(oa) * orad);
      tree.add(orn);
    }
    var star = new THREE.Mesh(new THREE.OctahedronGeometry(1.05),
      new THREE.MeshBasicMaterial({ color: GOLD }));
    star.scale.set(1, 1.5, 0.32); star.position.y = 20.9; tree.add(star);
    winterStar = star;
    var starGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: canvasTex(128, 128, function (g) {
        var gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
        gr.addColorStop(0, 'rgba(255,215,94,.9)'); gr.addColorStop(1, 'rgba(255,215,94,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      }), transparent: true, depthWrite: false }));
    starGlow.scale.set(7, 7, 1); starGlow.position.y = 20.9; tree.add(starGlow);
    // gift boxes + low fence ring + name sign
    [[3.4, 2.6, 0xd8261c], [-3.8, 2.2, 0x2a6ec9], [2.6, -3.6, 0x27ae60], [-2.8, -3.4, 0x9b59b6]].forEach(function (gp) {
      box(1.3, 1.0, 1.3, gp[2], gp[0], 0.75, gp[1], tree);
      box(1.36, 0.22, 0.3, GOLD, gp[0], 1.3, gp[1], tree);
      box(0.3, 0.22, 1.36, GOLD, gp[0], 1.3, gp[1], tree);
    });
    for (var fi = 0; fi < 20; fi++) {
      var fa = fi / 20 * Math.PI * 2;
      box(0.14, 1.0, 0.14, WOOD_D, Math.cos(fa) * 7.4, 0.5, Math.sin(fa) * 7.4, tree);
    }
    var treeSign = tcSign(7.2, 1.5, '#14532e', '#ffffff',
      ['香港冬日小鎮 · 中環', '22米聖誕樹 · 18/11–5/1'], '#ffd75e');
    treeSign.position.set(0, 2.2, 8.6); tree.add(treeSign);
    blobShadow(tree, 8.5, 0.04);

    // --- Market wooden cabins + Santa post office (west plaza row) ---
    function cabin(x, z, ry, label, sub, roofColor) {
      var g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
      box(4.6, 2.7, 3.4, WOOD, 0, 1.35, 0, g);
      for (var pl = -2; pl <= 2; pl++) box(0.1, 2.7, 0.06, WOOD_D, pl * 0.92, 1.35, 1.72, g);
      var roofL = box(5.2, 0.16, 2.4, roofColor, 0, 3.35, 0.95, g); roofL.rotation.x = 0.62;
      var roofR = box(5.2, 0.16, 2.4, roofColor, 0, 3.35, -0.95, g); roofR.rotation.x = -0.62;
      box(5.2, 0.18, 0.5, 0xf4f8fc, 0, 3.95, 0, g);                    // snow ridge
      box(3.4, 1.15, 0.1, 0, 0, 1.55, 1.74, g,
        new THREE.MeshLambertMaterial({ color: 0xffe2ae, emissive: 0xffbe78, emissiveIntensity: 0.9 }));
      box(4.0, 0.14, 0.8, WOOD_D, 0, 0.92, 2.0, g);                    // counter
      var sign = tcSign(4.2, 0.95, '#7a1f1f', '#ffe9b0', [label, sub], '#ffd75e');
      sign.position.set(0, 3.05, 1.86); g.add(sign);
      for (var sb = 0; sb < 9; sb++) {                                  // eaves string bulbs
        var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), bulbGroup());
        bulb.position.set(-2.2 + sb * 0.55, 2.62 - Math.sin(sb / 8 * Math.PI) * 0.22, 1.95);
        g.add(bulb);
      }
      blobShadow(g, 3.6, 0.04);
      return g;
    }
    cabin(-44.5, 14.5, Math.PI / 2, '聖誕市集', '節日禮品 · 美食', RED);
    cabin(-44.5, 7.5, Math.PI / 2, '熱朱古力', 'Hot Chocolate', 0x1e6e52);
    cabin(-24.5, 16.8, Math.PI, '薑餅小屋', 'Gingerbread', 0x8a4a1e);
    var post = cabin(-23.5, 4.5, Math.PI / 2, '聖誕郵局', 'Santa Post Office', RED);
    box(0.85, 1.25, 0.85, RED, 3.4, 0.63, 2.4, post);                  // post box
    box(0.9, 0.16, 0.9, 0x8a1414, 3.4, 1.32, 2.4, post);
    var wish = tcSign(3.6, 1.7, '#fff6e0', '#a81e1e',
      ['聖誕寄願站', '寫明信片俾親友'], '#a81e1e');
    wish.position.set(-3.6, 1.5, 2.2); wish.rotation.y = 0.3; post.add(wish);
    // Santa figure greeting visitors by the post office
    var santa = new THREE.Group(); santa.position.set(1.9, 0, 3.1); santa.rotation.y = 0.5; post.add(santa);
    box(0.72, 0.95, 0.5, RED, 0, 1.05, 0, santa);
    box(0.74, 0.18, 0.52, 0xffffff, 0, 0.62, 0, santa);
    box(0.16, 0.95, 0.06, 0xffffff, 0, 1.05, 0.27, santa);
    box(0.44, 0.46, 0.44, 0xf2c79b, 0, 1.82, 0, santa);
    box(0.5, 0.55, 0.18, 0xffffff, 0, 1.55, 0.24, santa);               // beard
    var hat = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.7, 12), mat(RED));
    hat.position.set(0.06, 2.35, 0); hat.rotation.z = -0.35; santa.add(hat);
    box(0.52, 0.14, 0.52, 0xffffff, 0, 2.08, 0, santa);
    [-0.2, 0.2].forEach(function (lx) { box(0.24, 0.55, 0.3, RED, lx, 0.28, 0, santa); });
    var santaArm = box(0.18, 0.8, 0.18, RED, 0.52, 1.55, 0, santa);
    santaArm.rotation.z = -2.2; winterSantaArm = santaArm;             // waves (updateRealism)

    // --- Classic steam train + European station (east plaza = south square) ---
    var stn = new THREE.Group(); stn.position.set(31, 0, 6.5); scene.add(stn);
    box(17, 0.35, 5.6, 0x9a958c, 0, 0.18, 2.6, stn);                   // platform
    box(17, 0.1, 0.5, 0xf2c618, 0, 0.4, 0.15, stn);                    // platform edge line
    [-7.5, -2.5, 2.5, 7.5].forEach(function (px) {
      var post2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.6, 8), mat(0x5a6a76));
      post2.position.set(px, 2.3, 4.6); stn.add(post2);
    });
    var canopy = box(17.5, 0.22, 4.6, RED, 0, 4.85, 3.4, stn); canopy.rotation.x = 0.18;
    box(17.5, 0.5, 0.18, CREAM, 0, 4.45, 5.55, stn);
    var stnSign = tcSign(9.5, 1.35, '#7a1f1f', '#ffe9b0',
      ['冬日小鎮火車站', 'Winter Town Station · 環球聖誕歷奇'], '#ffd75e');
    stnSign.position.set(0, 5.9, 4.2); stn.add(stnSign);
    // rails + sleepers (12 m train beside platform)
    [-0.75, 0.75].forEach(function (rz) { box(19, 0.12, 0.14, 0xb8c2cc, 0, 0.22, rz - 1.6, stn); });
    for (var sl = -9; sl <= 9; sl += 1.1) box(0.5, 0.1, 2.3, WOOD_D, sl, 0.1, -1.6, stn);
    var train = new THREE.Group(); train.position.set(-1.5, 0, -1.6); stn.add(train);
    var boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 4.6, 16), mat(0x1c2f24));
    boiler.rotation.z = Math.PI / 2; boiler.position.set(-2.6, 1.75, 0); train.add(boiler);
    box(0.25, 2.1, 2.1, RED, -5.05, 1.6, 0, train);                    // buffer beam
    var chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.22, 1.15, 12), mat(0x22262c));
    chimney.position.set(-4.4, 3.15, 0); train.add(chimney);
    var dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), mat(0xc9a227));
    dome.position.set(-2.9, 2.75, 0); train.add(dome);
    box(2.2, 2.5, 2.3, 0x14532e, 0.6, 2.0, 0, train);                  // cab
    box(2.6, 0.2, 2.7, RED, 0.6, 3.4, 0, train);
    box(1.5, 0.95, 0.1, 0, 0.6, 2.55, 1.17, train,
      new THREE.MeshLambertMaterial({ color: 0xffe2ae, emissive: 0xffbe78, emissiveIntensity: 0.85 }));
    box(7.6, 0.5, 2.2, 0x2c2c34, -1.9, 0.62, 0, train);                // frames
    [[-4.3, 0.62], [-2.4, 0.62], [-0.2, 0.85], [1.3, 0.85]].forEach(function (wp) {
      [-1.02, 1.02].forEach(function (wz) {
        var wheel = new THREE.Mesh(new THREE.CylinderGeometry(wp[1], wp[1], 0.16, 18), mat(0x8a1414));
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wp[0], wp[1], wz); train.add(wheel);
        var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 10), mat(0xc9a227));
        hub.rotation.x = Math.PI / 2; hub.position.set(wp[0], wp[1], wz); train.add(hub);
      });
    });
    // carriage with warm windows + wreath
    box(5.6, 2.3, 2.3, RED, 5.6, 1.95, 0, train);
    box(6.0, 0.35, 2.6, CREAM, 5.6, 3.3, 0, train);
    for (var cw = 0; cw < 4; cw++) {
      box(0.95, 1.0, 0.1, 0, 3.7 + cw * 1.3, 2.25, 1.17, train,
        new THREE.MeshLambertMaterial({ color: 0xffe2ae, emissive: 0xffbe78, emissiveIntensity: 0.9 }));
    }
    var wreath = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.18, 8, 18), mat(PINE));
    wreath.position.set(5.6, 2.1, 1.22); train.add(wreath);
    [[3.6, 0.55], [7.6, 0.55]].forEach(function (wp) {
      [-1.02, 1.02].forEach(function (wz) {
        var wheel = new THREE.Mesh(new THREE.CylinderGeometry(wp[1], wp[1], 0.16, 16), mat(0x2c2c34));
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wp[0], wp[1], wz); train.add(wheel);
      });
    });
    var trainSign = tcSign(4.6, 0.9, '#14532e', '#ffe9b0', ['聖誕列車', 'Christmas Express'], '#ffd75e');
    trainSign.position.set(5.6, 1.15, 1.2); train.add(trainSign);
    // steam puffs from chimney, in time with the show (real town does this)
    var steamTex2 = canvasTex(64, 64, function (g) {
      var gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    });
    for (var pi = 0; pi < 5; pi++) {
      var puff = new THREE.Sprite(new THREE.SpriteMaterial({
        map: steamTex2, transparent: true, opacity: 0.4, depthWrite: false }));
      puff.scale.set(1.1, 1.1, 1);
      var wp2 = new THREE.Vector3(31 - 1.5 - 4.4, 3.9, 6.5 - 1.6);
      puff.position.copy(wp2); scene.add(puff);
      steamPuffs.push({ sprite: puff, base: wp2.clone(), phase: pi / 5 });
    }
    blobShadow(stn, 10, 0.04);

    // --- Nine-landmark light show: sweeping beams from the five towers +
    // Main Tower roofs, colour-synced with the tree (19:00–23:00, 30-min
    // cycle compressed to a continuous gentle show in-park) ---
    var beamSpots = TOWERS.map(function (t) { return [t.x, t.h + 1, t.z]; });
    beamSpots.push([0, 15.5, -7]);                                     // Main Tower
    beamSpots.forEach(function (bp, i) {
      var pivot = new THREE.Group(); pivot.position.set(bp[0], bp[1], bp[2]); scene.add(pivot);
      var beamMat = new THREE.MeshBasicMaterial({
        color: bulbPalette[i % 5], transparent: true, opacity: 0.05,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      var beam = new THREE.Mesh(new THREE.ConeGeometry(2.2, 70, 14, 1, true), beamMat);
      beam.position.y = 35; pivot.add(beam);
      pivot.rotation.z = 0.5; pivot.rotation.x = -0.35;
      winterBeams.push({ pivot: pivot, material: beamMat, phase: i * 1.05 });
      var lampBall = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8),
        new THREE.MeshBasicMaterial({ color: bulbPalette[i % 5] }));
      lampBall.position.set(bp[0], bp[1], bp[2]); scene.add(lampBall);
    });
    var showSign = tcSign(11, 1.6, '#10243e', '#ffe9b0',
      ['中環光影表演', '每晚 19:00–23:00 · 每30分鐘一場'], '#6fc3ff');
    showSign.position.set(0, 3.4, 19.5); scene.add(showSign);
    [-5.6, 5.6].forEach(function (px) {
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 4.4, 8), mat(0x5a6a76));
      pole.position.set(px, 2.2, 19.5); scene.add(pole);
    });

    // --- Artificial snowfall over the town (HK has no real snow; the real
    // Winter Town stages snow scenes — labelled 人造飄雪 on the tree sign) ---
    var snowCount = 700, snowPos = new Float32Array(snowCount * 3);
    for (var si2 = 0; si2 < snowCount; si2++) {
      snowPos[si2 * 3] = -52 + rnd() * 104;
      snowPos[si2 * 3 + 1] = rnd() * 26;
      snowPos[si2 * 3 + 2] = -4 + rnd() * 26;
    }
    var snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    winterSnow = new THREE.Points(snowGeo, new THREE.PointsMaterial({
      color: 0xffffff, size: 0.32, transparent: true, opacity: 0.85, depthWrite: false }));
    scene.add(winterSnow);
  })();

  // Atmosphere: drifting clouds, birds, soft shadows
  (function atmosphere() {
    var cloudTex = canvasTex(256, 128, function (g) {
      for (var i = 0; i < 26; i++) {
        var x = 40 + rnd() * 176, y = 44 + rnd() * 42, r = 16 + rnd() * 30;
        var gr = g.createRadialGradient(x, y, 1, x, y, r);
        gr.addColorStop(0, 'rgba(255,240,230,.55)'); gr.addColorStop(1, 'rgba(255,240,230,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
    });
    for (var ci = 0; ci < 9; ci++) {
      var cloud = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.75, depthWrite: false, fog: false }));
      cloud.scale.set(90 + rnd() * 90, 26 + rnd() * 20, 1);
      cloud.position.set(-260 + rnd() * 520, 95 + rnd() * 55, -190 + rnd() * 300);
      scene.add(cloud); clouds.push(cloud);
    }
    for (var bi = 0; bi < 11; bi++) {
      var bird = new THREE.Group();
      [-1, 1].forEach(function (s) {
        var wing = box(0.85, 0.05, 0.3, 0x222e3a, s * 0.42, 0, 0, bird);
        wing.rotation.z = s * 0.45; wing.name = 'wing' + s;
      });
      bird.position.set(-90 + rnd() * 180, 34 + rnd() * 22, 40 + rnd() * 70);
      bird.userData = { speed: 3.5 + rnd() * 3, phase: rnd() * 6.28, baseY: bird.position.y };
      scene.add(bird); birds.push(bird);
    }
    // real soft shadows from the sun (adaptive resolution still guards FPS)
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sun.castShadow = true;
    sun.shadow.mapSize.set(isMobile ? 512 : 1024, isMobile ? 512 : 1024);
    sun.shadow.camera.left = -85; sun.shadow.camera.right = 85;
    sun.shadow.camera.top = 85; sun.shadow.camera.bottom = -85;
    sun.shadow.camera.far = 320;
    sun.shadow.bias = -0.0006;
    scene.traverse(function (o) {
      if (o.isMesh && o.material && !o.material.transparent && o !== sky && o !== water) {
        o.castShadow = true; o.receiveShadow = true;
      }
    });
  })();

  function updateRealism(dt, t) {
    // SimCity traffic (Gemini gg-oasa-traffic-repair): IDM car-following,
    // HK 35.5s signal, stop lines, queue gaps, clear-gap wrap. No clipping.
    var sigT = t % 35.5;
    var sigPhase = sigT < 14 ? 'green' : sigT < 17 ? 'amber' : sigT < 33.5 ? 'red' : 'redamber';
    function sigFor(sx){ var tt=(t+(sx===0?0:17.75))%35.5; return {t:tt,phase:tt<14?'green':tt<17?'amber':tt<33.5?'red':'redamber'}; } // junction offset = green wave, not all-red gridlock
    window.__SEALC_SIGFOR__ = sigFor;
    window.__SEALC_TRAFFIC__ = { phase: sigPhase, t: sigT };
    var stopXs = [-34, 0, 34];
    trafficVehicles.forEach(function (v) {
      var leadGap = 1e9, leadV = 0;
      trafficVehicles.forEach(function (o) {
        if (o === v || o.laneZ !== v.laneZ) return;
        var d = (o.x - v.x) * v.dir; if (d < -90) d += 184; if (d > 90) d -= 184;
        var gap = d - (o.L + v.L) / 2;
        if (d > 0 && gap < leadGap) { leadGap = gap; leadV = o.v; }
      });
      var sStar = 2.5 + Math.max(0, v.v * v.T + v.v * (v.v - leadV) / (2 * Math.sqrt(v.a * v.b)));
      if (v.v > 0.1) sStar = Math.max(sStar, 4.0);
      var acc = v.a * (1 - Math.pow(v.v / v.v0, 4) - Math.pow(sStar / Math.max(leadGap, 0.1), 2));
      stopXs.forEach(function (sx) {
        var sg = sigFor(sx); if (sg.phase === 'green') return;
        var line = sx - v.dir * 5.2; // stop line before zebra
        var dist = (line - v.x) * v.dir - v.L / 2;
        if (sg.phase === 'amber' && dist < v.v * 1.4 + 3) return; // too close to stop safely: proceed
        if (dist > -0.5 && dist < 34) {
          var aStop = v.a * (1 - Math.pow(v.v / v.v0, 4) - Math.pow(2.5 / Math.max(dist, 0.1), 2));
          acc = Math.min(acc, aStop);
        }
      });
      v.v = Math.max(0, Math.min(v.v0, v.v + acc * dt));
      if (leadGap < 2.5) v.v = Math.min(v.v, leadV); // hard no-overlap guard
      v.x += v.dir * v.v * dt;
      if (v.x > 92 || v.x < -92) { // respawn only into clear gap, else hold at edge
        var spawn = v.dir > 0 ? -92 : 92, clear = true;
        trafficVehicles.forEach(function (o) {
          if (o !== v && o.laneZ === v.laneZ && Math.abs(o.x - spawn) < (o.L + v.L) / 2 + 6) clear = false;
        });
        if (clear) { v.x = spawn; v.v = v.v0 * 0.5; } else { v.x = v.dir > 0 ? 92 : -92; v.v = 0; }
      }
      v.group.position.x = v.x;
      v.group.rotation.y = v.dir > 0 ? 0 : Math.PI;
      v.wheels.forEach(function (w) { w.rotation.y += v.v * dt / 0.46; });
    });
    // tram shuttles end to end, dwells 3s at each island stop with a ding-ding
    if (tramGroup) {
      var tu = tramGroup.userData;
      if (tu.dwell > 0) {
        tu.dwell -= dt;
        if (tramBell) {
          tramBell.visible = tu.dwell > 1.7;
          var bp = 1 + Math.sin(t * 14) * 0.08;
          tramBell.scale.set(4.03 * bp, 0.84 * bp, 1);
        }
        if (tu.dwell <= 0 && tramBell) tramBell.visible = false;
      } else {
        var prevX = tu.x;
        tu.x += tu.dir * tu.speed * dt;
        for (var si = 0; si < tramStops.length; si++) {
          var sx2 = tramStops[si].x;
          var crossed = tu.dir > 0 ? (prevX < sx2 && tu.x >= sx2) : (prevX > sx2 && tu.x <= sx2);
          if (crossed && tu.atStop !== sx2 + ':' + tu.dir) {
            tu.x = sx2; tu.dwell = 3; tu.atStop = sx2 + ':' + tu.dir;
            ringTramBell();
            break;
          }
        }
        if (tu.x > 78) { tu.x = 78; tu.dir = -1; tu.atStop = ''; }
        if (tu.x < -78) { tu.x = -78; tu.dir = 1; tu.atStop = ''; }
      }
      tramGroup.position.x = tu.x;
      tramGroup.rotation.y = tu.dir > 0 ? 0 : Math.PI;
      tramBoardTimer -= dt;
      if (tramBoardTimer <= 0) { tramBoardTimer = 1; drawTramBoards(); }
    }
    // bamboo-scaffold hoarding warning lights blink amber
    if (scaffoldLights.length) {
      var blink = (t % 1.2) < 0.6;
      scaffoldLights.forEach(function (l, i) {
        l.material.color.setHex(((i % 2 === 0) === blink) ? 0xffa018 : 0x6b4a10);
      });
    }
    // dai pai dong: wok flame flicker （鑊氣）, rising steam, chef tossing
    daiPaiFlames.forEach(function (f) {
      var fl = 1 + Math.sin(t * 23 + f.phase) * 0.22 + Math.sin(t * 41 + f.phase * 2) * 0.12;
      f.outer.scale.set(1, fl, 1);
      f.inner.scale.set(1, 2 - fl, 1);
    });
    steamPuffs.forEach(function (p) {
      var cyc2 = (t * 0.32 + p.phase) % 1;
      p.sprite.position.set(
        p.base.x + Math.sin(t * 1.7 + p.phase * 9) * 0.22 * cyc2,
        p.base.y + cyc2 * 2.1,
        p.base.z + cyc2 * 0.35);
      var sc = 0.8 + cyc2 * 1.5;
      p.sprite.scale.set(sc, sc, 1);
      p.sprite.material.opacity = 0.42 * (1 - cyc2);
    });
    chefArms.forEach(function (c) {
      c.arm.rotation.x = Math.sin(t * 5.2 + c.phase) * 0.38 - 0.15;
    });
    // Mobile Softee: idle rock + Blue Danube notes drifting from the roof speaker
    if (softeeVan) softeeVan.rotation.z = Math.sin(t * 9) * 0.004;
    softeeNotes.forEach(function (n) {
      var cyc3 = (t * 0.22 + n.phase) % 1;
      n.sprite.position.set(
        n.base.x + Math.sin(t * 1.3 + n.phase * 11) * 0.5 * cyc3 + cyc3 * 1.6,
        n.base.y + cyc3 * 3.2,
        n.base.z + Math.cos(t * 1.1 + n.phase * 7) * 0.3 * cyc3);
      var nsc = 0.55 + cyc3 * 0.7;
      n.sprite.scale.set(nsc, nsc, 1);
      n.sprite.material.opacity = 0.85 * (1 - cyc3);
      n.sprite.material.rotation = Math.sin(t * 2 + n.phase * 9) * 0.35;
    });
    // Clock Tower faces show real Hong Kong time (UTC+8), second hand sweeping
    if (clockHands.length) {
      var hk = new Date(Date.now() + 8 * 3600 * 1000);
      var secs = hk.getUTCSeconds() + hk.getUTCMilliseconds() / 1000;
      var mins = hk.getUTCMinutes() + secs / 60;
      var hrs = (hk.getUTCHours() % 12) + mins / 60;
      clockHands.forEach(function (h) {
        h.sec.rotation.z = -secs / 60 * Math.PI * 2;
        h.min.rotation.z = -mins / 60 * Math.PI * 2;
        h.hour.rotation.z = -hrs / 12 * Math.PI * 2;
      });
    }
    // Winter Town: tree/cabin bulbs + tower beams change colour in sync
    // (real show: tree and town decorations follow the light-show rhythm)
    if (winterBulbs.length) {
      var palette = [0xffd75e, 0xff5a5a, 0x6fc3ff, 0x7dffb0, 0xff9ae2];
      var step = Math.floor(t / 1.6);
      winterBulbs.forEach(function (b) {
        b.material.color.setHex(palette[(b.phase + step) % 5]);
      });
      var hkHour = new Date(Date.now() + 8 * 3600 * 1000).getUTCHours();
      var beamDay = (hkHour >= 7 && hkHour < 18) ? 0.22 : 1; // daytime beams near-invisible (photo defect 2)
      winterBeams.forEach(function (bm, i) {
        bm.material.color.setHex(palette[(i + step) % 5]);
        bm.pivot.rotation.z = 0.5 + Math.sin(t * 0.35 + bm.phase) * 0.38;
        bm.pivot.rotation.x = -0.35 + Math.cos(t * 0.28 + bm.phase) * 0.3;
        bm.material.opacity = (0.10 + Math.sin(t * 1.3 + bm.phase) * 0.04) * beamDay;
      });
      if (winterStar) winterStar.rotation.y = t * 0.8;
      if (winterSantaArm) winterSantaArm.rotation.z = -2.2 + Math.sin(t * 3.2) * 0.45;
      if (winterSnow) {
        var pos = winterSnow.geometry.attributes.position;
        for (var sni = 0; sni < pos.count; sni++) {
          var sy = pos.getY(sni) - dt * (1.1 + (sni % 5) * 0.22);
          if (sy < 0) sy = 26;
          pos.setY(sni, sy);
          pos.setX(sni, pos.getX(sni) + Math.sin(t * 1.4 + sni) * dt * 0.35);
        }
        pos.needsUpdate = true;
      }
    }
    // HK signal 35.5s: G14 A3 R16.5 R+A2; ped green man steady10+flash5(2Hz) in vehicle red
    trafficLights.forEach(function (tl, tli) {
      var sg2 = sigFor(tli < 2 ? 0 : 34);
      var phase = sg2.phase === 'redamber' ? 'red' : sg2.phase;
      var pedGreen = sg2.t >= 17 && sg2.t < 27;
      var pedFlash = sg2.t >= 27 && sg2.t < 32 && (t * 2 % 1) < 0.5;
      ['red', 'amber', 'green'].forEach(function (k) {
        var on = k === phase || (sg2.phase === 'redamber' && k === 'amber');
        tl.lamps[k].mesh.material.color.setHex(on ? tl.lamps[k].on : 0x222222);
      });
      tl.ped.material.color.setHex((pedGreen || pedFlash) ? 0x22dd66 : 0xff2a1e);
    });
    // crowd stroll + bob (instanced matrices)
    if (crowdParts) {
      var m4 = updateRealism._m4 || (updateRealism._m4 = new THREE.Matrix4());
      var q = updateRealism._q || (updateRealism._q = new THREE.Quaternion());
      var e = updateRealism._e || (updateRealism._e = new THREE.Euler());
      var v3 = updateRealism._v || (updateRealism._v = new THREE.Vector3());
      var s3 = updateRealism._s || (updateRealism._s = new THREE.Vector3());
      crowdWalkers.forEach(function (w, i) {
        var vx = 0, vz = 0;
        if (w.cross) {
          var cycT = (t + (Math.abs(w.crossX) > 17 ? 17.75 : 0)) % 35.5; var canCross = cycT >= 17 && cycT < 27;
          var onRoad = w.z > 20.5 && w.z < 31.5;
          if (canCross || onRoad) { vz = -w.side * (onRoad && cycT >= 27 ? 1.9 : w.speed * 1.15); }
          w.z += vz * dt;
          if (w.z < 19.2) { w.z = 19.2; w.side = -1; }
          if (w.z > 32.8) { w.z = 32.8; w.side = 1; }
          if (vz !== 0) w.phase += dt * 7;
        } else if (!w.still) {
          vx = w.dir * w.speed;
          crowdWalkers.forEach(function (o) { // 0.78m personal space
            if (o === w) return;
            var dx = w.x - o.x, dz = w.z - o.z, d2 = dx*dx + dz*dz;
            if (d2 > 0.001 && d2 < 0.61) { vx += dx / Math.sqrt(d2) * 0.9; }
          });
          w.x += vx * dt;
          if (w.x > 76) w.dir = -1;
          if (w.x < -76) w.dir = 1;
          w.phase += dt * (4.5 + w.speed * 2.2);
        }
        var bob = w.still ? Math.sin(t * 1.4 + w.phase) * 0.02 : Math.abs(Math.sin(w.phase)) * 0.09;
        var sway = w.still ? 0 : Math.sin(w.phase) * 0.16;
        var yaw = w.still ? 0 : Math.atan2(vx, vz); if (!w.cross && !w.still) yaw = w.dir > 0 ? Math.PI/2 : -Math.PI/2;
        e.set(sway * 0.35, yaw, sway * 0.4); q.setFromEuler(e);
        s3.set(w.scale, w.scale, w.scale);
        crowdParts.forEach(function (p) {
          v3.set(w.x, p.y * w.scale + bob, w.z);
          m4.compose(v3, q, s3);
          p.inst.setMatrixAt(i, m4);
        });
      });
      crowdParts.forEach(function (p) { p.inst.instanceMatrix.needsUpdate = true; });
    }
    // harbour + sky life
    if (junkBoat) {
      junkBoat.position.x += Math.sin(t * 0.05) * dt * 1.6;
      junkBoat.position.y = Math.sin(t * 0.8) * 0.12;
      junkBoat.rotation.z = Math.sin(t * 0.6) * 0.02;
    }
    buoys.forEach(function (b, i) {
      b.position.y = Math.sin(t * 1.3 + i * 1.7) * 0.14;
      b.rotation.x = Math.sin(t + i) * 0.08;
    });
    clouds.forEach(function (c) {
      c.position.x += dt * 1.1;
      if (c.position.x > 300) c.position.x = -300;
    });
    birds.forEach(function (b) {
      b.position.x += b.userData.speed * dt;
      if (b.position.x > 130) b.position.x = -130;
      b.position.y = b.userData.baseY + Math.sin(t * 1.8 + b.userData.phase) * 1.6;
      var flap = Math.sin(t * 9 + b.userData.phase) * 0.55;
      b.children.forEach(function (wing, wi) { wing.rotation.z = (wi === 0 ? -1 : 1) * (0.15 + flap); });
    });
  }


  // Named streets: HK-style street name plates at every junction
  (function namedStreets() {
    var streets = [
      ['干諾道中', 'Connaught Road Central', -58, 20.6, 0],
      ['干諾道中', 'Connaught Road Central', 58, 31.4, Math.PI],
      ['民光街', 'Man Kwong Street', -38, 20.6, 0],
      ['民耀街', 'Man Yiu Street', 38, 20.6, 0],
      ['龍和道', 'Lung Wo Road', -58, 31.4, Math.PI],
      ['龍和道', 'Lung Wo Road', 58, 20.6, 0],
      ['愛丁堡廣場', 'Edinburgh Place', -14, 16.2, 0],
      ['大會堂前', 'City Hall Precinct', 14, 16.2, 0],
      ['中環海濱長廊', 'Central Harbourfront Promenade', -44, 35.2, 0],
      ['添馬公園徑', 'Tamar Park Walk', 44, 35.2, 0],
      ['主塔廣場', 'Main Tower Plaza', -13, 3.5, 0.5],
      ['主塔廣場', 'Main Tower Plaza', 13, 3.5, -0.5],
      ['摩天輪徑', 'Observation Wheel Path', -70, 35.2, 0],
      ['尖沙咀海濱長廊', 'TST Promenade', -30, 104.5, Math.PI],
      ['星光大道', 'Avenue of Stars', 30, 104.5, Math.PI],
      ['梳士巴利道', 'Salisbury Road', 0, 114.5, Math.PI],
    ];
    streets.forEach(function (s) {
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 6), mat(0x5a6a76));
      pole.position.set(s[2], 1.6, s[3]); scene.add(pole);
      var plate = tcSign(4.1, 1.15, '#14509e', '#ffffff', [s[0], s[1]], '#ffffff');
      plate.position.set(s[2], 3.0, s[3]); plate.rotation.y = s[4] || 0; scene.add(plate);
      var back = tcSign(4.1, 1.15, '#14509e', '#ffffff', [s[0], s[1]], '#ffffff');
      back.position.set(s[2], 3.0, s[3]); back.rotation.y = (s[4] || 0) + Math.PI; scene.add(back);
    });
    // Cross-street asphalt strips so named streets read as real junctions
    [-38, 38].forEach(function (x) {
      groundPlane(7, 34, mat(0x3a424b), x, 0.028, 12);
      for (var dz = -2; dz <= 24; dz += 5) box(0.3, 0.02, 2.6, 0xf5f2e8, x, 0.05, dz);
    });
  })();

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
  $('menuBtn').onclick = function () {
    document.body.classList.toggle('menuOpen');
    $('menuBtn').textContent = document.body.classList.contains('menuOpen') ? '✕ 關閉選單' : '☰ 選單';
  };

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
    if (socket.connected) { socket.emit('join', { name: name, char: selectedChar }); return; }
    // Offline solo fallback: same welcome path, local-only state.
    offlineMode = true;
    enterPark({ you: { id: 'offline', name: name, char: selectedChar, x: 0, z: 30 },
                cars: [], ferry: ferryState, players: [] });
    $('countPill').textContent = '離線單人模式';
  };
  $('nameInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('enterBtn').click(); });

  function enterPark(d) {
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
    if (isMobile) $('menuBtn').style.display = 'block';
    buildTowerBar();
  }
  socket.on('welcome', enterPark);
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
    $('memberLog').innerHTML = '<div class="sys">已連接 ' + t.leader + '（模擬）。打指令俾佢試吓。</div>' +
      (t.ideas ? t.ideas.map(function (s) { return '<div class="sys">💡 ' + s + '</div>'; }).join('') : '');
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
  var labelTimer = 1, labelTmp = new THREE.Vector3(), perfTimer = 0, lastFps = 0, effectsCut = false;
  var lastT = performance.now(), sendTimer = 0, ledTimer = 0, btnTimer = 0, fpsAcc = 0, fpsN = 0, fpsTimer = 0, lastFerryText = '', lastTramText = '', lastSent = null, camTmp = new THREE.Vector3();
  // Road network guarantee (Cheng 17 Dec: roads must actually pass): the CityU /
  // Festival Walk cluster sits at x=-104, but the old clamp stopped everyone at
  // x=-80, so the connecting road was unreachable. West corridor (z -34..22)
  // now opens to x=-128; tower footprints push walkers/drivers out so buildings
  // are solid while every road corridor stays clear (route-tested in node).
  var TOWER_SOLIDS = TOWERS.map(function (t) { return { x: t.x, z: t.z, r: t.w * 0.66 }; });
  TOWER_SOLIDS.push({ x: 0, z: -7, r: 9 }); // Main Tower drum
  TOWER_SOLIDS.push({ x: 70, z: -8, r: 8 }); // Two IFC footprint (road z>=21.5 stays clear)
  TOWER_SOLIDS.push({ x: 70, z: 13, r: 7 }); // Jardine House footprint
  TOWER_SOLIDS.push({ x: 30, z: 124, r: 11 }); // Cultural Centre (promenade z<=116 clear)
  TOWER_SOLIDS.push({ x: 48, z: 124, r: 7 }); // Space Museum egg
  TOWER_SOLIDS.push({ x: 62, z: 124, r: 8 }); // Museum of Art
  TOWER_SOLIDS.push({ x: -58, z: 127, r: 9 }); // M+ (promenade z<=116 clear)
  TOWER_SOLIDS.push({ x: -42, z: 127, r: 8 }); // Palace Museum
  TOWER_SOLIDS.push({ x: -29, z: 125, r: 6 }); // Xiqu Centre
  function clampPos(p) {
    var westLimit = (p.z > -34 && p.z < 22) ? -128 : -80;
    p.x = Math.max(westLimit, Math.min(80, p.x));
    p.z = Math.max(-48, Math.min(145, p.z));
    if (mode !== 'ferry' && p.z > 47 && p.z < 105 && Math.abs(p.x) > 7) {
      p.z = p.z < 76 ? 47 : 105;
    }
    if (mode !== 'ferry') {
      for (var si = 0; si < TOWER_SOLIDS.length; si++) {
        var s = TOWER_SOLIDS[si];
        var dx = p.x - s.x, dz = p.z - s.z, d2 = dx * dx + dz * dz;
        if (d2 < s.r * s.r && d2 > 0.0001) {
          var d = Math.sqrt(d2);
          p.x = s.x + dx / d * s.r;
          p.z = s.z + dz / d * s.r;
        }
      }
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
    updateRealism(dt, t);
    // Marcus drone patrol (precomputed curve, 1 getPoint + 1 lookAt per frame)
    if (marcusDrone && droneCurve) {
      var du = (t * 0.008) % 1;
      var dp = droneCurve.getPoint(du), dn = droneCurve.getPoint((du + 0.004) % 1);
      marcusDrone.position.copy(dp);
      marcusDrone.position.y += Math.sin(t * 2.1) * 0.35;
      marcusDrone.lookAt(dn.x, marcusDrone.position.y, dn.z);
      marcusDrone.rotation.z = Math.sin(t * 1.3) * 0.07; // gentle banking
      if (droneLight) droneLight.material.color.setHex(Math.sin(t * 5) > 0 ? 0xff5544 : 0x661a12);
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
    var centralEta = tramEta(16);
    var tramText = centralEta.here ? '電車叮叮：中環站已到站'
      : '電車叮叮：中環站下班約' + centralEta.secs + '秒（' + (centralEta.dir > 0 ? '東行' : '西行') + '）';
    if (tramText !== lastTramText) { lastTramText = tramText; $('tramPill').textContent = tramText; }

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

    // Label declutter (4x/s): nearest first, hide screen-space overlaps and
    // far labels, fade with distance — fixes stacked unreadable labels.
    labelTimer += dt;
    if (labelTimer > 0.25) {
      labelTimer = 0;
      if (cityuCluster) cityuCluster.visible = camera.position.distanceTo(cityuCluster.position) < 320; // GG OASA LOD
      if (scaffoldGroup) scaffoldGroup.visible = camera.position.distanceTo(scaffoldGroup.position) < 320;
      if (hkcecGroup) hkcecGroup.visible = camera.position.distanceTo(hkcecGroup.position) < 320;
      if (chamberGroup) chamberGroup.visible = camera.position.distanceTo(chamberGroup.position) < 320;
      if (centralGroup) { var cdx = camera.position.x - 70, cdz = camera.position.z - 2; centralGroup.visible = (cdx * cdx + cdz * cdz) < 115600; } // GG OASA LOD, no alloc
      if (peakGroup) { var pdx = camera.position.x + 88, pdz = camera.position.z + 30; peakGroup.visible = (pdx * pdx + pdz * pdz) < 115600; } // GG OASA LOD 10:17
      if (tstCultureGroup) { var tdx = camera.position.x - 42, tdz = camera.position.z - 124; tstCultureGroup.visible = (tdx * tdx + tdz * tdz) < 115600; } // GG OASA LOD 10:27, no alloc
      if (wkcdGroup) { var wdx = camera.position.x + 44, wdz = camera.position.z - 127; wkcdGroup.visible = (wdx * wdx + wdz * wdz) < 115600; } // GG OASA LOD 10:47, no alloc
      var cands = [];
      for (var li = 0; li < labelSprites.length; li++) {
        var sp = labelSprites[li];
        if (sp.userData.noDeclutter) continue;
        sp.getWorldPosition(labelTmp);
        var dist = labelTmp.distanceTo(camera.position);
        labelTmp.project(camera);
        // GG OASA: priority labels (GG OASA / drone) win declutter slots
        var eff = dist / (1 + (sp.userData.labelPriority || 0));
        cands.push({ sp: sp, dist: dist, eff: eff, x: labelTmp.x, y: labelTmp.y, z: labelTmp.z });
      }
      cands.sort(function (a, b) { return a.eff - b.eff; });
      var kept = [];
      cands.forEach(function (c) {
        var maxDist = 70 + 90 * c.sp.userData.labelScale;
        var was = c.sp.visible; var show = c.z < 1 && c.dist < maxDist * (was ? 1.18 : 1) && kept.length < (isMobile ? 10 : 16)
          && Math.abs(c.x) < 0.94 && c.y > -0.86 && c.y < 0.94; // GG OASA 11:47 safe-zone: no edge-clipped labels (Cheng photo)
        if (show) {
          for (var ki = 0; ki < kept.length; ki++) {
            var ox = was ? 0.13 : 0.17, oy = was ? 0.055 : 0.075; if (Math.abs(kept[ki].x - c.x) < ox && Math.abs(kept[ki].y - c.y) < oy) { show = false; break; }
          }
        }
        if (show) kept.push(c);
        c.sp.visible = show;
        if (show) c.sp.material.opacity = c.dist < maxDist * 0.55 ? 1
          : Math.max(0.25, 1 - (c.dist - maxDist * 0.55) / (maxDist * 0.45) * 0.75);
      });
    }

    // adaptive resolution + effects cut: drop pixel ratio, then shadows/snow
    fpsAcc += dt; fpsN++; fpsTimer += dt;
    if (fpsTimer > 2 && fpsN > 20) {
      var avgFps = fpsN / fpsAcc;
      lastFps = Math.round(avgFps);
      if (avgFps < 45 && curPR > 1) { curPR = Math.max(1, curPR - 0.25); renderer.setPixelRatio(curPR); }
      else if (avgFps > 58 && curPR < maxPR) { curPR = Math.min(maxPR, curPR + 0.25); renderer.setPixelRatio(curPR); }
      if (avgFps < 30 && !effectsCut) {
        effectsCut = true;
        renderer.shadowMap.enabled = false;
        scene.traverse(function (o) { if (o.material) o.material.needsUpdate = true; });
        if (winterSnow) winterSnow.visible = false;
      }
      fpsAcc = 0; fpsN = 0; fpsTimer = 0;
    }
    renderer.render(scene, camera);
    perfTimer += dt;
    if (perfTimer > 1) {
      perfTimer = 0;
      var pp = $('perfPill');
      if (pp) pp.textContent = lastFps + ' FPS · ' + renderer.info.render.calls + ' draws' + (effectsCut ? ' · 省電模式' : '');
    }
  }
  setMood('dusk');
  requestAnimationFrame(animate);
})();
