/**
 * MAIN GAME LOOP AND INITIALIZATION
 * Complete integration with tile system, level management, and campaign progression
 */

import { 
    gameState, 
    elements, 
    performanceData, 
    tileSystemData,
    levelSystemData,
    initElements,
    resetGameState,
    saveGameState,
    loadGameState,
    updatePerformanceMetrics
} from './gameState.js';

import { 
    GAME_WIDTH, 
    GAME_HEIGHT, 
    INITIAL_LIVES,
    INITIAL_BRICK_ROWS,
    BALL_INITIAL_SPEED_X,
    BALL_INITIAL_SPEED_Y,
    PADDLE_WIDTH,
    LEVEL_SPEED_MULTIPLIER,
    POINTS_PER_BRICK,
    MAX_BRICK_ROWS,
    MESSAGE_FADE_DURATION,
    KEYS,
    STEP,
    MAX_FRAME_SKIP,
    TILE_TYPES
} from './constants.js';

import { 
    checkBrickCollisions, 
    checkPaddleCollision, 
    checkWallCollisions,
    updateBallPhysics,
    updatePaddlePhysics,
    updateTilePhysics,
    getPhysicsStats
} from './physics.js';

import { 
    updateTransforms, 
    updateUI, 
    updateFPSDisplay,
    createLevel,
    initLevelSystem,
    updateLevelSystem,
    progressToNextLevel,
    restartCurrentLevel,
    getLevelManager,
    isTileSystemAvailable,
    setPerformanceMode
} from './rendering.js';

// NEW: Import tile and level systems
import { globalThemeEngine } from './tiles/themeEngine.js';
import { globalEffectManager, preloadEffectClasses } from './tiles/tileEffects.js';
import { globalWorldManager } from './levels/worldData.js';
import { globalCampaignManager } from './levels/campaignFlow.js';

// Game initialization state
let gameInitialized = false;
let systemsReady = false;

/**
 * ENHANCED INITIALIZATION WITH TILE SYSTEM
 */
async function init() {
    console.log('🚀 Initializing enhanced Arkanoid with tile system...');
    
    // Initialize DOM elements first
    if (!initElements()) return;
    
    // Initialize core systems
    await initializeCoreSystems();
    
    // Setup input handling (preserved original)
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', e => gameState.keys.delete(e.code));
    
    // Initialize game content
    await initializeGameContent();
    
    // Load saved game state if available
    loadGameState();
    
    console.log('✅ Enhanced Arkanoid initialized successfully');
    console.log('🎮 Systems Status:', getSystemStatus());
    
    gameInitialized = true;
}

/**
 * NEW: Initialize core systems
 */
async function initializeCoreSystems() {
    console.log('⚙️ Initializing core systems...');
    
    try {
        // Initialize theme engine
        tileSystemData.themeEngine = globalThemeEngine;
        
        // Initialize effect manager
        tileSystemData.effectManager = globalEffectManager;
        preloadEffectClasses(); // Preload CSS for performance
        
        // Initialize world manager
        levelSystemData.worldManager = globalWorldManager;
        
        // Initialize campaign manager
        levelSystemData.campaignManager = globalCampaignManager;
        
        // Initialize level system
        const levelSystemInitialized = await initLevelSystem();
        
        systemsReady = levelSystemInitialized;
        
        console.log('✅ Core systems initialized');
        
    } catch (error) {
        console.error('❌ Failed to initialize core systems:', error);
        console.log('🔄 Continuing with legacy systems...');
        systemsReady = false;
    }
}

/**
 * NEW: Initialize game content
 */
async function initializeGameContent() {
    console.log('🎮 Initializing game content...');
    
    try {
        // Create initial level (will use tile system if available)
        await createLevel();
        
        // Update initial UI
        updateTransforms();
        updateUI();
        
        // Set initial game message
        elements.message.textContent = 'Press SPACE to start';
        elements.message.style.display = 'block';
        
        console.log('✅ Game content initialized');
        
    } catch (error) {
        console.error('❌ Failed to initialize game content:', error);
        
        // Fallback to basic initialization
        resetGameState();
        elements.message.textContent = 'Press SPACE to start (Basic Mode)';
        elements.message.style.display = 'block';
    }
}

/**
 * ENHANCED INPUT HANDLING WITH TILE SYSTEM INTEGRATION
 */
