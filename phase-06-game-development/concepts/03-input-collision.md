# Input Handling & Collision Detection

## 🎯 What You'll Learn

- Keyboard input management
- Mouse and touch input
- Gamepad API
- AABB collision detection
- Circle collision detection
- SAT (Separating Axis Theorem)
- Spatial partitioning for optimization

---

## 1. Keyboard Input

### Basic Input Manager

```javascript
class InputManager {
  constructor() {
    this.keys = {};
    this.keysPressed = {};
    this.keysReleased = {};

    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.onKeyUp(e));
  }

  onKeyDown(event) {
    const key = event.code;

    if (!this.keys[key]) {
      this.keysPressed[key] = true;
    }

    this.keys[key] = true;
  }

  onKeyUp(event) {
    const key = event.code;
    this.keys[key] = false;
    this.keysReleased[key] = true;
  }

  isKeyDown(key) {
    return this.keys[key] || false;
  }

  isKeyPressed(key) {
    return this.keysPressed[key] || false;
  }

  isKeyReleased(key) {
    return this.keysReleased[key] || false;
  }

  update() {
    // Clear one-frame states
    this.keysPressed = {};
    this.keysReleased = {};
  }
}

// Usage
const input = new InputManager();

function gameLoop() {
  // Check input
  if (input.isKeyDown('ArrowLeft')) {
    player.x -= 5;
  }

  if (input.isKeyPressed('Space')) {
    player.jump(); // Only fires once per press
  }

  // Update at end of frame
  input.update();

  requestAnimationFrame(gameLoop);
}
```

### Action Mapping

```javascript
class ActionMapper {
  constructor() {
    this.bindings = new Map();
  }

  bind(action, ...keys) {
    this.bindings.set(action, keys);
  }

  isActionActive(action, input) {
    const keys = this.bindings.get(action);
    if (!keys) return false;

    return keys.some(key => input.isKeyDown(key));
  }

  isActionPressed(action, input) {
    const keys = this.bindings.get(action);
    if (!keys) return false;

    return keys.some(key => input.isKeyPressed(key));
  }
}

// Usage
const actions = new ActionMapper();
actions.bind('moveLeft', 'ArrowLeft', 'KeyA');
actions.bind('moveRight', 'ArrowRight', 'KeyD');
actions.bind('jump', 'Space', 'KeyW');
actions.bind('shoot', 'KeyX', 'ControlLeft');

// In game loop
if (actions.isActionActive('moveLeft', input)) {
  player.moveLeft();
}

if (actions.isActionPressed('jump', input)) {
  player.jump();
}
```

---

## 2. Mouse Input

```javascript
class MouseManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.x = 0;
    this.y = 0;
    this.buttons = {};
    this.buttonsPressed = {};
    this.buttonsReleased = {};
    this.wheel = 0;

    canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
    canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
    canvas.addEventListener('wheel', (e) => this.onWheel(e));
  }

  onMouseMove(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.x = event.clientX - rect.left;
    this.y = event.clientY - rect.top;
  }

  onMouseDown(event) {
    const button = event.button;

    if (!this.buttons[button]) {
      this.buttonsPressed[button] = true;
    }

    this.buttons[button] = true;
  }

  onMouseUp(event) {
    const button = event.button;
    this.buttons[button] = false;
    this.buttonsReleased[button] = true;
  }

  onWheel(event) {
    event.preventDefault();
    this.wheel = Math.sign(event.deltaY);
  }

  isButtonDown(button = 0) {
    return this.buttons[button] || false;
  }

  isButtonPressed(button = 0) {
    return this.buttonsPressed[button] || false;
  }

  isButtonReleased(button = 0) {
    return this.buttonsReleased[button] || false;
  }

  getPosition() {
    return { x: this.x, y: this.y };
  }

  getWorldPosition(camera) {
    return {
      x: this.x + camera.x,
      y: this.y + camera.y
    };
  }

  update() {
    this.buttonsPressed = {};
    this.buttonsReleased = {};
    this.wheel = 0;
  }
}

// Usage
const mouse = new MouseManager(canvas);

function gameLoop() {
  if (mouse.isButtonPressed(0)) { // Left click
    const pos = mouse.getPosition();
    player.shootAt(pos.x, pos.y);
  }

  if (mouse.wheel > 0) {
    camera.zoomIn();
  } else if (mouse.wheel < 0) {
    camera.zoomOut();
  }

  mouse.update();
}
```

---

## 3. Touch Input

