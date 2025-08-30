// Game constants
const GAME_WIDTH = 1000;  
const GAME_HEIGHT = 800;
const HUD_WIDTH = 200;  
const HUD_HEIGHT = 0; 

// Game states
const STATES = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    LEVEL_COMPLETE: 'levelComplete',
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
    activeBricksList: [],
    // Bricks array
    bricks: [],
    activeBricks: 0
    
};
// hud cache 
const hudCache = {
    score: -1,
    lives: -1,
    level: -1,
    gameTime: -1,
    ballTransform: '',
    paddleTransform: ''
};

// Add this after hudCache object
const domUpdater = {
    // Pre-validated element references for hot path
    score: null,
    lives: null,
    level: null,
    gameTime: null,
    ball: null,
    paddle: null,
    
    // Initialize safe references
    init() {
        this.score = elements.score;
        this.lives = elements.lives;
        this.level = elements.level;
        this.gameTime = elements.gameTime;
        this.ball = elements.ball;
        this.paddle = elements.paddle;
        
        // Validate all critical elements exist
        if (!this.ball || !this.paddle) {
            throw new Error('Critical game elements missing for DOM updater');
        }
    },
    
    // Safe update methods (no null checks needed)
    updateScore(score) {
        this.score.textContent = `Score: ${score}`;
    },
    
    updateLives(lives) {
        this.lives.textContent = `Lives: ${lives}`;
    },
    
    updateLevel(level) {
        this.level.textContent = `Level: ${level}`;
    },
    
    updateTime(timeStr) {
        this.gameTime.textContent = `Time: ${timeStr}`;
    },
    
    updateBall(transform) {
        this.ball.style.transform = transform;
    },
    
    updatePaddle(transform) {
        this.paddle.style.transform = transform;
    }
};

// Spatial grid for optimized collision detection
const spatialGrid = {
    cellSize: 100,
    cols: Math.ceil(GAME_WIDTH / 100),
    rows: Math.ceil(GAME_HEIGHT / 100),
    grid: [],
    queryResult: [],
    
    init() {
        const totalCells = this.cols * this.rows;
        this.grid = new Array(totalCells);
        for (let i = 0; i < totalCells; i++) {
            this.grid[i] = [];
        }
    },
    
    clear() {
        for (let i = 0; i < this.grid.length; i++) {
            this.grid[i].length = 0;
        }
    },
    
    getIndex(col, row) {
        return row * this.cols + col;
    },
    
    insert(brick) {
        const minCol = Math.max(0, Math.floor(brick.x / this.cellSize));
        const maxCol = Math.min(this.cols - 1, Math.floor((brick.x + brick.width) / this.cellSize));
        const minRow = Math.max(0, Math.floor(brick.y / this.cellSize));
        const maxRow = Math.min(this.rows - 1, Math.floor((brick.y + brick.height) / this.cellSize));
        
        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                const index = this.getIndex(col, row);
                this.grid[index].push(brick);
            }
        }
    },
    
    queryCircle(x, y, radius) {
        this.queryResult.length = 0;
        
        const minCol = Math.max(0, Math.floor((x - radius) / this.cellSize));
        const maxCol = Math.min(this.cols - 1, Math.floor((x + radius) / this.cellSize));
        const minRow = Math.max(0, Math.floor((y - radius) / this.cellSize));
        const maxRow = Math.min(this.rows - 1, Math.floor((y + radius) / this.cellSize));
        
        const seen = new Set();
        
        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                const index = this.getIndex(col, row);
                const cell = this.grid[index];
                
                for (let i = 0; i < cell.length; i++) {
                    const brick = cell[i];
                    if (!seen.has(brick) && !brick.destroyed) {
                        seen.add(brick);
                        this.queryResult.push(brick);
                    }
                }
            }
        }
        
        return this.queryResult;
    }
};

// Brick pool for managing inactive bricks
const brickPool = {
    destroyed: [],  // Indices of destroyed bricks for quick removal
    needsCleanup: false
};

// DOM elements
const elements = {};

// Input state
const keys = {};

