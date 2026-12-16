# OIDC identity layer

Covers `oidc.ts`.

```mermaid
flowchart LR
    ID[ID token] --> Verify[Signature, iss, aud, time, type id]
    Verify --> Nonce[nonce matches browser session?]
    Nonce --> Sub[Read sub]
    Access[Access token] -.->|never accepted as ID| Verify
```

OAuth answers "what may the client access". OIDC answers "who logged in". An access token cannot be substituted for an ID token, and `nonce` stops a replayed ID token landing in a different session.
