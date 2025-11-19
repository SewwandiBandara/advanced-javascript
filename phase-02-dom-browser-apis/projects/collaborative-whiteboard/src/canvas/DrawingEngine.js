/**
 * DrawingEngine.js
 * Core canvas drawing engine with performance optimization
 */

export class DrawingEngine {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', {
      alpha: true,
      desynchronized: true // Hint for better performance
    });

    this.options = {
      enableHiDPI: true,
      backgroundColor: '#FFFFFF',
      maxHistory: 50,
      ...options
    };

    // State
    this.objects = []; // All drawing objects
    this.layers = [new Layer('Layer 1')];
    this.activeLayerIndex = 0;
    this.viewport = { x: 0, y: 0, zoom: 1 };
    this.isDirty = true;

    // Performance optimization
    this.offscreenCanvas = null;
    this.offscreenCtx = null;
    this.renderScheduled = false;

    // Spatial index for viewport culling
    this.spatialIndex = new SpatialIndex();

    this.setupCanvas();
  }

  setupCanvas() {
    // Handle HiDPI displays
    if (this.options.enableHiDPI) {
      const dpr = window.devicePixelRatio || 1;
      const rect = this.canvas.getBoundingClientRect();

      this.canvas.width = rect.width * dpr;
      this.canvas.height = rect.height * dpr;
      this.ctx.scale(dpr, dpr);

      this.canvas.style.width = rect.width + 'px';
      this.canvas.style.height = rect.height + 'px';
    }

    // Setup off-screen canvas for layer caching
    this.offscreenCanvas = document.createElement('canvas');
    this.offscreenCanvas.width = this.canvas.width;
    this.offscreenCanvas.height = this.canvas.height;
    this.offscreenCtx = this.offscreenCanvas.getContext('2d');
  }

  // Add object to canvas
  addObject(obj) {
    const layer = this.layers[this.activeLayerIndex];
    layer.addObject(obj);
    this.spatialIndex.insert(obj);
    this.markDirty();
  }

  // Remove object
  removeObject(obj) {
    const layer = this.layers[this.activeLayerIndex];
    layer.removeObject(obj);
    this.spatialIndex.remove(obj);
    this.markDirty();
  }

  // Mark canvas as needing re-render
  markDirty() {
    this.isDirty = true;
    this.scheduleRender();
  }

  // Schedule render with RAF
  scheduleRender() {
    if (!this.renderScheduled) {
      this.renderScheduled = true;
      requestAnimationFrame(() => {
        this.render();
        this.renderScheduled = false;
      });
    }
  }

  // Main render function
  render() {
    if (!this.isDirty) return;

    // Clear canvas
    this.ctx.save();
    this.ctx.fillStyle = this.options.backgroundColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Apply viewport transform
    this.ctx.translate(this.viewport.x, this.viewport.y);
    this.ctx.scale(this.viewport.zoom, this.viewport.zoom);

    // Get visible area
    const visibleBounds = this.getVisibleBounds();

    // Render each visible layer
    this.layers.forEach(layer => {
      if (!layer.visible) return;

      this.ctx.save();
      this.ctx.globalAlpha = layer.opacity;

      // Only render objects in viewport
      const visibleObjects = this.spatialIndex.query(visibleBounds);

      visibleObjects.forEach(obj => {
        if (layer.hasObject(obj)) {
          obj.render(this.ctx);
        }
      });

      this.ctx.restore();
    });

    this.ctx.restore();
    this.isDirty = false;
  }

  // Get visible bounds for viewport culling
  getVisibleBounds() {
    const zoom = this.viewport.zoom;
    return {
      x: -this.viewport.x / zoom,
      y: -this.viewport.y / zoom,
      width: this.canvas.width / zoom,
      height: this.canvas.height / zoom
    };
  }

  // Viewport manipulation
  setZoom(zoom, centerX, centerY) {
    const oldZoom = this.viewport.zoom;
    this.viewport.zoom = Math.max(0.1, Math.min(10, zoom));

    // Zoom toward point
    if (centerX !== undefined && centerY !== undefined) {
      this.viewport.x = centerX - (centerX - this.viewport.x) * (this.viewport.zoom / oldZoom);
      this.viewport.y = centerY - (centerY - this.viewport.y) * (this.viewport.zoom / oldZoom);
    }

    this.markDirty();
  }

  pan(dx, dy) {
    this.viewport.x += dx;
    this.viewport.y += dy;
    this.markDirty();
  }

  resetView() {
    this.viewport = { x: 0, y: 0, zoom: 1 };
    this.markDirty();
  }

  // Layer management
  addLayer(name) {
    const layer = new Layer(name || `Layer ${this.layers.length + 1}`);
    this.layers.push(layer);
    return layer;
  }

  removeLayer(index) {
    if (this.layers.length <= 1) return; // Keep at least one layer

    const layer = this.layers[index];
    layer.objects.forEach(obj => this.spatialIndex.remove(obj));
    this.layers.splice(index, 1);

    if (this.activeLayerIndex >= this.layers.length) {
      this.activeLayerIndex = this.layers.length - 1;
    }

    this.markDirty();
  }

  setActiveLayer(index) {
    if (index >= 0 && index < this.layers.length) {
      this.activeLayerIndex = index;
    }
  }

  // Export/Import
  toJSON() {
    return {
      viewport: this.viewport,
      layers: this.layers.map(layer => layer.toJSON()),
      version: '1.0'
    };
  }

  fromJSON(data) {
    this.viewport = data.viewport;
    this.layers = data.layers.map(layerData => Layer.fromJSON(layerData));
    this.activeLayerIndex = 0;

    // Rebuild spatial index
    this.spatialIndex.clear();
    this.layers.forEach(layer => {
      layer.objects.forEach(obj => this.spatialIndex.insert(obj));
    });

    this.markDirty();
  }

  // Export as image
  toDataURL(type = 'image/png', quality = 1.0) {
    // Render to offscreen canvas at original zoom
    const savedViewport = { ...this.viewport };
    this.viewport = { x: 0, y: 0, zoom: 1 };

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = this.canvas.width;
    tempCanvas.height = this.canvas.height;
    const tempCtx = tempCanvas.getContext('2d');

    // Save current context
    const savedCtx = this.ctx;
    this.ctx = tempCtx;

    this.render();

    // Restore
    this.ctx = savedCtx;
    this.viewport = savedViewport;

    return tempCanvas.toDataURL(type, quality);
  }

  // Clear all
  clear() {
    this.objects = [];
    this.layers.forEach(layer => layer.clear());
    this.spatialIndex.clear();
    this.markDirty();
  }

  // Utility: Convert screen coordinates to canvas coordinates
  screenToCanvas(screenX, screenY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = (screenX - rect.left - this.viewport.x) / this.viewport.zoom;
    const y = (screenY - rect.top - this.viewport.y) / this.viewport.zoom;
    return { x, y };
  }

  // Utility: Convert canvas coordinates to screen coordinates
  canvasToScreen(canvasX, canvasY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = canvasX * this.viewport.zoom + this.viewport.x + rect.left;
    const y = canvasY * this.viewport.zoom + this.viewport.y + rect.top;
    return { x, y };
  }
}

