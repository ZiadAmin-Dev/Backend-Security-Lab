# OAuth authorization code with PKCE

Covers `oauth.ts`.

```mermaid
sequenceDiagram
    participant Client
    participant Server
    Client->>Server: client_id, exact redirect_uri, state, PKCE challenge
    Server-->>Client: short-lived code
    Client->>Server: code + verifier
    Server->>Server: check binding, burn code
    Server-->>Client: access token
```

`state` binds the callback to the browser. PKCE binds the code to the client that started the flow. The code is single use, and the redirect URI is matched exactly.
