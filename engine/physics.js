/**
 * PHYSICS SYSTEM - Collision detection and physics simulation
 */

import { 
    COLLISION_TYPES,
    DEFAULT_PHYSICS
} from './constants.js';

export class PhysicsSystem {
    constructor() {
        this.physicsObjects = new Map();
        this.collisionPairs = [];
        this.gravity = DEFAULT_PHYSICS.GRAVITY;
        this.worldBounds = null;
        
        // Spatial optimization
        this.spatialGrid = new SpatialGrid(64); // 64px grid cells
    }
    
    /**
     * INITIALIZE PHYSICS SYSTEM
     */
    init() {
        console.log('✅ Physics system initialized');
    }
    
    /**
     * CREATE PHYSICS OBJECT
     */
    createPhysicsObject(id, config = {}) {
        const physicsObject = {
            id,
            x: config.x || 0,
            y: config.y || 0,
            width: config.width || 32,
            height: config.height || 32,
            
            // Velocity
            vx: config.vx || 0,
            vy: config.vy || 0,
            
            // Physics properties
            mass: config.mass || 1,
            friction: config.friction !== undefined ? config.friction : DEFAULT_PHYSICS.FRICTION,
            bounce: config.bounce !== undefined ? config.bounce : DEFAULT_PHYSICS.BOUNCE,
            gravity: config.gravity !== undefined ? config.gravity : true,
            
            // Collision
            collisionType: config.collisionType || COLLISION_TYPES.RECTANGLE,
            isStatic: config.isStatic || false,
            isTrigger: config.isTrigger || false,
            
            // Collision response
            onCollision: config.onCollision || null,
            
            // Internal
            isActive: true,
            lastPosition: { x: config.x || 0, y: config.y || 0 }
        };
        
        this.physicsObjects.set(id, physicsObject);
        return physicsObject;
    }
    
    /**
     * UPDATE PHYSICS SIMULATION
     */
    update(deltaTime) {
        const dt = deltaTime / 1000; // Convert to seconds
        
        // Update all physics objects
        for (const [id, obj] of this.physicsObjects) {
            if (!obj.isActive || obj.isStatic) continue;
            
            this.updatePhysicsObject(obj, dt);
        }
        
        // Update spatial grid
        this.spatialGrid.clear();
        for (const [id, obj] of this.physicsObjects) {
            if (obj.isActive) {
                this.spatialGrid.insert(obj);
            }
        }
        
        // Check collisions
        this.checkCollisions();
    }
    
    /**
     * UPDATE INDIVIDUAL PHYSICS OBJECT
     */
    updatePhysicsObject(obj, dt) {
        // Store last position
        obj.lastPosition.x = obj.x;
        obj.lastPosition.y = obj.y;
        
        // Apply gravity
        if (obj.gravity) {
            obj.vy += this.gravity * dt;
        }
        
        // Apply friction
        obj.vx *= obj.friction;
        obj.vy *= obj.friction;
        
        // Stop very small velocities
        if (Math.abs(obj.vx) < DEFAULT_PHYSICS.MIN_VELOCITY) obj.vx = 0;
        if (Math.abs(obj.vy) < DEFAULT_PHYSICS.MIN_VELOCITY) obj.vy = 0;
        
        // Update position
        obj.x += obj.vx * dt;
        obj.y += obj.vy * dt;
        
        // Check world bounds
        if (this.worldBounds) {
            this.checkWorldBounds(obj);
        }
    }
    
    /**
     * CHECK WORLD BOUNDS
     */
    checkWorldBounds(obj) {
        let bounced = false;
        
        // Left boundary
        if (obj.x < this.worldBounds.left) {
            obj.x = this.worldBounds.left;
            obj.vx = -obj.vx * obj.bounce;
            bounced = true;
        }
        
        // Right boundary
        if (obj.x + obj.width > this.worldBounds.right) {
            obj.x = this.worldBounds.right - obj.width;
            obj.vx = -obj.vx * obj.bounce;
            bounced = true;
        }
        
        // Top boundary
        if (obj.y < this.worldBounds.top) {
            obj.y = this.worldBounds.top;
            obj.vy = -obj.vy * obj.bounce;
            bounced = true;
        }
        
        // Bottom boundary
        if (obj.y + obj.height > this.worldBounds.bottom) {
            obj.y = this.worldBounds.bottom - obj.height;
            obj.vy = -obj.vy * obj.bounce;
            bounced = true;
        }
        
        return bounced;
    }
    
