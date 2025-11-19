# Project 6: Creative WebGL Experience

Build an immersive, interactive WebGL experience using custom shaders. Choose one of three project options: Particle System, Fluid Simulation, or Generative Art Gallery.

## 🎯 Learning Objectives

- Master custom shader development from scratch
- Implement real-time GPU-based effects
- Optimize WebGL performance for smooth 60fps
- Create artistic, portfolio-worthy web experiences
- Handle user interaction in shader-based systems

---

## 📋 Project Options

### Option A: Interactive Particle System

Create a GPU-accelerated particle system with custom physics and visual effects.

**Features:**
- 100,000+ particles running at 60fps
- Mouse/touch interaction (attraction/repulsion)
- Multiple force fields and behaviors
- Particle trails and motion blur
- Color gradients based on velocity
- Audio reactivity (optional)

**Shaders:**
- Compute shader for particle physics (or transform feedback)
- Vertex shader for particle positioning
- Fragment shader for particle rendering with additive blending

---

### Option B: Real-Time Fluid Simulation

Build a 2D fluid simulation with visual effects using WebGL shaders.

**Features:**
- Mouse-driven fluid dynamics
- Color diffusion and advection
- Vorticity confinement
- Multiple visualization modes (velocity field, pressure, divergence)
- Obstacle interaction
- Adjustable viscosity and parameters

**Shaders:**
- Advection shader
- Divergence shader
- Pressure solver (Jacobi iteration)
- Gradient subtraction shader
- Visualization shaders

---

### Option C: Generative Art Gallery

Create an interactive gallery of procedural shader art pieces.

**Features:**
- 5+ unique shader artworks
- Smooth transitions between pieces
- Time-based animations
- Mouse-reactive effects
- Parameter controls for each piece
- Screenshot/export functionality

**Shader Techniques:**
- Domain repetition and symmetry
- Fractal patterns (Mandelbrot, Julia)
- Voronoi and cellular noise
- Ray marching SDFs
- Color palettes and gradients

---

## 🏗️ Project Architecture

### File Structure

```
creative-webgl/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── main.js
│   ├── WebGLApp.js
│   ├── ShaderManager.js
│   ├── controls.js
│   └── utils.js
├── shaders/
│   ├── vertex/
│   │   ├── particle.vert
│   │   ├── quad.vert
│   │   └── transform.vert
│   └── fragment/
│       ├── particle.frag
│       ├── fluid-advection.frag
│       ├── fluid-divergence.frag
│       ├── fluid-pressure.frag
│       ├── art-mandelbrot.frag
│       ├── art-plasma.frag
│       └── art-voronoi.frag
└── assets/
    └── textures/
```

---

## 💻 Implementation Guide

### Core WebGL Setup

**WebGLApp.js**
```javascript
class WebGLApp {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: false
    });

    if (!this.gl) {
      throw new Error('WebGL 2 not supported');
    }

    this.programs = new Map();
    this.framebuffers = [];
    this.textures = new Map();

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio, 2);
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.canvas.style.width = `${window.innerWidth}px`;
    this.canvas.style.height = `${window.innerHeight}px`;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  createProgram(name, vertSource, fragSource) {
    const program = this.compileProgram(vertSource, fragSource);
    this.programs.set(name, program);
    return program;
  }

  compileProgram(vertSource, fragSource) {
    const gl = this.gl;

    const vertShader = this.compileShader(gl.VERTEX_SHADER, vertSource);
    const fragShader = this.compileShader(gl.FRAGMENT_SHADER, fragSource);

    const program = gl.createProgram();
    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error('Program link error: ' + gl.getProgramInfoLog(program));
    }

    return program;
  }

  compileShader(type, source) {
    const gl = this.gl;
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(shader);
      throw new Error('Shader compilation error: ' + info);
    }

    return shader;
  }

  createFramebuffer(width, height) {
    const gl = this.gl;

    const fbo = gl.createFramebuffer();
    const texture = gl.createTexture();

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error('Framebuffer not complete');
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    return { fbo, texture, width, height };
  }

  createDoubleFramebuffer(width, height) {
    return {
      read: this.createFramebuffer(width, height),
      write: this.createFramebuffer(width, height),
      swap() {
        const temp = this.read;
        this.read = this.write;
        this.write = temp;
      }
    };
  }
}
```

### Shader Manager

**ShaderManager.js**
```javascript
class ShaderManager {
  static async loadShader(path) {
    const response = await fetch(path);
    if (!response.ok) {
      throw new Error(`Failed to load shader: ${path}`);
    }
    return await response.text();
  }

  static async loadProgram(gl, vertPath, fragPath) {
    const [vertSource, fragSource] = await Promise.all([
      this.loadShader(vertPath),
      this.loadShader(fragPath)
    ]);

    return { vertSource, fragSource };
  }

  static getUniformLocations(gl, program, uniforms) {
    const locations = {};
    for (const uniform of uniforms) {
      locations[uniform] = gl.getUniformLocation(program, uniform);
    }
    return locations;
  }

  static getAttributeLocations(gl, program, attributes) {
    const locations = {};
    for (const attr of attributes) {
      locations[attr] = gl.getAttribLocation(program, attr);
    }
    return locations;
  }
}
```

