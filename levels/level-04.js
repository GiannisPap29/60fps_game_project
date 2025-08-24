/**
 * LEVEL 04 - Diamond Formation
 * Diamond-shaped challenge with tough center
 */

// Tile types: 0=EMPTY, 1=WEAK, 2=NORMAL, 3=STRONG
export const levelData = [
    [0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
    [0, 0, 0, 2, 2, 2, 2, 0, 0, 0],
    [0, 0, 2, 3, 3, 3, 3, 2, 0, 0],
    [0, 1, 2, 3, 3, 3, 3, 2, 1, 0],
    [1, 2, 3, 3, 3, 3, 3, 3, 2, 1],
    [0, 1, 2, 3, 3, 3, 3, 2, 1, 0],
    [0, 0, 2, 3, 3, 3, 3, 2, 0, 0],
    [0, 0, 0, 2, 2, 2, 2, 0, 0, 0],
    [0, 0, 0, 0, 1, 1, 0, 0, 0, 0]
];

export const levelInfo = {
    name: "Diamond Formation",
    difficulty: "Medium",
    description: "Navigate the diamond maze to reach the tough center.",
    targetScore: 1800,
    tips: "The center is heavily fortified. Work your way in from the outside!"
};