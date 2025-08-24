package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
)

// HighScore represents the structure of our high score data
type HighScore struct {
	Name  string `json:"name"`
	Score int    `json:"score"`
	Date  string `json:"date"`
}

const HIGH_SCORE_FILE = "highscore.json"

func main() {
	mux := http.NewServeMux()

	// ========== MAIN GAME ENDPOINT ==========
	mux.HandleFunc("/game.html", func(w http.ResponseWriter, r *http.Request) {
		htmlContent, err := os.ReadFile("game.html")
		if err != nil {
			http.Error(w, "Game file not found", http.StatusNotFound)
			return
		}

		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-cache")
		w.Write(htmlContent)
	})

	// ========== STYLES DIRECTORY ==========
	mux.HandleFunc("/styles/", func(w http.ResponseWriter, r *http.Request) {
		serveStaticFile(w, r, "styles/", "text/css; charset=utf-8")
	})

	// ========== CORE JS FILES ==========
	mux.HandleFunc("/js/", func(w http.ResponseWriter, r *http.Request) {
		serveStaticFile(w, r, "js/", "application/javascript; charset=utf-8")
	})

	// ========== LEVELS DIRECTORY ==========
	mux.HandleFunc("/levels/", func(w http.ResponseWriter, r *http.Request) {
		serveStaticFile(w, r, "levels/", "application/javascript; charset=utf-8")
	})

	// ========== HIGH SCORE API ENDPOINTS ==========
	mux.HandleFunc("/api/highscore", handleHighScore)
	mux.HandleFunc("/api/clear-highscore", handleClearHighScore)

	// ========== DEBUG/STATUS ENDPOINTS ==========
	mux.HandleFunc("/debug/status", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-cache")

		status := map[string]interface{}{
			"server":     "running",
			"game_files": fileExists("game.html"),
			"js_files":   dirExists("js"),
			"css_files":  dirExists("styles"),
			"highscore":  fileExists(HIGH_SCORE_FILE),
		}

		json.NewEncoder(w).Encode(status)
	})

	// ========== ROOT REDIRECT ==========
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/" {
			http.Redirect(w, r, "/game.html", http.StatusFound)
			return
		}
		http.Error(w, fmt.Sprintf("Endpoint not available: %s", r.URL.Path), http.StatusNotFound)
	})

	// ========== START SERVER ==========
	port := "8080"
	fmt.Printf("🎯 ARKANOID SERVER\n")
	fmt.Printf("🚀 http://localhost:%s/game.html\n", port)
	fmt.Printf("\n📋 High Score File: %s\n", HIGH_SCORE_FILE)

	// Check if highscore.json exists, if not create it
	initHighScoreFile()

	log.Fatal(http.ListenAndServe(":"+port, mux))
}

