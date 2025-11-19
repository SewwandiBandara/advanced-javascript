# Textures & PBR Workflow

## 🎯 What You'll Learn

- Texture loading and optimization
- UV mapping and coordinates
- PBR (Physically Based Rendering) workflow
- Texture types: color, normal, roughness, metalness, AO
- Environment maps and HDR lighting
- Texture compression and formats
- Performance optimization

---

## 1. Texture Loading

### Basic Texture Loading

```javascript
import * as THREE from 'three';

// TextureLoader
const textureLoader = new THREE.TextureLoader();

// Load single texture
const colorTexture = textureLoader.load(
  '/textures/door/color.jpg',
  // onLoad callback
  (texture) => {
    console.log('Texture loaded', texture);
  },
  // onProgress callback
  (progress) => {
    console.log('Loading...', (progress.loaded / progress.total * 100) + '%');
  },
  // onError callback
  (error) => {
    console.error('Error loading texture', error);
  }
);

// Apply to material
const material = new THREE.MeshStandardMaterial({
  map: colorTexture
});
```

### Loading Multiple Textures

```javascript
const loadingManager = new THREE.LoadingManager();

loadingManager.onStart = (url, itemsLoaded, itemsTotal) => {
  console.log(`Started loading: ${url}`);
};

loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
  console.log(`Loading: ${itemsLoaded}/${itemsTotal}`);
};

loadingManager.onLoad = () => {
  console.log('All textures loaded!');
  // Start render or hide loading screen
};

loadingManager.onError = (url) => {
  console.error(`Error loading: ${url}`);
};

const textureLoader = new THREE.TextureLoader(loadingManager);

const textures = {
  color: textureLoader.load('/textures/brick/color.jpg'),
  normal: textureLoader.load('/textures/brick/normal.jpg'),
  roughness: textureLoader.load('/textures/brick/roughness.jpg'),
  ao: textureLoader.load('/textures/brick/ao.jpg')
};
```

### Async/Await Loading

```javascript
function loadTextureAsync(url) {
  return new Promise((resolve, reject) => {
    textureLoader.load(
      url,
      (texture) => resolve(texture),
      undefined,
      (error) => reject(error)
    );
  });
}

async function init() {
  try {
    const colorTexture = await loadTextureAsync('/textures/door/color.jpg');
    const normalTexture = await loadTextureAsync('/textures/door/normal.jpg');

    const material = new THREE.MeshStandardMaterial({
      map: colorTexture,
      normalMap: normalTexture
    });

    // Continue with scene setup
  } catch (error) {
    console.error('Failed to load textures', error);
  }
}
```

---

## 2. Texture Properties

### Wrapping

```javascript
texture.wrapS = THREE.RepeatWrapping;  // horizontal
texture.wrapT = THREE.RepeatWrapping;  // vertical

// Types:
// RepeatWrapping - tiles infinitely
// ClampToEdgeWrapping - extends edge pixels
// MirroredRepeatWrapping - mirrors on each repeat

// Repeat texture
texture.repeat.set(2, 3);  // 2x horizontal, 3x vertical

// Offset
texture.offset.set(0.5, 0.5);

// Rotation (radians)
texture.rotation = Math.PI / 4;
texture.center.set(0.5, 0.5);  // rotation center
```

### Filtering

```javascript
// Minification (texture smaller than surface)
texture.minFilter = THREE.LinearMipmapLinearFilter;  // best quality
// Types:
// NearestFilter
// LinearFilter
// NearestMipmapNearestFilter
// LinearMipmapNearestFilter
// NearestMipmapLinearFilter
// LinearMipmapLinearFilter (default, best quality)

// Magnification (texture larger than surface)
texture.magFilter = THREE.LinearFilter;  // smoother
// Types:
// NearestFilter - pixelated (for pixel art)
// LinearFilter - smooth (default)

// Disable mipmaps (for memory savings)
texture.minFilter = THREE.LinearFilter;
texture.generateMipmaps = false;
```

### Encoding and Format

```javascript
// Color space
texture.encoding = THREE.sRGBEncoding;  // for color textures
// or THREE.LinearEncoding for data textures (normal, roughness, etc.)

// Anisotropy (better quality at angles)
const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
texture.anisotropy = maxAnisotropy;  // typically 16

// Flip Y axis (some formats need this)
texture.flipY = false;

// Premultiply alpha
texture.premultiplyAlpha = true;
```

