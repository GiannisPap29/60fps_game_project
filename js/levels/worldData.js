/**
 * WORLD DATA - World Definitions, Unlocks & Progression
 * Manages world themes, progression, and unlock conditions
 */

// WORLD DEFINITIONS
export const WORLDS = {
    ANCIENT: {
        id: 'ancient',
        name: 'Ancient Ruins',
        description: 'Crumbling stone temples from a forgotten civilization',
        theme: 'ancient',
        difficulty: 1,
        unlocked: true,
        
        // Visual settings
        backgroundColor: '#2B1810',
        accentColor: '#DAA520',
        
        // Gameplay modifiers
        ballSpeedMultiplier: 1.0,
        paddleSpeedMultiplier: 1.0,
        scoreMultiplier: 1.0,
        
        // Level range
        startLevel: 1,
        endLevel: 5,
        bossLevel: 5,
        
        // Story
        storyIntro: "You discover ancient ruins deep in the jungle. Strange energy emanates from the crumbling blocks...",
        storyComplete: "The ancient temple crumbles, revealing a portal to the stars!",
        
        // Special mechanics
        specialMechanics: [],
        
        // Unlock conditions
        unlockCondition: null, // Always unlocked
        
        // Rewards
        completionReward: {
            score: 5000,
            extraLives: 1,
            unlocks: ['space_world']
        }
    },
    
    SPACE: {
        id: 'space',
        name: 'Space Station Alpha',
        description: 'A high-tech orbital facility with energy shields and metal barriers',
        theme: 'space',
        difficulty: 2,
        unlocked: false,
        
        backgroundColor: '#0F0F23',
        accentColor: '#00CED1',
        
        // Increased difficulty
        ballSpeedMultiplier: 1.1,
        paddleSpeedMultiplier: 0.95,
        scoreMultiplier: 1.5,
        
        startLevel: 6,
        endLevel: 8,
        bossLevel: 8,
        
        storyIntro: "The portal transports you to a space station. Advanced technology hums around you...",
        storyComplete: "The station's AI grants you passage to the ocean depths!",
        
        specialMechanics: ['zero_gravity_zones', 'energy_fields'],
        
        unlockCondition: {
            type: 'complete_world',
            worldId: 'ancient'
        },
        
        completionReward: {
            score: 8000,
            extraLives: 1,
            unlocks: ['ocean_world', 'laser_paddle']
        }
    },
    
    OCEAN: {
        id: 'ocean',
        name: 'Underwater Kingdom',
        description: 'Deep sea palace with flowing currents and coral formations',
        theme: 'ocean',
        difficulty: 3,
        unlocked: false,
        
        backgroundColor: '#001140',
        accentColor: '#20B2AA',
        
        ballSpeedMultiplier: 0.9, // Water resistance
        paddleSpeedMultiplier: 1.1, // Better control underwater
        scoreMultiplier: 2.0,
        
        startLevel: 9,
        endLevel: 10,
        bossLevel: 10,
        
        storyIntro: "You dive into oceanic depths where an ancient kingdom lies in ruins...",
        storyComplete: "The sea king's blessing opens a path to the crystal caverns!",
        
        specialMechanics: ['water_currents', 'bubble_effects'],
        
        unlockCondition: {
            type: 'complete_world',
            worldId: 'space'
        },
        
        completionReward: {
            score: 12000,
            extraLives: 2,
            unlocks: ['crystal_world', 'multi_ball', 'bigger_paddle']
        }
    },
    
    CRYSTAL: {
        id: 'crystal',
        name: 'Crystal Caverns',
        description: 'Glowing crystal formations with prismatic light effects',
        theme: 'crystal',
        difficulty: 4,
        unlocked: false,
        
        backgroundColor: '#1A0D2E',
        accentColor: '#DDA0DD',
        
        ballSpeedMultiplier: 1.2,
        paddleSpeedMultiplier: 1.0,
        scoreMultiplier: 3.0,
        
        startLevel: 11,
        endLevel: 11, // Single bonus level
        bossLevel: 11,
        
        storyIntro: "Brilliant crystals refract light in impossible ways. Reality bends around you...",
        storyComplete: "The crystal heart resonates, opening the industrial complex!",
        
        specialMechanics: ['light_refraction', 'crystal_resonance', 'prism_effects'],
        
        unlockCondition: {
            type: 'complete_world',
            worldId: 'ocean'
        },
        
        completionReward: {
            score: 20000,
            extraLives: 3,
            unlocks: ['industrial_world', 'crystal_paddle', 'time_slow']
        }
    },
    
    INDUSTRIAL: {
        id: 'industrial',
        name: 'Industrial Complex',
        description: 'Massive mechanical factory with steam and grinding gears',
        theme: 'industrial',
        difficulty: 5,
        unlocked: false,
        
        backgroundColor: '#2F2F2F',
        accentColor: '#FFD700',
        
        ballSpeedMultiplier: 1.3, // High speed machinery
        paddleSpeedMultiplier: 0.9, // Heavy industrial controls
        scoreMultiplier: 4.0,
        
        startLevel: 12,
        endLevel: 12, // Final challenge
        bossLevel: 12,
        
        storyIntro: "You enter a massive factory. Machinery roars as metal blocks slide into place...",
        storyComplete: "Victory! You have mastered all worlds and become the ultimate block breaker!",
        
        specialMechanics: ['moving_platforms', 'steam_jets', 'mechanical_hazards'],
        
        unlockCondition: {
            type: 'complete_all_previous_worlds'
        },
        
        completionReward: {
            score: 50000,
            extraLives: 5,
            unlocks: ['master_title', 'all_powerups', 'level_editor']
        }
    },
    
    // SECRET WORLD (Easter egg)
    FANTASY: {
        id: 'fantasy',
        name: 'Mystic Forest',
        description: 'Enchanted woodland with magical barriers',
        theme: 'fantasy',
        difficulty: 6,
        unlocked: false,
        hidden: true, // Won't show in normal progression
        
        backgroundColor: '#0D2818',
        accentColor: '#32CD32',
        
        ballSpeedMultiplier: 0.8,
        paddleSpeedMultiplier: 1.2,
        scoreMultiplier: 5.0,
        
        startLevel: 13,
        endLevel: 15,
        bossLevel: 15,
        
        storyIntro: "A hidden portal reveals an enchanted forest filled with magic...",
        storyComplete: "The forest spirits grant you the title of Legend!",
        
        specialMechanics: ['magic_portals', 'enchanted_blocks', 'fairy_assistance'],
        
        unlockCondition: {
            type: 'secret_code',
            code: 'MYSTIC'
        },
        
        completionReward: {
            score: 100000,
            extraLives: 10,
            unlocks: ['legend_title', 'rainbow_paddle', 'infinite_mode']
        }
    }
};

