/**
 * GAME.JS - Main Game Loop and Initialization
 * Updated for new leaderboard API - no new features, just integration
 */

import { 
    
    KEYS, 
    GAME_STATES,
    
} from './constants.js';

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
import { setupGameController, handleGameEnd, initializeGameController } from './gameController.js';
import { startLevel, checkLevelComplete } from './levels.js';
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
    const deltaTime = Math.min((currentTime - lastUpdateTime) / 1000, 1/30);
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
    
    // Update game timer
    updateGameTimer();
    
    // Handle input
    handleInput();
    
    // Update physics
    updatePaddlePhysics(deltaTime);
    updateBallPhysics(deltaTime);
    
    // Check collisions
    const collisionOccurred = checkAllCollisions();
    
    // Check level completion
    if (checkLevelComplete()) {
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
        keysPressed.delete(KEYS.ESCAPE);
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

    // Play Again button (existing)
    const playAgainBtn = document.getElementById('playAgainBtn');
    if (playAgainBtn) {
        playAgainBtn.addEventListener('click', async () => {
            console.log('🔄 Play again clicked');
            await restartGame();
        });
    }

    // NEW: Quit to Menu button
    const quitToMenuBtn = document.getElementById('quitToMenuBtn');
    if (quitToMenuBtn) {
        quitToMenuBtn.addEventListener('click', () => {
            console.log('🏠 Quit to menu clicked');
            quitToMenu();
        });
    }
            
    // Prevent context menu on right click
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    
    console.log('✅ Event listeners set up');
}

function handleKeyDown(event) {
    // Don't prevent input when user is typing in input fields
    const activeElement = document.activeElement;
    if (activeElement && activeElement.tagName === 'INPUT') {
        return;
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
        return;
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
        console.log('🔍 Loading first level...');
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
    
    // Handle final score (this will show the score submission modal)
    handleGameEnd();
    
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
        
        // Initialize player system (loads top 5 scores)
        await initPlayer();
        
        // Initialize game controller (connects UI to game logic)
        setupGameController(); // Use the simple setup function
        
        // Also try the initialize function
        await initializeGameController();
        
        // Setup event listeners
        setupEventListeners();
        
       
        
        // Mark as initialized
        gameInitialized = true;
        
        console.log('✅ Game initialization complete!');
        console.log('🎮 Ready to play! Click Start Game.');
        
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
document.addEventListener('DOMContentLoaded', async () => {
    console.log('📄 DOM loaded, initializing game...');
    console.log('🔍 Testing button access...');
    
    const testButton = document.getElementById('startGame');
    console.log('🎮 Start button exists:', !!testButton);
    
    if (testButton) {
        console.log('✅ Button found, adding test click listener...');
        testButton.addEventListener('click', () => {
            console.log('🎯 TEST CLICK WORKING!');
        });
    }
    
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


function quitToMenu() {
    console.log('🏠 Quitting to menu...');
    
    // Stop current game
    stopGame();
    
    // Reset game state and return to menu
    resetGameState();
    
    // Show menu, hide game
    if (elements.playerSection && elements.gameContainer) {
        elements.playerSection.style.display = 'block';
        elements.gameContainer.style.display = 'none';
    }
    
    // Hide all game messages
    if (elements.gameOverMsg) elements.gameOverMsg.style.display = 'none';
    if (elements.levelCompleteMsg) elements.levelCompleteMsg.style.display = 'none';
    if (elements.pauseMenu) elements.pauseMenu.style.display = 'none';
    
    // Clear the player name input for next game
    if (elements.playerNameInput) {
        elements.playerNameInput.value = '';
        elements.playerNameInput.focus();
    }
    
    // Refresh the top 5 scores (in case new score was added)
    try {
        import('./player.js').then(playerModule => {
            if (playerModule.loadAndDisplayTop5) {
                playerModule.loadAndDisplayTop5();
            }
        });
    } catch (error) {
        console.error('⚠️ Could not refresh top 5 scores:', error);
    }
    
    console.log('✅ Returned to menu successfully');
}