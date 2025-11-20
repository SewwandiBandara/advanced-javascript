// Basic Game Loop Implementation

class Game {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.lastTime = 0;
    this.running = false;
    this.entities = [];
    this.fps = 60;
    this.frameTime = 1000 / this.fps;
    this.accumulator = 0;
  }

  // Add entity to game
  addEntity(entity) {
    this.entities.push(entity);
  }

  // Fixed timestep game loop (recommended for physics)
  gameLoopFixed(currentTime) {
    if (!this.running) return;

    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;
    this.accumulator += deltaTime;

    // Update with fixed timestep
    while (this.accumulator >= this.frameTime) {
      this.update(this.frameTime / 1000); // Convert to seconds
      this.accumulator -= this.frameTime;
    }

    // Render
    this.render();

    requestAnimationFrame((time) => this.gameLoopFixed(time));
  }

  // Variable timestep game loop (simpler but can cause physics issues)
  gameLoopVariable(currentTime) {
    if (!this.running) return;

    const deltaTime = (currentTime - this.lastTime) / 1000; // Convert to seconds
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.render();

    requestAnimationFrame((time) => this.gameLoopVariable(time));
  }

  update(deltaTime) {
    // Update all entities
    this.entities.forEach(entity => {
      if (entity.update) {
        entity.update(deltaTime);
      }
    });
  }

  render() {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Render all entities
    this.entities.forEach(entity => {
      if (entity.render) {
        entity.render(this.ctx);
      }
    });

    // Show FPS
    this.renderFPS();
  }

  renderFPS() {
    const fps = Math.round(1000 / (performance.now() - this.lastTime));
    this.ctx.fillStyle = 'white';
    this.ctx.font = '16px Arial';
    this.ctx.fillText(`FPS: ${fps}`, 10, 20);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.gameLoopFixed(this.lastTime); // or use gameLoopVariable
  }

  stop() {
    this.running = false;
  }
}

// Example entity
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.width = 50;
    this.height = 50;
    this.speed = 200; // pixels per second
  }

  update(deltaTime) {
    // Simple movement
    this.x += this.vx * deltaTime;
    this.y += this.vy * deltaTime;

    // Boundary check
    if (this.x < 0) this.x = 0;
    if (this.y < 0) this.y = 0;
    if (this.x + this.width > 800) this.x = 800 - this.width;
    if (this.y + this.height > 600) this.y = 600 - this.height;
  }

  render(ctx) {
    ctx.fillStyle = 'blue';
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }

  moveLeft() {
    this.vx = -this.speed;
  }

  moveRight() {
    this.vx = this.speed;
  }

  moveUp() {
    this.vy = -this.speed;
  }

  moveDown() {
    this.vy = this.speed;
  }

  stop() {
    this.vx = 0;
    this.vy = 0;
  }
}

// Usage
const game = new Game('gameCanvas');
const player = new Player(375, 275);

game.addEntity(player);

// Input handling
document.addEventListener('keydown', (e) => {
  switch(e.key) {
    case 'ArrowLeft':
      player.moveLeft();
      break;
    case 'ArrowRight':
      player.moveRight();
      break;
    case 'ArrowUp':
      player.moveUp();
      break;
    case 'ArrowDown':
      player.moveDown();
      break;
  }
});

document.addEventListener('keyup', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'Arrow Up', 'ArrowDown'].includes(e.key)) {
    player.stop();
  }
});

game.start();
