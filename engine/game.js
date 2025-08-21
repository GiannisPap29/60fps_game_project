/**
 * EXAMPLE GAME - Shows how to use the Game Engine
 */

import { GameEngine } from './engine/core.js';
import { INPUT_KEYS, COLLISION_TYPES, GAME_STATES } from './engine/constants.js';

class ExampleGame {
    constructor() {
        // Create engine instance
        this.engine = new GameEngine({
            containerId: 'gameContainer',
            width: 800,
            height: 600,
            backgroundColor: '#222'
        });
        
        // Game-specific state
        this.gameObjects = {
            player: null,
            enemies: [],
            collectibles: []
        };
        
        this.score = 0;
        this.level = 1;
        
        // Set up engine callbacks
        this.engine.setCallbacks({
            init: this.initGame.bind(this),
            update: this.updateGame.bind(this),
            render: this.renderGame.bind(this),
            onStateChange: this.onStateChange.bind(this)
        });
        
        // Listen to engine events
        this.engine.on('engine:performance', this.onPerformanceUpdate.bind(this));
    }
    
    /**
     * INITIALIZE GAME
     */
    initGame() {
        console.log('🎮 Initializing Example Game...');
        
        // Get systems
        this.input = this.engine.getSystem('input');
        this.renderer = this.engine.getSystem('renderer');
        this.physics = this.engine.getSystem('physics');
        this.audio = this.engine.getSystem('audio');
        
        // Set up physics world
        this.physics.setWorldBounds(0, 0, 800, 600);
        
        // Create player
        this.createPlayer();
        
        // Create some enemies
        this.createEnemies();
        
        // Create collectibles
        this.createCollectibles();
        
        // Set up input handlers
        this.setupInputHandlers();
        
        console.log('✅ Example Game initialized');
    }
    
    /**
     * CREATE PLAYER
     */
    createPlayer() {
        // Create visual representation
        this.gameObjects.player = this.renderer.createGameObject('player', {
            x: 400,
            y: 300,
            width: 32,
            height: 32,
            className: 'player',
            style: {
                backgroundColor: '#00ff00',
                borderRadius: '50%'
            }
        });
        
        // Create physics body
        this.physics.createPhysicsObject('player', {
            x: 400,
            y: 300,
            width: 32,
            height: 32,
            collisionType: COLLISION_TYPES.CIRCLE,
            friction: 0.9,
            onCollision: this.onPlayerCollision.bind(this)
        });
    }
    
    /**
     * CREATE ENEMIES
     */
    createEnemies() {
        for (let i = 0; i < 5; i++) {
            const x = Math.random() * 700 + 50;
            const y = Math.random() * 500 + 50;
            const id = `enemy_${i}`;
            
            // Visual
            this.gameObjects.enemies.push(
                this.renderer.createGameObject(id, {
                    x, y,
                    width: 24,
                    height: 24,
                    className: 'enemy',
                    style: {
                        backgroundColor: '#ff4444',
                        borderRadius: '4px'
                    }
                })
            );
            
            // Physics
            this.physics.createPhysicsObject(id, {
                x, y,
                width: 24,
                height: 24,
                vx: (Math.random() - 0.5) * 200,
                vy: (Math.random() - 0.5) * 200,
                collisionType: COLLISION_TYPES.RECTANGLE,
                bounce: 1.0,
                friction: 1.0,
                gravity: false
            });
        }
    }
    
    /**
     * CREATE COLLECTIBLES
     */
    createCollectibles() {
        for (let i = 0; i < 10; i++) {
            const x = Math.random() * 760 + 20;
            const y = Math.random() * 560 + 20;
            const id = `collectible_${i}`;
            
            // Visual
            this.gameObjects.collectibles.push(
                this.renderer.createGameObject(id, {
                    x, y,
                    width: 16,
                    height: 16,
                    className: 'collectible',
                    style: {
                        backgroundColor: '#ffff00',
                        borderRadius: '50%',
                        boxShadow: '0 0 10px #ffff00'
                    }
                })
            );
            
            // Physics (trigger only)
            this.physics.createPhysicsObject(id, {
                x, y,
                width: 16,
                height: 16,
                collisionType: COLLISION_TYPES.CIRCLE,
                isStatic: true,
                isTrigger: true,
                onCollision: this.onCollectibleCollision.bind(this)
            });
        }
    }
    
