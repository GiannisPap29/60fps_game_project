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

// Fixed timestep with frame skipping
const STEP = 1000 / 60;
const MAX_FRAME_SKIP = 5; // Skip max 5 frames to prevent spiral of death
let accumulator = 0;
let lastTime = performance.now();
let rafId;

// Performance tracking with frame drop analysis
let fps = 60;
let frameCount = 0;
let lastFPSTime = 0;
let scoreChanged = false;

// FPS METER - Frame drop tracking
const fpsMeter = {
    frameDrops: 0,
    totalFrameDropTime: 0,
    worstFPS: 60,
    frameHistory: [],
    lastDropTime: 0,
    consecutiveDrops: 0,
    maxConsecutiveDrops: 0
};

/**
 * INITIALIZATION
 */
function init() {
    console.log('🚀 Initializing game...');
    
    elements = {
        ball: document.getElementById('ball'),
        paddle: document.getElementById('paddle'), 
        score: document.getElementById('score'),
        fps: document.getElementById('fps'),
        frameDrops: document.getElementById('frameDrops'),
        message: document.getElementById('message'),
        gameContainer: document.getElementById('gameContainer')
    };
    
    console.log('✅ Elements cached:', Object.keys(elements));
    
    // Check if all elements exist
    for (const [key, element] of Object.entries(elements)) {
        if (!element) {
            console.error(`❌ Missing element: ${key}`);
            return;
        }
    }
    
    console.log('✅ All elements found');
    
    // Input handling - SINGLE SET OF HANDLERS
    document.addEventListener('keydown', e => {
        gameState.keys.add(e.code);
        if (e.code === 'Space') {
            e.preventDefault();
            console.log('Space pressed - starting/restarting game');
            if (!gameState.isPlaying) startGame();
            else restartGame();
        }
        if (e.code.includes('Arrow') || e.code === 'KeyA' || e.code === 'KeyD') {
            e.preventDefault();
        }
        // FPS meter shortcuts
        if (e.code === 'KeyR' && e.ctrlKey) {
            e.preventDefault();
            logFrameDropReport();
        }
        if (e.code === 'KeyC' && e.ctrlKey) {
            e.preventDefault();
            resetFrameDropMeter();
        }
    });
    
    document.addEventListener('keyup', e => gameState.keys.delete(e.code));
    
    console.log('🎮 Input handlers added');
    
    createBricks();
    updateTransforms();
    
    console.log('✅ Game initialized successfully');
}

/**
 * TRANSFORM-ONLY BRICK CREATION
 */
function createBricks() {
    console.log('🔧 Creating bricks...');
    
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
    
    console.log(`📦 ${gameState.bricks.length} bricks created`);
}

