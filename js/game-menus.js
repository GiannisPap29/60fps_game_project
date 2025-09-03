// All menu systems and UI navigation
// Handles main menu, pause menu, game over, and scenario screens

// Start a new game from main menu
function startGame() {
    const playerName = elements.playerNameInput.value.trim();
    if (!playerName) {
        alert('Please enter your name!');
        return;
    }
    
    // Initialize game state
    game.playerName = playerName;
    game.score = 0;
    game.lives = 3;
    game.level = 1;
    resetTimer();  // Reset timer to 0
    startTimer();  // Start the 1-second interval
    
    // Reset HUD cache and mark for updates
    hudCache.score = -1;
    hudCache.lives = -1;
    hudCache.level = -1;
    hudCache.gameTime = -1;
    markHudForUpdate('score');
    markHudForUpdate('lives');
    markHudForUpdate('level');
    
    // Update UI and show game
    elements.playername.textContent = `Player: ${playerName}`;
    elements.playerSection.style.display = 'none';
    elements.gameContainer.style.display = 'block';
    
    // Start with level scenario
    showScenario(1);
}

// Show main menu screen
function showMainMenu() {
    game.state = STATES.MENU;
    
    
    // Show menu elements and hide game elements
    elements.playerSection.style.display = 'block';
    elements.gameContainer.style.display = 'none';
    elements.scenarioPopup.style.display = 'none';
    elements.levelComplete.style.display = 'none';
    elements.gameOver.style.display = 'none';
    elements.pauseMenu.style.display = 'none';
    
    // Clear any pending brick removals
    bricksToRemove.length = 0;
    
    // Load and display high scores
    loadHighScores();
}

// Show level scenario popup
function showScenario(levelNumber) {
    const story = getLevelStory(levelNumber);
    if (story) {
        game.state = STATES.SCENARIO;
        elements.scenarioTitle.textContent = story.title;
        elements.scenarioText.innerHTML = `<p>${story.text.replace(/\n\n/g, '</p><p>')}</p>`;
        elements.gameContainer.style.display = 'block';
        elements.scenarioPopup.style.display = 'block';
    } else {
        // No scenario available start level directly
        startLevel(levelNumber);
    }
}

// Hide scenario and start level
function hideScenario() {
    elements.scenarioPopup.style.display = 'none';
    
    // Load level data and initialize bricks
    const levelResult = loadLevel(game.level);
    if (levelResult) {
        game.bricks = levelResult.bricks;
        game.activeBricks = levelResult.activeBricks;
        rebuildActiveBricksList();
    }
    
    // Reset ball and start gameplay
    resetBall();
    game.state = STATES.PLAYING;
    startGameLoop();
}

// Start level without scenario
function startLevel(levelNumber) {
    // Load level data and initialize bricks
    const levelResult = loadLevel(levelNumber);
    if (levelResult) {
        game.bricks = levelResult.bricks;
        game.activeBricks = levelResult.activeBricks;
        rebuildActiveBricksList();
    }
    
    // Reset ball and start gameplay
    resetBall();
    game.state = STATES.PLAYING;
    startGameLoop();
}

// Pause game and show pause menu
function pauseGame() {
    pauseTimer();  // Stop the timer
    game.state = STATES.PAUSED;
    game.selectedOption = 0; // Start with resume option
    updatePauseMenuSelection();
    elements.pauseMenu.style.display = 'block';
}

// Resume game from pause
function resumeGame() {
    startTimer();  // Resume the timer
    game.state = STATES.PLAYING;
    elements.pauseMenu.style.display = 'none';
}

// Restart game from level 1 with same player name
function restartGame() {
    // Reset game state but keep player name
    game.score = 0;
    game.lives = 3;
    game.level = 1;
    resetTimer();  // Reset timer but don't start yet (scenario will start it)
    
    // Reset HUD cache and mark for updates
    hudCache.score = -1;
    hudCache.lives = -1;
    hudCache.level = -1;
    hudCache.gameTime = -1;
    markHudForUpdate('score');
    markHudForUpdate('lives');
    markHudForUpdate('level');
    markHudForUpdate('gameTime');
    
    // Hide pause menu and start from level 1
    elements.pauseMenu.style.display = 'none';
    showScenario(1);
}

// Navigate pause menu options
function navigatePauseMenu(direction) {
    if (direction === 'ArrowLeft') {
        game.selectedOption = Math.max(0, game.selectedOption - 1);
    } else if (direction === 'ArrowRight') {
        game.selectedOption = Math.min(2, game.selectedOption + 1); // 3 options: 0, 1, 2
    }
    updatePauseMenuSelection();
}

// Update visual selection in pause menu
function updatePauseMenuSelection() {
    const resumeBtn = document.getElementById('resumeBtn');
    const restartBtn = document.getElementById('restartBtn');
    const pauseQuitBtn = document.getElementById('pauseQuitBtn');
    
    // Clear all selections
    resumeBtn.classList.remove('selected');
    restartBtn.classList.remove('selected');
    pauseQuitBtn.classList.remove('selected');
    
    // Apply selection to current option
    if (game.selectedOption === 0) {
        resumeBtn.classList.add('selected');
    } else if (game.selectedOption === 1) {
        restartBtn.classList.add('selected');
    } else {
        pauseQuitBtn.classList.add('selected');
    }
}

// Execute selected pause menu option
function selectPauseOption() {
    if (game.selectedOption === 0) {
        resumeGame();
    } else if (game.selectedOption === 1) {
        restartGame();
    } else {
        showMainMenu();
    }
}

// Navigate game over menu options
function navigateGameOverMenu(direction) {
    if (direction === 'ArrowLeft') {
        game.selectedOption = Math.max(0, game.selectedOption - 1);
    } else if (direction === 'ArrowRight') {
        game.selectedOption = Math.min(1, game.selectedOption + 1); // 2 options: 0, 1
    }
    updateGameOverMenuSelection();
}

// Update visual selection in game over menu
function updateGameOverMenuSelection() {
    const playAgainBtn = document.getElementById('playAgainBtn');
    const quitToMenuBtn = document.getElementById('quitToMenuBtn');
    
    // Clear all selections
    playAgainBtn.classList.remove('selected');
    quitToMenuBtn.classList.remove('selected');
    
    // Apply selection to current option
    if (game.selectedOption === 0) {
        playAgainBtn.classList.add('selected');
    } else {
        quitToMenuBtn.classList.add('selected');
    }
}

// Execute selected game over menu option
function selectGameOverOption() {
    if (game.selectedOption === 0) {
        startGame();
    } else {
        showMainMenu();
    }
}

// Handle level completion
function levelComplete() {
    game.state = STATES.LEVEL_COMPLETE;
    game.score += 500; // Level completion bonus
    markHudForUpdate('score');
    elements.levelComplete.style.display = 'block';
}

// Advance to next level
function nextLevel() {
    game.level++;
    markHudForUpdate('level');
    elements.levelComplete.style.display = 'none';
    
    // Check if all levels completed
    if (game.level > 5) {
        gameOver();
        return;
    }
    
    // Show next level scenario
    showScenario(game.level);
}

// Handle game over state - KEEP 60fps loop running
function gameOver() {
    pauseTimer();  // Stop the timer
    game.state = STATES.GAME_OVER;
    game.selectedOption = 0; // Start with play again option
    
    // KEEP 60fps loop running for smooth menu animations
    // Don't stop the game loop - just change state
    
    // Submit final score
    submitScore();
    
    // Show game over screen with final score
    elements.gameOver.style.display = 'block';
    document.getElementById('finalScore').textContent = game.score;
    updateGameOverMenuSelection();
}