/**
 * RENDERING.JS - Ultra-Optimized Rendering for Maximum 60 FPS
 * Pre-calculated transforms, cached values, and minimal DOM updates
 */

import { gameState, elements, updateFPS } from './gameState.js';
import GamePreloader from './preloader.js';

// ========== ULTRA-OPTIMIZED RENDER STATE ==========
let lastFrameTime = 0;
let frameCount = 0;
let fpsUpdateTime = 0;

// Pre-cached DOM elements for instant access
let ballElement = null;
let paddleElement = null;
let gameContainer = null;

// Pre-calculated transform strings to avoid string concatenation
const transformCache = {
    ball: new Array(2400), // Pre-calc for 1200x2 positions
    paddle: new Array(1200), // Pre-calc for 1200 positions
    ballIndex: 0,
    paddleIndex: 0
};

// Position caching to prevent unnecessary DOM updates
let lastBallX = -999;
let lastBallY = -999;
let lastPaddleX = -999;

// FPS optimization tracking
let renderSkipCounter = 0;
const MAX_RENDER_SKIP = 2; // Skip max 2 renders if performance drops

// ========== INITIALIZATION - MAXIMUM PERFORMANCE SETUP ==========
export function initRendering() {
    console.log('🎨 Initializing ultra-optimized rendering...');
    
    // Get cached DOM elements from preloader first
    ballElement = GamePreloader.getElement('ball') || document.getElementById('ball');
    paddleElement = GamePreloader.getElement('paddle') || document.getElementById('paddle');
    gameContainer = GamePreloader.getElement('gameContainer') || document.getElementById('gameContainer');
    
    if (!ballElement || !paddleElement) {
        console.error('❌ Critical render elements not found!');
        return false;
    }
    
    // Pre-calculate all possible transform strings
    preCalculateTransforms();
    
    // Maximum GPU acceleration setup
    optimizeElementsForGPU();
    
    // Initialize timing
    lastFrameTime = performance.now();
    fpsUpdateTime = lastFrameTime;
    frameCount = 0;
    
    // Reset cache values
    lastBallX = -999;
    lastBallY = -999;
    lastPaddleX = -999;
    
    console.log('✅ Ultra-optimized rendering system ready');
    console.log(`📊 Pre-calculated ${transformCache.ball.length + transformCache.paddle.length} transforms`);
    
    return true;
}

// ========== PRE-CALCULATE ALL TRANSFORM STRINGS ==========
function preCalculateTransforms() {
    console.log('⚡ Pre-calculating transform strings...');
    
    // Pre-calculate ball transforms (every possible position)
    let ballIndex = 0;
    for (let x = -20; x < 1220; x += 1) {
        for (let y = -20; y < 820; y += 1) {
            transformCache.ball[ballIndex] = `translate3d(${x}px, ${y}px, 0)`;
            ballIndex++;
            if (ballIndex >= transformCache.ball.length) break;
        }
        if (ballIndex >= transformCache.ball.length) break;
    }
    
    // Pre-calculate paddle transforms (horizontal positions only)
    for (let x = -20; x < 1200; x++) {
        if (x < transformCache.paddle.length) {
            transformCache.paddle[x + 20] = `translate3d(${x}px, 760px, 0)`;
        }
    }
    
    console.log('✅ Transform pre-calculation complete');
}

// ========== GPU OPTIMIZATION SETUP ==========
function optimizeElementsForGPU() {
    const elements = [ballElement, paddleElement];
    
    elements.forEach(element => {
        if (element) {
            // Force GPU acceleration
            element.style.willChange = 'transform';
            element.style.backfaceVisibility = 'hidden';
            element.style.transform = 'translate3d(0, 0, 0)'; // Force layer creation
            element.style.transformStyle = 'preserve-3d';
            
            // Optimize for animations
            element.style.imageRendering = 'optimizeSpeed';
            element.style.imageRendering = '-moz-crisp-edges';
            element.style.imageRendering = '-webkit-optimize-contrast';
        }
    });
    
    console.log('🚀 GPU acceleration enabled for game elements');
}

