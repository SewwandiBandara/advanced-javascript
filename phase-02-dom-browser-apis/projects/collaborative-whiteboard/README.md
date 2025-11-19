# Project 2: Real-Time Collaborative Whiteboard

## 🎯 Project Overview

Build a feature-rich, real-time collaborative whiteboard application that demonstrates mastery of:

- ✅ Canvas API for drawing
- ✅ WebRTC for peer-to-peer communication
- ✅ Performance optimization techniques
- ✅ Web Workers for heavy processing
- ✅ Service Workers for offline support
- ✅ IndexedDB for local storage
- ✅ Modern Browser APIs

## 📋 Features

### Core Drawing Features
- [x] Freehand drawing (pen/brush)
- [x] Shapes (rectangle, circle, line, arrow)
- [x] Text tool
- [x] Eraser
- [x] Color picker
- [x] Stroke width adjustment
- [x] Fill/stroke options

### Advanced Features
- [x] Multi-layer support
- [x] Undo/redo (command pattern)
- [x] Zoom and pan
- [x] Touch/stylus support
- [x] Image upload and manipulation
- [x] Export (PNG, SVG, JSON)
- [x] Import saved drawings

### Collaboration Features
- [x] Real-time multi-user drawing
- [x] User cursors and names
- [x] Drawing synchronization
- [x] Chat sidebar
- [x] Presence indicators
- [x] Room system

### Performance Features
- [x] Efficient rendering with RAF
- [x] Off-screen canvas caching
- [x] Throttled network updates
- [x] Virtual canvas (viewport rendering)
- [x] Web Worker for image processing

### Offline Support
- [x] Service Worker caching
- [x] IndexedDB for drawings
- [x] Offline indicator
- [x] Sync when online

## 🏗️ Architecture

```
collaborative-whiteboard/
├── src/
│   ├── canvas/
│   │   ├── Canvas.js           # Main canvas manager
│   │   ├── DrawingEngine.js    # Core drawing logic
│   │   ├── Layer.js            # Layer management
│   │   └── tools/
│   │       ├── Tool.js         # Base tool class
│   │       ├── PenTool.js
│   │       ├── ShapeTool.js
│   │       ├── TextTool.js
│   │       └── EraserTool.js
│   ├── collaboration/
│   │   ├── RTCManager.js       # WebRTC peer management
│   │   ├── SignalingClient.js  # Signaling server client
│   │   └── SyncEngine.js       # Drawing sync logic
│   ├── history/
│   │   ├── CommandManager.js   # Undo/redo commands
│   │   └── commands/
│   ├── storage/
│   │   ├── IndexedDBManager.js
│   │   └── CacheManager.js
│   ├── workers/
│   │   ├── image-processor.worker.js
│   │   └── export.worker.js
│   ├── ui/
│   │   ├── Toolbar.js
│   │   ├── ColorPicker.js
│   │   ├── LayerPanel.js
│   │   └── ChatPanel.js
│   ├── utils/
│   │   ├── performance.js
│   │   └── dom.js
│   └── main.js
├── public/
│   ├── index.html
│   ├── styles.css
│   └── icons/
├── server/
│   ├── signaling-server.js     # WebSocket signaling
│   └── package.json
└── service-worker.js
```

## 💻 Core Implementation

See implementation files:
- [Canvas Engine](./src/canvas/DrawingEngine.js)
- [WebRTC Manager](./src/collaboration/RTCManager.js)
- [Command Pattern](./src/history/CommandManager.js)
- [Storage Layer](./src/storage/IndexedDBManager.js)

## 🚀 Getting Started

### Installation

```bash
cd collaborative-whiteboard

# Install client dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..
```

### Running

```bash
# Terminal 1: Start signaling server
npm run server

# Terminal 2: Start dev server
npm run dev

# Open http://localhost:3000
```

### Build for Production

```bash
npm run build
```

## 📝 Key Concepts Demonstrated

### 1. Canvas Performance

```javascript
// Off-screen canvas for caching
const offscreenCanvas = document.createElement('canvas');
const offscreenCtx = offscreenCanvas.getContext('2d');

// Only render visible area
function renderViewport(viewport) {
  const visibleObjects = spatialIndex.query(viewport);
  visibleObjects.forEach(obj => obj.render(ctx));
}

// Batch updates with RAF
let pendingUpdates = [];
let rafId = null;

function scheduleRender() {
  if (!rafId) {
    rafId = requestAnimationFrame(() => {
      renderFrame();
      rafId = null;
    });
  }
}
```

### 2. WebRTC Data Sync

```javascript
// Throttle drawing updates
const throttledSend = throttle((data) => {
  dataChannel.send(JSON.stringify(data));
}, 16); // ~60fps

// Send drawing operations
function onDraw(operation) {
  // Apply locally immediately
  applyOperation(operation);

  // Send to peers (throttled)
  throttledSend({
    type: 'draw',
    operation
  });
}
```

