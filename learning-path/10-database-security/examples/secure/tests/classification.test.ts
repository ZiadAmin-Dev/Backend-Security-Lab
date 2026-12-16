import { describe, expect, it } from 'vitest';
import { looksLikeRealPersonalData, mask, projection, retentionExpired, type FieldRule } from '../src/classification.js';

const record = { id: 'o1', email: 'user@lab.test', theme: 'dark', ssn: '000-00-0000' };
const rules: readonly FieldRule[] = [
  { field: 'id', classification: 'internal', personal: false },
  { field: 'email', classification: 'confidential', personal: true },
  { field: 'theme', classification: 'public', personal: false },
  { field: 'ssn', classification: 'restricted', personal: true },
];

/** Every value here is synthetic. The tests check which fields escape. */
describe('data classification', () => {
  it('returns only fields the viewer is allowed to see', () => {
    expect(projection(record, rules, 'internal')).toEqual({ id: 'o1', theme: 'dark' });
    expect(projection(record, rules, 'confidential')).toHaveProperty('email');
    expect(projection(record, rules, 'confidential')).not.toHaveProperty('ssn');
    expect(projection(record, rules, 'restricted')).toHaveProperty('ssn');
  });

  it('masks personal values for test data', () => {
    expect(mask('alice@gmail.com', 'email')).toBe('user@gmail.com');
    expect(mask('1234567890', 'phone')).toMatch(/X{4}$/);
  });

  it('enforces retention and catches real-looking fixtures', () => {
    expect(retentionExpired(0, 8 * 86_400_000, 7)).toBe(true);
    expect(retentionExpired(0, 6 * 86_400_000, 7)).toBe(false);
    expect(looksLikeRealPersonalData('someone@gmail.com')).toBe(true);
    expect(looksLikeRealPersonalData('user@lab.test')).toBe(false);
  });
});
