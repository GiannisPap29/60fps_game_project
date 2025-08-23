// PHYSICS AND COLLISION DETECTION
// Enhanced with tile system integration and behaviors

import { gameState, levelSystemData, performanceData, updateLevelStats } from './gameState.js';
import { STEP } from './gameState.js';
import { 
    GAME_WIDTH, 
    GAME_HEIGHT, 
    HUD_HEIGHT, 
    BALL_MIN_SPEED,
    POINTS_PER_BRICK,
    BRICK_FADE_DURATION,
    KEYS,
    TILE_TYPES
} from './constants.js';

// NEW: Import tile system
import { handleTileHit, updateMovingTiles } from './tiles/tileTypes.js';
import { globalEffectManager } from './tiles/tileEffects.js';

// ENHANCED COLLISION DETECTION - TILE SYSTEM INTEGRATION
export function checkBrickCollisions() {
    const ball = gameState.ball;
    const ballNextX = ball.x + ball.vx * (STEP / 1000);
    const ballNextY = ball.y + ball.vy * (STEP / 1000);
    
    let collisionDetected = false;
    let scoreChanged = false;
    
    for (let i = 0; i < gameState.bricks.length; i++) {
        const brick = gameState.bricks[i];
        if (!brick.alive || gameState.destroyingBricks.has(brick)) continue;
        
        // Check if ball will intersect brick in next frame
        if (ballNextX + ball.radius >= brick.x && 
            ballNextX - ball.radius <= brick.x + brick.width &&
            ballNextY + ball.radius >= brick.y && 
            ballNextY - ball.radius <= brick.y + brick.height) {
            
            collisionDetected = true;
            
            // Try tile-based collision first
            const tileCollisionResult = handleTileBrickCollision(brick, ball);
            
            if (tileCollisionResult.handled) {
                // Tile system handled the collision
                scoreChanged = tileCollisionResult.scoreChanged || scoreChanged;
            } else {
                // Fallback to legacy collision handling
                const legacyResult = handleLegacyBrickCollision(brick, ball);
                scoreChanged = legacyResult.scoreChanged || scoreChanged;
            }
            
            // Only process one collision per frame for performance
            break;
        }
    }
    
    return scoreChanged;
}

/**
 * NEW: Handle tile-based brick collision
 */
function handleTileBrickCollision(brick, ball) {
    // Check if this brick has tile behavior
    if (!brick.behavior && brick.type !== undefined) {
        // This is a tile-based brick, but behavior might not be attached
        // Try to get level manager to handle it
        const levelManager = levelSystemData.levelManager;
        
        if (levelManager) {
            try {
                const hitResult = levelManager.handleBrickHit(brick);
                
                if (hitResult) {
                    // Collision was handled by tile system
                    handleBallReflection(brick, ball);
                    return {
                        handled: true,
                        scoreChanged: true
                    };
                }
            } catch (error) {
                console.warn('⚠️ Tile collision handling failed:', error);
                // Fall through to legacy handling
            }
        }
    } else if (brick.behavior) {
        // Direct tile behavior handling
        const hitResult = handleTileHit(brick, gameState);
        
        if (hitResult) {
            // Handle ball reflection
            handleBallReflection(brick, ball);
            
            // Process tile-specific results
            processTileHitResult(brick, hitResult);
            
            return {
                handled: true,
                scoreChanged: hitResult.destroyed || false
            };
        }
    }
    
    return { handled: false, scoreChanged: false };
}

/**
 * NEW: Process tile hit result and effects
 */
function processTileHitResult(brick, hitResult) {
    if (hitResult.destroyed) {
        // Update statistics
        updateLevelStats({
            bricksDestroyed: 1,
            explosiveKills: hitResult.explosiveKills || 0
        });
        
        // Update game score with multiplier
        const scoreGained = (hitResult.points || 0) * (gameState.currentScoreMultiplier || 1);
        gameState.score += scoreGained;
        performanceData.scoreChanged = true;
        
        // Handle visual effects
        if (hitResult.effects && globalEffectManager) {
            hitResult.effects.forEach(effectType => {
                globalEffectManager.applyEffect(
                    brick.element, 
                    effectType, 
                    { 
                        theme: gameState.currentTheme,
                        particleCount: getParticleCountForTile(brick.type)
                    }
                );
            });
        }
        
        // Handle powerup drops
        if (hitResult.powerupDrop) {
            createPowerupDrop(hitResult.powerupDrop);
            updateLevelStats({ powerupsCollected: 1 });
        }
        
        // Handle chain reactions (explosions)
        if (hitResult.chainDestructions && hitResult.chainDestructions.length > 0) {
            handleChainDestructions(hitResult.chainDestructions);
        }
        
        console.log(`💥 Tile destroyed: Type ${brick.type}, Points: +${hitResult.points || 0}`);
    } else if (hitResult.newCssClass) {
        // Update brick appearance for damage states
        updateBrickDamageAppearance(brick, hitResult.newCssClass);
    }
}

