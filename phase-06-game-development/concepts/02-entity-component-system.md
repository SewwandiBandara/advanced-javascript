# Entity Component System (ECS)

## 🎯 What You'll Learn

- ECS architecture pattern
- Composition over inheritance
- Component-based design
- System processing
- Building a custom ECS
- Performance optimization

---

## 1. ECS Fundamentals

### Why ECS?

Traditional object-oriented game programming often leads to complex inheritance hierarchies:

```javascript
// ❌ Deep inheritance hierarchies become unwieldy
class GameObject {}
class MovableObject extends GameObject {}
class DamageableObject extends MovableObject {}
class Enemy extends DamageableObject {}
class FlyingEnemy extends Enemy {}
class ShootingFlyingEnemy extends FlyingEnemy {} // Getting messy!
```

**ECS solves this by using composition:**

- **Entity**: Just an ID (integer or UUID)
- **Component**: Pure data (no logic)
- **System**: Pure logic (operates on components)

```javascript
// ✅ Flexible composition
const flyingShootingEnemy = createEntity();
addComponent(flyingShootingEnemy, new Position(100, 100));
addComponent(flyingShootingEnemy, new Velocity(0, 0));
addComponent(flyingShootingEnemy, new Health(50));
addComponent(flyingShootingEnemy, new Flying());
addComponent(flyingShootingEnemy, new Weapon('laser'));
```

---

## 2. Building a Simple ECS

### Entity Manager

```javascript
class EntityManager {
  constructor() {
    this.nextEntityId = 0;
    this.entities = new Set();
  }

  createEntity() {
    const entity = this.nextEntityId++;
    this.entities.add(entity);
    return entity;
  }

  destroyEntity(entity) {
    this.entities.delete(entity);
  }

  getAllEntities() {
    return Array.from(this.entities);
  }
}
```

### Component Manager

```javascript
class ComponentManager {
  constructor() {
    this.components = new Map(); // componentType -> Map(entity -> component)
  }

  addComponent(entity, component) {
    const type = component.constructor.name;

    if (!this.components.has(type)) {
      this.components.set(type, new Map());
    }

    this.components.get(type).set(entity, component);
  }

  removeComponent(entity, componentType) {
    const type = componentType.name;

    if (this.components.has(type)) {
      this.components.get(type).delete(entity);
    }
  }

  getComponent(entity, componentType) {
    const type = componentType.name;

    if (this.components.has(type)) {
      return this.components.get(type).get(entity);
    }

    return null;
  }

  hasComponent(entity, componentType) {
    const type = componentType.name;
    return this.components.has(type) && this.components.get(type).has(entity);
  }

  getEntitiesWithComponents(...componentTypes) {
    const entities = [];
    const allEntities = this.getAllEntities();

    for (const entity of allEntities) {
      const hasAll = componentTypes.every(type => this.hasComponent(entity, type));
      if (hasAll) {
        entities.push(entity);
      }
    }

    return entities;
  }

  getAllEntities() {
    const entities = new Set();

    for (const componentMap of this.components.values()) {
      for (const entity of componentMap.keys()) {
        entities.add(entity);
      }
    }

    return Array.from(entities);
  }
}
```

### Components (Pure Data)

```javascript
// Position component
class Position {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }
}

// Velocity component
class Velocity {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }
}

// Sprite component
class Sprite {
  constructor(image, width, height) {
    this.image = image;
    this.width = width;
    this.height = height;
    this.rotation = 0;
    this.alpha = 1;
  }
}

// Health component
class Health {
  constructor(max) {
    this.max = max;
    this.current = max;
  }

  damage(amount) {
    this.current = Math.max(0, this.current - amount);
  }

  heal(amount) {
    this.current = Math.min(this.max, this.current + amount);
  }

  isDead() {
    return this.current <= 0;
  }
}

// Input component
class Input {
  constructor() {
    this.left = false;
    this.right = false;
    this.up = false;
    this.down = false;
    this.jump = false;
    this.shoot = false;
  }
}

// Tag components (no data, just markers)
class Player {}
class Enemy {}
class Bullet {}
```

### Systems (Pure Logic)