// Game loop variables
let gameRunning = false;
let animationId = null;
let lastTime = 0;

// Initialize game
function init() {
    console.log('Initializing Arkanoid...');
    
    // Cache all DOM elements with error checking
    const elementIds = [
        'playerSection', 'gameContainer', 'playerNameInput', 'highscoresList',
        'playername', 'ball', 'paddle', 'bricksContainer', 'score', 'lives',
        'level', 'gameTime', 'gameMessages', 'levelComplete', 'gameOver', 'pauseMenu'
    ];
    
    // Pre-cache all elements and validate they exist
    let missingElements = [];
    
    for (const id of elementIds) {
        const element = document.getElementById(id);
        if (!element) {
            missingElements.push(id);
            console.error(`Missing element: ${id}`);
        } else {
            elements[id] = element;
        }
    }
    
    // Fail fast if critical elements are missing
    if (missingElements.length > 0) {
        alert(`Game cannot start. Missing elements: ${missingElements.join(', ')}`);
        return false;
    }
    
    // Pre-validate critical game elements
    if (!elements.ball || !elements.paddle || !elements.bricksContainer) {
        alert('Critical game elements missing!');
        return false;
    }
    
    console.log('All DOM elements cached successfully');
    
    // Initialize spatial grid
    spatialGrid.init();
    
    // Setup input listeners
    setupInput();
    
    // Show main menu
    showMainMenu();
    
    console.log('Game initialized');
    return true;
}

// Input handling
function setupInput() {
    document.addEventListener('keydown', (e) => {
        // Allow normal typing in input field, but handle game keys
        if (e.target.tagName === 'INPUT') {
            // Only handle SPACE and ENTER for game control even in input
            if (e.code === 'Space' || e.code === 'Enter') {
                e.preventDefault();
                handleGameInput(e.code);
            }
            return;
        }
        
        e.preventDefault();
        
        // Set key as pressed for continuous movement
        keys[e.code] = true;
        
        // Handle discrete key events (only once per press)
        if (!keys[e.code + '_pressed']) {
            keys[e.code + '_pressed'] = true;
            
            // Only handle non-movement keys as discrete events
            if (e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') {
                handleGameInput(e.code);
            }
        }
    });
    
    document.addEventListener('keyup', (e) => {
        // Don't interfere with input typing
        if (e.target.tagName === 'INPUT') {
            return;
        }
        
        e.preventDefault();
        keys[e.code] = false;
        keys[e.code + '_pressed'] = false;
    });
}

