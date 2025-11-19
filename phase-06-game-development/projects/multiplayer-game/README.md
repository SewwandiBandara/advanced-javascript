# Project 8: Multiplayer Online Game

Build a real-time multiplayer game with Socket.io featuring player matchmaking, authoritative server, and smooth networking.

---

## 🎯 Project Options

Choose one of these multiplayer game types:

### Option A: Battle Royale (Recommended)
- 10-20 players in shrinking arena
- Last player standing wins
- Loot weapons and items
- Safe zone mechanics

### Option B: Racing Game
- 4-8 players racing simultaneously
- Lap-based or point-to-point
- Power-ups and obstacles
- Real-time leaderboard

### Option C: Strategy Game
- Turn-based or real-time strategy
- Resource management
- Unit control
- Player vs player combat

This guide focuses on **Option A: Battle Royale** but concepts apply to all types.

---

## 🎮 Core Features

### Networking
- **Real-time multiplayer** (Socket.io)
- **Authoritative server** (server validates all actions)
- **Client-side prediction** (smooth local movement)
- **Server reconciliation** (correct client mistakes)
- **Lag compensation** (interpolation/extrapolation)

### Matchmaking
- **Lobby system** (waiting room)
- **Auto-match** (fill games automatically)
- **Party system** (join with friends)
- **Spectator mode** (watch after death)

### Gameplay
- **Player movement** (WASD + mouse aim)
- **Combat** (shooting, melee)
- **Inventory** (weapons, items, ammo)
- **Safe zone** (shrinking play area)
- **Loot drops** (from chests and defeated players)
- **Health/armor system**

---

## 🏗️ Architecture

### File Structure

```
multiplayer-game/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.js
│       ├── scenes/
│       │   ├── MenuScene.js
│       │   ├── LobbyScene.js
│       │   ├── GameScene.js
│       │   └── GameOverScene.js
│       ├── network/
│       │   ├── NetworkManager.js
│       │   └── Interpolation.js
│       ├── entities/
│       │   ├── Player.js
│       │   ├── RemotePlayer.js
│       │   ├── Bullet.js
│       │   └── Item.js
│       └── ui/
│           ├── Minimap.js
│           ├── Leaderboard.js
│           └── Inventory.js
├── server/
│   ├── package.json
│   ├── server.js
│   ├── game/
│   │   ├── GameRoom.js
│   │   ├── Player.js
│   │   ├── SafeZone.js
│   │   └── ItemSpawner.js
│   ├── network/
│   │   ├── SocketHandler.js
│   │   └── Validation.js
│   └── utils/
│       ├── Physics.js
│       └── Collision.js
└── shared/
    ├── constants.js
    └── utils.js
```

---

## 💻 Server Implementation

### Main Server

```javascript
// server/server.js
const express = require('express');
const app = express();
const server = require('http').createServer(app);
const io = require('socket.io')(server, {
  cors: { origin: "*" }
});

const GameRoom = require('./game/GameRoom');

const rooms = new Map();
const waitingPlayers = [];

// Serve static files
app.use(express.static('../client/dist'));

io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);

  socket.on('joinQueue', (playerData) => {
    waitingPlayers.push({
      socket,
      data: playerData
    });

    // Try to create game if enough players
    if (waitingPlayers.length >= 10) {
      createGame();
    }

    socket.emit('queueJoined', {
      position: waitingPlayers.length
    });
  });

  socket.on('leaveQueue', () => {
    const index = waitingPlayers.findIndex(p => p.socket.id === socket.id);
    if (index > -1) {
      waitingPlayers.splice(index, 1);
    }
  });

  socket.on('disconnect', () => {
    console.log('Player disconnected:', socket.id);

    // Remove from queue
    const queueIndex = waitingPlayers.findIndex(p => p.socket.id === socket.id);
    if (queueIndex > -1) {
      waitingPlayers.splice(queueIndex, 1);
    }

    // Remove from active game
    rooms.forEach((room, roomId) => {
      room.removePlayer(socket.id);

      if (room.players.size === 0) {
        room.stop();
        rooms.delete(roomId);
      }
    });
  });
});

function createGame() {
  const roomId = `room_${Date.now()}`;
  const room = new GameRoom(roomId, io);

  // Add players to room
  const players = waitingPlayers.splice(0, 10);
  players.forEach(p => {
    p.socket.join(roomId);
    room.addPlayer(p.socket, p.data);
  });

  rooms.set(roomId, room);
  room.start();
}

// Game loop (60 ticks per second)
const TICK_RATE = 60;
const TICK_INTERVAL = 1000 / TICK_RATE;

setInterval(() => {
  rooms.forEach(room => room.update(TICK_INTERVAL));
}, TICK_INTERVAL);

server.listen(3000, () => {
  console.log('Server running on port 3000');
});
```

