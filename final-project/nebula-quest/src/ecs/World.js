/**
 * World - ECS World/Manager
 * Manages all entities and systems
 */

import { Entity } from './Entity.js';

export class World {
  constructor() {
    this.entities = new Map();
    this.systems = [];
    this.entitiesToDestroy = new Set();
    this.componentIndex = new Map(); // For fast queries
  }

  /**
   * Create new entity
   * @returns {Entity}
   */
  createEntity() {
    const entity = new Entity(this);
    this.entities.set(entity.id, entity);
    return entity;
  }

  /**
   * Destroy entity
   * @param {Entity} entity - Entity to destroy
   */
  destroyEntity(entity) {
    // Defer destruction until end of frame
    this.entitiesToDestroy.add(entity.id);
  }

  /**
   * Actually destroy entities marked for destruction
   */
  flushDestroyedEntities() {
    for (const id of this.entitiesToDestroy) {
      const entity = this.entities.get(id);
      if (entity) {
        // Notify systems
        for (const system of this.systems) {
          if (system.enabled && entity.hasComponents(system.requiredComponents)) {
            system.onEntityRemoved(entity);
          }
        }

        // Remove from entity map
        this.entities.delete(id);
      }
    }
    this.entitiesToDestroy.clear();
  }

  /**
   * Get entity by ID
   * @param {number} id - Entity ID
   * @returns {Entity|undefined}
   */
  getEntity(id) {
    return this.entities.get(id);
  }

  /**
   * Get all entities with specific components
   * @param {Array<Class>} componentClasses - Required components
   * @returns {Array<Entity>}
   */
  getEntitiesWith(componentClasses) {
    if (!componentClasses || componentClasses.length === 0) {
      return Array.from(this.entities.values());
    }

    const results = [];
    for (const entity of this.entities.values()) {
      if (!entity.active) continue;
      if (entity.hasComponents(componentClasses)) {
        results.push(entity);
      }
    }
    return results;
  }

  /**
   * Get entities with tag
   * @param {string} tag - Tag name
   * @returns {Array<Entity>}
   */
  getEntitiesWithTag(tag) {
    const results = [];
    for (const entity of this.entities.values()) {
      if (entity.hasTag(tag)) {
        results.push(entity);
      }
    }
    return results;
  }

  /**
   * Add system
   * @param {System} system - System to add
   */
  addSystem(system) {
    this.systems.push(system);
    // Sort by priority (lower = earlier execution)
    this.systems.sort((a, b) => a.priority - b.priority);
    system.onAdded();
  }

  /**
   * Remove system
   * @param {System} system - System to remove
   */
  removeSystem(system) {
    const index = this.systems.indexOf(system);
    if (index !== -1) {
      system.onRemoved();
      this.systems.splice(index, 1);
    }
  }

  /**
   * Get system by class
   * @param {Class} SystemClass - System class
   * @returns {System|undefined}
   */
  getSystem(SystemClass) {
    return this.systems.find(s => s instanceof SystemClass);
  }

  /**
   * Called when entity's components change
   * @param {Entity} entity - The entity
   */
  onEntityChanged(entity) {
    // Notify systems that might be interested
    for (const system of this.systems) {
      if (system.enabled && entity.hasComponents(system.requiredComponents)) {
        system.onEntityAdded?.(entity);
      }
    }
  }

  /**
   * Update all systems
   * @param {number} dt - Delta time in seconds
   */
  update(dt) {
    for (const system of this.systems) {
      if (system.enabled) {
        system.update(dt);
      }
    }

    // Clean up destroyed entities
    this.flushDestroyedEntities();
  }

  /**
   * Clear all entities
   */
  clear() {
    this.entities.clear();
    this.entitiesToDestroy.clear();
    this.componentIndex.clear();
  }

  /**
   * Get entity count
   * @returns {number}
   */
  getEntityCount() {
    return this.entities.size;
  }
}
