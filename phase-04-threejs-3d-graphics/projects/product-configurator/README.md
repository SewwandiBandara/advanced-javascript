# Project 4: Interactive 3D Product Configurator

Build a fully-featured product configurator where users can customize products in real-time 3D.

---

## 🎯 Project Overview

Create an interactive web application that allows users to:
- View and rotate a 3D product from all angles
- Customize colors, materials, and textures in real-time
- Switch between different product variants/parts
- Take screenshots or save configurations
- View the product in AR (if device supports it)

### Example Products
- **Car Customizer**: Change paint color, wheels, interior
- **Furniture Arranger**: Modify materials, dimensions, colors
- **Sneaker Designer**: Customize colors, patterns, materials
- **Watch Configurator**: Change strap, face, case materials

---

## 🎨 Features

###Core Features (MVP)
1. **3D Model Loading & Display**
   - Load GLTF/GLB model
   - Smooth camera controls (OrbitControls)
   - Proper lighting setup
   - Shadow rendering

2. **Material Customization**
   - Change colors of different parts
   - Switch between material presets (matte, glossy, metallic)
   - Real-time preview of changes

3. **UI Controls**
   - Color pickers for each customizable part
   - Material selection dropdown
   - Reset to default button
   - Part visibility toggles

4. **Camera Presets**
   - Front, back, side, top views
   - Smooth camera animations between presets

### Advanced Features
5. **Texture Customization**
   - Upload custom textures
   - Pattern selection
   - UV mapping for complex surfaces

6. **Part Swapping**
   - Switch between different model variants
   - Mix and match parts

7. **Screenshot Capture**
   - High-resolution renders
   - White background mode
   - Download as PNG

8. **AR View (WebXR)**
   - View product in your space
   - Scale and position in AR

9. **Configuration Saving**
   - Save current configuration to localStorage
   - Load previous configurations
   - Share configuration via URL parameters

10. **Animations**
    - Product rotation animation toggle
    - Exploded view animation
    - Part highlight on hover

---

## 🏗️ Architecture

```
product-configurator/
├── public/
│   ├── index.html
│   ├── models/
│   │   ├── product.glb
│   │   └── parts/
│   ├── textures/
│   └── environments/
├── src/
│   ├── main.js
│   ├── scene/
│   │   ├── SceneManager.js
│   │   ├── LightingSetup.js
│   │   └── EnvironmentSetup.js
│   ├── model/
│   │   ├── ModelLoader.js
│   │   ├── MaterialManager.js
│   │   └── PartManager.js
│   ├── camera/
│   │   ├── CameraManager.js
│   │   └── CameraPresets.js
│   ├── ui/
│   │   ├── UIManager.js
│   │   ├── ColorPicker.js
│   │   ├── MaterialSelector.js
│   │   └── PartSelector.js
│   ├── utils/
│   │   ├── Screenshot.js
│   │   ├── ConfigStorage.js
│   │   └── URLParams.js
│   └── ar/
│       └── ARManager.js
├── assets/
│   └── icons/
├── package.json
└── README.md
```

---

## 💻 Implementation Guide

### 1. Setup Scene

```javascript
// SceneManager.js
export class SceneManager {
  constructor(container) {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.outputEncoding = THREE.sRGBEncoding;

    container.appendChild(this.renderer.domElement);

    this.camera.position.set(3, 2, 4);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
  }

  setupLights() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambient);

    const directional = new THREE.DirectionalLight(0xffffff, 1);
    directional.position.set(5, 10, 5);
    directional.castShadow = true;
    directional.shadow.mapSize.set(2048, 2048);
    this.scene.add(directional);
  }

  render() {
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
```

### 2. Model Loading

```javascript
// ModelLoader.js
export class ModelLoader {
  constructor(scene) {
    this.scene = scene;
    this.loader = new GLTFLoader();
    this.model = null;
    this.parts = new Map();
  }

  async load(url) {
    return new Promise((resolve, reject) => {
      this.loader.load(
        url,
        (gltf) => {
          this.model = gltf.scene;

          // Find customizable parts
          this.model.traverse((child) => {
            if (child.isMesh && child.userData.customizable) {
              this.parts.set(child.userData.partName, child);
            }

            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          this.scene.add(this.model);
          resolve(this.model);
        },
        (progress) => {
          console.log((progress.loaded / progress.total * 100) + '%');
        },
        reject
      );
    });
  }

  getPart(partName) {
    return this.parts.get(partName);
  }

  getAllParts() {
    return Array.from(this.parts.entries());
  }
}
```

### 3. Material Manager

