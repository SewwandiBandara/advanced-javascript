# Advanced Game Features

## 🎯 What You'll Learn

- AI and pathfinding (A* algorithm)
- Procedural generation
- Networking and multiplayer
- Save systems
- Sound management
- Mobile optimization

---

## 1. A* Pathfinding

```javascript
class AStar {
  constructor(grid) {
    this.grid = grid; // 2D array: 0 = walkable, 1 = blocked
    this.width = grid[0].length;
    this.height = grid.length;
  }

  findPath(start, end) {
    const openSet = [start];
    const closedSet = [];
    const cameFrom = new Map();

    const gScore = new Map();
    const fScore = new Map();

    gScore.set(this.key(start), 0);
    fScore.set(this.key(start), this.heuristic(start, end));

    while (openSet.length > 0) {
      // Get node with lowest fScore
      let current = openSet[0];
      let currentIdx = 0;

      for (let i = 1; i < openSet.length; i++) {
        if (fScore.get(this.key(openSet[i])) < fScore.get(this.key(current))) {
          current = openSet[i];
          currentIdx = i;
        }
      }

      // Reached goal
      if (current.x === end.x && current.y === end.y) {
        return this.reconstructPath(cameFrom, current);
      }

      // Move current from open to closed
      openSet.splice(currentIdx, 1);
      closedSet.push(current);

      // Check neighbors
      const neighbors = this.getNeighbors(current);

      for (const neighbor of neighbors) {
        if (closedSet.some(n => n.x === neighbor.x && n.y === neighbor.y)) {
          continue;
        }

        const tentativeGScore = gScore.get(this.key(current)) + 1;

        if (!openSet.some(n => n.x === neighbor.x && n.y === neighbor.y)) {
          openSet.push(neighbor);
        } else if (tentativeGScore >= gScore.get(this.key(neighbor))) {
          continue;
        }

        cameFrom.set(this.key(neighbor), current);
        gScore.set(this.key(neighbor), tentativeGScore);
        fScore.set(this.key(neighbor), tentativeGScore + this.heuristic(neighbor, end));
      }
    }

    return []; // No path found
  }

  heuristic(a, b) {
    // Manhattan distance
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }

  getNeighbors(node) {
    const neighbors = [];
    const dirs = [
      { x: 0, y: -1 }, // up
      { x: 1, y: 0 },  // right
      { x: 0, y: 1 },  // down
      { x: -1, y: 0 }  // left
    ];

    for (const dir of dirs) {
      const x = node.x + dir.x;
      const y = node.y + dir.y;

      if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
        if (this.grid[y][x] === 0) { // Walkable
          neighbors.push({ x, y });
        }
      }
    }

    return neighbors;
  }

  reconstructPath(cameFrom, current) {
    const path = [current];

    while (cameFrom.has(this.key(current))) {
      current = cameFrom.get(this.key(current));
      path.unshift(current);
    }

    return path;
  }

  key(node) {
    return `${node.x},${node.y}`;
  }
}

// Usage
const grid = [
  [0, 0, 0, 1, 0],
  [0, 1, 0, 1, 0],
  [0, 1, 0, 0, 0],
  [0, 0, 0, 1, 0],
  [0, 0, 0, 0, 0]
];

const astar = new AStar(grid);
const path = astar.findPath({ x: 0, y: 0 }, { x: 4, y: 4 });
console.log(path); // [{x:0,y:0}, {x:1,y:0}, ...]
```

### Simple Enemy AI with Pathfinding

