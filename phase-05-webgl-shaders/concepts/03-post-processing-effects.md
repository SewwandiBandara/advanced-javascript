# Post-Processing & Effects

## 🎯 What You'll Learn

- Framebuffer objects (FBO)
- Multi-pass rendering
- Bloom effect
- Blur techniques
- Distortion effects
- Color grading

---

## 1. Basic Post-Processing Setup

```glsl
// Vertex shader (fullscreen quad)
#version 300 es
in vec2 a_position;
out vec2 v_uv;

void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
}

// Fragment shader (post-process)
#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_texture;

void main() {
    vec3 color = texture(u_texture, v_uv).rgb;
    fragColor = vec4(color, 1.0);
}
```

---

## 2. Blur Effects

### Box Blur

```glsl
vec3 boxBlur(sampler2D tex, vec2 uv, vec2 texelSize, float radius) {
    vec3 color = vec3(0.0);
    float count = 0.0;
    
    for (float x = -radius; x <= radius; x++) {
        for (float y = -radius; y <= radius; y++) {
            vec2 offset = vec2(x, y) * texelSize;
            color += texture(tex, uv + offset).rgb;
            count += 1.0;
        }
    }
    
    return color / count;
}
```

### Gaussian Blur

```glsl
// Separable Gaussian blur (more efficient)
vec3 gaussianBlur(sampler2D tex, vec2 uv, vec2 direction, vec2 texelSize) {
    vec3 color = vec3(0.0);
    
    // Gaussian weights (5-tap)
    float weights[5] = float[](0.227027, 0.1945946, 0.1216216, 0.054054, 0.016216);
    
    color += texture(tex, uv).rgb * weights[0];
    
    for (int i = 1; i < 5; i++) {
        vec2 offset = direction * float(i) * texelSize;
        color += texture(tex, uv + offset).rgb * weights[i];
        color += texture(tex, uv - offset).rgb * weights[i];
    }
    
    return color;
}

// Use in two passes:
// Pass 1: horizontal blur
// Pass 2: vertical blur
```

---

## 3. Bloom Effect

```glsl
// Step 1: Extract bright areas
vec3 extractBright(vec3 color, float threshold) {
    float brightness = dot(color, vec3(0.2126, 0.7152, 0.0722));
    return (brightness > threshold) ? color : vec3(0.0);
}

// Step 2: Blur bright areas (use Gaussian blur)

// Step 3: Combine with original
vec3 bloom(vec3 original, vec3 blurred, float intensity) {
    return original + blurred * intensity;
}

// Complete bloom shader
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = fragCoord / iResolution.xy;
    
    vec3 original = texture(iChannel0, uv).rgb;
    vec3 bright = extractBright(original, 0.8);
    vec3 blurred = gaussianBlur(iChannel1, uv, vec2(1, 0), 1.0/iResolution.xy);
    
    vec3 result = bloom(original, blurred, 0.5);
    
    fragColor = vec4(result, 1.0);
}
```

---

## 4. Chromatic Aberration

```glsl
vec3 chromaticAberration(sampler2D tex, vec2 uv, float amount) {
    vec2 direction = uv - 0.5;
    
    float r = texture(tex, uv + direction * amount).r;
    float g = texture(tex, uv).g;
    float b = texture(tex, uv - direction * amount).b;
    
    return vec3(r, g, b);
}
```

---

## 5. Vignette

```glsl
float vignette(vec2 uv, float strength, float radius) {
    vec2 centered = uv * 2.0 - 1.0;
    float dist = length(centered);
    return 1.0 - smoothstep(radius, radius + strength, dist);
}

// Usage
vec3 color = texture(iChannel0, uv).rgb;
color *= vignette(uv, 0.3, 0.8);
```

---

## 6. Distortion Effects

### Barrel Distortion

```glsl
vec2 barrelDistortion(vec2 uv, float strength) {
    vec2 centered = uv * 2.0 - 1.0;
    float r2 = dot(centered, centered);
    float distortion = 1.0 + strength * r2;
    return (centered * distortion) * 0.5 + 0.5;
}
```

### Wave Distortion

```glsl
vec2 waveDistortion(vec2 uv, float time, float frequency, float amplitude) {
    uv.x += sin(uv.y * frequency + time) * amplitude;
    uv.y += cos(uv.x * frequency + time) * amplitude;
    return uv;
}
```

---

## 7. Color Grading

