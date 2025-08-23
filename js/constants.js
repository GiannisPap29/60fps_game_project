//GAME CONSTANTS - All configurable values in one place

// GAME DIMENSIONS
export const GAME_WIDTH = 1200;
export const GAME_HEIGHT = 800;
export const HUD_HEIGHT = 40;

// BRICK LAYOUT
export const BRICK_START_Y = 60;
export const BRICK_WIDTH = 70;
export const BRICK_HEIGHT = 25;
export const BRICK_SPACING = 78;
export const BRICK_ROW_SPACING = 30;
export const BRICK_COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];

// GAME TIMING
export const STEP = 1000 / 61; // 60 FPS fixed timestep
export const MAX_FRAME_SKIP = 5;

// BALL PROPERTIES
export const BALL_RADIUS = 7;
export const BALL_INITIAL_SPEED_X = 400;
export const BALL_INITIAL_SPEED_Y = -400;
export const BALL_MIN_SPEED = 300;

// PADDLE PROPERTIES
export const PADDLE_WIDTH = 120;
export const PADDLE_HEIGHT = 16;
export const PADDLE_SPEED = 800;
export const PADDLE_Y_POSITION = 750;

// GAME MECHANICS
export const INITIAL_LIVES = 3;
export const INITIAL_BRICK_ROWS = 8;
export const INITIAL_BRICK_COLS = 15;
export const MAX_BRICK_ROWS = 10;
export const LEVEL_SPEED_MULTIPLIER = 1.1;
export const POINTS_PER_BRICK = 10;

// PERFORMANCE THRESHOLDS
export const FPS_DROP_THRESHOLD = 57;
export const FPS_WARNING_THRESHOLD = 55;
export const FPS_HISTORY_LENGTH = 10;

// VISUAL EFFECTS
export const BRICK_FADE_DURATION = 200; // milliseconds
export const MESSAGE_FADE_DURATION = 300; // milliseconds

// INPUT KEYS
export const KEYS = {
    SPACE: 'Space',
    ESCAPE: 'Escape',
    ARROW_LEFT: 'ArrowLeft',
    ARROW_RIGHT: 'ArrowRight', 
    ARROW_UP: 'ArrowUp',
    ARROW_DOWN: 'ArrowDown',
    KEY_A: 'KeyA',
    KEY_D: 'KeyD',
    ENTER: 'Enter'
};

// ========== NEW TILE SYSTEM CONSTANTS ==========

// TILE SYSTEM CONFIGURATION
export const TILE_SIZE = 32;
export const TILESET_PATH = './assets/tilesets/';

// TILE TYPES (from tileTypes.js)
export const TILE_TYPES = {
    EMPTY: 0,       // No brick
    WEAK: 1,        // 1 hit, basic points
    NORMAL: 2,      // 1 hit, medium points  
    STRONG: 3,      // 2 hits, high points
    METAL: 4,       // 3 hits, very high points
    EXPLOSIVE: 5,   // 1 hit, destroys nearby bricks
    REGENERATING: 6, // Comes back after time
    MOVING: 7,      // Slides horizontally
    POWERUP: 8      // Drops special items
};

// BRICK TILE MAPPING (CSS class names)
export const BRICK_TILES = {
    [TILE_TYPES.EMPTY]: '',
    [TILE_TYPES.WEAK]: 'weak',
    [TILE_TYPES.NORMAL]: 'normal', 
    [TILE_TYPES.STRONG]: 'strong',
    [TILE_TYPES.METAL]: 'metal',
    [TILE_TYPES.EXPLOSIVE]: 'explosive',
    [TILE_TYPES.REGENERATING]: 'regenerating',
    [TILE_TYPES.MOVING]: 'moving',
    [TILE_TYPES.POWERUP]: 'powerup'
};

// LEVEL SYSTEM CONSTANTS
export const WORLDS = {
    ANCIENT: 0,
    SPACE: 1, 
    UNDERWATER: 2,
    CRYSTAL: 3,
    INDUSTRIAL: 4,
    FANTASY: 5
};

export const LEVEL_TYPES = {
    TUTORIAL: 'tutorial',
    STANDARD: 'standard',
    BOSS: 'boss',
    BONUS: 'bonus',
    EXTREME: 'extreme'
};

// THEME SYSTEM CONSTANTS  
export const THEME_IDS = {
    ANCIENT: 'ancient',
    SPACE: 'space',
    OCEAN: 'ocean',
    CRYSTAL: 'crystal',
    INDUSTRIAL: 'industrial',
    FANTASY: 'fantasy'
};

// TILE BEHAVIOR CONSTANTS
export const TILE_HEALTH = {
    [TILE_TYPES.WEAK]: 1,
    [TILE_TYPES.NORMAL]: 1,
    [TILE_TYPES.STRONG]: 2,
    [TILE_TYPES.METAL]: 3,
    [TILE_TYPES.EXPLOSIVE]: 1,
    [TILE_TYPES.REGENERATING]: 1,
    [TILE_TYPES.MOVING]: 1,
    [TILE_TYPES.POWERUP]: 1
};

export const TILE_POINTS = {
    [TILE_TYPES.WEAK]: 10,
    [TILE_TYPES.NORMAL]: 25,
    [TILE_TYPES.STRONG]: 50,
    [TILE_TYPES.METAL]: 100,
    [TILE_TYPES.EXPLOSIVE]: 75,
    [TILE_TYPES.REGENERATING]: 40,
    [TILE_TYPES.MOVING]: 60,
    [TILE_TYPES.POWERUP]: 30
};

// EFFECT SYSTEM CONSTANTS
export const EFFECT_DURATIONS = {
    FADE_OUT: 200,
    FADE_OUT_SLOW: 800,
    HIT_FLASH: 150,
    EXPLOSION: 600,
    SPARKLE: 500,
    REGENERATE: 1000
};

// CAMPAIGN SYSTEM CONSTANTS
export const CAMPAIGN_SETTINGS = {
    STARTING_LIVES: 3,
    MAX_LIVES: 10,
    STARTING_LEVEL: 1,
    SCORE_MULTIPLIER_BASE: 1.0
};

// PERFORMANCE OPTIMIZATION CONSTANTS
export const TILE_PERFORMANCE = {
    MAX_MOVING_TILES: 20,        // Limit moving tiles per level
    MOVING_TILE_UPDATE_RATE: 16, // ~60fps for moving tiles
    MAX_BRICK_UPDATES_PER_FRAME: 3,
    EFFECT_CLEANUP_DELAY: 500
};

// AUDIO SYSTEM CONSTANTS (for future audio integration)
export const AUDIO_EVENTS = {
    BRICK_HIT: 'brick_hit',
    BRICK_BREAK: 'brick_break',
    EXPLOSION: 'explosion',
    POWERUP_DROP: 'powerup_drop',
    LEVEL_COMPLETE: 'level_complete',
    WORLD_COMPLETE: 'world_complete'
};

// DEBUG CONSTANTS
export const DEBUG_MODE = {
    SHOW_TILE_INFO: false,
    SHOW_COLLISION_BOXES: false,
    SKIP_LEVEL_RESTRICTIONS: false,
    FAST_FORWARD_MODE: false
};