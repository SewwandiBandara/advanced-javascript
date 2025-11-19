# Advanced GLSL Programming

## 🎯 What You'll Learn

- GLSL built-in functions
- Noise functions (Perlin, Simplex, Worley)
- Ray marching and SDFs
- Color manipulation
- Advanced sampling techniques

---

## 1. GLSL Built-in Functions

### Math Functions

```glsl
// Trigonometry
sin(x), cos(x), tan(x)
asin(x), acos(x), atan(y, x)

// Exponential
pow(x, y)  // x^y
exp(x)     // e^x
log(x)     // ln(x)
exp2(x)    // 2^x
log2(x)    // log2(x)
sqrt(x)
inversesqrt(x)  // 1/sqrt(x)

// Common
abs(x)
sign(x)     // -1, 0, or 1
floor(x)
ceil(x)
fract(x)    // fractional part
mod(x, y)   // modulo
min(x, y)
max(x, y)
clamp(x, minVal, maxVal)

// Interpolation
mix(x, y, a)        // linear interpolation
smoothstep(edge0, edge1, x)  // smooth Hermite interpolation
step(edge, x)       // 0 if x < edge, else 1

// Vector
length(v)
distance(p0, p1)
dot(v1, v2)
cross(v1, v2)
normalize(v)
reflect(I, N)
refract(I, N, eta)
```

---

## 2. Noise Functions

### Perlin Noise (2D)

```glsl
// Classic Perlin noise
vec2 hash22(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)),
             dot(p, vec2(269.5, 183.3)));
    return fract(sin(p) * 43758.5453);
}

float perlinNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    
    // Smooth interpolation
    vec2 u = f * f * (3.0 - 2.0 * f);
    
    // Four corners
    float a = dot(hash22(i + vec2(0, 0)) * 2.0 - 1.0, f - vec2(0, 0));
    float b = dot(hash22(i + vec2(1, 0)) * 2.0 - 1.0, f - vec2(1, 0));
    float c = dot(hash22(i + vec2(0, 1)) * 2.0 - 1.0, f - vec2(0, 1));
    float d = dot(hash22(i + vec2(1, 1)) * 2.0 - 1.0, f - vec2(1, 1));
    
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Fractal Brownian Motion (fBM)
float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;
    
    for (int i = 0; i < 5; i++) {
        value += amplitude * perlinNoise(p * frequency);
        frequency *= 2.0;
        amplitude *= 0.5;
    }
    
    return value;
}
```

### Simplex Noise

```glsl
// 2D Simplex Noise
vec3 permute(vec3 x) { 
    return mod(((x*34.0)+1.0)*x, 289.0); 
}

float simplexNoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                       -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    
    i = mod(i, 289.0);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                   + i.x + vec3(0.0, i1.x, 1.0));
    
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
                           dot(x12.zw,x12.zw)), 0.0);
    m = m*m;
    m = m*m;
    
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    
    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
    
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
}
```

### Worley/Cellular Noise

```glsl
float worleyNoise(vec2 p) {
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

## 3. Signed Distance Functions (SDFs)

```glsl
// Circle
float sdCircle(vec2 p, float r) {
    return length(p) - r;
}

// Box
float sdBox(vec2 p, vec2 b) {
    vec2 d = abs(p) - b;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

// Rounded box
float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

// Hexagon
float sdHexagon(vec2 p, float r) {
    const vec3 k = vec3(-0.866025404, 0.5, 0.577350269);
    p = abs(p);
    p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
    p -= vec2(clamp(p.x, -k.z*r, k.z*r), r);
    return length(p) * sign(p.y);
}

// SDF Operations
float opUnion(float d1, float d2) { return min(d1, d2); }
float opSubtraction(float d1, float d2) { return max(-d1, d2); }
float opIntersection(float d1, float d2) { return max(d1, d2); }

// Smooth minimum
float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return min(a, b) - h*h*k * 0.25;
}
```

---

## 4. Ray Marching

```glsl
// Scene SDF
float map(vec3 p) {
    float sphere = length(p) - 1.0;
    float ground = p.y + 1.0;
    return min(sphere, ground);
}

// Ray marching function
float rayMarch(vec3 ro, vec3 rd) {
    float t = 0.0;
    
    for (int i = 0; i < 100; i++) {
        vec3 p = ro + rd * t;
        float d = map(p);
        
        if (d < 0.001) break;
        if (t > 100.0) break;
        
        t += d;
    }
    
    return t;
}

// Normal calculation
vec3 calcNormal(vec3 p) {
    vec2 e = vec2(0.001, 0.0);
    return normalize(vec3(
        map(p + e.xyy) - map(p - e.xyy),
        map(p + e.yxy) - map(p - e.yxy),
        map(p + e.yyx) - map(p - e.yyx)
    ));
}

