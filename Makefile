# Makefile for Authentication Service
# Provides automation tools for development and deployment

.PHONY: help install build start dev test test-e2e test-cov lint format clean docker-build docker-up docker-down check-deps

# Default target
help: ## Show this help message
	@echo "Available commands:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# Development commands
install: ## Install all dependencies
	@echo "Installing dependencies..."
	yarn install
	@echo "Dependencies installed successfully!"

build: ## Build the application
	@echo "Building application..."
	yarn build
	@echo "Build completed!"

start: ## Start the application in production mode
	@echo "Starting application..."
	yarn start:prod

dev: ## Start the application in development mode
	@echo "Starting development server..."
	yarn start:dev

# Testing commands
test: ## Run unit tests
	@echo "Running unit tests..."
	yarn test

test-cov: ## Run tests with coverage
	@echo "Running tests with coverage..."
	yarn test:cov

test-db-up: ## Start test database
	@echo "Starting test database..."
	docker-compose -f docker-compose.test.yml up test-db

test-db-down: ## Stop test database
	@echo "Stopping test database..."
	docker-compose -f docker-compose.test.yml down


	# Database / Migrations
migration-run: ## Run all pending TypeORM migrations
	@echo "Running TypeORM migrations..."
	yarn migration:run

migration-revert: ## Revert the last TypeORM migration
	@echo "Reverting last TypeORM migration..."
	yarn migration:revert

migration-generate: ## Generate a new migration. Usage: make migration-generate NAME=your_migration_name
	@if [ -z "$(NAME)" ]; then echo "Please provide a migration name: make migration-generate NAME=your_migration_name"; exit 1; fi
	@echo "Generating new migration $(NAME)..."
	yarn migration:generate -n $(NAME)

migration-create: ## Create a new empty migration. Usage: make migration-create NAME=your_migration_name
	@if [ -z "$(NAME)" ]; then echo "Please provide a migration name: make migration-create NAME=your_migration_name"; exit 1; fi
	@echo "Creating empty migration $(NAME)..."
	yarn migration:create --name $(NAME)

test-container: ## Run tests in Docker container
	@echo "Running tests in Docker container..."
	docker-compose -f docker-compose.test.yml up --build --abort-on-container-exit test-app

test-container-e2e: ## Run E2E tests in Docker container
	@echo "Running E2E tests in Docker container..."
	docker-compose -f docker-compose.test.yml run --rm test-app yarn test:e2e

test-all: test-db-up test test-e2e test-db-down ## Run all tests with test database

test-all-container: ## Run all tests in Docker containers
	@echo "Running all tests in Docker containers..."
	docker-compose -f docker-compose.test.yml up --build --abort-on-container-exit

# Code quality commands
lint: ## Run ESLint
	@echo "Running ESLint..."
	yarn lint

format: ## Format code with Prettier
	@echo "Formatting code..."
	yarn format

# Docker commands
docker-build: ## Build Docker image
	@echo "Building Docker image..."
	docker build -t auth-service .

docker-up: ## Start services with Docker Compose
	@echo "Starting services with Docker Compose..."
	docker-compose up -d
	@echo "Services started! API available at http://localhost:8000"
	@echo "Swagger documentation available at http://localhost:8000/api/docs"

docker-down: ## Stop Docker Compose services
	@echo "Stopping Docker Compose services..."
	docker-compose down

docker-logs: ## Show Docker Compose logs
	docker-compose logs -f

# Environment setup
check-deps: ## Check if all required dependencies are installed
	@echo "Checking dependencies..."
	@command -v node >/dev/null 2>&1 || { echo "Node.js is not installed. Please install Node.js 18+"; exit 1; }
	@command -v yarn >/dev/null 2>&1 || { echo "Yarn is not installed. Please install Yarn"; exit 1; }
	@command -v docker >/dev/null 2>&1 || { echo "Docker is not installed. Please install Docker"; exit 1; }
	@command -v docker-compose >/dev/null 2>&1 || { echo "Docker Compose is not installed. Please install Docker Compose"; exit 1; }
	@echo "All dependencies are installed!"

setup-env: ## Setup environment files
	@echo "Setting up environment files..."
	@if [ ! -f .env ]; then cp env.example .env; echo "Created .env from env.example"; fi
	@if [ ! -f docker.env ]; then cp docker.env.example docker.env; echo "Created docker.env from docker.env.example"; fi
	@echo "Environment files setup complete!"

# Cleanup commands
clean: ## Clean build artifacts and node_modules
	@echo "Cleaning build artifacts..."
	rm -rf dist/
	rm -rf node_modules/
	rm -rf coverage/
	@echo "Cleanup completed!"

# Development workflow
dev-setup: check-deps install setup-env ## Complete development setup
	@echo "Development setup completed!"
	@echo "Next steps:"
	@echo "1. Update .env and docker.env with your configuration"
	@echo "2. Run 'make docker-up' to start the database"
	@echo "3. Run 'make dev' to start the development server"

# Production deployment
prod-build: clean install build ## Build for production
	@echo "Production build completed!"

# Quick commands
quick-start: docker-up dev ## Quick start for development
	@echo "Quick start completed! Services are running."

