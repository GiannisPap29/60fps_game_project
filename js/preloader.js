/**
 * PRELOADER.JS - Simple Game Preloading System
 * Loads critical data during menu time for smooth gameplay
 */

class GamePreloader {
    static preloadState = {
        levels: new Map(),           // Pre-parsed level data
        domCache: new Map(),         // Cached DOM elements
        ready: false
    };
    
    // Start preloading when page loads
    static async init() {
        console.log('🚀 Starting preloading...');
        const startTime = performance.now();
        
        try {
            await this.preloadLevels();
            this.cacheDOMElements();
            
            this.preloadState.ready = true;
            
            const loadTime = performance.now() - startTime;
            console.log(`✅ Preloading complete in ${loadTime.toFixed(1)}ms`);
            
        } catch (error) {
            console.error('❌ Preloading failed:', error);
            // Game will fall back to normal loading
        }
    }
    
    // Pre-load all 5 levels into memory
    static async preloadLevels() {
        console.log('📚 Loading all levels...');
        
        const levelPromises = [];
        for (let i = 1; i <= 5; i++) {
            levelPromises.push(this.loadSingleLevel(i));
        }
        
        const results = await Promise.allSettled(levelPromises);
        
        results.forEach((result, index) => {
            const levelNumber = index + 1;
            if (result.status === 'fulfilled') {
                this.preloadState.levels.set(levelNumber, result.value);
                console.log(`✅ Level ${levelNumber} preloaded`);
            } else {
                console.warn(`⚠️ Level ${levelNumber} failed to preload:`, result.reason);
            }
        });
    }
    
    // Load and parse a single level file
    static async loadSingleLevel(levelNumber) {
        const levelFile = `levels/level-${levelNumber.toString().padStart(2, '0')}.js`;
        
        const response = await fetch(levelFile);
        if (!response.ok) {
            throw new Error(`Failed to fetch level ${levelNumber}`);
        }
        
        const moduleText = await response.text();
        
        // Extract levelData array from the module
        const levelDataMatch = moduleText.match(/export\s+const\s+levelData\s*=\s*(\[[\s\S]*?\]);/);
        if (!levelDataMatch) {
            throw new Error(`Could not find levelData in level ${levelNumber}`);
        }
        
        // Parse the level data
        const levelDataString = levelDataMatch[1];
        const levelData = Function('"use strict"; return (' + levelDataString + ')')();
        
        // Return parsed and validated level
        return {
            data: levelData,
            number: levelNumber,
            tileCount: this.countTiles(levelData)
        };
    }
    
    // Count non-empty tiles in level data
    static countTiles(levelData) {
        let count = 0;
        for (let row = 0; row < levelData.length; row++) {
            for (let col = 0; col < levelData[row].length; col++) {
                if (levelData[row][col] !== 0) {
                    count++;
                }
            }
        }
        return count;
    }
    
    // Cache critical DOM elements for fast access
    static cacheDOMElements() {
        console.log('🎭 Caching DOM elements...');
        
        const criticalElements = [
            'ball', 'paddle', 'bricksContainer', 'gameArea',
            'score', 'lives', 'level', 'gameTime', 'fps',
            'playerSection', 'gameContainer'
        ];
        
        criticalElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                this.preloadState.domCache.set(id, element);
                
                // Optimize moving elements for GPU acceleration
                if (['ball', 'paddle'].includes(id)) {
                    element.style.willChange = 'transform';
                    element.style.backfaceVisibility = 'hidden';
                }
            }
        });
        
        console.log(`✅ Cached ${this.preloadState.domCache.size} DOM elements`);
    }
    
    // Get preloaded level data (instant)
    static getLevel(levelNumber) {
        return this.preloadState.levels.get(levelNumber) || null;
    }
    
    // Get cached DOM element (instant)
    static getElement(id) {
        return this.preloadState.domCache.get(id) || document.getElementById(id);
    }
    
    // Check if preloading is complete
    static isReady() {
        return this.preloadState.ready;
    }
    
    // Get preload status for debugging
    static getStatus() {
        return {
            ready: this.preloadState.ready,
            levelsLoaded: this.preloadState.levels.size,
            elementsCache: this.preloadState.domCache.size
        };
    }
}

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    GamePreloader.init();
});

export default GamePreloader;