```javascript
class System {
  constructor(ecs) {
    this.ecs = ecs;
  }

  update(deltaTime) {
    // Override in subclass
  }
}

// Movement system
class MovementSystem extends System {
  update(deltaTime) {
    const dt = deltaTime / 1000;
    const entities = this.ecs.components.getEntitiesWithComponents(Position, Velocity);

    for (const entity of entities) {
      const position = this.ecs.components.getComponent(entity, Position);
      const velocity = this.ecs.components.getComponent(entity, Velocity);

      position.x += velocity.x * dt;
      position.y += velocity.y * dt;
    }
  }
}

// Input system
class InputSystem extends System {
  update(deltaTime) {
    const entities = this.ecs.components.getEntitiesWithComponents(Input, Velocity);

    for (const entity of entities) {
      const input = this.ecs.components.getComponent(entity, Input);
      const velocity = this.ecs.components.getComponent(entity, Velocity);

      const speed = 200;

      velocity.x = 0;
      velocity.y = 0;

      if (input.left) velocity.x = -speed;
      if (input.right) velocity.x = speed;
      if (input.up) velocity.y = -speed;
      if (input.down) velocity.y = speed;

      // Normalize diagonal movement
      if (velocity.x !== 0 && velocity.y !== 0) {
        const length = Math.sqrt(velocity.x ** 2 + velocity.y ** 2);
        velocity.x = (velocity.x / length) * speed;
        velocity.y = (velocity.y / length) * speed;
      }
    }
  }
}

// Render system
class RenderSystem extends System {
  constructor(ecs, ctx) {
    super(ecs);
    this.ctx = ctx;
  }

  update(deltaTime) {
    const entities = this.ecs.components.getEntitiesWithComponents(Position, Sprite);

    // Sort by y position for depth
    entities.sort((a, b) => {
      const posA = this.ecs.components.getComponent(a, Position);
      const posB = this.ecs.components.getComponent(b, Position);
      return posA.y - posB.y;
    });

    for (const entity of entities) {
      const position = this.ecs.components.getComponent(entity, Position);
      const sprite = this.ecs.components.getComponent(entity, Sprite);

      this.ctx.save();
      this.ctx.globalAlpha = sprite.alpha;
      this.ctx.translate(position.x, position.y);
      this.ctx.rotate(sprite.rotation);

      this.ctx.drawImage(
        sprite.image,
        -sprite.width / 2,
        -sprite.height / 2,
        sprite.width,
        sprite.height
      );

      this.ctx.restore();
    }
  }
}

// Cleanup system
class CleanupSystem extends System {
  update(deltaTime) {
    const entities = this.ecs.components.getEntitiesWithComponents(Health);

    for (const entity of entities) {
      const health = this.ecs.components.getComponent(entity, Health);

      if (health.isDead()) {
        this.ecs.destroyEntity(entity);
      }
    }
  }
}
```

---

## 3. Complete ECS Framework

```javascript
class ECS {
  constructor() {
    this.entities = new EntityManager();
    this.components = new ComponentManager();
    this.systems = [];
  }

  createEntity() {
    return this.entities.createEntity();
  }

  destroyEntity(entity) {
    // Remove all components
    const componentTypes = Array.from(this.components.components.keys());

    for (const type of componentTypes) {
      this.components.components.get(type).delete(entity);
    }

    this.entities.destroyEntity(entity);
  }

  addComponent(entity, component) {
    this.components.addComponent(entity, component);
    return this;
  }

  removeComponent(entity, componentType) {
    this.components.removeComponent(entity, componentType);
    return this;
  }

  getComponent(entity, componentType) {
    return this.components.getComponent(entity, componentType);
  }

  hasComponent(entity, componentType) {
    return this.components.hasComponent(entity, componentType);
  }

  addSystem(system) {
    this.systems.push(system);
    return this;
  }

  update(deltaTime) {
    for (const system of this.systems) {
      system.update(deltaTime);
    }
  }
}
```

---

## 4. Usage Example

```javascript
// Initialize ECS
const ecs = new ECS();
const ctx = canvas.getContext('2d');

// Add systems
ecs.addSystem(new InputSystem(ecs));
ecs.addSystem(new MovementSystem(ecs));
ecs.addSystem(new RenderSystem(ecs, ctx));
ecs.addSystem(new CleanupSystem(ecs));

// Create player entity
const player = ecs.createEntity();
ecs.addComponent(player, new Position(100, 100));
ecs.addComponent(player, new Velocity(0, 0));
ecs.addComponent(player, new Sprite(playerImage, 32, 32));
ecs.addComponent(player, new Health(100));
ecs.addComponent(player, new Input());
ecs.addComponent(player, new Player());

// Create enemy
function createEnemy(x, y) {
  const enemy = ecs.createEntity();
  ecs.addComponent(enemy, new Position(x, y));
  ecs.addComponent(enemy, new Velocity(50, 0));
  ecs.addComponent(enemy, new Sprite(enemyImage, 32, 32));
  ecs.addComponent(enemy, new Health(30));
  ecs.addComponent(enemy, new Enemy());
  return enemy;
}

// Spawn enemies
for (let i = 0; i < 5; i++) {
  createEnemy(200 + i * 100, 100);
}

// Game loop
function gameLoop(deltaTime) {
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Update all systems
  ecs.update(deltaTime);

  requestAnimationFrame(gameLoop);
}

gameLoop(0);
```

