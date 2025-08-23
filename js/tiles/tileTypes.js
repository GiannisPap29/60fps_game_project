/**
 * TILE TYPES SYSTEM - Brick Behaviors & Properties
 * Pure CSS-based tile system with gameplay mechanics
 */

// TILE TYPE DEFINITIONS
export const TILE_TYPES = {
    EMPTY: 0,       // No brick
    WEAK: 1,        // 1 hit, basic points
    NORMAL: 2,      // 1 hit, medium points  
    STRONG: 3,      // 2 hits, high points
    METAL: 4,       // 3 hits, very high points
    EXPLOSIVE: 5,   // 1 hit, destroys nearby bricks
    REGENERATING: 6, // Comes back after time
    MOVING: 7,      // Slides horizontally
    POWERUP: 8      // Drops special items
};

// TILE PROPERTIES CONFIGURATION
export const TILE_CONFIG = {
    [TILE_TYPES.EMPTY]: {
        health: 0,
        points: 0,
        cssClass: '',
        behavior: 'none',
        destructible: false
    },
    
    [TILE_TYPES.WEAK]: {
        health: 1,
        points: 10,
        cssClass: 'weak',
        behavior: 'standard',
        destructible: true,
        soundEffect: 'brick_break_weak'
    },
    
    [TILE_TYPES.NORMAL]: {
        health: 1,
        points: 25,
        cssClass: 'normal',
        behavior: 'standard', 
        destructible: true,
        soundEffect: 'brick_break_normal'
    },
    
    [TILE_TYPES.STRONG]: {
        health: 2,
        points: 50,
        cssClass: 'strong',
        behavior: 'multiHit',
        destructible: true,
        soundEffect: 'brick_break_strong',
        damageStates: ['strong-damaged']
    },
    
    [TILE_TYPES.METAL]: {
        health: 3,
        points: 100,
        cssClass: 'metal',
        behavior: 'multiHit',
        destructible: true,
        soundEffect: 'metal_clang',
        damageStates: ['metal-damaged1', 'metal-damaged2']
    },
    
    [TILE_TYPES.EXPLOSIVE]: {
        health: 1,
        points: 75,
        cssClass: 'explosive',
        behavior: 'explosive',
        destructible: true,
        explosionRadius: 1,
        soundEffect: 'explosion'
    },
    
    [TILE_TYPES.REGENERATING]: {
        health: 1,
        points: 40,
        cssClass: 'regenerating',
        behavior: 'regenerating',
        destructible: true,
        regenerateTime: 5000, // 5 seconds
        soundEffect: 'regenerate'
    },
    
    [TILE_TYPES.MOVING]: {
        health: 1,
        points: 60,
        cssClass: 'moving',
        behavior: 'moving',
        destructible: true,
        moveSpeed: 50, // pixels per second
        moveDirection: 1, // 1 = right, -1 = left
        soundEffect: 'brick_slide'
    },
    
    [TILE_TYPES.POWERUP]: {
        health: 1,
        points: 30,
        cssClass: 'powerup',
        behavior: 'powerup',
        destructible: true,
        powerupType: 'random',
        soundEffect: 'powerup_drop'
    }
};

