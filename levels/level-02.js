/**
 * LEVEL 02 - Pyramid Challenge
 * Pyramid-shaped level with mixed tile types
 */

// Tile types: 0=EMPTY, 1=WEAK, 2=NORMAL, 3=STRONG
export const levelData = [
    [0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
    [0, 0, 0, 1, 2, 2, 1, 0, 0, 0],
    [0, 0, 1, 2, 2, 2, 2, 1, 0, 0],
    [0, 1, 2, 2, 3, 3, 2, 2, 1, 0],
    [1, 2, 2, 3, 3, 3, 3, 2, 2, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
];

export const levelInfo = {
    name: "Pyramid Challenge",
    difficulty: "Easy",
    description: "Break through the ancient pyramid structure.",
    targetScore: 750,
    tips: "Strong tiles (red) take 2 hits to destroy!"
};