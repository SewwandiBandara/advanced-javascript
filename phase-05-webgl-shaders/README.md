# Phase 5: WebGL & Custom Shaders

**Duration**: Weeks 10-11 (2 weeks)
**Level**: Advanced
**Prerequisites**: Phase 4 (Three.js fundamentals)

---

## 🎯 Learning Objectives

By the end of this phase, you will be able to:

- Understand the WebGL rendering pipeline at a low level
- Write shaders directly in GLSL without frameworks
- Create custom vertex and fragment shaders from scratch
- Implement procedural textures and noise functions
- Build post-processing effects (bloom, blur, distortion)
- Create creative shader effects (morphing, displacement, fractals)
- Master ShaderToy techniques for generative art
- Build a complete WebGL application without Three.js
- Optimize shader performance for real-time rendering
- Create stunning visual experiences with code

---

## 📚 Module Structure

### **Concepts** (4 comprehensive guides)

1. **[WebGL Fundamentals](./concepts/01-webgl-fundamentals.md)**
   - WebGL rendering pipeline
   - Buffer management (VBO, VAO, EBO)
   - Shaders compilation and linking
   - Uniforms, attributes, and varyings
   - Matrix transformations
   - Texture mapping
   - Depth testing and blending

2. **[Advanced GLSL Programming](./concepts/02-advanced-glsl.md)**
   - GLSL built-in functions
   - Vector and matrix operations
   - Texture sampling techniques
   - Noise functions (Perlin, Simplex, Worley)
   - Color manipulation
   - Ray marching and SDFs
   - Common shader patterns

3. **[Post-Processing & Effects](./concepts/03-post-processing-effects.md)**
   - Framebuffer objects (FBO)
   - Multi-pass rendering
   - Bloom effect
   - Blur (Gaussian, radial, motion)
   - Distortion effects
   - Color grading and LUTs
   - Chromatic aberration
   - Film grain and vignette

4. **[Creative Shader Techniques](./concepts/04-creative-techniques.md)**
   - Procedural patterns and textures
   - Fractals (Mandelbrot, Julia sets)
   - Displacement and morphing
   - Fluid simulation
   - Particle systems in shaders
   - Generative art techniques
   - Audio-reactive visuals
   - ShaderToy porting

### **Examples** (Hands-on demonstrations)

- `examples/01-raw-webgl/` - Pure WebGL triangle and quad
- `examples/02-shader-patterns/` - Procedural patterns library
- `examples/03-noise-visualizer/` - Different noise functions
- `examples/04-post-processing/` - Bloom, blur, distortion
- `examples/05-fractal-explorer/` - Interactive Mandelbrot set
- `examples/06-fluid-simulation/` - Simple 2D fluid
- `examples/07-particle-compute/` - GPU particle system
- `examples/08-audio-reactive/` - Music visualizer

### **Project 6: Creative WebGL Experience**

Build ONE of the following (or combine techniques):

**Option A: Particle Effects System**
- GPU-based particle simulation
- Custom forces and behaviors
- Interactive mouse/touch controls
- Audio reactivity
- Multiple visual modes

**Option B: Fluid Simulation**
- Real-time 2D fluid dynamics
- Color mixing
- Obstacles and interactions
- Splat rendering
- Performance optimization

**Option C: Generative Art Gallery**
- Collection of shader artworks
- Procedural patterns and textures
- Morphing transitions
- Parameter tweaking UI
- Save/export frames

---

## 🗓️ Learning Path (2 Weeks)

### **Week 10: WebGL & Shader Foundations**

**Days 1-3: WebGL Fundamentals**
- Set up raw WebGL context
- Understand the rendering pipeline
- Create and compile shaders
- Manage buffers and attributes
- Draw basic shapes without frameworks

**Days 4-5: GLSL Deep Dive**
- Master GLSL syntax
- Implement noise functions
- Create procedural patterns
- Build a pattern library

**Days 6-7: Textures & Matrices**
- Texture sampling techniques
- Matrix transformations
- Camera implementation
- Start Project 6 foundation

### **Week 11: Advanced Techniques & Project**

