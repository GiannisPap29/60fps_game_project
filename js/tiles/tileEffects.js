/**
 * TILE EFFECTS SYSTEM - CSS Effect Combinations & Patterns
 * Manages visual effects for tile interactions
 */

// EFFECT TYPE DEFINITIONS
export const EFFECT_TYPES = {
    // Destruction effects
    FADE_OUT: 'fade_out',
    FADE_OUT_SLOW: 'fade_out_slow',
    CRACK_SHATTER: 'crack_shatter',
    EXPLOSION_BURST: 'explosion_burst',
    SPARKLE_BURST: 'sparkle_burst',
    
    // Hit effects  
    HIT_FLASH: 'hit_flash',
    DAMAGE_STATE: 'damage_state',
    SCREEN_SHAKE: 'screen_shake',
    
    // Special effects
    REGENERATING_BACK: 'regenerating_back',
    ENERGY_PULSE: 'energy_pulse',
    METAL_SPARK: 'metal_spark',
    
    // Powerup effects
    POWERUP_GLOW: 'powerup_glow',
    PICKUP_FLOAT: 'pickup_float'
};

// CSS EFFECT CONFIGURATIONS
export const EFFECT_CONFIG = {
    [EFFECT_TYPES.FADE_OUT]: {
        cssClass: 'effect-fade-out',
        duration: 200,
        removeAfter: true,
        gpuAccelerated: true
    },
    
    [EFFECT_TYPES.FADE_OUT_SLOW]: {
        cssClass: 'effect-fade-out-slow', 
        duration: 800,
        removeAfter: true,
        gpuAccelerated: true
    },
    
    [EFFECT_TYPES.CRACK_SHATTER]: {
        cssClass: 'effect-crack-shatter',
        duration: 400,
        removeAfter: true,
        gpuAccelerated: true,
        particles: true
    },
    
    [EFFECT_TYPES.EXPLOSION_BURST]: {
        cssClass: 'effect-explosion-burst',
        duration: 600,
        removeAfter: true,
        gpuAccelerated: true,
        screenShake: true,
        particles: true
    },
    
    [EFFECT_TYPES.SPARKLE_BURST]: {
        cssClass: 'effect-sparkle-burst',
        duration: 500,
        removeAfter: true,
        gpuAccelerated: true,
        particles: true
    },
    
    [EFFECT_TYPES.HIT_FLASH]: {
        cssClass: 'effect-hit-flash',
        duration: 150,
        removeAfter: false,
        gpuAccelerated: true
    },
    
    [EFFECT_TYPES.DAMAGE_STATE]: {
        cssClass: 'effect-damage-transition',
        duration: 300,
        removeAfter: false,
        gpuAccelerated: true
    },
    
    [EFFECT_TYPES.SCREEN_SHAKE]: {
        cssClass: 'effect-screen-shake',
        duration: 200,
        removeAfter: true,
        target: 'gameContainer'
    },
    
    [EFFECT_TYPES.REGENERATING_BACK]: {
        cssClass: 'effect-regenerating-back',
        duration: 1000,
        removeAfter: false,
        gpuAccelerated: true
    },
    
    [EFFECT_TYPES.ENERGY_PULSE]: {
        cssClass: 'effect-energy-pulse',
        duration: -1, // Continuous
        removeAfter: false,
        gpuAccelerated: true
    },
    
    [EFFECT_TYPES.METAL_SPARK]: {
        cssClass: 'effect-metal-spark',
        duration: 300,
        removeAfter: true,
        gpuAccelerated: true,
        particles: true
    },
    
    [EFFECT_TYPES.POWERUP_GLOW]: {
        cssClass: 'effect-powerup-glow',
        duration: -1, // Continuous
        removeAfter: false,
        gpuAccelerated: true
    },
    
    [EFFECT_TYPES.PICKUP_FLOAT]: {
        cssClass: 'effect-pickup-float',
        duration: 2000,
        removeAfter: true,
        gpuAccelerated: true
    }
};

