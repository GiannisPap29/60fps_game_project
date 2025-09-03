// Main game loop and state management
// Contains critical 60fps code that must stay together

// Game constants
const GAME_WIDTH = 1000;  
const GAME_HEIGHT = 800;
const HUD_WIDTH = 200;  

// Game states enumeration
const STATES = {
    MENU: 'menu',
    SCENARIO: 'scenario',
    PLAYING: 'playing',
    PAUSED: 'paused',
    LEVEL_COMPLETE: 'levelComplete',
    GAME_OVER: 'gameOver'
};

// Main game state object
const game = {
    state: STATES.MENU,
    score: 0,
    lives: 3,
    level: 1,
    gameTime: 0,           // Current seconds (no longer calculated)
    timerInterval: null,   // Holds the setInterval ID
    playerName: '',
    
    // Ball state properties
    ball: {
        x: GAME_WIDTH / 2,
        y: GAME_HEIGHT - 60,
        vx: 0,
        vy: 0,
        radius: 8,
        speed: 400,
        stuck: true
    },
    
    // Paddle state properties
    paddle: {
        x: (GAME_WIDTH - 120) / 2,
        y: GAME_HEIGHT - 30,
        width: 120,
        height: 20,
        speed: 600
    },
    
    // Brick management arrays for performance optimization
    bricks: [],           // All bricks reference array
    activeBricks: 0,      // Count of non-destroyed bricks
    activeBricksList: [], // Only non-destroyed bricks for collision detection
    
    // Menu navigation state
    selectedOption: 0
};

// Game loop timing variables
let gameRunning = false;
let animationId = null;
let lastTime = 0;

// Array to track bricks that need DOM removal after frame
let bricksToRemove = [];

// Simple FPS counter variables
let frameCount = 0;
let fpsStartTime = 0;


function startTimer() {
    if (game.timerInterval) return; // prevent multiple intervals
    game.timerInterval = setInterval(() => {
        game.gameTime++;
        markHudForUpdate('gameTime');
    }, 1000);
}

function pauseTimer() {
    if (game.timerInterval) {
        clearInterval(game.timerInterval);
        game.timerInterval = null;
    }
}

function resetTimer() {
    pauseTimer();
    game.gameTime = 0;
    markHudForUpdate('gameTime');
}

// UNIFIED 60FPS GAME LOOP - runs continuously for ALL states
function gameLoop(currentTime) {
    if (!gameRunning) return;
    
    // Cap delta time to prevent large time jumps
    const deltaTime = Math.min((currentTime - lastTime) / 1000, 1/30);
    lastTime = currentTime;
    
    // Update based on current game state
    updateByState(deltaTime);
    
    // Render based on current game state  
    renderByState(currentTime);
    
    // Clean up destroyed bricks outside critical path
    cleanupDestroyedBricks();
    
    // Request next frame - ALWAYS continues regardless of state
    animationId = requestAnimationFrame(gameLoop);
}

// State-based update system for 60fps across all states
function updateByState(deltaTime) {
    switch(game.state) {
        case STATES.MENU:
            updateMainMenu(deltaTime);
            break;
            
        case STATES.SCENARIO:
            updateScenarioMenu(deltaTime);
            break;
            
        case STATES.PLAYING:
            updateGameplay(deltaTime);
            break;
            
        case STATES.PAUSED:
            updatePauseMenu(deltaTime);
            break;
            
        case STATES.LEVEL_COMPLETE:
            updateLevelCompleteMenu(deltaTime);
            break;
            
        case STATES.GAME_OVER:
            updateGameOverMenu(deltaTime);
            break;
    }
}

// Main menu update function for 60fps animations
function updateMainMenu(deltaTime) {
    const time = performance.now() * 0.001; // Convert to seconds
    
    // Breathing title effect
    const scale = 1 + Math.sin(time * 2) * 0.02; // 2% scale variation
    const title = document.querySelector('h1');
    if (title) {
        title.style.transform = `scale(${scale})`;
    }
    
    // Glow pulse on input
    const glow = 0.5 + Math.sin(time * 3) * 0.3; // Pulse between 0.2-0.8
    elements.playerNameInput.style.boxShadow = `0 0 ${10 + glow * 10}px rgba(0, 170, 255, ${glow})`;
}

// Scenario menu update function
function updateScenarioMenu(deltaTime) {
    const time = performance.now() * 0.001; // Convert to seconds
    
    // Gentle popup breathing effect
    const scale = 1 + Math.sin(time * 1.5) * 0.01; // 1% scale variation
    if (elements.scenarioPopup) {
        elements.scenarioPopup.style.transform = `scale(${scale})`;
    }
    
    // Border glow animation
    const glow = 0.4 + Math.sin(time * 2.5) * 0.4; // Pulse between 0-0.8
    if (elements.scenarioPopup) {
        elements.scenarioPopup.style.borderColor = `rgba(0, 170, 255, ${glow})`;
        elements.scenarioPopup.style.boxShadow = `0 0 ${15 + glow * 15}px rgba(0, 170, 255, ${glow * 0.5})`;
    }
}

