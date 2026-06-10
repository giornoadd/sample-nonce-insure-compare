# Skill: Verify Sequence Diagram

## Description
This skill guides the agent to verify Mermaid sequence diagrams for syntax and logical consistency.

## Usage
When asked to verify a sequence diagram, you MUST:
1. Locate the target diagram in `usecase-sequence-diagram/`.
2. Ensure it uses standard `mermaid` code block formatting.
3. Check that all actors and participants are defined before use.
4. Verify that activation/deactivation logic (`activate`, `deactivate`) is balanced.
5. Report any identified syntax or logical errors to the user.
