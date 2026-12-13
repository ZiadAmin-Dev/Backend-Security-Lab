/**
 * Complete solution for the Stage 02 challenge exercise.
 *
 * The fictional handler cast an unknown body, let the client choose `admin`,
 * and merged client settings into an object. This version validates first,
 * never accepts a privileged field, and builds settings with an allowlist.
 */

import { z } from 'zod';

const requestSchema = z.strictObject({
  email: z.string().email(),
  displayName: z.string().min(1).max(50),
  theme: z.enum(['light', 'dark']).optional(),
});

export type ValidatedRequest = z.infer<typeof requestSchema>;

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function handleRequest(body: unknown): ValidatedRequest {
  // Explicitly reject special keys before parsing. Do not depend on library
  // internals to decide how `__proto__` is treated across versions.
  if (body !== null && typeof body === 'object' && !Array.isArray(body)) {
    for (const key of Object.keys(body)) {
      if (UNSAFE_KEYS.has(key)) {
        throw new Error(`Unsafe key rejected: ${key}`);
      }
    }
  }

  // A strict schema rejects missing, wrong-typed, and unexpected fields.
  // There is deliberately no `role` field: clients cannot choose privilege.
  return requestSchema.parse(body);
}

export function safeSettings(
  input: ValidatedRequest,
): Record<string, unknown> {
  const result: Record<string, unknown> = Object.create(
    null,
  ) as Record<string, unknown>;
  if (input.theme !== undefined) {
    result.theme = input.theme;
  }
  return result;
}
