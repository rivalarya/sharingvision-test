package helper

import "github.com/gin-gonic/gin"

type JSONResponse struct {
	Message string `json:"message"`
	Data    any    `json:"data"`
}

func Response(c *gin.Context, status int, message string, data any) {
	c.JSON(status, JSONResponse{
		Message: message,
		Data:    data,
	})
}
