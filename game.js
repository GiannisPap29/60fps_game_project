/**
 * PURE 60 FPS ARKANOID - NO LIVE SERVER INTERFERENCE
 */

// Game state - PIXEL-PERFECT MOVEMENT
const gameState = {
    ball: { x: 400, y: 300, vx: 300, vy: -300 },
    paddle: { x: 350, y: 550, speed: 600 },
    bricks: [],
    score: 0,
    isPlaying: false,
    keys: new Set()
};

// Cached DOM elements
let elements = {};

// ZERO GARBAGE COLLECTION - Pre-allocated transform objects
const ballTransform = { x: 0, y: 0 };
const paddleTransform = { x: 0, y: 0 };

// Fixed timestep with frame skipping
const STEP = 1000 / 60;
const MAX_FRAME_SKIP = 5; // Skip max 5 frames to prevent spiral of death
let accumulator = 0;
let lastTime = performance.now();
let rafId;

// Performance tracking - minimal
let fps = 60;
let frameCount = 0;
let lastFPSTime = 0;
let scoreChanged = false;

/**
 * INITIALIZATION
 */
function init() {
    elements = {
        ball: document.getElementById('ball'),
        paddle: document.getElementById('paddle'), 
        score: document.getElementById('score'),
        fps: document.getElementById('fps'),
        message: document.getElementById('message'),
        gameContainer: document.getElementById('gameContainer')
    };
    
    // Input handling
    document.addEventListener('keydown', e => {
        gameState.keys.add(e.code);
        if (e.code === 'Space') {
            e.preventDefault();
            if (!gameState.isPlaying) startGame();
            else restartGame();
        }
        if (e.code.includes('Arrow') || e.code === 'KeyA' || e.code === 'KeyD') {
            e.preventDefault();
        }
    });
    
    document.addEventListener('keyup', e => gameState.keys.delete(e.code));
    
    createBricks();
    updateTransforms();
}

/**
 * TRANSFORM-ONLY BRICK CREATION
 */
function createBricks() {
    // Remove existing bricks from DOM completely
    gameState.bricks.forEach(brick => {
        if (brick.element && brick.element.parentNode) {
            brick.element.parentNode.removeChild(brick.element);
        }
    });
    gameState.bricks.length = 0;
    
    // Create bricks using TRANSFORM positioning only
    for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 8; col++) {
            const div = document.createElement('div');
            div.className = 'brick';
            
            const x = 50 + col * 90;
            const y = 80 + row * 30;
            
            // CRITICAL: Use transform instead of left/top!
            div.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            
            elements.gameContainer.appendChild(div);
            
            gameState.bricks.push({ 
                x, y, 
                width: 75, 
                height: 20, 
                element: div, 
                alive: true
            });
        }
    }
    
    console.log(`📦 ${gameState.bricks.length} bricks (TRANSFORM positioned)`);
}

function startGame() {
    gameState.isPlaying = true;
    elements.message.style.display = 'none';
}

function restartGame() {
    gameState.ball.x = 400;
    gameState.ball.y = 300;
    gameState.ball.vx = 300;
    gameState.ball.vy = -300;
    gameState.paddle.x = 350;
    gameState.score = 0;
    gameState.isPlaying = false;
    scoreChanged = true;
    
    createBricks();
    
    elements.message.textContent = 'Press SPACE to start';
    elements.message.style.display = 'block';
}

/**
 * FIXED TIMESTEP UPDATE
 */
