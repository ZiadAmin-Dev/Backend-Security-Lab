# Request boundaries diagram

This diagram shows where each security decision happens for a cross-origin browser request. A backend must not delegate a server decision to a browser rule.

```mermaid
sequenceDiagram
    participant Browser
    participant DNS as DNS / TLS
    participant Proxy as Reverse proxy
    participant API as Backend handler

    Browser->>DNS: Resolve host, negotiate TLS
    DNS-->>Browser: Certificate and encrypted channel
    Browser->>Proxy: Request + Host + Origin
    Proxy->>API: Forwarded request (trusted headers?)
    API->>API: Authenticate and authorize the caller
    API-->>Proxy: Response + optional CORS headers
    Proxy-->>Browser: Response
    Browser->>Browser: May script code read the body? (CORS)
```

How to read it:

- DNS and TLS answer "which host and is the channel private".
- The backend answers "may this caller read or change this resource".
- The browser answers "may page JavaScript read this response".
- A proxy can add or remove headers; the backend must know what it trusts.

A non-browser client skips the last step entirely, which is why CORS is not authorization.
