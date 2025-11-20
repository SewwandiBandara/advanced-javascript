/**
 * Main Game Class
 * Orchestrates all game systems
 */

import * as THREE from 'three';
import { World } from '../ecs/World.js';
import { GameLoop } from './GameLoop.js';
import { EventEmitter } from '../utils/EventEmitter.js';
import { Renderer } from '../engine/Renderer.js';
import { InputManager } from '../engine/InputManager.js';
import { Config } from '../utils/Config.js';

// Systems (we'll import these after creating them)
// import { RenderSystem } from '../systems/RenderSystem.js';
// For now, we'll create a basic version

export class Game extends EventEmitter {
  constructor(canvas) {
    super();

    this.canvas = canvas;
    this.world = new World();
    this.renderer = null;
    this.input = null;
    this.loop = null;

    // Game state
    this.state = 'loading'; // loading, menu, playing, paused, gameover
    this.score = 0;
    this.level = 1;

    // Scene
    this.scene = new THREE.Scene();
    this.camera = null;

    // Timing
    this.timeElapsed = 0;
  }

  /**
   * Initialize game (async for asset loading)
   */
  async init() {
    console.log('Initializing game...');

    // Create renderer
    this.renderer = new Renderer(this.canvas);
    this.camera = this.renderer.camera;

    // Create input manager
    this.input = new InputManager(this.canvas);

    // Set up scene
    this.setupScene();

    // Load assets
    await this.loadAssets();

    // Initialize systems
    this.initializeSystems();

    // Create game loop
    this.loop = new GameLoop(
      (dt) => this.update(dt),
      (alpha) => this.render(alpha),
      Config.GAME.TARGET_FPS
    );

    // Create initial game objects
    this.createInitialObjects();

    console.log('Game initialized');
    this.state = 'menu';
  }

  /**
   * Set up basic scene
   */
  setupScene() {
    // Add lights
    const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);

    // Add starfield background
    this.createStarfield();

    // Set background color
    this.scene.background = new THREE.Color(0x0a0e27);
    this.scene.fog = new THREE.Fog(0x0a0e27, 50, 200);
  }

  /**
   * Create starfield
   */
  createStarfield() {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const colors = [];

    for (let i = 0; i < 5000; i++) {
      // Random position in sphere
      const radius = 200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      vertices.push(x, y, z);

      // Random color (blue/white)
      const color = Math.random() > 0.3 ? 1 : 0.5 + Math.random() * 0.5;
      colors.push(color, color, 1);
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.8
    });

    const stars = new THREE.Points(geometry, material);
    this.scene.add(stars);
  }

  /**
   * Load game assets
   */
  async loadAssets() {
    console.log('Loading assets...');

    // Simulate loading progress
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      await new Promise(resolve => setTimeout(resolve, 100));
      this.emit('loadProgress', i / steps);
    }

    console.log('Assets loaded');
  }

  /**
   * Initialize game systems
   */
  initializeSystems() {
    console.log('Initializing systems...');

    // Add systems here when we create them
    // this.world.addSystem(new RenderSystem(this.world, this.renderer, this.scene));
    // this.world.addSystem(new PhysicsSystem(this.world));
    // etc.

    console.log('Systems initialized');
  }

  /**
   * Create initial game objects
   */
  createInitialObjects() {
    // Create player
    this.createPlayer();

    // Create some test objects
    this.createTestCube();
  }

  /**
   * Create player entity
   */
  createPlayer() {
    // Create simple player ship
    const geometry = new THREE.ConeGeometry(0.5, 2, 4);
    const material = new THREE.MeshStandardMaterial({
      color: 0x64c8ff,
      emissive: 0x64c8ff,
      emissiveIntensity: 0.2
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(0, 0, 0);
    this.scene.add(mesh);

    this.playerMesh = mesh;

    // Position camera behind player
    this.camera.position.set(0, 5, -15);
    this.camera.lookAt(0, 0, 0);
  }

  /**
   * Create test cube
   */
  createTestCube() {
    const geometry = new THREE.BoxGeometry(2, 2, 2);
    const material = new THREE.MeshStandardMaterial({
      color: 0xff6b9d
    });
    const cube = new THREE.Mesh(geometry, material);
    cube.position.set(5, 0, 10);
    this.scene.add(cube);

    this.testCube = cube;
  }

  /**
   * Start game
   */
  start() {
    console.log('Starting game...');
    this.state = 'playing';
    this.loop.start();
  }

  /**
   * Pause game
   */
  pause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.loop.stop();
    }
  }

  /**
   * Resume game
   */
  resume() {
    if (this.state === 'paused') {
      this.state = 'playing';
      this.loop.start();
    }
  }

  /**
   * Check if game is playing
   */
  isPlaying() {
    return this.state === 'playing';
  }

  /**
   * Update game state (fixed timestep)
   */
  update(dt) {
    if (this.state !== 'playing') return;

    this.timeElapsed += dt;

    // Update input
    this.input.update();

    // Update world (all systems)
    this.world.update(dt);

    // Simple player movement
    this.updatePlayer(dt);

    // Rotate test cube
    if (this.testCube) {
      this.testCube.rotation.x += dt;
      this.testCube.rotation.y += dt * 0.5;
    }
  }

  /**
   * Simple player movement
   */
  updatePlayer(dt) {
    if (!this.playerMesh) return;

    const speed = 10;
    const rotSpeed = 2;

    // WASD movement
    if (this.input.isKeyDown('KeyW')) {
      this.playerMesh.position.z += speed * dt;
    }
    if (this.input.isKeyDown('KeyS')) {
      this.playerMesh.position.z -= speed * dt;
    }
    if (this.input.isKeyDown('KeyA')) {
      this.playerMesh.position.x -= speed * dt;
    }
    if (this.input.isKeyDown('KeyD')) {
      this.playerMesh.position.x += speed * dt;
    }

    // QE rotation
    if (this.input.isKeyDown('KeyQ')) {
      this.playerMesh.rotation.z += rotSpeed * dt;
    }
    if (this.input.isKeyDown('KeyE')) {
      this.playerMesh.rotation.z -= rotSpeed * dt;
    }

    // Camera follows player
    const playerPos = this.playerMesh.position;
    const targetCamPos = new THREE.Vector3(
      playerPos.x,
      playerPos.y + 5,
      playerPos.z - 15
    );

    this.camera.position.lerp(targetCamPos, 0.1);
    this.camera.lookAt(playerPos);
  }

  /**
   * Render game (variable timestep)
   */
  render(alpha) {
    // Render scene
    this.renderer.render(this.scene, this.camera);

    // Render UI
    this.renderUI();
  }

  /**
   * Render UI
   */
  renderUI() {
    // UI will be rendered by UI system or DOM elements
    // For now, just log FPS if debug enabled
    if (Config.DEBUG.SHOW_FPS && this.loop) {
      // Could update a DOM element here
      // document.getElementById('fps').textContent = `FPS: ${this.loop.getFPS()}`;
    }
  }

  /**
   * Handle window resize
   */
  handleResize() {
    this.renderer.handleResize();
  }
}
