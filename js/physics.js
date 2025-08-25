/**
 * PHYSICS.JS - Physics and Collision System (UPDATED)
 * Now uses centralized InputManager instead of direct gameState.keys access
 * Added input validation and safety checks
 */

import { 
    GAME_WIDTH, 
    GAME_HEIGHT, 
    HUD_HEIGHT,
    BALL_MIN_SPEED,
    BALL_MAX_SPEED
} from './constants.js';

import InputManager from './inputManager.js';
import { gameState, elements, loseLife } from './gameState.js';
import { checkBallTileCollisions, hitTile } from './tiles.js';

// ========== PHYSICS VALIDATION ==========
function validateDeltaTime(deltaTime) {
    // Prevent huge jumps that could break physics
    if (!deltaTime || isNaN(deltaTime) || deltaTime <= 0) {
        return 1/60; // Default to 60 FPS frame time
    }
    
    // Cap maximum delta time to prevent tunneling
    return Math.min(deltaTime, 1/30); // Max 30 FPS (33ms)
}

function validateBallState(ball) {
    // Check for NaN values that could break rendering
    if (isNaN(ball.x) || isNaN(ball.y) || isNaN(ball.vx) || isNaN(ball.vy)) {
        console.error('❌ Ball state corrupted, resetting...');
        resetBallToStart();
        return false;
    }
    
    // Check for infinite values
    if (!isFinite(ball.x) || !isFinite(ball.y) || !isFinite(ball.vx) || !isFinite(ball.vy)) {
        console.error('❌ Ball has infinite values, resetting...');
        resetBallToStart();
        return false;
    }
    
    return true;
}

// ========== BALL PHYSICS (IMPROVED) ==========
export function updateBallPhysics(deltaTime) {
    deltaTime = validateDeltaTime(deltaTime);
    const ball = gameState.ball;
    
    // Validate ball state before physics update
    if (!validateBallState(ball)) {
        return; // Ball was reset due to corruption
    }
    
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
        // Launch ball at an angle with slight randomization
        const baseAngle = -Math.PI / 2; // Straight up
        const randomVariation = (Math.random() - 0.5) * 0.5; // ±14 degrees
        const angle = baseAngle + randomVariation;
        const speed = 400; // Initial launch speed
        
        ball.vx = Math.cos(angle) * speed;
        ball.vy = Math.sin(angle) * speed;
        ball.stuck = false;
        
        console.log(`🚀 Ball launched at angle ${(angle * 180 / Math.PI).toFixed(1)}°`);
    }
}

