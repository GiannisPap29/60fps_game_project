// Object pool for rectangles to reduce garbage collection
export class RectPool {
  constructor(size = 10) {
    this.pool = [];
    this.index = 0;
    for (let i = 0; i < size; i++) {
      this.pool.push({
        left: 0, right: 0, top: 0, bottom: 0,
        centerX: 0, centerY: 0
      });
    }
  }

  get(x, y, width, height) {
    const rect = this.pool[this.index];
    this.index = (this.index + 1) % this.pool.length;
    
    rect.left = x;
    rect.right = x + width;
    rect.top = y;
    rect.bottom = y + height;
    rect.centerX = x + width / 2;
    rect.centerY = y + height / 2;
    
    return rect;
  }
}

// Create and export instance
export const rectPool = new RectPool();