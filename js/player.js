/**
 * PLAYER.JS - FIXED - API Only When Main Menu Is Visible
 * No automatic loading, only on-demand when menu is shown
 */

import { PLAYER_CONFIG } from './constants.js';
import { elements, gameState, getFormattedGameTime } from './gameState.js';

// ========== API CONFIGURATION ==========
const API_BASE = 'http://localhost:8080/api';

// ========== SUBMISSION GUARD ==========
let scoreSubmissionInProgress = false;
let lastGameSessionId = null;

// ========== INITIALIZATION - NO AUTOMATIC API CALL ==========
export async function initPlayer() {
    console.log('Initializing player system...');
    
    // Reset submission guard for new session
    scoreSubmissionInProgress = false;
    lastGameSessionId = null;
    
    // REMOVED: No automatic API call on init
    // Only setup score submission listener
    setupScoreSubmission();
    
    console.log('Player system initialized (no API call made)');
}

// ========== MANUAL API CALL - ONLY WHEN REQUESTED ==========
export async function loadAndDisplayTop5() {
    console.log('Loading top 5 scores on demand...');
    
    if (!elements.highscoresList) {
        console.warn('Highscores list element not found');
        return;
    }
    
    // Show loading
    elements.highscoresList.innerHTML = '<div class="loading-scores">Loading scores...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/scores`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Cache-Control': 'no-cache'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const scores = await response.json();
        displayTop5Scores(scores || []);
        
        console.log(`Loaded ${scores?.length || 0} top scores`);
        
    } catch (error) {
        console.error('Error loading top 5 scores:', error);
        displayTop5Error(error.message);
    }
}

// ========== DISPLAY FUNCTIONS ==========
function displayTop5Scores(scores) {
    if (!scores || scores.length === 0) {
        elements.highscoresList.innerHTML = `
            <div class="no-scores">
                <p>No scores yet!</p>
                <p>Be the first to play!</p>
            </div>
        `;
        return;
    }
    
    let html = '<div class="top-scores">';
    
    scores.slice(0, 5).forEach((score, index) => {
        const rank = index + 1;
        const medal = getRankMedal(rank);
        
        html += `
            <div class="score-entry ${rank <= 3 ? 'top-three' : ''}">
                <span class="rank">${medal} ${rank}</span>
                <span class="name">${escapeHtml(score.name || 'Anonymous')}</span>
                <span class="score">${(score.score || 0).toLocaleString()}</span>
                <span class="time">${score.time || '00:00'}</span>
            </div>
        `;
    });
    
    html += '</div>';
    elements.highscoresList.innerHTML = html;
}

