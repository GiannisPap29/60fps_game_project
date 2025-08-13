// EXACT 60 FPS LOCK SYSTEM
// Precise 60 FPS timing system
class FPS60Lock {
  constructor() {
    this.targetFPS = 60;
    this.targetFrameTime = 1000 / this.targetFPS; // 16.666...ms
    this.lastFrameTime = performance.now();
    this.frameCount = 0;
    this.actualFPS = 0;
    this.frameBuffer = [];
    this.maxBufferSize = 60; // Track last 60 frames
    this.isRunning = false;
  }

  start() {
    this.isRunning = true;
    this.lastFrameTime = performance.now();
    this.frameCount = 0;
    this.frameBuffer = [];
  }

  shouldRender(currentTime) {
    const elapsed = currentTime - this.lastFrameTime;
    
    // Only render if enough time has passed for 60 FPS
    if (elapsed >= this.targetFrameTime - 0.1) { // Small tolerance for precision
      this.lastFrameTime = currentTime;
      
      // Track frame timing for accurate FPS calculation
      this.frameBuffer.push(elapsed);
      if (this.frameBuffer.length > this.maxBufferSize) {
        this.frameBuffer.shift();
      }
      
      // Calculate actual FPS from frame buffer
      if (this.frameBuffer.length > 10) {
        const avgFrameTime = this.frameBuffer.reduce((a, b) => a + b) / this.frameBuffer.length;
        this.actualFPS = Math.round(1000 / avgFrameTime);
      }
      
      this.frameCount++;
      return true;
    }
    
    return false;
  }

  getFPS() {
    return this.actualFPS;
  }

  getFrameCount() {
    return this.frameCount;
  }
}

// Frame budget manager for consistent performance
class FrameBudgetManager {
  constructor() {
    this.targetFrameTime = 16.666; // 60 FPS = 16.666ms per frame
    this.frameStartTime = 0;
    this.gameLogicBudget = 8; // Max 8ms for game logic
    this.renderBudget = 6; // Max 6ms for rendering
    this.spareBudget = 2.666; // Spare time for browser
  }

  startFrame() {
    this.frameStartTime = performance.now();
  }

  getElapsedTime() {
    return performance.now() - this.frameStartTime;
  }

  hasGameLogicBudget() {
    return this.getElapsedTime() < this.gameLogicBudget;
  }

  hasRenderBudget() {
    return this.getElapsedTime() < (this.gameLogicBudget + this.renderBudget);
  }

  isOverBudget() {
    return this.getElapsedTime() > this.targetFrameTime;
  }

  getRemainingBudget() {
    return Math.max(0, this.targetFrameTime - this.getElapsedTime());
  }
}

// Performance monitoring for frame drops
class PerformanceMonitor {
  constructor() {
    this.frameDrops = 0;
    this.frameDropThreshold = 16.8; // If frame takes longer than 16.8ms, it's a drop
    this.totalFrames = 0;
    this.averageFrameTime = 0;
    this.worstFrameTime = 0;
    this.bestFrameTime = Infinity;
    this.lastFrameTimes = [];
    this.maxSamples = 300; // 5 seconds at 60 FPS
  }

  recordFrame(frameTime) {
    this.totalFrames++;
    
    // Track frame times
    this.lastFrameTimes.push(frameTime);
    if (this.lastFrameTimes.length > this.maxSamples) {
      this.lastFrameTimes.shift();
    }

    // Update statistics
    this.averageFrameTime = this.lastFrameTimes.reduce((a, b) => a + b) / this.lastFrameTimes.length;
    this.worstFrameTime = Math.max(this.worstFrameTime, frameTime);
    this.bestFrameTime = Math.min(this.bestFrameTime, frameTime);

    // Detect frame drops
    if (frameTime > this.frameDropThreshold) {
      this.frameDrops++;
      console.warn(`Frame drop detected: ${frameTime.toFixed(2)}ms (target: 16.67ms)`);
    }
  }

  getStats() {
    return {
      frameDrops: this.frameDrops,
      totalFrames: this.totalFrames,
      averageFrameTime: this.averageFrameTime.toFixed(2),
      worstFrameTime: this.worstFrameTime.toFixed(2),
      bestFrameTime: this.bestFrameTime.toFixed(2),
      frameDropRate: ((this.frameDrops / this.totalFrames) * 100).toFixed(2)
    };
  }

