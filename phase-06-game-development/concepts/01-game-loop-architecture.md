# Game Loop Architecture

## 🎯 What You'll Learn

- Game loop fundamentals
- Delta time and frame-independent movement
- Fixed timestep vs variable timestep
- State management patterns
- Performance optimization
- Scene management

---

## 1. Basic Game Loop

The game loop is the heart of every game, running continuously to update and render the game state.

```javascript
class GameLoop {
  constructor() {
    this.running = false;
    this.lastFrameTime = 0;
  }

  start() {
    this.running = true;
    this.lastFrameTime = performance.now();
    this.loop(this.lastFrameTime);
  }

  loop(currentTime) {
    if (!this.running) return;

    // Calculate time since last frame
    const deltaTime = currentTime - this.lastFrameTime;
    this.lastFrameTime = currentTime;

    // Update game logic
    this.update(deltaTime);

    // Render graphics
    this.render();

    // Schedule next frame
    requestAnimationFrame((time) => this.loop(time));
  }

  update(deltaTime) {
    // Override in subclass
  }

  render() {
    // Override in subclass
  }

  stop() {
    this.running = false;
  }
}
```

---

## 2. Delta Time

Delta time ensures frame-independent movement, making games run consistently across different frame rates.

```javascript
class Player {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.speed = 200; // pixels per second
  }

  // ❌ BAD: Frame-dependent movement
  updateBad() {
    this.x += this.speed; // Moves 200 pixels per frame!
  }

  // ✅ GOOD: Frame-independent movement
  update(deltaTime) {
    const dt = deltaTime / 1000; // Convert ms to seconds
    this.x += this.speed * dt; // Moves 200 pixels per second
  }
}

// Usage
class Game extends GameLoop {
  constructor() {
    super();
    this.player = new Player();
  }

  update(deltaTime) {
    this.player.update(deltaTime);
  }
}
```

---

## 3. Fixed Timestep

Fixed timestep provides consistent physics simulation regardless of frame rate.

```javascript
class FixedTimestepGame {
  constructor() {
    this.running = false;
    this.lastTime = 0;
    this.accumulator = 0;
    this.fixedTimeStep = 1000 / 60; // 60 updates per second
  }

  start() {
    this.running = true;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  loop(currentTime) {
    if (!this.running) return;

    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // Add frame time to accumulator
    this.accumulator += deltaTime;

    // Update at fixed intervals
    while (this.accumulator >= this.fixedTimeStep) {
      this.update(this.fixedTimeStep);
      this.accumulator -= this.fixedTimeStep;
    }

    // Render with interpolation
    const alpha = this.accumulator / this.fixedTimeStep;
    this.render(alpha);

    requestAnimationFrame((time) => this.loop(time));
  }

  update(dt) {
    // Fixed timestep update
  }

  render(alpha) {
    // Render with interpolation factor
  }
}
```

---

## 4. Game State Machine

Manage different game states (menu, playing, paused, game over).

```javascript
class GameStateMachine {
  constructor() {
    this.states = new Map();
    this.currentState = null;
  }

  addState(name, state) {
    this.states.set(name, state);
  }

  setState(name) {
    // Exit current state
    if (this.currentState) {
      this.currentState.exit();
    }

    // Enter new state
    this.currentState = this.states.get(name);
    if (this.currentState) {
      this.currentState.enter();
    }
  }

  update(deltaTime) {
    if (this.currentState) {
      this.currentState.update(deltaTime);
    }
  }

  render(ctx) {
    if (this.currentState) {
      this.currentState.render(ctx);
    }
  }
}

// Base state class
class GameState {
  enter() {
    // Called when state becomes active
  }

  exit() {
    // Called when state becomes inactive
  }

  update(deltaTime) {
    // Update logic
  }

  render(ctx) {
    // Render logic
  }
}

// Example states
class MenuState extends GameState {
  enter() {
    console.log('Entering menu');
  }

  update(deltaTime) {
    // Handle menu input
  }

  render(ctx) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = '48px Arial';
    ctx.fillText('PRESS START', 250, 300);
  }
}

class PlayingState extends GameState {
  constructor(game) {
    super();
    this.game = game;
  }

  enter() {
    console.log('Game started');
  }

  update(deltaTime) {
    // Update game entities
    this.game.entities.forEach(e => e.update(deltaTime));
  }

  render(ctx) {
    // Clear screen
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // Render entities
    this.game.entities.forEach(e => e.render(ctx));
  }
}

class PausedState extends GameState {
  enter() {
    console.log('Game paused');
  }

  render(ctx) {
    // Draw pause overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = '48px Arial';
    ctx.fillText('PAUSED', 320, 300);
  }
}
```

