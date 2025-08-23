/**
 * LEVEL DESIGNS - All Level Layouts & Configurations
 * Pure data arrays for tile-based level generation
 */

import { TILE_TYPES } from '../tiles/tileTypes.js';

// Shorthand for cleaner level designs
const T = TILE_TYPES;
const _ = T.EMPTY;

// LEVEL DESIGN DEFINITIONS
export const LEVEL_DESIGNS = [
    // ========== WORLD 1: ANCIENT RUINS ==========
    {
        id: 1,
        name: "First Steps",
        world: "ancient",
        worldIndex: 0,
        levelIndex: 0,
        difficulty: "tutorial",
        theme: "ancient",
        targetScore: 500,
        timeLimit: null,
        layout: [
            [_, _, _, T.WEAK, T.WEAK, T.WEAK, _, _, _],
            [_, _, T.WEAK, T.NORMAL, T.NORMAL, T.NORMAL, T.WEAK, _, _],
            [_, T.WEAK, T.NORMAL, T.STRONG, T.STRONG, T.STRONG, T.NORMAL, T.WEAK, _]
        ],
        description: "Welcome to the ancient ruins. Break these simple stone blocks!",
        tips: "Use left/right arrows or A/D to move the paddle"
    },
    
    {
        id: 2,
        name: "The Wall",
        world: "ancient", 
        worldIndex: 0,
        levelIndex: 1,
        difficulty: "easy",
        theme: "ancient",
        targetScore: 1000,
        timeLimit: null,
        layout: [
            [T.WEAK, T.WEAK, T.WEAK, T.WEAK, T.WEAK, T.WEAK, T.WEAK, T.WEAK, T.WEAK],
            [T.NORMAL, T.WEAK, T.NORMAL, T.WEAK, T.NORMAL, T.WEAK, T.NORMAL, T.WEAK, T.NORMAL],
            [T.STRONG, T.NORMAL, T.NORMAL, T.NORMAL, T.NORMAL, T.NORMAL, T.NORMAL, T.NORMAL, T.STRONG],
            [T.STRONG, T.STRONG, T.NORMAL, T.STRONG, T.STRONG, T.STRONG, T.NORMAL, T.STRONG, T.STRONG]
        ],
        description: "Break through the ancient temple wall",
        tips: "Strong blocks (dark) take 2 hits to destroy"
    },
    
    {
        id: 3,
        name: "Pyramid Challenge",
        world: "ancient",
        worldIndex: 0,
        levelIndex: 2,
        difficulty: "easy",
        theme: "ancient",
        targetScore: 1500,
        timeLimit: null,
        layout: [
            [_, _, _, _, T.STRONG, _, _, _, _],
            [_, _, _, T.NORMAL, T.STRONG, T.NORMAL, _, _, _],
            [_, _, T.WEAK, T.NORMAL, T.STRONG, T.NORMAL, T.WEAK, _, _],
            [_, T.WEAK, T.NORMAL, T.STRONG, T.METAL, T.STRONG, T.NORMAL, T.WEAK, _],
            [T.WEAK, T.NORMAL, T.STRONG, T.METAL, T.METAL, T.METAL, T.STRONG, T.NORMAL, T.WEAK]
        ],
        description: "Ancient pyramid with a metal core",
        tips: "Metal blocks (shiny) are very tough - 3 hits!"
    },
    
    {
        id: 4,
        name: "Temple Guardians", 
        world: "ancient",
        worldIndex: 0,
        levelIndex: 3,
        difficulty: "medium",
        theme: "ancient",
        targetScore: 2000,
        timeLimit: 180000, // 3 minutes
        layout: [
            [T.MOVING, _, _, T.NORMAL, T.EXPLOSIVE, T.NORMAL, _, _, T.MOVING],
            [T.NORMAL, T.STRONG, _, T.STRONG, T.NORMAL, T.STRONG, _, T.STRONG, T.NORMAL],
            [T.STRONG, T.METAL, T.NORMAL, T.METAL, T.STRONG, T.METAL, T.NORMAL, T.METAL, T.STRONG],
            [T.METAL, T.REGENERATING, T.STRONG, T.NORMAL, T.POWERUP, T.NORMAL, T.STRONG, T.REGENERATING, T.METAL]
        ],
        description: "The temple guardians awaken! Moving and regenerating blocks appear!",
        tips: "Red blocks explode! Moving blocks slide back and forth!"
    },
    
    {
        id: 5,
        name: "Ancient Boss",
        world: "ancient",
        worldIndex: 0,
        levelIndex: 4,
        difficulty: "boss",
        theme: "ancient", 
        targetScore: 3000,
        timeLimit: 300000, // 5 minutes
        layout: [
            [_, T.REGENERATING, _, T.EXPLOSIVE, T.POWERUP, T.EXPLOSIVE, _, T.REGENERATING, _],
            [T.MOVING, T.METAL, T.STRONG, T.METAL, T.METAL, T.METAL, T.STRONG, T.METAL, T.MOVING],
            [T.STRONG, T.REGENERATING, T.METAL, T.EXPLOSIVE, T.METAL, T.EXPLOSIVE, T.METAL, T.REGENERATING, T.STRONG],
            [T.METAL, T.MOVING, T.REGENERATING, T.METAL, T.METAL, T.METAL, T.REGENERATING, T.MOVING, T.METAL],
            [T.REGENERATING, T.METAL, T.METAL, T.EXPLOSIVE, T.POWERUP, T.EXPLOSIVE, T.METAL, T.METAL, T.REGENERATING]
        ],
        description: "Face the Ancient Temple Guardian! All block types combined!",
        tips: "Use explosions strategically! Grab powerups when you can!"
    },

    // ========== WORLD 2: SPACE STATION ==========
    {
        id: 6,
        name: "Docking Bay",
        world: "space",
        worldIndex: 1,
        levelIndex: 0,
        difficulty: "easy",
        theme: "space",
        targetScore: 1200,
        timeLimit: null,
        layout: [
            [T.WEAK, T.WEAK, _, _, T.POWERUP, _, _, T.WEAK, T.WEAK],
            [T.NORMAL, T.NORMAL, T.WEAK, _, T.NORMAL, _, T.WEAK, T.NORMAL, T.NORMAL],
            [T.STRONG, T.STRONG, T.NORMAL, T.NORMAL, T.STRONG, T.NORMAL, T.NORMAL, T.STRONG, T.STRONG],
            [T.METAL, T.METAL, T.STRONG, T.STRONG, T.METAL, T.STRONG, T.STRONG, T.METAL, T.METAL]
        ],
        description: "Welcome to the space station docking bay",
        tips: "Space station uses high-tech materials - expect tougher blocks!"
    },
    
    {
        id: 7,
        name: "Energy Core",
        world: "space",
        worldIndex: 1, 
        levelIndex: 1,
        difficulty: "medium",
        theme: "space",
        targetScore: 2500,
        timeLimit: 240000, // 4 minutes
        layout: [
            [T.MOVING, _, T.EXPLOSIVE, _, T.REGENERATING, _, T.EXPLOSIVE, _, T.MOVING],
            [_, T.METAL, T.STRONG, T.METAL, T.POWERUP, T.METAL, T.STRONG, T.METAL, _],
            [T.EXPLOSIVE, T.STRONG, T.REGENERATING, T.METAL, T.METAL, T.METAL, T.REGENERATING, T.STRONG, T.EXPLOSIVE],
            [T.METAL, T.METAL, T.METAL, T.REGENERATING, T.METAL, T.REGENERATING, T.METAL, T.METAL, T.METAL]
        ],
        description: "The station's energy core is unstable!",
        tips: "Regenerating blocks come back - hit them multiple times!"
    },
    
    {
        id: 8,
        name: "Command Bridge",
        world: "space",
        worldIndex: 1,
        levelIndex: 2,
        difficulty: "medium",
        theme: "space",
        targetScore: 3000,
        timeLimit: 300000, // 5 minutes
        layout: [
            [T.POWERUP, T.MOVING, T.MOVING, T.EXPLOSIVE, T.REGENERATING, T.EXPLOSIVE, T.MOVING, T.MOVING, T.POWERUP],
            [T.MOVING, T.METAL, T.REGENERATING, T.METAL, T.METAL, T.METAL, T.REGENERATING, T.METAL, T.MOVING],
            [T.EXPLOSIVE, T.REGENERATING, T.METAL, T.EXPLOSIVE, T.POWERUP, T.EXPLOSIVE, T.METAL, T.REGENERATING, T.EXPLOSIVE],
            [T.METAL, T.METAL, T.EXPLOSIVE, T.REGENERATING, T.METAL, T.REGENERATING, T.EXPLOSIVE, T.METAL, T.METAL],
            [T.REGENERATING, T.EXPLOSIVE, T.METAL, T.METAL, T.EXPLOSIVE, T.METAL, T.METAL, T.EXPLOSIVE, T.REGENERATING]
        ],
        description: "Infiltrate the command bridge!",
        tips: "Everything is moving and regenerating - timing is key!"
    },

    // ========== WORLD 3: UNDERWATER KINGDOM ==========
    {
        id: 9,
        name: "Coral Garden",
        world: "ocean",
        worldIndex: 2,
        levelIndex: 0,
        difficulty: "easy", 
        theme: "ocean",
        targetScore: 1500,
        timeLimit: null,
        layout: [
            [_, T.WEAK, _, T.NORMAL, T.POWERUP, T.NORMAL, _, T.WEAK, _],
            [T.WEAK, T.NORMAL, T.WEAK, T.STRONG, T.NORMAL, T.STRONG, T.WEAK, T.NORMAL, T.WEAK],
            [T.NORMAL, T.STRONG, T.NORMAL, T.METAL, T.STRONG, T.METAL, T.NORMAL, T.STRONG, T.NORMAL],
            [T.STRONG, T.METAL, T.STRONG, T.REGENERATING, T.METAL, T.REGENERATING, T.STRONG, T.METAL, T.STRONG]
        ],
        description: "Beautiful coral formations in the ocean depths",
        tips: "Ocean currents affect ball movement - watch the physics!"
    },
    
    {
        id: 10,
        name: "Whirlpool",
        world: "ocean",
        worldIndex: 2,
        levelIndex: 1,
        difficulty: "medium",
        theme: "ocean",
        targetScore: 2800,
        timeLimit: 360000, // 6 minutes
        layout: [
            [T.MOVING, T.MOVING, T.MOVING, T.EXPLOSIVE, T.REGENERATING, T.EXPLOSIVE, T.MOVING, T.MOVING, T.MOVING],
            [T.MOVING, T.REGENERATING, T.METAL, T.POWERUP, T.METAL, T.POWERUP, T.METAL, T.REGENERATING, T.MOVING],
            [T.EXPLOSIVE, T.METAL, T.REGENERATING, T.MOVING, T.EXPLOSIVE, T.MOVING, T.REGENERATING, T.METAL, T.EXPLOSIVE],
            [T.REGENERATING, T.POWERUP, T.MOVING, T.REGENERATING, T.METAL, T.REGENERATING, T.MOVING, T.POWERUP, T.REGENERATING],
            [T.METAL, T.EXPLOSIVE, T.REGENERATING, T.EXPLOSIVE, T.POWERUP, T.EXPLOSIVE, T.REGENERATING, T.EXPLOSIVE, T.METAL]
        ],
        description: "Caught in a massive underwater whirlpool!",
        tips: "Everything spins! Use the chaos to your advantage!"
    },

    // ========== SPECIAL BONUS LEVELS ==========
    {
        id: 11,
        name: "Crystal Maze",
        world: "crystal",
        worldIndex: 3,
        levelIndex: 0,
        difficulty: "bonus",
        theme: "crystal",
        targetScore: 5000,
        timeLimit: 420000, // 7 minutes
        layout: [
            [T.POWERUP, _, T.EXPLOSIVE, _, T.REGENERATING, _, T.EXPLOSIVE, _, T.POWERUP],
            [_, T.MOVING, _, T.METAL, T.POWERUP, T.METAL, _, T.MOVING, _],
            [T.EXPLOSIVE, _, T.REGENERATING, _, T.METAL, _, T.REGENERATING, _, T.EXPLOSIVE],
            [_, T.METAL, _, T.MOVING, T.EXPLOSIVE, T.MOVING, _, T.METAL, _],
            [T.REGENERATING, _, T.EXPLOSIVE, _, T.POWERUP, _, T.EXPLOSIVE, _, T.REGENERATING]
        ],
        description: "Navigate the crystal maze for bonus points!",
        tips: "Bonus level - high scores and rare powerups!"
    },
    
    {
        id: 12,
        name: "Industrial Chaos",
        world: "industrial",
        worldIndex: 4,
        levelIndex: 0,
        difficulty: "extreme",
        theme: "industrial",
        targetScore: 8000,
        timeLimit: 480000, // 8 minutes
        layout: [
            [T.MOVING, T.EXPLOSIVE, T.MOVING, T.REGENERATING, T.POWERUP, T.REGENERATING, T.MOVING, T.EXPLOSIVE, T.MOVING],
            [T.EXPLOSIVE, T.REGENERATING, T.METAL, T.MOVING, T.EXPLOSIVE, T.MOVING, T.METAL, T.REGENERATING, T.EXPLOSIVE],
            [T.REGENERATING, T.METAL, T.MOVING, T.EXPLOSIVE, T.REGENERATING, T.EXPLOSIVE, T.MOVING, T.METAL, T.REGENERATING],
            [T.METAL, T.MOVING, T.EXPLOSIVE, T.REGENERATING, T.METAL, T.REGENERATING, T.EXPLOSIVE, T.MOVING, T.METAL],
            [T.MOVING, T.EXPLOSIVE, T.REGENERATING, T.METAL, T.POWERUP, T.METAL, T.REGENERATING, T.EXPLOSIVE, T.MOVING],
            [T.EXPLOSIVE, T.REGENERATING, T.METAL, T.MOVING, T.EXPLOSIVE, T.MOVING, T.METAL, T.REGENERATING, T.EXPLOSIVE]
        ],
        description: "Extreme challenge! All special blocks active!",
        tips: "Master level - use every skill you've learned!"
    }
];