  reset() {
    this.frameDrops = 0;
    this.totalFrames = 0;
    this.worstFrameTime = 0;
    this.bestFrameTime = Infinity;
    this.lastFrameTimes = [];
  }
}

// Spatial Grid for optimized collision detection
class SpatialGrid {
  constructor(width, height, cellSize = 60) {
    this.cellSize = cellSize;
    this.cols = Math.ceil(width / cellSize);
    this.rows = Math.ceil(height / cellSize);
    this.grid = [];
    this.clear();
  }

  clear() {
    this.grid = Array(this.rows).fill().map(() => 
      Array(this.cols).fill().map(() => [])
    );
  }

  insert(obj, x, y, width, height) {
    const startCol = Math.floor(x / this.cellSize);
    const endCol = Math.floor((x + width) / this.cellSize);
    const startRow = Math.floor(y / this.cellSize);
    const endRow = Math.floor((y + height) / this.cellSize);

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        if (row >= 0 && row < this.rows && col >= 0 && col < this.cols) {
          this.grid[row][col].push(obj);
        }
      }
    }
  }

  getNearby(x, y, width, height) {
    const startCol = Math.floor(x / this.cellSize);
    const endCol = Math.floor((x + width) / this.cellSize);
    const startRow = Math.floor(y / this.cellSize);
    const endRow = Math.floor((y + height) / this.cellSize);
    
    const nearby = [];
    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        if (row >= 0 && row < this.rows && col >= 0 && col < this.cols) {
          nearby.push(...this.grid[row][col]);
        }
      }
    }
    return nearby;
  }
}

// Object pool for rectangles to reduce garbage collection
class RectPool {
  constructor(size = 10) {
    this.pool = [];
    this.index = 0;
    for (let i = 0; i < size; i++) {
      this.pool.push({
        left: 0, right: 0, top: 0, bottom: 0,
        centerX: 0, centerY: 0
      });
    }
  }

  get(x, y, width, height) {
    const rect = this.pool[this.index];
    this.index = (this.index + 1) % this.pool.length;
    
    rect.left = x;
    rect.right = x + width;
    rect.top = y;
    rect.bottom = y + height;
    rect.centerX = x + width / 2;
    rect.centerY = y + height / 2;
    
    return rect;
  }
}

// Initialize the 60 FPS lock system
const fps60Lock = new FPS60Lock();
const frameBudget = new FrameBudgetManager();
const perfMonitor = new PerformanceMonitor();

// Game elements
const game = document.getElementById("game");
const paddle = document.getElementById("paddle");
const ball = document.getElementById("ball");
const bricksContainer = document.getElementById("bricks");
const scoreEl = document.getElementById("score");
const timerEl = document.getElementById("timer");
const livesEl = document.getElementById("lives");
const fpsDisplay = document.getElementById("fps");

// Overlays
const introScreen = document.getElementById("intro-screen");
const pauseMenu = document.getElementById("pause-menu");
const gameOverScreen = document.getElementById("game-over-screen");
const victoryScreen = document.getElementById("victory-screen");

// Buttons
const startBtn = document.getElementById("start-btn");
const continueBtn = document.getElementById("continue-btn");
const restartBtn = document.getElementById("restart-btn");
const playAgainBtn = document.getElementById("play-again-btn");
const victoryPlayAgainBtn = document.getElementById("victory-play-again-btn");

// Game states
const GAME_STATES = {
  INTRO: 'intro',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAME_OVER: 'gameOver',
  VICTORY: 'victory'
};

// Game variables
let gameState = GAME_STATES.INTRO;
let paddleX = 160;
let paddleVelocity = 0; // Track paddle movement for momentum transfer
let ballX = 194;
let ballY = 400;
let ballDX = 2;
let ballDY = -2;
let ballSpeed = 2.8; // Base ball speed
let ballSpin = 0; // Ball rotation/spin
let ballRotation = 0; // Visual rotation angle
let score = 0;
let lives = 3;
let gameStartTime = 0;
let gameTime = 0;

const brickRows = 5;
const brickCols = 7;
const brickWidth = 50;
const brickHeight = 20;
const brickPadding = 5;
let bricks = [];
let activeBricks = []; // Only check non-destroyed bricks

// Initialize optimization tools
const spatialGrid = new SpatialGrid(400, 500);
const rectPool = new RectPool();

// Enhanced Input System - Smooth Controls with improved responsiveness
const keys = {
  left: false,
  right: false,
  space: false,
  enter: false,
  escape: false
};

