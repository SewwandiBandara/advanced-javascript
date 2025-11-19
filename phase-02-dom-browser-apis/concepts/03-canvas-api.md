# Canvas API Deep Dive

## 🎯 What You'll Learn

- Canvas fundamentals (shapes, paths, text, images)
- Transformations and compositions
- Image manipulation and pixel-level operations
- Creating smooth animations
- Building interactive visualizations
- Performance optimization for canvas
- Advanced techniques and patterns

---

## 1. Canvas Basics

### Setup and Context

```javascript
// Get canvas and context
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Set canvas size (important for hi-DPI displays)
function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;

  ctx.scale(dpr, dpr);

  // Set CSS size
  canvas.style.width = rect.width + 'px';
  canvas.style.height = rect.height + 'px';
}

setupCanvas(canvas);

// Clear canvas
function clear() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}
```

### Drawing Shapes

```javascript
// Rectangle
ctx.fillStyle = '#FF0000';
ctx.fillRect(10, 10, 100, 50); // x, y, width, height

ctx.strokeStyle = '#0000FF';
ctx.lineWidth = 3;
ctx.strokeRect(120, 10, 100, 50);

// Clear rectangle
ctx.clearRect(15, 15, 90, 40);

// Circle (arc)
ctx.beginPath();
ctx.arc(100, 100, 50, 0, Math.PI * 2); // x, y, radius, startAngle, endAngle
ctx.fillStyle = '#00FF00';
ctx.fill();

ctx.beginPath();
ctx.arc(200, 100, 50, 0, Math.PI * 2);
ctx.strokeStyle = '#FF00FF';
ctx.lineWidth = 4;
ctx.stroke();

// Line
ctx.beginPath();
ctx.moveTo(50, 200);
ctx.lineTo(150, 250);
ctx.lineTo(250, 200);
ctx.strokeStyle = '#000000';
ctx.lineWidth = 2;
ctx.stroke();

// Bezier curves
ctx.beginPath();
ctx.moveTo(50, 300);
ctx.quadraticCurveTo(150, 250, 250, 300); // control point, end point
ctx.stroke();

ctx.beginPath();
ctx.moveTo(50, 350);
ctx.bezierCurveTo(100, 300, 200, 400, 250, 350); // 2 control points, end point
ctx.stroke();

// Complex paths
ctx.beginPath();
ctx.moveTo(75, 450);
ctx.lineTo(100, 400);
ctx.lineTo(100, 450);
ctx.lineTo(125, 425);
ctx.lineTo(125, 450);
ctx.lineTo(150, 400);
ctx.closePath(); // Connect back to start
ctx.fillStyle = '#FFD700';
ctx.fill();
ctx.stroke();
```

### Text

```javascript
// Fill text
ctx.font = '48px serif';
ctx.fillStyle = '#000000';
ctx.fillText('Hello Canvas', 10, 50);

// Stroke text
ctx.strokeStyle = '#FF0000';
ctx.lineWidth = 2;
ctx.strokeText('Outlined', 10, 100);

// Text properties
ctx.font = 'bold 32px Arial';
ctx.textAlign = 'center'; // left, right, center, start, end
ctx.textBaseline = 'middle'; // top, middle, bottom, alphabetic
ctx.fillText('Centered', canvas.width / 2, canvas.height / 2);

// Measure text
const metrics = ctx.measureText('Hello');
console.log('Text width:', metrics.width);
```

---

## 2. Transformations

### Translation, Rotation, Scaling

```javascript
// Save current state
ctx.save();

// Translate (move origin)
ctx.translate(200, 200);

// Rotate (around current origin)
ctx.rotate(Math.PI / 4); // 45 degrees

// Scale
ctx.scale(2, 1); // scaleX, scaleY

// Draw transformed shape
ctx.fillStyle = '#FF0000';
ctx.fillRect(0, 0, 50, 50);

// Restore previous state
ctx.restore();

// Transform matrix (advanced)
ctx.setTransform(
  1, 0,  // horizontal scaling, horizontal skewing
  0, 1,  // vertical skewing, vertical scaling
  0, 0   // horizontal translation, vertical translation
);
```

### Practical Example: Rotating Square

