// Import dependencies
import { GAME_STATES } from '../utils/constants.js';
import { fps60Lock, perfMonitor } from '../engine/performance.js';
import { gameElements, overlayElements, buttonElements, updateScore, updateLives, updateTimer, showOverlay, hideOverlays } from '../systems/ui.js';
import { setInputHandlers, initInputSystem } from '../systems/input.js';
import { ballState, resetBall } from './ball.js';
import { paddleState } from './paddle.js';
import { createBricks } from './bricks.js';

// Game state management
export const gameState = {
  current: GAME_STATES.INTRO,
  score: 0,
  lives: 3,
  gameStartTime: 0,
  gameTime: 0
};

// Initialize game
export function initGame() {
  // Reset game variables
  paddleState.x = 160;
  paddleState.velocity = 0;
  ballState.x = 194;
  ballState.y = 400;
  ballState.dx = 2.5;
  ballState.dy = -2.5;
  ballState.speed = 2.8;
  ballState.spin = 0;
  ballState.rotation = 0;
  gameState.score = 0;
  gameState.lives = 3;
  gameState.gameTime = 0;
  gameState.gameStartTime = 0;

  // Reset performance monitoring
  perfMonitor.reset();
  fps60Lock.start();

  // Update UI
  updateScore(gameState.score);
  updateLives(gameState.lives);
  updateTimer(gameState.gameTime);

  // Reset positions
  gameElements.paddle.style.transform = 'translateX(0px)';
  gameElements.ball.style.transform = 'translate(0px, 0px) rotate(0deg)';

  // Create bricks
  createBricks();
}

// Game state management
export function setState(newState) {
  gameState.current = newState;
  
  // Add/remove game-active class for performance
  if (newState === GAME_STATES.PLAYING) {
    document.body.classList.add('game-active');
  } else {
    document.body.classList.remove('game-active');
  }
  
  switch(gameState.current) {
    case GAME_STATES.INTRO:
      showOverlay(overlayElements.introScreen);
      break;
    case GAME_STATES.PLAYING:
      hideOverlays();
      if (gameState.gameStartTime === 0) {
        gameState.gameStartTime = performance.now();
      }
      break;
    case GAME_STATES.PAUSED:
      showOverlay(overlayElements.pauseMenu);
      break;
    case GAME_STATES.GAME_OVER:
      document.getElementById('final-score').textContent = gameState.score;
      document.getElementById('final-time').textContent = gameElements.timerEl.textContent;
      showOverlay(overlayElements.gameOverScreen);
      break;
    case GAME_STATES.VICTORY:
      document.getElementById('victory-score').textContent = gameState.score;
      document.getElementById('victory-time').textContent = gameElements.timerEl.textContent;
      showOverlay(overlayElements.victoryScreen);
      break;
  }
}

// Input handlers
function handleSpacePress() {
  if (gameState.current === GAME_STATES.PLAYING) {
    setState(GAME_STATES.PAUSED);
  } else if (gameState.current === GAME_STATES.PAUSED) {
    setState(GAME_STATES.PLAYING);
  } else if (gameState.current === GAME_STATES.INTRO) {
    initGame();
    setState(GAME_STATES.PLAYING);
  }
}

function handleEnterPress() {
  if (gameState.current === GAME_STATES.GAME_OVER || gameState.current === GAME_STATES.VICTORY) {
    initGame();
    setState(GAME_STATES.PLAYING);
  } else if (gameState.current === GAME_STATES.INTRO) {
    initGame();
    setState(GAME_STATES.PLAYING);
  }
}

function handleEscapePress() {
  if (gameState.current === GAME_STATES.PAUSED) {
    initGame();
    setState(GAME_STATES.PLAYING);
  } else if (gameState.current === GAME_STATES.PLAYING) {
    setState(GAME_STATES.PAUSED);
  }
}

// Initialize game systems
export function initGameSystems() {
  // Set up input handlers
  setInputHandlers({
    handleSpacePress,
    handleEnterPress,
    handleEscapePress
  });
  
  // Initialize input system
  initInputSystem();

  // Button event listeners
  buttonElements.startBtn.addEventListener('click', () => {
    initGame();
    setState(GAME_STATES.PLAYING);
  });

  buttonElements.continueBtn.addEventListener('click', () => {
    setState(GAME_STATES.PLAYING);
  });

  buttonElements.restartBtn.addEventListener('click', () => {
    initGame();
    setState(GAME_STATES.PLAYING);
  });

  buttonElements.playAgainBtn.addEventListener('click', () => {
    initGame();
    setState(GAME_STATES.PLAYING);
  });

  buttonElements.victoryPlayAgainBtn.addEventListener('click', () => {
    initGame();
    setState(GAME_STATES.PLAYING);
  });
}

// Export functions for collision system
export function updateGameScore(newScore) {
  gameState.score = newScore;
  updateScore(gameState.score);
}

export function updateGameLives(newLives) {
  gameState.lives = newLives;
  updateLives(gameState.lives);
}