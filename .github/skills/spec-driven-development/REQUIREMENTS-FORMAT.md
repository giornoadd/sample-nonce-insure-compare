# EARS Requirements Format

Template for `requirements.md` — each EARS area's requirement statements.

```markdown
# EARS-<NNN>: <Area Title>

> **Source:** <PRD references>
> **UAT Coverage:** <count> test cases (`TC-XXX-001` – `TC-XXX-NNN`)
> **BRD Modules:** <BRD module IDs>

---

## Objective
[What we're building and why. User stories or acceptance criteria.]

## Success Criteria
[How we'll know this is done — specific, testable conditions]

## Open Questions
[Anything unresolved that needs human input]

---

## Functional Requirements

### EARS-<NNN>-FR-001: <Requirement Name>

**Pattern:** <Ubiquitous | Event-Driven | State-Driven | Unwanted Behavior | Optional Feature>

> <EARS statement using the pattern template. The <system> MUST name a specific microservice.>

**Source:** <PRD-XX §Y, BRD INS-XX-LIFE-REQ-XX>
**UAT:** <TC-XXX-001, TC-XXX-002>
**Done Criteria:**
- [ ] Criterion 1 — specific, testable condition
- [ ] Criterion 2 — references code artifacts (guards, actions, models)
- [ ] Criterion 3

---

### EARS-<NNN>-FR-002: <Next Requirement Name>

(repeat structure)
```

## Pattern Templates

Use exactly one pattern per requirement:

### Ubiquitous (always-active)
```
> The **<Service Name>** shall <action>.
```

### Event-Driven (response to trigger)
```
> When <trigger event>, the **<Service Name>** shall <action>.
```

### State-Driven (behavior in mode)
```
> While <system state or condition>, the **<Service Name>** shall <action>.
```

### Unwanted Behavior (error handling)
```
> If <error condition>, then the **<Service Name>** shall <action>.
```

### Optional Feature (configurable)
```
> Where <feature flag or configuration>, the **<Service Name>** shall <action>.
```

## Writing Rules

1. **Name the service** — Never write "the system"; always name the microservice that owns the behavior
2. **One behavior per requirement** — If a requirement describes two independent behaviors, split it
3. **Done Criteria are checkboxes** — Each criterion must be independently verifiable
4. **Trace to source** — Every requirement cites at least one PRD, BRD, or UAT reference
5. **Use CONTEXT.md vocabulary** — Canonical terms only; avoid terms on the "Avoid" lists
6. **ID format** — `EARS-<NNN>-FR-<NNN>` where NNN is zero-padded (001, 002, ...)
