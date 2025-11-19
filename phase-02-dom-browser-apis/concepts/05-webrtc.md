# WebRTC & Real-Time Communication

## 🎯 What You'll Learn

- WebRTC fundamentals and architecture
- Peer-to-peer connections (RTCPeerConnection)
- Media streams (getUserMedia)
- Data channels for real-time communication
- Signaling server implementation
- STUN/TURN servers for NAT traversal
- Building video chat and collaborative applications

---

## 1. WebRTC Overview

### What is WebRTC?

WebRTC (Web Real-Time Communication) enables peer-to-peer communication in browsers without plugins.

**Three Main APIs:**
1. **getUserMedia** - Access camera/microphone
2. **RTCPeerConnection** - Peer-to-peer audio/video
3. **RTCDataChannel** - Peer-to-peer data transfer

### Connection Flow

```
Peer A                    Signaling Server                Peer B
  |                              |                           |
  |------- Create Offer -------->|                           |
  |                              |-------- Offer ----------->|
  |                              |                           |
  |                              |<------- Answer -----------|
  |<------- Answer --------------|                           |
  |                              |                           |
  |<----- ICE Candidates ------->|<----- ICE Candidates ---->|
  |                              |                           |
  |<==========  Direct P2P Connection  ===================>  |
```

---

## 2. Getting Media Streams

### Access Camera and Microphone

```javascript
// Basic media access
async function getMedia() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    // Display in video element
    const video = document.getElementById('localVideo');
    video.srcObject = stream;

    return stream;
  } catch (error) {
    console.error('Error accessing media:', error);
    throw error;
  }
}

// Advanced constraints
async function getMediaAdvanced() {
  const constraints = {
    video: {
      width: { min: 640, ideal: 1920, max: 1920 },
      height: { min: 480, ideal: 1080, max: 1080 },
      frameRate: { ideal: 30, max: 60 },
      facingMode: 'user' // or 'environment' for rear camera
    },
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    }
  };

  return await navigator.mediaDevices.getUserMedia(constraints);
}

// Get available devices
async function getDevices() {
  const devices = await navigator.mediaDevices.enumerateDevices();

  const videoDevices = devices.filter(d => d.kind === 'videoinput');
  const audioDevices = devices.filter(d => d.kind === 'audioinput');
  const audioOutputs = devices.filter(d => d.kind === 'audiooutput');

  console.log('Video devices:', videoDevices);
  console.log('Audio devices:', audioDevices);
  console.log('Audio outputs:', audioOutputs);

  return { videoDevices, audioDevices, audioOutputs };
}

// Switch camera
async function switchCamera(stream, deviceId) {
  // Stop current video track
  stream.getVideoTracks().forEach(track => track.stop());

  // Get new video track
  const newStream = await navigator.mediaDevices.getUserMedia({
    video: { deviceId: { exact: deviceId } },
    audio: false
  });

  // Replace track
  const videoTrack = newStream.getVideoTracks()[0];
  const sender = peerConnection
    .getSenders()
    .find(s => s.track.kind === 'video');

  if (sender) {
    sender.replaceTrack(videoTrack);
  }

  return newStream;
}
```

### Screen Sharing

```javascript
async function getDisplayMedia() {
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: {
        cursor: 'always', // 'always', 'motion', 'never'
        displaySurface: 'monitor' // 'monitor', 'window', 'application', 'browser'
      },
      audio: false
    });

    // Handle screen sharing stopped
    stream.getVideoTracks()[0].addEventListener('ended', () => {
      console.log('Screen sharing stopped');
      // Switch back to camera
    });

    return stream;
  } catch (error) {
    console.error('Error getting display media:', error);
    throw error;
  }
}
```

---

## 3. Peer Connection

### Creating a Connection

```javascript
// ICE servers configuration
const iceServers = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    // TURN server (if needed for strict NAT)
    {
      urls: 'turn:your-turn-server.com:3478',
      username: 'user',
      credential: 'password'
    }
  ]
};

// Create peer connection
const pc = new RTCPeerConnection(iceServers);

// Add local stream
localStream.getTracks().forEach(track => {
  pc.addTrack(track, localStream);
});

// Handle incoming tracks
pc.ontrack = (event) => {
  const remoteVideo = document.getElementById('remoteVideo');
  remoteVideo.srcObject = event.streams[0];
};

// Handle ICE candidates
pc.onicecandidate = (event) => {
  if (event.candidate) {
    // Send candidate to remote peer via signaling
    signalingChannel.send({
      type: 'ice-candidate',
      candidate: event.candidate
    });
  }
};

// Monitor connection state
pc.onconnectionstatechange = () => {
  console.log('Connection state:', pc.connectionState);
  // 'new', 'connecting', 'connected', 'disconnected', 'failed', 'closed'
};

pc.oniceconnectionstatechange = () => {
  console.log('ICE connection state:', pc.iceConnectionState);
  // 'new', 'checking', 'connected', 'completed', 'failed', 'disconnected', 'closed'
};
```

