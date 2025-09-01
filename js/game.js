// Game constants
const GAME_WIDTH = 1000;  
const GAME_HEIGHT = 800;
const HUD_WIDTH = 200;  

// Game states
const STATES = {
    MENU: 'menu',
    SCENARIO: 'scenario',
    PLAYING: 'playing',
    PAUSED: 'paused',
    LEVEL_COMPLETE: 'levelComplete',
    ALL_LEVELS_COMPLETE: 'allLevelsComplete',
    GAME_OVER: 'gameOver'
};

// Game state
const game = {
    state: STATES.MENU,
    score: 0,
    lives: 3,
    level: 1,
    startTime: 0,
    gameTime: 0,
    playerName: '',
    
    // Ball state
    ball: {
        x: GAME_WIDTH / 2,
        y: GAME_HEIGHT - 60,
        vx: 0,
        vy: 0,
        radius: 8,
        speed: 400,
        stuck: true
    },
    
    // Paddle state  
    paddle: {
        x: (GAME_WIDTH - 120) / 2,
        y: GAME_HEIGHT - 30,
        width: 120,
        height: 20,
        speed: 600
    },
    
    // OPTIMIZED: Separate active and all brick arrays
    bricks: [],           // All bricks (for reference)
    activeBricks: 0,      // Count of non-destroyed bricks
    activeBricksList: [], // ADDED: Only non-destroyed bricks for collision
    
    // Menu navigation
    selectedOption: 0
};

// OPTIMIZED: Enhanced HUD cache with dirty flags and update batching
const hudCache = {
    score: -1,
    lives: -1,
    level: -1,
    gameTime: -1,
    ballTransform: '',
    paddleTransform: '',
    // ADDED: Dirty flags for batched updates
    hudNeedsUpdate: false,
    hudUpdatesPending: new Set()
};

const MENU_CONFIGS = {
    PAUSE: {
        title: "Game Paused",
        titleColor: "#ffaa00",
        subtitle: null,
        showScore: false,
        option1: { text: "Resume Game", action: "resumeGame" }
    },
    LEVEL_COMPLETE: {
        title: "Level Complete!",
        titleColor: "#00ff00", 
        subtitle: "Great work breaking through the barriers!",
        showScore: false,
        option1: { text: "Continue", action: "nextLevel" }
    },
    ALL_LEVELS_COMPLETE: {
        title: "Victory!",
        titleColor: "#00ff00",
        subtitle: "Congratulations! You've conquered the Cosmic Brickfield!\nThe galaxy is safe thanks to your piloting skills!",
        showScore: true,
        option1: { text: "Play Again", action: "startNewGame" }
    },
    GAME_OVER: {
        title: "Game Over", 
        titleColor: "#ff4444",
        subtitle: null,
        showScore: true,
        option1: { text: "Play Again", action: "startNewGame" }
    }
};

// DOM elements - cached once at startup
const elements = {};

// Input state
const keys = {};

// Game loop variables
let gameRunning = false;
let animationId = null;
let lastTime = 0;

// ADDED: Array to track bricks that need DOM removal
let bricksToRemove = [];

// OPTIMIZED: HUD update batching - only update DOM when actually needed
let hudUpdateTimer = 0;
const HUD_UPDATE_INTERVAL = 100; // Update HUD every 100ms instead of every frame

// Simple FPS counter (optional)
let frameCount = 0;
let fpsStartTime = 0;

// Initialize game
function init() {
    // Cache DOM elements once
    const elementIds = [
        'playerSection',
        'gameContainer',
        'playerNameInput',
        'highscoresList',
        'playername',
        'ball',
        'paddle',
        'bricksContainer',
        'score',
        'lives',
        'level',
        'gameTime',
        'gameMessages',
        'scenarioPopup',
        'scenarioTitle',
        'scenarioText',
        'universalMenu',
        'menuTitle',
        'menuSubtitle',
        'menuScore',
        'menuScoreValue',
        'menuOption1',
        'menuOption2',
        'menuOption3'
    ];
    
    for (const id of elementIds) {
        const element = document.getElementById(id);
        if (!element) {
            console.error(`Missing element: ${id}`);
            return false;
        }
        elements[id] = element;
    }
    
    // Setup input listeners
    setupInput();
    
    // Show main menu
    showMainMenu();
    
    return true;
}

