/**
 * LEVEL MANAGER - Level Loading, Creation & Progression
 * Integrates tile system with level designs and world progression
 */

import { LEVEL_DESIGNS, getLevelById, getNextLevel, getLevelStats } from './levelDesigns.js';
import { WORLDS, globalWorldManager } from './worldData.js';
import { createTileBrick, handleTileHit, updateMovingTiles } from '../tiles/tileTypes.js';
import { globalEffectManager } from '../tiles/tileEffects.js';
import { globalThemeEngine } from '../tiles/themeEngine.js';
import { BRICK_WIDTH, BRICK_HEIGHT, BRICK_SPACING, BRICK_ROW_SPACING, BRICK_START_Y, GAME_WIDTH, GAME_HEIGHT } from '../constants.js';

export class LevelManager {
    constructor(gameState, elements) {
        this.gameState = gameState;
        this.elements = elements;
        this.currentLevel = null;
        this.levelStartTime = 0;
        this.pauseStartTime = null;
        this.levelStats = {
            score: 0,
            bricksDestroyed: 0,
            livesLost: 0,
            timeElapsed: 0,
            perfectRun: true
        };
        
        // Performance tracking
        this.brickUpdateQueue = [];
        this.lastMovingTileUpdate = 0;
    }
    
    // Load and create a level
    async loadLevel(levelId) {
        const levelData = getLevelById(levelId);
        if (!levelData) {
            throw new Error(`Level ${levelId} not found`);
        }
        
        console.log(`🎮 Loading level ${levelId}: "${levelData.name}"`);
        
        try {
            // Switch to level theme
            await globalThemeEngine.switchTheme(levelData.theme, { 
                animated: true, 
                type: 'fade' 
            });
            
            // Apply world modifiers
            this.applyWorldModifiers(levelData.world);
            
            // Clear existing level
            this.clearCurrentLevel();
            
            // Create new level
            this.currentLevel = levelData;
            this.createLevelBricks(levelData);
            
            // Initialize level stats
            this.initLevelStats(levelData);
            
            // Update UI
            this.updateLevelUI(levelData);
            
            console.log(`✅ Level "${levelData.name}" loaded successfully`);
            return levelData;
            
        } catch (error) {
            console.error(`❌ Failed to load level ${levelId}:`, error);
            throw error;
        }
    }
    
    // Create bricks from level layout
    createLevelBricks(levelData) {
        const layout = levelData.layout;
        const bricks = [];
        
        // Calculate starting position to center the layout
        const totalWidth = layout[0].length * BRICK_SPACING;
        const startX = (GAME_WIDTH - totalWidth) / 2;
        
        layout.forEach((row, rowIndex) => {
            row.forEach((tileType, colIndex) => {
                if (tileType !== 0) { // Not empty
                    const x = startX + colIndex * BRICK_SPACING;
                    const y = BRICK_START_Y + rowIndex * BRICK_ROW_SPACING;
                    
                    // Create tile-based brick
                    const brick = createTileBrick(tileType, x, y, levelData.theme);
                    
                    // Create DOM element
                    const element = this.createBrickElement(brick, levelData.theme);
                    brick.element = element;
                    
                    // Add to game container
                    this.elements.gameContainer.appendChild(element);
                    bricks.push(brick);
                }
            });
        });
        
        // Update game state
        this.gameState.bricks = bricks;
        this.gameState.totalBricks = bricks.length;
        
        console.log(`🔨 Created ${bricks.length} tile-based bricks for "${levelData.name}"`);
    }
    
    // Create DOM element for brick
    createBrickElement(brick, theme) {
        const div = document.createElement('div');
        
        // Generate theme-aware CSS classes
        const themeClass = globalThemeEngine.generateTileClasses(brick.cssClass, theme);
        div.className = themeClass;
        
        // Position element
        div.style.transform = `translate3d(${brick.x}px, ${brick.y}px, 0)`;
        
        // Set up for smooth transitions
        div.style.willChange = 'transform, opacity';
        
        // Add data attributes for debugging
        div.setAttribute('data-tile-type', brick.type);
        div.setAttribute('data-health', brick.health);
        
        return div;
    }
    
