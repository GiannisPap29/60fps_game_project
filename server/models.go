package main

// ========== DATA STRUCTURES ==========

// ScoreEntry represents a single player's score
type ScoreEntry struct {
	Name  string `json:"name"`
	Score int    `json:"score"`
	Time  string `json:"time"`
	Rank  int    `json:"rank"`
}

// LeaderboardResponse for paginated results
type LeaderboardResponse struct {
	Scores     []ScoreEntry `json:"scores"`
	Page       int          `json:"page"`
	TotalPages int          `json:"totalPages"`
	Total      int          `json:"total"`
}

// PlayerStats for rank and percentile info
type PlayerStats struct {
	Rank       int     `json:"rank"`
	Percentile float64 `json:"percentile"`
	Total      int     `json:"total"`
}

// ========== CONSTANTS ==========

const SCORES_FILE = "scores/scores.json"
const PAGE_SIZE = 5