let spacePressed = false;
let enterPressed = false;
let escapePressed = false;

document.addEventListener('keydown', (e) => {
  switch(e.key) {
    case 'ArrowLeft':
    case 'a':
    case 'A':
      keys.left = true;
      e.preventDefault();
      break;
    case 'ArrowRight':
    case 'd':
    case 'D':
      keys.right = true;
      e.preventDefault();
      break;
    case ' ':
      e.preventDefault();
      if (!spacePressed) {
        spacePressed = true;
        handleSpacePress();
      }
      break;
    case 'Enter':
      e.preventDefault();
      if (!enterPressed) {
        enterPressed = true;
        handleEnterPress();
      }
      break;
    case 'Escape':
      e.preventDefault();
      if (!escapePressed) {
        escapePressed = true;
        handleEscapePress();
      }
      break;
    case 'r':
    case 'R':
      // Quick restart hotkey
      if (gameState === GAME_STATES.PLAYING || gameState === GAME_STATES.PAUSED) {
        initGame();
        setState(GAME_STATES.PLAYING);
      }
      break;
  }
});

document.addEventListener('keyup', (e) => {
  switch(e.key) {
    case 'ArrowLeft':
    case 'a':
    case 'A':
      keys.left = false;
      break;
    case 'ArrowRight':
    case 'd':
    case 'D':
      keys.right = false;
      break;
    case ' ':
      spacePressed = false;
      break;
    case 'Enter':
      enterPressed = false;
      break;
    case 'Escape':
      escapePressed = false;
      break;
  }
});

function handleSpacePress() {
  if (gameState === GAME_STATES.PLAYING) {
    setState(GAME_STATES.PAUSED);
  } else if (gameState === GAME_STATES.PAUSED) {
    setState(GAME_STATES.PLAYING);
  } else if (gameState === GAME_STATES.INTRO) {
    initGame();
    setState(GAME_STATES.PLAYING);
  }
}

function handleEnterPress() {
  if (gameState === GAME_STATES.GAME_OVER || gameState === GAME_STATES.VICTORY) {
    initGame();
    setState(GAME_STATES.PLAYING);
  } else if (gameState === GAME_STATES.INTRO) {
    initGame();
    setState(GAME_STATES.PLAYING);
  }
}

function handleEscapePress() {
  if (gameState === GAME_STATES.PAUSED) {
    initGame();
    setState(GAME_STATES.PLAYING);
  } else if (gameState === GAME_STATES.PLAYING) {
    setState(GAME_STATES.PAUSED);
  }
}

// Enhanced paddle movement with velocity tracking
function updatePaddleMovement() {
  if (gameState !== GAME_STATES.PLAYING) return;

  const paddleSpeed = 5;
  const oldPaddleX = paddleX;
  
  if (keys.left && keys.right) {
    // Both keys pressed - no movement
    paddleVelocity = 0;
  } else if (keys.left) {
    paddleX = Math.max(0, paddleX - paddleSpeed);
  } else if (keys.right) {
    paddleX = Math.min(game.clientWidth - paddle.offsetWidth, paddleX + paddleSpeed);
  } else {
    // No keys pressed - gradual deceleration
    paddleVelocity *= 0.8;
  }
  
  // Calculate paddle velocity for momentum transfer
  paddleVelocity = paddleX - oldPaddleX;
  
  // Use transform for better performance
  paddle.style.transform = `translateX(${paddleX - 160}px)`;
}

// 60 FPS locked FPS counter
function updateFPSCounter() {
  // Update FPS display every 30 frames (twice per second at 60 FPS)
  if (fps60Lock.getFrameCount() % 30 === 0) {
    const currentFPS = fps60Lock.getFPS();
    fpsDisplay.innerHTML = `FPS: ${currentFPS}`;
    
    // Change color based on performance
    if (currentFPS >= 60) {
      fpsDisplay.style.color = '#00ff00'; // Green for perfect 60 FPS
    } else if (currentFPS >= 58) {
      fpsDisplay.style.color = '#ffff00'; // Yellow for close to 60
    } else {
      fpsDisplay.style.color = '#ff0000'; // Red for drops
    }
  }
}

