# Geometries, Materials & Lighting

## 🎯 What You'll Learn

- All built-in Three.js geometries
- Creating custom geometries with BufferGeometry
- Material types and their properties
- Lighting systems (Ambient, Directional, Point, Spot, Hemisphere)
- Shadows and shadow mapping
- Material-light interactions
- Performance considerations

---

## 1. Built-in Geometries

### Basic Shapes

```javascript
// BoxGeometry - Rectangular prism
const box = new THREE.BoxGeometry(
  width,  height,  depth,  // dimensions
  widthSegments,  heightSegments,  depthSegments  // subdivisions
);

// SphereGeometry - Perfect sphere
const sphere = new THREE.SphereGeometry(
  radius,  // size
  widthSegments,  heightSegments,  // detail (32x32 is smooth)
  phiStart, phiLength,  // horizontal sweep (0 to 2π)
  thetaStart, thetaLength  // vertical sweep (0 to π)
);

// PlaneGeometry - Flat rectangular surface
const plane = new THREE.PlaneGeometry(
  width, height,
  widthSegments, heightSegments
);

// CircleGeometry - Flat disc
const circle = new THREE.CircleGeometry(
  radius,
  segments,  // more = smoother circle
  thetaStart, thetaLength  // arc angle
);

// CylinderGeometry
const cylinder = new THREE.CylinderGeometry(
  radiusTop, radiusBottom,
  height,
  radialSegments,  // around (8-32)
  heightSegments,  // vertical (1-10)
  openEnded,  // boolean
  thetaStart, thetaLength  // arc
);

// ConeGeometry (cylinder with radiusTop = 0)
const cone = new THREE.ConeGeometry(
  radius, height, radialSegments
);
```

### Advanced Shapes

```javascript
// TorusGeometry - Donut shape
const torus = new THREE.TorusGeometry(
  radius,  // distance from center to tube center
  tube,  // tube radius
  radialSegments,  // around the tube (8-64)
  tubularSegments  // around the torus (6-100)
);

// TorusKnotGeometry - Complex knot
const torusKnot = new THREE.TorusKnotGeometry(
  radius, tube,
  tubularSegments,
  radialSegments,
  p, q  // knot parameters (try 2,3 or 3,2)
);

// IcosahedronGeometry - 20-sided die
const icosahedron = new THREE.IcosahedronGeometry(
  radius,
  detail  // 0 = basic, 1+ = subdivided
);

// DodecahedronGeometry - 12-sided
const dodecahedron = new THREE.DodecahedronGeometry(radius, detail);

// OctahedronGeometry - 8-sided
const octahedron = new THREE.OctahedronGeometry(radius, detail);

// TetrahedronGeometry - 4-sided (pyramid)
const tetrahedron = new THREE.TetrahedronGeometry(radius, detail);

// RingGeometry - Flat ring
const ring = new THREE.RingGeometry(
  innerRadius, outerRadius,
  thetaSegments, phiSegments,
  thetaStart, thetaLength
);
```

### Curve-Based Geometries

```javascript
// TubeGeometry - Extrude along a curve
const path = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-10, 0, 10),
  new THREE.Vector3(-5, 5, 5),
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(5, -5, 5),
  new THREE.Vector3(10, 0, 10)
]);

const tube = new THREE.TubeGeometry(
  path,
  tubularSegments,  // along the path
  radius,
  radialSegments,  // around
  closed  // boolean
);

// LatheGeometry - Revolve a shape
const points = [];
for (let i = 0; i < 10; i++) {
  points.push(new THREE.Vector2(
    Math.sin(i * 0.2) * 10 + 5,
    (i - 5) * 2
  ));
}

const lathe = new THREE.LatheGeometry(
  points,
  segments,  // revolution segments
  phiStart, phiLength
);

// ExtrudeGeometry - Extrude 2D shape into 3D
const shape = new THREE.Shape();
shape.moveTo(0, 0);
shape.lineTo(0, 2);
shape.lineTo(2, 2);
shape.lineTo(2, 0);
shape.lineTo(0, 0);

const extrudeSettings = {
  depth: 2,
  bevelEnabled: true,
  bevelSegments: 2,
  steps: 2,
  bevelSize: 0.3,
  bevelThickness: 0.1
};

const extrude = new THREE.ExtrudeGeometry(shape, extrudeSettings);
```