```javascript
class RotatingSquare {
  constructor(x, y, size) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.angle = 0;
    this.rotationSpeed = 0.02;
  }

  update() {
    this.angle += this.rotationSpeed;
  }

  draw(ctx) {
    ctx.save();

    // Move to center of square
    ctx.translate(this.x, this.y);

    // Rotate
    ctx.rotate(this.angle);

    // Draw square centered at origin
    ctx.fillStyle = '#FF6B6B';
    ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);

    ctx.restore();
  }
}

// Animation loop
const square = new RotatingSquare(200, 200, 100);

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  square.update();
  square.draw(ctx);
  requestAnimationFrame(animate);
}

animate();
```

---

## 3. Images and Pixel Manipulation

### Drawing Images

```javascript
// Load image
const img = new Image();
img.onload = () => {
  // Draw entire image
  ctx.drawImage(img, 0, 0);

  // Draw scaled
  ctx.drawImage(img, 0, 0, 200, 150);

  // Draw portion (sprite sheet)
  ctx.drawImage(
    img,
    32, 32, 64, 64,  // source x, y, width, height
    100, 100, 128, 128 // dest x, y, width, height
  );
};
img.src = 'image.jpg';

// Create pattern
const pattern = ctx.createPattern(img, 'repeat'); // repeat, repeat-x, repeat-y, no-repeat
ctx.fillStyle = pattern;
ctx.fillRect(0, 0, canvas.width, canvas.height);
```

### Pixel-Level Operations

```javascript
// Get pixel data
const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
const pixels = imageData.data; // Uint8ClampedArray [r, g, b, a, r, g, b, a, ...]

// Modify pixels
for (let i = 0; i < pixels.length; i += 4) {
  pixels[i] = 255 - pixels[i];       // Red (invert)
  pixels[i + 1] = 255 - pixels[i + 1]; // Green
  pixels[i + 2] = 255 - pixels[i + 2]; // Blue
  // pixels[i + 3] is alpha (0-255)
}

// Put modified data back
ctx.putImageData(imageData, 0, 0);

// Image filters
class ImageFilters {
  static grayscale(imageData) {
    const pixels = imageData.data;
    for (let i = 0; i < pixels.length; i += 4) {
      const avg = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
      pixels[i] = pixels[i + 1] = pixels[i + 2] = avg;
    }
    return imageData;
  }

  static brightness(imageData, amount) {
    const pixels = imageData.data;
    for (let i = 0; i < pixels.length; i += 4) {
      pixels[i] += amount;
      pixels[i + 1] += amount;
      pixels[i + 2] += amount;
    }
    return imageData;
  }

  static contrast(imageData, amount) {
    const pixels = imageData.data;
    const factor = (259 * (amount + 255)) / (255 * (259 - amount));

    for (let i = 0; i < pixels.length; i += 4) {
      pixels[i] = factor * (pixels[i] - 128) + 128;
      pixels[i + 1] = factor * (pixels[i + 1] - 128) + 128;
      pixels[i + 2] = factor * (pixels[i + 2] - 128) + 128;
    }
    return imageData;
  }

  static blur(imageData, radius = 1) {
    // Box blur implementation
    const pixels = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const output = new Uint8ClampedArray(pixels);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let r = 0, g = 0, b = 0, count = 0;

        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            const nx = x + dx;
            const ny = y + dy;

            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
              const i = (ny * width + nx) * 4;
              r += pixels[i];
              g += pixels[i + 1];
              b += pixels[i + 2];
              count++;
            }
          }
        }

        const i = (y * width + x) * 4;
        output[i] = r / count;
        output[i + 1] = g / count;
        output[i + 2] = b / count;
      }
    }

    imageData.data.set(output);
    return imageData;
  }
}

// Usage
const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
ImageFilters.grayscale(imageData);
ctx.putImageData(imageData, 0, 0);
```

---

## 4. Gradients and Patterns

```javascript
// Linear gradient
const linearGrad = ctx.createLinearGradient(0, 0, 200, 0); // x0, y0, x1, y1
linearGrad.addColorStop(0, '#FF0000');
linearGrad.addColorStop(0.5, '#FFFF00');
linearGrad.addColorStop(1, '#00FF00');

ctx.fillStyle = linearGrad;
ctx.fillRect(0, 0, 200, 100);

// Radial gradient
const radialGrad = ctx.createRadialGradient(
  150, 150, 10,   // inner circle: x, y, radius
  150, 150, 100   // outer circle: x, y, radius
);
radialGrad.addColorStop(0, '#FFFFFF');
radialGrad.addColorStop(1, '#000000');

ctx.fillStyle = radialGrad;
ctx.fillRect(100, 100, 200, 200);

// Conic gradient (newer)
if (ctx.createConicGradient) {
  const conicGrad = ctx.createConicGradient(0, 200, 200); // angle, x, y
  conicGrad.addColorStop(0, '#FF0000');
  conicGrad.addColorStop(0.25, '#FFFF00');
  conicGrad.addColorStop(0.5, '#00FF00');
  conicGrad.addColorStop(0.75, '#00FFFF');
  conicGrad.addColorStop(1, '#FF0000');

  ctx.fillStyle = conicGrad;
  ctx.fillRect(150, 150, 100, 100);
}
```