// PROGRESSION TRACKING
export const PROGRESSION_SYSTEM = {
    // Player progression states
    states: {
        LOCKED: 'locked',
        UNLOCKED: 'unlocked', 
        IN_PROGRESS: 'in_progress',
        COMPLETED: 'completed',
        MASTERED: 'mastered' // All levels completed with high scores
    },
    
    // Unlock requirements
    unlockTypes: {
        COMPLETE_WORLD: 'complete_world',
        COMPLETE_ALL_PREVIOUS: 'complete_all_previous_worlds',
        SECRET_CODE: 'secret_code',
        HIGH_SCORE: 'high_score',
        TIME_CHALLENGE: 'time_challenge'
    },
    
    // Mastery requirements (optional challenges)
            masteryConditions: {
        ancient: {
            minScore: 15000,
            maxTime: 600000, // 10 minutes total
            noLivesLost: false
        },
        space: {
            minScore: 25000,
            maxTime: 480000, // 8 minutes total  
            noLivesLost: true
        },
        ocean: {
            minScore: 40000,
            maxTime: 420000, // 7 minutes total
            noLivesLost: true
        },
        crystal: {
            minScore: 50000,
            maxTime: 300000, // 5 minutes
            perfectScore: true // No bricks missed
        },
        industrial: {
            minScore: 100000,
            maxTime: 240000, // 4 minutes
            perfectScore: true,
            noLivesLost: true
        }
    }
};

// WORLD UNLOCKING SYSTEM
export class WorldManager {
    constructor() {
        this.playerProgress = {
            completedLevels: [],
            completedWorlds: [],
            masteredWorlds: [],
            unlockedWorlds: ['ancient'], // Ancient always unlocked
            currentWorld: 'ancient',
            totalScore: 0,
            totalPlayTime: 0
        };
        this.loadProgress();
    }
    
    // Check if a world is unlocked
    isWorldUnlocked(worldId) {
        const world = WORLDS[worldId.toUpperCase()];
        if (!world) return false;
        
        // Always unlocked
        if (world.unlocked) return true;
        
        // Already unlocked by player
        if (this.playerProgress.unlockedWorlds.includes(worldId)) return true;
        
        // Check unlock conditions
        if (!world.unlockCondition) return false;
        
        switch (world.unlockCondition.type) {
            case 'complete_world':
                return this.isWorldCompleted(world.unlockCondition.worldId);
            
            case 'complete_all_previous_worlds':
                return this.areAllPreviousWorldsCompleted(worldId);
            
            case 'secret_code':
                return this.hasSecretCode(world.unlockCondition.code);
            
            case 'high_score':
                return this.playerProgress.totalScore >= world.unlockCondition.score;
            
            default:
                return false;
        }
    }
    
