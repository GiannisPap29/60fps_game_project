/**
 * PLAYER.JS - Simple Leaderboard System (FIXED)
 * Clean integration with simple Go API
 */

import { PLAYER_CONFIG } from './constants.js';
import { elements, gameState, getFormattedGameTime } from './gameState.js';

// ========== API CONFIGURATION ==========
const API_BASE = 'http://localhost:8080/api';

// ========== INITIALIZATION ==========
export async function initPlayer() {
    console.log('👤 Initializing player system...');
    
    // Load and display top 5 scores
    await loadAndDisplayTop5();
    
    // Setup score submission (when game ends)
    setupScoreSubmission();
    
    console.log('✅ Player system initialized');
}

// ========== TOP 5 SCORES DISPLAY ==========
export async function loadAndDisplayTop5() {
    console.log('📊 Loading top 5 scores...');
    
    if (!elements.highscoresList) {
        console.warn('⚠️ Highscores list element not found');
        return;
    }
    
    // Show loading
    elements.highscoresList.innerHTML = '<div class="loading-scores">Loading scores...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/scores`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const scores = await response.json();
        displayTop5Scores(scores);
        
        console.log(`✅ Loaded ${scores.length} top scores`);
        
    } catch (error) {
        console.error('❌ Error loading top 5 scores:', error);
        displayTop5Error();
    }
}

function displayTop5Scores(scores) {
    if (!scores || scores.length === 0) {
        elements.highscoresList.innerHTML = `
            <div class="no-scores">
                <p>🎯 No scores yet!</p>
                <p>Be the first to play!</p>
            </div>
        `;
        return;
    }
    
    let html = '<div class="top-scores">';
    
    scores.forEach((score, index) => {
        const rank = index + 1;
        const medal = getRankMedal(rank);
        
        html += `
            <div class="score-entry ${rank <= 3 ? 'top-three' : ''}">
                <span class="rank">${medal} ${rank}</span>
                <span class="name">${escapeHtml(score.name)}</span>
                <span class="score">${score.score.toLocaleString()}</span>
                <span class="time">${score.time}</span>
            </div>
        `;
    });
    
    html += '</div>';
    elements.highscoresList.innerHTML = html;
}

function displayTop5Error() {
    elements.highscoresList.innerHTML = `
        <div class="error-message">
            <p>❌ Could not load scores</p>
            <p>Make sure API server is running</p>
        </div>
    `;
}

function getRankMedal(rank) {
    switch (rank) {
        case 1: return '🏆';
        case 2: return '🥈'; 
        case 3: return '🥉';
        default: return '🏅';
    }
}

// ========== SCORE SUBMISSION ==========
function setupScoreSubmission() {
    // Listen for game over event
    document.addEventListener('gameOver', handleGameOver);
}

async function handleGameOver() {
    console.log('🎮 Game over - preparing score submission...');
    
    const playerName = gameState.playerName || 'Anonymous';
    const finalScore = gameState.score;
    const gameTime = getFormattedGameTime ? getFormattedGameTime() : '00:00';
    
    console.log('📝 Score submission data:');
    console.log('  - Player name:', playerName);
    console.log('  - Final score:', finalScore);
    console.log('  - Game time:', gameTime);
    console.log('  - gameState.playerName:', gameState.playerName);
    
    try {
        // Submit score to API
        await submitScore(playerName, finalScore, gameTime);
        
        // Refresh top 5 display
        await loadAndDisplayTop5();
        
        console.log('✅ Score submitted successfully');
        
    } catch (error) {
        console.error('❌ Score submission failed:', error);
    }
}

async function submitScore(playerName, score, time) {
    console.log(`📤 Submitting score: ${playerName} - ${score} points (${time})`);
    
    const response = await fetch(`${API_BASE}/scores`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            name: playerName,
            score: score,
            time: time
        })
    });
    
    if (!response.ok) {
        throw new Error(`Failed to submit score: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('✅ Score submitted:', result);
}

// ========== PLAYER NAME VALIDATION ==========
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
    
    // Basic sanitization
    const sanitized = name.trim().replace(/[<>"'&]/g, '');
    
    if (sanitized.length === 0) {
        return { valid: false, error: 'Name contains only invalid characters' };
    }
    
    return { 
        valid: true, 
        sanitized: sanitized 
    };
}

// ========== UTILITIES ==========
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ========== TRIGGER SCORE SUBMISSION FROM GAME ==========
export function triggerScoreSubmission() {
    // This function will be called when the game ends
    const event = new CustomEvent('gameOver');
    document.dispatchEvent(event);
}