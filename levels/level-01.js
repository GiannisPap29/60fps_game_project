//  change in production ! 

// for development we dont use the right values for the levels 
//   LEVEL 01 - Tutorial Level
//   Simple introduction level with basic tiles
//  

// Tile types: 0=EMPTY, 1=WEAK, 2=NORMAL, 3=STRONG
export const levelData = [
    [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
];

// Level metadata (optional - for future expansion)
export const levelInfo = {
    name: "First Steps",
    difficulty: "Easy",
    description: "Welcome to Arkanoid! Break all the bricks to advance.",
    targetScore: 500,
    tips: "Use left/right arrows to move the paddle. Press SPACE to launch the ball."
};