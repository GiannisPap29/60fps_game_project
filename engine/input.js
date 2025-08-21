/**
 * INPUT SYSTEM - Keyboard, mouse, and gamepad handling
 */

import { INPUT_KEYS } from './constants.js';

export class InputSystem {
    constructor() {
        // Keyboard state
        this.keys = new Set();
        this.keysPressed = new Set(); // This frame only
        this.keysReleased = new Set(); // This frame only
        
        // Mouse state
        this.mouse = {
            x: 0,
            y: 0,
            deltaX: 0,
            deltaY: 0,
            buttons: new Set(),
            buttonsPressed: new Set(),
            buttonsReleased: new Set(),
            wheel: 0
        };
        
        // Touch state (for mobile)
        this.touches = new Map();
        
        // Input callbacks
        this.callbacks = {
            keyDown: [],
            keyUp: [],
            mouseDown: [],
            mouseUp: [],
            mouseMove: [],
            wheel: [],
            touchStart: [],
            touchEnd: [],
            touchMove: []
        };
        
        this.isInitialized = false;
    }
    
    /**
     * INITIALIZE INPUT SYSTEM
     */
    init() {
        if (this.isInitialized) return;
        
        // Keyboard events
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
        document.addEventListener('keyup', this.handleKeyUp.bind(this));
        
        // Mouse events
        document.addEventListener('mousedown', this.handleMouseDown.bind(this));
        document.addEventListener('mouseup', this.handleMouseUp.bind(this));
        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('wheel', this.handleWheel.bind(this));
        
        // Touch events (mobile support)
        document.addEventListener('touchstart', this.handleTouchStart.bind(this));
        document.addEventListener('touchend', this.handleTouchEnd.bind(this));
        document.addEventListener('touchmove', this.handleTouchMove.bind(this));
        
        // Prevent context menu on right click
        document.addEventListener('contextmenu', e => e.preventDefault());
        
        this.isInitialized = true;
        console.log('✅ Input system initialized');
    }
    
    /**
     * UPDATE INPUT STATE (called each frame)
     */
    update() {
        // Clear frame-specific input states
        this.keysPressed.clear();
        this.keysReleased.clear();
        this.mouse.buttonsPressed.clear();
        this.mouse.buttonsReleased.clear();
        this.mouse.deltaX = 0;
        this.mouse.deltaY = 0;
        this.mouse.wheel = 0;
    }
    
    /**
     * KEYBOARD EVENT HANDLERS
     */
    handleKeyDown(event) {
        const key = event.code;
        
        if (!this.keys.has(key)) {
            this.keys.add(key);
            this.keysPressed.add(key);
            
            // Trigger callbacks
            this.callbacks.keyDown.forEach(callback => {
                callback(key, event);
            });
        }
        
        // Prevent default for game keys
        if (this.isGameKey(key)) {
            event.preventDefault();
        }
    }
    
    handleKeyUp(event) {
        const key = event.code;
        
        if (this.keys.has(key)) {
            this.keys.delete(key);
            this.keysReleased.add(key);
            
            // Trigger callbacks
            this.callbacks.keyUp.forEach(callback => {
                callback(key, event);
            });
        }
    }
    
    /**
     * MOUSE EVENT HANDLERS
     */
    handleMouseDown(event) {
        const button = event.button;
        
        if (!this.mouse.buttons.has(button)) {
            this.mouse.buttons.add(button);
            this.mouse.buttonsPressed.add(button);
            
            // Trigger callbacks
            this.callbacks.mouseDown.forEach(callback => {
                callback(button, this.mouse.x, this.mouse.y, event);
            });
        }
    }
    
    handleMouseUp(event) {
        const button = event.button;
        
        if (this.mouse.buttons.has(button)) {
            this.mouse.buttons.delete(button);
            this.mouse.buttonsReleased.add(button);
            
            // Trigger callbacks
            this.callbacks.mouseUp.forEach(callback => {
                callback(button, this.mouse.x, this.mouse.y, event);
            });
        }
    }
    
    handleMouseMove(event) {
        const newX = event.clientX;
        const newY = event.clientY;
        
        this.mouse.deltaX = newX - this.mouse.x;
        this.mouse.deltaY = newY - this.mouse.y;
        this.mouse.x = newX;
        this.mouse.y = newY;
        
        // Trigger callbacks
        this.callbacks.mouseMove.forEach(callback => {
            callback(this.mouse.x, this.mouse.y, this.mouse.deltaX, this.mouse.deltaY, event);
        });
    }
    
    handleWheel(event) {
        this.mouse.wheel = event.deltaY;
        
        // Trigger callbacks
        this.callbacks.wheel.forEach(callback => {
            callback(this.mouse.wheel, event);
        });
        
        event.preventDefault();
    }
    
