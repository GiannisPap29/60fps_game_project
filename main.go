package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
)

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

	// ========== LEGACY CSS SUPPORT (Backward compatibility) ==========
	mux.HandleFunc("/game.css", func(w http.ResponseWriter, r *http.Request) {
		cssContent, err := os.ReadFile("game.css")
		if err != nil {
			// Fallback to base.css if game.css doesn't exist
			cssContent, err = os.ReadFile("styles/base.css")
			if err != nil {
				http.Error(w, "CSS file not found", http.StatusNotFound)
				return
			}
		}
		w.Header().Set("Content-Type", "text/css; charset=utf-8")
		w.Header().Set("Cache-Control", "no-cache")
		w.Write(cssContent)
	})

	// ========== MODULAR STYLES DIRECTORY ==========
	mux.HandleFunc("/styles/", func(w http.ResponseWriter, r *http.Request) {
		serveStaticFile(w, r, "styles/", "text/css; charset=utf-8")
	})

	// ========== CORE JS FILES (Original + Enhanced) ==========
	mux.HandleFunc("/js/constants.js", serveJSFile("constants.js"))
	mux.HandleFunc("/js/gameState.js", serveJSFile("gameState.js"))
	mux.HandleFunc("/js/physics.js", serveJSFile("physics.js"))
	mux.HandleFunc("/js/rendering.js", serveJSFile("rendering.js"))
	mux.HandleFunc("/js/game.js", serveJSFile("game.js"))

	// ========== TILE SYSTEM JS MODULES ==========
	mux.HandleFunc("/js/tiles/tileTypes.js", serveJSFile("tiles/tileTypes.js"))
	mux.HandleFunc("/js/tiles/tileEffects.js", serveJSFile("tiles/tileEffects.js"))
	mux.HandleFunc("/js/tiles/themeEngine.js", serveJSFile("tiles/themeEngine.js"))

	// ========== LEVEL SYSTEM JS MODULES ==========
	mux.HandleFunc("/js/levels/levelManager.js", serveJSFile("levels/levelManager.js"))
	mux.HandleFunc("/js/levels/levelDesigns.js", serveJSFile("levels/levelDesigns.js"))
	mux.HandleFunc("/js/levels/worldData.js", serveJSFile("levels/worldData.js"))
	mux.HandleFunc("/js/levels/campaignFlow.js", serveJSFile("levels/campaignFlow.js"))

	// ========== AUDIO SYSTEM JS MODULES (Future) ==========
	mux.HandleFunc("/js/audio/audioEngine.js", serveJSFile("audio/audioEngine.js"))
	mux.HandleFunc("/js/audio/soundEffects.js", serveJSFile("audio/soundEffects.js"))
	mux.HandleFunc("/js/audio/musicManager.js", serveJSFile("audio/musicManager.js"))

	// ========== FALLBACK DIRECTORY HANDLERS ==========
	// These handle any files we might have missed
	mux.HandleFunc("/js/tiles/", func(w http.ResponseWriter, r *http.Request) {
		serveStaticFile(w, r, "js/tiles/", "application/javascript; charset=utf-8")
	})

	mux.HandleFunc("/js/levels/", func(w http.ResponseWriter, r *http.Request) {
		serveStaticFile(w, r, "js/levels/", "application/javascript; charset=utf-8")
	})

	mux.HandleFunc("/js/audio/", func(w http.ResponseWriter, r *http.Request) {
		serveStaticFile(w, r, "js/audio/", "application/javascript; charset=utf-8")
	})

	// ========== ASSETS DIRECTORY ==========
	mux.HandleFunc("/assets/", func(w http.ResponseWriter, r *http.Request) {
		serveStaticFile(w, r, "assets/", "")
	})

	// ========== DEVELOPMENT/DEBUG ENDPOINTS ==========
	mux.HandleFunc("/debug/system-status", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-cache")

		status := fmt.Sprintf(`{
	"server": "running",
	"endpoints": {
		"game": "/game.html",
		"styles": "/styles/*",
		"js_core": "/js/*.js",
		"js_tiles": "/js/tiles/*.js", 
		"js_levels": "/js/levels/*.js",
		"js_audio": "/js/audio/*.js"
	},
	"file_structure": {
		"styles_dir": %t,
		"js_dir": %t,
		"js_tiles_dir": %t,
		"js_levels_dir": %t,
		"js_audio_dir": %t,
		"assets_dir": %t
	},
	"individual_files": {
		"constants_js": %t,
		"gameState_js": %t,
		"physics_js": %t,
		"rendering_js": %t,
		"game_js": %t,
		"tileTypes_js": %t,
		"tileEffects_js": %t,
		"themeEngine_js": %t,
		"levelManager_js": %t,
		"levelDesigns_js": %t,
		"worldData_js": %t,
		"campaignFlow_js": %t
	}
}`,
			dirExists("styles"),
			dirExists("js"),
			dirExists("js/tiles"),
			dirExists("js/levels"),
			dirExists("js/audio"),
			dirExists("assets"),
			fileExists("js/constants.js"),
			fileExists("js/gameState.js"),
			fileExists("js/physics.js"),
			fileExists("js/rendering.js"),
			fileExists("js/game.js"),
			fileExists("js/tiles/tileTypes.js"),
			fileExists("js/tiles/tileEffects.js"),
			fileExists("js/tiles/themeEngine.js"),
			fileExists("js/levels/levelManager.js"),
			fileExists("js/levels/levelDesigns.js"),
			fileExists("js/levels/worldData.js"),
			fileExists("js/levels/campaignFlow.js"))

		w.Write([]byte(status))
	})

	mux.HandleFunc("/debug/files", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/plain")
		w.Header().Set("Cache-Control", "no-cache")

		var report strings.Builder
		report.WriteString("📁 FILE STRUCTURE REPORT\n")
		report.WriteString("========================\n\n")

		// Check core files
		report.WriteString("CORE FILES:\n")
		checkAndReport(&report, "game.html", fileExists("game.html"))
		checkAndReport(&report, "game.css", fileExists("game.css"))
		report.WriteString("\n")

		// Check JS core files
		report.WriteString("JS CORE FILES:\n")
		checkAndReport(&report, "js/constants.js", fileExists("js/constants.js"))
		checkAndReport(&report, "js/gameState.js", fileExists("js/gameState.js"))
		checkAndReport(&report, "js/physics.js", fileExists("js/physics.js"))
		checkAndReport(&report, "js/rendering.js", fileExists("js/rendering.js"))
		checkAndReport(&report, "js/game.js", fileExists("js/game.js"))
		report.WriteString("\n")

		// Check tile system files
		report.WriteString("TILE SYSTEM FILES:\n")
		checkAndReport(&report, "js/tiles/tileTypes.js", fileExists("js/tiles/tileTypes.js"))
		checkAndReport(&report, "js/tiles/tileEffects.js", fileExists("js/tiles/tileEffects.js"))
		checkAndReport(&report, "js/tiles/themeEngine.js", fileExists("js/tiles/themeEngine.js"))
		report.WriteString("\n")

		// Check level system files
		report.WriteString("LEVEL SYSTEM FILES:\n")
		checkAndReport(&report, "js/levels/levelManager.js", fileExists("js/levels/levelManager.js"))
		checkAndReport(&report, "js/levels/levelDesigns.js", fileExists("js/levels/levelDesigns.js"))
		checkAndReport(&report, "js/levels/worldData.js", fileExists("js/levels/worldData.js"))
		checkAndReport(&report, "js/levels/campaignFlow.js", fileExists("js/levels/campaignFlow.js"))
		report.WriteString("\n")

		// Check style directories
		report.WriteString("STYLE DIRECTORIES:\n")
		checkAndReport(&report, "styles/", dirExists("styles"))
		checkAndReport(&report, "styles/themes/", dirExists("styles/themes"))
		checkAndReport(&report, "styles/effects/", dirExists("styles/effects"))
		checkAndReport(&report, "styles/ui/", dirExists("styles/ui"))

		w.Write([]byte(report.String()))
	})

	// ========== CATCH ALL / ROOT ==========
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/" {
			// Redirect root to game
			http.Redirect(w, r, "/game.html", http.StatusFound)
			return
		}
		http.Error(w, fmt.Sprintf("Endpoint not available: %s", r.URL.Path), http.StatusNotFound)
	})

	// ========== START SERVER ==========
	port := "8080"
	fmt.Printf("🎯 ENHANCED ARKANOID SERVER - COMPLETE MODULE SUPPORT\n")
	fmt.Printf("🚀 http://localhost:%s/game.html\n", port)
	fmt.Printf("\n📁 Complete File Architecture:\n")
	fmt.Printf("   ├── game.html                    # Enhanced game page\n")
	fmt.Printf("   ├── styles/                      # Modular CSS system\n")
	fmt.Printf("   │   ├── base.css                 # Core game styles\n")
	fmt.Printf("   │   ├── layout.css               # Layout & positioning\n")
	fmt.Printf("   │   ├── performance.css          # 60fps critical styles\n")
	fmt.Printf("   │   ├── themes/                  # World theme styles\n")
	fmt.Printf("   │   ├── effects/                 # Visual effect styles\n")
	fmt.Printf("   │   └── ui/                      # Interface styles\n")
	fmt.Printf("   └── js/                          # Complete JS module system\n")
	fmt.Printf("       ├── game.js                  # Enhanced main game loop\n")
	fmt.Printf("       ├── gameState.js             # Enhanced game state\n")
	fmt.Printf("       ├── physics.js               # Enhanced physics\n")
	fmt.Printf("       ├── rendering.js             # Enhanced rendering\n")
	fmt.Printf("       ├── constants.js             # All constants\n")
	fmt.Printf("       ├── tiles/                   # Complete tile system\n")
	fmt.Printf("       │   ├── tileTypes.js         # ✓ Served\n")
	fmt.Printf("       │   ├── tileEffects.js       # ✓ Served\n")
	fmt.Printf("       │   └── themeEngine.js       # ✓ Served\n")
	fmt.Printf("       ├── levels/                  # Complete level system\n")
	fmt.Printf("       │   ├── levelManager.js      # ✓ Served\n")
	fmt.Printf("       │   ├── levelDesigns.js      # ✓ Served\n")
	fmt.Printf("       │   ├── worldData.js         # ✓ Served\n")
	fmt.Printf("       │   └── campaignFlow.js      # ✓ Served\n")
	fmt.Printf("       └── audio/                   # Future audio system\n")
	fmt.Printf("           ├── audioEngine.js       # ✓ Served (future)\n")
	fmt.Printf("           ├── soundEffects.js      # ✓ Served (future)\n")
	fmt.Printf("           └── musicManager.js      # ✓ Served (future)\n")
	fmt.Printf("\n🛠️  Debug Endpoints:\n")
	fmt.Printf("   📊 System Status: http://localhost:%s/debug/system-status\n", port)
	fmt.Printf("   📁 File Report:  http://localhost:%s/debug/files\n", port)
	fmt.Printf("\n📋 File Existence Check:\n")

	// Check critical files
	criticalFiles := []string{
		"js/constants.js", "js/gameState.js", "js/physics.js",
		"js/rendering.js", "js/game.js",
		"js/tiles/tileTypes.js", "js/tiles/tileEffects.js", "js/tiles/themeEngine.js",
		"js/levels/levelManager.js", "js/levels/levelDesigns.js",
		"js/levels/worldData.js", "js/levels/campaignFlow.js",
	}

	allGood := true
	for _, file := range criticalFiles {
		exists := fileExists(file)
		status := "❌"
		if exists {
			status = "✅"
		} else {
			allGood = false
		}
		fmt.Printf("   %s %s\n", status, file)
	}

	if allGood {
		fmt.Printf("\n🎉 ALL CRITICAL FILES PRESENT - READY TO LAUNCH!\n")
	} else {
		fmt.Printf("\n⚠️  MISSING FILES DETECTED - CHECK FILE STRUCTURE\n")
	}

	log.Fatal(http.ListenAndServe(":"+port, mux))
}

