/**
 * UICONTROLLER.JS - Optimized UI Controller
 * Smart caching, pre-generated strings, and minimal DOM updates for maximum performance
 */

import { elements, gameState, startNewGame, returnToMenu, getFormattedGameTime } from './gameState.js';
import { startGame, stopGame } from './game.js';
import { loadAndDisplayTop5 } from './player.js';
import InputManager from './inputManager.js';
import GamePreloader from './preloader.js';

// UI STATE MANAGEMENT
class UIController {
    static initialized = false;
    static activeModal = null;
    
    // ========== PERFORMANCE OPTIMIZATIONS ==========
    
    // Smart caching system - only update when values actually change
    static displayCache = {
        score: -1,
        lives: -1,
        level: -1,
        time: '',
        fps: -1,
        
        // Pre-generated strings to avoid repeated string operations
        scoreText: '',
        livesText: '',
        levelText: '',
        timeText: '',
        fpsText: ''
    };
    
    // Pre-calculated number formatting cache
    static numberFormatCache = new Map();
    
    // Color state cache for lives display
    static livesColorState = null;
    
    // Performance monitoring
    static updateSkipCounter = 0;
    static lastUpdateTime = 0;
    
    // ========== INITIALIZATION ==========
    static async init() {
        if (this.initialized) {
            console.warn('UIController already initialized');
            return;
        }
        
        console.log('🖥️ Initializing optimized UI Controller...');
        
        try {
            // Pre-generate number format cache
            this.preGenerateFormatCache();
            
            // Setup game state listeners
            this.setupGameStateUpdates();
            
            // Initialize UI state
            this.showMainMenu();
            this.focusPlayerInput();
            
            this.initialized = true;
            console.log('✅ Optimized UI Controller initialized');
            
        } catch (error) {
            console.error('❌ UI Controller initialization failed:', error);
            throw error;
        }
    }
    
    // ========== PRE-GENERATE FORMATTING CACHE ==========
    static preGenerateFormatCache() {
        console.log('🔢 Pre-generating number format cache...');
        
        // Pre-generate common score ranges (0 to 100,000)
        const ranges = [
            [0, 1000, 1],           // 0-1000 every 1
            [1000, 10000, 10],      // 1K-10K every 10
            [10000, 100000, 100]    // 10K-100K every 100
        ];
        
        ranges.forEach(([start, end, step]) => {
            for (let i = start; i < end; i += step) {
                this.numberFormatCache.set(i, i.toLocaleString());
            }
        });
        
        console.log(`✅ Cached ${this.numberFormatCache.size} formatted numbers`);
    }
    
    // ========== FAST NUMBER FORMATTING ==========
    static getFormattedNumber(num) {
        // Check cache first
        if (this.numberFormatCache.has(num)) {
            return this.numberFormatCache.get(num);
        }
        
        // Generate and cache if not found
        const formatted = num.toLocaleString();
        
        // Only cache if reasonable size (prevent memory bloat)
        if (this.numberFormatCache.size < 10000) {
            this.numberFormatCache.set(num, formatted);
        }
        
        return formatted;
    }
    
    // ========== GAME STATE EVENT LISTENERS ==========
    static setupGameStateUpdates() {
        document.addEventListener('gameOver', this.handleGameOverEvent.bind(this));
        document.addEventListener('levelComplete', this.handleLevelCompleteEvent.bind(this));
        
        console.log('📡 Game state event listeners set up');
    }
    
