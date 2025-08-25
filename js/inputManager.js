/**
 * INPUTMANAGER.JS - Centralized Input Handling
 * Single source of truth for all keyboard and mouse input
 * Eliminates dual key tracking and scattered event listeners
 */

import { KEYS, GAME_STATES } from './constants.js';

// ========== INPUT STATE ==========
class InputManager {
    // Single key tracking system (eliminates keysPressed vs gameState.keys)
    static keys = new Set();
    static previousKeys = new Set();
    
    // Mouse state (for future features)
    static mouse = {
        x: 0,
        y: 0,
        isDown: false
    };
    
    // Input event callbacks - other systems can register for input events
    static callbacks = {
        keyDown: new Set(),
        keyUp: new Set(),
        keyPressed: new Set(),    // For single-press actions
        mouseMove: new Set(),
        mouseClick: new Set()
    };
    
    // Initialization flag
    static initialized = false;
    
    // ========== INITIALIZATION ==========
    static init() {
        if (this.initialized) {
            console.warn('⚠️ InputManager already initialized');
            return;
        }
        
        console.log('🎮 Initializing InputManager...');
        
        // Add all event listeners in one place
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
        document.addEventListener('keyup', this.handleKeyUp.bind(this));
        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('click', this.handleClick.bind(this));
        
        // Prevent context menu on right click
        document.addEventListener('contextmenu', (e) => e.preventDefault());
        
        // Handle page visibility (auto-pause when tab is hidden)
        document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this));
        
        this.initialized = true;
        console.log('✅ InputManager initialized');
    }
    
    // ========== CLEANUP ==========
    static cleanup() {
        if (!this.initialized) return;
        
        document.removeEventListener('keydown', this.handleKeyDown.bind(this));
        document.removeEventListener('keyup', this.handleKeyUp.bind(this));
        document.removeEventListener('mousemove', this.handleMouseMove.bind(this));
        document.removeEventListener('click', this.handleClick.bind(this));
        document.removeEventListener('visibilitychange', this.handleVisibilityChange.bind(this));
        
        this.keys.clear();
        this.previousKeys.clear();
        this.callbacks.keyDown.clear();
        this.callbacks.keyUp.clear();
        this.callbacks.keyPressed.clear();
        
        this.initialized = false;
        console.log('🧹 InputManager cleaned up');
    }
    
    // ========== KEYBOARD HANDLERS ==========
    static handleKeyDown(event) {
        // Don't interfere with input fields
        const activeElement = document.activeElement;
        if (activeElement && activeElement.tagName === 'INPUT' && !activeElement.dataset.gameInput) {
            return; // Let input fields work normally
        }
        
        event.preventDefault();
        
        const keyCode = event.code;
        const wasPressed = this.keys.has(keyCode);
        
        // Add to current keys
        this.keys.add(keyCode);
        
        // Debug space key specifically
        if (keyCode === 'Space') {
            console.log('🎹 Space key detected and added to keys set');
        }
        
        // Notify callbacks
        this.callbacks.keyDown.forEach(callback => {
            callback(keyCode, event);
        });
        
        // Single-press event (key was just pressed, not held)
        if (!wasPressed) {
            this.callbacks.keyPressed.forEach(callback => {
                callback(keyCode, event);
            });
        }
        
        console.log(`🎹 Key pressed: ${keyCode}`);
    }
    
    static handleKeyUp(event) {
        const activeElement = document.activeElement;
        if (activeElement && activeElement.tagName === 'INPUT' && !activeElement.dataset.gameInput) {
            return;
        }
        
        event.preventDefault();
        
        const keyCode = event.code;
        this.keys.delete(keyCode);
        
        // Notify callbacks
        this.callbacks.keyUp.forEach(callback => {
            callback(keyCode, event);
        });
    }
    
    // ========== MOUSE HANDLERS ==========
    static handleMouseMove(event) {
        this.mouse.x = event.clientX;
        this.mouse.y = event.clientY;
        
        this.callbacks.mouseMove.forEach(callback => {
            callback(this.mouse.x, this.mouse.y, event);
        });
    }
    
    static handleClick(event) {
        // Handle UI button clicks via delegation
        const button = event.target.closest('button');
        if (button && button.dataset.action) {
            this.callbacks.mouseClick.forEach(callback => {
                callback(button.dataset.action, button, event);
            });
            return;
        }
        
        // General click events
        this.callbacks.mouseClick.forEach(callback => {
            callback('click', event.target, event);
        });
    }
    
    // ========== VISIBILITY HANDLING ==========
    static handleVisibilityChange() {
        if (document.hidden) {
            // Page hidden - notify systems that might want to pause
            this.callbacks.keyPressed.forEach(callback => {
                callback('visibility:hidden');
            });
            console.log('👁️ Page hidden - input paused');
        } else {
            // Page visible - clear all keys to prevent stuck keys
            this.keys.clear();
            this.callbacks.keyPressed.forEach(callback => {
                callback('visibility:visible');
            });
            console.log('👁️ Page visible - input resumed');
        }
    }
    
    // ========== PUBLIC API FOR OTHER SYSTEMS ==========
    
    // Check if key is currently pressed
    static isKeyPressed(keyCode) {
        return this.keys.has(keyCode);
    }
    
    // Check if key was just pressed this frame
    static isKeyJustPressed(keyCode) {
        return this.keys.has(keyCode) && !this.previousKeys.has(keyCode);
    }
    
    // Check if key was just released this frame
    static isKeyJustReleased(keyCode) {
        return !this.keys.has(keyCode) && this.previousKeys.has(keyCode);
    }
    
    // Get all currently pressed keys
    static getPressedKeys() {
        return Array.from(this.keys);
    }
    
    // Movement input helpers (commonly used)
    static getHorizontalInput() {
        let horizontal = 0;
        if (this.isKeyPressed(KEYS.LEFT) || this.isKeyPressed(KEYS.A)) horizontal -= 1;
        if (this.isKeyPressed(KEYS.RIGHT) || this.isKeyPressed(KEYS.D)) horizontal += 1;
        return horizontal;
    }
    
    // WITH this:
    static isLaunchPressed() {
        return this.keys.has(KEYS.SPACE) || this.keys.has('Space');
    }
    // 
    static isKeyJustPressed(keyCode) {
        const currentPressed = this.keys.has(keyCode) || this.keys.has(keyCode.replace('Key', ''));
        const previousPressed = this.previousKeys.has(keyCode) || this.previousKeys.has(keyCode.replace('Key', ''));
        return currentPressed && !previousPressed;
    }
    
    static isPausePressed() {
        return this.isKeyJustPressed(KEYS.ESCAPE);
    }
    
    // ========== CALLBACK REGISTRATION ==========
    static onKeyDown(callback) {
        this.callbacks.keyDown.add(callback);
        return () => this.callbacks.keyDown.delete(callback); // Return cleanup function
    }
    
    static onKeyUp(callback) {
        this.callbacks.keyUp.add(callback);
        return () => this.callbacks.keyUp.delete(callback);
    }
    
    static onKeyPressed(callback) {
        this.callbacks.keyPressed.add(callback);
        return () => this.callbacks.keyPressed.delete(callback);
    }
    
    static onMouseClick(callback) {
        this.callbacks.mouseClick.add(callback);
        return () => this.callbacks.mouseClick.delete(callback);
    }
    
    // ========== FRAME UPDATE ==========
    // Called once per frame to update previous key state
    static update() {
        // Copy current keys to previous keys for next frame comparison
        this.previousKeys.clear();
        this.keys.forEach(key => this.previousKeys.add(key));
    }
    
    // ========== DEBUG HELPERS ==========
    static getDebugInfo() {
        return {
            initialized: this.initialized,
            pressedKeys: Array.from(this.keys),
            previousKeys: Array.from(this.previousKeys),
            callbackCounts: {
                keyDown: this.callbacks.keyDown.size,
                keyUp: this.callbacks.keyUp.size,
                keyPressed: this.callbacks.keyPressed.size,
                mouseClick: this.callbacks.mouseClick.size
            },
            mousePosition: { ...this.mouse }
        };
    }
}

// ========== EXPORT ==========
export default InputManager;

// Export commonly used functions for convenience
export const {
    init,
    cleanup,
    isKeyPressed,
    isKeyJustPressed,
    isKeyJustReleased,
    getHorizontalInput,
    isLaunchPressed,
    isPausePressed,
    onKeyPressed,
    onMouseClick,
    update,
    getDebugInfo
} = InputManager;