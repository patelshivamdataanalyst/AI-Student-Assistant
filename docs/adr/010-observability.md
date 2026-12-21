# ADR-010: Observability

**Status:** Accepted

## Context
The application needs structured logging, metrics, tracing, and error tracking for production debugging and monitoring.

**Options considered:**
- Logging: Pino (structured JSON, fast) vs Winston vs Bunyan
- Metrics: Prometheus + Grafana vs Datadog
- Tracing: OpenTelemetry vs OpenTracing vs custom
- Error tracking: Sentry vs Rollbar vs custom

## Decision
**Pino + OpenTelemetry + Sentry + Prometheus/Grafana**

## Rationale
- Pino: Structured JSON logging, extremely fast, Node.js native
- OpenTelemetry: Vendor-neutral tracing standard, auto-instrumentation available
- Sentry: Industry-standard error tracking with context, releases, breadcrumbs
- Prometheus + Grafana: Self-hosted metrics, free, Kubernetes-friendly

## Consequences
**Positive:**
- Structured JSON logs easy to parse in log aggregation
- Vendor-neutral tracing (no lock-in)
- Sentry provides rich error context (user, request, trace)
- Self-hosted metrics option (cost-effective)

**Negative:**
- Multiple tools to configure and maintain
- OpenTelemetry setup has learning curve

**Neutral:**
- Can start with Pino + Sentry and add Prometheus/Grafana later

---
*Decision date: 2026-12-21 | Owner: Tech Lead*
