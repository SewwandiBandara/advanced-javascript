# Creative Shader Techniques

## 🎯 What You'll Learn

- Procedural patterns
- Fractals
- Fluid simulation
- Particle systems
- Audio reactivity
- ShaderToy techniques

---

## 1. Procedural Patterns

### Checkerboard

```glsl
float checkerboard(vec2 p, float scale) {
    vec2 grid = floor(p * scale);
    return mod(grid.x + grid.y, 2.0);
}
```

### Stripes

```glsl
float stripes(vec2 p, float frequency) {
    return sin(p.x * frequency);
}
```

### Voronoi

```glsl
float voronoi(vec2 p) {
    vec2 n = floor(p);
    vec2 f = fract(p);
    
    float minDist = 1.0;
    
    for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
            vec2 neighbor = vec2(float(i), float(j));
            vec2 point = hash22(n + neighbor);
            vec2 diff = neighbor + point - f;
            float dist = length(diff);
            minDist = min(minDist, dist);
        }
    }
    
    return minDist;
}
```

---

## 2. Mandelbrot Set

```glsl
vec3 mandelbrot(vec2 c) {
    vec2 z = vec2(0.0);
    int maxIterations = 100;
    
    for (int i = 0; i < maxIterations; i++) {
        // z = z^2 + c
        z = vec2(
            z.x * z.x - z.y * z.y + c.x,
            2.0 * z.x * z.y + c.y
        );
        
        if (length(z) > 2.0) {
            float t = float(i) / float(maxIterations);
            return palette(t, 
                vec3(0.5), vec3(0.5), vec3(1.0), vec3(0.0, 0.1, 0.2)
            );
        }
    }
    
    return vec3(0.0);
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = (fragCoord - 0.5 * iResolution.xy) / iResolution.y;
    uv *= 2.0; // zoom
    uv -= vec2(0.5, 0.0); // center
    
    vec3 col = mandelbrot(uv);
    fragColor = vec4(col, 1.0);
}
```

---

## 3. Julia Set

```glsl
vec3 julia(vec2 z, vec2 c) {
    int maxIterations = 100;
    
    for (int i = 0; i < maxIterations; i++) {
        z = vec2(
            z.x * z.x - z.y * z.y + c.x,
            2.0 * z.x * z.y + c.y
        );
        
        if (length(z) > 2.0) {
            float t = float(i) / float(maxIterations);
            return vec3(t);
        }
    }
    
    return vec3(0.0);
}
```

---

## 4. Simple Fluid Simulation

```glsl
// Simplified Navier-Stokes
// This is a basic visualization, not full simulation

vec2 fluidVelocity(vec2 p, float time) {
    vec2 vel = vec2(0.0);
    
    // Add some vortices
    for (int i = 0; i < 3; i++) {
        vec2 center = vec2(
            sin(time * 0.3 + float(i) * 2.0),
            cos(time * 0.4 + float(i) * 1.5)
        );
        
        vec2 diff = p - center;
        float dist = length(diff);
        float strength = 0.5 / (dist + 0.1);
        
        vel += vec2(-diff.y, diff.x) * strength;
    }
    
    return vel;
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = fragCoord / iResolution.xy;
    vec2 p = uv * 2.0 - 1.0;
    p.x *= iResolution.x / iResolution.y;
    
    vec2 vel = fluidVelocity(p, iTime);
    
    // Advect texture
    vec2 sampleUV = uv - vel * 0.01;
    vec3 col = texture(iChannel0, sampleUV).rgb;
    
    // Add color based on velocity
    col += vec3(length(vel) * 0.5);
    
    // Fade
    col *= 0.98;
    
    fragColor = vec4(col, 1.0);
}
```

---

## 5. GPU Particle System

