/**
 * Global Configuration
 * Centralized config for easy tweaking
 */

export const Config = {
  // Game metadata
  GAME: {
    TITLE: 'Nebula Quest',
    VERSION: '1.0.0',
    TARGET_FPS: 60
  },

  // Physics settings
  PHYSICS: {
    GRAVITY: [0, -9.81, 0],
    FIXED_TIMESTEP: 1 / 60,
    MAX_SUBSTEPS: 5,
    COLLISION_ITERATIONS: 10
  },

  // Graphics settings
  GRAPHICS: {
    SHADOW_MAP_SIZE: 2048,
    ANTIALIAS: true,
    ANISOTROPY: 16,
    POST_PROCESSING: true,
    BLOOM_STRENGTH: 1.5,
    BLOOM_RADIUS: 0.4,
    BLOOM_THRESHOLD: 0.85,
    PARTICLE_COUNT: 10000
  },

  // Audio settings
  AUDIO: {
    MASTER_VOLUME: 1.0,
    MUSIC_VOLUME: 0.7,
    SFX_VOLUME: 1.0,
    SPATIAL_AUDIO: true
  },

  // Player settings
  PLAYER: {
    SPEED: 20,
    BOOST_SPEED: 40,
    ROTATION_SPEED: 2,
    MAX_HEALTH: 100,
    MAX_SHIELD: 50,
    SHIELD_REGEN: 5, // per second
    INVULNERABILITY_TIME: 2 // seconds after hit
  },

  // Weapon settings
  WEAPONS: {
    LASER: {
      DAMAGE: 10,
      FIRE_RATE: 5, // shots per second
      PROJECTILE_SPEED: 80,
      ENERGY_COST: 1
    },
    MISSILE: {
      DAMAGE: 50,
      FIRE_RATE: 1,
      PROJECTILE_SPEED: 40,
      TURN_RATE: 3,
      LOCK_TIME: 1.5
    },
    PLASMA: {
      DAMAGE: 25,
      FIRE_RATE: 3,
      PROJECTILE_SPEED: 60,
      SPLASH_RADIUS: 5
    }
  },

  // Enemy settings
  ENEMIES: {
    SPAWN_RATE: 2.0, // per second
    MAX_ACTIVE: 20,
    FIGHTER: {
      HEALTH: 30,
      SPEED: 15,
      DAMAGE: 5,
      POINTS: 100
    },
    CRUISER: {
      HEALTH: 100,
      SPEED: 8,
      DAMAGE: 15,
      POINTS: 500
    },
    BOSS: {
      HEALTH: 1000,
      SPEED: 5,
      DAMAGE: 25,
      POINTS: 5000
    }
  },

  // World generation
  WORLD: {
    SIZE: 1000,
    ASTEROID_COUNT: 100,
    NEBULA_DENSITY: 0.3,
    STAR_DENSITY: 5000
  },

  // Camera settings
  CAMERA: {
    FOV: 75,
    NEAR: 0.1,
    FAR: 1000,
    FOLLOW_DISTANCE: 20,
    FOLLOW_HEIGHT: 8,
    SMOOTHNESS: 0.1,
    SHAKE_INTENSITY: 0.5
  },

  // UI settings
  UI: {
    CROSSHAIR: true,
    MINIMAP: true,
    HUD: true,
    DAMAGE_INDICATORS: true
  },

  // Network settings (for multiplayer)
  NETWORK: {
    SERVER_URL: 'ws://localhost:8080',
    RECONNECT_ATTEMPTS: 3,
    RECONNECT_DELAY: 2000,
    PING_INTERVAL: 1000
  },

  // Performance settings
  PERFORMANCE: {
    FRUSTUM_CULLING: true,
    LOD_ENABLED: true,
    LOD_DISTANCES: [20, 50, 100],
    OBJECT_POOLING: true,
    MAX_PARTICLES: 10000,
    MAX_LIGHTS: 8,
    SHADOW_CASCADE: true
  },

  // Debug settings
  DEBUG: {
    enabled: true, // Set to false for production
    SHOW_FPS: true,
    SHOW_STATS: true,
    SHOW_COLLIDERS: false,
    SHOW_GRID: false,
    SHOW_AI_PATHS: false,
    GOD_MODE: false,
    INFINITE_AMMO: false,
    WIREFRAME: false
  },

  // Input bindings
  INPUT: {
    // Keyboard
    MOVE_FORWARD: 'KeyW',
    MOVE_BACKWARD: 'KeyS',
    MOVE_LEFT: 'KeyA',
    MOVE_RIGHT: 'KeyD',
    MOVE_UP: 'Space',
    MOVE_DOWN: 'ShiftLeft',
    ROLL_LEFT: 'KeyQ',
    ROLL_RIGHT: 'KeyE',
    FIRE_PRIMARY: 'Mouse0',
    FIRE_SECONDARY: 'Mouse2',
    BOOST: 'ShiftLeft',
    BRAKE: 'ControlLeft',
    TOGGLE_UI: 'Tab',
    PAUSE: 'Escape',

    // Gamepad
    GAMEPAD_DEADZONE: 0.15,
    GAMEPAD_SENSITIVITY: 1.0
  },

  // Asset paths
  ASSETS: {
    MODELS: '/assets/models/',
    TEXTURES: '/assets/textures/',
    AUDIO: '/assets/audio/',
    SHADERS: '/src/graphics/shaders/'
  }
};

// Make config immutable in production
if (!Config.DEBUG.enabled) {
  Object.freeze(Config);
}

export default Config;
