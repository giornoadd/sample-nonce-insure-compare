---
description: Clone all repositories from the inventory, generate architectural documentation per component, build domain context & context maps, and produce a consolidated root-level architecture overview.
---

Invoke the hlbpa, architecture-blueprint-generator, and grill-with-docs skills.

This is a multi-phase prompt that orchestrates the full component information gathering pipeline. Execute the phases sequentially — each phase depends on the output of the previous one.

---

## Phase 1 — Clone Repositories

Read `architecture/repository-inventory.md` to get the list of all repositories.

For each repository in the inventory:

1. **Classify** the repository by type:
   - If the repository name contains `test` (case-insensitive), it is a **test** repository → clone to `tests/<repo-name>/`.
   - Otherwise, it is a **source** repository → clone to `src/<repo-name>/`.
2. **Skip** the documentation repository itself (this repo — `{{APP_NAME}}-documents`).
3. **Clone** each repository using `git clone --depth 1` (shallow clone to save time and space) into its target path.
4. **Report** a summary table of cloned repositories:

| Repository | Type | Clone Path | Status |
|------------|------|------------|--------|

> **Note**: If a repository has already been cloned (directory exists and contains a `.git` folder), skip cloning and report as "Already exists".

---

## Phase 2 — Generate Component-Level Documentation

For each cloned repository (in both `src/` and `tests/`), invoke the following skills **scoped to that repository's directory**:

### 2a. HLBPA (High-Level Big Picture Architect)

Invoke the `hlbpa` skill against the repository root:

- **artifactType**: `doc`
- **depth**: `overview`
- **Output**: Write to `<repo-path>/docs/ARCHITECTURE_OVERVIEW.md`
- Focus on: interfaces, data flows, contracts, failure modes, and integration boundaries.
- Mark all unknowns as `TBD` and collect them into an Information Requested section.

### 2b. Architecture Blueprint Generator

Invoke the `architecture-blueprint-generator` skill against the repository root:

- Auto-detect project type and architecture pattern.
- **Output**: Write to `<repo-path>/docs/Project_Architecture_Blueprint.md`
- Include: architecture visualization (C4 diagrams in Mermaid), core components, layers, data architecture, cross-cutting concerns, and deployment architecture.
- External diagrams go to `<repo-path>/docs/diagrams/`.

### 2c. Summary

After processing each repository, report progress:

```
✅ [repo-name] — HLBPA overview + Architecture Blueprint generated
```

---

## Phase 3 — Generate Domain Context & Context Maps

After all component-level documentation is generated, invoke the `grill-with-docs` skill at the **application root level** (`./`):

1. **Read** all generated `docs/ARCHITECTURE_OVERVIEW.md` and `docs/Project_Architecture_Blueprint.md` files from every cloned repository.
2. **Interview** to identify and sharpen the domain language for each component (bounded context).
3. **Create or update** per-component context files:
   - `src/<repo-name>/CONTEXT.md` — Domain glossary for each source component.
   - `tests/<repo-name>/CONTEXT.md` — Domain glossary for each test component.
4. **Create or update** context maps:
   - `src/<repo-name>/CONTEXT-MAP.md` — If a component has multiple internal bounded contexts.
   - `tests/<repo-name>/CONTEXT-MAP.md` — If a test component has multiple internal bounded contexts.
5. **Update** the root `CONTEXT-MAP.md` to include all discovered components, their relationships, and interaction patterns (APIs, events, queues, shared types).
6. **Update** the root `CONTEXT.md` with any new canonical terms discovered across components.

Use the format defined in `grill-with-docs/CONTEXT-FORMAT.md` for all context files.

---

## Phase 4 — Generate Root-Level Architecture Overview

Finally, invoke HLBPA and Architecture Blueprint Generator again, this time at the **application root** level (`./`):

### 4a. HLBPA (Root Level)

Invoke the `hlbpa` skill scoped to the entire application:

- **artifactType**: `systems`
- **depth**: `overview`
- **Output**: Write to `./architecture/ARCHITECTURE_OVERVIEW.md`
- Reference all component-level docs generated in Phase 2.
- Produce a consolidated system-of-systems view showing how all microservices interact.
- Include cross-repository dependency flows from `architecture/repository-inventory.md`.

### 4b. Architecture Blueprint Generator (Root Level)

Invoke the `architecture-blueprint-generator` skill scoped to the entire application:

- **Output**: Write to `./architecture/Project_Architecture_Blueprint.md`
- Synthesize all component blueprints into a unified platform architecture.
- Generate consolidated C4 Context and Container diagrams showing the full platform.
- External diagrams go to `./architecture/diagrams/`.

---

## Completion Checklist

Before reporting completion, verify:

- [ ] All repositories from the inventory are cloned (or skipped with reason).
- [ ] Every cloned repo has `docs/ARCHITECTURE_OVERVIEW.md` and `docs/Project_Architecture_Blueprint.md`.
- [ ] Every cloned repo has a `CONTEXT.md` (and `CONTEXT-MAP.md` if multi-context).
- [ ] Root `CONTEXT-MAP.md` is updated with all component relationships.
- [ ] Root `CONTEXT.md` is updated with consolidated domain terms.
- [ ] Root-level `architecture/ARCHITECTURE_OVERVIEW.md` exists with system-of-systems view.
- [ ] Root-level `architecture/Project_Architecture_Blueprint.md` exists with unified platform architecture.
- [ ] All Mermaid diagrams are valid and accessible (accTitle/accDescr for inline, YAML front-matter for .mmd files).
- [ ] All `TBD` items are collected and presented in a final Information Requested summary.