function update(dt) {
    if (!gameState.isPlaying) return;
    
    const dtSeconds = dt / 1000;
    
    // Paddle movement
    if (gameState.keys.has('ArrowLeft') || gameState.keys.has('KeyA')) {
        gameState.paddle.x -= gameState.paddle.speed * dtSeconds;
        if (gameState.paddle.x < 0) gameState.paddle.x = 0;
    }
    if (gameState.keys.has('ArrowRight') || gameState.keys.has('KeyD')) {
        gameState.paddle.x += gameState.paddle.speed * dtSeconds;
        if (gameState.paddle.x > 700) gameState.paddle.x = 700;
    }
    
    // Ball movement
    gameState.ball.x += gameState.ball.vx * dtSeconds;
    gameState.ball.y += gameState.ball.vy * dtSeconds;
    
    // Wall bounces
    if (gameState.ball.x <= 6 || gameState.ball.x >= 794) {
        gameState.ball.vx = -gameState.ball.vx;
        gameState.ball.x = gameState.ball.x <= 6 ? 6 : 794;
    }
    
    if (gameState.ball.y <= 6) {
        gameState.ball.vy = -gameState.ball.vy;
        gameState.ball.y = 6;
    }
    
    // Game over
    if (gameState.ball.y > 600) {
        gameState.isPlaying = false;
        elements.message.textContent = 'GAME OVER! Press SPACE';
        elements.message.style.display = 'block';
        return;
    }
    
    // Paddle collision
    if (gameState.ball.y + 6 >= gameState.paddle.y &&
        gameState.ball.y - 6 <= gameState.paddle.y + 12 &&
        gameState.ball.x >= gameState.paddle.x &&
        gameState.ball.x <= gameState.paddle.x + 100) {
        
        gameState.ball.vy = -Math.abs(gameState.ball.vy);
        const hitOffset = (gameState.ball.x - gameState.paddle.x - 50) / 50;
        gameState.ball.vx = hitOffset * 150;
    }
    
    // Brick collisions - REMOVE FROM DOM instead of opacity
    for (let i = 0; i < gameState.bricks.length; i++) {
        const brick = gameState.bricks[i];
        if (!brick.alive) continue;
        
        if (gameState.ball.x >= brick.x &&
            gameState.ball.x <= brick.x + brick.width &&
            gameState.ball.y >= brick.y &&
            gameState.ball.y <= brick.y + brick.height) {
            
            // CRITICAL: Remove from DOM immediately (no style changes!)
            brick.element.parentNode.removeChild(brick.element);
            brick.alive = false;
            gameState.ball.vy = -gameState.ball.vy;
            gameState.score += 10;
            scoreChanged = true;
            break;
        }
    }
    
    // Win condition
    if (!gameState.bricks.some(b => b.alive)) {
        gameState.isPlaying = false;
        elements.message.textContent = 'YOU WIN! Press SPACE';
        elements.message.style.display = 'block';
    }
}

/**
 * PIXEL-PERFECT RENDERING - ZERO GARBAGE COLLECTION
 */
function updateTransforms() {
    // CRITICAL: Force whole pixel positions (no sub-pixels!)
    ballTransform.x = Math.round(gameState.ball.x - 6);
    ballTransform.y = Math.round(gameState.ball.y - 6);
    paddleTransform.x = Math.round(gameState.paddle.x);
    paddleTransform.y = Math.round(gameState.paddle.y);
    
    // Apply transforms - check if position actually changed to avoid unnecessary DOM writes
    const newBallTransform = `translate3d(${ballTransform.x}px,${ballTransform.y}px,0)`;
    const newPaddleTransform = `translate3d(${paddleTransform.x}px,${paddleTransform.y}px,0)`;
    
    if (elements.ball.style.transform !== newBallTransform) {
        elements.ball.style.transform = newBallTransform;
    }
    if (elements.paddle.style.transform !== newPaddleTransform) {
        elements.paddle.style.transform = newPaddleTransform;
    }
}

/**
 * BATCH UI UPDATES (minimal layout impact)
 */
function updateUI() {
    // Only update score when it changes
    if (scoreChanged) {
        elements.score.textContent = `Score: ${gameState.score}`;
        scoreChanged = false;
    }
    
    // Update FPS every second only
    if (frameCount % 60 === 0) {
        elements.fps.textContent = `${fps} FPS`;
    }
}

/**
 * MAIN GAME LOOP - WITH FRAME SKIPPING
 */
function frame(now) {
    // Calculate frame delta
    const frameTime = now - lastTime;
    lastTime = now;
    
    // Add to accumulator
    accumulator += frameTime;
    
    // FRAME SKIPPING MECHANISM
    let updateCount = 0;
    
    // Update multiple times if we're behind, but limit to prevent death spiral
    while (accumulator >= STEP && updateCount < MAX_FRAME_SKIP) {
        update(STEP);
        accumulator -= STEP;
        updateCount++;
    }
    
    // If we're still way behind, reset accumulator (emergency frame skip)
    if (accumulator >= STEP * MAX_FRAME_SKIP) {
        accumulator = 0; // Drop frames to catch up
    }
    
    // Always render at display refresh rate (smooth visuals)
    updateTransforms();
    updateUI();
    
    // Minimal FPS tracking
    frameCount++;
    if (now - lastFPSTime >= 1000) {
        fps = Math.round(frameCount * 1000 / (now - lastFPSTime));
        frameCount = 0;
        lastFPSTime = now;
    }
    
    rafId = requestAnimationFrame(frame);
}

/**
 * START - CLEAN ENVIRONMENT
 */
document.addEventListener('DOMContentLoaded', () => {
    init();
    rafId = requestAnimationFrame(frame);
});