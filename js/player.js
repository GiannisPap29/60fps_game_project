/**
 * PLAYER.JS - Leaderboard Management System
 * Complete rewrite for new leaderboard API
 */

import { PLAYER_CONFIG } from './constants.js';
import { elements, gameState } from './gameState.js';

// ========== API ENDPOINTS ==========
const API_ENDPOINTS = {
    SCORES: '/api/scores',
    PLAYER_STATS: '/api/player-stats'
};

// ========== LEADERBOARD STATE ==========
let currentLeaderboard = {
    scores: [],
    page: 1,
    totalPages: 1,
    total: 0
};

let lastSubmittedScore = null; // Track last submitted score for highlighting

// ========== INITIALIZATION ==========
export async function initPlayer() {
    console.log('👤 Initializing leaderboard system...');
    
    // Load and display top 5 scores on main menu
    await loadAndDisplayTop5();
    
    // Setup event listeners for modals
    setupModalEventListeners();
    
    console.log('✅ Leaderboard system initialized');
}

// ========== TOP 5 SCORES DISPLAY (Main Menu) ==========
export async function loadAndDisplayTop5() {
    console.log('📊 Loading top 5 scores for main menu...');
    
    try {
        const response = await fetch(`${API_ENDPOINTS.SCORES}?page=1`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        displayTop5Scores(data.scores);
        
        console.log(`✅ Loaded ${data.scores.length} scores for display`);
        
    } catch (error) {
        console.error('❌ Error loading top 5 scores:', error);
        displayTop5Error();
    }
}

function displayTop5Scores(scores) {
    if (!elements.highscoresList) {
        console.warn('⚠️ Highscores list element not found');
        return;
    }
    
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
    
    scores.slice(0, 5).forEach((score, index) => {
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
    if (elements.highscoresList) {
        elements.highscoresList.innerHTML = `
            <div class="error-message">
                <p>❌ Could not load scores</p>
                <p>Please try again later</p>
            </div>
        `;
    }
}

function getRankMedal(rank) {
    switch (rank) {
        case 1: return '🏆';
        case 2: return '🏅'; 
        case 3: return '🥈';
        default: return '🥉';
    }
}

// ========== SCORE SUBMISSION ==========
export async function submitScore(playerName, score, time) {
    console.log(`📤 Submitting score: ${playerName} - ${score} points (${time})`);
    
    const validation = validatePlayerName(playerName);
    if (!validation.valid) {
        throw new Error(validation.error);
    }
    
    const sanitizedName = validation.sanitized;
    
    try {
        const response = await fetch(API_ENDPOINTS.SCORES, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: sanitizedName,
                score: score,
                time: time
            })
        });
        
        if (!response.ok) {
            throw new Error(`Failed to submit score: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('✅ Score submitted successfully:', result);
        
        // Store for highlighting in leaderboard
        lastSubmittedScore = {
            name: sanitizedName,
            score: score,
            time: time
        };
        
        return true;
        
    } catch (error) {
        console.error('❌ Error submitting score:', error);
        throw error;
    }
}

// ========== PLAYER STATS ==========
export async function getPlayerStats(playerName, score) {
    console.log(`📈 Getting player stats: ${playerName} - ${score} points`);
    
    try {
        const response = await fetch(`${API_ENDPOINTS.PLAYER_STATS}/${encodeURIComponent(playerName)}/${score}`);
        
        if (!response.ok) {
            throw new Error(`Failed to get player stats: ${response.status}`);
        }
        
        const stats = await response.json();
        console.log(`✅ Player stats: Rank ${stats.rank}, ${stats.percentile.toFixed(1)}% percentile`);
        
        return stats;
        
    } catch (error) {
        console.error('❌ Error getting player stats:', error);
        throw error;
    }
}

// ========== LEADERBOARD DISPLAY ==========
export async function loadAndDisplayLeaderboard(page = 1) {
    console.log(`📊 Loading leaderboard page ${page}...`);
    
    try {
        const response = await fetch(`${API_ENDPOINTS.SCORES}?page=${page}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        currentLeaderboard = data;
        
        displayLeaderboardTable(data);
        updatePaginationControls(data);
        
        console.log(`✅ Loaded leaderboard page ${page}/${data.totalPages}`);
        
    } catch (error) {
        console.error('❌ Error loading leaderboard:', error);
        displayLeaderboardError();
    }
}

function displayLeaderboardTable(data) {
    if (!elements.leaderboardBody) {
        console.warn('⚠️ Leaderboard body element not found');
        return;
    }
    
    if (!data.scores || data.scores.length === 0) {
        elements.leaderboardBody.innerHTML = `
            <tr>
                <td colspan="4" class="no-data">No scores available</td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    
    data.scores.forEach((score) => {
        const isPlayerScore = lastSubmittedScore && 
                            score.name === lastSubmittedScore.name && 
                            score.score === lastSubmittedScore.score &&
                            score.time === lastSubmittedScore.time;
        
        const rank = getRankDisplay(score.rank);
        const rowClass = isPlayerScore ? 'player-score' : '';
        
        html += `
            <tr class="${rowClass}">
                <td class="rank-cell">${rank}</td>
                <td class="name-cell">${escapeHtml(score.name)}</td>
                <td class="score-cell">${score.score.toLocaleString()}</td>
                <td class="time-cell">${score.time}</td>
            </tr>
        `;
    });
    
    elements.leaderboardBody.innerHTML = html;
}

function getRankDisplay(rank) {
    const suffix = getRankSuffix(rank);
    const medal = getRankMedal(rank);
    return `${medal} ${rank}${suffix}`;
}

function getRankSuffix(rank) {
    if (rank >= 11 && rank <= 13) return 'th';
    switch (rank % 10) {
        case 1: return 'st';
        case 2: return 'nd';  
        case 3: return 'rd';
        default: return 'th';
    }
}

function updatePaginationControls(data) {
    if (!elements.pageInfo || !elements.prevPageBtn || !elements.nextPageBtn) {
        return;
    }
    
    // Update page info
    elements.pageInfo.textContent = `Page ${data.page}/${data.totalPages}`;
    
    // Update button states
    elements.prevPageBtn.disabled = data.page <= 1;
    elements.nextPageBtn.disabled = data.page >= data.totalPages;
    
    console.log(`📄 Pagination: Page ${data.page}/${data.totalPages}`);
}

function displayLeaderboardError() {
    if (elements.leaderboardBody) {
        elements.leaderboardBody.innerHTML = `
            <tr>
                <td colspan="4" class="error-cell">❌ Error loading leaderboard</td>
            </tr>
        `;
    }
}

// ========== PLAYER STATS DISPLAY ==========
export function displayPlayerStats(stats) {
    if (!elements.playerStatsDisplay || !elements.congratsText) {
        console.warn('⚠️ Player stats display elements not found');
        return;
    }
    
    const percentile = stats.percentile.toFixed(1);
    const rank = stats.rank;
    const rankSuffix = getRankSuffix(rank);
    
    // Create congratulations message
    const message = `Congrats ${escapeHtml(gameState.playerName)}, you are in the top ${percentile}%, on the ${rank}${rankSuffix} position.`;
    
    elements.congratsText.textContent = message;
    elements.playerStatsDisplay.style.display = 'block';
    
    console.log(`🎉 Displaying player stats: ${message}`);
}

// ========== MODAL EVENT LISTENERS ==========
function setupModalEventListeners() {
    console.log('🔗 Setting up modal event listeners...');
    
    // Score submission modal
    if (elements.submitScoreBtn) {
        elements.submitScoreBtn.addEventListener('click', handleScoreSubmission);
    }
    
    if (elements.playerNameInput) {
        elements.playerNameInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                handleScoreSubmission();
            }
        });
    }
    
    // Leaderboard modal
    if (elements.prevPageBtn) {
        elements.prevPageBtn.addEventListener('click', () => {
            if (currentLeaderboard.page > 1) {
                loadAndDisplayLeaderboard(currentLeaderboard.page - 1);
            }
        });
    }
    
    if (elements.nextPageBtn) {
        elements.nextPageBtn.addEventListener('click', () => {
            if (currentLeaderboard.page < currentLeaderboard.totalPages) {
                loadAndDisplayLeaderboard(currentLeaderboard.page + 1);
            }
        });
    }
    
    if (elements.playAgainBtn) {
        elements.playAgainBtn.addEventListener('click', handlePlayAgain);
    }
    
    if (elements.backToMenuBtn) {
        elements.backToMenuBtn.addEventListener('click', handleBackToMenu);
    }
    
    console.log('✅ Modal event listeners set up');
}

// ========== EVENT HANDLERS ==========
async function handleScoreSubmission() {
    console.log('📝 Handling score submission...');
    
    if (!elements.playerNameInput) {
        console.error('❌ Player name input not found');
        return;
    }
    
    const playerName = elements.playerNameInput.value.trim();
    const finalScore = gameState.score;
    const gameTime = gameState.getFormattedGameTime ? gameState.getFormattedGameTime() : '00:00';
    
    if (!playerName) {
        alert('Please enter your name!');
        elements.playerNameInput.focus();
        return;
    }
    
    // Disable submit button to prevent double submission
    elements.submitScoreBtn.disabled = true;
    elements.submitScoreBtn.textContent = 'Submitting...';
    
    try {
        // Submit the score
        await submitScore(playerName, finalScore, gameTime);
        
        // Get player stats
        const stats = await getPlayerStats(playerName, finalScore);
        
        // Hide score submission modal
        elements.scoreSubmissionModal.style.display = 'none';
        
        // Show leaderboard with player stats
        await showLeaderboardWithStats(stats);
        
        // Update top 5 display for next time
        await loadAndDisplayTop5();
        
    } catch (error) {
        console.error('❌ Score submission failed:', error);
        alert('Failed to submit score: ' + error.message);
        
        // Re-enable submit button
        elements.submitScoreBtn.disabled = false;
        elements.submitScoreBtn.textContent = 'Submit Score';
    }
}

async function showLeaderboardWithStats(stats) {
    console.log('🏆 Showing leaderboard with player stats...');
    
    // Display player stats
    displayPlayerStats(stats);
    
    // Load and display leaderboard (find the page with player's score)
    const playerPage = Math.ceil(stats.rank / 5); // 5 scores per page
    await loadAndDisplayLeaderboard(playerPage);
    
    // Show leaderboard modal
    if (elements.leaderboardModal) {
        elements.leaderboardModal.style.display = 'flex';
    }
}

function handlePlayAgain() {
    console.log('🔄 Player wants to play again');
    
    // Hide leaderboard modal
    if (elements.leaderboardModal) {
        elements.leaderboardModal.style.display = 'none';
    }
    
    // Clear last submitted score
    lastSubmittedScore = null;
    
    // Trigger new game start
    // This will be handled by gameController.js
    const event = new CustomEvent('playAgain');
    document.dispatchEvent(event);
}

function handleBackToMenu() {
    console.log('🏠 Player returning to menu');
    
    // Hide leaderboard modal
    if (elements.leaderboardModal) {
        elements.leaderboardModal.style.display = 'none';
    }
    
    // Clear last submitted score
    lastSubmittedScore = null;
    
    // Trigger return to menu
    // This will be handled by gameController.js
    const event = new CustomEvent('backToMenu');
    document.dispatchEvent(event);
}

// ========== VALIDATION ==========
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