function handleGameInput(keyCode) {
    console.log('Game input received:', keyCode, 'State:', game.state); // Debug line
    
    switch (game.state) {
        case STATES.MENU:
            if (keyCode === 'Space' || keyCode === 'Enter') {
                startGame();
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
            
        case STATES.PAUSED:
            if (keyCode === 'Space' || keyCode === 'Enter') {
                resumeGame();
            }
            break;
            
        case STATES.LEVEL_COMPLETE:
            if (keyCode === 'Space' || keyCode === 'Enter') {
                nextLevel();
            }
            break;
            
        case STATES.GAME_OVER:
            if (keyCode === 'Space' || keyCode === 'Enter') {
                showMainMenu();
            }
            break;
    }
}

// Game loop
function gameLoop(currentTime) {
    if (!gameRunning) return;
    
    const deltaTime = Math.min((currentTime - lastTime) / 1000, 1/30);
    lastTime = currentTime;
    
    // Update game
    update(deltaTime);
    
    // Render
    render();
    
    animationId = requestAnimationFrame(gameLoop);
}

// Update game logic
function update(deltaTime) {
    if (game.state !== STATES.PLAYING) return;
    
    // Update game time
    game.gameTime = Math.floor((performance.now() - game.startTime) / 1000);
    
    // Update paddle
    updatePaddle(deltaTime);
    
    // Update ball
    updateBall(deltaTime);
    
    // Check collisions
    checkCollisions();
    
    // Clean up destroyed bricks (add this line)
    cleanupDestroyedBricks();
    
    // Check level complete
    if (game.activeBricks === 0) {
        levelComplete();
    }
}

// Update paddle
function updatePaddle(deltaTime) {
    let moved = false;
    
    // Use the keys object directly for continuous movement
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

// Check all collisions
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
    if (game.ball.y - game.ball.radius <= 0) {  // Top wall at y=0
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
        const maxAngle = Math.PI / 3; // 60 degrees
        const angle = hitPos * maxAngle;
        
        game.ball.vx = Math.sin(angle) * game.ball.speed;
        game.ball.vy = -Math.abs(Math.cos(angle) * game.ball.speed);
    }
    
    // Spatial grid optimized collision detection
    const nearbyBricks = spatialGrid.queryCircle(game.ball.x, game.ball.y, game.ball.radius);
    
    for (let i = 0; i < nearbyBricks.length; i++) {
        const brick = nearbyBricks[i];
        
        if (game.ball.x + game.ball.radius >= brick.x &&
            game.ball.x - game.ball.radius <= brick.x + brick.width &&
            game.ball.y + game.ball.radius >= brick.y &&
            game.ball.y - game.ball.radius <= brick.y + brick.height) {
            
            // Simple bounce - reverse Y velocity
            game.ball.vy = -game.ball.vy;
            
            // Mark brick as destroyed
            brick.destroyed = true;
            
            // Use CSS class for visual feedback instead of direct style manipulation
            brick.element.classList.add('destroying');
            
            // Remove from active bricks list
            const activeIndex = game.activeBricksList.indexOf(brick);
            if (activeIndex > -1) {
                if (activeIndex < game.activeBricksList.length - 1) {
                    game.activeBricksList[activeIndex] = game.activeBricksList[game.activeBricksList.length - 1];
                }
                game.activeBricksList.pop();
            }
            
            // Queue DOM removal for next frame
            brickPool.destroyed.push(brick);
            brickPool.needsCleanup = true;
            
            // Add score
            game.score += brick.points;
            game.activeBricks--;
            
            break; // Only hit one brick per frame
        }
    }
}

// Clean up destroyed bricks (call once per frame, not during collision)
function cleanupDestroyedBricks() {
    if (!brickPool.needsCleanup || brickPool.destroyed.length === 0) return;
    
    // Remove DOM elements in batch
    for (let i = 0; i < brickPool.destroyed.length; i++) {
        const brick = brickPool.destroyed[i];
        if (brick.element && brick.element.parentNode) {
            // Add final destroyed class before removal
            brick.element.classList.add('destroyed');
            // Immediate removal - no setTimeout
            brick.element.parentNode.removeChild(brick.element);
        }
    }
    
    // Clear the pool
    brickPool.destroyed.length = 0;
    brickPool.needsCleanup = false;
}

// Render game
function render() {
    // Only update HUD when values actually change - NO NULL CHECKS!
    if (game.score !== hudCache.score) {
        hudCache.score = game.score;
        domUpdater.updateScore(game.score);
    }
    
    if (game.lives !== hudCache.lives) {
        hudCache.lives = game.lives;
        domUpdater.updateLives(game.lives);
    }
    
    if (game.level !== hudCache.level) {
        hudCache.level = game.level;
        domUpdater.updateLevel(game.level);
    }
    
    // Only update time display once per second
    if (game.gameTime !== hudCache.gameTime) {
        hudCache.gameTime = game.gameTime;
        const minutes = Math.floor(game.gameTime / 60);
        const seconds = game.gameTime % 60;
        const timeStr = minutes.toString().padStart(2, '0') + ':' + seconds.toString().padStart(2, '0');
        domUpdater.updateTime(timeStr);
    }
    
    // Pre-calculate transforms - NO NULL CHECKS!
    const ballX = Math.round(game.ball.x - game.ball.radius);
    const ballY = Math.round(game.ball.y - game.ball.radius);
    const ballTransform = `translate3d(${ballX}px, ${ballY}px, 0)`;
    
    if (ballTransform !== hudCache.ballTransform) {
        hudCache.ballTransform = ballTransform;
        domUpdater.updateBall(ballTransform);
    }
    
    const paddleX = Math.round(game.paddle.x);
    const paddleY = Math.round(game.paddle.y);
    const paddleTransform = `translate3d(${paddleX}px, ${paddleY}px, 0)`;
    
    if (paddleTransform !== hudCache.paddleTransform) {
        hudCache.paddleTransform = paddleTransform;
        domUpdater.updatePaddle(paddleTransform);
    }
}

// Game state functions
function startGame() {
    const playerName = elements.playerNameInput.value.trim();
    if (!playerName) {
        alert('Please enter your name!');
        return;
    }
    
    // Initialize DOM updater for safe access
    try {
        domUpdater.init();
    } catch (error) {
        console.error('Failed to initialize DOM updater:', error);
        alert('Game initialization failed!');
        return;
    }
    
    game.playerName = playerName;
    game.state = STATES.PLAYING;
    game.score = 0;
    game.lives = 3;
    game.level = 1;
    game.startTime = performance.now();
    
    // Update player name in HUD
    if (elements.playername) {
        elements.playername.textContent = `Player: ${playerName}`;
    }
    
    elements.playerSection.style.display = 'none';
    elements.gameContainer.style.display = 'block';
    
    // Reset brick pool and spatial grid
    brickPool.destroyed.length = 0;
    brickPool.needsCleanup = false;
    game.activeBricksList = [];  // Reset active bricks list
    spatialGrid.clear();  // Clear spatial grid
    
    // Load level with proper brick assignment
    const levelResult = loadLevel(1);
    console.log('Level loaded:', levelResult);
    
    if (levelResult) {
        game.bricks = levelResult.bricks;
        game.activeBricks = levelResult.activeBricks;
        
        // Populate spatial grid with bricks
        for (let i = 0; i < game.bricks.length; i++) {
            spatialGrid.insert(game.bricks[i]);
        }
        
        console.log('Active bricks:', game.activeBricks);
        console.log('Spatial grid populated');
    } else {
        console.error('Failed to load level 1');
        return;
    }
    
    resetBall();
    
    gameRunning = true;
    lastTime = performance.now();
    gameLoop(lastTime);
}

function pauseGame() {
    game.state = STATES.PAUSED;
    elements.pauseMenu.style.display = 'block';
}

function resumeGame() {
    game.state = STATES.PLAYING;
    elements.pauseMenu.style.display = 'none';
}

function levelComplete() {
    game.state = STATES.LEVEL_COMPLETE;
    game.score += 500; // Level bonus
    elements.levelComplete.style.display = 'block';
}

function nextLevel() {
    game.level++;
    elements.levelComplete.style.display = 'none';
    
    if (game.level > 5) {
        gameOver();
        return;
    }
    
    // Clear spatial grid before loading new level
    spatialGrid.clear();
    game.activeBricksList = [];
    
    const levelResult = loadLevel(game.level);
    if (levelResult) {
        game.bricks = levelResult.bricks;
        game.activeBricks = levelResult.activeBricks;
        
        // Populate spatial grid with new level bricks
        for (let i = 0; i < game.bricks.length; i++) {
            spatialGrid.insert(game.bricks[i]);
        }
    }
    
    resetBall();
    game.state = STATES.PLAYING;
}

function ballLost() {
    game.lives--;
    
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
    
    // Submit score to API
    submitScore();
    
    elements.gameOver.style.display = 'block';
    document.getElementById('finalScore').textContent = game.score;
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
    elements.levelComplete.style.display = 'none';
    elements.gameOver.style.display = 'none';
    elements.pauseMenu.style.display = 'none';
    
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
        const medal = rank === 1 ? '🏆' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '🏅';
        html += `
            <div class="score-entry">
                <span class="rank">${medal} ${rank}</span>
                <span class="name">${score.name}</span>
                <span class="score">${score.score.toLocaleString()}</span>
                <span class="time">${score.time}</span>
            </div>
        `;
    });
    html += '</div>';
    elements.highscoresList.innerHTML = html;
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