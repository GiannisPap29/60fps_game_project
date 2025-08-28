/**
 * PHYSICS.JS - EMERGENCY FIX - Collision Detection Working
 * Fixed spatial grid integration and collision detection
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

// ========== SPATIAL GRID SYSTEM - FIXED ==========
const GRID_SIZE = 80;
const GRID_COLS = Math.ceil(GAME_WIDTH / GRID_SIZE);
const GRID_ROWS = Math.ceil(GAME_HEIGHT / GRID_SIZE);

// Pre-allocated spatial grid
const spatialGrid = new Array(GRID_COLS * GRID_ROWS);
for (let i = 0; i < spatialGrid.length; i++) {
    spatialGrid[i] = [];
}

// Pre-allocated arrays for collision results
const nearbyTiles = new Array(50); // Increased size for safety
let nearbyCount = 0;

// CRITICAL FIX: Track if spatial grid is initialized
let spatialGridInitialized = false;

// ========== PHYSICS VALIDATION ==========
function validateDeltaTime(deltaTime) {
    if (!deltaTime || isNaN(deltaTime) || deltaTime <= 0) {
        return 1/60;
    }
    return Math.min(deltaTime, 1/30);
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

// ========== SPATIAL GRID MANAGEMENT - FIXED ==========
export function updateSpatialGrid() {
    console.log('🔄 Updating spatial grid...');
    
    // Clear all grid cells
    for (let i = 0; i < spatialGrid.length; i++) {
        spatialGrid[i].length = 0;
    }
    
    // Add all active tiles to spatial grid
    let tilesAdded = 0;
    if (gameState.bricks && gameState.bricks.length > 0) {
        for (let i = 0; i < gameState.bricks.length; i++) {
            const tile = gameState.bricks[i];
            if (tile && !tile.isDestroyed) {
                addTileToGrid(tile);
                tilesAdded++;
            }
        }
    }
    
    spatialGridInitialized = true;
    console.log(`✅ Spatial grid updated with ${tilesAdded} tiles`);
}

function addTileToGrid(tile) {
    if (!tile || tile.isDestroyed) return;
    
    const startCol = Math.max(0, Math.floor(tile.x / GRID_SIZE));
    const endCol = Math.min(GRID_COLS - 1, Math.floor((tile.x + tile.width) / GRID_SIZE));
    const startRow = Math.max(0, Math.floor(tile.y / GRID_SIZE));
    const endRow = Math.min(GRID_ROWS - 1, Math.floor((tile.y + tile.height) / GRID_SIZE));
    
    for (let col = startCol; col <= endCol; col++) {
        for (let row = startRow; row <= endRow; row++) {
            const gridIndex = row * GRID_COLS + col;
            if (gridIndex >= 0 && gridIndex < spatialGrid.length) {
                spatialGrid[gridIndex].push(tile);
            }
        }
    }
}

function getNearbyTiles(x, y, radius) {
    nearbyCount = 0;
    
    // FALLBACK: If spatial grid not ready, use all tiles
    if (!spatialGridInitialized || !gameState.bricks) {
        console.warn('⚠️ Using fallback collision detection');
        for (let i = 0; i < gameState.bricks.length && nearbyCount < 49; i++) {
            const tile = gameState.bricks[i];
            if (tile && !tile.isDestroyed) {
                nearbyTiles[nearbyCount++] = tile;
            }
        }
        return nearbyCount;
    }
    
    // Use spatial grid
    const startCol = Math.max(0, Math.floor((x - radius) / GRID_SIZE));
    const endCol = Math.min(GRID_COLS - 1, Math.floor((x + radius) / GRID_SIZE));
    const startRow = Math.max(0, Math.floor((y - radius) / GRID_SIZE));
    const endRow = Math.min(GRID_ROWS - 1, Math.floor((y + radius) / GRID_SIZE));
    
    const seenTiles = new Set(); // Prevent duplicates
    
    for (let col = startCol; col <= endCol; col++) {
        for (let row = startRow; row <= endRow; row++) {
            const gridIndex = row * GRID_COLS + col;
            if (gridIndex >= 0 && gridIndex < spatialGrid.length) {
                const cellTiles = spatialGrid[gridIndex];
                
                for (let i = 0; i < cellTiles.length && nearbyCount < 49; i++) {
                    const tile = cellTiles[i];
                    if (tile && !tile.isDestroyed && !seenTiles.has(tile)) {
                        seenTiles.add(tile);
                        nearbyTiles[nearbyCount++] = tile;
                    }
                }
            }
        }
    }
    
    return nearbyCount;
}

// ========== BALL PHYSICS ==========
export function updateBallPhysics(deltaTime) {
    if (gameState.currentState === 'gameOver') {
        return;
    }
    
    deltaTime = validateDeltaTime(deltaTime);
    const ball = gameState.ball;
    
    if (!validateBallState(ball)) {
        return;
    }
    
    if (ball.stuck) {
        ball.x = gameState.paddle.x + (gameState.paddle.width / 2);
        ball.y = gameState.paddle.y - ball.radius - 5;
        return;
    }
    
    ball.x += ball.vx * deltaTime;
    ball.y += ball.vy * deltaTime;
    
    enforceSpeedLimits();
}

function enforceSpeedLimits() {
    const ball = gameState.ball;
    const currentSpeed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    
    if (currentSpeed < BALL_MIN_SPEED) {
        const speedMultiplier = BALL_MIN_SPEED / currentSpeed;
        ball.vx *= speedMultiplier;
        ball.vy *= speedMultiplier;
    } else if (currentSpeed > BALL_MAX_SPEED) {
        const speedMultiplier = BALL_MAX_SPEED / currentSpeed;
        ball.vx *= speedMultiplier;
        ball.vy *= speedMultiplier;
    }
}

// ========== PADDLE PHYSICS ==========
export function updatePaddlePhysics(deltaTime) {
    if (gameState.currentState === 'gameOver') {
        return;
    }
    
    deltaTime = validateDeltaTime(deltaTime);
    const paddle = gameState.paddle;
    let moved = false;
    
    const horizontalInput = InputManager.getHorizontalInput();
    
    if (horizontalInput !== 0) {
        paddle.x += horizontalInput * paddle.speed * deltaTime;
        moved = true;
    }
    
    if (paddle.x < 0) {
        paddle.x = 0;
    } else if (paddle.x > GAME_WIDTH - paddle.width) {
        paddle.x = GAME_WIDTH - paddle.width;
    }
    
    if (moved && gameState.ball.stuck) {
        gameState.ball.x = paddle.x + (paddle.width / 2);
    }
}

// ========== COLLISION DETECTION - FIXED ==========
export function checkAllCollisions() {
    if (gameState.currentState === 'gameOver') {
        return false;
    }
    
    if (gameState.ball.stuck) return false;
    
    const ball = gameState.ball;
    if (!validateBallState(ball)) {
        return false;
    }
    
    let collisionOccurred = false;
    
    // Check wall collisions first
    if (checkWallCollisions()) {
        collisionOccurred = true;
    }
    
    // Check paddle collision
    if (checkPaddleCollision()) {
        collisionOccurred = true;
    }
    
    // Check tile collisions - FIXED
    if (checkTileCollisions()) {
        collisionOccurred = true;
    }
    
    return collisionOccurred;
}

// ========== TILE COLLISION DETECTION - FIXED ==========
function checkTileCollisions() {
    const ball = gameState.ball;
    
    // Get nearby tiles using spatial grid OR fallback
    const nearbyTileCount = getNearbyTiles(ball.x, ball.y, ball.radius + 10);
    
    if (nearbyTileCount === 0) {
        // DEBUG: Log if no tiles found
        if (gameState.activeBricks > 0) {
            console.warn(`⚠️ No tiles found near ball at (${ball.x.toFixed(1)}, ${ball.y.toFixed(1)}) but ${gameState.activeBricks} active bricks exist`);
        }
        return false;
    }
    
    // Check collision with nearby tiles
    for (let i = 0; i < nearbyTileCount; i++) {
        const tile = nearbyTiles[i];
        
        if (!tile || tile.isDestroyed) continue;
        
        // Use simple AABB collision detection
        if (isBallHittingTile(ball, tile)) {
            console.log(`💥 Collision detected with tile at (${tile.gridX}, ${tile.gridY})`);
            
            // Hit the tile
            const hitResult = hitTile(tile);
            
            if (hitResult.destroyed) {
                console.log(`🎯 Tile destroyed! +${hitResult.points} points`);
            }
            
            // Reflect ball
            reflectBallFromTile(ball, tile);
            
            // Update spatial grid after tile destruction
            if (hitResult.destroyed) {
                updateSpatialGrid();
            }
            
            return true; // Only handle one collision per frame
        }
    }
    
    return false;
}

// ========== SIMPLE COLLISION DETECTION ==========
function isBallHittingTile(ball, tile) {
    // Simple AABB collision check
    const ballLeft = ball.x - ball.radius;
    const ballRight = ball.x + ball.radius;
    const ballTop = ball.y - ball.radius;
    const ballBottom = ball.y + ball.radius;
    
    const tileLeft = tile.x;
    const tileRight = tile.x + tile.width;
    const tileTop = tile.y;
    const tileBottom = tile.y + tile.height;
    
    // Check if ball overlaps with tile
    const collision = !(ballRight < tileLeft || 
                       ballLeft > tileRight || 
                       ballBottom < tileTop || 
                       ballTop > tileBottom);
    
    return collision;
}

// ========== BALL REFLECTION ==========
function reflectBallFromTile(ball, tile) {
    // Calculate which side of the tile was hit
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
        // Horizontal collision
        ball.vx = -ball.vx;
        
        // Position ball outside tile
        if (minOverlap === overlapLeft) {
            ball.x = tileLeft - ball.radius - 1;
        } else {
            ball.x = tileRight + ball.radius + 1;
        }
        
        console.log('⚡ Horizontal bounce');
    } else {
        // Vertical collision
        ball.vy = -ball.vy;
        
        // Position ball outside tile
        if (minOverlap === overlapTop) {
            ball.y = tileTop - ball.radius - 1;
        } else {
            ball.y = tileBottom + ball.radius + 1;
        }
        
        console.log('⚡ Vertical bounce');
    }
    
    // Add slight randomization
    ball.vx += (Math.random() - 0.5) * 20;
    ball.vy += (Math.random() - 0.5) * 20;
    
    enforceSpeedLimits();
}

// ========== WALL COLLISIONS ==========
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

// ========== PADDLE COLLISION ==========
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
    
    if (ballRight >= paddleLeft && 
        ballLeft <= paddleRight &&
        ballBottom >= paddleTop &&
        ballTop <= paddleBottom &&
        ball.vy > 0) {
        
        ball.y = paddleTop - ball.radius;
        
        const paddleCenter = paddle.x + paddle.width / 2;
        const hitPos = (ball.x - paddleCenter) / (paddle.width / 2);
        
        const maxSpin = 300;
        const paddleInfluence = InputManager.getHorizontalInput() * 100;
        
        ball.vx = (hitPos * maxSpin) + (ball.vx * 0.3) + paddleInfluence;
        ball.vy = -Math.abs(ball.vy * 1.02);
        
        ball.vx += (Math.random() - 0.5) * 50;
        
        if (Math.abs(ball.vy) < 100) {
            ball.vy = ball.vy > 0 ? 100 : -100;
        }
        
        console.log(`🏓 Ball hit paddle at position ${hitPos.toFixed(2)}`);
        return true;
    }
    
    return false;
}

// ========== TILE HIT HANDLING ==========
function hitTile(tile) {
    if (!tile || tile.isDestroyed) {
        return { destroyed: false, points: 0 };
    }
    
    console.log(`💥 Tile hit: type ${tile.type} at (${tile.gridX}, ${tile.gridY})`);
    
    // Import tile hit function from tiles.js
    return import('./tiles.js').then(({ hitTile: tileHit }) => {
        return tileHit(tile);
    }).catch(() => {
        // Fallback tile hit logic
        tile.health = tile.health || 1;
        tile.health--;
        
        if (tile.health <= 0) {
            tile.isDestroyed = true;
            gameState.activeBricks--;
            
            const points = tile.points || 10;
            import('./gameState.js').then(({ addScore }) => {
                addScore(points);
            });
            
            if (tile.element) {
                tile.element.style.opacity = '0';
                setTimeout(() => {
                    if (tile.element && tile.element.parentNode) {
                        tile.element.parentNode.removeChild(tile.element);
                    }
                }, 150);
            }
            
            return { destroyed: true, points: points };
        }
        
        return { destroyed: false, points: 0 };
    });
}

// ========== BALL MANAGEMENT ==========
function handleBallLost() {
    console.log('💔 Ball lost!');
    
    const stillAlive = loseLife();
    
    if (stillAlive) {
        resetBallToStart();
        console.log(`💔 Lives remaining: ${gameState.lives}`);
        
        import('./game.js').then(({ onBallLost }) => {
            if (onBallLost) onBallLost();
        });
        
    } else {
        console.log('💀 Game Over - No lives remaining');
        
        gameState.ball.vx = 0;
        gameState.ball.vy = 0;
        gameState.ball.stuck = true;
        gameState.currentState = 'gameOver';
        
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

export function launchBall() {
    const ball = gameState.ball;
    
    if (ball.stuck) {
        const baseAngle = -Math.PI / 2;
        const randomVariation = (Math.random() - 0.5) * 0.5;
        const angle = baseAngle + randomVariation;
        const speed = 400;
        
        ball.vx = Math.cos(angle) * speed;
        ball.vy = Math.sin(angle) * speed;
        ball.stuck = false;
        
        console.log(`🚀 Ball launched at angle ${(angle * 180 / Math.PI).toFixed(1)}°`);
    }
}

// ========== INITIALIZATION ==========
export function initPhysics() {
    console.log('⚡ Initializing physics engine...');
    
    // Initialize spatial grid
    spatialGridInitialized = false;
    
    console.log(`✅ Physics initialized: ${GRID_COLS}x${GRID_ROWS} spatial grid`);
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
    }
}

export function setPaddlePosition(x) {
    const clampedX = Math.max(0, Math.min(x, GAME_WIDTH - gameState.paddle.width));
    gameState.paddle.x = clampedX;
    
    if (gameState.ball.stuck) {
        gameState.ball.x = clampedX + (gameState.paddle.width / 2);
    }
}

// ========== DEBUG FUNCTIONS ==========
export function getPhysicsDebugInfo() {
    return {
        ballPosition: { x: gameState.ball.x, y: gameState.ball.y },
        ballVelocity: { vx: gameState.ball.vx, vy: gameState.ball.vy },
        ballSpeed: getBallSpeed(),
        ballStuck: gameState.ball.stuck,
        paddlePosition: { x: gameState.paddle.x, y: gameState.paddle.y },
        gameState: gameState.currentState,
        spatialGrid: {
            initialized: spatialGridInitialized,
            activeBricks: gameState.activeBricks,
            nearbyTilesLastFrame: nearbyCount
        },
        inputState: {
            horizontalInput: InputManager.getHorizontalInput(),
            pressedKeys: InputManager.getDebugInfo().pressedKeys
        }
    };
}