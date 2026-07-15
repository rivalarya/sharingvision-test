package main

import (
	"log"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"github.com/rivalarya/gin-starter/internal/config"
	"github.com/rivalarya/gin-starter/internal/database"
	"github.com/rivalarya/gin-starter/internal/handler"
	"github.com/rivalarya/gin-starter/internal/middleware"
	"github.com/rivalarya/gin-starter/internal/repository"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found")
	}

	cfg := config.Load()

	if cfg.Environment == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	db, err := database.Connect(cfg)
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	postRepo := repository.NewPostRepository(db)
	postHandler := handler.NewPostHandler(postRepo)

	r := gin.Default()
	middleware.SetupCORS(r, cfg)

	handler.RegisterPingRoutes(r)
	handler.RegisterPostRoutes(r, postHandler)

	log.Printf("Server running on port %s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
