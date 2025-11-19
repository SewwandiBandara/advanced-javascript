# 3D Model Loading & Physics

## 🎯 What You'll Learn

- Loading GLTF/GLB models
- Animations and skinned meshes
- Cannon.js physics integration
- Collision detection
- Raycasting for interactions

---

## 1. GLTF Model Loading

```javascript
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const gltfLoader = new GLTFLoader();

gltfLoader.load(
  '/models/scene.glb',
  (gltf) => {
    const model = gltf.scene;

    // Scale and position
    model.scale.set(0.5, 0.5, 0.5);
    model.position.set(0, 0, 0);

    // Enable shadows
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    scene.add(model);

    // Animations
    if (gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(model);
      const action = mixer.clipAction(gltf.animations[0]);
      action.play();
    }
  },
  (progress) => {
    console.log((progress.loaded / progress.total * 100) + '% loaded');
  },
  (error) => {
    console.error('Error loading model', error);
  }
);

// Update animations
const clock = new THREE.Clock();

function animate() {
  const delta = clock.getDelta();
  if (mixer) mixer.update(delta);
  renderer.render(scene, camera);
}
```

---

## 2. Cannon.js Physics

```javascript
import * as CANNON from 'cannon-es';

// Create physics world
const world = new CANNON.World();
world.gravity.set(0, -9.82, 0);

// Create physics body
const sphereShape = new CANNON.Sphere(0.5);
const sphereBody = new CANNON.Body({
  mass: 1,
  position: new CANNON.Vec3(0, 5, 0),
  shape: sphereShape
});
world.addBody(sphereBody);

// Create Three.js mesh
const sphereGeometry = new THREE.SphereGeometry(0.5);
const sphereMaterial = new THREE.MeshStandardMaterial();
const sphereMesh = new THREE.Mesh(sphereGeometry, sphereMaterial);
scene.add(sphereMesh);

// Update loop
function animate() {
  world.step(1 / 60);

  // Copy physics to mesh
  sphereMesh.position.copy(sphereBody.position);
  sphereMesh.quaternion.copy(sphereBody.quaternion);

  renderer.render(scene, camera);
}
```

---

## 3. Raycasting

```javascript
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', (event) => {
  // Normalize mouse coordinates
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  // Update raycaster
  raycaster.setFromCamera(mouse, camera);

  // Check intersections
  const intersects = raycaster.intersectObjects(scene.children, true);

  if (intersects.length > 0) {
    const object = intersects[0].object;
    console.log('Clicked:', object);

    // Change color on click
    object.material.color.set(0xff0000);
  }
});
```

---

## 🎯 Key Takeaways

1. **GLTF**: Standard format for 3D models on web
2. **Physics**: Cannon.js for realistic simulations
3. **Raycasting**: For mouse picking and interactions
4. **Sync**: Keep physics bodies and meshes in sync

---

## 📚 Resources

- [glTF Sample Models](https://github.com/KhronosGroup/glTF-Sample-Models)
- [Cannon.js Documentation](https://pmndrs.github.io/cannon-es/)
