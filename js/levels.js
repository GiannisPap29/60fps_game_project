/**
 * LEVELS.JS - Level Management (UPDATED)
 * Now uses events for UI communication instead of direct calls
 */

import { TILE_TYPES, SCORING } from './constants.js';
import { gameState, elements, levelComplete, addScore } from './gameState.js';
import { createTileGrid, clearAllTiles, isLevelComplete, validateLevelData } from './tiles.js';

// ========== LEVEL LOADING ==========
export async function loadLevel(levelNumber) {
    console.log(`📄 Loading level ${levelNumber}...`);
    
    try {
        // Try to load from file first
        const levelFileName = `levels/level-${levelNumber.toString().padStart(2, '0')}.js`;
        const response = await fetch(levelFileName);
        
        if (!response.ok) {
            console.log(`📄 Level file not found: ${levelFileName}`);
            return generateSimpleLevel(levelNumber);
        }
        
        const moduleText = await response.text();
        
        // Simple extraction of levelData array
        const levelDataMatch = moduleText.match(/export\s+const\s+levelData\s*=\s*(\[[\s\S]*?\]);/);
        
        if (levelDataMatch) {
            const levelDataString = levelDataMatch[1];
            const levelData = Function('"use strict"; return (' + levelDataString + ')')();
            
            if (validateLevelData(levelData)) {
                console.log(`✅ Level ${levelNumber} loaded from file`);
                return levelData;
            }
        }
        
        console.log(`⚠️ Failed to parse level file, using generated level`);
        return generateSimpleLevel(levelNumber);
        
    } catch (error) {
        console.log(`⚠️ Error loading level ${levelNumber}, using generated level:`, error);
        return generateSimpleLevel(levelNumber);
    }
}

// ========== SIMPLE FALLBACK GENERATION ==========
function generateSimpleLevel(levelNumber) {
    console.log(`🔧 Generating simple level ${levelNumber}`);
    
    const { EMPTY, WEAK, NORMAL, STRONG } = TILE_TYPES;
    
    // Simple patterns based on level number
    const patterns = [
        // Pattern 0 - Simple rows
        [
            [WEAK, WEAK, WEAK, WEAK, WEAK, WEAK, WEAK, WEAK],
            [NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL],
            [EMPTY, EMPTY, STRONG, STRONG, STRONG, STRONG, EMPTY, EMPTY]
        ],
        
        // Pattern 1 - Pyramid
        [
            [EMPTY, EMPTY, EMPTY, WEAK, WEAK, EMPTY, EMPTY, EMPTY],
            [EMPTY, EMPTY, NORMAL, NORMAL, NORMAL, NORMAL, EMPTY, EMPTY],
            [EMPTY, STRONG, STRONG, STRONG, STRONG, STRONG, STRONG, EMPTY],
            [WEAK, WEAK, WEAK, WEAK, WEAK, WEAK, WEAK, WEAK]
        ],
        
        // Pattern 2 - Wall
        [
            [WEAK, EMPTY, WEAK, EMPTY, WEAK, EMPTY, WEAK, EMPTY],
            [NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL],
            [STRONG, EMPTY, STRONG, EMPTY, STRONG, EMPTY, STRONG, EMPTY],
            [NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL]
        ]
    ];
    
    const patternIndex = (levelNumber - 1) % patterns.length;
    return patterns[patternIndex];
}

// ========== LEVEL MANAGEMENT ==========
export async function startLevel(levelNumber) {
    console.log(`🎯 Starting level ${levelNumber}...`);
    
    try {
        // Load level data
        const levelData = await loadLevel(levelNumber);
        
        // Clear existing tiles
        clearAllTiles();
        
        // Create new tile grid
        const tiles = createTileGrid(levelData);
        
        if (tiles.length === 0) {
            throw new Error('Level contains no tiles');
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
        return false;
    }
}

export function checkLevelComplete() {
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
        
        // Trigger level complete state (this will handle UI display)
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

export async function nextLevel() {
    const nextLevelNumber = gameState.currentLevel + 1;
    console.log(`➡️ Advancing to level ${nextLevelNumber}`);
    
    // Check if we have more levels (try up to level 20)
    if (nextLevelNumber > 20) {
        console.log('🎊 All levels completed!');
        return false;
    }
    
    const success = await startLevel(nextLevelNumber);
    
    if (success) {
        // Hide level complete message is now handled by UI controller
        console.log(`✅ Advanced to level ${nextLevelNumber}`);
        return true;
    } else {
        console.error(`❌ Failed to advance to level ${nextLevelNumber}`);
        return false;
    }
}

// ========== UTILITIES ==========
export function getCurrentLevel() {
    return gameState.currentLevel;
}

export function getLevelStats() {
    return { ...gameState.levelStats };
}

function updateLevelDisplay() {
    if (elements.levelDisplay) {
        elements.levelDisplay.textContent = `Level: ${gameState.currentLevel}`;
    }
}