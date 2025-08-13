// Import dependencies
import { fps60Lock } from '../engine/performance.js';

// Game DOM elements
export const gameElements = {
  game: document.getElementById("game"),
  paddle: document.getElementById("paddle"),
  ball: document.getElementById("ball"),
  bricksContainer: document.getElementById("bricks"),
  scoreEl: document.getElementById("score"),
  timerEl: document.getElementById("timer"),
  livesEl: document.getElementById("lives"),
  fpsDisplay: document.getElementById("fps")
};

// Overlay elements
export const overlayElements = {
  introScreen: document.getElementById("intro-screen"),
  pauseMenu: document.getElementById("pause-menu"),
  gameOverScreen: document.getElementById("game-over-screen"),
  victoryScreen: document.getElementById("victory-screen")
};

// Button elements
export const buttonElements = {
  startBtn: document.getElementById("start-btn"),
  continueBtn: document.getElementById("continue-btn"),
  restartBtn: document.getElementById("restart-btn"),
  playAgainBtn: document.getElementById("play-again-btn"),
  victoryPlayAgainBtn: document.getElementById("victory-play-again-btn")
};

// 60 FPS locked FPS counter
export function updateFPSCounter() {
  // Update FPS display every 30 frames (twice per second at 60 FPS)
  if (fps60Lock.getFrameCount() % 30 === 0) {
    const currentFPS = fps60Lock.getFPS();
    gameElements.fpsDisplay.innerHTML = `FPS: ${currentFPS}`;
    
    // Change color based on performance
    if (currentFPS >= 60) {
      gameElements.fpsDisplay.style.color = '#00ff00'; // Green for perfect 60 FPS
    } else if (currentFPS >= 58) {
      gameElements.fpsDisplay.style.color = '#ffff00'; // Yellow for close to 60
    } else {
      gameElements.fpsDisplay.style.color = '#ff0000'; // Red for drops
    }
  }
}

// Update score display
export function updateScore(score) {
  gameElements.scoreEl.textContent = score;
}

// Update lives display
export function updateLives(lives) {
  const lifeElements = gameElements.livesEl.querySelectorAll('.life');
  lifeElements.forEach((life, index) => {
    if (index < lives) {
      life.classList.remove('lost');
    } else {
      life.classList.add('lost');
    }
  });
}

// Update timer display
export function updateTimer(gameTime) {
  const minutes = Math.floor(gameTime / 60);
  const seconds = Math.floor(gameTime % 60);
  gameElements.timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Show/hide overlays
export function showOverlay(overlay) {
  document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'));
  overlay.classList.remove('hidden');
}

export function hideOverlays() {
  document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'));
}