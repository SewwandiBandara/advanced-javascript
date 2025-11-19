# Phase 4: 3D Web Graphics with Three.js

**Duration**: Weeks 7-9 (3 weeks)
**Level**: Advanced
**Prerequisites**: Phases 1-3 completed

---

## 🎯 Learning Objectives

By the end of this phase, you will be able to:

- Set up and configure Three.js scenes, cameras, and renderers
- Create and manipulate 3D geometries, materials, and meshes
- Implement realistic lighting systems and shadows
- Work with textures and PBR (Physically Based Rendering) materials
- Write custom shaders using GLSL
- Build interactive particle systems
- Load and optimize 3D models (GLTF, FBX)
- Integrate physics engines for realistic simulations
- Implement raycasting for 3D object interaction
- Optimize 3D performance with LOD, instancing, and frustum culling
- Create VR/AR experiences with WebXR
- Build production-ready 3D web applications

---

## 📚 Module Structure

### **Concepts** (7 comprehensive guides)

1. **[Three.js Fundamentals](./concepts/01-threejs-fundamentals.md)**
   - Scene, camera, renderer architecture
   - Animation loop and requestAnimationFrame
   - Basic geometries and meshes
   - Coordinate systems and transformations
   - OrbitControls and camera movement

2. **[Geometries, Materials & Lighting](./concepts/02-geometries-materials-lighting.md)**
   - Built-in geometries (Box, Sphere, Plane, etc.)
   - Custom geometries with BufferGeometry
   - Material types (Basic, Standard, Physical, etc.)
   - Lighting systems (Ambient, Directional, Point, Spot, Hemisphere)
   - Shadows and shadow mapping

3. **[Textures & PBR Workflow](./concepts/03-textures-pbr.md)**
   - Texture loading and mapping
   - UV mapping and coordinates
   - PBR material workflow
   - Normal maps, roughness, metalness
   - Environment maps and HDR lighting
   - Texture optimization techniques

4. **[Custom Shaders & GLSL](./concepts/04-shaders-glsl.md)**
   - GLSL syntax and structure
   - Vertex and fragment shaders
   - Uniforms, attributes, and varyings
   - ShaderMaterial and RawShaderMaterial
   - Common shader patterns and effects
   - Shader debugging techniques

5. **[Particle Systems & Effects](./concepts/05-particles-effects.md)**
   - Points and PointsMaterial
   - BufferGeometry for particles
   - Custom particle shaders
   - Post-processing effects
   - EffectComposer and passes
   - Bloom, depth of field, SSAO

6. **[3D Model Loading & Physics](./concepts/06-models-physics.md)**
   - GLTF/GLB format and loading
   - FBX and other formats
   - Animations and skinned meshes
   - Cannon.js physics integration
   - Rapier physics engine
   - Collision detection and raycasting

7. **[Performance Optimization & WebXR](./concepts/07-optimization-webxr.md)**
   - Performance profiling and monitoring
   - Level of Detail (LOD)
   - Instanced rendering
   - Frustum culling and occlusion
   - Texture and geometry optimization
   - WebXR for VR/AR experiences
   - Progressive enhancement strategies

### **Examples** (Hands-on demonstrations)

Each concept includes working code examples:

- `examples/01-basic-scene/` - First Three.js scene with spinning cube
- `examples/02-materials-showcase/` - Interactive material gallery
- `examples/03-lighting-demo/` - Dynamic lighting systems
- `examples/04-texture-mapping/` - PBR material workflow
- `examples/05-custom-shader/` - Animated wave shader
- `examples/06-particle-system/` - Interactive particle effects
- `examples/07-model-viewer/` - GLTF model loading and display
- `examples/08-physics-simulation/` - Physics-based interactions
- `examples/09-raycasting/` - 3D object picking
- `examples/10-post-processing/` - Visual effects pipeline

### **Exercises** (Progressive challenges)

- Exercise 1: Build a solar system with orbiting planets
- Exercise 2: Create a material showcase with PBR workflow
- Exercise 3: Implement a particle-based fire effect
- Exercise 4: Build an interactive 3D gallery
- Exercise 5: Create a physics-based marble maze
- Exercise 6: Implement a custom shader effect

### **Projects** (Portfolio-worthy applications)

#### **Project 4: Interactive 3D Product Configurator**
Build a fully-featured product configurator where users can:
- Customize colors, materials, and textures in real-time
- Rotate and zoom to inspect the product from all angles
- Switch between different product variants
- View in AR on supported devices
- Export configurations or capture screenshots

Example products:
- Car customizer (color, wheels, interior)
- Furniture arranger (materials, dimensions)
- Sneaker designer (colors, patterns, materials)

**Tech Stack**: Three.js, dat.GUI, GLTF models, PBR materials, Raycasting

#### **Project 5: Immersive 3D Portfolio Website**
Create a stunning portfolio website featuring:
- 3D scene navigation with smooth transitions
- Interactive project showcases in 3D space
- Particle effects and custom shaders
- Scroll-based animations
- Mobile-optimized with fallbacks
- WebGL performance optimization

