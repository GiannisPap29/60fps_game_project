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

	// Static file handling for CSS
	mux.HandleFunc("/game.css", func(w http.ResponseWriter, r *http.Request) {
		cssContent, err := os.ReadFile("game.css")
		if err != nil {
			http.Error(w, "CSS file not found", http.StatusNotFound)
			return
		}
		w.Header().Set("Content-Type", "text/css; charset=utf-8")
		w.Header().Set("Cache-Control", "no-cache")
		w.Write(cssContent)
	})

	// Modular JavaScript files in js/ folder
	mux.HandleFunc("/js/constants.js", func(w http.ResponseWriter, r *http.Request) {
		jsContent, err := os.ReadFile("js/constants.js")
		if err != nil {
			http.Error(w, "constants.js not found", http.StatusNotFound)
			return
		}
		w.Header().Set("Content-Type", "application/javascript; charset=utf-8")
		w.Header().Set("Cache-Control", "no-cache")
		w.Write(jsContent)
	})

	mux.HandleFunc("/js/gameState.js", func(w http.ResponseWriter, r *http.Request) {
		jsContent, err := os.ReadFile("js/gameState.js")
		if err != nil {
			http.Error(w, "gameState.js not found", http.StatusNotFound)
			return
		}
		w.Header().Set("Content-Type", "application/javascript; charset=utf-8")
		w.Header().Set("Cache-Control", "no-cache")
		w.Write(jsContent)
	})

	mux.HandleFunc("/js/physics.js", func(w http.ResponseWriter, r *http.Request) {
		jsContent, err := os.ReadFile("js/physics.js")
		if err != nil {
			http.Error(w, "physics.js not found", http.StatusNotFound)
			return
		}
		w.Header().Set("Content-Type", "application/javascript; charset=utf-8")
		w.Header().Set("Cache-Control", "no-cache")
		w.Write(jsContent)
	})

	mux.HandleFunc("/js/rendering.js", func(w http.ResponseWriter, r *http.Request) {
		jsContent, err := os.ReadFile("js/rendering.js")
		if err != nil {
			http.Error(w, "rendering.js not found", http.StatusNotFound)
			return
		}
		w.Header().Set("Content-Type", "application/javascript; charset=utf-8")
		w.Header().Set("Cache-Control", "no-cache")
		w.Write(jsContent)
	})

	mux.HandleFunc("/js/game.js", func(w http.ResponseWriter, r *http.Request) {
		jsContent, err := os.ReadFile("js/game.js")
		if err != nil {
			http.Error(w, "game.js not found", http.StatusNotFound)
			return
		}
		w.Header().Set("Content-Type", "application/javascript; charset=utf-8")
		w.Header().Set("Cache-Control", "no-cache")
		w.Write(jsContent)
	})

	// Block all other requests
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "Only /game.html endpoint available", http.StatusNotFound)
	})

	port := "8080"
	fmt.Printf("🎯 MODULAR server with static files\n")
	fmt.Printf("🚀 http://localhost:%s/game.html\n", port)
	fmt.Printf("📁 CSS + Modular JS files served\n")
	fmt.Printf("📂 File structure:\n")
	fmt.Printf("   ├── game.html\n")
	fmt.Printf("   ├── game.css\n")
	fmt.Printf("   └── js/\n")
	fmt.Printf("       ├── constants.js\n")
	fmt.Printf("       ├── gameState.js\n")
	fmt.Printf("       ├── physics.js\n")
	fmt.Printf("       ├── rendering.js\n")
	fmt.Printf("       └── game.js\n")

	log.Fatal(http.ListenAndServe(":"+port, mux))
}