// Layer class
export class Layer {
  constructor(name) {
    this.name = name;
    this.objects = [];
    this.visible = true;
    this.locked = false;
    this.opacity = 1.0;
  }

  addObject(obj) {
    this.objects.push(obj);
  }

  removeObject(obj) {
    const index = this.objects.indexOf(obj);
    if (index > -1) {
      this.objects.splice(index, 1);
    }
  }

  hasObject(obj) {
    return this.objects.includes(obj);
  }

  clear() {
    this.objects = [];
  }

  toJSON() {
    return {
      name: this.name,
      visible: this.visible,
      locked: this.locked,
      opacity: this.opacity,
      objects: this.objects.map(obj => obj.toJSON())
    };
  }

  static fromJSON(data) {
    const layer = new Layer(data.name);
    layer.visible = data.visible;
    layer.locked = data.locked;
    layer.opacity = data.opacity;
    // Objects would need to be reconstructed based on type
    return layer;
  }
}

// Spatial index for efficient viewport culling
class SpatialIndex {
  constructor() {
    this.objects = [];
  }

  insert(obj) {
    this.objects.push(obj);
  }

  remove(obj) {
    const index = this.objects.indexOf(obj);
    if (index > -1) {
      this.objects.splice(index, 1);
    }
  }

  // Simple implementation - could use quadtree for better performance
  query(bounds) {
    return this.objects.filter(obj => {
      const objBounds = obj.getBounds();
      return this.intersects(bounds, objBounds);
    });
  }

