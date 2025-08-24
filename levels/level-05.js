/**
 * LEVEL 05 - The Gauntlet
 * Challenging level with mixed patterns and strategic placement
 */

// Tile types: 0=EMPTY, 1=WEAK, 2=NORMAL, 3=STRONG
export const levelData = [
    [3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
    [1, 0, 2, 0, 3, 3, 0, 2, 0, 1],
    [2, 2, 0, 3, 0, 0, 3, 0, 2, 2],
    [3, 0, 3, 0, 2, 2, 0, 3, 0, 3],
    [0, 2, 0, 2, 3, 3, 2, 0, 2, 0],
    [1, 1, 2, 2, 0, 0, 2, 2, 1, 1],
    [2, 0, 3, 0, 1, 1, 0, 3, 0, 2],
    [3, 3, 0, 1, 1, 1, 1, 0, 3, 3],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
];

export const levelInfo = {
    name: "The Gauntlet",
    difficulty: "Hard",
    description: "A true test of skill with mixed defenses and tricky angles.",
    targetScore: 2500,
    tips: "This is a tough one! Use patience and precise shots."
};