```glsl
// LUT (Look-Up Table)
vec3 applyLUT(sampler2D lut, vec3 color) {
    // Assuming 16x16x16 LUT in 256x16 texture
    float lutSize = 16.0;
    float scale = (lutSize - 1.0) / lutSize;
    float offset = 1.0 / (2.0 * lutSize);
    
    color = clamp(color, vec3(0.0), vec3(1.0));
    
    float blue = color.b * (lutSize - 1.0);
    vec2 quadPos = vec2(floor(blue), ceil(blue));
    
    vec2 uv1 = vec2(
        (color.r * scale + offset + quadPos.x) / lutSize,
        color.g * scale + offset
    );
    
    vec2 uv2 = vec2(
        (color.r * scale + offset + quadPos.y) / lutSize,
        color.g * scale + offset
    );
    
    vec3 col1 = texture(lut, uv1).rgb;
    vec3 col2 = texture(lut, uv2).rgb;
    
    return mix(col1, col2, fract(blue));
}

// Simple color grading
vec3 colorGrade(vec3 color, float contrast, float brightness, float saturation) {
    // Contrast
    color = (color - 0.5) * contrast + 0.5;
    
    // Brightness
    color += brightness;
    
    // Saturation
    float lum = dot(color, vec3(0.2126, 0.7152, 0.0722));
    color = mix(vec3(lum), color, saturation);
    
    return color;
}
```

---

## 8. Film Grain

```glsl
float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
}

vec3 filmGrain(vec3 color, vec2 uv, float time, float amount) {
    float grain = random(uv * time) * 2.0 - 1.0;
    return color + grain * amount;
}
```

---

## 9. Complete Post-Processing Pipeline

```javascript
class PostProcessing {
  constructor(gl, width, height) {
    this.gl = gl;
    this.width = width;
    this.height = height;
    
    // Create framebuffers
    this.fbo1 = this.createFramebuffer();
    this.fbo2 = this.createFramebuffer();
    
    // Create shaders
    this.bloomExtractShader = this.createShader(bloomExtractSource);
    this.blurShader = this.createShader(blurSource);
    this.compositeShader = this.createShader(compositeSource);
  }
  
  createFramebuffer() {
    const fbo = this.gl.createFramebuffer();
    const texture = this.gl.createTexture();
    
    this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
    this.gl.texImage2D(
      this.gl.TEXTURE_2D, 0, this.gl.RGBA,
      this.width, this.height, 0,
      this.gl.RGBA, this.gl.UNSIGNED_BYTE, null
    );
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR);
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
    
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, fbo);
    this.gl.framebufferTexture2D(
      this.gl.FRAMEBUFFER,
      this.gl.COLOR_ATTACHMENT0,
      this.gl.TEXTURE_2D,
      texture,
      0
    );
    
    return { fbo, texture };
  }
  
  render(sceneTexture) {
    // Pass 1: Extract bright areas
    this.renderToFramebuffer(this.fbo1, this.bloomExtractShader, sceneTexture);
    
    // Pass 2: Horizontal blur
    this.renderToFramebuffer(this.fbo2, this.blurShader, this.fbo1.texture, { horizontal: true });
    
    // Pass 3: Vertical blur
    this.renderToFramebuffer(this.fbo1, this.blurShader, this.fbo2.texture, { horizontal: false });
    
    // Pass 4: Composite (to screen)
    this.renderToScreen(this.compositeShader, sceneTexture, this.fbo1.texture);
  }
  
  renderToFramebuffer(fbo, shader, texture, uniforms = {}) {
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, fbo.fbo);
    this.gl.viewport(0, 0, this.width, this.height);
    
    this.gl.useProgram(shader);
    this.gl.activeTexture(this.gl.TEXTURE0);
    this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
    
    // Set uniforms
    for (const [key, value] of Object.entries(uniforms)) {
      const location = this.gl.getUniformLocation(shader, `u_${key}`);
      if (typeof value === 'boolean') {
        this.gl.uniform1i(location, value ? 1 : 0);
      }
    }
    
    this.drawQuad();
  }
  
  renderToScreen(shader, ...textures) {
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
    this.gl.viewport(0, 0, this.width, this.height);
    
    this.gl.useProgram(shader);
    textures.forEach((texture, i) => {
      this.gl.activeTexture(this.gl.TEXTURE0 + i);
      this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
      const location = this.gl.getUniformLocation(shader, `u_texture${i}`);
      this.gl.uniform1i(location, i);
    });
    
    this.drawQuad();
  }
  
  drawQuad() {
    this.gl.bindVertexArray(this.quadVAO);
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
  }
}
```

---

## 🎯 Key Takeaways

1. **FBO**: Render to texture for multi-pass effects
2. **Blur**: Use separable Gaussian for efficiency
3. **Bloom**: Extract bright + blur + composite
4. **Optimization**: Minimize passes, use lower resolution for blur
5. **LUT**: Pre-computed color grading for performance

---

## 📚 Next Steps

- Complete [exercises](../exercises/04-post-processing.md)
- Explore [examples](../examples/04-post-processing/)
- Study [Creative Techniques](./04-creative-techniques.md)