---

## 🎨 Shader Templates

### Option A: Particle Vertex Shader

**shaders/vertex/particle.vert**
```glsl
#version 300 es

in vec2 a_particleId;

uniform sampler2D u_particleData;
uniform mat4 u_projection;
uniform float u_pointSize;

out vec4 v_color;

void main() {
  // Read particle position from texture
  vec4 data = texelFetch(u_particleData, ivec2(a_particleId), 0);
  vec2 position = data.xy;
  vec2 velocity = data.zw;

  gl_Position = u_projection * vec4(position, 0.0, 1.0);
  gl_PointSize = u_pointSize;

  // Color based on velocity
  float speed = length(velocity);
  v_color = vec4(
    0.5 + 0.5 * sin(speed * 10.0),
    0.5 + 0.5 * cos(speed * 8.0),
    1.0 - speed * 0.5,
    1.0
  );
}
```

**shaders/fragment/particle.frag**
```glsl
#version 300 es
precision highp float;

in vec4 v_color;
out vec4 fragColor;

void main() {
  // Circular particle shape
  vec2 coord = gl_PointCoord - 0.5;
  float dist = length(coord);

  if (dist > 0.5) discard;

  float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
  fragColor = v_color * alpha;
}
```

### Option B: Fluid Advection Shader

**shaders/fragment/fluid-advection.frag**
```glsl
#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_velocity;
uniform sampler2D u_source;
uniform vec2 u_texelSize;
uniform float u_dt;
uniform float u_dissipation;

void main() {
  vec2 coord = v_uv - u_dt * texture(u_velocity, v_uv).xy * u_texelSize;
  vec4 result = texture(u_source, coord);
  fragColor = u_dissipation * result;
}
```

**shaders/fragment/fluid-divergence.frag**
```glsl
#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_velocity;
uniform vec2 u_texelSize;

void main() {
  float L = texture(u_velocity, v_uv - vec2(u_texelSize.x, 0.0)).x;
  float R = texture(u_velocity, v_uv + vec2(u_texelSize.x, 0.0)).x;
  float T = texture(u_velocity, v_uv + vec2(0.0, u_texelSize.y)).y;
  float B = texture(u_velocity, v_uv - vec2(0.0, u_texelSize.y)).y;

  float div = 0.5 * (R - L + T - B);
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}
```

### Option C: Generative Art Shader

**shaders/fragment/art-mandelbrot.frag**
```glsl
#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_zoom;

vec3 palette(float t) {
  vec3 a = vec3(0.5);
  vec3 b = vec3(0.5);
  vec3 c = vec3(1.0);
  vec3 d = vec3(0.0, 0.33, 0.67);
  return a + b * cos(6.28318 * (c * t + d));
}

void main() {
  vec2 uv = (v_uv - 0.5) * 2.0;
  uv.x *= u_resolution.x / u_resolution.y;

  // Zoom and pan
  vec2 c = uv * u_zoom + u_mouse;
  c.x -= 0.5;

  vec2 z = vec2(0.0);
  int maxIter = 100;
  int iter = 0;

  for (int i = 0; i < maxIter; i++) {
    if (length(z) > 2.0) break;

    z = vec2(
      z.x * z.x - z.y * z.y + c.x,
      2.0 * z.x * z.y + c.y
    );

    iter++;
  }

  float t = float(iter) / float(maxIter);
  vec3 color = palette(t);

  // Smooth coloring
  if (iter < maxIter) {
    float log_zn = log(length(z)) / 2.0;
    float nu = log(log_zn / log(2.0)) / log(2.0);
    t = float(iter) + 1.0 - nu;
    color = palette(t / float(maxIter));
  }

  fragColor = vec4(color, 1.0);
}
```

---

## 🎮 User Controls

**controls.js**
```javascript
class Controls {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: 0, y: 0, down: false };
    this.prevMouse = { x: 0, y: 0 };
    this.velocity = { x: 0, y: 0 };

    this.setupEventListeners();
  }

  setupEventListeners() {
    // Mouse events
    this.canvas.addEventListener('mousedown', (e) => {
      this.mouse.down = true;
      this.updateMousePosition(e);
    });

    this.canvas.addEventListener('mousemove', (e) => {
      this.prevMouse.x = this.mouse.x;
      this.prevMouse.y = this.mouse.y;
      this.updateMousePosition(e);

      if (this.mouse.down) {
        this.velocity.x = this.mouse.x - this.prevMouse.x;
        this.velocity.y = this.mouse.y - this.prevMouse.y;
      }
    });

    this.canvas.addEventListener('mouseup', () => {
      this.mouse.down = false;
      this.velocity.x = 0;
      this.velocity.y = 0;
    });

    // Touch events
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.mouse.down = true;
      this.updateTouchPosition(e);
    }, { passive: false });

    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      this.prevMouse.x = this.mouse.x;
      this.prevMouse.y = this.mouse.y;
      this.updateTouchPosition(e);

      this.velocity.x = this.mouse.x - this.prevMouse.x;
      this.velocity.y = this.mouse.y - this.prevMouse.y;
    }, { passive: false });

    this.canvas.addEventListener('touchend', () => {
      this.mouse.down = false;
      this.velocity.x = 0;
      this.velocity.y = 0;
    });
  }

  updateMousePosition(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = (e.clientX - rect.left) / rect.width;
    this.mouse.y = 1.0 - (e.clientY - rect.top) / rect.height;
  }

  updateTouchPosition(e) {
    if (e.touches.length > 0) {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = (e.touches[0].clientX - rect.left) / rect.width;
      this.mouse.y = 1.0 - (e.touches[0].clientY - rect.top) / rect.height;
    }
  }

  getNormalizedMouse() {
    return {
      x: this.mouse.x * 2.0 - 1.0,
      y: this.mouse.y * 2.0 - 1.0
    };
  }
}
```

