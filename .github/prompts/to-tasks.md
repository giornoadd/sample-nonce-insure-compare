---
description: Break work into detailed tasks and update the EARS tasks.md
---

Invoke the agent-skills:planning-and-task-breakdown skill.

Read the existing EARS specs from the `specs/ears-<NNN>-<slug>/` directory (requirements.md, design.md) and the relevant codebase sections. Then:

1. Enter plan mode — read only, no code changes.
2. If the EARS requirements or design are ambiguous, incomplete, or if you don't fully understand the technical details, STOP and invoke the `agent-skills:grill-with-docs` skill to interview the user until everything is clear.
3. Identify the dependency graph between components.
4. Slice work vertically (one complete path per task).
5. Expand the tasks into maximum detail. For each task, provide clear acceptance criteria, precise verification steps, commands, and affected files.
6. Present the plan for human review.

Instead of writing to a generic tasks directory, output the detailed tasks directly into the `specs/ears-<NNN>-<slug>/tasks.md` file using the established TASKS-FORMAT.
