/**
 * UICONTROLLER.JS - FIXED - No More Recursive Update Loop
 * Removed the recursive updateLoop() that was causing infinite loops
 * Now only handles UI events, no continuous updates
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
            // Setup game state listeners ONLY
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
    
    // ========== REMOVED: All Button and Click Events ==========
    // setupButtonEvents() - DELETED
    // setupModalEvents() - DELETED  
    // setupKeyboardEvents() - DELETED
    
    // ========== GAME STATE UPDATE LISTENERS (FIXED) ==========
    static setupGameStateUpdates() {
        // Listen for custom events from game systems
        document.addEventListener('gameOver', this.handleGameOverEvent.bind(this));
        document.addEventListener('levelComplete', this.handleLevelCompleteEvent.bind(this));
        
        // NO MORE RECURSIVE updateLoop() - this was causing the infinite loops!
        console.log('✅ Game state event listeners set up (NO recursive loops)');
    }
    
    // ========== REMOVED: updateLoop() - This was the problem! ==========
    // The recursive updateLoop() was causing infinite loops and competing with game loop
    
    // ========== HUD UPDATE FUNCTION (Called from game loop) ==========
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
    
    static hideLevelCompleteMessage() {
        console.log('✅ Hiding level complete message');
        
        if (elements.levelCompleteMsg) {
            elements.levelCompleteMsg.style.display = 'none';
            if (this.activeModal === 'levelComplete') {
                this.activeModal = null;
            }
        }
    }
    
    // ========== GAME STATE VISUALS (Called from game loop when needed) ==========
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
                // Hide any active modals when returning to playing state
                if (this.activeModal === 'pause') {
                    this.hidePauseMenu();
                }
                if (this.activeModal === 'levelComplete') {
                    this.hideLevelCompleteMessage();
                }
                break;
                
            case 'loading':
                // Hide level complete message during loading
                if (this.activeModal === 'levelComplete') {
                    this.hideLevelCompleteMessage();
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
    
    // ========== PUBLIC API FOR GAME.JS ==========
    static handleStartGame() {
        console.log('🎮 Start game requested');
        
        if (!elements.playerNameInput) {
            console.error('❌ Player name input not found');
            return false;
        }
        
        const playerName = elements.playerNameInput.value.trim();
        
        // Validate player name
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
        
        try {
            // Start new game with player name
            const success = startNewGame(playerName);
            if (!success) {
                throw new Error('Failed to initialize game state');
            }
            
            // Switch to game view
            this.showGameView();
            
            console.log(`✅ UI prepared for game start: ${playerName}`);
            return true;
            
        } catch (error) {
            console.error('❌ Error starting game:', error);
            alert(`Failed to start game: ${error.message}`);
            return false;
        }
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
                return false;
            }
            
            // Start new game with same player
            const success = startNewGame(playerName);
            if (!success) {
                throw new Error('Failed to restart game state');
            }
            
            // Switch to game view
            this.showGameView();
            
            console.log(`✅ Game restart prepared for ${playerName}`);
            return true;
            
        } catch (error) {
            console.error('❌ Error restarting game:', error);
            alert(`Failed to restart: ${error.message}`);
            await this.handleQuitToMenu();
            return false;
        }
    }
    
    // ========== CLEANUP ==========
    static cleanup() {
        if (!this.initialized) return;
        
        this.hideAllModals();
        this.initialized = false;
        
        console.log('🧹 UI Controller cleaned up');
    }
    
    // ========== DEBUG HELPERS ==========
    static getDebugInfo() {
        return {
            initialized: this.initialized,
            activeModal: this.activeModal,
            lastDisplayValues: { ...this.lastDisplayValues }
        };
    }
}

// ========== EXPORT ==========
export default UIController;