# Nebula Quest - 3D Space Combat & Exploration Game

![Game Banner](./docs/banner.png)

**A comprehensive 3D game project showcasing advanced JavaScript, WebGL, Three.js, and modern web technologies.**

## Overview

Nebula Quest is an immersive 3D space shooter that combines exploration, combat, and stunning visual effects. This project demonstrates mastery of all 8 phases of the Advanced JavaScript course, from core JavaScript concepts to professional game development practices.

## Features

### Core Gameplay
- 🚀 **Space Combat** - Fast-paced 3D shooting mechanics
- 🌌 **Exploration** - Procedurally generated space environments
- 💥 **Power-ups** - Collect resources and upgrade your ship
- 🎯 **Missions** - Dynamic objectives and challenges
- 🏆 **Progression** - Unlock new ships and weapons

### Technical Highlights
- ⚡ **Custom WebGL Engine** - Hybrid WebGL + Three.js renderer
- 🎨 **Custom Shaders** - GLSL shaders for nebulas, particles, and effects
- 🧩 **ECS Architecture** - Entity Component System for scalability
- ⚙️ **Physics Engine** - Custom collision detection and rigid body dynamics
- 🤖 **AI System** - Enemy pathfinding with A* algorithm
- 🎵 **3D Audio** - Spatial audio with Web Audio API
- 🌐 **PWA Support** - Offline gameplay and installable
- 👥 **Multiplayer** - Real-time WebSocket multiplayer (optional)
- 📱 **Mobile Support** - Touch controls and responsive design

## Course Concepts Demonstrated

### Phase 1: Advanced JavaScript
- ES6+ modules and classes
- Async/await for asset loading
- Promises and error handling
- Advanced array methods
- Closures and scope
- Design patterns (Singleton, Factory, Observer)

### Phase 2: DOM & Browser APIs
- Service Workers for offline support
- Web Workers for physics calculations
- Canvas API for UI elements
- Web Audio API for sound
- Intersection Observer for optimization
- RequestAnimationFrame for game loop

### Phase 3: CSS Animations
- CSS transitions for UI
- Keyframe animations for menus
- CSS Grid/Flexbox for layout
- Custom properties for theming
- Scroll-based animations

### Phase 4: Three.js & 3D Graphics
- Scene setup and management
- PBR materials and lighting
- Custom geometries
- Texture mapping
- Model loading (GLTF)
- Particle systems
- Post-processing effects
- Camera controls

### Phase 5: WebGL & Shaders
- Raw WebGL rendering
- Custom vertex/fragment shaders
- Procedural textures
- Noise functions (Perlin, Simplex)
- Post-processing pipeline
- Framebuffer objects
- Shader optimizations

### Phase 6: Game Development
- Game loop architecture
- Entity Component System
- Input handling (keyboard, mouse, gamepad, touch)
- Collision detection (AABB, sphere, ray)
- Physics simulation
- AI pathfinding (A*)
- State management
- Object pooling

### Phase 7: Modern Web Architecture
- Modular architecture
- Build tools (Vite)
- Code splitting
- Asset optimization
- Progressive enhancement
- Error boundaries

### Phase 8: Professional Practices
- Clean code principles
- Documentation
- Performance profiling
- Testing strategies
- Deployment pipeline
- Version control best practices

## Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- Modern browser with WebGL 2 support

### Quick Start

```bash
# Navigate to project
cd final-project/nebula-quest

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Commands

```bash
npm run dev          # Start dev server with HMR
npm run build        # Production build
npm run preview      # Preview production build
npm run lint         # Lint code
npm run format       # Format code with Prettier
npm run test         # Run tests
```

## Game Controls

### Keyboard
- **WASD** - Move ship
- **Mouse** - Aim and rotate
- **Left Click** - Fire primary weapon
- **Right Click** - Fire secondary weapon
- **Space** - Boost
- **Shift** - Brake
- **Q/E** - Roll left/right
- **Tab** - Toggle UI
- **Esc** - Pause menu

### Gamepad
- **Left Stick** - Move
- **Right Stick** - Aim
- **RT** - Fire primary
- **LT** - Fire secondary
- **A** - Boost
- **B** - Brake
- **Start** - Pause

### Touch (Mobile)
- **Left Joystick** - Move
- **Right Joystick** - Aim
- **Fire Button** - Shoot

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed technical architecture.

### High-Level Structure

```
┌─────────────────────────────────────────┐
│          Game Loop (RAF)                │
├─────────────────────────────────────────┤
│  Input → Systems → Physics → Render    │
└─────────────────────────────────────────┘

