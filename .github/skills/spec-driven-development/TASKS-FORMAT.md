# EARS Tasks Format

Template for `tasks.md` — implementation task checklist organized by repository.

```markdown
# EARS-<NNN>: Implementation Tasks — <Area Title>

> Checklist of implementation tasks per microservice for EARS-<NNN>.
> Each task traces back to a specific EARS requirement (EARS-<NNN>-FR-XXX).

---

## Commands
[Build, test, lint, dev — full commands]

## Testing Strategy
[Framework, test locations, coverage requirements, test levels]

---

## insplatform-life-frontend

- [ ] **FR-001** <task description — what to build/modify>
- [ ] **FR-001** <another task for the same requirement>
- [ ] **FR-002** <task for a different requirement>

---

## insplatform-life-statemachine

- [ ] **FR-001** <task>
- [ ] **FR-003** <task>
- [ ] **FR-003** Create schema: `eventName.schema.ts`

---

## insplatform-life-api

- [ ] **FR-004** <task>
- [ ] **FR-004** Create Prisma model: `model_name` with <key fields>

---

## insplatform-life-transactions

- [ ] **FR-005** <task>

---

## insplatform-opa-service

- [ ] **FR-006** <task>

---

(only include services that have tasks for this EARS area)
```

## Writing Rules

1. **Group by repository** — Each microservice gets its own `##` section header
2. **Trace to requirement** — Every task starts with `**FR-XXX**` linking to the requirement it satisfies
3. **Checkboxes** — All tasks use `- [ ]` for tracking
4. **Actionable** — Each task describes what to build, not what to think about
5. **Pending marker** — Use `🔲` prefix for tasks that depend on undefined requirements
6. **Only included services** — Don't add empty sections; only list services with actual tasks
7. **Schema/model callouts** — Explicitly name Prisma models to create and validation schemas to write
