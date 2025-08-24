/**
 * PHYSICS.JS - Physics and Collision System
 * Handles ball physics, paddle movement, and collision detection
 */

import { 
    GAME_WIDTH, 
    GAME_HEIGHT, 
    HUD_HEIGHT,
    BALL_MIN_SPEED,
    BALL_MAX_SPEED,
    KEYS 
} from './constants.js';

import { gameState, elements, loseLife } from './gameState.js';
import { checkBallTileCollisions, hitTile } from './tiles.js';

// ========== BALL PHYSICS ==========
export function updateBallPhysics(deltaTime) {
    const ball = gameState.ball;
    
    // If ball is stuck to paddle, move with paddle
    if (ball.stuck) {
        ball.x = gameState.paddle.x + (gameState.paddle.width / 2);
        ball.y = gameState.paddle.y - ball.radius - 5;
        return;
    }
    
    // Update ball position based on velocity
    ball.x += ball.vx * deltaTime;
    ball.y += ball.vy * deltaTime;
    
    // Ensure ball speed stays within limits
    enforceSpeedLimits();
}

function enforceSpeedLimits() {
    const ball = gameState.ball;
    const currentSpeed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    
    if (currentSpeed < BALL_MIN_SPEED) {
        // Ball too slow - speed it up
        const speedMultiplier = BALL_MIN_SPEED / currentSpeed;
        ball.vx *= speedMultiplier;
        ball.vy *= speedMultiplier;
        console.log(`⚡ Ball speed increased to minimum: ${BALL_MIN_SPEED}`);
    } else if (currentSpeed > BALL_MAX_SPEED) {
        // Ball too fast - slow it down
        const speedMultiplier = BALL_MAX_SPEED / currentSpeed;
        ball.vx *= speedMultiplier;
        ball.vy *= speedMultiplier;
        console.log(`🛑 Ball speed capped at maximum: ${BALL_MAX_SPEED}`);
    }
}

export function launchBall() {
    const ball = gameState.ball;
    
    if (ball.stuck) {
        // Launch ball at an angle
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.5; // Roughly upward with some variation
        const speed = 400; // Initial launch speed
        
        ball.vx = Math.cos(angle) * speed;
        ball.vy = Math.sin(angle) * speed;
        ball.stuck = false;
        
        console.log(`🚀 Ball launched at angle ${(angle * 180 / Math.PI).toFixed(1)}°`);
    }
}

// ========== PADDLE PHYSICS ==========
export function updatePaddlePhysics(deltaTime) {
    const paddle = gameState.paddle;
    let moved = false;
    
    // Handle input
    if (gameState.keys.has(KEYS.LEFT) || gameState.keys.has(KEYS.A)) {
        paddle.x -= paddle.speed * deltaTime;
        moved = true;
    }
    
    if (gameState.keys.has(KEYS.RIGHT) || gameState.keys.has(KEYS.D)) {
        paddle.x += paddle.speed * deltaTime;
        moved = true;
    }
    
    // Keep paddle within screen bounds
    if (paddle.x < 0) {
        paddle.x = 0;
    } else if (paddle.x > GAME_WIDTH - paddle.width) {
        paddle.x = GAME_WIDTH - paddle.width;
    }
    
    // If ball is stuck to paddle and paddle moved, update ball position
    if (moved && gameState.ball.stuck) {
        gameState.ball.x = paddle.x + (paddle.width / 2);
    }
}

// ========== COLLISION DETECTION ==========
export function checkAllCollisions() {
    if (gameState.ball.stuck) return;
    
    const ball = gameState.ball;
    let collisionOccurred = false;
    
    // Check wall collisions first
    if (checkWallCollisions()) {
        collisionOccurred = true;
    }
    
    // Check paddle collision
    if (checkPaddleCollision()) {
        collisionOccurred = true;
    }
    
    // Check tile collisions
    if (checkTileCollisions()) {
        collisionOccurred = true;
    }
    
    return collisionOccurred;
}

function checkWallCollisions() {
    const ball = gameState.ball;
    let collision = false;
    
    // Left wall
    if (ball.x - ball.radius <= 0) {
        ball.x = ball.radius;
        ball.vx = Math.abs(ball.vx); // Ensure ball moves right
        collision = true;
        console.log('🏀 Ball hit left wall');
    }
    
    // Right wall
    if (ball.x + ball.radius >= GAME_WIDTH) {
        ball.x = GAME_WIDTH - ball.radius;
        ball.vx = -Math.abs(ball.vx); // Ensure ball moves left
        collision = true;
        console.log('🏀 Ball hit right wall');
    }
    
    // Top wall
    if (ball.y - ball.radius <= HUD_HEIGHT) {
        ball.y = HUD_HEIGHT + ball.radius;
        ball.vy = Math.abs(ball.vy); // Ensure ball moves down
        collision = true;
        console.log('🏀 Ball hit top wall');
    }
    
    // Bottom wall (ball lost)
    if (ball.y - ball.radius > GAME_HEIGHT) {
        console.log('💔 Ball lost - hit bottom wall');
        handleBallLost();
        return true;
    }
    
    return collision;
}