```javascript
class Enemy {
  constructor(x, y, grid) {
    this.x = x;
    this.y = y;
    this.grid = grid;
    this.path = [];
    this.pathIndex = 0;
    this.speed = 50;
    this.state = 'patrol';
    this.patrolPoints = [
      { x: 5, y: 5 },
      { x: 10, y: 5 },
      { x: 10, y: 10 },
      { x: 5, y: 10 }
    ];
    this.currentPatrolPoint = 0;
  }

  update(deltaTime, playerPos) {
    const dt = deltaTime / 1000;

    switch (this.state) {
      case 'patrol':
        this.patrol(dt);
        this.checkPlayerDistance(playerPos);
        break;
      case 'chase':
        this.chasePlayer(playerPos, dt);
        this.checkPlayerDistance(playerPos);
        break;
    }
  }

  patrol(dt) {
    const target = this.patrolPoints[this.currentPatrolPoint];

    if (!this.path.length) {
      const astar = new AStar(this.grid);
      this.path = astar.findPath(
        { x: Math.floor(this.x), y: Math.floor(this.y) },
        target
      );
      this.pathIndex = 0;
    }

    this.followPath(dt);

    // Reached patrol point
    if (Math.abs(this.x - target.x) < 0.1 && Math.abs(this.y - target.y) < 0.1) {
      this.currentPatrolPoint = (this.currentPatrolPoint + 1) % this.patrolPoints.length;
      this.path = [];
    }
  }

  chasePlayer(playerPos, dt) {
    // Recalculate path periodically
    if (Math.random() < 0.05 || !this.path.length) {
      const astar = new AStar(this.grid);
      this.path = astar.findPath(
        { x: Math.floor(this.x), y: Math.floor(this.y) },
        { x: Math.floor(playerPos.x), y: Math.floor(playerPos.y) }
      );
      this.pathIndex = 0;
    }

    this.followPath(dt);
  }

  followPath(dt) {
    if (this.path.length === 0 || this.pathIndex >= this.path.length) return;

    const target = this.path[this.pathIndex];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 0.1) {
      this.pathIndex++;
    } else {
      this.x += (dx / distance) * this.speed * dt;
      this.y += (dy / distance) * this.speed * dt;
    }
  }

  checkPlayerDistance(playerPos) {
    const dx = playerPos.x - this.x;
    const dy = playerPos.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 5) {
      this.state = 'chase';
    } else if (distance > 10) {
      this.state = 'patrol';
      this.path = [];
    }
  }
}
```

---

## 2. Procedural Generation

### Dungeon Generation

```javascript
class DungeonGenerator {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.grid = [];
    this.rooms = [];
  }

  generate() {
    // Initialize grid with walls
    for (let y = 0; y < this.height; y++) {
      this.grid[y] = [];
      for (let x = 0; x < this.width; x++) {
        this.grid[y][x] = 1; // Wall
      }
    }

    // Generate rooms
    const numRooms = 10;
    for (let i = 0; i < numRooms; i++) {
      const room = this.createRoom();
      if (!this.roomOverlaps(room)) {
        this.rooms.push(room);
        this.carveRoom(room);
      }
    }

    // Connect rooms with corridors
    for (let i = 0; i < this.rooms.length - 1; i++) {
      this.createCorridor(this.rooms[i], this.rooms[i + 1]);
    }

    return this.grid;
  }

  createRoom() {
    const width = Math.floor(Math.random() * 6) + 4;
    const height = Math.floor(Math.random() * 6) + 4;
    const x = Math.floor(Math.random() * (this.width - width - 2)) + 1;
    const y = Math.floor(Math.random() * (this.height - height - 2)) + 1;

    return { x, y, width, height };
  }

  roomOverlaps(room) {
    return this.rooms.some(r => {
      return !(
        room.x + room.width < r.x ||
        room.x > r.x + r.width ||
        room.y + room.height < r.y ||
        room.y > r.y + r.height
      );
    });
  }

  carveRoom(room) {
    for (let y = room.y; y < room.y + room.height; y++) {
      for (let x = room.x; x < room.x + room.width; x++) {
        this.grid[y][x] = 0; // Floor
      }
    }
  }

  createCorridor(room1, room2) {
    const x1 = Math.floor(room1.x + room1.width / 2);
    const y1 = Math.floor(room1.y + room1.height / 2);
    const x2 = Math.floor(room2.x + room2.width / 2);
    const y2 = Math.floor(room2.y + room2.height / 2);

    // Horizontal then vertical
    if (Math.random() < 0.5) {
      this.carveHorizontalCorridor(x1, x2, y1);
      this.carveVerticalCorridor(y1, y2, x2);
    } else {
      this.carveVerticalCorridor(y1, y2, x1);
      this.carveHorizontalCorridor(x1, x2, y2);
    }
  }

  carveHorizontalCorridor(x1, x2, y) {
    const start = Math.min(x1, x2);
    const end = Math.max(x1, x2);

    for (let x = start; x <= end; x++) {
      this.grid[y][x] = 0;
    }
  }

  carveVerticalCorridor(y1, y2, x) {
    const start = Math.min(y1, y2);
    const end = Math.max(y1, y2);

    for (let y = start; y <= end; y++) {
      this.grid[y][x] = 0;
    }
  }
}

// Usage
const dungeon = new DungeonGenerator(50, 50);
const grid = dungeon.generate();
```

### Perlin Noise Terrain

