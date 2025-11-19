# Project 7: 2D Platformer Game

Build a complete 2D platformer game with physics, enemies, power-ups, and multiple levels using Phaser 3.

---

## 🎯 Project Goals

Create a polished platformer featuring:
- **Precise Physics**: Smooth movement, jumping, and gravity
- **Enemy AI**: Patrol behaviors and player detection
- **Power-ups & Collectibles**: Health, invincibility, score items
- **Multiple Levels**: 3+ levels with increasing difficulty
- **Checkpoints**: Save progress within levels
- **Lives & Health System**: Player can take damage and respawn
- **UI & HUD**: Score, health bar, lives counter
- **Sound & Music**: SFX for actions, background music

---

## 🎮 Core Mechanics

### Player Controls
- **Arrow Keys / WASD**: Move left/right
- **Space / W**: Jump (double jump power-up)
- **Down Arrow**: Drop through platforms
- **Mobile**: Touch controls with virtual joystick

### Movement Physics
- **Walk Speed**: 150-200 px/s
- **Run Speed** (hold Shift): 250-300 px/s
- **Jump Height**: 300-350 px
- **Gravity**: 600-800 px/s²
- **Air Control**: 80% of ground control
- **Coyote Time**: 100ms grace period after leaving platform
- **Jump Buffer**: 100ms input buffer before landing

### Combat (Optional)
- **Attack**: X key or tap enemy from above
- **Stomp**: Jump on enemy head
- **Projectiles**: Power-up allows shooting

---

## 🏗️ Architecture

### File Structure

```
platformer-game/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.js
│   ├── scenes/
│   │   ├── BootScene.js
│   │   ├── MenuScene.js
│   │   ├── GameScene.js
│   │   ├── UIScene.js
│   │   └── GameOverScene.js
│   ├── entities/
│   │   ├── Player.js
│   │   ├── Enemy.js
│   │   ├── Coin.js
│   │   └── PowerUp.js
│   ├── config.js
│   └── utils/
│       ├── animations.js
│       └── constants.js
├── public/
│   ├── assets/
│   │   ├── sprites/
│   │   ├── tilesets/
│   │   ├── sounds/
│   │   └── music/
│   └── tilemaps/
│       ├── level1.json
│       ├── level2.json
│       └── level3.json
```

---

## 💻 Implementation Guide

### 1. Player Class