### GameRoom Class

```javascript
// server/game/GameRoom.js
const Player = require('./Player');
const SafeZone = require('./SafeZone');
const ItemSpawner = require('./ItemSpawner');

class GameRoom {
  constructor(id, io) {
    this.id = id;
    this.io = io;
    this.players = new Map();
    this.bullets = [];
    this.items = [];
    this.state = 'waiting'; // waiting, playing, finished
    this.worldSize = { width: 3000, height: 3000 };
    this.safeZone = new SafeZone(this.worldSize);
    this.itemSpawner = new ItemSpawner();
    this.tickCount = 0;
  }

  addPlayer(socket, data) {
    const player = new Player(socket.id, data.name, this.getSpawnPoint());

    this.players.set(socket.id, player);

    // Setup player event handlers
    this.setupPlayerHandlers(socket);

    // Send game state to player
    socket.emit('gameJoined', {
      roomId: this.id,
      playerId: socket.id,
      players: this.getPlayersState(),
      items: this.items,
      safeZone: this.safeZone.getData()
    });

    // Notify other players
    socket.to(this.id).emit('playerJoined', player.getData());
  }

  setupPlayerHandlers(socket) {
    socket.on('playerInput', (input) => {
      const player = this.players.get(socket.id);
      if (player && player.alive) {
        player.processInput(input);
      }
    });

    socket.on('playerShoot', (data) => {
      const player = this.players.get(socket.id);
      if (player && player.alive && player.canShoot()) {
        this.createBullet(player, data.angle);
      }
    });

    socket.on('pickupItem', (itemId) => {
      const player = this.players.get(socket.id);
      const item = this.items.find(i => i.id === itemId);

      if (player && item && this.checkDistance(player, item, 30)) {
        player.addItem(item);
        this.items = this.items.filter(i => i.id !== itemId);
        this.io.to(this.id).emit('itemPickedUp', {
          playerId: socket.id,
          itemId: itemId
        });
      }
    });
  }

  removePlayer(socketId) {
    const player = this.players.get(socketId);
    if (!player) return;

    // Drop items
    if (player.alive) {
      this.spawnLoot(player.x, player.y, player.inventory);
    }

    this.players.delete(socketId);
    this.io.to(this.id).emit('playerLeft', socketId);
  }

  start() {
    this.state = 'playing';

    // Spawn initial items
    this.items = this.itemSpawner.spawnInitialItems(this.worldSize);

    // Notify all players
    this.io.to(this.id).emit('gameStarted', {
      players: this.getPlayersState(),
      items: this.items
    });
  }

  update(deltaTime) {
    if (this.state !== 'playing') return;

    this.tickCount++;

    // Update players
    this.players.forEach(player => {
      if (player.alive) {
        player.update(deltaTime);

        // Check safe zone damage
        if (!this.safeZone.contains(player.x, player.y)) {
          player.takeDamage(1);

          if (player.health <= 0) {
            this.killPlayer(player);
          }
        }
      }
    });

    // Update bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      bullet.update(deltaTime);

      // Check collision with players
      this.players.forEach(player => {
        if (player.alive && player.id !== bullet.ownerId) {
          if (this.checkCollision(bullet, player)) {
            player.takeDamage(bullet.damage);
            this.bullets.splice(i, 1);

            if (player.health <= 0) {
              this.killPlayer(player, bullet.ownerId);
            }
          }
        }
      });

      // Remove if out of bounds
      if (bullet.isOutOfBounds(this.worldSize)) {
        this.bullets.splice(i, 1);
      }
    }

    // Update safe zone
    this.safeZone.update(deltaTime);

    // Send state to clients (10 times per second)
    if (this.tickCount % 6 === 0) {
      this.broadcastState();
    }

    // Check win condition
    const alivePlayers = Array.from(this.players.values()).filter(p => p.alive);
    if (alivePlayers.length === 1) {
      this.endGame(alivePlayers[0]);
    }
  }

  broadcastState() {
    const state = {
      players: this.getPlayersState(),
      bullets: this.bullets.map(b => b.getData()),
      safeZone: this.safeZone.getData(),
      timestamp: Date.now()
    };

    this.io.to(this.id).emit('gameState', state);
  }

  createBullet(player, angle) {
    const bullet = {
      id: `bullet_${Date.now()}_${player.id}`,
      ownerId: player.id,
      x: player.x + Math.cos(angle) * 30,
      y: player.y + Math.sin(angle) * 30,
      vx: Math.cos(angle) * 500,
      vy: Math.sin(angle) * 500,
      damage: player.weapon.damage,
      update(dt) {
        this.x += this.vx * dt / 1000;
        this.y += this.vy * dt / 1000;
      },
      isOutOfBounds(worldSize) {
        return this.x < 0 || this.x > worldSize.width ||
               this.y < 0 || this.y > worldSize.height;
      },
      getData() {
        return { id: this.id, x: this.x, y: this.y, angle };
      }
    };

    this.bullets.push(bullet);
    player.lastShotTime = Date.now();
  }

  killPlayer(player, killerId = null) {
    player.alive = false;

    // Spawn loot
    this.spawnLoot(player.x, player.y, player.inventory);

    // Notify clients
    this.io.to(this.id).emit('playerKilled', {
      playerId: player.id,
      killerId: killerId
    });

    // Award kill
    if (killerId) {
      const killer = this.players.get(killerId);
      if (killer) {
        killer.kills++;
      }
    }
  }

  endGame(winner) {
    this.state = 'finished';

    const results = {
      winner: winner.getData(),
      leaderboard: this.getLeaderboard()
    };

    this.io.to(this.id).emit('gameEnded', results);

    // Clean up after 30 seconds
    setTimeout(() => {
      this.stop();
    }, 30000);
  }

  getPlayersState() {
    return Array.from(this.players.values()).map(p => p.getData());
  }

  getLeaderboard() {
    return Array.from(this.players.values())
      .map(p => ({
        id: p.id,
        name: p.name,
        kills: p.kills,
        alive: p.alive
      }))
      .sort((a, b) => b.kills - a.kills);
  }

  getSpawnPoint() {
    const margin = 100;
    return {
      x: margin + Math.random() * (this.worldSize.width - margin * 2),
      y: margin + Math.random() * (this.worldSize.height - margin * 2)
    };
  }

  checkCollision(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < 20;
  }

  checkDistance(a, b, maxDistance) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < maxDistance;
  }

  spawnLoot(x, y, inventory) {
    inventory.forEach(item => {
      this.items.push({
        ...item,
        x: x + (Math.random() - 0.5) * 50,
        y: y + (Math.random() - 0.5) * 50
      });
    });
  }

  stop() {
    this.state = 'finished';
    console.log(`Room ${this.id} stopped`);
  }
}

module.exports = GameRoom;
```

