package handler

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"github.com/rivalarya/gin-starter/internal/helper"
	"github.com/rivalarya/gin-starter/internal/model"
	"github.com/rivalarya/gin-starter/internal/repository"
)

var validate = validator.New()

type PostHandler struct {
	repo *repository.PostRepository
}

func NewPostHandler(repo *repository.PostRepository) *PostHandler {
	return &PostHandler{repo: repo}
}

func RegisterPostRoutes(router *gin.Engine, h *PostHandler) {
	router.POST("/article", h.Create)
	// GET /article/:id and GET /article/:limit/:offset share the same tree
	// position, so Gin requires both to use the same wildcard name ("limit").
	// The externally documented URLs (/article/<id> and /article/<limit>/<offset>)
	// are unaffected; only the internal param name differs per route.
	router.GET("/article/:limit", h.GetByID)
	router.GET("/article/:limit/:offset", h.GetAll)
	router.POST("/article/:id", h.Update)
	router.PUT("/article/:id", h.Update)
	router.DELETE("/article/:id", h.Delete)
}

func validationErrors(err error) []string {
	messages := []string{}

	var verrs validator.ValidationErrors
	if errors.As(err, &verrs) {
		for _, fe := range verrs {
			switch fe.Tag() {
			case "required":
				messages = append(messages, fe.Field()+" is required")
			case "min":
				messages = append(messages, fe.Field()+" must be at least "+fe.Param()+" characters")
			case "oneof":
				messages = append(messages, fe.Field()+" must be one of: "+fe.Param())
			default:
				messages = append(messages, fe.Field()+" is invalid")
			}
		}
		return messages
	}

	return []string{err.Error()}
}

func (h *PostHandler) Create(c *gin.Context) {
	var req model.PostRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		helper.Response(c, http.StatusBadRequest, "invalid request body", nil)
		return
	}

	if err := validate.Struct(req); err != nil {
		helper.Response(c, http.StatusUnprocessableEntity, "validation failed", validationErrors(err))
		return
	}

	post, err := h.repo.Create(req)
	if err != nil {
		helper.Response(c, http.StatusInternalServerError, "failed to create article", nil)
		return
	}

	helper.Response(c, http.StatusCreated, "article created", post)
}

func (h *PostHandler) GetAll(c *gin.Context) {
	limit, err := strconv.Atoi(c.Param("limit"))
	if err != nil || limit <= 0 {
		helper.Response(c, http.StatusBadRequest, "limit must be a positive integer", nil)
		return
	}

	offset, err := strconv.Atoi(c.Param("offset"))
	if err != nil || offset < 0 {
		helper.Response(c, http.StatusBadRequest, "offset must be a non-negative integer", nil)
		return
	}

	status := c.Query("status")

	var posts []model.Post
	if status != "" {
		posts, err = h.repo.GetByStatus(status, limit, offset)
	} else {
		posts, err = h.repo.GetAll(limit, offset)
	}

	if err != nil {
		helper.Response(c, http.StatusInternalServerError, "failed to fetch articles", nil)
		return
	}

	helper.Response(c, http.StatusOK, "success", posts)
}

func (h *PostHandler) GetByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("limit"))
	if err != nil {
		helper.Response(c, http.StatusBadRequest, "id must be an integer", nil)
		return
	}

	post, err := h.repo.GetByID(id)
	if errors.Is(err, repository.ErrNotFound) {
		helper.Response(c, http.StatusNotFound, "article not found", nil)
		return
	}
	if err != nil {
		helper.Response(c, http.StatusInternalServerError, "failed to fetch article", nil)
		return
	}

	helper.Response(c, http.StatusOK, "success", post)
}

func (h *PostHandler) Update(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		helper.Response(c, http.StatusBadRequest, "id must be an integer", nil)
		return
	}

	var req model.PostRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		helper.Response(c, http.StatusBadRequest, "invalid request body", nil)
		return
	}

	if err := validate.Struct(req); err != nil {
		helper.Response(c, http.StatusUnprocessableEntity, "validation failed", validationErrors(err))
		return
	}

	post, err := h.repo.Update(id, req)
	if errors.Is(err, repository.ErrNotFound) {
		helper.Response(c, http.StatusNotFound, "article not found", nil)
		return
	}
	if err != nil {
		helper.Response(c, http.StatusInternalServerError, "failed to update article", nil)
		return
	}

	helper.Response(c, http.StatusOK, "article updated", post)
}

func (h *PostHandler) Delete(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		helper.Response(c, http.StatusBadRequest, "id must be an integer", nil)
		return
	}

	err = h.repo.Delete(id)
	if errors.Is(err, repository.ErrNotFound) {
		helper.Response(c, http.StatusNotFound, "article not found", nil)
		return
	}
	if err != nil {
		helper.Response(c, http.StatusInternalServerError, "failed to delete article", nil)
		return
	}

	helper.Response(c, http.StatusOK, "article deleted", nil)
}
