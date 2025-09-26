# Authentication Service Design Document

## Overview

This document outlines the design and implementation of a comprehensive authentication service built with NestJS that provides traditional email/password authentication and social login integration with Single Sign-On (SSO) capabilities.

## Architecture

### Technology Stack

- **Framework**: NestJS (Node.js)
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT tokens with Passport.js strategies
- **Containerization**: Docker & Docker Compose
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest with Supertest

### Core Components

1. **Authentication Module** (`src/resources/auth/`)
   - Handles user registration, login, and token management
   - Implements OAuth strategies for social login
   - Manages JWT access and refresh tokens

2. **Users Module** (`src/resources/users/`)
   - Manages user profiles and data
   - Handles user creation and updates
   - Manages refresh token storage

3. **Core Module** (`src/core/`)
   - Shared utilities, guards, interceptors
   - Database entities and configurations
   - Security and validation components

## Authentication Flow

### Traditional Email/Password Authentication

```mermaid
sequenceDiagram
    participant Client
    participant AuthController
    participant AuthService
    participant UsersService
    participant Database

    Client->>AuthController: POST /v1/auth/register
    AuthController->>UsersService: findByEmail()
    UsersService->>Database: Query user by email
    Database-->>UsersService: User not found
    UsersService->>UsersService: Hash password
    UsersService->>Database: Create user
    AuthController->>AuthService: createTokensResponse()
    AuthService->>AuthService: Generate JWT tokens
    AuthService-->>AuthController: Access & Refresh tokens
    AuthController-->>Client: Registration successful
```

### Google OAuth Authentication

```mermaid
sequenceDiagram
    participant Client
    participant AuthController
    participant GoogleStrategy
    participant AuthService
    participant UsersService
    participant Database

    Client->>AuthController: POST /v1/auth/google
    AuthController->>GoogleStrategy: Authenticate with Google
    GoogleStrategy->>Google: OAuth flow
    Google-->>GoogleStrategy: User profile data
    GoogleStrategy-->>AuthController: Google user data
    AuthController->>AuthService: googleLogin()
    AuthService->>UsersService: findByGoogleId()
    UsersService->>Database: Query by Google ID
    Database-->>UsersService: User found/not found
    AuthService->>AuthService: Generate JWT tokens
    AuthService-->>AuthController: Access & Refresh tokens
    AuthController-->>Client: Login successful
```

## Security Implementation

### Password Security

- **Hashing**: bcrypt with salt rounds (10)
- **Storage**: Passwords are never stored in plain text
- **Validation**: Strong password requirements via class-validator

### JWT Token Security

- **Access Tokens**: Short-lived (15 minutes) for API access
- **Refresh Tokens**: Long-lived (7 days) for token renewal
- **Secrets**: Separate secrets for access and refresh tokens
- **Rotation**: Refresh tokens are rotated on each use

### Rate Limiting

- **Global Rate Limit**: 100,000 requests per minute
- **Implementation**: NestJS ThrottlerGuard
- **Protection**: Prevents brute force attacks

### Input Validation & Sanitization

- **Validation**: class-validator for request validation
- **Sanitization**: class-sanitizer for input cleaning
- **XSS Prevention**: Automatic sanitization of user inputs

### CORS Protection

- **Configuration**: Configurable CORS policies
- **Security**: Prevents unauthorized cross-origin requests

## Database Design

### Users Table

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255), -- NULL for OAuth users
    profile_picture_url VARCHAR(500),
    google_id VARCHAR(255) UNIQUE, -- NULL for non-Google users
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### User Refresh Tokens Table

```sql
CREATE TABLE user_refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(500) NOT NULL,
    is_revoked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP NOT NULL
);
```

## API Design

### Authentication Endpoints

#### POST /v1/auth/register

- **Purpose**: Register new user with email/password
- **Request**: `{ email, password, name }`
- **Response**: `{ accessToken }`
- **Security**: Password hashing, email validation

#### POST /v1/auth/login

- **Purpose**: Login with email/password
- **Request**: `{ email, password }`
- **Response**: `{ id, accessToken, refreshToken }`
- **Security**: Credential validation, token generation

#### POST /v1/auth/refresh

- **Purpose**: Refresh access token
- **Request**: `{ refreshToken }`
- **Response**: `{ id, accessToken, refreshToken }`
- **Security**: Token validation, rotation

#### POST /v1/auth/google

- **Purpose**: Google OAuth login
- **Request**: OAuth callback from Google
- **Response**: `{ id, accessToken, refreshToken }`
- **Security**: OAuth 2.0 flow, user creation/linking

### User Management Endpoints

