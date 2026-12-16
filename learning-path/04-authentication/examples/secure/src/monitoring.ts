/**
 * Suspicious login detection and security events.
 *
 * Let's be honest: a login function that fails quietly is a login function you
 * can't investigate. We write down *events* — actor, action, outcome, when —
 * but never passwords, tokens, or reset codes. Stage 16 goes deep on logging;
 * this is the smallest version that makes the habit visible.
 */

import { randomBytes } from 'node:crypto';

export type EventType =
  | 'login_failed'
  | 'login_succeeded'
  | 'mfa_failed'
  | 'logout'
  | 'reset_used';

export interface SecurityEvent {
  readonly type: EventType;
  readonly email: string;
  readonly at: number;
  readonly correlationId: string;
}

export function createSecurityMonitor() {
  const events: SecurityEvent[] = [];

  function record(
    type: EventType,
    email: string,
    correlationId = randomBytes(8).toString('hex'),
  ): void {
    // Notice there is no `password`, `token`, or `code` field in this shape.
    // It's tempting to add one "just for debugging" — that is exactly how
    // secrets end up in log aggregators and screenshots.
    events.push({ type, email, at: Date.now(), correlationId });
  }

  function suspicious(
    email: string,
    now: number,
    windowMs = 5 * 60 * 1000,
    threshold = 5,
  ): boolean {
    // Count failures in the recent window. This is a signal for alerting or
    // for raising the bar (Step 18 covers testing it); it is not proof of an
    // attack, and it must not become a permanent lockout without review.
    const failures = events.filter(
      (event) =>
        event.email === email &&
        event.type === 'login_failed' &&
        now - event.at <= windowMs,
    ).length;
    return failures >= threshold;
  }

  function readEvents(): readonly SecurityEvent[] {
    // Return copies. Callers can inspect them, but they can't quietly mutate
    // the audit trail from here.
    return events.map((event) => ({ ...event }));
  }

  return { record, suspicious, readEvents };
}
