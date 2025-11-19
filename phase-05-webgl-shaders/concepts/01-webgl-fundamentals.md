# WebGL Fundamentals

## 🎯 What You'll Learn

- WebGL rendering pipeline
- Buffer management (VBO, VAO, EBO)
- Shader compilation and linking
- Uniforms, attributes, varyings
- Matrix transformations
- Texture mapping
- Depth testing and blending

---

## 1. WebGL Context & Setup

```javascript
const canvas = document.getElementById('canvas');
const gl = canvas.getContext('webgl2');

if (!gl) {
  console.error('WebGL 2 not supported');
  // Fallback to WebGL 1
  gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
}

// Set canvas size
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  gl.viewport(0, 0, canvas.width, canvas.height);
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Clear color
gl.clearColor(0.0, 0.0, 0.0, 1.0);
gl.clear(gl.COLOR_BUFFER_BIT);
```

---

## 2. Shader Compilation

```javascript
function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  // Check compilation
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

function createProgram(gl, vertexShader, fragmentShader) {
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  // Check linking
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Program linking error:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

// Usage
const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexSource);
const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
const program = createProgram(gl, vertexShader, fragmentShader);
```

---

## 3. Buffers & Attributes

```javascript
// Create buffer
const positionBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);

// Buffer data
const positions = new Float32Array([
  -0.5, -0.5,
   0.5, -0.5,
   0.0,  0.5
]);

gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
// STATIC_DRAW: data won't change
// DYNAMIC_DRAW: data will change occasionally
// STREAM_DRAW: data will change every frame

// Get attribute location
const positionLocation = gl.getAttribLocation(program, 'a_position');

// Enable attribute
gl.enableVertexAttribArray(positionLocation);

// Tell WebGL how to read the buffer
gl.vertexAttribPointer(
  positionLocation,  // attribute location
  2,                 // size (components per iteration)
  gl.FLOAT,         // type
  false,            // normalize
  0,                // stride (0 = auto)
  0                 // offset
);
```

---

## 4. Vertex Array Objects (VAO)

```javascript
// WebGL 2 built-in, WebGL 1 requires extension
const vao = gl.createVertexArray();
gl.bindVertexArray(vao);

// Setup buffers and attributes
const positionBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

const positionLocation = gl.getAttribLocation(program, 'a_position');
gl.enableVertexAttribArray(positionLocation);
gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

// Later, just bind VAO to use all settings
gl.bindVertexArray(vao);
gl.drawArrays(gl.TRIANGLES, 0, 3);
```

---

## 5. Element Buffer Objects (EBO)

```javascript
// For indexed drawing (reuse vertices)
const indices = new Uint16Array([
  0, 1, 2,  // triangle 1
  2, 3, 0   // triangle 2
]);

const indexBuffer = gl.createBuffer();
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

// Draw with indices
gl.drawElements(
  gl.TRIANGLES,      // primitive type
  6,                 // count
  gl.UNSIGNED_SHORT, // type
  0                  // offset
);
```

---

## 6. Uniforms

```javascript
// Get uniform location
const timeLocation = gl.getUniformLocation(program, 'u_time');
const colorLocation = gl.getUniformLocation(program, 'u_color');
const matrixLocation = gl.getUniformLocation(program, 'u_matrix');

// Set uniform values (must use program first)
gl.useProgram(program);

// Float
gl.uniform1f(timeLocation, time);

// Vec3
gl.uniform3f(colorLocation, 1.0, 0.0, 0.0);
// or
gl.uniform3fv(colorLocation, [1.0, 0.0, 0.0]);

// Mat4
const matrix = new Float32Array(16);
gl.uniformMatrix4fv(matrixLocation, false, matrix);
```

---

## 7. Textures

```javascript
// Create texture
const texture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, texture);

// Set texture parameters
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

// Load image
const image = new Image();
image.onload = () => {
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,                // level
    gl.RGBA,          // internal format
    gl.RGBA,          // format
    gl.UNSIGNED_BYTE, // type
    image
  );
  
  // Generate mipmaps
  gl.generateMipmap(gl.TEXTURE_2D);
};
image.src = 'texture.jpg';

// Use in shader
const texLocation = gl.getUniformLocation(program, 'u_texture');
gl.uniform1i(texLocation, 0); // texture unit 0

// Activate texture unit
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, texture);
```

---

## 8. Framebuffers (Render to Texture)

