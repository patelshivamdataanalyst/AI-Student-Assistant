## Summary

Implements ASA-16: Set Up Ticket Generation System

### API Service Changes
- **Types** (`services/api/src/types/index.ts`): Added comprehensive types for Issue, Sprint, Template, and Metrics
- **IssueService** (`services/api/src/services/issue.ts`): Full CRUD operations, sprint management, automation rules, metrics calculation
- **Routes** (`services/api/src/routes/issues.ts`): RESTful endpoints for:
  - Issue templates (6 types: bug, feature, task, epic, spike, documentation)
  - Sprint templates (Standard 2-week, Bug Fix 1-week)
  - Issues CRUD with filtering (status, assignee, sprint, type, priority)
  - Status transitions (backlog -> ready -> in_progress -> in_review -> done)
  - PR linking with branch naming conventions
  - Sprint CRUD with issue management (add/remove issues, start/complete sprint)
  - Metrics: velocity, burndown, cycle time, throughput

### Web Service Changes
- **Issues.tsx**: Kanban-style issue list with filters, create modal with templates
- **SprintBoard.tsx**: Drag-and-drop sprint board with columns (backlog, ready, in_progress, in_review, done)
- **MetricsDashboard.tsx**: Velocity, burndown, cycle time charts with Recharts
- **App.tsx**: Added Issues, Sprints, Metrics tabs to navigation
- **API client**: Extended with all issue/sprint/metrics methods

### Sample Data Pre-loaded
- 6 sample issues (ASA-1 through ASA-6)
- 1 sample sprint (Sprint 1)
- 6 issue templates
- 2 sprint templates

### Verification
- All tests pass: 54 API + 11 Web
- Lint: clean
- TypeCheck: clean
- Builds: successful

### Related Issues
- Closes ASA-16
- Follows ASA-14 (Groq Migration Testing)