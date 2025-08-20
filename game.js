
    /**
     * ENHANCED 60 FPS ARKANOID - BIGGER GAME, PERFECT COLLISION
     */

    // Enhanced game state
    const gameState = {
        ball: { x: 600, y: 400, vx: 400, vy: -400, radius: 7 },
        paddle: { x: 540, y: 750, speed: 800, width: 120, height: 16 },
        bricks: [],
        score: 0,
        level: 1,
        lives: 3,
        isPlaying: false,
        isPaused: false,
        keys: new Set(),
        brickRows: 8,
        brickCols: 15,
        selectedMenuItem: 0
    };

    // Game constants
    const GAME_WIDTH = 1200;
    const GAME_HEIGHT = 800;
    const HUD_HEIGHT = 50;
    const BRICK_START_Y = 80;

    // Cached DOM elements
    let elements = {};

    // Fixed timestep with frame skipping
    const STEP = 1000 / 60;
    const MAX_FRAME_SKIP = 5;
    let accumulator = 0;
    let lastTime = performance.now();
    let rafId;

    // Performance tracking
    let fps = 60;
    let frameCount = 0;
    let lastFPSTime = 0;
    let scoreChanged = false;
    let livesChanged = false;
    let levelChanged = false;

    // FPS METER - Enhanced tracking
    const fpsMeter = {
        frameDrops: 0,
        worstFPS: 60,
        frameHistory: [],
        consecutiveDrops: 0,
        maxConsecutiveDrops: 0
    };

    /**
     * INITIALIZATION
     */
    function init() {
        console.log('🚀 Initializing enhanced game...');
        
        elements = {
            ball: document.getElementById('ball'),
            paddle: document.getElementById('paddle'), 
            score: document.getElementById('score'),
            lives: document.getElementById('lives'),
            level: document.getElementById('level'),
            fps: document.getElementById('fps'),
            message: document.getElementById('message'),
            pauseMenu: document.getElementById('pauseMenu'),
            gameContainer: document.getElementById('gameContainer')
        };
        
        // Input handling
        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('keyup', e => gameState.keys.delete(e.code));
        
        createLevel();
        updateTransforms();
        updateUI();
        
        console.log('✅ Enhanced game initialized successfully');
    }

    function handleKeyDown(e) {
        gameState.keys.add(e.code);
        
        if (e.code === 'Space') {
            e.preventDefault();
            if (!gameState.isPlaying && !gameState.isPaused) {
                startGame();
            } else if (gameState.isPlaying && !gameState.isPaused) {
                pauseGame();
            } else if (gameState.isPaused) {
                resumeGame();
            }
        }
        
        if (e.code === 'Escape' && gameState.isPlaying) {
            e.preventDefault();
            if (gameState.isPaused) {
                resumeGame();
            } else {
                pauseGame();
            }
        }
        
        // Menu navigation when paused
        if (gameState.isPaused) {
            if (e.code === 'ArrowUp') {
                e.preventDefault();
                gameState.selectedMenuItem = Math.max(0, gameState.selectedMenuItem - 1);
                updatePauseMenu();
            } else if (e.code === 'ArrowDown') {
                e.preventDefault();
                gameState.selectedMenuItem = Math.min(1, gameState.selectedMenuItem + 1);
                updatePauseMenu();
            } else if (e.code === 'Enter') {
                e.preventDefault();
                executePauseMenuAction();
            }
        }
        
        // Prevent default for game controls
        if (e.code.includes('Arrow') || e.code === 'KeyA' || e.code === 'KeyD') {
            e.preventDefault();
        }
    }

    /**
     * ENHANCED BRICK CREATION - MORE BRICKS, BETTER PATTERNS
     */
    function createLevel() {
        console.log(`🔧 Creating level ${gameState.level}...`);
        
        // Clear existing bricks
        gameState.bricks.forEach(brick => {
            if (brick.element && brick.element.parentNode) {
                brick.element.parentNode.removeChild(brick.element);
            }
        });
        gameState.bricks.length = 0;

        const colors = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
        const brickWidth = 70;
        const brickHeight = 25;
        const brickSpacing = 78;
        const rowSpacing = 30;
        
        // Calculate starting position to center bricks
        const totalWidth = gameState.brickCols * brickSpacing - 8;
        const startX = (GAME_WIDTH - totalWidth) / 2;
        
        for (let row = 0; row < gameState.brickRows; row++) {
            for (let col = 0; col < gameState.brickCols; col++) {
                const div = document.createElement('div');
                div.className = `brick ${colors[row % colors.length]}`;
                
                const x = startX + col * brickSpacing;
                const y = BRICK_START_Y + row * rowSpacing;
                
                div.style.transform = `translate3d(${x}px, ${y}px, 0)`;
                elements.gameContainer.appendChild(div);
                
                gameState.bricks.push({ 
                    x, y, 
                    width: brickWidth, 
                    height: brickHeight, 
                    element: div, 
                    alive: true
                });
            }
        }
        
        console.log(`🔦 ${gameState.bricks.length} bricks created for level ${gameState.level}`);
    }

    function startGame() {
        console.log('🎯 Starting game...');
        gameState.isPlaying = true;
        gameState.isPaused = false;
        elements.message.style.display = 'none';
        elements.pauseMenu.style.display = 'none';
    }

    function pauseGame() {
        gameState.isPaused = true;
        elements.pauseMenu.style.display = 'block';
        updatePauseMenu();
    }

    function resumeGame() {
        gameState.isPaused = false;
        elements.pauseMenu.style.display = 'none';
    }

    function restartGame() {
        gameState.ball.x = GAME_WIDTH / 2;
        gameState.ball.y = GAME_HEIGHT / 2;
        gameState.ball.vx = 400;
        gameState.ball.vy = -400;
        gameState.paddle.x = (GAME_WIDTH - gameState.paddle.width) / 2;
        gameState.score = 0;
        gameState.lives = 3;
        gameState.level = 1;
        gameState.isPlaying = false;
        gameState.isPaused = false;
        
        scoreChanged = true;
        livesChanged = true;
        levelChanged = true;
        
        createLevel();
        
        elements.message.textContent = 'Press SPACE to start';
        elements.message.style.display = 'block';
        elements.pauseMenu.style.display = 'none';
    }

    function updatePauseMenu() {
        const menuItems = document.querySelectorAll('.menu-item');
        menuItems.forEach((item, index) => {
            item.classList.toggle('selected', index === gameState.selectedMenuItem);
        });
    }

    function executePauseMenuAction() {
        const menuItems = document.querySelectorAll('.menu-item');
        const action = menuItems[gameState.selectedMenuItem].getAttribute('data-action');
        
        if (action === 'continue') {
            resumeGame();
        } else if (action === 'restart') {
            restartGame();
        }
    }

    /**
     * ENHANCED COLLISION DETECTION - NO BALL PASS-THROUGH
     */
    function checkBrickCollisions() {
        const ball = gameState.ball;
        const ballNextX = ball.x + ball.vx * (STEP / 1000);
        const ballNextY = ball.y + ball.vy * (STEP / 1000);
        
        for (let i = 0; i < gameState.bricks.length; i++) {
            const brick = gameState.bricks[i];
            if (!brick.alive) continue;
            
            // Check if ball will intersect brick in next frame
            if (ballNextX + ball.radius >= brick.x && 
                ballNextX - ball.radius <= brick.x + brick.width &&
                ballNextY + ball.radius >= brick.y && 
                ballNextY - ball.radius <= brick.y + brick.height) {
                
                // Determine collision side based on ball's previous position
                const fromLeft = ball.x + ball.radius <= brick.x;
                const fromRight = ball.x - ball.radius >= brick.x + brick.width;
                const fromTop = ball.y + ball.radius <= brick.y;
                const fromBottom = ball.y - ball.radius >= brick.y + brick.height;
                
                // Reflect ball velocity based on collision side
                if (fromLeft || fromRight) {
                    ball.vx = -ball.vx;
                } else if (fromTop || fromBottom) {
                    ball.vy = -ball.vy;
                } else {
                    // Corner collision - reverse both
                    ball.vx = -ball.vx;
                    ball.vy = -ball.vy;
                }
                
                // Remove brick
                brick.element.parentNode.removeChild(brick.element);
                brick.alive = false;
                gameState.score += (gameState.level * 10);
                scoreChanged = true;
                
                // Only handle one collision per frame to prevent tunneling
                break;
            }
        }
    }

    /**
     * ENHANCED UPDATE - BETTER PHYSICS AND COLLISION
     */
    function update(dt) {
        if (!gameState.isPlaying || gameState.isPaused) return;
        
        const dtSeconds = dt / 1000;
        
        // Paddle movement with bounds checking
        if (gameState.keys.has('ArrowLeft') || gameState.keys.has('KeyA')) {
            gameState.paddle.x -= gameState.paddle.speed * dtSeconds;
            if (gameState.paddle.x < 0) gameState.paddle.x = 0;
        }
        if (gameState.keys.has('ArrowRight') || gameState.keys.has('KeyD')) {
            gameState.paddle.x += gameState.paddle.speed * dtSeconds;
            if (gameState.paddle.x > GAME_WIDTH - gameState.paddle.width) {
                gameState.paddle.x = GAME_WIDTH - gameState.paddle.width;
            }
        }
        
        // Ball movement
        gameState.ball.x += gameState.ball.vx * dtSeconds;
        gameState.ball.y += gameState.ball.vy * dtSeconds;
        
        // Wall bounces with proper bounds
        if (gameState.ball.x - gameState.ball.radius <= 0 || 
            gameState.ball.x + gameState.ball.radius >= GAME_WIDTH) {
            gameState.ball.vx = -gameState.ball.vx;
            gameState.ball.x = gameState.ball.x - gameState.ball.radius <= 0 ? 
                gameState.ball.radius : GAME_WIDTH - gameState.ball.radius;
        }
        
        if (gameState.ball.y - gameState.ball.radius <= HUD_HEIGHT) {
            gameState.ball.vy = -gameState.ball.vy;
            gameState.ball.y = HUD_HEIGHT + gameState.ball.radius;
        }
        
        // Ball lost - lose life
        if (gameState.ball.y > GAME_HEIGHT) {
            gameState.lives--;
            livesChanged = true;
            
            if (gameState.lives <= 0) {
                gameState.isPlaying = false;
                elements.message.textContent = 'GAME OVER! Press SPACE to restart';
                elements.message.style.display = 'block';
            } else {
                // Reset ball position
                gameState.ball.x = GAME_WIDTH / 2;
                gameState.ball.y = GAME_HEIGHT / 2;
                gameState.ball.vx = 400 * (Math.random() > 0.5 ? 1 : -1);
                gameState.ball.vy = -400;
            }
            return;
        }
        
        // Enhanced paddle collision with angle control
        const paddle = gameState.paddle;
        if (gameState.ball.y + gameState.ball.radius >= paddle.y &&
            gameState.ball.y - gameState.ball.radius <= paddle.y + paddle.height &&
            gameState.ball.x >= paddle.x &&
            gameState.ball.x <= paddle.x + paddle.width) {
            
            gameState.ball.vy = -Math.abs(gameState.ball.vy);
            
            // Add spin based on where ball hits paddle
            const hitOffset = (gameState.ball.x - paddle.x - paddle.width / 2) / (paddle.width / 2);
            gameState.ball.vx = hitOffset * 300 + gameState.ball.vx * 0.5;
            
            // Ensure minimum speed
            const speed = Math.sqrt(gameState.ball.vx * gameState.ball.vx + gameState.ball.vy * gameState.ball.vy);
            if (speed < 300) {
                const scale = 300 / speed;
                gameState.ball.vx *= scale;
                gameState.ball.vy *= scale;
            }
        }
        
        // Enhanced brick collision detection
        checkBrickCollisions();
        
        // Win condition - level complete
        if (!gameState.bricks.some(b => b.alive)) {
            gameState.level++;
            levelChanged = true;
            gameState.brickRows = Math.min(10, gameState.brickRows + 1);
            
            // Speed up ball slightly
            const speedMultiplier = 1.1;
            gameState.ball.vx *= speedMultiplier;
            gameState.ball.vy *= speedMultiplier;
            
            createLevel();
            
            // Reset ball position
            gameState.ball.x = GAME_WIDTH / 2;
            gameState.ball.y = GAME_HEIGHT / 2;
        }
    }

    /**
     * ENHANCED RENDERING - SMOOTH VISUALS
     */
    function updateTransforms() {
        // Ball with smooth sub-pixel positioning
        elements.ball.style.transform = 
            `translate3d(${(gameState.ball.x - gameState.ball.radius).toFixed(2)}px,${(gameState.ball.y - gameState.ball.radius).toFixed(2)}px,0)`;
        
        // Paddle
        elements.paddle.style.transform = 
            `translate3d(${gameState.paddle.x.toFixed(2)}px,${gameState.paddle.y}px,0)`;
    }

    /**
     * ENHANCED UI UPDATES
     */
    function updateUI() {
        if (scoreChanged) {
            elements.score.textContent = `Score: ${gameState.score}`;
            scoreChanged = false;
        }
        
        if (livesChanged) {
            elements.lives.textContent = `Lives: ${gameState.lives}`;
            livesChanged = false;
        }
        
        if (levelChanged) {
            elements.level.textContent = `Level: ${gameState.level}`;
            levelChanged = false;
        }
    }

    /**
     * MAIN GAME LOOP - MAINTAINED 60 FPS
     */
    function frame(now) {
        const frameTime = now - lastTime;
        lastTime = now;
        accumulator += frameTime;
        
        let updateCount = 0;
        while (accumulator >= STEP && updateCount < MAX_FRAME_SKIP) {
            update(STEP);
            accumulator -= STEP;
            updateCount++;
        }
        
        if (accumulator >= STEP * MAX_FRAME_SKIP) {
            accumulator = STEP;
        }
        
        updateTransforms();
        updateUI();
        
        // Enhanced FPS tracking
        frameCount++;
        if (now - lastFPSTime >= 1000) {
            fps = Math.round(frameCount * 1000 / (now - lastFPSTime));
            frameCount = 0;
            lastFPSTime = now;
            
            if (fps < 57) {
                fpsMeter.frameDrops++;
                fpsMeter.consecutiveDrops++;
                if (fps < fpsMeter.worstFPS) {
                    fpsMeter.worstFPS = fps;
                }
            } else {
                if (fpsMeter.consecutiveDrops > fpsMeter.maxConsecutiveDrops) {
                    fpsMeter.maxConsecutiveDrops = fpsMeter.consecutiveDrops;
                }
                fpsMeter.consecutiveDrops = 0;
            }
            
            fpsMeter.frameHistory.push(fps);
            if (fpsMeter.frameHistory.length > 10) {
                fpsMeter.frameHistory.shift();
            }
            
            elements.fps.textContent = `${fps} FPS | Drops: ${fpsMeter.frameDrops} | Worst: ${fpsMeter.worstFPS}`;
            elements.fps.style.color = fps >= 58 ? '#0f0' : fps >= 55 ? '#ff0' : '#f00';
        }
        
        rafId = requestAnimationFrame(frame);
    }

    /**
     * START ENHANCED GAME
     */
    document.addEventListener('DOMContentLoaded', () => {
        console.log('🌟 Enhanced Arkanoid loading...');
        
        init();
        rafId = requestAnimationFrame(frame);
        
        console.log('🎯 ENHANCED GAME READY!');
        console.log('   SPACE = Start/Pause');
        console.log('   ESC = Pause Menu');
        console.log('   Arrow Keys = Paddle (A/D also work)');
        console.log('   More bricks, better collision, lives system!');
    });
