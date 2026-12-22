# AI Student Assistant

AI-powered student assistant application built with a modern TypeScript monorepo architecture. Features AI chat with streaming responses, text summarization, practice question generation, and a design system - all powered by Groq's LLM API.

## 🚀 Features

| Feature | Description |
|---------|-------------|
| **AI Chat** | Streaming conversational interface with conversation history and message persistence |
| **Summarization** | Summarize text with configurable styles (concise, detailed, bullet-points) |
| **Question Generator** | Generate multiple-choice practice questions with answers and explanations |
| **Design System** | Reusable UI component library with theming support (light/dark mode) |
| **Student Preferences** | User preferences, chat contexts, document management, and study notes |
| **Health Monitoring** | API health checks with AI service and database status |

## 🏗️ Architecture

This is a **Turborepo monorepo** with TypeScript strict mode across all packages:

```
AI-Student-Assistant/
├── apps/
│   ├── api/           # Express.js backend API (port 4000)
│   └── web/           # React frontend with Vite (port 3000)
├── packages/
│   ├── ai/            # AI client, pipelines, and Groq integration
│   ├── ui/            # Shared React component library (design system)
│   ├── db/            # Prisma schema and database utilities
│   ├── types/         # Shared TypeScript types and interfaces
│   └── config/        # Shared ESLint, TypeScript, Prettier configurations
├── docs/              # Documentation (ADRs, deployment guides, etc.)
├── turbo.json         # Turborepo pipeline configuration
├── pnpm-workspace.yaml# pnpm workspace configuration
└── package.json       # Root workspace configuration
```

### Packages

| Package | Name | Purpose |
|---------|------|---------|
| `@asa/api` | Backend | Express.js server with AI routes, Groq integration, conversation management |
| `@asa/web` | Frontend | React + Vite application with routing, theming, and feature tabs |
| `@asa/ui` | UI Library | Reusable design system components (Button, Card, Modal, Tabs, etc.) |
| `@asa/ai` | AI Logic | Groq client wrapper, AI pipelines (chat, summarize, questions, etc.) |
| `@asa/db` | Database | Prisma schema, migrations, and database client |
| `@asa/types` | Types | Shared TypeScript interfaces and error classes |
| `@asa/config` | Config | Shared ESLint, Prettier, and TypeScript configurations |

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Language** | TypeScript 5.x (strict mode) |
| **Backend** | Express.js, Node.js |
| **Frontend** | React 18, Vite, React Router DOM |
| **UI Library** | Custom design system (CSS variables, Tailwind-merge, clsx) |
| **AI Provider** | Groq (LLM API via groq-sdk) |
| **Database** | PostgreSQL, Prisma ORM |
| **Testing** | Vitest |
| **Linting** | ESLint with TypeScript rules |
| **Formatting** | Prettier |
| **Monorepo** | Turborepo, pnpm workspaces |
| **CI/CD** | GitHub Actions |

## 📦 Installation

### Prerequisites

