/**
 * UICONTROLLER.JS - Unified UI Management (REPLACES gameController.js)
 * Handles all UI events, modal management, DOM visibility
 * Clean separation: UI logic only, no game logic
 */

import { elements, gameState, startNewGame, returnToMenu, getFormattedGameTime } from './gameState.js';
import { startGame, stopGame, restartGame, endGame } from './game.js';
import { loadAndDisplayTop5, triggerScoreSubmission } from './player.js';
import InputManager from './inputManager.js';

// ========== UI STATE MANAGEMENT ==========
class UIController {
    static initialized = false;
    static activeModal = null;
    
    // UI update cache to prevent unnecessary DOM operations
    static lastDisplayValues = {
        score: -1,
        lives: -1,
        level: -1,
        time: '',
        fps: -1
    };
    
    // ========== INITIALIZATION ==========
    static async init() {
        if (this.initialized) {
            console.warn('⚠️ UIController already initialized');
            return;
        }
        
        console.log('🎨 Initializing UI Controller...');
        
        try {
            // Setup all UI event listeners
            this.setupButtonEvents();
            this.setupModalEvents();
            this.setupKeyboardEvents();
            
            // Setup game state listeners
            this.setupGameStateUpdates();
            
            // Load initial top 5 scores
            await loadAndDisplayTop5();
            
            // Initialize UI state
            this.showMainMenu();
            this.focusPlayerInput();
            
            this.initialized = true;
            console.log('✅ UI Controller initialized');
            
        } catch (error) {
            console.error('❌ UI Controller initialization failed:', error);
            throw error;
        }
    }
    
    // ========== BUTTON EVENT SETUP ==========
    static setupButtonEvents() {
        console.log('🔘 Setting up button events...');
        
        // Main menu - Start game
        if (elements.gameStartBtn) {
            elements.gameStartBtn.addEventListener('click', this.handleStartGame.bind(this));
        }
        
        // Pause menu
        if (elements.resumeBtn) {
            elements.resumeBtn.addEventListener('click', this.handleResumeGame.bind(this));
        }
        
        if (elements.quitBtn) {
            elements.quitBtn.addEventListener('click', this.handleQuitToMenu.bind(this));
        }
        
        // Game over buttons
        const playAgainBtn = document.getElementById('playAgainBtn');
        if (playAgainBtn) {
            playAgainBtn.addEventListener('click', this.handlePlayAgain.bind(this));
        }
        
        const quitToMenuBtn = document.getElementById('quitToMenuBtn');
        if (quitToMenuBtn) {
            quitToMenuBtn.addEventListener('click', this.handleQuitToMenu.bind(this));
        }
        
        console.log('✅ Button events set up');
    }
    
    // ========== MODAL EVENT SETUP ==========
    static setupModalEvents() {
        // Score submission and leaderboard events will be handled by player.js
        // This is just for modal visibility coordination
        
        // Listen for custom events from game systems
        document.addEventListener('gameOver', this.handleGameOverEvent.bind(this));
        document.addEventListener('levelComplete', this.handleLevelCompleteEvent.bind(this));
    }
    