    // Check if a world is completed
    isWorldCompleted(worldId) {
        const world = WORLDS[worldId.toUpperCase()];
        if (!world) return false;
        
        // Check if all levels in world are completed
        for (let level = world.startLevel; level <= world.endLevel; level++) {
            if (!this.playerProgress.completedLevels.includes(level)) {
                return false;
            }
        }
        
        return true;
    }
    
    // Check if world is mastered
    isWorldMastered(worldId) {
        const world = WORLDS[worldId.toUpperCase()];
        if (!world || !this.isWorldCompleted(worldId)) return false;
        
        const conditions = PROGRESSION_SYSTEM.masteryConditions[worldId];
        if (!conditions) return false;
        
        // Check mastery conditions
        const worldStats = this.getWorldStats(worldId);
        
        if (conditions.minScore && worldStats.totalScore < conditions.minScore) return false;
        if (conditions.maxTime && worldStats.totalTime > conditions.maxTime) return false;
        if (conditions.noLivesLost && worldStats.livesLost > 0) return false;
        if (conditions.perfectScore && worldStats.bricksRemaining > 0) return false;
        
        return true;
    }
    
    // Get all previous worlds that need to be completed
    areAllPreviousWorldsCompleted(worldId) {
        const worldOrder = ['ancient', 'space', 'ocean', 'crystal', 'industrial'];
        const currentIndex = worldOrder.indexOf(worldId);
        
        if (currentIndex === -1) return false;
        
        // Check all previous worlds
        for (let i = 0; i < currentIndex; i++) {
            if (!this.isWorldCompleted(worldOrder[i])) {
                return false;
            }
        }
        
        return true;
    }
    
    // Secret code system
    hasSecretCode(code) {
        const secretCodes = this.loadSecretCodes();
        return secretCodes.includes(code);
    }
    
    enterSecretCode(code) {
        const secretCodes = this.loadSecretCodes();
        if (!secretCodes.includes(code)) {
            secretCodes.push(code);
            this.saveSecretCodes(secretCodes);
            
            // Check if this unlocks any worlds
            Object.values(WORLDS).forEach(world => {
                if (world.unlockCondition?.type === 'secret_code' && 
                    world.unlockCondition.code === code) {
                    this.unlockWorld(world.id);
                }
            });
        }
    }
    
    // Unlock a world
    unlockWorld(worldId) {
        if (!this.playerProgress.unlockedWorlds.includes(worldId)) {
            this.playerProgress.unlockedWorlds.push(worldId);
            this.saveProgress();
            
            // Dispatch unlock event
            this.dispatchWorldUnlockEvent(worldId);
            console.log(`🌍 World unlocked: ${WORLDS[worldId.toUpperCase()]?.name}`);
        }
    }
    
    // Complete a level
    completeLevel(levelId, stats = {}) {
        if (!this.playerProgress.completedLevels.includes(levelId)) {
            this.playerProgress.completedLevels.push(levelId);
        }
        
        // Update stats
        this.updateLevelStats(levelId, stats);
        
        // Check if world is now completed
        const world = this.findWorldByLevel(levelId);
        if (world && this.isWorldCompleted(world.id)) {
            this.completeWorld(world.id);
        }
        
        this.saveProgress();
    }
    
    // Complete a world
    completeWorld(worldId) {
        if (!this.playerProgress.completedWorlds.includes(worldId)) {
            this.playerProgress.completedWorlds.push(worldId);
            
            const world = WORLDS[worldId.toUpperCase()];
            if (world) {
                // Apply completion rewards
                this.applyWorldRewards(world);
                
                // Check for newly unlocked worlds
                this.checkWorldUnlocks();
                
                // Dispatch completion event
                this.dispatchWorldCompleteEvent(worldId);
                console.log(`🏆 World completed: ${world.name}`);
            }
        }
    }
    
    // Apply world completion rewards
    applyWorldRewards(world) {
        if (world.completionReward) {
            const reward = world.completionReward;
            
            if (reward.score) {
                this.playerProgress.totalScore += reward.score;
            }
            
            if (reward.extraLives) {
                // This would integrate with the main game state
                console.log(`🎁 Bonus lives awarded: ${reward.extraLives}`);
            }
            
            if (reward.unlocks) {
                reward.unlocks.forEach(unlock => {
                    console.log(`🔓 Unlocked: ${unlock}`);
                });
            }
        }
    }
    
    // Check for newly unlocked worlds
    checkWorldUnlocks() {
        Object.values(WORLDS).forEach(world => {
            if (!world.hidden && this.isWorldUnlocked(world.id) && 
                !this.playerProgress.unlockedWorlds.includes(world.id)) {
                this.unlockWorld(world.id);
            }
        });
    }
    
    // Get world statistics
    getWorldStats(worldId) {
        // This would pull from saved game statistics
        return {
            totalScore: 0,
            totalTime: 0,
            livesLost: 0,
            bricksRemaining: 0,
            levelsCompleted: 0,
            bestScore: 0,
            fastestTime: 0
        };
    }
    