---

## 💻 Client Implementation

### NetworkManager

```javascript
// client/src/network/NetworkManager.js
import io from 'socket.io-client';

export class NetworkManager {
  constructor(scene) {
    this.scene = scene;
    this.socket = null;
    this.playerId = null;
    this.serverState = null;
    this.interpolationDelay = 100; // ms
    this.stateBuffer = [];
  }

  connect(url = 'http://localhost:3000') {
    this.socket = io(url);
    this.setupHandlers();
  }

  setupHandlers() {
    this.socket.on('connect', () => {
      console.log('Connected to server');
    });

    this.socket.on('gameJoined', (data) => {
      this.playerId = data.playerId;
      this.scene.handleGameJoined(data);
    });

    this.socket.on('gameState', (state) => {
      this.stateBuffer.push({
        state,
        timestamp: Date.now()
      });

      // Keep buffer size reasonable
      if (this.stateBuffer.length > 30) {
        this.stateBuffer.shift();
      }
    });

    this.socket.on('playerJoined', (player) => {
      this.scene.addRemotePlayer(player);
    });

    this.socket.on('playerLeft', (playerId) => {
      this.scene.removeRemotePlayer(playerId);
    });

    this.socket.on('playerKilled', (data) => {
      this.scene.handlePlayerKilled(data);
    });

    this.socket.on('gameEnded', (results) => {
      this.scene.handleGameEnded(results);
    });
  }

  joinQueue(playerName) {
    this.socket.emit('joinQueue', { name: playerName });
  }

  sendInput(input) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('playerInput', input);
    }
  }

  sendShoot(angle) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('playerShoot', { angle });
    }
  }

  getInterpolatedState() {
    const now = Date.now();
    const renderTime = now - this.interpolationDelay;

    // Find two states to interpolate between
    let state0 = null;
    let state1 = null;

    for (let i = 0; i < this.stateBuffer.length - 1; i++) {
      if (this.stateBuffer[i].timestamp <= renderTime &&
          this.stateBuffer[i + 1].timestamp >= renderTime) {
        state0 = this.stateBuffer[i];
        state1 = this.stateBuffer[i + 1];
        break;
      }
    }

    if (!state0 || !state1) {
      return this.stateBuffer[this.stateBuffer.length - 1]?.state || null;
    }

    // Interpolate
    const t = (renderTime - state0.timestamp) / (state1.timestamp - state0.timestamp);
    return this.interpolateStates(state0.state, state1.state, t);
  }

  interpolateStates(state0, state1, t) {
    const interpolated = {
      players: [],
      bullets: state1.bullets,
      safeZone: state1.safeZone
    };

    // Interpolate player positions
    state1.players.forEach(player1 => {
      const player0 = state0.players.find(p => p.id === player1.id);

      if (player0) {
        interpolated.players.push({
          ...player1,
          x: player0.x + (player1.x - player0.x) * t,
          y: player0.y + (player1.y - player0.y) * t
        });
      } else {
        interpolated.players.push(player1);
      }
    });

    return interpolated;
  }
}
```

