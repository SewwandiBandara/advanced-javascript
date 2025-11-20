# Nebula Quest - API Documentation

Complete API reference for all major classes and systems.

## Table of Contents

1. [Game Core](#game-core)
2. [Entity Component System](#entity-component-system)
3. [Components](#components)
4. [Systems](#systems)
5. [Rendering](#rendering)
6. [Physics](#physics)
7. [Audio](#audio)
8. [Input](#input)
9. [Networking](#networking)
10. [Utilities](#utilities)

---

## Game Core

### Game

Main game class that orchestrates all systems.

```javascript
class Game {
  constructor(canvas)
  async init()
  start()
  pause()
  resume()
  stop()
  destroy()
}
```

**Methods:**

- `constructor(canvas: HTMLCanvasElement)` - Initialize game with canvas element
- `async init(): Promise<void>` - Load assets and initialize systems
- `start(): void` - Start game loop
- `pause(): void` - Pause game
- `resume(): void` - Resume paused game
- `stop(): void` - Stop game
- `destroy(): void` - Clean up resources

**Example:**
```javascript
const canvas = document.getElementById('game-canvas');
const game = new Game(canvas);

await game.init();
game.start();
```

---

### GameLoop

Fixed timestep game loop with variable rendering.

```javascript
class GameLoop {
  constructor(updateFn, renderFn, fixedFPS = 60)
  start()
  stop()
  setTimeScale(scale)
}
```

**Methods:**

- `constructor(updateFn: Function, renderFn: Function, fixedFPS: number)` - Create game loop
- `start(): void` - Start loop
- `stop(): void` - Stop loop
- `setTimeScale(scale: number): void` - Adjust game speed (1.0 = normal)

**Example:**
```javascript
const loop = new GameLoop(
  (dt) => game.update(dt),
  (alpha) => game.render(alpha),
  60
);
loop.start();
```

---

## Entity Component System

### World

Manages all entities and systems.

```javascript
class World {
  constructor()
  createEntity()
  destroyEntity(entity)
  addSystem(system, priority = 0)
  removeSystem(system)
  getEntitiesWith(components)
  update(dt)
  clear()
}
```

**Methods:**

- `createEntity(): Entity` - Create new entity
- `destroyEntity(entity: Entity): void` - Remove entity
- `addSystem(system: System, priority: number): void` - Add system (lower priority = earlier execution)
- `getEntitiesWith(components: Array<Class>): Array<Entity>` - Query entities by components
- `update(dt: number): void` - Update all systems
- `clear(): void` - Remove all entities

**Example:**
```javascript
const world = new World();
world.addSystem(new PhysicsSystem(world), 10);
world.addSystem(new RenderSystem(world), 100);

const player = world.createEntity()
  .addComponent(new TransformComponent([0, 0, 0]))
  .addComponent(new VelocityComponent())
  .addComponent(new RenderableComponent(mesh));

world.update(0.016);
```

---

### Entity

Container for components with unique ID.

```javascript
class Entity {
  constructor(world)
  addComponent(component)
  getComponent(ComponentClass)
  hasComponent(ComponentClass)
  removeComponent(ComponentClass)
  destroy()
}
```

**Properties:**

- `id: number` - Unique entity ID
- `world: World` - Reference to world
- `components: Map<string, Component>` - Component storage

**Methods:**

- `addComponent(component: Component): Entity` - Add component (chainable)
- `getComponent(ComponentClass: Class): Component` - Get component
- `hasComponent(ComponentClass: Class): boolean` - Check for component
- `removeComponent(ComponentClass: Class): void` - Remove component
- `destroy(): void` - Destroy entity and all components

---

### System

Base class for all systems.

```javascript
class System {
  constructor(world, priority = 0)
  update(dt)
  onEntityAdded(entity)
  onEntityRemoved(entity)
}
```

**Properties:**

- `world: World` - Reference to world
- `priority: number` - Execution order (lower = earlier)
- `requiredComponents: Array<Class>` - Components needed to process entity

**Methods:**

- `update(dt: number): void` - Called every frame
- `onEntityAdded(entity: Entity): void` - Called when matching entity added
- `onEntityRemoved(entity: Entity): void` - Called when matching entity removed

---

## Components

### TransformComponent

Position, rotation, and scale in 3D space.

```javascript
class TransformComponent {
  constructor(position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1])
}
```

**Properties:**

- `position: Array<number>` - [x, y, z]
- `rotation: Array<number>` - [pitch, yaw, roll] in radians
- `scale: Array<number>` - [x, y, z]
- `matrix: THREE.Matrix4` - Cached transform matrix (auto-updated)

---

### VelocityComponent

Linear and angular velocity.

```javascript
class VelocityComponent {
  constructor(linear = [0, 0, 0], angular = [0, 0, 0])
}
```

**Properties:**

- `linear: Array<number>` - Linear velocity [x, y, z] m/s
- `angular: Array<number>` - Angular velocity [x, y, z] rad/s

---

### PhysicsComponent

Physics properties for rigid body.

```javascript
class PhysicsComponent {
  constructor(mass = 1, friction = 0.5, restitution = 0.5)
}
```

**Properties:**

- `mass: number` - Mass in kg (0 = static)
- `friction: number` - Friction coefficient (0-1)
- `restitution: number` - Bounciness (0-1)
- `force: Array<number>` - Accumulated forces
- `torque: Array<number>` - Accumulated torques
- `useGravity: boolean` - Apply gravity

**Methods:**

- `addForce(force: Array<number>): void` - Add force at center of mass
- `addForceAtPoint(force: Array<number>, point: Array<number>): void` - Add force at point
- `addTorque(torque: Array<number>): void` - Add rotational force

---

### ColliderComponent

Collision shape and properties.

```javascript
class ColliderComponent {
  constructor(type, params)
}
```

**Properties:**

- `type: string` - 'sphere' | 'box' | 'capsule' | 'mesh'
- `bounds: Object` - Shape-specific bounds
- `layer: number` - Collision layer (bitmask)
- `mask: number` - Layers this collides with (bitmask)
- `isTrigger: boolean` - Is trigger (no physics response)

**Example:**
```javascript
// Sphere collider
new ColliderComponent('sphere', { radius: 1.0 });

// Box collider
new ColliderComponent('box', { width: 2, height: 1, depth: 2 });

// Capsule collider
new ColliderComponent('capsule', { radius: 0.5, height: 2.0 });
```

---

### RenderableComponent

Visual representation.

```javascript
class RenderableComponent {
  constructor(mesh, material, visible = true)
}
```

**Properties:**

- `mesh: THREE.Mesh` - Three.js mesh
- `material: THREE.Material` - Three.js material
- `visible: boolean` - Visibility
- `castShadow: boolean` - Cast shadows
- `receiveShadow: boolean` - Receive shadows
- `lodLevel: number` - Current LOD level

---

### HealthComponent

Health and damage system.

```javascript
class HealthComponent {
  constructor(maxHealth, maxShield = 0)
}
```

**Properties:**

- `maxHealth: number` - Maximum health
- `currentHealth: number` - Current health
- `maxShield: number` - Maximum shield
- `currentShield: number` - Current shield
- `invulnerable: boolean` - Cannot take damage
- `regeneration: number` - Health regen per second

**Methods:**

- `damage(amount: number): void` - Take damage
- `heal(amount: number): void` - Restore health
- `isDead(): boolean` - Check if health <= 0
- `getHealthPercent(): number` - Get health 0-1
- `getShieldPercent(): number` - Get shield 0-1

---

### WeaponComponent

Weapon properties and state.

```javascript
class WeaponComponent {
  constructor(config)
}
```

**Properties:**

- `damage: number` - Damage per shot
- `fireRate: number` - Shots per second
- `projectileSpeed: number` - Projectile velocity
- `ammo: number` - Current ammo (-1 = infinite)
- `maxAmmo: number` - Maximum ammo
- `reloadTime: number` - Reload duration
- `spread: number` - Accuracy (0 = perfect)

**Methods:**

- `canFire(): boolean` - Check if can fire
- `fire(): Projectile` - Fire weapon
- `reload(): void` - Start reload
- `isReloading(): boolean` - Check reload status

---

### AIComponent

AI behavior and state.

```javascript
class AIComponent {
  constructor(behaviorTree)
}
```

**Properties:**

- `behaviorTree: BehaviorTree` - Behavior tree
- `target: Entity` - Current target
- `state: string` - Current AI state
- `memory: Map` - AI memory/blackboard
- `detectionRadius: number` - Detection range
- `attackRadius: number` - Attack range

---

## Systems

### RenderSystem

Renders all visible entities.

```javascript
class RenderSystem extends System {
  constructor(world, renderer)
  update(dt)
  updateTransforms(alpha)
  render()
}
```

---

### PhysicsSystem

Simulates physics and integrates motion.

```javascript
class PhysicsSystem extends System {
  constructor(world, gravity = [0, -9.81, 0])
  update(dt)
  applyForces(dt)
  integrate(dt)
  clearForces()
}
```

---

### CollisionSystem

Detects and resolves collisions.

```javascript
class CollisionSystem extends System {
  constructor(world)
  update(dt)
  broadPhase()
  narrowPhase()
  resolveCollisions()
}
```

**Methods:**

- `onCollisionEnter(callback: Function): void` - Register collision callback
- `onCollisionStay(callback: Function): void` - Register contact callback
- `onCollisionExit(callback: Function): void` - Register separation callback

---

### AISystem

Updates AI behaviors.

```javascript
class AISystem extends System {
  constructor(world)
  update(dt)
  updateBehaviorTrees(dt)
  updateTargeting()
}
```

---

### ParticleSystem

GPU particle effects.

```javascript
class ParticleSystem extends System {
  constructor(world, maxParticles = 10000)
  emit(position, velocity, count, type)
  update(dt)
}
```

---

## Rendering

### Renderer

Main rendering engine.

```javascript
class Renderer {
  constructor(canvas, options = {})
  render(scene, camera, dt)
  setSize(width, height)
  enablePostProcessing(enabled)
  screenshot()
  destroy()
}
```

**Methods:**

- `render(scene: THREE.Scene, camera: THREE.Camera, dt: number): void` - Render frame
- `setSize(width: number, height: number): void` - Resize renderer
- `enablePostProcessing(enabled: boolean): void` - Toggle post-processing
- `screenshot(): string` - Capture frame as data URL
- `destroy(): void` - Clean up resources

---

### Camera

Camera system with modes.

```javascript
class Camera {
  constructor(fov = 75, aspect = 16/9, near = 0.1, far = 1000)
  setMode(mode)
  followTarget(target, offset, smoothness)
  shake(intensity, duration)
  update(dt)
}
```

**Modes:**

- `'free'` - Free camera (WASD + mouse)
- `'follow'` - Follow target
- `'orbit'` - Orbit around point
- `'locked'` - Fixed position/rotation

---

### MaterialLibrary

Manages materials and shaders.

```javascript
class MaterialLibrary {
  static get(name)
  static create(name, type, params)
  static loadShader(name, vertPath, fragPath)
}
```

**Built-in Materials:**

- `'nebula'` - Animated space cloud
- `'hologram'` - Scanning line effect
- `'shield'` - Energy shield
- `'particle'` - GPU particle
- `'warp'` - Speed effect

**Example:**
```javascript
const material = MaterialLibrary.get('nebula');
material.uniforms.u_color.value.set(0.5, 0.2, 0.8);
```

---

## Physics

### PhysicsWorld

Physics simulation container.

```javascript
class PhysicsWorld {
  constructor(gravity = [0, -9.81, 0])
  addBody(body)
  removeBody(body)
  step(dt)
  raycast(origin, direction, maxDistance)
}
```

**Methods:**

- `raycast(origin: Array<number>, direction: Array<number>, maxDistance: number): Object` - Cast ray
  - Returns: `{ hit: boolean, point: Array<number>, normal: Array<number>, entity: Entity }`

---

### Collision

Collision detection utilities.

```javascript
class Collision {
  static sphereVsSphere(a, b)
  static aabbVsAabb(a, b)
  static sphereVsAabb(sphere, aabb)
  static rayVsSphere(origin, direction, sphere)
  static rayVsAabb(origin, direction, aabb)
}
```

---

## Audio

### AudioManager

3D spatial audio system.

```javascript
class AudioManager {
  constructor()
  loadSound(name, url)
  playSound(name, position, volume = 1)
  playMusic(name, loop = true, volume = 1)
  stopMusic()
  setListenerPosition(position, forward, up)
  setMasterVolume(volume)
}
```

**Example:**
```javascript
const audio = new AudioManager();
await audio.loadSound('laser', '/sounds/laser.mp3');
audio.playSound('laser', [10, 0, 0], 0.8);

audio.playMusic('ambient', true, 0.5);
```

---

### SoundEffect

Individual sound instance.

```javascript
class SoundEffect {
  constructor(buffer, audioContext)
  play(position, volume)
  stop()
  setPosition(position)
  setVolume(volume)
}
```

---

## Input

### InputManager

Unified input handling.

```javascript
class InputManager {
  constructor(canvas)
  isKeyDown(key)
  isKeyPressed(key)
  isKeyReleased(key)
  getMousePosition()
  getMouseDelta()
  isMouseButtonDown(button)
  getGamepadAxis(gamepadIndex, axisIndex)
  isGamepadButtonDown(gamepadIndex, buttonIndex)
  getTouchPosition(touchIndex)
  update()
}
```

**Example:**
```javascript
const input = new InputManager(canvas);

if (input.isKeyDown('KeyW')) {
  player.moveForward();
}

if (input.isMouseButtonDown(0)) {
  weapon.fire();
}

const [x, y] = input.getGamepadAxis(0, 0); // Left stick
```

---

## Networking

### NetworkManager

Multiplayer networking.

```javascript
class NetworkManager {
  constructor()
  connect(url)
  disconnect()
  sendMessage(type, data)
  onMessage(type, callback)
  isConnected()
}
```

**Message Types:**

- `'join'` - Join game
- `'leave'` - Leave game
- `'input'` - Send input
- `'state_update'` - Receive state
- `'player_joined'` - Player joined
- `'player_left'` - Player left

**Example:**
```javascript
const network = new NetworkManager();
await network.connect('wss://game-server.com');

network.onMessage('state_update', (data) => {
  updateGameState(data);
});

network.sendMessage('input', {
  keys: ['W', 'D'],
  mouse: [0.5, 0.3]
});
```

---

## Utilities

### Vector3

3D vector math utilities.

```javascript
class Vector3 {
  static add(a, b)
  static subtract(a, b)
  static multiply(v, scalar)
  static divide(v, scalar)
  static dot(a, b)
  static cross(a, b)
  static length(v)
  static normalize(v)
  static distance(a, b)
  static lerp(a, b, t)
}
```

---

### ObjectPool

Object pooling for performance.

```javascript
class ObjectPool {
  constructor(factory, initialSize = 100)
  acquire()
  release(obj)
  expand(count)
  clear()
}
```

**Example:**
```javascript
const bulletPool = new ObjectPool(
  () => createBullet(),
  50
);

// Acquire bullet from pool
const bullet = bulletPool.acquire();
bullet.fire(position, direction);

// Return to pool when done
bulletPool.release(bullet);
```

---

### PerformanceMonitor

Performance profiling.

```javascript
class PerformanceMonitor {
  static start(label)
  static end(label)
  static getStats()
  static getFPS()
  static getMemoryUsage()
}
```

**Example:**
```javascript
PerformanceMonitor.start('physics');
physicsSystem.update(dt);
PerformanceMonitor.end('physics');

const stats = PerformanceMonitor.getStats();
console.log(`Physics: ${stats.physics.average}ms`);
```

---

## Events

### EventEmitter

Event system for decoupled communication.

```javascript
class EventEmitter {
  on(event, callback)
  once(event, callback)
  off(event, callback)
  emit(event, data)
}
```

**Example:**
```javascript
const events = new EventEmitter();

events.on('enemy_destroyed', (enemy) => {
  score += enemy.points;
  spawnExplosion(enemy.position);
});

// Trigger event
events.emit('enemy_destroyed', enemy);
```

---

## Configuration

### Config

Global game configuration.

```javascript
const Config = {
  PHYSICS: {
    GRAVITY: [0, -9.81, 0],
    FIXED_TIMESTEP: 1/60,
    MAX_SUBSTEPS: 5
  },
  GRAPHICS: {
    SHADOW_MAP_SIZE: 2048,
    ANTIALIAS: true,
    ANISOTROPY: 16,
    POST_PROCESSING: true
  },
  AUDIO: {
    MASTER_VOLUME: 1.0,
    MUSIC_VOLUME: 0.7,
    SFX_VOLUME: 1.0
  },
  GAMEPLAY: {
    PLAYER_SPEED: 20,
    PLAYER_HEALTH: 100,
    ENEMY_SPAWN_RATE: 2.0
  },
  DEBUG: {
    SHOW_COLLIDERS: false,
    SHOW_FPS: true,
    SHOW_STATS: false,
    GOD_MODE: false
  }
};
```

---

## Error Handling

All async methods return Promises and can throw errors:

```javascript
try {
  await game.init();
  game.start();
} catch (error) {
  console.error('Failed to initialize game:', error);
  showErrorScreen(error.message);
}
```

Common errors:

- `AssetLoadError` - Failed to load asset
- `WebGLNotSupportedError` - WebGL not available
- `NetworkError` - Connection failed
- `InvalidEntityError` - Entity doesn't exist

---

## Type Definitions

While this project uses vanilla JavaScript, here are JSDoc type hints:

```javascript
/**
 * @typedef {Object} Vector3
 * @property {number} x
 * @property {number} y
 * @property {number} z
 */

/**
 * @typedef {Object} CollisionInfo
 * @property {Entity} entityA
 * @property {Entity} entityB
 * @property {Array<number>} point - Contact point
 * @property {Array<number>} normal - Contact normal
 * @property {number} penetration - Penetration depth
 */
```

---

## Performance Best Practices

1. **Reuse objects** - Use object pools for frequently created/destroyed objects
2. **Batch operations** - Group similar operations together
3. **Avoid allocations** - Don't create objects in hot loops
4. **Cache results** - Store expensive calculations
5. **Use workers** - Offload heavy computation to Web Workers
6. **Profile regularly** - Use PerformanceMonitor to find bottlenecks

---

## Examples

### Creating a Player Ship

```javascript
const player = world.createEntity()
  .addComponent(new TransformComponent([0, 0, 0]))
  .addComponent(new VelocityComponent())
  .addComponent(new PhysicsComponent(1000, 0.1, 0.3))
  .addComponent(new ColliderComponent('capsule', { radius: 1, height: 3 }))
  .addComponent(new RenderableComponent(shipMesh, shipMaterial))
  .addComponent(new HealthComponent(100, 50))
  .addComponent(new WeaponComponent({
    damage: 10,
    fireRate: 5,
    projectileSpeed: 50
  }))
  .addComponent(new AudioComponent());
```

### Spawning an Enemy

```javascript
function spawnEnemy(position) {
  const enemy = world.createEntity()
    .addComponent(new TransformComponent(position))
    .addComponent(new VelocityComponent())
    .addComponent(new PhysicsComponent(500))
    .addComponent(new ColliderComponent('sphere', { radius: 2 }))
    .addComponent(new RenderableComponent(enemyMesh, enemyMaterial))
    .addComponent(new HealthComponent(50))
    .addComponent(new AIComponent(enemyBehaviorTree))
    .addComponent(new WeaponComponent({ damage: 5, fireRate: 2 }));

  return enemy;
}
```

### Custom System

```javascript
class ScoreSystem extends System {
  constructor(world) {
    super(world);
    this.score = 0;
    this.requiredComponents = [HealthComponent];
  }

  update(dt) {
    const entities = this.world.getEntitiesWith(this.requiredComponents);

    for (const entity of entities) {
      const health = entity.getComponent(HealthComponent);

      if (health.isDead() && !entity.scored) {
        this.score += entity.points || 10;
        entity.scored = true;
      }
    }
  }
}
```

---

For more examples, see the `/examples` directory in the project.
