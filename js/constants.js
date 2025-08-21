//GAME CONSTANTS - All configurable values in one place

// GAME DIMENSIONS
export const GAME_WIDTH = 1200;
export const GAME_HEIGHT = 800;
export const HUD_HEIGHT = 40;

// BRICK LAYOUT
export const BRICK_START_Y = 60;
export const BRICK_WIDTH = 70;
export const BRICK_HEIGHT = 25;
export const BRICK_SPACING = 78;
export const BRICK_ROW_SPACING = 30;
export const BRICK_COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];

// GAME TIMING
export const STEP = 1000 / 61; // 60 FPS fixed timestep
export const MAX_FRAME_SKIP = 5;

// BALL PROPERTIES
export const BALL_RADIUS = 7;
export const BALL_INITIAL_SPEED_X = 400;
export const BALL_INITIAL_SPEED_Y = -400;
export const BALL_MIN_SPEED = 300;

// PADDLE PROPERTIES
export const PADDLE_WIDTH = 120;
export const PADDLE_HEIGHT = 16;
export const PADDLE_SPEED = 800;
export const PADDLE_Y_POSITION = 750;

// GAME MECHANICS
export const INITIAL_LIVES = 3;
export const INITIAL_BRICK_ROWS = 8;
export const INITIAL_BRICK_COLS = 15;
export const MAX_BRICK_ROWS = 10;
export const LEVEL_SPEED_MULTIPLIER = 1.1;
export const POINTS_PER_BRICK = 10;

// PERFORMANCE THRESHOLDS
export const FPS_DROP_THRESHOLD = 57;
export const FPS_WARNING_THRESHOLD = 55;
export const FPS_HISTORY_LENGTH = 10;

// VISUAL EFFECTS
export const BRICK_FADE_DURATION = 200; // milliseconds
export const MESSAGE_FADE_DURATION = 300; // milliseconds

// INPUT KEYS
export const KEYS = {
    SPACE: 'Space',
    ESCAPE: 'Escape',
    ARROW_LEFT: 'ArrowLeft',
    ARROW_RIGHT: 'ArrowRight', 
    ARROW_UP: 'ArrowUp',
    ARROW_DOWN: 'ArrowDown',
    KEY_A: 'KeyA',
    KEY_D: 'KeyD',
    ENTER: 'Enter'
};