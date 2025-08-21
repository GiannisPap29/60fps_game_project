/**
 * MAIN GAME LOOP AND INITIALIZATION
 */

import { 
    gameState, 
    elements, 
    performanceData, 
    STEP, 
    MAX_FRAME_SKIP,
    initElements 
} from './gameState.js';

import { 
    GAME_WIDTH, 
    GAME_HEIGHT, 
    INITIAL_LIVES,
    INITIAL_BRICK_ROWS,
    BALL_INITIAL_SPEED_X,
    BALL_INITIAL_SPEED_Y,
    PADDLE_WIDTH,
    LEVEL_SPEED_MULTIPLIER,
    POINTS_PER_BRICK,
    MAX_BRICK_ROWS,
    MESSAGE_FADE_DURATION,
    KEYS
} from './constants.js';

import { 
    checkBrickCollisions, 
    checkPaddleCollision, 
    checkWallCollisions,
    updateBallPhysics,
    updatePaddlePhysics 
} from './physics.js';

import { 
    updateTransforms, 
    updateUI, 
    updateFPSDisplay,
    createLevel 
} from './rendering.js';

/**
 * INITIALIZATION
 */
function init() {
    console.log('🚀 Initializing enhanced game...');
    
    if (!initElements()) return;
    
    // Input handling
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', e => gameState.keys.delete(e.code));
    
    createLevel();
    updateTransforms();
    updateUI();
    
    console.log('✅ Enhanced game initialized successfully');
}

function handleKeyDown(e) {
    gameState.keys.add(e.code);
    
    // Space - Start/Pause/Resume
    if (e.code === KEYS.SPACE) {
        e.preventDefault();
        if (!gameState.isPlaying && !gameState.isPaused) {
            // Check if it's game over (lives <= 0), then restart completely
            if (gameState.lives <= 0) {
                restartGame();
            } else {
                startGame();
            }
        } else if (gameState.isPlaying && !gameState.isPaused) {
            pauseGame();
        } else if (gameState.isPaused) {
            resumeGame();
        }
    }
    
    // Escape - Pause toggle
    if (e.code === KEYS.ESCAPE && gameState.isPlaying) {
        e.preventDefault();
        if (gameState.isPaused) {
            resumeGame();
        } else {
            pauseGame();
        }
    }
    
    // Menu navigation when paused
    if (gameState.isPaused) {
        if (e.code === KEYS.ARROW_UP) {
            e.preventDefault();
            gameState.selectedMenuItem = Math.max(0, gameState.selectedMenuItem - 1);
            updatePauseMenu();
        } else if (e.code === KEYS.ARROW_DOWN) {
            e.preventDefault();
            gameState.selectedMenuItem = Math.min(1, gameState.selectedMenuItem + 1);
            updatePauseMenu();
        } else if (e.code === KEYS.ENTER) {
            e.preventDefault();
            executePauseMenuAction();
        }
    }
    
    // Prevent default for game controls
    if (e.code.includes('Arrow') || e.code === KEYS.KEY_A || e.code === KEYS.KEY_D) {
        e.preventDefault();
    }
}

/**
 * GAME STATE MANAGEMENT
 */
function startGame() {
    console.log('🎯 Starting game...');
    gameState.isPlaying = true;
    gameState.isPaused = false;
    
    // Smooth fade out using opacity
    elements.message.classList.add('hiding');
    setTimeout(() => {
        elements.message.style.display = 'none';
        elements.message.classList.remove('hiding');
    }, MESSAGE_FADE_DURATION);
    
    elements.pauseMenu.style.display = 'none';
}

function pauseGame() {
    console.log('⏸️ Pausing game...');
    gameState.isPaused = true;
    elements.pauseMenu.style.display = 'block';
    updatePauseMenu();
}

function resumeGame() {
    console.log('▶️ Resuming game...');
    gameState.isPaused = false;
    elements.pauseMenu.style.display = 'none';
}

function restartGame() {
    console.log('🔄 Restarting game...');
    gameState.ball.x = GAME_WIDTH / 2;
    gameState.ball.y = GAME_HEIGHT / 2;
    gameState.ball.vx = 400;
    gameState.ball.vy = -400;
    gameState.paddle.x = (GAME_WIDTH - PADDLE_WIDTH) / 2;
    gameState.score = 0;
    gameState.lives = INITIAL_LIVES;
    gameState.level = 1;
    gameState.brickRows = INITIAL_BRICK_ROWS;
    gameState.isPlaying = false;
    gameState.isPaused = false;
    
    performanceData.scoreChanged = true;
    performanceData.livesChanged = true;
    performanceData.levelChanged = true;
    
    createLevel();
    
    elements.message.textContent = 'Press SPACE to start';
    elements.message.style.display = 'block';
    elements.pauseMenu.style.display = 'none';
}

