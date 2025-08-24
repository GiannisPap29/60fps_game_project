package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strings"
)

// ========== SCORE FILE OPERATIONS ==========

func loadScores() ([]ScoreEntry, error) {
	if _, err := os.Stat(SCORES_FILE); os.IsNotExist(err) {
		return []ScoreEntry{}, nil
	}

	data, err := os.ReadFile(SCORES_FILE)
	if err != nil {
		return nil, err
	}

	if len(data) == 0 {
		return []ScoreEntry{}, nil
	}

	var scores []ScoreEntry
	if err := json.Unmarshal(data, &scores); err != nil {
		return nil, err
	}

	return scores, nil
}

func saveScores(scores []ScoreEntry) error {
	// Ensure server directory exists
	if err := os.MkdirAll("server", 0755); err != nil {
		return err
	}

	data, err := json.MarshalIndent(scores, "", "  ")
	if err != nil {
		return err
	}

	return os.WriteFile(SCORES_FILE, data, 0644)
}

func initScoresFile() {
	if _, err := os.Stat(SCORES_FILE); os.IsNotExist(err) {
		emptyScores := []ScoreEntry{}
		if err := saveScores(emptyScores); err != nil {
			fmt.Printf("⚠️ Could not create scores file: %v\n", err)
		} else {
			fmt.Printf("📄 Created empty scores file: %s\n", SCORES_FILE)
		}
	} else {
		fmt.Printf("📄 Scores file exists: %s\n", SCORES_FILE)
	}
}

// ========== STATIC FILE SERVING ==========

func serveGameFile(w http.ResponseWriter, r *http.Request) {
	htmlContent, err := os.ReadFile("../game.html")
	if err != nil {
		http.Error(w, "Game file not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Cache-Control", "no-cache")
	w.Write(htmlContent)
}

func serveStaticFiles(w http.ResponseWriter, r *http.Request) {
	// Remove leading slash and get file path
	filePath := strings.TrimPrefix(r.URL.Path, "/")

	// Add ../ to go up one directory since we're in server/ folder
	fullPath := filepath.Join("..", filePath)

	// Security check
	if strings.Contains(filePath, "..") {
		http.Error(w, "Invalid file path", http.StatusBadRequest)
		return
	}

	// Check if file exists
	if _, err := os.Stat(fullPath); os.IsNotExist(err) {
		http.Error(w, "File not found: "+filepath.Base(filePath), http.StatusNotFound)
		return
	}

	// Read file
	content, err := os.ReadFile(fullPath)
	if err != nil {
		http.Error(w, "Error reading file", http.StatusInternalServerError)
		return
	}

	// Set content type
	ext := strings.ToLower(filepath.Ext(fullPath))
	switch ext {
	case ".css":
		w.Header().Set("Content-Type", "text/css; charset=utf-8")
	case ".js":
		w.Header().Set("Content-Type", "application/javascript; charset=utf-8")
	default:
		w.Header().Set("Content-Type", "application/octet-stream")
	}

	w.Header().Set("Cache-Control", "no-cache")
	w.Write(content)
}