    // Get available worlds for player
    getAvailableWorlds() {
        return Object.values(WORLDS).filter(world => 
            !world.hidden && this.isWorldUnlocked(world.id)
        );
    }
    
    // Get world progression info
    getWorldProgression(worldId) {
        const world = WORLDS[worldId.toUpperCase()];
        if (!world) return null;
        
        const totalLevels = world.endLevel - world.startLevel + 1;
        const completedLevels = this.playerProgress.completedLevels.filter(level => 
            level >= world.startLevel && level <= world.endLevel
        ).length;
        
        return {
            worldId: world.id,
            worldName: world.name,
            unlocked: this.isWorldUnlocked(world.id),
            completed: this.isWorldCompleted(world.id),
            mastered: this.isWorldMastered(world.id),
            levelsCompleted: completedLevels,
            totalLevels: totalLevels,
            progression: Math.round((completedLevels / totalLevels) * 100),
            theme: world.theme,
            difficulty: world.difficulty
        };
    }
    
    // Get overall game progression
    getOverallProgression() {
        const allWorlds = Object.values(WORLDS).filter(w => !w.hidden);
        const unlockedWorlds = allWorlds.filter(w => this.isWorldUnlocked(w.id));
        const completedWorlds = allWorlds.filter(w => this.isWorldCompleted(w.id));
        const masteredWorlds = allWorlds.filter(w => this.isWorldMastered(w.id));
        
        return {
            totalWorlds: allWorlds.length,
            unlockedWorlds: unlockedWorlds.length,
            completedWorlds: completedWorlds.length,
            masteredWorlds: masteredWorlds.length,
            completionPercentage: Math.round((completedWorlds.length / allWorlds.length) * 100),
            masteryPercentage: Math.round((masteredWorlds.length / allWorlds.length) * 100)
        };
    }
    
    // Helper methods
    findWorldByLevel(levelId) {
        return Object.values(WORLDS).find(world => 
            levelId >= world.startLevel && levelId <= world.endLevel
        );
    }
    
    updateLevelStats(levelId, stats) {
        // Save level statistics for mastery tracking
        const key = `level_${levelId}_stats`;
        localStorage.setItem(key, JSON.stringify(stats));
    }
    
    // Event dispatching
    dispatchWorldUnlockEvent(worldId) {
        const event = new CustomEvent('worldUnlocked', {
            detail: { worldId, world: WORLDS[worldId.toUpperCase()] }
        });
        document.dispatchEvent(event);
    }
    
    dispatchWorldCompleteEvent(worldId) {
        const event = new CustomEvent('worldCompleted', {
            detail: { worldId, world: WORLDS[worldId.toUpperCase()] }
        });
        document.dispatchEvent(event);
    }
    
    // Persistence
    saveProgress() {
        localStorage.setItem('arkanoid_progress', JSON.stringify(this.playerProgress));
    }
    
    loadProgress() {
        const saved = localStorage.getItem('arkanoid_progress');
        if (saved) {
            this.playerProgress = { ...this.playerProgress, ...JSON.parse(saved) };
        }
    }
    
    saveSecretCodes(codes) {
        localStorage.setItem('arkanoid_secret_codes', JSON.stringify(codes));
    }
    
    loadSecretCodes() {
        const saved = localStorage.getItem('arkanoid_secret_codes');
        return saved ? JSON.parse(saved) : [];
    }
    
    // Reset progress (for debugging or new game+)
    resetProgress() {
        this.playerProgress = {
            completedLevels: [],
            completedWorlds: [],
            masteredWorlds: [],
            unlockedWorlds: ['ancient'],
            currentWorld: 'ancient',
            totalScore: 0,
            totalPlayTime: 0
        };
        this.saveProgress();
    }
}

// UTILITY FUNCTIONS
export function getWorldById(worldId) {
    return WORLDS[worldId.toUpperCase()] || null;
}

export function getAllWorlds(includeHidden = false) {
    return Object.values(WORLDS).filter(world => includeHidden || !world.hidden);
}

export function getWorldTheme(worldId) {
    const world = getWorldById(worldId);
    return world ? world.theme : 'ancient';
}

export function getWorldDifficulty(worldId) {
    const world = getWorldById(worldId);
    return world ? world.difficulty : 1;
}

export function getWorldModifiers(worldId) {
    const world = getWorldById(worldId);
    if (!world) return null;
    
    return {
        ballSpeedMultiplier: world.ballSpeedMultiplier,
        paddleSpeedMultiplier: world.paddleSpeedMultiplier,
        scoreMultiplier: world.scoreMultiplier,
        specialMechanics: world.specialMechanics || []
    };
}

// Export global world manager instance
export const globalWorldManager = new WorldManager();