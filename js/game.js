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
    
    // Bricks array
    bricks: [],
    activeBricks: 0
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
    
    // Get DOM elements with debug logging
    elements.playerSection = document.getElementById('playerSection');
    console.log('playerSection:', elements.playerSection);
    
    elements.gameContainer = document.getElementById('gameContainer');
    console.log('gameContainer:', elements.gameContainer);
    
    elements.playerNameInput = document.getElementById('playerNameInput');
    console.log('playerNameInput:', elements.playerNameInput);
    
    elements.highscoresList = document.getElementById('highscoresList');
    console.log('highscoresList:', elements.highscoresList);
    
    elements.playername = document.getElementById('playername');
    console.log('playername:', elements.playername);
    
    elements.ball = document.getElementById('ball');
    console.log('ball:', elements.ball);
    
    elements.paddle = document.getElementById('paddle');
    console.log('paddle:', elements.paddle);
    
    elements.bricksContainer = document.getElementById('bricksContainer');
    console.log('bricksContainer:', elements.bricksContainer);
    
    elements.score = document.getElementById('score');
    console.log('score:', elements.score);
    
    elements.lives = document.getElementById('lives');
    console.log('lives:', elements.lives);
    
    elements.level = document.getElementById('level');
    console.log('level:', elements.level);
    
    elements.gameTime = document.getElementById('gameTime');
    console.log('gameTime:', elements.gameTime);
    
    elements.gameMessages = document.getElementById('gameMessages');
    console.log('gameMessages:', elements.gameMessages);
    
    elements.levelComplete = document.getElementById('levelComplete');
    console.log('levelComplete:', elements.levelComplete);
    
    elements.gameOver = document.getElementById('gameOver');
    console.log('gameOver:', elements.gameOver);
    
    elements.pauseMenu = document.getElementById('pauseMenu');
    console.log('pauseMenu:', elements.pauseMenu);
    
    // Setup input listeners
    setupInput();
    
    // Show main menu
    showMainMenu();
    
    console.log('Game initialized');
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
    
    // Brick collisions
    for (let i = 0; i < game.bricks.length; i++) {
        const brick = game.bricks[i];
        if (brick.destroyed) continue;
        
        if (game.ball.x + game.ball.radius >= brick.x &&
            game.ball.x - game.ball.radius <= brick.x + brick.width &&
            game.ball.y + game.ball.radius >= brick.y &&
            game.ball.y - game.ball.radius <= brick.y + brick.height) {
            
            // Simple bounce - reverse Y velocity
            game.ball.vy = -game.ball.vy;
            
            // Destroy brick
            brick.destroyed = true;
            brick.element.style.opacity = '0';
            setTimeout(() => {
                if (brick.element.parentNode) {
                    brick.element.parentNode.removeChild(brick.element);
                }
            }, 150);
            
            // Add score
            game.score += brick.points;
            game.activeBricks--;
            
            break; // Only hit one brick per frame
        }
    }
}

// Render game
function render() {
    // Update HUD - check for null elements with debugging
    try {
        if (elements.score) {
            elements.score.textContent = `Score: ${game.score}`;
        } else {
            console.error('elements.score is null');
        }
        
        if (elements.lives) {
            elements.lives.textContent = `Lives: ${game.lives}`;
        } else {
            console.error('elements.lives is null');
        }
        
        if (elements.level) {
            elements.level.textContent = `Level: ${game.level}`;
        } else {
            console.error('elements.level is null');
        }
        
        if (elements.gameTime) {
            const minutes = Math.floor(game.gameTime / 60);
            const seconds = game.gameTime % 60;
            elements.gameTime.textContent = `Time: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        } else {
            console.error('elements.gameTime is null');
        }
        
        // Update game objects - check for null elements
        if (elements.ball) {
            elements.ball.style.transform = `translate(${game.ball.x - game.ball.radius}px, ${game.ball.y - game.ball.radius}px)`;
        } else {
            console.error('elements.ball is null');
        }
        
        if (elements.paddle) {
            elements.paddle.style.transform = `translate(${game.paddle.x}px, ${game.paddle.y}px)`;
        } else {
            console.error('elements.paddle is null');
        }
    } catch (error) {
        console.error('Render error:', error);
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
    
    // Load level with proper brick assignment
    const levelResult = loadLevel(1);
    console.log('Level loaded:', levelResult);
    
    if (levelResult) {
        game.bricks = levelResult.bricks;
        game.activeBricks = levelResult.activeBricks;
        console.log('Active bricks:', game.activeBricks);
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
    
    loadLevel(game.level);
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
document.addEventListener('DOMContentLoaded', init);