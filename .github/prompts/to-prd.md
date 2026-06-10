---
description: Turn the current conversation context into a PRD and publish it to the project issue tracker
---

Invoke the to-prd skill.

Read the current conversation context and explore the codebase to understand its current state. Then:

1. Synthesize what you know into major modules you will need to build or modify.
2. Check with the user that these modules match their expectations.
3. Write a PRD containing: Problem Statement, Solution, User Stories (As an <actor>, I want... so that...), Implementation Decisions, and Testing Decisions.
4. Publish the completed PRD to the project issue tracker and apply the `ready-for-agent` triage label.
