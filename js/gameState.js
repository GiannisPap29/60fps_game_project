/**
 * GAMESTATE.JS - Pure Game State Management (CLEANED)
 * Removed: UI manipulation, input handling, DOM updates
 * Focus: State management, state transitions, data integrity only
 */

import { 
    GAME_WIDTH, 
    GAME_HEIGHT, 
    INITIAL_LIVES,
    BALL_SPEED,
    PADDLE_WIDTH,
    PADDLE_HEIGHT,
    PADDLE_Y,
    GAME_STATES,
    LEVEL_MESSAGES,
} from './constants.js';

// ========== MAIN GAME STATE ==========
export const gameState = {
    // Game flow
    currentState: GAME_STATES.MENU,
    isPlaying: false,
    isPaused: false,
    
    // Player info - Clean player name handling
    playerName: '', // Set once when starting game, never reset unnecessarily
    score: 0,
    lives: INITIAL_LIVES,
    
    // Game timing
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

// ========== DOM ELEMENTS (UNCHANGED) ==========
export const elements = {
    // Sections
    playerSection: null,
    gameContainer: null,
    
    // Main menu
    gameStartBtn: null,
    highscoresSection: null,
    highscoresList: null,
    
    // HUD
    scoreDisplay: null,
    livesDisplay: null,
    levelDisplay: null,
    gameTimeDisplay: null,
    fpsDisplay: null,
    
    // Game area
    gameArea: null,
    ball: null,
    paddle: null,
    bricksContainer: null,
    
    // Game messages
    levelCompleteMsg: null,
    gameOverMsg: null,
    pauseMenu: null,
    resumeBtn: null,
    quitBtn: null,
    
    // Score submission modal
    scoreSubmissionModal: null,
    finalScoreDisplay: null,
    finalTimeDisplay: null,
    playerNameInput: null,
    submitScoreBtn: null,
    
    // Leaderboard modal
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
    backToMenuBtn: null,
    quitToMenuBtn: null
};

// ========== DOM ELEMENTS INITIALIZATION (UNCHANGED) ==========
export function initElements() {
    console.log('🎮 Initializing DOM elements...');
    
    try {
        // Sections
        elements.playerSection = document.getElementById('playerSection');
        elements.gameContainer = document.getElementById('gameContainer');
        
        // Main menu
        elements.gameStartBtn = document.getElementById('startGame');
        elements.playerNameInput = document.getElementById('playerNameInput');
        elements.highscoresSection = document.getElementById('highscoresSection');
        elements.highscoresList = document.getElementById('highscoresList');
        
        // HUD
        elements.scoreDisplay = document.getElementById('score');
        elements.livesDisplay = document.getElementById('lives');
        elements.levelDisplay = document.getElementById('level');
        elements.gameTimeDisplay = document.getElementById('gameTime');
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
        
        // Score submission modal
        elements.scoreSubmissionModal = document.getElementById('scoreSubmissionModal');
        elements.finalScoreDisplay = document.getElementById('finalScoreDisplay');
        elements.finalTimeDisplay = document.getElementById('finalTimeDisplay');
        elements.submitScoreBtn = document.getElementById('submitScore');
        
        // Leaderboard modal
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
            throw new Error(`Critical elements missing: ${missingElements.join(', ')}`);
        }
        
        console.log('✅ All DOM elements initialized successfully');
        return true;
        
    } catch (error) {
        console.error('❌ Failed to initialize DOM elements:', error);
        return false;
    }
}

// ========== GAME TIMING FUNCTIONS ==========
export function startGameTimer() {
    gameState.gameStartTime = Date.now();
    gameState.gameDuration = 0;
    console.log('⏱️ Game timer started');
}

