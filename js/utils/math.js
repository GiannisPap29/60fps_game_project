// Import ball variables for math operations
import { ballState } from '../game/ball.js';

// Normalize ball velocity while preserving direction
export function normalizeBallVelocity(targetSpeed) {
  const currentSpeed = Math.sqrt(ballState.dx * ballState.dx + ballState.dy * ballState.dy);
  if (currentSpeed > 0) {
    ballState.dx = (ballState.dx / currentSpeed) * targetSpeed;
    ballState.dy = (ballState.dy / currentSpeed) * targetSpeed;
  }
}

// Add realistic ball bounce with surface normals
export function bounceOffSurface(normalX, normalY, dampening = 0.95) {
  // Calculate reflection using surface normal
  const dotProduct = ballState.dx * normalX + ballState.dy * normalY;
  ballState.dx = ballState.dx - 2 * dotProduct * normalX;
  ballState.dy = ballState.dy - 2 * dotProduct * normalY;
  
  // Apply slight dampening for realism
  ballState.dx *= dampening;
  ballState.dy *= dampening;
  
  // Ensure minimum speed
  const currentSpeed = Math.sqrt(ballState.dx * ballState.dx + ballState.dy * ballState.dy);
  if (currentSpeed < 2) {
    normalizeBallVelocity(2);
  }
}