    // ========== ULTRA-OPTIMIZED HUD UPDATE ==========
    static updateHUD() {
        const now = performance.now();
        
        // Adaptive update frequency - skip updates if running slow
        if (now - this.lastUpdateTime < 16.67) { // Less than 1 frame
            this.updateSkipCounter++;
            if (this.updateSkipCounter < 3) { // Skip max 3 updates
                return;
            }
        }
        
        this.updateSkipCounter = 0;
        this.lastUpdateTime = now;
        
        let needsUpdate = false;
        
        // Score update with smart caching
        if (gameState.score !== this.displayCache.score) {
            this.displayCache.score = gameState.score;
            this.displayCache.scoreText = `Score: ${this.getFormattedNumber(gameState.score)}`;
            
            if (elements.scoreDisplay) {
                elements.scoreDisplay.textContent = this.displayCache.scoreText;
            }
            needsUpdate = true;
        }
        
        // Lives update with color state caching
        if (gameState.lives !== this.displayCache.lives) {
            this.displayCache.lives = gameState.lives;
            this.displayCache.livesText = `Lives: ${gameState.lives}`;
            
            if (elements.livesDisplay) {
                elements.livesDisplay.textContent = this.displayCache.livesText;
                
                // Smart color caching - only change when needed
                const newColorState = gameState.lives <= 1 ? 'critical' : 
                                    gameState.lives <= 2 ? 'warning' : 'safe';
                
                if (this.livesColorState !== newColorState) {
                    this.livesColorState = newColorState;
                    
                    switch (newColorState) {
                        case 'critical':
                            elements.livesDisplay.style.color = '#ff4444';
                            break;
                        case 'warning':
                            elements.livesDisplay.style.color = '#ffaa44';
                            break;
                        case 'safe':
                            elements.livesDisplay.style.color = '#44ff44';
                            break;
                    }
                }
            }
            needsUpdate = true;
        }
        
        // Level update
        if (gameState.currentLevel !== this.displayCache.level) {
            this.displayCache.level = gameState.currentLevel;
            this.displayCache.levelText = `Level: ${gameState.currentLevel}`;
            
            if (elements.levelDisplay) {
                elements.levelDisplay.textContent = this.displayCache.levelText;
            }
            needsUpdate = true;
        }
        
        // Time update (most frequent)
        const formattedTime = getFormattedGameTime();
        if (formattedTime !== this.displayCache.time) {
            this.displayCache.time = formattedTime;
            this.displayCache.timeText = `Time: ${formattedTime}`;
            
            if (elements.gameTimeDisplay) {
                elements.gameTimeDisplay.textContent = this.displayCache.timeText;
            }
            needsUpdate = true;
        }
        
        // FPS update (less frequent)
        if (Math.abs(gameState.fps - this.displayCache.fps) > 1) { // Only update if change > 1
            this.displayCache.fps = gameState.fps;
            this.displayCache.fpsText = `FPS: ${Math.round(gameState.fps)}`;
            
            if (elements.fpsDisplay) {
                elements.fpsDisplay.textContent = this.displayCache.fpsText;
                
                // Color code FPS for performance monitoring
                const fps = Math.round(gameState.fps);
                if (fps < 50) {
                    elements.fpsDisplay.style.color = '#ff4444'; // Red for poor performance
                } else if (fps < 58) {
                    elements.fpsDisplay.style.color = '#ffaa44'; // Yellow for warning
                } else {
                    elements.fpsDisplay.style.color = '#44ff44'; // Green for good performance
                }
            }
            needsUpdate = true;
        }
        
        // Performance logging (only when needed)
        if (needsUpdate && gameState.fps < 55) {
            console.warn(`⚠️ HUD update during low FPS: ${Math.round(gameState.fps)}`);
        }
    }
    
    // ========== GAME EVENT HANDLERS ==========
    static handleGameOverEvent(event) {
        console.log('💀 Game over event received');
        this.showGameOverMessage();
    }
    
    static handleLevelCompleteEvent(event) {
        console.log('🎉 Level complete event received');
        this.showLevelCompleteMessage();
    }
    
    // ========== OPTIMIZED VIEW MANAGEMENT ==========
    static showMainMenu() {
        console.log('🏠 Showing main menu');
        
        if (elements.playerSection && elements.gameContainer) {
            elements.playerSection.style.display = 'block';
            elements.gameContainer.style.display = 'none';
        }
        
        this.hideAllModals();
        
        // Smart API loading - only call once per session
        if (!this.showMainMenu.apiCalled) {
            this.showMainMenu.apiCalled = true;
            console.log('📊 Loading highscores (first time this session)...');
            
            // Load with preloader status check
            if (GamePreloader.isReady()) {
                console.log('✅ Using optimized loading with preloader ready');
            }
            loadAndDisplayTop5();
        } else {
            console.log('📋 Highscores already loaded this session');
        }
    }
    
    static showGameView() {
        console.log('🎮 Showing game view');
        
        if (elements.playerSection && elements.gameContainer) {
            elements.playerSection.style.display = 'none';
            elements.gameContainer.style.display = 'block';
        }
        
        this.hideAllModals();
        
        // Reset display cache for fresh game
        this.resetDisplayCache();
    }
    
