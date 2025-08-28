/**
 * GAME.JS - Optimized Game Controller
 * Integrated with preloader for instant startup and zero frame drops
 */

import { GAME_STATES } from './constants.js';
import InputManager from './inputManager.js';
import GamePreloader from './preloader.js';


import { 
    gameState, 
    elements, 
    initElements, 
    resetGameState,
    pauseGame,
    resumeGame,
    startGameTimer,
    updateGameTimer
} from './gameState.js';

import { initPlayer } from './player.js';
import UIController from './uiController.js';
import { startLevel, checkLevelComplete, nextLevel } from './levels.js';
import { 
    updateBallPhysics, 
    updatePaddlePhysics, 
    checkAllCollisions,
    resetBallToStart,
    initPhysics
} from './physics.js';

import { 
    render, 
    initRendering, 
    showMessage,
    flashScreen,
    shakeScreen
} from './rendering.js';

// ========== GAME LOOP STATE ==========
let gameRunning = false;
let lastUpdateTime = 0;
let animationFrameId = null;
let gameInitialized = false;

// ========== OPTIMIZED MAIN GAME LOOP ==========
function gameLoop(currentTime) {
    if (!gameRunning) {
        return;
    }
    
    // Calculate delta time (capped for stability)
    const deltaTime = Math.min((currentTime - lastUpdateTime) / 1000, 1/30);
    lastUpdateTime = currentTime;
    
    // Update input system first
    InputManager.update();
    
    // Update game systems
    update(deltaTime);
    
    // Render everything
    render();
    
    // Update UI (HUD)
    UIController.updateHUD();
    UIController.updateGameStateVisuals();
    
    // Continue the loop
    animationFrameId = requestAnimationFrame(gameLoop);
}

function update(deltaTime) {
    // Only update physics if game is playing and not paused
    if (gameState.currentState !== GAME_STATES.PLAYING) {
        return;
    }
    
    // Update game timer
    updateGameTimer();
    
    // Update physics
    updatePaddlePhysics(deltaTime);
    updateBallPhysics(deltaTime);
    
    // Check collisions
    checkAllCollisions();
    
    // Check level completion
    checkLevelComplete();
}

// ========== INSTANT LEVEL ADVANCEMENT ==========
export function advanceToNextLevel() {
    console.log('➡️ Advancing to next level...');
    
    try {
        // Call nextLevel() - now synchronous and instant!
        const success = nextLevel();
        
        if (success) {
            resetBallToStart();
            showMessage(`Level ${gameState.currentLevel}`, 2000);
            console.log(`✅ Advanced to level ${gameState.currentLevel} instantly`);
        } else {
            showMessage('Congratulations! You completed all levels!', 3000);
            setTimeout(() => {
                endGame();
            }, 3000);
        }
    } catch (error) {
        console.error('❌ Error advancing to next level:', error);
        showMessage('Error loading next level', 2000);
    }
}

// ========== OPTIMIZED GAME STARTUP ==========
export function startGame() {
    if (!gameInitialized) {
        console.error('❌ Game not initialized! Call initGame() first.');
        return false;
    }
    
    // Prevent multiple starts
    if (gameRunning) {
        console.log('⚠️ Game already running - stopping existing loop first');
        stopGame();
    }
    
    console.log('🎮 Starting optimized game...');
    
    try {
        // Check preloader status
        if (!GamePreloader.isReady()) {
            console.warn('⚠️ Preloader not ready - some features may be slower');
        }
        
        // Start first level (now instant!)
        const success = startLevel(1);
        
        if (success) {
            // Start game timer
            startGameTimer();
            
            // Reset ball to start position
            resetBallToStart();
            
            // Start the optimized game loop
            gameRunning = true;
            lastUpdateTime = performance.now();
            animationFrameId = requestAnimationFrame(gameLoop);
            
            console.log('🚀 Game started with optimized loop');
            
            // Show start message
            showMessage('Game Started! Press SPACE to launch ball', 3000);
            
            return true;
        } else {
            throw new Error('Failed to start first level');
        }
        
    } catch (error) {
        console.error('❌ Error starting game:', error);
        showMessage('Error starting game: ' + error.message, 3000);
        return false;
    }
}

export function stopGame() {
    console.log('🛑 Stopping game...');
    
    gameRunning = false;
    
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
    
    console.log('✅ Game stopped');
}

export function restartGame() {
    console.log('🔄 Restarting game...');
    
    // Stop current game
    stopGame();
    
    // Reset game state
    resetGameState();
    
    // Start fresh game (now instant!)
    const success = startGame();
    
    if (success) {
        showMessage('Game Restarted', 2000);
        console.log('✅ Game restarted successfully');
    }
    
    return success;
}

export function endGame() {
    console.log('🏁 Ending game...');
    
    // Stop the game loop
    stopGame();
    
    // Trigger game over event for UI
    const event = new CustomEvent('gameOver');
    document.dispatchEvent(event);
    
    console.log('✅ Game ended');
}

