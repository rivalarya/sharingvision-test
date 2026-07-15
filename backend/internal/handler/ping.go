package handler

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/rivalarya/gin-starter/internal/helper"
)

func PingHandler(c *gin.Context) {
	helper.Response(c, http.StatusOK, "pong", gin.H{
		"timestamp": time.Now().UTC().Format(time.RFC3339),
		"status":    "healthy",
	})
}

func RegisterPingRoutes(router *gin.Engine) {
	router.GET("/ping", PingHandler)
}
