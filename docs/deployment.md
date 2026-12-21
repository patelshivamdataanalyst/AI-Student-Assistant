# AI Student Assistant - Deployment Guide

## Overview

This guide covers deployment procedures for the AI Student Assistant application across different environments.

## Environments

| Environment | URL | Purpose |
|-------------|-----|---------|
| Development | localhost:4000 (API), localhost:3000 (Web) | Local development |
| Staging | https://staging-api.asa-student-assistant.com | Pre-production testing |
| Production | https://api.asa-student-assistant.com | Live user traffic |

## Prerequisites

- Node.js 20.x
- pnpm 9.15.0+
- PostgreSQL 15+
- Docker & Docker Compose
- Groq API key
- Docker Hub account (for container images)

## Local Development

### 1. Start Dependencies

```bash
# Start PostgreSQL and Redis
docker-compose up -d

# Verify services are running
docker-compose ps
```

### 2. Set Up Environment

```bash
# Copy environment templates
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

# Edit .env files and add your GROQ_API_KEY
```

### 3. Install and Initialize

```bash
# One-command setup
pnpm setup

# Or manual steps:
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

### 4. Start Development Servers

```bash
pnpm dev
```

- API: http://localhost:4000
- Web: http://localhost:3000

## Docker Deployment

### Build Images

```bash
# Build all images
docker build -t asa-api:latest -f apps/api/Dockerfile .
docker build -t asa-web:latest -f apps/web/Dockerfile .

# Push to registry
docker push asa-api:latest
docker push asa-web:latest
```

### Run with Docker Compose (Production)

```bash
docker-compose -f docker-compose.prod.yml up -d
```

## CI/CD Deployment

### GitHub Actions Pipeline

The project uses GitHub Actions for CI/CD:

1. **Pull Request:** Lint, typecheck, unit tests, build, db migration check
2. **Merge to Main:** Integration tests, E2E tests, Docker build, deploy to staging
3. **Release:** Version bump, changelog, Docker build, deploy to production

### Manual Release

```bash
# Trigger release via GitHub Actions workflow_dispatch
# Select version bump type (patch/minor/major) and environment
```

## Environment Variables

### Required

| Variable | Description | Example |
|----------|-------------|---------|
| DATABASE_URL | PostgreSQL connection string | postgresql://user:pass@host:5432/db |
| GROQ_API_KEY | Groq API key | gsk_... |

### Optional

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 4000 | API server port |
| NODE_ENV | development | Environment mode |
| AI_PROVIDER | groq | AI provider |
| AI_ENABLED | true | Enable AI features |
| GROQ_MODEL | llama-3.1-70b-versatile | AI model |
| CORS_ORIGIN | http://localhost:3000 | CORS origin |
| VITE_API_URL | http://localhost:4000 | Web API URL |

## Health Checks

```bash
# API health
curl https://api.asa-student-assistant.com/health

# AI service health
curl https://api.asa-student-assistant.com/api/ai/health
```

## Rollback Procedure

1. Revert to previous Docker image tag
2. Restart application containers
3. Verify health checks pass
4. If database migration caused issues, revert migration and rollback database

## Monitoring

- Application logs: Docker / CloudWatch
- Error tracking: Sentry
- Uptime monitoring: Configured via GitHub Actions
- Performance: Response time tracking
