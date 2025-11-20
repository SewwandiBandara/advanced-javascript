# Web Workers & Canvas API Exercises

## Exercise 1: Image Processing with Web Workers (Medium)

Offload image processing to a Web Worker.

**Task:** Apply filters (grayscale, blur, sepia) to images without blocking main thread.

```javascript
// Usage
const processor = new ImageProcessor();
processor.applyFilter(imageData, 'grayscale').then(result => {
  ctx.putImageData(result, 0, 0);
});
```

---

## Exercise 2: Particle System on Canvas (Medium)

Create an interactive particle system.

**Requirements:**
- 1000+ particles with physics
- Mouse interaction (attract/repel)
- Render at 60 FPS
- Color gradients based on velocity

---

## Exercise 3: Shared Array Buffer Communication (Hard)

Use SharedArrayBuffer for real-time communication between workers.

**Task:** Create a multi-threaded sorting visualizer.

---

## Exercise 4: Canvas Game Loop (Medium)

Implement a game loop with fixed timestep.

**Requirements:**
- Fixed 60 FPS update rate
- Variable render rate
- Delta time calculations
- Pause/resume functionality

---

## Exercise 5: Offscreen Canvas Worker (Hard)

Render complex graphics in a worker using OffscreenCanvas.

**Task:** Create a Mandelbrot fractal renderer that runs in a worker.

---

## Exercise 6: Service Worker Cache Strategy (Medium)

Implement custom caching strategies.

**Task:** Create cache-first, network-first, and stale-while-revalidate strategies.
