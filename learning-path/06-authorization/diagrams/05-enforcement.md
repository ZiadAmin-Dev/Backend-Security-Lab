# Decision and enforcement

Covers `enforcement.ts`.

```mermaid
flowchart LR
    Rules[Policy rules] --> PDP[PDP decides allow or deny]
    PDP --> Edge[PEP: route guard, coarse]
    PDP --> Domain[PEP: domain guard, with the object]
    Edge --> Both[Both must allow]
    Domain --> Both
    Both --> Work[Run service work]
```

Read it as: the edge guard cannot see ownership; the domain guard cannot stop an unreachable function. They are complementary, not alternatives.