```javascript
class TouchManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.touches = new Map();
    this.touchesStarted = new Map();
    this.touchesEnded = new Map();

    canvas.addEventListener('touchstart', (e) => this.onTouchStart(e));
    canvas.addEventListener('touchmove', (e) => this.onTouchMove(e));
    canvas.addEventListener('touchend', (e) => this.onTouchEnd(e));
    canvas.addEventListener('touchcancel', (e) => this.onTouchEnd(e));
  }

  onTouchStart(event) {
    event.preventDefault();

    for (const touch of event.changedTouches) {
      const pos = this.getTouchPosition(touch);
      this.touches.set(touch.identifier, pos);
      this.touchesStarted.set(touch.identifier, pos);
    }
  }

  onTouchMove(event) {
    event.preventDefault();

    for (const touch of event.changedTouches) {
      const pos = this.getTouchPosition(touch);
      this.touches.set(touch.identifier, pos);
    }
  }

  onTouchEnd(event) {
    event.preventDefault();

    for (const touch of event.changedTouches) {
      const pos = this.getTouchPosition(touch);
      this.touches.delete(touch.identifier);
      this.touchesEnded.set(touch.identifier, pos);
    }
  }

  getTouchPosition(touch) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top
    };
  }

  getTouch(id = 0) {
    return this.touches.get(id);
  }

  getAllTouches() {
    return Array.from(this.touches.values());
  }

  getTouchCount() {
    return this.touches.size;
  }

  update() {
    this.touchesStarted.clear();
    this.touchesEnded.clear();
  }
}

// Virtual joystick for touch
class VirtualJoystick {
  constructor(x, y, radius) {
    this.centerX = x;
    this.centerY = y;
    this.radius = radius;
    this.stickX = 0;
    this.stickY = 0;
    this.active = false;
  }

  update(touch) {
    if (!touch) {
      this.active = false;
      this.stickX = 0;
      this.stickY = 0;
      return;
    }

    this.active = true;
    const dx = touch.x - this.centerX;
    const dy = touch.y - this.centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > this.radius) {
      this.stickX = (dx / distance) * this.radius;
      this.stickY = (dy / distance) * this.radius;
    } else {
      this.stickX = dx;
      this.stickY = dy;
    }
  }

  getAxis() {
    return {
      x: this.stickX / this.radius,
      y: this.stickY / this.radius
    };
  }

  render(ctx) {
    // Draw base
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(this.centerX, this.centerY, this.radius, 0, Math.PI * 2);
    ctx.stroke();

    if (this.active) {
      // Draw stick
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.arc(
        this.centerX + this.stickX,
        this.centerY + this.stickY,
        20,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
}
```

---

## 4. Gamepad API

```javascript
class GamepadManager {
  constructor() {
    this.gamepads = {};
    this.deadzone = 0.15;

    window.addEventListener('gamepadconnected', (e) => {
      console.log('Gamepad connected:', e.gamepad.id);
      this.gamepads[e.gamepad.index] = e.gamepad;
    });

    window.addEventListener('gamepaddisconnected', (e) => {
      console.log('Gamepad disconnected:', e.gamepad.id);
      delete this.gamepads[e.gamepad.index];
    });
  }

  update() {
    // Update gamepad states
    const gamepads = navigator.getGamepads();

    for (let i = 0; i < gamepads.length; i++) {
      if (gamepads[i]) {
        this.gamepads[i] = gamepads[i];
      }
    }
  }

  getGamepad(index = 0) {
    return this.gamepads[index];
  }

  isButtonPressed(index = 0, button) {
    const gamepad = this.getGamepad(index);
    if (!gamepad) return false;

    return gamepad.buttons[button]?.pressed || false;
  }

  getAxis(index = 0, axis) {
    const gamepad = this.getGamepad(index);
    if (!gamepad) return 0;

    const value = gamepad.axes[axis] || 0;

    // Apply deadzone
    return Math.abs(value) > this.deadzone ? value : 0;
  }

  getLeftStick(index = 0) {
    return {
      x: this.getAxis(index, 0),
      y: this.getAxis(index, 1)
    };
  }

  getRightStick(index = 0) {
    return {
      x: this.getAxis(index, 2),
      y: this.getAxis(index, 3)
    };
  }
}

// Button indices (Xbox controller)
const GamepadButton = {
  A: 0,
  B: 1,
  X: 2,
  Y: 3,
  LB: 4,
  RB: 5,
  LT: 6,
  RT: 7,
  SELECT: 8,
  START: 9,
  L3: 10,
  R3: 11,
  UP: 12,
  DOWN: 13,
  LEFT: 14,
  RIGHT: 15
};

// Usage
const gamepad = new GamepadManager();

function gameLoop() {
  gamepad.update();

  const leftStick = gamepad.getLeftStick();
  player.move(leftStick.x * player.speed, leftStick.y * player.speed);

  if (gamepad.isButtonPressed(0, GamepadButton.A)) {
    player.jump();
  }
}
```

---

## 5. AABB Collision Detection

