---
name: spec-driven-development
description: Transform PRDs, BRDs, UAT test cases, or conversation context into EARS (Easy Approach to Requirements Syntax) specifications. Also handles discovering specifications from vague ideas by asking clarifying questions. Produces per-area requirements.md, design.md, and tasks.md with per-microservice responsibilities and Mermaid sequence diagrams.
---

# Spec-Driven Development (with EARS)

Transform source documentation (PRDs, BRDs, UAT test cases) or vague conversation context into EARS (Easy Approach to Requirements Syntax) specifications — formal, testable requirement statements with per-microservice design and implementation tasks.

## Process

### 1. Gather source material and Discover

Work from whatever is already in the conversation context. The source can be any combination of:

- **Vague ideas** — Ask clarifying questions until requirements are concrete. Surface assumptions immediately. Establish the Objective, Tech Stack, Commands, Project Structure, and Boundaries before proceeding.
- **PRDs** — Product Requirements Documents (reverse-engineered or authored)
- **BRDs** — Business Requirements Documents (Confluence-synced functional requirements)
- **UAT test cases** — User Acceptance Testing scenarios (from bug reports or QA)
- **Conversation context** — Discussion, decisions, and sketched designs

If the user provides a vague idea, do not proceed to write files until clarifying questions are answered.

### 2. Explore the codebase for domain context

Before writing any EARS, load domain context:

1. **Read `CONTEXT.md`** — Use the canonical glossary terms. Never use "Avoid" terms in EARS statements.
2. **Read `CONTEXT-MAP.md`** — Understand bounded contexts and data ownership (check the root `CONTEXT-MAP.md` and microservice-specific maps in `src/<microservice>/CONTEXT-MAP.md` or `tests/`).
3. **Read `architecture/adr/`** — Respect existing architectural decisions.
4. **Identify the microservice registry** — Scan `architecture/repository-inventory.md` or the GEMINI.md Microservice Registry to enumerate all services.

If `specs/README.md` already exists, read it to understand existing EARS and avoid duplicate numbering.

### 3. Identify EARS areas

Break the source material into **functional areas** — each area becomes one EARS subdirectory. Good area boundaries:

- Align with testable functional scopes (one area = one UAT campaign)
- Map to distinct workflow stages or state machine regions
- Are independently implementable
- Touch a bounded set of microservices

**Naming convention:** `ears-<NNN>-<kebab-case-slug>` (e.g., `ears-014-premium-override`).

**Numbering:** Continue from the highest existing EARS number in `specs/`.

Present the proposed area breakdown to the user before writing files:

```
Proposed EARS areas:
1. ears-014-premium-override — SA override rules, OPA guard changes
2. ears-015-multi-product     — Package bundling (1:N product-to-package)
→ Does this granularity feel right?
```

### 4. Draft EARS requirements

For each area, write EARS statements using the 5 standard patterns:

<ears-patterns>

| Pattern | Template | When to Use |
|:--------|:---------|:------------|
| **Ubiquitous** | `The <system> shall <action>` | Always-active capability |
| **Event-Driven** | `When <trigger>, the <system> shall <action>` | Response to a specific trigger |
| **State-Driven** | `While <state>, the <system> shall <action>` | Behavior in a specific mode |
| **Unwanted Behavior** | `If <condition>, then the <system> shall <action>` | Error/failure handling |
| **Optional Feature** | `Where <feature>, the <system> shall <action>` | Configurable features |

</ears-patterns>

**Writing rules:**

- Each requirement gets a unique ID: `EARS-<NNN>-FR-<NNN>` (e.g., `EARS-014-FR-003`)
- The `<system>` in the EARS statement MUST name a specific microservice (not "the system")
- Each requirement includes: Pattern label, EARS statement (blockquote), Source traceability (PRD/BRD/UAT), Done Criteria (checkboxes)
- Use `CONTEXT.md` vocabulary — never "underwriting gate" (use "Screening Gate"), never "form" (use "Application")

### 5. Draft design documents

For each area, write a `design.md` containing:

