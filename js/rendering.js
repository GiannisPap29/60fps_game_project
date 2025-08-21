/**
 * RENDERING AND UI UPDATES
 */

import { gameState, elements, performanceData, fpsMeter } from './gameState.js';
import { 
    GAME_WIDTH, 
    BRICK_START_Y, 
    BRICK_WIDTH, 
    BRICK_HEIGHT, 
    BRICK_SPACING, 
    BRICK_ROW_SPACING, 
    BRICK_COLORS,
    FPS_DROP_THRESHOLD,
    FPS_WARNING_THRESHOLD,
    FPS_HISTORY_LENGTH
} from './constants.js';

/**
 * ENHANCED RENDERING - SMOOTH VISUALS
 */
export function updateTransforms() {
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
export function updateUI() {
    if (performanceData.scoreChanged) {
        elements.score.textContent = `Score: ${gameState.score}`;
        performanceData.scoreChanged = false;
    }
    
    if (performanceData.livesChanged) {
        elements.lives.textContent = `Lives: ${gameState.lives}`;
        performanceData.livesChanged = false;
    }
    
    if (performanceData.levelChanged) {
        elements.level.textContent = `Level: ${gameState.level}`;
        performanceData.levelChanged = false;
    }
}

/**
 * UPDATE FPS DISPLAY
 */
export function updateFPSDisplay(now) {
    performanceData.frameCount++;
    if (now - performanceData.lastFPSTime >= 1000) {
        performanceData.fps = Math.round(performanceData.frameCount * 1000 / (now - performanceData.lastFPSTime));
        performanceData.frameCount = 0;
        performanceData.lastFPSTime = now;
        
        if (performanceData.fps < FPS_DROP_THRESHOLD) {
            fpsMeter.frameDrops++;
            fpsMeter.consecutiveDrops++;
            if (performanceData.fps < fpsMeter.worstFPS) {
                fpsMeter.worstFPS = performanceData.fps;
            }
        } else {
            if (fpsMeter.consecutiveDrops > fpsMeter.maxConsecutiveDrops) {
                fpsMeter.maxConsecutiveDrops = fpsMeter.consecutiveDrops;
            }
            fpsMeter.consecutiveDrops = 0;
        }
        
        fpsMeter.frameHistory.push(performanceData.fps);
        if (fpsMeter.frameHistory.length > FPS_HISTORY_LENGTH) {
            fpsMeter.frameHistory.shift();
        }
        
        elements.fps.textContent = `${performanceData.fps} FPS | Drops: ${fpsMeter.frameDrops} | Worst: ${fpsMeter.worstFPS}`;
        elements.fps.style.color = performanceData.fps >= 58 ? '#0f0' : performanceData.fps >= FPS_WARNING_THRESHOLD ? '#ff0' : '#f00';
    }
}

/**
 * TRANSFORM-ONLY BRICK CREATION
 */
export function createLevel() {
    console.log(`🔧 Creating level ${gameState.level}...`);
    
    // Clear existing bricks
    gameState.bricks.forEach(brick => {
        if (brick.element && brick.element.parentNode) {
            brick.element.parentNode.removeChild(brick.element);
        }
    });
    gameState.bricks.length = 0;

    const colors = BRICK_COLORS;
    const brickWidth = BRICK_WIDTH;
    const brickHeight = BRICK_HEIGHT;
    const brickSpacing = BRICK_SPACING;
    const rowSpacing = BRICK_ROW_SPACING;
    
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