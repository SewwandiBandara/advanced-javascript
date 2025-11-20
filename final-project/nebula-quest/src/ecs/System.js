/**
 * System Base Class
 * Systems contain logic that processes entities with specific components
 */

export class System {
  constructor(world, priority = 0) {
    this.world = world;
    this.priority = priority;
    this.enabled = true;
    this.requiredComponents = []; // Override in subclasses
  }

  /**
   * Called every frame
   * @param {number} dt - Delta time in seconds
   */
  update(dt) {
    if (!this.enabled) return;

    const entities = this.world.getEntitiesWith(this.requiredComponents);
    this.process(entities, dt);
  }

  /**
   * Process entities - override in subclasses
   * @param {Array<Entity>} entities - Entities to process
   * @param {number} dt - Delta time
   */
  process(entities, dt) {
    // Override this
  }

  /**
   * Called when entity with required components is added
   * @param {Entity} entity - The entity
   */
  onEntityAdded(entity) {
    // Override if needed
  }

  /**
   * Called when entity with required components is removed
   * @param {Entity} entity - The entity
   */
  onEntityRemoved(entity) {
    // Override if needed
  }

  /**
   * Called when system is added to world
   */
  onAdded() {
    // Override if needed
  }

  /**
   * Called when system is removed from world
   */
  onRemoved() {
    // Override if needed
  }
}
