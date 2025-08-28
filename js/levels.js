/**
 * LEVELS.JS - Optimized Level Management
 * Uses preloaded data for instant level loading with zero frame drops
 */

import { TILE_TYPES, SCORING } from './constants.js';
import { gameState, elements, levelComplete, addScore } from './gameState.js';
import { createTileGrid, clearAllTiles, isLevelComplete, validateLevelData } from './tiles.js';
import GamePreloader from './preloader.js';

// ========== INSTANT LEVEL LOADING (No File I/O) ==========
export function loadLevel(levelNumber) {
    console.log(`📄 Loading level ${levelNumber} from preloader...`);
    
    // Try to get preloaded data first
    if (GamePreloader.isReady()) {
        const preloadedLevel = GamePreloader.getLevel(levelNumber);
        if (preloadedLevel) {
            console.log(`✅ Level ${levelNumber} loaded instantly from cache`);
            return preloadedLevel.data;
        }
    }
    
    // Fallback: preloader failed or not ready
    console.warn(`⚠️ Level ${levelNumber} not preloaded, falling back to sync loading`);
    throw new Error(`Level ${levelNumber} not available - preloader may have failed`);
}

// ========== OPTIMIZED LEVEL START ==========
export function startLevel(levelNumber) {
    console.log(`🎯 Starting level ${levelNumber}...`);
    
    try {
        // Get level data (instant if preloaded)
        const levelData = loadLevel(levelNumber);
        
        if (!validateLevelData(levelData)) {
            throw new Error(`Invalid level data for level ${levelNumber}`);
        }
        
        // Clear existing tiles
        clearAllTiles();
        
        // Create new tile grid
        const tiles = createTileGrid(levelData);
        
        if (tiles.length === 0) {
            throw new Error('Failed to create tiles from level data');
        }
        
        // Update game state
        gameState.currentLevel = levelNumber;
        gameState.levelStats.startTime = Date.now();
        gameState.levelStats.livesLost = 0;
        gameState.levelStats.perfect = false;
        
        // Update UI display
        updateLevelDisplay();
        
        console.log(`✅ Level ${levelNumber} started with ${tiles.length} tiles`);
        return true;
        
    } catch (error) {
        console.error(`❌ Failed to start level ${levelNumber}:`, error);
        
        // Try fallback loading for critical failure recovery
        if (GamePreloader.isReady()) {
            return tryFallbackLevelStart(levelNumber);
        }
        
        return false;
    }
}

// ========== FALLBACK LEVEL LOADING (Emergency Only) ==========
function tryFallbackLevelStart(levelNumber) {
    console.log(`🔄 Attempting fallback loading for level ${levelNumber}...`);
    
    try {
        // Create minimal test level as absolute fallback
        const fallbackLevelData = createFallbackLevel(levelNumber);
        
        clearAllTiles();
        const tiles = createTileGrid(fallbackLevelData);
        
        if (tiles.length > 0) {
            gameState.currentLevel = levelNumber;
            gameState.levelStats.startTime = Date.now();
            updateLevelDisplay();
            
            console.log(`⚠️ Level ${levelNumber} started with fallback data`);
            return true;
        }
        
    } catch (fallbackError) {
        console.error(`❌ Fallback loading also failed:`, fallbackError);
    }
    
    return false;
}