/**
 * NEW: Handle chain destructions from explosions
 */
function handleChainDestructions(chainBricks) {
    let totalChainScore = 0;
    let explosiveKills = 0;
    
    chainBricks.forEach(chainBrick => {
        if (chainBrick.alive) {
            // Recursively handle chain brick destruction
            const chainResult = handleTileHit(chainBrick, gameState);
            
            if (chainResult && chainResult.destroyed) {
                totalChainScore += chainResult.points || 0;
                explosiveKills++;
                
                // Visual effect for chain destruction
                if (globalEffectManager) {
                    globalEffectManager.applyEffect(
                        chainBrick.element,
                        'explosion_burst',
                        { theme: gameState.currentTheme, intensity: 0.7 }
                    );
                }
            }
        }
    });
    
    // Update statistics and score
    if (totalChainScore > 0) {
        const chainScoreWithMultiplier = totalChainScore * (gameState.currentScoreMultiplier || 1);
        gameState.score += chainScoreWithMultiplier;
        performanceData.scoreChanged = true;
        
        updateLevelStats({
            bricksDestroyed: explosiveKills,
            explosiveKills: explosiveKills
        });
        
        console.log(`💥 Chain reaction: ${explosiveKills} bricks, +${chainScoreWithMultiplier} points`);
    }
}

/**
 * NEW: Update brick damage appearance
 */
function updateBrickDamageAppearance(brick, newCssClass) {
    if (brick.element) {
        // Remove old damage classes
        brick.element.className = brick.element.className
            .replace(/\b\w+-damaged\d?\b/g, '')
            .trim();
        
        // Add new damage class
        brick.element.classList.add(newCssClass);
        
        // Add hit flash effect
        if (globalEffectManager) {
            globalEffectManager.applyEffect(
                brick.element,
                'hit_flash',
                { theme: gameState.currentTheme }
            );
        }
    }
}

/**
 * NEW: Get particle count based on tile type
 */
function getParticleCountForTile(tileType) {
    switch (tileType) {
        case TILE_TYPES.EXPLOSIVE: return 12;
        case TILE_TYPES.METAL: return 8;
        case TILE_TYPES.POWERUP: return 10;
        case TILE_TYPES.STRONG: return 6;
        default: return 4;
    }
}

/**
 * NEW: Create powerup drop visual
 */
function createPowerupDrop(powerupData) {
    const powerupElement = document.createElement('div');
    powerupElement.className = 'powerup-drop';
    powerupElement.style.cssText = `
        position: absolute;
        width: 20px;
        height: 20px;
        background: radial-gradient(circle, #FFD700, #FFA500);
        border-radius: 50%;
        transform: translate3d(${powerupData.x - 10}px, ${powerupData.y}px, 0);
        animation: powerupDrop 3s ease-out forwards;
        pointer-events: none;
        z-index: 100;
        will-change: transform, opacity;
    `;
    
    // Add powerup type indicator
    powerupElement.setAttribute('data-powerup-type', powerupData.type);
    
    gameState.elements?.gameContainer?.appendChild(powerupElement);
    
    // Animate powerup drop
    setTimeout(() => {
        if (powerupElement.parentNode) {
            powerupElement.style.transform = `translate3d(${powerupData.x - 10}px, ${GAME_HEIGHT}px, 0)`;
            powerupElement.style.opacity = '0';
        }
    }, 100);
    
    // Remove after animation
    setTimeout(() => {
        if (powerupElement.parentNode) {
            powerupElement.parentNode.removeChild(powerupElement);
        }
    }, 3000);
    
    console.log(`💎 Powerup created: ${powerupData.type} at (${powerupData.x}, ${powerupData.y})`);
}

/**
 * ENHANCED: Handle ball reflection with better physics
 */