---

## 5. Advanced ECS Features

### Component Queries

```javascript
class Query {
  constructor(ecs) {
    this.ecs = ecs;
    this.all = [];
    this.any = [];
    this.none = [];
  }

  withAll(...componentTypes) {
    this.all.push(...componentTypes);
    return this;
  }

  withAny(...componentTypes) {
    this.any.push(...componentTypes);
    return this;
  }

  withNone(...componentTypes) {
    this.none.push(...componentTypes);
    return this;
  }

  execute() {
    const allEntities = this.ecs.components.getAllEntities();
    const results = [];

    for (const entity of allEntities) {
      // Check ALL requirements
      const hasAll = this.all.every(type =>
        this.ecs.hasComponent(entity, type)
      );

      if (!hasAll) continue;

      // Check ANY requirements
      if (this.any.length > 0) {
        const hasAny = this.any.some(type =>
          this.ecs.hasComponent(entity, type)
        );
        if (!hasAny) continue;
      }

      // Check NONE requirements
      const hasNone = this.none.some(type =>
        this.ecs.hasComponent(entity, type)
      );

      if (hasNone) continue;

      results.push(entity);
    }

    return results;
  }
}

// Usage
const enemies = new Query(ecs)
  .withAll(Position, Velocity, Enemy)
  .withNone(Player)
  .execute();
```

### Events System

```javascript
class EventSystem {
  constructor() {
    this.listeners = new Map();
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (!this.listeners.has(event)) return;

    const callbacks = this.listeners.get(event);
    const index = callbacks.indexOf(callback);

    if (index > -1) {
      callbacks.splice(index, 1);
    }
  }

  emit(event, data) {
    if (!this.listeners.has(event)) return;

    for (const callback of this.listeners.get(event)) {
      callback(data);
    }
  }
}

// Add to ECS
class ECS {
  constructor() {
    this.entities = new EntityManager();
    this.components = new ComponentManager();
    this.systems = [];
    this.events = new EventSystem();
  }

  // ... existing methods

  destroyEntity(entity) {
    this.events.emit('entityDestroyed', { entity });

    // Remove components and entity
    const componentTypes = Array.from(this.components.components.keys());
    for (const type of componentTypes) {
      this.components.components.get(type).delete(entity);
    }

    this.entities.destroyEntity(entity);
  }
}

// Usage
ecs.events.on('entityDestroyed', (data) => {
  console.log(`Entity ${data.entity} was destroyed`);

  // Spawn particles, play sound, etc.
});
```

### Prefabs (Entity Templates)

```javascript
class PrefabManager {
  constructor(ecs) {
    this.ecs = ecs;
    this.prefabs = new Map();
  }

  register(name, createFn) {
    this.prefabs.set(name, createFn);
  }

  instantiate(name, ...args) {
    const createFn = this.prefabs.get(name);
    if (!createFn) {
      throw new Error(`Prefab "${name}" not found`);
    }
    return createFn(this.ecs, ...args);
  }
}

// Register prefabs
const prefabs = new PrefabManager(ecs);

prefabs.register('player', (ecs, x, y) => {
  const entity = ecs.createEntity();
  ecs.addComponent(entity, new Position(x, y));
  ecs.addComponent(entity, new Velocity(0, 0));
  ecs.addComponent(entity, new Sprite(playerSprite, 32, 32));
  ecs.addComponent(entity, new Health(100));
  ecs.addComponent(entity, new Input());
  ecs.addComponent(entity, new Player());
  return entity;
});

prefabs.register('bullet', (ecs, x, y, vx, vy) => {
  const entity = ecs.createEntity();
  ecs.addComponent(entity, new Position(x, y));
  ecs.addComponent(entity, new Velocity(vx, vy));
  ecs.addComponent(entity, new Sprite(bulletSprite, 8, 8));
  ecs.addComponent(entity, new Bullet());
  return entity;
});

// Spawn entities from prefabs
const player = prefabs.instantiate('player', 100, 100);
const bullet = prefabs.instantiate('bullet', 150, 100, 500, 0);
```