// Main shader
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = (fragCoord - 0.5 * iResolution.xy) / iResolution.y;
    
    // Camera
    vec3 ro = vec3(0, 0, -3);
    vec3 rd = normalize(vec3(uv, 1.0));
    
    // Ray march
    float t = rayMarch(ro, rd);
    vec3 p = ro + rd * t;
    
    // Lighting
    vec3 normal = calcNormal(p);
    vec3 lightDir = normalize(vec3(1, 1, -1));
    float diff = max(dot(normal, lightDir), 0.0);
    
    vec3 col = vec3(diff);
    
    fragColor = vec4(col, 1.0);
}
```

---

## 5. Color Manipulation

```glsl
// RGB to HSV
vec3 rgb2hsv(vec3 c) {
    vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
    vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
    vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
    
    float d = q.x - min(q.w, q.y);
    float e = 1.0e-10;
    return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}

// HSV to RGB
vec3 hsv2rgb(vec3 c) {
    vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
    return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

// Color palette generation (Inigo Quilez)
vec3 palette(float t, vec3 a, vec3 b, vec3 c, vec3 d) {
    return a + b * cos(6.28318 * (c * t + d));
}

// Usage
vec3 col = palette(uv.x, 
    vec3(0.5, 0.5, 0.5),
    vec3(0.5, 0.5, 0.5),
    vec3(1.0, 1.0, 1.0),
    vec3(0.0, 0.33, 0.67)
);

// Desaturation
float luminance = dot(color.rgb, vec3(0.299, 0.587, 0.114));
vec3 desaturated = mix(color.rgb, vec3(luminance), amount);

// Contrast
vec3 contrast = (color.rgb - 0.5) * contrastAmount + 0.5;

// Exposure
vec3 exposed = color.rgb * pow(2.0, exposure);
```

---

## 6. Domain Repetition

```glsl
// Repeat in 1D
float pMod1(inout float p, float size) {
    float halfsize = size * 0.5;
    float c = floor((p + halfsize)/size);
    p = mod(p + halfsize, size) - halfsize;
    return c;
}

// Repeat in 2D
vec2 pMod2(inout vec2 p, vec2 size) {
    vec2 c = floor((p + size*0.5)/size);
    p = mod(p + size*0.5, size) - size*0.5;
    return c;
}

// Polar repetition
float pModPolar(inout vec2 p, float repetitions) {
    float angle = 2.0*PI/repetitions;
    float a = atan(p.y, p.x) + angle/2.;
    float r = length(p);
    float c = floor(a/angle);
    a = mod(a,angle) - angle/2.;
    p = vec2(cos(a), sin(a))*r;
    return c;
}

// Usage
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 p = fragCoord / iResolution.xy;
    p = p * 2.0 - 1.0;
    p.x *= iResolution.x / iResolution.y;
    
    // Repeat space
    vec2 id = pMod2(p, vec2(0.5));
    
    // Draw circle in each cell
    float d = length(p) - 0.2;
    
    vec3 col = vec3(step(d, 0.0));
    fragColor = vec4(col, 1.0);
}
```

---

## 7. Rotation & Transformation

```glsl
// 2D rotation
mat2 rot2D(float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return mat2(c, -s, s, c);
}

// Usage
vec2 rotated = rot2D(time) * uv;

// 3D rotation matrices
mat3 rotateX(float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return mat3(
        1, 0, 0,
        0, c, -s,
        0, s, c
    );
}

mat3 rotateY(float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return mat3(
        c, 0, s,
        0, 1, 0,
        -s, 0, c
    );
}

mat3 rotateZ(float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return mat3(
        c, -s, 0,
        s, c, 0,
        0, 0, 1
    );
}

// Arbitrary axis rotation (Rodriguez formula)
mat3 rotateAxis(vec3 axis, float angle) {
    axis = normalize(axis);
    float s = sin(angle);
    float c = cos(angle);
    float oc = 1.0 - c;
    
    return mat3(
        oc * axis.x * axis.x + c,
        oc * axis.x * axis.y - axis.z * s,
        oc * axis.z * axis.x + axis.y * s,
        
        oc * axis.x * axis.y + axis.z * s,
        oc * axis.y * axis.y + c,
        oc * axis.y * axis.z - axis.x * s,
        
        oc * axis.z * axis.x - axis.y * s,
        oc * axis.y * axis.z + axis.x * s,
        oc * axis.z * axis.z + c
    );
}
```

---

## 🎯 Key Takeaways

1. **Noise**: Essential for procedural generation
2. **SDFs**: Powerful for ray marching
3. **Domain Repetition**: Create infinite patterns efficiently
4. **Color Spaces**: HSV easier for manipulation
5. **Built-ins**: Use GLSL built-in functions for performance

---

## 📚 Next Steps

- Complete [exercises](../exercises/02-shader-patterns.md)
- Explore [examples](../examples/02-shader-patterns/)
- Study [Post-Processing](./03-post-processing-effects.md)
