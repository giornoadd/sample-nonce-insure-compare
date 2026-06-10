---
description: Transform source documentation into formal EARS specifications, or discover specifications from vague ideas
---

Invoke the spec-driven-development skill.

Read the PRDs, BRDs, UAT test cases, or conversation context, along with `CONTEXT.md` and the Microservice Registry. Then:

1. If the input is a vague idea, ask clarifying questions first to establish the Objective, Tech Stack, Commands, Project Structure, and Boundaries.
2. Identify functional EARS areas and quiz the user on the proposed breakdown.
3. Wait for user approval on the areas.
4. Draft EARS requirements using the 5 standard patterns (Ubiquitous, Event-Driven, State-Driven, Unwanted Behavior, Optional Feature).
5. Draft microservice responsibilities and Mermaid sequence diagrams in `design.md`.
6. Draft implementation checklists in `tasks.md` for each repository.
7. Write the approved specifications to the `specs/ears-<NNN>-<slug>/` directory.
8. Update the `specs/README.md` index.