```javascript
class AABB {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  intersects(other) {
    return (
      this.x < other.x + other.width &&
      this.x + this.width > other.x &&
      this.y < other.y + other.height &&
      this.y + this.height > other.y
    );
  }

  contains(x, y) {
    return (
      x >= this.x &&
      x <= this.x + this.width &&
      y >= this.y &&
      y <= this.y + this.height
    );
  }

  getCenter() {
    return {
      x: this.x + this.width / 2,
      y: this.y + this.height / 2
    };
  }

  getMinkowskiDifference(other) {
    return new AABB(
      other.x - (this.x + this.width),
      other.y - (this.y + this.height),
      other.width + this.width,
      other.height + this.height
    );
  }

  getPenetrationVector(other) {
    const minkowski = this.getMinkowskiDifference(other);

    if (minkowski.contains(0, 0)) {
      // Calculate penetration depth
      const minDist = Math.abs(minkowski.x);
      const max = minkowski.x + minkowski.width;
      const minY = Math.abs(minkowski.y);
      const maxY = minkowski.y + minkowski.height;

      let penetration = { x: 0, y: 0 };

      if (minDist < Math.abs(max) && minDist < minY && minDist < Math.abs(maxY)) {
        penetration.x = minkowski.x;
      } else if (Math.abs(max) < minY && Math.abs(max) < Math.abs(maxY)) {
        penetration.x = max;
      } else if (minY < Math.abs(maxY)) {
        penetration.y = minkowski.y;
      } else {
        penetration.y = maxY;
      }

      return penetration;
    }

    return null;
  }
}

// Collision resolution
function resolveAABBCollision(a, b) {
  const penetration = a.getPenetrationVector(b);

  if (penetration) {
    a.x -= penetration.x;
    a.y -= penetration.y;
    return true;
  }

  return false;
}
```

---

## 6. Circle Collision

```javascript
class Circle {
  constructor(x, y, radius) {
    this.x = x;
    this.y = y;
    this.radius = radius;
  }

  intersects(other) {
    const dx = this.x - other.x;
    const dy = this.y - other.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance < this.radius + other.radius;
  }

  intersectsAABB(aabb) {
    // Find closest point on AABB to circle center
    const closestX = Math.max(aabb.x, Math.min(this.x, aabb.x + aabb.width));
    const closestY = Math.max(aabb.y, Math.min(this.y, aabb.y + aabb.height));

    // Calculate distance
    const dx = this.x - closestX;
    const dy = this.y - closestY;
    const distanceSquared = dx * dx + dy * dy;

    return distanceSquared < this.radius * this.radius;
  }

  getCollisionNormal(other) {
    const dx = other.x - this.x;
    const dy = other.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) {
      return { x: 1, y: 0 };
    }

    return {
      x: dx / distance,
      y: dy / distance
    };
  }
}

// Elastic collision response
function resolveCircleCollision(a, b, elasticity = 0.8) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance < a.radius + b.radius) {
    // Normalize collision vector
    const nx = dx / distance;
    const ny = dy / distance;

    // Separate circles
    const overlap = a.radius + b.radius - distance;
    a.x -= nx * overlap * 0.5;
    a.y -= ny * overlap * 0.5;
    b.x += nx * overlap * 0.5;
    b.y += ny * overlap * 0.5;

    // Calculate relative velocity
    const dvx = b.vx - a.vx;
    const dvy = b.vy - a.vy;

    // Calculate relative velocity along normal
    const velAlongNormal = dvx * nx + dvy * ny;

    // Don't resolve if velocities are separating
    if (velAlongNormal > 0) return;

    // Calculate impulse
    const impulse = -(1 + elasticity) * velAlongNormal;
    const impulseX = impulse * nx;
    const impulseY = impulse * ny;

    // Apply impulse (assuming equal mass)
    a.vx -= impulseX * 0.5;
    a.vy -= impulseY * 0.5;
    b.vx += impulseX * 0.5;
    b.vy += impulseY * 0.5;

    return true;
  }

  return false;
}
```

---

## 7. SAT (Separating Axis Theorem)

