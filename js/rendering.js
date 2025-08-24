/**
 * RENDERING.JS - Rendering and Visual Updates
 * Updated to handle game timer and new leaderboard UI elements
 */

import { FRAME_RATE } from './constants.js';
import { gameState, elements, updateFPS, updateGameTimer } from './gameState.js';

// ========== RENDER PERFORMANCE TRACKING ==========
let lastFrameTime = 0;
let frameCount = 0;
let fpsUpdateTime = 0;
let renderStats = {
    frameTime: 0,
    ballUpdates: 0,
    paddleUpdates: 0,
    hudUpdates: 0,
    timerUpdates: 0 // NEW
};

// ========== MAIN RENDER LOOP ==========
export function render() {
    const currentTime = performance.now();
    const deltaTime = (currentTime - lastFrameTime) / 1000;
    lastFrameTime = currentTime;
    
    const renderStart = performance.now();
    
    // Update game elements
    updateBallPosition();
    updatePaddlePosition();
    updateHUD(); // Now includes timer
    
    // Calculate render performance
    renderStats.frameTime = performance.now() - renderStart;
    frameCount++;
    
    // Update FPS counter every second
    if (currentTime - fpsUpdateTime >= 1000) {
        const fps = frameCount / ((currentTime - fpsUpdateTime) / 1000);
        updateFPS(Math.round(fps));
        frameCount = 0;
        fpsUpdateTime = currentTime;
        
        // Reset render stats
        renderStats.ballUpdates = 0;
        renderStats.paddleUpdates = 0;
        renderStats.hudUpdates = 0;
        renderStats.timerUpdates = 0;
    }
}

// ========== BALL RENDERING ==========
function updateBallPosition() {
    if (!elements.ball) return;
    
    const ball = gameState.ball;
    
    // Update ball position using transform for better performance
    const x = Math.round(ball.x - ball.radius);
    const y = Math.round(ball.y - ball.radius);
    
    elements.ball.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    
    // Visual feedback for stuck state
    if (ball.stuck) {
        elements.ball.style.opacity = '0.8';
        elements.ball.style.filter = 'brightness(1.2)';
    } else {
        elements.ball.style.opacity = '1';
        elements.ball.style.filter = 'none';
    }
    
    renderStats.ballUpdates++;
}

// ========== PADDLE RENDERING ==========
function updatePaddlePosition() {
    if (!elements.paddle) return;
    
    const paddle = gameState.paddle;
    
    // Update paddle position using transform
    const x = Math.round(paddle.x);
    const y = Math.round(paddle.y);
    
    elements.paddle.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    
    // Visual feedback for movement
    if (gameState.keys.size > 0) {
        elements.paddle.style.filter = 'brightness(1.1)';
    } else {
        elements.paddle.style.filter = 'none';
    }
    
    renderStats.paddleUpdates++;
}

// ========== HUD RENDERING - UPDATED ==========
function updateHUD() {
    const renderStart = performance.now();
    
    // Update score
    if (elements.scoreDisplay) {
        elements.scoreDisplay.textContent = `Score: ${gameState.score.toLocaleString()}`;
    }
    
    // Update lives with visual indicator
    if (elements.livesDisplay) {
        const livesText = `Lives: ${gameState.lives}`;
        elements.livesDisplay.textContent = livesText;
        
        // Color coding for lives
        if (gameState.lives <= 1) {
            elements.livesDisplay.style.color = '#ff4444'; // Red
            elements.livesDisplay.style.fontWeight = 'bold';
        } else if (gameState.lives <= 2) {
            elements.livesDisplay.style.color = '#ffaa44'; // Orange
            elements.livesDisplay.style.fontWeight = 'bold';
        } else {
            elements.livesDisplay.style.color = '#44ff44'; // Green
            elements.livesDisplay.style.fontWeight = 'normal';
        }
    }
    
    // Update level
    if (elements.levelDisplay) {
        elements.levelDisplay.textContent = `Level: ${gameState.currentLevel}`;
    }
    
    // Update game timer - NEW
    updateGameTimerDisplay();
    
    renderStats.hudUpdates++;
}