function handleBallReflection(brick, ball) {
    // Determine collision side based on ball's previous position
    const fromLeft = ball.x + ball.radius <= brick.x;
    const fromRight = ball.x - ball.radius >= brick.x + brick.width;
    const fromTop = ball.y + ball.radius <= brick.y;
    const fromBottom = ball.y - ball.radius >= brick.y + brick.height;
    
    // More accurate collision response
    if (fromLeft || fromRight) {
        ball.vx = -ball.vx;
        // Add slight randomness to prevent endless bouncing
        ball.vy += (Math.random() - 0.5) * 50;
    } else if (fromTop || fromBottom) {
        ball.vy = -ball.vy;
        // Add slight randomness to prevent endless bouncing
        ball.vx += (Math.random() - 0.5) * 50;
    } else {
        // Corner collision - reverse both with slight angle change
        ball.vx = -ball.vx + (Math.random() - 0.5) * 100;
        ball.vy = -ball.vy + (Math.random() - 0.5) * 100;
    }
    
    // Ensure minimum speed
    const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    if (speed < BALL_MIN_SPEED) {
        const scale = BALL_MIN_SPEED / speed;
        ball.vx *= scale;
        ball.vy *= scale;
    }
}

/**
 * LEGACY: Original brick collision handling (preserved as fallback)
 */
function handleLegacyBrickCollision(brick, ball) {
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
    
    // ORIGINAL: Simple brick destruction with fade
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
    
    // Original scoring
    gameState.score += (gameState.level * POINTS_PER_BRICK);
    performanceData.scoreChanged = true;
    
    return { scoreChanged: true };
}

// CHECK PADDLE COLLISION (Enhanced)
export function checkPaddleCollision() {
    const ball = gameState.ball;
    const paddle = gameState.paddle;
    
    if (ball.y + ball.radius >= paddle.y &&
        ball.y - ball.radius <= paddle.y + paddle.height &&
        ball.x >= paddle.x &&
        ball.x <= paddle.x + paddle.width) {
        
        ball.vy = -Math.abs(ball.vy);
        
        // Enhanced paddle physics - Add spin based on where ball hits paddle
        const hitOffset = (ball.x - paddle.x - paddle.width / 2) / (paddle.width / 2);
        const maxSpinEffect = 300;
        ball.vx = hitOffset * maxSpinEffect + ball.vx * 0.3;
        
        // Ensure minimum speed
        const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
        if (speed < BALL_MIN_SPEED) {
            const scale = BALL_MIN_SPEED / speed;
            ball.vx *= scale;
            ball.vy *= scale;
        }
        
        // Add paddle hit effect
        if (globalEffectManager) {
            const paddleElement = gameState.elements?.paddle;
            if (paddleElement) {
                globalEffectManager.applyEffect(
                    paddleElement,
                    'hit_flash',
                    { theme: gameState.currentTheme, intensity: 0.5 }
                );
            }
        }
        
        return true;
    }
    return false;
}

// CHECK WALL COLLISIONS (Enhanced)
export function checkWallCollisions() {
    const ball = gameState.ball;
    let ballLost = false;
    
    // Side walls with enhanced physics
    if (ball.x - ball.radius <= 0) {
        ball.vx = Math.abs(ball.vx); // Ensure ball goes right
        ball.x = ball.radius;
        
        // Add wall hit effect
        triggerWallHitEffect('left');
        
    } else if (ball.x + ball.radius >= GAME_WIDTH) {
        ball.vx = -Math.abs(ball.vx); // Ensure ball goes left
        ball.x = GAME_WIDTH - ball.radius;
        
        // Add wall hit effect
        triggerWallHitEffect('right');
    }
    
    // Top wall
    if (ball.y - ball.radius <= HUD_HEIGHT) {
        ball.vy = Math.abs(ball.vy); // Ensure ball goes down
        ball.y = HUD_HEIGHT + ball.radius;
        
        // Add wall hit effect
        triggerWallHitEffect('top');
    }
    
    // Bottom - ball lost
    if (ball.y > GAME_HEIGHT) {
        ballLost = true;
        
        // Update statistics
        updateLevelStats({ livesLost: 1 });
        
        // Trigger ball lost effect
        triggerBallLostEffect();
    }
    
    return ballLost;
}

/**
 * NEW: Trigger wall hit effects
 */
function triggerWallHitEffect(wall) {
    if (globalEffectManager) {
        const gameContainer = gameState.elements?.gameContainer;
        if (gameContainer) {
            globalEffectManager.applyEffect(
                gameContainer,
                'screen_shake',
                { intensity: 0.3, wall: wall }
            );
        }
    }
}

/**
 * NEW: Trigger ball lost effects
 */
function triggerBallLostEffect() {
    if (globalEffectManager) {
        const gameContainer = gameState.elements?.gameContainer;
        if (gameContainer) {
            globalEffectManager.applyEffect(
                gameContainer,
                'screen_shake',
                { intensity: 1.0, type: 'ball_lost' }
            );
        }
    }
}

