# Phaser 3 Framework

## 🎯 What You'll Learn

- Phaser 3 setup and configuration
- Scene lifecycle and management
- Physics systems (Arcade, Matter)
- Sprite and animation systems
- Tilemaps and level design
- Sound and music
- UI and text rendering

---

## 1. Setup

```bash
npm install phaser@3.70.0
```

```javascript
import Phaser from 'phaser';

const config = {
  type: Phaser.AUTO, // WebGL or Canvas
  width: 800,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#2d2d2d',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 300 },
      debug: false
    }
  },
  scene: [BootScene, MenuScene, GameScene]
};

const game = new Phaser.Game(config);
```

---

## 2. Scene Lifecycle

```javascript
class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  // 1. Initialize (called once)
  init(data) {
    this.level = data.level || 1;
    this.score = 0;
  }

  // 2. Preload assets
  preload() {
    this.load.image('player', 'assets/player.png');
    this.load.image('enemy', 'assets/enemy.png');
    this.load.image('platform', 'assets/platform.png');

    this.load.spritesheet('character', 'assets/character.png', {
      frameWidth: 32,
      frameHeight: 48
    });

    this.load.audio('jump', 'assets/sounds/jump.mp3');
    this.load.audio('music', 'assets/music/level1.mp3');
  }

  // 3. Create game objects
  create() {
    // Add background
    this.add.image(400, 300, 'sky');

    // Create player
    this.player = this.physics.add.sprite(100, 450, 'player');
    this.player.setBounce(0.2);
    this.player.setCollideWorldBounds(true);

    // Create platforms
    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(400, 568, 'platform').setScale(2).refreshBody();
    this.platforms.create(600, 400, 'platform');
    this.platforms.create(50, 250, 'platform');

    // Add collisions
    this.physics.add.collider(this.player, this.platforms);

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();

    // Animations
    this.anims.create({
      key: 'walk',
      frames: this.anims.generateFrameNumbers('character', { start: 0, end: 3 }),
      frameRate: 10,
      repeat: -1
    });
  }

  // 4. Update every frame
  update(time, delta) {
    // Player movement
    if (this.cursors.left.isDown) {
      this.player.setVelocityX(-160);
      this.player.anims.play('walk', true);
      this.player.setFlipX(true);
    } else if (this.cursors.right.isDown) {
      this.player.setVelocityX(160);
      this.player.anims.play('walk', true);
      this.player.setFlipX(false);
    } else {
      this.player.setVelocityX(0);
      this.player.anims.stop();
    }

    if (this.cursors.up.isDown && this.player.body.touching.down) {
      this.player.setVelocityY(-330);
    }
  }
}
```

---

## 3. Arcade Physics

```javascript
// Basic physics body
this.player = this.physics.add.sprite(100, 450, 'player');

// Properties
this.player.setVelocity(100, 200);
this.player.setAcceleration(50, 0);
this.player.setBounce(0.5);
this.player.setDrag(50);
this.player.setGravityY(300);
this.player.setMass(1);
this.player.setCollideWorldBounds(true);

// Collision detection
this.physics.add.collider(player, platforms);
this.physics.add.overlap(player, coins, collectCoin, null, this);

function collectCoin(player, coin) {
  coin.disableBody(true, true);
  this.score += 10;
}

// Groups
this.enemies = this.physics.add.group({
  defaultKey: 'enemy',
  maxSize: 10,
  createCallback: (enemy) => {
    enemy.setVelocityX(100);
  }
});

this.enemies.createMultiple({ key: 'enemy', repeat: 5 });
```

---

## 4. Matter Physics (Advanced)

```javascript
const config = {
  physics: {
    default: 'matter',
    matter: {
      debug: true,
      gravity: { y: 1 }
    }
  }
};

class PhysicsScene extends Phaser.Scene {
  create() {
    // Static body
    const ground = this.matter.add.rectangle(400, 500, 800, 50, { isStatic: true });

    // Dynamic body
    const box = this.matter.add.rectangle(400, 100, 50, 50);

    // Circle
    const ball = this.matter.add.circle(300, 100, 25, { restitution: 0.9 });

    // Polygon
    const triangle = this.matter.add.polygon(200, 100, 3, 30);

    // Compound bodies
    const car = this.matter.add.group([
      this.matter.add.rectangle(400, 300, 100, 30),
      this.matter.add.circle(370, 330, 20),
      this.matter.add.circle(430, 330, 20)
    ]);

    // Constraints
    this.matter.add.constraint(ball, box, 100, 0.5);

    // Collision events
    this.matter.world.on('collisionstart', (event) => {
      console.log('Collision!', event.pairs);
    });
  }
}
```