    // Apply world-specific gameplay modifiers
    applyWorldModifiers(worldId) {
        const world = WORLDS[worldId.toUpperCase()];
        if (!world) return;
        
        // Apply speed modifiers
        const currentBallSpeed = Math.sqrt(
            this.gameState.ball.vx * this.gameState.ball.vx + 
            this.gameState.ball.vy * this.gameState.ball.vy
        );
        
        const newSpeed = currentBallSpeed * world.ballSpeedMultiplier;
        const speedRatio = newSpeed / currentBallSpeed;
        
        this.gameState.ball.vx *= speedRatio;
        this.gameState.ball.vy *= speedRatio;
        
        // Apply paddle speed modifier
        this.gameState.paddle.speed *= world.paddleSpeedMultiplier;
        
        // Store score multiplier for scoring calculations
        this.gameState.currentScoreMultiplier = world.scoreMultiplier;
        
        console.log(`⚙️ Applied ${world.name} modifiers - Ball: ${world.ballSpeedMultiplier}x, Paddle: ${world.paddleSpeedMultiplier}x, Score: ${world.scoreMultiplier}x`);
    }
    
    // Handle brick collision using tile system
    handleBrickHit(brick) {
        if (!brick.alive || !brick.behavior) return false;
        
        const hitResult = handleTileHit(brick, this.gameState);
        
        if (hitResult.destroyed) {
            // Apply visual effects
            if (hitResult.effects) {
                hitResult.effects.forEach(effectType => {
                    globalEffectManager.applyEffect(
                        brick.element, 
                        effectType, 
                        { theme: this.currentLevel.theme }
                    );
                });
            }
            
            // Update score with world multiplier
            const scoreGained = (hitResult.points || 0) * (this.gameState.currentScoreMultiplier || 1);
            this.gameState.score += scoreGained;
            this.levelStats.score += scoreGained;
            this.levelStats.bricksDestroyed++;
            
            // Handle powerup drops
            if (hitResult.powerupDrop) {
                this.createPowerupDrop(hitResult.powerupDrop);
            }
            
            // Update performance tracking
            this.gameState.scoreChanged = true;
            
            return true;
        } else if (hitResult.newCssClass) {
            // Update brick appearance for damage states
            brick.element.className = brick.element.className
                .replace(/\b\w+-damaged\d?\b/g, '')
                .trim();
            brick.element.classList.add(hitResult.newCssClass);
        }
        
        return false;
    }
    
    // Create powerup drop (placeholder for future powerup system)
    createPowerupDrop(powerupData) {
        console.log(`💎 Powerup dropped: ${powerupData.type} at (${powerupData.x}, ${powerupData.y})`);
        // This would integrate with a powerup system
        // For now, just show a visual effect
        const powerupElement = document.createElement('div');
        powerupElement.className = 'powerup-drop';
        powerupElement.style.cssText = `
            position: absolute;
            width: 20px;
            height: 20px;
            background: radial-gradient(circle, #FFD700, #FFA500);
            border-radius: 50%;
            transform: translate3d(${powerupData.x}px, ${powerupData.y}px, 0);
            animation: powerupFloat 2s ease-out forwards;
            pointer-events: none;
            z-index: 100;
        `;
        
        this.elements.gameContainer.appendChild(powerupElement);
        
        // Remove after animation
        setTimeout(() => {
            if (powerupElement.parentNode) {
                powerupElement.parentNode.removeChild(powerupElement);
            }
        }, 2000);
    }
    
    // Update moving tiles (called from main game loop)
    updateLevel(deltaTime) {
        const now = performance.now();
        
        // Update moving tiles at reduced frequency for performance
        if (now - this.lastMovingTileUpdate > 16) { // ~60fps for moving tiles
            updateMovingTiles(this.gameState, deltaTime);
            this.lastMovingTileUpdate = now;
        }
        
        // Update level timer
        if (this.levelStartTime > 0) {
            this.levelStats.timeElapsed = now - this.levelStartTime;
            
            // Check time limit
            if (this.currentLevel && this.currentLevel.timeLimit && this.levelStats.timeElapsed > this.currentLevel.timeLimit) {
                this.handleTimeUp();
            }
        }
        
        // Process brick updates queue
        this.processBrickUpdateQueue();
    }
    
    // Process queued brick updates for performance
    processBrickUpdateQueue() {
        const maxUpdatesPerFrame = 3; // Limit updates per frame
        let processedCount = 0;
        
        while (this.brickUpdateQueue.length > 0 && processedCount < maxUpdatesPerFrame) {
            const update = this.brickUpdateQueue.shift();
            update();
            processedCount++;
        }
    }
    