---

## 2. Custom BufferGeometry

### Creating from Scratch

```javascript
const geometry = new THREE.BufferGeometry();

// Vertices (position attribute)
const vertices = new Float32Array([
  // Triangle 1
  -1.0, -1.0,  0.0,
   1.0, -1.0,  0.0,
   1.0,  1.0,  0.0,

  // Triangle 2
   1.0,  1.0,  0.0,
  -1.0,  1.0,  0.0,
  -1.0, -1.0,  0.0
]);

geometry.setAttribute(
  'position',
  new THREE.BufferAttribute(vertices, 3)  // 3 components per vertex
);

// Normals (for lighting)
const normals = new Float32Array([
  0, 0, 1,  0, 0, 1,  0, 0, 1,  // Triangle 1
  0, 0, 1,  0, 0, 1,  0, 0, 1   // Triangle 2
]);

geometry.setAttribute(
  'normal',
  new THREE.BufferAttribute(normals, 3)
);

// UVs (for textures)
const uvs = new Float32Array([
  0, 0,  1, 0,  1, 1,  // Triangle 1
  1, 1,  0, 1,  0, 0   // Triangle 2
]);

geometry.setAttribute(
  'uv',
  new THREE.BufferAttribute(uvs, 2)  // 2 components (u, v)
);

// Auto-compute normals
geometry.computeVertexNormals();

// Bounding sphere (for frustum culling)
geometry.computeBoundingSphere();
```

### Indexed Geometry (More Efficient)

```javascript
const geometry = new THREE.BufferGeometry();

// Unique vertices only
const vertices = new Float32Array([
  -1.0, -1.0,  0.0,  // 0
   1.0, -1.0,  0.0,  // 1
   1.0,  1.0,  0.0,  // 2
  -1.0,  1.0,  0.0   // 3
]);

geometry.setAttribute(
  'position',
  new THREE.BufferAttribute(vertices, 3)
);

// Indices define triangles using vertex indices
const indices = new Uint16Array([
  0, 1, 2,  // Triangle 1
  2, 3, 0   // Triangle 2
]);

geometry.setIndex(new THREE.BufferAttribute(indices, 1));
geometry.computeVertexNormals();
```

### Custom Attributes

```javascript
// Add custom attribute for shaders
const colors = new Float32Array([
  1, 0, 0,  // red
  0, 1, 0,  // green
  0, 0, 1,  // blue
  1, 1, 0   // yellow
]);

geometry.setAttribute(
  'color',
  new THREE.BufferAttribute(colors, 3)
);

// Random values for displacement
const randoms = new Float32Array(vertices.length / 3);
for (let i = 0; i < randoms.length; i++) {
  randoms[i] = Math.random();
}

geometry.setAttribute(
  'aRandom',
  new THREE.BufferAttribute(randoms, 1)
);
```

### Procedural Geometry

```javascript
// Create a terrain grid
function createTerrain(width, depth, segments) {
  const geometry = new THREE.BufferGeometry();

  const vertices = [];
  const uvs = [];
  const indices = [];

  const segmentWidth = width / segments;
  const segmentDepth = depth / segments;

  // Generate vertices
  for (let z = 0; z <= segments; z++) {
    for (let x = 0; x <= segments; x++) {
      const px = x * segmentWidth - width / 2;
      const pz = z * segmentDepth - depth / 2;

      // Height from noise function
      const py = Math.sin(px * 0.1) * Math.cos(pz * 0.1) * 2;

      vertices.push(px, py, pz);
      uvs.push(x / segments, z / segments);
    }
  }

  // Generate indices
  for (let z = 0; z < segments; z++) {
    for (let x = 0; x < segments; x++) {
      const a = x + (segments + 1) * z;
      const b = x + (segments + 1) * (z + 1);
      const c = (x + 1) + (segments + 1) * (z + 1);
      const d = (x + 1) + (segments + 1) * z;

      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

const terrain = new THREE.Mesh(
  createTerrain(20, 20, 50),
  new THREE.MeshStandardMaterial({ color: 0x55aa55 })
);
```

---

## 3. Materials

### MeshBasicMaterial (No Lighting)

