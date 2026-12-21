# ADR-004: Authentication

**Status:** Accepted

## Context
The application needs user authentication with email/password and OAuth providers (Google, GitHub). It must support roles (STUDENT, INSTRUCTOR, ADMIN), session management, and email verification.

**Options considered:**
- Better Auth - TypeScript-first, modern, self-hosted
- Clerk - Managed auth, easy setup, per-user pricing
- Auth.js (NextAuth) - Flexible, framework-agnostic, self-hosted
- Custom implementation - Maximum control, highest security burden

## Decision
**Better Auth**

## Rationale
- TypeScript-first with excellent type safety
- Self-hosted (no per-user pricing, important for student app)
- Built-in support for email/password, OAuth, session management, MFA
- Framework-agnostic (works with Express backend)
- Active development and good documentation

## Consequences
**Positive:**
- No per-user pricing (cost-effective for student users)
- Type-safe integration with Express
- Built-in security features (CSRF, rate-limiting, password hashing)
- Session and OAuth support out of the box

**Negative:**
- Newer library, smaller community than Auth.js
- Requires self-hosting and maintenance

**Neutral:**
- Can switch to Clerk if managed auth becomes preferred later

---
*Decision date: 2026-12-21 | Owner: Tech Lead*
