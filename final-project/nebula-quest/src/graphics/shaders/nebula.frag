// Nebula Fragment Shader
// Demonstrates: Phase 5 (Custom shaders, noise functions)

precision highp float;

uniform float u_time;
uniform vec3 u_color;
uniform float u_intensity;

varying vec2 v_uv;
varying vec3 v_position;
varying vec3 v_normal;

// Simple noise function
float noise(vec3 p) {
  return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
}

// 3D Simplex noise (simplified)
float snoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);

  // Smooth interpolation
  f = f * f * (3.0 - 2.0 * f);

  float n = noise(i);
  return n;
}

// Fractal Brownian Motion
float fbm(vec3 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;

  for (int i = 0; i < 5; i++) {
    value += amplitude * snoise(p * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }

  return value;
}

void main() {
  vec2 uv = v_uv;
  vec3 pos = v_position;

  // Animated noise
  float time = u_time * 0.1;
  vec3 noisePos = pos + vec3(time, time * 0.5, 0.0);

  // Multi-octave noise
  float n = fbm(noisePos * 2.0);

  // Color gradient
  vec3 color1 = vec3(0.1, 0.2, 0.5); // Deep blue
  vec3 color2 = vec3(0.8, 0.3, 0.5); // Purple
  vec3 color3 = vec3(0.2, 0.6, 0.8); // Cyan

  vec3 finalColor = mix(color1, color2, n);
  finalColor = mix(finalColor, color3, smoothstep(0.3, 0.7, n));

  // Add custom color tint
  finalColor *= u_color;

  // Add glow
  float glow = pow(n, 2.0) * u_intensity;
  finalColor += vec3(glow);

  // Alpha based on noise
  float alpha = n * 0.8;

  gl_FragColor = vec4(finalColor, alpha);
}