    // Check if level is complete
    checkLevelComplete() {
        const aliveBricks = this.gameState.bricks.filter(brick => brick.alive);
        
        if (aliveBricks.length === 0) {
            this.completeLevel();
            return true;
        }
        
        return false;
    }
    
    // Complete current level
    completeLevel() {
        if (!this.currentLevel) return;
        
        console.log(`🏆 Level ${this.currentLevel.id} completed!`);
        
        // Calculate final stats
        const finalStats = this.calculateFinalStats();
        
        // Save completion
        globalWorldManager.completeLevel(this.currentLevel.id, finalStats);
        
        // Apply completion bonus
        const completionBonus = this.calculateCompletionBonus();
        this.gameState.score += completionBonus;
        
        // Show completion effects
        this.showLevelCompleteEffects();
        
        // Check for next level or world completion
        this.checkProgression();
        
        // Dispatch level complete event
        this.dispatchLevelEvent('levelComplete', {
            levelId: this.currentLevel.id,
            levelData: this.currentLevel,
            finalStats,
            completionBonus
        });
    }
    
    // Calculate final level statistics
    calculateFinalStats() {
        return {
            score: this.levelStats.score,
            timeElapsed: this.levelStats.timeElapsed,
            bricksDestroyed: this.levelStats.bricksDestroyed,
            livesLost: this.levelStats.livesLost,
            perfectRun: this.levelStats.perfectRun && this.levelStats.livesLost === 0,
            completedAt: Date.now()
        };
    }
    
    // Calculate completion bonus score
    calculateCompletionBonus() {
        let bonus = 1000; // Base completion bonus
        
        // Time bonus (faster = more points)
        if (this.currentLevel.timeLimit) {
            const timeRemaining = this.currentLevel.timeLimit - this.levelStats.timeElapsed;
            const timeBonus = Math.max(0, Math.floor(timeRemaining / 1000) * 10);
            bonus += timeBonus;
        }
        
        // Perfect run bonus
        if (this.levelStats.perfectRun && this.levelStats.livesLost === 0) {
            bonus += 2000;
        }
        
        // Difficulty bonus
        const difficultyMultipliers = {
            tutorial: 1.0,
            easy: 1.2,
            medium: 1.5,
            hard: 2.0,
            boss: 2.5,
            bonus: 3.0,
            extreme: 4.0
        };
        
        const multiplier = difficultyMultipliers[this.currentLevel.difficulty] || 1.0;
        bonus = Math.floor(bonus * multiplier);
        
        console.log(`💰 Level completion bonus: ${bonus} points`);
        return bonus;
    }
    
    // Show level complete visual effects
    showLevelCompleteEffects() {
        // Screen flash effect
        globalEffectManager.applyEffect(
            this.elements.gameContainer,
            'sparkle_burst',
            { theme: this.currentLevel.theme, particleCount: 12 }
        );
        
        // Update message
        this.elements.message.textContent = `Level Complete! +${this.calculateCompletionBonus()} Bonus`;
        this.elements.message.style.display = 'block';
    }
    
    // Check for progression to next level/world
    checkProgression() {
        const nextLevel = getNextLevel(this.currentLevel.id);
        
        if (nextLevel) {
            // More levels in progression
            setTimeout(() => {
                this.elements.message.textContent = 'Press SPACE for next level';
            }, 2000);
        } else {
            // World complete
            const world = globalWorldManager.findWorldByLevel(this.currentLevel.id);
            if (world) {
                setTimeout(() => {
                    this.elements.message.textContent = `${world.name} Complete! World unlocked!`;
                }, 2000);
            }
        }
    }
    
    // Handle time limit reached
    handleTimeUp() {
        console.log('⏰ Time limit reached!');
        this.gameState.lives--;
        this.levelStats.livesLost++;
        this.levelStats.perfectRun = false;
        
        // Reset level or end game based on lives
        if (this.gameState.lives <= 0) {
            this.gameState.isPlaying = false;
            this.elements.message.textContent = 'TIME UP! Game Over - Press SPACE to restart';
        } else {
            // Reset ball position for time penalty
            this.resetBallPosition();
            this.elements.message.textContent = `Time Up! Life lost - ${this.gameState.lives} remaining`;
            setTimeout(() => {
                this.elements.message.style.display = 'none';
            }, 2000);
        }
        
        this.elements.message.style.display = 'block';
    }
    
