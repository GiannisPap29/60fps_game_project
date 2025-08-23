/**
 * RENDERING AND UI UPDATES
 * Enhanced with tile system integration and level management
 */

import { gameState, elements, performanceData, fpsMeter, tileSystemData, levelSystemData, updatePerformanceMetrics } from './gameState.js';
import { 
    GAME_WIDTH, 
    BRICK_START_Y, 
    BRICK_WIDTH, 
    BRICK_HEIGHT, 
    BRICK_SPACING, 
    BRICK_ROW_SPACING, 
    BRICK_COLORS,
    FPS_DROP_THRESHOLD,
    FPS_WARNING_THRESHOLD,
    FPS_HISTORY_LENGTH,
    TILE_TYPES,
    BRICK_TILES
} from './constants.js';

// NEW: Import level system
import { createLevelManager } from './levels/levelManager.js';
import { getLevelById } from './levels/levelDesigns.js';
import { globalThemeEngine } from './tiles/themeEngine.js';
import { globalEffectManager } from './tiles/tileEffects.js';

// Initialize level manager (will be set during game initialization)
let levelManager = null;

/**
 * ENHANCED RENDERING - SMOOTH VISUALS WITH PERFORMANCE MONITORING
 */
export function updateTransforms() {
    const startTime = performance.now();
    
    // Ball with smooth sub-pixel positioning
    elements.ball.style.transform = 
        `translate3d(${(gameState.ball.x - gameState.ball.radius).toFixed(2)}px,${(gameState.ball.y - gameState.ball.radius).toFixed(2)}px,0)`;
    
    // Paddle
    elements.paddle.style.transform = 
        `translate3d(${gameState.paddle.x.toFixed(2)}px,${gameState.paddle.y}px,0)`;
    
    // Track rendering performance
    const renderTime = performance.now() - startTime;
    performanceData.tileRenderTime = renderTime;
}

/**
 * ENHANCED UI UPDATES WITH LEVEL SYSTEM
 */
export function updateUI() {
    // Original UI updates (preserved)
    if (performanceData.scoreChanged) {
        elements.score.textContent = `Score: ${gameState.score}`;
        performanceData.scoreChanged = false;
    }
    
    if (performanceData.livesChanged) {
        elements.lives.textContent = `Lives: ${gameState.lives}`;
        performanceData.livesChanged = false;
    }
    
    if (performanceData.levelChanged) {
        elements.level.textContent = `Level: ${gameState.level}`;
        performanceData.levelChanged = false;
    }
    
    // NEW: Enhanced UI updates for level system
    updateLevelSystemUI();
}

/**
 * NEW: Update level system UI elements
 */
function updateLevelSystemUI() {
    // Update current level info
    if (elements.currentLevel && gameState.currentLevelData) {
        elements.currentLevel.textContent = `${gameState.currentLevelData.name}`;
    }
    
    // Update current world info  
    if (elements.currentWorld) {
        elements.currentWorld.textContent = gameState.currentWorld.toUpperCase();
    }
    
    // Update level progress
    if (elements.levelProgress && levelManager) {
        const progress = levelManager.getLevelProgress();
        if (progress) {
            elements.levelProgress.textContent = `${progress.progress}% (${progress.bricksDestroyed}/${progress.totalBricks})`;
        }
    }
    
    // Update campaign stats
    if (elements.campaignStats && gameState.campaignActive) {
        const stats = gameState.campaignStats;
        elements.campaignStats.textContent = `Levels: ${stats.levelsCompleted} | Worlds: ${stats.worldsCompleted}`;
    }
}

/**
 * ENHANCED FPS DISPLAY WITH PERFORMANCE BREAKDOWN
 */
export function updateFPSDisplay(now) {
    performanceData.frameCount++;
    if (now - performanceData.lastFPSTime >= 1000) {
        performanceData.fps = Math.round(performanceData.frameCount * 1000 / (now - performanceData.lastFPSTime));
        performanceData.frameCount = 0;
        performanceData.lastFPSTime = now;
        
        // Track frame drops
        if (performanceData.fps < FPS_DROP_THRESHOLD) {
            fpsMeter.frameDrops++;
            fpsMeter.consecutiveDrops++;
            if (performanceData.fps < fpsMeter.worstFPS) {
                fpsMeter.worstFPS = performanceData.fps;
            }
        } else {
            if (fpsMeter.consecutiveDrops > fpsMeter.maxConsecutiveDrops) {
                fpsMeter.maxConsecutiveDrops = fpsMeter.consecutiveDrops;
            }
            fpsMeter.consecutiveDrops = 0;
        }
        
        fpsMeter.frameHistory.push(performanceData.fps);
        if (fpsMeter.frameHistory.length > FPS_HISTORY_LENGTH) {
            fpsMeter.frameHistory.shift();
        }
        
        // Enhanced FPS display with performance info
        const performanceInfo = getPerformanceDisplayString();
        elements.fps.textContent = `${performanceData.fps} FPS | ${performanceInfo}`;
        elements.fps.style.color = getFPSDisplayColor(performanceData.fps);
    }
}

