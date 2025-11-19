# Custom Shaders & GLSL

## 🎯 What You'll Learn

- GLSL (OpenGL Shading Language) syntax
- Vertex and fragment shaders
- Uniforms, attributes, and varyings
- ShaderMaterial and RawShaderMaterial
- Common shader patterns
- Shader debugging techniques

---

## 1. Shader Basics

### What are Shaders?

Shaders are programs that run on the GPU to process vertices and pixels.

**Vertex Shader**: Runs once per vertex, positions geometry
**Fragment Shader**: Runs once per pixel, determines color

```glsl
// Vertex Shader (positions)
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

// Fragment Shader (colors)
void main() {
  gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0);  // Red
}
```

---

## 2. GLSL Data Types

```glsl
// Scalars
float myFloat = 1.0;
int myInt = 1;
bool myBool = true;

// Vectors
vec2 myVec2 = vec2(1.0, 2.0);        // x, y
vec3 myVec3 = vec3(1.0, 2.0, 3.0);   // x, y, z or r, g, b
vec4 myVec4 = vec4(1.0, 2.0, 3.0, 4.0);  // x, y, z, w or r, g, b, a

// Swizzling
vec2 xy = myVec4.xy;
vec3 bgr = myVec4.bgr;
vec4 xxxx = myVec4.xxxx;

// Matrices
mat2 myMat2;
mat3 myMat3;
mat4 myMat4;

// Samplers (textures)
sampler2D myTexture;
```

---

## 3. ShaderMaterial

```javascript
import * as THREE from 'three';

const material = new THREE.ShaderMaterial({
  vertexShader: `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: `
    varying vec2 vUv;

    void main() {
      gl_FragColor = vec4(vUv.x, vUv.y, 0.0, 1.0);
    }
  `,

  // Optional
  uniforms: {},
  transparent: false,
  side: THREE.DoubleSide
});
```

---

## 4. Uniforms, Attributes, Varyings

```javascript
const material = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0.0 },
    uColor: { value: new THREE.Color(0xff0000) },
    uTexture: { value: texture }
  },

  vertexShader: `
    uniform float uTime;
    varying vec2 vUv;
    varying float vElevation;

    void main() {
      vec4 modelPosition = modelMatrix * vec4(position, 1.0);

      // Wave effect
      float elevation = sin(modelPosition.x * 2.0 + uTime) * 0.1;
      elevation += sin(modelPosition.z * 3.0 + uTime) * 0.05;

      modelPosition.y += elevation;

      vec4 viewPosition = viewMatrix * modelPosition;
      vec4 projectedPosition = projectionMatrix * viewPosition;

      gl_Position = projectedPosition;

      // Pass to fragment shader
      vUv = uv;
      vElevation = elevation;
    }
  `,

  fragmentShader: `
    uniform vec3 uColor;
    uniform sampler2D uTexture;
    varying vec2 vUv;
    varying float vElevation;

    void main() {
      vec4 textureColor = texture2D(uTexture, vUv);
      textureColor.rgb *= vElevation * 2.0 + 0.5;

      gl_FragColor = textureColor;
    }
  `
});

// Update uniforms in animation loop
function animate() {
  material.uniforms.uTime.value += 0.01;
  renderer.render(scene, camera);
}
```

---

## 5. Common Patterns

### Gradient

```glsl
// Vertical gradient
void main() {
  float gradient = vUv.y;
  gl_FragColor = vec4(gradient, gradient, gradient, 1.0);
}

// Radial gradient
void main() {
  float dist = distance(vUv, vec2(0.5));
  float gradient = 1.0 - dist * 2.0;
  gl_FragColor = vec4(vec3(gradient), 1.0);
}
```

### Pattern/Noise

```glsl
// Checkerboard
void main() {
  float pattern = mod(floor(vUv.x * 10.0) + floor(vUv.y * 10.0), 2.0);
  gl_FragColor = vec4(vec3(pattern), 1.0);
}

// Simple noise (use actual noise functions for better quality)
float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
}
```

### Animation

```glsl
uniform float uTime;

void main() {
  float wave = sin(vUv.x * 10.0 + uTime) * 0.5 + 0.5;
  gl_FragColor = vec4(vec3(wave), 1.0);
}
```

---

## 6. Built-in Variables & Functions

```glsl
// Vertex Shader Built-ins
position     // vec3 - vertex position
normal       // vec3 - vertex normal
uv           // vec2 - texture coordinates
color        // vec3 - vertex color

modelMatrix
viewMatrix
projectionMatrix
normalMatrix

// Fragment Shader Built-ins
gl_FragCoord  // vec4 - pixel position
gl_FragColor  // vec4 - output color

// Common Functions
sin(), cos(), tan()
abs(), sign(), floor(), ceil(), fract()
min(), max(), clamp()
mix(a, b, t)  // linear interpolation
step(edge, x)
smoothstep(edge0, edge1, x)
length(), distance(), normalize(), dot(), cross()
texture2D(sampler, uv)
```

---

## 7. Loading Shaders from Files

```javascript
// shader.vert
async function loadShader(url) {
  const response = await fetch(url);
  return await response.text();
}

async function init() {
  const vertexShader = await loadShader('/shaders/vertex.glsl');
  const fragmentShader = await loadShader('/shaders/fragment.glsl');

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 }
    }
  });
}
```

---

## 🎯 Key Takeaways

1. **GPU Programming**: Shaders run in parallel on GPU
2. **Two Types**: Vertex (position) and Fragment (color)
3. **Communication**: Uniforms (JS→shader), Varyings (vertex→fragment)
4. **GLSL**: C-like language, strongly typed
5. **Performance**: Extremely fast for complex effects
6. **Debugging**: Use step-by-step color output

---

## 📚 Resources

- [The Book of Shaders](https://thebookofshaders.com/)
- [Shader School](https://github.com/stackgl/shader-school)
- [Shadertoy](https://www.shadertoy.com/)
