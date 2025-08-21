/**
 * GAME ENGINE CORE - Main game loop and engine management
 */

import { 
    FRAME_TIME, 
    MAX_FRAME_SKIP,
    PERFORMANCE_UPDATE_INTERVAL,
    ENGINE_EVENTS,
    GAME_STATES
} from './constants.js';

import { PerformanceMonitor } from './performance.js';
import { InputSystem } from './input.js';
import { RenderSystem } from './rendering.js';
import { PhysicsSystem } from './physics.js';
import { AudioSystem } from './audio.js';

/**
 * MAIN GAME ENGINE CLASS
 */
export class GameEngine {
    constructor(config = {}) {
        // Engine configuration
        this.config = {
            containerId: 'gameContainer',
            width: 800,
            height: 600,
            backgroundColor: '#000',
            ...config
        };
        
        // Engine state
        this.state = GAME_STATES.LOADING;
        this.isRunning = false;
        this.isPaused = false;
        
        // Game loop timing
        this.accumulator = 0;
        this.lastTime = performance.now();
        this.rafId = null;
        
        // Engine systems
        this.performance = new PerformanceMonitor();
        this.input = new InputSystem();
        this.renderer = new RenderSystem(this.config);
        this.physics = new PhysicsSystem();
        this.audio = new AudioSystem();
        
        // Game callbacks (to be implemented by games)
        this.gameCallbacks = {
            init: () => {},
            update: (deltaTime) => {},
            render: () => {},
            onStateChange: (newState, oldState) => {}
        };
        
        // Event listeners
        this.eventListeners = new Map();
        
        // Initialize engine
        this.init();
    }
    
    /**
     * INITIALIZE ENGINE
     */
    init() {
        console.log('🚀 Initializing Game Engine...');
        
        // Initialize all systems
        this.renderer.init();
        this.input.init();
        this.physics.init();
        this.audio.init();
        
        // Set up performance monitoring
        this.performance.onUpdate = (stats) => {
            this.emit(ENGINE_EVENTS.PERFORMANCE_UPDATE, stats);
        };
        
        this.setState(GAME_STATES.MENU);
        this.emit(ENGINE_EVENTS.INIT);
        
        console.log('✅ Game Engine initialized successfully');
    }
    
    /**
     * SET GAME CALLBACKS
     */
    setCallbacks(callbacks) {
        this.gameCallbacks = { ...this.gameCallbacks, ...callbacks };
    }
    
    /**
     * START ENGINE
     */
    start() {
        if (this.isRunning) return;
        
        console.log('▶️ Starting Game Engine...');
        this.isRunning = true;
        this.isPaused = false;
        this.setState(GAME_STATES.PLAYING);
        
        // Initialize game
        this.gameCallbacks.init();
        
        // Start main loop
        this.lastTime = performance.now();
        this.rafId = requestAnimationFrame((time) => this.gameLoop(time));
        
        this.emit(ENGINE_EVENTS.START);
    }
    
    /**
     * PAUSE ENGINE
     */
    pause() {
        if (!this.isRunning || this.isPaused) return;
        
        this.isPaused = true;
        this.setState(GAME_STATES.PAUSED);
        this.emit(ENGINE_EVENTS.PAUSE);
    }
    
    /**
     * RESUME ENGINE
     */
    resume() {
        if (!this.isRunning || !this.isPaused) return;
        
        this.isPaused = false;
        this.setState(GAME_STATES.PLAYING);
        this.lastTime = performance.now(); // Reset timing
        this.emit(ENGINE_EVENTS.RESUME);
    }
    
    /**
     * STOP ENGINE
     */
    stop() {
        if (!this.isRunning) return;
        
        console.log('⏹️ Stopping Game Engine...');
        this.isRunning = false;
        this.isPaused = false;
        
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        
        this.setState(GAME_STATES.MENU);
        this.emit(ENGINE_EVENTS.STOP);
    }
    
    /**
     * MAIN GAME LOOP - Fixed timestep with frame skipping
     */
    gameLoop(currentTime) {
        if (!this.isRunning) return;
        
        // Calculate frame delta
        const frameTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // Update performance stats
        this.performance.update(currentTime, frameTime);
        
        // Skip update if paused
        if (!this.isPaused) {
            // Add to accumulator
            this.accumulator += frameTime;
            
            // Fixed timestep updates with frame skipping
            let updateCount = 0;
            while (this.accumulator >= FRAME_TIME && updateCount < MAX_FRAME_SKIP) {
                this.update(FRAME_TIME);
                this.accumulator -= FRAME_TIME;
                updateCount++;
            }
            
            // Prevent spiral of death
            if (this.accumulator >= FRAME_TIME * MAX_FRAME_SKIP) {
                this.accumulator = FRAME_TIME;
            }
        }
        
        // Always render (smooth visuals)
        this.render();
        
        // Emit frame event
        this.emit(ENGINE_EVENTS.FRAME, {
            time: currentTime,
            deltaTime: frameTime,
            fps: this.performance.getCurrentFPS()
        });
        
        // Continue loop
        this.rafId = requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    /**
     * UPDATE GAME LOGIC
     */
    update(deltaTime) {
        // Update engine systems
        this.input.update();
        this.physics.update(deltaTime);
        
        // Update game logic
        this.gameCallbacks.update(deltaTime);
    }
    
    /**
     * RENDER FRAME
     */
    render() {
        // Clear and prepare renderer
        this.renderer.clear();
        
        // Render game
        this.gameCallbacks.render();
        
        // Render engine overlays (FPS, debug info)
        this.renderer.renderEngineOverlays(this.performance.getStats());
        
        // Present frame
        this.renderer.present();
    }
    
    /**
     * STATE MANAGEMENT
     */
    setState(newState) {
        const oldState = this.state;
        this.state = newState;
        this.gameCallbacks.onStateChange(newState, oldState);
    }
    
    getState() {
        return this.state;
    }
    
    /**
     * EVENT SYSTEM
     */
    on(event, callback) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        this.eventListeners.get(event).push(callback);
    }
    
    off(event, callback) {
        if (!this.eventListeners.has(event)) return;
        const listeners = this.eventListeners.get(event);
        const index = listeners.indexOf(callback);
        if (index > -1) {
            listeners.splice(index, 1);
        }
    }
    
    emit(event, data = null) {
        if (!this.eventListeners.has(event)) return;
        this.eventListeners.get(event).forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`Error in event listener for ${event}:`, error);
            }
        });
    }
    
    /**
     * UTILITY METHODS
     */
    getSystem(name) {
        switch (name) {
            case 'input': return this.input;
            case 'renderer': return this.renderer;
            case 'physics': return this.physics;
            case 'audio': return this.audio;
            case 'performance': return this.performance;
            default: return null;
        }
    }
    
    getConfig() {
        return this.config;
    }
    
    getStats() {
        return {
            fps: this.performance.getCurrentFPS(),
            frameDrops: this.performance.getFrameDrops(),
            state: this.state,
            isRunning: this.isRunning,
            isPaused: this.isPaused
        };
    }
}