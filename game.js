/**
 * 60 FPS Arkanoid Game - Ultra Simple & Fast
 * Focus: Rock-solid performance, no frame drops!
 */

class ArkanoidGame {
    constructor() {
        // Performance monitoring - CRITICAL!
        this.frameStartTime = 0;
        this.frameBudget = 16.666; // 60 FPS = 16.666ms per frame
        this.actualFrameTime = 0;
        this.frameCount = 0;
        this.lastFPSUpdate = 0;
        this.currentFPS = 60;
        this.frameDrops = 0;
        this.performanceLevel = 'high'; // 'high', 'medium', 'low'
        
        // Game state - keep it simple!
        this.isRunning = false;
        this.isPaused = true;
        this.gameState = 'menu'; // 'menu', 'countdown', 'playing', 'gameover', 'win'
        
        // Countdown state
        this.countdownTimer = 3;
        this.countdownInterval = null;
        this.bricksCreated = 0;
        
        // Game objects
        this.ball = {
            x: 400,
            y: 300,
            vx: 4,
            vy: -4,
            radius: 6
        };
        
        this.paddle = {
            x: 350,
            y: 550,
            width: 100,
            height: 12,
            speed: 6
        };
        
        this.bricks = [];
        this.score = 0;
        this.lives = 3;
        
        // Input state
        this.keys = {};
        
        // DOM elements - cache them!
        this.elements = {};
        
        // Bind methods
        this.gameLoop = this.gameLoop.bind(this);
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleKeyUp = this.handleKeyUp.bind(this);
        
        console.log('🎮 ArkanoidGame initialized - targeting 60 FPS');
    }

    init() {
        console.log('🚀 Initializing game...');
        
        // Cache DOM elements
        this.elements = {
            gameContainer: document.getElementById('gameContainer'),
            ball: document.getElementById('ball'),
            paddle: document.getElementById('paddle'),
            score: document.getElementById('score'),
            lives: document.getElementById('lives'),
            fps: document.getElementById('fps'),
            message: document.getElementById('message'),
            messageText: document.getElementById('messageText')
        };
        
        // Setup input
        document.addEventListener('keydown', this.handleKeyDown);
        document.addEventListener('keyup', this.handleKeyUp);
        
        // DON'T create bricks here - we'll do it during countdown!
        
        // Initialize positions
        this.updateBallPosition();
        this.updatePaddlePosition();
        
        console.log('✅ Game initialized');
    }

    createBricksChunk(startIndex, count) {
        // Create a chunk of bricks to spread DOM load
        const rows = 5;
        const cols = 10;
        const brickWidth = 75;
        const brickHeight = 20;
        const startX = 12.5;
        const startY = 80;
        
        for (let i = 0; i < count && startIndex + i < 50; i++) {
            const brickIndex = startIndex + i;
            const row = Math.floor(brickIndex / cols);
            const col = brickIndex % cols;
            
            const brick = document.createElement('div');
            brick.className = `brick brick-row-${row}`;
            brick.id = `brick-${row}-${col}`;
            
            const x = startX + col * (brickWidth + 5);
            const y = startY + row * (brickHeight + 5);
            
            brick.style.left = x + 'px';
            brick.style.top = y + 'px';
            brick.style.opacity = '0';
            brick.style.transform = 'scale(0.8) translateZ(0)';
            brick.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            
            this.elements.gameContainer.appendChild(brick);
            
            // Animate in
            requestAnimationFrame(() => {
                brick.style.opacity = '1';
                brick.style.transform = 'scale(1) translateZ(0)';
            });
            
            this.bricks.push({
                id: `brick-${row}-${col}`,
                element: brick,
                x: x,
                y: y,
                width: brickWidth,
                height: brickHeight,
                alive: true
            });
        }
        
        console.log(`📦 Created bricks ${startIndex} to ${startIndex + count - 1}`);
    }

