/**
 * GAME.JS - Main Game Loop and Initialization
 * The heart of our Arkanoid remake - coordinates all systems
 */

import { 
    FRAME_TIME, 
    KEYS, 
    GAME_STATES,
    INITIAL_LIVES
} from './constants.js';

import { 
    gameState, 
    elements, 
    initElements, 
    resetGameState,
    pauseGame,
    resumeGame,
    returnToMenu,
    nextLevel
} from './gameState.js';

import { initPlayer } from './player.js';
import { setupGameController, handleGameEnd } from './gameController.js';
import { startLevel, checkLevelComplete, preloadLevels } from './levels.js';
import { 
    updateBallPhysics, 
    updatePaddlePhysics, 
    checkAllCollisions,
    handlePhysicsInput,
    resetBallToStart
} from './physics.js';

import { 
    render, 
    initRendering, 
    updateGameStateVisuals,
    showMessage,
    flashScreen,
    shakeScreen
} from './rendering.js';

// ========== GAME LOOP STATE ==========
let gameRunning = false;
let lastUpdateTime = 0;
let animationFrameId = null;
let gameInitialized = false;

// Input handling
let keysPressed = new Set();

// ========== MAIN GAME LOOP ==========
function gameLoop(currentTime) {
    if (!gameRunning) {
        console.log('🛑 Game loop stopped');
        return;
    }
    
    // Calculate delta time (capped to prevent large jumps)
    const deltaTime = Math.min((currentTime - lastUpdateTime) / 1000, 1/30); // Max 30 FPS minimum
    lastUpdateTime = currentTime;
    
    // Update game systems
    update(deltaTime);
    
    // Render everything
    render();
    
    // Continue the loop
    animationFrameId = requestAnimationFrame(gameLoop);
}

function update(deltaTime) {
    // Only update if game is playing and not paused
    if (gameState.currentState !== GAME_STATES.PLAYING) {
        updateGameStateVisuals();
        return;
    }
    
    // Handle input
    handleInput();
    
    // Update physics
    updatePaddlePhysics(deltaTime);
    updateBallPhysics(deltaTime);
    
    // Check collisions
    const collisionOccurred = checkAllCollisions();
    
    // Visual feedback for collisions
    if (collisionOccurred) {
        // Could add particle effects, screen shake, etc.
    }
    
    // Check level completion
    if (checkLevelComplete()) {
        // Level complete is handled by checkLevelComplete()
        return;
    }
    
    // Update visuals based on game state
    updateGameStateVisuals();
}

// ========== INPUT HANDLING ==========
function handleInput() {
    // Physics input (ball launch, etc.)
    handlePhysicsInput();
    
    // Game control input
    if (keysPressed.has(KEYS.ESCAPE)) {
        keysPressed.delete(KEYS.ESCAPE); // Prevent repeat
        togglePause();
    }
    
    // Level complete - advance with space
    if (gameState.currentState === GAME_STATES.LEVEL_COMPLETE) {
        if (keysPressed.has(KEYS.SPACE)) {
            keysPressed.delete(KEYS.SPACE);
            advanceToNextLevel();
        }
    }
}

function togglePause() {
    if (gameState.currentState === GAME_STATES.PLAYING) {
        pauseGame();
        showMessage('Game Paused', 0); // 0 = don't auto-hide
        console.log('⏸️ Game paused');
    } else if (gameState.currentState === GAME_STATES.PAUSED) {
        resumeGame();
        showMessage('Resumed', 1000);
        console.log('▶️ Game resumed');
    }
}