    /**
     * SET UP INPUT HANDLERS
     */
    setupInputHandlers() {
        // Handle pause
        this.input.on('keyDown', (key) => {
            if (key === INPUT_KEYS.SPACE) {
                if (this.engine.getState() === GAME_STATES.PLAYING) {
                    this.engine.pause();
                } else if (this.engine.getState() === GAME_STATES.PAUSED) {
                    this.engine.resume();
                }
            }
        });
    }
    
    /**
     * UPDATE GAME LOGIC
     */
    updateGame(deltaTime) {
        this.updatePlayer(deltaTime);
        this.syncPhysicsToVisuals();
    }
    
    /**
     * UPDATE PLAYER
     */
    updatePlayer(deltaTime) {
        const player = this.physics.getPhysicsObject('player');
        if (!player) return;
        
        const speed = 300; // pixels per second
        const dt = deltaTime / 1000;
        
        // Handle input
        let vx = 0;
        let vy = 0;
        
        if (this.input.isKeyDown(INPUT_KEYS.ARROW_LEFT) || this.input.isKeyDown(INPUT_KEYS.KEY_A)) {
            vx = -speed;
        }
        if (this.input.isKeyDown(INPUT_KEYS.ARROW_RIGHT) || this.input.isKeyDown(INPUT_KEYS.KEY_D)) {
            vx = speed;
        }
        if (this.input.isKeyDown(INPUT_KEYS.ARROW_UP) || this.input.isKeyDown(INPUT_KEYS.KEY_W)) {
            vy = -speed;
        }
        if (this.input.isKeyDown(INPUT_KEYS.ARROW_DOWN) || this.input.isKeyDown(INPUT_KEYS.KEY_S)) {
            vy = speed;
        }
        
        // Apply movement
        player.vx = vx;
        player.vy = vy;
    }
    
    /**
     * SYNC PHYSICS TO VISUALS
     */
    syncPhysicsToVisuals() {
        // Sync all physics objects to their visual representations
        for (const [id, physicsObj] of this.physics.physicsObjects) {
            this.renderer.updateGameObject(id, {
                x: physicsObj.x,
                y: physicsObj.y
            });
        }
    }
    
    /**
     * RENDER GAME
     */
    renderGame() {
        // Game-specific rendering (if needed)
        // Most rendering is handled automatically by the engine
    }
    
    /**
     * COLLISION HANDLERS
     */
    onPlayerCollision(otherObject) {
        console.log('Player collided with:', otherObject.id);
        
        if (otherObject.id.startsWith('enemy')) {
            // Handle player-enemy collision
            console.log('Player hit enemy!');
        }
    }
    
    onCollectibleCollision(otherObject) {
        if (otherObject.id === 'player') {
            // Collect the item
            const collectibleId = this.id; // 'this' refers to the collectible
            
            // Remove from renderer
            this.renderer.removeGameObject(collectibleId);
            
            // Remove from physics
            this.physics.removePhysicsObject(collectibleId);
            
            // Update score
            this.score += 10;
            
            console.log('Collectible collected! Score:', this.score);
        }
    }
    
    /**
     * STATE CHANGE HANDLER
     */
    onStateChange(newState, oldState) {
        console.log(`Game state changed: ${oldState} -> ${newState}`);
        
        if (newState === GAME_STATES.PAUSED) {
            // Show pause overlay
        } else if (newState === GAME_STATES.PLAYING && oldState === GAME_STATES.PAUSED) {
            // Hide pause overlay
        }
    }
    
    /**
     * PERFORMANCE UPDATE HANDLER
     */
    onPerformanceUpdate(stats) {
        // Log performance warnings
        if (stats.fps < 50) {
            console.warn('Low FPS detected:', stats.fps);
        }
    }
    
    /**
     * START GAME
     */
    start() {
        this.engine.start();
    }
    
    /**
     * STOP GAME
     */
    stop() {
        this.engine.stop();
    }
}

// Usage Example:
/*
// HTML:
// <div id="gameContainer"></div>

// JavaScript:
const game = new ExampleGame();
game.start();
*/

export { ExampleGame };