// LEVEL METADATA HELPERS
export const LEVEL_METADATA = {
    totalLevels: LEVEL_DESIGNS.length,
    worldCount: 5,
    
    worlds: [
        {
            id: "ancient",
            name: "Ancient Ruins",
            description: "Crumbling temples and stone blocks",
            levelRange: [1, 5],
            theme: "ancient",
            unlocked: true
        },
        {
            id: "space", 
            name: "Space Station",
            description: "High-tech facility with energy shields",
            levelRange: [6, 8],
            theme: "space",
            unlocked: false,
            unlockCondition: "complete_world_ancient"
        },
        {
            id: "ocean",
            name: "Underwater Kingdom", 
            description: "Deep sea palace with coral blocks",
            levelRange: [9, 10],
            theme: "ocean",
            unlocked: false,
            unlockCondition: "complete_world_space"
        },
        {
            id: "crystal",
            name: "Crystal Caverns",
            description: "Glowing crystal formations",
            levelRange: [11, 11], // Bonus world
            theme: "crystal", 
            unlocked: false,
            unlockCondition: "complete_world_ocean"
        },
        {
            id: "industrial",
            name: "Industrial Complex",
            description: "Mechanical factory with metal blocks",
            levelRange: [12, 12], // Final challenge
            theme: "industrial",
            unlocked: false,
            unlockCondition: "complete_all_worlds"
        }
    ],
    
    difficulties: {
        tutorial: { name: "Tutorial", color: "#90EE90" },
        easy: { name: "Easy", color: "#87CEEB" },
        medium: { name: "Medium", color: "#FFD700" },
        hard: { name: "Hard", color: "#FF6347" },
        boss: { name: "Boss", color: "#FF1493" },
        bonus: { name: "Bonus", color: "#9370DB" },
        extreme: { name: "Extreme", color: "#DC143C" }
    }
};

