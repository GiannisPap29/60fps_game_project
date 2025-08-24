package main

import (
	"fmt"
	"log"
	"net/http"
)

func main() {
	mux := http.NewServeMux()

	// ========== GAME FILES ==========
	mux.HandleFunc("/game.html", serveGameFile)
	mux.HandleFunc("/styles/", serveStaticFiles)
	mux.HandleFunc("/js/", serveStaticFiles)
	mux.HandleFunc("/levels/", serveStaticFiles)

	// ========== API ENDPOINTS ==========
	mux.HandleFunc("/api/scores", handleScores)
	mux.HandleFunc("/api/player-stats/", handlePlayerStats)

	// ========== ROOT REDIRECT ==========
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/" {
			http.Redirect(w, r, "/game.html", http.StatusFound)
			return
		}
		http.Error(w, "Not found", http.StatusNotFound)
	})

	// Initialize scores file
	initScoresFile()

	port := "8080"
	fmt.Printf("🎯 ARKANOID LEADERBOARD SERVER\n")
	fmt.Printf("🚀 http://localhost:%s/game.html\n", port)
	fmt.Printf("📊 API: http://localhost:%s/api/scores\n", port)
	fmt.Printf("📁 Server files in: server/\n")

	log.Fatal(http.ListenAndServe(":"+port, mux))
}