// Enhanced ball physics with realistic movement
function moveBall() {
  if (gameState !== GAME_STATES.PLAYING) return;

  // Update ball position
  ballX += ballDX;
  ballY += ballDY;

  // Apply spin effects
  ballX += ballSpin * 0.3;
  ballSpin *= 0.98; // Gradual spin decay

  // Update visual rotation based on movement
  const velocity = Math.sqrt(ballDX * ballDX + ballDY * ballDY);
  ballRotation += velocity * 8; // Rotation speed based on velocity
  
  // Gradually increase speed for excitement (max cap)
  const currentSpeed = Math.sqrt(ballDX * ballDX + ballDY * ballDY);
  if (currentSpeed < 6) {
    ballDX *= 1.0005;
    ballDY *= 1.0005;
  }

  // Use transform for better performance with rotation
  ball.style.transform = `translate(${ballX - 194}px, ${ballY - 400}px) rotate(${ballRotation}deg)`;
}

// Normalize ball velocity while preserving direction
function normalizeBallVelocity(targetSpeed) {
  const currentSpeed = Math.sqrt(ballDX * ballDX + ballDY * ballDY);
  if (currentSpeed > 0) {
    ballDX = (ballDX / currentSpeed) * targetSpeed;
    ballDY = (ballDY / currentSpeed) * targetSpeed;
  }
}

// Add realistic ball bounce with surface normals
function bounceOffSurface(normalX, normalY, dampening = 0.95) {
  // Calculate reflection using surface normal
  const dotProduct = ballDX * normalX + ballDY * normalY;
  ballDX = ballDX - 2 * dotProduct * normalX;
  ballDY = ballDY - 2 * dotProduct * normalY;
  
  // Apply slight dampening for realism
  ballDX *= dampening;
  ballDY *= dampening;
  
  // Ensure minimum speed
  const currentSpeed = Math.sqrt(ballDX * ballDX + ballDY * ballDY);
  if (currentSpeed < 2) {
    normalizeBallVelocity(2);
  }
}

// Initialize game
function initGame() {
  // Reset game variables
  paddleX = 160;
  paddleVelocity = 0;
  ballX = 194;
  ballY = 400;
  ballDX = 2.5;
  ballDY = -2.5;
  ballSpeed = 2.8;
  ballSpin = 0;
  ballRotation = 0;
  score = 0;
  lives = 3;
  gameTime = 0;
  gameStartTime = 0;

  // Reset performance monitoring
  perfMonitor.reset();
  fps60Lock.start();

  // Update UI
  updateScore();
  updateLives();
  updateTimer();

  // Reset positions
  paddle.style.transform = 'translateX(0px)';
  ball.style.transform = 'translate(0px, 0px) rotate(0deg)';

  // Create bricks
  createBricks();
}

// Create bricks with performance optimizations
function createBricks() {
  bricksContainer.innerHTML = "";
  bricks = [];
  spatialGrid.clear(); // Clear spatial grid

  // Use document fragment for batch DOM updates
  const fragment = document.createDocumentFragment();

  for (let r = 0; r < brickRows; r++) {
    for (let c = 0; c < brickCols; c++) {
      const brick = document.createElement("div");
      brick.classList.add("brick");
      const x = c * (brickWidth + brickPadding) + 10;
      const y = r * (brickHeight + brickPadding) + 50;
      
      // Use transform for positioning (creates composite layer)
      brick.style.transform = `translate(${x}px, ${y}px)`;
      brick.style.left = '0px';
      brick.style.top = '0px';
      
      fragment.appendChild(brick);
      
      const brickObj = { el: brick, x, y, destroyed: false };
      bricks.push(brickObj);
      
      // Insert into spatial grid for fast collision detection
      spatialGrid.insert(brickObj, x, y, brickWidth, brickHeight);
    }
  }

  bricksContainer.appendChild(fragment);
  updateActiveBricks();
}

function updateActiveBricks() {
  activeBricks = bricks.filter(brick => !brick.destroyed);
}

// Update score display
function updateScore() {
  scoreEl.textContent = score;
}

// Update lives display
function updateLives() {
  const lifeElements = livesEl.querySelectorAll('.life');
  lifeElements.forEach((life, index) => {
    if (index < lives) {
      life.classList.remove('lost');
    } else {
      life.classList.add('lost');
    }
  });
}