---

## 🎯 Success Criteria

### Core Features
- [ ] 10+ simultaneous players
- [ ] Smooth real-time movement
- [ ] Client-side prediction
- [ ] Lag compensation
- [ ] Matchmaking system
- [ ] Lobby/waiting room
- [ ] In-game chat (optional)

### Gameplay
- [ ] Player movement and shooting
- [ ] Hit detection
- [ ] Safe zone mechanics
- [ ] Item pickups
- [ ] Health/armor system
- [ ] Death and respawn
- [ ] Win condition
- [ ] Leaderboard

### Polish
- [ ] Minimap
- [ ] Kill feed
- [ ] Sound effects
- [ ] Visual feedback for hits
- [ ] Smooth interpolation
- [ ] Connection status indicator
- [ ] Spectator mode

---

## 🚀 Extensions

1. **Advanced Networking**
   - Delta compression
   - Interest management
   - Anti-cheat measures
   - Reconnection handling

2. **More Features**
   - Voice chat
   - Replays
   - Ranked matchmaking
   - Cosmetics/skins
   - Emotes

3. **Analytics**
   - Player stats
   - Match history
   - Heatmaps
   - Balance metrics

---

## 📚 Resources

- [Socket.io Documentation](https://socket.io/docs/)
- [Multiplayer Game Programming](https://www.gabrielgambetta.com/client-server-game-architecture.html)
- [Fast-Paced Multiplayer](https://www.gabrielgambetta.com/client-side-prediction-server-reconciliation.html)
- [Lag Compensation Techniques](https://developer.valvesoftware.com/wiki/Latency_Compensating_Methods_in_Client/Server_In-game_Protocol_Design_and_Optimization)

---

**Good luck building your multiplayer game!** 🎮🌐
