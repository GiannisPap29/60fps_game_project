/**
 * GAMESTATE.JS - Game State Management
 * Updated for leaderboard system with timing
 */

import { 
    GAME_WIDTH, 
    GAME_HEIGHT, 
    INITIAL_LIVES,
    BALL_SPEED,
    PADDLE_WIDTH,
    PADDLE_HEIGHT,
    PADDLE_Y,
    GAME_STATES ,
    LEVEL_MESSAGES,
} from './constants.js';

// ========== MAIN GAME STATE ==========
export const gameState = {
    // Game flow
    currentState: GAME_STATES.MENU,
    isPlaying: false,
    isPaused: false,
    
    // Player info - NO initial playerName needed
    playerName: '', // Will be set when submitting score
    score: 0,
    lives: INITIAL_LIVES,
    
    // Game timing - NEW
    gameStartTime: 0,
    gameEndTime: 0,
    gameDuration: 0, // in seconds
    
    // Level progress
    currentLevel: 1,
    levelsCompleted: 0,
    
    // Ball state
    ball: {
        x: GAME_WIDTH / 2,
        y: GAME_HEIGHT / 2,
        vx: BALL_SPEED * 0.7,   
        vy: -BALL_SPEED,        
        radius: 8,
        stuck: true             
    },
    
    // Paddle state
    paddle: {
        x: (GAME_WIDTH - PADDLE_WIDTH) / 2,
        y: PADDLE_Y,
        width: PADDLE_WIDTH,
        height: PADDLE_HEIGHT,
        speed: 600
    },
    
    // Bricks state
    bricks: [],
    totalBricks: 0,
    activeBricks: 0,
    
    // Input state
    keys: new Set(),
    
    // Performance tracking
    fps: 60,
    lastFrameTime: 0,
    frameCount: 0,
    
    // Level stats
    levelStats: {
        startTime: 0,
        endTime: 0,
        livesLost: 0,
        perfect: false
    }
};

// ========== DOM ELEMENTS ==========
export const elements = {
    // Sections
    playerSection: null,
    gameContainer: null,
    
    // Main menu - UPDATED
    gameStartBtn: null, // New: just start button, no name input
    highscoresSection: null, // New: top 5 scores display
    highscoresList: null, // New: container for top 5
    
    // HUD - UPDATED
    scoreDisplay: null,
    livesDisplay: null,
    levelDisplay: null,
    gameTimeDisplay: null, // New: game timer
    fpsDisplay: null,
    
    // Game area
    gameArea: null,
    ball: null,
    paddle: null,
    bricksContainer: null,
    
    // Game messages - UPDATED
    levelCompleteMsg: null,
    gameOverMsg: null,
    pauseMenu: null,
    resumeBtn: null,
    quitBtn: null,
    
    // Score submission modal - NEW
    scoreSubmissionModal: null,
    finalScoreDisplay: null,
    finalTimeDisplay: null,
    playerNameInput: null,
    submitScoreBtn: null,
    
    // Leaderboard modal - NEW
    leaderboardModal: null,
    playerStatsDisplay: null,
    congratsText: null,
    leaderboardTable: null,
    leaderboardBody: null,
    paginationControls: null,
    prevPageBtn: null,
    nextPageBtn: null,
    pageInfo: null,
    playAgainBtn: null,
    backToMenuBtn: null
};

