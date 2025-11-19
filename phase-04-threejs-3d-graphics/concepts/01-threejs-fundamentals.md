# Three.js Fundamentals

## 🎯 What You'll Learn

- Scene, camera, and renderer architecture
- Three.js coordinate system and 3D space
- Basic geometries and meshes
- Transformations (position, rotation, scale)
- Animation loop with requestAnimationFrame
- OrbitControls for camera interaction
- Responsive design for 3D scenes
- Performance basics and Stats monitoring

---

## 1. Three.js Architecture

### The Core Trinity

Every Three.js application requires three essential components:

```javascript
import * as THREE from 'three';

// 1. Scene - Container for all 3D objects
const scene = new THREE.Scene();

// 2. Camera - Point of view
const camera = new THREE.PerspectiveCamera(
  75,                                    // Field of view (FOV)
  window.innerWidth / window.innerHeight, // Aspect ratio
  0.1,                                   // Near clipping plane
  1000                                   // Far clipping plane
);

// 3. Renderer - Renders the scene
const renderer = new THREE.WebGLRenderer({
  antialias: true  // Smooth edges
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Retina support
document.body.appendChild(renderer.domElement);
```

### The Rendering Pipeline

```
Scene + Camera → Renderer → Canvas → Screen
     ↓              ↓
  Objects      Processes
  Lights       Calculations
  Materials    Draws Pixels
```

---

## 2. Understanding the Scene

### Creating and Configuring a Scene

```javascript
const scene = new THREE.Scene();

// Set background color
scene.background = new THREE.Color(0x1a1a1a);

// Set background to gradient (using CubeTexture)
scene.background = new THREE.CubeTextureLoader()
  .setPath('textures/cubemap/')
  .load(['px.jpg', 'nx.jpg', 'py.jpg', 'ny.jpg', 'pz.jpg', 'nz.jpg']);

// Add fog for depth perception
scene.fog = new THREE.Fog(0x1a1a1a, 1, 100);
// Or exponential fog
scene.fog = new THREE.FogExp2(0x1a1a1a, 0.01);

// Environment mapping
scene.environment = texture; // For reflections on metallic surfaces
```

### Scene Hierarchy

```javascript
// Objects are organized in a tree structure
const scene = new THREE.Scene();

const group = new THREE.Group();
scene.add(group);

const mesh1 = new THREE.Mesh(geometry, material);
const mesh2 = new THREE.Mesh(geometry, material);

group.add(mesh1);
group.add(mesh2);

// Transformations on group affect all children
group.position.y = 2;
group.rotation.y = Math.PI / 4;
group.scale.set(2, 2, 2);

// Access scene graph
console.log(scene.children); // [group]
console.log(group.children); // [mesh1, mesh2]
```

---

## 3. Cameras

### Perspective Camera (Most Common)

```javascript
const camera = new THREE.PerspectiveCamera(
  75,    // FOV: wider = more visible (45-75 typical)
  aspect, // Width / Height
  0.1,   // Near: objects closer than this aren't rendered
  1000   // Far: objects farther than this aren't rendered
);

// Position the camera
camera.position.set(0, 2, 5); // x, y, z
camera.lookAt(0, 0, 0); // Look at origin

// Adjust FOV
camera.fov = 60;
camera.updateProjectionMatrix(); // Must call after changing camera properties
```

### Orthographic Camera (No Perspective)

```javascript
// Useful for 2D games, technical drawings, isometric views
const aspect = window.innerWidth / window.innerHeight;
const frustumSize = 10;

const camera = new THREE.OrthographicCamera(
  -frustumSize * aspect / 2, // left
   frustumSize * aspect / 2, // right
   frustumSize / 2,          // top
  -frustumSize / 2,          // bottom
   0.1,                      // near
   1000                      // far
);

camera.position.set(10, 10, 10);
camera.lookAt(0, 0, 0);
```

### Camera Comparison

```javascript
// Perspective: Objects get smaller with distance (realistic)
// Orthographic: Objects stay same size regardless of distance (technical)

// Toggle between cameras
let isPerspective = true;

function toggleCamera() {
  if (isPerspective) {
    currentCamera = orthographicCamera;
  } else {
    currentCamera = perspectiveCamera;
  }
  isPerspective = !isPerspective;
}
```

---

## 4. Renderer

### WebGL Renderer Configuration

```javascript
const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('#canvas'), // Existing canvas
  antialias: true,        // Smooth edges (performance cost)
  alpha: true,            // Transparent background
  powerPreference: 'high-performance', // GPU preference
  precision: 'highp',     // Shader precision
  logarithmicDepthBuffer: true, // Better depth handling
});

// Set size
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Enable features
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

renderer.outputEncoding = THREE.sRGBEncoding;

// Clear configuration
renderer.setClearColor(0x000000, 1); // Color, opacity
renderer.autoClear = false; // Manual clearing
```

