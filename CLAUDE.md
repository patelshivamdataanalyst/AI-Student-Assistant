# AI Student Assistant (ASA) - Development Guide

## Project Structure (Monorepo with Turborepo)

```
├── apps/
│   ├── api/           # Backend API (Node.js/Express/TypeScript)
│   │   ├── src/
│   │   │   ├── config/         # Configuration
│   │   │   ├── routes/         # API routes
│   │   │   ├── services/       # Business logic (Groq, Conversation)
│   │   │   └── index.ts        # Entry point
│   │   ├── tests/              # Vitest tests
│   │   ├── prisma/             # Prisma schema & migrations
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── web/           # Frontend (React/TypeScript/Vite)
│   │   ├── src/
│   │   │   ├── components/     # React components
│   │   │   ├── services/       # API client
│   │   │   ├── types/          # TypeScript types (re-exports from @asa/types)
│   │   │   ├── App.tsx         # Main app
│   │   │   └── main.tsx        # Entry point
│   │   ├── tests/              # Vitest tests
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── vite.config.ts
│   └── admin/         # Admin dashboard (future)
├── packages/
│   ├── ui/            # Shared React component library with Design System
│   │   ├── src/
│   │   │   ├── components/     # UI components (Button, Input, Card, etc.)
│   │   │   ├── styles/         # Design system CSS (design-system.css)
│   │   │   ├── hooks/          # Custom hooks
│   │   │   ├── utils/          # Utility functions
│   │   │   ├── types.ts        # Component types
│   │   │   └── index.ts        # Main exports
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── vite.config.ts
│   ├── config/        # Shared ESLint, TypeScript, Prettier configs
│   │   ├── eslint.config.js
│   │   ├── prettier.config.js
│   │   └── package.json
│   ├── types/         # Shared TypeScript types/interfaces
│   │   ├── src/index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── db/            # Database schema, migrations, Prisma client
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── seed.ts
│   │   ├── src/index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── ai/            # AI prompts, pipelines, Groq client
│       ├── src/
│       │   ├── client.ts       # GroqClient wrapper
│       │   ├── prompts/        # System prompts & templates
│       │   ├── pipelines/      # High-level AI workflows
│       │   └── utils.ts        # Token estimation, rate limiting
│       ├── package.json
│       └── tsconfig.json
├── tools/             # Build scripts, generators, CLI tools
├── docs/              # Documentation
├── .github/
│   └── workflows/     # GitHub Actions CI/CD
├── turbo.json         # Turborepo configuration
├── pnpm-workspace.yaml
├── package.json       # Root package.json with workspaces
├── tsconfig.base.json # Base TypeScript config
├── .env.example       # Environment variables template
└── CLAUDE.md          # This file
```

## Local Development

