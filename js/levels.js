/**
 * LEVELS.JS - Level Management (FIXED)
 * Only loads specific level files, no random generation
 */

import { TILE_TYPES, SCORING } from './constants.js';
import { gameState, elements, levelComplete, addScore } from './gameState.js';
import { createTileGrid, clearAllTiles, isLevelComplete, validateLevelData } from './tiles.js';

// ========== LEVEL LOADING ==========
export async function loadLevel(levelNumber) {
    console.log(`📄 Loading level ${levelNumber}...`);
    
    try {
        // Only load from files - no generated levels
        const levelFileName = `levels/level-${levelNumber.toString().padStart(2, '0')}.js`;
        const response = await fetch(levelFileName);
        
        if (!response.ok) {
            throw new Error(`Level file not found: ${levelFileName}`);
        }
        
        const moduleText = await response.text();
        
        // Extract levelData array
        const levelDataMatch = moduleText.match(/export\s+const\s+levelData\s*=\s*(\[[\s\S]*?\]);/);
        
        if (!levelDataMatch) {
            throw new Error(`Could not find levelData in ${levelFileName}`);
        }
        
        const levelDataString = levelDataMatch[1];
        const levelData = Function('"use strict"; return (' + levelDataString + ')')();
        
        if (!validateLevelData(levelData)) {
            throw new Error(`Invalid level data in ${levelFileName}`);
        }
        
        console.log(`✅ Level ${levelNumber} loaded from file`);
        return levelData;
        
    } catch (error) {
        console.error(`❌ Failed to load level ${levelNumber}:`, error);
        throw error; // Re-throw so caller knows it failed
    }
}

// ========== LEVEL MANAGEMENT (WITH DEBUG) ==========
export async function startLevel(levelNumber) {
    console.log(`🎯 STARTLEVEL: Starting level ${levelNumber}...`);
    
    try {
        // Load level data (only from files)
        console.log(`📄 STARTLEVEL: Loading level data for ${levelNumber}`);
        const levelData = await loadLevel(levelNumber);
        console.log(`📄 STARTLEVEL: Level data loaded:`, levelData);
        
        // Clear existing tiles
        console.log(`🧹 STARTLEVEL: Clearing existing tiles`);
        clearAllTiles();
        
        // Create new tile grid
        console.log(`🧱 STARTLEVEL: Creating tile grid`);
        const tiles = createTileGrid(levelData);
        console.log(`🧱 STARTLEVEL: Created ${tiles.length} tiles`);
        
        if (tiles.length === 0) {
            throw new Error('Failed to create tiles from level data');
        }
        
        // Update game state
        console.log(`🎮 STARTLEVEL: Updating game state to level ${levelNumber}`);
        gameState.currentLevel = levelNumber;
        gameState.levelStats.startTime = Date.now();
        gameState.levelStats.livesLost = 0;
        gameState.levelStats.perfect = false;
        
        // Update UI display
        console.log(`🖥️ STARTLEVEL: Updating level display`);
        updateLevelDisplay();
        
        console.log(`✅ STARTLEVEL: Level ${levelNumber} started with ${tiles.length} tiles`);
        return true;
        
    } catch (error) {
        console.error(`❌ STARTLEVEL: Failed to start level ${levelNumber}:`, error);
        return false;
    }
}

// ========== LEVEL COMPLETION CHECK ==========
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

// ========== LEVEL PROGRESSION (WITH DEBUG) ==========
export async function nextLevel() {
    const nextLevelNumber = gameState.currentLevel + 1;
    console.log(`➡️ NEXTLEVEL: Advancing from ${gameState.currentLevel} to ${nextLevelNumber}`);
    
    // IMPORTANT: Change state to prevent immediate re-completion
    console.log(`🔄 NEXTLEVEL: Changing state from ${gameState.currentState} to loading`);
    gameState.currentState = 'loading';
    
    try {
        console.log(`🎯 NEXTLEVEL: Calling startLevel(${nextLevelNumber})`);
        const success = await startLevel(nextLevelNumber);
        
        if (success) {
            // Set state to playing AFTER level is loaded
            console.log(`✅ NEXTLEVEL: Level ${nextLevelNumber} loaded successfully, setting state to playing`);
            gameState.currentState = 'playing';
            console.log(`✅ Advanced to level ${nextLevelNumber}`);
            return true;
        } else {
            throw new Error('startLevel returned false');
        }
    } catch (error) {
        console.log(`❌ NEXTLEVEL: Error advancing to level ${nextLevelNumber}:`, error);
        console.log(`🎊 No more levels! Game completed after level ${gameState.currentLevel}`);
        // Trigger game completion
        gameState.currentState = 'gameOver';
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