    handleKeyDown(event) {
        console.log('Key pressed:', event.code); // DEBUG
        this.keys[event.code] = true;
        
        // Handle space immediately for responsiveness
        if (event.code === 'Space') {
            event.preventDefault();
            this.handleSpaceKey();
        }
        
        // Prevent default for movement keys
        if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(event.code)) {
            event.preventDefault();
        }
    }

    handleKeyUp(event) {
        this.keys[event.code] = false;
    }

    handleSpaceKey() {
        console.log('Space pressed! Game state:', this.gameState); // DEBUG
        
        if (this.gameState === 'menu') {
            console.log('Starting countdown...'); // DEBUG
            this.startCountdown();
        } else if (this.gameState === 'playing') {
            console.log('Pausing game...'); // DEBUG
            this.pause();
        } else if (this.gameState === 'gameover' || this.gameState === 'win') {
            console.log('Restarting game...'); // DEBUG
            this.restart();
        }
    }

    startCountdown() {
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
        }
        
        console.log('🕐 Starting countdown...');
        this.gameState = 'countdown';
        this.countdownTimer = 3;
        this.bricksCreated = 0;
        
        // Clear existing bricks
        const existingBricks = document.querySelectorAll('.brick');
        existingBricks.forEach(brick => brick.remove());
        this.bricks = [];
        
        // Show countdown
        this.showMessage(`<div style="font-size: 48px; color: #ff0;">${this.countdownTimer}</div>`);
        
        this.countdownInterval = setInterval(() => {
            // Create bricks chunk during countdown
            const bricksPerSecond = Math.ceil(50 / 3); // ~17 bricks per second
            this.createBricksChunk(this.bricksCreated, bricksPerSecond);
            this.bricksCreated += bricksPerSecond;
            
            this.countdownTimer--;
            
            if (this.countdownTimer > 0) {
                this.showMessage(`<div style="font-size: 48px; color: #ff0;">${this.countdownTimer}</div>`);
            } else {
                // Start game!
                this.showMessage(`<div style="font-size: 48px; color: #0f0; animation: pulse 0.5s;">GO!</div>`);
                
                setTimeout(() => {
                    this.start();
                }, 500);
                
                clearInterval(this.countdownInterval);
                this.countdownInterval = null;
            }
        }, 1000);
    }

    start() {
        if (this.isRunning && !this.isPaused) {
            console.log('Game already running');
            return;
        }
        
        console.log('▶️ Starting game loop...');
        this.isRunning = true;
        this.isPaused = false;
        this.gameState = 'playing';
        this.hideMessage();
        
        // Reset timing
        this.lastFrameTime = performance.now();
        
        console.log('Game started! State:', this.gameState, 'Paused:', this.isPaused); // DEBUG
    }

    pause() {
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.showMessage('PAUSED - Press SPACE to continue');
        } else {
            this.hideMessage();
        }
    }

    gameLoop(currentTime) {
        // Continue loop
        if (this.isRunning) {
            requestAnimationFrame(this.gameLoop);
        }

        // Skip if paused
        if (this.isPaused) {
            return;
        }

        // Start frame timing
        this.frameStartTime = performance.now();

        // Simple frame rate control - don't overcomplicate it!
        if (!this.lastFrameTime) {
            this.lastFrameTime = currentTime;
        }
        
        const deltaTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;

        try {
            // Update phase
            this.updateGame(deltaTime);
            
            // Render phase
            this.renderGame();
            
        } catch (error) {
            console.error('❌ Error in game loop:', error);
            this.stop();
        }

        // End frame timing
        this.actualFrameTime = performance.now() - this.frameStartTime;
        this.updatePerformanceStats();
    }

    updateGame(deltaTime) {
        // Debug info
        if (this.frameCount % 60 === 0) { // Every second
            console.log('Game updating - State:', this.gameState, 'Ball:', this.ball.x.toFixed(0), this.ball.y.toFixed(0));
        }
        
        // Handle input
        this.handleInput();
        
        // Only update physics if playing (not during countdown)
        if (this.gameState !== 'playing') return;
        
        // Update ball physics
        this.updateBall();
        
        // Check collisions
        this.checkCollisions();
        
        // Check win/lose conditions
        this.checkGameState();
    }

    handleInput() {
        // Only process movement if playing
        if (this.gameState !== 'playing') return;
        
        // Paddle movement - smooth!
        let paddleMovement = 0;
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
            paddleMovement = -this.paddle.speed;
        }
        if (this.keys['ArrowRight'] || this.keys['KeyD']) {
            paddleMovement = this.paddle.speed;
        }
        
        // Update paddle position
        if (paddleMovement !== 0) {
            this.paddle.x += paddleMovement;
            // Keep paddle in bounds
            this.paddle.x = Math.max(0, Math.min(800 - this.paddle.width, this.paddle.x));
        }
    }

    updateBall() {
        // Only update ball if game is playing
        if (this.gameState !== 'playing') return;
        
        // Move ball
        this.ball.x += this.ball.vx;
        this.ball.y += this.ball.vy;
        
        // Wall collisions
        if (this.ball.x <= this.ball.radius || this.ball.x >= 800 - this.ball.radius) {
            this.ball.vx = -this.ball.vx;
            this.ball.x = Math.max(this.ball.radius, Math.min(800 - this.ball.radius, this.ball.x));
        }
        
        if (this.ball.y <= this.ball.radius) {
            this.ball.vy = -this.ball.vy;
            this.ball.y = this.ball.radius;
        }
        
        // Ball falls below paddle (lose life)
        if (this.ball.y > 600) {
            this.loseLife();
        }
    }

    checkCollisions() {
        // Ball vs Paddle collision
        if (this.ball.y + this.ball.radius >= this.paddle.y &&
            this.ball.y - this.ball.radius <= this.paddle.y + this.paddle.height &&
            this.ball.x >= this.paddle.x &&
            this.ball.x <= this.paddle.x + this.paddle.width) {
            
            // Bounce off paddle
            this.ball.vy = -Math.abs(this.ball.vy);
            
            // Add spin based on hit position
            const paddleCenter = this.paddle.x + this.paddle.width / 2;
            const hitOffset = (this.ball.x - paddleCenter) / (this.paddle.width / 2);
            this.ball.vx = hitOffset * 3;
        }
        
        // Ball vs Bricks collision - optimized!
        for (let i = 0; i < this.bricks.length; i++) {
            const brick = this.bricks[i];
            if (!brick.alive) continue; // Skip destroyed bricks
            
            // Simple AABB collision
            if (this.ball.x >= brick.x &&
                this.ball.x <= brick.x + brick.width &&
                this.ball.y >= brick.y &&
                this.ball.y <= brick.y + brick.height) {
                
                // Destroy brick
                brick.alive = false;
                brick.element.classList.add('hidden');
                
                // Bounce ball
                this.ball.vy = -this.ball.vy;
                
                // Update score
                this.score += 10;
                
                break; // Only hit one brick per frame
            }
        }
    }

    checkGameState() {
        // Check win condition
        const aliveBricks = this.bricks.filter(brick => brick.alive);
        if (aliveBricks.length === 0) {
            this.win();
        }
    }

    loseLife() {
        this.lives--;
        
        if (this.lives <= 0) {
            this.gameOver();
        } else {
            // Reset ball position
            this.ball.x = 400;
            this.ball.y = 300;
            this.ball.vx = 4;
            this.ball.vy = -4;
        }
    }

    win() {
        this.gameState = 'win';
        this.isPaused = true;
        this.showMessage('🎉 YOU WIN! 🎉<br>Press SPACE to restart');
    }

    gameOver() {
        this.gameState = 'gameover';
        this.isPaused = true;
        this.showMessage('💀 GAME OVER 💀<br>Press SPACE to restart');
    }

    renderGame() {
        // Update ball position
        this.updateBallPosition();
        
        // Update paddle position
        this.updatePaddlePosition();
        
        // Update UI (only when changed)
        this.updateUI();
    }

    updateBallPosition() {
        const x = this.ball.x - this.ball.radius;
        const y = this.ball.y - this.ball.radius;
        this.elements.ball.style.transform = `translate(${x}px, ${y}px) translateZ(0)`;
    }

    updatePaddlePosition() {
        this.elements.paddle.style.transform = `translate(${this.paddle.x}px, ${this.paddle.y}px) translateZ(0)`;
    }

    updateUI() {
        // Only update if values changed (avoid unnecessary DOM updates)
        if (this.elements.score.textContent !== this.score.toString()) {
            this.elements.score.textContent = this.score;
        }
        
        if (this.elements.lives.textContent !== this.lives.toString()) {
            this.elements.lives.textContent = this.lives;
        }
    }

    updatePerformanceStats() {
        this.frameCount++;
        
        // Update FPS every 30 frames
        if (this.frameCount % 30 === 0) {
            const now = performance.now();
            if (this.lastFPSUpdate > 0) {
                this.currentFPS = Math.round(30000 / (now - this.lastFPSUpdate));
            }
            this.lastFPSUpdate = now;
            
            // Update FPS display
            this.elements.fps.textContent = `${this.currentFPS} FPS`;
            
            // Update FPS color based on performance
            this.elements.fps.className = '';
            if (this.currentFPS >= 60) {
                this.elements.fps.classList.add('good');
            } else if (this.currentFPS >= 55) {
                this.elements.fps.classList.add('warning');
            } else {
                this.elements.fps.classList.add('danger');
            }
            
            // Track frame drops
            if (this.actualFrameTime > this.frameBudget) {
                this.frameDrops++;
                console.warn(`⚠️ Frame drop detected: ${this.actualFrameTime.toFixed(2)}ms`);
            }
            
            // Auto-adjust performance level
            this.adjustPerformanceLevel();
        }
    }

    adjustPerformanceLevel() {
        const avgFPS = this.currentFPS;
        
        if (avgFPS < 55 && this.performanceLevel !== 'low') {
            this.performanceLevel = 'low';
            this.elements.gameContainer.className = 'performance-low';
            console.log('📉 Performance level: LOW');
        } else if (avgFPS >= 60 && this.performanceLevel !== 'high') {
            this.performanceLevel = 'high';
            this.elements.gameContainer.className = '';
            console.log('📈 Performance level: HIGH');
        }
    }

    showMessage(text) {
        this.elements.messageText.innerHTML = text;
        this.elements.message.style.display = 'block';
    }

    hideMessage() {
        this.elements.message.style.display = 'none';
    }

    stop() {
        console.log('⏹️ Stopping game...');
        this.isRunning = false;
        this.isPaused = true;
    }

    restart() {
        console.log('🔄 Restarting game...');
        
        // Clear countdown if running
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
            this.countdownInterval = null;
        }
        
        // Reset game state
        this.ball.x = 400;
        this.ball.y = 300;
        this.ball.vx = 4;
        this.ball.vy = -4;
        this.paddle.x = 350;
        this.score = 0;
        this.lives = 3;
        this.gameState = 'menu';
        this.isPaused = true;
        
        // Clear all bricks
        const existingBricks = document.querySelectorAll('.brick');
        existingBricks.forEach(brick => brick.remove());
        this.bricks = [];
        
        // Reset performance stats
        this.frameDrops = 0;
        this.frameCount = 0;
        this.bricksCreated = 0;
        
        this.showMessage('Press SPACE to start');
    }

    getStats() {
        return {
            currentFPS: this.currentFPS,
            frameDrops: this.frameDrops,
            performanceLevel: this.performanceLevel,
            actualFrameTime: this.actualFrameTime.toFixed(2) + 'ms',
            score: this.score,
            lives: this.lives
        };
    }
}

// Initialize and start the game
const game = new ArkanoidGame();

document.addEventListener('DOMContentLoaded', () => {
    console.log('🎮 DOM loaded, initializing game...');
    game.init();
    
    // Start the basic game loop immediately (even when paused)
    game.isRunning = true;
    requestAnimationFrame(game.gameLoop);
    
    // Global access for debugging
    window.game = game;
    
    console.log('🎯 Game ready! Press SPACE to start');
    console.log('🔧 Debug: Access window.game in console');
    
    // Log stats every 5 seconds
    setInterval(() => {
        const stats = game.getStats();
        console.log('📊 Performance:', stats);
    }, 5000);
});