function handleKeyDown(e) {
    gameState.keys.add(e.code);
    
    // Space - Start/Pause/Resume/Continue
    if (e.code === KEYS.SPACE) {
        e.preventDefault();
        handleSpaceKey();
    }
    
    // Escape - Pause toggle
    if (e.code === KEYS.ESCAPE && gameState.isPlaying) {
        e.preventDefault();
        handleEscapeKey();
    }
    
    // Menu navigation when paused
    if (gameState.isPaused) {
        handlePauseMenuNavigation(e);
    }
    
    // Debug keys (only in development)
    if (e.code === 'KeyN' && e.ctrlKey) {
        // Ctrl+N - Next level (debug)
        e.preventDefault();
        debugNextLevel();
    }
    
    if (e.code === 'KeyR' && e.ctrlKey) {
        // Ctrl+R - Restart level (debug)
        e.preventDefault();
        debugRestartLevel();
    }
    
    // Prevent default for game controls
    if (e.code.includes('Arrow') || e.code === KEYS.KEY_A || e.code === KEYS.KEY_D) {
        e.preventDefault();
    }
}

/**
 * NEW: Enhanced space key handling
 */
function handleSpaceKey() {
    if (!gameState.isPlaying && !gameState.isPaused) {
        // Game not started
        if (gameState.lives <= 0) {
            // Game over - restart completely
            restartGame();
        } else {
            // Start game
            startGame();
        }
    } else if (gameState.isPlaying && !gameState.isPaused) {
        // Game running - pause
        pauseGame();
    } else if (gameState.isPaused) {
        // Game paused - resume
        resumeGame();
    }
}

/**
 * NEW: Enhanced escape key handling
 */
function handleEscapeKey() {
    if (gameState.isPaused) {
        resumeGame();
    } else {
        pauseGame();
    }
}

/**
 * ENHANCED GAME STATE MANAGEMENT
 */
function startGame() {
    console.log('🎯 Starting enhanced game...');
    
    gameState.isPlaying = true;
    gameState.isPaused = false;
    
    // Enhanced message fade
    elements.message.classList.add('hiding');
    setTimeout(() => {
        elements.message.style.display = 'none';
        elements.message.classList.remove('hiding');
    }, MESSAGE_FADE_DURATION);
    
    elements.pauseMenu.style.display = 'none';
    
    // Notify level manager
    const levelManager = getLevelManager();
    if (levelManager) {
        levelManager.resumeLevel();
    }
    
    // Start campaign if not already active
    if (systemsReady && !gameState.campaignActive) {
        startCampaign();
    }
}

function pauseGame() {
    console.log('⏸️ Pausing enhanced game...');
    
    gameState.isPaused = true;
    elements.pauseMenu.style.display = 'block';
    updatePauseMenu();
    
    // Notify level manager
    const levelManager = getLevelManager();
    if (levelManager) {
        levelManager.pauseLevel();
    }
    
    // Pause effects
    if (tileSystemData.effectManager) {
        tileSystemData.effectManager.pauseEffects();
    }
}

function resumeGame() {
    console.log('▶️ Resuming enhanced game...');
    
    gameState.isPaused = false;
    elements.pauseMenu.style.display = 'none';
    
    // Notify level manager
    const levelManager = getLevelManager();
    if (levelManager) {
        levelManager.resumeLevel();
    }
    
    // Resume effects
    if (tileSystemData.effectManager) {
        tileSystemData.effectManager.resumeEffects();
    }
}

function restartGame() {
    console.log('🔄 Restarting enhanced game...');
    
    // Reset core game state
    resetGameState();
    
    // Reset performance tracking
    performanceData.scoreChanged = true;
    performanceData.livesChanged = true;
    performanceData.levelChanged = true;
    
    // Restart campaign if available
    if (systemsReady && levelSystemData.campaignManager) {
        levelSystemData.campaignManager.startNewCampaign();
        gameState.campaignActive = true;
    }
    
    // Recreate level
    createLevel().then(() => {
        elements.message.textContent = 'Press SPACE to start';
        elements.message.style.display = 'block';
        elements.pauseMenu.style.display = 'none';
    }).catch(error => {
        console.error('Failed to recreate level:', error);
        elements.message.textContent = 'Press SPACE to start (Basic Mode)';
        elements.message.style.display = 'block';
    });
}

/**
 * NEW: Campaign management
 */
function startCampaign() {
    if (levelSystemData.campaignManager) {
        levelSystemData.campaignManager.continueCampaign();
        gameState.campaignActive = true;
        console.log('📖 Campaign started/continued');
    }
}

/**
 * PAUSE MENU MANAGEMENT (Enhanced)
 */
function handlePauseMenuNavigation(e) {
    if (e.code === KEYS.ARROW_UP) {
        e.preventDefault();
        gameState.selectedMenuItem = Math.max(0, gameState.selectedMenuItem - 1);
        updatePauseMenu();
    } else if (e.code === KEYS.ARROW_DOWN) {
        e.preventDefault();
        gameState.selectedMenuItem = Math.min(1, gameState.selectedMenuItem + 1);
        updatePauseMenu();
    } else if (e.code === KEYS.ENTER) {
        e.preventDefault();
        executePauseMenuAction();
    }
}