    // Reset ball to starting position
    resetBallPosition() {
        this.gameState.ball.x = GAME_WIDTH / 2;
        this.gameState.ball.y = GAME_HEIGHT / 2;
        this.gameState.ball.vx = 400 * (Math.random() > 0.5 ? 1 : -1);
        this.gameState.ball.vy = -400;
        this.gameState.paddle.x = (GAME_WIDTH - this.gameState.paddle.width) / 2;
    }
    
    // Initialize level statistics
    initLevelStats(levelData) {
        this.levelStartTime = performance.now();
        this.levelStats = {
            score: 0,
            bricksDestroyed: 0,
            livesLost: 0,
            timeElapsed: 0,
            perfectRun: true,
            levelId: levelData.id,
            startTime: this.levelStartTime
        };
    }
    
    // Update level UI elements
    updateLevelUI(levelData) {
        // Update level display if it exists
        const levelDisplay = document.getElementById('currentLevel');
        if (levelDisplay) {
            levelDisplay.textContent = `Level ${levelData.id}: ${levelData.name}`;
        }
        
        // Update world display
        const worldDisplay = document.getElementById('currentWorld');
        if (worldDisplay) {
            const world = WORLDS[levelData.world.toUpperCase()];
            worldDisplay.textContent = world ? world.name : levelData.world;
        }
        
        // Show level description briefly
        if (levelData.description) {
            const tempMessage = document.createElement('div');
            tempMessage.className = 'level-description';
            tempMessage.textContent = levelData.description;
            tempMessage.style.cssText = `
                position: absolute;
                top: 100px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(0,0,0,0.8);
                color: white;
                padding: 10px 20px;
                border-radius: 4px;
                font-size: 14px;
                z-index: 1000;
            `;
            
            this.elements.gameContainer.appendChild(tempMessage);
            
            setTimeout(() => {
                if (tempMessage.parentNode) {
                    tempMessage.parentNode.removeChild(tempMessage);
                }
            }, 3000);
        }
    }
    
    // Clear current level
    clearCurrentLevel() {
        // Clear existing bricks
        this.gameState.bricks.forEach(brick => {
            if (brick.element && brick.element.parentNode) {
                brick.element.parentNode.removeChild(brick.element);
            }
        });
        
        this.gameState.bricks = [];
        this.brickUpdateQueue = [];
        
        // Clear any active effects
        globalEffectManager.clearAllEffects();
    }
    
    // Get current level info
    getCurrentLevel() {
        return this.currentLevel;
    }
    
    // Get level statistics
    getLevelStats() {
        return { ...this.levelStats };
    }
    
    // Handle life lost
    onLifeLost() {
        this.levelStats.livesLost++;
        this.levelStats.perfectRun = false;
        console.log(`💔 Life lost in level ${this.currentLevel?.id || 'unknown'}`);
    }
    
    // Pause level (pause timers, effects, etc.)
    pauseLevel() {
        // Pause visual effects
        globalEffectManager.pauseEffects();
        
        // Store pause time to exclude from level timer
        this.pauseStartTime = performance.now();
    }
    
    // Resume level
    resumeLevel() {
        // Resume visual effects
        globalEffectManager.resumeEffects();
        
        // Adjust level start time to exclude pause duration
        if (this.pauseStartTime && this.levelStartTime) {
            const pauseDuration = performance.now() - this.pauseStartTime;
            this.levelStartTime += pauseDuration;
        }
        
        this.pauseStartTime = null;
    }
    
    // Restart current level
    async restartLevel() {
        if (!this.currentLevel) return;
        
        console.log(`🔄 Restarting level ${this.currentLevel.id}`);
        
        // Reset level stats
        this.initLevelStats(this.currentLevel);
        
        // Reload level
        await this.loadLevel(this.currentLevel.id);
        
        // Reset ball and paddle positions
        this.resetBallPosition();
        
        // Dispatch restart event
        this.dispatchLevelEvent('levelRestart', {
            levelId: this.currentLevel.id,
            levelData: this.currentLevel
        });
    }
    
    // Get next level in progression
    getNextLevel() {
        return getNextLevel(this.currentLevel?.id);
    }
    
