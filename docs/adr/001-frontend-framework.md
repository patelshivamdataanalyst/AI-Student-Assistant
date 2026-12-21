# ADR-001: Frontend Framework

**Status:** Accepted

## Context
The AI Student Assistant needs a modern, performant frontend for student-facing features including chat, summarization, question generation, and study notes. The framework must support rapid UI development, TypeScript safety, and integration with the ASA-17 design system.

**Options considered:**
- Next.js (App Router) - SSR/SSG capabilities, file-based routing, larger bundle
- Vite + React Router - Fast dev server, client-side routing, smaller bundle, simpler mental model

## Decision
**Vite + React Router**

## Rationale
- Team familiarity with React and Vite enables faster development
- Client-side routing is sufficient for the MVP (no SEO requirements for student dashboard)
- Faster cold-start and HMR during development
- Smaller production bundle for better performance on student devices
- Easier integration with the existing design system in `@asa/ui`
- Lower infrastructure complexity (no SSR server required)

## Consequences
**Positive:**
- Fast development iteration with Vite HMR
- Lightweight client bundle
- Simple deployment to static hosting (Vercel/Netlify)

**Negative:**
- No SSR/SSG for public pages (not required for MVP)
- Client-side routing means initial load requires JS execution

**Neutral:**
- Future migration to Next.js possible if SEO becomes a requirement

---
*Decision date: 2026-12-21 | Owner: Tech Lead*