#### GET /v1/users/me

- **Purpose**: Get current user profile
- **Headers**: `Authorization: Bearer <accessToken>`
- **Response**: User profile data
- **Security**: JWT validation

#### PUT /v1/users/me

- **Purpose**: Update user profile
- **Headers**: `Authorization: Bearer <accessToken>`
- **Request**: `{ name?, profilePictureUrl?, googleId? }`
- **Response**: Updated user profile
- **Security**: JWT validation, input sanitization

## Social Login Integration

### Google OAuth 2.0

- **Strategy**: Passport Google OAuth 2.0 strategy
- **Scopes**: email, profile
- **Flow**: Authorization Code flow
- **User Data**: email, name, profile picture, Google ID

### Planned Integrations

- **Facebook OAuth 2.0**: Similar implementation pattern
- **Twitter OAuth 1.0a**: Different flow but same user management

## Security Considerations

### Implemented Security Measures

1. **Password Security**: bcrypt hashing with salt
2. **JWT Security**: Separate secrets, token rotation
3. **Rate Limiting**: Global throttling
4. **Input Validation**: Comprehensive validation
5. **Data Sanitization**: XSS prevention
6. **CORS Protection**: Configurable policies

### Security Challenges & Solutions

#### Challenge: CSRF Protection

- **Current Status**: Not implemented
- **Proposed Solution**: Implement CSRF tokens for state-changing operations
- **Implementation**: Use `csurf` middleware with token validation

#### Challenge: XSS Prevention

- **Current Status**: Basic sanitization
- **Proposed Solution**: Content Security Policy headers
- **Implementation**: Helmet.js integration with CSP configuration

#### Challenge: Session Management

- **Current Status**: JWT-based with refresh token rotation
- **Solution**: Implemented refresh token revocation and rotation

## Production Observability Strategy

### Logging

- **Framework**: Winston for structured logging *(planned)*
- **Levels**: Error, Warn, Info, Debug
- **Format**: JSON with timestamps and request IDs
- **Storage**: Centralized logging service (ELK stack) *(planned)*


### Monitoring

- **Health Checks**: Database connectivity, service status *(planned)*
- **Metrics**: Request rates, response times, error rates *(planned)*
- **Alerting**: Error thresholds, performance degradation *(planned)*

### Error Tracking

- **Implementation**: Centralized error tracking service *(planned)*
- **Data**: Stack traces, user context, request details
- **Response**: Graceful error handling with sanitized messages

## Deployment Architecture

### Docker Configuration

- **Application**: Node.js Alpine image
- **Database**: PostgreSQL 16 Alpine
- **Networking**: Bridge network for service communication
- **Volumes**: Persistent data storage

### Environment Configuration

- **Development**: Local Docker Compose
- **Production**: Container orchestration (Kubernetes/Docker Swarm)
- **Secrets**: Environment variables with secure management

## Testing Strategy

### Unit Tests

- **Coverage**: Service methods, utility functions
- **Framework**: Jest with mocking
- **Focus**: Business logic validation

### Integration Tests

- **Coverage**: API endpoints, database operations
- **Framework**: Supertest with test database
- **Focus**: End-to-end functionality

### E2E Tests

- **Coverage**: Complete authentication flows
- **Framework**: Jest with separate test containers
- **Focus**: User experience validation

## Future Enhancements

### Security Improvements

1. **CSRF Protection**: Implement CSRF tokens
2. **Advanced XSS Prevention**: CSP headers
3. **Security Headers**: Helmet.js integration
4. **Audit Logging**: Security event tracking

### Feature Additions

1. **Multi-Factor Authentication**: TOTP/SMS verification
2. **Account Linking**: Link multiple OAuth providers
3. **Role-Based Access Control**: User roles and permissions
4. **API Key Management**: Service-to-service authentication

### Performance Optimizations

1. **Caching**: Redis for session management
2. **Database Optimization**: Indexing, query optimization
3. **Load Balancing**: Horizontal scaling support
4. **CDN Integration**: Static asset delivery

## Assumptions

1. **Database**: PostgreSQL is available and properly configured
2. **OAuth Providers**: Google OAuth credentials are configured
3. **Environment**: Node.js 18+ runtime environment
4. **Security**: HTTPS is enforced in production
5. **Monitoring**: External monitoring services are available

## Conclusion

This authentication service provides a solid foundation for user authentication with traditional and social login methods. The architecture is designed for scalability, security, and maintainability, with clear separation of concerns and comprehensive security measures.

The implementation follows NestJS best practices and provides a robust API for authentication needs while maintaining security standards and providing clear documentation for developers and operators.
