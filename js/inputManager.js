/**
 * INPUTMANAGER.JS - FIXED - Game Over Navigation
 * Ensures game over screen responds properly to inputs
 */

class InputManager {
    static keys = new Set();
    static previousKeys = new Set();
    
    // Game Over navigation
    static gameOverSelection = 0; // 0 = Play Again, 1 = Back to Menu
    
    // Pause menu navigation
    static pauseSelection = 0; // 0 = Resume, 1 = Back to Menu
    
    // Level advance cooldown to prevent rapid-fire advancing
    static lastLevelAdvanceTime = 0;
    static LEVEL_ADVANCE_COOLDOWN = 1000; // 1 second cooldown
    
    static initialized = false;
    
    static init() {
        if (this.initialized) {
            console.warn('InputManager already initialized');
            return;
        }
        
        console.log('Initializing InputManager...');
        
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
        document.addEventListener('keyup', this.handleKeyUp.bind(this));
        document.addEventListener('contextmenu', (e) => e.preventDefault());
        
        this.initialized = true;
        console.log('InputManager initialized');
    }
    
    static cleanup() {
        if (!this.initialized) return;
        
        document.removeEventListener('keydown', this.handleKeyDown.bind(this));
        document.removeEventListener('keyup', this.handleKeyUp.bind(this));
        
        this.keys.clear();
        this.previousKeys.clear();
        this.initialized = false;
        
        console.log('InputManager cleaned up');
    }
    
    static handleKeyDown(event) {
        const activeElement = document.activeElement;
        if (activeElement && activeElement.tagName === 'INPUT' && !activeElement.dataset.gameInput) {
            // Allow Enter and Space in name input
            if (event.code === 'Enter' || event.code === 'Space') {
                event.preventDefault();
                this.handleGameInput(event.code);
            }
            return;
        }
        
        event.preventDefault();
        
        const keyCode = event.code;
        const wasPressed = this.keys.has(keyCode);
        
        this.keys.add(keyCode);
        
        if (!wasPressed) {
            this.handleGameInput(keyCode);
        }
    }
    
    static handleKeyUp(event) {
        const activeElement = document.activeElement;
        if (activeElement && activeElement.tagName === 'INPUT' && !activeElement.dataset.gameInput) {
            return;
        }
        
        event.preventDefault();
        this.keys.delete(event.code);
    }
    
    static handleGameInput(keyCode) {
        import('./gameState.js').then(({ gameState }) => {
            const currentState = gameState.currentState;
            console.log(`Input received: ${keyCode} in state: ${currentState}`);
            
            switch (currentState) {
                case 'menu':
                    // SPACE or ENTER starts game
                    if (keyCode === 'Space' || keyCode === 'Enter') {
                        import('./uiController.js').then(({ default: UIController }) => {
                            const success = UIController.handleStartGame();
                            if (success) {
                                import('./game.js').then(({ startGame }) => {
                                    startGame();
                                });
                            }
                        });
                    }
                    break;
                    
                case 'playing':
                    if (keyCode === 'Space') {
                        if (gameState.ball.stuck) {
                            // Launch ball if stuck
                            import('./physics.js').then(({ launchBall }) => {
                                launchBall();
                            });
                        } else {
                            // Pause game if ball is moving
                            import('./gameState.js').then(({ pauseGame }) => {
                                pauseGame();
                            });
                        }
                    }
                    break;
                    
                case 'paused':
                    this.handlePauseInput(keyCode);
                    break;
                    
                case 'levelComplete':
                    // SPACE or ENTER advances to next level
                    if (keyCode === 'Space' || keyCode === 'Enter') {
                        import('./game.js').then(({ advanceToNextLevel }) => {
                            advanceToNextLevel();
                        });
                    }
                    break;
                    
                case 'gameOver':
                    console.log('Handling game over input:', keyCode);
                    this.handleGameOverInput(keyCode);
                    break;
            }
        });
    }
    
    static handlePauseInput(keyCode) {
        switch (keyCode) {
            case 'ArrowLeft':
                // Move selection LEFT (decrease)
                this.pauseSelection = Math.max(0, this.pauseSelection - 1);
                this.updatePauseSelection();
                break;
                
            case 'ArrowRight':
                // Move selection RIGHT (increase) 
                this.pauseSelection = Math.min(1, this.pauseSelection + 1);
                this.updatePauseSelection();
                break;
                
            case 'Enter':
            case 'Space':
                this.confirmPauseSelection();
                break;
        }
    }
    
    static updatePauseSelection() {
        const resumeBtn = document.getElementById('resumeBtn');
        const pauseQuitBtn = document.getElementById('pauseQuitBtn');
        
        if (resumeBtn && pauseQuitBtn) {
            resumeBtn.classList.remove('selected');
            pauseQuitBtn.classList.remove('selected');
            
            if (this.pauseSelection === 0) {
                resumeBtn.classList.add('selected');
            } else {
                pauseQuitBtn.classList.add('selected');
            }
        }
    }
    
