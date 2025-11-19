# Performance Optimization & WebXR

## 🎯 What You'll Learn

- Performance profiling and monitoring
- Level of Detail (LOD)
- Instanced rendering
- Frustum culling
- Texture and geometry optimization
- WebXR basics

---

## 1. Performance Monitoring

```javascript
import Stats from 'three/addons/libs/stats.module.js';

const stats = new Stats();
document.body.appendChild(stats.dom);

function animate() {
  stats.begin();
  renderer.render(scene, camera);
  stats.end();
}

// Check renderer info
console.log(renderer.info);
// { render: { calls, triangles }, memory: { geometries, textures } }
```

---

## 2. Level of Detail (LOD)

```javascript
import { LOD } from 'three';

const lod = new LOD();

// High detail (close)
const highDetail = new THREE.Mesh(
  new THREE.SphereGeometry(1, 32, 32),
  material
);
lod.addLevel(highDetail, 0);  // distance 0

// Medium detail
const mediumDetail = new THREE.Mesh(
  new THREE.SphereGeometry(1, 16, 16),
  material
);
lod.addLevel(mediumDetail, 10);  // distance 10

// Low detail (far)
const lowDetail = new THREE.Mesh(
  new THREE.SphereGeometry(1, 8, 8),
  material
);
lod.addLevel(lowDetail, 20);  // distance 20

scene.add(lod);

// Update LOD based on camera distance
function animate() {
  lod.update(camera);
}
```

---

## 3. Instanced Rendering

```javascript
import { InstancedMesh } from 'three';

const count = 1000;
const geometry = new THREE.BoxGeometry(0.1, 0.1, 0.1);
const material = new THREE.MeshStandardMaterial();

const instancedMesh = new InstancedMesh(geometry, material, count);

// Set transforms for each instance
const matrix = new THREE.Matrix4();
const position = new THREE.Vector3();
const rotation = new THREE.Euler();
const quaternion = new THREE.Quaternion();
const scale = new THREE.Vector3(1, 1, 1);

for (let i = 0; i < count; i++) {
  position.set(
    (Math.random() - 0.5) * 10,
    (Math.random() - 0.5) * 10,
    (Math.random() - 0.5) * 10
  );

  rotation.set(
    Math.random() * Math.PI,
    Math.random() * Math.PI,
    0
  );

  quaternion.setFromEuler(rotation);

  matrix.compose(position, quaternion, scale);
  instancedMesh.setMatrixAt(i, matrix);
}

scene.add(instancedMesh);
```

---

## 4. Optimization Techniques

```javascript
// Dispose unused resources
geometry.dispose();
material.dispose();
texture.dispose();

// Frustum culling (enabled by default)
mesh.frustumCulled = true;

// Reduce pixel ratio on low-end devices
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Use BufferGeometry
const geometry = new THREE.BufferGeometry();

// Merge geometries
import { mergeBufferGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const mergedGeometry = mergeBufferGeometries([geo1, geo2, geo3]);

// Texture compression
// Use KTX2 compressed textures

// Reduce draw calls
// Use instancing, merge geometries

// Shadow optimization
directionalLight.shadow.mapSize.set(1024, 1024);  // Lower resolution
renderer.shadowMap.autoUpdate = false;  // Manual updates
```

---

## 5. WebXR Basics

```javascript
// Check WebXR support
if ('xr' in navigator) {
  navigator.xr.isSessionSupported('immersive-vr').then((supported) => {
    if (supported) {
      // Add VR button
      document.body.appendChild(VRButton.createButton(renderer));
      renderer.xr.enabled = true;
    }
  });
}

// VR-compatible animation loop
renderer.setAnimationLoop(function() {
  renderer.render(scene, camera);
});

// Controllers
const controller1 = renderer.xr.getController(0);
const controller2 = renderer.xr.getController(1);
scene.add(controller1);
scene.add(controller2);
```

---

## 🎯 Key Takeaways

1. **Monitor**: Use Stats.js and renderer.info
2. **LOD**: Reduce detail for distant objects
3. **Instancing**: Render many identical objects efficiently
4. **Dispose**: Clean up unused resources
5. **Optimize**: Shadows, textures, geometry complexity
6. **WebXR**: Enable immersive experiences

---

## 📚 Resources

- [Three.js Performance Tips](https://threejs.org/docs/#manual/en/introduction/How-to-update-things)
- [WebXR Device API](https://developer.mozilla.org/en-US/docs/Web/API/WebXR_Device_API)
