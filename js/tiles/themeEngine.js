/**
 * THEME ENGINE - Dynamic CSS Theme Loading & Management
 * Handles world themes, CSS loading, and visual transitions
 */

// THEME DEFINITIONS
export const THEMES = {
    ANCIENT: {
        id: 'ancient',
        name: 'Ancient Ruins',
        cssFile: 'styles/themes/ancient.css',
        description: 'Stone temples and earthen bricks',
        unlocked: true,
        colors: {
            primary: '#8B4513',
            secondary: '#DAA520', 
            accent: '#CD853F'
        }
    },
    
    SPACE: {
        id: 'space',
        name: 'Space Station',
        cssFile: 'styles/themes/space.css',
        description: 'Futuristic metal and energy shields',
        unlocked: false,
        unlockCondition: 'complete_world_1',
        colors: {
            primary: '#4169E1',
            secondary: '#00CED1',
            accent: '#FF6347'
        }
    },
    
    OCEAN: {
        id: 'ocean',
        name: 'Underwater Kingdom',
        cssFile: 'styles/themes/ocean.css', 
        description: 'Coral reefs and aquatic crystals',
        unlocked: false,
        unlockCondition: 'complete_world_2',
        colors: {
            primary: '#008B8B',
            secondary: '#20B2AA',
            accent: '#FF7F50'
        }
    },
    
    CRYSTAL: {
        id: 'crystal',
        name: 'Crystal Caverns',
        cssFile: 'styles/themes/crystal.css',
        description: 'Glowing gems and prismatic blocks',
        unlocked: false,
        unlockCondition: 'complete_world_3',
        colors: {
            primary: '#9370DB',
            secondary: '#DDA0DD',
            accent: '#FF69B4'
        }
    },
    
    INDUSTRIAL: {
        id: 'industrial',
        name: 'Industrial Complex',
        cssFile: 'styles/themes/industrial.css',
        description: 'Steel beams and mechanical parts',
        unlocked: false,
        unlockCondition: 'complete_world_4',
        colors: {
            primary: '#696969',
            secondary: '#A9A9A9',
            accent: '#FFD700'
        }
    },
    
    FANTASY: {
        id: 'fantasy',
        name: 'Mystic Forest',
        cssFile: 'styles/themes/fantasy.css',
        description: 'Magical barriers and enchanted blocks',
        unlocked: false,
        unlockCondition: 'complete_world_5',
        colors: {
            primary: '#228B22',
            secondary: '#32CD32',
            accent: '#FF1493'
        }
    }
};

// THEME ENGINE CLASS
export class ThemeEngine {
    constructor() {
        this.currentTheme = null;
        this.loadedThemes = new Map();
        this.themeLink = null;
        this.transitionInProgress = false;
        this.initThemeLink();
    }
    
    initThemeLink() {
        // Create or get the theme link element
        this.themeLink = document.getElementById('currentTheme');
        if (!this.themeLink) {
            this.themeLink = document.createElement('link');
            this.themeLink.id = 'currentTheme';
            this.themeLink.rel = 'stylesheet';
            document.head.appendChild(this.themeLink);
        }
    }
    
    async loadTheme(themeId) {
        const theme = THEMES[themeId.toUpperCase()];
        if (!theme) {
            console.error(`Theme not found: ${themeId}`);
            return false;
        }
        
        // Check if theme is unlocked
        if (!theme.unlocked && !this.isThemeUnlocked(theme)) {
            console.warn(`Theme not unlocked: ${theme.name}`);
            return false;
        }
        
        try {
            // Check if already loaded
            if (this.loadedThemes.has(themeId)) {
                return this.switchToLoadedTheme(themeId);
            }
            
            // Load CSS file
            await this.loadThemeCSS(theme);
            this.loadedThemes.set(themeId, theme);
            
            console.log(`✅ Theme loaded: ${theme.name}`);
            return true;
            
        } catch (error) {
            console.error(`❌ Failed to load theme ${theme.name}:`, error);
            return false;
        }
    }
    
    async loadThemeCSS(theme) {
        return new Promise((resolve, reject) => {
            // Create temporary link to test loading
            const testLink = document.createElement('link');
            testLink.rel = 'stylesheet';
            testLink.href = theme.cssFile;
            
            testLink.onload = () => {
                document.head.removeChild(testLink);
                resolve();
            };
            
            testLink.onerror = () => {
                document.head.removeChild(testLink);
                reject(new Error(`Failed to load CSS: ${theme.cssFile}`));
            };
            
            document.head.appendChild(testLink);
        });
    }
    
