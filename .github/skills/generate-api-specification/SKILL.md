---
name: generate-api-specification
description: 'Create or update OpenAPI 3.x YAML and companion Markdown API specifications by scanning all cloned component repositories under src/, analyzing existing YAML drafts, or processing textual endpoint descriptions. Automatically discovers all services, generates per-component API contracts, endpoint documentation, request/response schemas, and Mermaid sequence diagrams. Outputs to architecture/api-specifications/<component-name>/.'
argument-hint: 'Provide source code paths, an existing YAML draft, or describe the endpoints to document. Omit to auto-scan all components under src/.'
---

# Generate API Specification

Create, update, and maintain robust API specification documents (OpenAPI 3.x YAML and Markdown) by scanning all cloned component repositories under `src/`, analyzing application source code, or refining provided YAML drafts. Produces per-component specifications under `architecture/api-specifications/<component-name>/`.

## When to Use

- Generate an OpenAPI spec from controller routes, DTOs, or request handlers
- Expand or correct an existing draft OpenAPI YAML
- Produce a human-readable Markdown API reference with Mermaid diagrams
- Validate an OpenAPI YAML file for compliance and completeness
- Create domain-specific request/response examples for API documentation

## Input Requirements

Gather the following before generating. If any item is missing, ask the user.

| Input | Required | Description |
|---|---|---|
| Source material | **Yes** | One or more of: source code (controllers, DTOs, entities, handlers), existing OpenAPI YAML, or textual endpoint description |
| API version | No | Versioning strategy (e.g., `v1`, `v2`). Default: `v1` |
| Base URLs | No | Server environments (development, staging, production). Omit if not yet defined |
| Auth mechanism | No | OAuth2, JWT, API Key, or none. Default: none |
| Output directory | No | Override for spec output. Default: `docs/architectures/api-specifications/` |

## Procedure

### Step 0 — Discover Components from `src/`

Before analyzing individual source files, scan all cloned component repositories:

1. **Enumerate** all subdirectories under `src/` — each subdirectory represents a cloned microservice or component repository.
2. **Classify** each component by detecting its tech stack:
   - Scan for project files: `package.json` (Node.js/NestJS), `*.csproj` (`.NET`), `go.mod` (Go), `pom.xml` (Java), `requirements.txt` / `pyproject.toml` (Python), etc.
   - Identify the web framework in use (e.g., NestJS, Express, ASP.NET, Gin, Spring Boot, FastAPI).
3. **Locate API surface** for each component:
   - **NestJS / Express**: Scan for `@Controller`, `@Get`, `@Post`, `@Put`, `@Delete`, `@Patch` decorators, or `router.*` definitions.
   - **.NET**: Scan for `[ApiController]`, `[HttpGet]`, `[HttpPost]`, `[Route]` attributes, or Minimal API `app.Map*` calls.
   - **Go**: Scan for `http.HandleFunc`, `mux.HandleFunc`, `gin.*` route registrations.
   - **Java / Spring**: Scan for `@RestController`, `@RequestMapping`, `@GetMapping`, `@PostMapping` annotations.
   - **Python / FastAPI**: Scan for `@app.get`, `@app.post`, `@router.*` decorators.
4. **Read existing documentation** (if available) for each component:
   - `CONTEXT.md` — Domain glossary and canonical terms.
   - `docs/ARCHITECTURE_OVERVIEW.md` — High-level architecture overview.
   - `docs/Project_Architecture_Blueprint.md` — Detailed architecture blueprint.
   - Any existing `openapi-specification.yaml` or Swagger files within the component.
5. **Build a component manifest** — a summary table to present to the user before proceeding:

| # | Component | Path | Tech Stack | Endpoints Found | Existing Spec? |
|---|-----------|------|------------|-----------------|----------------|

> **Decision point**: Present the manifest and ask the user to confirm which components to process. Default: process all components with detected API endpoints.

### Step 1 — Analyze Input Material (Per Component)

For each selected component, perform a deep analysis:

1. Parse source code to identify **all endpoints**, HTTP methods, and route parameters.
2. Trace data flow to identify required headers, query parameters, path parameters, and request body schemas.
3. Map every endpoint to its possible HTTP status codes (success **and** error states) with corresponding response payloads.
4. Identify shared models, enums, and common error structures.
5. Cross-reference domain terminology with the component's `CONTEXT.md` to ensure consistent naming.
6. Identify inter-service API calls (one component calling another) and document them as downstream dependencies.

> **Decision point**: If the source material is ambiguous or incomplete (e.g., missing error handling, undocumented query params), list the gaps and ask the user before proceeding.

### Step 2 — Define Schemas and Validations

1. Construct comprehensive `components/schemas` for all request and response models.
2. Apply strict validation keywords on every schema property:
   - `required` — mark genuinely required fields
   - `maxLength`, `minLength` — string bounds
   - `pattern` — regex for formatted strings (emails, codes, dates)
   - `minimum`, `maximum` — numeric bounds
   - `enum` — constrained value lists
   - `format` — `date-time`, `uuid`, `email`, `uri`, etc.
3. Enforce consistent naming conventions across all parameters and schemas (prefer `camelCase` for JSON properties unless the codebase uses another convention).
4. Define a reusable `ErrorResponse` schema for the standard error structure.

