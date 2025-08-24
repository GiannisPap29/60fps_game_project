/**
 * TILES.JS - Simple Tile System
 * Handles 4 basic tile types: EMPTY, WEAK, NORMAL, STRONG
 */

import { 
    TILE_TYPES, 
    TILE_CONFIG,
    BRICK_WIDTH,
    BRICK_HEIGHT,
    BRICK_SPACING_X,
    BRICK_SPACING_Y,
    BRICK_START_X,
    BRICK_START_Y,
    EFFECTS
} from './constants.js';

import { elements, gameState, addScore } from './gameState.js';

// ========== TILE CREATION ==========
export function createTile(type, gridX, gridY) {
    if (type === TILE_TYPES.EMPTY) {
        return null; // No tile for empty spaces
    }

    const config = TILE_CONFIG[type];
    if (!config) {
        console.error(`❌ Unknown tile type: ${type}`);
        return null;
    }

    // Calculate pixel position from grid position
    const x = BRICK_START_X + (gridX * BRICK_SPACING_X);
    const y = BRICK_START_Y + (gridY * BRICK_SPACING_Y);

    // Create tile object
    const tile = {
        type: type,
        gridX: gridX,
        gridY: gridY,
        x: x,
        y: y,
        width: BRICK_WIDTH,
        height: BRICK_HEIGHT,
        health: config.health,
        maxHealth: config.health,
        points: config.points,
        color: config.color,
        element: null,
        isDestroyed: false
    };

    // Create DOM element
    tile.element = createTileElement(tile);

    return tile;
}

function createTileElement(tile) {
    const element = document.createElement('div');
    element.className = 'tile';
    
    // Set basic styles
    element.style.position = 'absolute';
    element.style.left = tile.x + 'px';
    element.style.top = tile.y + 'px';
    element.style.width = tile.width + 'px';
    element.style.height = tile.height + 'px';
    element.style.backgroundColor = tile.color;
    element.style.border = '1px solid rgba(255, 255, 255, 0.2)';
    element.style.borderRadius = '3px';
    
    // Add tile type class for CSS targeting
    element.classList.add(`tile-${getTileTypeName(tile.type)}`);
    
    // Add damage state for multi-hit tiles
    if (tile.health !== tile.maxHealth) {
        element.classList.add(`tile-damaged-${tile.maxHealth - tile.health}`);
    }

    return element;
}

function getTileTypeName(type) {
    switch (type) {
        case TILE_TYPES.WEAK: return 'weak';
        case TILE_TYPES.NORMAL: return 'normal';
        case TILE_TYPES.STRONG: return 'strong';
        default: return 'unknown';
    }
}

// ========== TILE GRID MANAGEMENT ==========
export function createTileGrid(levelData) {
    console.log('🧱 Creating tile grid...');
    
    if (!elements.bricksContainer) {
        console.error('❌ Bricks container not found');
        return [];
    }

    // Clear existing tiles
    clearAllTiles();

    const tiles = [];
    let tileCount = 0;

    // Create tiles from level data (2D array)
    for (let row = 0; row < levelData.length; row++) {
        for (let col = 0; col < levelData[row].length; col++) {
            const tileType = levelData[row][col];
            
            if (tileType !== TILE_TYPES.EMPTY) {
                const tile = createTile(tileType, col, row);
                
                if (tile) {
                    tiles.push(tile);
                    elements.bricksContainer.appendChild(tile.element);
                    tileCount++;
                }
            }
        }
    }

    // Update game state
    gameState.bricks = tiles;
    gameState.totalBricks = tileCount;
    gameState.activeBricks = tileCount;

    console.log(`✅ Created ${tileCount} tiles`);
    return tiles;
}

export function clearAllTiles() {
    if (elements.bricksContainer) {
        elements.bricksContainer.innerHTML = '';
    }
    
    gameState.bricks = [];
    gameState.totalBricks = 0;
    gameState.activeBricks = 0;
    
    console.log('🧹 All tiles cleared');
}

// ========== TILE HIT DETECTION ==========
export function checkBallTileCollisions(ballX, ballY, ballRadius) {
    const hitTiles = [];
    
    for (let tile of gameState.bricks) {
        if (tile.isDestroyed) continue;
        
        // Simple AABB collision detection
        if (isBallHittingTile(ballX, ballY, ballRadius, tile)) {
            hitTiles.push(tile);
        }
    }
    
    return hitTiles;
}

function isBallHittingTile(ballX, ballY, ballRadius, tile) {
    // Get closest point on tile to ball center
    const closestX = Math.max(tile.x, Math.min(ballX, tile.x + tile.width));
    const closestY = Math.max(tile.y, Math.min(ballY, tile.y + tile.height));
    
    // Calculate distance between ball center and closest point
    const distanceX = ballX - closestX;
    const distanceY = ballY - closestY;
    const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);
    
    // Check if distance is less than ball radius
    return distanceSquared < (ballRadius * ballRadius);
}

