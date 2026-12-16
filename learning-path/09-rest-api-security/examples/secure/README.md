# Secure REST API examples

Nine focused modules map to the Stage 09 roadmap topics:

| Module | Topics |
|---|---|
| `inventory.ts` | Endpoint inventory, versions, environments, exposure, deprecation |
| `validation.ts` | Method, media type, size, strict fields, status codes, response projection |
| `apiAuthz.ts` | Resource, function, object and property authorization; gateway vs service; errors |
| `querySafety.ts` | Bounded pagination, allowlisted sorting, cost ceilings, deep offsets |
| `rateLimits.ts` | Token buckets, per-client state, cost-based limits, spending caps |
| `graphqlSafety.ts` | Depth, amount, complexity and batch limits; introspection |
| `websocketSafety.ts` | WSS, origin allowlist, message authorization, frame limits |
| `grpcSafety.ts` | TLS/mTLS, metadata credentials, method roles, reflection |
| `webhooks.ts` | Signature, freshness, replay/idempotency, callback URL validation |

Comments are written conversationally to explain *why* each decision matters. All decisions are pure functions: no HTTP server, database, GraphQL engine, WebSocket, gRPC server or external provider is contacted. All hosts, tokens and identities are fake.

Run from `learning-path/09-rest-api-security/`:

```sh
npm install
npm test
npm run typecheck
```

## Limits

These tests prove API-level decisions, not a real gateway's configuration, a database query plan, or a provider's exact webhook format. Use the provider's verification library and validate resolved IPs at connect time in production.
