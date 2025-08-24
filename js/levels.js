/**
 * LEVELS.JS - Level Management System
 * Handles level progression, loading, and management
 */

import { TILE_TYPES, LEVEL_CONFIG, SCORING } from './constants.js';
import { gameState, elements, levelComplete, addScore } from './gameState.js';
import { createTileGrid, clearAllTiles, isLevelComplete, validateLevelData } from './tiles.js';

// ========== LEVEL DATA CACHE ==========
const levelCache = new Map();
let maxLoadedLevel = 0;

// ========== LEVEL LOADING ==========
export async function loadLevel(levelNumber) {
    console.log(`📁 Loading level ${levelNumber}...`);
    
    try {
        // Check cache first
        if (levelCache.has(levelNumber)) {
            console.log(`📋 Level ${levelNumber} loaded from cache`);
            return levelCache.get(levelNumber);
        }
        
        // Try to load from external file
        const levelData = await loadLevelFromFile(levelNumber);
        
        if (levelData) {
            // Validate level data
            if (!validateLevelData(levelData)) {
                throw new Error(`Invalid level data for level ${levelNumber}`);
            }
            
            // Cache the level
            levelCache.set(levelNumber, levelData);
            maxLoadedLevel = Math.max(maxLoadedLevel, levelNumber);
            
            console.log(`✅ Level ${levelNumber} loaded successfully`);
            return levelData;
        } else {
            // Generate fallback level if file doesn't exist
            console.log(`⚠️ Level file not found, generating fallback level ${levelNumber}`);
            const fallbackData = generateFallbackLevel(levelNumber);
            levelCache.set(levelNumber, fallbackData);
            return fallbackData;
        }
        
    } catch (error) {
        console.error(`❌ Error loading level ${levelNumber}:`, error);
        
        // Generate emergency fallback level
        const fallbackData = generateFallbackLevel(levelNumber);
        levelCache.set(levelNumber, fallbackData);
        return fallbackData;
    }
}

async function loadLevelFromFile(levelNumber) {
    try {
        const levelFileName = `level-${levelNumber.toString().padStart(2, '0')}.js`;
        console.log(`📄 Attempting to load: /levels/${levelFileName}`);
        
        const response = await fetch(`/levels/${levelFileName}`);
        
        if (!response.ok) {
            console.log(`📄 Level file not found: ${levelFileName} (${response.status})`);
            return null;
        }
        
        const moduleText = await response.text();
        console.log(`📄 Level file loaded, size: ${moduleText.length} bytes`);
        
        // More robust parsing - try multiple approaches
        let levelData = null;
        
        // Approach 1: Simple regex extraction
        const levelDataMatch = moduleText.match(/export\s+const\s+levelData\s*=\s*(\[[\s\S]*?\]);/);
        
        if (levelDataMatch) {
            const levelDataString = levelDataMatch[1];
            console.log(`📊 Extracted level data: ${levelDataString.substring(0, 100)}...`);
            
            try {
                // Safe eval in controlled environment
                levelData = Function('"use strict"; return (' + levelDataString + ')')();
                console.log(`✅ Level data parsed successfully: ${levelData.length} rows`);
                return levelData;
            } catch (evalError) {
                console.error(`❌ Failed to parse level data:`, evalError);
            }
        }
        
        // Approach 2: Try to extract manually if regex fails
        console.log(`⚠️ Regex extraction failed, trying manual extraction`);
        const lines = moduleText.split('\n');
        const dataStartLine = lines.findIndex(line => line.includes('levelData'));
        
        if (dataStartLine !== -1) {
            console.log(`📊 Found levelData at line ${dataStartLine + 1}`);
            // For now, fall back to generated level
            return null;
        }
        
        return null;
        
    } catch (error) {
        console.log(`📄 Could not load level file for level ${levelNumber}:`, error);
        return null;
    }
}

