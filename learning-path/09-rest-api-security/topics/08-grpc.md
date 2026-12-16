# 08 — gRPC security

## 1. The Problem

A service accepts plaintext gRPC, reads credentials from method parameters and leaves reflection enabled in production. An attacker can enumerate every method and call the admin RPC without a token. The wire format is different from JSON over HTTP, but the security decisions were simply skipped.

## 2. The Concept

gRPC uses HTTP/2 and Protocol Buffers. The familiar questions remain:

- **Transport** — TLS in production; mutual TLS for service-to-service calls. Prefer short-lived certificates with automated rotation.
- **Credentials in metadata** — authorization tokens and API keys go in metadata headers, not method parameters or URLs. Authenticate each protected method (and stream interceptor for streaming RPCs).
- **Authorization** — method-level checks by role or identity. A successful authentication is not permission for every method.
- **Validation** — protobuf provides types, not business rules. Validate messages with an allowlist and parameterize downstream queries.
- **Limits** — bound message sizes in both directions, plus message counts and session duration for streams. A per-message limit does not bound a stream.
- **Errors** — generic client errors with details in server logs. Use `UNAUTHENTICATED` for auth failures and `PERMISSION_DENIED` for authorization failures.
- **Reflection** — disable in production. It advertises the full service and message schema.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureGrpc.ts`](../examples/vulnerable/src/insecureGrpc.ts) returns `OK` for any method on a plaintext channel and leaves reflection enabled in production.

## 4. Secure Solution

[`examples/secure/src/grpcSafety.ts`](../examples/secure/src/grpcSafety.ts):

- `grpcDecide` refuses plaintext, missing bearer metadata, unknown methods and wrong roles.
- `withinMessageLimit` caps individual messages; stream-level limits remain a separate decision.
- `reflectionAllowed` permits reflection only in development.
- `publicError` returns generic text with no method or policy detail.

## 5. Verification

[`examples/secure/tests/grpcSafety.test.ts`](../examples/secure/tests/grpcSafety.test.ts) checks plaintext, missing credentials, role boundaries, unknown methods, message limits and reflection. The vulnerable tests show the service accepting everything.

**Key takeaways:** TLS and mTLS protect the channel, not the method; credentials in metadata; authorize each method; bound messages and streams; turn reflection off in production. Stage 19 covers service identity across distributed systems.

Diagram: [08 — gRPC](../diagrams/08-grpc.md). Sources: [OWASP gRPC Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/gRPC_Security_Cheat_Sheet.html), [gRPC authentication guide](https://grpc.io/docs/guides/auth/).
