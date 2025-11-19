/**
 * RTCManager.js
 * Manages WebRTC peer connections for real-time collaboration
 */

export class RTCManager {
  constructor(signalingUrl, options = {}) {
    this.signalingUrl = signalingUrl;
    this.options = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ],
      ...options
    };

    // State
    this.localId = this.generateId();
    this.peers = new Map(); // peerId -> PeerConnection
    this.dataChannels = new Map(); // peerId -> DataChannel
    this.roomId = null;

    // Callbacks
    this.onPeerJoined = null;
    this.onPeerLeft = null;
    this.onDataReceived = null;
    this.onConnectionStateChange = null;

    // Signaling
    this.signaling = null;

    // Throttle for drawing updates
    this.updateQueue = new Map(); // peerId -> queue
    this.updateThrottle = 16; // ~60fps
  }

  generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Connect to signaling server
  async connect(roomId) {
    this.roomId = roomId;

    return new Promise((resolve, reject) => {
      this.signaling = new WebSocket(this.signalingUrl);

      this.signaling.onopen = () => {
        console.log('Connected to signaling server');
        this.joinRoom(roomId);
        resolve();
      };

      this.signaling.onerror = (error) => {
        console.error('Signaling error:', error);
        reject(error);
      };

      this.signaling.onmessage = (event) => {
        this.handleSignalingMessage(JSON.parse(event.data));
      };

      this.signaling.onclose = () => {
        console.log('Disconnected from signaling server');
        this.cleanup();
      };
    });
  }

  // Join a room
  joinRoom(roomId) {
    this.send({
      type: 'join',
      roomId,
      peerId: this.localId
    });
  }

  // Send signaling message
  send(message) {
    if (this.signaling && this.signaling.readyState === WebSocket.OPEN) {
      this.signaling.send(JSON.stringify(message));
    }
  }

  // Handle signaling messages
  async handleSignalingMessage(message) {
    console.log('Signaling message:', message.type);

    switch (message.type) {
      case 'peer-joined':
        await this.handlePeerJoined(message.peerId);
        break;

      case 'peer-left':
        this.handlePeerLeft(message.peerId);
        break;

      case 'offer':
        await this.handleOffer(message.from, message.offer);
        break;

      case 'answer':
        await this.handleAnswer(message.from, message.answer);
        break;

      case 'ice-candidate':
        await this.handleIceCandidate(message.from, message.candidate);
        break;

      case 'peers':
        // List of existing peers in room
        for (const peerId of message.peers) {
          if (peerId !== this.localId) {
            await this.createOffer(peerId);
          }
        }
        break;
    }
  }

  // Create peer connection
  createPeerConnection(peerId) {
    const pc = new RTCPeerConnection(this.options);

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.send({
          type: 'ice-candidate',
          to: peerId,
          from: this.localId,
          candidate: event.candidate
        });
      }
    };

    // Monitor connection state
    pc.onconnectionstatechange = () => {
      console.log(`Peer ${peerId} connection state:`, pc.connectionState);

      if (this.onConnectionStateChange) {
        this.onConnectionStateChange(peerId, pc.connectionState);
      }

      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        this.removePeer(peerId);
      }
    };

    // Handle incoming data channel
    pc.ondatachannel = (event) => {
      this.setupDataChannel(peerId, event.channel);
    };

    this.peers.set(peerId, pc);
    return pc;
  }

  // Create data channel
  createDataChannel(peerId, label = 'whiteboard') {
    const pc = this.peers.get(peerId);
    if (!pc) return null;

    const channel = pc.createDataChannel(label, {
      ordered: false, // Allow out-of-order for lower latency
      maxRetransmits: 0 // Don't retry, newer data is more important
    });

    this.setupDataChannel(peerId, channel);
    return channel;
  }

  // Setup data channel event handlers
  setupDataChannel(peerId, channel) {
    channel.onopen = () => {
      console.log(`Data channel with ${peerId} opened`);
    };

    channel.onclose = () => {
      console.log(`Data channel with ${peerId} closed`);
      this.dataChannels.delete(peerId);
    };

    channel.onerror = (error) => {
      console.error(`Data channel error with ${peerId}:`, error);
    };

    channel.onmessage = (event) => {
      this.handleDataMessage(peerId, event.data);
    };

    this.dataChannels.set(peerId, channel);
  }

  // Handle data messages
  handleDataMessage(peerId, data) {
    try {
      const message = JSON.parse(data);

      if (this.onDataReceived) {
        this.onDataReceived(peerId, message);
      }
    } catch (error) {
      console.error('Failed to parse data message:', error);
    }
  }

  // Create and send offer
  async createOffer(peerId) {
    const pc = this.createPeerConnection(peerId);
    const dataChannel = this.createDataChannel(peerId);

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      this.send({
        type: 'offer',
        to: peerId,
        from: this.localId,
        offer: pc.localDescription
      });
    } catch (error) {
      console.error('Error creating offer:', error);
    }
  }

  // Handle incoming offer
  async handleOffer(peerId, offer) {
    const pc = this.createPeerConnection(peerId);

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      this.send({
        type: 'answer',
        to: peerId,
        from: this.localId,
        answer: pc.localDescription
      });
    } catch (error) {
      console.error('Error handling offer:', error);
    }
  }

  // Handle incoming answer
  async handleAnswer(peerId, answer) {
    const pc = this.peers.get(peerId);
    if (!pc) return;

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
    } catch (error) {
      console.error('Error handling answer:', error);
    }
  }

  // Handle ICE candidate
  async handleIceCandidate(peerId, candidate) {
    const pc = this.peers.get(peerId);
    if (!pc) return;

    try {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (error) {
      console.error('Error adding ICE candidate:', error);
    }
  }

  // Handle peer joined
  async handlePeerJoined(peerId) {
    console.log('Peer joined:', peerId);

    if (this.onPeerJoined) {
      this.onPeerJoined(peerId);
    }

    // Create offer to new peer
    await this.createOffer(peerId);
  }

  // Handle peer left
  handlePeerLeft(peerId) {
    console.log('Peer left:', peerId);

    if (this.onPeerLeft) {
      this.onPeerLeft(peerId);
    }

    this.removePeer(peerId);
  }

  // Remove peer
  removePeer(peerId) {
    const pc = this.peers.get(peerId);
    if (pc) {
      pc.close();
      this.peers.delete(peerId);
    }

    const channel = this.dataChannels.get(peerId);
    if (channel) {
      channel.close();
      this.dataChannels.delete(peerId);
    }

    this.updateQueue.delete(peerId);
  }

  // Broadcast data to all peers
  broadcast(data, excludePeerId = null) {
    const message = JSON.stringify(data);

    this.dataChannels.forEach((channel, peerId) => {
      if (peerId !== excludePeerId && channel.readyState === 'open') {
        try {
          channel.send(message);
        } catch (error) {
          console.error(`Failed to send to ${peerId}:`, error);
        }
      }
    });
  }

  // Send data to specific peer
  sendToPeer(peerId, data) {
    const channel = this.dataChannels.get(peerId);
    if (channel && channel.readyState === 'open') {
      try {
        channel.send(JSON.stringify(data));
      } catch (error) {
        console.error(`Failed to send to ${peerId}:`, error);
      }
    }
  }

  // Throttled broadcast for drawing updates
  broadcastThrottled(data) {
    // Broadcast immediately to local
    if (this.onDataReceived) {
      this.onDataReceived(this.localId, data);
    }

    // Queue for peers
    this.dataChannels.forEach((channel, peerId) => {
      if (!this.updateQueue.has(peerId)) {
        this.updateQueue.set(peerId, []);
        this.scheduleUpdate(peerId);
      }
      this.updateQueue.get(peerId).push(data);
    });
  }

  // Schedule throttled update
  scheduleUpdate(peerId) {
    setTimeout(() => {
      const queue = this.updateQueue.get(peerId);
      if (!queue || queue.length === 0) return;

      // Batch updates
      const batch = {
        type: 'batch',
        operations: queue.splice(0, queue.length)
      };

      this.sendToPeer(peerId, batch);

      // Schedule next if queue not empty
      if (queue.length > 0) {
        this.scheduleUpdate(peerId);
      }
    }, this.updateThrottle);
  }

  // Get connection stats
  async getStats() {
    const stats = {};

    for (const [peerId, pc] of this.peers) {
      const peerStats = await pc.getStats();
      stats[peerId] = {
        connectionState: pc.connectionState,
        iceConnectionState: pc.iceConnectionState,
        stats: Array.from(peerStats.values())
      };
    }

    return stats;
  }

  // Cleanup
  cleanup() {
    // Close all peer connections
    this.peers.forEach((pc, peerId) => {
      pc.close();
    });

    this.peers.clear();
    this.dataChannels.clear();
    this.updateQueue.clear();

    if (this.signaling) {
      this.signaling.close();
      this.signaling = null;
    }
  }

  // Disconnect
  disconnect() {
    if (this.roomId) {
      this.send({
        type: 'leave',
        roomId: this.roomId,
        peerId: this.localId
      });
    }

    this.cleanup();
  }
}

export default RTCManager;