    async switchTheme(themeId, transitionOptions = {}) {
        if (this.transitionInProgress) {
            console.warn('Theme transition already in progress');
            return false;
        }
        
        const theme = THEMES[themeId.toUpperCase()];
        if (!theme) {
            console.error(`Theme not found: ${themeId}`);
            return false;
        }
        
        this.transitionInProgress = true;
        
        try {
            // Load theme if not already loaded
            const loaded = await this.loadTheme(themeId);
            if (!loaded) return false;
            
            // Apply transition effect
            if (transitionOptions.animated !== false) {
                await this.performThemeTransition(theme, transitionOptions);
            } else {
                this.applyThemeImmediate(theme);
            }
            
            this.currentTheme = theme;
            this.updateThemeCSS(theme);
            this.applyThemeColors(theme);
            
            // Dispatch theme change event
            this.dispatchThemeChangeEvent(theme);
            
            console.log(`🎨 Theme switched to: ${theme.name}`);
            return true;
            
        } finally {
            this.transitionInProgress = false;
        }
    }
    
    async performThemeTransition(newTheme, options = {}) {
        const gameContainer = document.getElementById('gameContainer');
        if (!gameContainer) return;
        
        const transitionType = options.type || 'fade';
        const duration = options.duration || 500;
        
        switch (transitionType) {
            case 'fade':
                await this.fadeTransition(gameContainer, newTheme, duration);
                break;
            case 'slide':
                await this.slideTransition(gameContainer, newTheme, duration);
                break;
            case 'zoom':
                await this.zoomTransition(gameContainer, newTheme, duration);
                break;
            default:
                this.applyThemeImmediate(newTheme);
        }
    }
    
    async fadeTransition(container, theme, duration) {
        return new Promise(resolve => {
            // Fade out
            container.style.transition = `opacity ${duration / 2}ms ease-out`;
            container.style.opacity = '0.3';
            
            setTimeout(() => {
                // Switch theme at lowest opacity
                this.applyThemeImmediate(theme);
                
                // Fade back in
                container.style.opacity = '1';
                
                setTimeout(() => {
                    container.style.transition = '';
                    resolve();
                }, duration / 2);
            }, duration / 2);
        });
    }
    
    async slideTransition(container, theme, duration) {
        return new Promise(resolve => {
            container.style.transition = `transform ${duration}ms ease-in-out`;
            container.style.transform = 'translateX(-20px)';
            
            setTimeout(() => {
                this.applyThemeImmediate(theme);
                container.style.transform = 'translateX(0)';
                
                setTimeout(() => {
                    container.style.transition = '';
                    resolve();
                }, duration / 2);
            }, duration / 2);
        });
    }
    
    async zoomTransition(container, theme, duration) {
        return new Promise(resolve => {
            container.style.transition = `transform ${duration}ms ease-in-out`;
            container.style.transform = 'scale(0.95)';
            
            setTimeout(() => {
                this.applyThemeImmediate(theme);
                container.style.transform = 'scale(1)';
                
                setTimeout(() => {
                    container.style.transition = '';
                    resolve();
                }, duration / 2);
            }, duration / 2);
        });
    }
    
    applyThemeImmediate(theme) {
        // Update CSS link
        this.themeLink.href = theme.cssFile;
        
        // Apply theme class to body
        document.body.className = document.body.className
            .replace(/theme-\w+/g, '')
            .trim();
        document.body.classList.add(`theme-${theme.id}`);
        
        // Update all existing bricks with new theme classes
        this.updateExistingBricks(theme);
    }
    
    updateThemeCSS(theme) {
        // Update CSS custom properties for dynamic theming
        const root = document.documentElement;
        
        root.style.setProperty('--theme-primary', theme.colors.primary);
        root.style.setProperty('--theme-secondary', theme.colors.secondary);
        root.style.setProperty('--theme-accent', theme.colors.accent);
        
        // Update meta theme-color for mobile browsers
        let metaTheme = document.querySelector('meta[name="theme-color"]');
        if (!metaTheme) {
            metaTheme = document.createElement('meta');
            metaTheme.name = 'theme-color';
            document.head.appendChild(metaTheme);
        }
        metaTheme.content = theme.colors.primary;
    }
    
    applyThemeColors(theme) {
        // Apply theme colors to UI elements
        const hud = document.getElementById('hud');
        if (hud) {
            hud.style.borderBottomColor = theme.colors.accent;
        }
        
        const gameContainer = document.getElementById('gameContainer');
        if (gameContainer) {
            gameContainer.style.borderColor = theme.colors.secondary;
        }
    }
    