```javascript
const material = new THREE.MeshBasicMaterial({
  color: 0xff0000,
  wireframe: false,
  transparent: false,
  opacity: 1.0,
  side: THREE.FrontSide,  // FrontSide, BackSide, DoubleSide
  map: texture,  // color map
  alphaMap: alphaTexture,
  envMap: envTexture,  // reflections
  combine: THREE.MultiplyOperation,
  reflectivity: 1.0,
  refractionRatio: 0.98,
  fog: true,
  depthTest: true,
  depthWrite: true,
  blending: THREE.NormalBlending
});

// Use cases: UI, unlit objects, skybox, debugging
```

### MeshLambertMaterial (Diffuse Only)

```javascript
const material = new THREE.MeshLambertMaterial({
  color: 0xff0000,
  emissive: 0x000000,  // glow color
  emissiveIntensity: 1,
  emissiveMap: null,
  map: texture,
  lightMap: lightMapTexture,
  lightMapIntensity: 1,
  aoMap: aoTexture,  // ambient occlusion
  aoMapIntensity: 1
});

// Use cases: Non-reflective surfaces, performance-critical scenes
// Fast but no specular highlights
```

### MeshPhongMaterial (Specular Highlights)

```javascript
const material = new THREE.MeshPhongMaterial({
  color: 0xff0000,
  emissive: 0x000000,
  specular: 0xffffff,  // highlight color
  shininess: 30,  // 0-100, higher = sharper highlight
  map: texture,
  normalMap: normalTexture,
  normalScale: new THREE.Vector2(1, 1),
  displacementMap: displacementTexture,
  displacementScale: 1,
  bumpMap: bumpTexture,
  bumpScale: 1
});

// Use cases: Glossy surfaces, plastics, painted metal
// Better quality than Lambert, good performance
```

### MeshStandardMaterial (PBR - Recommended)

```javascript
const material = new THREE.MeshStandardMaterial({
  color: 0xff0000,
  roughness: 0.5,  // 0 = mirror, 1 = fully diffuse
  metalness: 0.5,  // 0 = non-metal, 1 = metal

  // Texture maps
  map: colorTexture,
  roughnessMap: roughnessTexture,
  metalnessMap: metalnessTexture,
  normalMap: normalTexture,
  normalScale: new THREE.Vector2(1, 1),
  aoMap: aoTexture,
  aoMapIntensity: 1,
  displacementMap: displacementTexture,
  displacementScale: 1,

  // Emission
  emissive: 0x000000,
  emissiveIntensity: 1,
  emissiveMap: null,

  // Environment
  envMap: environmentTexture,
  envMapIntensity: 1
});

// Use cases: Realistic materials, modern graphics
// Physically accurate, works with all lights
```

### MeshPhysicalMaterial (Advanced PBR)

```javascript
const material = new THREE.MeshPhysicalMaterial({
  // All MeshStandardMaterial properties plus:

  clearcoat: 1.0,  // 0-1, clear layer on top
  clearcoatRoughness: 0.1,
  clearcoatMap: null,
  clearcoatRoughnessMap: null,
  clearcoatNormalMap: null,
  clearcoatNormalScale: new THREE.Vector2(1, 1),

  transmission: 1.0,  // 0-1, transparency like glass
  thickness: 0.5,  // thickness for refraction

  sheen: 0.5,  // fabric-like reflection
  sheenRoughness: 1.0,
  sheenColor: new THREE.Color(0xffffff),

  ior: 1.5,  // index of refraction (water=1.33, glass=1.5)

  specularIntensity: 1.0,
  specularColor: new THREE.Color(0xffffff),

  iridescence: 1.0,  // soap bubble effect
  iridescenceIOR: 1.3,
  iridescenceThicknessRange: [100, 400]
});

// Use cases: Car paint, glass, water, fabrics, special effects
```

### Other Material Types