// ========== HIGH SCORE HANDLERS ==========
func handleHighScore(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

	if r.Method == "OPTIONS" {
		return
	}

	switch r.Method {
	case "GET":
		loadHighScore(w, r)
	case "POST":
		saveHighScore(w, r)
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

func loadHighScore(w http.ResponseWriter, r *http.Request) {
	highScore, err := readHighScoreFile()
	if err != nil {
		fmt.Printf("⚠️ Could not load high score: %v\n", err)
		// Return empty high score instead of error
		emptyScore := HighScore{Name: "", Score: 0, Date: ""}
		json.NewEncoder(w).Encode(emptyScore)
		return
	}

	fmt.Printf("📊 High score loaded: %s - %d points\n", highScore.Name, highScore.Score)
	json.NewEncoder(w).Encode(highScore)
}

func saveHighScore(w http.ResponseWriter, r *http.Request) {
	var newHighScore HighScore
	if err := json.NewDecoder(r.Body).Decode(&newHighScore); err != nil {
		http.Error(w, "Invalid JSON data", http.StatusBadRequest)
		return
	}

	// Basic validation
	if newHighScore.Name == "" || newHighScore.Score < 0 {
		http.Error(w, "Invalid high score data", http.StatusBadRequest)
		return
	}

	// Save to file
	if err := writeHighScoreFile(newHighScore); err != nil {
		fmt.Printf("❌ Error saving high score: %v\n", err)
		http.Error(w, "Could not save high score", http.StatusInternalServerError)
		return
	}

	fmt.Printf("💾 New high score saved: %s - %d points\n", newHighScore.Name, newHighScore.Score)
	
	// Return the saved high score
	json.NewEncoder(w).Encode(newHighScore)
}

func handleClearHighScore(w http.ResponseWriter, r *http.Request) {
	if r.Method != "DELETE" {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	if err := os.Remove(HIGH_SCORE_FILE); err != nil && !os.IsNotExist(err) {
		http.Error(w, "Could not clear high score", http.StatusInternalServerError)
		return
	}

	fmt.Printf("🗑️ High score file cleared\n")
	w.WriteHeader(http.StatusOK)
	w.Write([]byte("High score cleared"))
}

// ========== HIGH SCORE FILE OPERATIONS ==========
func initHighScoreFile() {
	if !fileExists(HIGH_SCORE_FILE) {
		emptyScore := HighScore{Name: "", Score: 0, Date: ""}
		if err := writeHighScoreFile(emptyScore); err != nil {
			fmt.Printf("⚠️ Could not create initial high score file: %v\n", err)
		} else {
			fmt.Printf("📄 Created initial high score file: %s\n", HIGH_SCORE_FILE)
		}
	} else {
		// Check if existing file is valid
		if _, err := readHighScoreFile(); err != nil {
			fmt.Printf("⚠️ Existing high score file is corrupted, recreating...\n")
			emptyScore := HighScore{Name: "", Score: 0, Date: ""}
			if err := writeHighScoreFile(emptyScore); err != nil {
				fmt.Printf("⚠️ Could not recreate high score file: %v\n", err)
			} else {
				fmt.Printf("📄 Recreated high score file: %s\n", HIGH_SCORE_FILE)
			}
		} else {
			fmt.Printf("📄 High score file is valid: %s\n", HIGH_SCORE_FILE)
		}
	}
}

func readHighScoreFile() (HighScore, error) {
	var highScore HighScore

	data, err := os.ReadFile(HIGH_SCORE_FILE)
	if err != nil {
		return highScore, err
	}

	// Check if file is empty
	if len(data) == 0 {
		fmt.Printf("📄 High score file is empty, initializing...\n")
		return HighScore{Name: "", Score: 0, Date: ""}, nil
	}

	if err := json.Unmarshal(data, &highScore); err != nil {
		fmt.Printf("⚠️ Corrupted high score file, recreating...\n")
		// If JSON is corrupted, create a new empty high score
		emptyScore := HighScore{Name: "", Score: 0, Date: ""}
		writeHighScoreFile(emptyScore)
		return emptyScore, nil
	}

	return highScore, nil
}

func writeHighScoreFile(highScore HighScore) error {
	data, err := json.MarshalIndent(highScore, "", "  ")
	if err != nil {
		return err
	}

	return os.WriteFile(HIGH_SCORE_FILE, data, 0644)
}

// ========== UTILITY FUNCTIONS ==========
func serveStaticFile(w http.ResponseWriter, r *http.Request, baseDir, defaultContentType string) {
	filePath := strings.TrimPrefix(r.URL.Path, "/"+baseDir)

	// Security check
	if strings.Contains(filePath, "..") {
		http.Error(w, "Invalid file path", http.StatusBadRequest)
		return
	}

	fullPath := filepath.Join(baseDir, filePath)

	if _, err := os.Stat(fullPath); os.IsNotExist(err) {
		http.Error(w, fmt.Sprintf("File not found: %s", filePath), http.StatusNotFound)
		return
	}

	content, err := os.ReadFile(fullPath)
	if err != nil {
		http.Error(w, fmt.Sprintf("Error reading file: %s", filePath), http.StatusInternalServerError)
		return
	}

	contentType := defaultContentType
	if contentType == "" {
		ext := strings.ToLower(filepath.Ext(fullPath))
		contentType = getContentType(ext)
	}

	w.Header().Set("Content-Type", contentType)
	w.Header().Set("Cache-Control", "no-cache")
	w.Write(content)
}

func dirExists(path string) bool {
	if stat, err := os.Stat(path); err == nil && stat.IsDir() {
		return true
	}
	return false
}

func fileExists(path string) bool {
	if _, err := os.Stat(path); err == nil {
		return true
	}
	return false
}

func getContentType(ext string) string {
	switch ext {
	case ".css":
		return "text/css; charset=utf-8"
	case ".js":
		return "application/javascript; charset=utf-8"
	case ".json":
		return "application/json; charset=utf-8"
	case ".html":
		return "text/html; charset=utf-8"
	default:
		return "application/octet-stream"
	}
}