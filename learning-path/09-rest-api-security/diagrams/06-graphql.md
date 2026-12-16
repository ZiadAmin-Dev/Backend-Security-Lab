# One request, many operations

Covers `graphqlSafety.ts`.

```mermaid
flowchart LR
    Query[GraphQL query] --> Depth{Depth ok?}
    Depth -->|no| Refuse[Refuse]
    Depth -->|yes| Amount{Amount and batch ok?}
    Amount -->|no| Refuse
    Amount -->|yes| Cost{Cost ok?}
    Cost -->|no| Refuse
    Cost -->|yes| Resolve[Authorized resolvers]
```

Read it as: a gateway sees one HTTP call. The API must count depth, amounts and batch size itself.
