/**
 * LEVELS.JS - Simple Level Data for Arkanoid
 * Contains tile maps and level loading functions
 */

// Brick constants
const BRICK_WIDTH = 80;
const BRICK_HEIGHT = 30;
const BRICK_SPACING_X = 85;
const BRICK_SPACING_Y = 35;
const BRICK_START_X = 10;  
const BRICK_START_Y = 50;

// Tile types
const TILES = {
    EMPTY: 0,
    WEAK: 1,     // Light blue, 1 hit, 10 points
    NORMAL: 2,   // Orange, 1 hit, 25 points  
    STRONG: 3    // Red, 2 hits, 50 points
};

// Tile configurations
const TILE_CONFIG = {
    [TILES.WEAK]: { color: '#87CEEB', health: 1, points: 10 },
    [TILES.NORMAL]: { color: '#FF8C00', health: 1, points: 25 },
    [TILES.STRONG]: { color: '#DC143C', health: 2, points: 50 }
};

// Level data - simple 2D arrays
const LEVELS = {
    1: [
        [0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0],
        [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    ],
    
    2: [
        [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0],
        [0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 0],
        [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    ],
    
    3: [
        [0, 0, 0, 0, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0],
        [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0],
        [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    ],
    
    4: [
        [0, 0, 0, 0, 0, 3, 3, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 2, 3, 3, 2, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0, 0],
        [0, 0, 1, 1, 2, 3, 3, 2, 1, 1, 0, 0, 0, 0],
        [0, 1, 1, 1, 2, 3, 3, 2, 1, 1, 1, 0, 0, 0]
    ],
    
    5: [
        [3, 0, 3, 0, 3, 0, 3, 0, 3, 0, 3, 0, 3, 0],
        [0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2],
        [2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0],
        [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0]
    ]
};

/**
 * Load and create bricks for a level
 * @param {number} levelNumber - Level number (1-5)
 * @returns {object} - Level information
 */
function loadLevel(levelNumber) {
    const levelData = LEVELS[levelNumber];
    if (!levelData) {
        console.error(`Level ${levelNumber} not found`);
        return null;
    }
    
    // Clear existing bricks
    const bricksContainer = document.getElementById('bricksContainer');
    bricksContainer.innerHTML = '';
    
    const bricks = [];
    let activeBricks = 0;
    
    // Create bricks from level data
    for (let row = 0; row < levelData.length; row++) {
        for (let col = 0; col < levelData[row].length; col++) {
            const tileType = levelData[row][col];
            
            if (tileType !== TILES.EMPTY) {
                const brick = createBrick(tileType, col, row);
                if (brick) {
                    bricks.push(brick);
                    game.activeBricksList.push(brick);
                    bricksContainer.appendChild(brick.element);
                    activeBricks++;
                }
            }
        }
    }
    
    console.log(`Level ${levelNumber} loaded: ${activeBricks} bricks`);
    
    return {
        number: levelNumber,
        bricks: bricks,
        activeBricks: activeBricks
    };
}

/**
 * Create a single brick element
 * @param {number} type - Brick type (1, 2, or 3)
 * @param {number} col - Grid column
 * @param {number} row - Grid row
 * @returns {object} - Brick object with element and properties
 */
function createBrick(type, col, row) {
    const config = TILE_CONFIG[type];
    if (!config) return null;
    
    const x = BRICK_START_X + (col * BRICK_SPACING_X);
    const y = BRICK_START_Y + (row * BRICK_SPACING_Y);
    
    const brick = {
        type: type,
        x: x,
        y: y,
        width: BRICK_WIDTH,
        height: BRICK_HEIGHT,
        health: config.health,
        maxHealth: config.health,
        points: config.points,
        destroyed: false,
        element: null
    };
    
    // Create DOM element
    const element = document.createElement('div');
    element.className = 'brick';
    element.style.position = 'absolute';
    element.style.left = x + 'px';
    element.style.top = y + 'px';
    element.style.width = BRICK_WIDTH + 'px';
    element.style.height = BRICK_HEIGHT + 'px';
    element.style.backgroundColor = config.color;
    element.style.border = '1px solid rgba(255, 255, 255, 0.3)';
    element.style.borderRadius = '4px';
    element.style.transition = 'opacity 150ms ease-out';
    
    // Add visual effects based on type
    if (type === TILES.STRONG) {
        element.style.border = '2px solid rgba(255, 255, 255, 0.5)';
        element.style.boxShadow = '0 0 10px rgba(220, 20, 60, 0.5)';
    }
    
    brick.element = element;
    
    return brick;
}

/**
 * Check if level exists
 * @param {number} levelNumber - Level number to check
 * @returns {boolean} - True if level exists
 */
function hasLevel(levelNumber) {
    return LEVELS.hasOwnProperty(levelNumber);
}

/**
 * Get total number of levels
 * @returns {number} - Total levels available
 */
function getTotalLevels() {
    return Object.keys(LEVELS).length;
}

/**
 * Get level preview (for debugging)
 * @param {number} levelNumber - Level number
 * @returns {string} - ASCII representation of level
 */
function getLevelPreview(levelNumber) {
    const levelData = LEVELS[levelNumber];
    if (!levelData) return null;
    
    let preview = `Level ${levelNumber}:\n`;
    levelData.forEach(row => {
        let line = '';
        row.forEach(tile => {
            switch (tile) {
                case TILES.EMPTY: line += ' '; break;
                case TILES.WEAK: line += '▒'; break;
                case TILES.NORMAL: line += '▓'; break;
                case TILES.STRONG: line += '█'; break;
                default: line += '?'; break;
            }
        });
        preview += line + '\n';
    });
    
    return preview;
}

// Add to global scope for game.js to use
window.loadLevel = loadLevel;
window.hasLevel = hasLevel;
window.getTotalLevels = getTotalLevels;
window.getLevelPreview = getLevelPreview;
window.TILES = TILES;