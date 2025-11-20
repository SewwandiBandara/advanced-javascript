// Nebula Vertex Shader
// Demonstrates: Phase 5 (GLSL programming)

varying vec2 v_uv;
varying vec3 v_position;
varying vec3 v_normal;

void main() {
  v_uv = uv;
  v_position = position;
  v_normal = normal;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
