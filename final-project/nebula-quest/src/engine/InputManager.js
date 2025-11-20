/**
 * InputManager - Unified input handling
 * Demonstrates: Phase 2 (DOM Events), Phase 6 (Input handling)
 */

export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;

    // Keyboard state
    this.keys = new Map(); // Current frame
    this.keysPressed = new Set(); // Pressed this frame
    this.keysReleased = new Set(); // Released this frame

    // Mouse state
    this.mousePosition = [0, 0];
    this.mouseDelta = [0, 0];
    this.lastMousePosition = [0, 0];
    this.mouseButtons = new Map();
    this.mouseButtonsPressed = new Set();
    this.mouseButtonsReleased = new Set();

    // Gamepad state
    this.gamepads = [];

    // Touch state
    this.touches = new Map();

    // Pointer lock
    this.pointerLocked = false;

    // Set up event listeners
    this.setupEventListeners();
  }

  /**
   * Set up all event listeners
   */
  setupEventListeners() {
    // Keyboard events
    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.onKeyUp(e));

    // Mouse events
    this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
    this.canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
    this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.canvas.addEventListener('wheel', (e) => this.onWheel(e));

    // Touch events
    this.canvas.addEventListener('touchstart', (e) => this.onTouchStart(e));
    this.canvas.addEventListener('touchend', (e) => this.onTouchEnd(e));
    this.canvas.addEventListener('touchmove', (e) => this.onTouchMove(e));

    // Pointer lock
    this.canvas.addEventListener('click', () => this.requestPointerLock());
    document.addEventListener('pointerlockchange', () => this.onPointerLockChange());

    // Prevent context menu
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /**
   * Update input state (call once per frame)
   */
  update() {
    // Clear per-frame state
    this.keysPressed.clear();
    this.keysReleased.clear();
    this.mouseButtonsPressed.clear();
    this.mouseButtonsReleased.clear();

    // Update mouse delta
    this.mouseDelta = [
      this.mousePosition[0] - this.lastMousePosition[0],
      this.mousePosition[1] - this.lastMousePosition[1]
    ];
    this.lastMousePosition = [...this.mousePosition];

    // Update gamepad state
    this.updateGamepads();
  }

  // ========== Keyboard ==========

  onKeyDown(e) {
    if (!this.keys.has(e.code)) {
      this.keysPressed.add(e.code);
    }
    this.keys.set(e.code, true);
  }

  onKeyUp(e) {
    this.keys.set(e.code, false);
    this.keysReleased.add(e.code);
  }

  /**
   * Check if key is currently down
   * @param {string} code - Key code (e.g., 'KeyW', 'Space')
   * @returns {boolean}
   */
  isKeyDown(code) {
    return this.keys.get(code) || false;
  }

  /**
   * Check if key was pressed this frame
   * @param {string} code - Key code
   * @returns {boolean}
   */
  isKeyPressed(code) {
    return this.keysPressed.has(code);
  }

  /**
   * Check if key was released this frame
   * @param {string} code - Key code
   * @returns {boolean}
   */
  isKeyReleased(code) {
    return this.keysReleased.has(code);
  }

  // ========== Mouse ==========

  onMouseDown(e) {
    const button = `Mouse${e.button}`;
    if (!this.mouseButtons.has(button)) {
      this.mouseButtonsPressed.add(button);
    }
    this.mouseButtons.set(button, true);
  }

  onMouseUp(e) {
    const button = `Mouse${e.button}`;
    this.mouseButtons.set(button, false);
    this.mouseButtonsReleased.add(button);
  }

  onMouseMove(e) {
    if (this.pointerLocked) {
      // Use movement delta when locked
      this.mouseDelta[0] += e.movementX;
      this.mouseDelta[1] += e.movementY;
    } else {
      // Use position when not locked
      const rect = this.canvas.getBoundingClientRect();
      this.mousePosition = [
        e.clientX - rect.left,
        e.clientY - rect.top
      ];
    }
  }

  onWheel(e) {
    e.preventDefault();
    // Handle mouse wheel if needed
  }

  /**
   * Get mouse position
   * @returns {Array<number>} [x, y]
   */
  getMousePosition() {
    return this.mousePosition;
  }

  /**
   * Get mouse delta (movement)
   * @returns {Array<number>} [dx, dy]
   */
  getMouseDelta() {
    return this.mouseDelta;
  }

  /**
   * Get normalized mouse position (-1 to 1)
   * @returns {Array<number>} [x, y]
   */
  getMousePositionNormalized() {
    return [
      (this.mousePosition[0] / this.canvas.width) * 2 - 1,
      -(this.mousePosition[1] / this.canvas.height) * 2 + 1
    ];
  }

  /**
   * Check if mouse button is down
   * @param {number} button - Button index (0 = left, 1 = middle, 2 = right)
   * @returns {boolean}
   */
  isMouseButtonDown(button) {
    return this.mouseButtons.get(`Mouse${button}`) || false;
  }

  /**
   * Check if mouse button was pressed this frame
   * @param {number} button - Button index
   * @returns {boolean}
   */
  isMouseButtonPressed(button) {
    return this.mouseButtonsPressed.has(`Mouse${button}`);
  }

  /**
   * Check if mouse button was released this frame
   * @param {number} button - Button index
   * @returns {boolean}
   */
  isMouseButtonReleased(button) {
    return this.mouseButtonsReleased.has(`Mouse${button}`);
  }

  // ========== Gamepad ==========

  updateGamepads() {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    this.gamepads = Array.from(gamepads).filter(gp => gp !== null);
  }

  /**
   * Get gamepad axis value
   * @param {number} gamepadIndex - Gamepad index
   * @param {number} axisIndex - Axis index
   * @returns {number} Axis value (-1 to 1)
   */
  getGamepadAxis(gamepadIndex, axisIndex) {
    const gamepad = this.gamepads[gamepadIndex];
    if (!gamepad) return 0;

    const value = gamepad.axes[axisIndex] || 0;
    const deadzone = 0.15;

    // Apply deadzone
    if (Math.abs(value) < deadzone) return 0;
    return value;
  }

  /**
   * Check if gamepad button is pressed
   * @param {number} gamepadIndex - Gamepad index
   * @param {number} buttonIndex - Button index
   * @returns {boolean}
   */
  isGamepadButtonDown(gamepadIndex, buttonIndex) {
    const gamepad = this.gamepads[gamepadIndex];
    if (!gamepad) return false;

    const button = gamepad.buttons[buttonIndex];
    return button ? button.pressed : false;
  }

  // ========== Touch ==========

  onTouchStart(e) {
    e.preventDefault();
    for (const touch of e.changedTouches) {
      this.touches.set(touch.identifier, {
        x: touch.clientX,
        y: touch.clientY,
        startX: touch.clientX,
        startY: touch.clientY
      });
    }
  }

  onTouchEnd(e) {
    e.preventDefault();
    for (const touch of e.changedTouches) {
      this.touches.delete(touch.identifier);
    }
  }

  onTouchMove(e) {
    e.preventDefault();
    for (const touch of e.changedTouches) {
      const data = this.touches.get(touch.identifier);
      if (data) {
        data.x = touch.clientX;
        data.y = touch.clientY;
      }
    }
  }

  /**
   * Get touch position
   * @param {number} index - Touch index
   * @returns {Array<number>|null} [x, y] or null
   */
  getTouchPosition(index) {
    const touches = Array.from(this.touches.values());
    return touches[index] ? [touches[index].x, touches[index].y] : null;
  }

  /**
   * Get number of active touches
   * @returns {number}
   */
  getTouchCount() {
    return this.touches.size;
  }

  // ========== Pointer Lock ==========

  requestPointerLock() {
    if (!this.pointerLocked) {
      this.canvas.requestPointerLock();
    }
  }

  exitPointerLock() {
    if (this.pointerLocked) {
      document.exitPointerLock();
    }
  }

  onPointerLockChange() {
    this.pointerLocked = document.pointerLockElement === this.canvas;
  }

  /**
   * Check if pointer is locked
   * @returns {boolean}
   */
  isPointerLocked() {
    return this.pointerLocked;
  }

  /**
   * Clean up
   */
  dispose() {
    // Remove event listeners
    // (In a complete implementation)
  }
}