    /**
     * COLLISION DETECTION
     */
    checkCollisions() {
        this.collisionPairs = [];
        
        // Get all potential collision pairs from spatial grid
        const potentialPairs = this.spatialGrid.getPotentialCollisions();
        
        for (const [objA, objB] of potentialPairs) {
            if (this.checkCollision(objA, objB)) {
                this.collisionPairs.push([objA, objB]);
                this.resolveCollision(objA, objB);
            }
        }
    }
    
    /**
     * CHECK COLLISION BETWEEN TWO OBJECTS
     */
    checkCollision(objA, objB) {
        // Skip if same object
        if (objA.id === objB.id) return false;
        
        // Basic AABB collision for rectangles
        if (objA.collisionType === COLLISION_TYPES.RECTANGLE && 
            objB.collisionType === COLLISION_TYPES.RECTANGLE) {
            return this.checkAABB(objA, objB);
        }
        
        // Circle collision
        if (objA.collisionType === COLLISION_TYPES.CIRCLE && 
            objB.collisionType === COLLISION_TYPES.CIRCLE) {
            return this.checkCircleCollision(objA, objB);
        }
        
        // Circle vs Rectangle
        if ((objA.collisionType === COLLISION_TYPES.CIRCLE && objB.collisionType === COLLISION_TYPES.RECTANGLE) ||
            (objA.collisionType === COLLISION_TYPES.RECTANGLE && objB.collisionType === COLLISION_TYPES.CIRCLE)) {
            return this.checkCircleRectCollision(objA, objB);
        }
        
        return false;
    }
    
    /**
     * AABB COLLISION DETECTION
     */
    checkAABB(objA, objB) {
        return objA.x < objB.x + objB.width &&
               objA.x + objA.width > objB.x &&
               objA.y < objB.y + objB.height &&
               objA.y + objA.height > objB.y;
    }
    
    /**
     * CIRCLE COLLISION DETECTION
     */
    checkCircleCollision(objA, objB) {
        const radiusA = objA.width / 2;
        const radiusB = objB.width / 2;
        const centerAX = objA.x + radiusA;
        const centerAY = objA.y + radiusA;
        const centerBX = objB.x + radiusB;
        const centerBY = objB.y + radiusB;
        
        const dx = centerAX - centerBX;
        const dy = centerAY - centerBY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        return distance < radiusA + radiusB;
    }
    
    /**
     * CIRCLE vs RECTANGLE COLLISION
     */
    checkCircleRectCollision(objA, objB) {
        // Determine which is circle and which is rectangle
        const circle = objA.collisionType === COLLISION_TYPES.CIRCLE ? objA : objB;
        const rect = objA.collisionType === COLLISION_TYPES.RECTANGLE ? objA : objB;
        
        const radius = circle.width / 2;
        const centerX = circle.x + radius;
        const centerY = circle.y + radius;
        
        // Find closest point on rectangle to circle center
        const closestX = Math.max(rect.x, Math.min(centerX, rect.x + rect.width));
        const closestY = Math.max(rect.y, Math.min(centerY, rect.y + rect.height));
        
        // Calculate distance between circle center and closest point
        const dx = centerX - closestX;
        const dy = centerY - closestY;
        
        return (dx * dx + dy * dy) < (radius * radius);
    }
    