// Input handling
function setupInput() {
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT') {
            if (e.code === 'Space' || e.code === 'Enter') {
                e.preventDefault();
                handleGameInput(e.code);
            }
            return;
        }
        
        e.preventDefault();
        keys[e.code] = true;
        
        // Handle discrete key events (only once per press)
        if (!keys[e.code + '_pressed']) {
            keys[e.code + '_pressed'] = true;
            
            // In menu states, handle ALL keys as discrete events
            if (game.state === STATES.PAUSED || game.state === STATES.GAME_OVER) {
                handleGameInput(e.code);
            }
            // In playing state, only handle non-movement keys as discrete events
            else if (e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') {
                handleGameInput(e.code);
            }
        }
    });
    
    document.addEventListener('keyup', (e) => {
        if (e.target.tagName === 'INPUT') return;
        
        e.preventDefault();
        keys[e.code] = false;
        keys[e.code + '_pressed'] = false;
    });
}

function handleGameInput(keyCode) {
    console.log(`Key pressed: ${keyCode}, Current state: ${game.state}, Selected option: ${game.selectedOption}`);
    switch (game.state) {
        case STATES.MENU:
            if (keyCode === 'Space' || keyCode === 'Enter') {
                startGame();
            }
            break;
            
        case STATES.SCENARIO:
            if (keyCode === 'Space' || keyCode === 'Enter') {
                hideScenario();
            }
            break;
            
        case STATES.PLAYING:
            if (keyCode === 'Space') {
                if (game.ball.stuck) {
                    launchBall();
                } else {
                    pauseGame();
                }
            }
            break;
            
        // REPLACE these 3 cases with 1:
            case STATES.PAUSED:
            case STATES.LEVEL_COMPLETE:      
            case STATES.ALL_LEVELS_COMPLETE:
            case STATES.GAME_OVER:
                if (keyCode === 'ArrowLeft' || keyCode === 'ArrowRight') {
                    navigateUniversalMenu(keyCode);
                } else if (keyCode === 'Space' || keyCode === 'Enter') {
                    selectUniversalMenuOption();
                }
                break;
    }
}
// OPTIMIZED: Game loop with all 3 performance fixes
function gameLoop(currentTime) {
    if (!gameRunning) return;
    
    const deltaTime = Math.min((currentTime - lastTime) / 1000, 1/30);
    lastTime = currentTime;
    
    // Update game
    update(deltaTime);
    
    // OPTIMIZED: Render with batched HUD updates
    render(currentTime);
    
    // ADDED: Clean up destroyed bricks after rendering (Fix #1)
    cleanupDestroyedBricks();
    
    animationId = requestAnimationFrame(gameLoop);
}

// Update game logic
function update(deltaTime) {
    if (game.state !== STATES.PLAYING) return;
    
    // Update game time
    const newGameTime = Math.floor((performance.now() - game.startTime) / 1000);
    if (newGameTime !== game.gameTime) {
        game.gameTime = newGameTime;
        // OPTIMIZED: Mark HUD for update instead of immediate update
        markHudForUpdate('gameTime');
    }
    
    // Update paddle
    updatePaddle(deltaTime);
    
    // Update ball
    updateBall(deltaTime);
    
    // Check collisions - OPTIMIZED collision approach (Fix #2)
    checkCollisions();
    
    // Check level complete
    if (game.activeBricks === 0) {
        levelComplete();
    }
}

// ADDED: Mark HUD elements for batched updates
function markHudForUpdate(element) {
    hudCache.hudNeedsUpdate = true;
    hudCache.hudUpdatesPending.add(element);
}

