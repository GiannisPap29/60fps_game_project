/**
 * GAME ENGINE CONSTANTS - Core engine configuration
 */

// ENGINE PERFORMANCE
export const TARGET_FPS = 60;
export const FRAME_TIME = 1000 / TARGET_FPS; // 16.67ms
export const MAX_FRAME_SKIP = 5; // Prevent spiral of death

// PERFORMANCE MONITORING
export const FPS_DROP_THRESHOLD = TARGET_FPS - 3; // 57 FPS
export const FPS_WARNING_THRESHOLD = TARGET_FPS - 5; // 55 FPS  
export const FPS_HISTORY_LENGTH = 10; // Seconds of history
export const PERFORMANCE_UPDATE_INTERVAL = 1000; // 1 second

// INPUT SYSTEM
export const INPUT_KEYS = {
    // Arrow keys
    ARROW_UP: 'ArrowUp',
    ARROW_DOWN: 'ArrowDown', 
    ARROW_LEFT: 'ArrowLeft',
    ARROW_RIGHT: 'ArrowRight',
    
    // WASD
    KEY_W: 'KeyW',
    KEY_A: 'KeyA', 
    KEY_S: 'KeyS',
    KEY_D: 'KeyD',
    
    // Common game keys
    SPACE: 'Space',
    ENTER: 'Enter',
    ESCAPE: 'Escape',
    SHIFT: 'ShiftLeft',
    CTRL: 'ControlLeft',
    
    // Number keys
    KEY_1: 'Digit1',
    KEY_2: 'Digit2',
    KEY_3: 'Digit3',
    KEY_4: 'Digit4',
    KEY_5: 'Digit5',
    
    // Function keys
    F1: 'F1',
    F2: 'F2',
    F3: 'F3'
};

// RENDERING SYSTEM
export const TRANSFORM_PRECISION = 2; // Decimal places for positioning
export const LAYER_PRIORITY = {
    BACKGROUND: 0,
    GAME_OBJECTS: 1, 
    PARTICLES: 2,
    UI: 3,
    OVERLAY: 4
};

// COLLISION SYSTEM
export const COLLISION_TYPES = {
    NONE: 0,
    CIRCLE: 1,
    RECTANGLE: 2,
    POLYGON: 3
};

// PHYSICS DEFAULTS
export const DEFAULT_PHYSICS = {
    GRAVITY: 980, // pixels per second squared
    FRICTION: 0.98,
    BOUNCE: 0.8,
    MIN_VELOCITY: 0.1
};

// ENGINE EVENTS
export const ENGINE_EVENTS = {
    INIT: 'engine:init',
    START: 'engine:start', 
    PAUSE: 'engine:pause',
    RESUME: 'engine:resume',
    STOP: 'engine:stop',
    FRAME: 'engine:frame',
    PERFORMANCE_UPDATE: 'engine:performance'
};

// GAME STATES
export const GAME_STATES = {
    LOADING: 'loading',
    MENU: 'menu', 
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'game_over',
    VICTORY: 'victory'
};

// AUDIO SYSTEM
export const AUDIO_CHANNELS = {
    MASTER: 'master',
    MUSIC: 'music',
    SFX: 'sfx',
    VOICE: 'voice'
};

// DEBUG MODES
export const DEBUG_FLAGS = {
    SHOW_FPS: true,
    SHOW_COLLIDERS: false,
    SHOW_PERFORMANCE: false,
    LOG_FRAME_DROPS: true,
    VERBOSE_LOGGING: false
};