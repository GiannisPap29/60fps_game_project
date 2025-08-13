// Import dependencies
import { GAME_STATES, brickWidth, brickHeight } from '../utils/constants.js';
import { frameBudget } from '../engine/performance.js';
import { spatialGrid } from '../engine/spatial.js';
import { rectPool } from '../engine/pool.js';
import { gameElements } from '../systems/ui.js';
import { ballState } from './ball.js';
import { paddleState } from './paddle.js';
import { bricksState, updateActiveBricks } from './bricks.js';
import { normalizeBallVelocity, bounceOffSurface } from '../utils/math.js';

// Budget-aware collision detection for exact 60 FPS
export function checkCollision(gameState, gameScore, lives, setState, updateScore, updateLives, resetBall) {
  if (gameState !== GAME_STATES.PLAYING) return { score: gameScore, lives };
  
  // Skip collision checks if we're running out of frame budget
  if (!frameBudget.hasGameLogicBudget()) {
    return { score: gameScore, lives };
  }

  let currentScore = gameScore;
  let currentLives = lives;

  // Use pooled rectangle for ball
  const ballRect = rectPool.get(ballState.x, ballState.y, 12, 12);

  // Paddle collision (always check - critical)
  const paddleRect = {
    left: paddleState.x,
    right: paddleState.x + 80,
    top: gameElements.game.clientHeight - 32,
    bottom: gameElements.game.clientHeight - 20,
    centerX: paddleState.x + 40
  };

  if (ballRect.bottom >= paddleRect.top &&
      ballRect.right >= paddleRect.left &&
      ballRect.left <= paddleRect.right &&
      ballRect.top <= paddleRect.bottom && ballState.dy > 0) {
    
    // Calculate hit position relative to paddle center (-1 to 1)
    const hitPos = (ballRect.centerX - paddleRect.centerX) / 40;
    
    // Add paddle momentum to ball
    ballState.dx += paddleState.velocity * 0.8;
    
    // Calculate reflection angle based on hit position
    const maxAngle = Math.PI / 3; // 60 degrees max
    const angle = hitPos * maxAngle;
    
    // Set new velocity with proper angle
    const speed = Math.max(3, Math.sqrt(ballState.dx * ballState.dx + ballState.dy * ballState.dy));
    ballState.dx = Math.sin(angle) * speed;
    ballState.dy = -Math.cos(angle) * speed;
    
    // Add spin based on paddle movement and hit position
    ballState.spin = paddleState.velocity * 0.5 + hitPos * 2;
    
    // Ensure ball is above paddle
    ballState.y = paddleRect.top - 12;
    
    // Add slight speed boost for excitement
    ballState.dx *= 1.05;
    ballState.dy *= 1.05;
    
    // Clamp maximum speed
    normalizeBallVelocity(Math.min(6, Math.sqrt(ballState.dx * ballState.dx + ballState.dy * ballState.dy)));
  }

  // Wall collisions (fast, always check)
  if (ballState.x <= 0) {
    ballState.x = 0;
    bounceOffSurface(1, 0);
    ballState.spin *= -0.7;
  }
  if (ballState.x >= gameElements.game.clientWidth - 12) {
    ballState.x = gameElements.game.clientWidth - 12;
    bounceOffSurface(-1, 0);
    ballState.spin *= -0.7;
  }
  if (ballState.y <= 0) {
    ballState.y = 0;
    bounceOffSurface(0, 1);
  }

  // Brick collisions (budget-aware)
  if (frameBudget.hasGameLogicBudget()) {
    const nearbyBricks = spatialGrid.getNearby(ballState.x, ballState.y, 12, 12);
    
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
          ballState.spin += normalX * 1.5;
        } else {
          const normalY = deltaY > 0 ? 1 : -1;
          bounceOffSurface(0, normalY, 0.98);
        }
        
        // Remove brick efficiently
        brick.destroyed = true;
        brick.el.style.display = 'none';
        currentScore += 10;
        updateScore(currentScore);
        
        // Add speed boost for excitement
        const currentSpeed = Math.sqrt(ballState.dx * ballState.dx + ballState.dy * ballState.dy);
        normalizeBallVelocity(Math.min(6, currentSpeed * 1.02));
        updateActiveBricks();
        break;
      }
    }
  }

  // Victory/Game Over checks
  if (bricksState.activeBricks.length === 0) {
    setState(GAME_STATES.VICTORY);
    return { score: currentScore, lives: currentLives };
  }

  if (ballState.y > gameElements.game.clientHeight) {
    currentLives--;
    updateLives(currentLives);
    if (currentLives <= 0) {
      setState(GAME_STATES.GAME_OVER);
    } else {
      resetBall();
    }
  }

  return { score: currentScore, lives: currentLives };
}