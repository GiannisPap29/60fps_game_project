/**
 * GAMESTATE.JS - Game State Management
 * Manages all game state, player progress, and DOM elements
 */

import { 
    GAME_WIDTH, 
    GAME_HEIGHT, 
    INITIAL_LIVES,
    BALL_SPEED,
    PADDLE_WIDTH,
    PADDLE_HEIGHT,
    PADDLE_Y,
    GAME_STATES 
} from './constants.js';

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
    
    // Level progress
    currentLevel: 1,
    levelsCompleted: 0,
    
    // Ball state
    ball: {
        x: GAME_WIDTH / 2,
        y: GAME_HEIGHT / 2,
        vx: BALL_SPEED * 0.7,   // Initial velocity X
        vy: -BALL_SPEED,        // Initial velocity Y (upward)
        radius: 8,
        stuck: true             // Ball starts stuck to paddle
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
    
    // Player input
    playerNameInput: null,
    startGameBtn: null,
    scoresList: null,
    
    // HUD
    scoreDisplay: null,
    livesDisplay: null,
    levelDisplay: null,
    playerDisplay: null,
    fpsDisplay: null,
    
    // Game area
    gameArea: null,
    ball: null,
    paddle: null,
    bricksContainer: null,
    
    // Messages
    levelCompleteMsg: null,
    gameOverMsg: null,
    pauseMenu: null,
    finalScoreDisplay: null,
    restartBtn: null,
    resumeBtn: null,
    quitBtn: null
};

// ========== INITIALIZATION ==========
export function initElements() {
    console.log('🎮 Initializing DOM elements...');
    
    try {
        // Sections
        elements.playerSection = document.getElementById('playerSection');
        elements.gameContainer = document.getElementById('gameContainer');
        
        // Player input
        elements.playerNameInput = document.getElementById('playerName');
        elements.startGameBtn = document.getElementById('startGame');
        elements.scoresList = document.getElementById('scoresList');
        
        // HUD
        elements.scoreDisplay = document.getElementById('score');
        elements.livesDisplay = document.getElementById('lives');
        elements.levelDisplay = document.getElementById('level');
        elements.playerDisplay = document.getElementById('playerDisplay');
        elements.fpsDisplay = document.getElementById('fps');
        
        // Game area
        elements.gameArea = document.getElementById('gameArea');
        elements.ball = document.getElementById('ball');
        elements.paddle = document.getElementById('paddle');
        elements.bricksContainer = document.getElementById('bricksContainer');
        
        // Messages
        elements.levelCompleteMsg = document.getElementById('levelComplete');
        elements.gameOverMsg = document.getElementById('gameOver');
        elements.pauseMenu = document.getElementById('pauseMenu');
        elements.finalScoreDisplay = document.getElementById('finalScore');
        elements.restartBtn = document.getElementById('restartGame');
        elements.resumeBtn = document.getElementById('resumeGame');
        elements.quitBtn = document.getElementById('quitGame');
        
        // Log which elements were found
        console.log('📋 Element check:');
        console.log('  playerSection:', !!elements.playerSection);
        console.log('  gameContainer:', !!elements.gameContainer);
        console.log('  playerNameInput:', !!elements.playerNameInput);
        console.log('  startGameBtn:', !!elements.startGameBtn);
        console.log('  ball:', !!elements.ball);
        console.log('  paddle:', !!elements.paddle);
        console.log('  bricksContainer:', !!elements.bricksContainer);
        
        // Verify critical elements exist
        const criticalElements = [
            'playerSection', 'gameContainer', 'playerNameInput', 
            'startGameBtn', 'ball', 'paddle', 'bricksContainer'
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

// ========== STATE MANAGEMENT FUNCTIONS ==========

export function resetGameState() {
    console.log('🔄 Resetting game state...');
    
    gameState.score = 0;
    gameState.lives = INITIAL_LIVES;
    gameState.currentLevel = 1;
    gameState.levelsCompleted = 0;
    gameState.isPlaying = false; // Will be set to true when game starts
    gameState.isPaused = false;  // Make sure it's not paused
    gameState.currentState = GAME_STATES.MENU; // Will be changed to PLAYING when game starts
    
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
    
    console.log('✅ Game state reset - ready for new game');
}

export function startNewGame(playerName) {
    console.log(`🎮 Starting new game for player: ${playerName}`);
    
    if (!elements.playerSection || !elements.gameContainer) {
        console.error('❌ Required DOM elements not found!');
        return false;
    }
    
    resetGameState();
    gameState.playerName = playerName;
    gameState.currentState = GAME_STATES.PLAYING; // Should be PLAYING, not PAUSED
    gameState.isPlaying = true;
    gameState.isPaused = false; // Make sure it's not paused
    gameState.levelStats.startTime = Date.now();
    
    // Show game, hide menu
    console.log('🔄 Switching from menu to game view...');
    elements.playerSection.style.display = 'none';
    elements.gameContainer.style.display = 'block';
    
    // Make sure pause menu is hidden
    if (elements.pauseMenu) {
        elements.pauseMenu.style.display = 'none';
    }
    
    console.log('✅ New game state set up successfully - PLAYING mode');
    return true;
}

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

export function gameOver() {
    console.log('💀 Game Over');
    
    gameState.currentState = GAME_STATES.GAME_OVER;
    gameState.isPlaying = false;
    gameState.levelStats.endTime = Date.now();
    
    // Show game over screen
    elements.finalScoreDisplay.textContent = gameState.score;
    elements.gameOverMsg.style.display = 'block';
}

export function levelComplete() {
    console.log(`🎉 Level ${gameState.currentLevel} completed!`);
    
    gameState.currentState = GAME_STATES.LEVEL_COMPLETE;
    gameState.levelsCompleted++;
    gameState.levelStats.endTime = Date.now();
    
    // Calculate level completion bonus
    let bonus = 500;
    if (gameState.levelStats.livesLost === 0) {
        bonus += 1000; // Perfect level bonus
        gameState.levelStats.perfect = true;
    }
    gameState.score += bonus;
    
    // Show level complete message
    elements.levelCompleteMsg.style.display = 'block';
}

export function nextLevel() {
    console.log(`➡️ Advancing to level ${gameState.currentLevel + 1}`);
    
    gameState.currentLevel++;
    gameState.currentState = GAME_STATES.PLAYING;
    
    // Reset level stats for next level
    gameState.levelStats = {
        startTime: Date.now(),
        endTime: 0,
        livesLost: 0,
        perfect: false
    };
    
    // Hide level complete message
    elements.levelCompleteMsg.style.display = 'none';
}

export function returnToMenu() {
    console.log('🔙 Returning to menu');
    
    resetGameState();
    
    // Show menu, hide game
    elements.playerSection.style.display = 'block';
    elements.gameContainer.style.display = 'none';
    
    // Hide any open dialogs
    elements.gameOverMsg.style.display = 'none';
    elements.pauseMenu.style.display = 'none';
    elements.levelCompleteMsg.style.display = 'none';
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