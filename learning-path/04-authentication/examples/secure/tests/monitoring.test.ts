import { describe, expect, it } from 'vitest';
import { createSecurityMonitor } from '../src/monitoring.js';

/**
 * If you can't answer "what happened before this login?", you can't respond to
 * an incident. These tests check that events are recorded and that secrets
 * never sneak into them.
 */
describe('security event monitoring', () => {
  it('records events with a correlation id', () => {
    const monitor = createSecurityMonitor();
    monitor.record('login_failed', 'user@example.test');

    const events = monitor.readEvents();
    expect(events).toHaveLength(1);
    expect(events[0]?.type).toBe('login_failed');
    expect(events[0]?.correlationId.length).toBeGreaterThan(0);
  });

  it('flags repeated failures in a window', () => {
    const monitor = createSecurityMonitor();
    const now = 1_000_000;
    for (let i = 0; i < 5; i++) {
      monitor.record('login_failed', 'user@example.test');
    }
    // Five failures in five minutes is a signal worth investigating. It is
    // not a verdict, and it must not silently become a permanent lockout.
    expect(monitor.suspicious('user@example.test', now)).toBe(true);
    expect(monitor.suspicious('other@example.test', now)).toBe(false);
  });

  it('never writes a password or token into an event', () => {
    const monitor = createSecurityMonitor();
    monitor.record('login_succeeded', 'user@example.test');
    const text = JSON.stringify(monitor.readEvents());
    // The event shape has no field for a secret. If someone adds one later,
    // this test is the guardrail that makes them stop and think.
    expect(text).not.toMatch(/password|token|secret|code/i);
  });
});
