# ADR-006: AI/ML Integration

**Status:** Accepted

## Context
The application uses AI for chat, summarization, and question generation. The provider must support streaming, structured outputs (JSON), and function calling.

**Options considered:**
- Groq - Fast inference, Llama models, generous free tier, streaming
- OpenAI - Industry standard, more expensive, streaming
- Anthropic - High-quality models, streaming, more expensive
- Local models - Privacy, no API cost, requires GPU infrastructure

## Decision
**Groq (primary) with fallback support**

## Rationale
- Already integrated in packages/ai with GroqClient and AIPipelines
- Extremely fast inference (important for student experience)
- Generous free tier (30 req/min, 6000 tokens/min)
- Supports streaming responses for chat
- Supports structured outputs via tool_choice/function calling
- Llama-3.1-70b-versatile is well-suited for educational content

## Consequences
**Positive:**
- Fast response times for students
- Cost-effective free tier
- Streaming support for chat UX
- Structured output for question generation

**Negative:**
- Single provider dependency (mitigated by fallback abstraction)
- Rate limits on free tier (30 req/min)

**Neutral:**
- AIPipelines abstraction allows adding OpenAI/Anthropic as fallbacks later
- Rate-limit handling implemented with Retry-After support

---
*Decision date: 2026-12-21 | Owner: Tech Lead*
