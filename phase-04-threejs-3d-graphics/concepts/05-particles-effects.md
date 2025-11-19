# Particle Systems & Post-Processing

## 🎯 What You'll Learn

- Creating particle systems with Points
- Custom particle shaders
- Post-processing effects
- EffectComposer and passes
- Bloom, DOF, SSAO effects

---

## 1. Basic Particle System

```javascript
// Create geometry for particles
const particlesGeometry = new THREE.BufferGeometry();
const count = 5000;

const positions = new Float32Array(count * 3);
const colors = new Float32Array(count * 3);

for (let i = 0; i < count * 3; i++) {
  positions[i] = (Math.random() - 0.5) * 10;
  colors[i] = Math.random();
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

// Material
const particlesMaterial = new THREE.PointsMaterial({
  size: 0.1,
  sizeAttenuation: true,
  transparent: true,
  alphaMap: texture,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexColors: true
});

// Create particles
const particles = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particles);

// Animate
function animate() {
  particles.rotation.y += 0.001;
}
```

---

## 2. Post-Processing Setup

```javascript
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// Create composer
const composer = new EffectComposer(renderer);

// Add render pass
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

// Add bloom
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  1.5,  // strength
  0.4,  // radius
  0.85  // threshold
);
composer.addPass(bloomPass);

// Render with composer instead of renderer
function animate() {
  composer.render();
}
```

---

## 3. Common Passes

```javascript
// Bloom
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// SSAO (Ambient Occlusion)
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';

// DOF (Depth of Field)
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';

// Outline
import { OutlinePass } from 'three/addons/postprocessing/OutlinePass.js';

// Film Grain
import { FilmPass } from 'three/addons/postprocessing/FilmPass.js';

// Glitch
import { GlitchPass } from 'three/addons/postprocessing/GlitchPass.js';
```

---

## 🎯 Key Takeaways

1. **Particles**: Use Points for thousands of particles efficiently
2. **Blending**: AdditiveBlending for glow effects
3. **Post-Processing**: Apply effects after rendering
4. **Performance**: Limit particle count, use textures wisely

---

## 📚 Resources

- [Three.js Post-processing Examples](https://threejs.org/examples/?q=post)