// ========== INITIALIZATION ==========
export function initElements() {
    console.log('🎮 Initializing DOM elements...');
    
    try {
        // Sections
        elements.playerSection = document.getElementById('playerSection');
        elements.gameContainer = document.getElementById('gameContainer');
        
        // Main menu - UPDATED
        elements.gameStartBtn = document.getElementById('startGame');
        elements.playerNameInput = document.getElementById('playerNameInput');
        elements.highscoresSection = document.getElementById('highscoresSection');
        elements.highscoresList = document.getElementById('highscoresList');
        
        // HUD - UPDATED
        elements.scoreDisplay = document.getElementById('score');
        elements.livesDisplay = document.getElementById('lives');
        elements.levelDisplay = document.getElementById('level');
        elements.gameTimeDisplay = document.getElementById('gameTime'); // NEW
        elements.fpsDisplay = document.getElementById('fps');
        
        // Game area
        elements.gameArea = document.getElementById('gameArea');
        elements.ball = document.getElementById('ball');
        elements.paddle = document.getElementById('paddle');
        elements.bricksContainer = document.getElementById('bricksContainer');
        
        // Game messages
        elements.levelCompleteMsg = document.getElementById('levelComplete');
        elements.gameOverMsg = document.getElementById('gameOver');
        elements.pauseMenu = document.getElementById('pauseMenu');
        elements.resumeBtn = document.getElementById('resumeGame');
        elements.quitBtn = document.getElementById('quitGame');
        
        // Score submission modal - NEW
        elements.scoreSubmissionModal = document.getElementById('scoreSubmissionModal');
        elements.finalScoreDisplay = document.getElementById('finalScoreDisplay');
        elements.finalTimeDisplay = document.getElementById('finalTimeDisplay');
        elements.playerNameInput = document.getElementById('playerNameInput');
        elements.submitScoreBtn = document.getElementById('submitScore');
        
        // Leaderboard modal - NEW
        elements.leaderboardModal = document.getElementById('leaderboardModal');
        elements.playerStatsDisplay = document.getElementById('playerStatsDisplay');
        elements.congratsText = document.getElementById('congratsText');
        elements.leaderboardTable = document.getElementById('leaderboardTable');
        elements.leaderboardBody = document.getElementById('leaderboardBody');
        elements.paginationControls = document.getElementById('paginationControls');
        elements.prevPageBtn = document.getElementById('prevPage');
        elements.nextPageBtn = document.getElementById('nextPage');
        elements.pageInfo = document.getElementById('pageInfo');
        elements.playAgainBtn = document.getElementById('playAgain');
        elements.backToMenuBtn = document.getElementById('backToMenu');
        elements.quitToMenuBtn = document.getElementById('quitToMenuBtn');        
        // Verify critical elements exist
        const criticalElements = [
            'playerSection', 'gameContainer', 'gameStartBtn',
            'ball', 'paddle', 'bricksContainer', 'highscoresList'
        ];
        
        const missingElements = [];
        for (let elemName of criticalElements) {
            if (!elements[elemName]) {
                missingElements.push(elemName);
            }
        }
        
        if (missingElements.length > 0) {
            console.error('❌ Missing critical elements:', missingElements);
            console.log('📋 Available elements:');
            for (let elemName in elements) {
                console.log(`  ${elemName}:`, !!elements[elemName]);
            }
            throw new Error(`Critical elements missing: ${missingElements.join(', ')}`);
        }
        
        console.log('✅ All DOM elements initialized successfully');
        return true;
        
    } catch (error) {
        console.error('❌ Failed to initialize DOM elements:', error);
        return false;
    }
}

// ========== GAME TIMING FUNCTIONS - NEW ==========

export function startGameTimer() {
    gameState.gameStartTime = Date.now();
    gameState.gameDuration = 0;
    console.log('⏱️ Game timer started');
}

