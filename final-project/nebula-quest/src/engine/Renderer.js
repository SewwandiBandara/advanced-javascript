/**
 * Renderer - WebGL + Three.js hybrid renderer
 * Demonstrates: Phase 4 (Three.js), Phase 5 (WebGL)
 */

import * as THREE from 'three';
import { Config } from '../utils/Config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;

    // Set canvas size
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    // Create WebGL 2 context
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: Config.GRAPHICS.ANTIALIAS,
      powerPreference: 'high-performance'
    });

    if (!gl) {
      throw new Error('WebGL 2 not supported');
    }

    // Create Three.js renderer with existing context
    this.threeRenderer = new THREE.WebGLRenderer({
      canvas,
      context: gl,
      alpha: false,
      antialias: Config.GRAPHICS.ANTIALIAS,
      powerPreference: 'high-performance'
    });

    this.threeRenderer.setSize(this.width, this.height);
    this.threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Enable shadows
    this.threeRenderer.shadowMap.enabled = true;
    this.threeRenderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Create camera
    this.camera = new THREE.PerspectiveCamera(
      Config.CAMERA.FOV,
      this.width / this.height,
      Config.CAMERA.NEAR,
      Config.CAMERA.FAR
    );

    // Post-processing (if enabled)
    this.composer = null;
    if (Config.GRAPHICS.POST_PROCESSING) {
      this.setupPostProcessing();
    }

    console.log('Renderer initialized');
  }

  /**
   * Set up post-processing pipeline
   */
  setupPostProcessing() {
    // We would import EffectComposer here
    // For basic version, skip post-processing
    // import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
    console.log('Post-processing would be initialized here');
  }

  /**
   * Render scene
   * @param {THREE.Scene} scene - Scene to render
   * @param {THREE.Camera} camera - Camera to use
   */
  render(scene, camera = this.camera) {
    if (this.composer && Config.GRAPHICS.POST_PROCESSING) {
      this.composer.render();
    } else {
      this.threeRenderer.render(scene, camera);
    }
  }

  /**
   * Handle window resize
   */
  handleResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    // Update camera
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();

    // Update renderer
    this.threeRenderer.setSize(this.width, this.height);
    this.threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Update composer
    if (this.composer) {
      this.composer.setSize(this.width, this.height);
    }
  }

  /**
   * Get screenshot as data URL
   * @returns {string} Data URL
   */
  screenshot() {
    return this.canvas.toDataURL('image/png');
  }

  /**
   * Clean up resources
   */
  dispose() {
    this.threeRenderer.dispose();
    if (this.composer) {
      this.composer.dispose?.();
    }
  }
}
