/**
 * CAMPAIGN FLOW - Overall Game Progression & Campaign Management
 * Handles campaign progression, difficulty scaling, and player achievements
 */

import { LEVEL_DESIGNS, getLevelById } from './levelDesigns.js';
import { WORLDS, globalWorldManager } from './worldData.js';
import { globalThemeEngine } from '../tiles/themeEngine.js';

// CAMPAIGN CONFIGURATION
export const CAMPAIGN_CONFIG = {
    startingLives: 3,
    maxLives: 10,
    startingLevel: 1,
    
    // Difficulty scaling per world
    difficultyScaling: {
        ballSpeedIncrease: 0.05, // 5% per world
        brickHealthIncrease: 0.1, // 10% per world
        scoreRequirementIncrease: 1.5, // 50% per world
        timeDecreasePercentage: 0.1 // 10% less time per world
    },
    
    // Score thresholds for bonuses
    scoreThresholds: {
        bronze: 50000,
        silver: 100000,
        gold: 250000,
        platinum: 500000,
        diamond: 1000000
    },
    
    // Achievement system
    achievements: {
        firstComplete: { name: "First Victory", description: "Complete your first level" },
        worldMaster: { name: "World Master", description: "Complete an entire world" },
        speedRunner: { name: "Speed Runner", description: "Complete a level in under 2 minutes" },
        perfectionist: { name: "Perfectionist", description: "Complete 5 levels without losing a life" },
        destroyer: { name: "Destroyer", description: "Destroy 1000 bricks total" },
        explosive: { name: "Explosive Expert", description: "Destroy 50 bricks with explosions" },
        survivor: { name: "Survivor", description: "Complete a world with only 1 life remaining" },
        collector: { name: "Collector", description: "Collect 50 powerups" },
        explorer: { name: "Explorer", description: "Unlock all worlds" },
        legend: { name: "Legend", description: "Master all worlds with perfect scores" }
    }
};

// CAMPAIGN MANAGER CLASS
export class CampaignManager {
    constructor() {
        this.campaignState = {
            currentLevel: 1,
            currentWorld: 'ancient',
            totalScore: 0,
            totalPlayTime: 0,
            campaignStartTime: Date.now(),
            
            // Statistics
            stats: {
                levelsCompleted: 0,
                worldsCompleted: 0,
                totalBricksDestroyed: 0,
                totalLivesLost: 0,
                totalPowerupsCollected: 0,
                explosiveKills: 0,
                perfectLevels: 0,
                fastestLevelTime: Infinity,
                highestLevelScore: 0,
                longestPlaySession: 0
            },
            
            // Achievements
            unlockedAchievements: [],
            achievementProgress: {},
            
            // Campaign progression
            difficultyLevel: 1,
            currentStreak: 0, // Perfect levels in a row
            bestStreak: 0
        };
        
        this.loadCampaignState();
        this.initAchievementTracking();
    }
    
    // Start new campaign
    startNewCampaign() {
        console.log('🎮 Starting new campaign...');
        
        // Reset campaign state
        this.campaignState = {
            currentLevel: CAMPAIGN_CONFIG.startingLevel,
            currentWorld: 'ancient',
            totalScore: 0,
            totalPlayTime: 0,
            campaignStartTime: Date.now(),
            stats: {
                levelsCompleted: 0,
                worldsCompleted: 0,
                totalBricksDestroyed: 0,
                totalLivesLost: 0,
                totalPowerupsCollected: 0,
                explosiveKills: 0,
                perfectLevels: 0,
                fastestLevelTime: Infinity,
                highestLevelScore: 0,
                longestPlaySession: 0
            },
            unlockedAchievements: [],
            achievementProgress: {},
            difficultyLevel: 1,
            currentStreak: 0,
            bestStreak: 0
        };
        
        // Reset world manager progress
        globalWorldManager.resetProgress();
        
        // Load first level theme
        globalThemeEngine.switchTheme('ancient', { animated: false });
        
        this.saveCampaignState();
        this.dispatchCampaignEvent('campaignStarted');
        
        console.log('✅ New campaign started');
    }
    
    // Continue existing campaign
    continueCampaign() {
        console.log('📖 Continuing campaign...');
        
        // Load current world theme
        const currentWorld = WORLDS[this.campaignState.currentWorld.toUpperCase()];
        if (currentWorld) {
            globalThemeEngine.switchTheme(currentWorld.theme, { animated: false });
        }
        
        this.dispatchCampaignEvent('campaignContinued');
        console.log(`📍 Campaign continued at Level ${this.campaignState.currentLevel}`);
    }
    