### Render Targets

```javascript
// Render to texture instead of screen
const renderTarget = new THREE.WebGLRenderTarget(
  window.innerWidth,
  window.innerHeight,
  {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: THREE.FloatType
  }
);

// Render to target
renderer.setRenderTarget(renderTarget);
renderer.render(scene, camera);
renderer.setRenderTarget(null); // Back to screen

// Use rendered texture
const material = new THREE.MeshBasicMaterial({
  map: renderTarget.texture
});
```

---

## 5. Geometries

### Built-in Geometries

```javascript
// Box
const box = new THREE.BoxGeometry(
  1,    // width
  1,    // height
  1,    // depth
  2,    // widthSegments (more = smoother)
  2,    // heightSegments
  2     // depthSegments
);

// Sphere
const sphere = new THREE.SphereGeometry(
  1,    // radius
  32,   // widthSegments
  32    // heightSegments
);

// Plane
const plane = new THREE.PlaneGeometry(5, 5, 10, 10);

// Cylinder
const cylinder = new THREE.CylinderGeometry(
  1,    // radiusTop
  1,    // radiusBottom
  2,    // height
  32    // radialSegments
);

// Cone
const cone = new THREE.ConeGeometry(1, 2, 32);

// Torus (donut)
const torus = new THREE.TorusGeometry(
  1,    // radius
  0.4,  // tube radius
  16,   // radialSegments
  100   // tubularSegments
);

// Torus Knot
const torusKnot = new THREE.TorusKnotGeometry(1, 0.4, 100, 16);
```

### Custom Geometry with BufferGeometry

```javascript
// Create a triangle
const geometry = new THREE.BufferGeometry();

// Define vertices (x, y, z for each vertex)
const vertices = new Float32Array([
  -1.0, -1.0,  0.0, // vertex 1
   1.0, -1.0,  0.0, // vertex 2
   0.0,  1.0,  0.0  // vertex 3
]);

geometry.setAttribute(
  'position',
  new THREE.BufferAttribute(vertices, 3) // 3 values per vertex
);

// Add normals for lighting
const normals = new Float32Array([
  0, 0, 1,
  0, 0, 1,
  0, 0, 1
]);

geometry.setAttribute(
  'normal',
  new THREE.BufferAttribute(normals, 3)
);

// Add UV coordinates for textures
const uvs = new Float32Array([
  0, 0,
  1, 0,
  0.5, 1
]);

geometry.setAttribute(
  'uv',
  new THREE.BufferAttribute(uvs, 2) // 2 values per vertex (u, v)
);

// Compute normals automatically
geometry.computeVertexNormals();
```

---

## 6. Materials (Basic Overview)

```javascript
// Basic Material (no lighting)
const basicMaterial = new THREE.MeshBasicMaterial({
  color: 0xff0000,
  wireframe: false,
  transparent: true,
  opacity: 0.5
});

// Lambert Material (diffuse lighting)
const lambertMaterial = new THREE.MeshLambertMaterial({
  color: 0x00ff00
});

// Phong Material (specular highlights)
const phongMaterial = new THREE.MeshPhongMaterial({
  color: 0x0000ff,
  shininess: 100,
  specular: 0xffffff
});

// Standard Material (PBR - most realistic)
const standardMaterial = new THREE.MeshStandardMaterial({
  color: 0xff0000,
  roughness: 0.5,
  metalness: 0.5
});

// Normal Material (for debugging)
const normalMaterial = new THREE.MeshNormalMaterial();
```

---

## 7. Meshes

### Creating and Adding Meshes

```javascript
// Mesh = Geometry + Material
const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshStandardMaterial({ color: 0xff0000 });
const mesh = new THREE.Mesh(geometry, material);

// Add to scene
scene.add(mesh);

// Multiple meshes can share geometry/material (memory efficient)
const mesh2 = new THREE.Mesh(geometry, material);
mesh2.position.x = 2;
scene.add(mesh2);

// Remove from scene
scene.remove(mesh);

// Dispose when done (prevent memory leaks)
geometry.dispose();
material.dispose();
```

### Mesh Properties

```javascript
// Visibility
mesh.visible = false;

// Rendering order
mesh.renderOrder = 1; // Higher = rendered later (on top)

// Raycasting
mesh.userData = { id: 'myMesh', clickable: true }; // Custom data

// Frustum culling
mesh.frustumCulled = true; // Auto-hide when off-screen

// Layers (for selective rendering)
mesh.layers.set(1);
camera.layers.enable(1);

// Shadows
mesh.castShadow = true;
mesh.receiveShadow = true;
```

