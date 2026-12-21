# ADR-005: Real-time Communication

**Status:** Accepted

## Context
The chat feature benefits from real-time message delivery and typing indicators. The AI streaming responses need efficient delivery to the frontend.

**Options considered:**
- Neon Realtime - PostgreSQL-native realtime, good for DB-driven apps
- Socket.io - Full duplex, rooms, reconnection, mature
- Pusher - Managed WebSocket service, easy setup, per-connection pricing
- Ably - Managed realtime, high reliability, per-message pricing
- Server-Sent Events (SSE) - Lightweight, one-way server→client, simple

## Decision
**Server-Sent Events (SSE)**

## Rationale
- Already used in the existing AI streaming implementation
- Lightweight (HTTP-based, no WebSocket upgrade complexity)
- Perfect for AI streaming responses (server→client only)
- Automatic reconnection built into EventSource API
- Works through standard HTTP (easier deployment, no special infrastructure)
- No per-connection pricing (cost-effective)

## Consequences
**Positive:**
- Simple implementation on Express and React
- No WebSocket infrastructure to manage
- Browser-native EventSource API
- Ideal for streaming AI responses

**Negative:**
- One-way communication only (server→client)
- Not suitable for bidirectional real-time features (typing indicators need polling)

**Neutral:**
- Could add Socket.io later if bidirectional real-time becomes necessary

---
*Decision date: 2026-12-21 | Owner: Tech Lead*