// UPDATE BALL PHYSICS (Enhanced)
export function updateBallPhysics(dtSeconds) {
    gameState.ball.x += gameState.ball.vx * dtSeconds;
    gameState.ball.y += gameState.ball.vy * dtSeconds;
    
    // Apply world-specific physics effects if available
    applyWorldPhysicsEffects(dtSeconds);
}

/**
 * NEW: Apply world-specific physics effects
 */
function applyWorldPhysicsEffects(dtSeconds) {
    switch (gameState.currentWorld) {
        case 'ocean':
            // Water resistance - slight speed reduction
            const waterResistance = 0.998;
            gameState.ball.vx *= waterResistance;
            gameState.ball.vy *= waterResistance;
            break;
            
        case 'space':
            // Zero gravity zones - add slight upward drift
            if (Math.random() < 0.01) { // 1% chance per frame
                gameState.ball.vy -= 10;
            }
            break;
            
        case 'industrial':
            // Steam jets - random velocity changes
            if (Math.random() < 0.005) { // 0.5% chance per frame
                gameState.ball.vx += (Math.random() - 0.5) * 100;
                gameState.ball.vy += (Math.random() - 0.5) * 100;
            }
            break;
    }
}

// UPDATE PADDLE PHYSICS (Enhanced)
export function updatePaddlePhysics(dtSeconds) {
    let paddleMoved = false;
    
    if (gameState.keys.has(KEYS.ARROW_LEFT) || gameState.keys.has(KEYS.KEY_A)) {
        gameState.paddle.x -= gameState.paddle.speed * dtSeconds;
        paddleMoved = true;
    }
    if (gameState.keys.has(KEYS.ARROW_RIGHT) || gameState.keys.has(KEYS.KEY_D)) {
        gameState.paddle.x += gameState.paddle.speed * dtSeconds;
        paddleMoved = true;
    }
    
    // Boundary checking
    if (gameState.paddle.x < 0) {
        gameState.paddle.x = 0;
    } else if (gameState.paddle.x > GAME_WIDTH - gameState.paddle.width) {
        gameState.paddle.x = GAME_WIDTH - gameState.paddle.width;
    }
    
    // Add movement trail effect
    if (paddleMoved && globalEffectManager) {
        const paddleElement = gameState.elements?.paddle;
        if (paddleElement && Math.random() < 0.3) { // 30% chance for trail
            globalEffectManager.applyEffect(
                paddleElement,
                'energy_pulse',
                { theme: gameState.currentTheme, intensity: 0.3 }
            );
        }
    }
}

/**
 * NEW: Update tile-based physics systems
 */
export function updateTilePhysics(deltaTime) {
    const startTime = performance.now();
    
    // Update moving tiles
    updateMovingTiles(gameState, deltaTime);
    
    // Update other tile behaviors if needed
    updateRegeneratingTiles(deltaTime);
    
    // Track performance
    const physicsTime = performance.now() - startTime;
    performanceData.collisionTime = physicsTime;
}

/**
 * NEW: Update regenerating tiles
 */
function updateRegeneratingTiles(deltaTime) {
    // This would handle tiles that regenerate over time
    // Implementation depends on tile behavior system
    gameState.bricks.forEach(brick => {
        if (brick.type === TILE_TYPES.REGENERATING && !brick.alive && brick.regenerateTime) {
            brick.regenerateTime -= deltaTime;
            
            if (brick.regenerateTime <= 0) {
                // Regenerate brick
                brick.alive = true;
                brick.health = brick.maxHealth;
                
                if (brick.element) {
                    brick.element.classList.remove('destroying', 'destroyed');
                    brick.element.classList.add('regenerating-back');
                    
                    // Add regeneration effect
                    if (globalEffectManager) {
                        globalEffectManager.applyEffect(
                            brick.element,
                            'regenerating_back',
                            { theme: gameState.currentTheme }
                        );
                    }
                }
                
                console.log(`♻️ Brick regenerated at (${brick.x}, ${brick.y})`);
            }
        }
    });
}

/**
 * NEW: Get physics performance stats
 */
export function getPhysicsStats() {
    return {
        collisionTime: performanceData.collisionTime,
        activeBricks: gameState.bricks.filter(b => b.alive).length,
        movingTiles: gameState.bricks.filter(b => b.type === TILE_TYPES.MOVING && b.alive).length,
        regeneratingTiles: gameState.bricks.filter(b => b.type === TILE_TYPES.REGENERATING).length,
        ballSpeed: Math.sqrt(gameState.ball.vx * gameState.ball.vx + gameState.ball.vy * gameState.ball.vy).toFixed(0),
        worldEffectsActive: gameState.currentWorld !== 'ancient'
    };
}