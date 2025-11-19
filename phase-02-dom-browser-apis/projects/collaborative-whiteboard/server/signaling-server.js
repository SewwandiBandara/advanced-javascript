/**
 * Signaling Server for WebRTC Collaborative Whiteboard
 * Handles peer discovery and WebRTC signaling
 */

const WebSocket = require('ws');
const http = require('http');

class SignalingServer {
  constructor(port = 8080) {
    this.port = port;
    this.rooms = new Map(); // roomId -> Set of clients
    this.clients = new Map(); // ws -> { peerId, roomId }
  }

  start() {
    const server = http.createServer();
    this.wss = new WebSocket.Server({ server });

    this.wss.on('connection', (ws) => {
      console.log('Client connected');

      ws.on('message', (message) => {
        this.handleMessage(ws, message);
      });

      ws.on('close', () => {
        this.handleDisconnect(ws);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
      });
    });

    server.listen(this.port, () => {
      console.log(`Signaling server running on port ${this.port}`);
    });
  }

  handleMessage(ws, message) {
    try {
      const data = JSON.parse(message);
      console.log('Message:', data.type, 'from', data.peerId || data.from);

      switch (data.type) {
        case 'join':
          this.handleJoin(ws, data);
          break;

        case 'leave':
          this.handleLeave(ws, data);
          break;

        case 'offer':
        case 'answer':
        case 'ice-candidate':
          this.forwardMessage(ws, data);
          break;

        default:
          console.warn('Unknown message type:', data.type);
      }
    } catch (error) {
      console.error('Failed to handle message:', error);
    }
  }

  handleJoin(ws, data) {
    const { roomId, peerId } = data;

    // Store client info
    this.clients.set(ws, { peerId, roomId });

    // Create room if doesn't exist
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new Set());
    }

    const room = this.rooms.get(roomId);

    // Send list of existing peers to new client
    const existingPeers = Array.from(room)
      .map(client => this.clients.get(client).peerId)
      .filter(id => id !== peerId);

    this.send(ws, {
      type: 'peers',
      peers: existingPeers
    });

    // Notify existing peers about new peer
    this.broadcastToRoom(roomId, {
      type: 'peer-joined',
      peerId
    }, ws);

    // Add client to room
    room.add(ws);

    console.log(`Peer ${peerId} joined room ${roomId}`);
    console.log(`Room ${roomId} now has ${room.size} peers`);
  }

  handleLeave(ws, data) {
    const client = this.clients.get(ws);
    if (!client) return;

    const { peerId, roomId } = client;
    const room = this.rooms.get(roomId);

    if (room) {
      room.delete(ws);

      // Notify others
      this.broadcastToRoom(roomId, {
        type: 'peer-left',
        peerId
      });

      // Clean up empty room
      if (room.size === 0) {
        this.rooms.delete(roomId);
        console.log(`Room ${roomId} deleted (empty)`);
      } else {
        console.log(`Peer ${peerId} left room ${roomId}`);
        console.log(`Room ${roomId} now has ${room.size} peers`);
      }
    }

    this.clients.delete(ws);
  }

  handleDisconnect(ws) {
    const client = this.clients.get(ws);
    if (client) {
      console.log(`Client ${client.peerId} disconnected`);
      this.handleLeave(ws, client);
    } else {
      console.log('Unknown client disconnected');
    }
  }

  forwardMessage(ws, data) {
    const { to, from } = data;

    // Find target client
    const targetWs = this.findPeerWebSocket(to, data.roomId);

    if (targetWs) {
      this.send(targetWs, {
        ...data,
        from
      });
    } else {
      console.warn(`Peer ${to} not found`);
    }
  }

  findPeerWebSocket(peerId, roomId) {
    const room = this.rooms.get(roomId);
    if (!room) return null;

    for (const ws of room) {
      const client = this.clients.get(ws);
      if (client && client.peerId === peerId) {
        return ws;
      }
    }

    return null;
  }

  broadcastToRoom(roomId, message, excludeWs = null) {
    const room = this.rooms.get(roomId);
    if (!room) return;

    room.forEach(ws => {
      if (ws !== excludeWs && ws.readyState === WebSocket.OPEN) {
        this.send(ws, message);
      }
    });
  }

  send(ws, message) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  getRoomStats() {
    const stats = {};
    this.rooms.forEach((clients, roomId) => {
      stats[roomId] = {
        peerCount: clients.size,
        peers: Array.from(clients).map(ws => this.clients.get(ws)?.peerId)
      };
    });
    return stats;
  }

  getStats() {
    return {
      totalClients: this.clients.size,
      totalRooms: this.rooms.size,
      rooms: this.getRoomStats()
    };
  }
}

// Start server
const port = process.env.PORT || 8080;
const server = new SignalingServer(port);
server.start();

// Log stats every 30 seconds
setInterval(() => {
  const stats = server.getStats();
  console.log('\n=== Server Stats ===');
  console.log(`Clients: ${stats.totalClients}`);
  console.log(`Rooms: ${stats.totalRooms}`);
  if (stats.totalRooms > 0) {
    console.log('Room details:');
    Object.entries(stats.rooms).forEach(([roomId, room]) => {
      console.log(`  ${roomId}: ${room.peerCount} peers`);
    });
  }
  console.log('==================\n');
}, 30000);

module.exports = SignalingServer;