// ========== TILE HIT HANDLING ==========
export function hitTile(tile) {
    if (!tile || tile.isDestroyed) {
        return { destroyed: false, points: 0 };
    }

    console.log(`💥 Tile hit: ${getTileTypeName(tile.type)} at (${tile.gridX}, ${tile.gridY})`);
    
    // Reduce health
    tile.health--;
    
    // Check if tile is destroyed
    if (tile.health <= 0) {
        return destroyTile(tile);
    } else {
        // Tile damaged but not destroyed - update appearance
        updateTileDamageState(tile);
        return { destroyed: false, points: 0 };
    }
}

function destroyTile(tile) {
    console.log(`💥 Tile destroyed: ${getTileTypeName(tile.type)}`);
    
    tile.isDestroyed = true;
    gameState.activeBricks--;
    
    // Add score
    const points = tile.points;
    addScore(points);
    
    // Start fade-out animation
    if (tile.element) {
        tile.element.style.opacity = '0';
        tile.element.style.transition = `opacity ${EFFECTS.BRICK_FADE_TIME}ms ease-out`;
        
        // Remove element after fade completes
        setTimeout(() => {
            if (tile.element && tile.element.parentNode) {
                tile.element.parentNode.removeChild(tile.element);
            }
        }, EFFECTS.BRICK_FADE_TIME);
    }
    
    return { destroyed: true, points: points };
}

function updateTileDamageState(tile) {
    if (!tile.element) return;
    
    // Remove existing damage classes
    tile.element.classList.remove('tile-damaged-1', 'tile-damaged-2');
    
    // Add new damage class
    const damageLevel = tile.maxHealth - tile.health;
    tile.element.classList.add(`tile-damaged-${damageLevel}`);
    
    // Visual feedback - make tile slightly darker
    const opacity = 0.7 + (tile.health / tile.maxHealth) * 0.3; // 0.7 to 1.0
    tile.element.style.opacity = opacity;
    
    console.log(`🔧 Tile damaged: ${tile.health}/${tile.maxHealth} HP remaining`);
}

// ========== TILE UTILITIES ==========
export function getAllActiveTiles() {
    return gameState.bricks.filter(tile => !tile.isDestroyed);
}

export function getActiveTileCount() {
    return gameState.activeBricks;
}

export function getTileAt(gridX, gridY) {
    return gameState.bricks.find(tile => 
        tile.gridX === gridX && 
        tile.gridY === gridY && 
        !tile.isDestroyed
    );
}

export function isLevelComplete() {
    return getActiveTileCount() === 0;
}

// ========== TILE VALIDATION ==========
export function validateLevelData(levelData) {
    if (!Array.isArray(levelData)) {
        console.error('❌ Level data must be a 2D array');
        return false;
    }
    
    if (levelData.length === 0) {
        console.error('❌ Level data cannot be empty');
        return false;
    }
    
    let hasValidTiles = false;
    
    for (let row = 0; row < levelData.length; row++) {
        if (!Array.isArray(levelData[row])) {
            console.error(`❌ Row ${row} must be an array`);
            return false;
        }
        
        for (let col = 0; col < levelData[row].length; col++) {
            const tileType = levelData[row][col];
            
            if (!Object.values(TILE_TYPES).includes(tileType)) {
                console.error(`❌ Invalid tile type at (${col}, ${row}): ${tileType}`);
                return false;
            }
            
            if (tileType !== TILE_TYPES.EMPTY) {
                hasValidTiles = true;
            }
        }
    }
    
    if (!hasValidTiles) {
        console.error('❌ Level must contain at least one non-empty tile');
        return false;
    }
    
    console.log('✅ Level data validated successfully');
    return true;
}

// ========== DEBUG FUNCTIONS ==========
export function getTileDebugInfo() {
    return {
        totalTiles: gameState.totalBricks,
        activeTiles: gameState.activeBricks,
        destroyedTiles: gameState.totalBricks - gameState.activeBricks,
        tilesByType: getTileCountsByType()
    };
}

function getTileCountsByType() {
    const counts = {
        [TILE_TYPES.WEAK]: 0,
        [TILE_TYPES.NORMAL]: 0,
        [TILE_TYPES.STRONG]: 0
    };
    
    gameState.bricks.forEach(tile => {
        if (!tile.isDestroyed && counts.hasOwnProperty(tile.type)) {
            counts[tile.type]++;
        }
    });
    
    return counts;
}