1. **Involved Microservices table** — service name, repository, responsibility in this EARS
2. **Mermaid sequence diagrams** — one per major flow (happy path, error path, alternative path)
3. **Per-service implementation details** — states, guards, actions, models, API endpoints, components

**Sequence diagram rules:**

- Participant labels use the repository name (e.g., `insplatform-life-statemachine`)
- External systems labeled with `(External)` suffix
- Use `Note over` for phase headers
- Use `alt/else` for conditional branches
- Keep diagrams focused — split complex flows into multiple diagrams

### 6. Draft implementation tasks

For each area, write a `tasks.md` containing:

- Tasks grouped by microservice/repository (each service gets its own section header)
- Each task prefixed with the requirement it traces to (e.g., `**FR-003**`)
- Tasks as checkboxes (`- [ ]`)
- Tasks marked `🔲` if they depend on pending/undefined requirements

### 7. Quiz the user

Present the draft to the user. For each EARS area, summarize:

- **Area name and slug**
- **Number of requirements**
- **Services involved**
- **Key sequence diagrams**

Ask:

- Does the granularity of requirements feel right? (too coarse / too fine)
- Are the right microservices identified for each requirement?
- Are there edge cases or error flows I missed?
- Should any areas be split or merged?

Iterate until the user approves.

### 8. Write the files

For each approved EARS area, create 3 files:

```
specs/ears-<NNN>-<slug>/
├── requirements.md    ← Objective, Success Criteria, EARS statements
├── design.md          ← Tech Stack, Boundaries, Microservices + diagrams
└── tasks.md           ← Commands, Testing Strategy, Implementation tasks
```

Use the templates in [REQUIREMENTS-FORMAT.md](./REQUIREMENTS-FORMAT.md), [DESIGN-FORMAT.md](./DESIGN-FORMAT.md), and [TASKS-FORMAT.md](./TASKS-FORMAT.md).

### 9. Update the index

Update `specs/README.md` to include the new EARS areas in the index table with:

- EARS number and linked name
- Status (`✅ Defined` or `🟡 Draft`)
- Requirement count
- UAT test case count
- Primary PRD source
- BRD module references

If `specs/README.md` doesn't exist, create it using the existing format (see the Microservice Registry table and Reading Guide sections).

## Quality Checklist

Before finalizing, verify:

- [ ] Clarifying questions were asked if starting from a vague idea
- [ ] Every EARS statement names a **specific microservice** (not "the system")
- [ ] Every EARS statement uses one of the **5 standard patterns**
- [ ] Every requirement has **Done Criteria** as checkboxes
- [ ] Every requirement has **Source traceability** (PRD/BRD/UAT ref)
- [ ] Every `design.md` has at least **1 Mermaid sequence diagram**
- [ ] Every `design.md` has an **Involved Microservices table**
- [ ] Every `tasks.md` groups tasks by **repository**
- [ ] Every task traces to a **requirement ID** (`FR-XXX`)
- [ ] `CONTEXT.md` vocabulary is used consistently (no "Avoid" terms)
- [ ] EARS numbering continues from the highest existing number
- [ ] `specs/README.md` is updated with new entries

## Anti-Patterns

| Anti-Pattern | Why It's Wrong | Do This Instead |
|:-------------|:---------------|:----------------|
| "The system shall..." | Doesn't identify which microservice owns the behavior | Name the specific service: "The **State Machine** shall..." |
| Requirements without Done Criteria | Not testable — can't verify completion | Add `- [ ]` checkboxes for each criterion |
| Giant monolithic requirements | Too broad to implement or test | Split into one EARS per atomic behavior |
| Design without sequence diagrams | Cross-service communication is implicit, not explicit | Add Mermaid diagrams showing service-to-service calls |
| Tasks not traced to requirements | Can't tell which task satisfies which requirement | Prefix with `**FR-XXX**` |
| Using "underwriting" for Screening Gates | Violates domain glossary (`CONTEXT.md`) | Use "Screening Gate" — underwriting is the insurer's job |