```javascript
export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Physics
    this.setBounce(0.1);
    this.setCollideWorldBounds(true);
    this.setGravityY(600);

    // Properties
    this.speed = 160;
    this.jumpVelocity = -330;
    this.health = 3;
    this.maxHealth = 3;
    this.lives = 3;
    this.invincible = false;
    this.invincibleTime = 0;

    // Jump mechanics
    this.jumpTimer = 0;
    this.coyoteTime = 100;
    this.jumpBufferTime = 100;
    this.jumpBuffer = 0;
    this.doubleJumpEnabled = false;
    this.hasDoubleJump = true;

    // Setup animations
    this.setupAnimations();

    // Input
    this.cursors = scene.input.keyboard.createCursorKeys();
  }

  setupAnimations() {
    if (!this.scene.anims.exists('walk')) {
      this.scene.anims.create({
        key: 'walk',
        frames: this.scene.anims.generateFrameNumbers('player', { start: 0, end: 3 }),
        frameRate: 10,
        repeat: -1
      });

      this.scene.anims.create({
        key: 'idle',
        frames: [{ key: 'player', frame: 4 }],
        frameRate: 20
      });

      this.scene.anims.create({
        key: 'jump',
        frames: [{ key: 'player', frame: 5 }],
        frameRate: 20
      });
    }
  }

  update(delta) {
    this.handleMovement();
    this.handleJump(delta);
    this.handleAnimation();

    if (this.invincible) {
      this.invincibleTime -= delta;
      this.alpha = Math.sin(this.invincibleTime / 100) * 0.5 + 0.5;

      if (this.invincibleTime <= 0) {
        this.invincible = false;
        this.alpha = 1;
      }
    }
  }

  handleMovement() {
    if (this.cursors.left.isDown) {
      this.setVelocityX(-this.speed);
      this.setFlipX(true);
    } else if (this.cursors.right.isDown) {
      this.setVelocityX(this.speed);
      this.setFlipX(false);
    } else {
      this.setVelocityX(0);
    }
  }

  handleJump(delta) {
    const onGround = this.body.blocked.down;

    // Coyote time
    if (onGround) {
      this.jumpTimer = this.coyoteTime;
      this.hasDoubleJump = true;
    } else {
      this.jumpTimer -= delta;
    }

    // Jump buffer
    if (this.cursors.up.isDown) {
      this.jumpBuffer = this.jumpBufferTime;
    } else {
      this.jumpBuffer -= delta;
    }

    // Execute jump
    if (this.jumpBuffer > 0) {
      if (this.jumpTimer > 0) {
        // Normal jump
        this.setVelocityY(this.jumpVelocity);
        this.jumpTimer = 0;
        this.jumpBuffer = 0;
      } else if (this.doubleJumpEnabled && this.hasDoubleJump) {
        // Double jump
        this.setVelocityY(this.jumpVelocity);
        this.hasDoubleJump = false;
        this.jumpBuffer = 0;
        this.scene.sound.play('doubleJump');
      }
    }
  }

  handleAnimation() {
    if (this.body.velocity.y < 0) {
      this.anims.play('jump', true);
    } else if (this.body.velocity.y > 0) {
      this.anims.play('jump', true);
    } else if (this.body.velocity.x !== 0) {
      this.anims.play('walk', true);
    } else {
      this.anims.play('idle', true);
    }
  }

  takeDamage(amount = 1) {
    if (this.invincible) return;

    this.health -= amount;
    this.invincible = true;
    this.invincibleTime = 2000;

    this.scene.sound.play('hurt');
    this.scene.cameras.main.shake(200, 0.01);

    if (this.health <= 0) {
      this.die();
    }

    this.scene.events.emit('healthChanged', this.health);
  }

  heal(amount = 1) {
    this.health = Math.min(this.maxHealth, this.health + amount);
    this.scene.events.emit('healthChanged', this.health);
  }

  die() {
    this.lives--;

    if (this.lives > 0) {
      this.scene.events.emit('livesChanged', this.lives);
      this.respawn();
    } else {
      this.scene.scene.start('GameOverScene', {
        score: this.scene.score,
        level: this.scene.currentLevel
      });
    }
  }

  respawn() {
    this.health = this.maxHealth;
    this.setPosition(this.scene.checkpoint.x, this.scene.checkpoint.y);
    this.setVelocity(0, 0);
    this.invincible = true;
    this.invincibleTime = 3000;
  }

  collectPowerUp(type) {
    switch (type) {
      case 'doubleJump':
        this.doubleJumpEnabled = true;
        break;
      case 'speedBoost':
        this.speed = 220;
        this.scene.time.delayedCall(10000, () => {
          this.speed = 160;
        });
        break;
      case 'invincibility':
        this.invincible = true;
        this.invincibleTime = 10000;
        break;
    }
  }
}
```

### 2. Enemy Class

```javascript
export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, type = 'basic') {
    super(scene, x, y, `enemy-${type}`);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.type = type;
    this.health = 1;
    this.speed = 50;
    this.direction = 1;
    this.detectionRange = 150;
    this.state = 'patrol';

    this.setCollideWorldBounds(true);
    this.setBounce(0);
    this.setGravityY(600);
    this.setVelocityX(this.speed * this.direction);

    this.patrolDistance = 100;
    this.startX = x;
  }

  update() {
    switch (this.state) {
      case 'patrol':
        this.patrol();
        break;
      case 'chase':
        this.chase();
        break;
    }

    this.checkPlayerDistance();
  }

  patrol() {
    if (this.body.blocked.right || Math.abs(this.x - this.startX) > this.patrolDistance) {
      this.direction = -1;
      this.setFlipX(true);
    } else if (this.body.blocked.left || this.x < this.startX) {
      this.direction = 1;
      this.setFlipX(false);
    }

    this.setVelocityX(this.speed * this.direction);
  }

  chase() {
    const player = this.scene.player;
    const dx = player.x - this.x;

    this.direction = Math.sign(dx);
    this.setVelocityX(this.speed * 1.5 * this.direction);
    this.setFlipX(this.direction < 0);
  }

  checkPlayerDistance() {
    const player = this.scene.player;
    const distance = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);

    if (distance < this.detectionRange) {
      this.state = 'chase';
    } else {
      this.state = 'patrol';
    }
  }

  takeDamage() {
    this.health--;

    if (this.health <= 0) {
      this.die();
    } else {
      this.setTint(0xff0000);
      this.scene.time.delayedCall(100, () => {
        this.clearTint();
      });
    }
  }

  die() {
    this.scene.sound.play('enemyDeath');
    this.scene.score += 100;
    this.scene.events.emit('scoreChanged', this.scene.score);

    // Death animation
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      y: this.y - 20,
      duration: 300,
      onComplete: () => {
        this.destroy();
      }
    });
  }
}
```

### 3. GameScene