async function advanceToNextLevel() {
    console.log('➡️ Advancing to next level...');
    
    try {
        const success = await nextLevel();
        
        if (success) {
            // Reset ball for new level
            resetBallToStart();
            showMessage(`Level ${gameState.currentLevel}`, 2000);
            console.log(`✅ Advanced to level ${gameState.currentLevel}`);
        } else {
            // Could not load next level - might be end of game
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

// ========== EVENT LISTENERS ==========
function setupEventListeners() {
    console.log('🎮 Setting up event listeners...');
    
    // Keyboard input
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    
    // Game control buttons
    if (elements.resumeBtn) {
        elements.resumeBtn.addEventListener('click', () => {
            if (gameState.currentState === GAME_STATES.PAUSED) {
                resumeGame();
                showMessage('Resumed', 1000);
            }
        });
    }
    
    if (elements.quitBtn) {
        elements.quitBtn.addEventListener('click', () => {
            endGame();
        });
    }
    
    if (elements.restartBtn) {
        elements.restartBtn.addEventListener('click', () => {
            restartGame();
        });
    }
    
    // Prevent context menu on right click
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    
    // Note: Removed auto-pause on window blur as it was causing issues
    
    console.log('✅ Event listeners set up');
}

function handleKeyDown(event) {
    // Don't prevent input when user is typing in input fields
    const activeElement = document.activeElement;
    if (activeElement && activeElement.tagName === 'INPUT') {
        console.log('🎮 Input field is active, allowing normal typing');
        return; // Let the input field handle the typing
    }
    
    event.preventDefault();
    
    // Add to pressed keys
    keysPressed.add(event.code);
    gameState.keys.add(event.code);
    
    // Debug key
    if (event.code === 'F12') {
        console.log('🔧 Debug info:', {
            gameState: gameState.currentState,
            ball: { x: gameState.ball.x, y: gameState.ball.y, stuck: gameState.ball.stuck },
            paddle: { x: gameState.paddle.x },
            level: gameState.currentLevel,
            score: gameState.score,
            lives: gameState.lives,
            activeTiles: gameState.activeBricks
        });
    }
}

function handleKeyUp(event) {
    // Don't prevent input when user is typing in input fields
    const activeElement = document.activeElement;
    if (activeElement && activeElement.tagName === 'INPUT') {
        return; // Let the input field handle the typing
    }
    
    event.preventDefault();
    
    // Remove from pressed keys
    keysPressed.delete(event.code);
    gameState.keys.delete(event.code);
}

// ========== GAME MANAGEMENT ==========
export async function startGame() {
    if (!gameInitialized) {
        console.error('❌ Game not initialized! Call initGame() first.');
        return false;
    }
    
    console.log('🎮 Starting game loop...');
    
    try {
        // Load and start first level
        console.log('📁 Loading first level...');
        const success = await startLevel(1);
        
        if (success) {
            // Reset ball to start position
            resetBallToStart();
            
            console.log('⚽ Ball reset to start position');
            
            // Start the game loop
            gameRunning = true;
            lastUpdateTime = performance.now();
            animationFrameId = requestAnimationFrame(gameLoop);
            
            console.log('🔄 Game loop started');
            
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
    
    // Reset game state but keep player name
    const playerName = gameState.playerName;
    resetGameState();
    gameState.playerName = playerName;
    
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
    
    // Handle final score
    handleGameEnd();
    
    // Return to menu after a delay
    setTimeout(() => {
        returnToMenu();
        showMessage('Thanks for playing!', 2000);
    }, 2000);
    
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
        
        // Initialize rendering system
        initRendering();
        
        // Initialize player system (loads high scores, sets up UI)
        await initPlayer();
        
        // Setup game controller (connects UI to game logic)
        setupGameController();
        
        // Setup event listeners
        setupEventListeners();
        
        // Preload some levels
        await preloadLevels(3);
        
        // Mark as initialized
        gameInitialized = true;
        
        console.log('✅ Game initialization complete!');
        console.log('🎮 Ready to play! Enter your name and click Start Game.');
        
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
    // Could add particle effects, score popup, etc.
}

export function onLevelComplete() {
    console.log('🎉 Level complete event');
    flashScreen('rgba(0, 255, 0, 0.3)', 300);
    showMessage(`Level ${gameState.currentLevel} Complete!`, 0); // Don't auto-hide
}

export function onGameOver() {
    console.log('💀 Game over event');
    shakeScreen(8, 500);
    flashScreen('rgba(255, 0, 0, 0.5)', 500);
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
        fps: gameState.fps
    };
}

// ========== AUTO INITIALIZATION ==========
// Initialize the game when the DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    console.log('📄 DOM loaded, initializing game...');
    
    // Wait a bit for everything to settle
    setTimeout(async () => {
        const success = await initGame();
        if (success) {
            console.log('✅ Game ready to start!');
        } else {
            console.error('❌ Game initialization failed!');
        }
    }, 100);
});

// ========== EXPORTS FOR DEBUGGING ==========
window.GameDebug = {
    getInfo: getGameDebugInfo,
    startGame,
    stopGame,
    restartGame,
    endGame,
    gameState,
    elements
};