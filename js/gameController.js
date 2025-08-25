/**
 * GAMECONTROLLER.JS - Game Flow Controller
 * Updated for new leaderboard system - handles UI interactions and game flow
 */

import { startNewGame, returnToMenu, hideAllModals, gameState, elements } from './gameState.js';
import { loadAndDisplayTop5,  } from './player.js';
import { startGame as startGameLoop,  } from './game.js';

// ========== GAME START CONTROLLER ==========

export async function handleGameStart() {
    console.log('🎮 Game start requested');
    
    if (!elements.playerNameInput) {
        console.error('❌ Player name input not found');
        return false;
    }
    
    const playerName = elements.playerNameInput.value.trim();
    console.log('👤 Player name entered:', playerName);
    
    // Simple validation
    if (!playerName) {
        alert('Please enter your name!');
        elements.playerNameInput.focus();
        return false;
    }
    
    if (playerName.length > 20) {
        alert('Name too long! Maximum 20 characters.');
        elements.playerNameInput.focus();
        return false;
    }
    
    console.log('✅ Name validated, starting game for:', playerName);
    
    try {
        // IMPORTANT: Set player name FIRST before starting game
        gameState.playerName = playerName;
        console.log('💾 Player name set in gameState:', gameState.playerName);
        
        // Set up game state
        const stateSuccess = startNewGame();
        if (!stateSuccess) {
            throw new Error('Failed to initialize game state');
        }
        
        // Verify the name is still there after startNewGame()
        console.log('🔍 Player name after startNewGame():', gameState.playerName);
        
        // Start the actual game loop
        const gameSuccess = await startGameLoop();
        if (!gameSuccess) {
            throw new Error('Failed to start game loop');
        }
        
        console.log('✅ Game started successfully for player:', gameState.playerName);
        return true;
        
    } catch (error) {
        console.error('❌ Error starting game:', error);
        alert('Failed to start game: ' + error.message);
        returnToMenu();
        return false;
    }
}


// ========== GAME END CONTROLLER ==========
export function handleGameEnd() {
    console.log(`🏁 Game ended: Score ${gameState.score} points`);
    
    // Game over state is already set by gameState.js
    // Score submission modal is already shown by gameState.js
    // No additional processing needed here - the modal handles everything
    
    console.log('📝 Waiting for player to submit score...');
}

// ========== MENU CONTROLLERS ==========
export async function handleReturnToMenu() {
    console.log('🔙 Returning to menu');
    
    // Reset game state and show menu
    returnToMenu();
    
    // Refresh top 5 scores display
    try {
        await loadAndDisplayTop5();
        console.log('✅ Top 5 scores refreshed');
    } catch (error) {
        console.error('❌ Error refreshing top 5 scores:', error);
    }
}

export async function handlePlayAgain() {
    console.log('🔄 Starting new game from leaderboard');
    
    // Hide all modals first
    hideAllModals();
    
    // Start a new game
    await handleGameStart();
}

// ========== EVENT SETUP ==========
export function setupGameController() {
    console.log('🎮 Setting up game controller...');
    
    // Start game button
    if (elements.gameStartBtn) {
        elements.gameStartBtn.addEventListener('click', handleGameStart);
        console.log('✅ Start game button connected');
    } else {
        console.error('❌ Start game button not found');
    }
    
    // Enter key in name input
    if (elements.playerNameInput) {
        elements.playerNameInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                handleGameStart();
            }
        });
        
        // Focus on the input field
        elements.playerNameInput.focus();
        console.log('✅ Name input events connected');
    } else {
        console.error('❌ Player name input not found');
    }
    
    // Game control buttons (pause menu)
    if (elements.resumeBtn) {
        elements.resumeBtn.addEventListener('click', handleResumeGame);
        console.log('✅ Resume button connected');
    }
    
    if (elements.quitBtn) {
        elements.quitBtn.addEventListener('click', handleQuitToMenu);
        console.log('✅ Quit button connected');
    }
    
    // Listen for custom events from player.js
    document.addEventListener('playAgain', handlePlayAgainEvent);
    document.addEventListener('backToMenu', handleBackToMenuEvent);
    
    console.log('✅ Game controller event listeners set up');
}

// ========== PAUSE MENU HANDLERS ==========
function handleResumeGame() {
    console.log('▶️ Resume game requested');
    
    // This will be handled by game.js pause/resume logic
    // Just hide the pause menu - the game loop will handle the rest
    if (elements.pauseMenu) {
        elements.pauseMenu.style.display = 'none';
    }
    
    // Resume game state will be handled by game.js
    import('./game.js').then(gameModule => {
        // Trigger resume through game state
        gameState.currentState = 'playing';
        gameState.isPaused = false;
    });
}

async function handleQuitToMenu() {
    console.log('🏠 Quit to menu requested');
    
    // Stop current game
    try {
        const gameModule = await import('./game.js');
        gameModule.stopGame();
    } catch (error) {
        console.error('❌ Error stopping game:', error);
    }
    
    // Return to menu
    await handleReturnToMenu();
}