---

## 5. Compositing and Blending

```javascript
// Global alpha (transparency)
ctx.globalAlpha = 0.5;
ctx.fillStyle = '#FF0000';
ctx.fillRect(0, 0, 100, 100);

ctx.globalAlpha = 1.0; // Reset

// Composite operations
const operations = [
  'source-over',      // Default
  'source-in',        // Show source where both overlap
  'source-out',       // Show source where it doesn't overlap
  'source-atop',      // Show source on top of destination
  'destination-over', // Destination over source
  'destination-in',
  'destination-out',
  'destination-atop',
  'lighter',          // Sum of both
  'copy',             // Only source
  'xor',              // XOR operation
  'multiply',         // Multiply blend
  'screen',           // Screen blend
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
  'hue',
  'saturation',
  'color',
  'luminosity'
];

// Example
ctx.fillStyle = '#FF0000';
ctx.fillRect(50, 50, 100, 100);

ctx.globalCompositeOperation = 'multiply';
ctx.fillStyle = '#0000FF';
ctx.fillRect(100, 100, 100, 100);

ctx.globalCompositeOperation = 'source-over'; // Reset
```

---

## 6. Animation Techniques

### Particle System

```javascript
class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 5;
    this.vy = (Math.random() - 0.5) * 5;
    this.radius = Math.random() * 3 + 1;
    this.life = 1.0;
    this.decay = Math.random() * 0.01 + 0.005;
    this.color = `hsl(${Math.random() * 360}, 100%, 50%)`;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.1; // Gravity
    this.life -= this.decay;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  isDead() {
    return this.life <= 0;
  }
}

class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  emit(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(x, y));
    }
  }

  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update();
      if (this.particles[i].isDead()) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    this.particles.forEach(p => p.draw(ctx));
  }
}

// Usage
const particleSystem = new ParticleSystem();

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  particleSystem.emit(x, y, 50);
});

function animate() {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  particleSystem.update();
  particleSystem.draw(ctx);

  requestAnimationFrame(animate);
}

animate();
```

### Sprite Animation

```javascript
class Sprite {
  constructor(image, frameWidth, frameHeight) {
    this.image = image;
    this.frameWidth = frameWidth;
    this.frameHeight = frameHeight;
    this.currentFrame = 0;
    this.framesPerRow = image.width / frameWidth;
    this.totalFrames = (image.width / frameWidth) * (image.height / frameHeight);
    this.frameDelay = 5;
    this.frameCounter = 0;
  }

  update() {
    this.frameCounter++;
    if (this.frameCounter >= this.frameDelay) {
      this.frameCounter = 0;
      this.currentFrame = (this.currentFrame + 1) % this.totalFrames;
    }
  }

  draw(ctx, x, y, scale = 1) {
    const row = Math.floor(this.currentFrame / this.framesPerRow);
    const col = this.currentFrame % this.framesPerRow;

    ctx.drawImage(
      this.image,
      col * this.frameWidth,
      row * this.frameHeight,
      this.frameWidth,
      this.frameHeight,
      x,
      y,
      this.frameWidth * scale,
      this.frameHeight * scale
    );
  }
}
```

---

## 7. Interactive Canvas

### Mouse Interaction

