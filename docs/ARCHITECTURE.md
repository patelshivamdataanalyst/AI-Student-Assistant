# AI Student Assistant - Architecture Overview

This document summarizes the architectural decisions for the AI Student Assistant project. Each decision is documented in detail as an Architecture Decision Record (ADR) in `docs/adr/`.

## Decision Summary

| # | Area | Decision | Status | ADR |
|---|------|----------|--------|-----|
| 1 | Frontend Framework | Vite + React Router | Accepted | [ADR-001](./adr/001-frontend-framework.md) |
| 2 | Backend Framework | Express | Accepted | [ADR-002](./adr/002-backend-framework.md) |
| 3 | Database & ORM | Prisma | Accepted | [ADR-003](./adr/003-database-orm.md) |
| 4 | Authentication | Better Auth | Accepted | [ADR-004](./adr/004-authentication.md) |
| 5 | Real-time Communication | Server-Sent Events (SSE) | Accepted | [ADR-005](./adr/005-real-time-communication.md) |
| 6 | AI/ML Integration | Groq (primary) | Accepted | [ADR-006](./adr/006-ai-ml-integration.md) |
| 7 | State Management | TanStack Query + Zustand | Accepted | [ADR-007](./adr/007-state-management.md) |
| 8 | Styling Approach | Tailwind CSS | Accepted | [ADR-008](./adr/008-styling-approach.md) |
| 9 | Testing Strategy | Vitest + Playwright + Testcontainers | Accepted | [ADR-009](./adr/009-testing-strategy.md) |
| 10 | Observability | Pino + OpenTelemetry + Sentry + Prometheus/Grafana | Accepted | [ADR-010](./adr/010-observability.md) |

## Tech Stack

- **Frontend:** React 18, Vite, React Router, Tailwind CSS, TanStack Query, Zustand
- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL (Neon), Prisma ORM
- **AI:** Groq (Llama-3.1-70b-versatile), streaming, structured outputs
- **Authentication:** Better Auth
- **Testing:** Vitest, Playwright, Testcontainers
- **Observability:** Pino, OpenTelemetry, Sentry, Prometheus/Grafana
- **CI/CD:** GitHub Actions, Turborepo
- **Package Manager:** pnpm 9.15.0
- **Monorepo:** Turborepo with apps/ and packages/

## Project Structure

```
asa-student-assistant/
├── apps/
│   ├── api/           # Express backend API
│   ├── web/           # React/Vite frontend
│   └── admin/         # Future admin dashboard
├── packages/
│   ├── ui/            # Shared design system components
│   ├── config/        # Shared ESLint/TypeScript/Prettier configs
│   ├── types/         # Shared TypeScript types
│   ├── db/            # Prisma schema & migrations
│   └── ai/            # Groq client, pipelines, prompts
├── docs/
│   ├── adr/           # Architecture Decision Records
│   └── ARCHITECTURE.md # This document
├── tools/             # Build scripts, generators, CLI tools
├── turbo.json         # Turborepo configuration
├── pnpm-workspace.yaml
├── package.json
└── tsconfig.base.json
```

## Getting Started

1. Install dependencies: `pnpm install`
2. Set up environment: `cp .env.example .env` and add `GROQ_API_KEY` and `DATABASE_URL`
3. Generate Prisma client: `pnpm db:generate`
4. Run migrations: `pnpm db:migrate`
5. Start development: `pnpm dev` (API: 4000, Web: 3000)

## Development Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all development servers |
| `pnpm build` | Build all packages |
| `pnpm test` | Run all tests |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | TypeScript type checking |
| `pnpm format` | Format with Prettier |

## Decisions Log

All 10 decision areas have been documented as ADRs with no TBD items remaining. The team has consensus on each decision. ADRs are linked from this document and the project README for onboarding.

---
*Last updated: 2026-12-21*
