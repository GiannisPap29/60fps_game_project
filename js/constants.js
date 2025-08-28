/**
 * CONSTANTS.JS - Performance-Optimized Game Constants
 * Added spatial grid, performance monitoring, and optimization settings
 */

// ========== GAME DIMENSIONS ==========
export const GAME_WIDTH = 1200;
export const GAME_HEIGHT = 800;
export const HUD_HEIGHT = 50;

// ========== PERFORMANCE CONFIGURATION ==========
export const PERFORMANCE = {
    TARGET_FPS: 60,
    MIN_FPS_WARNING: 55,
    CRITICAL_FPS: 50,
    MAX_FRAME_TIME: 16.67, // 60 FPS in milliseconds
    
    // Frame drop detection
    FRAME_DROP_THRESHOLD: 58,
    MAX_CONSECUTIVE_DROPS: 3,
    
    // Update frequency optimization
    HUD_UPDATE_INTERVAL: 16.67, // Update HUD every frame (60 FPS)
    FPS_COUNTER_UPDATE_INTERVAL: 1000, // Update FPS counter every second
    
    // Adaptive rendering
    RENDER_SKIP_MAX: 2, // Maximum renders to skip during low FPS
    RENDER_ADAPTIVE_THRESHOLD: 55, // FPS below which to start adaptive rendering
};

// ========== SPATIAL GRID CONFIGURATION ==========
export const SPATIAL_GRID = {
    CELL_SIZE: 80, // Each grid cell is 80x80 pixels (optimal for collision detection)
    COLS: Math.ceil(GAME_WIDTH / 80), // 15 columns
    ROWS: Math.ceil(GAME_HEIGHT / 80), // 10 rows
    TOTAL_CELLS: Math.ceil(GAME_WIDTH / 80) * Math.ceil(GAME_HEIGHT / 80), // 150 cells
    
    // Pre-allocation sizes
    MAX_NEARBY_TILES: 20, // Maximum tiles to check per collision
    MAX_COLLISION_RESULTS: 10, // Maximum collision results per frame
    
    // Optimization settings
    ENABLED: true,
    DEBUG_VISUALIZATION: false, // Set to true to visualize grid (dev only)
};

// ========== PRELOADER CONFIGURATION ==========
export const PRELOADER = {
    MAX_LEVELS: 5, // Total levels to preload
    MAX_WAIT_TIME: 5000, // Maximum wait time for preloader (5 seconds)
    RETRY_ATTEMPTS: 3, // Retry attempts for failed level loads
    
    // DOM element caching
    CACHE_CRITICAL_ELEMENTS: true,
    CRITICAL_ELEMENTS: [
        'ball', 'paddle', 'bricksContainer', 'gameArea',
        'score', 'lives', 'level', 'gameTime', 'fps'
    ],
    
    // Performance optimization flags
    ENABLE_GPU_ACCELERATION: true,
    PRECOMPUTE_TRANSFORMS: true,
};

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
export const BALL_SPEED = 400;      // Pixels per second
export const BALL_MIN_SPEED = 400;
export const BALL_MAX_SPEED = 400;

// Ball physics optimization
export const BALL_PHYSICS = {
    COLLISION_RADIUS_BUFFER: 2, // Extra buffer for collision detection
    SPEED_ENFORCEMENT_FREQUENCY: 1, // Enforce speed limits every frame
    STUCK_RESET_TIME: 5000, // Reset stuck ball after 5 seconds
    
    // Launch parameters
    LAUNCH_ANGLE_VARIATION: 0.5, // ±14 degrees variation
    LAUNCH_SPEED: 400,
    
    // Collision response
    PADDLE_SPIN_MULTIPLIER: 300,
    WALL_BOUNCE_ENERGY_RETENTION: 1.0,
    TILE_BOUNCE_RANDOMIZATION: 20,
};

// ========== PADDLE PROPERTIES ==========
export const PADDLE_WIDTH = 120;
export const PADDLE_HEIGHT = 20;
export const PADDLE_SPEED = 600;    // Pixels per second
export const PADDLE_Y = GAME_HEIGHT - 40;  // Distance from bottom

// Paddle physics optimization
export const PADDLE_PHYSICS = {
    HIT_ZONES: 10, // Number of hit zones for ball spin calculation
    MAX_SPIN: 300, // Maximum spin applied to ball
    MOVEMENT_INFLUENCE: 100, // Influence of paddle movement on ball
    
    // Boundary optimization
    LEFT_BOUNDARY: 0,
    RIGHT_BOUNDARY: GAME_WIDTH - PADDLE_WIDTH,
};

// ========== GAME MECHANICS ==========
export const INITIAL_LIVES = 3;
export const MAX_LIVES = 5;

// ========== PHYSICS OPTIMIZATION ==========
export const PHYSICS = {
    FRAME_RATE: 60,
    FRAME_TIME: 1000 / 60,  // ~16.67ms per frame
    MAX_DELTA_TIME: 1/30,   // Cap delta time to 30 FPS minimum
    
    // Collision optimization
    COLLISION_PRECISION: 'fast', // 'fast' or 'accurate'
    USE_SPATIAL_GRID: true,
    EARLY_EXIT_COLLISION: true, // Exit after first collision found
    
    // Validation frequency
    BALL_STATE_VALIDATION_FREQUENCY: 60, // Every 60 frames (1 second)
    PADDLE_BOUNDARY_CHECK_FREQUENCY: 1,  // Every frame
};

// ========== GAME STATES ==========
export const GAME_STATES = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    LEVEL_COMPLETE: 'levelComplete',
    GAME_OVER: 'gameOver',
    LOADING: 'loading' // Added for level transitions
};