// EFFECT COMBINATION PATTERNS
export const EFFECT_COMBINATIONS = {
    weakBrickDestroy: [EFFECT_TYPES.FADE_OUT],
    normalBrickDestroy: [EFFECT_TYPES.FADE_OUT, EFFECT_TYPES.HIT_FLASH],
    strongBrickDestroy: [EFFECT_TYPES.CRACK_SHATTER, EFFECT_TYPES.SCREEN_SHAKE],
    metalBrickDestroy: [EFFECT_TYPES.CRACK_SHATTER, EFFECT_TYPES.METAL_SPARK],
    explosiveBrickDestroy: [EFFECT_TYPES.EXPLOSION_BURST, EFFECT_TYPES.SCREEN_SHAKE],
    powerupBrickDestroy: [EFFECT_TYPES.SPARKLE_BURST, EFFECT_TYPES.POWERUP_GLOW]
};

// THEME-SPECIFIC EFFECT MODIFIERS
export const THEME_EFFECT_MODIFIERS = {
    ancient: {
        particleColor: '#8B4513',
        glowColor: '#DAA520',
        shakeIntensity: 0.8
    },
    
    space: {
        particleColor: '#00CED1',
        glowColor: '#00FFFF',
        shakeIntensity: 1.2,
        additionalEffects: ['energy_pulse']
    },
    
    ocean: {
        particleColor: '#4169E1',
        glowColor: '#87CEEB',
        shakeIntensity: 0.6,
        bubbleEffect: true
    },
    
    crystal: {
        particleColor: '#FF69B4',
        glowColor: '#DDA0DD',
        shakeIntensity: 0.9,
        refractionEffect: true
    },
    
    industrial: {
        particleColor: '#696969',
        glowColor: '#FFD700',
        shakeIntensity: 1.5,
        sparkEffect: true
    },
    
    fantasy: {
        particleColor: '#9370DB',
        glowColor: '#FF1493',
        shakeIntensity: 0.7,
        magicEffect: true
    }
};

// EFFECT MANAGEMENT CLASS
export class EffectManager {
    constructor() {
        this.activeEffects = new Map();
        this.effectQueue = [];
        this.screenShakeActive = false;
    }
    
    applyEffect(element, effectType, options = {}) {
        if (!element || !effectType) return;
        
        const config = EFFECT_CONFIG[effectType];
        if (!config) return;
        
        const effectId = `${element.id || 'element'}_${effectType}_${Date.now()}`;
        
        // Apply CSS class
        element.classList.add(config.cssClass);
        
        // Apply theme modifiers if specified
        if (options.theme && THEME_EFFECT_MODIFIERS[options.theme]) {
            this.applyThemeModifiers(element, effectType, options.theme);
        }
        
        // Handle special effects
        if (config.screenShake && !this.screenShakeActive) {
            this.triggerScreenShake(options.intensity || 1.0);
        }
        
        if (config.particles) {
            this.createParticleEffect(element, effectType, options);
        }
        
        // Schedule cleanup
        if (config.duration > 0) {
            const cleanup = () => {
                if (config.removeAfter) {
                    element.classList.remove(config.cssClass);
                }
                this.activeEffects.delete(effectId);
            };
            
            setTimeout(cleanup, config.duration);
            this.activeEffects.set(effectId, cleanup);
        }
        
        return effectId;
    }
    
    applyEffectCombination(element, combinationName, options = {}) {
        const effects = EFFECT_COMBINATIONS[combinationName];
        if (!effects) return [];
        
        const appliedEffects = [];
        
        effects.forEach((effectType, index) => {
            // Stagger multiple effects slightly
            const delay = index * 50;
            
            setTimeout(() => {
                const effectId = this.applyEffect(element, effectType, options);
                appliedEffects.push(effectId);
            }, delay);
        });
        
        return appliedEffects;
    }
    
