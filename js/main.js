// Main entry point - ES6 Module
import { GAME_STATES } from './utils/constants.js';
import { fps60Lock, frameBudget, perfMonitor } from './engine/performance.js';
import { updateFPSCounter, updateTimer } from './systems/ui.js';
import { moveBall, resetBall } from './game/ball.js';
import { updatePaddleMovement } from './game/paddle.js';
import { checkCollision } from './game/collision.js';
import { gameState, initGame, setState, initGameSystems, updateGameScore, updateGameLives } from './game/game.js';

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
  if (gameState.current === GAME_STATES.PLAYING && frameBudget.hasGameLogicBudget()) {
    // Update game time
    if (gameState.gameStartTime > 0) {
      gameState.gameTime = (timestamp - gameState.gameStartTime) / 1000;
      updateTimer(gameState.gameTime);
    }

    // Core game updates (only if we have budget)
    updatePaddleMovement(gameState.current);
    moveBall(gameState.current);
    
    // Handle collisions and update game state
    const collisionResult = checkCollision(
      gameState.current, 
      gameState.score, 
      gameState.lives, 
      setState, 
      updateGameScore, 
      updateGameLives, 
      resetBall
    );
    
    // Update game state from collision results
    gameState.score = collisionResult.score;
    gameState.lives = collisionResult.lives;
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

// Initialize and start the game
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Initializing Arkanoid ES6 Game...');
  
  // Initialize all game systems
  initGameSystems();
  
  // Initialize the game
  initGame();
  
  // Start the game loop
  requestAnimationFrame(gameLoop);
  
  console.log('✅ Game initialized and running at 60 FPS!');
  console.log('🎮 Use showPerformanceStats() in console for performance data');
});