// OPTIMIZED: Batched HUD updates - Fix #3
function updateHUD(currentTime) {
    // Only update HUD every 100ms, not every frame
    if (currentTime - hudUpdateTimer < HUD_UPDATE_INTERVAL) return;
    
    if (!hudCache.hudNeedsUpdate) return;
    
    // Batch all HUD updates together
    const updates = hudCache.hudUpdatesPending;
    
    if (updates.has('score') && game.score !== hudCache.score) {
        hudCache.score = game.score;
        elements.score.textContent = `Score: ${game.score}`;
    }
    
    if (updates.has('lives') && game.lives !== hudCache.lives) {
        hudCache.lives = game.lives;
        elements.lives.textContent = `Lives: ${game.lives}`;
    }
    
    if (updates.has('level') && game.level !== hudCache.level) {
        hudCache.level = game.level;
        elements.level.textContent = `Level: ${game.level}`;
    }
    
    if (updates.has('gameTime') && game.gameTime !== hudCache.gameTime) {
        hudCache.gameTime = game.gameTime;
        const minutes = Math.floor(game.gameTime / 60);
        const seconds = game.gameTime % 60;
        const timeStr = minutes.toString().padStart(2, '0') + ':' + seconds.toString().padStart(2, '0');
        elements.gameTime.textContent = `Time: ${timeStr}`;
    }
    
    // Clear update flags
    hudCache.hudNeedsUpdate = false;
    hudCache.hudUpdatesPending.clear();
    hudUpdateTimer = currentTime;
}

// Update paddle
function updatePaddle(deltaTime) {
    let moved = false;
    
    if (keys['ArrowLeft']) {
        game.paddle.x -= game.paddle.speed * deltaTime;
        moved = true;
    }
    if (keys['ArrowRight']) {
        game.paddle.x += game.paddle.speed * deltaTime;
        moved = true;
    }
    
    // Keep paddle in bounds
    if (game.paddle.x < 0) game.paddle.x = 0;
    if (game.paddle.x > GAME_WIDTH - game.paddle.width) {
        game.paddle.x = GAME_WIDTH - game.paddle.width;
    }
    
    // Move stuck ball with paddle
    if (game.ball.stuck && moved) {
        game.ball.x = game.paddle.x + game.paddle.width / 2;
    }
}

// Update ball
function updateBall(deltaTime) {
    if (game.ball.stuck) {
        game.ball.x = game.paddle.x + game.paddle.width / 2;
        game.ball.y = game.paddle.y - game.ball.radius - 5;
        return;
    }
    
    game.ball.x += game.ball.vx * deltaTime;
    game.ball.y += game.ball.vy * deltaTime;
}

// Launch ball
function launchBall() {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.5;
    game.ball.vx = Math.cos(angle) * game.ball.speed;
    game.ball.vy = Math.sin(angle) * game.ball.speed;
    game.ball.stuck = false;
}

// OPTIMIZED: Collision detection - only check active bricks (Fix #2)
function checkCollisions() {
    if (game.ball.stuck) return;
    
    // Wall collisions
    if (game.ball.x - game.ball.radius <= 0) {
        game.ball.x = game.ball.radius;
        game.ball.vx = Math.abs(game.ball.vx);
    }
    if (game.ball.x + game.ball.radius >= GAME_WIDTH) {
        game.ball.x = GAME_WIDTH - game.ball.radius;
        game.ball.vx = -Math.abs(game.ball.vx);
    }
    if (game.ball.y - game.ball.radius <= 0) {
        game.ball.y = game.ball.radius;
        game.ball.vy = Math.abs(game.ball.vy);
    }
    
    // Bottom wall (ball lost)
    if (game.ball.y + game.ball.radius > GAME_HEIGHT) {
        ballLost();
        return;
    }
    
    // Paddle collision
    if (game.ball.vy > 0 && 
        game.ball.x + game.ball.radius >= game.paddle.x &&
        game.ball.x - game.ball.radius <= game.paddle.x + game.paddle.width &&
        game.ball.y + game.ball.radius >= game.paddle.y &&
        game.ball.y - game.ball.radius <= game.paddle.y + game.paddle.height) {
        
        game.ball.y = game.paddle.y - game.ball.radius;
        
        // Calculate bounce angle based on hit position
        const hitPos = (game.ball.x - (game.paddle.x + game.paddle.width / 2)) / (game.paddle.width / 2);
        const maxAngle = Math.PI / 3;
        const angle = hitPos * maxAngle;
        
        game.ball.vx = Math.sin(angle) * game.ball.speed;
        game.ball.vy = -Math.abs(Math.cos(angle) * game.ball.speed);
    }
    
    // OPTIMIZED: Brick collisions - only check ACTIVE bricks, not all bricks
    for (let i = game.activeBricksList.length - 1; i >= 0; i--) {
        const brick = game.activeBricksList[i];
        
        // Double-check not destroyed (safety)
        if (brick.destroyed) {
            // Remove from active list if somehow still there
            game.activeBricksList.splice(i, 1);
            continue;
        }
        
        if (game.ball.x + game.ball.radius >= brick.x &&
            game.ball.x - game.ball.radius <= brick.x + brick.width &&
            game.ball.y + game.ball.radius >= brick.y &&
            game.ball.y - game.ball.radius <= brick.y + brick.height) {
            
            // Simple bounce - reverse Y velocity
            game.ball.vy = -game.ball.vy;
            
            // Mark brick as destroyed
            brick.destroyed = true;
            
            // OPTIMIZED: Remove from active list immediately for collision detection
            game.activeBricksList.splice(i, 1);
            
            // FIXED: Immediate visual feedback WITHOUT DOM removal (Fix #1)
            if (brick.element) {
                brick.element.style.opacity = '0';
                brick.element.style.pointerEvents = 'none';
                // Queue for DOM removal later
                bricksToRemove.push(brick.element);
            }
            
            // Add score and mark for HUD update
            game.score += brick.points;
            game.activeBricks--;
            // OPTIMIZED: Mark HUD for batched update instead of immediate
            markHudForUpdate('score');
            
            break; // Only hit one brick per frame
        }
    }
}