```javascript
class Polygon {
  constructor(vertices) {
    this.vertices = vertices; // Array of {x, y}
  }

  getEdges() {
    const edges = [];

    for (let i = 0; i < this.vertices.length; i++) {
      const v1 = this.vertices[i];
      const v2 = this.vertices[(i + 1) % this.vertices.length];

      edges.push({
        x: v2.x - v1.x,
        y: v2.y - v1.y
      });
    }

    return edges;
  }

  getNormals() {
    const edges = this.getEdges();
    return edges.map(edge => ({
      x: -edge.y,
      y: edge.x
    }));
  }

  project(axis) {
    let min = Infinity;
    let max = -Infinity;

    for (const vertex of this.vertices) {
      const projection = vertex.x * axis.x + vertex.y * axis.y;
      min = Math.min(min, projection);
      max = Math.max(max, projection);
    }

    return { min, max };
  }

  static intersects(poly1, poly2) {
    const normals = [...poly1.getNormals(), ...poly2.getNormals()];

    for (const normal of normals) {
      const proj1 = poly1.project(normal);
      const proj2 = poly2.project(normal);

      if (proj1.max < proj2.min || proj2.max < proj1.min) {
        return false; // Separating axis found
      }
    }

    return true; // No separating axis found
  }
}

// Usage
const triangle = new Polygon([
  { x: 100, y: 100 },
  { x: 150, y: 50 },
  { x: 200, y: 100 }
]);

const square = new Polygon([
  { x: 180, y: 80 },
  { x: 230, y: 80 },
  { x: 230, y: 130 },
  { x: 180, y: 130 }
]);

if (Polygon.intersects(triangle, square)) {
  console.log('Collision detected!');
}
```

---

## 8. Collision System

```javascript
class CollisionSystem extends System {
  constructor(ecs) {
    super(ecs);
    this.collisions = [];
  }

  update(deltaTime) {
    this.collisions = [];

    const entities = this.ecs.components.getEntitiesWithComponents(Position, Collider);

    // Broad phase (spatial partitioning)
    const quadtree = new QuadTree({ x: 0, y: 0, width: 800, height: 600 });

    for (const entity of entities) {
      const position = this.ecs.getComponent(entity, Position);
      const collider = this.ecs.getComponent(entity, Collider);

      quadtree.insert({
        entity,
        x: position.x,
        y: position.y,
        width: collider.width,
        height: collider.height
      });
    }

    // Narrow phase (precise collision detection)
    for (const entity of entities) {
      const position = this.ecs.getComponent(entity, Position);
      const collider = this.ecs.getComponent(entity, Collider);

      const range = {
        x: position.x - collider.width,
        y: position.y - collider.height,
        width: collider.width * 3,
        height: collider.height * 3
      };

      const nearby = quadtree.query(range);

      for (const other of nearby) {
        if (other.entity === entity) continue;

        if (this.checkCollision(entity, other.entity)) {
          this.collisions.push({
            a: entity,
            b: other.entity
          });

          // Emit collision event
          this.ecs.events.emit('collision', {
            a: entity,
            b: other.entity
          });
        }
      }
    }
  }

  checkCollision(entityA, entityB) {
    const posA = this.ecs.getComponent(entityA, Position);
    const colA = this.ecs.getComponent(entityA, Collider);
    const posB = this.ecs.getComponent(entityB, Position);
    const colB = this.ecs.getComponent(entityB, Collider);

    if (colA.type === 'aabb' && colB.type === 'aabb') {
      return this.checkAABB(posA, colA, posB, colB);
    } else if (colA.type === 'circle' && colB.type === 'circle') {
      return this.checkCircle(posA, colA, posB, colB);
    }

    return false;
  }

  checkAABB(posA, colA, posB, colB) {
    return (
      posA.x < posB.x + colB.width &&
      posA.x + colA.width > posB.x &&
      posA.y < posB.y + colB.height &&
      posA.y + colA.height > posB.y
    );
  }

  checkCircle(posA, colA, posB, colB) {
    const dx = posB.x - posA.x;
    const dy = posB.y - posA.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance < colA.radius + colB.radius;
  }
}

// Collider component
class Collider {
  constructor(type, params) {
    this.type = type; // 'aabb' or 'circle'
    Object.assign(this, params);
  }
}

// Usage
ecs.addSystem(new CollisionSystem(ecs));

// Listen for collisions
ecs.events.on('collision', ({ a, b }) => {
  const healthA = ecs.getComponent(a, Health);
  const healthB = ecs.getComponent(b, Health);

  if (healthA && healthB) {
    healthA.damage(10);
    healthB.damage(10);
  }
});
```

---

## 🎯 Key Takeaways

1. **Input Management**: Centralize input handling with managers
2. **Action Mapping**: Decouple actions from specific keys
3. **Multi-Platform**: Support keyboard, mouse, touch, and gamepad
4. **Collision Detection**: Choose appropriate algorithm (AABB, circle, SAT)
5. **Optimization**: Use spatial partitioning for large numbers of objects
6. **Events**: Emit collision events for game logic

---

## 📚 Next Steps

- Explore [Camera Systems](./05-camera-systems.md)
- Learn [Phaser Framework](./04-phaser-framework.md)
- Study [Advanced Features](./06-advanced-features.md)

---

## 🔗 Resources

- [Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API)
- [2D Collision Detection](https://developer.mozilla.org/en-US/docs/Games/Techniques/2D_collision_detection)
- [SAT Tutorial](https://www.sevenson.com.au/actionscript/sat/)
