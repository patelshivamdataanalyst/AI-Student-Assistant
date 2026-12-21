# ADR-007: State Management (Frontend)

**Status:** Accepted

## Context
The frontend needs to manage server state (chat messages, AI responses) and client state (UI preferences, form data, theme). The solution must integrate with React and Vite.

**Options considered:**
- TanStack Query + Zustand - Server state + client state, modern
- Redux Toolkit - Predictable, verbose, large bundle
- Jotai - Atomic, simple, smaller ecosystem
- React Context - Built-in, limited performance for frequent updates

## Decision
**TanStack Query + Zustand**

## Rationale
- TanStack Query handles server state (caching, background refetching, mutations) for API calls
- Zustand handles client state (UI preferences, theme, form state) with minimal boilerplate
- Both have excellent TypeScript support
- Small bundle size compared to Redux
- DevTools available for both

## Consequences
**Positive:**
- Clean separation of server and client state
- Automatic caching and background updates for API data
- Minimal boilerplate with Zustand
- Excellent TypeScript inference

**Negative:**
- Two libraries to learn instead of one
- Slightly larger bundle than Context alone

**Neutral:**
- Both are well-maintained with active communities

---
*Decision date: 2026-12-21 | Owner: Tech Lead*
