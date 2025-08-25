package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"sort"
	"strings"
)

// ========== SIMPLE DATA STRUCTURE ==========
type Score struct {
	Name  string `json:"name"`
	Score int    `json:"score"`
	Time  string `json:"time"`
}

// ========== CONSTANTS ==========
const SCORES_FILE = "scores/scores.json"

// ========== FILE OPERATIONS ==========
func loadScores() ([]Score, error) {
	// Check if file exists
	if _, err := os.Stat(SCORES_FILE); os.IsNotExist(err) {
		return []Score{}, nil // Return empty array if file doesn't exist
	}

	// Read file
	data, err := os.ReadFile(SCORES_FILE)
	if err != nil {
		return nil, err
	}

	// Handle empty file
	if len(data) == 0 {
		return []Score{}, nil
	}

	// Parse JSON
	var scores []Score
	if err := json.Unmarshal(data, &scores); err != nil {
		return nil, err
	}

	return scores, nil
}

func saveScores(scores []Score) error {
	// Ensure scores directory exists
	if err := os.MkdirAll("scores", 0755); err != nil {
		return err
	}

	// Convert to JSON with nice formatting
	data, err := json.MarshalIndent(scores, "", "  ")
	if err != nil {
		return err
	}

	// Write to file
	return os.WriteFile(SCORES_FILE, data, 0644)
}

// ========== API HANDLERS ==========
func handleScores(w http.ResponseWriter, r *http.Request) {
	// Enable CORS
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
	w.Header().Set("Content-Type", "application/json")

	// Handle preflight requests
	if r.Method == "OPTIONS" {
		return
	}

	switch r.Method {
	case "GET":
		getTop5Scores(w, r)
	case "POST":
		addScore(w, r)
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

// ========== GET TOP 5 SCORES ==========
func getTop5Scores(w http.ResponseWriter, r *http.Request) {
	fmt.Println("📊 Getting top 5 scores...")

	// Load all scores
	scores, err := loadScores()
	if err != nil {
		fmt.Printf("❌ Error loading scores: %v\n", err)
		http.Error(w, "Could not load scores", http.StatusInternalServerError)
		return
	}

	// Sort by score (highest first)
	sort.Slice(scores, func(i, j int) bool {
		return scores[i].Score > scores[j].Score
	})

	// Get top 5 (or less if we have fewer scores)
	var top5 []Score
	if len(scores) <= 5 {
		top5 = scores
	} else {
		top5 = scores[:5]
	}

	// Return as JSON
	json.NewEncoder(w).Encode(top5)
	fmt.Printf("✅ Returned %d scores\n", len(top5))
}

// ========== ADD NEW SCORE ==========
func addScore(w http.ResponseWriter, r *http.Request) {
	fmt.Println("💾 Adding new score...")

	// Parse request body
	var newScore Score
	if err := json.NewDecoder(r.Body).Decode(&newScore); err != nil {
		fmt.Printf("❌ Invalid JSON: %v\n", err)
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	// Validate input
	if newScore.Name == "" {
		http.Error(w, "Name is required", http.StatusBadRequest)
		return
	}
	if newScore.Score < 0 {
		http.Error(w, "Score cannot be negative", http.StatusBadRequest)
		return
	}
	if newScore.Time == "" {
		http.Error(w, "Time is required", http.StatusBadRequest)
		return
	}

	// Clean up the name (trim whitespace, limit length)
	newScore.Name = strings.TrimSpace(newScore.Name)
	if len(newScore.Name) > 20 {
		newScore.Name = newScore.Name[:20]
	}

	// Load existing scores
	scores, err := loadScores()
	if err != nil {
		fmt.Printf("❌ Error loading existing scores: %v\n", err)
		http.Error(w, "Could not load existing scores", http.StatusInternalServerError)
		return
	}

	// Add new score
	scores = append(scores, newScore)

	// Save back to file
	if err := saveScores(scores); err != nil {
		fmt.Printf("❌ Error saving scores: %v\n", err)
		http.Error(w, "Could not save score", http.StatusInternalServerError)
		return
	}

	// Return success
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]string{"status": "success"})

	fmt.Printf("✅ Score added: %s - %d points (%s)\n", newScore.Name, newScore.Score, newScore.Time)
}

// ========== MAIN SERVER ==========
func main() {
	// Create scores file if it doesn't exist
	if _, err := os.Stat(SCORES_FILE); os.IsNotExist(err) {
		emptyScores := []Score{}
		if err := saveScores(emptyScores); err != nil {
			fmt.Printf("⚠️ Could not create scores file: %v\n", err)
		} else {
			fmt.Printf("📄 Created empty scores file: %s\n", SCORES_FILE)
		}
	}

	// Setup routes
	http.HandleFunc("/api/scores", handleScores)

	// Serve static files (your game files - go up one directory to project root)
	http.Handle("/", http.FileServer(http.Dir("../")))

	// Start server
	port := "8080"
	fmt.Printf("🎯 ARKANOID GAME SERVER\n")
	fmt.Printf("🎮 Game: http://localhost:%s/game.html\n", port)
	fmt.Printf("📊 API: http://localhost:%s/api/scores\n", port)
	fmt.Printf("📁 Scores file: %s\n", SCORES_FILE)
	fmt.Printf("🚀 Server starting on port %s...\n", port)

	log.Fatal(http.ListenAndServe(":"+port, nil))
}
