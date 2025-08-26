/**
 * GAME.JS - FIXED - Removed Complex Timestamp Logic
 * Simple level advance handling, no more infinite loops
 */

import { GAME_STATES } from './constants.js';
import InputManager from './inputManager.js';

import { 
    gameState, 
    elements, 
    initElements, 
    resetGameState,
    pauseGame,
    resumeGame,
    nextLevel,
    startGameTimer,
    updateGameTimer
} from './gameState.js';

import { initPlayer } from './player.js';
import UIController from './uiController.js';
import { startLevel, checkLevelComplete } from './levels.js';
import { 
    updateBallPhysics, 
    updatePaddlePhysics, 
    checkAllCollisions,
    resetBallToStart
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

// ========== MAIN GAME LOOP ==========
function gameLoop(currentTime) {
    if (!gameRunning) {
        console.log('🛑 Game loop stopped');
        return;
    }
    
    // Calculate delta time (capped to prevent large jumps)
    const deltaTime = Math.min((currentTime - lastUpdateTime) / 1000, 1/30);
    lastUpdateTime = currentTime;
    
    // Update input system first
    InputManager.update();
    
    // Update game systems
    update(deltaTime);
    
    // Render everything
    render();
    
    // Update UI (HUD) - now called from main game loop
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
    if (checkLevelComplete()) {
        return;
    }
}

// ========== REMOVED: Complex Input Handling ==========
// handleGameInput() - REMOVED (now handled by InputManager directly)
// togglePause() - REMOVED (now handled by InputManager directly)
// All the complex timestamp logic - REMOVED

// ========== SIMPLIFIED LEVEL ADVANCE ==========
export async function advanceToNextLevel() {
    console.log('➡️ Advancing to next level...');
    
    try {
        // Call levels.js nextLevel(), not gameState.nextLevel()
        const success = await import('./levels.js').then(({ nextLevel }) => nextLevel());
        
        if (success) {
            resetBallToStart();
            showMessage(`Level ${gameState.currentLevel}`, 2000);
            console.log(`✅ Advanced to level ${gameState.currentLevel}`);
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

// ========== GAME MANAGEMENT ==========
export async function startGame() {
    if (!gameInitialized) {
        console.error('❌ Game not initialized! Call initGame() first.');
        return false;
    }
    
    // Prevent starting if already running
    if (gameRunning) {
        console.log('⚠️ Game loop already running - stopping existing loop first');
        stopGame();
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log('🎮 Starting game loop...');
    
    try {
        // Load and start first level
        console.log('📁 Loading first level...');
        const success = await startLevel(1);
        
        if (success) {
            // Start game timer
            startGameTimer();
            
            // Reset ball to start position
            resetBallToStart();
            console.log('⚽ Ball reset to start position');
            
            // Start the game loop
            gameRunning = true;
            lastUpdateTime = performance.now();
            animationFrameId = requestAnimationFrame(gameLoop);
            
            console.log('🔥 Game loop started');
            
            // Show start message
            showMessage('Game Started! Press SPACE to launch ball', 3000);
            
            console.log('✅ Game started successfully');
            return true;
        } else {
            throw new Error('Failed to load first level');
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

export async function restartGame() {
    console.log('🔄 Restarting game...');
    
    // Stop current game
    stopGame();
    
    // Reset game state
    resetGameState();
    
    // Start fresh game
    const success = await startGame();
    
    if (success) {
        showMessage('Game Restarted', 2000);
        console.log('✅ Game restarted successfully');
    }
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

// ========== INITIALIZATION ==========
export async function initGame() {
    console.log('🚀 Initializing Arkanoid Remake...');
    
    try {
        // Initialize DOM elements
        if (!initElements()) {
            throw new Error('Failed to initialize DOM elements');
        }
        
        // Initialize input system FIRST
        InputManager.init();
        
        // Initialize rendering system
        initRendering();
        
        // Initialize player system (loads top 5 scores)
        await initPlayer();
        
        // Initialize UI controller
        await UIController.init();
        
        // Mark as initialized
        gameInitialized = true;
        
        console.log('✅ Game initialization complete!');
        console.log('🎮 Ready to play! Enter name and press ENTER.');
        
        return true;
        
    } catch (error) {
        console.error('❌ Game initialization failed:', error);
        alert('Game failed to initialize. Please refresh the page.');
        return false;
    }
}

// ========== GAME EVENTS ==========
export function onBallLost() {
    console.log('💔 Ball lost event');
    shakeScreen(3, 200);
    flashScreen('rgba(255, 0, 0, 0.3)', 200);
}

export function onTileDestroyed(tile, points) {
    console.log(`💥 Tile destroyed: +${points} points`);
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

// ========== CLEANUP ==========
export function cleanupGame() {
    console.log('🧹 Cleaning up game...');
    
    stopGame();
    InputManager.cleanup();
    UIController.cleanup();
    
    gameInitialized = false;
    console.log('✅ Game cleanup complete');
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
        input: InputManager.getDebugInfo()
    };
}

// ========== AUTO INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', async () => {
    console.log('📄 DOM loaded, initializing game...');
    
    setTimeout(async () => {
        const success = await initGame();
        if (success) {
            console.log('✅ Game ready to start!');
        } else {
            console.error('❌ Game initialization failed!');
        }
    }, 100);
});

// ========== CLEANUP ON PAGE UNLOAD ==========
window.addEventListener('beforeunload', () => {
    cleanupGame();
});

// ========== EXPORTS FOR DEBUGGING ==========
window.GameDebug = {
    getInfo: getGameDebugInfo,
    startGame,
    stopGame,
    restartGame,
    endGame,
    advanceToNextLevel,
    gameState,
    elements,
    InputManager
};