---

## 5. Complete Game Architecture

```javascript
class Game {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');

    // Game state
    this.stateMachine = new GameStateMachine();
    this.entities = [];
    this.toDestroy = [];

    // Timing
    this.running = false;
    this.lastTime = 0;
    this.fps = 0;
    this.frameCount = 0;
    this.fpsUpdateTime = 0;

    // Initialize states
    this.initStates();
  }

  initStates() {
    this.stateMachine.addState('menu', new MenuState());
    this.stateMachine.addState('playing', new PlayingState(this));
    this.stateMachine.addState('paused', new PausedState());
    this.stateMachine.addState('gameOver', new GameOverState());

    this.stateMachine.setState('menu');
  }

  start() {
    this.running = true;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  loop(currentTime) {
    if (!this.running) return;

    // Calculate delta time
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // Update FPS counter
    this.updateFPS(currentTime, deltaTime);

    // Update game state
    this.update(deltaTime);

    // Clean up destroyed entities
    this.cleanup();

    // Render
    this.render();

    // Continue loop
    requestAnimationFrame((time) => this.loop(time));
  }

  update(deltaTime) {
    // Update current state
    this.stateMachine.update(deltaTime);
  }

  render() {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Render current state
    this.stateMachine.render(this.ctx);

    // Render debug info
    this.renderDebug();
  }

  updateFPS(currentTime, deltaTime) {
    this.frameCount++;
    this.fpsUpdateTime += deltaTime;

    if (this.fpsUpdateTime >= 1000) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.fpsUpdateTime = 0;
    }
  }

  renderDebug() {
    this.ctx.fillStyle = '#fff';
    this.ctx.font = '16px monospace';
    this.ctx.fillText(`FPS: ${this.fps}`, 10, 20);
    this.ctx.fillText(`Entities: ${this.entities.length}`, 10, 40);
  }

  addEntity(entity) {
    this.entities.push(entity);
  }

  removeEntity(entity) {
    this.toDestroy.push(entity);
  }

  cleanup() {
    if (this.toDestroy.length === 0) return;

    this.entities = this.entities.filter(e => !this.toDestroy.includes(e));
    this.toDestroy = [];
  }

  stop() {
    this.running = false;
  }

  pause() {
    this.stateMachine.setState('paused');
  }

  resume() {
    this.stateMachine.setState('playing');
  }
}

// Usage
const game = new Game('gameCanvas');
game.start();
```

---

## 6. Scene Management

Organize game content into scenes.

```javascript
class Scene {
  constructor(name) {
    this.name = name;
    this.entities = [];
    this.active = false;
  }

  enter() {
    this.active = true;
    this.load();
  }

  exit() {
    this.active = false;
    this.unload();
  }

  load() {
    // Load scene assets and entities
  }

  unload() {
    // Clean up scene resources
    this.entities = [];
  }

  update(deltaTime) {
    this.entities.forEach(entity => entity.update(deltaTime));
  }

  render(ctx) {
    this.entities.forEach(entity => entity.render(ctx));
  }

  addEntity(entity) {
    this.entities.push(entity);
  }

  removeEntity(entity) {
    const index = this.entities.indexOf(entity);
    if (index > -1) {
      this.entities.splice(index, 1);
    }
  }
}

class SceneManager {
  constructor() {
    this.scenes = new Map();
    this.currentScene = null;
  }

  addScene(scene) {
    this.scenes.set(scene.name, scene);
  }

  loadScene(name) {
    // Exit current scene
    if (this.currentScene) {
      this.currentScene.exit();
    }

    // Load new scene
    this.currentScene = this.scenes.get(name);
    if (this.currentScene) {
      this.currentScene.enter();
    }
  }

  update(deltaTime) {
    if (this.currentScene) {
      this.currentScene.update(deltaTime);
    }
  }

  render(ctx) {
    if (this.currentScene) {
      this.currentScene.render(ctx);
    }
  }
}

// Example usage
class Level1Scene extends Scene {
  constructor() {
    super('level1');
  }

  load() {
    // Create level entities
    this.addEntity(new Player(100, 100));
    this.addEntity(new Enemy(400, 100));
    this.addEntity(new Platform(0, 500, 800, 100));
  }
}

const sceneManager = new SceneManager();
sceneManager.addScene(new Level1Scene());
sceneManager.addScene(new Level2Scene());
sceneManager.loadScene('level1');
```

---

## 7. Performance Optimization

### Object Pooling

