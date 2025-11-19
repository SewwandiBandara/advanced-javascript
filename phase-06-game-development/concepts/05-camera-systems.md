# Camera Systems

## 🎯 What You'll Learn

- Camera basics and viewport
- Follow camera with smoothing
- Camera bounds and deadzone
- Zoom and screen shake effects
- Parallax scrolling
- Camera transitions

---

## 1. Basic Camera

```javascript
class Camera {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  apply(ctx) {
    ctx.save();
    ctx.translate(-this.x, -this.y);
  }

  reset(ctx) {
    ctx.restore();
  }

  worldToScreen(worldX, worldY) {
    return {
      x: worldX - this.x,
      y: worldY - this.y
    };
  }

  screenToWorld(screenX, screenY) {
    return {
      x: screenX + this.x,
      y: screenY + this.y
    };
  }
}

// Usage
const camera = new Camera(0, 0, 800, 600);

function render(ctx) {
  camera.apply(ctx);

  // Draw world objects
  drawPlayer();
  drawEnemies();
  drawTerrain();

  camera.reset(ctx);

  // Draw UI (not affected by camera)
  drawHUD();
}
```

---

## 2. Follow Camera

```javascript
class FollowCamera extends Camera {
  constructor(x, y, width, height, target = null) {
    super(x, y, width, height);
    this.target = target;
    this.smoothing = 0.1; // Lower = smoother
    this.deadzone = { x: 100, y: 50, width: 200, height: 100 };
  }

  setTarget(target) {
    this.target = target;
  }

  update(deltaTime) {
    if (!this.target) return;

    // Calculate target camera position (centered on target)
    const targetX = this.target.x - this.width / 2;
    const targetY = this.target.y - this.height / 2;

    // Smooth lerp towards target
    this.x += (targetX - this.x) * this.smoothing;
    this.y += (targetY - this.y) * this.smoothing;
  }
}

// Deadzone camera (camera only moves when target leaves deadzone)
class DeadzoneCamera extends Camera {
  constructor(x, y, width, height, target = null) {
    super(x, y, width, height);
    this.target = target;
    this.deadzone = { x: 200, y: 150, width: 400, height: 300 };
  }

  update(deltaTime) {
    if (!this.target) return;

    const deadzoneLeft = this.x + this.deadzone.x;
    const deadzoneRight = this.x + this.deadzone.x + this.deadzone.width;
    const deadzoneTop = this.y + this.deadzone.y;
    const deadzoneBottom = this.y + this.deadzone.y + this.deadzone.height;

    // Move camera if target exits deadzone
    if (this.target.x < deadzoneLeft) {
      this.x = this.target.x - this.deadzone.x;
    } else if (this.target.x > deadzoneRight) {
      this.x = this.target.x - this.deadzone.x - this.deadzone.width;
    }

    if (this.target.y < deadzoneTop) {
      this.y = this.target.y - this.deadzone.y;
    } else if (this.target.y > deadzoneBottom) {
      this.y = this.target.y - this.deadzone.y - this.deadzone.height;
    }
  }
}
```

---

## 3. Camera Bounds

```javascript
class BoundedCamera extends FollowCamera {
  constructor(x, y, width, height, target = null) {
    super(x, y, width, height, target);
    this.bounds = { x: 0, y: 0, width: 3200, height: 2400 };
  }

  setBounds(x, y, width, height) {
    this.bounds = { x, y, width, height };
  }

  update(deltaTime) {
    super.update(deltaTime);

    // Clamp camera to bounds
    this.x = Math.max(this.bounds.x, Math.min(this.x, this.bounds.width - this.width));
    this.y = Math.max(this.bounds.y, Math.min(this.y, this.bounds.height - this.height));
  }
}
```

---

## 4. Zoom

```javascript
class ZoomCamera extends Camera {
  constructor(x, y, width, height) {
    super(x, y, width, height);
    this.zoom = 1.0;
    this.targetZoom = 1.0;
    this.zoomSpeed = 0.1;
    this.minZoom = 0.5;
    this.maxZoom = 3.0;
  }

  setZoom(zoom) {
    this.targetZoom = Math.max(this.minZoom, Math.min(zoom, this.maxZoom));
  }

  zoomIn(amount = 0.1) {
    this.setZoom(this.targetZoom + amount);
  }

  zoomOut(amount = 0.1) {
    this.setZoom(this.targetZoom - amount);
  }

  update(deltaTime) {
    // Smooth zoom
    this.zoom += (this.targetZoom - this.zoom) * this.zoomSpeed;

    super.update(deltaTime);
  }

  apply(ctx) {
    ctx.save();
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }
}
```

