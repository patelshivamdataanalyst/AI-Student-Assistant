# AI Student Assistant

AI Student Assistant is a monorepo Turborepo project providing AI-powered study tools for students, including chat, summarization, question generation, and study notes.

## Quick Start

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env
# Edit .env and add your GROQ_API_KEY and DATABASE_URL

# Generate Prisma client
pnpm db:generate

# Run database migrations
pnpm db:migrate

# Start all development servers (API: 4000, Web: 3000)
pnpm dev
```

## Project Structure

```
apps/       # Applications (api, web, admin)
packages/   # Shared packages (ui, config, types, db, ai)
docs/       # Documentation and Architecture Decision Records
tools/      # Build scripts and CLI tools
```

## Documentation

- [Architecture Overview](./docs/ARCHITECTURE.md) - System design and tech stack
- [Architecture Decision Records](./docs/adr/) - 10 ADRs covering all foundational decisions
- [Development Guide](./CLAUDE.md) - Local development setup and workflow

## Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all dev servers |
| `pnpm build` | Build all packages |
| `pnpm test` | Run all tests |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | TypeScript type checking |
| `pnpm format` | Format with Prettier |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:migrate` | Run database migrations |

## Tech Stack

- **Frontend:** React, Vite, React Router, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL, Prisma ORM
- **AI:** Groq (Llama models)
- **Package Manager:** pnpm
- **Monorepo:** Turborepo

## License

Private