---

## 6. Performance Optimization

### Component Caching

```javascript
class OptimizedSystem extends System {
  constructor(ecs) {
    super(ecs);
    this.cache = [];
    this.dirty = true;

    // Rebuild cache when components change
    ecs.events.on('componentAdded', () => this.dirty = true);
    ecs.events.on('componentRemoved', () => this.dirty = true);
    ecs.events.on('entityDestroyed', () => this.dirty = true);
  }

  update(deltaTime) {
    if (this.dirty) {
      this.rebuildCache();
      this.dirty = false;
    }

    // Process cached entities
    for (const data of this.cache) {
      this.process(data, deltaTime);
    }
  }

  rebuildCache() {
    // Override to build entity cache
  }

  process(data, deltaTime) {
    // Override to process entity
  }
}

// Example: Optimized movement system
class OptimizedMovementSystem extends OptimizedSystem {
  rebuildCache() {
    const entities = this.ecs.components.getEntitiesWithComponents(Position, Velocity);

    this.cache = entities.map(entity => ({
      position: this.ecs.getComponent(entity, Position),
      velocity: this.ecs.getComponent(entity, Velocity)
    }));
  }

  process(data, deltaTime) {
    const dt = deltaTime / 1000;
    data.position.x += data.velocity.x * dt;
    data.position.y += data.velocity.y * dt;
  }
}
```

---

## 7. Complete Game Example

```javascript
// Initialize
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const ecs = new ECS();

// Add systems
ecs.addSystem(new InputSystem(ecs));
ecs.addSystem(new AISystem(ecs));
ecs.addSystem(new PhysicsSystem(ecs));
ecs.addSystem(new CollisionSystem(ecs));
ecs.addSystem(new AnimationSystem(ecs));
ecs.addSystem(new RenderSystem(ecs, ctx));
ecs.addSystem(new CleanupSystem(ecs));

// Setup prefabs
const prefabs = new PrefabManager(ecs);

prefabs.register('player', (ecs, x, y) => {
  const entity = ecs.createEntity();
  ecs.addComponent(entity, new Position(x, y));
  ecs.addComponent(entity, new Velocity(0, 0));
  ecs.addComponent(entity, new Sprite(assets.playerSprite, 32, 48));
  ecs.addComponent(entity, new Health(100));
  ecs.addComponent(entity, new Input());
  ecs.addComponent(entity, new Player());
  return entity;
});

prefabs.register('enemy', (ecs, x, y) => {
  const entity = ecs.createEntity();
  ecs.addComponent(entity, new Position(x, y));
  ecs.addComponent(entity, new Velocity(0, 0));
  ecs.addComponent(entity, new Sprite(assets.enemySprite, 32, 32));
  ecs.addComponent(entity, new Health(30));
  ecs.addComponent(entity, new AI('patrol'));
  ecs.addComponent(entity, new Enemy());
  return entity;
});

// Create game world
const player = prefabs.instantiate('player', 100, 100);

for (let i = 0; i < 10; i++) {
  prefabs.instantiate('enemy', 200 + i * 80, 100);
}

// Game loop
let lastTime = 0;

function gameLoop(currentTime) {
  const deltaTime = currentTime - lastTime;
  lastTime = currentTime;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ecs.update(deltaTime);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
```

---

## 🎯 Key Takeaways

1. **Composition over Inheritance**: Flexible entity creation
2. **Separation of Concerns**: Components = data, Systems = logic
3. **Performance**: Cache queries, use spatial partitioning
4. **Flexibility**: Easy to add/remove features
5. **Debugging**: Components are easy to inspect and modify

---

## 📚 Next Steps

- Explore [Input & Collision Detection](./03-input-collision.md)
- Learn [Camera Systems](./05-camera-systems.md)
- Study [Phaser Framework](./04-phaser-framework.md)

---

## 🔗 Resources

- [Game Programming Patterns - Component](https://gameprogrammingpatterns.com/component.html)
- [ECS FAQ](https://github.com/SanderMertens/ecs-faq)
- [ECSY (ECS library)](https://ecsy.io/)
- [bitECS](https://github.com/NateTheGreatt/bitECS)
