/**
 * GAME STATE MANAGEMENT - All game data and variables
 * Enhanced with tile system, level management, and campaign tracking
 */

import { 
    GAME_WIDTH, 
    GAME_HEIGHT, 
    INITIAL_LIVES, 
    INITIAL_BRICK_ROWS, 
    INITIAL_BRICK_COLS,
    BALL_RADIUS,
    BALL_INITIAL_SPEED_X,
    BALL_INITIAL_SPEED_Y,
    PADDLE_WIDTH,
    PADDLE_HEIGHT,
    PADDLE_SPEED,
    PADDLE_Y_POSITION,
    STEP,
    MAX_FRAME_SKIP,
    FPS_HISTORY_LENGTH,
    TILE_TYPES,
    THEME_IDS
} from './constants.js';

// ========== ENHANCED GAME STATE ==========
export const gameState = {
    // ORIGINAL GAME STATE (preserved)
    ball: { 
        x: GAME_WIDTH / 2, 
        y: GAME_HEIGHT / 2, 
        vx: BALL_INITIAL_SPEED_X, 
        vy: BALL_INITIAL_SPEED_Y, 
        radius: BALL_RADIUS 
    },
    paddle: { 
        x: (GAME_WIDTH - PADDLE_WIDTH) / 2, 
        y: PADDLE_Y_POSITION, 
        speed: PADDLE_SPEED, 
        width: PADDLE_WIDTH, 
        height: PADDLE_HEIGHT 
    },
    bricks: [],
    score: 0,
    level: 1,
    lives: INITIAL_LIVES,
    isPlaying: false,
    isPaused: false,
    keys: new Set(),
    brickRows: INITIAL_BRICK_ROWS,
    brickCols: INITIAL_BRICK_COLS,
    selectedMenuItem: 0,
    destroyingBricks: new Set(),

    // NEW: TILE SYSTEM STATE
    currentWorld: 'ancient',
    currentTheme: THEME_IDS.ANCIENT,
    totalBricks: 0,
    currentScoreMultiplier: 1.0,
    
    // Level management
    levelManager: null,        // Will be set during initialization
    currentLevelData: null,    // Current level configuration
    levelStartTime: 0,
    levelStats: {
        bricksDestroyed: 0,
        livesLost: 0,
        timeElapsed: 0,
        perfectRun: true,
        powerupsCollected: 0,
        explosiveKills: 0
    },
    
    // World progression
    completedLevels: [],
    completedWorlds: [],
    unlockedWorlds: ['ancient'], // Ancient always unlocked
    worldProgress: {},
    
    // Campaign state
    campaignActive: false,
    campaignStartTime: 0,
    campaignStats: {
        totalPlayTime: 0,
        totalScore: 0,
        levelsCompleted: 0,
        worldsCompleted: 0,
        achievementsUnlocked: [],
        bestStreak: 0,
        currentStreak: 0
    }
};

// ========== TILE SYSTEM DATA ==========
export const tileSystemData = {
    // Theme management
    loadedThemes: new Map(),
    currentTileset: null,
    themeEngine: null,        // Will be set during initialization
    
    // Effect system
    effectManager: null,      // Will be set during initialization
    activeEffects: new Map(),
    particlePool: [],
    
    // Tile behavior tracking
    movingTiles: [],          // Active moving tiles
    regeneratingTiles: [],    // Tiles scheduled to regenerate
    explosiveTiles: [],       // Explosive tiles for chain reactions
    
    // Performance tracking
    tileUpdateQueue: [],
    lastTileUpdate: 0,
    maxTilesPerFrame: 3
};

// ========== LEVEL SYSTEM DATA ==========
export const levelSystemData = {
    // Level progression
    currentLevelId: 1,
    levelHistory: [],         // Previously played levels
    levelUnlocks: new Map(),  // Level unlock conditions
    
    // World management  
    worldManager: null,       // Will be set during initialization
    worldStates: new Map(),   // Per-world state tracking
    
    // Campaign progression
    campaignManager: null,    // Will be set during initialization
    campaignData: null,       // Current campaign state
    
    // Level design cache
    levelCache: new Map(),    // Cached level data
    layoutCache: new Map()    // Cached level layouts
};

// ========== PERFORMANCE DATA (Enhanced) ==========
export const performanceData = {
    // Original performance tracking
    fps: 60,
    frameCount: 0,
    lastFPSTime: 0,
    scoreChanged: false,
    livesChanged: false,
    levelChanged: false,
    accumulator: 0,
    lastTime: performance.now(),
    rafId: null,
    
    // NEW: Tile system performance
    tileRenderTime: 0,
    effectRenderTime: 0,
    collisionTime: 0,
    updateTime: 0,
    
    // Memory tracking
    activeBricks: 0,
    activeEffects: 0,
    memoryUsage: 0,
    
    // Optimization flags
    reducedEffects: false,
    skipNonEssentialUpdates: false,
    performanceMode: 'normal' // 'normal', 'performance', 'quality'
};