function displayTop5Error(errorMessage) {
    elements.highscoresList.innerHTML = `
        <div class="error-message">
            <p>Could not load scores</p>
            <p>Server Error: ${escapeHtml(errorMessage)}</p>
            <p><small>Make sure API server is running on port 8080</small></p>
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
let eventListenerAdded = false;

function setupScoreSubmission() {
    // Only add event listener once
    if (eventListenerAdded) {
        console.log('Score submission already set up, skipping...');
        return;
    }
    
    // Listen for game over event
    document.addEventListener('gameOver', handleGameOver);
    eventListenerAdded = true;
    
    console.log('Score submission event listener set up');
}

async function handleGameOver() {
    console.log('Game over event received');
    
    // Prevent any concurrent submissions
    if (scoreSubmissionInProgress) {
        console.log('Score submission already in progress, ignoring duplicate event');
        return;
    }
    
    // Validate game state
    if (!gameState) {
        console.error('Game state not available for score submission');
        return;
    }
    
    const playerName = gameState.playerName || 'Anonymous';
    const finalScore = gameState.score || 0;
    const gameTime = getFormattedGameTime ? getFormattedGameTime() : '00:00';
    
    // Create unique identifier for this game session
    const currentSessionId = `${playerName}-${finalScore}-${gameTime}-${Date.now()}`;
    
    // Check if this exact session was already processed
    if (lastGameSessionId === currentSessionId) {
        console.log('Identical game session already processed, skipping...');
        return;
    }
    
    console.log('Processing score submission:');
    console.log('  - Player name:', playerName);
    console.log('  - Final score:', finalScore);
    console.log('  - Game time:', gameTime);
    console.log('  - Session ID:', currentSessionId);
    
    // Don't submit zero scores or invalid data
    if (finalScore <= 0) {
        console.log('Zero score - not submitting to leaderboard');
        lastGameSessionId = currentSessionId;
        return;
    }
    
    if (!playerName || playerName.trim().length === 0) {
        console.log('Invalid player name - not submitting to leaderboard');
        lastGameSessionId = currentSessionId;
        return;
    }
    
    try {
        // Set submission guard FIRST
        scoreSubmissionInProgress = true;
        lastGameSessionId = currentSessionId;
        
        console.log('Submitting score to API...');
        
        // Submit score to API
        await submitScore(playerName, finalScore, gameTime);
        
        console.log('Score submitted successfully, refreshing leaderboard...');
        
        // Refresh leaderboard after successful submission
        await loadAndDisplayTop5();
        
        console.log('Score submission process completed successfully');
        
    } catch (error) {
        console.error('Score submission failed:', error);
        // Reset on failure so user could potentially try again
        lastGameSessionId = null;
    } finally {
        // Always reset the progress flag
        scoreSubmissionInProgress = false;
    }
}

async function submitScore(playerName, score, time) {
    console.log(`Submitting score: ${playerName} - ${score} points (${time})`);
    
    // Validate inputs before submission
    if (!playerName || playerName.trim().length === 0) {
        throw new Error('Player name is required');
    }
    
    if (score <= 0 || !Number.isInteger(score)) {
        throw new Error('Invalid score value');
    }
    
    if (!time || !/^\d{2}:\d{2}$/.test(time)) {
        throw new Error('Invalid time format');
    }
    
    const requestData = {
        name: playerName.trim().substring(0, 20),
        score: Math.floor(score),
        time: time
    };
    
    const response = await fetch(`${API_BASE}/scores`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
        body: JSON.stringify(requestData)
    });
    
    if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        throw new Error(`Failed to submit score (${response.status}): ${errorText}`);
    }
    
    const result = await response.json();
    console.log('Score submitted:', result);
    
    return result;
}

// ========== PLAYER NAME VALIDATION ==========
export function validatePlayerName(name) {
    if (!name || typeof name !== 'string') {
        return { valid: false, error: 'Please enter a player name' };
    }
    
    const trimmed = name.trim();
    
    if (trimmed.length === 0) {
        return { valid: false, error: 'Please enter a player name' };
    }
    
    if (trimmed.length > PLAYER_CONFIG.MAX_NAME_LENGTH) {
        return { 
            valid: false, 
            error: `Name too long (max ${PLAYER_CONFIG.MAX_NAME_LENGTH} characters)` 
        };
    }
    
    const sanitized = trimmed.replace(/[<>"'&]/g, '');
    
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
    if (!text || typeof text !== 'string') return '';
    
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ========== RESET SUBMISSION GUARD ==========
export function resetScoreSubmission() {
    console.log('Resetting score submission guard for new game');
    scoreSubmissionInProgress = false;
    lastGameSessionId = null;
}

// ========== DEBUG HELPERS ==========
export function getPlayerDebugInfo() {
    return {
        gameState: {
            playerName: gameState?.playerName,
            score: gameState?.score,
            lives: gameState?.lives,
            gameDuration: gameState?.gameDuration
        },
        apiBase: API_BASE,
        scoreSubmissionInProgress,
        lastGameSessionId,
        eventListenerAdded,
        elements: {
            highscoresList: !!elements.highscoresList,
            playerNameInput: !!elements.playerNameInput
        }
    };
}