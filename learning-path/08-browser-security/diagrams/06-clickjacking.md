# Framing defenses

Covers `framing.ts`.

```mermaid
flowchart LR
    Page[Your page] --> CSP[frame-ancestors none]
    Page --> XFO[X-Frame-Options DENY]
    CSP --> Refuse[Browser will not frame it]
    XFO --> Refuse
    Script[Frame-buster JS] --> Weak[Double framing can defeat it]
    Cookie[SameSite] --> Partial[Withholds some cookies only]
```

Read it as: headers are the reliable layer. For a sensitive action, a top-level window still needs server-side confirmation.