    // ========== KEYBOARD EVENT SETUP ==========
    static setupKeyboardEvents() {
        // Player name input - Enter key
        if (elements.playerNameInput) {
            elements.playerNameInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    this.handleStartGame();
                }
            });
        }
        
        // Register for input events from InputManager
        InputManager.onKeyPressed((keyCode) => {
            this.handleGameKeyPress(keyCode);
        });
        
        // Mouse clicks for UI elements
        InputManager.onMouseClick((action, element, event) => {
            this.handleUIClick(action, element, event);
        });
    }
    
    // ========== GAME STATE UPDATE LISTENERS ==========
    static setupGameStateUpdates() {
        // We'll update UI based on game state changes
        // This runs every frame during the game
        this.updateLoop();
    }
    
    static updateLoop() {
        // Only update UI elements that have changed (performance optimization)
        this.updateHUD();
        this.updateGameStateVisuals();
        
        // Continue updating (this is called from rendering loop)
        if (gameState.isPlaying || gameState.currentState !== 'menu') {
            requestAnimationFrame(() => this.updateLoop());
        } else {
            // Menu state - update less frequently
            setTimeout(() => this.updateLoop(), 100);
        }
    }
    
    // ========== GAME FLOW HANDLERS ==========
    static async handleStartGame() {
        console.log('🎮 Start game requested');
        
        if (!elements.playerNameInput) {
            console.error('❌ Player name input not found');
            return;
        }
        
        const playerName = elements.playerNameInput.value.trim();
        
        // Validate player name
        if (!playerName) {
            this.showError('Please enter your name!');
            elements.playerNameInput.focus();
            return;
        }
        
        if (playerName.length > 20) {
            this.showError('Name too long! Maximum 20 characters.');
            elements.playerNameInput.focus();
            return;
        }
        
        try {
            // Start new game with player name
            const success = startNewGame(playerName);
            if (!success) {
                throw new Error('Failed to initialize game state');
            }
            
            // Start the game loop
            const gameSuccess = await startGame();
            if (!gameSuccess) {
                throw new Error('Failed to start game loop');
            }
            
            // Switch to game view
            this.showGameView();
            
            console.log(`✅ Game started for player: ${playerName}`);
            
        } catch (error) {
            console.error('❌ Error starting game:', error);
            this.showError(`Failed to start game: ${error.message}`);
        }
    }
    
    static handleResumeGame() {
        console.log('▶️ Resume game requested');
        
        // Hide pause menu
        this.hidePauseMenu();
        
        // Game state resume is handled by game.js
        // We just handle the UI part here
    }
    
    static async handleQuitToMenu() {
        console.log('🏠 Quit to menu requested');
        
        try {
            // Stop the game
            stopGame();
            
            // Return to menu state
            returnToMenu();
            
            // Show menu view
            this.showMainMenu();
            
            // Refresh top 5 scores
            await loadAndDisplayTop5();
            
            // Clear and focus input
            this.clearPlayerInput();
            this.focusPlayerInput();
            
            console.log('✅ Returned to menu');
            
        } catch (error) {
            console.error('❌ Error returning to menu:', error);
        }
    }
    
    static async handlePlayAgain() {
        console.log('🔄 Play again requested');
        
        try {
            // Hide all modals
            this.hideAllModals();
            
            // Get current player name
            const playerName = gameState.playerName;
            
            if (!playerName) {
                // No player name, return to menu
                await this.handleQuitToMenu();
                return;
            }
            
            // Start new game with same player
            const success = startNewGame(playerName);
            if (!success) {
                throw new Error('Failed to restart game state');
            }
            
            const gameSuccess = await startGame();
            if (!gameSuccess) {
                throw new Error('Failed to restart game loop');
            }
            
            console.log(`✅ Game restarted for ${playerName}`);
            
        } catch (error) {
            console.error('❌ Error restarting game:', error);
            this.showError(`Failed to restart: ${error.message}`);
            await this.handleQuitToMenu();
        }
    }
    
    // ========== INPUT HANDLERS ==========
    static handleGameKeyPress(keyCode) {
        // Handle UI-relevant key presses
        switch (keyCode) {
            case 'visibility:hidden':
                if (gameState.isPlaying && !gameState.isPaused) {
                    this.showPauseMenu();
                }
                break;
                
            case 'visibility:visible':
                // Page became visible - no automatic action needed
                break;
                
            default:
                // Let game.js handle game-specific keys
                break;
        }
    }
    
    static handleUIClick(action, element, event) {
        // Handle UI button clicks through data attributes
        switch (action) {
            case 'startGame':
                this.handleStartGame();
                break;
                
            case 'pauseGame':
                this.showPauseMenu();
                break;
                
            case 'resumeGame':
                this.handleResumeGame();
                break;
                
            case 'quitGame':
                this.handleQuitToMenu();
                break;
                
            case 'playAgain':
                this.handlePlayAgain();
                break;
                
            default:
                // Unknown action
                break;
        }
    }
    
    // ========== GAME EVENT HANDLERS ==========
    static handleGameOverEvent(event) {
        console.log('💀 Game over event received');
        
        // Show game over message
        this.showGameOverMessage();
        
        // Trigger score submission after a delay
        setTimeout(() => {
            triggerScoreSubmission();
        }, 1500);
    }
    
    static handleLevelCompleteEvent(event) {
        console.log('🎉 Level complete event received');
        
        // Show level complete message
        this.showLevelCompleteMessage();
    }
    
    // ========== VIEW MANAGEMENT ==========
    static showMainMenu() {
        console.log('🏠 Showing main menu');
        
        if (elements.playerSection && elements.gameContainer) {
            elements.playerSection.style.display = 'block';
            elements.gameContainer.style.display = 'none';
        }
        
        this.hideAllModals();
    }
    
    static showGameView() {
        console.log('🎮 Showing game view');
        
        if (elements.playerSection && elements.gameContainer) {
            elements.playerSection.style.display = 'none';
            elements.gameContainer.style.display = 'block';
        }
        
        this.hideAllModals();
    }
    
    // ========== MODAL MANAGEMENT ==========
    static hideAllModals() {
        if (elements.gameOverMsg) elements.gameOverMsg.style.display = 'none';
        if (elements.levelCompleteMsg) elements.levelCompleteMsg.style.display = 'none';
        if (elements.pauseMenu) elements.pauseMenu.style.display = 'none';
        
        this.activeModal = null;
    }
    
    static showPauseMenu() {
        console.log('⏸️ Showing pause menu');
        
        if (elements.pauseMenu) {
            elements.pauseMenu.style.display = 'block';
            this.activeModal = 'pause';
        }
    }
    
    static hidePauseMenu() {
        console.log('▶️ Hiding pause menu');
        
        if (elements.pauseMenu) {
            elements.pauseMenu.style.display = 'none';
            this.activeModal = null;
        }
    }
    
    static showGameOverMessage() {
        console.log('💀 Showing game over message');
        
        // Update final score display
        const finalScoreElement = document.getElementById('finalScore');
        if (finalScoreElement) {
            finalScoreElement.textContent = gameState.score.toLocaleString();
        }
        
        if (elements.gameOverMsg) {
            elements.gameOverMsg.style.display = 'block';
            this.activeModal = 'gameOver';
        }
    }
    
    static showLevelCompleteMessage() {
        console.log('🎉 Showing level complete message');
        
        if (elements.levelCompleteMsg) {
            elements.levelCompleteMsg.style.display = 'block';
            this.activeModal = 'levelComplete';
        }
    }
    
    // ========== HUD UPDATES (OPTIMIZED) ==========
    static updateHUD() {
        // Only update elements that have changed
        
        // Score
        if (gameState.score !== this.lastDisplayValues.score) {
            if (elements.scoreDisplay) {
                elements.scoreDisplay.textContent = `Score: ${gameState.score.toLocaleString()}`;
            }
            this.lastDisplayValues.score = gameState.score;
        }
        
        // Lives
        if (gameState.lives !== this.lastDisplayValues.lives) {
            if (elements.livesDisplay) {
                elements.livesDisplay.textContent = `Lives: ${gameState.lives}`;
                
                // Color coding for lives
                if (gameState.lives <= 1) {
                    elements.livesDisplay.style.color = '#ff4444';
                } else if (gameState.lives <= 2) {
                    elements.livesDisplay.style.color = '#ffaa44';
                } else {
                    elements.livesDisplay.style.color = '#44ff44';
                }
            }
            this.lastDisplayValues.lives = gameState.lives;
        }
        
        // Level
        if (gameState.currentLevel !== this.lastDisplayValues.level) {
            if (elements.levelDisplay) {
                elements.levelDisplay.textContent = `Level: ${gameState.currentLevel}`;
            }
            this.lastDisplayValues.level = gameState.currentLevel;
        }
        
        // Game time
        const currentTime = getFormattedGameTime();
        if (currentTime !== this.lastDisplayValues.time) {
            if (elements.gameTimeDisplay) {
                elements.gameTimeDisplay.textContent = `Time: ${currentTime}`;
            }
            this.lastDisplayValues.time = currentTime;
        }
        
        // FPS
        if (gameState.fps !== this.lastDisplayValues.fps) {
            if (elements.fpsDisplay) {
                elements.fpsDisplay.textContent = `FPS: ${Math.round(gameState.fps)}`;
            }
            this.lastDisplayValues.fps = gameState.fps;
        }
    }
    
    // ========== GAME STATE VISUALS ==========
    static updateGameStateVisuals() {
        switch (gameState.currentState) {
            case 'paused':
                if (this.activeModal !== 'pause') {
                    this.showPauseMenu();
                }
                break;
                
            case 'levelComplete':
                if (this.activeModal !== 'levelComplete') {
                    this.showLevelCompleteMessage();
                }
                break;
                
            case 'gameOver':
                if (this.activeModal !== 'gameOver') {
                    this.showGameOverMessage();
                }
                break;
                
            case 'playing':
                if (this.activeModal === 'pause') {
                    this.hidePauseMenu();
                }
                break;
                
            default:
                // Menu or other states
                break;
        }
    }
    
    // ========== INPUT HELPERS ==========
    static focusPlayerInput() {
        if (elements.playerNameInput) {
            elements.playerNameInput.focus();
        }
    }
    
    static clearPlayerInput() {
        if (elements.playerNameInput) {
            elements.playerNameInput.value = '';
        }
    }
    
    // ========== ERROR HANDLING ==========
    static showError(message) {
        console.error('UI Error:', message);
        alert(message); // Simple error display - could be enhanced with custom modal
    }
    
    // ========== CLEANUP ==========
    static cleanup() {
        if (!this.initialized) return;
        
        // Remove event listeners would go here if we had specific cleanup needs
        // For now, page reload handles cleanup
        
        this.hideAllModals();
        this.initialized = false;
        
        console.log('🧹 UI Controller cleaned up');
    }
    
    // ========== DEBUG HELPERS ==========
    static getDebugInfo() {
        return {
            initialized: this.initialized,
            activeModal: this.activeModal,
            lastDisplayValues: { ...this.lastDisplayValues },
            gameState: {
                currentState: gameState.currentState,
                isPlaying: gameState.isPlaying,
                isPaused: gameState.isPaused,
                score: gameState.score,
                lives: gameState.lives,
                level: gameState.currentLevel
            },
            elements: {
                playerSection: !!elements.playerSection,
                gameContainer: !!elements.gameContainer,
                gameStartBtn: !!elements.gameStartBtn,
                pauseMenu: !!elements.pauseMenu,
                gameOverMsg: !!elements.gameOverMsg,
                levelCompleteMsg: !!elements.levelCompleteMsg
            }
        };
    }
}

// ========== EXPORT ==========
export default UIController;

// Export individual functions for backward compatibility
export const {
    init,
    handleStartGame,
    handleQuitToMenu,
    handlePlayAgain,
    showMainMenu,
    showGameView,
    hideAllModals,
    getDebugInfo
} = UIController;