### Offer/Answer Exchange

```javascript
// Caller: Create offer
async function createOffer() {
  try {
    const offer = await pc.createOffer({
      offerToReceiveVideo: true,
      offerToReceiveAudio: true
    });

    await pc.setLocalDescription(offer);

    // Send offer to remote peer
    signalingChannel.send({
      type: 'offer',
      sdp: pc.localDescription
    });
  } catch (error) {
    console.error('Error creating offer:', error);
  }
}

// Callee: Handle offer and create answer
async function handleOffer(offer) {
  try {
    await pc.setRemoteDescription(new RTCSessionDescription(offer));

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    // Send answer back
    signalingChannel.send({
      type: 'answer',
      sdp: pc.localDescription
    });
  } catch (error) {
    console.error('Error handling offer:', error);
  }
}

// Caller: Handle answer
async function handleAnswer(answer) {
  try {
    await pc.setRemoteDescription(new RTCSessionDescription(answer));
  } catch (error) {
    console.error('Error handling answer:', error);
  }
}

// Both: Handle ICE candidates
async function handleIceCandidate(candidate) {
  try {
    await pc.addIceCandidate(new RTCIceCandidate(candidate));
  } catch (error) {
    console.error('Error adding ICE candidate:', error);
  }
}
```

---

## 4. Data Channels

### Creating and Using Data Channels

```javascript
// Create data channel
const dataChannel = pc.createDataChannel('chat', {
  ordered: true, // Guarantee order
  maxRetransmits: 3 // or maxPacketLifeTime
});

// Channel events
dataChannel.onopen = () => {
  console.log('Data channel opened');
  dataChannel.send('Hello!');
};

dataChannel.onclose = () => {
  console.log('Data channel closed');
};

dataChannel.onerror = (error) => {
  console.error('Data channel error:', error);
};

dataChannel.onmessage = (event) => {
  console.log('Received message:', event.data);
};

// Handle incoming data channel
pc.ondatachannel = (event) => {
  const channel = event.channel;

  channel.onopen = () => console.log('Channel opened');
  channel.onmessage = (e) => console.log('Message:', e.data);
};

// Send different data types
dataChannel.send('Text message');
dataChannel.send(JSON.stringify({ type: 'data', value: 42 }));

// Binary data
const buffer = new ArrayBuffer(8);
const view = new Uint8Array(buffer);
view[0] = 255;
dataChannel.send(buffer);

// Blob
const blob = new Blob(['Hello'], { type: 'text/plain' });
dataChannel.send(blob);
```

### Reliable Data Transfer

```javascript
class ReliableDataChannel {
  constructor(peerConnection, label) {
    this.pc = peerConnection;
    this.label = label;
    this.channel = null;
    this.messageQueue = [];
    this.isReady = false;
  }

  create() {
    this.channel = this.pc.createDataChannel(this.label, {
      ordered: true,
      maxRetransmits: 10
    });

    this.channel.onopen = () => {
      this.isReady = true;
      this.flushQueue();
    };

    this.channel.onclose = () => {
      this.isReady = false;
    };

    this.channel.onerror = (error) => {
      console.error('Data channel error:', error);
    };

    return this.channel;
  }

  send(data) {
    if (this.isReady) {
      try {
        this.channel.send(data);
      } catch (error) {
        console.error('Send error:', error);
        this.messageQueue.push(data);
      }
    } else {
      this.messageQueue.push(data);
    }
  }

  flushQueue() {
    while (this.messageQueue.length > 0 && this.isReady) {
      const data = this.messageQueue.shift();
      this.send(data);
    }
  }

  onMessage(callback) {
    if (this.channel) {
      this.channel.onmessage = callback;
    }
  }

  close() {
    if (this.channel) {
      this.channel.close();
    }
  }
}

// Usage
const reliableChannel = new ReliableDataChannel(pc, 'reliable-chat');
reliableChannel.create();
reliableChannel.onMessage((event) => {
  console.log('Received:', event.data);
});
reliableChannel.send('Important message');
```

