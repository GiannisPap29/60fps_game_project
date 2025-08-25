/**
 * CONSTANTS.JS - All Game Constants
 * Simple configuration for our Arkanoid remake
 */

// ========== GAME DIMENSIONS ==========
export const GAME_WIDTH = 1200;
export const GAME_HEIGHT = 800;
export const HUD_HEIGHT = 50;

// ========== TILE TYPES ==========
export const TILE_TYPES = {
    EMPTY: 0,
    WEAK: 1,    // 1 hit
    NORMAL: 2,  // 1 hit  
    STRONG: 3   // 2 hits
};

// ========== TILE PROPERTIES ==========
export const TILE_CONFIG = {
    [TILE_TYPES.EMPTY]: {
        health: 0,
        points: 0,
        color: 'transparent'
    },
    [TILE_TYPES.WEAK]: {
        health: 1,
        points: 10,
        color: '#87CEEB'  // Light Blue
    },
    [TILE_TYPES.NORMAL]: {
        health: 1,
        points: 25,
        color: '#FF8C00'  // Orange
    },
    [TILE_TYPES.STRONG]: {
        health: 2,
        points: 50,
        color: '#DC143C'  // Red
    }
};

// ========== BRICK/TILE LAYOUT ==========
export const BRICK_WIDTH = 80;
export const BRICK_HEIGHT = 30;
export const BRICK_SPACING_X = 85;  // Horizontal spacing between bricks
export const BRICK_SPACING_Y = 35;  // Vertical spacing between rows
export const BRICK_START_X = 10;    // Left margin
export const BRICK_START_Y = 80;    // Top margin (below HUD)

// ========== BALL PROPERTIES ==========
export const BALL_RADIUS = 8;
export const BALL_SPEED = 200;      // Pixels per second
export const BALL_MIN_SPEED = 100;
export const BALL_MAX_SPEED = 400;

// ========== PADDLE PROPERTIES ==========
export const PADDLE_WIDTH = 120;
export const PADDLE_HEIGHT = 20;
export const PADDLE_SPEED = 600;    // Pixels per second
export const PADDLE_Y = GAME_HEIGHT - 40;  // Distance from bottom

// ========== GAME MECHANICS ==========
export const INITIAL_LIVES = 3;
export const MAX_LIVES = 5;

// ========== PHYSICS ==========
export const FRAME_RATE = 60;
export const FRAME_TIME = 1000 / FRAME_RATE;  // ~16.67ms per frame

// ========== INPUT KEYS ==========
export const KEYS = {
    LEFT: 'ArrowLeft',
    RIGHT: 'ArrowRight',
    A: 'KeyA',
    D: 'KeyD',
    SPACE: 'Space',         
    ESCAPE: 'Escape',
    ENTER: 'Enter'
};

// ========== GAME STATES ==========
export const GAME_STATES = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    LEVEL_COMPLETE: 'levelComplete',
    GAME_OVER: 'gameOver'
};

// ========== LEVEL CONFIGURATION ==========
export const LEVEL_CONFIG = {
    GRID_COLS: 14,    // Max columns in level grid
    GRID_ROWS: 10,    // Max rows in level grid
    MIN_BRICKS: 5,    // Minimum bricks per level
    MAX_BRICKS: 140   // Maximum bricks per level
};

// ========== VISUAL EFFECTS ==========
export const EFFECTS = {
    BRICK_FADE_TIME: 200,    // Milliseconds
    SCREEN_SHAKE_TIME: 150,  // Milliseconds
    MESSAGE_FADE_TIME: 300   // Milliseconds
};

// ========== SCORING ==========
export const SCORING = {
    LEVEL_COMPLETE_BONUS: 500,
    PERFECT_LEVEL_BONUS: 1000,  // No lives lost
    COMBO_MULTIPLIER: 1.1       // Per consecutive hit
};

// ========== PLAYER DATA ==========
export const PLAYER_CONFIG = {
    MAX_NAME_LENGTH: 20,
    MAX_HIGH_SCORES: 10
};



// Add this to your constants.js file:
export const LEVEL_MESSAGES = {
    1: {
        title: "Tutorial Complete!",
        message: "Great job! You've learned the basics.",
        tip: "Use the paddle edges for better ball control!"
    },
    2: {
        title: "Pyramid Conquered!",
        message: "Nice work breaking through the pyramid!",
        tip: "Strong tiles take 2 hits - aim carefully!"
    },
    3: {
        title: "Wall Breaker!",
        message: "You've mastered the wall pattern!",
        tip: "Use the gaps to create strategic angles!"
    },
    4: {
        title: "Diamond Master!",
        message: "Excellent precision through the diamond!",
        tip: "Work from outside to inside for best results!"
    },
    5: {
        title: "Gauntlet Survivor!",
        message: "Incredible! You've beaten the gauntlet!",
        tip: "You're becoming a true Arkanoid master!"
    },
    // Add more levels...
    default: {
        title: "Level Complete!",
        message: "Outstanding performance!",
        tip: "Keep up the great work!"
    }
};