    // Complete a level in campaign
    onLevelComplete(levelId, levelStats) {
        const levelData = getLevelById(levelId);
        if (!levelData) return;
        
        console.log(`🏆 Campaign level ${levelId} completed`);
        
        // Update campaign stats
        this.updateCampaignStats(levelStats);
        
        // Update progression
        this.updateProgression(levelData, levelStats);
        
        // Check achievements
        this.checkAchievements(levelData, levelStats);
        
        // Calculate campaign bonuses
        const campaignBonus = this.calculateCampaignBonus(levelData, levelStats);
        this.campaignState.totalScore += levelStats.score + campaignBonus;
        
        // Save progress
        this.saveCampaignState();
        
        // Dispatch events
        this.dispatchCampaignEvent('levelCompleted', {
            levelId,
            levelData,
            levelStats,
            campaignBonus,
            totalScore: this.campaignState.totalScore
        });
        
        return campaignBonus;
    }
    
    // Update campaign statistics
    updateCampaignStats(levelStats) {
        const stats = this.campaignState.stats;
        
        stats.levelsCompleted++;
        stats.totalBricksDestroyed += levelStats.bricksDestroyed || 0;
        stats.totalLivesLost += levelStats.livesLost || 0;
        stats.totalPowerupsCollected += levelStats.powerupsCollected || 0;
        stats.explosiveKills += levelStats.explosiveKills || 0;
        
        // Track perfect levels
        if (levelStats.perfectRun && (levelStats.livesLost || 0) === 0) {
            stats.perfectLevels++;
            this.campaignState.currentStreak++;
            
            if (this.campaignState.currentStreak > this.campaignState.bestStreak) {
                this.campaignState.bestStreak = this.campaignState.currentStreak;
            }
        } else {
            this.campaignState.currentStreak = 0;
        }
        
        // Track records
        if (levelStats.timeElapsed < stats.fastestLevelTime) {
            stats.fastestLevelTime = levelStats.timeElapsed;
        }
        
        if (levelStats.score > stats.highestLevelScore) {
            stats.highestLevelScore = levelStats.score;
        }
        
        // Update play time
        this.campaignState.totalPlayTime += levelStats.timeElapsed || 0;
    }
    
    // Update campaign progression
    updateProgression(levelData, levelStats) {
        // Advance to next level
        const nextLevelId = levelData.id + 1;
        const nextLevel = getLevelById(nextLevelId);
        
        if (nextLevel) {
            this.campaignState.currentLevel = nextLevelId;
            
            // Check if we've moved to a new world
            if (nextLevel.world !== this.campaignState.currentWorld) {
                this.onWorldComplete(this.campaignState.currentWorld);
                this.campaignState.currentWorld = nextLevel.world;
                this.campaignState.difficultyLevel++;
            }
        } else {
            // Campaign complete!
            this.onCampaignComplete();
        }
    }
    
    // Handle world completion
    onWorldComplete(worldId) {
        console.log(`🌍 World "${worldId}" completed in campaign`);
        
        this.campaignState.stats.worldsCompleted++;
        
        // World completion bonus
        const world = WORLDS[worldId.toUpperCase()];
        if (world && world.completionReward) {
            this.campaignState.totalScore += world.completionReward.score || 0;
        }
        
        this.dispatchCampaignEvent('worldCompleted', { worldId, world });
    }
    
    // Handle complete campaign
    onCampaignComplete() {
        console.log('🎉 CAMPAIGN COMPLETE!');
        
        // Final campaign bonus
        const finalBonus = this.calculateFinalCampaignBonus();
        this.campaignState.totalScore += finalBonus;
        
        // Mark campaign as completed
        this.campaignState.campaignCompleted = true;
        this.campaignState.campaignCompletedAt = Date.now();
        
        // Unlock special achievements
        this.unlockAchievement('explorer');
        if (this.isLegendaryRun()) {
            this.unlockAchievement('legend');
        }
        
        this.saveCampaignState();
        this.dispatchCampaignEvent('campaignCompleted', {
            finalScore: this.campaignState.totalScore,
            finalBonus,
            totalTime: this.campaignState.totalPlayTime,
            stats: this.campaignState.stats
        });
    }
    