// ========== FPS METER (Enhanced) ==========
export const fpsMeter = {
    frameDrops: 0,
    worstFPS: 60,
    frameHistory: [],
    consecutiveDrops: 0,
    maxConsecutiveDrops: 0,
    
    // NEW: Performance breakdown
    renderingTime: [],
    updateTime: [],
    collisionTime: [],
    averageFrameTime: 0,
    
    // Performance warnings
    performanceWarnings: [],
    lastWarningTime: 0
};

// ========== CACHED DOM ELEMENTS (Enhanced) ==========
export const elements = {};

/**
 * INITIALIZE DOM ELEMENTS CACHE (Enhanced)
 */
export function initElements() {
    // Original elements
    elements.ball = document.getElementById('ball');
    elements.paddle = document.getElementById('paddle');
    elements.score = document.getElementById('score');
    elements.lives = document.getElementById('lives');
    elements.level = document.getElementById('level');
    elements.fps = document.getElementById('fps');
    elements.message = document.getElementById('message');
    elements.pauseMenu = document.getElementById('pauseMenu');
    elements.gameContainer = document.getElementById('gameContainer');
    
    // NEW: Level system elements
    elements.currentLevel = document.getElementById('currentLevel');
    elements.currentWorld = document.getElementById('currentWorld');
    elements.levelProgress = document.getElementById('levelProgress');
    elements.worldProgress = document.getElementById('worldProgress');
    elements.campaignStats = document.getElementById('campaignStats');
    
    // NEW: Theme system elements
    elements.themeStylesheet = document.getElementById('currentTheme');
    
    // Check if all required elements exist
    const requiredElements = ['ball', 'paddle', 'score', 'lives', 'level', 'fps', 'message', 'pauseMenu', 'gameContainer'];
    for (const key of requiredElements) {
        if (!elements[key]) {
            console.error(`❌ Missing required element: ${key}`);
            return false;
        }
    }
    
    // Optional elements (won't fail initialization)
    const optionalElements = ['currentLevel', 'currentWorld', 'levelProgress', 'worldProgress', 'campaignStats'];
    optionalElements.forEach(key => {
        if (!elements[key]) {
            console.warn(`⚠️ Optional element not found: ${key}`);
        }
    });
    
    console.log('✅ DOM elements cached successfully');
    return true;
}

// ========== GAME STATE UTILITIES ==========

/**
 * Reset game state to initial values
 */
export function resetGameState() {
    // Reset ball
    gameState.ball.x = GAME_WIDTH / 2;
    gameState.ball.y = GAME_HEIGHT / 2;
    gameState.ball.vx = BALL_INITIAL_SPEED_X;
    gameState.ball.vy = BALL_INITIAL_SPEED_Y;
    
    // Reset paddle
    gameState.paddle.x = (GAME_WIDTH - PADDLE_WIDTH) / 2;
    gameState.paddle.speed = PADDLE_SPEED;
    
    // Reset game state
    gameState.score = 0;
    gameState.level = 1;
    gameState.lives = INITIAL_LIVES;
    gameState.isPlaying = false;
    gameState.isPaused = false;
    gameState.brickRows = INITIAL_BRICK_ROWS;
    gameState.brickCols = INITIAL_BRICK_COLS;
    gameState.selectedMenuItem = 0;
    
    // Reset tile system state
    gameState.currentWorld = 'ancient';
    gameState.currentTheme = THEME_IDS.ANCIENT;
    gameState.totalBricks = 0;
    gameState.currentScoreMultiplier = 1.0;
    gameState.currentLevelData = null;
    
    // Reset level stats
    gameState.levelStats = {
        bricksDestroyed: 0,
        livesLost: 0,
        timeElapsed: 0,
        perfectRun: true,
        powerupsCollected: 0,
        explosiveKills: 0
    };
    
    // Clear collections
    gameState.bricks = [];
    gameState.destroyingBricks.clear();
    gameState.keys.clear();
    
    // Mark UI for update
    performanceData.scoreChanged = true;
    performanceData.livesChanged = true;
    performanceData.levelChanged = true;
    
    console.log('🔄 Game state reset to initial values');
}

/**
 * Update level statistics
 */
export function updateLevelStats(updates) {
    Object.assign(gameState.levelStats, updates);
    
    // Update campaign stats if campaign is active
    if (gameState.campaignActive && gameState.campaignStats) {
        if (updates.bricksDestroyed) {
            gameState.campaignStats.totalScore += updates.bricksDestroyed * 10; // Base points
        }
        if (updates.livesLost) {
            gameState.levelStats.perfectRun = false;
        }
    }
}

/**
 * Get current game progress
 */