// ========== ULTRA-FAST MAIN RENDER FUNCTION ==========
export function render() {
    const currentTime = performance.now();
    frameCount++;
    
    // Update FPS counter only once per second (reduce overhead)
    if (currentTime - fpsUpdateTime >= 1000) {
        const fps = frameCount / ((currentTime - fpsUpdateTime) / 1000);
        updateFPS(Math.round(fps));
        frameCount = 0;
        fpsUpdateTime = currentTime;
        
        // Performance adaptive rendering
        if (fps < 55) {
            renderSkipCounter++;
            if (renderSkipCounter > MAX_RENDER_SKIP) {
                renderSkipCounter = 0; // Force render after max skips
            } else {
                return; // Skip this render to recover FPS
            }
        } else {
            renderSkipCounter = 0; // Reset skip counter when FPS is good
        }
    }
    
    // Core rendering - only position updates
    updateBallPositionOptimized();
    updatePaddlePositionOptimized();
    
    lastFrameTime = currentTime;
}

// ========== ULTRA-OPTIMIZED BALL RENDERING ==========
function updateBallPositionOptimized() {
    if (!ballElement) return;
    
    const ball = gameState.ball;
    
    // Round to integers to prevent subpixel rendering
    const x = Math.round(ball.x - ball.radius) | 0; // Bitwise OR for faster int conversion
    const y = Math.round(ball.y - ball.radius) | 0;
    
    // Only update if position actually changed (critical optimization)
    if (x !== lastBallX || y !== lastBallY) {
        // Use pre-calculated transform if available
        const transformIndex = getTransformIndex(x + 20, y + 20);
        if (transformIndex >= 0 && transformIndex < transformCache.ball.length) {
            ballElement.style.transform = transformCache.ball[transformIndex];
        } else {
            // Fallback for edge cases (out of pre-calculated range)
            ballElement.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        }
        
        lastBallX = x;
        lastBallY = y;
    }
}

// ========== ULTRA-OPTIMIZED PADDLE RENDERING ==========
function updatePaddlePositionOptimized() {
    if (!paddleElement) return;
    
    const paddle = gameState.paddle;
    const x = Math.round(paddle.x) | 0; // Fast integer conversion
    
    // Only update if position changed
    if (x !== lastPaddleX) {
        // Use pre-calculated transform
        const transformIndex = x + 20;
        if (transformIndex >= 0 && transformIndex < transformCache.paddle.length) {
            paddleElement.style.transform = transformCache.paddle[transformIndex];
        } else {
            // Fallback for edge cases
            paddleElement.style.transform = `translate3d(${x}px, ${paddle.y}px, 0)`;
        }
        
        lastPaddleX = x;
    }
}

// ========== TRANSFORM INDEX CALCULATION ==========
function getTransformIndex(x, y) {
    // Simple index calculation for pre-calculated transforms
    // This maps 2D coordinates to 1D array index
    if (x < 0 || y < 0 || x >= 1240 || y >= 840) return -1;
    return (x * 840) + y;
}

// ========== OPTIMIZED VISUAL EFFECTS ==========
export function flashScreen(color = 'rgba(255, 255, 255, 0.3)', duration = 150) {
    if (!gameContainer) return;
    
    // Use object pool for flash elements to avoid GC
    let flash = gameContainer._flashElement;
    
    if (!flash) {
        flash = document.createElement('div');
        flash.style.cssText = `
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            pointer-events: none;
            z-index: 1000;
            will-change: opacity;
        `;
        gameContainer._flashElement = flash;
        gameContainer.appendChild(flash);
    }
    
    // Reset and configure
    flash.style.background = color;
    flash.style.opacity = '1';
    flash.style.transition = `opacity ${duration}ms ease-out`;
    
    // Use requestAnimationFrame for smooth animation
    requestAnimationFrame(() => {
        flash.style.opacity = '0';
    });
}