---

## 8. Transformations

### Position, Rotation, Scale

```javascript
// Position (x, y, z)
mesh.position.set(1, 2, 3);
mesh.position.x = 1;
mesh.position.y = 2;
mesh.position.z = 3;

// Rotation (radians)
mesh.rotation.x = Math.PI / 4; // 45 degrees
mesh.rotation.y = Math.PI / 2; // 90 degrees
mesh.rotation.set(0, Math.PI, 0);

// Scale
mesh.scale.set(2, 2, 2);      // Uniform scale
mesh.scale.set(2, 1, 0.5);    // Non-uniform

// Quaternion rotation (better for animations, no gimbal lock)
mesh.quaternion.setFromAxisAngle(
  new THREE.Vector3(0, 1, 0), // axis
  Math.PI / 4                 // angle
);

// Look at point
mesh.lookAt(0, 0, 0);
mesh.lookAt(new THREE.Vector3(5, 0, 0));
```

### Local vs World Coordinates

```javascript
// Local position (relative to parent)
console.log(mesh.position);

// World position (absolute)
const worldPosition = new THREE.Vector3();
mesh.getWorldPosition(worldPosition);

// World direction
const worldDirection = new THREE.Vector3();
mesh.getWorldDirection(worldDirection);

// Convert between local and world
const localPosition = new THREE.Vector3(1, 0, 0);
const worldPos = mesh.localToWorld(localPosition.clone());

const worldToLocal = mesh.worldToLocal(worldPos.clone());
```

### Matrix Transformations

```javascript
// Manual matrix manipulation (advanced)
mesh.matrix.multiply(someMatrix);
mesh.matrixAutoUpdate = false; // Disable automatic matrix updates

// Reset transformations
mesh.position.set(0, 0, 0);
mesh.rotation.set(0, 0, 0);
mesh.scale.set(1, 1, 1);
mesh.updateMatrix();
```

---

## 9. Animation Loop

### Basic Animation

```javascript
function animate() {
  requestAnimationFrame(animate);

  // Update objects
  mesh.rotation.x += 0.01;
  mesh.rotation.y += 0.01;

  // Render
  renderer.render(scene, camera);
}

animate();
```

### Delta Time for Consistent Speed

```javascript
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const deltaTime = clock.getDelta(); // Time since last frame
  const elapsedTime = clock.getElapsedTime(); // Total time

  // Frame-rate independent animation
  mesh.rotation.y += 1.0 * deltaTime; // 1 radian per second

  // Sine wave animation
  mesh.position.y = Math.sin(elapsedTime) * 2;

  renderer.render(scene, camera);
}

animate();
```

### GSAP Integration

```javascript
import gsap from 'gsap';

// Animate with GSAP
gsap.to(mesh.position, {
  duration: 2,
  x: 3,
  ease: 'power2.out'
});

gsap.to(mesh.rotation, {
  duration: 3,
  y: Math.PI * 2,
  repeat: -1,
  ease: 'none'
});
```

---

## 10. OrbitControls

### Setup

```javascript
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const controls = new OrbitControls(camera, renderer.domElement);

// Configure controls
controls.enableDamping = true;     // Smooth camera movement
controls.dampingFactor = 0.05;

controls.enableZoom = true;
controls.minDistance = 2;
controls.maxDistance = 20;

controls.enablePan = true;
controls.panSpeed = 0.5;

controls.enableRotate = true;
controls.rotateSpeed = 0.5;

controls.maxPolarAngle = Math.PI / 2; // Prevent going below ground

// Set target (what camera looks at)
controls.target.set(0, 1, 0);
controls.update();

// Animation loop
function animate() {
  requestAnimationFrame(animate);

  controls.update(); // Required if enableDamping = true

  renderer.render(scene, camera);
}
```

### Auto-Rotation

```javascript
controls.autoRotate = true;
controls.autoRotateSpeed = 2.0;

function animate() {
  requestAnimationFrame(animate);
  controls.update(); // Updates auto-rotation
  renderer.render(scene, camera);
}
```

### Other Control Types

```javascript
// First Person (FPS-style)
import { FirstPersonControls } from 'three/addons/controls/FirstPersonControls.js';

// Fly Controls (6 degrees of freedom)
import { FlyControls } from 'three/addons/controls/FlyControls.js';

// Trackball Controls (no up/down restriction)
import { TrackballControls } from 'three/addons/controls/TrackballControls.js';

// Pointer Lock (for games)
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
```