export function getGameProgress() {
    const totalBricks = gameState.totalBricks || 0;
    const remainingBricks = gameState.bricks.filter(brick => brick.alive).length;
    const destroyedBricks = totalBricks - remainingBricks;
    
    return {
        level: gameState.level,
        world: gameState.currentWorld,
        score: gameState.score,
        lives: gameState.lives,
        bricksRemaining: remainingBricks,
        bricksDestroyed: destroyedBricks,
        totalBricks: totalBricks,
        progress: totalBricks > 0 ? Math.round((destroyedBricks / totalBricks) * 100) : 0,
        levelStats: { ...gameState.levelStats }
    };
}

/**
 * FRAME DROP REPORTING (Enhanced)
 */
export function getFrameDropReport() {
    const totalSeconds = fpsMeter.frameHistory.length;
    const avgFPS = fpsMeter.frameHistory.length > 0 ? 
        (fpsMeter.frameHistory.reduce((a, b) => a + b, 0) / fpsMeter.frameHistory.length).toFixed(1) : '60';
    
    return {
        // Original metrics
        totalDrops: fpsMeter.frameDrops,
        dropPercentage: totalSeconds > 0 ? (fpsMeter.frameDrops / totalSeconds * 100).toFixed(1) : '0',
        worstFPS: fpsMeter.worstFPS,
        averageFPS: avgFPS,
        maxConsecutiveDrops: fpsMeter.maxConsecutiveDrops,
        totalTestTime: totalSeconds,
        
        // NEW: Performance breakdown
        averageFrameTime: fpsMeter.averageFrameTime,
        renderingLoad: performanceData.tileRenderTime + performanceData.effectRenderTime,
        updateLoad: performanceData.updateTime,
        collisionLoad: performanceData.collisionTime,
        
        // Memory metrics
        activeBricks: performanceData.activeBricks,
        activeEffects: performanceData.activeEffects,
        memoryUsage: performanceData.memoryUsage,
        
        // Current performance mode
        performanceMode: performanceData.performanceMode,
        optimizationsActive: {
            reducedEffects: performanceData.reducedEffects,
            skipNonEssential: performanceData.skipNonEssentialUpdates
        }
    };
}

/**
 * Update performance metrics
 */
export function updatePerformanceMetrics(frameTime, renderTime, updateTime, collisionTime) {
    performanceData.tileRenderTime = renderTime || 0;
    performanceData.updateTime = updateTime || 0;
    performanceData.collisionTime = collisionTime || 0;
    
    fpsMeter.averageFrameTime = frameTime || 0;
    
    // Update active counts
    performanceData.activeBricks = gameState.bricks.filter(b => b.alive).length;
    performanceData.activeEffects = tileSystemData.activeEffects.size;
    
    // Check for performance issues
    if (frameTime > 20) { // Frame took longer than 20ms (50fps)
        fpsMeter.performanceWarnings.push({
            timestamp: Date.now(),
            frameTime: frameTime,
            type: 'slow_frame'
        });
        
        // Enable performance mode if too many warnings
        if (fpsMeter.performanceWarnings.length > 10) {
            performanceData.performanceMode = 'performance';
            performanceData.reducedEffects = true;
        }
    }
}

/**
 * Save game state to localStorage
 */
export function saveGameState() {
    const saveData = {
        level: gameState.level,
        score: gameState.score,
        lives: gameState.lives,
        currentWorld: gameState.currentWorld,
        completedLevels: gameState.completedLevels,
        completedWorlds: gameState.completedWorlds,
        unlockedWorlds: gameState.unlockedWorlds,
        campaignStats: gameState.campaignStats,
        timestamp: Date.now()
    };
    
    try {
        localStorage.setItem('arkanoid_save_state', JSON.stringify(saveData));
        console.log('💾 Game state saved');
    } catch (error) {
        console.error('❌ Failed to save game state:', error);
    }
}

/**
 * Load game state from localStorage
 */
export function loadGameState() {
    try {
        const saveData = localStorage.getItem('arkanoid_save_state');
        if (saveData) {
            const data = JSON.parse(saveData);
            
            // Restore basic game state
            gameState.level = data.level || 1;
            gameState.score = data.score || 0;
            gameState.lives = data.lives || INITIAL_LIVES;
            gameState.currentWorld = data.currentWorld || 'ancient';
            
            // Restore progression
            gameState.completedLevels = data.completedLevels || [];
            gameState.completedWorlds = data.completedWorlds || [];
            gameState.unlockedWorlds = data.unlockedWorlds || ['ancient'];
            
            // Restore campaign stats
            if (data.campaignStats) {
                gameState.campaignStats = { ...gameState.campaignStats, ...data.campaignStats };
            }
            
            console.log('📂 Game state loaded');
            return true;
        }
    } catch (error) {
        console.error('❌ Failed to load game state:', error);
    }
    
    return false;
}

// Export constants for other modules
export { STEP, MAX_FRAME_SKIP };