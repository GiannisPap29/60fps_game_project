// PHYSICS AND COLLISION DETECTION

import { gameState, STEP } from './gameState.js';
import { 
    GAME_WIDTH, 
    GAME_HEIGHT, 
    HUD_HEIGHT, 
    BALL_MIN_SPEED,
    POINTS_PER_BRICK,
    BRICK_FADE_DURATION,
    KEYS
} from './constants.js';

// ENHANCED COLLISION DETECTION - NO BALL PASS-THROUGH + SMOOTH OPACITY FADES
export function checkBrickCollisions() {
    const ball = gameState.ball;
    const ballNextX = ball.x + ball.vx * (STEP / 1000);
    const ballNextY = ball.y + ball.vy * (STEP / 1000);
    
    for (let i = 0; i < gameState.bricks.length; i++) {
        const brick = gameState.bricks[i];
        if (!brick.alive || gameState.destroyingBricks.has(brick)) continue;
        
        // Check if ball will intersect brick in next frame
        if (ballNextX + ball.radius >= brick.x && 
            ballNextX - ball.radius <= brick.x + brick.width &&
            ballNextY + ball.radius >= brick.y && 
            ballNextY - ball.radius <= brick.y + brick.height) {
            
            // Determine collision side based on ball's previous position
            const fromLeft = ball.x + ball.radius <= brick.x;
            const fromRight = ball.x - ball.radius >= brick.x + brick.width;
            const fromTop = ball.y + ball.radius <= brick.y;
            const fromBottom = ball.y - ball.radius >= brick.y + brick.height;
            
            // Reflect ball velocity based on collision side
            if (fromLeft || fromRight) {
                ball.vx = -ball.vx;
            } else if (fromTop || fromBottom) {
                ball.vy = -ball.vy;
            } else {
                // Corner collision - reverse both
                ball.vx = -ball.vx;
                ball.vy = -ball.vy;
            }
            
            // OPACITY FADE DEMONSTRATION - Smooth brick destruction
            brick.alive = false;
            gameState.destroyingBricks.add(brick);
            brick.element.classList.add('destroying');
            
            // Remove after fade completes
            setTimeout(() => {
                if (brick.element && brick.element.parentNode) {
                    brick.element.parentNode.removeChild(brick.element);
                }
                gameState.destroyingBricks.delete(brick);
            }, BRICK_FADE_DURATION);
            
            gameState.score += (gameState.level * POINTS_PER_BRICK);
            return true; // Score changed
        }
    }
    return false;
}

// CHECK PADDLE COLLISION
export function checkPaddleCollision() {
    const ball = gameState.ball;
    const paddle = gameState.paddle;
    
    if (ball.y + ball.radius >= paddle.y &&
        ball.y - ball.radius <= paddle.y + paddle.height &&
        ball.x >= paddle.x &&
        ball.x <= paddle.x + paddle.width) {
        
        ball.vy = -Math.abs(ball.vy);
        
        // Add spin based on where ball hits paddle
        const hitOffset = (ball.x - paddle.x - paddle.width / 2) / (paddle.width / 2);
        ball.vx = hitOffset * 300 + ball.vx * 0.5;
        
        // Ensure minimum speed
        const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
        if (speed < BALL_MIN_SPEED) {
            const scale = BALL_MIN_SPEED / speed;
            ball.vx *= scale;
            ball.vy *= scale;
        }
        
        return true;
    }
    return false;
}

// CHECK WALL COLLISIONS
export function checkWallCollisions() {
    const ball = gameState.ball;
    
    // Side walls
    if (ball.x - ball.radius <= 0 || ball.x + ball.radius >= GAME_WIDTH) {
        ball.vx = -ball.vx;
        ball.x = ball.x - ball.radius <= 0 ? 
            ball.radius : GAME_WIDTH - ball.radius;
    }
    
    // Top wall
    if (ball.y - ball.radius <= HUD_HEIGHT) {
        ball.vy = -ball.vy;
        ball.y = HUD_HEIGHT + ball.radius;
    }
    
    // Bottom - ball lost
    return ball.y > GAME_HEIGHT;
}

// UPDATE BALL PHYSICS
export function updateBallPhysics(dtSeconds) {
    gameState.ball.x += gameState.ball.vx * dtSeconds;
    gameState.ball.y += gameState.ball.vy * dtSeconds;
}

// UPDATE PADDLE PHYSICS
export function updatePaddlePhysics(dtSeconds) {
    if (gameState.keys.has(KEYS.ARROW_LEFT) || gameState.keys.has(KEYS.KEY_A)) {
        gameState.paddle.x -= gameState.paddle.speed * dtSeconds;
        if (gameState.paddle.x < 0) gameState.paddle.x = 0;
    }
    if (gameState.keys.has(KEYS.ARROW_RIGHT) || gameState.keys.has(KEYS.KEY_D)) {
        gameState.paddle.x += gameState.paddle.speed * dtSeconds;
        if (gameState.paddle.x > GAME_WIDTH - gameState.paddle.width) {
            gameState.paddle.x = GAME_WIDTH - gameState.paddle.width;
        }
    }
}