/**
 * PAUSE MENU MANAGEMENT
 */
function updatePauseMenu() {
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach((item, index) => {
        item.classList.toggle('selected', index === gameState.selectedMenuItem);
    });
}

function executePauseMenuAction() {
    const menuItems = document.querySelectorAll('.menu-item');
    const action = menuItems[gameState.selectedMenuItem].getAttribute('data-action');
    
    if (action === 'continue') {
        resumeGame();
    } else if (action === 'restart') {
        restartGame();
    }
}

/**
 * ENHANCED UPDATE - BETTER PHYSICS AND COLLISION
 */
function update(dt) {
    if (!gameState.isPlaying || gameState.isPaused) return;
    
    const dtSeconds = dt / 1000;
    
    // Paddle movement with bounds checking
    updatePaddlePhysics(dtSeconds);
    
    // Ball movement
    updateBallPhysics(dtSeconds);
    
    // Wall bounces with proper bounds
    const ballLost = checkWallCollisions();
    
    // Ball lost - lose life
    if (ballLost) {
        gameState.lives--;
        performanceData.livesChanged = true;
        
        if (gameState.lives <= 0) {
            gameState.isPlaying = false;
            elements.message.textContent = 'GAME OVER! Press SPACE to restart';
            elements.message.style.display = 'block';
        } else {
            // Reset ball position for next life
            gameState.ball.x = GAME_WIDTH / 2;
            gameState.ball.y = GAME_HEIGHT / 2;
            gameState.ball.vx = BALL_INITIAL_SPEED_X * (Math.random() > 0.5 ? 1 : -1);
            gameState.ball.vy = BALL_INITIAL_SPEED_Y;
            gameState.paddle.x = (GAME_WIDTH - PADDLE_WIDTH) / 2;
        }
        
        // CRITICAL: Reset ball position immediately to prevent re-triggering
        gameState.ball.x = GAME_WIDTH / 2;
        gameState.ball.y = GAME_HEIGHT / 2;
        gameState.ball.vx = BALL_INITIAL_SPEED_X * (Math.random() > 0.5 ? 1 : -1);
        gameState.ball.vy = BALL_INITIAL_SPEED_Y;
        gameState.paddle.x = (GAME_WIDTH - PADDLE_WIDTH) / 2;
        
        return;
    }
    
    // Enhanced paddle collision with angle control
    checkPaddleCollision();
    
    // Enhanced brick collision detection
    const scoreChanged = checkBrickCollisions();
    if (scoreChanged) {
        performanceData.scoreChanged = true;
    }
    
    // Win condition - level complete
    if (!gameState.bricks.some(b => b.alive)) {
        gameState.level++;
        performanceData.levelChanged = true;
        gameState.brickRows = Math.min(MAX_BRICK_ROWS, gameState.brickRows + 1);
        
        // Speed up ball slightly
        gameState.ball.vx *= LEVEL_SPEED_MULTIPLIER;
        gameState.ball.vy *= LEVEL_SPEED_MULTIPLIER;
        
        createLevel();
        
        // Reset ball position
        gameState.ball.x = GAME_WIDTH / 2;
        gameState.ball.y = GAME_HEIGHT / 2;
    }
}

/**
 * MAIN GAME LOOP - MAINTAINED 60 FPS
 */
function frame(now) {
    const frameTime = now - performanceData.lastTime;
    performanceData.lastTime = now;
    performanceData.accumulator += frameTime;
    
    let updateCount = 0;
    while (performanceData.accumulator >= STEP && updateCount < MAX_FRAME_SKIP) {
        update(STEP);
        performanceData.accumulator -= STEP;
        updateCount++;
    }
    
    if (performanceData.accumulator >= STEP * MAX_FRAME_SKIP) {
        performanceData.accumulator = STEP;
    }
    
    updateTransforms();
    updateUI();
    updateFPSDisplay(now);
    
    performanceData.rafId = requestAnimationFrame(frame);
}

/**
 * START ENHANCED GAME
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌟 Enhanced Arkanoid loading...');
    
    init();
    performanceData.rafId = requestAnimationFrame(frame);
    
    console.log('🎯 ENHANCED ARKANOID READY!');
    console.log('   SPACE = Start/Pause | ESC = Menu');
    console.log('   Arrow Keys/A/D = Paddle control');
});