// ========== CUSTOM EVENT HANDLERS ==========
async function handlePlayAgainEvent(event) {
    console.log('🔄 Play again event received');
    await handlePlayAgain();
}

async function handleBackToMenuEvent(event) {
    console.log('🏠 Back to menu event received');
    await handleReturnToMenu();
}

// ========== MODAL COORDINATION ==========
export function showGameOverFlow() {
    console.log('💀 Initiating game over flow');
    
    // The score submission modal will be shown by gameState.js
    // This function is called to coordinate any additional game over logic
    
    // Stop any ongoing game processes
    gameState.isPlaying = false;
    
    console.log('📝 Game over flow initiated - score submission modal should be visible');
}

// ========== LEADERBOARD INTEGRATION ==========
export async function refreshTopScores() {
    console.log('🔄 Refreshing top scores display');
    
    try {
        await loadAndDisplayTop5();
        console.log('✅ Top scores refreshed successfully');
    } catch (error) {
        console.error('❌ Failed to refresh top scores:', error);
    }
}

// ========== INITIALIZATION HELPER ==========
export async function initializeGameController() {
    console.log('🚀 Initializing game controller...');
    
    try {
        // Setup all event listeners
        setupGameController();
        
        // Load initial top 5 scores
        await refreshTopScores();
        
        console.log('✅ Game controller initialized successfully');
        return true;
        
    } catch (error) {
        console.error('❌ Game controller initialization failed:', error);
        return false;
    }
}

// ========== GAME STATE HELPERS ==========
export function isGameActive() {
    return gameState.isPlaying && !gameState.isPaused;
}

export function getCurrentGameStats() {
    return {
        score: gameState.score,
        lives: gameState.lives,
        level: gameState.currentLevel,
        time: gameState.gameDuration || 0,
        isPlaying: gameState.isPlaying,
        isPaused: gameState.isPaused
    };
}

// ========== ERROR HANDLING ==========
export function handleGameError(error, context = 'Game') {
    console.error(`❌ ${context} error:`, error);
    
    // Show user-friendly error message
    const message = `${context} error: ${error.message || 'Unknown error occurred'}`;
    alert(message);
    
    // Try to return to a safe state
    try {
        if (gameState.isPlaying) {
            handleQuitToMenu();
        }
    } catch (recoveryError) {
        console.error('❌ Error during error recovery:', recoveryError);
        // Force reload as last resort
        if (confirm('A critical error occurred. Reload the page?')) {
            window.location.reload();
        }
    }
}

// ========== DEBUG HELPERS ==========
export function getControllerDebugInfo() {
    return {
        gameActive: isGameActive(),
        gameStats: getCurrentGameStats(),
        elementsFound: {
            gameStartBtn: !!elements.gameStartBtn,
            scoreSubmissionModal: !!elements.scoreSubmissionModal,
            leaderboardModal: !!elements.leaderboardModal,
            highscoresList: !!elements.highscoresList
        },
        gameState: {
            currentState: gameState.currentState,
            isPlaying: gameState.isPlaying,
            isPaused: gameState.isPaused,
            score: gameState.score,
            lives: gameState.lives
        }
    };
}

// ========== KEYBOARD SHORTCUTS ==========
export function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (event) => {
        // Only handle shortcuts when not typing in input fields
        if (event.target.tagName === 'INPUT') {
            return;
        }
        
        switch (event.code) {
            case 'F1': // Help/Debug
                event.preventDefault();
                console.log('🔧 Game Controller Debug Info:', getControllerDebugInfo());
                break;
                
            case 'Escape': // Return to menu (when not in game)
                if (gameState.currentState === 'menu') {
                    event.preventDefault();
                    // Could add a "Are you sure?" dialog here
                }
                break;
                
            default:
                // Let other handlers deal with it
                break;
        }
    });
    
    console.log('⌨️ Keyboard shortcuts set up');
}

// ========== WINDOW EVENT HANDLERS ==========
export function setupWindowEventHandlers() {
    // Handle page visibility changes
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && isGameActive()) {
            console.log('⏸️ Page hidden - auto-pausing game');
            // Auto-pause when page becomes hidden
            gameState.currentState = 'paused';
            gameState.isPaused = true;
            if (elements.pauseMenu) {
                elements.pauseMenu.style.display = 'block';
            }
        }
    });
    
    // Handle beforeunload
    window.addEventListener('beforeunload', (event) => {
        if (isGameActive()) {
            event.preventDefault();
            event.returnValue = 'You have a game in progress. Are you sure you want to leave?';
            return event.returnValue;
        }
    });
    
    console.log('🪟 Window event handlers set up');
}

// ========== AUTO-INITIALIZATION ==========
// This will be called by game.js during initialization
export function autoSetup() {
    setupKeyboardShortcuts();
    setupWindowEventHandlers();
    console.log('✅ Game controller auto-setup complete');
}