- **Node.js** 20+
- **pnpm** 9.15.0+ (`npm install -g pnpm@9.15.0`)
- **PostgreSQL** 15+ (for full database functionality)
- **Groq API key** (get one at [console.groq.com](https://console.groq.com))

### 1. Clone the Repository

```bash
git clone https://github.com/patelshivamdataanalyst/AI-Student-Assistant.git
cd AI-Student-Assistant
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Set Up Environment Variables

Copy the environment templates and fill in your values:

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Edit `.env` files with your configuration:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `GROQ_API_KEY` | Yes | Your Groq API key from console.groq.com |
| `PORT` | No | API server port (default: 4000) |
| `NODE_ENV` | No | Environment mode (default: development) |
| `AI_PROVIDER` | No | AI provider (default: groq) |
| `AI_ENABLED` | No | Enable AI features (default: true) |
| `GROQ_MODEL` | No | AI model to use |
| `GROQ_BASE_URL` | No | Groq API base URL |
| `CORS_ORIGIN` | No | CORS origin for frontend |
| `VITE_API_URL` | No | Web app API URL (default: http://localhost:4000) |

### 4. Set Up the Database

```bash
# Generate Prisma client
pnpm db:generate

# Run migrations
pnpm db:migrate

# (Optional) Seed the database
pnpm db:seed
```

### 5. Start Development Servers

```bash
# Start all services (API + Web)
pnpm dev
```

- **API:** http://localhost:4000
- **Web:** http://localhost:3000

Or start individually:

```bash
pnpm dev --filter=@asa/api   # API only
pnpm dev --filter=@asa/web   # Web only
```

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all development servers |
| `pnpm build` | Build all packages |
| `pnpm test` | Run all tests |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | TypeScript type checking |
| `pnpm format` | Format code with Prettier |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:migrate` | Run database migrations |
| `pnpm db:studio` | Open Prisma Studio |

### Individual Package Scripts

```bash
pnpm dev --filter=@asa/api    # API development server
pnpm dev --filter=@asa/web    # Web development server
pnpm dev --filter=@asa/ui     # UI package watch mode
```

## 🔌 API Endpoints

### Chat

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/ai/chat/conversations` | Create a new conversation |
| `POST` | `/api/ai/chat/conversations/:id/messages` | Send a message (supports streaming) |
| `GET` | `/api/ai/chat/conversations/:id` | Get a conversation |
| `DELETE` | `/api/ai/chat/conversations/:id` | Delete a conversation |

### Summarization

| Method | Endpoint | Body |
|--------|----------|------|
| `POST` | `/api/ai/summarize` | `{ text, maxLength?, style? }` |

### Question Generation

| Method | Endpoint | Body |
|--------|----------|------|
| `POST` | `/api/ai/generate-questions` | `{ topic, count?, notes?, difficulty? }` |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | API health check |
| `GET` | `/api/ai/health` | AI service health check |

## 🎨 Design System

The design system is implemented in `@asa/ui` and includes:

- **Color palette** - Primary, secondary, semantic colors with dark mode support
- **Typography** - Font families, sizes, weights, line heights
- **Spacing system** - 4px base unit spacing scale
- **Components** - Button, Input, Card, Modal, Tabs, Tooltip, Select, and more
- **Dark mode** - CSS variable-based theming with `data-theme="dark"`
- **Accessibility** - Focus indicators, reduced motion support, high contrast mode

### Interactive Showcase

Visit `/design-system` in the web application to explore all components interactively.

## 🗄️ Database Schema

The Prisma schema defines these core entities:

- **User** - Accounts with roles (student, instructor, admin)
- **Conversation** - Chat sessions with status tracking
- **Message** - Individual chat messages with role and metadata
- **Question** - Practice questions with multiple-choice options
- **QuestionSet** - Collections of questions for practice
- **Document** - Uploaded documents for processing
- **DocumentChunk** - Document chunks with vector embeddings for RAG
- **DocumentSummary** - AI-generated document summaries
- **ChatContext** - Context documents for chat sessions
- **PracticeAttempt** - Student practice attempt records
- **StudyNote** - User-created study notes with sections
- **UserPreferences** - User settings (theme, language, notifications)

## 🔐 Environment Variables

### Required

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/asa` |
| `GROQ_API_KEY` | Groq API key | `gsk_...` |

### Optional

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 4000 | API server port |
| `NODE_ENV` | development | Environment mode |
| `AI_PROVIDER` | groq | AI provider name |
| `AI_ENABLED` | true | Toggle AI features |
| `GROQ_MODEL` | llama-3.1-70b-versatile | AI model identifier |
| `GROQ_BASE_URL` | https://api.groq.com/openai/v1 | Groq API endpoint |
| `CORS_ORIGIN` | http://localhost:3000 | Allowed CORS origin |
| `VITE_API_URL` | http://localhost:4000 | Frontend API URL |

> **Security:** Never commit real API keys. `.env` files are gitignored. Use `.env.example` files with placeholder values only.

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run tests for a specific package
pnpm test --filter=@asa/api
pnpm test --filter=@asa/web

# Run tests with coverage
pnpm test:coverage --filter=@asa/api
```

## 📋 Development Guidelines

### Code Style
- TypeScript strict mode enabled
- ESLint with TypeScript-specific rules
- Prettier for code formatting
- Conventional commits (e.g., `feat:`, `fix:`, `docs:`)

### Git Workflow
1. Create a feature branch from `main`
2. Implement changes
3. Run verification: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`
4. Commit with conventional prefix
5. Open a pull request targeting `main`

### Verification Gate

All packages must pass with zero errors:
- ✅ TypeScript typecheck
- ✅ ESLint (zero errors)
- ✅ Vitest tests
- ✅ Turbo build

## 📁 Project Documentation

Additional documentation is available in the `docs/` directory:

- **Architecture Decision Records (ADRs)** - `docs/adr/`
- **Architecture Overview** - `docs/ARCHITECTURE.md`
- **Database Schema** - `docs/database/schema.md`
- **Deployment Guide** - `docs/deployment.md`
- **User Guide** - `docs/user-guide.md`
- **Project Charter** - `docs/charter.md`
- **API Specification** - `docs/api/openapi.yaml`

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feat/your-feature`)
3. Implement your changes
4. Run the full verification suite
5. Commit with conventional commit message
6. Push to your fork and open a pull request

## 📄 License

This project is private and proprietary.

---

**Built with** Turborepo, TypeScript, React, Express, and Groq.