```javascript
class DrawingApp {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.isDrawing = false;
    this.lastX = 0;
    this.lastY = 0;
    this.brushSize = 5;
    this.brushColor = '#000000';

    this.setupEventListeners();
  }

  setupEventListeners() {
    this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
    this.canvas.addEventListener('mousemove', (e) => this.draw(e));
    this.canvas.addEventListener('mouseup', () => this.stopDrawing());
    this.canvas.addEventListener('mouseout', () => this.stopDrawing());

    // Touch support
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.startDrawing(e.touches[0]);
    });
    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      this.draw(e.touches[0]);
    });
    this.canvas.addEventListener('touchend', () => this.stopDrawing());
  }

  getMousePos(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  startDrawing(e) {
    this.isDrawing = true;
    const pos = this.getMousePos(e);
    this.lastX = pos.x;
    this.lastY = pos.y;
  }

  draw(e) {
    if (!this.isDrawing) return;

    const pos = this.getMousePos(e);

    this.ctx.beginPath();
    this.ctx.moveTo(this.lastX, this.lastY);
    this.ctx.lineTo(pos.x, pos.y);
    this.ctx.strokeStyle = this.brushColor;
    this.ctx.lineWidth = this.brushSize;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.stroke();

    this.lastX = pos.x;
    this.lastY = pos.y;
  }

  stopDrawing() {
    this.isDrawing = false;
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  setBrushSize(size) {
    this.brushSize = size;
  }

  setBrushColor(color) {
    this.brushColor = color;
  }

  saveImage() {
    const dataURL = this.canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'drawing.png';
    link.href = dataURL;
    link.click();
  }
}

// Usage
const app = new DrawingApp(canvas);
```

---

## 8. Performance Optimization

### Off-screen Canvas

```javascript
// Create off-screen canvas
const offscreenCanvas = document.createElement('canvas');
offscreenCanvas.width = canvas.width;
offscreenCanvas.height = canvas.height;
const offscreenCtx = offscreenCanvas.getContext('2d');

// Draw complex stuff on off-screen canvas
function drawComplexScene() {
  offscreenCtx.clearRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);

  // Draw many complex shapes
  for (let i = 0; i < 1000; i++) {
    offscreenCtx.fillStyle = `hsl(${i % 360}, 100%, 50%)`;
    offscreenCtx.fillRect(
      Math.random() * offscreenCanvas.width,
      Math.random() * offscreenCanvas.height,
      10,
      10
    );
  }
}

// Draw once
drawComplexScene();

// Then just copy to main canvas (fast!)
function animate() {
  ctx.drawImage(offscreenCanvas, 0, 0);
  requestAnimationFrame(animate);
}
```

### Layer Caching

```javascript
class LayeredCanvas {
  constructor(canvas) {
    this.mainCanvas = canvas;
    this.mainCtx = canvas.getContext('2d');
    this.layers = new Map();
  }

  createLayer(name, width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    this.layers.set(name, {
      canvas,
      ctx: canvas.getContext('2d'),
      dirty: true
    });
    return this.layers.get(name);
  }

  getLayer(name) {
    return this.layers.get(name);
  }

  markDirty(name) {
    const layer = this.layers.get(name);
    if (layer) layer.dirty = true;
  }

  render() {
    this.mainCtx.clearRect(0, 0, this.mainCanvas.width, this.mainCanvas.height);

    for (const [name, layer] of this.layers) {
      this.mainCtx.drawImage(layer.canvas, 0, 0);
      layer.dirty = false;
    }
  }
}

// Usage
const layered = new LayeredCanvas(canvas);

const bgLayer = layered.createLayer('background', canvas.width, canvas.height);
const fgLayer = layered.createLayer('foreground', canvas.width, canvas.height);

// Draw static background once
bgLayer.ctx.fillStyle = '#87CEEB';
bgLayer.ctx.fillRect(0, 0, canvas.width, canvas.height);

// Animate only foreground
function animate() {
  if (fgLayer.dirty) {
    fgLayer.ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw animated content...
  }

  layered.render();
  requestAnimationFrame(animate);
}
```

---

## 🎯 Key Takeaways

1. **Understand the coordinate system** - Origin at top-left
2. **Use beginPath()** - Start new path for each shape
3. **Save/restore state** - Preserve transformations
4. **Optimize with off-screen canvas** - Pre-render static content
5. **Handle hi-DPI displays** - Scale canvas properly
6. **Use requestAnimationFrame** - Smooth animations
7. **Clear efficiently** - clearRect for specific areas
8. **Batch operations** - Minimize state changes
9. **Object pooling** - Reuse objects (particles, sprites)
10. **Profile performance** - Use Chrome DevTools

---

## 📚 Next Steps

- Complete [exercises](../exercises/03-canvas-api.md)
- Build a [drawing application](../examples/03-canvas-api/drawing-app/)
- Create [interactive visualizations](../examples/03-canvas-api/visualizations/)
- Experiment with [image filters](../examples/03-canvas-api/filters/)

---

## 🔗 Resources

- [MDN: Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [Canvas Deep Dive](https://joshondesign.com/p/books/canvasdeepdive/toc.html)
- [HTML5 Canvas Tutorials](https://www.html5canvastutorials.com/)
