// Sealc Park Multiplayer client — lightweight Three.js, mobile friendly.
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
    g.clearRect(0, 0, 80, 96);
    g.fillStyle = hex(c.bottom); g.fillRect(28, 66, 9, 24); g.fillRect(43, 66, 9, 24); // legs
    g.fillStyle = hex(c.top); g.fillRect(24, 40, 32, 30); g.fillRect(14, 42, 8, 24); g.fillRect(58, 42, 8, 24); // body+arms
    g.fillStyle = hex(c.skin); g.beginPath(); g.arc(40, 26, 15, 0, 7); g.fill(); // head
    g.fillStyle = hex(c.hair); g.beginPath(); g.arc(40, 21, 15, Math.PI, 0); g.fill(); // hair
    g.fillStyle = hex(c.accColor);
    if (c.acc === 'cap') { g.fillRect(25, 10, 30, 7); g.fillRect(48, 15, 14, 4); }
    if (c.acc === 'bow') { g.beginPath(); g.arc(52, 12, 6, 0, 7); g.arc(62, 12, 6, 0, 7); g.fill(); }
    if (c.acc === 'phones') { g.fillRect(23, 18, 6, 14); g.fillRect(51, 18, 6, 14); g.fillRect(25, 8, 30, 5); }
    if (c.acc === 'glasses') { g.strokeStyle = hex(c.accColor); g.lineWidth = 2.5; g.strokeRect(28, 22, 10, 8); g.strokeRect(42, 22, 10, 8); }
    g.fillStyle = '#222'; g.fillRect(33, 25, 3, 4); g.fillRect(44, 25, 3, 4); // eyes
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

  // ---------- Three.js scene ----------
  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(innerWidth, innerHeight);
  $('scene').appendChild(renderer.domElement);
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87b5d9);
  scene.fog = new THREE.Fog(0x87b5d9, 160, 340);
  var camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 600);
  scene.add(new THREE.HemisphereLight(0xdff2ff, 0x4a6a4a, 0.95));
  var sun = new THREE.DirectionalLight(0xfff2d8, 0.85);
  sun.position.set(60, 90, -40); scene.add(sun);
  addEventListener('resize', function () {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  function mat(color) { return new THREE.MeshLambertMaterial({ color: color }); }
  function box(w, h, d, color, x, y, z, parent) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
    m.position.set(x, y, z); (parent || scene).add(m); return m;
  }
  function textSprite(text, scale, bg) {
    var cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
    var g = cv.getContext('2d');
    g.fillStyle = bg || 'rgba(8,24,44,0.78)';
    g.beginPath(); g.roundRect(28, 8, 200, 48, 14); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 128, 34, 190);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true }));
    sp.scale.set(4.4 * (scale || 1), 1.1 * (scale || 1), 1);
    return sp;
  }

  // Ground: park plaza (south), harbour, Kowloon side (north)
  box(170, 0.4, 95, 0x7fae6a, 0, -0.2, -2);            // park grass z -50..45
  box(90, 0.45, 60, 0xd8cfc0, 0, -0.18, 8);            // plaza
  box(170, 0.3, 62, 0x2e7fb8, 0, -0.35, 76);           // harbour z 45..107
  box(170, 0.4, 40, 0x9aa5a1, 0, -0.2, 127);           // north shore
  box(120, 0.46, 9, 0x555f6b, 0, -0.16, 26);           // road
  for (var rx = -56; rx <= 56; rx += 8) box(3.4, 0.02, 0.35, 0xffffff, rx, 0.09, 26);
  box(14, 0.6, 8, 0xb8a888, 0, 0.1, 43);               // south pier
  box(14, 0.6, 8, 0xb8a888, 0, 0.1, 108);              // north pier
  // backdrop hills + north skyline silhouettes
  for (var hi = 0; hi < 14; hi++) box(9, 12 + (hi * 7) % 22, 9, 0x6b8296, -75 + hi * 11.5, 6, 138);
  for (var ti = 0; ti < 26; ti++) { // trees
    var tx = (ti * 37) % 150 - 75, tz = -42 + (ti * 23) % 62;
    if (Math.abs(tx) < 46 && tz > -22 && tz < 38) continue;
    box(0.5, 2.2, 0.5, 0x6b4a2b, tx, 1.1, tz);
    var crown = new THREE.Mesh(new THREE.SphereGeometry(1.7, 8, 6), mat(0x3e7d3a));
    crown.position.set(tx, 3.4, tz); scene.add(crown);
  }

  // Five towers
  var TOWERS = [
    { name: 'Tower 1 · 申請塔', x: -38, z: -18, h: 52, color: 0x9fc6e8, leader: 'MAHORAGA 魔虚羅', role: 'Tower 1 領袖 — 搵工申請' },
    { name: 'Tower 2 · 協調塔', x: -19, z: -24, h: 34, color: 0xd9e6f2, leader: 'Jarvis', role: 'Tower 2 領袖 — 協調統籌' },
    { name: 'Tower 3 · Threads 塔', x: 0, z: -26, h: 42, color: 0x2c3540, leader: 'Sung Jinwoo', role: 'Tower 3 領袖 — 爆款帖文' },
    { name: 'Tower 4 · 贊助塔', x: 19, z: -24, h: 46, color: 0xc8d8e8, leader: '贊助團隊', role: 'Tower 4 — 迎新營贊助' },
    { name: 'Tower 5 · 交易塔', x: 38, z: -18, h: 40, color: 0x1c2f4a, leader: '諸葛亮', role: 'Tower 5 首席分析師 — 美股' },
  ];
  var memberMeshes = [];
  TOWERS.forEach(function (t, idx) {
    var tower = box(11, t.h, 11, t.color, t.x, t.h / 2, t.z);
    tower.material = new THREE.MeshLambertMaterial({ color: t.color, transparent: true, opacity: 0.92 });
    box(11.6, 1.2, 11.6, 0xffd75e, t.x, t.h + 0.6, t.z);
    for (var wy = 4; wy < t.h - 2; wy += 4) box(11.15, 0.5, 11.15, 0x35506e, t.x, wy, t.z);
    if (idx === 4) { // Tower 5 LED screen
      var led = box(9, 14, 0.4, 0x0a2a5e, t.x, 22, t.z + 5.7);
      led.material = new THREE.MeshBasicMaterial({ color: 0x1450b4 });
      var ledText = textSprite('NASDAQ', 1.5, 'rgba(10,42,94,0.9)');
      ledText.position.set(t.x, 26, t.z + 6.2); scene.add(ledText);
    }
    var tag = textSprite(t.name, 1.25);
    tag.position.set(t.x, t.h + 4.5, t.z); scene.add(tag);
    // member NPC standing at tower entrance
    var npc = buildAvatar(CHARACTERS[(idx * 2 + 1) % 10]);
    npc.position.set(t.x + 3.5, 0, t.z + 9);
    npc.rotation.y = 0;
    scene.add(npc);
    var nameTag = textSprite(t.leader, 0.8, 'rgba(90,50,140,0.85)');
    nameTag.position.set(t.x + 3.5, 3.1, t.z + 9); scene.add(nameTag);
    npc.userData.member = t;
    npc.traverse(function (o) { o.userData.member = t; });
    memberMeshes.push(npc);
  });

  function buildAvatar(c) {
    var g = new THREE.Group();
    box(0.34, 0.85, 0.34, c.bottom, -0.2, 0.43, 0, g);
    box(0.34, 0.85, 0.34, c.bottom, 0.2, 0.43, 0, g);
    box(0.95, 1.0, 0.5, c.top, 0, 1.35, 0, g);
    var armL = box(0.26, 0.85, 0.26, c.top, -0.62, 1.35, 0, g);
    var armR = box(0.26, 0.85, 0.26, c.top, 0.62, 1.35, 0, g);
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), mat(c.skin));
    head.position.y = 2.25; g.add(head);
    var hair = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.1), mat(c.hair));
    hair.position.y = 2.3; g.add(hair);
    if (c.acc === 'cap') { box(0.8, 0.16, 0.8, c.accColor, 0, 2.58, 0, g); box(0.6, 0.08, 0.45, c.accColor, 0, 2.5, 0.55, g); }
    if (c.acc === 'bow') { var b1 = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(c.accColor)); b1.position.set(0.32, 2.62, 0); g.add(b1); var b2 = b1.clone(); b2.position.x = 0.62; g.add(b2); }
    if (c.acc === 'phones') { box(0.16, 0.42, 0.42, c.accColor, -0.45, 2.25, 0, g); box(0.16, 0.42, 0.42, c.accColor, 0.45, 2.25, 0, g); }
    if (c.acc === 'glasses') box(0.66, 0.2, 0.06, c.accColor, 0, 2.28, 0.4, g);
    g.userData.armL = armL; g.userData.armR = armR;
    return g;
  }

  // Ferry (Star Ferry look: green/white double deck)
  var ferryGroup = new THREE.Group(); scene.add(ferryGroup);
  box(7, 1.4, 13, 0x1e5c46, 0, 0.7, 0, ferryGroup);
  box(6.2, 1.8, 11, 0xf4f6f4, 0, 2.3, 0, ferryGroup);
  box(5.6, 1.6, 9.5, 0xf4f6f4, 0, 4.0, 0, ferryGroup);
  box(6.4, 0.4, 11.4, 0x1e5c46, 0, 5.0, 0, ferryGroup);
  var ferryTag = textSprite('天星小輪', 0.95, 'rgba(20,80,60,0.85)');
  ferryTag.position.set(0, 6.6, 0); ferryGroup.add(ferryTag);
  ferryGroup.position.set(0, 0, 48);
  var ferryState = { z: 48, dir: 1, state: 'docked', timer: 6 };

  // Cars
  var carMeshes = {};
  function buildCar(car) {
    var g = new THREE.Group();
    box(2.0, 0.65, 4.2, car.color, 0, 0.62, 0, g);
    box(1.8, 0.62, 2.1, 0x22344a, 0, 1.22, -0.15, g);
    [[-0.92, 1.35], [0.92, 1.35], [-0.92, -1.35], [0.92, -1.35]].forEach(function (w) {
      var wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 10), mat(0x181818));
      wheel.rotation.z = Math.PI / 2; wheel.position.set(w[0], 0.38, w[1]); g.add(wheel);
    });
    g.position.set(car.x, 0, car.z); g.rotation.y = car.ry;
    scene.add(g);
    carMeshes[car.id] = { group: g, driver: car.driver || null, tx: car.x, tz: car.z, try_: car.ry };
  }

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
    tag.position.y = 3.15; g.add(tag);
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
    myNameTag.position.y = 3.15; myAvatar.add(myNameTag);
    d.cars.forEach(buildCar);
    ferryState = d.ferry;
    d.players.forEach(addRemote);
    $('select').style.display = 'none';
    $('hud').style.display = 'flex';
    $('hint').style.display = 'block';
    $('towerBar').style.display = 'flex';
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
    TOWERS.forEach(function (t) {
      var b = document.createElement('button');
      b.textContent = t.leader;
      b.onclick = function () { openMember(t); };
      bar.appendChild(b);
    });
  }
  function openMember(t) {
    currentMember = t;
    $('memberName').textContent = t.leader;
    $('memberRole').textContent = t.name + ' · ' + t.role + '（模擬模式，指令唔會儲存）';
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
      typing.textContent = currentMember.leader + '：' + SIM_REPLIES[Math.floor(Math.random() * SIM_REPLIES.length)];
      log.scrollTop = log.scrollHeight;
      setTimeout(function () {
        var done = document.createElement('div');
        done.textContent = currentMember.leader + '：' + SIM_RESULTS[Math.floor(Math.random() * SIM_RESULTS.length)];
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
    var hits = raycaster.intersectObjects(memberMeshes, true);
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
  addEventListener('wheel', function (e) { camDist = Math.max(6, Math.min(30, camDist + e.deltaY * 0.02)); });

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
  var lastT = performance.now(), sendTimer = 0;
  function clampPos(p) {
    p.x = Math.max(-80, Math.min(80, p.x));
    p.z = Math.max(-48, Math.min(145, p.z));
    // keep out of harbour water unless on ferry/pier strip
    if (mode !== 'ferry' && p.z > 47 && p.z < 105 && Math.abs(p.x) > 7) {
      p.z = p.z < 76 ? 47 : 105;
    }
  }
  function animate(now) {
    requestAnimationFrame(animate);
    var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;

    // ferry visual (smooth toward server state)
    ferryGroup.position.z += (ferryState.z - ferryGroup.position.z) * Math.min(1, dt * 6);
    ferryGroup.rotation.y = ferryState.dir > 0 ? 0 : Math.PI;
    $('ferryPill').textContent = ferryState.state === 'docked'
      ? '天星小輪：埋岸中（' + (ferryState.timer || 0) + '秒後開出）'
      : '天星小輪：航行中';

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
        p.y = 0;
      }
      if (mode === 'drive' && myCarId !== null && carMeshes[myCarId]) {
        var car = carMeshes[myCarId].group;
        var throttle = (keys['w'] ? 1 : 0) - (keys['s'] ? 1 : 0) - joyVec.y;
        var steer = (keys['a'] ? 1 : 0) - (keys['d'] ? 1 : 0) - joyVec.x;
        carSpeed += throttle * 16 * dt;
        carSpeed *= Math.pow(0.4, dt); // friction
        carSpeed = Math.max(-9, Math.min(20, carSpeed));
        car.rotation.y += steer * dt * 1.5 * Math.sign(carSpeed || 1) * Math.min(1, Math.abs(carSpeed) / 5);
        car.position.x += Math.sin(car.rotation.y) * carSpeed * dt;
        car.position.z += Math.cos(car.rotation.y) * carSpeed * dt;
        clampPos(car.position);
        p.copy(car.position); myAvatar.rotation.y = car.rotation.y;
        carMeshes[myCarId].tx = car.position.x; carMeshes[myCarId].tz = car.position.z;
      }
      if (mode === 'ferry') {
        p.x = 0; p.z = ferryGroup.position.z; p.y = 3.4;
        if (ferryState.state === 'docked' && ferryState.timer <= 6) {
          // arrived: step off onto the pier
          mode = 'walk'; p.y = 0;
          p.z = ferryState.z < 76 ? 42 : 110;
        }
      }
      if (mode !== 'ferry') clampPos(p);

      // camera follow
      var target = (mode === 'drive' && myCarId !== null) ? carMeshes[myCarId].group.position : p;
      var cx = target.x - Math.sin(camYaw) * Math.cos(camPitch) * camDist;
      var cz = target.z - Math.cos(camYaw) * Math.cos(camPitch) * camDist;
      var cy = target.y + Math.sin(camPitch) * camDist + 2;
      camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 7));
      camera.lookAt(target.x, target.y + 2.2, target.z);

      // send position 10x/sec
      sendTimer += dt;
      if (sendTimer > 0.1) {
        sendTimer = 0;
        socket.emit('move', { x: p.x, z: p.z, ry: myAvatar.rotation.y, mode: mode, carId: myCarId });
      }
      updateActionBtn();
    } else {
      // menu orbit view
      var t = now / 1000;
      camera.position.set(Math.sin(t * 0.07) * 55, 26, 30 + Math.cos(t * 0.07) * 25);
      camera.lookAt(0, 10, -10);
    }

    // remote players interpolation + walk swing
    for (var id in remotes) {
      var r = remotes[id], g = r.group;
      var dx = r.tx - g.position.x, dz = r.tz - g.position.z;
      g.position.x += dx * Math.min(1, dt * 9);
      g.position.z += dz * Math.min(1, dt * 9);
      g.position.y = r.mode === 'ferry' ? 3.4 : 0;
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
      }
    }
    // cars driven by others
    for (var cid in carMeshes) {
      var cm = carMeshes[cid];
      if (cm.driver && cm.driver !== socket.id) {
        cm.group.position.x += (cm.tx - cm.group.position.x) * Math.min(1, dt * 9);
        cm.group.position.z += (cm.tz - cm.group.position.z) * Math.min(1, dt * 9);
        cm.group.rotation.y = cm.try_;
      }
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
})();