### Prerequisites
- Node.js 20+
- pnpm 9.15.0+ (install with `npm install -g pnpm@9.15.0`)
- Groq API key (get from https://console.groq.com)
- PostgreSQL database (for full functionality)

### Setup

1. **Install dependencies (from root)**
   ```bash
   pnpm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   # Edit .env files and add your GROQ_API_KEY and DATABASE_URL
   ```

3. **Generate Prisma client**
   ```bash
   pnpm db:generate
   ```

4. **Run database migrations (optional, for full setup)**
   ```bash
   pnpm db:migrate
   ```

5. **Start all development servers**
   ```bash
   pnpm dev
   ```
   - API: http://localhost:4000
   - Web: http://localhost:3000 (proxies /api to API service)

### Individual App Development

```bash
# API only
pnpm dev --filter=@asa/api

# Web only
pnpm dev --filter=@asa/web

# UI package (build watch mode)
pnpm dev --filter=@asa/ui
```

### Ports
- API: 4000
- Web: 3000 (proxies /api to API service)

## Available Scripts (Root)

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all dev servers |
| `pnpm build` | Build all packages |
| `pnpm test` | Run all tests |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | TypeCheck all packages |
| `pnpm format` | Format with Prettier |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:push` | Push schema to database |
| `pnpm db:migrate` | Run migrations |
| `pnpm db:studio` | Open Prisma Studio |

## API Endpoints

### Chat
- `POST /api/ai/chat/conversations` - Create new conversation
- `POST /api/ai/chat/conversations/:id/messages` - Send message (supports streaming with `stream: true`)
- `GET /api/ai/chat/conversations/:id` - Get conversation
- `DELETE /api/ai/chat/conversations/:id` - Delete conversation

### Summarization
- `POST /api/ai/summarize` - Summarize text
  - Body: `{ text: string, maxLength?: number, style?: 'concise'|'detailed'|'bullet-points' }`

### Question Generation
- `POST /api/ai/generate-questions` - Generate MCQs
  - Body: `{ topic: string, count?: number, notes?: string, difficulty?: 'easy'|'medium'|'hard' }`

### Health
- `GET /health` - Health check (includes database)
- `GET /api/ai/health` - AI health check

## Environment Variables

### Root (.env)
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| DATABASE_URL | **Yes** | - | PostgreSQL connection string |
| GROQ_API_KEY | **Yes** | - | Groq API key |

### API (apps/api/.env)
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| PORT | No | 4000 | Server port |
| NODE_ENV | No | development | Environment |
| AI_PROVIDER | No | groq | AI provider |
| AI_ENABLED | No | true | Enable AI features |
| GROQ_API_KEY | **Yes** | - | Groq API key |
| GROQ_MODEL | No | llama-3.1-70b-versatile | Groq model |
| GROQ_BASE_URL | No | https://api.groq.com/openai/v1 | Groq API base URL |
| CORS_ORIGIN | No | http://localhost:3000 | CORS origin |
| DATABASE_URL | **Yes** | - | PostgreSQL connection string |

### Web (apps/web/.env)
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| VITE_API_URL | No | http://localhost:4000 | API base URL |

## Testing

### Run all tests
```bash
pnpm test
```

### Run tests for specific package
```bash
pnpm test --filter=@asa/api
pnpm test --filter=@asa/web
pnpm test --filter=@asa/ui
```

### Test Coverage
```bash
pnpm test:coverage --filter=@asa/api
pnpm test:coverage --filter=@asa/web
```

## Groq Rate Limits
- See: https://console.groq.com/docs/rate-limits
- Default: 30 requests/minute, 6000 tokens/minute
- Handle 429 responses with Retry-After header

## Deployment

### Build
```bash
pnpm build
```

### Docker (optional)
Create Dockerfiles for each service and use docker-compose.

## Code Style
- TypeScript strict mode
- ESLint with TypeScript rules (shared config in @asa/config)
- Prettier for formatting (shared config in @asa/config)
- Conventional commits
- Husky pre-commit hooks

## Troubleshooting

### API Key Issues
- Ensure GROQ_API_KEY is set in .env
- Check Groq dashboard for key validity and quota

### Database Issues
- Ensure DATABASE_URL is correct
- Run `pnpm db:generate` after schema changes
- Run `pnpm db:migrate` for migrations

### CORS Errors
- Ensure CORS_ORIGIN matches web dev server URL
- Check proxy configuration in apps/web/vite.config.ts

### Streaming Issues
- Ensure `stream: true` in request body
- Check for proper SSE handling on frontend
- Verify no buffering proxies in between

## Dependencies

### API (@asa/api)
- express - Web framework
- @asa/ai - AI client & pipelines
- @asa/db - Database client (Prisma)
- @asa/types - Shared types
- cors - CORS handling
- dotenv - Environment variables
- uuid - Unique IDs
- zod - Validation

### Web (@asa/web)
- @asa/ui - Shared component library
- @asa/types - Shared types
- react - UI library
- react-dom - React DOM
- react-router-dom - Routing

### UI (@asa/ui)
- react - Peer dependency
- react-dom - Peer dependency
- clsx - Class name utility
- tailwind-merge - Tailwind class merging

### Shared Config (@asa/config)
- eslint - Linting
- @typescript-eslint/* - TypeScript ESLint
- eslint-plugin-react - React ESLint
- eslint-plugin-react-hooks - React Hooks ESLint
- prettier - Formatting

## Feature Flags
- `AI_ENABLED=false` - Disable all AI endpoints (returns 503)
- `AI_PROVIDER` - Switch provider (currently only groq supported)

## Design System (ASA-17)
The design system is implemented in `@asa/ui/src/styles/design-system.css` and includes:
- Color palette (primary, secondary, semantic)
- Typography scale (font families, sizes, weights, line heights)
- Spacing system (4px base unit)
- Border radius, shadows, transitions, z-index
- Dark mode support via `[data-theme="dark"]`
- Accessibility: reduced motion, high contrast, focus indicators
- Interactive showcase at `/design-system` tab in web app

## Monorepo Benefits
- **Shared code**: Types, UI components, config, AI logic shared across apps
- **Atomic changes**: Single PR can update multiple packages
- **Independent versioning**: Each package can be published separately
- **Build caching**: Turborepo caches builds for faster CI
- **Type safety**: Shared types ensure consistency across API and Web