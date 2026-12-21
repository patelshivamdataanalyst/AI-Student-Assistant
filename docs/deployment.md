# AI Student Assistant - Deployment Guide

## Overview

This guide covers deployment procedures for the AI Student Assistant application.

## Environment Variables

### Required

| Variable | Description | Example |
|----------|-------------|---------|
| DATABASE_URL | PostgreSQL connection string | postgresql://user:pass@host:5432/db |
| GROQ_API_KEY | Groq API key from https://console.groq.com/keys | gsk_... |

### Optional

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 4000 | API server port |
| NODE_ENV | development | Environment mode |
| AI_PROVIDER | groq | AI provider (groq) |
| AI_ENABLED | true | Enable AI features |
| GROQ_MODEL | llama-3.1-70b-versatile | Groq model name |
| GROQ_BASE_URL | https://api.groq.com/openai/v1 | Groq API base URL |
| CORS_ORIGIN | http://localhost:3000 | CORS origin |
| VITE_API_URL | http://localhost:4000 | Web API URL |

## Groq Configuration

### Getting a Groq API Key

1. Visit https://console.groq.com/keys
2. Create a new API key
3. Copy the key (starts with `gsk_`)

### Local Development

1. Copy the environment template:
   ```bash
   cp .env.example .env
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   ```

2. Edit `.env` and add your `GROQ_API_KEY`:
   ```
   GROQ_API_KEY=gsk_your_actual_key_here
   GROQ_MODEL=llama-3.1-70b-versatile
   ```

3. Never commit real API keys to version control.

### Production Deployment

1. Add `GROQ_API_KEY` to your hosting platform's environment variables
2. Set `AI_PROVIDER=groq` and `AI_ENABLED=true`
3. Restart the backend after adding the key
4. Verify with: `curl https://your-api-url/health`

## Security

- Never commit real API keys to Git
- Never expose API keys in frontend code
- Never log API keys server-side
- Use placeholder values only in `.env.example`
- `.env` files are in `.gitignore`

## Health Checks

```bash
# API health
curl https://your-api-url/health

# AI service health
curl https://your-api-url/api/ai/health
```
