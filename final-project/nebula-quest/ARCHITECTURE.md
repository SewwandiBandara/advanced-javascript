# Nebula Quest - Technical Architecture

This document provides an in-depth look at the technical architecture of Nebula Quest.

## Table of Contents

1. [System Overview](#system-overview)
2. [Core Architecture](#core-architecture)
3. [Entity Component System](#entity-component-system)
4. [Rendering Pipeline](#rendering-pipeline)
5. [Physics System](#physics-system)
6. [AI System](#ai-system)
7. [Audio System](#audio-system)
8. [Networking](#networking)
9. [Performance](#performance)
10. [Data Flow](#data-flow)

---

## System Overview

Nebula Quest uses a modular, component-based architecture built on modern web technologies.

### Technology Stack

```
Frontend
├── WebGL 2.0 (Raw rendering)
├── Three.js r160 (3D scene management)
├── Custom GLSL Shaders
├── Web Audio API (Spatial audio)
├── Web Workers (Physics offloading)
├── Service Workers (PWA)
└── WebSocket (Multiplayer)

Build Tools
├── Vite 5.0 (Build & dev server)
├── Rollup (Bundling)
└── PostCSS (CSS processing)

Development
├── ES6+ Modules
├── JavaScript (No TypeScript for learning purposes)
└── JSDoc (Type hints)
```

### System Layers

```
┌─────────────────────────────────────────────┐
│              UI Layer                       │
│  (HUD, Menus, Overlays)                    │
├─────────────────────────────────────────────┤
│           Game Layer                        │
│  (Game Logic, State Management)            │
├─────────────────────────────────────────────┤
│            ECS Layer                        │
│  (Entities, Components, Systems)           │
├─────────────────────────────────────────────┤
│          Engine Layer                       │
│  (Rendering, Physics, Audio)               │
├─────────────────────────────────────────────┤
│         Platform Layer                      │
│  (WebGL, Web APIs, Browser)                │
└─────────────────────────────────────────────┘
```

---

## Core Architecture

### Game Loop

The game uses a fixed timestep game loop with variable rendering:

```javascript
class GameLoop {
  constructor(updateFn, renderFn) {
    this.update = updateFn;
    this.render = renderFn;

    // Fixed timestep
    this.fixedDeltaTime = 1000 / 60; // 60 FPS
    this.maxDeltaTime = 250; // Prevent spiral of death

    this.accumulator = 0;
    this.currentTime = performance.now();
  }

  loop(timestamp) {
    // Calculate delta time
    const deltaTime = Math.min(timestamp - this.currentTime, this.maxDeltaTime);
    this.currentTime = timestamp;
    this.accumulator += deltaTime;

    // Fixed timestep updates
    while (this.accumulator >= this.fixedDeltaTime) {
      this.update(this.fixedDeltaTime / 1000);
      this.accumulator -= this.fixedDeltaTime;
    }

    // Variable rendering
    const alpha = this.accumulator / this.fixedDeltaTime;
    this.render(alpha);

    requestAnimationFrame((t) => this.loop(t));
  }
}
```

**Benefits:**
- Deterministic physics simulation
- Consistent behavior across different frame rates
- Smooth interpolation between updates

### State Management

```javascript
// Game states using State pattern
const GameStates = {
  LOADING: 'loading',
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAME_OVER: 'gameOver'
};

class GameStateMachine {
  constructor() {
    this.currentState = GameStates.LOADING;
    this.states = new Map();
  }

  registerState(name, state) {
    this.states.set(name, state);
  }

  transition(newState) {
    const current = this.states.get(this.currentState);
    const next = this.states.get(newState);

    current?.exit();
    this.currentState = newState;
    next?.enter();
  }

  update(dt) {
    this.states.get(this.currentState)?.update(dt);
  }
}
```

---

## Entity Component System

### Architecture

```
Entity: Unique ID + Component Container
Component: Pure data (no logic)
System: Logic that processes entities with specific components
```

### Implementation

```javascript
// Entity (just an ID container)
class Entity {
  static nextId = 0;

  constructor(world) {
    this.id = Entity.nextId++;
    this.world = world;
    this.components = new Map();
  }

  addComponent(component) {
    this.components.set(component.constructor.name, component);
    this.world.onEntityChanged(this);
    return this;
  }

  getComponent(ComponentClass) {
    return this.components.get(ComponentClass.name);
  }

  hasComponent(ComponentClass) {
    return this.components.has(ComponentClass.name);
  }

  removeComponent(ComponentClass) {
    this.components.delete(ComponentClass.name);
    this.world.onEntityChanged(this);
  }
}

// Component (pure data)
class TransformComponent {
  constructor(position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
    this.position = position;
    this.rotation = rotation;
    this.scale = scale;
  }
}

class VelocityComponent {
  constructor(linear = [0, 0, 0], angular = [0, 0, 0]) {
    this.linear = linear;
    this.angular = angular;
  }
}

// System (logic)
class PhysicsSystem {
  constructor(world) {
    this.world = world;
    this.requiredComponents = [TransformComponent, VelocityComponent];
  }

  update(dt) {
    const entities = this.world.getEntitiesWith(this.requiredComponents);

    for (const entity of entities) {
      const transform = entity.getComponent(TransformComponent);
      const velocity = entity.getComponent(VelocityComponent);

      // Apply velocity
      transform.position[0] += velocity.linear[0] * dt;
      transform.position[1] += velocity.linear[1] * dt;
      transform.position[2] += velocity.linear[2] * dt;

      // Apply angular velocity
      transform.rotation[0] += velocity.angular[0] * dt;
      transform.rotation[1] += velocity.angular[1] * dt;
      transform.rotation[2] += velocity.angular[2] * dt;
    }
  }
}

// World (manages entities and systems)
class World {
  constructor() {
    this.entities = new Map();
    this.systems = [];
    this.componentIndex = new Map(); // For fast queries
  }

  createEntity() {
    const entity = new Entity(this);
    this.entities.set(entity.id, entity);
    return entity;
  }

  addSystem(system) {
    this.systems.push(system);
    this.systems.sort((a, b) => a.priority - b.priority);
  }

  update(dt) {
    for (const system of this.systems) {
      system.update(dt);
    }
  }

  getEntitiesWith(componentClasses) {
    // Efficient query using component index
    const results = [];
    for (const entity of this.entities.values()) {
      if (componentClasses.every(c => entity.hasComponent(c))) {
        results.push(entity);
      }
    }
    return results;
  }
}
```

### Component Types

**Transform** - Position, rotation, scale
**Velocity** - Linear and angular velocity
**Renderable** - Mesh, material, visibility
**Physics** - Mass, friction, restitution
**Collider** - Shape, bounds, collision layer
**Health** - Current/max health, shields
**Weapon** - Fire rate, damage, ammo
**AI** - Behavior tree, target, state
**Audio** - Sound source, spatial properties
**ParticleEmitter** - Particle system properties

---

## Rendering Pipeline

### Hybrid WebGL + Three.js

```
Raw WebGL (Custom Shaders)
    ↓
Three.js Scene
    ↓
Post-Processing
    ↓
UI Overlay (Canvas 2D)
    ↓
Final Output
```

### Renderer Architecture

```javascript
class Renderer {
  constructor(canvas) {
    // WebGL 2 context
    this.gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance'
    });

    // Three.js renderer
    this.threeRenderer = new THREE.WebGLRenderer({
      canvas,
      context: this.gl,
      alpha: false
    });

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

    // Post-processing
    this.composer = new EffectComposer(this.threeRenderer);
    this.setupPostProcessing();
  }

  setupPostProcessing() {
    // Render pass
    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    // Bloom
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      1.5, // strength
      0.4, // radius
      0.85 // threshold
    );
    this.composer.addPass(bloomPass);

    // Custom shader pass
    const customPass = new ShaderPass(NebulaShader);
    this.composer.addPass(customPass);
  }

  render(alpha) {
    // Interpolate positions for smooth rendering
    this.interpolateTransforms(alpha);

    // Render with post-processing
    this.composer.render();
  }
}
```

### Custom Shaders

**Nebula Shader** - Procedural space clouds using noise
**Particle Shader** - GPU-accelerated particles
**Hologram Shader** - Scanning line effect for UI
**Shield Shader** - Energy shield hit effects
**Warp Shader** - Speed/boost visual effect

Example nebula shader:

```glsl
// nebula.frag
precision highp float;

uniform float u_time;
uniform vec3 u_color;
uniform sampler2D u_noiseTexture;

varying vec2 v_uv;
varying vec3 v_position;

// Simplex noise function (imported)
#include <noise>

void main() {
  vec2 uv = v_uv;
  float time = u_time * 0.1;

  // Multi-octave noise
  float n = 0.0;
  float amplitude = 1.0;
  float frequency = 1.0;

  for (int i = 0; i < 5; i++) {
    n += amplitude * snoise(vec3(uv * frequency, time));
    amplitude *= 0.5;
    frequency *= 2.0;
  }

  // Color gradient
  vec3 color1 = vec3(0.1, 0.2, 0.5); // Deep blue
  vec3 color2 = vec3(0.8, 0.3, 0.5); // Purple
  vec3 color3 = vec3(0.2, 0.6, 0.8); // Cyan

  vec3 finalColor = mix(color1, color2, n);
  finalColor = mix(finalColor, color3, smoothstep(0.3, 0.7, n));

  // Add glow
  float glow = pow(n, 2.0);
  finalColor += u_color * glow;

  gl_FragColor = vec4(finalColor, n * 0.8);
}
```

---

## Physics System

### Collision Detection

```javascript
class CollisionSystem {
  constructor() {
    this.broadphase = new SpatialHash(100); // Grid-based broad phase
    this.collisionPairs = [];
  }

  update(dt) {
    // Clear previous frame
    this.collisionPairs = [];
    this.broadphase.clear();

    // Broad phase - find potential collisions
    const entities = this.world.getEntitiesWith([TransformComponent, ColliderComponent]);

    for (const entity of entities) {
      this.broadphase.insert(entity);
    }

    const potentialPairs = this.broadphase.getPotentialCollisions();

    // Narrow phase - accurate collision detection
    for (const [a, b] of potentialPairs) {
      const collision = this.detectCollision(a, b);
      if (collision) {
        this.collisionPairs.push({ a, b, collision });
      }
    }

    // Resolve collisions
    this.resolveCollisions();
  }

  detectCollision(entityA, entityB) {
    const colliderA = entityA.getComponent(ColliderComponent);
    const colliderB = entityB.getComponent(ColliderComponent);

    // Dispatch to specific collision function
    if (colliderA.type === 'sphere' && colliderB.type === 'sphere') {
      return this.sphereVsSphere(entityA, entityB);
    } else if (colliderA.type === 'aabb' && colliderB.type === 'aabb') {
      return this.aabbVsAabb(entityA, entityB);
    }
    // ... more collision types
  }

  sphereVsSphere(a, b) {
    const transformA = a.getComponent(TransformComponent);
    const transformB = b.getComponent(TransformComponent);
    const colliderA = a.getComponent(ColliderComponent);
    const colliderB = b.getComponent(ColliderComponent);

    const dx = transformB.position[0] - transformA.position[0];
    const dy = transformB.position[1] - transformA.position[1];
    const dz = transformB.position[2] - transformA.position[2];

    const distanceSquared = dx * dx + dy * dy + dz * dz;
    const radiusSum = colliderA.radius + colliderB.radius;

    if (distanceSquared < radiusSum * radiusSum) {
      const distance = Math.sqrt(distanceSquared);
      const normal = [dx / distance, dy / distance, dz / distance];
      const penetration = radiusSum - distance;

      return { normal, penetration };
    }

    return null;
  }
}
```

### Physics Integration

Uses semi-implicit Euler integration for stability:

```javascript
function integrate(position, velocity, acceleration, dt) {
  // Velocity Verlet integration
  velocity[0] += acceleration[0] * dt;
  velocity[1] += acceleration[1] * dt;
  velocity[2] += acceleration[2] * dt;

  position[0] += velocity[0] * dt;
  position[1] += velocity[1] * dt;
  position[2] += velocity[2] * dt;
}
```

---

## AI System

### Behavior Tree

```javascript
class BehaviorTree {
  constructor(root) {
    this.root = root;
  }

  update(entity, dt) {
    return this.root.execute(entity, dt);
  }
}

// Node types
class Sequence {
  constructor(children) {
    this.children = children;
  }

  execute(entity, dt) {
    for (const child of this.children) {
      const result = child.execute(entity, dt);
      if (result !== 'success') return result;
    }
    return 'success';
  }
}

class Selector {
  constructor(children) {
    this.children = children;
  }

  execute(entity, dt) {
    for (const child of this.children) {
      const result = child.execute(entity, dt);
      if (result !== 'failure') return result;
    }
    return 'failure';
  }
}

// Example enemy AI
const enemyBehavior = new Sequence([
  new CheckPlayerInRange(10),
  new Selector([
    new Sequence([
      new CheckLineOfSight(),
      new AimAtPlayer(),
      new FireWeapon()
    ]),
    new MoveToPlayer()
  ])
]);
```

### A* Pathfinding

```javascript
class Pathfinding {
  constructor(grid) {
    this.grid = grid;
  }

  findPath(start, goal) {
    const openSet = new PriorityQueue();
    const closedSet = new Set();

    const startNode = { position: start, g: 0, h: this.heuristic(start, goal) };
    startNode.f = startNode.g + startNode.h;

    openSet.enqueue(startNode, startNode.f);

    while (!openSet.isEmpty()) {
      const current = openSet.dequeue();

      if (this.isGoal(current.position, goal)) {
        return this.reconstructPath(current);
      }

      closedSet.add(this.positionKey(current.position));

      for (const neighbor of this.getNeighbors(current.position)) {
        if (closedSet.has(this.positionKey(neighbor))) continue;

        const g = current.g + this.distance(current.position, neighbor);
        const h = this.heuristic(neighbor, goal);
        const f = g + h;

        const neighborNode = {
          position: neighbor,
          g, h, f,
          parent: current
        };

        openSet.enqueue(neighborNode, f);
      }
    }

    return null; // No path found
  }

  heuristic(a, b) {
    // Euclidean distance
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dz = b[2] - a[2];
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
}
```

---

## Audio System

### 3D Spatial Audio

```javascript
class AudioManager {
  constructor() {
    this.context = new AudioContext();
    this.listener = this.context.listener;
    this.sounds = new Map();
  }

  createSpatialSound(url, position) {
    const source = this.context.createBufferSource();
    const panner = this.context.createPanner();

    // Configure 3D panning
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'inverse';
    panner.refDistance = 1;
    panner.maxDistance = 100;
    panner.rolloffFactor = 1;
    panner.coneInnerAngle = 360;
    panner.coneOuterAngle = 0;
    panner.coneOuterGain = 0;

    // Set position
    panner.positionX.value = position[0];
    panner.positionY.value = position[1];
    panner.positionZ.value = position[2];

    // Connect nodes
    source.connect(panner);
    panner.connect(this.context.destination);

    return { source, panner };
  }

  updateListenerPosition(position, forward, up) {
    this.listener.positionX.value = position[0];
    this.listener.positionY.value = position[1];
    this.listener.positionZ.value = position[2];

    this.listener.forwardX.value = forward[0];
    this.listener.forwardY.value = forward[1];
    this.listener.forwardZ.value = forward[2];

    this.listener.upX.value = up[0];
    this.listener.upY.value = up[1];
    this.listener.upZ.value = up[2];
  }
}
```

---

## Networking

### WebSocket Architecture

```javascript
class NetworkManager {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.players = new Map();
  }

  connect(url) {
    this.socket = new WebSocket(url);

    this.socket.onopen = () => {
      this.connected = true;
      this.sendMessage({ type: 'join', data: { name: 'Player' } });
    };

    this.socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      this.handleMessage(message);
    };
  }

  handleMessage(message) {
    switch (message.type) {
      case 'state_update':
        this.updateGameState(message.data);
        break;
      case 'player_joined':
        this.addPlayer(message.data);
        break;
      case 'player_left':
        this.removePlayer(message.data);
        break;
    }
  }

  sendInput(input) {
    if (!this.connected) return;

    this.socket.send(JSON.stringify({
      type: 'input',
      data: input,
      timestamp: Date.now()
    }));
  }
}
```

### Client-Side Prediction

```javascript
class Prediction {
  constructor() {
    this.inputHistory = [];
    this.stateHistory = [];
  }

  predict(input, dt) {
    // Store input
    this.inputHistory.push({ input, timestamp: Date.now() });

    // Simulate locally
    const predictedState = this.simulate(this.currentState, input, dt);
    this.stateHistory.push(predictedState);

    return predictedState;
  }

  reconcile(serverState) {
    // Find matching state in history
    const index = this.stateHistory.findIndex(s => s.timestamp === serverState.timestamp);

    if (index === -1) return;

    // Check if prediction was correct
    if (this.statesMatch(this.stateHistory[index], serverState)) {
      // Prediction was accurate, clean up old states
      this.stateHistory = this.stateHistory.slice(index + 1);
      this.inputHistory = this.inputHistory.slice(index + 1);
    } else {
      // Prediction was wrong, replay inputs from server state
      let state = serverState;
      for (const { input, dt } of this.inputHistory.slice(index + 1)) {
        state = this.simulate(state, input, dt);
      }
      this.currentState = state;

      // Clean up
      this.stateHistory = this.stateHistory.slice(index + 1);
      this.inputHistory = this.inputHistory.slice(index + 1);
    }
  }
}
```

---

## Performance

### Optimization Strategies

**1. Object Pooling**
```javascript
class ObjectPool {
  constructor(factory, initialSize = 100) {
    this.factory = factory;
    this.available = [];
    this.inUse = new Set();

    for (let i = 0; i < initialSize; i++) {
      this.available.push(factory());
    }
  }

  acquire() {
    let obj = this.available.pop();
    if (!obj) {
      obj = this.factory();
    }
    this.inUse.add(obj);
    return obj;
  }

  release(obj) {
    this.inUse.delete(obj);
    this.available.push(obj);
  }
}
```

**2. Frustum Culling**
```javascript
function frustumCull(entities, camera) {
  const frustum = new THREE.Frustum();
  frustum.setFromProjectionMatrix(
    new THREE.Matrix4().multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse
    )
  );

  return entities.filter(entity => {
    const bounds = entity.getComponent(BoundsComponent);
    return frustum.intersectsBox(bounds.box);
  });
}
```

**3. Level of Detail**
```javascript
class LODSystem {
  update() {
    const cameraPos = this.camera.position;
    const entities = this.world.getEntitiesWith([LODComponent]);

    for (const entity of entities) {
      const transform = entity.getComponent(TransformComponent);
      const lod = entity.getComponent(LODComponent);

      const distance = cameraPos.distanceTo(transform.position);

      // Select appropriate LOD level
      if (distance < 20) {
        lod.level = 0; // High detail
      } else if (distance < 50) {
        lod.level = 1; // Medium detail
      } else {
        lod.level = 2; // Low detail
      }
    }
  }
}
```

**4. Web Workers for Physics**
```javascript
// main thread
const physicsWorker = new Worker('physics.worker.js');

physicsWorker.postMessage({
  type: 'update',
  entities: serializeEntities(),
  dt: deltaTime
});

physicsWorker.onmessage = (event) => {
  const { positions, velocities } = event.data;
  applyPhysicsResults(positions, velocities);
};

// physics.worker.js
self.onmessage = function(event) {
  const { type, entities, dt } = event.data;

  if (type === 'update') {
    const results = simulatePhysics(entities, dt);
    self.postMessage(results);
  }
};
```

---

## Data Flow

### Typical Frame

```
1. Input Processing
   ├── Read keyboard/mouse/gamepad
   ├── Queue input events
   └── Update input state

2. Game Logic Update (Fixed timestep)
   ├── AI System
   │   ├── Update behavior trees
   │   └── Calculate pathfinding
   ├── Physics System (Web Worker)
   │   ├── Apply forces
   │   ├── Integrate velocity
   │   └── Detect collisions
   ├── Collision Resolution
   │   ├── Resolve penetration
   │   └── Apply impulses
   ├── Game Rules
   │   ├── Check win/lose conditions
   │   ├── Update score
   │   └── Spawn entities
   └── Audio Update
       ├── Update 3D positions
       └── Trigger sound effects

3. Rendering (Variable timestep)
   ├── Frustum Culling
   ├── LOD Selection
   ├── Update Three.js scene
   │   ├── Transform objects
   │   ├── Update materials
   │   └── Update lights
   ├── Render to framebuffer
   ├── Post-processing
   │   ├── Bloom
   │   ├── Custom effects
   │   └── Color grading
   └── Render UI overlay

4. Networking (if multiplayer)
   ├── Send input to server
   ├── Receive state updates
   ├── Client-side prediction
   └── State reconciliation
```

---

## Module Dependencies

```
main.js
├── Game.js
│   ├── GameLoop.js
│   ├── GameState.js
│   └── World.js (ECS)
│       ├── Entity.js
│       ├── Component.js
│       └── System.js
├── Renderer.js
│   ├── THREE.js
│   ├── WebGL
│   ├── PostProcessing.js
│   └── Shaders/
├── InputManager.js
├── AudioManager.js
├── NetworkManager.js
├── PhysicsWorld.js
│   ├── Collision.js
│   └── RigidBody.js
└── AIManager.js
    ├── BehaviorTree.js
    └── Pathfinding.js
```

---

## Summary

Nebula Quest demonstrates professional game architecture using:

- **Modular Design** - Clear separation of concerns
- **ECS Pattern** - Flexible, data-oriented architecture
- **Performance** - Object pooling, culling, LOD, workers
- **Modern APIs** - WebGL 2, Web Audio, Web Workers, Service Workers
- **Scalability** - Easy to add new features
- **Maintainability** - Clean code, documentation, testing

This architecture supports a complex 3D game while maintaining performance and code quality.