```javascript
// Create framebuffer
const framebuffer = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);

// Create texture for framebuffer
const targetTexture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, targetTexture);
gl.texImage2D(
  gl.TEXTURE_2D, 0, gl.RGBA,
  width, height, 0,
  gl.RGBA, gl.UNSIGNED_BYTE, null
);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

// Attach texture to framebuffer
gl.framebufferTexture2D(
  gl.FRAMEBUFFER,
  gl.COLOR_ATTACHMENT0,
  gl.TEXTURE_2D,
  targetTexture,
  0
);

// Check framebuffer status
if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
  console.error('Framebuffer not complete');
}

// Render to framebuffer
gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
gl.viewport(0, 0, width, height);
// ... draw ...

// Render to screen
gl.bindFramebuffer(gl.FRAMEBUFFER, null);
gl.viewport(0, 0, canvas.width, canvas.height);
```

---

## 9. Matrix Transformations

```javascript
// Simple 2D matrix operations
function createMatrix() {
  return new Float32Array(16);
}

function identity(out) {
  out[0] = 1; out[4] = 0; out[8]  = 0; out[12] = 0;
  out[1] = 0; out[5] = 1; out[9]  = 0; out[13] = 0;
  out[2] = 0; out[6] = 0; out[10] = 1; out[14] = 0;
  out[3] = 0; out[7] = 0; out[11] = 0; out[15] = 1;
  return out;
}

function translate(out, x, y, z) {
  out[12] = x;
  out[13] = y;
  out[14] = z;
  return out;
}

function scale(out, sx, sy, sz) {
  out[0] *= sx;
  out[5] *= sy;
  out[10] *= sz;
  return out;
}

function rotateZ(out, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  
  const a00 = out[0], a01 = out[1];
  const a10 = out[4], a11 = out[5];
  
  out[0] = a00 * c + a10 * s;
  out[1] = a01 * c + a11 * s;
  out[4] = a10 * c - a00 * s;
  out[5] = a11 * c - a01 * s;
  
  return out;
}

// Or use gl-matrix library
// import { mat4 } from 'gl-matrix';
```

---

## 10. Complete WebGL Setup

```javascript
class WebGLApp {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl2');
    
    if (!this.gl) {
      throw new Error('WebGL 2 not supported');
    }
    
    this.program = null;
    this.vao = null;
    
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }
  
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }
  
  createShader(type, source) {
    const shader = this.gl.createShader(type);
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);
    
    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      const info = this.gl.getShaderInfoLog(shader);
      throw new Error('Shader compilation error: ' + info);
    }
    
    return shader;
  }
  
  createProgram(vertexSource, fragmentSource) {
    const vertexShader = this.createShader(this.gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = this.createShader(this.gl.FRAGMENT_SHADER, fragmentSource);
    
    const program = this.gl.createProgram();
    this.gl.attachShader(program, vertexShader);
    this.gl.attachShader(program, fragmentShader);
    this.gl.linkProgram(program);
    
    if (!this.gl.getProgramParameter(program, this.gl.LINK_STATUS)) {
      const info = this.gl.getProgramInfoLog(program);
      throw new Error('Program linking error: ' + info);
    }
    
    this.program = program;
    return program;
  }
  
  createBuffer(data, usage = this.gl.STATIC_DRAW) {
    const buffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, buffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, data, usage);
    return buffer;
  }
  
  setupQuad() {
    const positions = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
       1,  1
    ]);
    
    const positionBuffer = this.createBuffer(positions);
    
    this.vao = this.gl.createVertexArray();
    this.gl.bindVertexArray(this.vao);
    
    const positionLocation = this.gl.getAttribLocation(this.program, 'a_position');
    this.gl.enableVertexAttribArray(positionLocation);
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, positionBuffer);
    this.gl.vertexAttribPointer(positionLocation, 2, this.gl.FLOAT, false, 0, 0);
  }
  
  render() {
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
    this.gl.useProgram(this.program);
    this.gl.bindVertexArray(this.vao);
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
  }
}
```

---

## 🎯 Key Takeaways

1. **Pipeline**: Vertex Shader → Rasterization → Fragment Shader
2. **Buffers**: Store vertex data (VBO) and indices (EBO)
3. **VAO**: Encapsulates buffer state
4. **Uniforms**: Pass data from JS to shaders
5. **Textures**: 2D images for sampling
6. **Framebuffers**: Render to texture for effects
7. **Matrices**: Transform vertices in 3D space

---

## 📚 Next Steps

- Complete [exercises](../exercises/01-webgl-basics.md)
- Explore [examples](../examples/01-raw-webgl/)
- Study [Advanced GLSL](./02-advanced-glsl.md)

---

## 🔗 Resources

- [WebGL Fundamentals](https://webglfundamentals.org/)
- [WebGL2 Fundamentals](https://webgl2fundamentals.org/)
- [Learn WebGL](http://learnwebgl.brown37.net/)