---

## 3. UV Mapping

### Understanding UV Coordinates

```javascript
// UV coordinates map 2D texture onto 3D surface
// U = horizontal (0 to 1, left to right)
// V = vertical (0 to 1, bottom to top)

// Built-in geometries come with UVs
const sphere = new THREE.SphereGeometry(1, 32, 32);
console.log(sphere.attributes.uv);  // BufferAttribute with UV data

// Custom UVs for custom geometry
const geometry = new THREE.BufferGeometry();

// Positions
const positions = new Float32Array([
  -1, -1, 0,
   1, -1, 0,
   1,  1, 0,
  -1,  1, 0
]);

// UVs (matching positions)
const uvs = new Float32Array([
  0, 0,  // bottom-left
  1, 0,  // bottom-right
  1, 1,  // top-right
  0, 1   // top-left
]);

geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
geometry.setIndex([0, 1, 2, 2, 3, 0]);
```

### UV Transformation

```javascript
// Transform UVs in material
material.map.repeat.set(2, 2);
material.map.offset.set(0.25, 0.25);
material.map.rotation = Math.PI / 4;

// Or modify UV attribute directly
const uvs = geometry.attributes.uv.array;
for (let i = 0; i < uvs.length; i += 2) {
  uvs[i] *= 2;      // U coordinate
  uvs[i + 1] *= 2;  // V coordinate
}
geometry.attributes.uv.needsUpdate = true;
```

---

## 4. PBR Texture Maps

### Color/Albedo Map

```javascript
// Base color of material
const colorTexture = textureLoader.load('/textures/wood/color.jpg');
colorTexture.encoding = THREE.sRGBEncoding;

material.map = colorTexture;
```

### Normal Map

```javascript
// Adds surface detail without geometry
const normalTexture = textureLoader.load('/textures/wood/normal.jpg');
normalTexture.encoding = THREE.LinearEncoding;

material.normalMap = normalTexture;
material.normalScale.set(1, 1);  // intensity (-1 to 1)

// Flip green channel if needed (DirectX vs OpenGL)
material.normalScale.set(1, -1);
```

### Roughness Map

```javascript
// Controls how rough/smooth surface is
// Black = smooth/glossy, White = rough/matte
const roughnessTexture = textureLoader.load('/textures/wood/roughness.jpg');
roughnessTexture.encoding = THREE.LinearEncoding;

material.roughnessMap = roughnessTexture;
material.roughness = 1.0;  // multiplier (0-1)
```

### Metalness Map

```javascript
// Defines which parts are metallic
// Black = non-metal, White = metal
const metalnessTexture = textureLoader.load('/textures/metal/metalness.jpg');
metalnessTexture.encoding = THREE.LinearEncoding;

material.metalnessMap = metalnessTexture;
material.metalness = 1.0;  // multiplier (0-1)
```

### Ambient Occlusion (AO) Map

```javascript
// Adds shadows in crevices and corners
const aoTexture = textureLoader.load('/textures/wood/ao.jpg');
aoTexture.encoding = THREE.LinearEncoding;

material.aoMap = aoTexture;
material.aoMapIntensity = 1.0;  // intensity (0-1)

// AO needs second UV set (usually same as first)
geometry.setAttribute('uv2', geometry.attributes.uv);
```

### Displacement Map

```javascript
// Actually displaces geometry (needs subdivisions)
const displacementTexture = textureLoader.load('/textures/terrain/height.jpg');
displacementTexture.encoding = THREE.LinearEncoding;

material.displacementMap = displacementTexture;
material.displacementScale = 0.1;  // amount of displacement

// Geometry needs high subdivision for displacement
const geometry = new THREE.PlaneGeometry(10, 10, 256, 256);
```

### Alpha Map

```javascript
// Controls transparency
const alphaTexture = textureLoader.load('/textures/leaf/alpha.jpg');

material.alphaMap = alphaTexture;
material.transparent = true;
material.side = THREE.DoubleSide;
```

### Emissive Map