---

## 5. Screen Shake

```javascript
class ShakeCamera extends Camera {
  constructor(x, y, width, height) {
    super(x, y, width, height);
    this.shakeIntensity = 0;
    this.shakeDecay = 0.9;
    this.shakeOffset = { x: 0, y: 0 };
  }

  shake(intensity = 10) {
    this.shakeIntensity = intensity;
  }

  update(deltaTime) {
    // Update shake
    if (this.shakeIntensity > 0) {
      this.shakeOffset.x = (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeOffset.y = (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity *= this.shakeDecay;

      if (this.shakeIntensity < 0.1) {
        this.shakeIntensity = 0;
        this.shakeOffset.x = 0;
        this.shakeOffset.y = 0;
      }
    }

    super.update(deltaTime);
  }

  apply(ctx) {
    ctx.save();
    ctx.translate(
      -this.x + this.shakeOffset.x,
      -this.y + this.shakeOffset.y
    );
  }
}

// Advanced shake with trauma system
class TraumaCamera extends Camera {
  constructor(x, y, width, height) {
    super(x, y, width, height);
    this.trauma = 0;
    this.traumaDecay = 1.0; // per second
    this.maxShake = 20;
  }

  addTrauma(amount) {
    this.trauma = Math.min(1.0, this.trauma + amount);
  }

  update(deltaTime) {
    const dt = deltaTime / 1000;

    // Decay trauma
    this.trauma = Math.max(0, this.trauma - this.traumaDecay * dt);

    // Calculate shake (square trauma for smoother feel)
    const shake = this.trauma * this.trauma;

    this.shakeOffset = {
      x: (Math.random() * 2 - 1) * this.maxShake * shake,
      y: (Math.random() * 2 - 1) * this.maxShake * shake,
      rotation: (Math.random() * 2 - 1) * 0.1 * shake
    };

    super.update(deltaTime);
  }

  apply(ctx) {
    ctx.save();
    ctx.translate(this.width / 2, this.height / 2);
    ctx.rotate(this.shakeOffset.rotation);
    ctx.translate(-this.width / 2, -this.height / 2);
    ctx.translate(
      -this.x + this.shakeOffset.x,
      -this.y + this.shakeOffset.y
    );
  }
}
```

---

## 6. Parallax Layers

```javascript
class ParallaxLayer {
  constructor(image, scrollSpeed, y = 0) {
    this.image = image;
    this.scrollSpeed = scrollSpeed; // 0.0 - 1.0
    this.x = 0;
    this.y = y;
  }

  update(cameraX, cameraY) {
    this.x = cameraX * this.scrollSpeed;
    this.y = cameraY * this.scrollSpeed;
  }

  render(ctx, camera) {
    const pattern = ctx.createPattern(this.image, 'repeat-x');
    ctx.save();
    ctx.translate(-this.x % this.image.width, -this.y);
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, camera.width + this.image.width, this.image.height);
    ctx.restore();
  }
}

class ParallaxCamera extends Camera {
  constructor(x, y, width, height) {
    super(x, y, width, height);
    this.layers = [];
  }

  addLayer(layer) {
    this.layers.push(layer);
    // Sort by scroll speed (back to front)
    this.layers.sort((a, b) => a.scrollSpeed - b.scrollSpeed);
  }

  renderBackground(ctx) {
    for (const layer of this.layers) {
      layer.update(this.x, this.y);
      layer.render(ctx, this);
    }
  }
}

// Usage
const camera = new ParallaxCamera(0, 0, 800, 600);
camera.addLayer(new ParallaxLayer(skyImage, 0.1));
camera.addLayer(new ParallaxLayer(cloudsImage, 0.3));
camera.addLayer(new ParallaxLayer(mountainsImage, 0.5));
camera.addLayer(new ParallaxLayer(treesImage, 0.8));
```

---

## 7. Look-Ahead Camera

```javascript
class LookAheadCamera extends FollowCamera {
  constructor(x, y, width, height, target = null) {
    super(x, y, width, height, target);
    this.lookAhead = 100; // pixels
  }

  update(deltaTime) {
    if (!this.target) return;

    // Add look-ahead based on target velocity
    const targetX = this.target.x + this.target.vx * this.lookAhead / this.target.speed;
    const targetY = this.target.y;

    const camTargetX = targetX - this.width / 2;
    const camTargetY = targetY - this.height / 2;

    this.x += (camTargetX - this.x) * this.smoothing;
    this.y += (camTargetY - this.y) * this.smoothing;
  }
}
```