// Update timer display
function updateTimer() {
  const minutes = Math.floor(gameTime / 60);
  const seconds = Math.floor(gameTime % 60);
  timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Show/hide overlays
function showOverlay(overlay) {
  document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'));
  overlay.classList.remove('hidden');
}

function hideOverlays() {
  document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'));
}

// Game state management
function setState(newState) {
  gameState = newState;
  
  // Add/remove game-active class for performance
  if (newState === GAME_STATES.PLAYING) {
    document.body.classList.add('game-active');
  } else {
    document.body.classList.remove('game-active');
  }
  
  switch(gameState) {
    case GAME_STATES.INTRO:
      showOverlay(introScreen);
      break;
    case GAME_STATES.PLAYING:
      hideOverlays();
      if (gameStartTime === 0) {
        gameStartTime = performance.now();
      }
      break;
    case GAME_STATES.PAUSED:
      showOverlay(pauseMenu);
      break;
    case GAME_STATES.GAME_OVER:
      document.getElementById('final-score').textContent = score;
      document.getElementById('final-time').textContent = timerEl.textContent;
      showOverlay(gameOverScreen);
      break;
    case GAME_STATES.VICTORY:
      document.getElementById('victory-score').textContent = score;
      document.getElementById('victory-time').textContent = timerEl.textContent;
      showOverlay(victoryScreen);
      break;
  }
}

// Button event listeners
startBtn.addEventListener('click', () => {
  initGame();
  setState(GAME_STATES.PLAYING);
});

continueBtn.addEventListener('click', () => {
  setState(GAME_STATES.PLAYING);
});

restartBtn.addEventListener('click', () => {
  initGame();
  setState(GAME_STATES.PLAYING);
});

playAgainBtn.addEventListener('click', () => {
  initGame();
  setState(GAME_STATES.PLAYING);
});

victoryPlayAgainBtn.addEventListener('click', () => {
  initGame();
  setState(GAME_STATES.PLAYING);
});

// Budget-aware collision detection for exact 60 FPS
function checkCollision() {
  if (gameState !== GAME_STATES.PLAYING) return;
  
  // Skip collision checks if we're running out of frame budget
  if (!frameBudget.hasGameLogicBudget()) {
    return;
  }

  // Use pooled rectangle for ball
  const ballRect = rectPool.get(ballX, ballY, 12, 12);

  // Paddle collision (always check - critical)
  const paddleRect = {
    left: paddleX,
    right: paddleX + 80,
    top: game.clientHeight - 32,
    bottom: game.clientHeight - 20,
    centerX: paddleX + 40
  };

  if (ballRect.bottom >= paddleRect.top &&
      ballRect.right >= paddleRect.left &&
      ballRect.left <= paddleRect.right &&
      ballRect.top <= paddleRect.bottom && ballDY > 0) {
    
    // Calculate hit position relative to paddle center (-1 to 1)
    const hitPos = (ballRect.centerX - paddleRect.centerX) / 40;
    
    // Add paddle momentum to ball
    ballDX += paddleVelocity * 0.8;
    
    // Calculate reflection angle based on hit position
    const maxAngle = Math.PI / 3; // 60 degrees max
    const angle = hitPos * maxAngle;
    
    // Set new velocity with proper angle
    const speed = Math.max(3, Math.sqrt(ballDX * ballDX + ballDY * ballDY));
    ballDX = Math.sin(angle) * speed;
    ballDY = -Math.cos(angle) * speed;
    
    // Add spin based on paddle movement and hit position
    ballSpin = paddleVelocity * 0.5 + hitPos * 2;
    
    // Ensure ball is above paddle
    ballY = paddleRect.top - 12;
    
    // Add slight speed boost for excitement
    ballDX *= 1.05;
    ballDY *= 1.05;
    
    // Clamp maximum speed
    normalizeBallVelocity(Math.min(6, Math.sqrt(ballDX * ballDX + ballDY * ballDY)));
  }

  // Wall collisions (fast, always check)
  if (ballX <= 0) {
    ballX = 0;
    bounceOffSurface(1, 0);
    ballSpin *= -0.7;
  }
  if (ballX >= game.clientWidth - 12) {
    ballX = game.clientWidth - 12;
    bounceOffSurface(-1, 0);
    ballSpin *= -0.7;
  }
  if (ballY <= 0) {
    ballY = 0;
    bounceOffSurface(0, 1);
  }

  // Brick collisions (budget-aware)
  if (frameBudget.hasGameLogicBudget()) {
    const nearbyBricks = spatialGrid.getNearby(ballX, ballY, 12, 12);
    
    // Limit brick checks based on remaining budget
    const maxChecks = frameBudget.getRemainingBudget() > 8 ? nearbyBricks.length : Math.min(3, nearbyBricks.length);
    
    for (let i = 0; i < maxChecks; i++) {
      const brick = nearbyBricks[i];
      
      if (brick.destroyed) continue;
      
      if (ballRect.left < brick.x + brickWidth &&
          ballRect.right > brick.x &&
          ballRect.top < brick.y + brickHeight &&
          ballRect.bottom > brick.y) {
        
        // Calculate which side was hit for proper physics
        const brickCenterX = brick.x + brickWidth / 2;
        const brickCenterY = brick.y + brickHeight / 2;
        const deltaX = ballRect.centerX - brickCenterX;
        const deltaY = ballRect.centerY - brickCenterY;
        const absDeltaX = Math.abs(deltaX);
        const absDeltaY = Math.abs(deltaY);
        
        // Determine collision surface and bounce accordingly
        if (absDeltaX > absDeltaY) {
          const normalX = deltaX > 0 ? 1 : -1;
          bounceOffSurface(normalX, 0, 0.98);
          ballSpin += normalX * 1.5;
        } else {
          const normalY = deltaY > 0 ? 1 : -1;
          bounceOffSurface(0, normalY, 0.98);
        }
        
        // Remove brick efficiently
        brick.destroyed = true;
        brick.el.style.display = 'none';
        score += 10;
        updateScore();
        
        // Add speed boost for excitement
        const currentSpeed = Math.sqrt(ballDX * ballDX + ballDY * ballDY);
        normalizeBallVelocity(Math.min(6, currentSpeed * 1.02));
        activeBricks = activeBricks.filter(b => !b.destroyed);
        break;
      }
    }
  }

  // Victory/Game Over checks
  if (activeBricks.length === 0) {
    setState(GAME_STATES.VICTORY);
    return;
  }

  if (ballY > game.clientHeight) {
    lives--;
    updateLives();
    if (lives <= 0) {
      setState(GAME_STATES.GAME_OVER);
    } else {
      resetBall();
    }
  }
}

function resetBall() {
  ballX = 194;
  ballY = 400;
  ballDX = Math.random() > 0.5 ? 2.5 : -2.5;
  ballDY = -2.5;
  ballSpin = 0;
  ballRotation = 0;
  ballSpeed = 2.8;
  ball.style.transform = `translate(0px, 0px) rotate(0deg)`;
}

// 60 FPS LOCKED GAME LOOP
function gameLoop(timestamp) {
  // Start frame budget tracking
  frameBudget.startFrame();
  
  // Only proceed if it's time for a 60 FPS frame
  if (!fps60Lock.shouldRender(timestamp)) {
    requestAnimationFrame(gameLoop);
    return;
  }
  
  // Update FPS counter
  updateFPSCounter();
  
  // Game logic with budget management
  if (gameState === GAME_STATES.PLAYING && frameBudget.hasGameLogicBudget()) {
    // Update game time
    if (gameStartTime > 0) {
      gameTime = (timestamp - gameStartTime) / 1000;
      updateTimer();
    }

    // Core game updates (only if we have budget)
    updatePaddleMovement();
    moveBall();
    checkCollision();
  }
  
  // Record frame performance
  const frameTime = frameBudget.getElapsedTime();
  perfMonitor.recordFrame(frameTime);
  
  // Log performance warnings if frame budget exceeded
  if (frameBudget.isOverBudget()) {
    console.warn(`Frame budget exceeded: ${frameTime.toFixed(2)}ms`);
  }
  
  // Continue the 60 FPS locked loop
  requestAnimationFrame(gameLoop);
}

// Debug function to monitor performance (call in console)
function showPerformanceStats() {
  const stats = perfMonitor.getStats();
  console.log('=== PERFORMANCE STATS ===');
  console.log(`Total Frames: ${stats.totalFrames}`);
  console.log(`Frame Drops: ${stats.frameDrops} (${stats.frameDropRate}%)`);
  console.log(`Average Frame Time: ${stats.averageFrameTime}ms`);
  console.log(`Worst Frame Time: ${stats.worstFrameTime}ms`);
  console.log(`Best Frame Time: ${stats.bestFrameTime}ms`);
  console.log(`Current FPS: ${fps60Lock.getFPS()}`);
}

// Initialize and start the 60 FPS locked game
initGame();
requestAnimationFrame(gameLoop);