// Score API and storage management
// Handles communication with backend server for high scores

// Load high scores from server
async function loadHighScores() {
    try {
        const response = await fetch('http://localhost:8080/api/scores');
        const scores = await response.json();
        displayHighScores(scores);
    } catch (error) {
        console.error('Error loading high scores:', error);
        elements.highscoresList.innerHTML = '<div class="error-message">Could not load scores</div>';
    }
}

// Submit player score to server
async function submitScore() {
    if (game.score <= 0) return;
    
    // Format game time as MM:SS string
    const minutes = Math.floor(game.gameTime / 60);
    const seconds = game.gameTime % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    try {
        await fetch('http://localhost:8080/api/scores', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: game.playerName,
                score: game.score,
                time: timeString
            })
        });
    } catch (error) {
        console.error('Error submitting score:', error);
    }
}