```javascript
// MeshDepthMaterial - Depth visualization
const depthMaterial = new THREE.MeshDepthMaterial({
  depthPacking: THREE.BasicDepthPacking  // or RGBADepthPacking
});

// MeshNormalMaterial - Normals visualization
const normalMaterial = new THREE.MeshNormalMaterial({
  flatShading: false
});

// MeshMatcapMaterial - Baked lighting from texture
const matcapMaterial = new THREE.MeshMatcapMaterial({
  matcap: matcapTexture  // pre-lit sphere texture
});

// MeshToonMaterial - Cartoon/cel shading
const toonMaterial = new THREE.MeshToonMaterial({
  color: 0xff0000,
  gradientMap: gradientTexture  // 3-5 color gradient
});

// Points Material - For particle systems
const pointsMaterial = new THREE.PointsMaterial({
  size: 0.1,
  sizeAttenuation: true,  // size decreases with distance
  color: 0xffffff,
  map: spriteTexture,
  alphaTest: 0.5,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});

// LineBasicMaterial / LineDashedMaterial
const lineMaterial = new THREE.LineBasicMaterial({
  color: 0xffffff,
  linewidth: 1  // Note: linewidth > 1 not supported on most platforms
});

const dashedMaterial = new THREE.LineDashedMaterial({
  color: 0xffffff,
  dashSize: 3,
  gapSize: 1
});
```

---

## 4. Lighting

### AmbientLight - Global Illumination

```javascript
// Affects all objects equally, no direction
const ambientLight = new THREE.AmbientLight(
  0xffffff,  // color
  0.5        // intensity
);
scene.add(ambientLight);

// Use case: Base lighting, prevent pure black shadows
// Cannot cast shadows
```

### DirectionalLight - Sun/Moon

```javascript
const directionalLight = new THREE.DirectionalLight(
  0xffffff,  // color
  1.0        // intensity
);

directionalLight.position.set(10, 20, 10);
directionalLight.target.position.set(0, 0, 0);  // what it points at

// Shadows
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 500;

// Shadow camera (orthographic for directional lights)
directionalLight.shadow.camera.left = -10;
directionalLight.shadow.camera.right = 10;
directionalLight.shadow.camera.top = 10;
directionalLight.shadow.camera.bottom = -10;

scene.add(directionalLight);
scene.add(directionalLight.target);  // if target is moved

// Helper
const helper = new THREE.DirectionalLightHelper(directionalLight, 5);
scene.add(helper);

// Use case: Sunlight, moonlight, any distant parallel light
```

### PointLight - Light Bulb

```javascript
const pointLight = new THREE.PointLight(
  0xffffff,  // color
  1.0,       // intensity
  100,       // distance (0 = infinite)
  2          // decay (physically correct = 2)
);

pointLight.position.set(0, 5, 0);

// Shadows
pointLight.castShadow = true;
pointLight.shadow.mapSize.width = 1024;
pointLight.shadow.mapSize.height = 1024;
pointLight.shadow.camera.near = 0.1;
pointLight.shadow.camera.far = 25;

scene.add(pointLight);

// Helper
const helper = new THREE.PointLightHelper(pointLight, 1);
scene.add(helper);

// Use case: Light bulbs, candles, explosions
```

### SpotLight - Flashlight/Stage Light

```javascript
const spotLight = new THREE.SpotLight(
  0xffffff,    // color
  1.0,         // intensity
  100,         // distance
  Math.PI / 6, // angle (cone angle)
  0.5,         // penumbra (0-1, softness of edge)
  2            // decay
);

spotLight.position.set(0, 10, 0);
spotLight.target.position.set(0, 0, 0);

// Shadows
spotLight.castShadow = true;
spotLight.shadow.mapSize.width = 1024;
spotLight.shadow.mapSize.height = 1024;
spotLight.shadow.camera.near = 0.5;
spotLight.shadow.camera.far = 50;
spotLight.shadow.camera.fov = 30;

scene.add(spotLight);
scene.add(spotLight.target);

// Helper
const helper = new THREE.SpotLightHelper(spotLight);
scene.add(helper);

// Use case: Flashlights, stage lights, focused illumination
```

### HemisphereLight - Sky & Ground

```javascript
const hemisphereLight = new THREE.HemisphereLight(
  0x87ceeb,  // sky color
  0x8b4513,  // ground color
  0.6        // intensity
);

hemisphereLight.position.set(0, 50, 0);
scene.add(hemisphereLight);

// Helper
const helper = new THREE.HemisphereLightHelper(hemisphereLight, 5);
scene.add(helper);

// Use case: Outdoor scenes, sky lighting
// Cannot cast shadows
```

### RectAreaLight - Area Light