---

## 8. Complete Camera System

```javascript
class AdvancedCamera {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;

    // Follow settings
    this.target = null;
    this.smoothing = 0.1;
    this.deadzone = null;

    // Bounds
    this.bounds = null;

    // Zoom
    this.zoom = 1.0;
    this.targetZoom = 1.0;
    this.zoomSpeed = 0.1;

    // Shake
    this.trauma = 0;
    this.traumaDecay = 1.0;
    this.maxShake = 20;
    this.shakeOffset = { x: 0, y: 0, rotation: 0 };

    // Parallax
    this.layers = [];
  }

  setTarget(target) {
    this.target = target;
  }

  setBounds(x, y, width, height) {
    this.bounds = { x, y, width, height };
  }

  setDeadzone(x, y, width, height) {
    this.deadzone = { x, y, width, height };
  }

  setZoom(zoom) {
    this.targetZoom = Math.max(0.5, Math.min(zoom, 3.0));
  }

  shake(trauma = 0.5) {
    this.trauma = Math.min(1.0, this.trauma + trauma);
  }

  addParallaxLayer(layer) {
    this.layers.push(layer);
    this.layers.sort((a, b) => a.scrollSpeed - b.scrollSpeed);
  }

  update(deltaTime) {
    const dt = deltaTime / 1000;

    // Update zoom
    this.zoom += (this.targetZoom - this.zoom) * this.zoomSpeed;

    // Update trauma/shake
    this.trauma = Math.max(0, this.trauma - this.traumaDecay * dt);
    const shake = this.trauma * this.trauma;

    this.shakeOffset = {
      x: (Math.random() * 2 - 1) * this.maxShake * shake,
      y: (Math.random() * 2 - 1) * this.maxShake * shake,
      rotation: (Math.random() * 2 - 1) * 0.1 * shake
    };

    // Update follow target
    if (this.target) {
      let targetX = this.target.x - this.width / (2 * this.zoom);
      let targetY = this.target.y - this.height / (2 * this.zoom);

      // Apply deadzone
      if (this.deadzone) {
        const dzLeft = this.x + this.deadzone.x;
        const dzRight = this.x + this.deadzone.x + this.deadzone.width;
        const dzTop = this.y + this.deadzone.y;
        const dzBottom = this.y + this.deadzone.y + this.deadzone.height;

        if (this.target.x >= dzLeft && this.target.x <= dzRight) {
          targetX = this.x;
        }
        if (this.target.y >= dzTop && this.target.y <= dzBottom) {
          targetY = this.y;
        }
      }

      // Smooth follow
      this.x += (targetX - this.x) * this.smoothing;
      this.y += (targetY - this.y) * this.smoothing;
    }

    // Apply bounds
    if (this.bounds) {
      this.x = Math.max(this.bounds.x, Math.min(this.x, this.bounds.width - this.width / this.zoom));
      this.y = Math.max(this.bounds.y, Math.min(this.y, this.bounds.height - this.height / this.zoom));
    }
  }

  apply(ctx) {
    ctx.save();

    // Apply shake rotation
    ctx.translate(this.width / 2, this.height / 2);
    ctx.rotate(this.shakeOffset.rotation);
    ctx.translate(-this.width / 2, -this.height / 2);

    // Apply zoom
    ctx.scale(this.zoom, this.zoom);

    // Apply camera position with shake offset
    ctx.translate(
      -this.x + this.shakeOffset.x / this.zoom,
      -this.y + this.shakeOffset.y / this.zoom
    );
  }

  reset(ctx) {
    ctx.restore();
  }

  renderParallax(ctx) {
    for (const layer of this.layers) {
      layer.update(this.x, this.y);
      layer.render(ctx, this);
    }
  }
}
```

---

## 🎯 Key Takeaways

1. **Follow Camera**: Smooth, responsive player tracking
2. **Deadzone**: Prevent constant micro-movements
3. **Bounds**: Keep camera within world limits
4. **Shake**: Add impact and intensity to events
5. **Zoom**: Dynamic perspective changes
6. **Parallax**: Create depth with layered backgrounds

---

## 📚 Next Steps

- Study [Phaser Framework](./04-phaser-framework.md)
- Explore [Advanced Features](./06-advanced-features.md)
- Build [Platformer Project](../projects/platformer-game/)