---

## 5. Signaling Server

### WebSocket Signaling Implementation

```javascript
// Server (Node.js + ws)
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

const rooms = new Map();

wss.on('connection', (ws) => {
  console.log('Client connected');

  ws.on('message', (message) => {
    const data = JSON.parse(message);

    switch (data.type) {
      case 'join':
        handleJoin(ws, data.room);
        break;

      case 'offer':
      case 'answer':
      case 'ice-candidate':
        broadcastToRoom(ws, data.room, data);
        break;

      case 'leave':
        handleLeave(ws, data.room);
        break;
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
    // Clean up rooms
  });
});

function handleJoin(ws, roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }

  const room = rooms.get(roomId);
  room.add(ws);
  ws.roomId = roomId;

  // Notify others in room
  broadcastToRoom(ws, roomId, {
    type: 'peer-joined',
    peerId: getPeerId(ws)
  });
}

function broadcastToRoom(sender, roomId, message) {
  const room = rooms.get(roomId);
  if (!room) return;

  room.forEach(client => {
    if (client !== sender && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(message));
    }
  });
}

function handleLeave(ws, roomId) {
  const room = rooms.get(roomId);
  if (room) {
    room.delete(ws);
    if (room.size === 0) {
      rooms.delete(roomId);
    }
  }
}

// Client
class SignalingClient {
  constructor(serverUrl) {
    this.ws = new WebSocket(serverUrl);
    this.handlers = new Map();

    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const handler = this.handlers.get(data.type);
      if (handler) handler(data);
    };

    this.ws.onopen = () => {
      console.log('Connected to signaling server');
    };

    this.ws.onclose = () => {
      console.log('Disconnected from signaling server');
    };
  }

  on(type, handler) {
    this.handlers.set(type, handler);
  }

  send(data) {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  join(room) {
    this.send({ type: 'join', room });
  }

  sendOffer(room, offer) {
    this.send({ type: 'offer', room, sdp: offer });
  }

  sendAnswer(room, answer) {
    this.send({ type: 'answer', room, sdp: answer });
  }

  sendIceCandidate(room, candidate) {
    this.send({ type: 'ice-candidate', room, candidate });
  }

  leave(room) {
    this.send({ type: 'leave', room });
  }
}
```

---

## 6. Complete Video Chat Example

```javascript
class VideoChat {
  constructor() {
    this.localStream = null;
    this.remoteStream = null;
    this.pc = null;
    this.signaling = new SignalingClient('ws://localhost:8080');

    this.setupSignaling();
  }

  async start() {
    try {
      // Get local media
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });

      document.getElementById('localVideo').srcObject = this.localStream;

      // Join room
      this.signaling.join('room1');
    } catch (error) {
      console.error('Error starting video chat:', error);
    }
  }

  setupSignaling() {
    this.signaling.on('peer-joined', (data) => {
      console.log('Peer joined, creating offer');
      this.createPeerConnection();
      this.createOffer();
    });

    this.signaling.on('offer', async (data) => {
      console.log('Received offer');
      this.createPeerConnection();
      await this.handleOffer(data.sdp);
    });

    this.signaling.on('answer', async (data) => {
      console.log('Received answer');
      await this.handleAnswer(data.sdp);
    });

    this.signaling.on('ice-candidate', async (data) => {
      await this.handleIceCandidate(data.candidate);
    });
  }

  createPeerConnection() {
    this.pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' }
      ]
    });

    // Add local tracks
    this.localStream.getTracks().forEach(track => {
      this.pc.addTrack(track, this.localStream);
    });

    // Handle remote tracks
    this.pc.ontrack = (event) => {
      this.remoteStream = event.streams[0];
      document.getElementById('remoteVideo').srcObject = this.remoteStream;
    };

    // Handle ICE candidates
    this.pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.signaling.sendIceCandidate('room1', event.candidate);
      }
    };

    // Monitor connection
    this.pc.onconnectionstatechange = () => {
      console.log('Connection state:', this.pc.connectionState);
    };
  }

  async createOffer() {
    try {
      const offer = await this.pc.createOffer();
      await this.pc.setLocalDescription(offer);
      this.signaling.sendOffer('room1', offer);
    } catch (error) {
      console.error('Error creating offer:', error);
    }
  }

  async handleOffer(offer) {
    try {
      await this.pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await this.pc.createAnswer();
      await this.pc.setLocalDescription(answer);
      this.signaling.sendAnswer('room1', answer);
    } catch (error) {
      console.error('Error handling offer:', error);
    }
  }

  async handleAnswer(answer) {
    try {
      await this.pc.setRemoteDescription(new RTCSessionDescription(answer));
    } catch (error) {
      console.error('Error handling answer:', error);
    }
  }

  async handleIceCandidate(candidate) {
    try {
      await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (error) {
      console.error('Error adding ICE candidate:', error);
    }
  }

  toggleMute() {
    const audioTrack = this.localStream.getAudioTracks()[0];
    audioTrack.enabled = !audioTrack.enabled;
    return audioTrack.enabled;
  }

  toggleVideo() {
    const videoTrack = this.localStream.getVideoTracks()[0];
    videoTrack.enabled = !videoTrack.enabled;
    return videoTrack.enabled;
  }

  hangUp() {
    if (this.pc) {
      this.pc.close();
      this.pc = null;
    }

    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
    }

    this.signaling.leave('room1');
  }
}

// Usage
const chat = new VideoChat();
document.getElementById('startBtn').onclick = () => chat.start();
document.getElementById('muteBtn').onclick = () => chat.toggleMute();
document.getElementById('videoBtn').onclick = () => chat.toggleVideo();
document.getElementById('hangupBtn').onclick = () => chat.hangUp();
```