/**
 * Get performance display string
 */
function getPerformanceDisplayString() {
    const drops = fpsMeter.frameDrops;
    const worst = fpsMeter.worstFPS;
    const bricks = performanceData.activeBricks || gameState.bricks.filter(b => b.alive).length;
    const effects = performanceData.activeEffects || tileSystemData.activeEffects.size;
    
    return `Drops: ${drops} | Worst: ${worst} | Bricks: ${bricks} | FX: ${effects}`;
}

/**
 * Get FPS display color based on performance
 */
function getFPSDisplayColor(fps) {
    if (fps >= 58) return '#0f0';           // Green - excellent
    if (fps >= FPS_WARNING_THRESHOLD) return '#ff0';  // Yellow - warning  
    return '#f00';                          // Red - poor
}

/**
 * TILE-BASED LEVEL CREATION (Enhanced createLevel)
 */
export async function createLevel() {
    console.log(`🔧 Creating tile-based level ${gameState.level}...`);
    
    try {
        // Initialize level manager if not already done
        if (!levelManager) {
            levelManager = createLevelManager(gameState, elements);
            levelSystemData.levelManager = levelManager; // Store reference
        }
        
        // Try to load level using tile system
        const levelData = await levelManager.loadLevel(gameState.level);
        
        if (levelData) {
            // Successfully loaded tile-based level
            gameState.currentLevelData = levelData;
            gameState.currentWorld = levelData.world;
            gameState.currentTheme = levelData.theme;
            
            console.log(`✅ Tile-based level "${levelData.name}" created successfully`);
            console.log(`🎨 Theme: ${levelData.theme} | World: ${levelData.world} | Difficulty: ${levelData.difficulty}`);
            
            // Update UI to reflect level change
            performanceData.levelChanged = true;
            
            return true;
        }
    } catch (error) {
        console.warn(`⚠️ Failed to create tile-based level ${gameState.level}:`, error);
        console.log(`🔄 Falling back to legacy level creation...`);
    }
    
    // Fallback to legacy level creation
    return createLegacyLevel();
}

/**
 * LEGACY LEVEL CREATION (Preserved as fallback)
 */
function createLegacyLevel() {
    console.log(`🔧 Creating legacy level ${gameState.level}...`);
    
    // Clear existing bricks (same as original)
    gameState.bricks.forEach(brick => {
        if (brick.element && brick.element.parentNode) {
            brick.element.parentNode.removeChild(brick.element);
        }
    });
    gameState.bricks.length = 0;

    // Original brick creation logic (preserved exactly)
    const colors = BRICK_COLORS;
    const brickWidth = BRICK_WIDTH;
    const brickHeight = BRICK_HEIGHT;
    const brickSpacing = BRICK_SPACING;
    const rowSpacing = BRICK_ROW_SPACING;
    
    // Calculate starting position to center bricks
    const totalWidth = gameState.brickCols * brickSpacing - 8;
    const startX = (GAME_WIDTH - totalWidth) / 2;
    
    for (let row = 0; row < gameState.brickRows; row++) {
        for (let col = 0; col < gameState.brickCols; col++) {
            const div = document.createElement('div');
            div.className = `brick ${colors[row % colors.length]}`;
            
            const x = startX + col * brickSpacing;
            const y = BRICK_START_Y + row * rowSpacing;
            
            div.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            elements.gameContainer.appendChild(div);
            
            gameState.bricks.push({ 
                x, y, 
                width: brickWidth, 
                height: brickHeight, 
                element: div, 
                alive: true,
                // Add basic tile compatibility
                type: TILE_TYPES.NORMAL,
                health: 1,
                maxHealth: 1
            });
        }
    }
    
    gameState.totalBricks = gameState.bricks.length;
    console.log(`🔦 Legacy level created with ${gameState.bricks.length} bricks`);
    
    return true;
}

/**
 * NEW: Level management integration functions
 */

/**
 * Initialize level system
 */
export async function initLevelSystem() {
    try {
        console.log('🎮 Initializing level system...');
        
        // Initialize level manager
        levelManager = createLevelManager(gameState, elements);
        levelSystemData.levelManager = levelManager;
        
        // Initialize theme engine if not already done
        if (!tileSystemData.themeEngine) {
            tileSystemData.themeEngine = globalThemeEngine;
        }
        
        // Initialize effect manager if not already done
        if (!tileSystemData.effectManager) {
            tileSystemData.effectManager = globalEffectManager;
        }
        
        console.log('✅ Level system initialized successfully');
        return true;
        
    } catch (error) {
        console.error('❌ Failed to initialize level system:', error);
        return false;
    }
}