// ========== OPTIMIZED INITIALIZATION ==========
export async function initGame() {
    console.log('🚀 Initializing Optimized Arkanoid...');
    try {
        // Wait for preloader to complete (if still running)
        const maxWaitTime = 5000; // 5 seconds max wait
        const startWait = performance.now();
        
        while (!GamePreloader.isReady() && (performance.now() - startWait) < maxWaitTime) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        if (GamePreloader.isReady()) {
            console.log('✅ Preloader ready - using optimized loading');
        } else {
            console.warn('⚠️ Preloader not ready - falling back to normal loading');
        }
        
        // Initialize DOM elements (now using preloader cache)
        if (!initElements()) {
            throw new Error('Failed to initialize DOM elements');
        }
        
        // Initialize input system
        InputManager.init();
        
        // initialize physics
        initPhysics();


        // Initialize rendering system (now uses cached elements)
        initRendering();
        
        // Initialize player system
        await initPlayer();
        
        // Initialize UI controller
        await UIController.init();
        
        // Mark as initialized
        gameInitialized = true;
        
        console.log('✅ Optimized game initialization complete!');
        console.log('📊 Preloader status:', GamePreloader.getStatus());
        
        return true;
        
    } catch (error) {
        console.error('❌ Game initialization failed:', error);
        alert('Game failed to initialize. Please refresh the page.');
        return false;
    }
}

// ========== GAME EVENTS (Performance Optimized) ==========
export function onBallLost() {
    console.log('💔 Ball lost event');
    shakeScreen(3, 200);
    flashScreen('rgba(255, 0, 0, 0.3)', 200);
}

export function onTileDestroyed(tile, points) {
    console.log(`💥 Tile destroyed: +${points} points`);
    // Could add particle effects here in the future
}

export function onLevelComplete() {
    console.log('🎉 Level complete event');
    flashScreen('rgba(0, 255, 0, 0.3)', 300);
    showMessage(`Level ${gameState.currentLevel} Complete!`, 0);
}

export function onGameOver() {
    console.log('💀 Game over event');
    shakeScreen(8, 500);
    flashScreen('rgba(255, 0, 0, 0.5)', 500);
}

// ========== PERFORMANCE MONITORING ==========
function measurePerformance(functionName, fn) {
    const startTime = performance.now();
    const result = fn();
    const endTime = performance.now();
    
    if (endTime - startTime > 16.67) { // More than 1 frame at 60 FPS
        console.warn(`⚠️ Performance: ${functionName} took ${(endTime - startTime).toFixed(2)}ms`);
    }
    
    return result;
}

// ========== OPTIMIZED GAME MANAGEMENT ==========
export function pauseGameSafely() {
    if (gameRunning && gameState.currentState === GAME_STATES.PLAYING) {
        return pauseGame();
    }
    return false;
}

export function resumeGameSafely() {
    if (!gameRunning && gameState.currentState === GAME_STATES.PAUSED) {
        // Resume game loop
        gameRunning = true;
        lastUpdateTime = performance.now();
        animationFrameId = requestAnimationFrame(gameLoop);
        
        return resumeGame();
    }
    return false;
}

// ========== CLEANUP ==========
export function cleanupGame() {
    console.log('🧹 Cleaning up optimized game...');
    
    stopGame();
    InputManager.cleanup();
    UIController.cleanup();
    
    gameInitialized = false;
    console.log('✅ Game cleanup complete');
}

// ========== PERFORMANCE DIAGNOSTICS ==========
export function getPerformanceInfo() {
    return {
        gameRunning: gameRunning,
        gameInitialized: gameInitialized,
        preloaderReady: GamePreloader.isReady(),
        currentFPS: Math.round(gameState.fps),
        gameState: gameState.currentState,
        frameDrops: gameState.fps < 58 ? 'DETECTED' : 'NONE',
        optimizationsActive: {
            preloader: GamePreloader.isReady(),
            cachedElements: elements.ball !== null,
            gameLoop: gameRunning
        }
    };
}

// ========== DEBUG FUNCTIONS ==========
export function getGameDebugInfo() {
    return {
        initialized: gameInitialized,
        running: gameRunning,
        gameState: gameState.currentState,
        currentLevel: gameState.currentLevel,
        score: gameState.score,
        lives: gameState.lives,
        ballPosition: { x: gameState.ball.x, y: gameState.ball.y },
        ballStuck: gameState.ball.stuck,
        activeTiles: gameState.activeBricks,
        totalTiles: gameState.totalBricks,
        fps: gameState.fps,
        preloader: GamePreloader.getStatus(),
        performance: getPerformanceInfo(),
        input: InputManager.getDebugInfo()
    };
}

// ========== OPTIMIZED AUTO INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', async () => {
    console.log('📄 DOM loaded, initializing optimized game...');
    
    // Small delay to ensure preloader has started
    setTimeout(async () => {
        const success = await initGame();
        if (success) {
            console.log('✅ Optimized game ready to start!');
            
            // Show performance info
            const perfInfo = getPerformanceInfo();
            console.log('📊 Performance status:', perfInfo);
        } else {
            console.error('❌ Optimized game initialization failed!');
        }
    }, 150); // Slightly longer delay for preloader
});

// ========== CLEANUP ON PAGE UNLOAD ==========
window.addEventListener('beforeunload', () => {
    cleanupGame();
});

// ========== ENHANCED DEBUG EXPORTS ==========
window.GameDebug = {
    // Basic info
    getInfo: getGameDebugInfo,
    getPerformance: getPerformanceInfo,
    
    // Game control
    startGame,
    stopGame,
    restartGame,
    endGame,
    
    // Level control
    advanceToNextLevel,
    
    // State access
    gameState,
    elements,
    
    // System access
    InputManager,
    GamePreloader,
    
    // Performance testing
    measurePerformance,
    
    // Safe operations
    pauseGameSafely,
    resumeGameSafely
};