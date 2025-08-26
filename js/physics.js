/**
 * PHYSICS.JS - FIXED - Stops Infinite Loop on Game Over
 * Properly handles game over state and stops physics updates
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
    if (!deltaTime || isNaN(deltaTime) || deltaTime <= 0) {
        return 1/60; // Default to 60 FPS frame time
    }
    
    return Math.min(deltaTime, 1/30); // Max 30 FPS (33ms)
}

function validateBallState(ball) {
    if (isNaN(ball.x) || isNaN(ball.y) || isNaN(ball.vx) || isNaN(ball.vy)) {
        console.error('⚠️ Ball state corrupted, resetting...');
        resetBallToStart();
        return false;
    }
    
    if (!isFinite(ball.x) || !isFinite(ball.y) || !isFinite(ball.vx) || !isFinite(ball.vy)) {
        console.error('⚠️ Ball has infinite values, resetting...');
        resetBallToStart();
        return false;
    }
    
    return true;
}

// ========== BALL PHYSICS ==========
export function updateBallPhysics(deltaTime) {
    // CRITICAL FIX: Don't update physics if game is over
    if (gameState.currentState === 'gameOver') {
        return;
    }
    
    deltaTime = validateDeltaTime(deltaTime);
    const ball = gameState.ball;
    
    if (!validateBallState(ball)) {
        return;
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
        const speedMultiplier = BALL_MIN_SPEED / currentSpeed;
        ball.vx *= speedMultiplier;
        ball.vy *= speedMultiplier;
        console.log(`⚡ Ball speed increased to minimum: ${BALL_MIN_SPEED}`);
    } else if (currentSpeed > BALL_MAX_SPEED) {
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

// ========== PADDLE PHYSICS ==========
export function updatePaddlePhysics(deltaTime) {
    // CRITICAL FIX: Don't update physics if game is over
    if (gameState.currentState === 'gameOver') {
        return;
    }
    
    deltaTime = validateDeltaTime(deltaTime);
    const paddle = gameState.paddle;
    let moved = false;
    
    // Use simplified InputManager for horizontal input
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

// ========== COLLISION DETECTION ==========
export function checkAllCollisions() {
    // CRITICAL FIX: Don't check collisions if game is over
    if (gameState.currentState === 'gameOver') {
        return false;
    }
    
    if (gameState.ball.stuck) return false;
    
    const ball = gameState.ball;
    let collisionOccurred = false;
    
    if (!validateBallState(ball)) {
        return false;
    }
    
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
        ball.vx = Math.abs(ball.vx);
        collision = true;
        console.log('🏀 Ball hit left wall');
    }
    
    // Right wall
    if (ball.x + ball.radius >= GAME_WIDTH) {
        ball.x = GAME_WIDTH - ball.radius;
        ball.vx = -Math.abs(ball.vx);
        collision = true;
        console.log('🏀 Ball hit right wall');
    }
    
    // Top wall
    if (ball.y - ball.radius <= HUD_HEIGHT) {
        ball.y = HUD_HEIGHT + ball.radius;
        ball.vy = Math.abs(ball.vy);
        collision = true;
        console.log('🏀 Ball hit top wall');
    }
    
    // Bottom wall (ball lost)
    if (ball.y + ball.radius > GAME_HEIGHT) {
        console.log('💔 Ball lost - hit bottom wall');
        handleBallLost();
        return true;
    }
    
    return collision;
}

function checkPaddleCollision() {
    const ball = gameState.ball;
    const paddle = gameState.paddle;
    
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
        ball.vy > 0) {
        
        // Position ball just above paddle
        ball.y = paddleTop - ball.radius;
        
        // Calculate hit position on paddle (-1 to 1, where 0 is center)
        const paddleCenter = paddle.x + paddle.width / 2;
        const hitPos = (ball.x - paddleCenter) / (paddle.width / 2);
        
        // Apply enhanced spin based on hit position and paddle movement
        const maxSpin = 300;
        const paddleInfluence = InputManager.getHorizontalInput() * 100;
        
        ball.vx = (hitPos * maxSpin) + (ball.vx * 0.3) + paddleInfluence;
        ball.vy = -Math.abs(ball.vy * 1.02);
        
        // Add slight randomization
        ball.vx += (Math.random() - 0.5) * 50;
        
        // Ensure minimum speed
        if (Math.abs(ball.vy) < 100) {
            ball.vy = ball.vy > 0 ? 100 : -100;
        }
        
        console.log(`🏓 Ball hit paddle at position ${hitPos.toFixed(2)}`);
        return true;
    }
    
    return false;
}

function checkTileCollisions() {
    const ball = gameState.ball;
    const hitTiles = checkBallTileCollisions(ball.x, ball.y, ball.radius);
    
    if (hitTiles.length === 0) return false;
    
    const tile = hitTiles[0];
    const hitResult = hitTile(tile);
    
    if (hitResult.destroyed) {
        console.log(`💥 Tile destroyed! +${hitResult.points} points`);
    }
    
    reflectBallFromTile(ball, tile);
    
    return true;
}

function reflectBallFromTile(ball, tile) {
    const ballCenterX = ball.x;
    const ballCenterY = ball.y;
    
    const tileLeft = tile.x;
    const tileRight = tile.x + tile.width;
    const tileTop = tile.y;
    const tileBottom = tile.y + tile.height;
    
    // Calculate overlap distances
    const overlapLeft = (ball.x + ball.radius) - tileLeft;
    const overlapRight = tileRight - (ball.x - ball.radius);
    const overlapTop = (ball.y + ball.radius) - tileTop;
    const overlapBottom = tileBottom - (ball.y - ball.radius);
    
    // Find minimum overlap to determine collision side
    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
    
    // Reflect based on collision side
    if (minOverlap === overlapLeft || minOverlap === overlapRight) {
        ball.vx = -ball.vx;
        
        if (minOverlap === overlapLeft) {
            ball.x = tileLeft - ball.radius - 1;
        } else {
            ball.x = tileRight + ball.radius + 1;
        }
        
        console.log('🏀 Horizontal bounce');
    } else {
        ball.vy = -ball.vy;
        
        if (minOverlap === overlapTop) {
            ball.y = tileTop - ball.radius - 1;
        } else {
            ball.y = tileBottom + ball.radius + 1;
        }
        
        console.log('🏀 Vertical bounce');
    }
    
    // Add slight randomization
    ball.vx += (Math.random() - 0.5) * 20;
    ball.vy += (Math.random() - 0.5) * 20;
    
    enforceSpeedLimits();
}

// ========== BALL MANAGEMENT - CRITICAL FIX ==========
function handleBallLost() {
    console.log('💔 Ball lost!');
    
    const stillAlive = loseLife();
    
    if (stillAlive) {
        // Player still has lives - reset ball
        resetBallToStart();
        console.log(`💔 Lives remaining: ${gameState.lives}`);
        
        // Trigger ball lost event for visual effects
        import('./game.js').then(({ onBallLost }) => {
            if (onBallLost) onBallLost();
        });
        
    } else {
        // CRITICAL FIX: No lives remaining - trigger game over!
        console.log('💀 Game Over - No lives remaining');
        
        // Stop the ball immediately
        gameState.ball.vx = 0;
        gameState.ball.vy = 0;
        gameState.ball.stuck = true;
        
        // Change to game over state immediately to stop physics
        gameState.currentState = 'gameOver';
        
        // Trigger game over through the game controller
        import('./game.js').then(({ endGame, onGameOver }) => {
            if (onGameOver) onGameOver();
            endGame();
        });
    }
}

export function resetBallToStart() {
    const ball = gameState.ball;
    const paddle = gameState.paddle;
    
    ball.x = paddle.x + (paddle.width / 2);
    ball.y = paddle.y - ball.radius - 5;
    ball.stuck = true;
    
    ball.vx = 0;
    ball.vy = 0;
    
    console.log('🔄 Ball reset to start position');
}

// ========== UTILITIES ==========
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
    
    if (gameState.ball.stuck) {
        gameState.ball.x = gameState.paddle.x + (gameState.paddle.width / 2);
    }
}

export function getPhysicsDebugInfo() {
    return {
        ballPosition: { x: gameState.ball.x, y: gameState.ball.y },
        ballVelocity: { vx: gameState.ball.vx, vy: gameState.ball.vy },
        ballSpeed: getBallSpeed(),
        ballStuck: gameState.ball.stuck,
        paddlePosition: { x: gameState.paddle.x, y: gameState.paddle.y },
        gameState: gameState.currentState,
        inputState: {
            horizontalInput: InputManager.getHorizontalInput(),
            pressedKeys: InputManager.getDebugInfo().pressedKeys
        }
    };
}