```glsl
// Vertex shader - compute particle positions
#version 300 es
in vec2 a_id;  // particle ID

uniform float u_time;
uniform sampler2D u_positionTexture;

out vec4 v_color;

// Hash for randomness
vec2 hash(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)),
             dot(p, vec2(269.5, 183.3)));
    return fract(sin(p) * 43758.5453);
}

void main() {
    // Read particle data from texture
    vec4 data = texture(u_positionTexture, a_id);
    
    vec2 pos = data.xy;
    vec2 vel = data.zw;
    
    // Update position
    pos += vel * 0.01;
    
    // Apply forces
    vec2 center = vec2(0.0);
    vec2 toCenter = center - pos;
    vel += toCenter * 0.001;
    
    // Bounds
    if (abs(pos.x) > 1.0) vel.x *= -1.0;
    if (abs(pos.y) > 1.0) vel.y *= -1.0;
    
    gl_Position = vec4(pos, 0.0, 1.0);
    gl_PointSize = 2.0;
    
    v_color = vec4(length(vel), 0.5, 1.0 - length(vel), 1.0);
}
```

---

## 6. Audio Reactive Shaders

```glsl
// Assuming audio data in texture
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = fragCoord / iResolution.xy;
    
    // Sample audio (frequency domain)
    float freq = texture(iChannel0, vec2(uv.x, 0.25)).x;
    
    // Create bars
    float bar = step(uv.y, freq);
    
    // Color based on frequency
    vec3 col = vec3(0.0);
    col.r = freq;
    col.g = 1.0 - freq;
    col.b = sin(freq * 3.14);
    
    col *= bar;
    
    fragColor = vec4(col, 1.0);
}

// Circle pulse
void audioCircle(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = (fragCoord - 0.5 * iResolution.xy) / iResolution.y;
    
    // Get bass frequency
    float bass = texture(iChannel0, vec2(0.1, 0.25)).x;
    
    float dist = length(uv);
    float circle = smoothstep(0.5 + bass * 0.2, 0.48 + bass * 0.2, dist);
    
    vec3 col = vec3(circle) * vec3(1.0, 0.5, 0.2);
    
    fragColor = vec4(col, 1.0);
}
```

---

## 7. ShaderToy Porting Tips

```glsl
// ShaderToy uniforms (global)
uniform vec3 iResolution;      // viewport resolution (in pixels)
uniform float iTime;           // shader playback time (in seconds)
uniform float iTimeDelta;      // render time (in seconds)
uniform int iFrame;            // shader playback frame
uniform vec4 iMouse;           // mouse pixel coords (xy: current, zw: click)
uniform sampler2D iChannel0;   // input channel 0
uniform sampler2D iChannel1;   // input channel 1
// ... up to iChannel3

// Main function
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    // Your shader code here
    vec2 uv = fragCoord / iResolution.xy;
    fragColor = vec4(uv, 0.0, 1.0);
}

// To port to standard WebGL:
// 1. Replace iResolution with u_resolution
// 2. Replace iTime with u_time
// 3. Replace mainImage with main
// 4. Replace fragCoord with gl_FragCoord.xy
// 5. Replace fragColor with gl_FragColor
```

---

## 8. Displacement & Morphing

```glsl
// Simple morphing between two shapes
float morphShape(vec2 p, float t) {
    float shape1 = sdCircle(p, 0.5);
    float shape2 = sdBox(p, vec2(0.4));
    
    return mix(shape1, shape2, t);
}

// Displacement
vec3 displace(vec3 p, float amount) {
    float noise = fbm(p.xz * 2.0);
    p.y += noise * amount;
    return p;
}
```

---

## 🎯 Key Takeaways

1. **Experimentation**: Creative coding is about trial and error
2. **Math**: Understanding trigonometry and noise is crucial
3. **Performance**: Optimize iterations and texture reads
4. **Audio**: Connect shaders to audio for reactive visuals
5. **ShaderToy**: Great resource for learning and inspiration

---

## 📚 Next Steps

- Complete [exercises](../exercises/05-creative-effects.md)
- Explore [examples](../examples/)
- Build [Project 6](../projects/creative-webgl/)
- Share on [ShaderToy](https://www.shadertoy.com/)
