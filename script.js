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
let ballX = 194;
let ballY = 400;
let ballDX = 2;
let ballDY = -2;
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

// Enhanced Input System - Smooth Controls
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
      keys.left = true;
      break;
    case 'ArrowRight':
      keys.right = true;
      break;
    case ' ':
      e.preventDefault();
      if (!spacePressed) {
        spacePressed = true;
        handleSpacePress();
      }
      break;
    case 'Enter':
      if (!enterPressed) {
        enterPressed = true;
        handleEnterPress();
      }
      break;
    case 'Escape':
      if (!escapePressed) {
        escapePressed = true;
        handleEscapePress();
      }
      break;
  }
});

document.addEventListener('keyup', (e) => {
  switch(e.key) {
    case 'ArrowLeft':
      keys.left = false;
      break;
    case 'ArrowRight':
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
  }
}

// Smooth paddle movement
function updatePaddleMovement() {
  if (gameState !== GAME_STATES.PLAYING) return;

  const paddleSpeed = 4;
  
  if (keys.left) {
    paddleX = Math.max(0, paddleX - paddleSpeed);
  }
  if (keys.right) {
    paddleX = Math.min(game.clientWidth - paddle.offsetWidth, paddleX + paddleSpeed);
  }
  
  // Use transform for better performance
  paddle.style.transform = `translateX(${paddleX - 160}px)`;
}

// Enhanced FPS and Performance Monitoring
let frameCount = 0;
let fpsStartTime = performance.now();
let currentFPS = 0;
let minFPS = Infinity;
let maxFPS = 0;
let frameDrops = 0;
let performanceStats = {
  gameLogicTime: 0,
  renderTime: 0,
  totalFrames: 0
};

function updateFPSCounter(timestamp) {
  frameCount++;
  performanceStats.totalFrames++;
  
  const elapsed = timestamp - fpsStartTime;
  
  if (elapsed >= 1000) { // Update every second
    currentFPS = Math.round((frameCount * 1000) / elapsed);
    
    // Track min/max FPS
    if (currentFPS < minFPS) minFPS = currentFPS;
    if (currentFPS > maxFPS) maxFPS = currentFPS;
    
    // Detect frame drops (FPS below 58)
    if (currentFPS < 58) {
      frameDrops++;
    }
    
    // Update display with enhanced info
    fpsDisplay.innerHTML = `
      FPS: ${currentFPS}<br>
      Min: ${minFPS === Infinity ? '--' : minFPS}<br>
      Drops: ${frameDrops}
    `;
    
    frameCount = 0;
    fpsStartTime = timestamp;
  }
}

// Performance-optimized ball movement using transforms
function moveBall() {
  if (gameState !== GAME_STATES.PLAYING) return;

  ballX += ballDX;
  ballY += ballDY;

  // Use transform instead of changing left/top for better performance
  ball.style.transform = `translate(${ballX - 194}px, ${ballY - 400}px)`;
}

// Initialize game
function initGame() {
  // Reset game variables
  paddleX = 160;
  ballX = 194;
  ballY = 400;
  ballDX = 2;
  ballDY = -2;
  score = 0;
  lives = 3;
  gameTime = 0;
  gameStartTime = 0;

  // Reset performance stats
  minFPS = Infinity;
  maxFPS = 0;
  frameDrops = 0;

  // Update UI
  updateScore();
  updateLives();
  updateTimer();

  // Reset positions
  paddle.style.transform = 'translateX(0px)';
  ball.style.transform = 'translate(0px, 0px)';

  // Create bricks
  createBricks();
}

// Create bricks with performance optimizations
function createBricks() {
  bricksContainer.innerHTML = "";
  bricks = [];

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
      bricks.push({ el: brick, x, y, destroyed: false });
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

// Optimized collision detection with spatial partitioning
function checkCollision() {
  if (gameState !== GAME_STATES.PLAYING) return;

  const ballRect = {
    left: ballX,
    right: ballX + 12,
    top: ballY,
    bottom: ballY + 12
  };

  // Paddle collision
  const paddleRect = {
    left: paddleX,
    right: paddleX + 80,
    top: game.clientHeight - 32,
    bottom: game.clientHeight - 20
  };

  if (ballRect.bottom >= paddleRect.top &&
      ballRect.right >= paddleRect.left &&
      ballRect.left <= paddleRect.right &&
      ballRect.top <= paddleRect.bottom) {
    
    if (ballDY > 0) { // Only if ball is moving down
      ballDY = -Math.abs(ballDY);
      ballY = paddleRect.top - 12;
      
      // Add some english based on where ball hits paddle
      const paddleCenter = paddleX + 40;
      const ballCenter = ballX + 6;
      const difference = ballCenter - paddleCenter;
      ballDX += difference * 0.1;
      
      // Clamp ball speed
      ballDX = Math.max(-4, Math.min(4, ballDX));
    }
  }

  // Wall collisions
  if (ballX <= 0) {
    ballX = 0;
    ballDX = Math.abs(ballDX);
  }
  if (ballX >= game.clientWidth - 12) {
    ballX = game.clientWidth - 12;
    ballDX = -Math.abs(ballDX);
  }
  if (ballY <= 0) {
    ballY = 0;
    ballDY = Math.abs(ballDY);
  }

  // Optimized brick collisions - only check active bricks
  for (let i = 0; i < activeBricks.length; i++) {
    const brick = activeBricks[i];
    
    if (ballRect.left < brick.x + brickWidth &&
        ballRect.right > brick.x &&
        ballRect.top < brick.y + brickHeight &&
        ballRect.bottom > brick.y) {
      
      // Determine collision side for better ball physics
      const overlapLeft = ballRect.right - brick.x;
      const overlapRight = (brick.x + brickWidth) - ballRect.left;
      const overlapTop = ballRect.bottom - brick.y;
      const overlapBottom = (brick.y + brickHeight) - ballRect.top;
      
      const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
      
      if (minOverlap === overlapTop || minOverlap === overlapBottom) {
        ballDY *= -1;
      } else {
        ballDX *= -1;
      }
      
      // Remove brick efficiently
      brick.destroyed = true;
      brick.el.style.display = 'none'; // More efficient than visibility
      score += 10;
      updateScore();
      
      // Update active bricks list
      activeBricks.splice(i, 1);
      break; // Only handle one collision per frame
    }
  }

  // Check victory condition
  if (activeBricks.length === 0) {
    setState(GAME_STATES.VICTORY);
    return;
  }

  // Bottom collision (lose life)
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
  ballDX = Math.random() > 0.5 ? 2 : -2;
  ballDY = -2;
  ball.style.transform = `translate(0px, 0px)`;
}

// High-performance game loop with delta time
let lastTime = performance.now();
let accumulator = 0;
const fixedTimeStep = 1000 / 60; // 60 FPS
let currentTime = performance.now();

function gameLoop(timestamp) {
  // Performance monitoring start
  const frameStart = performance.now();
  
  // Update FPS counter
  updateFPSCounter(timestamp);
  
  const frameTime = timestamp - currentTime;
  currentTime = timestamp;
  accumulator += frameTime;
  
  // Fixed timestep game logic
  while (accumulator >= fixedTimeStep) {
    const gameLogicStart = performance.now();
    
    // Update game time
    if (gameState === GAME_STATES.PLAYING && gameStartTime > 0) {
      gameTime = (timestamp - gameStartTime) / 1000;
      updateTimer();
    }

    // Update game components
    updatePaddleMovement();
    moveBall();
    checkCollision();
    
    performanceStats.gameLogicTime = performance.now() - gameLogicStart;
    accumulator -= fixedTimeStep;
  }
  
  // Track total frame time
  performanceStats.renderTime = performance.now() - frameStart;
  
  // Continue the loop
  requestAnimationFrame(gameLoop);
}

// Initialize and start
initGame();
requestAnimationFrame(gameLoop);