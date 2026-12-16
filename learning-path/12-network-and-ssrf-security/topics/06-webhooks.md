# 06 — Webhook receiver and callback URLs

## 1. The Problem

A payment webhook endpoint accepts any POST. An attacker posts a fake `invoice.paid` event and your service ships goods. A captured genuine delivery is replayed ten times and ships them ten times. On the other side of the integration, your own webhook sender lets subscribers register arbitrary callback URLs, so one subscriber points it at an internal service.

## 2. The Concept

A webhook endpoint is a public, unauthenticated handler until you add the controls:

- **Signature first.** Verify an HMAC-SHA256 over the raw body with a secret per integration. Compare with a constant-time function such as `crypto.timingSafeEqual`; `===` leaks timing. Use the provider's verification library and its exact signing format — re-serialising JSON invalidates the signature.
- **Freshness and idempotency.** A captured delivery still has a valid signature. Reject timestamps outside a small tolerance, and remember event IDs for at least twice that window. Persist processed IDs across the provider's retry period and make side effects idempotent.
- **Endpoint hardening.** `POST` only, a maximum body size, expected `Content-Type`, a strict schema after verification, and generic errors: `400` malformed, `401` bad signature. Exempt the route from CSRF tokens only because signature verification replaces that check.
- **Publisher side.** A user-supplied callback URL is an SSRF entry point. Require `https`, validate the resolved address at connect time, disable redirects or revalidate every target, and isolate delivery workers in a network segment that cannot reach internal services.
- **Secrets stay secret.** Store signing secrets in a secret manager, rotate with an overlap where both signatures are accepted, redact them from logs, and revoke immediately on suspicion.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureWebhook.ts`](../examples/vulnerable/src/insecureWebhook.ts) compares signatures with `===`, never checks event IDs, and accepts any method. The tests replay the same event twice and accept `DELETE`.

## 4. Secure Solution

[`examples/secure/src/webhookReceiver.ts`](../examples/secure/src/webhookReceiver.ts):

- `verifyHmac` recomputes the digest and uses `timingSafeEqual`, ignoring unknown signature schemes and accepting any matching active secret.
- `isFresh` and `acceptOnce` stop stale and replayed deliveries.
- `handleDelivery` returns a generic status for each failure and sets `processed: true` only once.
- `callbackUrlAllowed` enforces https and a public resolved address for subscriber URLs on the publisher side.

## 5. Verification

[`examples/secure/tests/webhookReceiver.test.ts`](../examples/secure/tests/webhookReceiver.test.ts) proves tampered and missing signatures fail, stale and oversized deliveries fail, a duplicate receives `200` but is not processed again, and private or plain-HTTP callback URLs are rejected. The secret is fake and no provider is contacted.

**Key takeaways:** signature proves origin, freshness and IDs prove novelty, generic errors avoid an oracle, and callback URLs need outbound checks. Replay and idempotency are developed further in Stage 13.

Diagram: [06 — Webhooks](../diagrams/06-webhooks.md). Sources: [OWASP Webhook Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html), [Standard Webhooks specification](https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md).
