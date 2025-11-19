# Project 5: Immersive 3D Portfolio Website

Create a stunning portfolio website featuring 3D scenes, smooth transitions, and scroll-based animations.

---

## 🎯 Project Overview

Build an immersive portfolio website that showcases your work in a 3D environment with:
- Interactive 3D scene navigation
- Scroll-triggered animations
- Project showcases in 3D space
- Particle effects and custom shaders
- Smooth page transitions
- Mobile-optimized with fallbacks

---

## 🎨 Features

### Core Features (MVP)
1. **Hero Section**
   - 3D animated logo/name
   - Particle background
   - Smooth scroll indicator

2. **About Section**
   - Floating 3D elements
   - Parallax effects
   - Text reveal animations

3. **Projects Gallery**
   - 3D cards in space
   - Click to view details
   - Smooth camera transitions

4. **Skills Section**
   - 3D skill visualization
   - Interactive elements
   - Progress animations

5. **Contact Section**
   - 3D contact form
   - Animated send button
   - Social links with hover effects

### Advanced Features
6. **Custom Shaders**
   - Background effects
   - Text animations
   - Transitions

7. **Post-Processing**
   - Bloom effects
   - Depth of field
   - Color grading

8. **Physics Interactions**
   - Clickable objects
   - Draggable elements

9. **Sound Design**
   - Ambient background
   - Interaction sounds

10. **Performance**
    - Adaptive quality
    - Lazy loading
    - Smooth 60fps

---

## 🏗️ Architecture

```
3d-portfolio/
├── public/
│   ├── index.html
│   ├── models/
│   ├── textures/
│   ├── sounds/
│   └── images/
├── src/
│   ├── main.js
│   ├── scenes/
│   │   ├── HeroScene.js
│   │   ├── AboutScene.js
│   │   ├── ProjectsScene.js
│   │   ├── SkillsScene.js
│   │   └── ContactScene.js
│   ├── components/
│   │   ├── ParticleSystem.js
│   │   ├── Text3D.js
│   │   ├── ProjectCard.js
│   │   └── SkillBall.js
│   ├── shaders/
│   │   ├── background.vert
│   │   ├── background.frag
│   │   ├── transition.vert
│   │   └── transition.frag
│   ├── effects/
│   │   ├── PostProcessing.js
│   │   └── Transitions.js
│   ├── utils/
│   │   ├── ScrollManager.js
│   │   ├── AssetLoader.js
│   │   └── PerformanceMonitor.js
│   └── config/
│       ├── projects.js
│       ├── skills.js
│       └── theme.js
└── package.json
```

---

## 💻 Implementation Guide

### 1. Hero Scene with Particles

```javascript
// HeroScene.js
export class HeroScene {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    this.createParticles();
    this.create3DText();
  }

  createParticles() {
    const geometry = new THREE.BufferGeometry();
    const count = 5000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 20;
      colors[i] = Math.random();
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.05,
      sizeAttenuation: true,
      transparent: true,
      alphaMap: new THREE.TextureLoader().load('/textures/particle.png'),
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  create3DText() {
    const loader = new FontLoader();
    loader.load('/fonts/helvetiker_regular.typeface.json', (font) => {
      const textGeometry = new TextGeometry('Your Name', {
        font: font,
        size: 0.5,
        height: 0.2,
        curveSegments: 12
      });

      textGeometry.center();

      const material = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.7,
        roughness: 0.3
      });

      this.text = new THREE.Mesh(textGeometry, material);
      this.scene.add(this.text);
    });
  }

  update(time) {
    if (this.particles) {
      this.particles.rotation.y = time * 0.05;
    }

    if (this.text) {
      this.text.rotation.y = Math.sin(time) * 0.1;
    }
  }
}
```

### 2. Scroll-Based Scene Manager

```javascript
// ScrollManager.js
export class ScrollManager {
  constructor(scenes, camera) {
    this.scenes = scenes;
    this.camera = camera;
    this.currentSection = 0;

    this.setupScrollListener();
  }

  setupScrollListener() {
    let ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          this.handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    });
  }

  handleScroll() {
    const scrollPercent = window.scrollY / (document.body.scrollHeight - window.innerHeight);
    const sectionIndex = Math.floor(scrollPercent * this.scenes.length);

    if (sectionIndex !== this.currentSection) {
      this.transitionToSection(sectionIndex);
      this.currentSection = sectionIndex;
    }

    // Update current scene based on scroll position within section
    const sectionProgress = (scrollPercent * this.scenes.length) % 1;
    if (this.scenes[sectionIndex]) {
      this.scenes[sectionIndex].updateScroll(sectionProgress);
    }
  }

  transitionToSection(index) {
    const targetPosition = this.scenes[index].cameraPosition;

    gsap.to(this.camera.position, {
      x: targetPosition.x,
      y: targetPosition.y,
      z: targetPosition.z,
      duration: 1.5,
      ease: 'power2.inOut'
    });
  }
}
```

