.PHONY: help install dev backend frontend migrate makemigrations test lint docker-up docker-down docker-build
help:
	@grep -E '^[a-zA-Z_-]+:.*?##' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "} {printf "%-20s %s\n", $$1, $$2}'
install: ## Install deps
	cd backend && pip install -r requirements/local.txt && cd ../frontend && npm install
backend: ## Run backend
	cd backend && python manage.py runserver
frontend: ## Run frontend
	cd frontend && npm run dev
migrate: ## Migrate
	cd backend && python manage.py migrate
makemigrations: ## Makemigrations
	cd backend && python manage.py makemigrations
test: ## Tests
	cd backend && python manage.py test && cd ../frontend && npm run build
lint: ## Lint
	cd frontend && npm run lint
docker-up: ## Up
	docker compose up -d
docker-down: ## Down
	docker compose down
docker-build: ## Build
	docker compose build
dev: ## Dev
	@echo "Run make backend and make frontend in separate terminals"
