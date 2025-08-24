package main

import (
	"sort"
)

// ========== BUSINESS LOGIC ==========

func sortAndRankScores(scores []ScoreEntry) {
	// Sort by score descending
	sort.Slice(scores, func(i, j int) bool {
		return scores[i].Score > scores[j].Score
	})

	// Assign ranks
	for i := range scores {
		scores[i].Rank = i + 1
	}
}

func getPlayerStats(name string, score int) (*PlayerStats, error) {
	scores, err := loadScores()
	if err != nil {
		return nil, err
	}

	// Add the player's score temporarily to calculate position
	tempScore := ScoreEntry{Name: name, Score: score}
	scores = append(scores, tempScore)

	// Sort and rank
	sortAndRankScores(scores)

	// Find the player's position
	var rank int
	total := len(scores)

	for _, s := range scores {
		if s.Name == name && s.Score == score {
			rank = s.Rank
			break
		}
	}

	// Calculate percentile (higher is better)
	percentile := float64(total-rank+1) / float64(total) * 100

	return &PlayerStats{
		Rank:       rank,
		Percentile: percentile,
		Total:      total - 1, // Don't count the temporary entry
	}, nil
}
