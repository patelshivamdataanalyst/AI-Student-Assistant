# AI Student Assistant - Development Guide

This guide walks through setting up the development environment for the AI Student Assistant project.

## Prerequisites

Before starting, ensure you have the following installed:

| Tool | Version | How to Install |
|------|---------|---------------|
| Node.js | 20.x | [nvm](https://github.com/nvm-sh/nvm) - `nvm install 20` |
| pnpm | 9.15.0+ | `npm install -g pnpm@9.15.0` |
| Docker | Latest | [Docker Desktop](https://www.docker.com/products/docker-desktop/) |
| Git | Latest | [git-scm.com](https://git-scm.com/) |
| VS Code | Latest | [code.visualstudio.com](https://code.visualstudio.com/) |

## VS Code Extensions

The project includes a `.vscode/extensions.json` with recommended extensions. When you open the project in VS Code, you'll be prompted to install them:

- **ESLint** - Linting
- **Prettier** - Code formatting
- **Prisma** - Database schema support
- **Tailwind CSS** - IntelliSense for Tailwind classes

## One-Command Setup

```bash
# 1. Clone the repository
git clone https://github.com/patelshivamdataanalyst/AI-Student-Assistant.git
cd AI-Student-Assistant

# 2. Run the setup script
pnpm setup
```

The `pnpm setup` script will:
1. Install all dependencies across the monorepo
2. Copy `.env.example` to `.env` files (API, Web, root)
3. Generate the Prisma client
4. Run database migrations
5. Seed the database with development data
6. Validate environment variables

## Environment Variables

After setup, edit the `.env` files to add your configuration:

### Root `.env`
```env
DATABASE_URL=postgresql://asa_user:asa_password@localhost:5432/asa_student_assistant
GROQ_API_KEY=your_groq_api_key_here
```

### `apps/api/.env`
```env
PORT=4000
NODE_ENV=development
AI_PROVIDER=groq
AI_ENABLED=true
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.1-70b-versatile
GROQ_BASE_URL=https://api.groq.com/openai/v1
CORS_ORIGIN=http://localhost:3000
DATABASE_URL=postgresql://asa_user:asa_password@localhost:5432/asa_student_assistant
```

### `apps/web/.env`
```env
VITE_API_URL=http://localhost:4000
```

Get your Groq API key from [https://console.groq.com](https://console.groq.com).

## Database Setup

### Using Docker Compose (Recommended)

```bash
# Start PostgreSQL and Redis
docker-compose up -d

# Check database health
docker-compose ps
```

### Using Local PostgreSQL

If you have PostgreSQL installed locally, create the database:

```sql
CREATE DATABASE asa_student_assistant;
CREATE USER asa_user WITH PASSWORD 'asa_password';
GRANT ALL PRIVILEGES ON DATABASE asa_student_assistant TO asa_user;
```

### Prisma Commands

| Command | Description |
|---------|-------------|
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:migrate` | Run migrations |
| `pnpm db:push` | Push schema to database |
| `pnpm db:studio` | Open Prisma Studio GUI |
| `pnpm db:seed` | Seed development data |

### Reset Database

```bash
node scripts/reset-db.js
```

## AI Service Mocking

For offline development without a Groq API key, the project includes MSW mock handlers:

**File:** `apps/web/src/mocks/handlers.ts`

These mock all API endpoints including health, summarization, question generation, and chat. Import them in your test setup or development entry point to use mocked responses.

## Validation Script

Verify your environment variables are configured correctly:

```bash
node scripts/validate-env.js
```

## Available Scripts

### Root

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all development servers (API: 4000, Web: 3000) |
| `pnpm setup` | One-command full environment setup |
| `pnpm build` | Build all packages |
| `pnpm test` | Run all tests |
| `pnpm test --filter=@asa/web` | Run web tests only |
| `pnpm test --filter=@asa/api` | Run API tests only |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | TypeScript type checking |
| `pnpm format` | Format with Prettier |

### Database (from root)

| Command | Description |
|---------|-------------|
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:migrate` | Run migrations |
| `pnpm db:push` | Push schema |
| `pnpm db:seed` | Seed development data |
| `pnpm db:studio` | Open Prisma Studio |

## Creating Migrations

1. Edit `packages/db/prisma/schema.prisma`
2. Generate migration: `pnpm db:migrate`
3. The migration will be created in `packages/db/prisma/migrations/`
4. Commit the migration files

## Running Tests

```bash
# All tests
pnpm test

# Specific package
pnpm test --filter=@asa/api
pnpm test --filter=@asa/web
pnpm test --filter=@asa/ui

# With coverage
pnpm test:coverage --filter=@asa/api
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `GROQ_API_KEY` not set | Add your key to `.env` files from [Groq Console](https://console.groq.com) |
| Database connection failed | Ensure Docker Compose is running: `docker-compose up -d` |
| Port 4000 already in use | Change `PORT` in `apps/api/.env` |
| Prisma client missing | Run `pnpm db:generate` |
| TypeScript errors | Run `pnpm typecheck` to see all errors |
| Lint errors | Run `pnpm lint` to see all warnings/errors |

## Project Structure

```
asa-student-assistant/
├── apps/
│   ├── api/           # Express backend API (port 4000)
│   ├── web/           # React/Vite frontend (port 3000)
│   └── admin/         # Future admin dashboard
├── packages/
│   ├── ui/            # Shared design system components
│   ├── config/        # Shared ESLint/TypeScript/Prettier configs
│   ├── types/         # Shared TypeScript types
│   ├── db/            # Prisma schema & migrations
│   └── ai/            # Groq client, pipelines, prompts
├── scripts/           # Setup, validation, reset scripts
├── docs/              # Documentation and ADRs
├── docker-compose.yml # Local PostgreSQL + Redis
└── .nvmrc             # Node.js version
```

## Ports

| Service | Port |
|---------|------|
| API | 4000 |
| Web | 3000 |
| PostgreSQL | 5432 |
| Redis | 6379 |

---
*Last updated: December 2026*
