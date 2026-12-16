# Token storage choices

Covers `browserStorage.ts`.

```mermaid
flowchart LR
    Secret[Token] --> Choice{Who needs to read it?}
    Choice -->|page script briefly| Memory[Memory]
    Choice -->|server on later requests| Cookie[HttpOnly cookie plus CSRF]
    Choice -->|nobody secret| Local[localStorage for preferences]
    XSS[XSS payload] --> Read[Can read localStorage and script state]
    Cookie --> Read
```

Read it as: everything page script can read, XSS can steal. HttpOnly removes that path but adds the CSRF problem — which is why both controls belong together.