    static confirmPauseSelection() {
        if (this.pauseSelection === 0) {
            // Resume game
            import('./gameState.js').then(({ resumeGame }) => {
                resumeGame();
            });
        } else {
            // Quit to menu
            import('./uiController.js').then(({ default: UIController }) => {
                UIController.handleQuitToMenu();
            });
        }
        
        this.pauseSelection = 0; // Reset selection
    }
    
    // FIXED: Game Over Input with Better Error Handling
    static handleGameOverInput(keyCode) {
        console.log(`Game over input: ${keyCode}, current selection: ${this.gameOverSelection}`);
        
        switch (keyCode) {
            case 'ArrowLeft':
                // Move selection LEFT (decrease)
                const newLeftSelection = Math.max(0, this.gameOverSelection - 1);
                console.log(`Arrow left: ${this.gameOverSelection} -> ${newLeftSelection}`);
                this.gameOverSelection = newLeftSelection;
                this.updateGameOverSelection();
                break;
                
            case 'ArrowRight':
                // Move selection RIGHT (increase) 
                const newRightSelection = Math.min(1, this.gameOverSelection + 1);
                console.log(`Arrow right: ${this.gameOverSelection} -> ${newRightSelection}`);
                this.gameOverSelection = newRightSelection;
                this.updateGameOverSelection();
                break;
                
            case 'Enter':
            case 'Space':
                console.log(`Confirming selection: ${this.gameOverSelection}`);
                this.confirmGameOverSelection();
                break;
                
            default:
                console.log(`Unhandled key in game over: ${keyCode}`);
        }
    }
    
    // FIXED: Better Game Over Selection Update
    static updateGameOverSelection() {
        console.log(`Updating game over selection to: ${this.gameOverSelection}`);
        
        const playAgainBtn = document.getElementById('playAgainBtn');
        const quitToMenuBtn = document.getElementById('quitToMenuBtn');
        
        if (!playAgainBtn || !quitToMenuBtn) {
            console.error('Game over buttons not found!', {
                playAgainBtn: !!playAgainBtn,
                quitToMenuBtn: !!quitToMenuBtn
            });
            return;
        }
        
        // Remove all selections first
        playAgainBtn.classList.remove('selected');
        quitToMenuBtn.classList.remove('selected');
        
        // Add selection to current option
        if (this.gameOverSelection === 0) {
            playAgainBtn.classList.add('selected');
            console.log('Selected: Play Again');
        } else {
            quitToMenuBtn.classList.add('selected');
            console.log('Selected: Back to Menu');
        }
    }
    
    // FIXED: Better Game Over Confirmation
    static confirmGameOverSelection() {
        console.log(`Confirming game over selection: ${this.gameOverSelection}`);
        
        // Reset selections immediately to prevent double-triggers
        const selectedOption = this.gameOverSelection;
        this.gameOverSelection = 0;
        this.pauseSelection = 0;
        
        import('./uiController.js').then(({ default: UIController }) => {
            if (selectedOption === 0) {
                console.log('Executing: Play Again');
                const success = UIController.handlePlayAgain();
                if (success) {
                    // Start game after UI is cleaned up
                    setTimeout(() => {
                        import('./game.js').then(({ startGame }) => {
                            startGame();
                        });
                    }, 100);
                }
            } else {
                console.log('Executing: Quit to Menu');
                UIController.handleQuitToMenu();
            }
        });
    }
    
    // FIXED: Initialize Game Over Selection When Shown
    static initializeGameOverSelection() {
        console.log('Initializing game over selection');
        this.gameOverSelection = 0; // Start with "Play Again"
        
        // Wait a bit for DOM to be ready
        setTimeout(() => {
            this.updateGameOverSelection();
        }, 100);
    }
    
    // Only check for arrow keys (removed A/D support)
    static isKeyPressed(keyCode) {
        return this.keys.has(keyCode) || 
               (keyCode === 'Space' && this.keys.has('Space'));
    }
    
    // Only arrow keys for paddle movement
    static getHorizontalInput() {
        let horizontal = 0;
        if (this.isKeyPressed('ArrowLeft')) horizontal -= 1;
        if (this.isKeyPressed('ArrowRight')) horizontal += 1;
        return horizontal;
    }
    
    static update() {
        this.previousKeys.clear();
        this.keys.forEach(key => this.previousKeys.add(key));
    }
    
    static getDebugInfo() {
        return {
            initialized: this.initialized,
            pressedKeys: Array.from(this.keys),
            gameOverSelection: this.gameOverSelection,
            pauseSelection: this.pauseSelection,
            lastLevelAdvanceTime: this.lastLevelAdvanceTime,
            levelAdvanceCooldown: this.LEVEL_ADVANCE_COOLDOWN
        };
    }
}

export default InputManager;