// ADDED: Clean up destroyed bricks after frame rendering (Fix #1)
function cleanupDestroyedBricks() {
    // Only remove DOM elements if we have any queued
    if (bricksToRemove.length === 0) return;
    
    // Batch remove all destroyed brick elements
    // This happens outside the critical render path
    for (let i = 0; i < bricksToRemove.length; i++) {
        const element = bricksToRemove[i];
        if (element && element.parentNode) {
            element.parentNode.removeChild(element);
        }
    }
    
    // Clear the removal queue
    bricksToRemove.length = 0;
}

// OPTIMIZED: Rebuild active bricks list when bricks are created/destroyed
function rebuildActiveBricksList() {
    game.activeBricksList = [];
    for (let i = 0; i < game.bricks.length; i++) {
        const brick = game.bricks[i];
        if (!brick.destroyed) {
            game.activeBricksList.push(brick);
        }
    }
}

// OPTIMIZED: Direct render function with batched updates (Fix #3)
function render(currentTime) {
    // OPTIMIZED: Batched HUD updates instead of every frame
    updateHUD(currentTime);
    
    // Direct transform updates with GPU acceleration - these need to be every frame
    // OPTIMIZED: Use bitwise operations instead of Math.round
    const ballX = (game.ball.x - game.ball.radius) | 0;
    const ballY = (game.ball.y - game.ball.radius) | 0;
    const ballTransform = `translate3d(${ballX}px, ${ballY}px, 0)`;
    
    if (ballTransform !== hudCache.ballTransform) {
        hudCache.ballTransform = ballTransform;
        elements.ball.style.transform = ballTransform;
    }
    
    const paddleX = game.paddle.x | 0;
    const paddleY = game.paddle.y | 0;
    const paddleTransform = `translate3d(${paddleX}px, ${paddleY}px, 0)`;
    
    if (paddleTransform !== hudCache.paddleTransform) {
        hudCache.paddleTransform = paddleTransform;
        elements.paddle.style.transform = paddleTransform;
    }
}

// Game state functions
function startGame() {
    const playerName = elements.playerNameInput.value.trim();
    if (!playerName) {
        alert('Please enter your name!');
        return;
    }
    
    game.playerName = playerName;
    game.score = 0;
    game.lives = 3;
    game.level = 1;
    game.startTime = performance.now();
    
    // Reset HUD cache and mark for initial update
    hudCache.score = -1;
    hudCache.lives = -1;
    hudCache.level = -1;
    hudCache.gameTime = -1;
    markHudForUpdate('score');
    markHudForUpdate('lives');
    markHudForUpdate('level');
    
    elements.playername.textContent = `Player: ${playerName}`;
    elements.playerSection.style.display = 'none';
    elements.gameContainer.style.display = 'block';
    
    showScenario(1);
}

