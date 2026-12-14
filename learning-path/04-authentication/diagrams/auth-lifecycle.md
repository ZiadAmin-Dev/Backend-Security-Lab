# Credential lifecycle diagram

```mermaid
flowchart LR
    Client -->|register with password| API
    API -->|validate input| Boundary[Validation boundary]
    Boundary -->|hash with bcrypt| Store[(User store)]
    Client -->|login| API
    API -->|compare hash| Store
    API -->|generic result| Client
    API -->|reset request| Token[Random single-use token]
    Token -->|hash stored with expiry| Store
```

How to read it:

- The password is hashed before storage; the original value is never retained.
- Login responses do not reveal whether the account exists.
- Reset tokens are random, short-lived, and usable once.
- Authorization decisions about roles are made on the server, not from the request body.
