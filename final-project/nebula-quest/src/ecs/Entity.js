/**
 * Entity - ECS Entity
 * Just an ID container with components
 * Demonstrates: Phase 1 (Classes), Phase 6 (ECS pattern)
 */

export class Entity {
  static nextId = 0;

  constructor(world) {
    this.id = Entity.nextId++;
    this.world = world;
    this.components = new Map();
    this.active = true;
    this.tags = new Set();
  }

  /**
   * Add a component to this entity
   * @param {Object} component - Component instance
   * @returns {Entity} - For chaining
   */
  addComponent(component) {
    const componentName = component.constructor.name;
    this.components.set(componentName, component);
    this.world?.onEntityChanged(this);
    return this;
  }

  /**
   * Get component by class
   * @param {Class} ComponentClass - Component class
   * @returns {Object|undefined} - Component instance
   */
  getComponent(ComponentClass) {
    return this.components.get(ComponentClass.name);
  }

  /**
   * Check if entity has component
   * @param {Class} ComponentClass - Component class
   * @returns {boolean}
   */
  hasComponent(ComponentClass) {
    return this.components.has(ComponentClass.name);
  }

  /**
   * Check if entity has all components
   * @param {Array<Class>} componentClasses - Array of component classes
   * @returns {boolean}
   */
  hasComponents(componentClasses) {
    return componentClasses.every(c => this.hasComponent(c));
  }

  /**
   * Remove component
   * @param {Class} ComponentClass - Component class
   */
  removeComponent(ComponentClass) {
    this.components.delete(ComponentClass.name);
    this.world?.onEntityChanged(this);
    return this;
  }

  /**
   * Add tag
   * @param {string} tag - Tag name
   */
  addTag(tag) {
    this.tags.add(tag);
    return this;
  }

  /**
   * Check if has tag
   * @param {string} tag - Tag name
   * @returns {boolean}
   */
  hasTag(tag) {
    return this.tags.has(tag);
  }

  /**
   * Remove tag
   * @param {string} tag - Tag name
   */
  removeTag(tag) {
    this.tags.delete(tag);
    return this;
  }

  /**
   * Destroy this entity
   */
  destroy() {
    this.world?.destroyEntity(this);
  }
}
