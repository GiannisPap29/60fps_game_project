/**
 * PHYSICS.JS - Simple Arkanoid Physics
 * Basic collision detection and ball physics for 60fps performance
 */

/**
 * Convert game coordinates to screen coordinates
 * @param {number} gameX - X position in game space
 * @param {number} gameY - Y position in game space
 * @returns {object} - Screen coordinates {x, y}
 */
function gameToScreen(gameX, gameY) {
    return {
        x: gameX + HUD_WIDTH,  // Add HUD offset
        y: gameY
    };
}

/**
 * Convert screen coordinates to game coordinates
 * @param {number} screenX - X position in screen space
 * @param {number} screenY - Y position in screen space
 * @returns {object} - Game coordinates {x, y}
 */
function screenToGame(screenX, screenY) {
    return {
        x: screenX - HUD_WIDTH,  // Remove HUD offset
        y: screenY
    };
}

/**
 * Check if a circle intersects with a rectangle
 * @param {number} circleX - Circle center X
 * @param {number} circleY - Circle center Y  
 * @param {number} radius - Circle radius
 * @param {number} rectX - Rectangle X
 * @param {number} rectY - Rectangle Y
 * @param {number} rectW - Rectangle width
 * @param {number} rectH - Rectangle height
 * @returns {boolean} - True if collision detected
 */
function circleRectCollision(circleX, circleY, radius, rectX, rectY, rectW, rectH) {
    // Find closest point on rectangle to circle center
    const closestX = Math.max(rectX, Math.min(circleX, rectX + rectW));
    const closestY = Math.max(rectY, Math.min(circleY, rectY + rectH));
    
    // Calculate distance between circle center and closest point
    const distanceX = circleX - closestX;
    const distanceY = circleY - closestY;
    const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);
    
    return distanceSquared < (radius * radius);
}

/**
 * Get collision side for more accurate bouncing
 * @param {number} circleX - Circle center X
 * @param {number} circleY - Circle center Y
 * @param {number} rectX - Rectangle X  
 * @param {number} rectY - Rectangle Y
 * @param {number} rectW - Rectangle width
 * @param {number} rectH - Rectangle height
 * @returns {string} - 'top', 'bottom', 'left', 'right'
 */
function getCollisionSide(circleX, circleY, rectX, rectY, rectW, rectH) {
    const rectCenterX = rectX + rectW / 2;
    const rectCenterY = rectY + rectH / 2;
    
    const deltaX = circleX - rectCenterX;
    const deltaY = circleY - rectCenterY;
    
    // Calculate which side based on angle
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        return deltaX > 0 ? 'right' : 'left';
    } else {
        return deltaY > 0 ? 'bottom' : 'top';
    }
}

/**
 * Normalize a vector (make it length 1)
 * @param {number} x - Vector X component
 * @param {number} y - Vector Y component  
 * @returns {object} - Normalized vector {x, y}
 */
function normalizeVector(x, y) {
    const length = Math.sqrt(x * x + y * y);
    if (length === 0) return { x: 0, y: 0 };
    return { x: x / length, y: y / length };
}

/**
 * Keep vector at specific magnitude
 * @param {number} x - Vector X component
 * @param {number} y - Vector Y component
 * @param {number} magnitude - Desired magnitude
 * @returns {object} - Vector with correct magnitude {x, y}
 */
function setVectorMagnitude(x, y, magnitude) {
    const normalized = normalizeVector(x, y);
    return {
        x: normalized.x * magnitude,
        y: normalized.y * magnitude
    };
}

/**
 * Calculate paddle bounce angle
 * @param {number} ballX - Ball X position
 * @param {number} paddleX - Paddle X position
 * @param {number} paddleWidth - Paddle width
 * @param {number} ballSpeed - Ball speed
 * @returns {object} - New velocity {vx, vy}
 */
function calculatePaddleBounce(ballX, paddleX, paddleWidth, ballSpeed) {
    // Calculate hit position (-1 to 1)
    const hitPos = ((ballX - paddleX) - paddleWidth / 2) / (paddleWidth / 2);
    
    // Calculate angle (max 60 degrees)
    const maxAngle = Math.PI / 3;
    const angle = hitPos * maxAngle;
    
    // Calculate new velocity
    return {
        vx: Math.sin(angle) * ballSpeed,
        vy: -Math.abs(Math.cos(angle) * ballSpeed)
    };
}

/**
 * Simple AABB collision detection
 * @param {object} rect1 - {x, y, width, height}
 * @param {object} rect2 - {x, y, width, height}
 * @returns {boolean} - True if rectangles overlap
 */
function rectCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

/**
 * Keep number within bounds
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value  
 * @returns {number} - Clamped value
 */
function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

/**
 * Linear interpolation between two values
 * @param {number} a - Start value
 * @param {number} b - End value
 * @param {number} t - Interpolation factor (0-1)
 * @returns {number} - Interpolated value
 */
function lerp(a, b, t) {
    return a + (b - a) * t;
}

// Export functions if using modules, otherwise they're global
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        circleRectCollision,
        getCollisionSide,
        normalizeVector,
        setVectorMagnitude,
        calculatePaddleBounce,
        rectCollision,
        clamp,
        lerp,
        gameToScreen,
        screenToGame
    };
}