# Diagrams — Stage 14

Small diagrams, each answering one question. Start with the index.

1. [Where does an error get translated?](#1-where-does-an-error-get-translated) — boundary flow.
2. [What does a deadline do?](#2-what-does-a-deadline-do) — timeout race.
3. [Why does one regex hurt?](#3-why-does-one-regex-hurt) — backtracking vs. linear scan.
4. [How does a retry storm stop?](#4-how-does-a-retry-storm-stop) — backoff and circuit states.

## 1. Where does an error get translated?

```mermaid
flowchart LR
    E["Error thrown"] --> B["Boundary handler"]
    B --> C["Classify: domain / app / infra"]
    C -->|domain| D["4xx + authored safe detail"]
    C -->|unexpected| F["500 + fixed generic detail"]
    B --> L["Structured internal log<br/>with correlation ID"]
    D --> CL["Client"]
    F --> CL
    L -. never returned .-> CL
```

The correlation ID is minted at the edge and appears in both branches. Detail flows to the log, not to the response.

## 2. What does a deadline do?

```mermaid
sequenceDiagram
    participant C as Caller
    participant W as Work
    participant T as Timer
    C->>W: start work
    C->>T: start deadline
    alt work finishes first
        W-->>C: result
        C->>T: clear timer
    else deadline fires
        T-->>C: reject
        Note over W: work may still be running;<br/>use AbortSignal to cancel
    end
```

A race stops waiting; it is not cancellation.

## 3. Why does one regex hurt?

```mermaid
flowchart TD
    A["Input: aaaa…!"] --> B["Pattern /^(a+)+$/"]
    B --> C["Try many splits of the a's"]
    C --> D["Exponential steps before failing"]
    A --> E["Linear scan over characters"]
    E --> F["Stop at the first non-a"]
```

Same input, different cost. The byte and length caps run before either path.

## 4. How does a retry storm stop?

```mermaid
stateDiagram-v2
    [*] --> closed
    closed --> open: failure threshold reached
    open --> half_open: cooldown elapsed
    half_open --> closed: trial succeeds
    half_open --> open: trial fails
    note right of open
      Calls fail fast.
      No dependency calls,
      no further retry waits.
    end note
```

Retry attempts are capped and spaced with jitter. The circuit keeps a struggling dependency from seeing the multiplied load while it recovers.
