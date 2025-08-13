// ARKANOID 60 FPS ENGINE
// Optimized for zero frame drops

// === GLOBAL VARIABLES (Direct access for speed) ===

// Game state
let gameState = 'start'; // 'start', 'playing', 'paused', 'gameOver', 'victory'

// Ball variables
let ballX = 195;
let ballY = 350;
let ballDX = 3;
let ballDY = -3;

// Paddle variables
let paddleX = 160;
const paddleWidth = 80;
const paddleSpeed = 6;

// Input state
let leftPressed = false;
let rightPressed = false;

// Game data
let score = 0;
let lives = 3;
let gameStartTime = 0;
let gameTime = 0;

// Bricks
let bricks = [];
const brickRows = 5;
const brickCols = 7;
const brickWidth = 50;
const brickHeight = 20;
const brickPadding = 5;

// DOM elements (cached for performance)
let ball, paddle, bricksContainer;
let scoreEl, timerEl, livesEl;
let startScreen, pauseScreen, gameOverScreen, victoryScreen;
let gameArea;

// === INITIALIZATION ===

function init() {
  // Cache DOM elements
  ball = document.getElementById('ball');
  paddle = document.getElementById('paddle');
  bricksContainer = document.getElementById('bricks-container');
  scoreEl = document.getElementById('score');
  timerEl = document.getElementById('timer');
  livesEl = document.getElementById('lives');
  startScreen = document.getElementById('start-screen');
  pauseScreen = document.getElementById('pause-screen');
  gameOverScreen = document.getElementById('game-over-screen');
  victoryScreen = document.getElementById('victory-screen');
  gameArea = document.getElementById('game-area');

  // Set up input listeners
  setupInput();
  
  // Set up button listeners
  setupButtons();
  
  // Position initial elements
  updateDisplay();
  
  // Start game loop
  requestAnimationFrame(gameLoop);
}

// === INPUT SYSTEM ===

function setupInput() {
  document.addEventListener('keydown', (e) => {
    switch(e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        leftPressed = true;
        e.preventDefault();
        break;
      case 'ArrowRight':
      case 'KeyD':
        rightPressed = true;
        e.preventDefault();
        break;
      case 'Space':
        handleSpacePress();
        e.preventDefault();
        break;
      case 'Escape':
        handleEscapePress();
        e.preventDefault();
        break;
    }
  });

  document.addEventListener('keyup', (e) => {
    switch(e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        leftPressed = false;
        break;
      case 'ArrowRight':
      case 'KeyD':
        rightPressed = false;
        break;
    }
  });
}

function handleSpacePress() {
  if (gameState === 'playing') {
    gameState = 'paused';
    showScreen('pause');
  } else if (gameState === 'paused') {
    gameState = 'playing';
    hideScreens();
  }
}

function handleEscapePress() {
  if (gameState === 'playing' || gameState === 'paused') {
    resetGame();
    gameState = 'playing';
    hideScreens();
  }
}

// === BUTTON SETUP ===

function setupButtons() {
  document.getElementById('start-btn').onclick = startGame;
  document.getElementById('continue-btn').onclick = continueGame;
  document.getElementById('restart-btn').onclick = () => {
    resetGame();
    startGame();
  };
  document.getElementById('play-again-btn').onclick = () => {
    resetGame();
    startGame();
  };
  document.getElementById('victory-play-again-btn').onclick = () => {
    resetGame();
    startGame();
  };
}

// === GAME CONTROL ===

function startGame() {
  resetGame();
  gameState = 'playing';
  gameStartTime = performance.now();
  hideScreens();
}

function continueGame() {
  gameState = 'playing';
  hideScreens();
}

function resetGame() {
  // Reset ball
  ballX = 195;
  ballY = 350;
  ballDX = Math.random() > 0.5 ? 3 : -3;
  ballDY = -3;
  
  // Reset paddle
  paddleX = 160;
  
  // Reset game data
  score = 0;
  lives = 3;
  gameTime = 0;
  
  // Create bricks
  createBricks();
  
  // Update display
  updateDisplay();
}

// === BRICKS SYSTEM ===

function createBricks() {
  bricks = [];
  bricksContainer.innerHTML = '';
  
  for (let row = 0; row < brickRows; row++) {
    for (let col = 0; col < brickCols; col++) {
      const brick = document.createElement('div');
      brick.className = 'brick';
      
      const x = col * (brickWidth + brickPadding) + 35;
      const y = row * (brickHeight + brickPadding) + 50;
      
      brick.style.left = x + 'px';
      brick.style.top = y + 'px';
      
      bricksContainer.appendChild(brick);
      
      bricks.push({
        element: brick,
        x: x,
        y: y,
        destroyed: false
      });
    }
  }
}