    updateExistingBricks(theme) {
        const bricks = document.querySelectorAll('.brick');
        bricks.forEach(brick => {
            // Remove old theme classes
            brick.className = brick.className
                .replace(/theme-\w+-\w+/g, '')
                .trim();
            
            // Add new theme classes based on brick type
            const brickClasses = brick.className.split(' ');
            const tileType = brickClasses.find(cls => 
                ['weak', 'normal', 'strong', 'metal', 'explosive', 'regenerating', 'moving', 'powerup'].includes(cls)
            );
            
            if (tileType) {
                brick.classList.add(`${theme.id}-${tileType}`);
            }
        });
    }
    
    isThemeUnlocked(theme) {
        // Check unlock conditions
        if (theme.unlocked) return true;
        
        // Here you would check against game progress
        // For now, return false for locked themes
        const gameState = window.gameState; // Access global game state
        if (!gameState) return false;
        
        switch (theme.unlockCondition) {
            case 'complete_world_1':
                return gameState.completedWorlds >= 1;
            case 'complete_world_2':
                return gameState.completedWorlds >= 2;
            case 'complete_world_3':
                return gameState.completedWorlds >= 3;
            case 'complete_world_4':
                return gameState.completedWorlds >= 4;
            case 'complete_world_5':
                return gameState.completedWorlds >= 5;
            default:
                return false;
        }
    }
    
    unlockTheme(themeId) {
        const theme = THEMES[themeId.toUpperCase()];
        if (theme) {
            theme.unlocked = true;
            console.log(`🔓 Theme unlocked: ${theme.name}`);
            this.dispatchThemeUnlockEvent(theme);
        }
    }
    
    getAvailableThemes() {
        return Object.values(THEMES).filter(theme => 
            theme.unlocked || this.isThemeUnlocked(theme)
        );
    }
    
    getCurrentTheme() {
        return this.currentTheme;
    }
    
    preloadAllThemes() {
        const promises = Object.keys(THEMES).map(async themeId => {
            try {
                await this.loadTheme(themeId.toLowerCase());
                return { success: true, theme: themeId };
            } catch (error) {
                return { success: false, theme: themeId, error };
            }
        });
        
        return Promise.allSettled(promises);
    }
    
    dispatchThemeChangeEvent(theme) {
        const event = new CustomEvent('themeChanged', {
            detail: {
                theme: theme,
                themeId: theme.id,
                themeName: theme.name
            }
        });
        document.dispatchEvent(event);
    }
    
    dispatchThemeUnlockEvent(theme) {
        const event = new CustomEvent('themeUnlocked', {
            detail: {
                theme: theme,
                themeId: theme.id,
                themeName: theme.name
            }
        });
        document.dispatchEvent(event);
    }
    
    // CSS class helpers for tile creation
    generateTileClasses(tileType, themeId = null) {
        const theme = themeId ? THEMES[themeId.toUpperCase()] : this.currentTheme;
        if (!theme) return `brick ${tileType}`;
        
        return `brick ${tileType} ${theme.id}-${tileType}`;
    }
    
    // Performance optimization
    clearUnusedThemes() {
        // Remove unused theme CSS to free memory
        this.loadedThemes.forEach((theme, themeId) => {
            if (themeId !== this.currentTheme?.id) {
                // In a real implementation, you might want to keep recently used themes
                // This is a placeholder for more sophisticated memory management
                console.log(`🧹 Theme ${theme.name} marked for cleanup`);
            }
        });
    }
    
    // Debug helpers
    getThemeStats() {
        return {
            currentTheme: this.currentTheme?.name || 'None',
            loadedThemes: Array.from(this.loadedThemes.keys()),
            availableThemes: this.getAvailableThemes().map(t => t.name),
            transitionInProgress: this.transitionInProgress
        };
    }
}

// UTILITY FUNCTIONS
export function createThemeEngine() {
    return new ThemeEngine();
}

export function getThemeById(themeId) {
    return THEMES[themeId.toUpperCase()] || null;
}

export function getAllThemes() {
    return Object.values(THEMES);
}

export function getThemeColors(themeId) {
    const theme = getThemeById(themeId);
    return theme ? theme.colors : null;
}

// THEME EVENT LISTENERS HELPERS
export function onThemeChanged(callback) {
    document.addEventListener('themeChanged', callback);
}

export function onThemeUnlocked(callback) {
    document.addEventListener('themeUnlocked', callback);
}

// Export global theme engine instance
export const globalThemeEngine = createThemeEngine();

// AUTO-INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    // Auto-load the ancient theme (default unlocked theme)
    globalThemeEngine.switchTheme('ancient', { animated: false })
        .then(success => {
            if (success) {
                console.log('🎨 Default theme loaded successfully');
            }
        });
});