function updatePauseMenu() {
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach((item, index) => {
        item.classList.toggle('selected', index === gameState.selectedMenuItem);
    });
}

function executePauseMenuAction() {
    const menuItems = document.querySelectorAll('.menu-item');
    const action = menuItems[gameState.selectedMenuItem].getAttribute('data-action');
    
    if (action === 'continue') {
        resumeGame();
    } else if (action === 'restart') {
        restartCurrentLevel().then(() => {
            resumeGame();
        });
    }
}

/**
 * ENHANCED UPDATE - TILE SYSTEM INTEGRATION
 */
function update(dt) {
    if (!gameState.isPlaying || gameState.isPaused) return;
    
    const updateStartTime = performance.now();
    const dtSeconds = dt / 1000;
    
    // Update physics systems
    updatePaddlePhysics(dtSeconds);
    updateBallPhysics(dtSeconds);
    
    // NEW: Update tile physics (moving tiles, regeneration, etc.)
    if (systemsReady) {
        updateTilePhysics(dt);
    }
    
    // Wall collisions with enhanced feedback
    const ballLost = checkWallCollisions();
    
    // Handle ball lost
    if (ballLost) {
        handleBallLost();
        return;
    }
    
    // Enhanced paddle collision
    checkPaddleCollision();
    
    // Enhanced brick collision with tile behaviors
    const scoreChanged = checkBrickCollisions();
    if (scoreChanged) {
        performanceData.scoreChanged = true;
    }
    
    // NEW: Update level system
    if (systemsReady) {
        updateLevelSystem(dt);
        
        // Check for level progression
        checkLevelProgression();
    } else {
        // Legacy level completion check
        checkLegacyLevelComplete();
    }
    
    // Track performance
    const updateTime = performance.now() - updateStartTime;
    updatePerformanceMetrics(updateTime, 0, updateTime, 0);
}

/**
 * NEW: Enhanced ball lost handling
 */
function handleBallLost() {
    gameState.lives--;
    performanceData.livesChanged = true;
    
    // Notify level manager
    const levelManager = getLevelManager();
    if (levelManager) {
        levelManager.onLifeLost();
    }
    
    // Update campaign statistics
    if (gameState.campaignActive && levelSystemData.campaignManager) {
        // Campaign manager will track this via level statistics
    }
    
    if (gameState.lives <= 0) {
        // Game over
        gameState.isPlaying = false;
        
        // Save final state
        saveGameState();
        
        elements.message.textContent = 'GAME OVER! Press SPACE to restart';
        elements.message.style.display = 'block';
        
        console.log('💀 Game Over - Final Score:', gameState.score);
        
    } else {
        // Reset ball position for next life
        resetBallForNewLife();
        
        elements.message.textContent = `Life Lost! ${gameState.lives} remaining - Press SPACE to continue`;
        elements.message.style.display = 'block';
        
        // Pause briefly to show message
        gameState.isPlaying = false;
        setTimeout(() => {
            if (gameState.lives > 0) {
                elements.message.style.display = 'none';
                gameState.isPlaying = true;
            }
        }, 2000);
    }
}

/**
 * NEW: Reset ball for new life
 */
function resetBallForNewLife() {
    gameState.ball.x = GAME_WIDTH / 2;
    gameState.ball.y = GAME_HEIGHT / 2;
    gameState.ball.vx = BALL_INITIAL_SPEED_X * (Math.random() > 0.5 ? 1 : -1);
    gameState.ball.vy = BALL_INITIAL_SPEED_Y;
    gameState.paddle.x = (GAME_WIDTH - PADDLE_WIDTH) / 2;
}

/**
 * NEW: Check level progression with tile system
 */
function checkLevelProgression() {
    const levelManager = getLevelManager();
    if (levelManager) {
        // Level manager handles completion checking internally
        // This is called from updateLevelSystem
        return;
    }
    
    // Fallback to legacy completion check
    checkLegacyLevelComplete();
}

/**
 * Legacy level completion check (preserved)
 */
function checkLegacyLevelComplete() {
    if (!gameState.bricks.some(b => b.alive)) {
        // Level complete
        gameState.level++;
        performanceData.levelChanged = true;
        gameState.brickRows = Math.min(MAX_BRICK_ROWS, gameState.brickRows + 1);
        
        // Speed up ball slightly
        gameState.ball.vx *= LEVEL_SPEED_MULTIPLIER;
        gameState.ball.vy *= LEVEL_SPEED_MULTIPLIER;
        
        // Create next level
        createLevel().then(() => {
            resetBallForNewLife();
            elements.message.textContent = 'Level Complete! Press SPACE for next level';
            elements.message.style.display = 'block';
            gameState.isPlaying = false;
        });
        
        console.log(`🏆 Legacy level ${gameState.level - 1} completed`);
    }
}