### 3. Project Card Component

```javascript
// ProjectCard.js
export class ProjectCard {
  constructor(project, position) {
    this.project = project;
    this.position = position;

    this.createCard();
  }

  createCard() {
    // Card geometry
    const geometry = new THREE.BoxGeometry(2, 1.2, 0.1);
    const material = new THREE.MeshStandardMaterial({
      color: 0x333333,
      roughness: 0.4,
      metalness: 0.6
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);
    this.mesh.userData = { project: this.project, interactive: true };

    // Add thumbnail texture
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(this.project.thumbnail, (texture) => {
      const imageMaterial = new THREE.MeshBasicMaterial({ map: texture });
      const imagePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.8, 1, 1),
        imageMaterial
      );
      imagePlane.position.z = 0.06;
      this.mesh.add(imagePlane);
    });

    // Add glow on hover
    this.createGlowEffect();
  }

  createGlowEffect() {
    const glowGeometry = new THREE.BoxGeometry(2.1, 1.3, 0.15);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0
    });

    this.glow = new THREE.Mesh(glowGeometry, glowMaterial);
    this.mesh.add(this.glow);
  }

  onHover() {
    gsap.to(this.glow.material, {
      opacity: 0.3,
      duration: 0.3
    });

    gsap.to(this.mesh.position, {
      z: this.position.z + 0.2,
      duration: 0.3
    });
  }

  onHoverOut() {
    gsap.to(this.glow.material, {
      opacity: 0,
      duration: 0.3
    });

    gsap.to(this.mesh.position, {
      z: this.position.z,
      duration: 0.3
    });
  }

  getMesh() {
    return this.mesh;
  }
}
```

### 4. Custom Shader Background

```javascript
// Background shader
const backgroundMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uColorA: { value: new THREE.Color(0x667eea) },
    uColorB: { value: new THREE.Color(0x764ba2) }
  },

  vertexShader: `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;

      // Animated gradient
      float mixValue = sin(uv.x * 2.0 + uTime) * 0.5 + 0.5;
      mixValue += sin(uv.y * 3.0 + uTime * 0.5) * 0.25;

      vec3 color = mix(uColorA, uColorB, mixValue);

      gl_FragColor = vec4(color, 1.0);
    }
  `,

  side: THREE.DoubleSide
});

// Apply to background plane
const backgroundPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  backgroundMaterial
);
backgroundPlane.position.z = -5;
scene.add(backgroundPlane);

// Update in animation loop
function animate() {
  backgroundMaterial.uniforms.uTime.value += 0.01;
}
```

---

## 🎨 Section Breakdown

### 1. Hero (0-100vh)
- Large 3D text with name
- Particle system background
- Scroll down indicator
- Subtle camera movement on mouse move

### 2. About (100-200vh)
- Floating geometric shapes
- Text reveals on scroll
- Parallax background layers
- Profile picture in 3D frame

### 3. Projects (200-400vh)
- Grid of 3D project cards
- Click to expand with details
- Smooth transitions
- Filter/sort options

### 4. Skills (400-500vh)
- 3D skill orbs
- Interactive hover effects
- Progress bars as 3D elements
- Grouped by category

### 5. Contact (500-600vh)
- 3D contact form
- Animated submission
- Social media links as 3D icons
- Thank you animation

---

## 🚀 Getting Started

1. **Setup**
```bash
npm install three gsap @types/three
npm install --save-dev vite
```

2. **Project Structure**
3. **Implement Core Scenes**
4. **Add Scroll System**
5. **Create Components**
6. **Add Interactions**
7. **Implement Shaders**
8. **Add Post-Processing**
9. **Optimize Performance**
10. **Polish & Deploy**

---

## 📊 Success Criteria

- [ ] Smooth 60fps performance
- [ ] All scenes implemented
- [ ] Scroll-based navigation works
- [ ] Interactive project cards
- [ ] Custom shaders applied
- [ ] Mobile responsive with fallbacks
- [ ] Loading screen
- [ ] SEO optimized
- [ ] Accessible (keyboard navigation)
- [ ] Cross-browser compatible

---

## 🎯 Extension Ideas

- Blog section with 3D previews
- Dark/light mode toggle
- Multiple language support
- Analytics integration
- CMS integration
- Easter eggs
- Mini-games
- Sound design

---

## 📚 Resources

- [Three.js Examples](https://threejs.org/examples/)
- [GSAP ScrollTrigger](https://greensock.com/scrolltrigger/)
- [Awwwards](https://www.awwwards.com/) - inspiration
- [Codrops](https://tympanus.net/codrops/) - tutorials