// ========== LEVEL CONFIGURATION ==========
export const LEVEL_CONFIG = {
    GRID_COLS: 14,    // Max columns in level grid
    GRID_ROWS: 10,    // Max rows in level grid
    MIN_BRICKS: 5,    // Minimum bricks per level
    MAX_BRICKS: 140,  // Maximum bricks per level
    
    // Level loading optimization
    PRELOAD_ALL: true,
    CACHE_LEVEL_DATA: true,
    VALIDATE_ON_LOAD: true,
    
    // Transition settings
    TRANSITION_DELAY: 0, // No delay for instant transitions
    CLEANUP_PREVIOUS_LEVEL: true,
};

// ========== VISUAL EFFECTS OPTIMIZATION ==========
export const EFFECTS = {
    // Reduced for performance
    BRICK_FADE_TIME: 150,    // Reduced from 200ms
    SCREEN_SHAKE_TIME: 100,  // Reduced from 150ms  
    MESSAGE_FADE_TIME: 250,  // Reduced from 300ms
    
    // GPU acceleration flags
    USE_TRANSFORM3D: true,
    ENABLE_WILL_CHANGE: true,
    FORCE_GPU_LAYERS: true,
    
    // Effect optimization
    MAX_PARTICLE_COUNT: 20, // Limit particles for performance
    EFFECT_QUALITY: 'fast', // 'fast' or 'high'
    REDUCE_MOTION_PREFERENCE: false, // Respect user's reduce motion preference
};

// ========== SCORING ==========
export const SCORING = {
    LEVEL_COMPLETE_BONUS: 500,
    PERFECT_LEVEL_BONUS: 1000,  // No lives lost
    COMBO_MULTIPLIER: 1.1,      // Per consecutive hit
    
    // Score display optimization
    FORMAT_CACHE_SIZE: 10000, // Cache 10k formatted numbers
    UPDATE_FREQUENCY: 1,      // Update score display every frame
};

// ========== PLAYER DATA ==========
export const PLAYER_CONFIG = {
    MAX_NAME_LENGTH: 20,
    MAX_HIGH_SCORES: 10,
    
    // Input optimization
    NAME_VALIDATION_FREQUENCY: 'realtime', // Validate as user types
    SCORE_SUBMISSION_THROTTLE: 1000, // 1 second between submissions
};

// ========== RENDERING OPTIMIZATION ==========
export const RENDERING = {
    // Transform cache sizes
    BALL_TRANSFORM_CACHE_SIZE: 2400, // 1200x2 possible positions
    PADDLE_TRANSFORM_CACHE_SIZE: 1200, // 1200 horizontal positions
    
    // Rendering frequency
    POSITION_UPDATE_FREQUENCY: 1, // Update positions every frame
    SKIP_UNCHANGED_POSITIONS: true, // Only update DOM when position changes
    
    // GPU optimization
    ENABLE_GPU_ACCELERATION: true,
    USE_TRANSLATE3D: true,
    ENABLE_BACKFACE_VISIBILITY_HIDDEN: true,
    ENABLE_WILL_CHANGE: true,
    
    // Performance monitoring
    MEASURE_RENDER_TIME: false, // Enable for debugging
    LOG_SLOW_RENDERS: true,     // Log renders slower than target
    SLOW_RENDER_THRESHOLD: 16.67, // Milliseconds
};

// ========== INPUT OPTIMIZATION ==========
export const INPUT = {
    // Key processing
    PROCESS_FREQUENCY: 1, // Process input every frame
    DEBOUNCE_MENU_NAVIGATION: 150, // Milliseconds
    DEBOUNCE_GAME_ACTIONS: 50, // Milliseconds
    
    // State caching
    CACHE_INPUT_STATE: true,
    INPUT_STATE_CACHE_SIZE: 10,
    
    // Menu navigation
    SELECTION_ANIMATION_DURATION: 200, // Milliseconds
};

// ========== UI OPTIMIZATION ==========
export const UI = {
    // HUD update optimization
    UPDATE_FREQUENCY: 1, // Update every frame
    SKIP_UNCHANGED_VALUES: true,
    CACHE_FORMATTED_TEXT: true,
    
    // Number formatting cache
    NUMBER_FORMAT_CACHE_SIZE: 10000,
    PRECOMPUTE_COMMON_NUMBERS: true,
    
    // Color state caching
    CACHE_COLOR_STATES: true,
    LIVES_COLOR_THRESHOLDS: {
        CRITICAL: 1,
        WARNING: 2,
        SAFE: 3
    },
    
    // Performance adaptive UI
    ADAPTIVE_UPDATES: true,
    LOW_FPS_THRESHOLD: 55,
    MAX_UPDATE_SKIPS: 3,
};

// ========== DEBUG AND DEVELOPMENT ==========
export const DEBUG = {
    ENABLED: false, // Set to true for debug mode
    LOG_PERFORMANCE: false,
    LOG_COLLISIONS: false,
    LOG_LEVEL_TRANSITIONS: true,
    
    // Performance monitoring
    SHOW_FPS_COUNTER: true,
    SHOW_SPATIAL_GRID: false,
    SHOW_COLLISION_BOXES: false,
    
    // Profiling
    PROFILE_PHYSICS: false,
    PROFILE_RENDERING: false,
    PROFILE_INPUT: false,
};

// ========== LEVEL MESSAGES (Unchanged) ==========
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
    default: {
        title: "Level Complete!",
        message: "Outstanding performance!",
        tip: "Keep up the great work!"
    }
};