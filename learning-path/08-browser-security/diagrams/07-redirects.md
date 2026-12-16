# Where the link goes

Covers `redirects.ts`.

```mermaid
flowchart LR
    Key[Short key] --> Map[Server-side mapping]
    Map --> Fixed[Fixed destination]
    Raw[Raw URL from input] --> Parse[URL parser]
    Parse --> Parts{Scheme host port allowed?}
    Parts -->|no| Stop[Refuse]
    Parts -->|yes| Same[Return validated URL]
```

Read it as: the key path is safest because no URL text is accepted. When a URL is unavoidable, compare parsed components — never a prefix.