**Tech Stack**: Three.js, GSAP, ScrollTrigger, Custom shaders, Post-processing

---

## 🗓️ Learning Path (3 Weeks)

### **Week 7: Three.js Fundamentals & Core Concepts**

**Days 1-2: Getting Started**
- Set up Three.js development environment
- Understand scene, camera, renderer architecture
- Create basic geometries and apply materials
- Implement animation loops
- Add OrbitControls for camera interaction

**Days 3-4: Materials & Lighting**
- Explore different material types
- Set up lighting systems
- Implement shadows
- Understand PBR workflow basics
- Texture loading and mapping

**Days 5-7: Textures & Advanced Materials**
- Work with texture maps (diffuse, normal, roughness, metalness)
- Create realistic PBR materials
- Use environment maps
- Optimize texture loading
- Start Project 4 foundation (scene setup, model loading)

### **Week 8: Advanced Techniques & Shaders**

**Days 8-10: Custom Shaders**
- Learn GLSL basics
- Write vertex and fragment shaders
- Create animated effects
- Implement custom materials
- Debug shader code

**Days 11-13: Particle Systems & Effects**
- Build particle systems
- Custom particle shaders
- Post-processing pipeline
- Add bloom, depth of field effects
- Continue Project 4 (add material customization)

**Day 14: Mid-Phase Review**
- Review concepts covered
- Optimize existing code
- Prepare for advanced topics

### **Week 9: Production & Optimization**

**Days 15-17: 3D Models & Physics**
- Load GLTF/GLB models
- Work with animations
- Integrate physics engine (Cannon.js)
- Implement raycasting for interactions
- Complete Project 4 (add interactions, AR support)

**Days 18-19: Performance & Optimization**
- Profile and optimize performance
- Implement LOD systems
- Use instanced rendering
- Texture and geometry optimization
- WebXR basics

**Days 20-21: Final Projects**
- Complete Project 4: Product Configurator
- Start Project 5: 3D Portfolio Website
- Polish and optimize both projects
- Add mobile support and fallbacks

---

## 🛠️ Tools & Libraries

