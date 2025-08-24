/**
 * PLAYER.JS - Simple Player Management System
 * Handles player name input and single high score storage
 */

import { PLAYER_CONFIG } from './constants.js';
import { elements, gameState, startNewGame } from './gameState.js';

// ========== PLAYER DATA STORAGE ==========
const STORAGE_KEYS = {
    LAST_PLAYER: 'arkanoid_last_player'  // Only keep last player in localStorage
};

const API_ENDPOINTS = {
    LOAD_HIGH_SCORE: '/api/highscore',
    SAVE_HIGH_SCORE: '/api/highscore'
};

// ========== HIGH SCORE MANAGEMENT ==========
let currentHighScore = 0;
let currentHighScoreName = '';

export async function loadHighScore() {
    try {
        const response = await fetch(API_ENDPOINTS.LOAD_HIGH_SCORE);
        
        if (response.ok) {
            const data = await response.json();
            currentHighScore = data.score || 0;
            currentHighScoreName = data.name || '';
            console.log(`📊 Loaded high score: ${currentHighScoreName} - ${currentHighScore} points`);
        } else {
            console.log('📊 No existing high score found (server response not ok)');
            currentHighScore = 0;
            currentHighScoreName = '';
        }
    } catch (error) {
        console.error('❌ Error loading high score:', error);
        currentHighScore = 0;
        currentHighScoreName = '';
    }
    
    return { score: currentHighScore, name: currentHighScoreName };
}

export async function saveHighScore(playerName, score) {
    try {
        const response = await fetch(API_ENDPOINTS.SAVE_HIGH_SCORE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: playerName,
                score: score,
                date: new Date().toISOString()
            })
        });
        
        if (response.ok) {
            currentHighScore = score;
            currentHighScoreName = playerName;
            console.log(`💾 New high score saved: ${playerName} - ${score} points`);
        } else {
            throw new Error('Failed to save high score to server');
        }
    } catch (error) {
        console.error('❌ Error saving high score:', error);
        // Fallback to localStorage if server fails
        try {
            localStorage.setItem('backup_high_score', score.toString());
            localStorage.setItem('backup_high_score_name', playerName);
            console.log('💾 High score saved to localStorage as backup');
        } catch (backupError) {
            console.error('❌ Backup save also failed:', backupError);
        }
    }
}

export async function checkAndUpdateHighScore(playerName, score) {
    if (score > currentHighScore) {
        await saveHighScore(playerName, score);
        displayHighScore();
        showNewHighScoreMessage();
        return true;
    }
    return false;
}

export function getHighScore() {
    return {
        score: currentHighScore,
        name: currentHighScoreName
    };
}

export function isHighScore(score) {
    return score > currentHighScore;
}

// ========== PLAYER NAME MANAGEMENT ==========
export function loadLastPlayer() {
    try {
        const lastPlayer = localStorage.getItem(STORAGE_KEYS.LAST_PLAYER);
        if (lastPlayer && elements.playerNameInput) {
            elements.playerNameInput.value = lastPlayer;
            console.log('👤 Loaded last player name:', lastPlayer);
        }
    } catch (error) {
        console.error('❌ Error loading last player:', error);
    }
}

export function saveLastPlayer(playerName) {
    try {
        localStorage.setItem(STORAGE_KEYS.LAST_PLAYER, playerName);
        console.log('💾 Saved player name:', playerName);
    } catch (error) {
        console.error('❌ Error saving player name:', error);
    }
}

export function validatePlayerName(name) {
    if (!name || name.trim().length === 0) {
        return { valid: false, error: 'Please enter a player name' };
    }
    
    if (name.length > PLAYER_CONFIG.MAX_NAME_LENGTH) {
        return { 
            valid: false, 
            error: `Name too long (max ${PLAYER_CONFIG.MAX_NAME_LENGTH} characters)` 
        };
    }
    
    // Basic sanitization - remove special characters that might cause issues
    const sanitized = name.trim().replace(/[<>\"'&]/g, '');
    
    return { 
        valid: true, 
        sanitized: sanitized || name.trim() 
    };
}

// ========== UI FUNCTIONS ==========
export function displayHighScore() {
    if (!elements.scoresList) {
        console.warn('⚠️ Scores list element not found');
        return;
    }
    
    if (currentHighScore === 0) {
        elements.scoresList.innerHTML = '<div class="no-scores">No high score yet!</div>';
        return;
    }
    
    elements.scoresList.innerHTML = `
        <div class="high-score-display">
            <div class="high-score-title">🏆 HIGH SCORE</div>
            <div class="high-score-name">${escapeHtml(currentHighScoreName)}</div>
            <div class="high-score-points">${currentHighScore.toLocaleString()}</div>
        </div>
    `;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

export function showNewHighScoreMessage() {
    console.log('🎉 NEW HIGH SCORE!');
    
    // Simple visual feedback
    if (elements.scoresList) {
        elements.scoresList.style.animation = 'pulse 2s ease-in-out';
        setTimeout(() => {
            elements.scoresList.style.animation = '';
        }, 2000);
    }
}

// ========== EVENT HANDLERS ==========
export function handleStartGame() {
    if (!elements.playerNameInput) {
        console.error('❌ Player name input not found');
        return;
    }
    
    const playerName = elements.playerNameInput.value;
    const validation = validatePlayerName(playerName);
    
    if (!validation.valid) {
        alert(validation.error);
        elements.playerNameInput.focus();
        return;
    }
    
    const sanitizedName = validation.sanitized;
    
    // Save player name for next time
    saveLastPlayer(sanitizedName);
    
    // Start the game
    startNewGame(sanitizedName);
    
    console.log(`🎮 Game started for player: ${sanitizedName}`);
}

export async function handleGameEnd() {
    const playerName = gameState.playerName;
    const finalScore = gameState.score;
    
    console.log(`🏁 Game ended: ${playerName} scored ${finalScore} points`);
    
    // Check if it's a new high score
    const isNewHighScore = await checkAndUpdateHighScore(playerName, finalScore);
    
    if (isNewHighScore) {
        console.log('🏆 NEW HIGH SCORE!');
    } else {
        console.log('📊 Not a high score this time');
    }
    
    // Always refresh the high score display
    displayHighScore();
}

// ========== INITIALIZATION ==========
export async function initPlayer() {
    console.log('👤 Initializing player system...');
    
    // Load existing data
    await loadHighScore();  // Now async
    loadLastPlayer();
    
    // Display high score
    displayHighScore();
    
    // Setup event listeners
    if (elements.startGameBtn) {
        elements.startGameBtn.addEventListener('click', handleStartGame);
    }
    
    if (elements.playerNameInput) {
        // Allow Enter key to start game
        elements.playerNameInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                handleStartGame();
            }
        });
        
        // Focus on the input field
        elements.playerNameInput.focus();
    }
    
    console.log('✅ Player system initialized');
}

// ========== UTILITIES ==========
export function clearAllData() {
    try {
        // Clear localStorage backup
        localStorage.removeItem('backup_high_score');
        localStorage.removeItem('backup_high_score_name');
        localStorage.removeItem(STORAGE_KEYS.LAST_PLAYER);
        
        // Reset current values
        currentHighScore = 0;
        currentHighScoreName = '';
        displayHighScore();
        
        // Could also call server endpoint to clear server data
        fetch('/api/clear-highscore', { method: 'DELETE' })
            .then(() => console.log('🗑️ Server high score cleared'))
            .catch(err => console.log('⚠️ Could not clear server data:', err));
            
        console.log('🗑️ All player data cleared');
    } catch (error) {
        console.error('❌ Error clearing data:', error);
    }
}