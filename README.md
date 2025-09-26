# Authentication Service

A comprehensive authentication service built with NestJS that provides traditional email/password authentication and social login integration (Google, Facebook) with Single Sign-On (SSO) capabilities.

## Features

- ✅ **Email/Password Authentication** - Secure registration and login with bcrypt password hashing
- ✅ **JWT Token Management** - Access tokens and refresh tokens with secure rotation
- ✅ **Google OAuth Integration** - Google OAuth 2.0 authentication
- ✅**Facebook OAuth Integration** - Facebook OAuth 2.0
- ✅ **Single Sign-On (SSO)** - Seamless authentication across devices
- ✅ **Security Features** - Rate limiting, input validation, data sanitization
- ✅ **User Profile Management** - Basic user profiles with social provider data
- ✅ **Docker Support** - Containerized application with Docker Compose
- ✅ **API Documentation** - Swagger/OpenAPI documentation
- ✅ **Testing** - Basic test structure
- ✅ **Development Automation** - Makefile for common development tasks

## Quick Start

### Prerequisites

- Node.js 18+
- Yarn package manager
- Docker and Docker Compose
- PostgreSQL (or use Docker)

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd test_task_backend_interactive_dev_lyudvig_asoyan
   ```

2. **Quick setup with Makefile**

   ```bash
   make dev-setup
   ```

3. **Or manual setup**

   ```bash
   # Install dependencies
   yarn install

   # Setup environment files
   cp env.example .env
   cp docker.env.example docker.env

   # Update configuration in .env and docker.env files
   ```

4. **Start the services**

   ```bash
   # Start database and application
   make docker-up

   # Or start only database
   docker-compose up -d db

   # Start development server
   make dev
   ```

5. **Access the application**
   - API: http://localhost:8000
   - Swagger Documentation: http://localhost:8000/api/docs

## Development

### Available Commands

Use the Makefile for common development tasks:

```bash
# Show all available commands
make help

# Development
make dev              # Start development server
make build            # Build the application
make start            # Start production server

# Testing
make test             # Run unit tests
make test-cov         # Run tests with coverage

# Code Quality
make lint             # Run ESLint
make format           # Format code with Prettier

# Docker
make docker-up        # Start services with Docker Compose
make docker-down      # Stop Docker Compose services
make docker-logs      # Show Docker Compose logs

# Environment
make check-deps       # Check if all dependencies are installed
make setup-env        # Setup environment files
make clean            # Clean build artifacts
```

### Environment Configuration

The application uses environment variables for configuration. Copy the example files and update them:

```bash
cp env.example .env
cp docker.env.example docker.env
```

**Key configuration variables:**

- `JWT_SECRET` - Secret key for JWT access tokens
- `JWT_REFRESH_SECRET` - Secret key for JWT refresh tokens
- `DB_CONFIG_*` - Database connection settings
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` - Google OAuth credentials
- `FACEBOOK_APP_ID` / `FACEBOOK_APP_SECRET` - Facebook OAuth credentials

## API Endpoints

### Authentication

- `POST /v1/auth/register` - Register a new user
- `POST /v1/auth/login` - Login with email/password
- `POST /v1/auth/refresh` - Refresh access token
- `POST /v1/auth/google` - Google OAuth login
- `POST /v1/auth/facebook` - Facebook OAuth login

### User Management

- `GET /v1/users/profile` - Get user profile (protected)
- `PUT /v1/users/profile` - Update user profile (protected)

## Testing

The project includes comprehensive testing:

```bash
# Run all tests
make test

# Run tests with coverage
make test-cov
```

Tests are executed in separate containers to ensure isolation and consistency.

## Docker Deployment

### Development

```bash
# Start all services
make docker-up

# View logs
make docker-logs

# Stop services
make docker-down
```

### Production

```bash
# Build production image
make prod-build

# Deploy with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

## Security Features

- **Password Security**: bcrypt hashing with salt rounds
- **JWT Security**: Separate secrets for access and refresh tokens
- **Rate Limiting**: Global rate limiting to prevent abuse
- **Input Validation**: Comprehensive validation using class-validator
- **Data Sanitization**: Automatic sanitization of user inputs
- **CORS Protection**: Configurable CORS policies
- **CSRF Protection**: Built-in CSRF protection
- **XSS Prevention**: Input sanitization and output encoding

## Architecture

The application follows NestJS best practices with:

- **Modular Architecture**: Separate modules for auth, users, and core functionality
- **Dependency Injection**: Clean dependency management
- **Guards and Interceptors**: Security and response transformation
- **DTOs**: Data transfer objects for API contracts
- **Entities**: TypeORM entities for database mapping
- **Services**: Business logic separation
- **Configuration**: Environment-based configuration management

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License
