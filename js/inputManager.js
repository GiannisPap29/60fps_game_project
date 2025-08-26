/**
 * INPUTMANAGER.JS - Simplified, Keep Original Class Name
 * Only handles: Left Arrow, Right Arrow, Enter, Space
 * Game Over navigation: Arrow keys to select, Enter to confirm
 */

class InputManager {
    static keys = new Set();
    static previousKeys = new Set();
    
    // Game Over navigation
    static gameOverSelection = 0; // 0 = Play Again, 1 = Back to Menu
    
    // Level advance cooldown to prevent rapid-fire advancing
    static lastLevelAdvanceTime = 0;
    static LEVEL_ADVANCE_COOLDOWN = 1000; // 1 second cooldown
    
    static initialized = false;
    
    static init() {
        if (this.initialized) {
            console.warn('⚠️ InputManager already initialized');
            return;
        }
        
        console.log('🎮 Initializing InputManager...');
        
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
        document.addEventListener('keyup', this.handleKeyUp.bind(this));
        document.addEventListener('contextmenu', (e) => e.preventDefault());
        
        this.initialized = true;
        console.log('✅ InputManager initialized');
    }
    
    static cleanup() {
        if (!this.initialized) return;
        
        document.removeEventListener('keydown', this.handleKeyDown.bind(this));
        document.removeEventListener('keyup', this.handleKeyUp.bind(this));
        
        this.keys.clear();
        this.previousKeys.clear();
        this.initialized = false;
        
        console.log('🧹 InputManager cleaned up');
    }
    
    static handleKeyDown(event) {
        const activeElement = document.activeElement;
        if (activeElement && activeElement.tagName === 'INPUT' && !activeElement.dataset.gameInput) {
            // Allow Enter in name input
            if (event.code === 'Enter') {
                event.preventDefault();
                this.handleGameInput('Enter');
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
            
            switch (currentState) {
                case 'menu':
                    if (keyCode === 'Enter') {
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
                            import('./physics.js').then(({ launchBall }) => {
                                launchBall();
                            });
                        } else {
                            import('./gameState.js').then(({ pauseGame }) => {
                                pauseGame();
                            });
                        }
                    }
                    break;
                    
                case 'paused':
                    if (keyCode === 'Space') {
                        import('./gameState.js').then(({ resumeGame }) => {
                            resumeGame();
                        });
                    }
                    break;
                    
                case 'levelComplete':
                    if (keyCode === 'Space' || keyCode === 'Enter') {
                        import('./game.js').then(({ advanceToNextLevel }) => {
                            advanceToNextLevel();
                        });
                    }
                    break;
                    
                case 'gameOver':
                    this.handleGameOverInput(keyCode);
                    break;
            }
        });
    }
    
    static handleGameOverInput(keyCode) {
        switch (keyCode) {
            case 'ArrowLeft':
            case 'ArrowRight':
                this.gameOverSelection = (this.gameOverSelection + 1) % 2;
                this.updateGameOverSelection();
                break;
                
            case 'Enter':
            case 'Space':
                this.confirmGameOverSelection();
                break;
        }
    }
    
    static updateGameOverSelection() {
        const playAgainBtn = document.getElementById('playAgainBtn');
        const quitToMenuBtn = document.getElementById('quitToMenuBtn');
        
        if (playAgainBtn && quitToMenuBtn) {
            playAgainBtn.classList.remove('selected');
            quitToMenuBtn.classList.remove('selected');
            
            if (this.gameOverSelection === 0) {
                playAgainBtn.classList.add('selected');
            } else {
                quitToMenuBtn.classList.add('selected');
            }
        }
    }
    
    static confirmGameOverSelection() {
        import('./uiController.js').then(({ default: UIController }) => {
            if (this.gameOverSelection === 0) {
                const success = UIController.handlePlayAgain();
                if (success) {
                    import('./game.js').then(({ startGame }) => {
                        startGame();
                    });
                }
            } else {
                UIController.handleQuitToMenu();
            }
        });
        
        this.gameOverSelection = 0; // Reset selection
    }
    
    // Keep original methods for game loop
    static isKeyPressed(keyCode) {
        return this.keys.has(keyCode) || 
               this.keys.has('Key' + keyCode) ||
               (keyCode === 'Space' && this.keys.has('Space'));
    }
    
    static getHorizontalInput() {
        let horizontal = 0;
        if (this.isKeyPressed('ArrowLeft') || this.isKeyPressed('A')) horizontal -= 1;
        if (this.isKeyPressed('ArrowRight') || this.isKeyPressed('D')) horizontal += 1;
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
            lastLevelAdvanceTime: this.lastLevelAdvanceTime,
            levelAdvanceCooldown: this.LEVEL_ADVANCE_COOLDOWN
        };
    }
}

export default InputManager;