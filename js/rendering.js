/**
 * RENDERING.JS - Optimized for Maximum FPS
 * Removed all unnecessary features, kept only essential rendering
 */

import { gameState, elements, updateFPS, updateGameTimer } from './gameState.js';

// ========== OPTIMIZED RENDER STATE ==========
let lastFrameTime = 0;
let frameCount = 0;
let fpsUpdateTime = 0;

// Cache DOM elements for faster access
let ballElement = null;
let paddleElement = null;
let scoreElement = null;
let livesElement = null;
let levelElement = null;
let timeElement = null;

// Cache previous values to avoid unnecessary DOM updates
let lastBallX = -1;
let lastBallY = -1;
let lastPaddleX = -1;
let lastScore = -1;
let lastLives = -1;
let lastLevel = -1;
let lastTime = '';

// ========== MAIN RENDER LOOP - OPTIMIZED ==========
export function render() {
    const currentTime = performance.now();
    frameCount++;
    
    // Only update FPS counter every second (reduce overhead)
    if (currentTime - fpsUpdateTime >= 1000) {
        const fps = frameCount / ((currentTime - fpsUpdateTime) / 1000);
        updateFPS(Math.round(fps));
        frameCount = 0;
        fpsUpdateTime = currentTime;
    }
    
    // Core rendering - only what's needed
    updateBallPosition();
    updatePaddlePosition();
    updateHUD();
    
    lastFrameTime = currentTime;
}

// ========== OPTIMIZED BALL RENDERING ==========
function updateBallPosition() {
    if (!ballElement) return;
    
    const ball = gameState.ball;
    const x = Math.round(ball.x - ball.radius);
    const y = Math.round(ball.y - ball.radius);
    
    // Only update DOM if position actually changed
    if (x !== lastBallX || y !== lastBallY) {
        ballElement.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        lastBallX = x;
        lastBallY = y;
    }
}

// ========== OPTIMIZED PADDLE RENDERING ==========
function updatePaddlePosition() {
    if (!paddleElement) return;
    
    const paddle = gameState.paddle;
    const x = Math.round(paddle.x);
    
    // Only update DOM if position actually changed
    if (x !== lastPaddleX) {
        paddleElement.style.transform = `translate3d(${x}px, ${paddle.y}px, 0)`;
        lastPaddleX = x;
    }
}

// ========== OPTIMIZED HUD UPDATES ==========
function updateHUD() {
    // Update score - only if changed
    if (gameState.score !== lastScore) {
        if (scoreElement) {
            scoreElement.textContent = `Score: ${gameState.score.toLocaleString()}`;
        }
        lastScore = gameState.score;
    }
    
    // Update lives - only if changed
    if (gameState.lives !== lastLives) {
        if (livesElement) {
            livesElement.textContent = `Lives: ${gameState.lives}`;
            
            // Simple color coding for lives
            if (gameState.lives <= 1) {
                livesElement.style.color = '#ff4444';
            } else if (gameState.lives <= 2) {
                livesElement.style.color = '#ffaa44';
            } else {
                livesElement.style.color = '#44ff44';
            }
        }
        lastLives = gameState.lives;
    }
    
    // Update level - only if changed
    if (gameState.currentLevel !== lastLevel) {
        if (levelElement) {
            levelElement.textContent = `Level: ${gameState.currentLevel}`;
        }
        lastLevel = gameState.currentLevel;
    }
    
    // Update timer - check every frame but only update DOM if changed
    updateGameTimer(); // This updates gameState.gameDuration
    const currentTime = getFormattedTime();
    if (currentTime !== lastTime) {
        if (timeElement) {
            timeElement.textContent = `Time: ${currentTime}`;
        }
        lastTime = currentTime;
    }
}

function getFormattedTime() {
    const duration = gameState.gameDuration || 0;
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// ========== ESSENTIAL VISUAL EFFECTS ONLY ==========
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
    
    // Use requestAnimationFrame for smooth animation
    requestAnimationFrame(() => {
        flash.style.opacity = '0';
    });
    
    // Clean removal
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
            const currentIntensity = intensity * (1 - progress);
            
            const offsetX = (Math.random() - 0.5) * currentIntensity * 2;
            const offsetY = (Math.random() - 0.5) * currentIntensity * 2;
            
            elements.gameContainer.style.transform = 
                `${originalTransform} translate(${offsetX}px, ${offsetY}px)`;
            
            requestAnimationFrame(shake);
        } else {
            elements.gameContainer.style.transform = originalTransform;
        }
    }
    
    requestAnimationFrame(shake);
}

export function showMessage(text, duration = 2000) {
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
    
    if (elements.gameContainer) {
        elements.gameContainer.appendChild(message);
        
        requestAnimationFrame(() => {
            message.style.opacity = '1';
        });
        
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

// ========== SIMPLE GAME STATE VISUALS ==========
export function updateGameStateVisuals() {
    switch (gameState.currentState) {
        case 'paused':
            if (elements.pauseMenu) {
                elements.pauseMenu.style.display = 'block';
            }
            break;
            
        case 'levelComplete':
            if (elements.levelCompleteMsg) {
                elements.levelCompleteMsg.style.display = 'block';
            }
            break;
            
        case 'gameOver':
            if (elements.gameOverMsg) {
                elements.gameOverMsg.style.display = 'block';
            }
            break;
            
        default:
            // Hide all messages for playing/menu states
            if (elements.levelCompleteMsg) elements.levelCompleteMsg.style.display = 'none';
            if (elements.gameOverMsg) elements.gameOverMsg.style.display = 'none';
            if (elements.pauseMenu) elements.pauseMenu.style.display = 'none';
            break;
    }
}

// ========== INITIALIZATION - CACHE DOM ELEMENTS ==========
export function initRendering() {
    console.log('🎨 Initializing optimized rendering...');
    
    // Cache DOM elements for faster access
    ballElement = elements.ball;
    paddleElement = elements.paddle;
    scoreElement = elements.scoreDisplay;
    livesElement = elements.livesDisplay;
    levelElement = elements.levelDisplay;
    timeElement = elements.gameTimeDisplay;
    
    // Enable GPU acceleration for moving elements
    if (ballElement) {
        ballElement.style.willChange = 'transform';
        ballElement.style.backfaceVisibility = 'hidden';
    }
    if (paddleElement) {
        paddleElement.style.willChange = 'transform';
        paddleElement.style.backfaceVisibility = 'hidden';
    }
    
    // Initialize timing
    lastFrameTime = performance.now();
    fpsUpdateTime = lastFrameTime;
    frameCount = 0;
    
    // Reset cache values
    lastBallX = -1;
    lastBallY = -1;
    lastPaddleX = -1;
    lastScore = -1;
    lastLives = -1;
    lastLevel = -1;
    lastTime = '';
    
    console.log('✅ Optimized rendering system initialized');
}