Entity Component System (ECS)
├── Entities (game objects)
├── Components (data)
└── Systems (logic)
    ├── PhysicsSystem
    ├── RenderSystem
    ├── AISystem
    ├── CollisionSystem
    └── ParticleSystem

Rendering Pipeline
├── WebGL Context
├── Three.js Scene
├── Custom Shaders
├── Post-Processing
└── UI Overlay
```

## API Documentation

See [API.md](./API.md) for complete API reference.

## Project Structure

```
nebula-quest/
├── public/              # Static assets
│   ├── assets/         # Models, textures, audio
│   └── icons/          # PWA icons
├── src/
│   ├── main.js         # Entry point
│   ├── game/           # Core game logic
│   ├── engine/         # Rendering engine
│   ├── ecs/            # Entity Component System
│   ├── components/     # ECS components
│   ├── systems/        # ECS systems
│   ├── physics/        # Physics engine
│   ├── ai/             # AI and pathfinding
│   ├── graphics/       # Shaders and effects
│   ├── audio/          # Audio system
│   ├── networking/     # Multiplayer
│   ├── procedural/     # Procedural generation
│   ├── ui/             # User interface
│   ├── utils/          # Utilities
│   └── workers/        # Web Workers
├── styles/             # CSS styles
├── sw.js              # Service Worker
└── docs/              # Documentation
```

## Performance Optimizations

- **Object Pooling** - Reuse objects to minimize GC
- **Frustum Culling** - Only render visible objects
- **LOD System** - Level of detail based on distance
- **Instanced Rendering** - Efficient rendering of similar objects
- **Web Workers** - Offload physics to background thread
- **Asset Compression** - Optimized textures and models
- **Code Splitting** - Lazy load non-critical code
- **Service Worker Caching** - Fast subsequent loads

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 15+
- Edge 90+

Requires WebGL 2, Web Audio API, and ES6 modules support.

## Deployment

### Build for Production

```bash
npm run build
```

Outputs optimized build to `dist/` folder.

### Deploy to Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

### Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### Deploy to GitHub Pages

```bash
npm run build
npm run deploy
```

## Development

### Adding New Features

1. **New Enemy Type**
   - Create entity in `src/game/entities/`
   - Add components for behavior
   - Register in enemy factory
   - Add AI behavior in `src/ai/`

2. **New Weapon**
   - Create weapon class in `src/game/weapons/`
   - Define projectile behavior
   - Add particle effects
   - Register in weapon system

3. **New Shader Effect**
   - Create shader files in `src/graphics/shaders/`
   - Add to material system
   - Integrate in post-processing pipeline

### Debug Mode

Enable debug mode in `src/config.js`:

```javascript
export const DEBUG = {
  physics: true,      // Show collision boxes
  fps: true,          // Show FPS counter
  stats: true,        // Show performance stats
  grid: true,         // Show world grid
  ai: true            // Show AI paths
};
```

## Troubleshooting

### Game won't start
- Check browser console for errors
- Ensure WebGL 2 is supported
- Try clearing cache and reloading

### Low FPS
- Lower graphics quality in settings
- Disable post-processing effects
- Close other browser tabs
- Update graphics drivers

### Audio not working
- Check browser audio permissions
- Ensure volume is not muted
- Try different browser

## Credits

### Technologies
- [Three.js](https://threejs.org/) - 3D graphics library
- [Vite](https://vitejs.dev/) - Build tool
- [Howler.js](https://howlerjs.com/) - Audio library (optional)

### Assets
- Music: [Your Name/Source]
- Sound Effects: [Your Name/Source]
- 3D Models: [Your Name/Source]
- Textures: [Poly Haven](https://polyhaven.com/)

### Inspiration
- Elite Dangerous
- EVE Online
- No Man's Sky
- Star Citizen

## License

MIT License - See [LICENSE](./LICENSE) for details

## Contributing

This is an educational project, but contributions are welcome!

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## Contact

For questions or feedback:
- GitHub Issues: [Create an issue](../../issues)
- Email: your.email@example.com

## Acknowledgments

Built as part of the Advanced JavaScript course, demonstrating mastery of:
- Modern JavaScript (ES6+)
- 3D Graphics (WebGL, Three.js)
- Game Development
- Web Performance
- Progressive Web Apps
- Real-time Networking

---

**Made with ❤️ and lots of ☕**

**Play Now**: [Demo Link](https://your-demo-url.com)