  intersects(a, b) {
    return !(
      a.x + a.width < b.x ||
      b.x + b.width < a.x ||
      a.y + a.height < b.y ||
      b.y + b.height < a.y
    );
  }

  clear() {
    this.objects = [];
  }
}

// Base drawable object
export class DrawableObject {
  constructor() {
    this.id = this.generateId();
    this.type = 'object';
  }

  generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  render(ctx) {
    // Override in subclasses
  }

  getBounds() {
    // Override in subclasses
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type
    };
  }

  static fromJSON(data) {
    // Override in subclasses
    return new DrawableObject();
  }
}

// Path object (for freehand drawing)
export class PathObject extends DrawableObject {
  constructor(points, style) {
    super();
    this.type = 'path';
    this.points = points; // Array of {x, y, pressure?}
    this.style = {
      strokeStyle: '#000000',
      lineWidth: 2,
      lineCap: 'round',
      lineJoin: 'round',
      ...style
    };
  }

  render(ctx) {
    if (this.points.length < 2) return;

    ctx.save();
    ctx.strokeStyle = this.style.strokeStyle;
    ctx.lineWidth = this.style.lineWidth;
    ctx.lineCap = this.style.lineCap;
    ctx.lineJoin = this.style.lineJoin;

    ctx.beginPath();
    ctx.moveTo(this.points[0].x, this.points[0].y);

    for (let i = 1; i < this.points.length; i++) {
      ctx.lineTo(this.points[i].x, this.points[i].y);
    }

    ctx.stroke();
    ctx.restore();
  }

  getBounds() {
    if (this.points.length === 0) {
      return { x: 0, y: 0, width: 0, height: 0 };
    }

    let minX = Infinity, minY = Infinity;
    let maxX = -Infinity, maxY = -Infinity;

    this.points.forEach(p => {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    });

    const padding = this.style.lineWidth / 2;
    return {
      x: minX - padding,
      y: minY - padding,
      width: maxX - minX + padding * 2,
      height: maxY - minY + padding * 2
    };
  }

  toJSON() {
    return {
      ...super.toJSON(),
      points: this.points,
      style: this.style
    };
  }

  static fromJSON(data) {
    return new PathObject(data.points, data.style);
  }
}

// Shape object (rectangle, circle, etc.)
export class ShapeObject extends DrawableObject {
  constructor(shapeType, bounds, style) {
    super();
    this.type = 'shape';
    this.shapeType = shapeType; // 'rect', 'circle', 'line'
    this.bounds = bounds; // {x, y, width, height}
    this.style = {
      strokeStyle: '#000000',
      fillStyle: null,
      lineWidth: 2,
      ...style
    };
  }

  render(ctx) {
    ctx.save();
    ctx.strokeStyle = this.style.strokeStyle;
    ctx.lineWidth = this.style.lineWidth;

    if (this.style.fillStyle) {
      ctx.fillStyle = this.style.fillStyle;
    }

    switch (this.shapeType) {
      case 'rect':
        if (this.style.fillStyle) {
          ctx.fillRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
        }
        ctx.strokeRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
        break;

      case 'circle':
        const centerX = this.bounds.x + this.bounds.width / 2;
        const centerY = this.bounds.y + this.bounds.height / 2;
        const radius = Math.min(this.bounds.width, this.bounds.height) / 2;

        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        if (this.style.fillStyle) ctx.fill();
        ctx.stroke();
        break;

      case 'line':
        ctx.beginPath();
        ctx.moveTo(this.bounds.x, this.bounds.y);
        ctx.lineTo(this.bounds.x + this.bounds.width, this.bounds.y + this.bounds.height);
        ctx.stroke();
        break;
    }

    ctx.restore();
  }

  getBounds() {
    return { ...this.bounds };
  }

  toJSON() {
    return {
      ...super.toJSON(),
      shapeType: this.shapeType,
      bounds: this.bounds,
      style: this.style
    };
  }

  static fromJSON(data) {
    return new ShapeObject(data.shapeType, data.bounds, data.style);
  }
}

export default DrawingEngine;
