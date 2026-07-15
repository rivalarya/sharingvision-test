package repository

import (
	"database/sql"
	"errors"

	"github.com/rivalarya/gin-starter/internal/model"
)

var ErrNotFound = errors.New("post not found")

type PostRepository struct {
	db *sql.DB
}

func NewPostRepository(db *sql.DB) *PostRepository {
	return &PostRepository{db: db}
}

func (r *PostRepository) Create(p model.PostRequest) (model.Post, error) {
	var post model.Post

	query := `
		INSERT INTO posts (title, content, category, status, created_date, updated_date)
		VALUES ($1, $2, $3, $4, now(), now())
		RETURNING id, title, content, category, status, created_date, updated_date
	`

	err := r.db.QueryRow(query, p.Title, p.Content, p.Category, p.Status).Scan(
		&post.ID, &post.Title, &post.Content, &post.Category, &post.Status,
		&post.CreatedDate, &post.UpdatedDate,
	)

	return post, err
}

func (r *PostRepository) GetAll(limit, offset int) ([]model.Post, error) {
	posts := []model.Post{}

	query := `
		SELECT id, title, content, category, status, created_date, updated_date
		FROM posts
		ORDER BY id DESC
		LIMIT $1 OFFSET $2
	`

	rows, err := r.db.Query(query, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var post model.Post
		if err := rows.Scan(
			&post.ID, &post.Title, &post.Content, &post.Category, &post.Status,
			&post.CreatedDate, &post.UpdatedDate,
		); err != nil {
			return nil, err
		}
		posts = append(posts, post)
	}

	return posts, rows.Err()
}

func (r *PostRepository) GetByStatus(status string, limit, offset int) ([]model.Post, error) {
	posts := []model.Post{}

	query := `
		SELECT id, title, content, category, status, created_date, updated_date
		FROM posts
		WHERE status = $1
		ORDER BY id DESC
		LIMIT $2 OFFSET $3
	`

	rows, err := r.db.Query(query, status, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var post model.Post
		if err := rows.Scan(
			&post.ID, &post.Title, &post.Content, &post.Category, &post.Status,
			&post.CreatedDate, &post.UpdatedDate,
		); err != nil {
			return nil, err
		}
		posts = append(posts, post)
	}

	return posts, rows.Err()
}

func (r *PostRepository) CountByStatus(status string) (int, error) {
	var count int
	err := r.db.QueryRow(`SELECT COUNT(*) FROM posts WHERE status = $1`, status).Scan(&count)
	return count, err
}

func (r *PostRepository) GetByID(id int) (model.Post, error) {
	var post model.Post

	query := `
		SELECT id, title, content, category, status, created_date, updated_date
		FROM posts
		WHERE id = $1
	`

	err := r.db.QueryRow(query, id).Scan(
		&post.ID, &post.Title, &post.Content, &post.Category, &post.Status,
		&post.CreatedDate, &post.UpdatedDate,
	)

	if errors.Is(err, sql.ErrNoRows) {
		return post, ErrNotFound
	}

	return post, err
}

func (r *PostRepository) Update(id int, p model.PostRequest) (model.Post, error) {
	var post model.Post

	query := `
		UPDATE posts
		SET title = $1, content = $2, category = $3, status = $4, updated_date = now()
		WHERE id = $5
		RETURNING id, title, content, category, status, created_date, updated_date
	`

	err := r.db.QueryRow(query, p.Title, p.Content, p.Category, p.Status, id).Scan(
		&post.ID, &post.Title, &post.Content, &post.Category, &post.Status,
		&post.CreatedDate, &post.UpdatedDate,
	)

	if errors.Is(err, sql.ErrNoRows) {
		return post, ErrNotFound
	}

	return post, err
}

func (r *PostRepository) Delete(id int) error {
	result, err := r.db.Exec(`DELETE FROM posts WHERE id = $1`, id)
	if err != nil {
		return err
	}

	rows, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return ErrNotFound
	}

	return nil
}