// BRICK BEHAVIOR HANDLERS
export const TILE_BEHAVIORS = {
    standard: {
        onHit(brick, gameState) {
            brick.health--;
            if (brick.health <= 0) {
                return this.destroy(brick, gameState);
            }
            return { destroyed: false, effects: [] };
        },
        
        destroy(brick, gameState) {
            return {
                destroyed: true,
                points: TILE_CONFIG[brick.type].points * gameState.level,
                effects: ['fade_out']
            };
        }
    },
    
    multiHit: {
        onHit(brick, gameState) {
            brick.health--;
            const config = TILE_CONFIG[brick.type];
            
            if (brick.health <= 0) {
                return this.destroy(brick, gameState);
            } else {
                // Show damage state
                const damageIndex = config.health - brick.health - 1;
                if (config.damageStates && config.damageStates[damageIndex]) {
                    return {
                        destroyed: false,
                        effects: ['damage_state'],
                        newCssClass: config.damageStates[damageIndex]
                    };
                }
            }
            
            return { destroyed: false, effects: ['hit_flash'] };
        },
        
        destroy(brick, gameState) {
            return {
                destroyed: true,
                points: TILE_CONFIG[brick.type].points * gameState.level,
                effects: ['crack_shatter']
            };
        }
    },
    
    explosive: {
        onHit(brick, gameState) {
            const config = TILE_CONFIG[brick.type];
            const nearbyBricks = this.findNearbyBricks(brick, gameState, config.explosionRadius);
            
            return {
                destroyed: true,
                points: config.points * gameState.level,
                effects: ['explosion_burst'],
                chainDestructions: nearbyBricks
            };
        },
        
        findNearbyBricks(centerBrick, gameState, radius) {
            const nearby = [];
            const brickSpacing = 78; // From constants
            const rowSpacing = 30;
            
            gameState.bricks.forEach(brick => {
                if (brick === centerBrick || !brick.alive) return;
                
                const dx = Math.abs(brick.x - centerBrick.x) / brickSpacing;
                const dy = Math.abs(brick.y - centerBrick.y) / rowSpacing;
                
                if (dx <= radius && dy <= radius) {
                    nearby.push(brick);
                }
            });
            
            return nearby;
        },
        
        destroy(brick, gameState) {
            return this.onHit(brick, gameState);
        }
    },
    
    regenerating: {
        onHit(brick, gameState) {
            const config = TILE_CONFIG[brick.type];
            
            // Schedule regeneration
            setTimeout(() => {
                if (gameState.isPlaying && !brick.alive) {
                    brick.alive = true;
                    brick.health = config.health;
                    brick.element.classList.remove('destroying', 'destroyed');
                    brick.element.classList.add('regenerating-back');
                }
            }, config.regenerateTime);
            
            return {
                destroyed: true,
                points: config.points * gameState.level,
                effects: ['fade_out_slow'],
                temporary: true
            };
        },
        
        destroy(brick, gameState) {
            return this.onHit(brick, gameState);
        }
    },
    
    moving: {
        onHit(brick, gameState) {
            return TILE_BEHAVIORS.standard.onHit(brick, gameState);
        },
        
        update(brick, deltaTime, gameState) {
            const config = TILE_CONFIG[brick.type];
            const moveDistance = config.moveSpeed * (deltaTime / 1000);
            
            brick.x += moveDistance * brick.moveDirection;
            
            // Bounce off edges
            const gameWidth = 1200; // From constants
            const brickWidth = 70;
            
            if (brick.x <= 0) {
                brick.x = 0;
                brick.moveDirection = 1;
            } else if (brick.x >= gameWidth - brickWidth) {
                brick.x = gameWidth - brickWidth;
                brick.moveDirection = -1;
            }
            
            // Update DOM position
            if (brick.element) {
                brick.element.style.transform = `translate3d(${brick.x}px, ${brick.y}px, 0)`;
            }
        },
        
        destroy(brick, gameState) {
            return TILE_BEHAVIORS.standard.destroy(brick, gameState);
        }
    },
    
    powerup: {
        onHit(brick, gameState) {
            const powerups = ['extra_life', 'multi_ball', 'bigger_paddle', 'laser_paddle', 'sticky_paddle'];
            const randomPowerup = powerups[Math.floor(Math.random() * powerups.length)];
            
            return {
                destroyed: true,
                points: TILE_CONFIG[brick.type].points * gameState.level,
                effects: ['sparkle_burst'],
                powerupDrop: {
                    type: randomPowerup,
                    x: brick.x + brick.width / 2,
                    y: brick.y + brick.height
                }
            };
        },
        
        destroy(brick, gameState) {
            return this.onHit(brick, gameState);
        }
    }
};

// UTILITY FUNCTIONS
export function getTileConfig(tileType) {
    return TILE_CONFIG[tileType] || TILE_CONFIG[TILE_TYPES.EMPTY];
}

export function createTileBrick(tileType, x, y, themeClass = '') {
    const config = getTileConfig(tileType);
    
    return {
        type: tileType,
        x: x,
        y: y,
        width: 70,  // From constants
        height: 25, // From constants
        health: config.health,
        maxHealth: config.health,
        alive: true,
        cssClass: config.cssClass,
        themeClass: themeClass,
        behavior: TILE_BEHAVIORS[config.behavior],
        moveDirection: tileType === TILE_TYPES.MOVING ? 1 : 0,
        element: null // Will be set during rendering
    };
}

export function handleTileHit(brick, gameState) {
    if (!brick.alive || !brick.behavior) return { destroyed: false };
    
    const result = brick.behavior.onHit(brick, gameState);
    
    // Handle chain destructions (explosions)
    if (result.chainDestructions) {
        result.chainDestructions.forEach(nearbyBrick => {
            if (nearbyBrick.alive) {
                handleTileHit(nearbyBrick, gameState);
            }
        });
    }
    
    return result;
}

export function updateMovingTiles(gameState, deltaTime) {
    gameState.bricks.forEach(brick => {
        if (brick.alive && brick.type === TILE_TYPES.MOVING && brick.behavior.update) {
            brick.behavior.update(brick, deltaTime, gameState);
        }
    });
}