```javascript
export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    this.currentLevel = data.level || 1;
    this.score = data.score || 0;
  }

  create() {
    // Create tilemap
    this.map = this.make.tilemap({ key: `level${this.currentLevel}` });
    const tileset = this.map.addTilesetImage('platformer', 'tiles');

    this.backgroundLayer = this.map.createLayer('Background', tileset);
    this.groundLayer = this.map.createLayer('Ground', tileset);
    this.decorLayer = this.map.createLayer('Decoration', tileset);

    this.groundLayer.setCollisionByProperty({ collides: true });

    // Create player
    const spawnPoint = this.map.findObject('Objects', obj => obj.name === 'playerSpawn');
    this.player = new Player(this, spawnPoint.x, spawnPoint.y);
    this.checkpoint = { x: spawnPoint.x, y: spawnPoint.y };

    // Create enemies
    this.enemies = this.physics.add.group();
    const enemySpawns = this.map.getObjectLayer('Objects').objects.filter(obj => obj.type === 'enemy');

    enemySpawns.forEach(spawn => {
      const enemy = new Enemy(this, spawn.x, spawn.y);
      this.enemies.add(enemy);
    });

    // Create coins
    this.coins = this.physics.add.group();
    const coinSpawns = this.map.getObjectLayer('Objects').objects.filter(obj => obj.type === 'coin');

    coinSpawns.forEach(spawn => {
      const coin = this.coins.create(spawn.x, spawn.y, 'coin');
      coin.anims.play('coinRotate');
    });

    // Collisions
    this.physics.add.collider(this.player, this.groundLayer);
    this.physics.add.collider(this.enemies, this.groundLayer);

    this.physics.add.overlap(this.player, this.coins, this.collectCoin, null, this);
    this.physics.add.overlap(this.player, this.enemies, this.hitEnemy, null, this);

    // Camera
    this.cameras.main.startFollow(this.player);
    this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);

    // UI Scene
    this.scene.launch('UIScene', {
      health: this.player.health,
      lives: this.player.lives,
      score: this.score
    });

    // Music
    this.music = this.sound.add('levelMusic', { loop: true, volume: 0.5 });
    this.music.play();
  }

  update(time, delta) {
    this.player.update(delta);
    this.enemies.children.entries.forEach(enemy => enemy.update());
  }

  collectCoin(player, coin) {
    coin.destroy();
    this.score += 10;
    this.sound.play('coin');
    this.events.emit('scoreChanged', this.score);
  }

  hitEnemy(player, enemy) {
    // Stomp enemy
    if (player.body.velocity.y > 0) {
      enemy.takeDamage();
      player.setVelocityY(-200);
    } else {
      player.takeDamage();
    }
  }
}
```

---

## 🎨 Assets Required

### Sprites
- Player sprite sheet (32x48, 8-10 frames)
- Enemy sprite sheets (2-3 types)
- Coin/collectible sprites
- Power-up sprites
- UI elements (hearts, icons)

### Tilesets
- Platform tiles (16x16 or 32x32)
- Background tiles
- Decoration tiles

### Sounds
- Jump, double jump
- Coin collect
- Enemy death
- Player hurt/death
- Power-up collect
- Level music (3 tracks)

---

## 🎯 Success Criteria

### Core Features
- [ ] Smooth player movement with proper physics
- [ ] 3+ complete levels
- [ ] 2+ enemy types with AI
- [ ] Collectible coins/items
- [ ] Health and lives system
- [ ] Checkpoint system
- [ ] Level progression
- [ ] Game over and victory screens

### Polish
- [ ] Particle effects for actions
- [ ] Screen shake on impact
- [ ] Smooth camera following
- [ ] Background music and SFX
- [ ] Animated sprites
- [ ] UI with score, health, lives
- [ ] Main menu with options
- [ ] Save/load progress

### Performance
- [ ] 60fps on desktop
- [ ] 30+fps on mobile
- [ ] Efficient collision detection
- [ ] Asset optimization

---

## 🚀 Extensions

1. **Advanced Mechanics**
   - Wall jump
   - Dash ability
   - Grappling hook
   - Jetpack power-up

2. **More Content**
   - 10+ levels
   - Boss fights
   - Secret areas
   - Unlockable characters

3. **Features**
   - Speedrun timer
   - Leaderboards
   - Achievement system
   - Level editor

---

## 📚 Resources

- [Phaser 3 Platformer Tutorial](https://phaser.io/tutorials/making-your-first-phaser-3-game)
- [Tiled Map Editor](https://www.mapeditor.org/)
- [OpenGameArt](https://opengameart.org/) - Free assets
- [Juice It or Lose It](https://www.youtube.com/watch?v=Fy0aCDmgnxg) - Game feel

---

**Good luck building your platformer!** 🎮