---

## 5. Animations

```javascript
// Create animation from spritesheet
this.anims.create({
  key: 'walk',
  frames: this.anims.generateFrameNumbers('player', { start: 0, end: 7 }),
  frameRate: 10,
  repeat: -1
});

this.anims.create({
  key: 'jump',
  frames: [ { key: 'player', frame: 8 } ],
  frameRate: 20
});

// Play animation
this.player.anims.play('walk');

// Stop animation
this.player.anims.stop();

// Chain animations
this.player.anims.chain(['jump', 'fall', 'land']);

// Animation events
this.player.on('animationcomplete', (animation) => {
  if (animation.key === 'jump') {
    this.player.anims.play('fall');
  }
});
```

---

## 6. Tilemaps

```javascript
class TilemapScene extends Phaser.Scene {
  preload() {
    this.load.image('tiles', 'assets/tilesets/tileset.png');
    this.load.tilemapTiledJSON('map', 'assets/tilemaps/level1.json');
  }

  create() {
    // Create tilemap
    const map = this.make.tilemap({ key: 'map' });
    const tileset = map.addTilesetImage('tileset', 'tiles');

    // Create layers
    const backgroundLayer = map.createLayer('Background', tileset, 0, 0);
    const groundLayer = map.createLayer('Ground', tileset, 0, 0);
    const decorLayer = map.createLayer('Decoration', tileset, 0, 0);

    // Set collision
    groundLayer.setCollisionByProperty({ collides: true });

    // Or set by tile index
    groundLayer.setCollisionBetween(1, 100);

    // Collide player with tilemap
    this.physics.add.collider(this.player, groundLayer);

    // Find objects in tilemap
    const spawnPoint = map.findObject('Objects', obj => obj.name === 'Spawn');
    this.player.setPosition(spawnPoint.x, spawnPoint.y);

    // Get tiles
    const coins = map.getObjectLayer('Coins').objects;
    coins.forEach(coin => {
      this.createCoin(coin.x, coin.y);
    });
  }
}
```

---

## 7. Audio

```javascript
class AudioScene extends Phaser.Scene {
  create() {
    // Add sound
    this.jumpSound = this.sound.add('jump');
    this.music = this.sound.add('music', { volume: 0.5, loop: true });

    // Play sound
    this.jumpSound.play();

    // Play music
    this.music.play();

    // Sound with config
    this.explosionSound = this.sound.add('explosion');
    this.explosionSound.play({
      volume: 0.8,
      rate: 1.2,
      detune: 0,
      seek: 0,
      loop: false,
      delay: 0
    });

    // Stop sound
    this.music.stop();

    // Pause/Resume
    this.music.pause();
    this.music.resume();

    // Audio sprite (multiple sounds in one file)
    this.sfx = this.sound.addAudioSprite('sfx');
    this.sfx.play('coin');
    this.sfx.play('explosion');
  }
}
```

---

## 8. UI & Text

```javascript
class UIScene extends Phaser.Scene {
  create() {
    // Basic text
    const text = this.add.text(16, 16, 'Score: 0', {
      fontSize: '32px',
      fill: '#fff'
    });

    // Styled text
    const styledText = this.add.text(100, 100, 'Game Over', {
      fontFamily: 'Arial Black',
      fontSize: 64,
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 6,
      shadow: {
        offsetX: 2,
        offsetY: 2,
        color: '#000',
        blur: 2,
        fill: true
      }
    });

    // Bitmap text
    this.add.bitmapText(100, 200, 'font', 'Hello World');

    // Buttons
    const button = this.add.image(400, 300, 'button')
      .setInteractive()
      .on('pointerdown', () => this.startGame())
      .on('pointerover', () => button.setTint(0x44ff44))
      .on('pointerout', () => button.clearTint());

    // Container (group UI elements)
    const container = this.add.container(400, 300);
    container.add(this.add.image(0, 0, 'panel'));
    container.add(this.add.text(-50, -20, 'Level Complete!'));
    container.add(this.add.text(-50, 20, 'Press SPACE to continue'));

    // Update text
    this.score = 0;
    this.scoreText = this.add.text(16, 16, 'Score: 0');

    this.time.addEvent({
      delay: 100,
      callback: () => {
        this.score += 10;
        this.scoreText.setText(`Score: ${this.score}`);
      },
      loop: true
    });
  }
}
```

---

## 9. Scene Management