/**
 * ENHANCED MAIN GAME LOOP - MAINTAINED 60 FPS WITH TILE SYSTEM
 */
function frame(now) {
    const frameTime = now - performanceData.lastTime;
    performanceData.lastTime = now;
    performanceData.accumulator += frameTime;
    
    let updateCount = 0;
    while (performanceData.accumulator >= STEP && updateCount < MAX_FRAME_SKIP) {
        update(STEP);
        performanceData.accumulator -= STEP;
        updateCount++;
    }
    
    if (performanceData.accumulator >= STEP * MAX_FRAME_SKIP) {
        performanceData.accumulator = STEP;
    }
    
    // Rendering updates
    const renderStartTime = performance.now();
    
    updateTransforms();
    updateUI();
    updateFPSDisplay(now);
    
    const renderTime = performance.now() - renderStartTime;
    
    // Check for performance issues and adjust accordingly
    if (frameTime > 20) { // Frame took longer than 20ms (50fps)
        handlePerformanceIssues();
    }
    
    // Auto-save periodically
    if (now - (gameState.lastAutoSave || 0) > 30000) { // Every 30 seconds
        saveGameState();
        gameState.lastAutoSave = now;
    }
    
    performanceData.rafId = requestAnimationFrame(frame);
}

/**
 * NEW: Handle performance issues
 */
function handlePerformanceIssues() {
    console.warn('⚠️ Performance issue detected - optimizing...');
    
    // Reduce effects if tile system is active
    if (systemsReady && tileSystemData.effectManager) {
        setPerformanceMode('performance');
    }
    
    // Reduce update frequency for non-critical systems
    performanceData.skipNonEssentialUpdates = true;
    
    setTimeout(() => {
        performanceData.skipNonEssentialUpdates = false;
    }, 5000); // Reset after 5 seconds
}

/**
 * DEBUG FUNCTIONS
 */
function debugNextLevel() {
    if (systemsReady) {
        progressToNextLevel();
    } else {
        // Legacy progression
        gameState.level++;
        createLevel();
    }
    console.log(`🐛 Debug: Skipped to level ${gameState.level}`);
}

function debugRestartLevel() {
    if (systemsReady) {
        restartCurrentLevel();
    } else {
        // Legacy restart
        createLevel();
    }
    console.log(`🐛 Debug: Restarted level ${gameState.level}`);
}

/**
 * NEW: Get system status for debugging
 */
function getSystemStatus() {
    return {
        gameInitialized,
        systemsReady,
        tileSystemAvailable: isTileSystemAvailable(),
        themeEngine: tileSystemData.themeEngine !== null,
        effectManager: tileSystemData.effectManager !== null,
        levelManager: levelSystemData.levelManager !== null,
        worldManager: levelSystemData.worldManager !== null,
        campaignManager: levelSystemData.campaignManager !== null,
        campaignActive: gameState.campaignActive,
        currentWorld: gameState.currentWorld,
        currentTheme: gameState.currentTheme,
        physicsStats: getPhysicsStats()
    };
}

/**
 * NEW: Cleanup on page unload
 */
function cleanup() {
    // Save game state
    saveGameState();
    
    // Cancel animation frame
    if (performanceData.rafId) {
        cancelAnimationFrame(performanceData.rafId);
    }
    
    // Clear effects
    if (tileSystemData.effectManager) {
        tileSystemData.effectManager.clearAllEffects();
    }
    
    console.log('🧹 Game cleanup completed');
}

/**
 * START ENHANCED GAME
 */
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🌟 Enhanced Arkanoid loading...');
    
    try {
        // Initialize game
        await init();
        
        // Start main loop
        performanceData.rafId = requestAnimationFrame(frame);
        
        // Setup cleanup
        window.addEventListener('beforeunload', cleanup);
        
        console.log('🎯 ENHANCED ARKANOID READY!');
        console.log('📋 Controls:');
        console.log('   SPACE = Start/Pause | ESC = Menu');
        console.log('   Arrow Keys/A/D = Paddle control');
        console.log('   Ctrl+N = Next Level (debug) | Ctrl+R = Restart Level (debug)');
        console.log('🎮 System Status:', getSystemStatus());
        
    } catch (error) {
        console.error('❌ Failed to start Enhanced Arkanoid:', error);
        console.log('🔄 Falling back to basic game...');
        
        // Fallback initialization
        if (initElements()) {
            document.addEventListener('keydown', handleKeyDown);
            document.addEventListener('keyup', e => gameState.keys.delete(e.code));
            resetGameState();
            createLevel();
            performanceData.rafId = requestAnimationFrame(frame);
        }
    }
});

// Export for external access (debugging, etc.)
window.gameState = gameState;
window.getSystemStatus = getSystemStatus;
window.debugNextLevel = debugNextLevel;
window.debugRestartLevel = debugRestartLevel;