// Import dependencies
import { brickRows, brickCols, brickWidth, brickHeight, brickPadding } from '../utils/constants.js';
import { gameElements } from '../systems/ui.js';
import { spatialGrid } from '../engine/spatial.js';

// Bricks state management
export const bricksState = {
  bricks: [],
  activeBricks: []
};

// Create bricks with performance optimizations
export function createBricks() {
  gameElements.bricksContainer.innerHTML = "";
  bricksState.bricks = [];
  spatialGrid.clear(); // Clear spatial grid

  // Use document fragment for batch DOM updates
  const fragment = document.createDocumentFragment();

  for (let r = 0; r < brickRows; r++) {
    for (let c = 0; c < brickCols; c++) {
      const brick = document.createElement("div");
      brick.classList.add("brick");
      const x = c * (brickWidth + brickPadding) + 10;
      const y = r * (brickHeight + brickPadding) + 50;
      
      // Use transform for positioning (creates composite layer)
      brick.style.transform = `translate(${x}px, ${y}px)`;
      brick.style.left = '0px';
      brick.style.top = '0px';
      
      fragment.appendChild(brick);
      
      const brickObj = { el: brick, x, y, destroyed: false };
      bricksState.bricks.push(brickObj);
      
      // Insert into spatial grid for fast collision detection
      spatialGrid.insert(brickObj, x, y, brickWidth, brickHeight);
    }
  }

  gameElements.bricksContainer.appendChild(fragment);
  updateActiveBricks();
}

export function updateActiveBricks() {
  bricksState.activeBricks = bricksState.bricks.filter(brick => !brick.destroyed);
}