```javascript
class PerlinNoise {
  constructor(seed = Math.random()) {
    this.seed = seed;
    this.gradients = {};
    this.memory = {};
  }

  rand(x, y) {
    const n = Math.sin(x * 12.9898 + y * 78.233 + this.seed) * 43758.5453;
    return n - Math.floor(n);
  }

  dot(g, x, y) {
    return g.x * x + g.y * y;
  }

  smootherStep(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  getGradient(x, y) {
    const key = `${x},${y}`;

    if (this.gradients[key]) {
      return this.gradients[key];
    }

    const theta = this.rand(x, y) * 2 * Math.PI;
    this.gradients[key] = { x: Math.cos(theta), y: Math.sin(theta) };
    return this.gradients[key];
  }

  noise(x, y) {
    const x0 = Math.floor(x);
    const x1 = x0 + 1;
    const y0 = Math.floor(y);
    const y1 = y0 + 1;

    const sx = x - x0;
    const sy = y - y0;

    const n0 = this.dot(this.getGradient(x0, y0), x - x0, y - y0);
    const n1 = this.dot(this.getGradient(x1, y0), x - x1, y - y0);
    const ix0 = n0 + this.smootherStep(sx) * (n1 - n0);

    const n2 = this.dot(this.getGradient(x0, y1), x - x0, y - y1);
    const n3 = this.dot(this.getGradient(x1, y1), x - x1, y - y1);
    const ix1 = n2 + this.smootherStep(sx) * (n3 - n2);

    return ix0 + this.smootherStep(sy) * (ix1 - ix0);
  }

  octaveNoise(x, y, octaves = 4, persistence = 0.5) {
    let total = 0;
    let frequency = 1;
    let amplitude = 1;
    let maxValue = 0;

    for (let i = 0; i < octaves; i++) {
      total += this.noise(x * frequency, y * frequency) * amplitude;
      maxValue += amplitude;
      amplitude *= persistence;
      frequency *= 2;
    }

    return total / maxValue;
  }
}

// Generate terrain
function generateTerrain(width, height) {
  const perlin = new PerlinNoise();
  const terrain = [];

  for (let y = 0; y < height; y++) {
    terrain[y] = [];
    for (let x = 0; x < width; x++) {
      const value = perlin.octaveNoise(x * 0.05, y * 0.05);

      if (value < -0.2) terrain[y][x] = 'water';
      else if (value < 0.0) terrain[y][x] = 'sand';
      else if (value < 0.4) terrain[y][x] = 'grass';
      else if (value < 0.7) terrain[y][x] = 'forest';
      else terrain[y][x] = 'mountain';
    }
  }

  return terrain;
}
```

---

## 3. Multiplayer with Socket.io

### Server

```javascript
// server.js
const express = require('express');
const app = express();
const server = require('http').createServer(app);
const io = require('socket.io')(server);

const players = {};
const projectiles = [];

io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);

  // Create new player
  players[socket.id] = {
    id: socket.id,
    x: Math.random() * 800,
    y: Math.random() * 600,
    rotation: 0,
    health: 100
  };

  // Send current players to new player
  socket.emit('currentPlayers', players);

  // Notify all players of new player
  socket.broadcast.emit('newPlayer', players[socket.id]);

  // Player movement
  socket.on('playerMovement', (data) => {
    if (players[socket.id]) {
      players[socket.id].x = data.x;
      players[socket.id].y = data.y;
      players[socket.id].rotation = data.rotation;

      socket.broadcast.emit('playerMoved', players[socket.id]);
    }
  });

  // Player shoot
  socket.on('playerShoot', (data) => {
    const projectile = {
      id: Date.now() + socket.id,
      x: data.x,
      y: data.y,
      vx: Math.cos(data.rotation) * 500,
      vy: Math.sin(data.rotation) * 500,
      ownerId: socket.id
    };

    projectiles.push(projectile);
    io.emit('newProjectile', projectile);
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('Player disconnected:', socket.id);
    delete players[socket.id];
    io.emit('playerDisconnected', socket.id);
  });
});

// Game loop (server-side physics)
setInterval(() => {
  // Update projectiles
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.vx * 0.016;
    p.y += p.vy * 0.016;

    // Check collision with players
    for (const id in players) {
      if (id !== p.ownerId) {
        const player = players[id];
        const dx = player.x - p.x;
        const dy = player.y - p.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 20) {
          player.health -= 10;
          projectiles.splice(i, 1);

          io.emit('playerHit', { id, health: player.health });

          if (player.health <= 0) {
            io.emit('playerDied', id);
          }

          break;
        }
      }
    }

    // Remove if out of bounds
    if (p.x < 0 || p.x > 800 || p.y < 0 || p.y > 600) {
      projectiles.splice(i, 1);
    }
  }
}, 16);

server.listen(3000, () => {
  console.log('Server running on port 3000');
});
```