// UTILITY FUNCTIONS
export function getLevelById(levelId) {
    return LEVEL_DESIGNS.find(level => level.id === levelId);
}

export function getLevelsByWorld(worldId) {
    return LEVEL_DESIGNS.filter(level => level.world === worldId);
}

export function getWorldInfo(worldId) {
    return LEVEL_METADATA.worlds.find(world => world.id === worldId);
}

export function getNextLevel(currentLevelId) {
    const currentIndex = LEVEL_DESIGNS.findIndex(level => level.id === currentLevelId);
    if (currentIndex === -1 || currentIndex >= LEVEL_DESIGNS.length - 1) return null;
    return LEVEL_DESIGNS[currentIndex + 1];
}

export function getPreviousLevel(currentLevelId) {
    const currentIndex = LEVEL_DESIGNS.findIndex(level => level.id === currentLevelId);
    if (currentIndex <= 0) return null;
    return LEVEL_DESIGNS[currentIndex - 1];
}

export function getLevelProgress(completedLevels = []) {
    const total = LEVEL_DESIGNS.length;
    const completed = completedLevels.length;
    return {
        completed,
        total,
        percentage: Math.round((completed / total) * 100)
    };
}

export function getWorldProgress(worldId, completedLevels = []) {
    const worldLevels = getLevelsByWorld(worldId);
    const completedWorldLevels = worldLevels.filter(level => 
        completedLevels.includes(level.id)
    );
    
    return {
        completed: completedWorldLevels.length,
        total: worldLevels.length,
        percentage: Math.round((completedWorldLevels.length / worldLevels.length) * 100)
    };
}