// ========== LEVEL GENERATION ==========
function generateFallbackLevel(levelNumber) {
    console.log(`🔧 Generating fallback level ${levelNumber}...`);
    
    const { EMPTY, WEAK, NORMAL, STRONG } = TILE_TYPES;
    
    // Simple level generation based on level number
    const difficulty = Math.min(levelNumber, 10); // Cap difficulty scaling
    
    // Start with a basic pattern
    let levelData;
    
    switch (levelNumber % 5) {
        case 1: // Simple rows
            levelData = [
                [WEAK, WEAK, WEAK, WEAK, WEAK, WEAK, WEAK, WEAK],
                [EMPTY, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, EMPTY],
                [EMPTY, EMPTY, STRONG, STRONG, STRONG, STRONG, EMPTY, EMPTY]
            ];
            break;
            
        case 2: // Pyramid
            levelData = [
                [EMPTY, EMPTY, EMPTY, WEAK, WEAK, EMPTY, EMPTY, EMPTY],
                [EMPTY, EMPTY, NORMAL, NORMAL, NORMAL, NORMAL, EMPTY, EMPTY],
                [EMPTY, STRONG, STRONG, STRONG, STRONG, STRONG, STRONG, EMPTY],
                [WEAK, WEAK, WEAK, WEAK, WEAK, WEAK, WEAK, WEAK]
            ];
            break;
            
        case 3: // Wall pattern
            levelData = [
                [WEAK, EMPTY, WEAK, EMPTY, WEAK, EMPTY, WEAK, EMPTY],
                [NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL],
                [STRONG, EMPTY, STRONG, EMPTY, STRONG, EMPTY, STRONG, EMPTY],
                [NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL, NORMAL]
            ];
            break;
            
        case 4: // Diamond
            levelData = [
                [EMPTY, EMPTY, EMPTY, WEAK, WEAK, EMPTY, EMPTY, EMPTY],
                [EMPTY, EMPTY, NORMAL, STRONG, STRONG, NORMAL, EMPTY, EMPTY],
                [EMPTY, WEAK, STRONG, STRONG, STRONG, STRONG, WEAK, EMPTY],
                [EMPTY, EMPTY, NORMAL, STRONG, STRONG, NORMAL, EMPTY, EMPTY],
                [EMPTY, EMPTY, EMPTY, WEAK, WEAK, EMPTY, EMPTY, EMPTY]
            ];
            break;
            
        default: // Full grid
            levelData = [
                [WEAK, WEAK, NORMAL, NORMAL, STRONG, STRONG, NORMAL, WEAK],
                [WEAK, NORMAL, NORMAL, STRONG, STRONG, STRONG, NORMAL, WEAK],
                [NORMAL, NORMAL, STRONG, STRONG, STRONG, STRONG, NORMAL, NORMAL],
                [NORMAL, STRONG, STRONG, STRONG, STRONG, STRONG, STRONG, NORMAL]
            ];
            break;
    }
    
    // Add more tiles for higher levels
    if (difficulty >= 5) {
        const extraRow = [WEAK, NORMAL, WEAK, NORMAL, WEAK, NORMAL, WEAK, NORMAL];
        levelData.unshift(extraRow);
    }
    
    console.log(`✅ Generated fallback level ${levelNumber} with pattern ${levelNumber % 5}`);
    return levelData;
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
        
        // Update UI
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
        const timeTaken = gameState.levelStats.endTime - gameState.levelStats.startTime;
        console.log(`⏱️ Level completed in ${Math.round(timeTaken / 1000)} seconds`);
        
        // Trigger level complete state
        levelComplete();
        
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
    
    // Time bonus (faster completion = more points)
    const timeTaken = gameState.levelStats.endTime - gameState.levelStats.startTime;
    const timeBonus = Math.max(0, 30000 - timeTaken); // Bonus for completing under 30 seconds
    bonus += Math.floor(timeBonus / 1000) * 10; // 10 points per second saved
    
    return bonus;
}

export async function nextLevel() {
    const nextLevelNumber = gameState.currentLevel + 1;
    console.log(`➡️ Advancing to level ${nextLevelNumber}`);
    
    const success = await startLevel(nextLevelNumber);
    
    if (success) {
        // Hide level complete message
        if (elements.levelCompleteMsg) {
            elements.levelCompleteMsg.style.display = 'none';
        }
        
        return true;
    } else {
        console.error(`❌ Failed to advance to level ${nextLevelNumber}`);
        return false;
    }
}

// ========== LEVEL UTILITIES ==========
export function getCurrentLevel() {
    return gameState.currentLevel;
}

export function getLevelStats() {
    return { ...gameState.levelStats };
}

export function getMaxAvailableLevel() {
    return Math.max(maxLoadedLevel, 10); // At least 10 levels with fallbacks
}

export function isValidLevelNumber(levelNumber) {
    return Number.isInteger(levelNumber) && levelNumber >= 1;
}

// ========== UI UPDATES ==========
function updateLevelDisplay() {
    if (elements.levelDisplay) {
        elements.levelDisplay.textContent = `Level: ${gameState.currentLevel}`;
    }
}

// ========== LEVEL PREVIEW ==========
export function preloadLevels(count = 5) {
    console.log(`📋 Preloading ${count} levels...`);
    
    const promises = [];
    for (let i = 1; i <= count; i++) {
        promises.push(loadLevel(i));
    }
    
    return Promise.allSettled(promises).then(results => {
        const loaded = results.filter(r => r.status === 'fulfilled').length;
        console.log(`📋 Preloaded ${loaded}/${count} levels`);
        return loaded;
    });
}

// ========== DEBUG FUNCTIONS ==========
export function getLevelDebugInfo() {
    return {
        currentLevel: gameState.currentLevel,
        cachedLevels: Array.from(levelCache.keys()).sort((a, b) => a - b),
        maxLoadedLevel: maxLoadedLevel,
        levelStats: gameState.levelStats,
        activeTiles: gameState.activeBricks,
        totalTiles: gameState.totalBricks
    };
}

export function clearLevelCache() {
    levelCache.clear();
    maxLoadedLevel = 0;
    console.log('🗑️ Level cache cleared');
}

// ========== LEVEL RESTART ==========
export async function restartCurrentLevel() {
    console.log(`🔄 Restarting level ${gameState.currentLevel}...`);
    
    const currentLevelNumber = gameState.currentLevel;
    const success = await startLevel(currentLevelNumber);
    
    if (success) {
        console.log(`✅ Level ${currentLevelNumber} restarted`);
        return true;
    } else {
        console.error(`❌ Failed to restart level ${currentLevelNumber}`);
        return false;
    }
}