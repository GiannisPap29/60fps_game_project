// Spatial Grid for optimized collision detection
export class SpatialGrid {
  constructor(width, height, cellSize = 60) {
    this.cellSize = cellSize;
    this.cols = Math.ceil(width / cellSize);
    this.rows = Math.ceil(height / cellSize);
    this.grid = [];
    this.clear();
  }

  clear() {
    this.grid = Array(this.rows).fill().map(() => 
      Array(this.cols).fill().map(() => [])
    );
  }

  insert(obj, x, y, width, height) {
    const startCol = Math.floor(x / this.cellSize);
    const endCol = Math.floor((x + width) / this.cellSize);
    const startRow = Math.floor(y / this.cellSize);
    const endRow = Math.floor((y + height) / this.cellSize);

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        if (row >= 0 && row < this.rows && col >= 0 && col < this.cols) {
          this.grid[row][col].push(obj);
        }
      }
    }
  }

  getNearby(x, y, width, height) {
    const startCol = Math.floor(x / this.cellSize);
    const endCol = Math.floor((x + width) / this.cellSize);
    const startRow = Math.floor(y / this.cellSize);
    const endRow = Math.floor((y + height) / this.cellSize);
    
    const nearby = [];
    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        if (row >= 0 && row < this.rows && col >= 0 && col < this.cols) {
          nearby.push(...this.grid[row][col]);
        }
      }
    }
    return nearby;
  }
}

// Create and export instance
export const spatialGrid = new SpatialGrid(400, 500);