function showScenario(levelNumber) {
    const story = getLevelStory(levelNumber);
    if (story) {
        game.state = STATES.SCENARIO;
        elements.scenarioTitle.textContent = story.title;
        elements.scenarioText.innerHTML = `<p>${story.text.replace(/\n\n/g, '</p><p>')}</p>`;
        elements.gameContainer.style.display = 'block';
        elements.scenarioPopup.style.display = 'block';
    } else {
        startLevel(levelNumber);
    }
}

function hideScenario() {
    elements.scenarioPopup.style.display = 'none';
    
    // Load level
    const levelResult = loadLevel(game.level);
    if (levelResult) {
        game.bricks = levelResult.bricks;
        game.activeBricks = levelResult.activeBricks;
        // ADDED: Build active bricks list
        rebuildActiveBricksList();
    }
    
    resetBall();
    game.state = STATES.PLAYING;
    
    // Start game loop
    gameRunning = true;
    lastTime = performance.now();
    gameLoop(lastTime);
}

function startLevel(levelNumber) {
    // Load level
    const levelResult = loadLevel(levelNumber);
    if (levelResult) {
        game.bricks = levelResult.bricks;
        game.activeBricks = levelResult.activeBricks;
        // ADDED: Build active bricks list
        rebuildActiveBricksList();
    }
    
    resetBall();
    game.state = STATES.PLAYING;
    
    gameRunning = true;
    lastTime = performance.now();
    gameLoop(lastTime);
}

function pauseGame() {
    game.state = STATES.PAUSED;
    showUniversalMenu('PAUSE');
}

function resumeGame() {
    game.state = STATES.PLAYING;
    elements.universalMenu.style.display = 'none';
}








function levelComplete() {
    game.state = STATES.LEVEL_COMPLETE;
    game.score += 500;
    markHudForUpdate('score');
    showUniversalMenu('LEVEL_COMPLETE');  
}

function nextLevel() {
    elements.universalMenu.style.display = 'none';
    game.level++;
    markHudForUpdate('level');
    
    if (game.level > 5) {
        allLevelsComplete();  // NEW!
        return;
    }
    
    showScenario(game.level);
}

function ballLost() {
    game.lives--;
    markHudForUpdate('lives');
    
    if (game.lives <= 0) {
        gameOver();
    } else {
        resetBall();
    }
}

function resetBall() {
    game.ball.x = game.paddle.x + game.paddle.width / 2;
    game.ball.y = game.paddle.y - game.ball.radius - 5;
    game.ball.vx = 0;
    game.ball.vy = 0;
    game.ball.stuck = true;
}

function gameOver() {
    game.state = STATES.GAME_OVER;
    gameRunning = false;
    
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    
    submitScore();
    showUniversalMenu('GAME_OVER');
}


function showUniversalMenu(menuType) {
    const config = MENU_CONFIGS[menuType];
    game.selectedOption = 0;
    
    // Set title and color
    elements.menuTitle.textContent = config.title;
    elements.menuTitle.style.color = config.titleColor;
    
    // Set subtitle
    if (config.subtitle) {
        elements.menuSubtitle.textContent = config.subtitle;
        elements.menuSubtitle.style.display = 'block';
    } else {
        elements.menuSubtitle.style.display = 'none';
    }
    
    // Set score display
    if (config.showScore) {
        elements.menuScoreValue.textContent = game.score;
        elements.menuScore.style.display = 'block';
    } else {
        elements.menuScore.style.display = 'none';
    }
    
    // Set option 1 text
    elements.menuOption1.textContent = config.option1.text;
    
    // Store current menu type
    game.currentMenuType = menuType;
    
    updateMenuSelection();
    elements.universalMenu.style.display = 'block';
}

function navigateUniversalMenu(direction) {
    if (direction === 'ArrowLeft') {
        game.selectedOption = Math.max(0, game.selectedOption - 1);
    } else if (direction === 'ArrowRight') {
        game.selectedOption = Math.min(2, game.selectedOption + 1);
    }
    updateMenuSelection();
}

