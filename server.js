// Sealc Park Multiplayer — Render free tier
// In-memory only: no database, nothing stored. Restart = fresh world.
const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const zlib = require('zlib');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Pre-gzipped static files + cache headers (no extra deps; Render free friendly)
const gzCache = new Map();
function serveGz(file, type) {
  return (req, res) => {
    res.set('Content-Type', type);
    res.set('Cache-Control', 'public, max-age=300');
    if ((req.headers['accept-encoding'] || '').includes('gzip')) {
      if (!gzCache.has(file)) gzCache.set(file, zlib.gzipSync(fs.readFileSync(file), { level: 9 }));
      res.set('Content-Encoding', 'gzip');
      return res.send(gzCache.get(file));
    }
    res.sendFile(file);
  };
}
app.get('/', serveGz(path.join(__dirname, 'public', 'index.html'), 'text/html; charset=utf-8'));
app.get('/client.js', serveGz(path.join(__dirname, 'public', 'client.js'), 'application/javascript; charset=utf-8'));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '5m' }));
app.get('/health', (req, res) => res.json({ ok: true, players: players.size }));

const players = new Map(); // socketId -> {id,name,char,x,z,ry,mode,carId}

// Cars: server keeps authoritative position so everyone sees the same cars.
const cars = [
  { id: 0, x: -18, z: 26, ry: 0, color: 0xe74c3c, driver: null },
  { id: 1, x: -12, z: 26, ry: 0, color: 0x3498db, driver: null },
  { id: 2, x: 14, z: 26, ry: Math.PI, color: 0xf1c40f, driver: null },
  { id: 3, x: 20, z: 26, ry: Math.PI, color: 0x2ecc71, driver: null },
];

// Star Ferry: server-authoritative, sails across the harbour and back.
// Harbour runs along z: south pier z=44 (park side), north pier z=104.
const ferry = { x: 0, z: 48, dir: 1, state: 'docked', timer: 6 };
const FERRY_SOUTH = 48, FERRY_NORTH = 100, FERRY_SPEED = 4.5; // units/sec

let ferryTick = 0;
setInterval(() => {
  const dt = 0.1;
  ferryTick++;
  if (ferry.state === 'docked') {
    ferry.timer -= dt;
    if (ferry.timer <= 0) ferry.state = 'sailing';
  } else {
    ferry.z += ferry.dir * FERRY_SPEED * dt;
    if (ferry.dir > 0 && ferry.z >= FERRY_NORTH) { ferry.z = FERRY_NORTH; ferry.dir = -1; ferry.state = 'docked'; ferry.timer = 8; }
    if (ferry.dir < 0 && ferry.z <= FERRY_SOUTH) { ferry.z = FERRY_SOUTH; ferry.dir = 1; ferry.state = 'docked'; ferry.timer = 8; }
  }
  const every = ferry.state === 'sailing' ? 2 : 10; // 5Hz sailing, 1Hz docked
  if (ferryTick % every === 0) {
    io.emit('ferry', { z: Math.round(ferry.z * 100) / 100, dir: ferry.dir, state: ferry.state, timer: Math.max(0, Math.ceil(ferry.timer)) });
  }
}, 100);

function cleanName(n) {
  return String(n || '訪客').replace(/[<>&"']/g, '').trim().slice(0, 16) || '訪客';
}

io.on('connection', (socket) => {
  socket.on('join', (data) => {
    const p = {
      id: socket.id,
      name: cleanName(data && data.name),
      char: Math.max(0, Math.min(9, (data && data.char) | 0)),
      x: (Math.random() - 0.5) * 10, z: 18, ry: Math.PI,
      mode: 'walk', carId: null,
    };
    players.set(socket.id, p);
    socket.emit('welcome', {
      id: socket.id, you: p,
      players: [...players.values()],
      cars, ferry: { z: ferry.z, dir: ferry.dir, state: ferry.state },
    });
    socket.broadcast.emit('playerJoined', p);
    io.emit('count', players.size);
  });

  socket.on('move', (d) => {
    const p = players.get(socket.id);
    if (!p || !d) return;
    p.x = +d.x || 0; p.z = +d.z || 0; p.ry = +d.ry || 0;
    p.mode = d.mode || 'walk';
    if (p.mode === 'drive' && p.carId !== null) {
      const car = cars[p.carId];
      if (car && car.driver === socket.id) { car.x = p.x; car.z = p.z; car.ry = p.ry; }
    }
    socket.broadcast.emit('playerMoved', { id: socket.id, x: p.x, z: p.z, ry: p.ry, mode: p.mode, carId: p.carId });
  });

  socket.on('enterCar', (carId) => {
    const p = players.get(socket.id);
    const car = cars[carId | 0];
    if (!p || !car || car.driver) return;
    car.driver = socket.id; p.carId = car.id; p.mode = 'drive';
    p.x = car.x; p.z = car.z; p.ry = car.ry;
    io.emit('carTaken', { carId: car.id, driver: socket.id });
    socket.emit('youDrive', { carId: car.id, x: car.x, z: car.z, ry: car.ry });
  });

  socket.on('exitCar', () => {
    const p = players.get(socket.id);
    if (!p || p.carId === null) return;
    const car = cars[p.carId];
    if (car && car.driver === socket.id) car.driver = null;
    io.emit('carFree', { carId: p.carId, x: car ? car.x : p.x, z: car ? car.z : p.z, ry: car ? car.ry : p.ry });
    p.carId = null; p.mode = 'walk';
  });

  socket.on('chat', (msg) => {
    const p = players.get(socket.id);
    if (!p) return;
    const text = String(msg || '').replace(/[<>&]/g, '').slice(0, 80);
    if (text) io.emit('chat', { id: socket.id, name: p.name, text });
  });

  socket.on('disconnect', () => {
    const p = players.get(socket.id);
    if (p && p.carId !== null) {
      const car = cars[p.carId];
      if (car && car.driver === socket.id) {
        car.driver = null;
        io.emit('carFree', { carId: car.id, x: car.x, z: car.z, ry: car.ry });
      }
    }
    players.delete(socket.id);
    io.emit('playerLeft', socket.id);
    io.emit('count', players.size);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Sealc Park multiplayer listening on port ' + PORT));
