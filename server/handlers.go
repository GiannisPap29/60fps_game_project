package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"strings"
)

// ========== API HANDLERS ==========

func handleScores(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

	if r.Method == "OPTIONS" {
		return
	}

	switch r.Method {
	case "GET":
		getScores(w, r)
	case "POST":
		addScore(w, r)
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

func getScores(w http.ResponseWriter, r *http.Request) {
	// Get page parameter (default = 1)
	pageStr := r.URL.Query().Get("page")
	page := 1
	if pageStr != "" {
		if p, err := strconv.Atoi(pageStr); err == nil && p > 0 {
			page = p
		}
	}

	// Load and sort scores
	scores, err := loadScores()
	if err != nil {
		fmt.Printf("❌ Error loading scores: %v\n", err)
		http.Error(w, "Could not load scores", http.StatusInternalServerError)
		return
	}

	// Sort by score (descending) and assign ranks
	sortAndRankScores(scores)

	// Calculate pagination
	total := len(scores)
	totalPages := (total + PAGE_SIZE - 1) / PAGE_SIZE // Ceiling division
	
	if totalPages == 0 {
		totalPages = 1
	}

	// Get page slice
	start := (page - 1) * PAGE_SIZE
	end := start + PAGE_SIZE
	
	if start >= total {
		start = 0
		end = 0
		page = 1
	} else if end > total {
		end = total
	}

	var pageScores []ScoreEntry
	if start < end {
		pageScores = scores[start:end]
	} else {
		pageScores = []ScoreEntry{}
	}

	response := LeaderboardResponse{
		Scores:     pageScores,
		Page:       page,
		TotalPages: totalPages,
		Total:      total,
	}

	fmt.Printf("📊 Served page %d/%d (%d total scores)\n", page, totalPages, total)
	json.NewEncoder(w).Encode(response)
}

func addScore(w http.ResponseWriter, r *http.Request) {
	var newEntry ScoreEntry
	if err := json.NewDecoder(r.Body).Decode(&newEntry); err != nil {
		fmt.Printf("❌ Invalid JSON in score submission: %v\n", err)
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	// Validate input
	if newEntry.Name == "" || newEntry.Score < 0 || newEntry.Time == "" {
		fmt.Printf("❌ Invalid score data: name='%s', score=%d, time='%s'\n", 
			newEntry.Name, newEntry.Score, newEntry.Time)
		http.Error(w, "Invalid score data", http.StatusBadRequest)
		return
	}

	// Sanitize name
	newEntry.Name = strings.TrimSpace(newEntry.Name)
	if len(newEntry.Name) > 20 {
		newEntry.Name = newEntry.Name[:20]
	}

	// Load existing scores
	scores, err := loadScores()
	if err != nil {
		fmt.Printf("❌ Error loading existing scores: %v\n", err)
		http.Error(w, "Could not load existing scores", http.StatusInternalServerError)
		return
	}

	// Add new score
	scores = append(scores, newEntry)

	// Save back to file
	if err := saveScores(scores); err != nil {
		fmt.Printf("❌ Error saving scores: %v\n", err)
		http.Error(w, "Could not save score", http.StatusInternalServerError)
		return
	}

	fmt.Printf("💾 New score added: %s - %d points (%s)\n", newEntry.Name, newEntry.Score, newEntry.Time)
	
	// Return success
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]string{"status": "success"})
}

func handlePlayerStats(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Access-Control-Allow-Origin", "*")

	// Parse URL: /api/player-stats/{name}/{score}
	path := strings.TrimPrefix(r.URL.Path, "/api/player-stats/")
	parts := strings.Split(path, "/")
	
	if len(parts) != 2 {
		http.Error(w, "Invalid URL format. Use: /api/player-stats/{name}/{score}", http.StatusBadRequest)
		return
	}

	name := parts[0]
	scoreStr := parts[1]
	
	score, err := strconv.Atoi(scoreStr)
	if err != nil {
		http.Error(w, "Invalid score", http.StatusBadRequest)
		return
	}

	stats, err := getPlayerStats(name, score)
	if err != nil {
		fmt.Printf("❌ Error calculating player stats: %v\n", err)
		http.Error(w, "Could not calculate stats", http.StatusInternalServerError)
		return
	}

	fmt.Printf("📈 Player stats calculated: %s with %d points - Rank %d (%.1f%%)\n", 
		name, score, stats.Rank, stats.Percentile)
	json.NewEncoder(w).Encode(stats)
}