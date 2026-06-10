# EARS Design Format

Template for `design.md` — microservice responsibilities and sequence diagrams.

```markdown
# EARS-<NNN>: Design — <Area Title>

> <Brief description of what this design covers>

---

## Tech Stack
[Framework, language, key dependencies with versions]

## Project Structure
[Directory layout with descriptions]

## Boundaries
- Always: [...]
- Ask first: [...]
- Never: [...]

---

## Involved Microservices

| Service | Repository | Responsibility in EARS-<NNN> |
|:--------|:-----------|:-----------------------------|
| **Frontend** | `insplatform-life-frontend` | <specific role> |
| **State Machine** | `insplatform-life-statemachine` | <specific role> |
| ... | ... | ... |

---

## Sequence Diagrams

### Flow 1: <Primary Happy Path>

` ` `mermaid
sequenceDiagram
    participant SA as Sales Agent
    participant FE as insplatform-life-frontend
    participant SM as insplatform-life-statemachine
    participant API as insplatform-life-api
    ...

    Note over SA, API: <Phase description>

    SA->>FE: <user action>
    FE->>SM: POST /workflow/send-event {event, payload}
    SM->>SM: <internal logic>
    SM-->>FE: Transition → <NEXT_STATE>
` ` `

### Flow 2: <Error / Alternative Path>

` ` `mermaid
sequenceDiagram
    ...
` ` `

---

## Per-Service Implementation Details

### insplatform-life-frontend

**Components:**
- `ComponentName` — description

**API Calls:**
- `GET /api/v1/master/endpoint` → Life API
- `POST /api/v1/machine/workflow/send-event` → State Machine

**Validation:**
- Zod schema for form validation
- Specific validation rules

---

### insplatform-life-statemachine

**States Involved:**
- `STATE_NAME` — description

**Guards:**
- `guardName` — condition description

**Actions:**
- `actionName` — what it does

**Context Fields:**
- `fieldName` — what it stores

**Schemas:**
- `eventName.schema.ts`

---

### insplatform-life-api

**Feature Modules:**
- `module-name` — description

**Prisma Models (master_data schema):**
- `model_name` — key fields

**API Endpoints:**
- `GET /endpoint` — description

---

(repeat for each involved service)
```

## Sequence Diagram Rules

1. **Participant labels** use the full repository name (e.g., `insplatform-life-statemachine`)
2. **External systems** are labeled with `(External)` suffix (e.g., `BX Platform (External)`)
3. **Phase headers** use `Note over` spanning relevant participants
4. **Conditional branches** use `alt/else` blocks
5. **One diagram per flow** — split complex flows into multiple diagrams (happy path, error path, alternative path)
6. **Arrows**: `->>`  for sync calls, `-->>` for responses, `->` for async
7. **Internal logic** uses `SM->>SM:` self-calls for guards, actions, context updates