---

## 7. Advanced: Mesh vs SFU Architecture

### Mesh (P2P - everyone connects to everyone)

```javascript
class MeshVideoChat {
  constructor() {
    this.peers = new Map(); // peerId -> RTCPeerConnection
    this.localStream = null;
  }

  async addPeer(peerId) {
    const pc = new RTCPeerConnection(iceServers);

    this.localStream.getTracks().forEach(track => {
      pc.addTrack(track, this.localStream);
    });

    pc.ontrack = (event) => {
      this.displayRemoteStream(peerId, event.streams[0]);
    };

    this.peers.set(peerId, pc);
    return pc;
  }

  removePeer(peerId) {
    const pc = this.peers.get(peerId);
    if (pc) {
      pc.close();
      this.peers.delete(peerId);
    }
  }

  // Good for: 2-4 participants
  // Bad for: >5 participants (bandwidth issues)
}
```

### SFU (Selective Forwarding Unit - more scalable)

```javascript
// Client sends one stream to server
// Server forwards to all other clients
// Requires server-side SFU (mediasoup, Janus, etc.)

class SFUVideoChat {
  constructor() {
    this.pc = null;
    this.localStream = null;
  }

  async connect() {
    this.pc = new RTCPeerConnection(iceServers);

    // Send local stream
    this.localStream.getTracks().forEach(track => {
      this.pc.addTrack(track, this.localStream);
    });

    // Receive all remote streams
    this.pc.ontrack = (event) => {
      const streamId = event.streams[0].id;
      this.displayRemoteStream(streamId, event.streams[0]);
    };

    // One connection to server
    // Server handles distribution
  }

  // Good for: Many participants (10-100+)
  // Requires: Server infrastructure
}
```

---

## 🎯 Key Takeaways

1. **WebRTC = P2P** - Direct browser-to-browser communication
2. **Signaling needed** - Exchange offers/answers via separate channel
3. **ICE candidates** - Find best path through NAT/firewalls
4. **STUN/TURN** - STUN for public IP, TURN for relay if needed
5. **Data channels** - Transfer any data, not just media
6. **Perfect negotiation** - Handle simultaneous offers gracefully
7. **Connection monitoring** - Watch state changes
8. **Error handling** - Networks are unreliable
9. **Choose architecture** - Mesh for small groups, SFU for scale
10. **Security** - All WebRTC traffic is encrypted

---

## 📚 Next Steps

- Complete [exercises](../exercises/05-webrtc.md)
- Build [video chat app](../examples/05-webrtc/video-chat/)
- Implement [screen sharing](../examples/05-webrtc/screen-share/)
- Create [file transfer](../examples/05-webrtc/file-transfer/)

---

## 🔗 Resources

- [MDN: WebRTC API](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)
- [WebRTC Samples](https://webrtc.github.io/samples/)
- [WebRTC for the Curious](https://webrtcforthecurious.com/)
- [Getting Started with WebRTC](https://www.html5rocks.com/en/tutorials/webrtc/basics/)