// ========== PADDLE PHYSICS (UPDATED INPUT) ==========
export function updatePaddlePhysics(deltaTime) {
    deltaTime = validateDeltaTime(deltaTime);
    const paddle = gameState.paddle;
    let moved = false;
    
    // Use InputManager instead of direct gameState.keys access
    const horizontalInput = InputManager.getHorizontalInput();
    
    if (horizontalInput !== 0) {
        // Move paddle based on input (-1 = left, 1 = right)
        paddle.x += horizontalInput * paddle.speed * deltaTime;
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

// ========== COLLISION DETECTION (IMPROVED) ==========
export function checkAllCollisions() {
    if (gameState.ball.stuck) return false;
    
    const ball = gameState.ball;
    let collisionOccurred = false;
    
    // Validate ball position before collision checks
    if (!validateBallState(ball)) {
        return false;
    }
    
    // Check wall collisions first (most common)
    if (checkWallCollisions()) {
        collisionOccurred = true;
    }
    
    // Check paddle collision
    if (checkPaddleCollision()) {
        collisionOccurred = true;
    }
    
    // Check tile collisions (most expensive, do last)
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
    
    // Bottom wall (ball lost) - moved this check to be more precise
    if (ball.y + ball.radius > GAME_HEIGHT) {
        console.log('💔 Ball lost - hit bottom wall');
        handleBallLost();
        return true; // Return immediately to prevent further processing
    }
    
    return collision;
}

function checkPaddleCollision() {
    const ball = gameState.ball;
    const paddle = gameState.paddle;
    
    // Enhanced AABB collision check with velocity consideration
    const ballLeft = ball.x - ball.radius;
    const ballRight = ball.x + ball.radius;
    const ballTop = ball.y - ball.radius;
    const ballBottom = ball.y + ball.radius;
    
    const paddleLeft = paddle.x;
    const paddleRight = paddle.x + paddle.width;
    const paddleTop = paddle.y;
    const paddleBottom = paddle.y + paddle.height;
    
    // Check if ball is colliding with paddle
    if (ballRight >= paddleLeft && 
        ballLeft <= paddleRight &&
        ballBottom >= paddleTop &&
        ballTop <= paddleBottom &&
        ball.vy > 0) { // Only hit paddle when ball is moving down
        
        // Position ball just above paddle
        ball.y = paddleTop - ball.radius;
        
        // Calculate hit position on paddle (-1 to 1, where 0 is center)
        const paddleCenter = paddle.x + paddle.width / 2;
        const hitPos = (ball.x - paddleCenter) / (paddle.width / 2);
        
        // Apply enhanced spin based on hit position and paddle movement
        const maxSpin = 300; // Maximum horizontal velocity from spin
        const paddleInfluence = InputManager.getHorizontalInput() * 100; // Paddle movement influence
        
        // Mix spin, current velocity, and paddle movement
        ball.vx = (hitPos * maxSpin) + (ball.vx * 0.3) + paddleInfluence;
        ball.vy = -Math.abs(ball.vy * 1.02); // Slight speed increase + ensure upward movement
        
        // Add slight randomization to prevent repetitive patterns
        ball.vx += (Math.random() - 0.5) * 50;
        
        // Ensure ball doesn't get stuck in paddle
        if (Math.abs(ball.vy) < 100) {
            ball.vy = ball.vy > 0 ? 100 : -100;
        }
        
        console.log(`🏓 Ball hit paddle at position ${hitPos.toFixed(2)} (spin applied)`);
        return true;
    }
    
    return false;
}

function checkTileCollisions() {
    const ball = gameState.ball;
    const hitTiles = checkBallTileCollisions(ball.x, ball.y, ball.radius);
    
    if (hitTiles.length === 0) return false;
    
    // Handle collision with first tile hit (could be enhanced for multiple tiles)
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
    // Enhanced collision reflection with better side detection
    const ballCenterX = ball.x;
    const ballCenterY = ball.y;
    
    const tileLeft = tile.x;
    const tileRight = tile.x + tile.width;
    const tileTop = tile.y;
    const tileBottom = tile.y + tile.height;
    
    // Calculate overlap distances more precisely
    const overlapLeft = (ball.x + ball.radius) - tileLeft;
    const overlapRight = tileRight - (ball.x - ball.radius);
    const overlapTop = (ball.y + ball.radius) - tileTop;
    const overlapBottom = tileBottom - (ball.y - ball.radius);
    
    // Find minimum overlap to determine collision side
    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
    
    // Reflect based on collision side
    if (minOverlap === overlapLeft || minOverlap === overlapRight) {
        // Horizontal collision
        ball.vx = -ball.vx;
        
        // Move ball out of tile with safety margin
        if (minOverlap === overlapLeft) {
            ball.x = tileLeft - ball.radius - 1;
        } else {
            ball.x = tileRight + ball.radius + 1;
        }
        
        console.log('🏀 Horizontal bounce');
    } else {
        // Vertical collision
        ball.vy = -ball.vy;
        
        // Move ball out of tile with safety margin
        if (minOverlap === overlapTop) {
            ball.y = tileTop - ball.radius - 1;
        } else {
            ball.y = tileBottom + ball.radius + 1;
        }
        
        console.log('🏀 Vertical bounce');
    }
    
    // Add slight randomization to prevent endless loops (reduced from original)
    ball.vx += (Math.random() - 0.5) * 20;
    ball.vy += (Math.random() - 0.5) * 20;
    
    // Ensure minimum speed after collision
    enforceSpeedLimits();
}

// ========== BALL MANAGEMENT (IMPROVED) ==========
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
    
    // Reset velocity to safe values
    ball.vx = 0;
    ball.vy = 0;
    
    console.log('🔄 Ball reset to start position');
}

// ========== INPUT HANDLING (UPDATED) ==========
export function handlePhysicsInput() {
    // Launch ball with spacebar - now uses InputManager
    if (InputManager.isLaunchPressed()) {
        if (gameState.ball.stuck) {
            console.log('🚀 Space pressed - launching ball!');
            launchBall();
        } else {
            console.log('🎾 Space pressed but ball already launched');
        }
    }
}

// ========== PHYSICS UTILITIES (ENHANCED) ==========
export function getBallSpeed() {
    const ball = gameState.ball;
    return Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
}

export function setBallSpeed(newSpeed) {
    const ball = gameState.ball;
    const currentSpeed = getBallSpeed();
    
    if (currentSpeed > 0) {
        const speedRatio = newSpeed / currentSpeed;
        ball.vx *= speedRatio;
        ball.vy *= speedRatio;
        console.log(`⚡ Ball speed set to ${newSpeed}`);
    }
}

export function setPaddlePosition(x) {
    const clampedX = Math.max(0, Math.min(x, GAME_WIDTH - gameState.paddle.width));
    gameState.paddle.x = clampedX;
    
    // Move ball if it's stuck to paddle
    if (gameState.ball.stuck) {
        gameState.ball.x = gameState.paddle.x + (gameState.paddle.width / 2);
    }
}

export function getBallAngle() {
    const ball = gameState.ball;
    return Math.atan2(ball.vy, ball.vx);
}

export function addBallSpin(spinAmount) {
    const ball = gameState.ball;
    ball.vx += spinAmount;
    
    // Keep speed within limits
    enforceSpeedLimits();
}

// ========== PHYSICS STATE MANAGEMENT ==========
export function getPhysicsState() {
    return {
        ball: { ...gameState.ball },
        paddle: { ...gameState.paddle },
        ballSpeed: getBallSpeed(),
        ballAngle: getBallAngle()
    };
}

export function validatePhysicsState() {
    const ball = gameState.ball;
    const paddle = gameState.paddle;
    
    const issues = [];
    
    // Check ball state
    if (!validateBallState(ball)) {
        issues.push('Ball state corrupted');
    }
    
    // Check paddle bounds
    if (paddle.x < 0 || paddle.x > GAME_WIDTH - paddle.width) {
        issues.push('Paddle out of bounds');
        setPaddlePosition(Math.max(0, Math.min(paddle.x, GAME_WIDTH - paddle.width)));
    }
    
    // Check ball bounds (but don't auto-fix, let collision system handle)
    if (ball.x < 0 || ball.x > GAME_WIDTH || ball.y < 0) {
        issues.push('Ball in unusual position');
    }
    
    return issues;
}

// ========== DEBUG FUNCTIONS (ENHANCED) ==========
export function getPhysicsDebugInfo() {
    const validationIssues = validatePhysicsState();
    
    return {
        ballPosition: { x: gameState.ball.x, y: gameState.ball.y },
        ballVelocity: { vx: gameState.ball.vx, vy: gameState.ball.vy },
        ballSpeed: getBallSpeed(),
        ballAngle: getBallAngle() * 180 / Math.PI, // Convert to degrees
        ballStuck: gameState.ball.stuck,
        paddlePosition: { x: gameState.paddle.x, y: gameState.paddle.y },
        inputState: {
            horizontalInput: InputManager.getHorizontalInput(),
            launchPressed: InputManager.isLaunchPressed(),
            pressedKeys: InputManager.getPressedKeys()
        },
        validationIssues: validationIssues,
        speedLimits: {
            min: BALL_MIN_SPEED,
            max: BALL_MAX_SPEED,
            current: getBallSpeed()
        }
    };
}

// ========== PHYSICS CONSTANTS ==========
export const PHYSICS_INFO = {
    ballMinSpeed: BALL_MIN_SPEED,
    ballMaxSpeed: BALL_MAX_SPEED,
    paddleSpeed: gameState.paddle.speed,
    ballRadius: gameState.ball.radius
};