// Gameplay-specific update function
function updateGameplay(deltaTime) {
    const time = performance.now() * 0.001; // Convert to seconds
    
    // Floating title animation for 60fps visual feedback
    const titleElement = document.getElementById('floatingTitle');
    if (titleElement) {
        // Gentle floating effect
        const floatY = Math.sin(time * 1.5) * 3; // 3px vertical float
        const scale = 1 + Math.sin(time * 2.2) * 0.015; // 1.5% scale breathing
        const glow = 0.6 + Math.sin(time * 3.5) * 0.3; // Glow pulse
        
        titleElement.style.transform = `translateX(-50%) translateY(${floatY}px) scale(${scale})`;
        titleElement.style.textShadow = `0 0 ${8 + glow * 12}px rgba(0, 255, 136, ${glow})`;
        
        // Fade out slightly when ball is launched for less distraction
        const opacity = game.ball.stuck ? 1 : 0.7;
        titleElement.style.opacity = opacity;
    }
    
    // REMOVED: Timer update logic (now handled by setInterval)
    
    // Update all game entities
    updatePaddle(deltaTime);
    updateBall(deltaTime);
    checkCollisions();
    
    // Check win condition
    if (game.activeBricks === 0) {
        levelComplete();
    }
}
// Pause menu update function
function updatePauseMenu(deltaTime) {
    const time = performance.now() * 0.001; // Convert to seconds
    
    // Gentle background pulse
    const backgroundOpacity = 0.85 + Math.sin(time * 1.8) * 0.05; // Subtle opacity variation
    if (elements.pauseMenu) {
        elements.pauseMenu.style.backgroundColor = `rgba(0, 0, 0, ${backgroundOpacity})`;
    }
    
    // Selection highlight breathing effect
    const selectedBtn = document.querySelector('.pause-option.selected');
    if (selectedBtn) {
        const glowIntensity = 0.6 + Math.sin(time * 4) * 0.3;
        selectedBtn.style.boxShadow = `0 0 ${15 + glowIntensity * 10}px rgba(0, 170, 255, ${glowIntensity})`;
    }
}

// Level complete menu update function
function updateLevelCompleteMenu(deltaTime) {
    const time = performance.now() * 0.001; // Convert to seconds
    
    // Victory celebration pulse
    const scale = 1 + Math.sin(time * 3) * 0.03; // 3% scale variation for celebration
    if (elements.levelComplete) {
        elements.levelComplete.style.transform = `scale(${scale})`;
    }
    
    // Success glow effect
    const glow = 0.5 + Math.sin(time * 2.2) * 0.4; // Green victory glow
    if (elements.levelComplete) {
        elements.levelComplete.style.boxShadow = `0 0 ${20 + glow * 20}px rgba(0, 255, 0, ${glow * 0.6})`;
    }
}

// Game over menu update function
function updateGameOverMenu(deltaTime) {
    const time = performance.now() * 0.001; // Convert to seconds
    
    // Slow dramatic breathing effect
    const scale = 1 + Math.sin(time * 1.2) * 0.015; // 1.5% scale variation
    if (elements.gameOver) {
        elements.gameOver.style.transform = `scale(${scale})`;
    }
    
    // Red warning glow for game over
    const glow = 0.3 + Math.sin(time * 2.8) * 0.3; // Red dramatic pulse
    if (elements.gameOver) {
        elements.gameOver.style.boxShadow = `0 0 ${18 + glow * 15}px rgba(255, 68, 68, ${glow * 0.7})`;
    }
    
    // Selection highlight for game over options
    const selectedBtn = document.querySelector('.game-over-option.selected');
    if (selectedBtn) {
        const selectionGlow = 0.5 + Math.sin(time * 4.5) * 0.4;
        selectedBtn.style.boxShadow = `0 0 ${12 + selectionGlow * 8}px rgba(0, 170, 255, ${selectionGlow})`;
    }
}

// Start the main game loop
function startGameLoop() {
    gameRunning = true;
    lastTime = performance.now();
    gameLoop(lastTime);
}


// Initialize game when DOM is ready
function initGame() {
    if (!initElements()) return false;
    setupInput();
    game.state = STATES.MENU; 
    startGameLoop();
    loadHighScores(); 
    return true;
}

// Game initialization entry point
document.addEventListener('DOMContentLoaded', () => {
    if (!initGame()) {
        console.error('Game initialization failed');
        document.body.innerHTML = '<div style="color: red; text-align: center; padding: 50px;">Game failed to load. Please refresh the page.</div>';
    }
});