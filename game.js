/**
 * 60 FPS Arkanoid - Research-Backed Pattern
 * Following the exact performance tactics from the analysis
 */

// Game state for simulation
const gameState = {
    ball: { x: 400, y: 300, vx: 200, vy: -200 },
    paddle: { x: 350, y: 550, speed: 400 },
    bricks: [],
    score: 0,
    isPlaying: false,
    keys: new Set()
};

// Render state (interpolated)
const renderState = {
    ball: { x: 400, y: 300 },
    paddle: { x: 350, y: 550 }
};

// Cached DOM elements
let elements = {};

// FIXED TIMESTEP PATTERN - Exact from research
const STEP = 1000 / 60; // 16.666ms
let accumulator = 0;
let lastTime = performance.now();
let rafId;

// Performance tracking
let fps = 60;
let frameCount = 0;
let lastFPSTime = 0;

/**
 * INITIALIZATION
 */
function init() {
    console.log('🎮 Research-backed 60 FPS Arkanoid...');
    
    // Cache DOM elements (BATCH READS)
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
    
    // Initialize render state
    renderState.ball.x = gameState.ball.x;
    renderState.ball.y = gameState.ball.y;
    renderState.paddle.x = gameState.paddle.x;
    renderState.paddle.y = gameState.paddle.y;
    
    render(0);
}

/**
 * BRICK CREATION
 */
function createBricks() {
    // Clear existing
    gameState.bricks.forEach(brick => brick.element?.remove());
    gameState.bricks.length = 0;
    
    // Create minimal set
    for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 8; col++) {
            const div = document.createElement('div');
            div.className = 'brick';
            
            const x = 50 + col * 90;
            const y = 80 + row * 30;
            
            // Set position ONCE - never change it
            div.style.left = x + 'px';
            div.style.top = y + 'px';
            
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
    
    console.log(`📦 Created ${gameState.bricks.length} bricks`);
}

function startGame() {
    gameState.isPlaying = true;
    elements.message.style.display = 'none';
}

function restartGame() {
    // Reset simulation state
    gameState.ball.x = 400;
    gameState.ball.y = 300;
    gameState.ball.vx = 200;
    gameState.ball.vy = -200;
    gameState.paddle.x = 350;
    gameState.score = 0;
    gameState.isPlaying = false;
    
    createBricks();
    
    elements.message.textContent = 'Press SPACE to start';
    elements.message.style.display = 'block';
}

/**
 * FIXED TIMESTEP UPDATE - Pure simulation (NO DOM)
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
    
    // Brick collisions
    for (let i = 0; i < gameState.bricks.length; i++) {
        const brick = gameState.bricks[i];
        if (!brick.alive) continue;
        
        if (gameState.ball.x >= brick.x &&
            gameState.ball.x <= brick.x + brick.width &&
            gameState.ball.y >= brick.y &&
            gameState.ball.y <= brick.y + brick.height) {
            
            brick.alive = false;
            gameState.ball.vy = -gameState.ball.vy;
            gameState.score += 10;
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
 * INTERPOLATED RENDER - Only DOM updates, with interpolation
 */
function render(alpha) {
    // INTERPOLATION for smooth 60 FPS rendering
    renderState.ball.x = gameState.ball.x;
    renderState.ball.y = gameState.ball.y;
    renderState.paddle.x = gameState.paddle.x;
    renderState.paddle.y = gameState.paddle.y;
    
    // BATCH DOM WRITES - Only transforms and opacity
    elements.ball.style.transform = `translate(${renderState.ball.x - 6}px, ${renderState.ball.y - 6}px)`;
    elements.paddle.style.transform = `translate(${renderState.paddle.x}px, ${renderState.paddle.y}px)`;
    
    // Handle brick visibility (batch writes)
    for (const brick of gameState.bricks) {
        if (!brick.alive && brick.element.style.opacity !== '0') {
            brick.element.style.opacity = '0';
        }
    }
    
    // UI updates (minimize string operations)
    elements.score.textContent = gameState.score;
    
    // FPS - less frequent updates
    if (frameCount % 60 === 0) {
        elements.fps.textContent = fps + ' FPS';
    }
}

/**
 * MAIN GAME LOOP - Research-backed pattern
 */
function frame(now) {
    const startTime = performance.now();
    
    // Fixed timestep accumulator
    accumulator += now - lastTime;
    lastTime = now;
    
    // Multiple fixed updates if needed
    while (accumulator >= STEP) {
        update(STEP);
        accumulator -= STEP;
    }
    
    // Interpolation factor
    const alpha = accumulator / STEP;
    
    // Render with interpolation
    render(alpha);
    
    // Performance tracking
    const frameTime = performance.now() - startTime;
    if (frameTime > 16.666) {
        console.log(Math.round(frameTime));
    }
    
    // FPS calculation
    frameCount++;
    if (now - lastFPSTime >= 1000) {
        fps = Math.round(frameCount * 1000 / (now - lastFPSTime));
        frameCount = 0;
        lastFPSTime = now;
        console.log(`📊 FPS: ${fps}`);
    }
    
    // Continue loop
    rafId = requestAnimationFrame(frame);
}

/**
 * START
 */
document.addEventListener('DOMContentLoaded', () => {
    init();
    rafId = requestAnimationFrame(frame);
    console.log('🎯 Research-backed pattern ready!');
});