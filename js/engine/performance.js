// EXACT 60 FPS LOCK SYSTEM

// Precise 60 FPS timing system
export class FPS60Lock {
  constructor() {
    this.targetFPS = 60;
    this.targetFrameTime = 1000 / this.targetFPS; // 16.666...ms
    this.lastFrameTime = performance.now();
    this.frameCount = 0;
    this.actualFPS = 0;
    this.frameBuffer = [];
    this.maxBufferSize = 60; // Track last 60 frames
    this.isRunning = false;
  }

  start() {
    this.isRunning = true;
    this.lastFrameTime = performance.now();
    this.frameCount = 0;
    this.frameBuffer = [];
  }

  shouldRender(currentTime) {
    const elapsed = currentTime - this.lastFrameTime;
    
    // Only render if enough time has passed for 60 FPS
    if (elapsed >= this.targetFrameTime - 0.1) { // Small tolerance for precision
      this.lastFrameTime = currentTime;
      
      // Track frame timing for accurate FPS calculation
      this.frameBuffer.push(elapsed);
      if (this.frameBuffer.length > this.maxBufferSize) {
        this.frameBuffer.shift();
      }
      
      // Calculate actual FPS from frame buffer
      if (this.frameBuffer.length > 10) {
        const avgFrameTime = this.frameBuffer.reduce((a, b) => a + b) / this.frameBuffer.length;
        this.actualFPS = Math.round(1000 / avgFrameTime);
      }
      
      this.frameCount++;
      return true;
    }
    
    return false;
  }

  getFPS() {
    return this.actualFPS;
  }

  getFrameCount() {
    return this.frameCount;
  }
}

// Frame budget manager for consistent performance
export class FrameBudgetManager {
  constructor() {
    this.targetFrameTime = 16.666; // 60 FPS = 16.666ms per frame
    this.frameStartTime = 0;
    this.gameLogicBudget = 8; // Max 8ms for game logic
    this.renderBudget = 6; // Max 6ms for rendering
    this.spareBudget = 2.666; // Spare time for browser
  }

  startFrame() {
    this.frameStartTime = performance.now();
  }

  getElapsedTime() {
    return performance.now() - this.frameStartTime;
  }

  hasGameLogicBudget() {
    return this.getElapsedTime() < this.gameLogicBudget;
  }

  hasRenderBudget() {
    return this.getElapsedTime() < (this.gameLogicBudget + this.renderBudget);
  }

  isOverBudget() {
    return this.getElapsedTime() > this.targetFrameTime;
  }

  getRemainingBudget() {
    return Math.max(0, this.targetFrameTime - this.getElapsedTime());
  }
}

// Performance monitoring for frame drops
export class PerformanceMonitor {
  constructor() {
    this.frameDrops = 0;
    this.frameDropThreshold = 16.8; // If frame takes longer than 16.8ms, it's a drop
    this.totalFrames = 0;
    this.averageFrameTime = 0;
    this.worstFrameTime = 0;
    this.bestFrameTime = Infinity;
    this.lastFrameTimes = [];
    this.maxSamples = 300; // 5 seconds at 60 FPS
  }

  recordFrame(frameTime) {
    this.totalFrames++;
    
    // Track frame times
    this.lastFrameTimes.push(frameTime);
    if (this.lastFrameTimes.length > this.maxSamples) {
      this.lastFrameTimes.shift();
    }

    // Update statistics
    this.averageFrameTime = this.lastFrameTimes.reduce((a, b) => a + b) / this.lastFrameTimes.length;
    this.worstFrameTime = Math.max(this.worstFrameTime, frameTime);
    this.bestFrameTime = Math.min(this.bestFrameTime, frameTime);

    // Detect frame drops
    if (frameTime > this.frameDropThreshold) {
      this.frameDrops++;
      console.warn(`Frame drop detected: ${frameTime.toFixed(2)}ms (target: 16.67ms)`);
    }
  }

  getStats() {
    return {
      frameDrops: this.frameDrops,
      totalFrames: this.totalFrames,
      averageFrameTime: this.averageFrameTime.toFixed(2),
      worstFrameTime: this.worstFrameTime.toFixed(2),
      bestFrameTime: this.bestFrameTime.toFixed(2),
      frameDropRate: ((this.frameDrops / this.totalFrames) * 100).toFixed(2)
    };
  }

  reset() {
    this.frameDrops = 0;
    this.totalFrames = 0;
    this.worstFrameTime = 0;
    this.bestFrameTime = Infinity;
    this.lastFrameTimes = [];
  }
}

// Create and export instances
export const fps60Lock = new FPS60Lock();
export const frameBudget = new FrameBudgetManager();
export const perfMonitor = new PerformanceMonitor();

// Debug function to monitor performance (call in console)
export function showPerformanceStats() {
  const stats = perfMonitor.getStats();
  console.log('=== PERFORMANCE STATS ===');
  console.log(`Total Frames: ${stats.totalFrames}`);
  console.log(`Frame Drops: ${stats.frameDrops} (${stats.frameDropRate}%)`);
  console.log(`Average Frame Time: ${stats.averageFrameTime}ms`);
  console.log(`Worst Frame Time: ${stats.worstFrameTime}ms`);
  console.log(`Best Frame Time: ${stats.bestFrameTime}ms`);
  console.log(`Current FPS: ${fps60Lock.getFPS()}`);
}