    applyThemeModifiers(element, effectType, theme) {
        const modifiers = THEME_EFFECT_MODIFIERS[theme];
        if (!modifiers) return;
        
        // Apply CSS custom properties for theme colors
        if (modifiers.particleColor) {
            element.style.setProperty('--particle-color', modifiers.particleColor);
        }
        
        if (modifiers.glowColor) {
            element.style.setProperty('--glow-color', modifiers.glowColor);
        }
        
        // Add theme-specific effect classes
        if (modifiers.additionalEffects) {
            modifiers.additionalEffects.forEach(additionalEffect => {
                if (EFFECT_CONFIG[additionalEffect]) {
                    element.classList.add(EFFECT_CONFIG[additionalEffect].cssClass);
                }
            });
        }
    }
    
    triggerScreenShake(intensity = 1.0) {
        if (this.screenShakeActive) return;
        
        this.screenShakeActive = true;
        const gameContainer = document.getElementById('gameContainer');
        
        if (gameContainer) {
            gameContainer.style.setProperty('--shake-intensity', intensity);
            gameContainer.classList.add('effect-screen-shake');
            
            setTimeout(() => {
                gameContainer.classList.remove('effect-screen-shake');
                this.screenShakeActive = false;
            }, 200);
        }
    }
    
    createParticleEffect(element, effectType, options = {}) {
        // Create CSS-only particle effects
        const particleCount = options.particleCount || 6;
        const rect = element.getBoundingClientRect();
        const gameContainer = document.getElementById('gameContainer');
        
        if (!gameContainer) return;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = `particle particle-${effectType}`;
            
            // Position particle at element center
            particle.style.left = `${rect.left + rect.width / 2}px`;
            particle.style.top = `${rect.top + rect.height / 2}px`;
            
            // Random direction and distance
            const angle = (Math.PI * 2 * i) / particleCount + Math.random() * 0.5;
            const distance = 30 + Math.random() * 20;
            
            particle.style.setProperty('--particle-x', `${Math.cos(angle) * distance}px`);
            particle.style.setProperty('--particle-y', `${Math.sin(angle) * distance}px`);
            
            // Apply theme color if available
            if (options.theme && THEME_EFFECT_MODIFIERS[options.theme].particleColor) {
                particle.style.backgroundColor = THEME_EFFECT_MODIFIERS[options.theme].particleColor;
            }
            
            gameContainer.appendChild(particle);
            
            // Remove particle after animation
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }, 800);
        }
    }
    
    clearAllEffects() {
        // Clear all active effects
        this.activeEffects.forEach(cleanup => cleanup());
        this.activeEffects.clear();
        
        // Remove any remaining particle elements
        const particles = document.querySelectorAll('.particle');
        particles.forEach(particle => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
        });
        
        this.screenShakeActive = false;
    }
    
    pauseEffects() {
        // Pause CSS animations (for game pause functionality)
        document.body.classList.add('effects-paused');
    }
    
    resumeEffects() {
        // Resume CSS animations
        document.body.classList.remove('effects-paused');
    }
}

// UTILITY FUNCTIONS
export function getEffectDuration(effectType) {
    const config = EFFECT_CONFIG[effectType];
    return config ? config.duration : 0;
}

export function isGPUAccelerated(effectType) {
    const config = EFFECT_CONFIG[effectType];
    return config ? config.gpuAccelerated : false;
}

export function createEffectManager() {
    return new EffectManager();
}

// PERFORMANCE OPTIMIZATION
export function preloadEffectClasses() {
    // Pre-create a hidden element with all effect classes to ensure CSS is loaded
    const preloader = document.createElement('div');
    preloader.style.position = 'absolute';
    preloader.style.visibility = 'hidden';
    preloader.style.pointerEvents = 'none';
    
    Object.values(EFFECT_CONFIG).forEach(config => {
        preloader.classList.add(config.cssClass);
    });
    
    document.body.appendChild(preloader);
    
    // Remove after a frame to ensure CSS is loaded
    requestAnimationFrame(() => {
        document.body.removeChild(preloader);
    });
}

// Export global effect manager instance
export const globalEffectManager = createEffectManager();