    /**
     * TOUCH EVENT HANDLERS
     */
    handleTouchStart(event) {
        for (const touch of event.changedTouches) {
            this.touches.set(touch.identifier, {
                x: touch.clientX,
                y: touch.clientY,
                startX: touch.clientX,
                startY: touch.clientY
            });
        }
        
        // Trigger callbacks
        this.callbacks.touchStart.forEach(callback => {
            callback(Array.from(event.changedTouches), event);
        });
        
        event.preventDefault();
    }
    
    handleTouchEnd(event) {
        for (const touch of event.changedTouches) {
            this.touches.delete(touch.identifier);
        }
        
        // Trigger callbacks
        this.callbacks.touchEnd.forEach(callback => {
            callback(Array.from(event.changedTouches), event);
        });
        
        event.preventDefault();
    }
    
    handleTouchMove(event) {
        for (const touch of event.changedTouches) {
            if (this.touches.has(touch.identifier)) {
                const touchData = this.touches.get(touch.identifier);
                touchData.x = touch.clientX;
                touchData.y = touch.clientY;
            }
        }
        
        // Trigger callbacks
        this.callbacks.touchMove.forEach(callback => {
            callback(Array.from(event.changedTouches), event);
        });
        
        event.preventDefault();
    }
    
    /**
     * INPUT QUERY METHODS
     */
    
    // Keyboard
    isKeyDown(key) {
        return this.keys.has(key);
    }
    
    isKeyPressed(key) {
        return this.keysPressed.has(key);
    }
    
    isKeyReleased(key) {
        return this.keysReleased.has(key);
    }
    
    // Mouse
    isMouseDown(button = 0) {
        return this.mouse.buttons.has(button);
    }
    
    isMousePressed(button = 0) {
        return this.mouse.buttonsPressed.has(button);
    }
    
    isMouseReleased(button = 0) {
        return this.mouse.buttonsReleased.has(button);
    }
    
    getMousePosition() {
        return { x: this.mouse.x, y: this.mouse.y };
    }
    
    getMouseDelta() {
        return { x: this.mouse.deltaX, y: this.mouse.deltaY };
    }
    
    getMouseWheel() {
        return this.mouse.wheel;
    }
    
    // Touch
    getTouches() {
        return Array.from(this.touches.values());
    }
    
    getTouchCount() {
        return this.touches.size;
    }
    
    /**
     * CALLBACK REGISTRATION
     */
    on(event, callback) {
        if (this.callbacks[event]) {
            this.callbacks[event].push(callback);
        }
    }
    
    off(event, callback) {
        if (this.callbacks[event]) {
            const index = this.callbacks[event].indexOf(callback);
            if (index > -1) {
                this.callbacks[event].splice(index, 1);
            }
        }
    }
    
    /**
     * UTILITY METHODS
     */
    isGameKey(key) {
        return Object.values(INPUT_KEYS).includes(key);
    }
    
    getInputState() {
        return {
            keys: Array.from(this.keys),
            keysPressed: Array.from(this.keysPressed),
            keysReleased: Array.from(this.keysReleased),
            mouse: {
                position: { x: this.mouse.x, y: this.mouse.y },
                buttons: Array.from(this.mouse.buttons),
                wheel: this.mouse.wheel
            },
            touches: this.getTouches()
        };
    }
    
    /**
     * CLEANUP
     */
    destroy() {
        if (!this.isInitialized) return;
        
        // Remove event listeners
        document.removeEventListener('keydown', this.handleKeyDown);
        document.removeEventListener('keyup', this.handleKeyUp);
        document.removeEventListener('mousedown', this.handleMouseDown);
        document.removeEventListener('mouseup', this.handleMouseUp);
        document.removeEventListener('mousemove', this.handleMouseMove);
        document.removeEventListener('wheel', this.handleWheel);
        document.removeEventListener('touchstart', this.handleTouchStart);
        document.removeEventListener('touchend', this.handleTouchEnd);
        document.removeEventListener('touchmove', this.handleTouchMove);
        document.removeEventListener('contextmenu', this.handleContextMenu);
        
        // Clear state
        this.keys.clear();
        this.keysPressed.clear();
        this.keysReleased.clear();
        this.mouse.buttons.clear();
        this.mouse.buttonsPressed.clear();
        this.mouse.buttonsReleased.clear();
        this.touches.clear();
        
        // Clear callbacks
        Object.keys(this.callbacks).forEach(key => {
            this.callbacks[key] = [];
        });
        
        this.isInitialized = false;
        console.log('🧹 Input system destroyed');
    }
}