function updateMenuSelection() {
    // Clear all selections
    elements.menuOption1.classList.remove('selected');
    elements.menuOption2.classList.remove('selected'); 
    elements.menuOption3.classList.remove('selected');
    
    // Set current selection
    if (game.selectedOption === 0) {
        elements.menuOption1.classList.add('selected');
    } else if (game.selectedOption === 1) {
        elements.menuOption2.classList.add('selected');
    } else if (game.selectedOption === 2) {
        elements.menuOption3.classList.add('selected');
    }
}

function allLevelsComplete() {
    game.state = STATES.ALL_LEVELS_COMPLETE;
    gameRunning = false;
    
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    
    // Victory bonus
    game.score += 2000;
    markHudForUpdate('score');
    
    // Submit score
    submitScore();
    
    // Show victory menu
    showUniversalMenu('ALL_LEVELS_COMPLETE');
}

function selectUniversalMenuOption() {
    const config = MENU_CONFIGS[game.currentMenuType];
    
    if (game.selectedOption === 0) {
        // Option 1 - context dependent
        executeMenuAction(config.option1.action);
    } else if (game.selectedOption === 1) {
        // Option 2 - always RESTART ENTIRE GAME
        restartEntireGame();  // CHANGED!
    } else if (game.selectedOption === 2) {
        // Option 3 - always back to menu
        showMainMenu();
    }
}

function restartEntireGame() {
    // Hide menu first
    elements.universalMenu.style.display = 'none';
    
    // COMPLETE RESET - same as starting new game
    game.score = 0;           // Reset score to 0
    game.lives = 3;           // Reset lives to 3  
    game.level = 1;           // Back to level 1
    game.startTime = performance.now();  // New start time
    
    // Reset HUD cache and mark for update
    hudCache.score = -1;
    hudCache.lives = -1; 
    hudCache.level = -1;
    hudCache.gameTime = -1;
    markHudForUpdate('score');
    markHudForUpdate('lives');
    markHudForUpdate('level');
    
    // Show scenario for level 1 (or start directly)
    showScenario(1);
}

function executeMenuAction(action) {
    switch(action) {
        case 'resumeGame': resumeGame(); break;
        case 'nextLevel': nextLevel(); break;
        case 'startNewGame': startGame(); break;
    }
}

function showMainMenu() {
    game.state = STATES.MENU;
    gameRunning = false;
    
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    
    elements.playerSection.style.display = 'block';
    elements.gameContainer.style.display = 'none';
    elements.scenarioPopup.style.display = 'none';
    elements.universalMenu.style.display = 'none';  // UPDATE: new element
    
    // Clear brick removal queue when returning to menu
    bricksToRemove.length = 0;
    
    loadHighScores();
}

// API functions
async function loadHighScores() {
    try {
        const response = await fetch('http://localhost:8080/api/scores');
        const scores = await response.json();
        displayHighScores(scores);
    } catch (error) {
        console.error('Error loading high scores:', error);
        elements.highscoresList.innerHTML = '<div class="error-message">Could not load scores</div>';
    }
}

function displayHighScores(scores) {
    if (!scores || scores.length === 0) {
        elements.highscoresList.innerHTML = '<div class="no-scores">No scores yet! Be the first to play!</div>';
        return;
    }
    
    let html = '<div class="top-scores">';
    scores.slice(0, 5).forEach((score, index) => {
        const rank = index + 1;
        html += `
            <div class="score-entry">
                <span class="rank">${rank}</span>
                <span class="name">${score.name}</span>
                <span class="score">${score.score.toLocaleString()}</span>
                <span class="time">${score.time}</span>
            </div>
        `;
    });
    html += '</div>';
    elements.highscoresList.innerHTML = html;
}

function startNewGame() {
    elements.universalMenu.style.display = 'none';
    startGame();
}

async function submitScore() {
    if (game.score <= 0) return;
    
    const minutes = Math.floor(game.gameTime / 60);
    const seconds = game.gameTime % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    try {
        await fetch('http://localhost:8080/api/scores', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: game.playerName,
                score: game.score,
                time: timeString
            })
        });
    } catch (error) {
        console.error('Error submitting score:', error);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (!init()) {
        console.error('Game initialization failed');
        document.body.innerHTML = '<div style="color: red; text-align: center; padding: 50px;">Game failed to load. Please refresh the page.</div>';
    }
});