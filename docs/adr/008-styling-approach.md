# ADR-008: Styling Approach

**Status:** Accepted

## Context
The frontend must implement the ASA-17 design system with consistent colors, typography, spacing, dark mode, and accessible components.

**Options considered:**
- Tailwind CSS - Utility-first, design-system friendly, JIT, small production CSS
- CSS Modules - Scoped styles, no build step complexity, verbose
- Styled Components - CSS-in-JS, dynamic styling, runtime cost
- Panda CSS - CSS-in-JS with build-time extraction, design tokens

## Decision
**Tailwind CSS**

## Rationale
- Already used in @asa/ui design system (design-system.css with CSS variables)
- Utility-first approach aligns with design system tokens
- JIT compiler produces minimal production CSS
- Easy to implement dark mode via [data-theme="dark"] selector
- Large ecosystem of plugins and extensions
- Team familiarity

## Consequences
**Positive:**
- Consistent design system implementation
- Small production CSS (only used utilities)
- Easy dark mode support
- Rapid UI development

**Negative:**
- HTML can become verbose with many utility classes
- Learning curve for utility-first approach

**Neutral:**
- Design system CSS variables provide the token layer on top of Tailwind

---
*Decision date: 2026-12-21 | Owner: Tech Lead*
