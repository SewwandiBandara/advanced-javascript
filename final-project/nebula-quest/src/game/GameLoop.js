/**
 * GameLoop - Fixed timestep game loop
 * Demonstrates: Phase 2 (RequestAnimationFrame), Phase 6 (Game loop architecture)
 */

export class GameLoop {
  constructor(updateFn, renderFn, fixedFPS = 60) {
    this.update = updateFn;
    this.render = renderFn;

    // Fixed timestep
    this.fixedDeltaTime = 1000 / fixedFPS; // ms
    this.maxDeltaTime = 250; // Prevent spiral of death

    // State
    this.accumulator = 0;
    this.currentTime = 0;
    this.running = false;
    this.rafId = null;

    // Stats
    this.fps = 0;
    this.frameCount = 0;
    this.lastFpsUpdate = 0;

    // Time scale for slow-mo / speed-up
    this.timeScale = 1.0;
  }

  /**
   * Start the game loop
   */
  start() {
    if (this.running) return;

    this.running = true;
    this.currentTime = performance.now();
    this.lastFpsUpdate = this.currentTime;
    this.loop(this.currentTime);
  }

  /**
   * Stop the game loop
   */
  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /**
   * Main game loop
   * @param {number} timestamp - Current timestamp
   */
  loop(timestamp) {
    if (!this.running) return;

    // Calculate delta time
    let deltaTime = Math.min(timestamp - this.currentTime, this.maxDeltaTime);
    deltaTime *= this.timeScale;

    this.currentTime = timestamp;
    this.accumulator += deltaTime;

    // Fixed timestep updates
    const fixedDt = this.fixedDeltaTime / 1000; // Convert to seconds
    let updateCount = 0;
    const maxUpdates = 5; // Prevent too many updates in one frame

    while (this.accumulator >= this.fixedDeltaTime && updateCount < maxUpdates) {
      this.update(fixedDt);
      this.accumulator -= this.fixedDeltaTime;
      updateCount++;
    }

    // If we're falling behind, reset accumulator
    if (updateCount >= maxUpdates) {
      this.accumulator = 0;
    }

    // Variable rendering with interpolation factor
    const alpha = this.accumulator / this.fixedDeltaTime;
    this.render(alpha);

    // Update FPS counter
    this.frameCount++;
    if (timestamp - this.lastFpsUpdate >= 1000) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.lastFpsUpdate = timestamp;
    }

    // Continue loop
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  /**
   * Set time scale (1.0 = normal, 0.5 = half speed, 2.0 = double speed)
   * @param {number} scale - Time scale
   */
  setTimeScale(scale) {
    this.timeScale = Math.max(0, scale);
  }

  /**
   * Get current FPS
   * @returns {number}
   */
  getFPS() {
    return this.fps;
  }
}