### Client

```javascript
// client.js
import io from 'socket.io-client';

class MultiplayerGame {
  constructor() {
    this.socket = io('http://localhost:3000');
    this.players = {};
    this.setupSocketListeners();
  }

  setupSocketListeners() {
    this.socket.on('currentPlayers', (players) => {
      Object.values(players).forEach(player => {
        if (player.id === this.socket.id) {
          this.createLocalPlayer(player);
        } else {
          this.createRemotePlayer(player);
        }
      });
    });

    this.socket.on('newPlayer', (player) => {
      this.createRemotePlayer(player);
    });

    this.socket.on('playerMoved', (player) => {
      if (this.players[player.id]) {
        this.players[player.id].x = player.x;
        this.players[player.id].y = player.y;
        this.players[player.id].rotation = player.rotation;
      }
    });

    this.socket.on('playerDisconnected', (id) => {
      if (this.players[id]) {
        this.players[id].destroy();
        delete this.players[id];
      }
    });

    this.socket.on('newProjectile', (data) => {
      this.createProjectile(data);
    });

    this.socket.on('playerHit', (data) => {
      if (this.players[data.id]) {
        this.players[data.id].health = data.health;
        this.players[data.id].flashRed();
      }
    });

    this.socket.on('playerDied', (id) => {
      if (this.players[id]) {
        this.players[id].die();
      }
    });
  }

  update() {
    if (this.localPlayer) {
      // Send position to server
      this.socket.emit('playerMovement', {
        x: this.localPlayer.x,
        y: this.localPlayer.y,
        rotation: this.localPlayer.rotation
      });
    }
  }

  shoot() {
    this.socket.emit('playerShoot', {
      x: this.localPlayer.x,
      y: this.localPlayer.y,
      rotation: this.localPlayer.rotation
    });
  }
}
```

---

## 4. Save Systems

### localStorage

```javascript
class SaveManager {
  constructor(gameKey = 'my-game') {
    this.key = gameKey;
  }

  save(data) {
    try {
      localStorage.setItem(this.key, JSON.stringify(data));
      return true;
    } catch (e) {
      console.error('Failed to save:', e);
      return false;
    }
  }

  load() {
    try {
      const data = localStorage.getItem(this.key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Failed to load:', e);
      return null;
    }
  }

  delete() {
    localStorage.removeItem(this.key);
  }

  exists() {
    return localStorage.getItem(this.key) !== null;
  }
}

// Usage
const saveManager = new SaveManager();

// Save game state
saveManager.save({
  level: 5,
  score: 12500,
  playerHealth: 75,
  inventory: ['sword', 'shield', 'potion'],
  completedQuests: [1, 2, 3, 7],
  settings: {
    musicVolume: 0.7,
    sfxVolume: 0.9,
    difficulty: 'normal'
  }
});

// Load game state
const savedData = saveManager.load();
if (savedData) {
  this.level = savedData.level;
  this.score = savedData.score;
  // ... restore state
}
```

### IndexedDB

```javascript
class IndexedDBManager {
  constructor(dbName = 'GameDB', version = 1) {
    this.dbName = dbName;
    this.version = version;
    this.db = null;
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        this.db = event.target.result;

        // Create object stores
        if (!this.db.objectStoreNames.contains('saves')) {
          this.db.createObjectStore('saves', { keyPath: 'id', autoIncrement: true });
        }

        if (!this.db.objectStoreNames.contains('settings')) {
          this.db.createObjectStore('settings', { keyPath: 'key' });
        }
      };
    });
  }

  async save(storeName, data) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.add(data);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async load(storeName, id) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async loadAll(storeName) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async delete(storeName, id) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}

// Usage
const db = new IndexedDBManager();
await db.init();

// Save game
const saveId = await db.save('saves', {
  timestamp: Date.now(),
  level: 5,
  playerData: { x: 100, y: 200, health: 75 }
});

// Load all saves
const saves = await db.loadAll('saves');
console.log('All saves:', saves);

// Load specific save
const savedGame = await db.load('saves', saveId);
```

---

## 🎯 Key Takeaways

1. **AI/Pathfinding**: A* algorithm for intelligent navigation
2. **Procedural Generation**: Create infinite, varied content
3. **Multiplayer**: Real-time networking with Socket.io
4. **Save Systems**: localStorage for simple, IndexedDB for complex data

---

## 📚 Next Steps

- Build [Platformer Project](../projects/platformer-game/)
- Build [Multiplayer Project](../projects/multiplayer-game/)
- Explore [Resources](../resources/)
