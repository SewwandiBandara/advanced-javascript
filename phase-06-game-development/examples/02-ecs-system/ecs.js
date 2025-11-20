// Entity Component System (ECS) Implementation

// Components are pure data
class Component {
  constructor(type) {
    this.type = type;
  }
}

class PositionComponent extends Component {
  constructor(x, y) {
    super('position');
    this.x = x;
    this.y = y;
  }
}

class VelocityComponent extends Component {
  constructor(vx, vy) {
    super('velocity');
    this.vx = vx;
    this.vy = vy;
  }
}

class RenderComponent extends Component {
  constructor(width, height, color) {
    super('render');
    this.width = width;
    this.height = height;
    this.color = color;
  }
}

class HealthComponent extends Component {
  constructor(max) {
    super('health');
    this.current = max;
    this.max = max;
  }
}

// Entity is just an ID with components
class Entity {
  constructor(id) {
    this.id = id;
    this.components = new Map();
    this.active = true;
  }

  addComponent(component) {
    this.components.set(component.type, component);
    return this;
  }

  getComponent(type) {
    return this.components.get(type);
  }

  hasComponent(type) {
    return this.components.has(type);
  }

  removeComponent(type) {
    this.components.delete(type);
    return this;
  }
}

// Systems process entities with specific components
class System {
  constructor(requiredComponents = []) {
    this.requiredComponents = requiredComponents;
  }

  canProcess(entity) {
    return this.requiredComponents.every(type =>
      entity.hasComponent(type) && entity.active
    );
  }

  update(entities, deltaTime) {
    entities
      .filter(entity => this.canProcess(entity))
      .forEach(entity => this.process(entity, deltaTime));
  }

  process(entity, deltaTime) {
    // Override in subclasses
  }
}

class MovementSystem extends System {
  constructor() {
    super(['position', 'velocity']);
  }

  process(entity, deltaTime) {
    const pos = entity.getComponent('position');
    const vel = entity.getComponent('velocity');

    pos.x += vel.vx * deltaTime;
    pos.y += vel.vy * deltaTime;
  }
}

class RenderSystem extends System {
  constructor(ctx) {
    super(['position', 'render']);
    this.ctx = ctx;
  }

  process(entity) {
    const pos = entity.getComponent('position');
    const render = entity.getComponent('render');

    this.ctx.fillStyle = render.color;
    this.ctx.fillRect(pos.x, pos.y, render.width, render.height);
  }
}

// Entity Manager
class EntityManager {
  constructor() {
    this.entities = [];
    this.nextId = 0;
    this.systems = [];
  }

  createEntity() {
    const entity = new Entity(this.nextId++);
    this.entities.push(entity);
    return entity;
  }

  removeEntity(entity) {
    const index = this.entities.indexOf(entity);
    if (index > -1) {
      this.entities.splice(index, 1);
    }
  }

  addSystem(system) {
    this.systems.push(system);
  }

  update(deltaTime) {
    this.systems.forEach(system => {
      system.update(this.entities, deltaTime);
    });
  }

  getEntitiesWith(...componentTypes) {
    return this.entities.filter(entity =>
      componentTypes.every(type => entity.hasComponent(type))
    );
  }
}

// Usage Example
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const entityManager = new EntityManager();

// Add systems
entityManager.addSystem(new MovementSystem());
entityManager.addSystem(new RenderSystem(ctx));

// Create player entity
const player = entityManager.createEntity()
  .addComponent(new PositionComponent(100, 100))
  .addComponent(new VelocityComponent(50, 30))
  .addComponent(new RenderComponent(50, 50, 'blue'))
  .addComponent(new HealthComponent(100));

// Create enemy entities
for (let i = 0; i < 5; i++) {
  entityManager.createEntity()
    .addComponent(new PositionComponent(Math.random() * 700, Math.random() * 500))
    .addComponent(new VelocityComponent(Math.random() * 100 - 50, Math.random() * 100 - 50))
    .addComponent(new RenderComponent(30, 30, 'red'))
    .addComponent(new HealthComponent(50));
}

// Game loop
let lastTime = 0;
function gameLoop(currentTime) {
  const deltaTime = (currentTime - lastTime) / 1000;
  lastTime = currentTime;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  entityManager.update(deltaTime);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