// ========== GAME TIMER RENDERING - NEW ==========
function updateGameTimerDisplay() {
    if (!elements.gameTimeDisplay) return;
    
    // Update the game timer in gameState (this also updates the display)
    updateGameTimer();
    
    // Add visual effects based on game time
    const duration = gameState.gameDuration;
    
    if (duration > 300) { // 5 minutes
        elements.gameTimeDisplay.style.color = '#ffaa44'; // Orange - getting long
    } else if (duration > 600) { // 10 minutes  
        elements.gameTimeDisplay.style.color = '#ff4444'; // Red - very long
        elements.gameTimeDisplay.style.fontWeight = 'bold';
    } else {
        elements.gameTimeDisplay.style.color = '#ffffff'; // White - normal
        elements.gameTimeDisplay.style.fontWeight = 'normal';
    }
    
    renderStats.timerUpdates++;
}

// ========== SCREEN EFFECTS ==========
export function flashScreen(color = 'rgba(255, 255, 255, 0.3)', duration = 150) {
    if (!elements.gameContainer) return;
    
    const flash = document.createElement('div');
    flash.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: ${color};
        pointer-events: none;
        z-index: 1000;
        opacity: 1;
        transition: opacity ${duration}ms ease-out;
    `;
    
    elements.gameContainer.appendChild(flash);
    
    // Fade out
    requestAnimationFrame(() => {
        flash.style.opacity = '0';
    });
    
    // Remove element
    setTimeout(() => {
        if (flash.parentNode) {
            flash.parentNode.removeChild(flash);
        }
    }, duration);
}

export function shakeScreen(intensity = 5, duration = 200) {
    if (!elements.gameContainer) return;
    
    const originalTransform = elements.gameContainer.style.transform || '';
    let startTime = null;
    
    function shake(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        
        if (elapsed < duration) {
            const progress = elapsed / duration;
            const currentIntensity = intensity * (1 - progress); // Fade out shake
            
            const offsetX = (Math.random() - 0.5) * currentIntensity * 2;
            const offsetY = (Math.random() - 0.5) * currentIntensity * 2;
            
            elements.gameContainer.style.transform = 
                `${originalTransform} translate(${offsetX}px, ${offsetY}px)`;
            
            requestAnimationFrame(shake);
        } else {
            // Reset to original position
            elements.gameContainer.style.transform = originalTransform;
        }
    }
    
    requestAnimationFrame(shake);
}

// ========== MESSAGE RENDERING ==========
export function showMessage(text, duration = 2000, className = '') {
    const message = document.createElement('div');
    message.textContent = text;
    message.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 20px 40px;
        border-radius: 10px;
        font-size: 24px;
        font-weight: bold;
        text-align: center;
        z-index: 1001;
        opacity: 0;
        transition: opacity 300ms ease-in-out;
    `;
    
    if (className) {
        message.classList.add(className);
    }
    
    if (elements.gameContainer) {
        elements.gameContainer.appendChild(message);
        
        // Fade in
        requestAnimationFrame(() => {
            message.style.opacity = '1';
        });
        
        // Auto-remove after duration
        if (duration > 0) {
            setTimeout(() => {
                if (message.parentNode) {
                    message.style.opacity = '0';
                    setTimeout(() => {
                        if (message.parentNode) {
                            message.parentNode.removeChild(message);
                        }
                    }, 300);
                }
            }, duration);
        }
    }
    
    return message;
}

