package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
)

func main() {
	mux := http.NewServeMux()

	// Serve ONLY /game.html endpoint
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

	// Static file handling for CSS and JS
	fileServer := http.FileServer(http.Dir("."))
	mux.Handle("/game.css", fileServer)
	mux.Handle("/game.js", fileServer)

	// Block all other requests
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "Only /game.html endpoint available", http.StatusNotFound)
	})

	port := "8080"
	fmt.Printf("🎯 MINIMAL server with static files\n")
	fmt.Printf("🚀 http://localhost:%s/game.html\n", port)
	fmt.Printf("📁 CSS/JS served as static files\n")

	log.Fatal(http.ListenAndServe(":"+port, mux))
}