### Step 3 — Generate Domain-Specific Examples

1. Create **realistic, business-meaningful** JSON examples for every request body and response payload.
   - Use domain-appropriate data (insurance policy numbers, quote IDs, product codes — not `foo`/`bar`).
   - Cover success responses **and** at least one error response per endpoint.
2. Embed examples in both the `examples` keyword and inline `example` on schemas where useful.
3. For array responses, provide examples with 2–3 items to show list structure clearly.

### Step 4 — Generate OpenAPI YAML

Produce a fully compliant **OpenAPI 3.0.3** (or 3.1.0 if specified) YAML file:

```yaml
openapi: 3.0.3
info:
  title: <Service Name> API
  version: <API version>
  description: |
    <Brief service description>
servers:
  - url: <base-url>
    description: <environment>
paths:
  # ... endpoint definitions
components:
  schemas:
    # ... reusable models
  securitySchemes:
    # ... auth definitions (if applicable)
```

**Checklist before saving**:
- [ ] Every path has `summary`, `description`, `operationId`, and at least one `tag`
- [ ] All parameters specify `required`, `schema`, and `description`
- [ ] All request bodies have `content` with media type and schema reference
- [ ] All responses include the status code, description, and schema reference
- [ ] At least `200`, `400`, `401` (if authed), `404`, and `500` responses are defined per endpoint
- [ ] `examples` are present for request bodies and key response types

### Step 5 — Generate Markdown Documentation

Produce a companion Markdown file containing:

1. **Overview** — service purpose, base URL, auth summary
2. **Endpoint Reference** — one section per endpoint group (tag), with:
   - HTTP method + path
   - Description and parameters table
   - Request/response body examples (fenced JSON blocks)
   - Status codes table
3. **Mermaid Sequence Diagrams** — one per major API flow showing:
   - Client → API → downstream service/database interactions
   - Error branches where relevant
4. **Schema Reference** — key models with field descriptions and validation rules
5. **Error Handling** — standard error structure and common error codes

### Step 6 — Validate (Per Component)

Run the [lint script](./scripts/lint-api-spec.sh) against each generated YAML:

```bash
# Validate a single component
.github/skills/generate-api-specification/scripts/lint-api-spec.sh architecture/api-specifications/<component-name>/openapi-specification.yaml

# Validate all components
for spec in architecture/api-specifications/*/openapi-specification.yaml; do
  echo "Validating: $spec"
  .github/skills/generate-api-specification/scripts/lint-api-spec.sh "$spec"
done
```

Fix any reported issues and re-validate until clean.

### Step 7 — Generate Cross-Service Index

After all components are processed, generate a consolidated index:

1. Create `architecture/api-specifications/README.md` with:
   - A summary table of all discovered services and their API endpoints.
   - Links to each component's `openapi-specification.yaml` and `api-specification.md`.
   - A Mermaid diagram showing inter-service API dependencies.
2. Update `architecture/api-specifications/README.md` if it already exists (append new components, update existing ones).

## Output Structure

Each component under `src/` produces its own specification folder:

```text
architecture/
└── api-specifications/
    ├── README.md                          # Cross-service index & dependency diagram
    ├── <component-a>/
    │   ├── openapi-specification.yaml      # OpenAPI 3.x spec (SSOT)
    │   └── api-specification.md            # Human-readable Markdown docs
    ├── <component-b>/
    │   ├── openapi-specification.yaml
    │   └── api-specification.md
    └── <component-c>/
        ├── openapi-specification.yaml
        └── api-specification.md
```

> **Component naming**: Use the repository directory name from `src/<repo-name>/` as the component folder name (e.g., `src/{{APP_NAME}}-api/` → `architecture/api-specifications/{{APP_NAME}}-api/`).

## Quality Criteria

| Criterion | Requirement |
|---|---|
| Completeness | Every endpoint has headers, parameters, body, and all potential response codes |
| Strict validation | Schemas use `maxLength`, `pattern`, `minimum`, `enum` etc. to enforce data integrity |
| Domain examples | All examples use realistic, business-relevant data — no placeholders |
| Developer experience | Markdown is logically structured, immediately consumable by downstream teams |
| Single source of truth | YAML is the definitive contract; Markdown is generated from it |
| Spec compliance | Passes `openapi-generator-cli validate` without errors |

## Post-Generation Checklist

After generating or updating specifications:

1. Review validation rules against backend business logic for accuracy.
2. Run the lint script against **all** component specs to verify OpenAPI 3.x compliance.
3. Confirm Mermaid diagrams render correctly.
4. Verify the cross-service `architecture/api-specifications/README.md` index is up to date.
5. Ensure inter-service dependencies are accurately reflected in the dependency diagram.
6. Cross-check domain terminology against each component's `CONTEXT.md`.
7. Distribute the updated contracts to downstream consumers.

## DO NOT

- Invent endpoints, schemas, or behaviors not evidenced in the source material.
- Use generic placeholder data (`foo`, `bar`, `string1`) in examples.
- Omit error responses — every endpoint must document failure states.
- Generate OpenAPI 2.x (Swagger) unless explicitly requested.
- Modify source code — this skill produces documentation only.
