// Import dependencies
import { GAME_STATES } from '../utils/constants.js';
import { gameElements } from '../systems/ui.js';
import { keys } from '../systems/input.js';

// Paddle state management
export const paddleState = {
  x: 160,
  velocity: 0
};

// Enhanced paddle movement with velocity tracking
export function updatePaddleMovement(gameState) {
  if (gameState !== GAME_STATES.PLAYING) return;

  const paddleSpeed = 5;
  const oldPaddleX = paddleState.x;
  
  if (keys.left && keys.right) {
    // Both keys pressed - no movement
    paddleState.velocity = 0;
  } else if (keys.left) {
    paddleState.x = Math.max(0, paddleState.x - paddleSpeed);
  } else if (keys.right) {
    paddleState.x = Math.min(gameElements.game.clientWidth - gameElements.paddle.offsetWidth, paddleState.x + paddleSpeed);
  } else {
    // No keys pressed - gradual deceleration
    paddleState.velocity *= 0.8;
  }
  
  // Calculate paddle velocity for momentum transfer
  paddleState.velocity = paddleState.x - oldPaddleX;
  
  // Use transform for better performance
  gameElements.paddle.style.transform = `translateX(${paddleState.x - 160}px)`;
}