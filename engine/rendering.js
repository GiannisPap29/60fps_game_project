/**
 * RENDERING SYSTEM - Transform-based, 60 FPS optimized rendering
 */

import { 
    TRANSFORM_PRECISION, 
    LAYER_PRIORITY,
    DEBUG_FLAGS
} from './constants.js';

export class RenderSystem {
    constructor(config) {
        this.config = config;
        this.container = null;
        this.gameObjects = new Map();
        this.renderLayers = new Map();
        this.debugOverlays = new Map();
        
        // Performance optimizations
        this.transformCache = new Map();
        this.visibilityCache = new Map();
        
        // Initialize layers
        Object.values(LAYER_PRIORITY).forEach(priority => {
            this.renderLayers.set(priority, []);
        });
    }
    
    /**
     * INITIALIZE RENDERING SYSTEM
     */
    init() {
        // Find or create game container
        this.container = document.getElementById(this.config.containerId);
        if (!this.container) {
            console.error(`Container ${this.config.containerId} not found`);
            return false;
        }
        
        // Set container properties
        this.container.style.position = 'relative';
        this.container.style.width = `${this.config.width}px`;
        this.container.style.height = `${this.config.height}px`;
        this.container.style.backgroundColor = this.config.backgroundColor;
        this.container.style.overflow = 'hidden';
        this.container.style.contain = 'strict';
        
        // Create debug overlay if enabled
        if (DEBUG_FLAGS.SHOW_FPS || DEBUG_FLAGS.SHOW_PERFORMANCE) {
            this.createDebugOverlay();
        }
        
        console.log('✅ Rendering system initialized');
        return true;
    }
    
    /**
     * CREATE GAME OBJECT
     */
    createGameObject(id, config = {}) {
        const gameObject = {
            id,
            x: config.x || 0,
            y: config.y || 0,
            width: config.width || 32,
            height: config.height || 32,
            rotation: config.rotation || 0,
            scaleX: config.scaleX || 1,
            scaleY: config.scaleY || 1,
            opacity: config.opacity !== undefined ? config.opacity : 1,
            visible: config.visible !== undefined ? config.visible : true,
            layer: config.layer || LAYER_PRIORITY.GAME_OBJECTS,
            className: config.className || 'game-object',
            style: config.style || {},
            element: null
        };
        
        // Create DOM element
        gameObject.element = this.createElement(gameObject);
        this.container.appendChild(gameObject.element);
        
        // Store object
        this.gameObjects.set(id, gameObject);
        this.addToLayer(gameObject);
        
        return gameObject;
    }
    
    /**
     * CREATE DOM ELEMENT FOR GAME OBJECT
     */
    createElement(gameObject) {
        const element = document.createElement('div');
        
        // Set basic properties
        element.id = gameObject.id;
        element.className = gameObject.className;
        
        // Set styles for optimal performance
        element.style.position = 'absolute';
        element.style.width = `${gameObject.width}px`;
        element.style.height = `${gameObject.height}px`;
        element.style.willChange = 'transform';
        element.style.transform = 'translate3d(0,0,0)'; // GPU acceleration
        
        // Apply custom styles
        Object.assign(element.style, gameObject.style);
        
        return element;
    }
    
    /**
     * UPDATE GAME OBJECT POSITION
     */
    updateGameObject(id, updates) {
        const gameObject = this.gameObjects.get(id);
        if (!gameObject) return false;
        
        // Update properties
        Object.assign(gameObject, updates);
        
        // Mark for transform update
        this.transformCache.delete(id);
        
        return true;
    }
    
    /**
     * REMOVE GAME OBJECT
     */
    removeGameObject(id) {
        const gameObject = this.gameObjects.get(id);
        if (!gameObject) return false;
        
        // Remove from DOM
        if (gameObject.element && gameObject.element.parentNode) {
            gameObject.element.parentNode.removeChild(gameObject.element);
        }
        
        // Remove from layer
        this.removeFromLayer(gameObject);
        
        // Clean up caches
        this.transformCache.delete(id);
        this.visibilityCache.delete(id);
        
        // Remove from storage
        this.gameObjects.delete(id);
        
        return true;
    }
    
    /**
     * LAYER MANAGEMENT
     */
    addToLayer(gameObject) {
        const layer = this.renderLayers.get(gameObject.layer);
        if (layer) {
            layer.push(gameObject);
        }
    }
    
    removeFromLayer(gameObject) {
        const layer = this.renderLayers.get(gameObject.layer);
        if (layer) {
            const index = layer.indexOf(gameObject);
            if (index > -1) {
                layer.splice(index, 1);
            }
        }
    }
    
    /**
     * RENDER FRAME
     */
    clear() {
        // Clear any pre-frame setup if needed
    }
    
    render() {
        // Render all layers in priority order
        const sortedLayers = Array.from(this.renderLayers.keys()).sort((a, b) => a - b);
        
        for (const layerPriority of sortedLayers) {
            const layer = this.renderLayers.get(layerPriority);
            this.renderLayer(layer);
        }
    }
    
    renderLayer(gameObjects) {
        for (const gameObject of gameObjects) {
            if (gameObject.visible) {
                this.renderGameObject(gameObject);
            }
        }
    }
    
