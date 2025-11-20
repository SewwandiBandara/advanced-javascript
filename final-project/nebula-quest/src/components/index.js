/**
 * Components Export
 * All ECS components in one place
 */

import { Component } from '../ecs/Component.js';
import * as THREE from 'three';

// Transform Component - Position, rotation, scale
export class TransformComponent extends Component {
  constructor(position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
    super();
    this.position = position; // [x, y, z]
    this.rotation = rotation; // [x, y, z] in radians
    this.scale = scale; // [x, y, z]
    this.matrix = new THREE.Matrix4();
    this.matrixNeedsUpdate = true;
  }

  getMatrix() {
    if (this.matrixNeedsUpdate) {
      const quaternion = new THREE.Quaternion();
      quaternion.setFromEuler(new THREE.Euler(...this.rotation));
      this.matrix.compose(
        new THREE.Vector3(...this.position),
        quaternion,
        new THREE.Vector3(...this.scale)
      );
      this.matrixNeedsUpdate = false;
    }
    return this.matrix;
  }
}

// Velocity Component - Linear and angular velocity
export class VelocityComponent extends Component {
  constructor(linear = [0, 0, 0], angular = [0, 0, 0]) {
    super();
    this.linear = linear; // [x, y, z] m/s
    this.angular = angular; // [x, y, z] rad/s
  }
}

// Physics Component - Mass, forces, etc.
export class PhysicsComponent extends Component {
  constructor(mass = 1, friction = 0.5, restitution = 0.5) {
    super();
    this.mass = mass; // kg (0 = static)
    this.friction = friction; // 0-1
    this.restitution = restitution; // bounciness 0-1
    this.force = [0, 0, 0];
    this.torque = [0, 0, 0];
    this.useGravity = true;
    this.drag = 0.01;
  }

  addForce(force) {
    this.force[0] += force[0];
    this.force[1] += force[1];
    this.force[2] += force[2];
  }

  clearForces() {
    this.force = [0, 0, 0];
    this.torque = [0, 0, 0];
  }
}

// Collider Component - Collision shape
export class ColliderComponent extends Component {
  constructor(type, params = {}) {
    super();
    this.type = type; // 'sphere', 'box', 'capsule'
    this.params = params;
    this.layer = 1; // Collision layer (bitmask)
    this.mask = 0xFFFFFFFF; // What layers to collide with
    this.isTrigger = false;
    this.bounds = this.calculateBounds();
  }

  calculateBounds() {
    switch (this.type) {
      case 'sphere':
        return {
          radius: this.params.radius || 1
        };
      case 'box':
        return {
          width: this.params.width || 1,
          height: this.params.height || 1,
          depth: this.params.depth || 1
        };
      case 'capsule':
        return {
          radius: this.params.radius || 0.5,
          height: this.params.height || 2
        };
      default:
        return {};
    }
  }
}

// Renderable Component - Visual representation
export class RenderableComponent extends Component {
  constructor(mesh, material = null) {
    super();
    this.mesh = mesh;
    this.material = material;
    this.visible = true;
    this.castShadow = true;
    this.receiveShadow = false;
    this.lodLevel = 0;
    this.renderOrder = 0;
  }
}

// Health Component - HP and shields
export class HealthComponent extends Component {
  constructor(maxHealth, maxShield = 0) {
    super();
    this.maxHealth = maxHealth;
    this.currentHealth = maxHealth;
    this.maxShield = maxShield;
    this.currentShield = maxShield;
    this.invulnerable = false;
    this.regeneration = 0;
    this.shieldRegenRate = 5;
    this.lastDamageTime = 0;
  }

  damage(amount) {
    if (this.invulnerable) return false;

    // Shield absorbs first
    if (this.currentShield > 0) {
      this.currentShield -= amount;
      if (this.currentShield < 0) {
        this.currentHealth += this.currentShield; // Overflow to health
        this.currentShield = 0;
      }
    } else {
      this.currentHealth -= amount;
    }

    this.currentHealth = Math.max(0, this.currentHealth);
    this.lastDamageTime = performance.now();
    return true;
  }