export function updateGameTimer() {
    if (gameState.gameStartTime && gameState.currentState === GAME_STATES.PLAYING) {
        const currentTime = Date.now();
        gameState.gameDuration = Math.floor((currentTime - gameState.gameStartTime) / 1000);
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

// ========== PURE STATE MANAGEMENT FUNCTIONS ==========

export function resetGameState() {
    console.log('🔄 Resetting game state...');
    
    // Clean reset - don't save/restore playerName unnecessarily
    // playerName should only be set when actually starting a game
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
    
    // Reset level stats
    gameState.levelStats = {
        startTime: 0,
        endTime: 0,
        livesLost: 0,
        perfect: false
    };
    
    console.log('✅ Game state reset complete');
}

export function startNewGame(playerName) {
    console.log('🎮 Starting new game...');
    
    // Validate player name
    if (!playerName || playerName.trim().length === 0) {
        throw new Error('Player name is required');
    }
    
    if (playerName.length > 20) {
        throw new Error('Player name too long (max 20 characters)');
    }
    
    // Reset state first
    resetGameState();
    
    // Set player name and game state
    gameState.playerName = playerName.trim();
    gameState.currentState = GAME_STATES.PLAYING;
    gameState.isPlaying = true;
    gameState.isPaused = false;
    
    // Start timers
    startGameTimer();
    gameState.levelStats.startTime = Date.now();
    
    console.log(`✅ New game started for player: ${gameState.playerName}`);
    return true;
}

// ========== STATE TRANSITION FUNCTIONS (NO UI MANIPULATION) ==========
export function pauseGame() {
    if (gameState.currentState === GAME_STATES.PLAYING) {
        gameState.currentState = GAME_STATES.PAUSED;
        gameState.isPaused = true;
        console.log('⏸️ Game state: PAUSED');
        return true;
    }
    return false;
}

export function resumeGame() {
    if (gameState.currentState === GAME_STATES.PAUSED) {
        gameState.currentState = GAME_STATES.PLAYING;
        gameState.isPaused = false;
        console.log('▶️ Game state: PLAYING');
        return true;
    }
    return false;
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
    
    console.log(`✅ Level complete bonus: ${bonus} points`);
    return { bonus, perfect: gameState.levelStats.perfect };
}

export function gameOver() {
    console.log('💀 Game Over');
    
    gameState.currentState = GAME_STATES.GAME_OVER;
    gameState.isPlaying = false;
    stopGameTimer();
    gameState.levelStats.endTime = Date.now();
    
    console.log(`🏁 Final Score: ${gameState.score} points`);
    console.log(`⏱️ Game Duration: ${getFormattedGameTime()}`);
    
    return {
        finalScore: gameState.score,
        gameTime: getFormattedGameTime(),
        playerName: gameState.playerName
    };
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
    
    return gameState.currentLevel;
}

export function returnToMenu() {
    console.log('🏠 Returning to menu');
    
    resetGameState();
    // Don't clear playerName here - let UI handle it
    return true;
}

// ========== SCORE AND LIVES MANAGEMENT ==========
export function addScore(points) {
    if (points > 0) {
        gameState.score += points;
        console.log(`💰 Score: ${gameState.score} (+${points})`);
    }
    return gameState.score;
}

export function loseLife() {
    gameState.lives--;
    gameState.levelStats.livesLost++;
    console.log(`💔 Life lost. Lives remaining: ${gameState.lives}`);
    
    if (gameState.lives <= 0) {
        // Don't call gameOver() here - let the caller handle it
        return false; // No lives remaining
    }
    
    return true; // Still alive
}

export function addLife() {
    if (gameState.lives < 5) { // Max 5 lives
        gameState.lives++;
        console.log(`💚 Extra life! Lives: ${gameState.lives}`);
    }
    return gameState.lives;
}

// ========== LEVEL MESSAGE HELPERS ==========
export function getLevelCompleteMessage(levelNumber) {
    const levelMessage = LEVEL_MESSAGES[levelNumber] || LEVEL_MESSAGES.default;
    
    return {
        title: levelMessage.title,
        message: levelMessage.message,
        tip: levelMessage.tip,
        level: levelNumber,
        score: gameState.score,
        bonus: gameState.levelStats.perfect ? 1500 : 500,
        perfect: gameState.levelStats.perfect
    };
}

// ========== GAME STATISTICS ==========
export function getGameStats() {
    return {
        currentLevel: gameState.currentLevel,
        levelsCompleted: gameState.levelsCompleted,
        score: gameState.score,
        lives: gameState.lives,
        gameDuration: gameState.gameDuration,
        formattedTime: getFormattedGameTime(),
        currentState: gameState.currentState,
        isPlaying: gameState.isPlaying,
        isPaused: gameState.isPaused,
        playerName: gameState.playerName,
        activeBricks: gameState.activeBricks,
        totalBricks: gameState.totalBricks,
        fps: gameState.fps
    };
}

export function getLevelStats() {
    const duration = gameState.levelStats.endTime ? 
        (gameState.levelStats.endTime - gameState.levelStats.startTime) / 1000 : 
        (Date.now() - gameState.levelStats.startTime) / 1000;
    
    return {
        level: gameState.currentLevel,
        startTime: gameState.levelStats.startTime,
        endTime: gameState.levelStats.endTime,
        duration: Math.floor(duration),
        livesLost: gameState.levelStats.livesLost,
        perfect: gameState.levelStats.perfect,
        bricksRemaining: gameState.activeBricks,
        totalBricks: gameState.totalBricks
    };
}

// ========== PERFORMANCE TRACKING ==========
export function updateFPS(fps) {
    gameState.fps = fps;
}

export function updateFrameStats(frameTime) {
    gameState.lastFrameTime = frameTime;
    gameState.frameCount++;
}

// ========== STATE VALIDATION ==========
export function validateGameState() {
    const issues = [];
    
    // Check for invalid values
    if (gameState.score < 0) {
        issues.push('Negative score');
        gameState.score = 0;
    }
    
    if (gameState.lives < 0) {
        issues.push('Negative lives');
        gameState.lives = 0;
    }
    
    if (gameState.currentLevel < 1) {
        issues.push('Invalid level');
        gameState.currentLevel = 1;
    }
    
    // Check ball position
    if (isNaN(gameState.ball.x) || isNaN(gameState.ball.y)) {
        issues.push('Ball position corrupted');
        gameState.ball.x = GAME_WIDTH / 2;
        gameState.ball.y = GAME_HEIGHT / 2;
        gameState.ball.stuck = true;
    }
    
    // Check paddle position
    if (isNaN(gameState.paddle.x) || gameState.paddle.x < 0 || gameState.paddle.x > GAME_WIDTH) {
        issues.push('Paddle position corrupted');
        gameState.paddle.x = (GAME_WIDTH - PADDLE_WIDTH) / 2;
    }
    
    return issues;
}

// ========== STATE QUERIES ==========
export function isGameActive() {
    return gameState.isPlaying && !gameState.isPaused;
}

export function isLevelInProgress() {
    return gameState.currentState === GAME_STATES.PLAYING && gameState.isPlaying;
}

export function canPause() {
    return gameState.currentState === GAME_STATES.PLAYING;
}

export function canResume() {
    return gameState.currentState === GAME_STATES.PAUSED;
}

export function isGameOver() {
    return gameState.currentState === GAME_STATES.GAME_OVER;
}

export function isLevelComplete() {
    return gameState.currentState === GAME_STATES.LEVEL_COMPLETE;
}

// ========== SAFE STATE SETTERS ==========
export function setPlayerName(name) {
    if (name && name.trim().length > 0 && name.length <= 20) {
        gameState.playerName = name.trim();
        console.log(`👤 Player name set: ${gameState.playerName}`);
        return true;
    }
    return false;
}

export function setBricksCount(total, active) {
    gameState.totalBricks = Math.max(0, total);
    gameState.activeBricks = Math.max(0, Math.min(active, total));
    
    return {
        total: gameState.totalBricks,
        active: gameState.activeBricks
    };
}

// ========== DEBUG HELPERS ==========
export function getStateDebugInfo() {
    const validation = validateGameState();
    
    return {
        state: { ...gameState },
        validation: validation,
        timing: {
            gameStartTime: gameState.gameStartTime,
            gameEndTime: gameState.gameEndTime,
            gameDuration: gameState.gameDuration,
            formattedTime: getFormattedGameTime(),
            levelStartTime: gameState.levelStats.startTime,
            levelEndTime: gameState.levelStats.endTime
        },
        performance: {
            fps: gameState.fps,
            frameCount: gameState.frameCount,
            lastFrameTime: gameState.lastFrameTime
        }
    };
}

export function forceState(newState) {
    // For debugging only - allows forcing any state
    const oldState = gameState.currentState;
    gameState.currentState = newState;
    gameState.isPlaying = (newState === GAME_STATES.PLAYING);
    gameState.isPaused = (newState === GAME_STATES.PAUSED);
    
    console.log(`🔧 DEBUG: Forced state change ${oldState} -> ${newState}`);
    return oldState;
}

// ========== UTILITY FUNCTIONS ==========
export function hideAllModals() {
    // This function should NOT manipulate DOM directly
    // It should be handled by UI controller
    // Keep this for backward compatibility but mark as deprecated
    console.warn('⚠️ hideAllModals() is deprecated - use UI controller instead');
}

// Export for external access
export { gameState as default };