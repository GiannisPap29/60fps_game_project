/**
 * RENDERING.JS - Optimized for Maximum FPS (UPDATED)
 * Now works with UIController for HUD updates
 * Removed duplicate UI update code - now handled by UIController
 */

import { gameState, elements, updateFPS } from './gameState.js';

// ========== OPTIMIZED RENDER STATE ==========
let lastFrameTime = 0;
let frameCount = 0;
let fpsUpdateTime = 0;

// Cache DOM elements for faster access
let ballElement = null;
let paddleElement = null;

// Cache previous values to avoid unnecessary DOM updates
let lastBallX = -1;
let lastBallY = -1;
let lastPaddleX = -1;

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
    
    // Core rendering - only what's needed for 60 FPS
    updateBallPosition();
    updatePaddlePosition();
    
    // Note: HUD updates are now handled by UIController.updateLoop()
    // This separation prevents duplicate updates and improves performance
    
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

// ========== VISUAL EFFECTS (UNCHANGED) ==========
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

// ========== REMOVED: updateGameStateVisuals ==========
// This function has been moved to UIController to prevent duplicate UI updates
// and improve separation of concerns

// ========== INITIALIZATION - CACHE DOM ELEMENTS ==========
export function initRendering() {
    console.log('🎨 Initializing optimized rendering...');
    
    // Cache DOM elements for faster access
    ballElement = elements.ball;
    paddleElement = elements.paddle;
    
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
    
    console.log('✅ Optimized rendering system initialized');
}

// ========== PERFORMANCE HELPERS ==========
export function getRenderingDebugInfo() {
    return {
        fps: Math.round(1000 / (performance.now() - lastFrameTime)),
        frameCount: frameCount,
        ballCached: !!ballElement,
        paddleCached: !!paddleElement,
        lastPositions: {
            ballX: lastBallX,
            ballY: lastBallY,
            paddleX: lastPaddleX
        }
    };
}