// ========== EMERGENCY FALLBACK LEVEL DATA ==========
function createFallbackLevel(levelNumber) {
    console.log('🆘 Creating emergency fallback level...');
    
    // Simple fallback patterns based on level number
    const patterns = {
        1: [ // Simple row
            [0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
        ],
        2: [ // Two rows
            [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0],
            [0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
        ]
    };
    
    // Use pattern or default
    return patterns[levelNumber] || patterns[1];
}

// ========== OPTIMIZED LEVEL COMPLETION CHECK ==========
export function checkLevelComplete() {
    // Only check if we're actually playing
    if (gameState.currentState !== 'playing') {
        return false;
    }
    
    if (isLevelComplete()) {
        console.log(`🎉 Level ${gameState.currentLevel} completed!`);
        
        // Calculate completion bonus
        const bonus = calculateLevelBonus();
        if (bonus > 0) {
            addScore(bonus);
            console.log(`💰 Level completion bonus: ${bonus} points`);
        }
        
        // Update level stats
        gameState.levelStats.endTime = Date.now();
        
        // Trigger level complete state
        levelComplete();
        
        // Emit event for UI controller
        const event = new CustomEvent('levelComplete', {
            detail: {
                level: gameState.currentLevel,
                bonus: bonus,
                perfect: gameState.levelStats.perfect,
                score: gameState.score
            }
        });
        document.dispatchEvent(event);
        
        return true;
    }
    return false;
}

function calculateLevelBonus() {
    let bonus = SCORING.LEVEL_COMPLETE_BONUS;
    
    // Perfect level bonus (no lives lost)
    if (gameState.levelStats.livesLost === 0) {
        bonus += SCORING.PERFECT_LEVEL_BONUS;
        gameState.levelStats.perfect = true;
        console.log('🏆 Perfect level - no lives lost!');
    }
    
    return bonus;
}

// ========== INSTANT LEVEL PROGRESSION ==========
export function nextLevel() {
    const nextLevelNumber = gameState.currentLevel + 1;
    console.log(`➡️ Advancing from ${gameState.currentLevel} to ${nextLevelNumber}`);
    
    // Change state immediately to prevent loops
    gameState.currentState = 'loading';
    
    try {
        // Check if next level is preloaded
        if (GamePreloader.isReady()) {
            const nextLevelData = GamePreloader.getLevel(nextLevelNumber);
            if (nextLevelData) {
                console.log(`🚀 Level ${nextLevelNumber} ready from preloader`);
                
                const success = startLevel(nextLevelNumber);
                if (success) {
                    gameState.currentState = 'playing';
                    console.log(`✅ Advanced to level ${nextLevelNumber} instantly`);
                    return true;
                }
            }
        }
        
        // Level not preloaded or failed to start
        console.log(`❌ Level ${nextLevelNumber} not available`);
        console.log(`🎊 Game completed after level ${gameState.currentLevel}!`);
        
        // Trigger game completion
        gameState.currentState = 'gameOver';
        return false;
        
    } catch (error) {
        console.error(`❌ Error advancing to level ${nextLevelNumber}:`, error);
        gameState.currentState = 'gameOver';
        return false;
    }
}

// ========== LEVEL STATUS AND INFO ==========
export function getCurrentLevel() {
    return gameState.currentLevel;
}

export function getLevelStats() {
    return { ...gameState.levelStats };
}

export function isLevelPreloaded(levelNumber) {
    if (!GamePreloader.isReady()) {
        return false;
    }
    
    const levelData = GamePreloader.getLevel(levelNumber);
    return levelData !== null;
}

export function getAvailableLevels() {
    if (!GamePreloader.isReady()) {
        return [];
    }
    
    const available = [];
    for (let i = 1; i <= 5; i++) {
        if (GamePreloader.getLevel(i)) {
            available.push(i);
        }
    }
    
    return available;
}

// ========== LEVEL PREVIEW (For Future Features) ==========
export function getLevelPreview(levelNumber) {
    if (!GamePreloader.isReady()) {
        return null;
    }
    
    const levelData = GamePreloader.getLevel(levelNumber);
    if (!levelData) {
        return null;
    }
    
    return {
        number: levelNumber,
        tileCount: levelData.tileCount,
        difficulty: getDifficultyRating(levelData.data),
        preview: createLevelPreview(levelData.data)
    };
}

function getDifficultyRating(levelData) {
    let strongTiles = 0;
    let totalTiles = 0;
    
    for (let row = 0; row < levelData.length; row++) {
        for (let col = 0; col < levelData[row].length; col++) {
            const tileType = levelData[row][col];
            if (tileType !== TILE_TYPES.EMPTY) {
                totalTiles++;
                if (tileType === TILE_TYPES.STRONG) {
                    strongTiles++;
                }
            }
        }
    }
    
    const strongRatio = strongTiles / totalTiles;
    
    if (strongRatio > 0.3) return 'Hard';
    if (strongRatio > 0.1) return 'Medium';
    return 'Easy';
}

function createLevelPreview(levelData) {
    // Create a simple ASCII preview for debugging
    let preview = '';
    for (let row = 0; row < levelData.length; row++) {
        for (let col = 0; col < levelData[row].length; col++) {
            const tileType = levelData[row][col];
            switch (tileType) {
                case TILE_TYPES.EMPTY: preview += ' '; break;
                case TILE_TYPES.WEAK: preview += '░'; break;
                case TILE_TYPES.NORMAL: preview += '▒'; break;
                case TILE_TYPES.STRONG: preview += '█'; break;
                default: preview += '?'; break;
            }
        }
        preview += '\n';
    }
    return preview;
}

// ========== INTERNAL UTILITIES ==========
function updateLevelDisplay() {
    if (elements.levelDisplay) {
        elements.levelDisplay.textContent = `Level: ${gameState.currentLevel}`;
    }
}

// ========== DEBUG AND DIAGNOSTICS ==========
export function getLevelSystemDebugInfo() {
    const preloaderStatus = GamePreloader.getStatus();
    const availableLevels = getAvailableLevels();
    
    return {
        currentLevel: gameState.currentLevel,
        preloaderReady: GamePreloader.isReady(),
        availableLevels: availableLevels,
        preloaderStatus: preloaderStatus,
        levelStats: getLevelStats(),
        canAdvance: availableLevels.includes(gameState.currentLevel + 1)
    };
}