```javascript
class ObjectPool {
  constructor(createFn, initialSize = 50) {
    this.createFn = createFn;
    this.pool = [];
    this.active = [];

    // Pre-create objects
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(createFn());
    }
  }

  get() {
    let obj;

    if (this.pool.length > 0) {
      obj = this.pool.pop();
    } else {
      obj = this.createFn();
    }

    this.active.push(obj);
    return obj;
  }

  release(obj) {
    const index = this.active.indexOf(obj);
    if (index > -1) {
      this.active.splice(index, 1);
      obj.reset(); // Reset object state
      this.pool.push(obj);
    }
  }

  releaseAll() {
    this.active.forEach(obj => obj.reset());
    this.pool.push(...this.active);
    this.active = [];
  }
}

// Usage
class Bullet {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.active = false;
  }

  reset() {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.active = false;
  }

  spawn(x, y, vx, vy) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.active = true;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }
}

const bulletPool = new ObjectPool(() => new Bullet(), 100);

// Get bullet from pool
const bullet = bulletPool.get();
bullet.spawn(player.x, player.y, 500, 0);

// Return to pool when done
bulletPool.release(bullet);
```

### Spatial Partitioning

```javascript
class QuadTree {
  constructor(bounds, capacity = 4, depth = 0, maxDepth = 8) {
    this.bounds = bounds; // {x, y, width, height}
    this.capacity = capacity;
    this.depth = depth;
    this.maxDepth = maxDepth;
    this.objects = [];
    this.divided = false;
    this.children = [];
  }

  subdivide() {
    const { x, y, width, height } = this.bounds;
    const w = width / 2;
    const h = height / 2;

    this.children = [
      new QuadTree({ x, y, width: w, height: h }, this.capacity, this.depth + 1, this.maxDepth),
      new QuadTree({ x: x + w, y, width: w, height: h }, this.capacity, this.depth + 1, this.maxDepth),
      new QuadTree({ x, y: y + h, width: w, height: h }, this.capacity, this.depth + 1, this.maxDepth),
      new QuadTree({ x: x + w, y: y + h, width: w, height: h }, this.capacity, this.depth + 1, this.maxDepth)
    ];

    this.divided = true;
  }

  insert(object) {
    if (!this.contains(object)) return false;

    if (this.objects.length < this.capacity || this.depth === this.maxDepth) {
      this.objects.push(object);
      return true;
    }

    if (!this.divided) {
      this.subdivide();
    }

    for (const child of this.children) {
      if (child.insert(object)) return true;
    }

    return false;
  }

  query(range, found = []) {
    if (!this.intersects(range)) return found;

    for (const obj of this.objects) {
      if (this.objectInRange(obj, range)) {
        found.push(obj);
      }
    }

    if (this.divided) {
      for (const child of this.children) {
        child.query(range, found);
      }
    }

    return found;
  }

  contains(object) {
    const { x, y, width, height } = this.bounds;
    return (
      object.x >= x &&
      object.x < x + width &&
      object.y >= y &&
      object.y < y + height
    );
  }

  intersects(range) {
    return !(
      range.x > this.bounds.x + this.bounds.width ||
      range.x + range.width < this.bounds.x ||
      range.y > this.bounds.y + this.bounds.height ||
      range.y + range.height < this.bounds.y
    );
  }

  objectInRange(object, range) {
    return (
      object.x >= range.x &&
      object.x < range.x + range.width &&
      object.y >= range.y &&
      object.y < range.y + range.height
    );
  }

  clear() {
    this.objects = [];
    this.divided = false;
    this.children = [];
  }
}
```

---

## 🎯 Key Takeaways

1. **Game Loop**: Use `requestAnimationFrame` for smooth rendering
2. **Delta Time**: Always use delta time for frame-independent movement
3. **Fixed Timestep**: Use for consistent physics simulation
4. **State Machine**: Organize game states (menu, playing, paused)
5. **Scene Management**: Separate levels and game areas
6. **Object Pooling**: Reuse objects to reduce garbage collection
7. **Spatial Partitioning**: Optimize collision detection with QuadTree

---

## 📚 Next Steps

- Study [Entity Component System](./02-entity-component-system.md)
- Explore [Input & Collision Detection](./03-input-collision.md)
- Learn [Camera Systems](./05-camera-systems.md)

---

## 🔗 Resources

- [Game Programming Patterns - Game Loop](https://gameprogrammingpatterns.com/game-loop.html)
- [Fix Your Timestep!](https://gafferongames.com/post/fix_your_timestep/)
- [requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame)