// === CORE GAME LOOP (60 FPS CRITICAL) ===

function gameLoop(timestamp) {
  if (gameState === 'playing') {
    // Update game timer
    gameTime = (timestamp - gameStartTime) / 1000;
    
    // Core updates
    updatePaddle();
    updateBall();
    checkCollisions();
    updateDisplay();
  }
  
  requestAnimationFrame(gameLoop);
}

// === PADDLE UPDATE ===

function updatePaddle() {
  if (leftPressed && !rightPressed) {
    paddleX -= paddleSpeed;
  } else if (rightPressed && !leftPressed) {
    paddleX += paddleSpeed;
  }
  
  // Keep paddle in bounds
  if (paddleX < 0) paddleX = 0;
  if (paddleX > 320) paddleX = 320; // 400 - 80 = 320
}

// === BALL UPDATE ===

function updateBall() {
  ballX += ballDX;
  ballY += ballDY;
  
  // Wall collisions
  if (ballX <= 0 || ballX >= 388) { // 400 - 12 = 388
    ballDX = -ballDX;
    if (ballX <= 0) ballX = 0;
    if (ballX >= 388) ballX = 388;
  }
  
  if (ballY <= 0) {
    ballDY = -ballDY;
    ballY = 0;
  }
  
  // Ball fell off screen
  if (ballY > 500) {
    lives--;
    if (lives <= 0) {
      gameState = 'gameOver';
      showGameOver();
    } else {
      resetBallPosition();
    }
  }
}

function resetBallPosition() {
  ballX = 195;
  ballY = 350;
  ballDX = Math.random() > 0.5 ? 3 : -3;
  ballDY = -3;
}

// === COLLISION DETECTION ===

function checkCollisions() {
  // Paddle collision
  if (ballY + 12 >= 470 && // Ball bottom >= paddle top
      ballY <= 482 && // Ball top <= paddle bottom
      ballX + 12 >= paddleX && // Ball right >= paddle left
      ballX <= paddleX + paddleWidth) { // Ball left <= paddle right
    
    ballDY = -Math.abs(ballDY); // Always bounce up
    
    // Add angle based on hit position
    const hitPos = (ballX + 6 - paddleX - 40) / 40; // -1 to 1
    ballDX += hitPos * 2;
    
    // Keep reasonable speed
    if (Math.abs(ballDX) > 5) ballDX = ballDX > 0 ? 5 : -5;
  }
  
  // Brick collisions
  for (let i = 0; i < bricks.length; i++) {
    const brick = bricks[i];
    if (brick.destroyed) continue;
    
    if (ballX + 12 >= brick.x &&
        ballX <= brick.x + brickWidth &&
        ballY + 12 >= brick.y &&
        ballY <= brick.y + brickHeight) {
      
      // Remove brick
      brick.destroyed = true;
      brick.element.style.display = 'none';
      
      // Bounce ball
      ballDY = -ballDY;
      
      // Add score
      score += 10;
      
      // Check victory
      if (bricks.every(b => b.destroyed)) {
        gameState = 'victory';
        showVictory();
      }
      
      break; // Only hit one brick per frame
    }
  }
}

// === DISPLAY UPDATE ===

function updateDisplay() {
  // Update ball position
  ball.style.left = ballX + 'px';
  ball.style.top = ballY + 'px';
  
  // Update paddle position
  paddle.style.left = paddleX + 'px';
  
  // Update UI
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  
  // Update timer
  const minutes = Math.floor(gameTime / 60);
  const seconds = Math.floor(gameTime % 60);
  timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// === SCREEN MANAGEMENT ===

function showScreen(screen) {
  hideScreens();
  if (screen === 'pause') pauseScreen.classList.remove('hidden');
}

function hideScreens() {
  startScreen.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  victoryScreen.classList.add('hidden');
}

function showGameOver() {
  document.getElementById('final-score').textContent = score;
  document.getElementById('final-time').textContent = timerEl.textContent;
  gameOverScreen.classList.remove('hidden');
}

function showVictory() {
  document.getElementById('victory-score').textContent = score;
  document.getElementById('victory-time').textContent = timerEl.textContent;
  victoryScreen.classList.remove('hidden');
}

// === START THE GAME ===

document.addEventListener('DOMContentLoaded', init);