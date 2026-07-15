.PHONY: dev build run test clean install-air deps fmt lint setup docker-build docker-run migrate-up migrate-down migrate-create

DB_URL=postgres://postgres:postgres@localhost:5432/article?sslmode=disable

dev: install-air
	air

build:
	go build -o bin/app main.go

run: build
	./bin/app

test:
	go test ./...

test-cover:
	go test -cover ./...

install-air:
	@which air > /dev/null || go install github.com/cosmtrek/air@latest

deps:
	go mod tidy

clean:
	rm -rf bin/ tmp/
	go clean

fmt:
	go fmt ./...

lint:
	golangci-lint run

setup: deps
	cp .env.example .env
	mkdir -p logs

docker-build:
	docker build -t gin-starter .

docker-run:
	docker run -p 4000:4000 gin-starter

migrate-up:
	migrate -path migrations -database "$(DB_URL)" up

migrate-down:
	migrate -path migrations -database "$(DB_URL)" down

migrate-create:
	migrate create -ext sql -dir migrations -seq $(name)