    // Load next level
    async loadNextLevel() {
        const nextLevel = this.getNextLevel();
        if (nextLevel) {
            await this.loadLevel(nextLevel.id);
            
            // Dispatch next level event
            this.dispatchLevelEvent('levelNext', {
                levelId: nextLevel.id,
                levelData: nextLevel
            });
            
            return true;
        }
        return false;
    }
    
    // Skip to specific level (for testing/debug)
    async skipToLevel(levelId) {
        console.log(`⏩ Skipping to level ${levelId}`);
        
        try {
            await this.loadLevel(levelId);
            
            // Reset game state for new level
            this.gameState.isPlaying = false;
            this.gameState.isPaused = false;
            
            // Show ready message
            this.elements.message.textContent = 'Press SPACE to start';
            this.elements.message.style.display = 'block';
            
            // Dispatch skip event
            this.dispatchLevelEvent('levelSkip', {
                levelId: levelId,
                levelData: this.currentLevel
            });
            
            return true;
        } catch (error) {
            console.error(`❌ Failed to skip to level ${levelId}:`, error);
            return false;
        }
    }
    
    // Get level completion time display
    getFormattedTime() {
        const seconds = Math.floor(this.levelStats.timeElapsed / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    // Get level progress info
    getLevelProgress() {
        if (!this.currentLevel) return null;
        
        const totalBricks = this.gameState.totalBricks || 0;
        const remainingBricks = this.gameState.bricks.filter(b => b.alive).length;
        const destroyedBricks = totalBricks - remainingBricks;
        
        return {
            levelId: this.currentLevel.id,
            levelName: this.currentLevel.name,
            world: this.currentLevel.world,
            difficulty: this.currentLevel.difficulty,
            score: this.levelStats.score,
            timeElapsed: this.getFormattedTime(),
            bricksDestroyed: destroyedBricks,
            totalBricks: totalBricks,
            progress: totalBricks > 0 ? Math.round((destroyedBricks / totalBricks) * 100) : 0,
            livesLost: this.levelStats.livesLost,
            perfectRun: this.levelStats.perfectRun
        };
    }
    
    // Event dispatching
    dispatchLevelEvent(eventType, data = {}) {
        const event = new CustomEvent(eventType, {
            detail: { ...data, levelManager: this }
        });
        document.dispatchEvent(event);
    }
    
    // Debug helpers
    getAllLevelIds() {
        return LEVEL_DESIGNS.map(level => level.id);
    }
    
    debugLevelInfo() {
        if (!this.currentLevel) {
            console.log('No level currently loaded');
            return;
        }
        
        const progress = this.getLevelProgress();
        const stats = getLevelStats(this.currentLevel.id);
        
        console.log('=== CURRENT LEVEL DEBUG INFO ===');
        console.log(`Level: ${progress.levelId} - "${progress.levelName}"`);
        console.log(`World: ${progress.world} (${progress.difficulty})`);
        console.log(`Progress: ${progress.progress}% (${progress.bricksDestroyed}/${progress.totalBricks})`);
        console.log(`Score: ${progress.score} | Time: ${progress.timeElapsed}`);
        console.log(`Lives Lost: ${progress.livesLost} | Perfect: ${progress.perfectRun}`);
        console.log(`Layout Stats:`, stats);
        console.log('================================');
    }
    
    // Performance monitoring
    getPerformanceStats() {
        return {
            bricksUpdated: this.gameState.bricks.length,
            updateQueueSize: this.brickUpdateQueue.length,
            movingTiles: this.gameState.bricks.filter(b => b.type === 7).length,
            activeEffects: globalEffectManager.activeEffects.size,
            currentTheme: globalThemeEngine.getCurrentTheme()?.name || 'None'
        };
    }
}

// UTILITY FUNCTIONS
export function createLevelManager(gameState, elements) {
    return new LevelManager(gameState, elements);
}

export function formatLevelTime(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export function calculateLevelScore(baseScore, worldMultiplier, timeBonus, perfectBonus) {
    return Math.floor(baseScore * worldMultiplier + timeBonus + perfectBonus);
}

// LEVEL EVENT HELPERS
export function onLevelComplete(callback) {
    document.addEventListener('levelComplete', callback);
}

export function onLevelStart(callback) {
    document.addEventListener('levelStart', callback);
}

export function onLevelRestart(callback) {
    document.addEventListener('levelRestart', callback);
}

export function onLevelNext(callback) {
    document.addEventListener('levelNext', callback);
}

export function onLevelSkip(callback) {
    document.addEventListener('levelSkip', callback);
}