    static resetDisplayCache() {
        this.displayCache.score = -1;
        this.displayCache.lives = -1;
        this.displayCache.level = -1;
        this.displayCache.time = '';
        this.displayCache.fps = -1;
        this.livesColorState = null;
    }
    
    // ========== MODAL MANAGEMENT ==========
    static hideAllModals() {
        const modals = [
            elements.gameOverMsg,
            elements.levelCompleteMsg,
            elements.pauseMenu
        ];
        
        modals.forEach(modal => {
            if (modal) modal.style.display = 'none';
        });
        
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
        
        // Update final score with cached formatting
        const finalScoreElement = document.getElementById('finalScore');
        if (finalScoreElement) {
            finalScoreElement.textContent = this.getFormattedNumber(gameState.score);
        }
        
        if (elements.gameOverMsg) {
            elements.gameOverMsg.style.display = 'block';
            this.activeModal = 'gameOver';
            
            // Initialize selection UI
            InputManager.initializeGameOverSelection();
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
    
    // ========== OPTIMIZED GAME STATE VISUALS ==========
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
                if (this.activeModal === 'levelComplete') {
                    this.hideLevelCompleteMessage();
                }
                break;
                
            case 'loading':
                if (this.activeModal === 'levelComplete') {
                    this.hideLevelCompleteMessage();
                }
                break;
        }
    }
    
    // ========== OPTIMIZED INPUT HELPERS ==========
    static focusPlayerInput() {
        if (elements.playerNameInput && document.activeElement !== elements.playerNameInput) {
            elements.playerNameInput.focus();
        }
    }
    
    static clearPlayerInput() {
        if (elements.playerNameInput) {
            elements.playerNameInput.value = '';
        }
    }
    
    // ========== GAME CONTROL API ==========
    static handleStartGame() {
        console.log('🚀 Start game requested');
        
        if (!elements.playerNameInput) {
            console.error('❌ Player name input not found');
            return false;
        }
        
        const playerName = elements.playerNameInput.value.trim();
        
        // Fast validation
        if (!playerName) {
            alert('Please enter your name!');
            this.focusPlayerInput();
            return false;
        }
        
        if (playerName.length > 20) {
            alert('Name too long! Maximum 20 characters.');
            this.focusPlayerInput();
            return false;
        }
        
        try {
            // Start new game
            const success = startNewGame(playerName);
            if (!success) {
                throw new Error('Failed to initialize game state');
            }
            
            // Switch to optimized game view
            this.showGameView();
            
            console.log(`✅ UI prepared for optimized game start: ${playerName}`);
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
            stopGame();
            returnToMenu();
            
            // Reset for fresh highscores
            this.showMainMenu.apiCalled = false;
            
            this.showMainMenu();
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
            this.hideAllModals();
            
            const playerName = gameState.playerName;
            if (!playerName) {
                await this.handleQuitToMenu();
                return false;
            }
            
            // Quick restart with same player
            this.activeModal = null;
            
            const success = startNewGame(playerName);
            if (!success) {
                throw new Error('Failed to restart game state');
            }
            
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
    
    // ========== PERFORMANCE MONITORING ==========
    static getUIPerformanceInfo() {
        return {
            cacheHitRatio: (this.numberFormatCache.size / Math.max(gameState.score, 1000)) * 100,
            cachedNumbers: this.numberFormatCache.size,
            updateSkips: this.updateSkipCounter,
            lastUpdateTime: this.lastUpdateTime,
            activeModal: this.activeModal,
            apiCallOptimization: this.showMainMenu.apiCalled
        };
    }
    
    // ========== CLEANUP ==========
    static cleanup() {
        if (!this.initialized) return;
        
        this.hideAllModals();
        this.numberFormatCache.clear();
        this.initialized = false;
        
        console.log('🧹 Optimized UI Controller cleaned up');
    }
    
    // ========== DEBUG INFO ==========
    static getDebugInfo() {
        return {
            initialized: this.initialized,
            activeModal: this.activeModal,
            displayCache: { ...this.displayCache },
            performance: this.getUIPerformanceInfo(),
            preloaderReady: GamePreloader.isReady()
        };
    }
}

export default UIController;