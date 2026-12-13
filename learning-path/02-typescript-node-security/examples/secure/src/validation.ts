/**
 * Secure TypeScript runtime boundary for Stage 02.
 *
 * Network input is treated as unknown until a schema validates it. The static
 * type is derived from the schema, so the type and the runtime check agree.
 */

import { z } from 'zod';

export const createUserSchema = z.strictObject({
  email: z.string().email(),
  // Clients never choose a privileged role during ordinary registration.
  role: z.literal('user').default('user'),
  displayName: z.string().min(1).max(50),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

const settingsSchema = z.strictObject({
  theme: z.enum(['light', 'dark']).optional(),
  language: z.enum(['en', 'ar']).optional(),
});

const ALLOWED_SETTING_KEYS = ['theme', 'language'] as const;

export function register(body: unknown): CreateUserInput {
  return createUserSchema.parse(body);
}

export function mergeSettings(
  base: Record<string, unknown>,
  untrusted: unknown,
): Record<string, unknown> {
  const parsed = settingsSchema.parse(untrusted) as Record<string, unknown>;
  const result: Record<string, unknown> = Object.create(
    null,
  ) as Record<string, unknown>;

  // Only known keys are copied, from a null-prototype object.
  for (const key of ALLOWED_SETTING_KEYS) {
    const value = parsed[key] ?? base[key];
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}