/**
 * Update level system (called from main game loop)
 */
export function updateLevelSystem(deltaTime) {
    const startTime = performance.now();
    
    if (levelManager && gameState.isPlaying && !gameState.isPaused) {
        // Update level (moving tiles, timers, etc.)
        levelManager.updateLevel(deltaTime);
        
        // Check level completion
        if (levelManager.checkLevelComplete()) {
            // Level complete logic is handled by levelManager
            console.log('🏆 Level completed via tile system');
        }
    }
    
    // Update performance metrics
    const updateTime = performance.now() - startTime;
    performanceData.updateTime = updateTime;
}

/**
 * Handle level progression
 */
export async function progressToNextLevel() {
    if (!levelManager) {
        console.warn('⚠️ No level manager available for progression');
        return false;
    }
    
    try {
        const hasNextLevel = await levelManager.loadNextLevel();
        
        if (hasNextLevel) {
            // Update game state
            gameState.level++;
            gameState.isPlaying = false;
            performanceData.levelChanged = true;
            
            // Show ready message
            elements.message.textContent = 'Press SPACE to start next level';
            elements.message.style.display = 'block';
            
            console.log(`⏭️ Progressed to level ${gameState.level}`);
            return true;
        } else {
            // No more levels - campaign complete or world complete
            console.log('🎉 No more levels available - progression complete!');
            elements.message.textContent = 'Congratulations! All levels complete!';
            elements.message.style.display = 'block';
            return false;
        }
        
    } catch (error) {
        console.error('❌ Failed to progress to next level:', error);
        return false;
    }
}

/**
 * Restart current level
 */
export async function restartCurrentLevel() {
    if (!levelManager) {
        console.warn('⚠️ No level manager available for restart');
        return createLevel(); // Fallback to basic creation
    }
    
    try {
        await levelManager.restartLevel();
        
        // Reset game state
        gameState.isPlaying = false;
        gameState.isPaused = false;
        
        // Show ready message
        elements.message.textContent = 'Press SPACE to start';
        elements.message.style.display = 'block';
        
        console.log(`🔄 Level ${gameState.level} restarted`);
        return true;
        
    } catch (error) {
        console.error('❌ Failed to restart level:', error);
        return createLevel(); // Fallback
    }
}

/**
 * Skip to specific level (debug function)
 */
export async function skipToLevel(levelId) {
    if (!levelManager) {
        console.warn('⚠️ No level manager available for level skip');
        return false;
    }
    
    try {
        const success = await levelManager.skipToLevel(levelId);
        
        if (success) {
            gameState.level = levelId;
            performanceData.levelChanged = true;
            console.log(`⏩ Skipped to level ${levelId}`);
        }
        
        return success;
        
    } catch (error) {
        console.error(`❌ Failed to skip to level ${levelId}:`, error);
        return false;
    }
}

/**
 * Get current level manager (for external access)
 */
export function getLevelManager() {
    return levelManager;
}

/**
 * Check if tile system is available
 */
export function isTileSystemAvailable() {
    return levelManager !== null && tileSystemData.themeEngine !== null;
}

/**
 * Force performance mode (reduces effects for better FPS)
 */
export function setPerformanceMode(mode) {
    performanceData.performanceMode = mode;
    
    switch (mode) {
        case 'performance':
            performanceData.reducedEffects = true;
            performanceData.skipNonEssentialUpdates = true;
            if (tileSystemData.effectManager) {
                // Reduce effect complexity
                console.log('⚡ Performance mode enabled - reducing effects');
            }
            break;
            
        case 'quality':
            performanceData.reducedEffects = false;
            performanceData.skipNonEssentialUpdates = false;
            console.log('✨ Quality mode enabled - full effects');
            break;
            
        default: // 'normal'
            performanceData.reducedEffects = false;
            performanceData.skipNonEssentialUpdates = false;
            console.log('⚖️ Normal mode enabled - balanced performance');
            break;
    }
}

/**
 * Get rendering performance stats
 */
export function getRenderingStats() {
    return {
        fps: performanceData.fps,
        renderTime: performanceData.tileRenderTime,
        updateTime: performanceData.updateTime,
        activeBricks: performanceData.activeBricks,
        activeEffects: performanceData.activeEffects,
        performanceMode: performanceData.performanceMode,
        tileSystemEnabled: isTileSystemAvailable()
    };
}