### 3. Command Pattern for Undo/Redo

```javascript
class DrawCommand {
  constructor(tool, points) {
    this.tool = tool;
    this.points = points;
  }

  execute() {
    this.tool.draw(this.points);
  }

  undo() {
    this.tool.erase(this.points);
  }
}

commandManager.execute(new DrawCommand(pen, points));
commandManager.undo(); // Undo last action
commandManager.redo(); // Redo
```

### 4. IndexedDB Storage

```javascript
// Save drawing
await db.saveDrawing({
  id: drawingId,
  data: canvas.toJSON(),
  timestamp: Date.now(),
  thumbnail: canvas.toDataURL()
});

// Load drawings list
const drawings = await db.getAllDrawings();

// Sync when online
window.addEventListener('online', async () => {
  const pending = await db.getPendingSync();
  await syncToServer(pending);
});
```

### 5. Web Worker for Export

```javascript
// Main thread
const worker = new Worker('export.worker.js');

worker.postMessage({
  type: 'export-png',
  canvas: canvas.toDataURL(),
  width: 1920,
  height: 1080
});

worker.onmessage = (e) => {
  const blob = e.data.blob;
  downloadFile(blob, 'drawing.png');
};

// Worker thread (export.worker.js)
self.onmessage = async (e) => {
  const { type, canvas, width, height } = e.data;

  // Heavy image processing in worker
  const processed = await processImage(canvas, width, height);

  self.postMessage({ blob: processed });
};
```

## 🎨 UI Components

### Toolbar

- Tool selection (pen, shapes, eraser, text)
- Color picker with recent colors
- Stroke width slider
- Fill/stroke toggle
- Layer controls
- Zoom controls

### Layer Panel

- Layer list with thumbnails
- Add/delete layers
- Reorder layers (drag & drop)
- Show/hide layers
- Lock layers

### Properties Panel

- Tool-specific options
- Stroke settings
- Fill settings
- Text properties (when text tool active)

### Chat Panel

- Real-time chat
- User list with status
- Typing indicators

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage

# E2E tests
npm run test:e2e
```

## 📊 Performance Benchmarks

Target performance metrics:
- ✅ 60 FPS drawing (even with 1000+ objects)
- ✅ < 50ms network latency for sync
- ✅ < 200ms undo/redo operations
- ✅ Support 10+ concurrent users
- ✅ < 100MB memory usage

## 🎯 Learning Objectives

By completing this project, you will:

1. **Master Canvas API**
   - Complex drawing operations
   - Performance optimization
   - Image manipulation

2. **Implement Real-Time Collaboration**
   - WebRTC data channels
   - Conflict resolution
   - Presence tracking

3. **Build Offline-First App**
   - Service Workers
   - IndexedDB
   - Background sync

4. **Apply Design Patterns**
   - Command pattern (undo/redo)
   - Observer pattern (events)
   - Factory pattern (tools)

5. **Optimize Performance**
   - Virtual rendering
   - Web Workers
   - RAF batching

## 💡 Extension Ideas

1. **Real-time voice chat** - Add WebRTC audio
2. **AI features** - Shape recognition, auto-complete
3. **Templates** - Pre-made drawing templates
4. **Animations** - Timeline-based animations
5. **Plugins** - Extensible plugin system
6. **Mobile app** - React Native version
7. **Backend sync** - Optional cloud save
8. **Version history** - Git-like versioning

## 🐛 Known Issues & Solutions

### Issue: High Memory Usage
**Solution**: Implement object pooling for drawing operations

### Issue: Laggy on Mobile
**Solution**: Reduce rendering quality, implement simpler touch handling

### Issue: WebRTC Connection Fails
**Solution**: Implement TURN server fallback

### Issue: Large Drawings Don't Load
**Solution**: Implement progressive loading, chunked rendering

## 📚 Resources

- [Canvas Performance Tips](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)
- [WebRTC Best Practices](https://webrtc.org/getting-started/overview)
- [IndexedDB Guide](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [Service Worker Cookbook](https://serviceworke.rs/)

## 🏆 Success Criteria

- [ ] All core drawing tools working
- [ ] Real-time collaboration functional
- [ ] Undo/redo working perfectly
- [ ] Offline support implemented
- [ ] 60 FPS performance maintained
- [ ] Mobile-responsive
- [ ] Well-documented code
- [ ] Comprehensive tests

---

**Time Estimate**: 15-20 hours
**Difficulty**: Advanced
**Prerequisites**: Phase 1 + Phase 2 concepts

Ready to build? Start with [DrawingEngine.js](./src/canvas/DrawingEngine.js)!