// ========== HELPER FUNCTIONS ==========

func serveJSFile(relativePath string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		filePath := filepath.Join("js", relativePath)
		jsContent, err := os.ReadFile(filePath)
		if err != nil {
			http.Error(w, fmt.Sprintf("JavaScript file not found: %s", relativePath), http.StatusNotFound)
			fmt.Printf("❌ Failed to serve: %s\n", filePath)
			return
		}
		w.Header().Set("Content-Type", "application/javascript; charset=utf-8")
		w.Header().Set("Cache-Control", "no-cache")
		w.Write(jsContent)
		fmt.Printf("✅ Served JS: %s\n", filePath)
	}
}

func serveStaticFile(w http.ResponseWriter, r *http.Request, baseDir, defaultContentType string) {
	// Extract the file path
	filePath := strings.TrimPrefix(r.URL.Path, "/"+baseDir)

	// Security check - prevent directory traversal
	if strings.Contains(filePath, "..") {
		http.Error(w, "Invalid file path", http.StatusBadRequest)
		return
	}

	// Construct full file path
	fullPath := filepath.Join(baseDir, filePath)

	// Check if file exists
	if _, err := os.Stat(fullPath); os.IsNotExist(err) {
		http.Error(w, fmt.Sprintf("File not found: %s", filePath), http.StatusNotFound)
		fmt.Printf("❌ File not found: %s\n", fullPath)
		return
	}

	// Read and serve the file
	content, err := os.ReadFile(fullPath)
	if err != nil {
		http.Error(w, fmt.Sprintf("Error reading file: %s", filePath), http.StatusInternalServerError)
		return
	}

	// Set content type
	contentType := defaultContentType
	if contentType == "" {
		ext := strings.ToLower(filepath.Ext(fullPath))
		contentType = getContentType(ext)
	}

	w.Header().Set("Content-Type", contentType)
	w.Header().Set("Cache-Control", "no-cache")
	w.Write(content)

	fmt.Printf("✅ Served: %s (%s)\n", fullPath, contentType)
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

func checkAndReport(report *strings.Builder, filename string, exists bool) {
	status := "❌"
	if exists {
		status = "✅"
	}
	report.WriteString(fmt.Sprintf("   %s %s\n", status, filename))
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
	case ".png":
		return "image/png"
	case ".jpg", ".jpeg":
		return "image/jpeg"
	case ".gif":
		return "image/gif"
	case ".svg":
		return "image/svg+xml"
	case ".woff", ".woff2":
		return "font/woff"
	case ".ttf":
		return "font/ttf"
	case ".mp3":
		return "audio/mpeg"
	case ".wav":
		return "audio/wav"
	case ".ogg":
		return "audio/ogg"
	default:
		return "application/octet-stream"
	}
}
