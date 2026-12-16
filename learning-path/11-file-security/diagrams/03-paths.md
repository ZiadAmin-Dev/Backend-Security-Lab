# Containment check

Covers `paths.ts`.

```mermaid
flowchart LR
    Base[Fixed base dir] --> Resolve[Resolve full path]
    Input[User id or name] --> Resolve
    Resolve --> Relative[Compare path.relative]
    Relative --> Inside{Still inside base?}
    Inside -->|no| Stop[Error]
    Inside -->|yes| Use[Use the checked path]
```

Read it as: stripping `../` is not containment. Resolve, compare components, then use that exact path.
