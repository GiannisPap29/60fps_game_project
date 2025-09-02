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
    startTime: 0,
    gameTime: 0,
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

// Main game loop with 60fps optimization
function gameLoop(currentTime) {
    if (!gameRunning) return;
    
    // Cap delta time to prevent large time jumps
    const deltaTime = Math.min((currentTime - lastTime) / 1000, 1/30);
    lastTime = currentTime;
    
    // Update game state
    update(deltaTime);
    
    // Render frame with batched updates
    render(currentTime);
    
    // Clean up destroyed bricks outside critical path
    cleanupDestroyedBricks();
    
    // Request next frame
    animationId = requestAnimationFrame(gameLoop);
}

// Main update function called every frame
function update(deltaTime) {
    if (game.state !== STATES.PLAYING) return;
    
    // Update game timer
    const newGameTime = Math.floor((performance.now() - game.startTime) / 1000);
    if (newGameTime !== game.gameTime) {
        game.gameTime = newGameTime;
        markHudForUpdate('gameTime');
    }
    
    // Update all game entities
    updatePaddle(deltaTime);
    updateBall(deltaTime);
    checkCollisions();
    
    // Check win condition
    if (game.activeBricks === 0) {
        levelComplete();
    }
}

// Start the main game loop
function startGameLoop() {
    gameRunning = true;
    lastTime = performance.now();
    gameLoop(lastTime);
}

// Stop the main game loop
function stopGameLoop() {
    gameRunning = false;
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
}

// Initialize game when DOM is ready
function initGame() {
    // Initialize all subsystems
    if (!initElements()) return false;
    setupInput();
    showMainMenu();
    return true;
}

// Game initialization entry point
document.addEventListener('DOMContentLoaded', () => {
    if (!initGame()) {
        console.error('Game initialization failed');
        document.body.innerHTML = '<div style="color: red; text-align: center; padding: 50px;">Game failed to load. Please refresh the page.</div>';
    }
});