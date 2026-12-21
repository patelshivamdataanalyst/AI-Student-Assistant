# ADR-002: Backend Framework

**Status:** Accepted

## Context
The backend API serves chat, summarization, question generation, and health endpoints. It must integrate with Groq AI, PostgreSQL via Prisma, and support streaming responses.

**Options considered:**
- Express - Mature ecosystem, TypeScript support, widely known
- Fastify - High performance, built-in validation, schema-first
- Hono - Edge-ready, lightweight, works on Node/Cloudflare/deno
- Python FastAPI - Excellent for AI/ML, but diverges from TypeScript stack

## Decision
**Express**

## Rationale
- Already implemented in the existing codebase (apps/api)
- Team is familiar with Express middleware patterns
- Rich middleware ecosystem for CORS, compression, rate-limiting
- Strong TypeScript type definitions via @types/express
- Easy integration with Groq SDK for streaming responses

## Consequences
**Positive:**
- Rapid development with familiar patterns
- Extensive middleware ecosystem
- Easy to find developers and documentation

**Negative:**
- Less opinionated than Fastify (requires more manual structure)
- Not as fast as Fastify for high-throughput scenarios (acceptable for MVP)

**Neutral:**
- Could migrate to Fastify later if performance becomes a bottleneck

---
*Decision date: 2026-12-21 | Owner: Tech Lead*
