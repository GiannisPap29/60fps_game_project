/**
 * GAMECONTROLLER.JS - Game Flow Controller
 * Breaks circular dependency between player.js and game.js
 * Handles the connection between UI interactions and game systems
 */

import { startNewGame } from './gameState.js';
import { validatePlayerName, saveLastPlayer, checkAndUpdateHighScore } from './player.js';
import { startGame as startGameLoop, endGame } from './game.js';
import { elements, gameState } from './gameState.js';

// ========== GAME START CONTROLLER ==========
export async function handleGameStart() {
    console.log('🎮 Game start requested');
    
    if (!elements.playerNameInput) {
        console.error('❌ Player name input not found');
        return false;
    }
    
    const playerName = elements.playerNameInput.value;
    console.log('👤 Player name entered:', playerName);
    
    const validation = validatePlayerName(playerName);
    
    if (!validation.valid) {
        console.error('❌ Name validation failed:', validation.error);
        alert(validation.error);
        elements.playerNameInput.focus();
        return false;
    }
    
    const sanitizedName = validation.sanitized;
    console.log('✅ Name validated, starting game for:', sanitizedName);
    
    try {
        // Save player name for next time
        saveLastPlayer(sanitizedName);
        
        // Set up game state
        const stateSuccess = startNewGame(sanitizedName);
        if (!stateSuccess) {
            throw new Error('Failed to initialize game state');
        }
        
        // Start the actual game loop
        const gameSuccess = await startGameLoop();
        if (!gameSuccess) {
            throw new Error('Failed to start game loop');
        }
        
        console.log('✅ Game started successfully!');
        return true;
        
    } catch (error) {
        console.error('❌ Error starting game:', error);
        
        // Show error and return to menu
        alert('Failed to start game: ' + error.message);
        returnToMenu();
        return false;
    }
}

// ========== GAME END CONTROLLER ==========
export async function handleGameEnd() {
    const playerName = gameState.playerName;
    const finalScore = gameState.score;
    
    console.log(`🏁 Game ended: ${playerName} scored ${finalScore} points`);
    
    try {
        // Check if it's a new high score
        const isNewHighScore = await checkAndUpdateHighScore(playerName, finalScore);
        
        if (isNewHighScore) {
            console.log('🏆 NEW HIGH SCORE!');
        } else {
            console.log('📊 Not a high score this time');
        }
        
    } catch (error) {
        console.error('❌ Error handling game end:', error);
    }
}

// ========== MENU CONTROLLER ==========
function returnToMenu() {
    console.log('🔙 Returning to menu');
    
    // Show menu, hide game
    if (elements.playerSection && elements.gameContainer) {
        elements.playerSection.style.display = 'block';
        elements.gameContainer.style.display = 'none';
    }
    
    // Hide any open dialogs
    if (elements.gameOverMsg) elements.gameOverMsg.style.display = 'none';
    if (elements.pauseMenu) elements.pauseMenu.style.display = 'none';
    if (elements.levelCompleteMsg) elements.levelCompleteMsg.style.display = 'none';
}

// ========== EVENT SETUP ==========
export function setupGameController() {
    console.log('🎮 Setting up game controller...');
    
    // Start game button
    if (elements.startGameBtn) {
        elements.startGameBtn.addEventListener('click', handleGameStart);
        console.log('✅ Start game button connected');
    } else {
        console.error('❌ Start game button not found');
    }
    
    // Enter key in name input
    if (elements.playerNameInput) {
        elements.playerNameInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                handleGameStart();
            }
        });
        
        // Focus on the input field
        elements.playerNameInput.focus();
        console.log('✅ Name input events connected');
    } else {
        console.error('❌ Player name input not found');
    }
}