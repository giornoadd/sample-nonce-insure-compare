# Nonce Form Verification

Anti-bot verification for web forms using single-use cryptographic challenges bound to browser sessions.

## Language

**Session**:
A persistent browser identity established on first visit, identified by a server-set cookie. A Session survives across multiple form submissions and maintains a pool of active nonces.
_Avoid_: Token, connection

**Nonce**:
A single-use, time-limited challenge issued within a Session. A Session can hold multiple concurrent active Nonces (up to a pool limit) to support multi-tab/parallel form submissions. Consumed immediately upon validation of a submission attempt.
_Avoid_: CSRF token, request ID, session token

**Nonce Rotation**:
The act of consuming the submitted Nonce and issuing a replacement Nonce to the Session's pool immediately upon validation of a submission attempt.
_Avoid_: Refresh, renewal, regeneration
