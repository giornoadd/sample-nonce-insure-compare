# {{APP_NAME}} — AI Agent Instructions

> **Single Source of Truth (SSoT)** for AI interactions with the **{{APP_NAME}}** documentation repository.

---

## 📖 Domain Context
When working with this repository, always adhere to the domain context provided in `CONTEXT.md`. Understand the bounded contexts outlined in the root `CONTEXT-MAP.md` as well as the microservice-specific maps found under `src/<microservice>/CONTEXT-MAP.md` and `tests/<microservice>/CONTEXT-MAP.md`.

## 📋 Project Overview
This repository documents the **{{APP_NAME}}** platform.

## 📁 Directory Structure
- **`src/`**: Temporary path for cloning source code (for AI context).
- **`tests/`**: Temporary path for cloning loadtest/e2e repositories.
- **`brd/`**: Business Requirements Documents.
- **`prd/`**: Product Requirements Documents.
- **`architecture/`**: C4 Architecture, Database Schemas, Blueprints, and ADRs.
- **`usecase-sequence-diagram/`**: Sequence Diagrams with API Specs.
- **`specs/`**: EARS Technical Specifications.
- **`uat/`**: User Acceptance Test Cases.
- **`docs/`**: Developer Reference Documentation.
- **`resources/`**: Reference Assets & Tooling.

## 🤖 Available AI Skills (34 Skills)

This repository provides **34 production-grade engineering skills** under `.github/skills/`, organized by development phase:

### Lifecycle Skills (22)

| Phase | Skills |
|-------|--------|
| **Meta** | `using-agent-skills` |
| **Define** | `interview-me`, `idea-refine`, `spec-driven-development`, `grill-with-docs` |
| **Plan** | `planning-and-task-breakdown` |
| **Build** | `incremental-implementation`, `test-driven-development`, `context-engineering`, `source-driven-development`, `doubt-driven-development`, `frontend-ui-engineering`, `api-and-interface-design` |
| **Verify** | `browser-testing-with-devtools`, `debugging-and-error-recovery` |
| **Review** | `code-review-and-quality`, `code-simplification`, `security-and-hardening`, `performance-optimization` |
| **Ship** | `git-workflow-and-versioning`, `ci-cd-and-automation`, `deprecation-and-migration`, `documentation-and-adrs`, `shipping-and-launch` |

### Platform Documentation Skills (12)

| Category | Skills |
|----------|--------|
| **Requirements Pipeline** | `import-brd`, `to-prd`, `to-issues`, `triage`, `setup-application-skills` |
| **Architecture** | `hlbpa`, `architecture-blueprint-generator`, `generate-api-specification`, `copilot-instructions-blueprint-generator`, `verify-sequence-diagram` |

## 🎭 Agent Personas (3)

Specialist personas under `.github/agents/` for targeted reviews:

| Persona | Role |
|---------|------|
| `code-reviewer` | Senior Staff Engineer — five-axis code review |
| `security-auditor` | Security Engineer — vulnerability detection, OWASP |
| `test-engineer` | QA Engineer — test strategy, Prove-It pattern |

## 🪝 Session Hooks (3)

Lifecycle hooks under `.github/hooks/`:

| Hook | Purpose |
|------|---------|
| `session-start` | Injects `using-agent-skills` meta-skill on session start |
| `sdd-cache` | Cross-session HTTP-revalidated cache for `source-driven-development` |
| `simplify-ignore` | Block-level code protection for `/code-simplify` |

## 🔄 Documentation Generation Pipeline

11 slash commands under `.github/prompts/`. Full documentation lifecycle:

```
/import-brd → /to-prd → /to-ears → /to-tasks → /to-issues → /build → /test → /review → /ship
```

| Command | Purpose |
|---------|---------| 
| | **Documentation Pipeline** |
| `/import-brd` | Import BRD from Confluence wiki via Atlassian MCP |
| `/to-prd` | Create PRD from BRD and publish to issue tracker |
| `/to-ears` | Generate formal EARS specifications from PRD |
| `/to-tasks` | Break EARS specs into maximum-detail tasks |
| `/to-issues` | Publish tasks as vertical-slice issues on tracker |
| `/get-component-info` | Multi-phase architecture discovery across all repos |
| | **Lifecycle** |
| `/build` | Incremental implementation with TDD |
| `/test` | Run TDD workflow or Prove-It pattern for bugs |
| `/review` | Five-axis code review |
| `/code-simplify` | Simplify code while preserving behavior |
| `/ship` | Parallel specialist review (fan-out) → go/no-go |

Always verify the corresponding `SKILL.md` before executing these skills.

For the complete reference, see [`docs/agentic-sdlc.md`](../docs/agentic-sdlc.md).