```javascript
// MaterialManager.js
export class MaterialManager {
  constructor() {
    this.materials = new Map();
  }

  updateColor(mesh, color) {
    if (!mesh.material) return;

    // Store original material if not stored
    if (!this.materials.has(mesh.uuid)) {
      this.materials.set(mesh.uuid, mesh.material.clone());
    }

    mesh.material.color.set(color);
    mesh.material.needsUpdate = true;
  }

  updateMaterial(mesh, preset) {
    const presets = {
      matte: { roughness: 0.9, metalness: 0.0 },
      glossy: { roughness: 0.2, metalness: 0.0 },
      metallic: { roughness: 0.3, metalness: 1.0 },
      chrome: { roughness: 0.1, metalness: 1.0 }
    };

    if (presets[preset]) {
      Object.assign(mesh.material, presets[preset]);
      mesh.material.needsUpdate = true;
    }
  }

  reset(mesh) {
    const originalMaterial = this.materials.get(mesh.uuid);
    if (originalMaterial) {
      mesh.material = originalMaterial.clone();
    }
  }
}
```

### 4. Camera Presets

```javascript
// CameraPresets.js
export class CameraPresets {
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;

    this.presets = {
      front: { position: [0, 1, 4], target: [0, 1, 0] },
      back: { position: [0, 1, -4], target: [0, 1, 0] },
      left: { position: [-4, 1, 0], target: [0, 1, 0] },
      right: { position: [4, 1, 0], target: [0, 1, 0] },
      top: { position: [0, 5, 0], target: [0, 0, 0] },
      angle: { position: [3, 2, 3], target: [0, 1, 0] }
    };
  }

  moveTo(presetName, duration = 1) {
    const preset = this.presets[presetName];
    if (!preset) return;

    const startPos = this.camera.position.clone();
    const startTarget = this.controls.target.clone();
    const endPos = new THREE.Vector3(...preset.position);
    const endTarget = new THREE.Vector3(...preset.target);

    gsap.to(this.camera.position, {
      x: endPos.x,
      y: endPos.y,
      z: endPos.z,
      duration,
      ease: 'power2.inOut'
    });

    gsap.to(this.controls.target, {
      x: endTarget.x,
      y: endTarget.y,
      z: endTarget.z,
      duration,
      ease: 'power2.inOut'
    });
  }
}
```

---

## 🎨 UI Design

```html
<!-- Example UI Structure -->
<div class="configurator">
  <div class="canvas-container">
    <!-- Three.js canvas here -->
  </div>

  <div class="controls-panel">
    <h2>Customize Your Product</h2>

    <!-- Color Section -->
    <div class="section">
      <h3>Colors</h3>
      <div class="part-controls" data-part="body">
        <label>Body Color</label>
        <input type="color" id="bodyColor" />
      </div>
      <div class="part-controls" data-part="trim">
        <label>Trim Color</label>
        <input type="color" id="trimColor" />
      </div>
    </div>

    <!-- Material Section -->
    <div class="section">
      <h3>Material</h3>
      <select id="materialSelect">
        <option value="matte">Matte</option>
        <option value="glossy">Glossy</option>
        <option value="metallic">Metallic</option>
        <option value="chrome">Chrome</option>
      </select>
    </div>

    <!-- Camera Presets -->
    <div class="section">
      <h3>View</h3>
      <div class="view-buttons">
        <button data-view="front">Front</button>
        <button data-view="back">Back</button>
        <button data-view="left">Left</button>
        <button data-view="right">Right</button>
        <button data-view="top">Top</button>
      </div>
    </div>

    <!-- Actions -->
    <div class="section">
      <button id="screenshot">📸 Take Screenshot</button>
      <button id="reset">🔄 Reset</button>
      <button id="share">🔗 Share</button>
    </div>
  </div>
</div>
```

---

## 🚀 Getting Started

1. **Setup Project**
```bash
npm install three gsap dat.gui
```

2. **Create HTML Structure**
3. **Implement SceneManager**
4. **Add Model Loading**
5. **Implement Material Manager**
6. **Build UI Controls**
7. **Add Camera Presets**
8. **Implement Screenshot Feature**
9. **Add Configuration Saving**
10. **Polish and Optimize**

---

## 📊 Success Criteria

- [ ] 3D model loads and displays correctly
- [ ] Smooth camera controls
- [ ] Real-time color customization
- [ ] Material preset switching
- [ ] Camera preset animations
- [ ] Screenshot capture works
- [ ] Configuration save/load
- [ ] Mobile responsive
- [ ] Performance optimized (60fps)
- [ ] Clean, intuitive UI

---

## 🎯 Extension Ideas

- Multi-product support
- Price calculation based on options
- Social sharing with images
- Configuration gallery
- Undo/redo functionality
- Comparison mode (side-by-side)
- Export to PDF/3D formats
- Integration with e-commerce

---

## 📚 Resources

- [Three.js GLTF Loader](https://threejs.org/docs/#examples/en/loaders/GLTFLoader)
- [Free 3D Models](https://sketchfab.com/features/gltf)
- [GSAP Animation](https://greensock.com/gsap/)
- [WebXR for AR](https://immersiveweb.dev/)
