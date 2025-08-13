// Import dependencies
import { GAME_STATES } from '../utils/constants.js';

// Input state management
export const keys = {
  left: false,
  right: false,
  space: false,
  enter: false,
  escape: false
};

let spacePressed = false;
let enterPressed = false;
let escapePressed = false;

// Input handlers (will be set by game.js)
let handleSpacePress = null;
let handleEnterPress = null;
let handleEscapePress = null;

// Set input handlers
export function setInputHandlers(handlers) {
  handleSpacePress = handlers.handleSpacePress;
  handleEnterPress = handlers.handleEnterPress;
  handleEscapePress = handlers.handleEscapePress;
}

// Initialize input system
export function initInputSystem() {
  document.addEventListener('keydown', (e) => {
    switch(e.key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        keys.left = true;
        e.preventDefault();
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        keys.right = true;
        e.preventDefault();
        break;
      case ' ':
        e.preventDefault();
        if (!spacePressed && handleSpacePress) {
          spacePressed = true;
          handleSpacePress();
        }
        break;
      case 'Enter':
        e.preventDefault();
        if (!enterPressed && handleEnterPress) {
          enterPressed = true;
          handleEnterPress();
        }
        break;
      case 'Escape':
        e.preventDefault();
        if (!escapePressed && handleEscapePress) {
          escapePressed = true;
          handleEscapePress();
        }
        break;
      case 'r':
      case 'R':
        // Quick restart hotkey - handled by game.js
        break;
    }
  });

  document.addEventListener('keyup', (e) => {
    switch(e.key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        keys.left = false;
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        keys.right = false;
        break;
      case ' ':
        spacePressed = false;
        break;
      case 'Enter':
        enterPressed = false;
        break;
      case 'Escape':
        escapePressed = false;
        break;
    }
  });
}