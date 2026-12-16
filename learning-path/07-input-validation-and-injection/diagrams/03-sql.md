# Two SQL channels

Covers `sqlQuery.ts`.

```mermaid
flowchart LR
    Input[Search and sort choices] --> Structure[Fixed map: column and direction]
    Input --> Values[Values array: tenant and term]
    Structure --> Text[SQL text written in code]
    Text --> Driver[Driver binds values]
    Values --> Driver
```

Read it as: attacker text can only reach the values channel. A parameter marker cannot stand in for a column name, so structure comes from a fixed map instead.