function checkPaddleCollision() {
    const ball = gameState.ball;
    const paddle = gameState.paddle;
    
    // Simple AABB collision check
    if (ball.x + ball.radius >= paddle.x && 
        ball.x - ball.radius <= paddle.x + paddle.width &&
        ball.y + ball.radius >= paddle.y &&
        ball.y - ball.radius <= paddle.y + paddle.height) {
        
        // Ball is hitting paddle
        ball.y = paddle.y - ball.radius; // Place ball just above paddle
        
        // Calculate hit position on paddle (-1 to 1, where 0 is center)
        const hitPos = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
        
        // Apply spin based on hit position
        const maxSpin = 200; // Maximum horizontal velocity from spin
        ball.vx = hitPos * maxSpin + ball.vx * 0.3; // Mix current velocity with new spin
        ball.vy = -Math.abs(ball.vy); // Ensure ball goes upward
        
        // Add slight randomization to prevent repetitive patterns
        ball.vx += (Math.random() - 0.5) * 50;
        
        console.log(`🏓 Ball hit paddle at position ${hitPos.toFixed(2)} (spin applied)`);
        return true;
    }
    
    return false;
}

function checkTileCollisions() {
    const ball = gameState.ball;
    const hitTiles = checkBallTileCollisions(ball.x, ball.y, ball.radius);
    
    if (hitTiles.length === 0) return false;
    
    // Handle collision with first tile hit
    const tile = hitTiles[0];
    const hitResult = hitTile(tile);
    
    if (hitResult.destroyed) {
        console.log(`💥 Tile destroyed! +${hitResult.points} points`);
    }
    
    // Calculate bounce direction based on which side of tile was hit
    reflectBallFromTile(ball, tile);
    
    return true;
}

function reflectBallFromTile(ball, tile) {
    // Calculate which side of the tile the ball hit
    const ballCenterX = ball.x;
    const ballCenterY = ball.y;
    
    const tileLeft = tile.x;
    const tileRight = tile.x + tile.width;
    const tileTop = tile.y;
    const tileBottom = tile.y + tile.height;
    
    // Determine collision side based on ball's previous position
    const fromLeft = ballCenterX < tileLeft;
    const fromRight = ballCenterX > tileRight;
    const fromTop = ballCenterY < tileTop;
    const fromBottom = ballCenterY > tileBottom;
    
    // Calculate overlap distances
    const overlapLeft = (ball.x + ball.radius) - tileLeft;
    const overlapRight = tileRight - (ball.x - ball.radius);
    const overlapTop = (ball.y + ball.radius) - tileTop;
    const overlapBottom = tileBottom - (ball.y - ball.radius);
    
    // Find minimum overlap to determine collision side
    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
    
    if (minOverlap === overlapLeft || minOverlap === overlapRight) {
        // Horizontal collision
        ball.vx = -ball.vx;
        
        // Move ball out of tile
        if (minOverlap === overlapLeft) {
            ball.x = tileLeft - ball.radius - 1;
        } else {
            ball.x = tileRight + ball.radius + 1;
        }
        
        console.log('🏀 Horizontal bounce');
    } else {
        // Vertical collision
        ball.vy = -ball.vy;
        
        // Move ball out of tile
        if (minOverlap === overlapTop) {
            ball.y = tileTop - ball.radius - 1;
        } else {
            ball.y = tileBottom + ball.radius + 1;
        }
        
        console.log('🏀 Vertical bounce');
    }
    
    // Add slight randomization to prevent endless loops
    ball.vx += (Math.random() - 0.5) * 30;
    ball.vy += (Math.random() - 0.5) * 30;
}

// ========== BALL MANAGEMENT ==========
function handleBallLost() {
    console.log('💔 Ball lost!');
    
    // Lose a life
    const stillAlive = loseLife();
    
    if (stillAlive) {
        // Reset ball to paddle
        resetBallToStart();
        console.log(`💔 Lives remaining: ${gameState.lives}`);
    } else {
        console.log('💀 Game Over - No lives remaining');
        // Game over is handled by loseLife() function
    }
}

export function resetBallToStart() {
    const ball = gameState.ball;
    const paddle = gameState.paddle;
    
    // Place ball above paddle center
    ball.x = paddle.x + (paddle.width / 2);
    ball.y = paddle.y - ball.radius - 5;
    ball.stuck = true;
    
    // Reset velocity
    ball.vx = 0;
    ball.vy = 0;
    
    console.log('🔄 Ball reset to start position');
}

// ========== INPUT HANDLING ==========
export function handlePhysicsInput() {
    // Launch ball with spacebar
    if (gameState.keys.has(KEYS.SPACE)) {
        if (gameState.ball.stuck) {
            launchBall();
        }
    }
}

// ========== PHYSICS UTILITIES ==========
export function getBallSpeed() {
    const ball = gameState.ball;
    return Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
}

export function setPaddlePosition(x) {
    gameState.paddle.x = Math.max(0, Math.min(x, GAME_WIDTH - gameState.paddle.width));
    
    // Move ball if it's stuck to paddle
    if (gameState.ball.stuck) {
        gameState.ball.x = gameState.paddle.x + (gameState.paddle.width / 2);
    }
}

export function getBallAngle() {
    const ball = gameState.ball;
    return Math.atan2(ball.vy, ball.vx);
}

// ========== DEBUG FUNCTIONS ==========
export function getPhysicsDebugInfo() {
    return {
        ballPosition: { x: gameState.ball.x, y: gameState.ball.y },
        ballVelocity: { vx: gameState.ball.vx, vy: gameState.ball.vy },
        ballSpeed: getBallSpeed(),
        ballAngle: getBallAngle() * 180 / Math.PI, // Convert to degrees
        ballStuck: gameState.ball.stuck,
        paddlePosition: { x: gameState.paddle.x, y: gameState.paddle.y },
        activeKeys: Array.from(gameState.keys)
    };
}

// ========== PHYSICS CONSTANTS ==========
export const PHYSICS_INFO = {
    ballMinSpeed: BALL_MIN_SPEED,
    ballMaxSpeed: BALL_MAX_SPEED,
    paddleSpeed: gameState.paddle.speed,
    ballRadius: gameState.ball.radius
};