### **Core Technologies**
- [Three.js](https://threejs.org/) - 3D graphics library
- [WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API) - Web Graphics Library
- [GLSL](https://www.khronos.org/opengl/wiki/OpenGL_Shading_Language) - OpenGL Shading Language

### **Additional Libraries**
- [dat.GUI](https://github.com/dataarts/dat.gui) - Lightweight GUI for parameter tweaking
- [lil-gui](https://lil-gui.georgealways.com/) - Modern alternative to dat.GUI
- [Cannon.js](https://github.com/schteppe/cannon.js) - Physics engine
- [Rapier](https://rapier.rs/) - Fast physics engine
- [GLTF Loader](https://threejs.org/docs/#examples/en/loaders/GLTFLoader) - 3D model loading
- [Post-processing](https://threejs.org/docs/#examples/en/postprocessing/EffectComposer) - Visual effects

### **Development Tools**
- [Three.js Editor](https://threejs.org/editor/) - Visual scene editor
- [Spector.js](https://spectorjs.xyz/) - WebGL debugging
- [gltf.report](https://gltf.report/) - GLTF validation
- [Blender](https://www.blender.org/) - 3D modeling software
- [glTF Sample Models](https://github.com/KhronosGroup/glTF-Sample-Models) - Test models

### **Asset Resources**
- [Poly Haven](https://polyhaven.com/) - Free HDRIs, textures, models
- [Sketchfab](https://sketchfab.com/) - 3D model marketplace
- [Quixel Megascans](https://quixel.com/megascans) - High-quality assets
- [CC0 Textures](https://cc0textures.com/) - Free PBR textures

---

## 🎓 Prerequisites Knowledge

Before starting this phase, you should be comfortable with:

- **JavaScript ES6+**: Classes, modules, async/await
- **DOM Manipulation**: Event handling, canvas API basics
- **Math Fundamentals**: Vectors, matrices, trigonometry basics
- **Phases 1-3**: Advanced JS, DOM APIs, CSS animations

### Recommended Math Review
- 3D coordinate systems (X, Y, Z axes)
- Vector operations (addition, subtraction, dot product, cross product)
- Matrix transformations (translation, rotation, scale)
- Trigonometry (sin, cos, tan for animations)

---

## 📁 Project Structure

```
phase-04-threejs-3d-graphics/
├── README.md
├── concepts/
│   ├── 01-threejs-fundamentals.md
│   ├── 02-geometries-materials-lighting.md
│   ├── 03-textures-pbr.md
│   ├── 04-shaders-glsl.md
│   ├── 05-particles-effects.md
│   ├── 06-models-physics.md
│   └── 07-optimization-webxr.md
├── examples/
│   ├── 01-basic-scene/
│   ├── 02-materials-showcase/
│   ├── 03-lighting-demo/
│   ├── 04-texture-mapping/
│   ├── 05-custom-shader/
│   ├── 06-particle-system/
│   ├── 07-model-viewer/
│   ├── 08-physics-simulation/
│   ├── 09-raycasting/
│   └── 10-post-processing/
├── exercises/
│   ├── 01-solar-system.md
│   ├── 02-material-showcase.md
│   ├── 03-particle-fire.md
│   ├── 04-3d-gallery.md
│   ├── 05-marble-maze.md
│   └── 06-custom-shader.md
├── projects/
│   ├── product-configurator/
│   │   ├── README.md
│   │   ├── public/
│   │   ├── src/
│   │   └── assets/
│   └── 3d-portfolio/
│       ├── README.md
│       ├── public/
│       ├── src/
│       └── assets/
└── resources/
    └── README.md
```

---

## 🚀 Getting Started

### 1. Install Three.js

```bash
# Using npm
npm install three

# Using CDN (for quick prototyping)
<script type="importmap">
  {
    "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
      "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
    }
  }
</script>
```

### 2. Create Your First Scene

```javascript
import * as THREE from 'three';

// Scene
const scene = new THREE.Scene();

// Camera
const camera = new THREE.PerspectiveCamera(
  75, // Field of view
  window.innerWidth / window.innerHeight, // Aspect ratio
  0.1, // Near clipping plane
  1000 // Far clipping plane
);
camera.position.z = 5;

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Create a cube
const geometry = new THREE.BoxGeometry();
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

// Animation loop
function animate() {
  requestAnimationFrame(animate);

  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;

  renderer.render(scene, camera);
}

animate();
```

### 3. Start with Fundamentals

Begin with the first concept guide: [Three.js Fundamentals](./concepts/01-threejs-fundamentals.md)

---

## 📊 Success Criteria

By the end of Phase 4, you should be able to:

- [ ] Set up Three.js scenes from scratch
- [ ] Create and manipulate 3D objects with various geometries and materials
- [ ] Implement realistic lighting and shadows
- [ ] Work with textures and create PBR materials
- [ ] Write custom GLSL shaders for unique effects
- [ ] Build interactive particle systems
- [ ] Load and display 3D models
- [ ] Integrate physics for realistic interactions
- [ ] Implement raycasting for object picking
- [ ] Optimize 3D scenes for performance
- [ ] Build a fully functional 3D product configurator
- [ ] Create an immersive 3D portfolio website
- [ ] Deploy 3D web applications to production

---

## 🎯 Assessment Projects

### **Project 4: Interactive 3D Product Configurator**
**Evaluation Criteria:**
- Model loading and rendering
- Real-time customization (colors, materials, parts)
- Smooth camera controls
- Raycasting for interactions
- Mobile responsiveness
- Performance optimization
- Code quality and organization

### **Project 5: Immersive 3D Portfolio Website**
**Evaluation Criteria:**
- Creative 3D scene design
- Smooth transitions and animations
- Custom shaders or particle effects
- Scroll-based interactions
- Performance on various devices
- Fallback for non-WebGL browsers
- Overall user experience

---

## 💡 Tips for Success

1. **Start Simple**: Begin with basic geometries before moving to complex models
2. **Experiment Often**: Three.js is visual - play with parameters to understand effects
3. **Use Debug Tools**: dat.GUI, Stats.js, and browser DevTools are essential
4. **Optimize Early**: Keep performance in mind from the start
5. **Study Examples**: Learn from Three.js official examples and community
6. **Master the Camera**: Understanding camera controls is crucial for good UX
7. **Learn GLSL Gradually**: Shaders are powerful but take time to master
8. **Think in 3D**: Practice visualizing 3D space and transformations
9. **Test on Devices**: Performance varies greatly between desktop and mobile
10. **Build Portfolio Pieces**: Create visually impressive projects to showcase

---

## 🔗 Quick Links

- [Three.js Official Documentation](https://threejs.org/docs/)
- [Three.js Examples](https://threejs.org/examples/)
- [Three.js Journey](https://threejs-journey.com/) - Excellent course
- [Discover Three.js](https://discoverthreejs.com/) - Free book
- [Three.js Fundamentals](https://threejsfundamentals.org/)
- [WebGL Fundamentals](https://webglfundamentals.org/)
- [The Book of Shaders](https://thebookofshaders.com/)
- [Shader School](https://github.com/stackgl/shader-school)

---

## 🏆 What's Next?

After completing Phase 4, you'll be ready for:

- **Phase 5**: WebGL & Custom Shaders (Advanced shader programming)
- **Phase 6**: Web-Based Game Development
- Freelance 3D web development
- Interactive product visualization
- Immersive marketing experiences
- WebXR applications

---

## 🤝 Community & Support

- [Three.js Discourse](https://discourse.threejs.org/) - Official forum
- [Three.js Discord](https://discord.gg/56GBJwAnUS) - Community chat
- [r/threejs](https://www.reddit.com/r/threejs/) - Reddit community
- [Stack Overflow](https://stackoverflow.com/questions/tagged/three.js) - Q&A

---

**Ready to dive into 3D web graphics? Let's begin!** 🚀

Start with: [01 - Three.js Fundamentals](./concepts/01-threejs-fundamentals.md)