**Days 8-10: Post-Processing**
- Implement FBO rendering
- Create bloom effect
- Build blur implementations
- Add distortion effects
- Apply to Project 6

**Days 11-12: Creative Effects**
- Fractal rendering
- Displacement techniques
- Fluid simulation basics
- Audio reactivity
- Enhance Project 6

**Days 13-14: Polish & Complete**
- Optimize performance
- Add UI controls
- Implement presets
- Add save/export features
- Complete Project 6
- Documentation

---

## 🛠️ Tools & Resources

### **Development Tools**
- [WebGL Inspector](https://benvanik.github.io/WebGL-Inspector/) - Debugging
- [Spector.js](https://spectorjs.xyz/) - Frame capture and analysis
- [Shader Editor (VS Code)](https://marketplace.visualstudio.com/items?itemName=slevesque.shader) - GLSL syntax
- [glsl-canvas (VS Code)](https://marketplace.visualstudio.com/items?itemName=circledev.glsl-canvas) - Live preview

### **Online Editors**
- [ShaderToy](https://www.shadertoy.com/) - Largest shader community
- [GLSL Sandbox](http://glslsandbox.com/) - Simple shader editor
- [The Force](https://shawnlawson.github.io/The_Force/) - Live coding
- [KodeLife](https://hexler.net/kodelife) - Real-time coding environment

### **Learning Resources**
- [WebGL Fundamentals](https://webglfundamentals.org/)
- [The Book of Shaders](https://thebookofshaders.com/)
- [Inigo Quilez](https://iquilezles.org/articles/) - Shader techniques
- [ShaderToy Tutorials](https://inspirnathan.com/posts/47-shadertoy-tutorial-part-1/)

---

## 📁 Project Structure

```
phase-05-webgl-shaders/
├── README.md
├── concepts/
│   ├── 01-webgl-fundamentals.md
│   ├── 02-advanced-glsl.md
│   ├── 03-post-processing-effects.md
│   └── 04-creative-techniques.md
├── examples/
│   ├── 01-raw-webgl/
│   ├── 02-shader-patterns/
│   ├── 03-noise-visualizer/
│   ├── 04-post-processing/
│   ├── 05-fractal-explorer/
│   ├── 06-fluid-simulation/
│   ├── 07-particle-compute/
│   └── 08-audio-reactive/
├── exercises/
│   ├── 01-webgl-basics.md
│   ├── 02-shader-patterns.md
│   ├── 03-noise-functions.md
│   ├── 04-post-processing.md
│   └── 05-creative-effects.md
├── projects/
│   └── creative-webgl/
│       ├── README.md
│       ├── index.html
│       ├── src/
│       │   ├── main.js
│       │   ├── webgl/
│       │   ├── shaders/
│       │   └── utils/
│       └── assets/
├── shaders/
│   ├── common/
│   │   ├── noise.glsl
│   │   ├── sdf.glsl
│   │   └── utils.glsl
│   └── effects/
│       ├── bloom.glsl
│       ├── blur.glsl
│       └── distortion.glsl
└── resources/
    └── README.md
```

---

## 🚀 Getting Started

### 1. Raw WebGL Setup

```html
<!DOCTYPE html>
<html>
<head>
  <title>WebGL Starter</title>
  <style>
    body { margin: 0; overflow: hidden; }
    canvas { display: block; width: 100vw; height: 100vh; }
  </style>
</head>
<body>
  <canvas id="canvas"></canvas>
  <script src="main.js"></script>
</body>
</html>
```

```javascript
// main.js
const canvas = document.getElementById('canvas');
const gl = canvas.getContext('webgl2');

if (!gl) {
  console.error('WebGL 2 not supported');
}

// Vertex shader
const vertexShaderSource = `#version 300 es
in vec2 a_position;
out vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

// Fragment shader
const fragmentShaderSource = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform float u_time;

void main() {
  vec2 uv = v_uv;
  vec3 color = 0.5 + 0.5 * cos(u_time + uv.xyx + vec3(0, 2, 4));
  fragColor = vec4(color, 1.0);
}
`;

// Compile shader
function compileShader(gl, source, type) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

// Create program
const vertexShader = compileShader(gl, vertexShaderSource, gl.VERTEX_SHADER);
const fragmentShader = compileShader(gl, fragmentShaderSource, gl.FRAGMENT_SHADER);

const program = gl.createProgram();
gl.attachShader(program, vertexShader);
gl.attachShader(program, fragmentShader);
gl.linkProgram(program);

if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
  console.error(gl.getProgramInfoLog(program));
}

// Create quad
const positions = new Float32Array([
  -1, -1,
   1, -1,
  -1,  1,
   1,  1,
]);

const positionBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

// Setup VAO
const vao = gl.createVertexArray();
gl.bindVertexArray(vao);

const positionLocation = gl.getAttribLocation(program, 'a_position');
gl.enableVertexAttribArray(positionLocation);
gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

// Get uniform location
const timeLocation = gl.getUniformLocation(program, 'u_time');

// Render loop
function render(time) {
  time *= 0.001; // Convert to seconds

  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clear(gl.COLOR_BUFFER_BIT);

  gl.useProgram(program);
  gl.bindVertexArray(vao);
  gl.uniform1f(timeLocation, time);

  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  requestAnimationFrame(render);
}

requestAnimationFrame(render);
```

### 2. Start with Fundamentals

Begin with the first concept guide: [WebGL Fundamentals](./concepts/01-webgl-fundamentals.md)

---

## 📊 Success Criteria

By the end of Phase 5, you should be able to:

- [ ] Write WebGL code without Three.js
- [ ] Create and compile custom shaders
- [ ] Implement procedural patterns and noise
- [ ] Build post-processing effects
- [ ] Create framebuffer objects
- [ ] Implement blur and bloom effects
- [ ] Render fractals and generative art
- [ ] Build a complete creative WebGL project
- [ ] Optimize shader performance
- [ ] Port ShaderToy effects to your projects

---

## 🎯 Project 6 Requirements

**Must Have:**
- Custom WebGL implementation (minimal framework usage)
- Multiple custom shaders
- Interactive controls (mouse, keyboard, or audio)
- Real-time performance (60fps)
- Visual polish and appeal
- Clean, documented code

**Nice to Have:**
- Audio reactivity
- Multiple visual modes/presets
- Export/save functionality
- Mobile support
- GUI controls (dat.GUI or lil-gui)

---

## 💡 Tips for Success

1. **Start Simple**: Begin with basic WebGL before complex effects
2. **Debug Shaders**: Use ShaderToy to test shader code quickly
3. **Study Examples**: Learn from Inigo Quilez and ShaderToy
4. **Optimize**: Profile and optimize shaders for performance
5. **Experiment**: Shader coding is about experimentation
6. **Use References**: Keep GLSL reference handy
7. **Think Mathematically**: Shaders are math-heavy
8. **Iterate**: Build complexity gradually
9. **Save Presets**: Document interesting parameter combinations
10. **Share Work**: Post on ShaderToy or social media

---

## 🔗 Quick Links

- [WebGL Specification](https://www.khronos.org/webgl/)
- [GLSL Reference](https://www.khronos.org/opengl/wiki/OpenGL_Shading_Language)
- [ShaderToy](https://www.shadertoy.com/)
- [The Book of Shaders](https://thebookofshaders.com/)
- [WebGL Fundamentals](https://webglfundamentals.org/)
- [Inigo Quilez Articles](https://iquilezles.org/articles/)
- [GPU Gems](https://developer.nvidia.com/gpugems/gpugems/contributors)

---

## 🏆 What's Next?

After completing Phase 5, you'll be ready for:

- **Phase 6**: Web-Based Game Development
- Advanced shader techniques
- Real-time rendering optimizations
- Creative coding career
- Shader art commissions

---

## 🤝 Community

- [ShaderToy Discord](https://discord.gg/XtmMN6E)
- [r/proceduralgeneration](https://www.reddit.com/r/proceduralgeneration/)
- [r/creativecoding](https://www.reddit.com/r/creativecoding/)
- [Shadertoy Forum](https://www.shadertoy.com/forum)

---

**Ready to master shaders and create stunning visuals?** 🚀✨

Start with: [01 - WebGL Fundamentals](./concepts/01-webgl-fundamentals.md)