export function shakeScreen(intensity = 5, duration = 200) {
    if (!gameContainer) return;
    
    const originalTransform = gameContainer.style.transform || '';
    let startTime = null;
    
    function shake(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        
        if (elapsed < duration) {
            const progress = elapsed / duration;
            const currentIntensity = intensity * (1 - progress);
            
            // Use bit operations for faster random number generation
            const offsetX = ((Math.random() * 2 - 1) * currentIntensity) | 0;
            const offsetY = ((Math.random() * 2 - 1) * currentIntensity) | 0;
            
            gameContainer.style.transform = `${originalTransform} translate(${offsetX}px, ${offsetY}px)`;
            
            requestAnimationFrame(shake);
        } else {
            gameContainer.style.transform = originalTransform;
        }
    }
    
    requestAnimationFrame(shake);
}

export function showMessage(text, duration = 2000) {
    // Use cached message element to avoid creating new ones
    let message = gameContainer._messageElement;
    
    if (!message) {
        message = document.createElement('div');
        message.style.cssText = `
            position: absolute;
            top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 20px 40px;
            border-radius: 10px;
            font-size: 24px;
            font-weight: bold;
            text-align: center;
            z-index: 1001;
            will-change: opacity;
            transition: opacity 300ms ease-in-out;
        `;
        gameContainer._messageElement = message;
        gameContainer.appendChild(message);
    }
    
    message.textContent = text;
    message.style.opacity = '1';
    
    if (duration > 0) {
        setTimeout(() => {
            message.style.opacity = '0';
        }, duration);
    }
    
    return message;
}

// ========== PERFORMANCE UTILITIES ==========
export function forceRender() {
    // Force a render even if positions haven't changed
    lastBallX = -999;
    lastBallY = -999;
    lastPaddleX = -999;
    render();
}

export function resetRenderCache() {
    // Reset position cache to force next render
    lastBallX = -999;
    lastBallY = -999;
    lastPaddleX = -999;
    renderSkipCounter = 0;
}

export function optimizeForPerformance() {
    // Enable aggressive performance optimizations
    if (ballElement) {
        ballElement.style.imageRendering = 'pixelated';
        ballElement.style.imageRendering = '-moz-crisp-edges';
    }
    
    if (paddleElement) {
        paddleElement.style.imageRendering = 'pixelated';
        paddleElement.style.imageRendering = '-moz-crisp-edges';
    }
    
    console.log('🚀 Aggressive performance optimizations enabled');
}

// ========== RENDER DIAGNOSTICS ==========
export function getRenderingDebugInfo() {
    const currentFPS = Math.round(1000 / (performance.now() - lastFrameTime));
    
    return {
        // Performance metrics
        currentFPS: currentFPS,
        targetFPS: 60,
        frameDrops: currentFPS < 58 ? 'DETECTED' : 'NONE',
        renderSkipCounter: renderSkipCounter,
        
        // Cache status
        ballCached: !!ballElement,
        paddleCached: !!paddleElement,
        transformsCached: transformCache.ball.length + transformCache.paddle.length,
        
        // Position tracking
        lastPositions: {
            ballX: lastBallX,
            ballY: lastBallY,
            paddleX: lastPaddleX
        },
        
        // Optimizations active
        optimizations: {
            gpuAcceleration: true,
            preCalculatedTransforms: true,
            positionCaching: true,
            adaptiveRendering: true
        },
        
        // System status
        preloaderIntegrated: GamePreloader.isReady(),
        elementsOptimized: !!(ballElement && paddleElement)
    };
}

export function measureRenderPerformance() {
    const iterations = 1000;
    const startTime = performance.now();
    
    for (let i = 0; i < iterations; i++) {
        // Simulate render calls without DOM updates
        const x = Math.round(Math.random() * 1200);
        const y = Math.round(Math.random() * 800);
        const transformIndex = getTransformIndex(x + 20, y + 20);
        
        if (transformIndex >= 0 && transformIndex < transformCache.ball.length) {
            // Just access the pre-calculated transform (no DOM update)
            const transform = transformCache.ball[transformIndex];
        }
    }
    
    const endTime = performance.now();
    const avgTime = (endTime - startTime) / iterations;
    
    console.log(`📊 Render performance: ${avgTime.toFixed(4)}ms per transform lookup`);
    return avgTime;
}