```javascript
import { RectAreaLightHelper } from 'three/addons/helpers/RectAreaLightHelper.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

// Required initialization
RectAreaLightUniformsLib.init();

const rectAreaLight = new THREE.RectAreaLight(
  0xffffff,  // color
  5,         // intensity
  4,         // width
  4          // height
);

rectAreaLight.position.set(0, 5, 0);
rectAreaLight.lookAt(0, 0, 0);

scene.add(rectAreaLight);

// Helper
const helper = new RectAreaLightHelper(rectAreaLight);
rectAreaLight.add(helper);

// Use case: Studio lighting, windows, screens, panels
// Cannot cast shadows
// Only works with MeshStandardMaterial and MeshPhysicalMaterial
```

---

## 5. Shadows

### Enabling Shadows

```javascript
// 1. Enable in renderer
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// Types: BasicShadowMap, PCFShadowMap, PCFSoftShadowMap, VSMShadowMap

// 2. Enable for lights
directionalLight.castShadow = true;

// 3. Configure shadow camera
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 50;
directionalLight.shadow.camera.left = -10;
directionalLight.shadow.camera.right = 10;
directionalLight.shadow.camera.top = 10;
directionalLight.shadow.camera.bottom = -10;

// 4. Set shadow map resolution
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;

// 5. Optional: bias to prevent shadow acne
directionalLight.shadow.bias = -0.0001;
directionalLight.shadow.normalBias = 0.02;

// 6. Enable for meshes
mesh.castShadow = true;     // Object casts shadows
mesh.receiveShadow = true;  // Object receives shadows
```

### Shadow Camera Helper

```javascript
const shadowCameraHelper = new THREE.CameraHelper(
  directionalLight.shadow.camera
);
scene.add(shadowCameraHelper);

// Update helper if light moves
function animate() {
  shadowCameraHelper.update();
}
```

### Performance Optimization

```javascript
// Reduce shadow map resolution for distant lights
const nearLight = new THREE.DirectionalLight(0xffffff, 1);
nearLight.shadow.mapSize.set(2048, 2048);  // High quality

const farLight = new THREE.DirectionalLight(0xffffff, 0.5);
farLight.shadow.mapSize.set(512, 512);  // Lower quality, better performance

// Update shadows only when needed
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;  // Manual update

// Selectively enable shadows
importantMesh.castShadow = true;
unimportantMesh.castShadow = false;
```

---

## 6. Complete Lighting Setup

```javascript
class LightingScene {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;

    this.setupShadows();
    this.createLights();
  }

  setupShadows() {
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  createLights() {
    // Ambient for base lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.3);
    this.scene.add(ambient);

    // Main directional light (sun)
    const sun = new THREE.DirectionalLight(0xffffff, 0.8);
    sun.position.set(10, 20, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -20;
    sun.shadow.camera.right = 20;
    sun.shadow.camera.top = 20;
    sun.shadow.camera.bottom = -20;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 50;
    this.scene.add(sun);

    // Hemisphere for sky/ground color
    const hemisphere = new THREE.HemisphereLight(
      0x87ceeb,  // sky
      0x8b4513,  // ground
      0.4
    );
    this.scene.add(hemisphere);

    // Point light for accent
    const point = new THREE.PointLight(0xff9500, 1, 10);
    point.position.set(2, 3, 2);
    point.castShadow = true;
    point.shadow.mapSize.set(1024, 1024);
    this.scene.add(point);

    // Store references
    this.lights = { ambient, sun, hemisphere, point };
  }

  update(time) {
    // Animate lights
    this.lights.point.position.x = Math.sin(time) * 3;
    this.lights.point.position.z = Math.cos(time) * 3;
  }
}
```

---

## 🎯 Key Takeaways

1. **Geometries**: Use built-in for common shapes, BufferGeometry for custom
2. **Materials**: MeshStandardMaterial for most cases, MeshPhysicalMaterial for advanced
3. **Lighting**: Combine multiple light types for realistic scenes
4. **Shadows**: Expensive - optimize shadow map size and camera bounds
5. **PBR**: Roughness + Metalness = Realistic materials
6. **Performance**: Indexed geometry, appropriate segment counts
7. **Helpers**: Use helpers to visualize lights and shadow cameras

---

## 📚 Next Steps

- Complete [exercises](../exercises/02-materials-lighting.md)
- Explore [examples](../examples/02-materials-showcase/)
- Study [Textures & PBR Workflow](./03-textures-pbr.md)