export function updateGameTimer() {
    if (gameState.gameStartTime && gameState.currentState === GAME_STATES.PLAYING) {
        const currentTime = Date.now();
        gameState.gameDuration = Math.floor((currentTime - gameState.gameStartTime) / 1000);
        
        // Update display
        if (elements.gameTimeDisplay) {
            const minutes = Math.floor(gameState.gameDuration / 60);
            const seconds = gameState.gameDuration % 60;
            elements.gameTimeDisplay.textContent = `Time: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }
}

export function stopGameTimer() {
    if (gameState.gameStartTime) {
        gameState.gameEndTime = Date.now();
        gameState.gameDuration = Math.floor((gameState.gameEndTime - gameState.gameStartTime) / 1000);
        console.log(`⏱️ Game timer stopped: ${gameState.gameDuration} seconds`);
    }
}

export function getFormattedGameTime() {
    const minutes = Math.floor(gameState.gameDuration / 60);
    const seconds = gameState.gameDuration % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// ========== STATE MANAGEMENT FUNCTIONS - UPDATED ==========

export function resetGameState() {
    console.log('🔄 Resetting game state...');
    
    // SAVE the player name before reset
    const savedPlayerName = gameState.playerName;
    console.log('💾 Saving player name before reset:', savedPlayerName);
    
    gameState.score = 0;
    gameState.lives = INITIAL_LIVES;
    gameState.currentLevel = 1;
    gameState.levelsCompleted = 0;
    gameState.isPlaying = false;
    gameState.isPaused = false;
    gameState.currentState = GAME_STATES.MENU;
    
    // Reset timing
    gameState.gameStartTime = 0;
    gameState.gameEndTime = 0;
    gameState.gameDuration = 0;
    
    // RESTORE the player name after reset (DON'T clear it!)
    gameState.playerName = savedPlayerName || '';
    console.log('🔄 Player name after reset:', gameState.playerName);
    
    // Reset ball to center
    gameState.ball.x = GAME_WIDTH / 2;
    gameState.ball.y = GAME_HEIGHT / 2;
    gameState.ball.vx = BALL_SPEED * 0.7;
    gameState.ball.vy = -BALL_SPEED;
    gameState.ball.stuck = true;
    
    // Reset paddle to center
    gameState.paddle.x = (GAME_WIDTH - PADDLE_WIDTH) / 2;
    
    // Clear bricks
    gameState.bricks = [];
    gameState.totalBricks = 0;
    gameState.activeBricks = 0;
    
    // Clear input
    gameState.keys.clear();
    
    // Reset level stats
    gameState.levelStats = {
        startTime: 0,
        endTime: 0,
        livesLost: 0,
        perfect: false
    };
    
    console.log('✅ Game state reset - player name preserved:', gameState.playerName);
}

export function startNewGame() {
    console.log('🎮 Starting new game...');
    
    if (!elements.playerSection || !elements.gameContainer) {
        console.error('❌ Required DOM elements not found!');
        return false;
    }
    
    resetGameState();
    gameState.currentState = GAME_STATES.PLAYING;
    gameState.isPlaying = true;
    gameState.isPaused = false;
    
    // Start game timer - NEW
    startGameTimer();
    gameState.levelStats.startTime = Date.now();
    
    // Show game, hide menu
    console.log('🔄 Switching from menu to game view...');
    elements.playerSection.style.display = 'none';
    elements.gameContainer.style.display = 'block';
    
    // Hide all modals
    hideAllModals();
    
    console.log('✅ New game started successfully');
    return true;
}

// ========== UPDATED GAME STATES ==========
export function gameOver() {
    console.log('💀 Game Over');
    
    gameState.currentState = GAME_STATES.GAME_OVER;
    gameState.isPlaying = false;
    stopGameTimer();
    gameState.levelStats.endTime = Date.now();
    
    // Update final score display
    const finalScoreElement = document.getElementById('finalScore');
    if (finalScoreElement) {
        finalScoreElement.textContent = gameState.score.toLocaleString();
    }
    
    // Show game over message
    if (elements.gameOverMsg) {
        elements.gameOverMsg.style.display = 'block';
    }
    
    // NEW: Trigger score submission automatically
    setTimeout(() => {
        const event = new CustomEvent('gameOver');
        document.dispatchEvent(event);
    }, 1000); // Wait 1 second then submit score
}



export function hideAllModals() {
    if (elements.leaderboardModal) elements.leaderboardModal.style.display = 'none';
    if (elements.gameOverMsg) elements.gameOverMsg.style.display = 'none';
    if (elements.pauseMenu) elements.pauseMenu.style.display = 'none';
    if (elements.levelCompleteMsg) elements.levelCompleteMsg.style.display = 'none';
}

// ========== EXISTING FUNCTIONS - MOSTLY UNCHANGED ==========

export function pauseGame() {
    if (gameState.currentState === GAME_STATES.PLAYING) {
        gameState.currentState = GAME_STATES.PAUSED;
        gameState.isPaused = true;
        elements.pauseMenu.style.display = 'block';
        console.log('⏸️ Game paused');
    }
}

export function resumeGame() {
    if (gameState.currentState === GAME_STATES.PAUSED) {
        gameState.currentState = GAME_STATES.PLAYING;
        gameState.isPaused = false;
        elements.pauseMenu.style.display = 'none';
        console.log('▶️ Game resumed');
    }
}

export function levelComplete() {
    console.log(`🎉 Level ${gameState.currentLevel} completed!`);
    
    gameState.currentState = GAME_STATES.LEVEL_COMPLETE;
    gameState.levelsCompleted++;
    gameState.levelStats.endTime = Date.now();
    
    // Calculate level completion bonus
    let bonus = 500;
    if (gameState.levelStats.livesLost === 0) {
        bonus += 1000;
        gameState.levelStats.perfect = true;
    }
    gameState.score += bonus;
    
    // Get custom message for this level
    const levelMessage = LEVEL_MESSAGES[gameState.currentLevel] || LEVEL_MESSAGES.default;
    
    // Update the level complete display with custom message
    updateLevelCompleteDisplay(levelMessage, bonus);
    
    // Show the level complete message
    elements.levelCompleteMsg.style.display = 'block';
}

function updateLevelCompleteDisplay(levelMessage, bonus) {
    // Find the level complete div
    const levelCompleteDiv = elements.levelCompleteMsg;
    
    if (levelCompleteDiv) {
        // Create enhanced HTML content
        let html = `
            <h2>${levelMessage.title}</h2>
            <p class="level-message">${levelMessage.message}</p>
            <div class="level-stats">
                <p><span class="bonus-label">Bonus Points:</span> <span class="bonus-value">+${bonus}</span></p>
        `;
        
        // Add perfect bonus message if achieved
        if (gameState.levelStats.perfect) {
            html += `<p class="perfect-bonus">🏆 Perfect Level! No Lives Lost!</p>`;
        }
        
        html += `
                <p class="current-score">Total Score: ${gameState.score.toLocaleString()}</p>
            </div>
            <div class="level-tip">
                <p><strong>💡 Tip:</strong> ${levelMessage.tip}</p>
            </div>
            <p class="continue-prompt">Press SPACE to continue</p>
        `;
        
        levelCompleteDiv.innerHTML = html;
    }
}

export function nextLevel() {
    console.log(`➡️ Advancing to level ${gameState.currentLevel + 1}`);
    
    gameState.currentLevel++;
    gameState.currentState = GAME_STATES.PLAYING;
    
    gameState.levelStats = {
        startTime: Date.now(),
        endTime: 0,
        livesLost: 0,
        perfect: false
    };
    
    elements.levelCompleteMsg.style.display = 'none';
}

export function returnToMenu() {
    console.log('🔙 Returning to menu');
    
    resetGameState();
    
    // Show menu, hide game
    elements.playerSection.style.display = 'block';
    elements.gameContainer.style.display = 'none';
    
    hideAllModals();
}

// ========== UTILITY FUNCTIONS ==========

export function updateFPS(fps) {
    gameState.fps = fps;
    if (elements.fpsDisplay) {
        elements.fpsDisplay.textContent = `FPS: ${Math.round(fps)}`;
    }
}

export function loseLife() {
    gameState.lives--;
    gameState.levelStats.livesLost++;
    console.log(`💔 Life lost. Lives remaining: ${gameState.lives}`);
    
    if (gameState.lives <= 0) {
        gameOver();
        return false;
    }
    
    // Reset ball to stuck position
    gameState.ball.stuck = true;
    gameState.ball.x = gameState.paddle.x + gameState.paddle.width / 2;
    gameState.ball.y = gameState.paddle.y - gameState.ball.radius - 5;
    
    return true;
}

export function addScore(points) {
    gameState.score += points;
    console.log(`💰 Score: ${gameState.score} (+${points})`);
}