    /**
     * RESOLVE COLLISION
     */
    resolveCollision(objA, objB) {
        // Trigger callbacks
        if (objA.onCollision) {
            objA.onCollision(objB);
        }
        if (objB.onCollision) {
            objB.onCollision(objA);
        }
        
        // Skip physics resolution for triggers
        if (objA.isTrigger || objB.isTrigger) return;
        
        // Skip if both are static
        if (objA.isStatic && objB.isStatic) return;
        
        // Resolve based on collision type
        if (objA.collisionType === COLLISION_TYPES.RECTANGLE && 
            objB.collisionType === COLLISION_TYPES.RECTANGLE) {
            this.resolveAABBCollision(objA, objB);
        }
        // Add more collision resolution types as needed
    }
    
    /**
     * RESOLVE AABB COLLISION
     */
    resolveAABBCollision(objA, objB) {
        // Calculate overlap
        const overlapX = Math.min(objA.x + objA.width - objB.x, objB.x + objB.width - objA.x);
        const overlapY = Math.min(objA.y + objA.height - objB.y, objB.y + objB.height - objA.y);
        
        // Resolve along axis of least penetration
        if (overlapX < overlapY) {
            // Horizontal separation
            if (objA.x < objB.x) {
                objA.x -= overlapX / 2;
                objB.x += overlapX / 2;
            } else {
                objA.x += overlapX / 2;
                objB.x -= overlapX / 2;
            }
            
            // Exchange velocities
            const tempVx = objA.vx;
            objA.vx = objB.vx * objA.bounce;
            objB.vx = tempVx * objB.bounce;
        } else {
            // Vertical separation
            if (objA.y < objB.y) {
                objA.y -= overlapY / 2;
                objB.y += overlapY / 2;
            } else {
                objA.y += overlapY / 2;
                objB.y -= overlapY / 2;
            }
            
            // Exchange velocities
            const tempVy = objA.vy;
            objA.vy = objB.vy * objA.bounce;
            objB.vy = tempVy * objB.bounce;
        }
    }
    
    /**
     * UTILITY METHODS
     */
    getPhysicsObject(id) {
        return this.physicsObjects.get(id);
    }
    
    removePhysicsObject(id) {
        return this.physicsObjects.delete(id);
    }
    
    setWorldBounds(left, top, right, bottom) {
        this.worldBounds = { left, top, right, bottom };
    }
    
    setGravity(gravity) {
        this.gravity = gravity;
    }
    
    /**
     * CLEANUP
     */
    destroy() {
        this.physicsObjects.clear();
        this.collisionPairs = [];
        this.spatialGrid.clear();
        console.log('🧹 Physics system destroyed');
    }
}

/**
 * SPATIAL GRID FOR COLLISION OPTIMIZATION
 */
class SpatialGrid {
    constructor(cellSize) {
        this.cellSize = cellSize;
        this.grid = new Map();
    }
    
    clear() {
        this.grid.clear();
    }
    
    insert(obj) {
        const cells = this.getCells(obj);
        for (const cell of cells) {
            if (!this.grid.has(cell)) {
                this.grid.set(cell, []);
            }
            this.grid.get(cell).push(obj);
        }
    }
    
    getCells(obj) {
        const cells = [];
        const startX = Math.floor(obj.x / this.cellSize);
        const endX = Math.floor((obj.x + obj.width) / this.cellSize);
        const startY = Math.floor(obj.y / this.cellSize);
        const endY = Math.floor((obj.y + obj.height) / this.cellSize);
        
        for (let x = startX; x <= endX; x++) {
            for (let y = startY; y <= endY; y++) {
                cells.push(`${x},${y}`);
            }
        }
        
        return cells;
    }
    
    getPotentialCollisions() {
        const pairs = [];
        const checked = new Set();
        
        for (const [cell, objects] of this.grid) {
            for (let i = 0; i < objects.length; i++) {
                for (let j = i + 1; j < objects.length; j++) {
                    const pairKey = `${objects[i].id}-${objects[j].id}`;
                    const reversePairKey = `${objects[j].id}-${objects[i].id}`;
                    
                    if (!checked.has(pairKey) && !checked.has(reversePairKey)) {
                        pairs.push([objects[i], objects[j]]);
                        checked.add(pairKey);
                    }
                }
            }
        }
        
        return pairs;
    }
}