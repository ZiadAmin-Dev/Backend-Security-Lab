# Case Study 05: Payment API

**Status:** Planned — not implemented.

**Purpose:** Practice payment workflow integrity and external callbacks.

## Possible features

- Create payment intent.
- Initiate a payment with a mocked provider.
- Receive a webhook.
- Update payment state.
- Reconcile payment status.

## Security focus

Webhook signature verification, replay protection, idempotency, amount integrity, state transitions, and audit logging.

## Related stages

- [Stage 13 — Business logic security](../../learning-path/13-business-logic-security/README.md)
- [Stage 09 — REST API security](../../learning-path/09-rest-api-security/README.md)

## Safety note

Use a mocked provider only. Never configure a real payment provider or real credentials.

## Navigation

- [Case studies index](../README.md)
- [Curriculum description](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#165-payment-api)
- [Case-study template](../../docs/templates/case-study-template.md)
