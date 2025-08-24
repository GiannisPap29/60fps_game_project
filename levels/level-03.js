/**
 * LEVEL 03 - Wall Breaker
 * More challenging wall pattern with strategic gaps
 */

// Tile types: 0=EMPTY, 1=WEAK, 2=NORMAL, 3=STRONG
export const levelData = [
    [1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    [2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
    [0, 3, 0, 3, 0, 0, 3, 0, 3, 0],
    [2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
    [3, 0, 3, 0, 3, 3, 0, 3, 0, 3],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
];

export const levelInfo = {
    name: "Wall Breaker",
    difficulty: "Medium",
    description: "Break through the fortified wall with strategic gaps.",
    targetScore: 1200,
    tips: "Use the gaps to your advantage! Angle your shots carefully."
};