export function isWorldUnlocked(worldId, completedLevels = []) {
    const world = getWorldInfo(worldId);
    if (!world) return false;
    if (world.unlocked) return true;
    
    switch (world.unlockCondition) {
        case "complete_world_ancient":
            return getWorldProgress("ancient", completedLevels).percentage === 100;
        case "complete_world_space":
            return getWorldProgress("space", completedLevels).percentage === 100;
        case "complete_world_ocean":
            return getWorldProgress("ocean", completedLevels).percentage === 100;
        case "complete_all_worlds":
            return ["ancient", "space", "ocean", "crystal"].every(id => 
                getWorldProgress(id, completedLevels).percentage === 100
            );
        default:
            return false;
    }
}

export function validateLevelLayout(layout) {
    if (!Array.isArray(layout) || layout.length === 0) return false;
    
    const rowLength = layout[0].length;
    return layout.every(row => 
        Array.isArray(row) && 
        row.length === rowLength &&
        row.every(tile => Object.values(TILE_TYPES).includes(tile))
    );
}

export function getLevelStats(levelId) {
    const level = getLevelById(levelId);
    if (!level) return null;
    
    const layout = level.layout;
    const stats = {
        totalTiles: 0,
        emptySpaces: 0,
        tileTypes: {}
    };
    
    // Initialize tile type counters
    Object.values(TILE_TYPES).forEach(type => {
        stats.tileTypes[type] = 0;
    });
    
    // Count tiles
    layout.forEach(row => {
        row.forEach(tile => {
            stats.totalTiles++;
            stats.tileTypes[tile]++;
        });
    });
    
    stats.emptySpaces = stats.tileTypes[TILE_TYPES.EMPTY];
    stats.brickCount = stats.totalTiles - stats.emptySpaces;
    
    return stats;
}