```javascript
// Self-illuminated areas
const emissiveTexture = textureLoader.load('/textures/lava/emissive.jpg');
emissiveTexture.encoding = THREE.sRGBEncoding;

material.emissiveMap = emissiveTexture;
material.emissive = new THREE.Color(0xff6600);
material.emissiveIntensity = 2.0;
```

---

## 5. Complete PBR Material

```javascript
const textureLoader = new THREE.TextureLoader();

// Load all textures
const colorTexture = textureLoader.load('/textures/rock/color.jpg');
const normalTexture = textureLoader.load('/textures/rock/normal.jpg');
const roughnessTexture = textureLoader.load('/textures/rock/roughness.jpg');
const metalnessTexture = textureLoader.load('/textures/rock/metalness.jpg');
const aoTexture = textureLoader.load('/textures/rock/ao.jpg');
const displacementTexture = textureLoader.load('/textures/rock/height.jpg');

// Set encoding
colorTexture.encoding = THREE.sRGBEncoding;
normalTexture.encoding = THREE.LinearEncoding;
roughnessTexture.encoding = THREE.LinearEncoding;
metalnessTexture.encoding = THREE.LinearEncoding;
aoTexture.encoding = THREE.LinearEncoding;
displacementTexture.encoding = THREE.LinearEncoding;

// Create material
const material = new THREE.MeshStandardMaterial({
  map: colorTexture,
  normalMap: normalTexture,
  normalScale: new THREE.Vector2(1, 1),
  roughnessMap: roughnessTexture,
  roughness: 1,
  metalnessMap: metalnessTexture,
  metalness: 1,
  aoMap: aoTexture,
  aoMapIntensity: 1,
  displacementMap: displacementTexture,
  displacementScale: 0.05
});

// Create geometry with subdivisions for displacement
const geometry = new THREE.SphereGeometry(1, 128, 128);

// Add second UV for AO
geometry.setAttribute('uv2', geometry.attributes.uv);

const mesh = new THREE.Mesh(geometry, material);
```

---

## 6. Environment Maps

### HDRI Environment

```javascript
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

const rgbeLoader = new RGBELoader();

rgbeLoader.load('/textures/env/studio.hdr', (texture) => {
  texture.mapping = THREE.EquirectangularReflectionMapping;

  // Set as scene background
  scene.background = texture;

  // Set as environment for reflections
  scene.environment = texture;

  // Or apply to specific material
  material.envMap = texture;
  material.envMapIntensity = 1.0;
});
```

### Cube Map Environment

```javascript
const cubeTextureLoader = new THREE.CubeTextureLoader();

const environmentMap = cubeTextureLoader.load([
  '/textures/cubemap/px.jpg',  // positive X
  '/textures/cubemap/nx.jpg',  // negative X
  '/textures/cubemap/py.jpg',  // positive Y
  '/textures/cubemap/ny.jpg',  // negative Y
  '/textures/cubemap/pz.jpg',  // positive Z
  '/textures/cubemap/nz.jpg'   // negative Z
]);

scene.background = environmentMap;
scene.environment = environmentMap;
```

### Generate Environment from Scene

```javascript
import { PMREMGenerator } from 'three';

const pmremGenerator = new PMREMGenerator(renderer);

// From equirectangular texture
const envTexture = textureLoader.load('/textures/env.jpg');
envTexture.mapping = THREE.EquirectangularReflectionMapping;

const envMap = pmremGenerator.fromEquirectangular(envTexture).texture;

scene.environment = envMap;

// Cleanup
envTexture.dispose();
pmremGenerator.dispose();

// Or generate from cube render target
const cubeRenderTarget = new THREE.WebGLCubeRenderTarget(256);
const cubeCamera = new THREE.CubeCamera(0.1, 1000, cubeRenderTarget);

// Position cube camera where you want to capture environment
cubeCamera.position.set(0, 0, 0);
cubeCamera.update(renderer, scene);

scene.environment = cubeRenderTarget.texture;
```

---

## 7. Texture Optimization

### Resolution

```javascript
// Use appropriate sizes (power of 2 for best compatibility)
// 512x512, 1024x1024, 2048x2048, 4096x4096

// Resize large textures
const canvas = document.createElement('canvas');
canvas.width = 1024;
canvas.height = 1024;
const ctx = canvas.getContext('2d');

const img = new Image();
img.onload = () => {
  ctx.drawImage(img, 0, 0, 1024, 1024);

  const texture = new THREE.CanvasTexture(canvas);
  material.map = texture;
};
img.src = '/textures/large-image.jpg';
```

