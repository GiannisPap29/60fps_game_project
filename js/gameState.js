/**
 * GAME STATE MANAGEMENT - All game data and variables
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
    FPS_HISTORY_LENGTH
} from './constants.js';

// Enhanced game state
export const gameState = {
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
    destroyingBricks: new Set()
};

// Performance tracking
export const performanceData = {
    fps: 60,
    frameCount: 0,
    lastFPSTime: 0,
    scoreChanged: false,
    livesChanged: false,
    levelChanged: false,
    accumulator: 0,
    lastTime: performance.now(),
    rafId: null
};

// FPS METER - Enhanced tracking
export const fpsMeter = {
    frameDrops: 0,
    worstFPS: 60,
    frameHistory: [],
    consecutiveDrops: 0,
    maxConsecutiveDrops: 0
};

// Cached DOM elements
export const elements = {};

/**
 * INITIALIZE DOM ELEMENTS CACHE
 */
export function initElements() {
    elements.ball = document.getElementById('ball');
    elements.paddle = document.getElementById('paddle');
    elements.score = document.getElementById('score');
    elements.lives = document.getElementById('lives');
    elements.level = document.getElementById('level');
    elements.fps = document.getElementById('fps');
    elements.message = document.getElementById('message');
    elements.pauseMenu = document.getElementById('pauseMenu');
    elements.gameContainer = document.getElementById('gameContainer');
    
    // Check if all elements exist
    const elementKeys = ['ball', 'paddle', 'score', 'lives', 'level', 'fps', 'message', 'pauseMenu', 'gameContainer'];
    for (const key of elementKeys) {
        if (!elements[key]) {
            console.error(`❌ Missing element: ${key}`);
            return false;
        }
    }
    
    console.log('✅ All DOM elements cached successfully');
    return true;
}

/**
 * FRAME DROP REPORTING
 */
export function getFrameDropReport() {
    const totalSeconds = fpsMeter.frameHistory.length;
    const avgFPS = fpsMeter.frameHistory.length > 0 ? 
        (fpsMeter.frameHistory.reduce((a, b) => a + b, 0) / fpsMeter.frameHistory.length).toFixed(1) : '60';
    
    return {
        totalDrops: fpsMeter.frameDrops,
        dropPercentage: totalSeconds > 0 ? (fpsMeter.frameDrops / totalSeconds * 100).toFixed(1) : '0',
        worstFPS: fpsMeter.worstFPS,
        averageFPS: avgFPS,
        maxConsecutiveDrops: fpsMeter.maxConsecutiveDrops,
        totalTestTime: totalSeconds
    };
}

// Export constants for other modules
export { STEP, MAX_FRAME_SKIP };