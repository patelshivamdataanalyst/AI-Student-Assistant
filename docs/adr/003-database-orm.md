# ADR-003: Database & ORM

**Status:** Accepted

## Context
The application needs to store users, conversations, messages, questions, question sets, documents, and embeddings. The database must support relational data with good TypeScript integration and migration support.

**Options considered:**
- Prisma - Excellent TypeScript integration, intuitive schema, migrations
- Drizzle - TypeScript-first, SQL-like, lightweight
- Kysely - Type-safe SQL query builder, no ORM overhead
- Raw SQL - Maximum control, no abstraction, verbose

## Decision
**Prisma**

## Rationale
- Already implemented in packages/db with a complete schema
- Best-in-class TypeScript type generation from schema
- Built-in migration system (prisma migrate)
- Good Neon/PostgreSQL compatibility
- Intuitive relation modeling reduces boilerplate

## Consequences
**Positive:**
- Full type safety from schema to queries
- Auto-generated Prisma Client
- Migration versioning and rollback support
- Strong ecosystem and documentation

**Negative:**
- Heavier runtime than raw SQL or Kysely
- Migration can be slow for very large schemas

**Neutral:**
- Prisma Client is well-maintained and widely adopted

---
*Decision date: 2026-12-21 | Owner: Tech Lead*
