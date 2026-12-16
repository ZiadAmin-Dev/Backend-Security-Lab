# Diagrams — Stage 13

Small diagrams, each answering one question. Start with the index.

1. [Which transitions are legal?](#1-which-transitions-are-legal) — booking state machine.
2. [How does the race happen?](#2-how-does-the-race-happen) — TOCTOU sequence.
3. [What makes the write atomic?](#3-what-makes-the-write-atomic) — conditional update.
4. [What happens on a retry?](#4-what-happens-on-a-retry) — idempotency flow.

## 1. Which transitions are legal?

The state lives on the server. `confirmed` is terminal, and there is no arrow from `draft` to `confirmed`.

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> payment_authorized: authorize payment
    payment_authorized --> draft: cancel
    payment_authorized --> confirmed: confirm
    confirmed --> [*]
```

The UI may show fewer buttons than this; the server must reject every arrow that is not drawn. A second `confirm` has no outgoing arrow, so it fails.

## 2. How does the race happen?

`seats = 1`. Both requests read the old value before either writes.

```mermaid
sequenceDiagram
    participant A as Request A
    participant S as Store
    participant B as Request B
    A->>S: read seats
    S-->>A: 1
    B->>S: read seats
    S-->>B: 1
    A->>S: write 0
    B->>S: write 0
    Note over A,B: both report success. One seat, two bookings.
```

The check is correct. The window between check and write is the bug. CWE-367 names this pattern.

## 3. What makes the write atomic?

The condition travels with the write, so no other transaction can slip between deciding and changing.

```mermaid
flowchart LR
    R["Request arrives"] --> U["UPDATE seats SET remaining = remaining - 1<br/>WHERE remaining > 0"]
    U --> C{"rows affected?"}
    C -->|1| OK["Booked"]
    C -->|0| OUT["Sold out"]
```

In the lab this is a synchronous `tryReserve()` instead of SQL. In a real database, check the affected row count. A process-local lock is not this: another instance has its own memory.

## 4. What happens on a retry?

The key is checked before the external side effect, and authorization happens before the cached result is returned.

```mermaid
sequenceDiagram
    participant C as Caller
    participant W as Webhook handler
    participant D as Durable key store
    participant P as Payment provider
    C->>W: event + key
    W->>W: authorize caller
    W->>D: insert key (processing)
    alt new key
        W->>P: charge
        W->>D: store outcome
        W-->>C: processed
    else duplicate key
        D-->>W: existing outcome
        W-->>C: duplicate + stored outcome
    end
```

A crash after `charge` but before `store outcome` is the hard case. A local transaction cannot cover both sides; define a retry window and reconcile with the provider afterwards.