  heal(amount) {
    this.currentHealth = Math.min(this.maxHealth, this.currentHealth + amount);
  }

  isDead() {
    return this.currentHealth <= 0;
  }

  getHealthPercent() {
    return this.currentHealth / this.maxHealth;
  }

  getShieldPercent() {
    return this.maxShield > 0 ? this.currentShield / this.maxShield : 0;
  }
}

// Weapon Component
export class WeaponComponent extends Component {
  constructor(config) {
    super();
    this.damage = config.damage || 10;
    this.fireRate = config.fireRate || 1; // shots per second
    this.projectileSpeed = config.projectileSpeed || 50;
    this.ammo = config.ammo ?? -1; // -1 = infinite
    this.maxAmmo = config.maxAmmo || 100;
    this.reloadTime = config.reloadTime || 2;
    this.spread = config.spread || 0;
    this.lastFireTime = 0;
    this.reloading = false;
  }

  canFire() {
    if (this.reloading) return false;
    if (this.ammo === 0) return false;

    const now = performance.now() / 1000;
    const fireInterval = 1 / this.fireRate;
    return (now - this.lastFireTime) >= fireInterval;
  }

  fire() {
    if (!this.canFire()) return false;

    if (this.ammo > 0) this.ammo--;
    this.lastFireTime = performance.now() / 1000;
    return true;
  }
}

// AI Component
export class AIComponent extends Component {
  constructor(behaviorTree = null) {
    super();
    this.behaviorTree = behaviorTree;
    this.target = null;
    this.state = 'idle';
    this.memory = new Map();
    this.detectionRadius = 50;
    this.attackRadius = 20;
    this.path = [];
    this.currentPathIndex = 0;
  }
}

// Audio Component
export class AudioComponent extends Component {
  constructor() {
    super();
    this.sounds = new Map();
    this.panner = null;
    this.volume = 1.0;
  }
}

// Particle Emitter Component
export class ParticleEmitterComponent extends Component {
  constructor(config = {}) {
    super();
    this.maxParticles = config.maxParticles || 100;
    this.emissionRate = config.emissionRate || 10; // per second
    this.lifetime = config.lifetime || 2;
    this.startColor = config.startColor || [1, 1, 1, 1];
    this.endColor = config.endColor || [1, 1, 1, 0];
    this.startSize = config.startSize || 1;
    this.endSize = config.endSize || 0;
    this.velocity = config.velocity || [0, 1, 0];
    this.velocityVariance = config.velocityVariance || [0.1, 0.1, 0.1];
    this.particles = [];
  }
}

// Player Component (tag component)
export class PlayerComponent extends Component {
  constructor() {
    super();
    this.score = 0;
    this.lives = 3;
    this.level = 1;
  }
}

// Enemy Component
export class EnemyComponent extends Component {
  constructor(type = 'fighter') {
    super();
    this.type = type; // 'fighter', 'cruiser', 'boss'
    this.points = 100;
    this.aggressiveness = 0.5;
  }
}

// Projectile Component
export class ProjectileComponent extends Component {
  constructor(owner, damage, lifetime = 5) {
    super();
    this.owner = owner; // Entity that fired this
    this.damage = damage;
    this.lifetime = lifetime;
    this.spawnTime = performance.now() / 1000;
  }

  isExpired() {
    const now = performance.now() / 1000;
    return (now - this.spawnTime) > this.lifetime;
  }
}

// Camera Follow Component
export class CameraFollowComponent extends Component {
  constructor(offset = [0, 5, -15], smoothness = 0.1) {
    super();
    this.offset = offset;
    this.smoothness = smoothness;
  }
}

// Lifetime Component - Auto-destroy after time
export class LifetimeComponent extends Component {
  constructor(duration) {
    super();
    this.duration = duration;
    this.elapsed = 0;
  }

  update(dt) {
    this.elapsed += dt;
    return this.elapsed >= this.duration;
  }
}