```javascript
// Start scene
this.scene.start('GameScene', { level: 1 });

// Launch scene (runs parallel)
this.scene.launch('HUDScene');

// Pause scene
this.scene.pause('GameScene');

// Resume scene
this.scene.resume('GameScene');

// Stop scene
this.scene.stop('MenuScene');

// Switch scenes
this.scene.switch('GameOverScene');

// Get scene
const gameScene = this.scene.get('GameScene');

// Scene communication
this.scene.get('HUDScene').events.emit('scoreUpdate', this.score);

// In HUDScene
this.events.on('scoreUpdate', (score) => {
  this.scoreText.setText(`Score: ${score}`);
});
```

---

## 10. Complete Game Example

```javascript
class PlayScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PlayScene' });
  }

  preload() {
    this.load.image('sky', 'assets/sky.png');
    this.load.image('ground', 'assets/platform.png');
    this.load.spritesheet('dude', 'assets/dude.png', {
      frameWidth: 32,
      frameHeight: 48
    });
    this.load.image('star', 'assets/star.png');
    this.load.image('bomb', 'assets/bomb.png');
  }

  create() {
    // Background
    this.add.image(400, 300, 'sky');

    // Platforms
    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(400, 568, 'ground').setScale(2).refreshBody();
    this.platforms.create(600, 400, 'ground');
    this.platforms.create(50, 250, 'ground');
    this.platforms.create(750, 220, 'ground');

    // Player
    this.player = this.physics.add.sprite(100, 450, 'dude');
    this.player.setBounce(0.2);
    this.player.setCollideWorldBounds(true);

    // Animations
    this.anims.create({
      key: 'left',
      frames: this.anims.generateFrameNumbers('dude', { start: 0, end: 3 }),
      frameRate: 10,
      repeat: -1
    });

    this.anims.create({
      key: 'turn',
      frames: [ { key: 'dude', frame: 4 } ],
      frameRate: 20
    });

    this.anims.create({
      key: 'right',
      frames: this.anims.generateFrameNumbers('dude', { start: 5, end: 8 }),
      frameRate: 10,
      repeat: -1
    });

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();

    // Stars
    this.stars = this.physics.add.group({
      key: 'star',
      repeat: 11,
      setXY: { x: 12, y: 0, stepX: 70 }
    });

    this.stars.children.iterate((child) => {
      child.setBounceY(Phaser.Math.FloatBetween(0.4, 0.8));
    });

    // Bombs
    this.bombs = this.physics.add.group();

    // Score
    this.score = 0;
    this.scoreText = this.add.text(16, 16, 'Score: 0', {
      fontSize: '32px',
      fill: '#000'
    });

    // Collisions
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.stars, this.platforms);
    this.physics.add.collider(this.bombs, this.platforms);
    this.physics.add.overlap(this.player, this.stars, this.collectStar, null, this);
    this.physics.add.collider(this.player, this.bombs, this.hitBomb, null, this);
  }

  update() {
    if (this.cursors.left.isDown) {
      this.player.setVelocityX(-160);
      this.player.anims.play('left', true);
    } else if (this.cursors.right.isDown) {
      this.player.setVelocityX(160);
      this.player.anims.play('right', true);
    } else {
      this.player.setVelocityX(0);
      this.player.anims.play('turn');
    }

    if (this.cursors.up.isDown && this.player.body.touching.down) {
      this.player.setVelocityY(-330);
    }
  }

  collectStar(player, star) {
    star.disableBody(true, true);

    this.score += 10;
    this.scoreText.setText(`Score: ${this.score}`);

    if (this.stars.countActive(true) === 0) {
      this.stars.children.iterate((child) => {
        child.enableBody(true, child.x, 0, true, true);
      });

      const x = (player.x < 400) ?
        Phaser.Math.Between(400, 800) :
        Phaser.Math.Between(0, 400);

      const bomb = this.bombs.create(x, 16, 'bomb');
      bomb.setBounce(1);
      bomb.setCollideWorldBounds(true);
      bomb.setVelocity(Phaser.Math.Between(-200, 200), 20);
    }
  }

  hitBomb(player, bomb) {
    this.physics.pause();
    player.setTint(0xff0000);
    player.anims.play('turn');
    this.scene.start('GameOverScene', { score: this.score });
  }
}
```

---

## 🎯 Key Takeaways

1. **Scene Lifecycle**: init → preload → create → update
2. **Physics**: Arcade for simple games, Matter for complex
3. **Sprites**: Use spritesheets for animations
4. **Tilemaps**: Tiled editor integration
5. **Audio**: Sound effects and music management
6. **UI**: Text, images, and interactive elements

---

## 📚 Next Steps

- Explore [Advanced Features](./06-advanced-features.md)
- Build [Platformer Project](../projects/platformer-game/)
- Study [Phaser Examples](https://phaser.io/examples)