    // Calculate campaign bonus for level completion
    calculateCampaignBonus(levelData, levelStats) {
        let bonus = 0;
        
        // Streak bonus
        if (this.campaignState.currentStreak > 0) {
            bonus += this.campaignState.currentStreak * 100;
        }
        
        // Difficulty bonus (higher worlds give more bonus)
        bonus += this.campaignState.difficultyLevel * 500;
        
        // Speed bonus (faster completion = more points)
        if (levelData.timeLimit && levelStats.timeElapsed) {
            const timeRemaining = levelData.timeLimit - levelStats.timeElapsed;
            if (timeRemaining > 0) {
                bonus += Math.floor(timeRemaining / 1000) * 10;
            }
        }
        
        // Perfect run bonus
        if (levelStats.perfectRun && (levelStats.livesLost || 0) === 0) {
            bonus += 1000;
        }
        
        return bonus;
    }
    
    // Calculate final campaign completion bonus
    calculateFinalCampaignBonus() {
        let bonus = 10000; // Base completion bonus
        
        // Time bonus (faster campaign = more bonus)
        const campaignTime = Date.now() - this.campaignState.campaignStartTime;
        const maxTime = 2 * 60 * 60 * 1000; // 2 hours
        if (campaignTime < maxTime) {
            bonus += Math.floor((maxTime - campaignTime) / 1000) * 5;
        }
        
        // Perfect streak bonus
        if (this.campaignState.bestStreak >= 10) {
            bonus += 25000;
        }
        
        // Low deaths bonus
        if (this.campaignState.stats.totalLivesLost <= 5) {
            bonus += 15000;
        }
        
        return bonus;
    }
    
    // Check if this was a legendary campaign run
    isLegendaryRun() {
        const stats = this.campaignState.stats;
        return (
            stats.totalLivesLost <= 3 &&
            stats.perfectLevels >= stats.levelsCompleted * 0.8 &&
            this.campaignState.bestStreak >= 5
        );
    }
    
    // Achievement system
    checkAchievements(levelData, levelStats) {
        // First Complete
        if (this.campaignState.stats.levelsCompleted === 1) {
            this.unlockAchievement('firstComplete');
        }
        
        // World Master
        if (levelData.levelIndex === 4) { // Boss level completed
            this.unlockAchievement('worldMaster');
        }
        
        // Speed Runner
        if (levelStats.timeElapsed < 120000) { // Under 2 minutes
            this.unlockAchievement('speedRunner');
        }
        
        // Perfectionist
        if (this.campaignState.stats.perfectLevels >= 5) {
            this.unlockAchievement('perfectionist');
        }
        
        // Destroyer
        if (this.campaignState.stats.totalBricksDestroyed >= 1000) {
            this.unlockAchievement('destroyer');
        }
        
        // Explosive Expert
        if (this.campaignState.stats.explosiveKills >= 50) {
            this.unlockAchievement('explosive');
        }
        
        // Collector
        if (this.campaignState.stats.totalPowerupsCollected >= 50) {
            this.unlockAchievement('collector');
        }
    }
    
    unlockAchievement(achievementId) {
        if (!this.campaignState.unlockedAchievements.includes(achievementId)) {
            this.campaignState.unlockedAchievements.push(achievementId);
            
            const achievement = CAMPAIGN_CONFIG.achievements[achievementId];
            if (achievement) {
                console.log(`🏅 Achievement unlocked: ${achievement.name}!`);
                this.dispatchCampaignEvent('achievementUnlocked', {
                    achievementId,
                    achievement
                });
            }
        }
    }
    
    // Initialize achievement progress tracking
    initAchievementTracking() {
        Object.keys(CAMPAIGN_CONFIG.achievements).forEach(id => {
            if (!this.campaignState.achievementProgress[id]) {
                this.campaignState.achievementProgress[id] = {
                    unlocked: this.campaignState.unlockedAchievements.includes(id),
                    progress: 0,
                    maxProgress: 1
                };
            }
        });
    }
    
