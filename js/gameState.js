/**
 * GAMESTATE.JS - Optimized Game State Management
 * Integrated with preloader for instant DOM access and better performance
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

import GamePreloader from './preloader.js';

// ========== MAIN GAME STATE ==========
export const gameState = {
    // Game flow
    currentState: GAME_STATES.MENU,
    isPlaying: false,
    isPaused: false,
    
    // Player info
    playerName: '',
    score: 0,
    lives: INITIAL_LIVES,
    
    // Game timing
    gameStartTime: 0,
    gameEndTime: 0,
    gameDuration: 0,
    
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

// ========== OPTIMIZED DOM ELEMENTS - Use Preloader Cache ==========
export const elements = {
    // Sections
    playerSection: null,
    gameContainer: null,
    
    // Main menu
    playerNameInput: null,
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
    pauseMenu: null
};

// ========== OPTIMIZED DOM INITIALIZATION ==========
export function initElements() {
    console.log('🎮 Initializing DOM elements with preloader cache...');
    
    try {
        // Use preloader cache first, fallback to getElementById
        const getElement = (id) => GamePreloader.getElement(id) || document.getElementById(id);
        
        // Sections
        elements.playerSection = getElement('playerSection');
        elements.gameContainer = getElement('gameContainer');
        
        // Main menu
        elements.playerNameInput = getElement('playerNameInput');
        elements.highscoresSection = getElement('highscoresSection');
        elements.highscoresList = getElement('highscoresList');
        
        // HUD - Critical performance elements
        elements.scoreDisplay = getElement('score');
        elements.livesDisplay = getElement('lives');
        elements.levelDisplay = getElement('level');
        elements.gameTimeDisplay = getElement('gameTime');
        elements.fpsDisplay = getElement('fps');
        
        // Game area - Most frequently accessed elements
        elements.gameArea = getElement('gameArea');
        elements.ball = getElement('ball');
        elements.paddle = getElement('paddle');
        elements.bricksContainer = getElement('bricksContainer');
        
        // Game messages
        elements.levelCompleteMsg = getElement('levelComplete');
        elements.gameOverMsg = getElement('gameOver');
        elements.pauseMenu = getElement('pauseMenu');
        
        // Verify critical elements exist
        const criticalElements = [
            'playerSection', 'gameContainer', 'playerNameInput',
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
        
        console.log('✅ DOM elements initialized successfully');
        console.log('📊 Preloader status:', GamePreloader.getStatus());
        return true;
        
    } catch (error) {
        console.error('❌ Failed to initialize DOM elements:', error);
        return false;
    }
}

// ========== GAME TIMING FUNCTIONS (Unchanged) ==========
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

// ========== OPTIMIZED STATE MANAGEMENT ==========

export function resetGameState() {
    console.log('🔄 Resetting game state...');
    
    // Reset core state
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
    
    // Complete state reset first
    resetGameState();
    
    // Reset score submission guard for new game
    import('./player.js').then(({ resetScoreSubmission }) => {
        if (resetScoreSubmission) {
            resetScoreSubmission();
        }
    });
    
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

// ========== STATE TRANSITION FUNCTIONS (Unchanged) ==========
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
    console.log('💀 Game Over triggered');
    
    gameState.currentState = GAME_STATES.GAME_OVER;
    gameState.isPlaying = false;
    gameState.isPaused = false;
    
    stopGameTimer();
    gameState.levelStats.endTime = Date.now();
    
    console.log(`Final Score: ${gameState.score} points`);
    console.log(`Game Duration: ${getFormattedGameTime()}`);
    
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
    return true;
}

// ========== SCORE AND LIVES MANAGEMENT (Unchanged) ==========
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
        return false; // No lives remaining
    }
    
    return true; // Still alive
}

// ========== UTILITIES AND DEBUG FUNCTIONS (Unchanged) ==========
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

export function updateFPS(fps) {
    gameState.fps = fps;
}

export function updateFrameStats(frameTime) {
    gameState.lastFrameTime = frameTime;
    gameState.frameCount++;
}

export function validateGameState() {
    const issues = [];
    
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
        },
        preloader: GamePreloader.getStatus()
    };
}

export { gameState as default };