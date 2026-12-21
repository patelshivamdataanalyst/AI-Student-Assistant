# ADR-009: Testing Strategy

**Status:** Accepted

## Context
The application needs comprehensive testing across unit, integration, and E2E layers to ensure zero regressions as the codebase grows.

**Options considered:**
- Unit: Vitest (fast, Vite-native, TypeScript)
- Integration: Testcontainers + Vitest (database integration)
- E2E: Playwright (cross-browser, reliable)
- Contract: Pact (API consumer-driven contracts)
- Visual regression: Chromatic or Playwright

## Decision
**Vitest + Playwright + Testcontainers**

## Rationale
- Vitest is already configured across all packages and apps
- Playwright provides reliable cross-browser E2E testing
- Testcontainers enables integration tests against real PostgreSQL
- All tools integrate with CI/CD pipeline (GitHub Actions)
- Coverage thresholds configured (80% unit)

## Consequences
**Positive:**
- Fast unit tests with Vitest
- Real database integration tests via Testcontainers
- Cross-browser E2E coverage with Playwright
- CI/CD pipeline runs all test layers

**Negative:**
- Testcontainers adds complexity to local development
- Playwright tests are slower than unit tests

**Neutral:**
- Contract testing (Pact) can be added later if multiple consumers emerge

---
*Decision date: 2026-12-21 | Owner: Tech Lead*
