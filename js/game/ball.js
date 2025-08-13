// Import dependencies
import { GAME_STATES } from '../utils/constants.js';
import { gameElements } from '../systems/ui.js';

// Ball state management
export const ballState = {
  x: 194,
  y: 400,
  dx: 2,
  dy: -2,
  speed: 2.8,
  spin: 0,
  rotation: 0
};

// Enhanced ball physics with realistic movement
export function moveBall(gameState) {
  if (gameState !== GAME_STATES.PLAYING) return;

  // Update ball position
  ballState.x += ballState.dx;
  ballState.y += ballState.dy;

  // Apply spin effects
  ballState.x += ballState.spin * 0.3;
  ballState.spin *= 0.98; // Gradual spin decay

  // Update visual rotation based on movement
  const velocity = Math.sqrt(ballState.dx * ballState.dx + ballState.dy * ballState.dy);
  ballState.rotation += velocity * 8; // Rotation speed based on velocity
  
  // Gradually increase speed for excitement (max cap)
  const currentSpeed = Math.sqrt(ballState.dx * ballState.dx + ballState.dy * ballState.dy);
  if (currentSpeed < 6) {
    ballState.dx *= 1.0005;
    ballState.dy *= 1.0005;
  }

  // Use transform for better performance with rotation
  gameElements.ball.style.transform = `translate(${ballState.x - 194}px, ${ballState.y - 400}px) rotate(${ballState.rotation}deg)`;
}

export function resetBall() {
  ballState.x = 194;
  ballState.y = 400;
  ballState.dx = Math.random() > 0.5 ? 2.5 : -2.5;
  ballState.dy = -2.5;
  ballState.spin = 0;
  ballState.rotation = 0;
  ballState.speed = 2.8;
  gameElements.ball.style.transform = `translate(0px, 0px) rotate(0deg)`;
}