// ========== VISUAL FEEDBACK ==========
export function showScorePopup(points, x, y) {
    const popup = document.createElement('div');
    popup.textContent = `+${points}`;
    popup.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        color: #ffff00;
        font-size: 18px;
        font-weight: bold;
        pointer-events: none;
        z-index: 500;
        transform: translate(-50%, -50%);
        opacity: 1;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
    `;
    
    if (elements.gameContainer) {
        elements.gameContainer.appendChild(popup);
        
        // Animate upward and fade
        let startTime = null;
        const duration = 1000;
        const startY = y;
        
        function animate(timestamp) {
            if (!startTime) startTime = timestamp;
            const elapsed = timestamp - startTime;
            const progress = elapsed / duration;
            
            if (progress < 1) {
                const currentY = startY - (progress * 50); // Move up 50px
                const opacity = 1 - progress; // Fade out
                
                popup.style.top = `${currentY}px`;
                popup.style.opacity = opacity;
                
                requestAnimationFrame(animate);
            } else {
                if (popup.parentNode) {
                    popup.parentNode.removeChild(popup);
                }
            }
        }
        
        requestAnimationFrame(animate);
    }
}

export function highlightTile(tile, color = '#ffffff', duration = 200) {
    if (!tile.element) return;
    
    const originalFilter = tile.element.style.filter || '';
    tile.element.style.filter = `${originalFilter} drop-shadow(0 0 8px ${color})`;
    
    setTimeout(() => {
        tile.element.style.filter = originalFilter;
    }, duration);
}

// ========== TIMER-SPECIFIC VISUAL EFFECTS - NEW ==========
export function showTimerMilestone(minutes) {
    const messages = {
        1: '⏱️ 1 minute played!',
        5: '🕐 5 minutes - Getting serious!',
        10: '🕙 10 minutes - Marathon mode!',
        15: '🏃 15 minutes - Endurance master!'
    };
    
    const message = messages[minutes];
    if (message) {
        showMessage(message, 2000, 'timer-milestone');
        console.log(`⏱️ Timer milestone: ${minutes} minutes`);
    }
}

// ========== GAME STATE VISUAL UPDATES ==========
export function updateGameStateVisuals() {
    // Update based on current game state
    switch (gameState.currentState) {
        case 'menu':
            hideAllGameMessages();
            break;
            
        case 'playing':
            hideAllGameMessages();
            break;
            
        case 'paused':
            showPauseOverlay();
            break;
            
        case 'levelComplete':
            showLevelCompleteMessage();
            break;
            
        case 'gameOver':
            // No longer show game over message - score submission modal handles this
            hideAllGameMessages();
            break;
    }
}

function hideAllGameMessages() {
    if (elements.levelCompleteMsg) elements.levelCompleteMsg.style.display = 'none';
    if (elements.gameOverMsg) elements.gameOverMsg.style.display = 'none';
    if (elements.pauseMenu) elements.pauseMenu.style.display = 'none';
}

function showPauseOverlay() {
    if (elements.pauseMenu) {
        elements.pauseMenu.style.display = 'block';
    }
}

function showLevelCompleteMessage() {
    if (elements.levelCompleteMsg) {
        elements.levelCompleteMsg.style.display = 'block';
    }
}

// ========== MODAL VISUAL EFFECTS - NEW ==========
export function animateModalEntry(modal) {
    if (!modal) return;
    
    modal.style.opacity = '0';
    modal.style.transform = 'scale(0.9)';
    modal.style.display = 'flex';
    
    requestAnimationFrame(() => {
        modal.style.transition = 'opacity 300ms ease-out, transform 300ms ease-out';
        modal.style.opacity = '1';
        modal.style.transform = 'scale(1)';
    });
}

export function animateModalExit(modal, callback) {
    if (!modal) {
        if (callback) callback();
        return;
    }
    
    modal.style.transition = 'opacity 300ms ease-in, transform 300ms ease-in';
    modal.style.opacity = '0';
    modal.style.transform = 'scale(0.9)';
    
    setTimeout(() => {
        modal.style.display = 'none';
        modal.style.transition = '';
        modal.style.transform = '';
        if (callback) callback();
    }, 300);
}

// ========== LEADERBOARD VISUAL EFFECTS - NEW ==========
export function highlightPlayerScore(row) {
    if (!row) return;
    
    row.style.animation = 'pulse 2s ease-in-out 3';
    row.style.backgroundColor = 'rgba(255, 255, 0, 0.1)';
    
    setTimeout(() => {
        row.style.animation = '';
        row.style.backgroundColor = '';
    }, 6000);
}

export function animateScoreSubmission(button) {
    if (!button) return;
    
    const originalText = button.textContent;
    button.disabled = true;
    
    let dots = '';
    const interval = setInterval(() => {
        dots = dots.length >= 3 ? '' : dots + '.';
        button.textContent = 'Submitting' + dots;
    }, 500);
    
    return () => {
        clearInterval(interval);
        button.textContent = originalText;
        button.disabled = false;
    };
}

// ========== PERFORMANCE MONITORING ==========
export function getRenderStats() {
    return {
        ...renderStats,
        fps: gameState.fps,
        frameTime: renderStats.frameTime.toFixed(2) + 'ms',
        gameDuration: gameState.gameDuration || 0
    };
}

export function optimizeRendering(enable = true) {
    if (enable) {
        // Enable GPU acceleration
        if (elements.ball) {
            elements.ball.style.willChange = 'transform';
        }
        if (elements.paddle) {
            elements.paddle.style.willChange = 'transform';
        }
        console.log('🚀 Rendering optimization enabled');
    } else {
        // Disable GPU acceleration
        if (elements.ball) {
            elements.ball.style.willChange = 'auto';
        }
        if (elements.paddle) {
            elements.paddle.style.willChange = 'auto';
        }
        console.log('🔧 Rendering optimization disabled');
    }
}

// ========== INITIALIZATION ==========
export function initRendering() {
    console.log('🎨 Initializing rendering system...');
    
    // Enable performance optimizations
    optimizeRendering(true);
    
    // Set initial render state
    lastFrameTime = performance.now();
    fpsUpdateTime = lastFrameTime;
    frameCount = 0;
    
    // Initial render
    render();
    
    // Setup timer milestone checking
    let lastMinute = 0;
    setInterval(() => {
        const currentMinute = Math.floor(gameState.gameDuration / 60);
        if (currentMinute > lastMinute && gameState.isPlaying) {
            showTimerMilestone(currentMinute);
            lastMinute = currentMinute;
        }
    }, 1000);
    
    console.log('✅ Rendering system initialized with timer support');
}

// ========== DEBUG RENDERING ==========
export function showDebugInfo(show = true) {
    if (show) {
        const debugInfo = document.createElement('div');
        debugInfo.id = 'debug-info';
        debugInfo.style.cssText = `
            position: absolute;
            top: 60px;
            right: 10px;
            background: rgba(0, 0, 0, 0.8);
            color: #00ff00;
            font-family: monospace;
            font-size: 12px;
            padding: 10px;
            border-radius: 5px;
            z-index: 1000;
        `;
        
        if (elements.gameContainer) {
            elements.gameContainer.appendChild(debugInfo);
            
            // Update debug info periodically
            setInterval(() => {
                const stats = getRenderStats();
                const physicsStats = {
                    ballX: Math.round(gameState.ball.x),
                    ballY: Math.round(gameState.ball.y),
                    ballSpeed: Math.round(Math.sqrt(gameState.ball.vx * gameState.ball.vx + gameState.ball.vy * gameState.ball.vy)),
                    activeTiles: gameState.activeBricks,
                    gameTime: Math.floor(gameState.gameDuration || 0)
                };
                
                debugInfo.innerHTML = `
                    FPS: ${stats.fps}<br>
                    Frame: ${stats.frameTime}<br>
                    Ball: (${physicsStats.ballX}, ${physicsStats.ballY})<br>
                    Speed: ${physicsStats.ballSpeed}<br>
                    Tiles: ${physicsStats.activeTiles}<br>
                    Time: ${physicsStats.gameTime}s
                `;
            }, 100);
        }
    } else {
        const debugInfo = document.getElementById('debug-info');
        if (debugInfo && debugInfo.parentNode) {
            debugInfo.parentNode.removeChild(debugInfo);
        }
    }
}