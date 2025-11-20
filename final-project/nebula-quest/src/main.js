/**
 * Nebula Quest - Main Entry Point
 * Demonstrates: Phase 1 (ES6+ modules, async/await), Phase 2 (Service Workers)
 */

import { Game } from './game/Game.js';
import { Config } from './utils/Config.js';

// Loading screen elements
const loadingScreen = document.getElementById('loading-screen');
const progressBar = document.getElementById('progress-bar');
const errorScreen = document.getElementById('error-screen');
const errorMessage = document.getElementById('error-message');

/**
 * Update loading progress
 */
function updateProgress(percent, message = '') {
  progressBar.style.width = `${percent}%`;
  if (message) {
    document.querySelector('.loading-text').textContent = message;
  }
}

/**
 * Show error screen
 */
function showError(error) {
  console.error('Game Error:', error);
  errorMessage.textContent = error.message || 'An unknown error occurred';
  errorScreen.classList.add('visible');
  loadingScreen.classList.add('hidden');
}

/**
 * Hide loading screen
 */
function hideLoading() {
  setTimeout(() => {
    loadingScreen.classList.add('hidden');
  }, 500);
}

/**
 * Check browser compatibility
 */
function checkCompatibility() {
  const errors = [];

  // Check WebGL 2
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2');
  if (!gl) {
    errors.push('WebGL 2.0 is not supported');
  }

  // Check Web Audio API
  if (!window.AudioContext && !window.webkitAudioContext) {
    errors.push('Web Audio API is not supported');
  }

  // Check for required ES6+ features
  try {
    // Test async/await
    eval('(async () => {})');
    // Test classes
    eval('class Test {}');
    // Test modules (already using them)
  } catch (e) {
    errors.push('Modern JavaScript features not supported');
  }

  return errors;
}

/**
 * Initialize and start the game
 */
async function init() {
  try {
    updateProgress(10, 'Checking compatibility...');

    // Check browser compatibility
    const compatErrors = checkCompatibility();
    if (compatErrors.length > 0) {
      throw new Error(compatErrors.join(', '));
    }

    updateProgress(20, 'Initializing game...');

    // Get canvas
    const canvas = document.getElementById('game-canvas');
    if (!canvas) {
      throw new Error('Game canvas not found');
    }

    // Create game instance
    const game = new Game(canvas);

    // Set up progress callback
    game.on('loadProgress', (progress) => {
      updateProgress(20 + progress * 70, `Loading assets... ${Math.floor(progress * 100)}%`);
    });

    updateProgress(30, 'Loading game assets...');

    // Initialize game (load assets, set up systems)
    await game.init();

    updateProgress(90, 'Starting game...');

    // Start game loop
    game.start();

    updateProgress(100, 'Ready!');

    // Hide loading screen
    hideLoading();

    // Focus on canvas for keyboard input
    canvas.focus();

    // Handle window resize
    window.addEventListener('resize', () => {
      game.handleResize();
    });

    // Handle visibility change (pause when tab not visible)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        game.pause();
      } else {
        game.resume();
      }
    });

    // Prevent accidental page unload
    window.addEventListener('beforeunload', (e) => {
      if (game.isPlaying()) {
        e.preventDefault();
        e.returnValue = 'Game in progress. Are you sure you want to leave?';
        return e.returnValue;
      }
    });

    // Global error handler
    window.addEventListener('error', (e) => {
      console.error('Runtime error:', e.error);
      if (Config.DEBUG.enabled) {
        game.pause();
      }
    });

    // Expose game instance for debugging
    if (Config.DEBUG.enabled) {
      window.game = game;
      console.log('%cDebug mode enabled', 'color: #64c8ff; font-size: 16px; font-weight: bold');
      console.log('Access game instance via window.game');
    }

    console.log('%cNebula Quest', 'color: #64c8ff; font-size: 24px; font-weight: bold');
    console.log('%cGame started successfully!', 'color: #4ade80; font-size: 14px');

  } catch (error) {
    showError(error);
  }
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Handle service worker updates
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    console.log('New service worker activated');
    // Could show notification to user about update
  });
}
