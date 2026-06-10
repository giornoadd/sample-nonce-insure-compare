# Sample Nonce Form Submit — Next.js + NestJS

A monorepo sample project demonstrating **session_id nonce-based bot verification** on a car insurance premium calculation form, inspired by [SCB Protect Motor Type-1](https://online.scbprotect.co.th/motor/type-1).

## Nonce Flow Architecture

```mermaid
sequenceDiagram
    participant Browser
    participant NextJS as Next.js Frontend
    participant NestJS as NestJS Backend
    participant Store as Session Store (In-Memory)

    Browser->>NextJS: Page Load
    NextJS->>NestJS: GET /api/session/init
    NestJS->>Store: Generate session_id + nonce (UUID v4)
    Store-->>NestJS: { session_id, nonce, expires_at }
    NestJS-->>NextJS: Set-Cookie: session_id + Return nonce in body
    NextJS-->>Browser: Render form with hidden nonce field

    Browser->>NextJS: Submit form (nonce + form data)
    NextJS->>NestJS: POST /api/form/submit { nonce, session_id (cookie), ...formData }
    NestJS->>Store: Validate nonce matches session_id & not expired & not used
    alt Valid Nonce
        Store-->>NestJS: ✅ Valid — mark nonce as consumed
        NestJS-->>NextJS: 200 OK { success: true, result: ... }
        NestJS->>Store: Generate NEW nonce for next submission
        NextJS-->>Browser: Show success + new nonce
    else Invalid / Expired / Reused Nonce
        Store-->>NestJS: ❌ Invalid
        NestJS-->>NextJS: 403 Forbidden { error: "Invalid or expired nonce" }
        NextJS-->>Browser: Show error, refresh nonce
    end
```

> [!IMPORTANT]
> **Key Security Properties:**
> - Each nonce is **single-use** — consumed on successful validation
> - Nonce is **bound to session_id** — prevents cross-session replay
> - Nonce has a **TTL (5 minutes)** — prevents stale nonce attacks
> - Server generates a **new nonce** after each submission — enables subsequent form submissions

---

## Project Structure

```
sample-nonce-form-submit/
├── frontend/                    # Next.js App (Port 3000)
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx        # Main form page
│   │   │   └── globals.css     # Design system
│   │   ├── components/
│   │   │   ├── InsuranceForm.tsx       # Main form component
│   │   │   ├── InsuranceTierSelector.tsx # Tier 1/2+/2/3+/3 buttons
│   │   │   ├── CarBrandSelector.tsx    # Car brand logo grid
│   │   │   ├── NonceDebugPanel.tsx     # Dev panel showing nonce lifecycle
│   │   │   └── SubmitResult.tsx        # Success/error display
│   │   ├── hooks/
│   │   │   └── useNonce.ts     # Session + nonce management hook
│   │   └── lib/
│   │       └── api.ts          # API client
│   ├── package.json
│   ├── next.config.ts
│   └── tsconfig.json
│
├── backend/                     # NestJS App (Port 3001)
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   ├── session/
│   │   │   ├── session.module.ts
│   │   │   ├── session.controller.ts   # GET /api/session/init
│   │   │   ├── session.service.ts      # Nonce generation & validation
│   │   │   └── session.store.ts        # In-memory session store
│   │   ├── form/
│   │   │   ├── form.module.ts
│   │   │   ├── form.controller.ts      # POST /api/form/submit
│   │   │   ├── form.service.ts         # Form processing
│   │   │   └── dto/
│   │   │       └── submit-form.dto.ts  # Validation DTO
│   │   └── common/
│   │       ├── guards/
│   │       │   └── nonce.guard.ts      # NestJS Guard for nonce validation
│   │       └── decorators/
│   │           └── session.decorator.ts
│   ├── package.json
│   ├── nest-cli.json
│   └── tsconfig.json
│
├── README.md
└── package.json                 # Root workspace scripts
```

---

## Proposed Changes

### Backend — NestJS API (Port 3001)

#### [NEW] [backend/](file:///Users/giornoadd/code-workspaces/sample-nonce-form-submit/backend)

NestJS application with:

1. **Session Module** — `GET /api/session/init`
   - Generates `session_id` (UUID v4) + `nonce` (UUID v4)
   - Stores in in-memory Map with 5-min TTL
   - Sets `session_id` as HttpOnly cookie
   - Returns `{ nonce, session_id, expires_at }` in response body

2. **Form Module** — `POST /api/form/submit`
   - Protected by `NonceGuard` 
   - Validates: nonce matches session, not expired, not already consumed
   - Consumes nonce, generates new one
   - Returns `{ success, message, new_nonce, submitted_data }`

3. **Session Store** — In-memory Map
   - Structure: `Map<session_id, { nonce, created_at, expires_at, consumed }>`
   - Auto-cleanup of expired sessions (every 60s)

4. **Nonce Guard** — Reusable NestJS Guard
   - Extracts `session_id` from cookie, `nonce` from request body
   - Validates against store
   - Throws `ForbiddenException` on failure

---

### Frontend — Next.js App (Port 3000)

#### [NEW] [frontend/](file:///Users/giornoadd/code-workspaces/sample-nonce-form-submit/frontend)

Next.js application with premium UI inspired by SCB Protect:

1. **InsuranceForm** — Main form with:
   - Insurance tier selector (1, 2+, 2, 3+, 3) with active state styling
   - Car brand selector (grid of brand logos: Toyota, Honda, Nissan, etc.)
   - Dropdowns: Model, Year, Sub-model
   - Submit button with loading state
   - Hidden nonce field auto-populated from `useNonce` hook

2. **NonceDebugPanel** — Developer-facing debug panel showing:
   - Current `session_id` and `nonce`
   - Nonce expiry countdown timer
   - Request/response log of nonce lifecycle
   - Toggle visibility (collapsed by default)

3. **useNonce Hook** — Manages nonce lifecycle:
   - Calls `GET /api/session/init` on mount
   - Stores nonce in state
   - Refreshes nonce after submission
   - Auto-refreshes before expiry

4. **Design System** — Premium dark-mode glassmorphism UI:
   - Purple gradient theme (#814BE7 inspired by SCB Protect)
   - Glassmorphism cards with backdrop blur
   - Smooth micro-animations on interactions
   - Google Font: Inter

---

### Root Configuration

#### [NEW] [package.json](file:///Users/giornoadd/code-workspaces/sample-nonce-form-submit/package.json)
#### [NEW] [README.md](file:///Users/giornoadd/code-workspaces/sample-nonce-form-submit/README.md)

Root workspace with convenience scripts:
- `npm run dev` — starts both frontend & backend concurrently
- `npm run dev:frontend` — Next.js dev server
- `npm run dev:backend` — NestJS dev server

---

## Open Questions

> [!NOTE]
> **Session Store**: Using in-memory Map for simplicity. For production, this would be Redis. Is in-memory acceptable for this sample?

> [!NOTE]  
> **Car Brands**: I'll use a hardcoded list of Thai-market car brands (Toyota, Honda, Nissan, Mazda, Mitsubishi, Isuzu, Suzuki, BMW, Benz, Ford, MG, Hyundai). Should I add more?

---

## Verification Plan

### Manual Verification
1. Run `npm run dev` and verify both servers start
2. Load form page — verify nonce is fetched and debug panel shows session info
3. Submit form — verify nonce validation succeeds, new nonce is issued
4. **Bot test**: Replay same request with consumed nonce — verify 403 Forbidden
5. **Expiry test**: Wait 5+ minutes — verify expired nonce is rejected
6. Verify responsive layout on mobile/desktop viewports
