# Render or download

Covers `headers.ts`.

```mermaid
flowchart LR
    Detected[Inspected type] --> Map{Allowlisted MIME?}
    Map -->|no| Stop[Do not serve]
    Map -->|yes| Attach[Content-Disposition: attachment]
    Attach --> SafeName[Sanitised filename]
    SafeName --> Nosniff[nosniff and cache policy]
```

Read it as: an uploaded HTML file served inline can script against your users. Force a download.