function startGame() {
    console.log('🎯 Starting game...');
    gameState.isPlaying = true;
    elements.message.style.display = 'none';
    console.log('✅ Game started - isPlaying:', gameState.isPlaying);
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
    
    // O(1) Brick collision - spatial optimization
    const ballRow = Math.floor((gameState.ball.y - 80) / 30);
    const ballCol = Math.floor((gameState.ball.x - 50) / 90);
    
    // Only check if ball is in brick grid area
    if (ballRow >= 0 && ballRow < 2 && ballCol >= 0 && ballCol < 8) {
        const index = ballRow * 8 + ballCol;
        const brick = gameState.bricks[index];
        
        if (brick && brick.alive) {
            // Precise collision check for the targeted brick
            if (gameState.ball.x >= brick.x &&
                gameState.ball.x <= brick.x + brick.width &&
                gameState.ball.y >= brick.y &&
                gameState.ball.y <= brick.y + brick.height) {
                
                // Remove from DOM immediately (no style changes!)
                brick.element.parentNode.removeChild(brick.element);
                brick.alive = false;
                gameState.ball.vy = -gameState.ball.vy;
                gameState.score += 10;
                scoreChanged = true;
            }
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
 * ZERO GC RENDERING - Direct DOM writes, no string comparison
 */
function updateTransforms() {
    // Direct writes - no string allocation or comparison
    elements.ball.style.transform = `translate3d(${Math.round(gameState.ball.x - 6)}px,${Math.round(gameState.ball.y - 6)}px,0)`;
    elements.paddle.style.transform = `translate3d(${Math.round(gameState.paddle.x)}px,${Math.round(gameState.paddle.y)}px,0)`;
}

/**
 * BATCH UI UPDATES - Score only
 */
function updateUI() {
    // Only update score when it changes
    if (scoreChanged) {
        elements.score.textContent = `Score: ${gameState.score}`;
        scoreChanged = false;
    }
}

/**
 * MAIN GAME LOOP - FIXED FRAME SKIPPING
 */
function frame(now) {
    // Calculate frame delta
    const frameTime = now - lastTime;
    lastTime = now;
    
    // Add to accumulator
    accumulator += frameTime;
    
    // FRAME SKIPPING MECHANISM - FIXED!
    let updateCount = 0;
    
    // Update multiple times if we're behind, but limit to prevent death spiral
    while (accumulator >= STEP && updateCount < MAX_FRAME_SKIP) {
        update(STEP);
        accumulator -= STEP;
        updateCount++;
    }
    
    // If we're still way behind, clamp accumulator (don't reset to 0!)
    if (accumulator >= STEP * MAX_FRAME_SKIP) {
        accumulator = STEP; // Keep one frame worth, don't freeze!
    }
    
    // Always render at display refresh rate (smooth visuals)
    updateTransforms();
    updateUI();
    
    // FPS tracking with frame drop analysis
    frameCount++;
    if (now - lastFPSTime >= 1000) {
        fps = Math.round(frameCount * 1000 / (now - lastFPSTime));
        frameCount = 0;
        lastFPSTime = now;
        
        // Track frame drops - ONLY count significant drops
        if (fps < 57) { // Changed from 60 to 57 (ignore normal variance)
            fpsMeter.frameDrops++;
            fpsMeter.totalFrameDropTime += (1000 - (now - fpsMeter.lastDropTime));
            fpsMeter.consecutiveDrops++;
            fpsMeter.lastDropTime = now;
            
            if (fps < fpsMeter.worstFPS) {
                fpsMeter.worstFPS = fps;
            }
        } else {
            // Reset consecutive drops if we hit 60 FPS
            if (fpsMeter.consecutiveDrops > fpsMeter.maxConsecutiveDrops) {
                fpsMeter.maxConsecutiveDrops = fpsMeter.consecutiveDrops;
            }
            fpsMeter.consecutiveDrops = 0;
        }
        
        // Add to history (keep last 10 seconds)
        fpsMeter.frameHistory.push(fps);
        if (fpsMeter.frameHistory.length > 10) {
            fpsMeter.frameHistory.shift();
        }
        
        // Update FPS display with color coding
        elements.fps.textContent = `${fps} FPS`;
        elements.fps.style.color = fps >= 58 ? '#0f0' : fps >= 55 ? '#ff0' : '#f00';
        
        // Update frame drop statistics
        const dropRate = fpsMeter.frameDrops > 0 ? 
            (fpsMeter.frameDrops / (fpsMeter.frameHistory.length || 1) * 100).toFixed(1) : '0';
        
        elements.frameDrops.textContent = 
            `Drops: ${fpsMeter.frameDrops} (${dropRate}%) | Worst: ${fpsMeter.worstFPS}`;
    }
    
    rafId = requestAnimationFrame(frame);
}

/**
 * FPS METER FUNCTIONS
 */
function getFrameDropReport() {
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

function logFrameDropReport() {
    const report = getFrameDropReport();
    console.log('📊 FRAME DROP REPORT:');
    console.log(`   Total drops: ${report.totalDrops} in ${report.totalTestTime}s`);
    console.log(`   Drop rate: ${report.dropPercentage}%`);
    console.log(`   Average FPS: ${report.averageFPS}`);
    console.log(`   Worst FPS: ${report.worstFPS}`);
    console.log(`   Max consecutive drops: ${report.maxConsecutiveDrops}`);
}

function resetFrameDropMeter() {
    fpsMeter.frameDrops = 0;
    fpsMeter.totalFrameDropTime = 0;
    fpsMeter.worstFPS = 60;
    fpsMeter.frameHistory = [];
    fpsMeter.consecutiveDrops = 0;
    fpsMeter.maxConsecutiveDrops = 0;
    elements.frameDrops.textContent = 'Drops: 0 (0%) | Worst: 60';
}

/**
 * START - CLEAN ENVIRONMENT
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌟 DOM loaded, starting game...');
    
    init();
    rafId = requestAnimationFrame(frame);
    
    console.log('🎯 FPS METER ACTIVE:');
    console.log('   Ctrl+R = Frame drop report');
    console.log('   Ctrl+C = Reset meter');
    console.log('   Press SPACE to start the game!');
});