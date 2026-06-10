# Walkthrough: Multi-Nonce Session Pool Upgrade

We have successfully upgraded the Session Nonce Verification system to a robust, production-grade architecture that secures submissions at the guard level while providing a seamless multi-tab user experience.

---

## What Was Upgraded

1. **Multi-Nonce Session Pool (Multi-Tab Concurrency):**
   A session (tied to an `HttpOnly` cookie) now maintains a pool of up to 5 concurrent active nonces using a First-In-First-Out (FIFO) eviction policy. This prevents session locks or submission failures when the form is opened in multiple browser tabs simultaneously.

2. **Immediate Guard-Level Consumption:**
   Nonces are validated and consumed inside the NestJS Guard *before* the request reaches the controller or DTO validation pipes. This eliminates race conditions and blocks replay attacks instantly.

3. **Unified Error-Response Rotation:**
   If a form submission passes the guard but fails subsequent validation (e.g., NestJS Pipe DTO validation returns `400 Bad Request`), the backend's `NonceExceptionFilter` intercepts the error and appends a fresh, rotated nonce to the error payload. The frontend updates its state automatically, allowing the user to correct input errors and resubmit without page reloads.

4. **Cookie-Only Session IDs:**
   Removed the request body fallback. Session IDs are transmitted exclusively via HTTP cookies, securing them from XSS exfiltration.

5. **Lazy Auto-Refresh:**
   The frontend hook automatically requests a fresh active nonce in the background when the user interacts with the page or returns focus to the tab if the current nonce is expired or expiring within 60 seconds.

---

## Core Flow Architecture

```mermaid
sequenceDiagram
    participant Browser as Browser/Frontend
    participant Guard as Nonce Guard
    participant Pipes as Validation Pipes
    participant Controller as Form Controller
    participant Store as Session Store

    Browser->>Guard: POST /api/form/submit (Payload + Cookie)
    Note over Guard: Extract session_id from Cookie<br/>Extract nonce from Body
    Guard->>Store: validateAndConsume(session_id, nonce)
    alt Nonce Invalid / Expired / Replayed
        Store-->>Guard: ❌ Invalid
        Guard-->>Browser: 403 Forbidden
    else Nonce Valid
        Store-->>Guard: ✅ Valid & Consume (Remove from pool)
        Store->>Store: Generate new rotated nonce in pool
        Guard->>Guard: Attach rotated nonce to Request
        Guard->>Pipes: Proceed to Validation
        alt DTO Pipes Validation Fails
            Pipes-->>Browser: 400 Bad Request + Rotated Nonce
        else Validation Passes
            Pipes->>Controller: Execute handler
            Controller-->>Browser: 200 OK + Rotated Nonce
        end
    end
```

---

## Updated Project Structure

We added several new components to handle the interception and unified response format:
```
sample-nonce-form-submit/
├── backend/src/
│   ├── main.ts              # Global registration of new interceptor & exception filter
│   ├── common/
│   │   ├── guards/
│   │   │   └── nonce.guard.ts           # Cookie-only, immediate validation & consumption
│   │   ├── interceptors/
│   │   │   └── nonce-rotation.interceptor.ts # Appends rotated nonce on 200 OK
│   │   └── filters/
│   │       └── nonce-exception.filter.ts     # Appends rotated nonce on 400 Bad Request / errors
│   ├── session/
│   │   ├── session.store.ts # FIFO pool of up to 5 nonces per session
│   │   ├── session.service.ts
│   │   └── session.controller.ts
│   └── form/
│       └── form.controller.ts            # Simplified logic, delegates rotation to interceptor
```

---

## Verification & Screenshots

All architectural requirements have been verified via automated builds and automated browser tests.

### 1. Initial Page Load & Debug Panel
The premium glassmorphism dark-mode UI displays a live countdown timer and logs session state.
![Initial Page State](file:///Users/giornoadd/.gemini/antigravity-ide/brain/59c3ffc4-ddf1-4525-b082-7fa4f2cf5a5a/loaded_page_1781082288106.png)

### 2. Expanded Debug Panel
Displays the current active nonce and the debug events list showing background updates.
![Debug Panel Expanded](file:///Users/giornoadd/.gemini/antigravity-ide/brain/59c3ffc4-ddf1-4525-b082-7fa4f2cf5a5a/expanded_panel_1781082317125.png)

### 3. Submission Success & Rotation
Upon successful submission, the form displays the calculated premium (฿14,100), consumes the nonce, and rotates to a new one.
![Submission Success](file:///Users/giornoadd/.gemini/antigravity-ide/brain/59c3ffc4-ddf1-4525-b082-7fa4f2cf5a5a/submission_success_1781082601718.png)

### 4. Validation Error & Recovery
Bypassing form validators to submit an invalid request triggers a `400 Bad Request` from the server. The exception filter catches this and appends a fresh rotated nonce (`6e42c5b6...`), which the frontend hook seamlessly consumes to allow instant retry without a page refresh.
![Validation Error Log](file:///Users/giornoadd/.gemini/antigravity-ide/brain/59c3ffc4-ddf1-4525-b082-7fa4f2cf5a5a/validation_error_rotation_log_1781082945451.png)

### 5. Multi-Tab Concurrency Log
The server console output shows the multi-nonce pool size of 5 working as expected, including FIFO eviction once the limit is exceeded:
```
[NEST] LOG [SessionStore] Generated nonce: 5e99b755-... for session c23e3499-... | Pool size: 5
[NEST] LOG [NonceGuard] Validating & consuming nonce — Session: c23e3499-... | Nonce: 5e99b755-...
[NEST] LOG [SessionStore] Nonce validated and consumed: 5e99b755-...
[NEST] LOG [SessionStore] Generated nonce: 54851f3c-... for session c23e3499-... | Pool size: 5
[NEST] LOG [FormController] Form submitted for session: c23e3499-...
[NEST] WARN [SessionStore] Validation failed: Nonce not found or already consumed — c23e3499-...
[NEST] LOG [SessionStore] Evicted oldest nonce for session c23e3499-... (Max pool size reached)
```

---

## Security Property Summary

| Security Aspect | Implementation Detail |
|---|---|
| **Multi-tab Concurrency** | Session retains up to 5 concurrent nonces, avoiding lockouts in multi-window scenarios. |
| **Immediate Consumption** | Validated in NestJS Guard; replay attacks are blocked instantly. |
| **Error Recovery** | Global Exception Filter appends a rotated nonce on bad requests for seamless retry. |
| **XSS Defense** | Session IDs are cookie-bound with `HttpOnly` flag; frontend script cannot access the token. |
| **Auto-cleanup** | Idle sessions and expired nonces are pruned automatically every 60 seconds. |