---

## 11. Responsive Design

### Handle Window Resize

```javascript
window.addEventListener('resize', onWindowResize);

function onWindowResize() {
  // Update camera
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  // Update renderer
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}
```

### Full-Screen Toggle

```javascript
window.addEventListener('dblclick', () => {
  const fullscreenElement =
    document.fullscreenElement || document.webkitFullscreenElement;

  if (!fullscreenElement) {
    if (renderer.domElement.requestFullscreen) {
      renderer.domElement.requestFullscreen();
    } else if (renderer.domElement.webkitRequestFullscreen) {
      renderer.domElement.webkitRequestFullscreen();
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  }
});
```

### Adaptive Performance

```javascript
// Adjust quality based on FPS
let fps = 60;
let lastTime = performance.now();

function animate() {
  requestAnimationFrame(animate);

  const currentTime = performance.now();
  fps = 1000 / (currentTime - lastTime);
  lastTime = currentTime;

  // Reduce quality if FPS drops
  if (fps < 30) {
    renderer.setPixelRatio(1); // Lower quality
  } else if (fps > 55) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  renderer.render(scene, camera);
}
```

---

## 12. Performance Monitoring

### Stats.js

```javascript
import Stats from 'three/addons/libs/stats.module.js';

const stats = new Stats();
stats.showPanel(0); // 0: fps, 1: ms, 2: mb
document.body.appendChild(stats.dom);

function animate() {
  stats.begin(); // Start measuring

  requestAnimationFrame(animate);

  // Your animation code
  renderer.render(scene, camera);

  stats.end(); // End measuring
}
```

### Performance Profiling

```javascript
// Measure render time
const start = performance.now();
renderer.render(scene, camera);
const renderTime = performance.now() - start;

console.log(`Render time: ${renderTime.toFixed(2)}ms`);

// Three.js built-in info
console.log(renderer.info);
// {
//   render: { calls, triangles, points, lines },
//   memory: { geometries, textures },
//   programs: count
// }
```

---

## 13. Complete Setup Example

```javascript
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import Stats from 'three/addons/libs/stats.module.js';

class ThreeJSApp {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.stats = null;
    this.clock = new THREE.Clock();

    this.init();
    this.createLights();
    this.createObjects();
    this.animate();
  }

  init() {
    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a1a);
    this.scene.fog = new THREE.Fog(0x1a1a1a, 10, 50);

    // Camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 2, 5);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    document.body.appendChild(this.renderer.domElement);

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;

    // Stats
    this.stats = new Stats();
    document.body.appendChild(this.stats.dom);

    // Responsive
    window.addEventListener('resize', () => this.onWindowResize());
  }

  createLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);
  }

  createObjects() {
    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.MeshStandardMaterial({ color: 0x333333 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Cube
    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: 0xff0000 })
    );
    cube.position.y = 0.5;
    cube.castShadow = true;
    this.scene.add(cube);
    this.cube = cube;
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    this.stats.begin();

    const deltaTime = this.clock.getDelta();

    // Update objects
    this.cube.rotation.y += 1.0 * deltaTime;

    // Update controls
    this.controls.update();

    // Render
    this.renderer.render(this.scene, this.camera);

    this.stats.end();
  }

  dispose() {
    // Cleanup
    this.scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        if (Array.isArray(object.material)) {
          object.material.forEach(material => material.dispose());
        } else {
          object.material.dispose();
        }
      }
    });

    this.renderer.dispose();
    this.controls.dispose();
  }
}

// Initialize
const app = new ThreeJSApp();
```

---

## 🎯 Key Takeaways

1. **Trinity**: Scene, Camera, Renderer are essential
2. **Mesh = Geometry + Material**: Understanding this relationship is crucial
3. **Animation Loop**: Use requestAnimationFrame with delta time
4. **Transformations**: Position, rotation, scale in 3D space
5. **Controls**: OrbitControls for easy camera interaction
6. **Responsive**: Always handle window resize
7. **Performance**: Monitor with Stats.js, optimize early
8. **Cleanup**: Dispose geometries, materials, and renderer to prevent memory leaks

---

## 📚 Next Steps

- Complete [exercises](../exercises/01-basic-scene.md)
- Explore [examples](../examples/01-basic-scene/)
- Study [Geometries, Materials & Lighting](./02-geometries-materials-lighting.md)

---

## 🔗 Resources

- [Three.js Documentation](https://threejs.org/docs/)
- [Three.js Manual](https://threejs.org/manual/)
- [Three.js Examples](https://threejs.org/examples/)
- [Three.js Editor](https://threejs.org/editor/)
