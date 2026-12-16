# 09 — Webhook security

## 1. The Problem

A webhook endpoint trusts any POST. An attacker posts a forged `order.paid` event and gets an order fulfilled. A genuine delivery is captured and replayed a hundred times, charging the customer repeatedly. Meanwhile the service lets subscribers register `http://127.0.0.1/admin` as a callback URL, turning itself into a proxy into its own network.

## 2. The Concept

A webhook endpoint is a public POST handler until you add authentication. Both sides have responsibilities:

- **Subscriber** — verify an HMAC over the raw body with a per-webhook secret, using a constant-time comparison. Sign a timestamp with the body so a captured delivery has a short life; reject stale timestamps and cache event ids to make retries idempotent. Accept `POST` only, return `401` for a bad signature with a generic body, and keep secrets and full payloads out of logs.
- **Publisher** — allowlist `https://` and resolve and validate the destination IP at connect time. Block loopback, private, link-local and metadata addresses; disable redirects or apply the same checks to each target. Isolate delivery workers from internal services.
- Use the provider's maintained verification library in production; signing formats differ between providers, and re-serializing JSON invalidates the signature.

A valid signature proves origin, not freshness and not safety of the payload contents. Downstream validation and parameterized queries still apply.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureWebhook.ts`](../examples/vulnerable/src/insecureWebhook.ts) accepts any delivery, processes duplicates and accepts `http://127.0.0.1` as a callback.

## 4. Secure Solution

[`examples/secure/src/webhooks.ts`](../examples/secure/src/webhooks.ts):

- `sign` covers `${timestamp}.${rawBody}`; `verify` compares with `timingSafeEqual` and enforces a tolerance window.
- `deliver` returns `401` for bad signatures and acknowledges a repeated event id without processing it again. `processedCount` makes that observable in tests.
- `isSafeCallbackUrl` requires `https`, rejects internal hostnames and non-public ranges. The comment states the production requirement to validate the resolved IP at connect time.

## 5. Verification

[`examples/secure/tests/webhooks.test.ts`](../examples/secure/tests/webhooks.test.ts) proves genuine deliveries pass, forged/stale/wrong-method ones get 401, a replay is not processed twice, and internal callback URLs are refused. The vulnerable tests show all four failures.

**Key takeaways:** verify the raw body with a constant-time HMAC; enforce freshness and idempotency; accept POST only; validate callback destinations at connect time. Stage 12 covers SSRF in depth; this note covers the webhook-specific shape.

Diagram: [09 — Webhooks](../diagrams/09-webhook.md). Sources: [OWASP Webhook Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html), [Standard Webhooks specification](https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md).
