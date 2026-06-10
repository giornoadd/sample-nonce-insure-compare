# 🔐 Sample Nonce Form Submit

> **Next.js + NestJS** sample project demonstrating **session_id nonce verification** for bot protection on an insurance premium calculation form.

Inspired by [SCB Protect Motor Insurance](https://online.scbprotect.co.th/motor/type-1).

## Architecture

```
┌──────────────┐     GET /api/session/init     ┌──────────────┐
│              │ ──────────────────────────────▶│              │
│   Next.js    │     { session_id, nonce }      │   NestJS     │
│  Frontend    │ ◀──────────────────────────────│   Backend    │
│  (Port 3000) │                                │  (Port 3001) │
│              │   POST /api/form/submit        │              │
│              │   { nonce, formData }          │              │
│              │ ──────────────────────────────▶│ NonceGuard   │
│              │   { result, newNonce }         │ validates →  │
│              │ ◀──────────────────────────────│ rotates      │
└──────────────┘                                └──────────────┘
```

## Security Properties

- ✅ **Single-use nonce** — consumed on successful validation
- ✅ **Session-bound** — nonce tied to session_id cookie
- ✅ **TTL (5 min)** — expired nonces are rejected
- ✅ **Auto-rotation** — new nonce issued after each submission
- ✅ **Replay protection** — reusing consumed nonce returns 403

## Quick Start

```bash
# Install dependencies
npm install
cd frontend && npm install && cd ..
cd backend && npm install && cd ..

# Run both servers
npm run dev
```

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:3001
- **Session Debug**: http://localhost:3001/api/session/debug

## Tech Stack

| Layer    | Technology       | Purpose                    |
|----------|-----------------|----------------------------|
| Frontend | Next.js 15      | React SSR + App Router     |
| Backend  | NestJS 11       | REST API + Guards          |
| Security | UUID v4 Nonce   | Bot/replay protection      |
| Store    | In-Memory Map   | Session & nonce storage    |
| Styling  | Vanilla CSS     | Glassmorphism dark theme   |

## API Endpoints

### `GET /api/session/init`
Initializes a new session with nonce.

**Response:**
```json
{
  "success": true,
  "data": {
    "sessionId": "uuid-v4",
    "nonce": "uuid-v4",
    "expiresAt": "2024-01-01T00:05:00.000Z",
    "ttlSeconds": 300
  }
}
```

### `POST /api/form/submit`
Submit form with nonce verification.

**Request:**
```json
{
  "nonce": "uuid-v4",
  "sessionId": "uuid-v4",
  "insuranceTier": "type-1",
  "carBrand": "Toyota",
  "carModel": "Camry",
  "carYear": "2024"
}
```

**Success (200):**
```json
{
  "success": true,
  "message": "Form submitted successfully!",
  "estimatedPremium": 15000,
  "currency": "THB",
  "nonce": {
    "consumed": true,
    "newNonce": "new-uuid-v4",
    "newExpiresAt": "2024-01-01T00:10:00.000Z"
  }
}
```

**Failure (403):**
```json
{
  "success": false,
  "error": "Nonce already consumed (replay attack detected)",
  "code": "INVALID_NONCE"
}
```

## License

MIT