---

## 🎯 Success Criteria

### Required Features (All Options)

- [ ] WebGL 2 context with proper error handling
- [ ] Smooth 60fps performance
- [ ] Responsive canvas (adapts to window size)
- [ ] Mouse/touch interaction
- [ ] Clean, documented code
- [ ] No console errors or warnings
- [ ] Works on mobile devices

### Option A: Particle System

- [ ] 50,000+ particles rendering smoothly
- [ ] GPU-based particle physics
- [ ] Mouse attraction/repulsion forces
- [ ] Particle color based on velocity
- [ ] Additive blending for glow effect
- [ ] At least 3 different force behaviors
- [ ] UI controls for parameters

### Option B: Fluid Simulation

- [ ] Mouse-driven fluid injection
- [ ] Velocity advection working correctly
- [ ] Pressure solver (5+ Jacobi iterations)
- [ ] Divergence-free velocity field
- [ ] Color diffusion and fade
- [ ] Multiple visualization modes
- [ ] Adjustable viscosity and dissipation

### Option C: Generative Art

- [ ] 5+ unique shader artworks
- [ ] Smooth transitions between pieces
- [ ] Each piece responds to mouse
- [ ] Time-based animations
- [ ] Parameter controls (sliders/inputs)
- [ ] Screenshot/save functionality
- [ ] Gallery navigation UI

---

## 🚀 Extension Ideas

### Performance Optimizations

- Implement LOD (Level of Detail) system
- Use instanced rendering for particles
- Optimize shader branching
- Implement frustum culling
- Use half-float textures where possible

### Visual Enhancements

- Add post-processing effects (bloom, chromatic aberration)
- Implement motion blur
- Add HDR rendering
- Create custom color palettes
- Add background music synchronization

### Interaction

- Add keyboard shortcuts
- Implement preset system
- Add gyroscope support for mobile
- Create recording/playback system
- Add VR support with WebXR

### Technical

- Implement compute shaders (WebGL 2 transform feedback)
- Add performance monitoring UI
- Create shader hot-reloading
- Implement multi-pass rendering
- Add WebGL state debugging

---

## 📚 Resources

### WebGL & Shaders
- [WebGL2 Fundamentals](https://webgl2fundamentals.org/)
- [The Book of Shaders](https://thebookofshaders.com/)
- [Inigo Quilez Articles](https://iquilezles.org/articles/)
- [ShaderToy](https://www.shadertoy.com/)

### Particle Systems
- [GPU Gems: Particle Systems](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-23-high-speed-screen-particles)
- [WebGL Particle System Tutorial](https://webglfundamentals.org/webgl/lessons/webgl-points.html)

### Fluid Simulation
- [Real-Time Fluid Dynamics for Games](https://www.dgp.toronto.edu/public_user/stam/reality/Research/pdf/GDC03.pdf) (Jos Stam)
- [GPU Gems: Fast Fluid Dynamics](https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu)

### Generative Art
- [Shadertoy Tutorials](https://inspirnathan.com/posts/47-shadertoy-tutorial-part-1/)
- [Procedural Patterns](https://thebookofshaders.com/09/)
- [Creative Coding](https://www.creativecodingclub.com/)

---

## 💡 Tips

1. **Start Simple**: Begin with a basic working shader, then add complexity
2. **Debug Visually**: Render intermediate values as colors to debug
3. **Profile Early**: Use browser dev tools to identify bottlenecks
4. **Test on Mobile**: Performance can vary significantly on mobile GPUs
5. **Separate Concerns**: Keep shader logic separate from WebGL setup
6. **Comment Shaders**: GLSL code can become cryptic quickly
7. **Use Version Control**: Commit working states frequently
8. **Study Examples**: Analyze ShaderToy shaders for techniques

---

## 🎓 Submission Checklist

- [ ] Code pushed to GitHub repository
- [ ] README with project description and setup
- [ ] Live demo deployed (GitHub Pages, Vercel, etc.)
- [ ] Screenshots/GIFs of the experience
- [ ] Code comments explaining shader techniques
- [ ] Performance metrics documented (FPS, particle count, etc.)
- [ ] Mobile testing completed
- [ ] Browser compatibility verified (Chrome, Firefox, Safari)

---

**Good luck, and have fun creating your WebGL masterpiece!** 🎨✨