    renderGameObject(gameObject) {
        const element = gameObject.element;
        if (!element) return;
        
        // Check if transform needs updating
        const transformKey = `${gameObject.x},${gameObject.y},${gameObject.rotation},${gameObject.scaleX},${gameObject.scaleY}`;
        
        if (!this.transformCache.has(gameObject.id) || this.transformCache.get(gameObject.id) !== transformKey) {
            // Update transform
            const transform = this.buildTransform(gameObject);
            element.style.transform = transform;
            
            // Cache transform
            this.transformCache.set(gameObject.id, transformKey);
        }
        
        // Update opacity if changed
        if (element.style.opacity != gameObject.opacity) {
            element.style.opacity = gameObject.opacity;
        }
        
        // Update visibility if changed
        const isVisible = gameObject.visible && gameObject.opacity > 0;
        if (this.visibilityCache.get(gameObject.id) !== isVisible) {
            element.style.display = isVisible ? 'block' : 'none';
            this.visibilityCache.set(gameObject.id, isVisible);
        }
    }
    
    /**
     * BUILD TRANSFORM STRING
     */
    buildTransform(gameObject) {
        const x = gameObject.x.toFixed(TRANSFORM_PRECISION);
        const y = gameObject.y.toFixed(TRANSFORM_PRECISION);
        
        let transform = `translate3d(${x}px, ${y}px, 0)`;
        
        if (gameObject.rotation !== 0) {
            transform += ` rotate(${gameObject.rotation}deg)`;
        }
        
        if (gameObject.scaleX !== 1 || gameObject.scaleY !== 1) {
            transform += ` scale(${gameObject.scaleX}, ${gameObject.scaleY})`;
        }
        
        return transform;
    }
    
    /**
     * RENDER ENGINE OVERLAYS
     */
    renderEngineOverlays(performanceStats) {
        if (DEBUG_FLAGS.SHOW_FPS) {
            this.updateDebugOverlay('fps', `${performanceStats.fps} FPS`);
        }
        
        if (DEBUG_FLAGS.SHOW_PERFORMANCE) {
            this.updateDebugOverlay('performance', 
                `FPS: ${performanceStats.fps} | ` +
                `Drops: ${performanceStats.frameDrops} | ` +
                `Grade: ${performanceStats.grade}`
            );
        }
        
        if (DEBUG_FLAGS.SHOW_COLLIDERS) {
            // Draw collision boundaries
            this.renderCollisionDebug();
        }
    }
    
    /**
     * DEBUG OVERLAY SYSTEM
     */
    createDebugOverlay() {
        const overlay = document.createElement('div');
        overlay.id = 'engine-debug-overlay';
        overlay.style.position = 'absolute';
        overlay.style.top = '10px';
        overlay.style.right = '10px';
        overlay.style.background = 'rgba(0, 0, 0, 0.8)';
        overlay.style.color = '#00ff00';
        overlay.style.padding = '10px';
        overlay.style.fontFamily = 'monospace';
        overlay.style.fontSize = '12px';
        overlay.style.borderRadius = '4px';
        overlay.style.pointerEvents = 'none';
        overlay.style.zIndex = '9999';
        
        this.container.appendChild(overlay);
        this.debugOverlays.set('main', overlay);
    }
    
    updateDebugOverlay(key, text) {
        const overlay = this.debugOverlays.get('main');
        if (!overlay) return;
        
        if (!overlay.querySelector(`#debug-${key}`)) {
            const div = document.createElement('div');
            div.id = `debug-${key}`;
            overlay.appendChild(div);
        }
        
        const debugElement = overlay.querySelector(`#debug-${key}`);
        debugElement.textContent = text;
    }
    
    /**
     * UTILITY METHODS
     */
    getGameObject(id) {
        return this.gameObjects.get(id);
    }
    
    getAllGameObjects() {
        return Array.from(this.gameObjects.values());
    }
    
    getGameObjectsInLayer(layer) {
        return this.renderLayers.get(layer) || [];
    }
    
    setLayerVisibility(layer, visible) {
        const gameObjects = this.renderLayers.get(layer);
        if (gameObjects) {
            gameObjects.forEach(obj => {
                obj.visible = visible;
            });
        }
    }
    
    /**
     * SCREEN UTILITIES
     */
    screenToWorld(screenX, screenY) {
        const rect = this.container.getBoundingClientRect();
        return {
            x: screenX - rect.left,
            y: screenY - rect.top
        };
    }
    
    worldToScreen(worldX, worldY) {
        const rect = this.container.getBoundingClientRect();
        return {
            x: worldX + rect.left,
            y: worldY + rect.top
        };
    }
    
    isOnScreen(gameObject) {
        return gameObject.x + gameObject.width >= 0 &&
               gameObject.x <= this.config.width &&
               gameObject.y + gameObject.height >= 0 &&
               gameObject.y <= this.config.height;
    }
    
    /**
     * PRESENT FRAME
     */
    present() {
        // Any post-render operations
    }
    
    /**
     * CLEANUP
     */
    destroy() {
        // Remove all game objects
        this.gameObjects.forEach((gameObject, id) => {
            this.removeGameObject(id);
        });
        
        // Clear caches
        this.transformCache.clear();
        this.visibilityCache.clear();
        
        // Clear layers
        this.renderLayers.forEach(layer => layer.length = 0);
        
        console.log('🧹 Rendering system destroyed');
    }
}