### Compression

```javascript
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';

// KTX2 compressed textures (smaller file size)
const ktx2Loader = new KTX2Loader();
ktx2Loader.setTranscoderPath('/basis/');
ktx2Loader.detectSupport(renderer);

ktx2Loader.load('/textures/compressed.ktx2', (texture) => {
  material.map = texture;
});

// Create KTX2 textures using tools like:
// - toktx (from KTX-Software)
// - Basis Universal
```

### Texture Atlas

```javascript
// Combine multiple textures into one atlas
const atlasTexture = textureLoader.load('/textures/atlas.jpg');

// Use different UV coordinates for each object
const object1UVs = new Float32Array([
  0, 0,    0.5, 0,    0.5, 0.5,    0, 0.5  // top-left quarter
]);

const object2UVs = new Float32Array([
  0.5, 0,  1, 0,  1, 0.5,  0.5, 0.5  // top-right quarter
]);
```

### Mipmapping

```javascript
// Disable mipmaps for textures that don't need them
texture.generateMipmaps = false;
texture.minFilter = THREE.LinearFilter;

// Manually set mipmaps
const mipmaps = [
  image1024,  // level 0 (full size)
  image512,   // level 1
  image256,   // level 2
  image128,   // level 3
  // ...
];

texture.mipmaps = mipmaps;
texture.needsUpdate = true;
```

---

## 8. Common PBR Workflows

### Metallic Workflow

```javascript
// Metalness map: black = dielectric, white = metal
// Roughness map: black = smooth, white = rough

const material = new THREE.MeshStandardMaterial({
  map: colorTexture,
  metalnessMap: metalnessTexture,
  metalness: 1.0,  // multiplier
  roughnessMap: roughnessTexture,
  roughness: 1.0   // multiplier
});
```

### Specular Workflow (with MeshPhysicalMaterial)

```javascript
const material = new THREE.MeshPhysicalMaterial({
  map: colorTexture,
  specularIntensity: 1.0,
  specularColor: new THREE.Color(0xffffff),
  roughnessMap: roughnessTexture,
  roughness: 1.0
});
```

### Material Presets

```javascript
// Wood
const woodMaterial = new THREE.MeshStandardMaterial({
  map: woodColorTexture,
  normalMap: woodNormalTexture,
  roughnessMap: woodRoughnessTexture,
  roughness: 0.8,
  metalness: 0.0
});

// Metal
const metalMaterial = new THREE.MeshStandardMaterial({
  map: metalColorTexture,
  normalMap: metalNormalTexture,
  roughnessMap: metalRoughnessTexture,
  roughness: 0.3,
  metalnessMap: metalMetalnessTexture,
  metalness: 1.0,
  envMapIntensity: 1.5
});

// Plastic
const plasticMaterial = new THREE.MeshStandardMaterial({
  color: 0xff0000,
  roughness: 0.5,
  metalness: 0.0
});

// Glass
const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  roughness: 0.0,
  metalness: 0.0,
  transmission: 1.0,
  thickness: 0.5,
  ior: 1.5,
  envMapIntensity: 1.0
});
```

---

## 🎯 Key Takeaways

1. **PBR Maps**: Color, Normal, Roughness, Metalness, AO for realism
2. **Encoding**: sRGB for color, Linear for data textures
3. **UV Mapping**: Essential for texture application
4. **Environment**: HDR environment maps for realistic reflections
5. **Optimization**: Appropriate sizes, compression, mipmaps
6. **Workflow**: Metallic workflow is standard in PBR
7. **Testing**: Test materials with different lighting conditions

---

## 📚 Next Steps

- Complete [exercises](../exercises/03-pbr-materials.md)
- Explore [examples](../examples/04-texture-mapping/)
- Study [Custom Shaders & GLSL](./04-shaders-glsl.md)

---

## 🔗 Resources

- [Poly Haven](https://polyhaven.com/) - Free PBR textures
- [CC0 Textures](https://cc0textures.com/)
- [PBR Guide](https://marmoset.co/posts/basic-theory-of-physically-based-rendering/)