    // Get campaign summary
    getCampaignSummary() {
        return {
            currentLevel: this.campaignState.currentLevel,
            currentWorld: this.campaignState.currentWorld,
            totalScore: this.campaignState.totalScore,
            difficultyLevel: this.campaignState.difficultyLevel,
            
            progression: {
                levelsCompleted: this.campaignState.stats.levelsCompleted,
                worldsCompleted: this.campaignState.stats.worldsCompleted,
                totalLevels: LEVEL_DESIGNS.length,
                totalWorlds: Object.keys(WORLDS).filter(w => !WORLDS[w].hidden).length,
                completionPercentage: Math.round(
                    (this.campaignState.stats.levelsCompleted / LEVEL_DESIGNS.length) * 100
                )
            },
            
            stats: { ...this.campaignState.stats },
            
            achievements: {
                unlocked: this.campaignState.unlockedAchievements.length,
                total: Object.keys(CAMPAIGN_CONFIG.achievements).length,
                list: this.campaignState.unlockedAchievements.map(id => ({
                    id,
                    ...CAMPAIGN_CONFIG.achievements[id]
                }))
            },
            
            streaks: {
                current: this.campaignState.currentStreak,
                best: this.campaignState.bestStreak
            }
        };
    }
    
    // Get score ranking
    getScoreRanking() {
        const score = this.campaignState.totalScore;
        const thresholds = CAMPAIGN_CONFIG.scoreThresholds;
        
        if (score >= thresholds.diamond) return { rank: 'Diamond', next: null, progress: 100 };
        if (score >= thresholds.platinum) return { rank: 'Platinum', next: thresholds.diamond, progress: ((score - thresholds.platinum) / (thresholds.diamond - thresholds.platinum)) * 100 };
        if (score >= thresholds.gold) return { rank: 'Gold', next: thresholds.platinum, progress: ((score - thresholds.gold) / (thresholds.platinum - thresholds.gold)) * 100 };
        if (score >= thresholds.silver) return { rank: 'Silver', next: thresholds.gold, progress: ((score - thresholds.silver) / (thresholds.gold - thresholds.silver)) * 100 };
        if (score >= thresholds.bronze) return { rank: 'Bronze', next: thresholds.silver, progress: ((score - thresholds.bronze) / (thresholds.silver - thresholds.bronze)) * 100 };
        
        return { rank: 'Unranked', next: thresholds.bronze, progress: (score / thresholds.bronze) * 100 };
    }
    
    // Event dispatching
    dispatchCampaignEvent(eventType, data = {}) {
        const event = new CustomEvent(`campaign${eventType.charAt(0).toUpperCase() + eventType.slice(1)}`, {
            detail: { ...data, campaignState: this.campaignState }
        });
        document.dispatchEvent(event);
    }
    
    // Persistence
    saveCampaignState() {
        localStorage.setItem('arkanoid_campaign', JSON.stringify(this.campaignState));
    }
    
    loadCampaignState() {
        const saved = localStorage.getItem('arkanoid_campaign');
        if (saved) {
            this.campaignState = { ...this.campaignState, ...JSON.parse(saved) };
        }
    }
    
    // Reset campaign (for new game+)
    resetCampaign() {
        localStorage.removeItem('arkanoid_campaign');
        this.startNewCampaign();
    }
    
    // Debug helpers
    debugCampaignInfo() {
        console.log('=== CAMPAIGN DEBUG INFO ===');
        console.log('Summary:', this.getCampaignSummary());
        console.log('Score Ranking:', this.getScoreRanking());
        console.log('===========================');
    }
}

// UTILITY FUNCTIONS
export function createCampaignManager() {
    return new CampaignManager();
}

export function formatCampaignTime(milliseconds) {
    const hours = Math.floor(milliseconds / 3600000);
    const minutes = Math.floor((milliseconds % 3600000) / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    
    if (hours > 0) {
        return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
        return `${minutes}m ${seconds}s`;
    } else {
        return `${seconds}s`;
    }
}

export function formatScore(score) {
    if (score >= 1000000) return `${(score / 1000000).toFixed(1)}M`;
    if (score >= 1000) return `${(score / 1000).toFixed(1)}K`;
    return score.toString();
}

// CAMPAIGN EVENT HELPERS
export function onCampaignStart(callback) {
    document.addEventListener('campaignStarted', callback);
}

export function onCampaignLevelComplete(callback) {
    document.addEventListener('campaignLevelCompleted', callback);
}

export function onCampaignWorldComplete(callback) {
    document.addEventListener('campaignWorldCompleted', callback);
}

export function onCampaignComplete(callback) {
    document.addEventListener('campaignCampaignCompleted', callback);
}

export function onAchievementUnlock(callback) {
    document.addEventListener('campaignAchievementUnlocked', callback);
}

// Export global campaign manager instance
export const globalCampaignManager = new CampaignManager();